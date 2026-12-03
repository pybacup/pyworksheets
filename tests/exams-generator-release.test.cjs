const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks');
const C=require('../assets/exams/core.js'),S=require('../assets/exams/selection.js'),all=require('../exams/data/exam-index.json');
const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
const specs=[
 ['Higher',{qualification:'GCSE Maths',tier:'Higher',paper:'P1'},80],
 ['Foundation',{qualification:'GCSE Maths',tier:'Foundation',topic:['Number','Algebra','Geometry and Measures']},40],
 ['Maths Year 1',{qualification:'A-Level Maths',yearGroup:'Year 1',component:'Core'},50],
 ['Maths Year 2',{qualification:'A-Level Maths',yearGroup:'Year 2',component:'Core'},60],
 ['Further Year 1 Pure',{qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Pure'},60],
 ['Further Year 2 Pure',{qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Pure'},60],
 ['Numerical Year 1',{qualification:'A-Level Further Maths',yearGroup:'Year 1',component:'Numerical Methods'},60],
 ['Numerical Year 2',{qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Numerical Methods'},60]
];
test('regeneration gives meaningful variation across all eight banks with unchanged exact totals',()=>{
 for(const [name,scope,target] of specs){const pool=C.filter(all,scope);let previous=[],differences=[];for(let i=0;i<8;i++){const result=S.generate(pool,target,{rng:seed(400+i),balanceTopics:true,topics:scope.topic||[],previous});assert.equal(result.marks,target,name);assert.equal(new Set(result.items.map(q=>q.id)).size,result.items.length);if(previous.length){const old=new Set(previous.map(q=>q.id)),removed=previous.filter(q=>!result.items.some(e=>e.id===q.id)).length;differences.push(removed/old.size);assert.equal(result.alternative,true,name);}previous=result.items;}assert(differences.reduce((a,b)=>a+b,0)/differences.length>.3,name+' regeneration should normally change more than 30% of questions');}
});
test('full-paper generation reports that no alternative exists instead of claiming variation',()=>{
 const pool=C.filter(all,{qualification:'A-Level Further Maths',yearGroup:'Year 2',component:'Numerical Methods',examYear:2025}),r=S.generate(pool,60,{previous:pool,rng:seed(1),balanceTopics:true});assert.equal(r.marks,60);assert.equal(r.alternative,false);assert.deepEqual(r.items.map(q=>q.id).sort(),pool.map(q=>q.id).sort());
});
test('topic balance is exact-first, counts marks once and is no worse than the same unbalanced candidates',()=>{
 for(const [name,scope,target] of specs){const pool=C.filter(all,scope),topics=scope.topic||C.unique(pool.flatMap(C.topics)),plain=S.generate(pool,target,{rng:seed(2),topics}),balanced=S.generate(pool,target,{rng:seed(2),topics,balanceTopics:true}),a=S.balance(plain.items,topics),b=S.balance(balanced.items,topics);assert.equal(balanced.marks,target,name);assert.equal(Object.values(b.loads).reduce((s,n)=>s+n,0),target,name);assert(b.covered>a.covered||(b.covered===a.covered&&b.cost<=a.cost),name);}
});
test('generation performance remains bounded at the 1000-mark limit and at representative bank sizes',()=>{
 const rows=[];
 for(const [name,scope,target] of [...specs,['GCSE All maximum',{qualification:'GCSE Maths'},1000],['Whole bank maximum',{},1000]]){const pool=C.filter(all,scope),start=performance.now(),r=S.generate(pool,target,{rng:seed(17),balanceTopics:true}),ms=performance.now()-start;assert.equal(r.marks,target,name);assert(ms<5000,name+' exceeded the generous five-second regression ceiling: '+ms);rows.push({name,candidates:pool.length,target,elapsedMs:Number(ms.toFixed(2))});}
 const out=path.join(__dirname,'../tmp/release-pyexams-v1.1');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'generator-performance.json'),JSON.stringify({checks:rows,passed:true},null,2)+'\n');
});
