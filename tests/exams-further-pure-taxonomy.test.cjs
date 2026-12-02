const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const T=require('../tools/exams/normalise-further-pure-taxonomy.cjs'),review=require('../tools/exams/further-pure-taxonomy-review.json');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),all=require('./helpers/exam-history.cjs').beforeNumericalPilot(require('../exams/data/exam-index.json'));
const bank=all.filter(T.scope),before=all.map(T.before),byId=new Map(all.map(q=>[q.id,q])),root=path.resolve(__dirname,'..');

test('review changes only explicit Further Pure classifications and preserves all 3005 records',()=>{
 assert.equal(all.length,3005);assert.equal(bank.length,188);assert.equal(T.sha(before),review.beforeIndexSHA256);
 assert.equal(T.sha(all.map(T.protectedView)),review.protectedSHA256);
 assert.equal(T.sha(all.filter(q=>!T.scope(q))),review.unaffectedSHA256);
 assert.equal(review.changes.length,109);assert.equal(new Set(all.map(q=>q.id)).size,3005);
 assert.equal(new Set(all.map(q=>[q.qualification,q.tier||q.yearGroup,q.paperCode,q.examYear,q.series,q.question].join('|'))).size,3005);
 for(const change of review.changes){const q=byId.get(change.id);assert(T.scope(q));assert.deepEqual(T.classification(q),change.after);assert.deepEqual(T.normalised(T.before(q)),q);assert.deepEqual(T.normalised(q),q);assert.equal(q.topic,change.before.topic);}
 for(const year of ['Year 1','Year 2']){const qs=bank.filter(q=>q.yearGroup===year);assert.equal(qs.length,review.after[year].questions);assert.equal(C.unique(qs.flatMap(q=>q.subtopics)).length,review.after[year].subtopics);}
 const y2=bank.filter(q=>q.yearGroup==='Year 2');assert.deepEqual(C.unique(y2.map(q=>q.topic)),C.unique(require('../tools/exams/further-y2-bank-plan.json').taxonomy));
});

test('all topic/subtopic filters and overlapping Select All operations preserve order without duplicates',()=>{
 for(const yearGroup of ['Year 1','Year 2']){
  const f={qualification:'A-Level Further Maths',yearGroup,component:'Pure'},qs=C.filter(all,f),topics=C.unique(qs.flatMap(C.topics));
  for(const topic of topics)for(const subtopic of C.unique(qs.filter(q=>C.topics(q).includes(topic)).flatMap(q=>q.subtopics))){
   const found=C.filter(all,{...f,topic,subtopic}),expected=qs.filter(q=>C.topics(q).includes(topic)&&q.subtopics.includes(subtopic));assert.deepEqual(found.map(q=>q.id),expected.map(q=>q.id));assert(found.length>0);
   const basket=new P.Basket(),other=all.find(q=>!T.scope(q));basket.add(other);for(let i=0;i<2;i++)for(const q of found)basket.add(q);assert.deepEqual(basket.items.map(q=>q.id),[other.id,...expected.map(q=>q.id)]);
   for(const q of C.filter(all,{...f,topic}))basket.add(q);assert.equal(new Set(basket.items.map(q=>q.id)).size,basket.items.length);
  }
 }
 for(const q of bank){assert(q.subtopics.includes(q.subtopic));assert.equal(new Set(q.subtopics).size,q.subtopics.length);for(const tag of q.subtopics)assert(!Object.hasOwn(review.rules,tag),q.id+' retains retired compound '+tag);}
});

test('individual techniques stay distinct and optional solution methods are not introduced',()=>{
 const tags=new Set(bank.flatMap(q=>q.subtopics));for(const s of ['Roots of unity',"De Moivre's theorem",'Complex loci','Hyperbolic substitution','Integrating factors','Volumes of revolution','Scalar product','Vector product','Invariant lines','Inverse of a product of matrices','Associativity of matrix multiplication'])assert(tags.has(s),s);
 const q=id=>byId.get(id);assert.deepEqual(q('ocr-y410-01-2025-q2').subtopics,['Angle between vectors','Scalar product']);
 for(const id of ['ocr-y420-01-2021-autumn-q3','ocr-y420-01-2022-june-q11','ocr-y420-01-2023-june-q5'])assert(!q(id).subtopics.includes('Complex powers'));
 assert(!q('ocr-y420-01-2019-june-q12').subtopics.includes('Vector product'));
 assert(!q('ocr-y420-01-2023-june-q16').subtopics.includes('Vector product'));
 assert(!q('ocr-y420-01-2021-autumn-q14').subtopics.includes('Differentiation'));
 assert(!q('ocr-y420-01-2025-june-q16').subtopics.includes('Hyperbolic substitution'));
 const approved=[[2019,13,'Hyperbolic Functions'],[2020,10,'Calculus'],[2020,13,'Series'],[2021,14,'Polar Coordinates'],[2021,16,'Calculus'],[2022,9,'Series'],[2023,14,'Matrices'],[2024,12,'Hyperbolic Functions']];
 for(const [year,n,topic]of approved){const r=bank.find(q=>q.yearGroup==='Year 2'&&q.examYear===year&&+q.question===n);assert.equal(r.topic,topic);}
});

test('all existing PDF paths and all 564 affected PDF references remain unchanged and unique',()=>{
 for(let i=0;i<all.length;i++)for(const key of ['questionFile','workingQuestionFile','answerFile'])assert.equal(all[i][key],before[i][key]);
 const paths=bank.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]);assert.equal(paths.length,564);assert.equal(new Set(paths).size,564);for(const p of paths)assert(fs.existsSync(path.join(root,p)),p);
 C.validateIndex(structuredClone(all));
});
