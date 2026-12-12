/* Calculator-only worker. The Pages builder inserts a complete SHA-256 release inventory. */
'use strict';
const RELEASE = /*__CALCULATOR_PRECACHE__*/ null;
const PREFIX = 'py-calculator-offline-v1-';
if (!RELEASE || !/^[a-f0-9]{64}$/.test(RELEASE.version)) throw Error('Build the calculator offline release before serving this worker.');
const CACHE = PREFIX + RELEASE.version;
const ORIGIN = self.location.origin;
const calculatorPath = p => p === '/calculator' || p === '/calculator.html';
const MARKER = ORIGIN + '/calculator.html?__py_offline_complete';
const FILES = new Map(RELEASE.assets.map(a => [a.path, a]));
if (!FILES.has('/calculator.html') || [...FILES.keys()].some(p => p !== '/calculator.html' && p !== '/calculator.webmanifest' && !/^\/assets\/(calculator[-.][\w.-]+|landing\.css|favicon\.svg)$/.test(p))) throw Error('Unsafe calculator inventory');
const digest = async bytes => [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
async function valid(response, entry) {
  if (!response || response.status !== 200 || response.type === 'opaque' || response.redirected) return false;
  const bytes = await response.clone().arrayBuffer();
  return bytes.byteLength === entry.bytes && await digest(bytes) === entry.sha256;
}
async function complete(cache, hashes = false) {
  try {
  const marker = await cache.match(MARKER);
  if (!marker || (await marker.json()).version !== RELEASE.version) return false;
  for (const a of RELEASE.assets) {
    const response = await cache.match(ORIGIN + a.path);
    if (!response || hashes && !await valid(response, a)) return false;
  }
  return true;
  } catch { return false; }
}
async function populate() {
  const cache = await caches.open(CACHE);
  if (await complete(cache, true)) return;
  let next = 0, failure = null;
  const abort = new AbortController();
  await Promise.allSettled(Array.from({length: 4}, async () => {
    while (next < RELEASE.assets.length && !failure) {
      const entry = RELEASE.assets[next++];
      const timer = setTimeout(() => abort.abort(), 20000);
      try {
        const response = await fetch(ORIGIN + (entry.path === '/calculator.html' ? '/calculator' : entry.path), {cache: 'reload', credentials: 'omit', redirect: 'error', signal: abort.signal});
        if (!await valid(response, entry)) throw Error('Calculator asset integrity check failed');
        await cache.put(ORIGIN + entry.path, response);
      } catch (error) { failure = error; abort.abort(); }
      finally { clearTimeout(timer); }
    }
  }));
  if (failure) { await caches.delete(CACHE); throw failure; }
  try {
  await cache.put(MARKER, new Response(JSON.stringify({version: RELEASE.version}), {headers: {'Content-Type': 'application/json'}}));
  if (!await complete(cache, true)) throw Error('Incomplete calculator release');
  } catch(error) { await caches.delete(CACHE); throw error; }
}
let preparing = null;
const prepare = () => preparing || (preparing = populate().finally(() => { preparing = null; }));
self.addEventListener('install', event => event.waitUntil(prepare()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  if (!await complete(cache, true)) throw Error('Cannot activate incomplete calculator release');
  // No skipWaiting/clients.claim: existing sessions finish on their original release.
  for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
})()));
function unavailable(document) {
  return new Response(document ? '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>PY Calculator offline copy unavailable</title><h1>Calculator offline copy unavailable</h1><p>Reconnect to the internet, close all calculator tabs, and reopen the calculator. No saved calculator data has been cleared.</p></html>' : 'Calculator release asset unavailable', {status: 503, headers: {'Content-Type': document ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'}});
}
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  const key = url.pathname === '/calculator' ? '/calculator.html' : url.pathname;
  if (request.method !== 'GET' || url.origin !== ORIGIN || !FILES.has(key)) return;
  const document = request.mode === 'navigate';
  if (document && !calculatorPath(url.pathname)) return;
  // Assets never acquire arbitrary query variants in the cache.
  if (!document && url.search) return;
  event.respondWith((async () => {
    if (!document) {
      const client = event.clientId && await self.clients.get(event.clientId);
      if (!client || !calculatorPath(new URL(client.url).pathname)) return fetch(request);
    }
    const cache = await caches.open(CACHE);
    // Never load HTML for a partially evicted/corrupt release or repair it with newer assets.
    if (document && !await complete(cache, true)) {
      try { await prepare(); } catch { return unavailable(true); }
      if (!await complete(cache, true)) return unavailable(true);
    }
    const response = await cache.match(ORIGIN + key);
    if (!await valid(response, FILES.get(key))) return unavailable(document);
    return response;
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type !== 'PY_CALCULATOR_STATUS' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const source = event.source;
    if (!source?.url || new URL(source.url).origin !== ORIGIN || !calculatorPath(new URL(source.url).pathname)) return;
    const cache = await caches.open(CACHE);
    event.ports[0].postMessage({version: RELEASE.version, applicationVersion: RELEASE.applicationVersion, ready: await complete(cache, true), assets: RELEASE.assets.length, bytes: RELEASE.assets.reduce((n,a) => n + a.bytes, 0)});
  })());
});
