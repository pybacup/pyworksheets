/* Local-only integration harness. File-backed fake R2, NOT remote Cloudflare timing. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{Readable}=require('node:stream'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..');
class MemoryCache{
 constructor(maxBytes=64*1024*1024){this.items=new Map();this.bytes=0;this.maxBytes=maxBytes;}
 async match(req){const v=this.items.get(req.url);return v?new Response(v.body,{status:200,headers:v.headers}):undefined;}
 async put(req,response){if(response.status!==200)throw Error('Only complete 200 responses can be cached.');const body=new Uint8Array(await response.arrayBuffer());const old=this.items.get(req.url);if(old)this.bytes-=old.body.byteLength;this.items.delete(req.url);this.items.set(req.url,{body,headers:[...response.headers]});this.bytes+=body.byteLength;while(this.bytes>this.maxBytes&&this.items.size){const key=this.items.keys().next().value;this.bytes-=this.items.get(key).body.byteLength;this.items.delete(key);}}
 clear(){this.items.clear();this.bytes=0;}
}
async function start({port=0,out=path.join(root,'tmp/cloudflare-pages/site')}={}){
 const {createPdfWorker}=await import(pathToFileURL(path.join(root,'hosting/cloudflare/pdf-worker.mjs'))),m=JSON.parse(fs.readFileSync(path.join(root,'tools/r2/pdf-manifest.json'))),objects=Object.fromEntries(m.objects.map(r=>[r.key,[r.size,r.sha256]])),cache=new MemoryCache(),worker=createPdfWorker(objects,cache),stats={r2Gets:0,r2Heads:0,requests:0};
 const lookup=(key,body)=>{const meta=objects[key];if(!meta)return null;const f=path.join(root,key),s=fs.statSync(f);return {size:s.size,uploaded:s.mtime,customMetadata:{sha256:meta[1]},...(body?{body:Readable.toWeb(fs.createReadStream(f))}:{})};};
 const type=f=>({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain'})[path.extname(f)]||'application/octet-stream';
 const env={EXAM_PDFS:{async get(key){stats.r2Gets++;return lookup(key,true);},async head(key){stats.r2Heads++;return lookup(key,false);}},PY_ENV:'staging',ENABLE_BENCHMARKS:'true',PDF_CACHE_NAMESPACE:'local-v1',ASSETS:{async fetch(req){let p=new URL(req.url).pathname;if(p==='/')p='/index.html';const f=path.resolve(out,'.'+p);if(!f.startsWith(path.resolve(out)+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return new Response('Not found',{status:404});return new Response(req.method==='HEAD'?null:Readable.toWeb(fs.createReadStream(f)),{headers:{'Content-Type':type(f),'Cache-Control':'no-cache'}});}}};
 const pending=new Set();const server=http.createServer(async(req,res)=>{stats.requests++;try{const web=new Request('http://127.0.0.1:'+server.address().port+req.url,{method:req.method,headers:req.headers}),ctx={waitUntil(p){pending.add(p);p.finally(()=>pending.delete(p));}},answer=await worker.fetch(web,env,ctx);res.writeHead(answer.status,Object.fromEntries(answer.headers));if(answer.body)Readable.fromWeb(answer.body).on('error',()=>res.destroy()).pipe(res);else res.end();}catch{res.writeHead(500);res.end('Local harness error');}});
 await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 return {url:'http://127.0.0.1:'+server.address().port+'/',stats,cache,async close(){await Promise.allSettled([...pending]);await new Promise(r=>server.close(r));}};
}
if(require.main===module)start({port:Number(process.env.PORT||8788)}).then(s=>console.log('LOCAL fake-R2 staging at '+s.url)).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={start,MemoryCache};
