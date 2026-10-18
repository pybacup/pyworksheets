const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const C=require('../assets/exams/core.js'),P=require('../assets/exams/practice.js'),all=require('../exams/data/exam-index.json');
const higher=all.filter(q=>q.qualification==='GCSE Maths'&&q.tier==='Higher'),root=path.resolve(__dirname,'..');
const expectedCounts={
  "Algebraic fractions": 26,
  "Algebraic proof": 10,
  "Angle facts": 4,
  "Angles in parallel lines": 8,
  "Angles in polygons": 14,
  "Arc length": 7,
  "Area": 60,
  "Area of a triangle using 1/2 ab sin C": 12,
  "Arithmetic sequences": 4,
  "Basic probability": 31,
  "Bearings": 3,
  "Bearings with trigonometry": 1,
  "Best buys": 5,
  "Bounds": 16,
  "Box plots": 15,
  "Calculator calculations": 8,
  "Capture-recapture": 4,
  "Circle theorems": 31,
  "Circles": 13,
  "Combined probability": 39,
  "Combining ratios": 12,
  "Completing the square": 8,
  "Composite functions": 14,
  "Compound growth and decay": 13,
  "Compound inequalities": 8,
  "Compound interest": 12,
  "Compound measures": 2,
  "Conditional probability": 10,
  "Congruence": 7,
  "Constructions": 3,
  "Coordinates": 38,
  "Cosine rule": 11,
  "Cubic graphs": 7,
  "Cumulative frequency": 15,
  "Currency conversion": 4,
  "Density": 14,
  "Depreciation": 5,
  "Difference of two squares": 13,
  "Direct proportion": 16,
  "Distance-time graphs": 6,
  "Enlargements": 13,
  "Equation of a circle": 14,
  "Equation of a straight line": 22,
  "Equations with unknowns on both sides": 7,
  "Error intervals": 14,
  "Estimated mean": 6,
  "Estimation": 7,
  "Exact trigonometric values": 10,
  "Expanding a single bracket": 3,
  "Expanding and simplifying": 6,
  "Expanding three brackets": 12,
  "Expanding two brackets": 7,
  "Expected frequency": 8,
  "Exponential graphs": 7,
  "Factorising": 38,
  "Factorising quadratics": 24,
  "Forming and solving linear simultaneous equations": 7,
  "Forming equations": 24,
  "Four operations": 6,
  "Fractional indices": 17,
  "Fractions": 29,
  "Frequency polygons": 8,
  "Functions": 16,
  "Geometric sequences": 4,
  "Gradient": 47,
  "Graph transformations": 12,
  "HCF and LCM": 16,
  "Histograms": 15,
  "Independent events": 8,
  "Inverse functions": 12,
  "Inverse proportion": 23,
  "Iteration": 6,
  "Laws of indices": 35,
  "Linear graphs": 23,
  "Linear inequalities": 17,
  "Linear simultaneous equations": 17,
  "Loci": 1,
  "Mean": 8,
  "Median": 25,
  "Mixed numbers": 10,
  "Negative indices": 16,
  "Ordering fractions, decimals and percentages": 1,
  "Parallel and perpendicular lines": 22,
  "Percentage increase and decrease": 20,
  "Percentages": 76,
  "Perimeter": 10,
  "Pie charts": 2,
  "Plans and elevations": 5,
  "Pressure": 7,
  "Prime factors": 9,
  "Probability tables": 6,
  "Probability without replacement": 15,
  "Product rule for counting": 15,
  "Proportion equations": 6,
  "Pythagoras": 25,
  "Quadratic equations by factorising": 10,
  "Quadratic equations using square roots": 3,
  "Quadratic formula": 6,
  "Quadratic graphs": 28,
  "Quadratic inequalities": 9,
  "Quadratic sequences": 9,
  "Quartiles and IQR": 21,
  "Range": 9,
  "Ratio problem solving": 41,
  "Rationalising denominators": 13,
  "Rearranging formulae": 22,
  "Reciprocal graphs": 7,
  "Reciprocals": 2,
  "Recognising graphs": 8,
  "Recurring decimals": 14,
  "Reflections": 6,
  "Relative frequency": 3,
  "Reverse percentages": 10,
  "Right-angled trigonometry": 33,
  "Rotations": 10,
  "Rounding": 4,
  "Sampling": 9,
  "Scale factors": 3,
  "Scatter graphs": 8,
  "Sector area": 12,
  "Sequences": 22,
  "Sharing in a ratio": 29,
  "Similarity": 28,
  "Simple interest": 2,
  "Simplifying ratios": 1,
  "Simplifying surds": 6,
  "Simultaneous equations with a quadratic": 11,
  "Sine rule": 13,
  "Solving linear equations": 20,
  "Speed": 23,
  "Standard form": 21,
  "Standard form calculations": 15,
  "Stem-and-leaf diagrams": 3,
  "Substitution": 5,
  "Surds": 19,
  "Surface area": 14,
  "Time series": 1,
  "Transformations": 27,
  "Translations": 10,
  "Tree diagrams": 13,
  "Trigonometric equations": 3,
  "Trigonometric graphs": 10,
  "Two-way tables": 2,
  "Unit conversions": 31,
  "Unit rates": 22,
  "Vector geometry": 13,
  "Vectors": 19,
  "Velocity-time graphs": 10,
  "Venn diagrams": 12,
  "Volume": 29
};
const parents={
  "Algebraic fractions": "Algebra",
  "Algebraic proof": "Algebra",
  "Angle facts": "Geometry and Measures",
  "Angles in parallel lines": "Geometry and Measures",
  "Angles in polygons": "Geometry and Measures",
  "Arc length": "Geometry and Measures",
  "Area": "Geometry and Measures",
  "Area of a triangle using 1/2 ab sin C": "Geometry and Measures",
  "Arithmetic sequences": "Algebra",
  "Basic probability": "Probability",
  "Bearings": "Geometry and Measures",
  "Bearings with trigonometry": "Geometry and Measures",
  "Best buys": "Ratio, Proportion and Rates of Change",
  "Bounds": "Number",
  "Box plots": "Statistics",
  "Calculator calculations": "Number",
  "Capture-recapture": "Statistics",
  "Circle theorems": "Geometry and Measures",
  "Circles": "Geometry and Measures",
  "Combined probability": "Probability",
  "Combining ratios": "Ratio, Proportion and Rates of Change",
  "Completing the square": "Algebra",
  "Composite functions": "Algebra",
  "Compound growth and decay": "Ratio, Proportion and Rates of Change",
  "Compound inequalities": "Algebra",
  "Compound interest": "Number",
  "Compound measures": "Ratio, Proportion and Rates of Change",
  "Conditional probability": "Probability",
  "Congruence": "Geometry and Measures",
  "Constructions": "Geometry and Measures",
  "Coordinates": "Algebra",
  "Cosine rule": "Geometry and Measures",
  "Cubic graphs": "Algebra",
  "Cumulative frequency": "Statistics",
  "Currency conversion": "Ratio, Proportion and Rates of Change",
  "Density": "Ratio, Proportion and Rates of Change",
  "Depreciation": "Number",
  "Difference of two squares": "Algebra",
  "Direct proportion": "Ratio, Proportion and Rates of Change",
  "Distance-time graphs": "Ratio, Proportion and Rates of Change",
  "Enlargements": "Geometry and Measures",
  "Equation of a circle": "Algebra",
  "Equation of a straight line": "Algebra",
  "Equations with unknowns on both sides": "Algebra",
  "Error intervals": "Number",
  "Estimated mean": "Statistics",
  "Estimation": "Number",
  "Exact trigonometric values": "Geometry and Measures",
  "Expanding a single bracket": "Algebra",
  "Expanding and simplifying": "Algebra",
  "Expanding three brackets": "Algebra",
  "Expanding two brackets": "Algebra",
  "Expected frequency": "Probability",
  "Exponential graphs": "Algebra",
  "Factorising": "Algebra",
  "Factorising quadratics": "Algebra",
  "Forming and solving linear simultaneous equations": "Algebra",
  "Forming equations": "Algebra",
  "Four operations": "Number",
  "Fractional indices": "Number",
  "Fractions": "Number",
  "Frequency polygons": "Statistics",
  "Functions": "Algebra",
  "Geometric sequences": "Algebra",
  "Gradient": "Algebra",
  "Graph transformations": "Algebra",
  "HCF and LCM": "Number",
  "Histograms": "Statistics",
  "Independent events": "Probability",
  "Inverse functions": "Algebra",
  "Inverse proportion": "Ratio, Proportion and Rates of Change",
  "Iteration": "Algebra",
  "Laws of indices": "Number",
  "Linear graphs": "Algebra",
  "Linear inequalities": "Algebra",
  "Linear simultaneous equations": "Algebra",
  "Loci": "Geometry and Measures",
  "Mean": "Statistics",
  "Median": "Statistics",
  "Mixed numbers": "Number",
  "Negative indices": "Number",
  "Ordering fractions, decimals and percentages": "Number",
  "Parallel and perpendicular lines": "Algebra",
  "Percentage increase and decrease": "Number",
  "Percentages": "Number",
  "Perimeter": "Geometry and Measures",
  "Pie charts": "Statistics",
  "Plans and elevations": "Geometry and Measures",
  "Pressure": "Ratio, Proportion and Rates of Change",
  "Prime factors": "Number",
  "Probability tables": "Probability",
  "Probability without replacement": "Probability",
  "Product rule for counting": "Probability",
  "Proportion equations": "Ratio, Proportion and Rates of Change",
  "Pythagoras": "Geometry and Measures",
  "Quadratic equations by factorising": "Algebra",
  "Quadratic equations using square roots": "Algebra",
  "Quadratic formula": "Algebra",
  "Quadratic graphs": "Algebra",
  "Quadratic inequalities": "Algebra",
  "Quadratic sequences": "Algebra",
  "Quartiles and IQR": "Statistics",
  "Range": "Statistics",
  "Ratio problem solving": "Ratio, Proportion and Rates of Change",
  "Rationalising denominators": "Number",
  "Rearranging formulae": "Algebra",
  "Reciprocal graphs": "Algebra",
  "Reciprocals": "Number",
  "Recognising graphs": "Algebra",
  "Recurring decimals": "Number",
  "Reflections": "Geometry and Measures",
  "Relative frequency": "Probability",
  "Reverse percentages": "Number",
  "Right-angled trigonometry": "Geometry and Measures",
  "Rotations": "Geometry and Measures",
  "Rounding": "Number",
  "Sampling": "Statistics",
  "Scale factors": "Ratio, Proportion and Rates of Change",
  "Scatter graphs": "Statistics",
  "Sector area": "Geometry and Measures",
  "Sequences": "Algebra",
  "Sharing in a ratio": "Ratio, Proportion and Rates of Change",
  "Similarity": "Geometry and Measures",
  "Simple interest": "Number",
  "Simplifying ratios": "Ratio, Proportion and Rates of Change",
  "Simplifying surds": "Number",
  "Simultaneous equations with a quadratic": "Algebra",
  "Sine rule": "Geometry and Measures",
  "Solving linear equations": "Algebra",
  "Speed": "Ratio, Proportion and Rates of Change",
  "Standard form": "Number",
  "Standard form calculations": "Number",
  "Stem-and-leaf diagrams": "Statistics",
  "Substitution": "Algebra",
  "Surds": "Number",
  "Surface area": "Geometry and Measures",
  "Time series": "Statistics",
  "Transformations": "Geometry and Measures",
  "Translations": "Geometry and Measures",
  "Tree diagrams": "Probability",
  "Trigonometric equations": "Geometry and Measures",
  "Trigonometric graphs": "Geometry and Measures",
  "Two-way tables": "Statistics",
  "Unit conversions": "Geometry and Measures",
  "Unit rates": "Ratio, Proportion and Rates of Change",
  "Vector geometry": "Geometry and Measures",
  "Vectors": "Geometry and Measures",
  "Velocity-time graphs": "Ratio, Proportion and Rates of Change",
  "Venn diagrams": "Probability",
  "Volume": "Geometry and Measures"
};
const topics=['Number','Algebra','Ratio, Proportion and Rates of Change','Geometry and Measures','Probability','Statistics'];
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const question=suffix=>{const q=higher.find(q=>q.id==='edexcel-1ma1-'+suffix);assert(q,suffix);return q;};

test('Higher approved audit retains 997 unique questions and 45 consecutive 80-mark papers',()=>{
 assert.equal(higher.length,997);assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 assert.equal(new Set(higher.map(q=>[q.paperCode,q.examYear,q.series,q.question].join('|'))).size,997);
 C.validateIndex(structuredClone(all));
 const papers=new Map();
 for(const q of higher){
  const key=[q.paperCode,q.examYear,q.series].join('|');if(!papers.has(key))papers.set(key,[]);papers.get(key).push(q);
  assert(topics.includes(q.topic),q.id);assert(q.topics.includes(q.topic),q.id);assert(q.topics.every(t=>topics.includes(t)),q.id);
  assert.equal(q.subtopics[0],q.subtopic,q.id);assert.equal(q.subtopics.length,new Set(q.subtopics).size,q.id);assert.equal(q.topics.length,new Set(q.topics).size,q.id);
  assert(q.subtopics.every(s=>typeof s==='string'&&s===s.trim()),q.id);
 }
 assert.equal(papers.size,45);
 for(const [key,qs] of papers){assert.equal(qs.reduce((n,q)=>n+q.marks,0),80,key);assert.deepEqual(qs.map(q=>+q.question).sort((a,b)=>a-b),Array.from({length:qs.length},(_,i)=>i+1),key);}
});

test('every Higher classification matches the approved audit and six teacher decisions',()=>{
 const classification=q=>({id:q.id,topic:q.topic,subtopic:q.subtopic,subtopics:q.subtopics,topics:q.topics});
 assert.equal(hash(higher.map(classification)),'4d563f2accce91af38ff383b9b30371dd9cc97f823b0d37a757a95ed82f7339a');
 for(const suffix of ['2h-2020-november-q19','3h-2022-june-q20']){
  const q=question(suffix);assert.equal(q.topic,'Algebra');assert.equal(q.subtopic,'Sequences');
  assert.deepEqual(q.subtopics,['Sequences','Compound growth and decay']);assert.deepEqual(q.topics,['Algebra','Ratio, Proportion and Rates of Change']);
 }
 const trig=question('3h-2018-june-q19');assert.equal(trig.topic,'Geometry and Measures');assert.equal(trig.subtopic,'Right-angled trigonometry');
 for(const s of ['Algebraic fractions','Forming equations','Quadratic equations by factorising','Factorising quadratics','Factorising'])assert(trig.subtopics.includes(s),s);
 assert(trig.topics.includes('Algebra'));assert.deepEqual(question('1h-2022-june-q21').subtopics,['Sector area']);
 assert.deepEqual(question('2h-2023-june-q24').subtopics,['Area','Angles in polygons','Simplifying surds','Surds']);
 const fractions=question('3h-2024-june-q15');assert.equal(fractions.topic,'Algebra');assert.equal(fractions.subtopic,'Algebraic fractions');
 for(const s of ['Factorising quadratics','Factorising','Difference of two squares'])assert(fractions.subtopics.includes(s),s);
 assert.deepEqual(question('2h-2022-june-q8').subtopics,['Calculator calculations','Rounding']);
 const circle=question('1h-2024-june-q23');assert(!circle.subtopics.includes('Circle theorems'));assert(circle.subtopics.includes('Coordinates'));assert(circle.subtopics.includes('Gradient'));assert.deepEqual(circle.topics,['Algebra']);
 for(const [id,label]of [['2h-2018-november-q13','Area of a triangle using 1/2 ab sin C'],['3h-2021-november-q23','Sine rule'],['3h-2022-november-q26','Cosine rule']])assert.equal(question(id).subtopic,label,id);
});

test('all 2991 Higher PDF references exist, are unique and retain compact/working/answer routing',()=>{
 const files=higher.flatMap(q=>[q.questionFile,q.workingQuestionFile,q.answerFile]);
 assert.equal(files.length,2991);assert.equal(new Set(files).size,2991);
 for(const q of higher){
  assert.equal(P.fileFor(q),q.questionFile);assert.equal(P.fileFor(q,true),q.workingQuestionFile);P.requireAnswers([q]);
  for(const key of ['questionFile','workingQuestionFile','answerFile']){
   const file=q[key];assert(C.safePath(file,key==='answerFile'?'exams/answers/':'exams/questions/'),q.id+' '+key);
   const stat=fs.statSync(path.join(root,file));assert(stat.isFile()&&stat.size>0,file);assert.equal(path.basename(file),q.id+'.pdf',file);
  }
 }
});

test('all 150 Higher subtopic counts and cross-topic filters match the approved final totals',()=>{
 assert.equal(Object.keys(expectedCounts).length,150);
 assert.deepEqual([...new Set(higher.flatMap(q=>q.subtopics))].sort(),Object.keys(expectedCounts).sort());
 for(const [subtopic,count]of Object.entries(expectedCounts)){
  const f={qualification:'GCSE Maths',tier:'Higher',subtopic},visible=C.filter(all,f);
  assert.equal(visible.length,count,subtopic);assert.equal(new Set(visible.map(q=>q.id)).size,count,subtopic);
  assert.equal(C.filter(all,{...f,topic:parents[subtopic]}).length,count,subtopic+' parent filter');
 }
 const projected={Sequences:20,'Quadratic equations by factorising':9,'Factorising quadratics':23,Factorising:37};
 const delta={Sequences:2,'Quadratic equations by factorising':1,'Factorising quadratics':1,Factorising:1};
 for(const label of Object.keys(delta))assert.equal(expectedCounts[label]-projected[label],delta[label],label);
});

test('Higher secondary skills remain findable with combined paper/year/series/topic/marks filters',()=>{
 for(const q of higher)for(const subtopic of q.subtopics){
  const f={qualification:'GCSE Maths',tier:'Higher',paper:q.paper,examYear:q.examYear,series:q.series,topic:parents[subtopic],subtopic,minMarks:q.marks,maxMarks:q.marks};
  const visible=C.filter(all,f),expected=higher.filter(e=>e.paper===q.paper&&e.examYear===q.examYear&&e.series===q.series&&e.topics.includes(parents[subtopic])&&e.subtopics.includes(subtopic)&&e.marks===q.marks);
  assert(visible.some(e=>e.id===q.id),q.id+' '+subtopic);assert.deepEqual(visible.map(e=>e.id),expected.map(e=>e.id),q.id+' '+subtopic);
 }
});

test('Select All remains idempotent and preserves selections from other topics and courses',()=>{
 const outside=all.find(q=>q.qualification!=='GCSE Maths');assert(outside);
 for(const subtopic of Object.keys(expectedCounts))for(const extras of [{},{paper:'P2',examYear:2024,series:'June'}]){
  const visible=C.filter(all,{qualification:'GCSE Maths',tier:'Higher',subtopic,...extras});
  const basket=new P.Basket(),other=higher.find(q=>!q.subtopics.includes(subtopic));basket.add(outside);if(other)basket.add(other);
  const initial=[...basket.items],expected=[...initial,...visible.filter(q=>!initial.some(e=>e.id===q.id))];
  for(let n=0;n<2;n++)visible.forEach(q=>basket.add(q));
  assert.deepEqual(basket.items.map(q=>q.id),expected.map(q=>q.id),subtopic);assert(basket.has(outside.id));
  assert.equal(new Set(basket.items.map(q=>q.id)).size,basket.items.length);
  assert.equal(basket.marks,basket.items.reduce((n,q)=>n+q.marks,0));
 }
});
