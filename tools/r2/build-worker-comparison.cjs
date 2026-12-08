/* Local preparation only: private R2 comparison service with no production domains. */
const fs=require('node:fs'),path=require('node:path'),{sourceFiles}=require('./build-pages.cjs');
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'tmp/cloudflare-pages/worker-comparison');
function build(){
 fs.mkdirSync(path.join(dir,'site'),{recursive:true});
 const files=sourceFiles();for(const file of files){const dest=path.join(dir,'site',file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,file),dest);}
 fs.writeFileSync(path.join(dir,'site','robots.txt'),'User-agent: *\nDisallow: /\n');
 fs.writeFileSync(path.join(dir,'site','404.html'),'<!doctype html><title>Not found</title><h1>Page not found</h1>');
 const m=require('./pdf-manifest.json'),objects=Object.fromEntries(m.objects.map(x=>[x.key,[x.size,x.sha256]]));
 let source=fs.readFileSync(path.join(root,'hosting/cloudflare/pdf-worker.mjs'),'utf8').replace('/*__PDF_OBJECTS__*/ {}',JSON.stringify(objects)).replace("url.hostname.endsWith('.pages.dev')", "(url.hostname.endsWith('.pages.dev') || url.hostname.endsWith('.workers.dev'))");
 source=source.replace('const cache = cacheOverride || globalThis.caches?.default;',"const cache = env.PDF_INNER_CACHE === 'off' ? null : cacheOverride || globalThis.caches?.default;");
 source=source.replace('export default createPdfWorker(PDF_OBJECTS);',`const pdfWorker=createPdfWorker(PDF_OBJECTS);
export default {async fetch(request,env,ctx){
 const response=await pdfWorker.fetch(request,env,ctx),headers=new Headers(response.headers);
 headers.set('X-PY-Architecture','worker-comparison');
 headers.set('X-PY-Invocation',crypto.randomUUID());
 headers.set('X-Robots-Tag','noindex, nofollow');
 // Worker-level caching uses this standard header. Static resources remain explicitly fresh.
 if(!new URL(request.url).pathname.endsWith('.pdf'))headers.set('Cache-Control','no-store');
 return new Response(response.body,{status:response.status,headers});
}};`);
 fs.writeFileSync(path.join(dir,'worker.mjs'),source);
 console.log(JSON.stringify({output:dir,staticFiles:files.length+2,workerBytes:Buffer.byteLength(source),pdfFiles:0,privateBinding:'EXAM_PDFS',objects:m.objectCount}));
}
if(require.main===module)build();module.exports={build};
