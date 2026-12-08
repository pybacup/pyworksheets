// Pages advanced-mode entry. R2 binding stays private; only manifest keys are served.
// Replaced by the local bundle builder; no credentials or S3 URLs are embedded.
const PDF_OBJECTS = /*__PDF_OBJECTS__*/ {};
const PREFIXES = ['/exams/questions/', '/exams/answers/', '/exams/source/'];
const EDGE_SECONDS = 86400, BROWSER_SECONDS = 3600;

export function byteRange(value, size) {
  if (!value) return null;
  const m = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!m || (!m[1] && !m[2])) return null; // Ignore malformed/multiple ranges.
  const a = m[1] ? Number(m[1]) : null, b = m[2] ? Number(m[2]) : null;
  if ((a !== null && !Number.isSafeInteger(a)) || (b !== null && !Number.isSafeInteger(b))) return false;
  if (a === null) return b > 0 ? { start: Math.max(0, size - b), end: size - 1 } : false;
  if (a >= size || (b !== null && b < a)) return false;
  return { start: a, end: Math.min(size - 1, b === null ? size - 1 : b) };
}

function matches(value, etag, weak = false) {
  return value.split(',').some(v => v.trim() === '*' || (weak ? v.trim().replace(/^W\//, '') : v.trim()) === etag);
}

function rangedBody(body, start, end) {
  const reader = body.getReader(); let offset = 0;
  return new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) { controller.close(); return; }
          const chunkStart = offset; offset += value.byteLength;
          if (offset <= start) continue;
          const part = value.subarray(Math.max(0, start - chunkStart), Math.min(value.byteLength, end + 1 - chunkStart));
          if (part.byteLength) controller.enqueue(part);
          if (offset > end) { controller.close(); reader.cancel().catch(() => {}); }
          return;
        }
      } catch (e) { controller.error(e); }
    },
    cancel(reason) { return reader.cancel(reason); }
  });
}

export function createPdfWorker(objects, cacheOverride) {
  return {
    async fetch(request, env, ctx) {
      const began = performance.now(), url = new URL(request.url);
      if (!PREFIXES.some(p => url.pathname.startsWith(p))) return env.ASSETS.fetch(request);
      const failure = (status, message, extra = {}) => new Response(request.method === 'HEAD' ? null : message, {
        status, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8',
          'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', ...extra }
      });
      if (!['GET', 'HEAD'].includes(request.method)) return failure(405, 'Read-only PDF delivery.', { Allow: 'GET, HEAD' });
      const key = url.pathname.slice(1);
      if (key.includes('%') || !Object.hasOwn(objects, key)) return failure(404, 'PDF not found.');
      if (!env.EXAM_PDFS) return failure(503, 'PDF service is not configured.');
      const [size, sha] = objects[key], etag = '"' + sha + '"';
      const browserHeaders = () => new Headers({
        'Content-Type': 'application/pdf', 'Cache-Control': `public, max-age=${BROWSER_SECONDS}`,
        'Content-Length': String(size), 'ETag': etag, 'Accept-Ranges': 'bytes',
        'X-Content-Type-Options': 'nosniff', 'X-PY-PDF-SHA256': sha,
        'Content-Disposition': (url.searchParams.get('download') === '1' ? 'attachment' : 'inline') +
          '; filename="' + key.split('/').pop() + '"',
        ...(env.PY_ENV === 'staging' || url.hostname.endsWith('.pages.dev') ? { 'X-Robots-Tag': 'noindex, nofollow' } : {})
      });
      const immediate = (status, extra) => {
        const h = browserHeaders(); h.delete('Content-Length');
        h.set('X-PY-PDF-Cache', 'CONDITIONAL');
        for (const [k, v] of Object.entries(extra || {})) h.set(k, v);
        return new Response(null, { status, headers: h });
      };
      if (request.headers.has('If-Match') && !matches(request.headers.get('If-Match'), etag)) return immediate(412);
      if (request.headers.has('If-None-Match') && matches(request.headers.get('If-None-Match'), etag, true)) return immediate(304);
      let range = request.method === 'GET' ? byteRange(request.headers.get('Range'), size) : null;
      const ifRange = request.headers.get('If-Range');
      // An ETag If-Range can be resolved without an R2 request. Date checks follow metadata lookup.
      if (ifRange && (ifRange.startsWith('"') || ifRange.startsWith('W/')) && ifRange !== etag) range = null;
      if (range === false && (!ifRange || ifRange === etag)) return immediate(416, { 'Content-Range': 'bytes */' + size });
      const cacheURL = new URL(url.origin + '/' + key);
      cacheURL.searchParams.set('sha256', sha);
      cacheURL.searchParams.set('namespace', env.PDF_CACHE_NAMESPACE || 'v1');
      // Controlled cache partitions exist only on staging/localhost, never on the custom live domain.
      const stagingHost = url.hostname.endsWith('.pages.dev') || ['localhost', '127.0.0.1'].includes(url.hostname);
      const bench = url.searchParams.get('py_bench');
      if (env.PY_ENV === 'staging' && env.ENABLE_BENCHMARKS === 'true' && stagingHost && bench && /^[a-zA-Z0-9_-]{1,64}$/.test(bench)) {
        cacheURL.searchParams.set('bench', bench);
      }
      const cacheKey = new Request(cacheURL, { method: 'GET' });
      const cache = cacheOverride || globalThis.caches?.default;
      let cached, source, cacheMs = 0, r2Ms = 0, state = 'MISS';
      try {
        const t = performance.now();
        // Native cached ranges avoid reading/skipping the full PDF for suffix previews.
        // Date-based If-Range needs full metadata first; retain the existing fallback there.
        const cachedRange=range&&(!ifRange||ifRange===etag)?new Request(cacheKey,{headers:{Range:`bytes=${range.start}-${range.end}`}}):cacheKey;
        try { cached = cache && await cache.match(cachedRange); } catch { /* R2 remains the fallback. */ }
        cacheMs = performance.now() - t;
        if (cached) { source = cached; state = 'HIT'; }
        else {
          const t = performance.now();
          const object = request.method === 'HEAD' ? await env.EXAM_PDFS.head(key) : await env.EXAM_PDFS.get(key);
          r2Ms = performance.now() - t;
          if (!object) return failure(404, 'PDF not found.');
          if (object.size !== size || (object.customMetadata?.sha256 && object.customMetadata.sha256 !== sha)) {
            if (object.body) object.body.cancel().catch(() => {});
            return failure(503, 'PDF integrity metadata mismatch.');
          }
          const h = browserHeaders(); h.set('Content-Disposition', 'inline');
          h.set('Cache-Control', `public, max-age=${EDGE_SECONDS}`);
          if (object.uploaded instanceof Date) h.set('Last-Modified', object.uploaded.toUTCString());
          source = new Response(request.method === 'HEAD' ? null : object.body, { headers: h });
          if (cache && request.method === 'GET') {
            // Cache a complete 200 representation. Never put partial 206 responses into Cache API.
            ctx.waitUntil(cache.put(cacheKey, source.clone()).catch(() => console.warn('PDF cache write failed.')));
          }
        }
        const h = browserHeaders();
        if (source.headers.has('Last-Modified')) h.set('Last-Modified', source.headers.get('Last-Modified'));
        h.set('X-PY-PDF-Cache', state);
        h.set('Server-Timing', `cache;dur=${cacheMs.toFixed(2)}, r2;dur=${r2Ms.toFixed(2)}, pdf;dur=${(performance.now() - began).toFixed(2)}`);
        const modified = Date.parse(h.get('Last-Modified') || '');
        if (!request.headers.has('If-None-Match') && request.headers.has('If-Modified-Since') &&
            Number.isFinite(modified) && modified <= Date.parse(request.headers.get('If-Modified-Since'))) {
          source.body?.cancel().catch(() => {}); h.delete('Content-Length');
          return new Response(null, { status: 304, headers: h });
        }
        if (request.method === 'HEAD') {
          source.body?.cancel().catch(() => {});
          return new Response(null, { headers: h });
        }
        if (ifRange && !ifRange.startsWith('"') && !ifRange.startsWith('W/') &&
            (!Number.isFinite(modified) || modified > Date.parse(ifRange) || !Number.isFinite(Date.parse(ifRange)))) range = null;
        if (range === false) {
          source.body?.cancel().catch(() => {});
          return immediate(416, { 'Content-Range': 'bytes */' + size });
        }
        if (range) {
          h.set('Content-Range', `bytes ${range.start}-${range.end}/${size}`);
          h.set('Content-Length', String(range.end - range.start + 1));
          return new Response(cached&&cached.status===206?source.body:rangedBody(source.body, range.start, range.end), { status: 206, headers: h });
        }
        return new Response(source.body, { headers: h });
      } catch {
        return failure(502, 'PDF storage is temporarily unavailable.');
      }
    }
  };
}

export default createPdfWorker(PDF_OBJECTS);
