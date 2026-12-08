const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path'),{pathToFileURL}=require('node:url');
test('warm native ranges return cached partial bytes directly without re-slicing or an R2 read',async()=>{
 const {createPdfWorker}=await import(pathToFileURL(path.resolve('hosting/cloudflare/pdf-worker.mjs'))),key='exams/questions/native.pdf',bytes=Buffer.from('%PDF-1.7 0123456789abcdefghijklmnop'),sha=crypto.createHash('sha256').update(bytes).digest('hex');let lookups=0;
 const cache={async match(r){lookups++;const range=r.headers.get('Range');if(!range)return new Response(bytes,{headers:{'Last-Modified':'Mon, 07 Dec 2026 12:00:00 GMT'}});assert.equal(range,`bytes=${bytes.length-4}-${bytes.length-1}`);return new Response(bytes.subarray(-4),{status:206,headers:{'Content-Range':`bytes ${bytes.length-4}-${bytes.length-1}/${bytes.length}`,'Last-Modified':'Mon, 07 Dec 2026 12:00:00 GMT'}});}};
 const worker=createPdfWorker({[key]:[bytes.length,sha]},cache),env={EXAM_PDFS:{get(){throw Error('must not reach R2');}}};
 let r=await worker.fetch(new Request('https://test.pages.dev/'+key,{headers:{Range:'bytes=-4'}}),env,{});assert.equal(r.status,206);assert.equal(r.headers.get('Content-Length'),'4');assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes.subarray(-4));
 r=await worker.fetch(new Request('https://test.pages.dev/'+key,{headers:{Range:'bytes=-4','If-Range':'"old"'}}),env,{});assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),bytes);assert.equal(lookups,2);
});
