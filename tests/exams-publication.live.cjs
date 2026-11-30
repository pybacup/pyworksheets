// Real deployed-site verification. No mocked responses, local file serving or production edits.
// Run with PLAYWRIGHT_MODULE and optionally PY_EXAMS_BASE_URL / PY_EXAMS_LIVE_REPORT_DIR.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const all=require('../exams/data/exam-index.json'),C=require('../assets/exams/core.js');
const root=path.resolve(__dirname,'..'),base=process.env.PY_EXAMS_BASE_URL||'https://pymaths.co.uk/';
const out=process.env.PY_EXAMS_LIVE_REPORT_DIR||path.join(root,'tmp/publish-further-y2/live');fs.mkdirSync(out,{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),report={base,started:new Date().toISOString(),mockedResponses:false,filters:[],exports:[],errors:[]};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1024,height:1000},hasTouch:true,acceptDownloads:true}),page=await context.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  const indexResponse=await context.request.get(new URL('exams/data/exam-index.json?publication='+Date.now(),base).href);assert(indexResponse.ok());const live=await indexResponse.json();assert.deepEqual(live,all,'The deployed index must exactly match the approved local index');assert.equal(C.validateIndex(live).length,3005);report.questions=live.length;report.indexSHA256=sha(JSON.stringify(live));
  console.log('PASS live index: all 3005 records exactly match the approved local index.');
  // Check every question/support variant, not only files used in the sample exports.
  const files=[...new Set(live.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]))];assert.equal(files.length,9015);
  let next=0,done=0;const failed=[];
  await Promise.all(Array.from({length:8},async()=>{for(;;){const i=next++;if(i>=files.length)return;const file=files[i];let last;
   for(let attempt=0;attempt<3;attempt++){try{const r=await context.request.head(new URL(file,base).href,{timeout:45000});last=r.status();if(r.ok()&&/pdf/i.test(r.headers()['content-type']||'')){last=null;await r.dispose();break;}await r.dispose();}catch(e){last=e.message;}await pause(500*(attempt+1));}
   if(last!==null)failed.push({file,error:last});done++;if(done%500===0)console.log('Checked '+done+'/'+files.length+' live PDF paths.');
  }}));assert.deepEqual(failed,[]);report.liveVariantPaths=files.length;
  const y2=all.filter(q=>q.paperCode==='Y420/01'),inventory=require('../exams/reports/further-y2-archive-preservation-2026-11-30.json');
  // Check the new uploaded PDF bytes and all preserved official sources against local hashes.
  const exact=[...y2.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]),...inventory.resources.map(r=>r.file)];
  next=0;await Promise.all(Array.from({length:4},async()=>{for(;;){const i=next++;if(i>=exact.length)return;const file=exact[i],r=await context.request.get(new URL(file,base).href,{timeout:60000});assert(r.ok(),file);const b=await r.body();assert.equal(b.subarray(0,4).toString(),'%PDF');assert.equal(sha(b),sha(fs.readFileSync(path.join(root,file))),file+' deployed bytes');await r.dispose();}}));report.newVariantHashes=348;report.originalSourceHashes=21;
  console.log('PASS 9015 live PDF paths; all 348 new variants and 21 official sources match local hashes.');
  await page.goto(new URL('pyexams.html',base).href);await page.waitForFunction(()=>document.querySelector('#qualification').options.length>1);
  async function choose(scope){await page.selectOption('#qualification',scope.qualification);if(scope.yearGroup)await page.selectOption('#yearGroup',scope.yearGroup);if(scope.tier)await page.selectOption('#tier',scope.tier);if(scope.component)await page.selectOption('#component',scope.component);await page.waitForFunction(()=>document.querySelector('#topic').options.length>1);}
  async function filters(yearGroup){const scope={qualification:'A-Level Further Maths',yearGroup,component:'Pure'};await choose(scope);const topics=await page.locator('#topic option').evaluateAll(o=>o.map(x=>x.value).filter(Boolean));if(yearGroup==='Year 2')assert.equal(topics.length,10);const selected=new Set();let combinations=0;
   for(const topic of topics){await page.selectOption('#topic',topic);let expected=C.filter(live,{...scope,topic});assert.equal(await page.locator('.question-row').count(),expected.length);assert.equal(await page.locator('#selectVisible').textContent(),'Select All ('+expected.length+')');await page.locator('#selectVisible').tap();await page.locator('#selectVisible').tap();expected.forEach(q=>selected.add(q.id));assert.equal(await page.locator('#selectedList li').count(),selected.size);
    const subs=await page.locator('#subtopic option').evaluateAll(o=>o.map(x=>x.value).filter(Boolean));
    for(const subtopic of subs){await page.selectOption('#subtopic',subtopic);expected=C.filter(live,{...scope,topic,subtopic});assert.equal(await page.locator('.question-row').count(),expected.length);assert.equal(await page.locator('#selectVisible').textContent(),'Select All ('+expected.length+')');combinations++;}
    await page.selectOption('#subtopic','');
   }
   assert.equal(selected.size,yearGroup==='Year 1'?72:116);await page.locator('#clearSelection').click();
   // Select All must use a secondary-subtopic filter and preserve an existing other-topic choice.
   const bank=C.filter(live,scope),tag=yearGroup==='Year 1'?'Matrix inverses':'Determinants',topic='Matrices',expected=C.filter(live,{...scope,topic,subtopic:tag}),other=bank.find(q=>!expected.some(e=>e.id===q.id));
   await page.selectOption('#topic',other.topic);await page.locator('.question-row').filter({has:page.locator('a[href="'+other.questionFile+'"]')}).locator('input').check();await page.selectOption('#topic',topic);await page.selectOption('#subtopic',tag);await page.locator('#selectVisible').tap();await page.locator('#selectVisible').tap();assert.equal(await page.locator('#selectedList li').count(),expected.length+1);await page.locator('#clearSelection').click();await page.selectOption('#subtopic','');
   report.filters.push({yearGroup,topics:topics.length,topicSubtopicCombinations:combinations,questions:selected.size,filteredSelectAll:expected.length,selectionDeduplication:true});console.log('PASS live '+yearGroup+': all topics, '+combinations+' secondary filters, filtered Select All and deduplication.');
  }
  await filters('Year 2');await filters('Year 1');
  const groups=[
   {name:'Further-Year-2',scope:{qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Pure'},questions:require('../tools/exams/create-further-y2-bank-samples.cjs')},
   {name:'Further-Year-1',scope:{qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Pure'},questions:['ocr-y410-01-2019-q3','ocr-y410-01-2020-q7','ocr-y410-01-2025-q7'].map(id=>all.find(q=>q.id===id))},
   ...['Higher','Foundation'].map(tier=>({name:'GCSE-'+tier,scope:{qualification:'GCSE Maths',tier},questions:[all.find(q=>q.tier===tier&&q.examYear===2018),all.find(q=>q.tier===tier&&q.examYear===2025&&q.paper==='P3')]})),
   ...['Year 1','Year 2'].map(yearGroup=>({name:'Maths-'+yearGroup.replace(' ','-'),scope:{qualification:'A-Level Maths',yearGroup},questions:[...['Pure','Mechanics','Statistics'].map(topic=>all.find(q=>q.qualification==='A-Level Maths'&&q.yearGroup===yearGroup&&q.topic===topic&&q.examYear===2025)),...(yearGroup==='Year 2'?[all.find(q=>q.paperCode==='H640/03'&&q.examYear===2025&&q.requiredMaterials?.length)]:[])]}))
  ];
  for(const group of groups){await choose(group.scope);if(await page.locator('#clearSelection').isEnabled())await page.locator('#clearSelection').click();for(const q of group.questions){assert(q);if(group.scope.qualification==='A-Level Maths')await page.selectOption('#component',C.pupilComponent(q));await page.selectOption('#topic',q.topic);await page.selectOption('#examYear',String(q.examYear));await page.locator('.question-row').filter({has:page.locator('a[href="'+q.questionFile+'"]')}).locator('input').check();}
   const title='Live '+group.name;
   for(const working of [false,true])for(const answers of [false,true]){await page.locator('#createPractice').click();assert.equal(await page.locator('#includeAnswers').isChecked(),false);assert.equal(await page.locator('#includeWorkingSpace').isChecked(),false);await page.locator('#paperTitle').fill(title);await page.locator('#includeWorkingSpace').setChecked(working);await page.locator('#includeAnswers').setChecked(answers);
    const requested=[];const track=req=>{const u=new URL(req.url());if(u.pathname.endsWith('.pdf'))requested.push(decodeURIComponent(u.pathname).replace(/^\//,''));};page.on('request',track);
    const pending=page.waitForEvent('download',{timeout:120000});await page.locator('#buildPDF').click();const download=await pending;const filename=path.join(out,group.name+'-'+(working?'Working':'Compact')+(answers?'-With-Answers':'')+'.pdf');await download.saveAs(filename);let d=await lib.PDFDocument.load(fs.readFileSync(filename));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});
    const paperPages=d.getPageCount(),expected=group.questions.map(q=>working?q.workingQuestionFile:q.questionFile),materials=[...new Set(group.questions.flatMap(q=>(q.requiredMaterials||[]).map(m=>m.file)))];expected.push(...materials);
    let answerPages=0;if(answers){const pending=page.waitForEvent('download',{timeout:120000});await page.getByRole('link',{name:'Download answers / mark scheme',exact:true}).click();const a=await pending;await a.saveAs(filename.replace(/\.pdf$/,'-Answers.pdf'));d=await lib.PDFDocument.load(fs.readFileSync(filename.replace(/\.pdf$/,'-Answers.pdf')));answerPages=d.getPageCount();for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...group.questions.map(q=>q.answerFile));}
    page.off('request',track);assert.deepEqual(requested,expected,'Actual deployed PDF request order for '+group.name);report.exports.push({bank:group.name,working,answers,questions:group.questions.map(q=>q.id),paperPages,answerPages,readingInserts:materials.length});console.log('PASS live export '+group.name+' working='+working+' answers='+answers+'.');
   }
  }
  assert.deepEqual(report.errors,[]);report.completed=new Date().toISOString();report.passed=true;
 }finally{fs.writeFileSync(path.join(out,'live-report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
})().catch(e=>{report.errors.push(String(e.stack||e));report.passed=false;fs.writeFileSync(path.join(out,'live-report.json'),JSON.stringify(report,null,2)+'\n');console.error(e);process.exitCode=1;});
