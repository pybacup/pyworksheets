const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const all=require('./helpers/exam-history.cjs').beforeNumericalPilot(require('../exams/data/exam-index.json')),plan=require('../tools/exams/further-y1-support-plan.json'),samples=require('../tools/exams/create-further-y1-support-samples.cjs');
const root=path.resolve(__dirname,'..'),items=plan.papers.flatMap(p=>p.questions),ids=new Set(items.map(q=>q.id)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const taxonomy=require('../tools/exams/normalise-further-pure-taxonomy.cjs');
const year2=require('../tools/exams/further-y2-june-2025-y420-01-plan.json'),year2ids=new Set([...year2.questions,...require('../tools/exams/further-y2-bank-plan.json').papers.flatMap(p=>p.questions)].map(q=>q.record.id));
test('72 existing Further Year 1 records gain only seven support fields; all other data is preserved',()=>{
 assert.equal(items.length,72);assert.equal(ids.size,72);assert.equal(plan.papers.length,8);assert.equal(all.length,plan.baselineCount+year2ids.size);
 // Reconstruct the pre-provenance-migration view for the historical snapshot.
 // The new fields and corrected mappings have separate exact regression checks.
 const y1=require('../tools/exams/alevel-y1-bank-plan.json').papers.flatMap(p=>p.questions);
 const old=all.filter(q=>!ids.has(q.id)&&!year2ids.has(q.id)).map(q=>{const copy={...q};if(q.qualification==='GCSE Maths'){delete copy.answerSourceFile;delete copy.answerSourcePages;}const item=y1.find(i=>i.record.id===q.id);if(item)copy.sourcePages=[...new Set(item.compact.flat().map(r=>r.page))].sort((a,b)=>a-b);return copy;});assert.equal(old.length,plan.nonTargetCount);assert.equal(sha(JSON.stringify(old)),plan.nonTargetSHA256);
 for(const item of items){const q=all.find(q=>q.id===item.id);assert.deepEqual(q,taxonomy.apply({...item.original,...item.additions}));assert.equal(Object.keys(item.additions).length,7);assert.equal(sha(fs.readFileSync(path.join(root,q.questionFile))),item.compactSHA256);}
 assert.equal(C.validateIndex(structuredClone(all)).length,all.length);assert.equal(new Set(all.map(q=>q.id)).size,all.length);
});
test('eight source trios, 60 marks per paper, 216 unique question/support references and valid page ranges',async()=>{
 const files=new Set(),identities=new Set();
 for(const paper of plan.papers){assert.equal(paper.questions.reduce((n,q)=>n+q.original.marks,0),60);const sources={};
  for(const [kind,file] of Object.entries(paper.sources)){const bytes=fs.readFileSync(path.join(root,file));assert.equal(sha(bytes),paper.sourceHashes[kind]);sources[kind]=await lib.PDFDocument.load(bytes);}
  assert.deepEqual(paper.questions.map(q=>+q.original.question),paper.questions.map((_,i)=>i+1));
  for(const item of paper.questions){const q=all.find(q=>q.id===item.id),identity=[q.paperCode,q.examYear,q.series,q.question].join('|');assert(!identities.has(identity));identities.add(identity);
   for(const [mode,field] of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){const file=q[field];assert(!files.has(file));files.add(file);const bytes=fs.readFileSync(path.join(root,file));assert.equal(sha(bytes),item[mode+'SHA256']);const d=await lib.PDFDocument.load(bytes);assert(d.getPageCount()>0);if(mode!=='compact')assert.equal(d.getPageCount(),item[mode+'PageCount']);}
   for(const [kind,regions,field] of [['question',item.questionRegions,'sourcePages'],['answerBooklet',item.workingRegions,'answerBookletPages'],['markScheme',item.answerRegions,'answerSourcePages']]){
    assert.deepEqual(q[field],[...new Set(regions.map(r=>r.page))].sort((a,b)=>a-b));
    for(const r of regions){assert(Number.isInteger(r.page)&&r.page>=1&&r.page<=sources[kind].getPageCount());const p=sources[kind].getPage(r.page-1);assert(r.left>=0&&r.right<=p.getWidth()&&r.top>=0&&r.bottom<=p.getHeight()&&r.top<r.bottom&&r.left<r.right);}
   }
  }
 }
 assert.equal(files.size,216);assert.equal(identities.size,72);
});
test('continuations, unnumbered alternatives and Argand answer spaces use the correct PDF pages',()=>{
 const q=id=>all.find(e=>e.id===id);
 assert.deepEqual(q('ocr-y410-01-2018-q10').answerBookletPages,[11,12]);
 assert.deepEqual(q('ocr-y410-01-2019-q3').answerSourcePages,[7,8]);
 assert.deepEqual(q('ocr-y410-01-2020-q7').answerSourcePages,[9,10]);
 assert.deepEqual(q('ocr-y410-01-2020-q9').answerSourcePages,[10,11]);
 assert.deepEqual(q('ocr-y410-01-2025-q5').answerSourcePages,[16,17,18]);
 assert.deepEqual(q('ocr-y410-01-2025-q7').answerBookletPages,[8,9]);
 const paper=plan.papers.find(p=>p.year===2020),a=paper.questions.find(q=>q.id.endsWith('-q1')).answerRegions[0],b=paper.questions.find(q=>q.id.endsWith('-q2')).answerRegions[0];
 assert(a.bottom>242.0736);assert.equal(a.bottom,b.top);assert(b.top<243.7);
});
test('Further Year 1 filters and Select All preserve counts, ordering and nonduplicate basket entries',()=>{
 const f={qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Pure'},visible=C.filter(all,f);assert.equal(visible.length,72);
 for(const p of plan.papers)assert.equal(C.filter(all,{...f,examYear:p.year}).length,p.questions.length);
 const basket=new P.Basket();basket.add(all.find(q=>q.tier==='Higher'));for(let i=0;i<2;i++)for(const q of visible)basket.add(q);assert.equal(basket.items.length,73);assert.deepEqual(basket.items.slice(1).map(q=>q.id),visible.map(q=>q.id));
 for(const topic of C.unique(visible.map(q=>q.topic)))assert(C.filter(all,{...f,topic}).length>0);
});
test('compact, official working space and official answers export A4 with unchanged source order/labels',async()=>{
 let compactPages;const compactBefore=await P.build(samples.map(q=>items.find(i=>i.id===q.id).original),{title:'Core Pure Practice',lib,load:q=>fs.readFileSync(path.join(root,q.questionFile))});
 for(const mode of ['compact','working','answers']){const loaded=[],labels=[],adapter={...lib,PDFDocument:{load:lib.PDFDocument.load.bind(lib.PDFDocument),create:async()=>{const d=await lib.PDFDocument.create(),add=d.addPage.bind(d);d.addPage=(...args)=>{const p=add(...args),draw=p.drawText.bind(p);p.drawText=(text,opts)=>{labels.push(text);return draw(text,opts);};return p;};return d;}}};
  const bytes=await(mode==='answers'?P.buildAnswers:P.build)(samples,{title:'Core Pure Practice',lib:adapter,includeWorkingSpace:mode==='working',load:q=>{loaded.push(q.questionFile);return fs.readFileSync(path.join(root,q.questionFile));}});
  const d=await lib.PDFDocument.load(bytes);for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});assert.deepEqual(loaded,samples.map(q=>q[mode==='answers'?'answerFile':mode==='working'?'workingQuestionFile':'questionFile']));
  for(const q of samples)assert(labels.some(s=>s.includes(q.series)&&s.includes('Question '+q.question+' · '+q.marks+' marks')));
  if(mode==='compact'){compactPages=d.getPageCount();const before=await lib.PDFDocument.load(compactBefore);assert.equal(before.getPageCount(),compactPages);}
  if(mode==='working')assert(d.getPageCount()>compactPages);
 }
 assert.throws(()=>P.requireAnswers([{...samples[0],answerFile:undefined}]),/Missing official mark scheme/);
});
