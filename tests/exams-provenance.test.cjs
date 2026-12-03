const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const P=require('../tools/exams/provenance.cjs'),coverage=require('../tools/exams/coverage.cjs');
const all=P.read('exams/data/exam-index.json'),mapping=P.mappings(),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const taxonomy=require('../tools/exams/normalise-further-pure-taxonomy.cjs');
const y420=P.read('tools/exams/further-y2-june-2025-y420-01-plan.json'),y420ids=new Set([...y420.questions,...P.read('tools/exams/further-y2-bank-plan.json').papers.flatMap(p=>p.questions)].map(q=>q.record.id));
test('all questions have reviewed provenance; original 2889 records and their 8667 variant paths remain intact',()=>{
 const result=P.validate(all,{expected:mapping.expected});assert.equal(result.questions,2889+y420ids.size+60+51);assert.equal(result.variantReferences,8667+3*y420ids.size+180+153);assert.equal(result.uniqueFiles,9007+3*y420ids.size+21+205+174);
 const protectedRecords=require('./helpers/exam-history.cjs').beforeNumericalPilot(all).filter(q=>!y420ids.has(q.id)).map(taxonomy.before).map(q=>Object.fromEntries(Object.entries(q).filter(([k])=>!['sourcePages','answerSourceFile','answerSourcePages'].includes(k))));
 assert.equal(sha(JSON.stringify(protectedRecords)),'7e95d695d313b4d1adb0a037caffc0215f9902d3efb06bc6de4e39d8262d3ff9');
 assert.equal(all.filter(q=>q.tier==='Higher').length,997);assert.equal(all.filter(q=>q.tier==='Foundation').length,1260);
});
test('all 2257 GCSE official-answer origins exactly match the existing extraction manifests',()=>{
 const gcse=all.filter(q=>q.qualification==='GCSE Maths');assert.equal(gcse.length,2257);
 for(const q of gcse){const expected=mapping.expected.get(q.id).fields;assert.equal(q.answerSourceFile,expected.answerSourceFile);assert.deepEqual(q.answerSourcePages,expected.answerSourcePages);}
 assert.equal(new Set(gcse.map(q=>q.answerSourceFile)).size,90);
});
test('the eight Year 1 fixes retain separate booklet provenance and question-only sourcePages',()=>{
 const cases={
  'ocr-mei-h630-01-2018-june-q11':[5], 'ocr-mei-h630-02-2018-june-q2':[3],
  'ocr-mei-h630-01-2019-june-q6':[1,4], 'ocr-mei-h630-01-2020-november-q5':[4],
  'ocr-mei-h630-01-2021-autumn-q9':[5], 'ocr-mei-h630-01-2023-june-q11':[1,7],
  'ocr-mei-h630-02-2023-june-q12':[9], 'ocr-mei-h630-02-2025-june-q6':[8]
 };
 for(const [id,expected]of Object.entries(cases)){const q=all.find(q=>q.id===id);assert.deepEqual(q.sourcePages,expected);assert(q.answerBookletFile&&q.answerBookletPages.length);}
 // The import-time planner must not mix booklet-only figures back into question provenance.
 const planner=fs.readFileSync(path.join(P.root,'tools/exams/plan-alevel-y1-bank.py'),'utf8');assert(planner.includes("sourcePages=sorted({v['page'] for v in qp[n] if v['source']=='question'})"));
});
test('all stored source page arrays are in range and official source hashes are unchanged',async()=>{
 const counts=await P.sourcePageCounts(all);P.validate(all,{pageCounts:counts,expected:mapping.expected});
 for(const [file,hash]of mapping.sourceHashes)assert.equal(sha(fs.readFileSync(path.join(P.root,file))),hash,file);
});
test('checks reject missing, duplicated, wrong-document and apparently in-range wrong page mappings',()=>{
 const cases=[q=>{delete q.answerSourceFile;},q=>{q.answerSourcePages=[];},q=>{q.answerSourcePages=[7,7];},q=>{q.answerSourcePages=[9999];},q=>{q.answerSourcePages=[1];},q=>{q.answerSourceFile=all.find(q=>q.id==='edexcel-1ma1-2h-2017-june-q1').answerSourceFile;}];
 for(const mutate of cases){const bad=structuredClone(all);mutate(bad.find(q=>q.id==='edexcel-1ma1-1h-2017-june-q1'));assert.throws(()=>P.validate(bad,{expected:mapping.expected}));}
 const mixed=structuredClone(all);mixed.find(q=>q.id==='ocr-mei-h630-02-2018-june-q2').sourcePages=[2,3];assert.throws(()=>P.validate(mixed,{expected:mapping.expected}),/sourcePages/);
});
test('coverage separates imported, confirmed missing, cancelled and unverified sittings',()=>{
 const register=P.read('exams/data/coverage-register.json');assert.deepEqual(coverage.validate(register,all),{cancelled:30,unverified:27,imported:160});
 assert.equal(fs.readFileSync(path.join(P.root,'exams/coverage-register.md'),'utf8'),coverage.markdown(register));
 assert.equal(register.sittings.filter(r=>r.status==='imported').reduce((n,r)=>n+r.questionCount,0),2889+y420ids.size+60+51);
 const nov2025=register.sittings.filter(r=>r.qualification==='GCSE Maths'&&r.examYear===2025&&r.session==='autumn');assert.equal(nov2025.length,6);assert(nov2025.every(r=>r.status==='unverified'));
 assert(register.sittings.filter(r=>r.status==='cancelled').every(r=>[2020,2021].includes(r.examYear)&&r.session==='summer'));
 const stale=structuredClone(register);stale.sittings[0].status=stale.sittings[0].status==='imported'?'missing':'imported';assert.throws(()=>coverage.validate(stale,all));
 // Future approved imports supersede missing/unverified status rather than colliding.
 const future={...all.find(q=>q.id==='ocr-y410-01-2025-q1'),id:'future-y434-q1',yearGroup:'Year 2',component:'Numerical Methods',paperCode:'Y434/01',examYear:2026,series:'June'};
 const next=coverage.create([...all,future]);assert.equal(next.sittings.find(r=>r.paperCode==='Y434/01'&&r.examYear===2026).status,'imported');assert.equal(next.sittings.filter(r=>r.status==='missing').length,0);assert.equal(next.sittings.filter(r=>r.status==='unverified').length,26);
});
test('the documented OCR source discrepancies remain preserved',()=>{
 assert.equal(all.find(q=>q.id==='ocr-mei-h630-02-2024-june-q9').marks,6);
 const year1=fs.readFileSync(path.join(P.root,'tools/exams/alevel-y1-processing-report.md'),'utf8'),year2=fs.readFileSync(path.join(P.root,'exams/reports/alevel-maths-year-2-processing-report.md'),'utf8');
 assert.match(year1,/Q9\(b\).*\[2\].*B1/);assert.match(year2,/Q12.*y = 4t.*4t², 8t/);
});
