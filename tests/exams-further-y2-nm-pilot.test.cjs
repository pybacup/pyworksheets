const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),V=require('../tools/exams/provenance.cjs'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const all=require('../exams/data/exam-index.json'),plan=require('../tools/exams/further-y2-nm-june-2025-plan.json'),ids=new Set(plan.questions.map(q=>q.record.id)),bank=all.filter(q=>ids.has(q.id)),root=path.resolve(__dirname,'..');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
test('eight consecutive pilot questions, 60 marks, all 3065 existing records unchanged',()=>{
 assert.equal(all.length,3116);assert.equal(bank.length,8);assert.deepEqual(bank.map(q=>+q.question),[1,2,3,4,5,6,7,8]);assert.deepEqual(bank.map(q=>q.marks),[4,6,5,7,10,7,11,10]);
 const baseline=JSON.parse(cp.execFileSync('git',['show',plan.baselineCommit+':exams/data/exam-index.json'],{encoding:'utf8',maxBuffer:15e6}));assert.deepEqual(all.filter(q=>q.paperCode!=='Y434/01'),baseline);
 for(const item of plan.questions)assert.deepEqual(bank.find(q=>q.id===item.record.id),item.record);
 assert.equal(new Set(all.map(q=>q.id)).size,3116);
});
test('all prior exam PDFs are byte-identical to the approved committed baseline',()=>{
 const entries=cp.execFileSync('git',['ls-tree','-r',plan.baselineCommit,'exams'],{encoding:'utf8',maxBuffer:6e6}).trim().split('\n').filter(l=>l.endsWith('.pdf'));assert.equal(entries.length,9581);
 for(const line of entries){const[,hash,file]=line.match(/^\d+ blob (\w+)\t(.*)$/),b=fs.readFileSync(path.join(root,file));assert.equal(crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex'),hash,file);}
});
test('24 unique readable variants, separate provenance and in-range pages',async()=>{
 const files=new Set();for(const item of plan.questions)for(const[mode,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){const f=item.record[field];assert(!files.has(f));files.add(f);const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),item[mode+'SHA256']);assert.equal((await lib.PDFDocument.load(b)).getPageCount(),item[mode+'PageCount']);}
 assert.equal(files.size,24);const counts=await V.sourcePageCounts(bank),mapping=new Map([...V.mappings().expected].filter(([id])=>bank.some(q=>q.id===id)));assert.equal(V.validate(bank,{pageCounts:counts,expected:mapping}).questions,8);assert.equal(V.validate(all).variantReferences,9348);
 assert.deepEqual(bank[4].sourcePages,[4,5]);assert.deepEqual(bank[4].answerBookletPages,[6,7]);assert.deepEqual(bank[4].answerSourcePages,[16,17]);
});
test('all six topic routes and individual skill filters use the unchanged Year 1 taxonomy',()=>{
 const h=require('../tools/exams/numerical-methods-taxonomy.json'),known=new Set([...Object.values(h.topics).flat(),...h.supportingSkills]),f={qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Numerical Methods',examYear:2025};assert.deepEqual(C.unique(bank.flatMap(C.topics)).sort(),Object.keys(h.topics).sort());
 for(const q of bank){assert.equal(new Set(q.subtopics).size,q.subtopics.length);for(const tag of q.subtopics)assert(known.has(tag));}
 for(const topic of Object.keys(h.topics))for(const subtopic of C.unique(bank.filter(q=>C.topics(q).includes(topic)).flatMap(q=>q.subtopics))){const expected=bank.filter(q=>C.topics(q).includes(topic)&&q.subtopics.includes(subtopic));assert.deepEqual(C.filter(all,{...f,topic,subtopic}),expected);const b=new P.Basket();b.add(all[0]);for(let i=0;i<2;i++)for(const q of expected)b.add(q);assert.equal(b.items.length,expected.length+1);}
 assert(!bank[7].subtopics.includes('Simultaneous equations'));assert(!bank[3].subtopics.includes('Secant method'));assert(!bank[0].subtopics.includes('Method comparison'));
});
test('all four export modes preserve exact question/answer order and A4 portrait',async()=>{
 for(const working of [false,true])for(const answers of [false,true]){const loaded=[],options={lib,title:'Year 2 Numerical Methods Pilot',includeWorkingSpace:working,load:q=>{loaded.push(q.questionFile);return fs.readFileSync(path.join(root,q.questionFile));}};const d=await lib.PDFDocument.load(await P.build(bank,options));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const expected=bank.map(q=>working?q.workingQuestionFile:q.questionFile);if(answers){const a=await lib.PDFDocument.load(await P.buildAnswers(bank,options));for(const p of a.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...bank.map(q=>q.answerFile));}assert.deepEqual(loaded,expected);}
});
