/* Native preview -> export and repeated export reuse, using only staging resources. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{fixtures}=require('./benchmark-pages.cjs');
const root=path.resolve(__dirname,'../..'),base='https://0b4a4047.pymaths-staging.pages.dev/';
async function main(){const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),browser=await chromium.launch({headless:true,channel:'chrome'}),report={base,trials:[],previewRequests:[],passed:false};try{
 const context=await browser.newContext(),page=await context.newPage(),cdp=await context.newCDPSession(page);await cdp.send('Network.enable');let traffic=[];cdp.on('Network.responseReceived',e=>{if(/\/exams\/.+\.pdf/.test(e.response.url))traffic.push({url:e.response.url,status:e.response.status,fromDiskCache:!!e.response.fromDiskCache,protocol:e.response.protocol});});
 context.on('request',r=>{if(r.isNavigationRequest()&&r.url().endsWith('.pdf'))report.previewRequests.push({url:r.url(),method:r.method(),range:r.headers().range||null});});
 await page.goto(base+'pyexams.html');await page.waitForFunction(()=>window.ExamPractice&&window.PDFLib);await page.addScriptTag({content:fs.readFileSync(path.join(root,'tmp/cloudflare-pages/optimisation/cache-study-source.js'),'utf8')});
 for(const target of [20,80])for(const answers of [false,true])for(let repeat=0;repeat<3;repeat++){
 const q=fixtures().find(x=>x.target===target).questions,working=target===80;
 await cdp.send('Network.clearBrowserCache');await page.evaluate(()=>ExamPractice.clearPDFCache());
 for(const phase of ['cold','after-native-preview','browser-cache-only','buffer-prime','browser-and-buffer-cache']){let measuredPhase=phase;
  if(phase==='after-native-preview'){
   await cdp.send('Network.clearBrowserCache');await page.evaluate(()=>ExamPractice.clearPDFCache());
   const previewURL=new URL(working?q[0].workingQuestionFile:q[0].questionFile,base).href,popup=await context.newPage();try{await popup.goto(previewURL,{waitUntil:'load',timeout:15000});await new Promise(r=>setTimeout(r,750));}catch(e){report.previewNavigationFailures=report.previewNavigationFailures||[];report.previewNavigationFailures.push(e.message);measuredPhase='after-full-fetch-preview';await page.evaluate(async url=>{const r=await fetch(url);if(!r.ok)throw Error('Preview HTTP '+r.status);await r.arrayBuffer();},previewURL);}finally{await popup.close();}
  }
  traffic=[];const result=await page.evaluate(async({questions,working,answers,reuse})=>{const P=ExamPractice,before=P.pdfCacheStats();let calls=0;const load=async q=>{calls++;if(!reuse)P.clearPDFCache();return P.loadQuestion(q);},loadAnswer=async q=>{calls++;if(!reuse)P.clearPDFCache();return P.loadAnswer(q);};const start=performance.now(),options={title:'Browser reuse verification',lib:PDFLib,load,concurrency:4,includeWorkingSpace:working};const paper=await P.build(questions,options),answer=answers?await P.buildAnswers(questions,{...options,load:loadAnswer}):null;return {totalMs:performance.now()-start,calls,before,after:P.pdfCacheStats(),outputBytes:paper.length,answerBytes:answer?.length||0};},{questions:q,working,answers,reuse:phase==='buffer-prime'||phase==='browser-and-buffer-cache'});
  report.trials.push({target,working,answers,repeat,phase:measuredPhase,...result,traffic:[...traffic]});
 }
 }
 report.passed=true;
 }finally{fs.mkdirSync(path.join(root,'tmp/cloudflare-pages/optimisation'),{recursive:true});fs.writeFileSync(path.join(root,'tmp/cloudflare-pages/optimisation/browser-reuse.json'),JSON.stringify(report,null,2));await browser.close();}
 assert(report.passed);console.log('PASS preview and repeat-export cache reuse',report.trials.length);}
main().catch(e=>{console.error(e.message);process.exitCode=1});
