// Real deployed-site verification. No mocked responses, local file serving or production edits.
// Run with PLAYWRIGHT_MODULE and optionally PY_EXAMS_BASE_URL / PY_EXAMS_LIVE_REPORT_DIR.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const all=require('../exams/data/exam-index.json'),C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js');
const root=path.resolve(__dirname,'..'),base=process.env.PY_EXAMS_BASE_URL||'https://pymaths.co.uk/';
const out=process.env.PY_EXAMS_LIVE_REPORT_DIR||path.join(root,'tmp/publish-further-y2-nm/live');fs.mkdirSync(out,{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),report={base,started:new Date().toISOString(),mockedResponses:false,filters:[],exports:[],errors:[]};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1024,height:1000},hasTouch:true,acceptDownloads:true}),page=await context.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  const indexResponse=await context.request.get(new URL('exams/data/exam-index.json?publication='+Date.now(),base).href);assert(indexResponse.ok());const live=await indexResponse.json();assert.deepEqual(live,all,'The deployed index must exactly match the approved local index');assert.equal(C.validateIndex(live).length,3116);report.questions=live.length;report.papers=new Set(live.map(require('../tools/exams/coverage.cjs').identity)).size;assert.equal(report.papers,160);report.indexSHA256=sha(JSON.stringify(live));
  console.log('PASS live index: all 3116 records exactly match the approved local index.');
  // A resumed browser phase may reuse a completed, same-index resource scan.
  const previous=process.env.PY_EXAMS_RESUME_RESOURCE_REPORT?JSON.parse(fs.readFileSync(process.env.PY_EXAMS_RESUME_RESOURCE_REPORT)):null;
  if(previous){assert.equal(previous.indexSHA256,report.indexSHA256);assert.equal(previous.questions,3116);assert.equal(previous.liveVariantPaths,9348);assert.equal(previous.newVariantHashes,153);assert.equal(previous.originalSourceHashes,21);Object.assign(report,{liveVariantPaths:9348,newVariantHashes:153,originalSourceHashes:21,resourceProofResumedFrom:process.env.PY_EXAMS_RESUME_RESOURCE_REPORT});console.log('PASS resumed resource proof: same exact index, 9348 live paths, 153 Y434 variant hashes and 21 source hashes already verified.');}
  else {
  // Check every question/support variant, not only files used in the sample exports.
  const files=[...new Set(live.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]))];assert.equal(files.length,9348);
  let next=0,done=0;const failed=[];
  await Promise.all(Array.from({length:8},async()=>{for(;;){const i=next++;if(i>=files.length)return;const file=files[i];let last;
   for(let attempt=0;attempt<3;attempt++){try{const r=await context.request.head(new URL(file,base).href,{timeout:45000});last=r.status();if(r.ok()&&/pdf/i.test(r.headers()['content-type']||'')){last=null;await r.dispose();break;}await r.dispose();}catch(e){last=e.message;}await pause(500*(attempt+1));}
   if(last!==null)failed.push({file,error:last});done++;if(done%500===0)console.log('Checked '+done+'/'+files.length+' live PDF paths.');
  }}));assert.deepEqual(failed,[]);report.liveVariantPaths=files.length;
  const imported=all.filter(q=>q.paperCode==='Y434/01'),inventory=require('../exams/reports/further-y2-nm-resource-audit-2026-12-03.json'),year1=all.filter(q=>q.paperCode==='Y414/01'),year1Inventory=require('../exams/reports/further-y1-nm-resource-audit-2026-12-01.json');
  // Check the new uploaded PDF bytes and all preserved official sources against local hashes.
  const exact=[...new Set([...imported.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]),...inventory.resources.map(r=>r.file),...year1.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]),...year1Inventory.resources.map(r=>r.file)])];
  next=0;await Promise.all(Array.from({length:4},async()=>{for(;;){const i=next++;if(i>=exact.length)return;const file=exact[i],r=await context.request.get(new URL(file,base).href,{timeout:60000});assert(r.ok(),file);const b=await r.body();assert.equal(b.subarray(0,4).toString(),'%PDF');assert.equal(sha(b),sha(fs.readFileSync(path.join(root,file))),file+' deployed bytes');await r.dispose();}}));report.newVariantHashes=153;report.originalSourceHashes=21;report.year1VariantHashes=180;report.year1OriginalSourceHashes=25;
  console.log('PASS 9348 live PDF paths; all 153 Y434 variants /21 originals and 180 Y414 variants /25 originals match local hashes.');
  }
  await page.goto(new URL('pyexams.html',base).href);await page.waitForFunction(()=>document.querySelector('#qualification').options.length>1);
  async function choose(scope){await page.selectOption('#qualification',scope.qualification);if(scope.yearGroup)await page.selectOption('#yearGroup',scope.yearGroup);if(scope.tier)await page.selectOption('#tier',scope.tier);if(scope.component)await page.selectOption('#component',scope.component);await page.waitForFunction(()=>document.querySelector('#topic').options.length>1);const expected=C.filter(live,scope).length;report.bankCounts??={};report.bankCounts[[scope.qualification,scope.tier||scope.yearGroup,scope.component||'All'].join(' / ')]=expected;}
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

  async function numericalFilters(yearGroup){
   const total=yearGroup==='Year 2'?51:60,expectedTags=yearGroup==='Year 2'?42:44,seenTags=new Set();
   const scope={qualification:'A-Level Further Maths',yearGroup,component:'Numerical Methods'};await choose(scope);
   const topics=await page.locator('#topic option').evaluateAll(o=>o.map(x=>x.value).filter(Boolean));assert.equal(topics.length,6);let combinations=0;
   for(const topic of topics){await page.selectOption('#topic',topic);let expected=C.filter(live,{...scope,topic});assert.equal(await page.locator('.question-row').count(),expected.length);await page.locator('#selectVisible').tap();await page.locator('#selectVisible').tap();
    const subs=await page.locator('#subtopic option').evaluateAll(o=>o.map(x=>x.value).filter(Boolean));
    for(const subtopic of subs){seenTags.add(subtopic);await page.selectOption('#subtopic',subtopic);expected=C.filter(live,{...scope,topic,subtopic});const actual=await page.locator('.question-row a').evaluateAll(a=>a.map(x=>x.getAttribute('href')).sort());assert.deepEqual(actual,expected.map(q=>q.questionFile).sort());assert.equal(await page.locator('#selectVisible').textContent(),'Select All ('+expected.length+')');combinations++;}await page.selectOption('#subtopic','');
   }
   assert.equal(seenTags.size,expectedTags);assert.equal(await page.locator('#selectedList li').count(),total);await page.locator('#clearSelection').click();
   const other=all.find(q=>q.id==='ocr-y410-01-2018-q1');await choose({qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Pure'});await page.selectOption('#topic',other.topic);await page.locator('.question-row').filter({has:page.locator('a[href="'+other.questionFile+'"]')}).locator('input').check();await choose(scope);await page.selectOption('#topic','Errors and accuracy');await page.selectOption('#subtopic','Extrapolation to the limit');const expected=C.filter(live,{...scope,topic:'Errors and accuracy',subtopic:'Extrapolation to the limit'});assert(expected.some(q=>q.topic!=='Errors and accuracy'));await page.locator('#selectVisible').tap();await page.locator('#selectVisible').tap();assert.equal(await page.locator('#selectedList li').count(),expected.length+1);await page.locator('#clearSelection').click();await page.selectOption('#subtopic','');
   report.filters.push({module:'Numerical Methods',yearGroup,topics:6,distinctSubtopics:seenTags.size,topicSubtopicCombinations:combinations,questions:total,secondaryFilteredSelectAll:expected.length,crossModuleSelectionRetention:true,selectionDeduplication:true});console.log('PASS live Numerical Methods '+yearGroup+': 6 topics, '+combinations+' exact question-set filters, secondary Select All and cross-module deduplication.');
  }
  await numericalFilters('Year 2');await numericalFilters('Year 1');

  const groups=[
   {name:'Numerical-Methods-Year-2',scope:{qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Numerical Methods'},questions:require('../tools/exams/create-further-y2-nm-bank-samples.cjs')},
   {name:'Numerical-Methods-Year-1',scope:{qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Numerical Methods'},questions:require('../tools/exams/create-further-y1-nm-bank-samples.cjs')},
   {name:'Further-Year-2',scope:{qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Pure'},questions:require('../tools/exams/create-further-y2-bank-samples.cjs')},
   {name:'Further-Year-1',scope:{qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Pure'},questions:['ocr-y410-01-2019-q3','ocr-y410-01-2020-q7','ocr-y410-01-2025-q7'].map(id=>all.find(q=>q.id===id))},
   ...['Higher','Foundation'].map(tier=>({name:'GCSE-'+tier,scope:{qualification:'GCSE Maths',tier},questions:[all.find(q=>q.tier===tier&&q.examYear===2018),all.find(q=>q.tier===tier&&q.examYear===2025&&q.paper==='P3')]})),
   ...['Year 1','Year 2'].map(yearGroup=>({name:'Maths-'+yearGroup.replace(' ','-'),scope:{qualification:'A-Level Maths',yearGroup},questions:[...['Pure','Mechanics','Statistics'].map(topic=>all.find(q=>q.qualification==='A-Level Maths'&&q.yearGroup===yearGroup&&q.topic===topic&&q.examYear===2025)),...(yearGroup==='Year 2'?[...all.filter(q=>q.paperCode==='H640/03'&&q.examYear===2025&&q.requiredMaterials?.length).slice(0,2)]:[])]}))
  ];
  for(const group of groups){await choose(group.scope);if(await page.locator('#clearSelection').isEnabled())await page.locator('#clearSelection').click();for(const q of group.questions){assert(q);if(group.scope.qualification==='A-Level Maths')await page.selectOption('#component',C.pupilComponent(q));await page.selectOption('#topic',q.topic);await page.selectOption('#examYear',String(q.examYear));await page.locator('.question-row').filter({has:page.locator('a[href="'+q.questionFile+'"]')}).locator('input').check();}
   const title='Live '+group.name;
   for(const working of [false,true])for(const answers of [false,true]){await page.locator('#createPractice').click();assert.equal(await page.locator('#includeAnswers').isChecked(),false);assert.equal(await page.locator('#includeWorkingSpace').isChecked(),false);await page.locator('#paperTitle').fill(title);await page.locator('#includeWorkingSpace').setChecked(working);await page.locator('#includeAnswers').setChecked(answers);
    const requested=[];const track=req=>{const u=new URL(req.url());if(u.pathname.endsWith('.pdf'))requested.push(decodeURIComponent(u.pathname).replace(/^\//,''));};page.on('request',track);
    const pending=page.waitForEvent('download',{timeout:120000});await page.locator('#buildPDF').click();const download=await pending;const filename=path.join(out,group.name+'-'+(working?'Working':'Compact')+(answers?'-With-Answers':'')+'.pdf');await download.saveAs(filename);let d=await lib.PDFDocument.load(fs.readFileSync(filename));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});
    const paperPages=d.getPageCount(),expected=group.questions.map(q=>working?q.workingQuestionFile:q.questionFile),materials=[...new Set(group.questions.flatMap(q=>(q.requiredMaterials||[]).map(m=>m.file)))];expected.push(...materials);
    let answerPages=0;if(answers){const pending=page.waitForEvent('download',{timeout:120000});await page.getByRole('link',{name:'Download answers / mark scheme',exact:true}).click();const a=await pending;await a.saveAs(filename.replace(/\.pdf$/,'-Answers.pdf'));d=await lib.PDFDocument.load(fs.readFileSync(filename.replace(/\.pdf$/,'-Answers.pdf')));answerPages=d.getPageCount();for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...group.questions.map(q=>q.answerFile));}
    page.off('request',track);assert.deepEqual(requested,expected,'Actual deployed PDF request order for '+group.name);report.exports.push({bank:group.name,working,answers,questions:group.questions.map(q=>q.id),sourceHeadings:group.questions.map(q=>P.sourceLines(q).join(' · ')),paperPages,answerPages,readingInserts:materials.length});console.log('PASS live export '+group.name+' working='+working+' answers='+answers+'.');
   }
  }
  assert.deepEqual(report.errors,[]);report.completed=new Date().toISOString();report.passed=true;
 }finally{fs.writeFileSync(path.join(out,'live-report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
})().catch(e=>{report.errors.push(String(e.stack||e));report.passed=false;fs.writeFileSync(path.join(out,'live-report.json'),JSON.stringify(report,null,2)+'\n');console.error(e);process.exitCode=1;});
