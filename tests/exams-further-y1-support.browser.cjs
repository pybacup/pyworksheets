const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../assets/exams/core.js');
const root=path.resolve(__dirname,'..'),all=require('../exams/data/exam-index.json');
const samples=['ocr-y410-01-2019-q3','ocr-y410-01-2020-q7','ocr-y410-01-2025-q7'].map(id=>all.find(q=>q.id===id));
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome'});try{
 const page=await browser.newPage({viewport:{width:1024,height:900},hasTouch:true}),errors=[],requested=[];let fail=false,downloads=0;
 page.on('pageerror',e=>errors.push(e.message));page.on('download',()=>downloads++);
 await page.route('**/*',route=>{const rel=new URL(route.request().url()).pathname.slice(1),file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404});if(rel.endsWith('.pdf'))requested.push(rel);if(fail&&rel===samples[0].answerFile)return route.fulfill({status:404});return route.fulfill({body:fs.readFileSync(file),contentType:({'.js':'application/javascript','.json':'application/json','.css':'text/css','.pdf':'application/pdf','.png':'image/png','.svg':'image/svg+xml'})[path.extname(file)]||'text/html'});});
 await page.goto('http://further.test/pyexams.html');await page.selectOption('#qualification','A-Level Further Maths');await page.selectOption('#yearGroup','Year 1');await page.selectOption('#component','Pure');
 await page.waitForFunction(()=>document.querySelector('#topic').options.length>1);
 const topics=await page.locator('#topic option').evaluateAll(opts=>opts.map(o=>o.value).filter(Boolean));let total=0;
 for(const topic of topics){await page.selectOption('#topic',topic);const count=all.filter(q=>q.qualification==='A-Level Further Maths'&&q.yearGroup==='Year 1'&&q.component==='Pure'&&(q.topic===topic||q.topics?.includes(topic))).length;assert.equal(await page.locator('.question-row').count(),count);assert.equal(await page.locator('#selectVisible').textContent(),'Select All ('+count+')');await page.locator('#selectVisible').tap();await page.locator('#selectVisible').tap();total+=count;
 const subs=await page.locator('#subtopic option').evaluateAll(opts=>opts.map(o=>o.value).filter(Boolean));
 for(const subtopic of subs){await page.selectOption('#subtopic',subtopic);const expected=C.filter(all,{qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Pure',topic,subtopic});assert.equal(await page.locator('.question-row').count(),expected.length);assert.equal(await page.locator('#selectVisible').textContent(),'Select All ('+expected.length+')');}
 await page.selectOption('#subtopic','');}
 assert(total>=72);assert.equal(await page.locator('#selectedList li').count(),72);await page.locator('#clearSelection').click();
 for(const q of samples){await page.selectOption('#topic',q.topic);await page.locator('.question-row').filter({has:page.locator(`a[href="${q.questionFile}"]`)}).locator('input').check();}
 for(const mode of ['off','compact','working-only','working']){
  await page.locator('#createPractice').click();assert.equal(await page.locator('#includeAnswers').isChecked(),false);assert.equal(await page.locator('#includeWorkingSpace').isChecked(),false);assert(await page.locator('#includeWorkingSpace').isEnabled());
  if(mode==='compact'||mode==='working')await page.locator('#includeAnswers').tap();if(mode.startsWith('working'))await page.locator('#includeWorkingSpace').tap();await page.locator('#paperTitle').fill('Core Pure Practice');
  for(const width of [1440,1024,390]){await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  requested.length=0;const pending=page.waitForEvent('download');await page.locator('#buildPDF').click();const download=await pending;assert.equal(download.suggestedFilename(),'PY-Maths-Core-Pure-Practice.pdf');
  const bytes=fs.readFileSync(await download.path()),doc=await lib.PDFDocument.load(bytes);for(const p of doc.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});
  const expected=samples.map(q=>mode.startsWith('working')?q.workingQuestionFile:q.questionFile);
  if(mode==='compact'||mode==='working'){expected.push(...samples.map(q=>q.answerFile));const pending=page.waitForEvent('download');await page.getByRole('link',{name:'Download answers / mark scheme',exact:true}).click();const answer=await pending;assert.equal(answer.suggestedFilename(),'PY-Maths-Core-Pure-Practice-Answers.pdf');const d=await lib.PDFDocument.load(fs.readFileSync(await answer.path()));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});}
  else assert.equal(await page.getByRole('link',{name:'Download answers / mark scheme',exact:true}).count(),0);
  assert.deepEqual(requested,expected);console.log('PASS '+mode+': correct ordered PDFs and A4 downloads');
 }
 // Failure keeps selections and prevents an incomplete question/answer download pair.
 await page.locator('#createPractice').click();await page.locator('#includeAnswers').check();fail=true;const before=downloads;await page.locator('#buildPDF').click();await page.getByText(/Question 3: PDF request returned HTTP 404/).waitFor();assert.equal(downloads,before);assert.equal(await page.locator('#downloadResult a').count(),0);assert.equal(await page.locator('#selectedList li').count(),3);assert.deepEqual(errors,[]);
 console.log('PASS defaults OFF, mouse/touch selection, responsive dialog, missing-file reporting; no browser errors');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
