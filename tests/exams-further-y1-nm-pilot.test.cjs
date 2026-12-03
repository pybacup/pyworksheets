const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),V=require('../tools/exams/provenance.cjs'),coverage=require('../tools/exams/coverage.cjs'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const H=require('./helpers/exam-history.cjs'),all=H.beforeYear2NumericalPilot(require('../exams/data/exam-index.json')),plan=require('../tools/exams/further-y1-nm-june-2025-plan.json'),samples=require('../tools/exams/create-further-y1-nm-samples.cjs');
const root=path.resolve(__dirname,'..'),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),ids=new Set(plan.questions.map(q=>q.record.id)),bank=all.filter(q=>ids.has(q.id));
test('one complete 9-question / 60-mark pilot; every existing record is exactly preserved',()=>{
 assert.equal(bank.length,9);assert.equal(all.length,3065);assert.deepEqual(bank.map(q=>+q.question),[1,2,3,4,5,6,7,8,9]);assert.deepEqual(bank.map(q=>q.marks),[5,4,5,8,7,6,10,7,8]);assert.equal(bank.reduce((n,q)=>n+q.marks,0),60);
 const old=all.filter(q=>q.paperCode!=='Y414/01');assert.equal(old.length,3005);assert.equal(sha(JSON.stringify(old)),plan.baselineSHA256);assert.equal(new Set(all.map(q=>q.id)).size,3065);
 const baseline=JSON.parse(cp.execFileSync('git',['show','fc186d7b5850ff5d13b6fb167ffb7e3a75598098:exams/data/exam-index.json'],{encoding:'utf8',maxBuffer:15e6}));assert.deepEqual(old,baseline);
 for(const q of plan.questions)assert.deepEqual(bank.find(r=>r.id===q.record.id),q.record);
 assert(all.some(q=>q.id===plan.correctionPreview.id));assert.equal(all.filter(q=>q.paperCode==='Y414/01').length,60);
});
test('27 readable, unique variants and all 25 supplied source originals retain their hashes',async()=>{
 const files=new Set();for(const item of plan.questions)for(const [mode,key]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){const f=item.record[key];assert(!files.has(f));files.add(f);const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),item[mode+'SHA256']);assert.equal((await lib.PDFDocument.load(b)).getPageCount(),item[mode+'PageCount']);}assert.equal(files.size,27);
 const inventory=require('../exams/reports/further-y1-nm-resource-audit-2026-12-01.json');assert.equal(inventory.documents,25);assert.deepEqual(inventory.missingResources,[]);if(fs.existsSync(path.join(root,inventory.archive)))assert.equal(sha(fs.readFileSync(path.join(root,inventory.archive))),inventory.archiveSHA256);for(const r of inventory.resources)assert.equal(sha(fs.readFileSync(path.join(root,r.file))),r.sha256);
});
test('global provenance and coverage validate with separately mapped paper/booklet/answers',async()=>{
 const m=V.mappings(),counts=await V.sourcePageCounts(bank);for(const q of bank)for(const [key,value]of Object.entries(m.expected.get(q.id).fields))assert.deepEqual(q[key],value);
 const result=V.validate(all,{expected:H.expectedFor(all)});assert.equal(result.questions,3065);assert.equal(result.variantReferences,9195);
 for(const q of bank)for(const [pages,file]of [['sourcePages','sourceFile'],['answerBookletPages','answerBookletFile'],['answerSourcePages','answerSourceFile']])for(const p of q[pages])assert(p>=1&&p<=counts.get(q[file]));
 assert.deepEqual(coverage.validate(require('../exams/data/coverage-register.json'),require('../exams/data/exam-index.json')),{cancelled:30,unverified:27,imported:160});
 assert.deepEqual(bank.find(q=>q.question==='6').sourcePages,[6]);assert.deepEqual(bank.find(q=>q.question==='6').answerBookletPages,[6,7]);assert.deepEqual(bank.find(q=>q.question==='5').answerSourcePages,[16,17]);assert.deepEqual(bank.find(q=>q.question==='9').answerSourcePages,[23,24]);
});
test('every primary and secondary route filters and Select All preserves unique selections',()=>{
 const f={qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Numerical Methods'};assert.equal(C.filter(bank,f).length,9);assert.equal(C.filter(bank,{...f,examYear:2018}).length,0);
 for(const topic of C.unique(bank.flatMap(C.topics)))for(const subtopic of C.unique(bank.filter(q=>C.topics(q).includes(topic)).flatMap(q=>q.subtopics))){const qs=C.filter(bank,{...f,topic,subtopic}),expected=bank.filter(q=>C.topics(q).includes(topic)&&q.subtopics.includes(subtopic));assert.deepEqual(qs,expected);const b=new P.Basket();b.add(all[0]);for(let i=0;i<2;i++)for(const q of qs)b.add(q);assert.equal(b.items.length,expected.length+1);assert.equal(new Set(b.items.map(q=>q.id)).size,b.items.length);}
 assert.equal(C.filter(bank,{...f,subtopic:'Extrapolation to the limit'}).length,1);assert.equal(C.filter(bank,{...f,topic:'Use of technology',subtopic:'Spreadsheet formulae'}).length,2);
 assert(!bank.find(q=>q.question==='7').subtopics.includes('Lagrange interpolation'));assert(!bank.find(q=>q.question==='6').subtopics.includes('Newton-Raphson method'));
});
test('all four export combinations preserve source order, original variants and exact A4',async()=>{
 for(const working of [false,true])for(const answers of [false,true]){const loaded=[],labels=[],adapter={...lib,PDFDocument:{load:lib.PDFDocument.load.bind(lib.PDFDocument),create:async()=>{const d=await lib.PDFDocument.create(),add=d.addPage.bind(d);d.addPage=(...a)=>{const p=add(...a),draw=p.drawText.bind(p);p.drawText=(t,o)=>{labels.push(t);return draw(t,o);};return p;};return d;}}};
 const options={lib:adapter,title:'Numerical Methods Pilot',includeWorkingSpace:working,load:q=>{loaded.push(q.questionFile);return fs.readFileSync(path.join(root,q.questionFile));}};const doc=await lib.PDFDocument.load(await P.build(samples,options));for(const p of doc.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const expected=samples.map(q=>working?q.workingQuestionFile:q.questionFile);
 if(answers){const d=await lib.PDFDocument.load(await P.buildAnswers(samples,options));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...samples.map(q=>q.answerFile));}assert.deepEqual(loaded,expected);for(const q of samples)assert(labels.some(s=>s.includes('Y414/01')&&s.includes('Question '+q.question+' · '+q.marks+' marks')));}
});
test('the official correction changes one cell only and is kept separate from the pilot index',()=>{
 const c=plan.correctionPreview,v=require('../exams/reports/further-y1-nm-2018-correction-verification.json');assert.equal(c.indexed,false);assert.equal(c.marks,8);assert.equal(v.textOperandsChanged,1);assert.equal(v.pixelsOutsideD6Changed,0);assert.equal(v.oldValue,'-1.14279594');assert.equal(v.newValue,'-0.14279594');assert.deepEqual(c.correctionSourcePages,[1]);assert(v.originalsUnchanged);for(const f of Object.values(c.files))assert(fs.existsSync(path.join(root,f)));assert(!ids.has(c.id));
});
test('all 9376 pre-existing exam PDFs remain byte-identical to committed Git objects',()=>{
 const entries=cp.execFileSync('git',['ls-tree','-r','fc186d7b5850ff5d13b6fb167ffb7e3a75598098','exams'],{encoding:'utf8',maxBuffer:6e6}).trim().split('\n').filter(l=>l.endsWith('.pdf'));assert.equal(entries.length,9376);
 for(const line of entries){const [,hash,file]=line.match(/^\d+ blob (\w+)\t(.*)$/),b=fs.readFileSync(path.join(root,file));assert.equal(crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex'),hash,file);}
});
