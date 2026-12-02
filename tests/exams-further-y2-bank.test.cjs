const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),V=require('../tools/exams/provenance.cjs'),lib=require('../assets/vendor/pdf-lib/pdf-lib.min.js');
const plan=require('../tools/exams/further-y2-bank-plan.json'),pilot=require('../tools/exams/further-y2-june-2025-y420-01-plan.json'),all=require('./helpers/exam-history.cjs').beforeNumericalPilot(require('../exams/data/exam-index.json')),sample=require('../tools/exams/create-further-y2-bank-samples.cjs');
const root=path.resolve(__dirname,'..'),papers=[...plan.papers,pilot],items=papers.flatMap(p=>p.questions),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const taxonomy=require('../tools/exams/normalise-further-pure-taxonomy.cjs');
test('all seven Y420 sittings have complete consecutive questions and 144 official marks',()=>{
 assert.deepEqual(papers.map(p=>p.examYear),[2019,2020,2021,2022,2023,2024,2025]);assert.deepEqual(papers.map(p=>p.questions.length),[17,16,17,15,17,17,17]);assert.equal(items.length,116);assert.equal(all.length,3005);
 for(const p of papers){assert.equal(p.questions.reduce((s,q)=>s+q.record.marks,0),144);assert.deepEqual(p.questions.map(q=>+q.record.question),p.questions.map((_,i)=>i+1));for(const q of p.questions)assert.deepEqual(all.find(r=>r.id===q.record.id),taxonomy.apply(q.record));}
 assert.equal(new Set(all.map(q=>q.id)).size,3005);assert.equal(new Set(all.map(q=>[q.qualification,q.tier||q.yearGroup,q.paperCode,q.examYear,q.series,q.question].join('|'))).size,3005);
 const old=all.filter(q=>q.paperCode!=='Y420/01').map(taxonomy.before);assert.equal(old.length,2889);assert.equal(sha(JSON.stringify(old)),plan.baselineSHA256);
});
test('348 individual PDFs and 21 official sources exist uniquely and retain their reviewed hashes',async()=>{
 const files=new Set(),sources=new Set();for(const p of papers){for(const[k,f]of Object.entries(p.sources)){assert(!sources.has(f));sources.add(f);assert.equal(sha(fs.readFileSync(path.join(root,f))),p.sourceHashes[k]);}
 for(const q of p.questions)for(const[mode,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){assert(!files.has(q.record[field]));files.add(q.record[field]);const b=fs.readFileSync(path.join(root,q.record[field]));assert.equal(sha(b),q[mode+'SHA256']);const d=await lib.PDFDocument.load(b);assert.equal(d.getPageCount(),q[mode].length);}}
 assert.equal(files.size,348);assert.equal(sources.size,21);assert.equal(V.validate(all,{expected:require('./helpers/exam-history.cjs').expectedFor(all)}).variantReferences,9015);
});
test('each source mapping distinguishes questions, official response space and official marks',()=>{
 for(const p of papers)for(const q of p.questions){const r=q.record;assert.deepEqual(r.sourcePages,V.pages(q.compact.flat().filter(x=>x.source==='question')));assert.deepEqual(r.answerBookletPages,V.pages(q.working.flat().filter(x=>x.source==='answerBooklet')));assert.deepEqual(r.answerSourcePages,V.pages(q.answers.flat()));}
 const q=(y,n)=>items.find(q=>q.record.examYear===y&&q.record.question===String(n));
 assert(q(2021,9).compact.flat().some(r=>r.source==='answerBooklet'&&r.page===11));assert.deepEqual(q(2021,9).record.sourcePages,[3]);
 assert(q(2024,7).record.answerSourcePages.includes(36));assert.deepEqual(q(2024,10).record.answerSourcePages,[20,37,38]);assert(!q(2024,17).record.answerSourcePages.includes(36));
 assert(q(2022,6).compact.flat().some(r=>r.bottom>795.88));assert.equal(q(2020,14).answers.at(-1)[0].page,15);assert(q(2020,14).answers.at(-1)[0].bottom>410);
 const six=q(2019,6).answers[0][0],seven=q(2019,7).answers[0][0];assert(six.pieces&&seven.pieces);assert(six.pieces.find(p=>p.left===148).bottom>178.8);assert(seven.pieces.find(p=>p.left===486).top<178.6);
 assert.equal(q(2019,6).working.flat().find(r=>r.source==='answerBooklet').bottom,428.06);
});
test('ten approved topics and every assessed secondary filter return unique question identities',()=>{
 const scope={qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Pure'};assert.equal(C.filter(all,scope).length,116);assert.equal(C.unique(items.map(q=>q.record.topic)).length,10);
 for(const q of items){const r=taxonomy.apply(q.record);assert(plan.taxonomy.includes(r.topic));assert(r.subtopics.includes(r.subtopic));assert.equal(new Set(r.subtopics).size,r.subtopics.length);for(const topic of C.topics(r))for(const subtopic of r.subtopics){const found=C.filter(all,{...scope,topic,subtopic});assert(found.some(x=>x.id===r.id));assert.equal(new Set(found.map(x=>x.id)).size,found.length);}}
 assert(!items.find(q=>q.record.examYear===2023&&q.record.question==='3').record.subtopics.includes('Geometric series'));
 assert(!items.find(q=>q.record.examYear===2019&&q.record.question==='12').record.subtopics.includes('Vector product'));
});
test('mixed-year compact, official working and answer exports retain order and A4 size in all options',async()=>{
 assert.equal(sample.length,10);assert.equal(new Set(sample.map(q=>q.examYear)).size,7);assert.equal(new Set(sample.map(q=>q.topic)).size,10);
 for(const working of [false,true])for(const answers of [false,true]){const loaded=[],opts={lib,title:'Further Maths Year 2 Core Pure Mixed Practice',includeWorkingSpace:working,load:q=>{loaded.push(q.questionFile);return fs.readFileSync(path.join(root,q.questionFile));}};const d=await lib.PDFDocument.load(await P.build(sample,opts));for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const expected=sample.map(q=>working?q.workingQuestionFile:q.questionFile);if(answers){const a=await lib.PDFDocument.load(await P.buildAnswers(sample,opts));for(const p of a.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});expected.push(...sample.map(q=>q.answerFile));}assert.deepEqual(loaded,expected);}
});
test('all original 9007 exam PDFs remain byte-for-byte identical to the committed bank',()=>{
 const lines=cp.execFileSync('git',['ls-tree','-r',plan.baselineCommit,'exams'],{cwd:root,encoding:'utf8',maxBuffer:5e6}).trim().split('\n').filter(l=>l.endsWith('.pdf'));assert.equal(lines.length,9007);
 for(const line of lines){const [,hash,file]=line.match(/^\d+ blob (\w+)\t(.*)$/),b=fs.readFileSync(path.join(root,file));assert.equal(crypto.createHash('sha1').update(Buffer.from('blob '+b.length+'\0')).update(b).digest('hex'),hash,file);}
});
