/* Targeted paired follow-up after a real benchmark regression, not a replacement baseline. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{stats}=require('./benchmark-pages.cjs');
const root=path.resolve(__dirname,'../..'),saved=JSON.parse(fs.readFileSync(path.join(root,'tmp/cloudflare-pages/benchmarks/cloudflare-staging.json'))),manifest=require('./pdf-manifest.json');
const byKey=new Map(manifest.objects.map(x=>[x.key,x]));
async function main(){
 assert(saved.passed&&!saved.localSimulation&&new URL(saved.base).hostname.endsWith('.pages.dev'));
 const choices=[...new Map(saved.previews.map(r=>[r.key,r])).values()].sort((a,b)=>a.bytes-b.bytes),keys=[choices[0].key,choices[Math.floor(choices.length/2)].key,choices.at(-1).key];
 const bases={github:'https://pymaths.co.uk/',cloudflare:saved.base},nonce='diagnosis-'+crypto.randomBytes(6).toString('hex'),rows=[];
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const pages={};for(const [name,base] of Object.entries(bases)){const p=await browser.newPage();const cd=await p.context().newCDPSession(p);await cd.send('Network.enable');await cd.send('Network.setCacheDisabled',{cacheDisabled:true});await p.goto(base);pages[name]=p;}
 for(const client of ['node','chrome'])for(const key of keys){
  const sample=async name=>{const url=new URL(key,bases[name]);url.searchParams.set('py_bench',nonce+'-'+client);let result;
   if(client==='node'){const t=performance.now(),r=await fetch(url,{redirect:'error'}),h=performance.now(),b=Buffer.from(await r.arrayBuffer());assert.equal(r.status,200);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),byKey.get(key).sha256);result={totalMs:performance.now()-t,ttfbMs:h-t,bytes:b.length,cache:r.headers.get('x-py-pdf-cache'),serverTiming:r.headers.get('server-timing'),ray:r.headers.get('cf-ray')};}
   else result=await pages[name].evaluate(async url=>{const t=performance.now(),r=await fetch(url,{cache:'no-store',redirect:'error'}),h=performance.now(),b=await r.arrayBuffer();if(r.status!==200)throw Error('PDF '+r.status);const d=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');const e=performance.getEntriesByName(url).at(-1);return {totalMs:performance.now()-t,ttfbMs:h-t,bytes:b.byteLength,sha256:d,cache:r.headers.get('x-py-pdf-cache'),serverTiming:r.headers.get('server-timing'),ray:r.headers.get('cf-ray'),protocol:e?.nextHopProtocol};},url.href);
   if(client==='chrome')assert.equal(result.sha256,byKey.get(key).sha256);return {client,name,key,...result};};
  for(const name of ['github','cloudflare'])await sample(name);
  for(let i=0;i<10;i++)for(const name of i%2?['cloudflare','github']:['github','cloudflare'])rows.push(await sample(name));
 }
 const summary=[];for(const client of ['node','chrome'])for(const key of keys)for(const name of ['github','cloudflare']){const a=rows.filter(x=>x.client===client&&x.key===key&&x.name===name);summary.push({client,key,name,bytes:byKey.get(key).size,totalMs:stats(a.map(x=>x.totalMs)),ttfbMs:stats(a.map(x=>x.ttfbMs)),cacheHits:a.filter(x=>x.cache==='HIT').length,protocols:[...new Set(a.map(x=>x.protocol).filter(Boolean))]});}
 const report={passed:true,startedAfterMainRun:true,liveTailDisabled:true,method:'10 alternating host pairs per key/client; both warmed; browser cache disabled; byte hashes checked; three PDF sizes. Targeted follow-up, not replacement baseline.',rows,summary};fs.writeFileSync(path.join(root,'tmp/cloudflare-pages/performance-investigation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(summary,null,2));
 }finally{await browser.close();}
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
