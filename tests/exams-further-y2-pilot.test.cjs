const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const P=require('../assets/exams/practice.js'),C=require('../assets/exams/core.js'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js'),provenance=require('../tools/exams/provenance.cjs');
const plan=require('../tools/exams/further-y2-june-2025-y420-01-plan.json'),all=require('./helpers/exam-history.cjs').beforeNumericalPilot(require('../exams/data/exam-index.json')),samples=require('../tools/exams/create-further-y2-pilot-samples.cjs');
const root=path.resolve(__dirname,'..'),ids=new Set(plan.questions.map(q=>q.record.id)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const taxonomy=require('../tools/exams/normalise-further-pure-taxonomy.cjs');
test('Y420 pilot adds exactly 17 records / 144 marks while all original 2889 records remain unchanged',()=>{
 assert.equal(plan.baselineCount,2889);assert.equal(plan.questions.length,17);assert.equal(ids.size,17);const old=all.filter(q=>q.paperCode!=='Y420/01').map(taxonomy.before);assert.equal(old.length,2889);assert.equal(sha(JSON.stringify(old)),plan.baselineSHA256);assert.equal(all.length,3005);
 assert.equal(all.filter(q=>q.tier==='Higher').length,997);assert.equal(all.filter(q=>q.tier==='Foundation').length,1260);
 assert.deepEqual(plan.questions.map(q=>+q.record.question),Array.from({length:17},(_,i)=>i+1));assert.deepEqual(plan.questions.map(q=>q.record.marks),[4,4,5,7,4,9,8,7,10,4,14,8,11,10,9,12,18]);
 assert.equal(plan.questions.reduce((s,q)=>s+q.record.marks,0),144);for(const q of plan.questions)assert.deepEqual(all.find(r=>r.id===q.record.id),taxonomy.apply(q.record));
 assert.equal(new Set(all.map(q=>q.id)).size,3005);assert.equal(provenance.validate(all,{expected:require('./helpers/exam-history.cjs').expectedFor(all)}).variantReferences,9015);
});
test('three correct original sources and all 51 unique individual PDFs retain their reviewed hashes and pages',async()=>{
 const sources={};for(const [kind,file]of Object.entries(plan.sources)){const bytes=fs.readFileSync(path.join(root,file));assert.equal(sha(bytes),plan.sourceHashes[kind]);sources[kind]=await lib.PDFDocument.load(bytes);}
 assert.equal(sources.question.getPageCount(),12);assert.equal(sources.answerBooklet.getPageCount(),24);assert.equal(sources.markScheme.getPageCount(),40);
 const files=new Set();for(const q of plan.questions){for(const [mode,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){const file=q.record[field];assert(!files.has(file));files.add(file);const bytes=fs.readFileSync(path.join(root,file));assert.equal(sha(bytes),q[mode+'SHA256']);const d=await lib.PDFDocument.load(bytes);assert.equal(d.getPageCount(),q[mode].length);for(const p of d.getPages())assert(p.getWidth()>0&&p.getHeight()>0);
  for(const group of q[mode])for(const r of group){const p=sources[r.source].getPage(r.page-1);assert(r.page>=1&&r.top>=0&&r.bottom<=p.getHeight()&&r.left>=0&&r.right<=p.getWidth()&&r.bottom>r.top);}}
  assert.deepEqual(q.record.sourcePages,provenance.pages(q.compact.flat().filter(r=>r.source==='question')));assert.deepEqual(q.record.answerBookletPages,provenance.pages(q.working.flat().filter(r=>r.source==='answerBooklet')));assert.deepEqual(q.record.answerSourcePages,provenance.pages(q.answers.flat()));
 }assert.equal(files.size,51);
});
test('notation, shared context and headerless official-answer continuations have explicit safeguards',()=>{
 const q=n=>plan.questions[n-1];assert.deepEqual(q(6).record.sourcePages,[3]);assert(q(13).compact[0][0].top<498.2742);assert(q(12).compact[0][0].bottom<=494);
 assert.deepEqual(q(9).record.answerSourcePages,[20,21,22]);assert.deepEqual(q(11).record.answerSourcePages,[24,25,26]);assert.deepEqual(q(13).record.answerSourcePages,[29,30]);assert.deepEqual(q(16).record.answerSourcePages,[34,35,36,37]);
 assert.deepEqual(plan.questions.flatMap(q=>q.record.answerSourcePages),Array.from({length:29},(_,i)=>i+11));
 assert.deepEqual(q(14).record.answerBookletPages,[16,17]);assert.deepEqual(q(17).record.answerBookletPages,[21,22]);assert.deepEqual(q(17).record.sourcePages,[9]);
});
test('proposed taxonomy is precise, reuses common skills and exposes genuine secondary skills',()=>{
 const counts={};for(const q of plan.questions){const r=q.record;assert.equal(r.qualification,'A-Level Further Maths');assert.equal(r.yearGroup,'Year 2');assert.equal(r.component,'Pure');assert.equal(r.examBoard,'OCR');assert.equal(r.paperCode,'Y420/01');assert.equal(r.examYear,2025);assert.equal(r.series,'June');assert.equal(r.examDate,'2025-05-22');assert(plan.taxonomy.includes(r.topic));assert(r.subtopics.includes(r.subtopic));assert.equal(new Set(r.subtopics).size,r.subtopics.length);counts[r.topic]=(counts[r.topic]||0)+1;}
 assert.deepEqual(counts,{'Complex Numbers':2,Vectors:2,Series:2,Matrices:1,'Roots of Polynomials':2,'Polar Coordinates':1,Calculus:3,'Proof by Induction':1,'Differential Equations':2,'Hyperbolic Functions':1});
 const scope={qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Pure',examYear:2025};assert.equal(C.filter(all,scope).length,17);
 assert(C.filter(all,{...scope,topic:'Matrices',subtopic:'Matrix transformations'}).some(q=>q.question==='14'));
 assert(C.filter(all,{...scope,topic:'Matrices',subtopic:'Determinants'}).some(q=>q.question==='14'));
 assert(C.filter(all,{...scope,topic:'Series',subtopic:'Maclaurin series'}).some(q=>q.question==='8'));
 assert(C.filter(all,{...scope,topic:'Complex Numbers',subtopic:'Complex roots of a polynomial'}).some(q=>q.question==='12'));
 assert.deepEqual(plan.questions[15].record.subtopics,['Definite integration','Volumes of revolution','Area under a curve','Integration']);
});
test('all four exporter options preserve selection order and original proportions on A4',async()=>{
 for(const [working,answers]of [[false,false],[true,false],[false,true],[true,true]]){const loaded=[],options={title:'Y420 Pilot Review',lib,includeWorkingSpace:working,load:q=>{loaded.push(q.questionFile);return fs.readFileSync(path.join(root,q.questionFile));}};
  const bytes=await P.build(samples,options),d=await lib.PDFDocument.load(bytes);for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const expected=samples.map(q=>working?q.workingQuestionFile:q.questionFile);
  if(answers){const bytes=await P.buildAnswers(samples,options),doc=await lib.PDFDocument.load(bytes);for(const p of doc.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...samples.map(q=>q.answerFile));}
  assert.deepEqual(loaded,expected);
 }
});
test('inventory contains complete 2019-2025 source trios including unchanged pilot sources',()=>{
 const inv=require('../exams/reports/further-y2-resource-inventory-2026-11-29.json');assert.equal(inv.documents,21);assert.equal(inv.sittings,7);assert.deepEqual(inv.missingExpectedDocuments,[]);assert.equal(new Set(inv.resources.map(r=>r.sha256)).size,21);
 // The approved import archive is redundant once every original is preserved.
 if(fs.existsSync(path.join(root,inv.archive)))assert.equal(sha(fs.readFileSync(path.join(root,inv.archive))),inv.archiveSHA256);
 for(const r of inv.resources){const [folder,tail]={question:['',''],answerBooklet:['answer-booklets/','-answer-booklet'],markScheme:['mark-schemes/','-ms']}[r.kind];const f=`exams/source/a-level-further-maths/year-2/pure/${folder}ocr-y420-01-${r.year}-${r.series.toLowerCase()}${tail}.pdf`;assert.equal(sha(fs.readFileSync(path.join(root,f))),r.sha256);}
 assert.equal(all.filter(q=>q.paperCode==='Y420/01').length,116);
 function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
 const sources=walk(path.join(root,'exams/source/a-level-further-maths/year-2/pure')).filter(f=>f.endsWith('.pdf'));assert.equal(sources.length,21);assert.equal(sources.filter(f=>f.includes('2025')).length,3);
});
