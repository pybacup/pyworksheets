const fs=require('node:fs'),path=require('node:path'),{stats}=require('./benchmark-pages.cjs');
// Negative percentages mean staging is faster. Zero baselines have no defined percentage.
function percentDifferences(baseline,staging){return Object.fromEntries(['median','p95','max'].map(k=>[k,Number.isFinite(baseline[k])&&baseline[k]>0&&Number.isFinite(staging[k])?100*(staging[k]-baseline[k])/baseline[k]:null]));}
function compare(a,b){
 if(a.localSimulation||b.localSimulation)throw Error('Local simulations cannot establish a real Cloudflare/GitHub regression.');
 if(!a.passed||!b.passed||a.manifestSHA256!==b.manifestSHA256||a.fixtureSHA256!==b.fixtureSHA256)throw Error('Reports must pass and use identical verified data/fixtures.');
 const baselineURL=new URL(a.base),stageURL=new URL(b.base);
 if(['localhost','127.0.0.1'].includes(baselineURL.hostname)||!stageURL.hostname.endsWith('.pages.dev'))throw Error('Compare a real baseline with the approved pages.dev staging origin.');
 const rows=[];
 for(const target of [20,50,80,100,200])for(const working of [false,true])for(const answers of [false,true])for(const phase of ['cold','warm']){
  const match=r=>r.target===target&&r.working===working&&r.answers===answers&&r.phase===phase;
  const base=stats(a.generation.filter(match).map(r=>r.totalMs)),stage=stats(b.generation.filter(match).map(r=>r.totalMs));
  if(!base.n||!stage.n)throw Error('Missing matrix cell');
  rows.push({target,working,answers,phase,baseline:base,staging:stage,percentDifference:percentDifferences(base,stage),medianRatio:stage.median/base.median,investigate:stage.median-base.median>1000&&stage.median>base.median*1.2});
 }
 const previews=['cold','warm'].map(phase=>{
  const x=a.previews.filter(r=>r.phase===phase),y=b.previews.filter(r=>r.phase===phase);
  if(!x.length||!y.length)throw Error('Missing preview measurements');
  if(JSON.stringify([...new Set(x.map(r=>r.key))].sort())!==JSON.stringify([...new Set(y.map(r=>r.key))].sort()))throw Error('Different preview resources');
  const baseline=stats(x.map(r=>r.totalMs)),staging=stats(y.map(r=>r.totalMs));
  return {phase,baseline,staging,percentDifference:percentDifferences(baseline,staging),stagingTTFB:stats(y.map(r=>r.ttfbMs)),investigate:phase==='warm'&&staging.p95>baseline.p95*1.25&&staging.p95-baseline.p95>50};
 });
 const concurrency=a.concurrency.map(x=>{
  const y=b.concurrency.find(r=>r.phase===x.phase&&r.logicalUsers===x.logicalUsers);
  if(!y||y.requests!==x.requests)throw Error('Different concurrency workload');
  return {phase:x.phase,logicalUsers:x.logicalUsers,requests:x.requests,baseline:x.latencyMs,staging:y.latencyMs,percentDifference:percentDifferences(x.latencyMs,y.latencyMs),baselineWallMs:x.wallMs,stagingWallMs:y.wallMs,stagingCacheHits:y.cacheHits,investigate:x.phase==='warm'&&y.latencyMs.p95>x.latencyMs.p95*1.25&&y.latencyMs.p95-x.latencyMs.p95>50};
 });
 const warm=b.generation.filter(r=>r.phase==='warm').flatMap(r=>r.requests),warmHits=warm.filter(r=>r.cache==='HIT').length,previewWarm=b.previews.filter(r=>r.phase==='warm'),cold=b.previews.filter(r=>r.phase==='cold');
 return {baseline:a.base,staging:b.base,rows,previews,concurrency,investigate:rows.filter(r=>r.investigate),previewWarnings:previews.filter(r=>r.investigate),concurrencyWarnings:concurrency.filter(r=>r.investigate),cacheEvidence:{generationWarmRequests:warm.length,generationWarmHits:warmHits,previewWarmRequests:previewWarm.length,previewWarmHits:previewWarm.filter(r=>r.cache==='HIT').length,previewColdMisses:cold.filter(r=>r.cache==='MISS').length,fullyConfirmedWarm:!!warm.length&&warmHits===warm.length&&previewWarm.every(r=>r.cache==='HIT')},concurrentPaperBuilds:{baseline:a.concurrentPaperBuilds,staging:b.concurrentPaperBuilds},acceptance:'Investigate generation >20% AND >1 second, warm preview/concurrent p95 >25% AND >50 ms, all errors and unconfirmed warm HITs. GitHub CDN cold is not controlled; small samples are not an SLA.'};
}
if(require.main===module){try{const [a,b,out]=process.argv.slice(2);const result=compare(JSON.parse(fs.readFileSync(a)),JSON.parse(fs.readFileSync(b)));if(out){const dest=path.resolve(out),tmp=path.resolve(__dirname,'../../tmp')+path.sep;if(!dest.startsWith(tmp))throw Error('Output must be in ignored tmp/.');fs.writeFileSync(dest,JSON.stringify(result,null,2));}console.log(JSON.stringify(result,null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={compare,percentDifferences};
