const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),all=require('../exams/data/exam-index.json');
const foundation=all.filter(q=>q.qualification==='GCSE Maths'&&q.tier==='Foundation'),root=path.resolve(__dirname,'..');
const expectedCounts={
  "Algebraic notation": 2,
  "Algebraic proof": 1,
  "Angle facts": 30,
  "Angles in parallel lines": 11,
  "Angles in polygons": 9,
  "Area": 34,
  "Arithmetic sequences": 18,
  "Bar charts": 16,
  "Basic probability": 53,
  "Bearings": 7,
  "Best buys": 12,
  "Calculator calculations": 15,
  "Circles": 14,
  "Collecting like terms": 20,
  "Combined probability": 11,
  "Combining ratios": 5,
  "Compound growth and decay": 2,
  "Compound inequalities": 7,
  "Compound interest": 6,
  "Compound measures": 2,
  "Congruence": 3,
  "Constructions": 7,
  "Conversion graphs": 6,
  "Coordinates": 19,
  "Cubic graphs": 4,
  "Currency conversion": 9,
  "Density": 9,
  "Depreciation": 1,
  "Difference of two squares": 1,
  "Direct proportion": 12,
  "Distance-time graphs": 6,
  "Enlargements": 5,
  "Equation of a straight line": 6,
  "Equations with unknowns on both sides": 4,
  "Error intervals": 12,
  "Estimated mean": 6,
  "Estimation": 14,
  "Exact trigonometric values": 2,
  "Expanding a single bracket": 8,
  "Expanding and simplifying": 4,
  "Expanding two brackets": 7,
  "Expected frequency": 7,
  "Factorising quadratics": 7,
  "Factorising": 23,
  "Factors and multiples": 30,
  "Forming equations": 25,
  "Four operations": 79,
  "Fractions": 90,
  "Frequency polygons": 7,
  "Frequency tables": 8,
  "Frequency trees": 9,
  "Function machines": 7,
  "Gradient": 5,
  "HCF and LCM": 15,
  "Inverse proportion": 6,
  "Laws of indices": 18,
  "Linear equations with brackets": 10,
  "Linear graphs": 21,
  "Linear inequalities": 13,
  "Linear simultaneous equations": 9,
  "Loci": 4,
  "Mean": 15,
  "Measuring lengths and angles": 6,
  "Median": 15,
  "Mixed numbers": 10,
  "Mode": 11,
  "Negative indices": 2,
  "Order of operations": 8,
  "Ordering fractions, decimals and percentages": 31,
  "Parallel and perpendicular lines": 2,
  "Percentage increase and decrease": 23,
  "Percentages": 111,
  "Perimeter": 18,
  "Pictograms": 10,
  "Pie charts": 11,
  "Place value": 15,
  "Plans and elevations": 8,
  "Powers and roots": 27,
  "Pressure": 5,
  "Prime factors": 10,
  "Prime numbers": 8,
  "Probability tables": 6,
  "Properties of shapes": 16,
  "Pythagoras": 9,
  "Quadratic equations by factorising": 3,
  "Quadratic equations using square roots": 2,
  "Quadratic graphs": 16,
  "Quadratic sequences": 2,
  "Range": 12,
  "Ratio problem solving": 41,
  "Rearranging formulae": 11,
  "Reciprocal graphs": 5,
  "Reciprocals": 4,
  "Recognising graphs": 3,
  "Reflections": 15,
  "Relative frequency": 3,
  "Reverse percentages": 7,
  "Right-angled trigonometry": 10,
  "Rotations": 7,
  "Rounding": 28,
  "Sample spaces": 9,
  "Sampling": 3,
  "Scale factors": 22,
  "Scatter graphs": 8,
  "Sector area": 4,
  "Sequences": 26,
  "Sharing in a ratio": 19,
  "Similarity": 7,
  "Simple interest": 4,
  "Simplifying expressions": 17,
  "Simplifying ratios": 18,
  "Solving linear equations": 35,
  "Speed": 26,
  "Standard form calculations": 13,
  "Standard form": 18,
  "Stem-and-leaf diagrams": 11,
  "Substitution": 17,
  "Surface area": 10,
  "Symmetry": 1,
  "Time and timetables": 20,
  "Time series": 6,
  "Transformations": 25,
  "Translations": 4,
  "Tree diagrams": 8,
  "Two-way tables": 10,
  "Unit conversions": 52,
  "Unit rates": 29,
  "Units of measurement": 1,
  "Vectors": 7,
  "Venn diagrams": 10,
  "Volume": 24
};
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const classification=q=>({id:q.id,topic:q.topic,subtopic:q.subtopic,subtopics:q.subtopics,topics:q.topics});
test('approved Foundation audit contains 1260 unique records across all 45 papers',()=>{
 assert.equal(foundation.length,1260);assert.equal(new Set(foundation.map(q=>q.id)).size,1260);assert.equal(new Set(foundation.map(q=>q.sourceFile)).size,45);
 assert.equal(new Set(all.map(q=>q.id)).size,all.length);C.validateIndex(structuredClone(all));
 const topics=['Number','Algebra','Ratio, Proportion and Rates of Change','Geometry and Measures','Probability','Statistics'];
 for(const q of foundation){assert(topics.includes(q.topic));assert.equal(q.subtopics[0],q.subtopic);assert.equal(q.subtopics.length,new Set(q.subtopics).size);assert(q.topics.includes(q.topic));assert(q.topics.every(t=>topics.includes(t)));}
});
test('every applied classification matches the approved audit and final teacher decisions',()=>{
 assert.equal(hash(foundation.map(classification)),'df8afd40814de902d5cfa1b77c94884b000d0f640675bff6bae803caf703205a');
 const q=id=>foundation.find(q=>q.id==='edexcel-1ma1-'+id);
 const sampling=q('2f-2019-november-q24');assert.equal(sampling.topic,'Probability');assert.equal(sampling.subtopic,'Expected frequency');assert.deepEqual(sampling.subtopics,['Expected frequency','Sampling']);assert.deepEqual(sampling.topics,['Probability','Statistics']);
 for(const id of ['3f-2021-november-q24','3f-2023-june-q25']){assert.equal(q(id).subtopic,'Compound measures');assert.deepEqual(q(id).subtopics,['Compound measures','Unit rates','Unit conversions']);}
 assert.equal(q('2f-2025-june-q5').subtopic,'Units of measurement');assert.deepEqual(q('2f-2025-june-q5').subtopics,['Units of measurement']);
 assert.equal(q('1f-2023-november-q4').subtopic,'Measuring lengths and angles');
 for(const id of ['2f-2022-november-q6','2f-2023-june-q7','2f-2024-june-q7'])assert(!q(id).subtopics.includes('Angle facts'));
 assert(!q('1f-2024-june-q11').subtopics.includes('Laws of indices'));assert(q('1f-2024-june-q11').subtopics.includes('Powers and roots'));
});
test('all Foundation IDs, marks, source metadata and PDF references remain unchanged',()=>{
 // Newly added answer provenance is checked exactly by exams-provenance.test.cjs.
 const omitted=new Set(['topic','subtopic','subtopics','topics','answerSourceFile','answerSourcePages']);
 assert.equal(hash(foundation.map(q=>Object.fromEntries(Object.entries(q).filter(([k])=>!omitted.has(k))))),'21c6d0bec6511ebe2d94c43a965a650bcc52f58643a0b688baa278be492a45e7');
});
test('all 3780 compact, working-space and official-answer PDF references still exist and are unique',()=>{
 const files=foundation.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]);assert.equal(files.length,3780);assert.equal(new Set(files).size,3780);
 for(const file of files)assert(fs.statSync(path.join(root,file)).isFile(),file);
 for(const file of new Set(foundation.map(q=>q.sourceFile)))assert(fs.statSync(path.join(root,file)).isFile(),file);
});
test('all 131 subtopic counts and cross-topic filters match the approved audit totals',()=>{
 assert.equal(Object.keys(expectedCounts).length,131);
 const parents={};for(const q of foundation)parents[q.subtopic]=q.topic;for(const q of foundation)for(const t of q.subtopics)parents[t]??=q.topic;
 for(const [subtopic,count]of Object.entries(expectedCounts)){
  const f={qualification:'GCSE Maths',tier:'Foundation',subtopic};assert.equal(C.filter(all,f).length,count,subtopic);
  assert.equal(C.filter(all,{...f,topic:parents[subtopic]}).length,count,subtopic+' with main topic');
 }
});
test('filtered Select All remains duplicate-free and preserves existing selections',()=>{
 for(const subtopic of ['Fractions','Percentages','Transformations','Sequences','Sampling','Unit rates','Units of measurement']){
  const visible=C.filter(all,{qualification:'GCSE Maths',tier:'Foundation',subtopic}),basket=new P.Basket(),existing=all.find(q=>q.qualification!=='GCSE Maths');basket.add(existing);
  for(let n=0;n<2;n++)visible.forEach(q=>basket.add(q));
  assert.equal(basket.items.length,visible.length+1);assert(basket.has(existing.id));
 }
});
