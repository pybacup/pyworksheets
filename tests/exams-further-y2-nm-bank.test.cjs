const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),V=require('../tools/exams/provenance.cjs'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const all=require('../exams/data/exam-index.json'),bank=all.filter(q=>q.paperCode==='Y434/01'),plan=require('../tools/exams/further-y2-nm-bank-plan.json'),pilot=require('../tools/exams/further-y2-nm-june-2025-plan.json'),papers=[...plan.papers,pilot],samples=require('../tools/exams/create-further-y2-nm-bank-samples.cjs');
const root=path.resolve(__dirname,'..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
test('Y434 complete seven-paper bank: 51 questions, 420 marks; 3065 original records and approved pilot unchanged',()=>{
 assert.equal(all.length,3116);assert.equal(bank.length,51);assert.equal(bank.reduce((s,q)=>s+q.marks,0),420);assert.equal(new Set(all.map(q=>q.id)).size,3116);
 const old=JSON.parse(cp.execFileSync('git',['show',plan.baselineCommit+':exams/data/exam-index.json'],{encoding:'utf8',maxBuffer:15e6}));assert.deepEqual(all.filter(q=>q.paperCode!=='Y434/01'),old);
 for(const p of papers){const rows=bank.filter(q=>q.examYear===p.examYear);assert.equal(rows.length,p.questions.length);assert.equal(rows.reduce((s,q)=>s+q.marks,0),60);assert.deepEqual(rows.map(q=>+q.question),Array.from({length:rows.length},(_,i)=>i+1));for(const q of p.questions)assert.deepEqual(rows.find(r=>r.id===q.record.id),q.record);}
 assert.equal(bank.filter(q=>q.subtopics.includes('Sigma notation')).length,1);assert(bank.find(q=>q.examYear===2019&&q.question==='1').subtopics.includes('Sigma notation'));
});
test('all 153 unique variants and 21 source originals are readable and match their reviewed hashes',async()=>{
 const files=new Set();for(const p of papers)for(const q of p.questions)for(const[mode,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){const f=q.record[field];assert(!files.has(f));files.add(f);const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),q[mode+'SHA256']);assert.equal((await lib.PDFDocument.load(b)).getPageCount(),q[mode+'PageCount']);}assert.equal(files.size,153);
 const inv=require('../exams/reports/further-y2-nm-resource-audit-2026-12-03.json');assert.equal(new Set(inv.resources.map(r=>r.file)).size,21);assert.deepEqual(inv.missingResources,[]);for(const r of inv.resources)assert.equal(sha(fs.readFileSync(path.join(root,r.file))),r.sha256);
 const expected=new Map([...V.mappings().expected].filter(([id])=>bank.some(q=>q.id===id)));assert.equal(V.validate(bank,{expected,pageCounts:await V.sourcePageCounts(bank)}).variantReferences,153);
 assert.equal(V.validate(all).variantReferences,9348);
});
test('all six topic routes and all individual/secondary subtopic filters select exactly once',()=>{
 const h=require('../tools/exams/numerical-methods-taxonomy.json'),known=new Set([...Object.values(h.topics).flat(),...h.supportingSkills]),scope={qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Numerical Methods'};
 assert.equal(C.filter(all,scope).length,51);assert.deepEqual(C.unique(bank.flatMap(C.topics)).sort(),Object.keys(h.topics).sort());assert(h.topics['Solution of equations'].includes('Cobweb diagrams'));
 for(const q of bank){assert.equal(new Set(q.subtopics).size,q.subtopics.length);for(const tag of q.subtopics)assert(known.has(tag),q.id+' '+tag);}
 for(const topic of Object.keys(h.topics))for(const subtopic of C.unique(bank.filter(q=>C.topics(q).includes(topic)).flatMap(q=>q.subtopics))){const expected=bank.filter(q=>C.topics(q).includes(topic)&&q.subtopics.includes(subtopic));assert.deepEqual(C.filter(all,{...scope,topic,subtopic}),expected);const basket=new P.Basket();basket.add(all[0]);for(let i=0;i<2;i++)for(const q of expected)basket.add(q);assert.equal(basket.items.length,expected.length+1);}
 const q=(y,n)=>bank.find(q=>q.examYear===y&&+q.question===n);assert(q(2019,2).subtopics.includes('Method comparison'));assert(q(2021,6).subtopics.includes('Method comparison'));assert(!q(2023,3).subtopics.includes('Order of numerical methods'));assert(!q(2024,5).subtopics.includes('Logarithms'));
});
test('all four mixed-year export options retain order, precise variants, source labels and A4 portrait',async()=>{
 for(const working of [false,true])for(const answers of [false,true]){const loaded=[],options={lib,title:'Numerical Methods Practice',includeWorkingSpace:working,load:q=>{loaded.push(q.questionFile);return fs.readFileSync(path.join(root,q.questionFile));}};const d=await lib.PDFDocument.load(await P.build(samples,options));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const expected=samples.map(q=>working?q.workingQuestionFile:q.questionFile);if(answers){const a=await lib.PDFDocument.load(await P.buildAnswers(samples,options));for(const p of a.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...samples.map(q=>q.answerFile));}assert.deepEqual(loaded,expected);}
});
