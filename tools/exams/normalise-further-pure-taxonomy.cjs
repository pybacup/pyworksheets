// A reviewed, reversible classification migration. Extraction manifests remain historical.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),file=path.join(root,'exams/data/exam-index.json'),planFile=path.join(__dirname,'further-pure-taxonomy-review.json');
const fields=['topic','topics','subtopic','subtopics'],scope=q=>q.qualification==='A-Level Further Maths'&&q.component==='Pure'&&['Year 1','Year 2'].includes(q.yearGroup);
const sha=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex'),unique=x=>[...new Set(x)];
const classification=q=>Object.fromEntries(fields.filter(k=>k in q).map(k=>[k,q[k]]));
const protectedView=q=>scope(q)?Object.fromEntries(Object.entries(q).filter(([k])=>!fields.includes(k))):q;
const rules={
 'Matrix multiplication and inverse':['Matrix inverses','Matrix multiplication'],
 'Matrix multiplication, determinants and inverse':['Matrix multiplication','Determinants','Matrix inverses'],
 'Matrix transformations and determinant':['Matrix transformations','Determinants'],
 'Determinants and combined transformations':['Determinants','Matrix transformations'],
 'Matrix powers and transformations':['Matrix powers','Matrix transformations'],
 'Transformations and matrix powers':['Matrix powers','Matrix transformations'],
 'Reflection matrices and powers':['Matrix transformations','Matrix powers'],
 'Transformations and invariant lines':['Invariant lines','Matrix transformations'],
 'Transformations, determinants and invariant lines':['Invariant lines','Determinants','Matrix transformations'],
 'Matrix equations and unique solutions':['Matrix equations'],
 'Inverse matrices and planes':['Matrix inverses','Intersection of three planes','Matrix equations'],
 'Matrix transformations and planes':['Matrix transformations','Determinants','Intersection of three planes','Matrix equations'],
 'Planes and determinants':['Arrangement of planes','Determinants'],
 'Planes and position vectors':['Arrangement of planes','Coplanar vectors'],
 'Planes, matrices and angles':['Angles between planes','Matrix equations','Scalar product'],
 'Vectors and planes':[],
 'Vector geometry in three dimensions':[],
 'Powers of a matrix and proof':['Matrix powers','Proof by induction'],
 'Modulus-argument form and powers':['Modulus-argument form','Complex powers'],
 'Powers using modulus-argument form':['Modulus-argument form','Complex powers'],
 'Modulus-argument form and products':['Modulus-argument form','Arithmetic with complex numbers'],
 'Modulus, argument and exact trigonometric values':['Modulus-argument form','Exact trigonometric values','Arithmetic with complex numbers'],
 'Modulus, argument and parallelograms':['Modulus-argument form','Argand diagrams','Arithmetic with complex numbers'],
 'Argand diagrams and complex arithmetic':['Argand diagrams','Arithmetic with complex numbers'],
 'Argand diagrams and loci':['Complex loci','Argand diagrams'],
 'Argand loci and intersections':['Complex loci','Intersections of complex loci','Argand diagrams'],
 'Polynomial roots with complex roots':['Polynomial equations from roots','Conjugate roots'],
 'Complex roots of a cubic':['Complex roots of a polynomial'],
 'Complex roots of a quartic':['Complex roots of a polynomial'],
 'Transformed roots of a quadratic':['Transformed roots'],
 'Finite series':['Finite sums'],
 'Exact finite series':['Finite sums'],
 'Series formula':['Proof by induction','Finite sums'],
 'Summation formula and induction':['Proof by induction','Finite sums'],
 'Series and partial fractions':['Method of differences','Partial fractions','Finite sums'],
 'Proof by induction with differentiation':['Proof by induction','Differentiation'],
 'Proof by induction with divisibility':['Divisibility','Proof by induction'],
 'Modelling':['Differential equation modelling']
};
// These are decisions about the actual subparts, not keyword-derived classifications.
const decisions={
 'ocr-y410-01-2018-q7':{reason:'Part (i) supplies the partial-fraction difference; part (ii) telescopes the finite sum to determine the number of terms.'},
 'ocr-y410-01-2018-q9':{add:['Argand diagram regions','Modulus-argument form'],reason:'The supplied annular sector is tested by modulus and argument inequalities; boundary points are converted between forms.'},
 'ocr-y410-01-2018-q10':{reason:'Investigates sheaf/prism arrangements and coplanarity of the three position vectors. A determinant is one possible method, not an extra tag.'},
 'ocr-y410-01-2018-q8':{add:['Proof by induction'],reason:'The matrix-power identity must explicitly be proved by induction; both individual skills are retained.'},
 'ocr-y410-01-2019-q1':{add:['Method of differences'],reason:'The given reciprocal difference is evaluated by cancellation, including its end terms.'},
 'ocr-y410-01-2019-q3':{add:['Inverse of a product of matrices'],reason:'Recovering AB from B inverse A inverse and then B explicitly assesses inverse products and multiplication.'},
 'ocr-y410-01-2019-q4':{add:['Angles between planes','Scalar product'],topics:['Vectors'],reason:'An inverse is requested, then used for the three-plane intersection; part (c) separately assesses the angle between plane normals.'},
 'ocr-y410-01-2020-q1':{add:['Method of differences'],reason:'The exact reciprocal-difference sum is obtained by telescoping, not a different technique from the 2019 finite sum.'},
 'ocr-y410-01-2020-q5':{add:['Proof by induction'],reason:'The recurrence formula is explicitly proved by induction; Sequences remains the primary subtopic.'},
 'ocr-y410-01-2020-q8':{add:['Determinants'],reason:'Part (a) squares a reflection matrix; part (b) explicitly requires determinants to rule out reflection.'},
 'ocr-y410-01-2020-q9':{add:['Intersection of three planes'],reason:'The question explicitly asks for the coordinates of a unique three-plane intersection when one exists. No optional matrix-inverse method is added.'},
 'ocr-y410-01-2020-q10':{primary:'Angle between vectors',add:['Angle between vectors','Scalar product','Unit vectors','Vectors parallel to planes'],reason:'Unit length, angle to the z-axis and parallelism to a plane determine the vector; this is not a line-plane intersection question.'},
 'ocr-y410-01-2021-q3':{add:['Intersection of three planes'],topics:['Matrices'],reason:'Writing and solving the matrix system is explicit; the four-mark angle between planes is retained as primary. No optional inverse-computation tag is added.'},
 'ocr-y410-01-2021-q6':{add:['Determinants'],reason:'Orientation and area scale require the determinant before the square and combined transformation are assessed.'},
 'ocr-y410-01-2022-q1':{add:['Determinants'],reason:'The question explicitly combines solving a matrix equation with the parameter values that exclude a unique solution.'},
 'ocr-y410-01-2022-q2':{primary:'Angles between planes',add:['Angles between planes','Scalar product','Vectors parallel to planes'],reason:'Part (a) proves parallelism using a plane normal; part (b) calculates the angle between two planes.'},
 'ocr-y410-01-2022-q6':{add:['Summation formulae'],reason:'Part (a) explicitly requires standard summation formulae; part (b) explicitly requires induction. Both skills remain searchable.'},
 'ocr-y410-01-2022-q8':{add:['Determinants','Matrix inverses','Matrix multiplication'],reason:'Separate subparts assess determinant/area, an invariant axis, inverse multiplication and a two-transformation decomposition.'},
 'ocr-y410-01-2023-q10':{add:['Plane equations'],reason:'The question requires the Cartesian equation of the plane after determining its normal from the assessed plane angle.'},
 'ocr-y410-01-2024-q2':{add:['Matrix multiplication'],reason:'Both bracketings are multiplied out and the associativity property is named; the distinct associativity tag remains.'},
 'ocr-y410-01-2024-q6':{add:['Proof by induction','Matrix inverses'],reason:'Part (a) proves the matrix power by induction; part (b) explicitly verifies the proposed inverse at n = -1.'},
 'ocr-y410-01-2024-q9':{primary:'Angle between vectors',add:['Angle between vectors','Scalar product','Unit vectors','Vectors parallel to planes'],reason:'The unknown unit vector is constrained by a plane normal and its angle to a second normal. No angle between planes is requested.'},
 'ocr-y410-01-2025-q1':{add:['Inverse of a product of matrices'],reason:'Part (a) checks noncommutativity; part (b) explicitly verifies the inverse-of-product rule.'},
 'ocr-y410-01-2025-q2':{primary:'Angle between vectors',add:['Angle between vectors','Scalar product'],reason:'The requested angle is with the normal vector, not with the plane; a line-plane-angle tag would be misleading.'},
 'ocr-y410-01-2025-q4':{add:['Matrix inverses'],topics:['Vectors'],reason:'Separate subparts assess determinant/volume and a three-plane intersection using an explicit matrix method.'},
 'ocr-y420-01-2019-june-q12':{primary:'Area of a triangle',reason:'The required result is the area of the triangle enclosed by three lines; finding their intersections is essential. Do not add optional vector product.'},
 'ocr-y420-01-2019-june-q14':{add:['Intersection of three planes'],reason:'Part (b) explicitly asks for the point of intersection in terms of a; this has the same intersection tag as the corresponding Year 1 task.'},
 'ocr-y420-01-2020-november-q8':{primary:'Intersecting lines in three dimensions',reason:'Finds the parameter for an intersection and then the angle of the two lines.'},
 'ocr-y420-01-2020-november-q15':{primary:'Point to line distance',add:['Vectors parallel to planes'],reason:'Keeps the assessed three-plane matrix intersection and point/line/plane distances separately; part (e)(i) explicitly proves parallelism.'},
 'ocr-y420-01-2021-autumn-q3':{remove:['Complex powers'],reason:'The question converts and divides two complex numbers; there is no power calculation.'},
 'ocr-y420-01-2021-autumn-q11':{primary:'Vector product',reason:'Explicit scalar/vector products support angles between planes and the shortest distance between skew lines.'},
 'ocr-y420-01-2022-june-q11':{remove:['Complex powers'],reason:'The tasks are Argand rotation, a sum of three roots and solving a cube-root equation; no separate power technique is required.'},
 'ocr-y420-01-2022-june-q13':{primary:'Line and plane intersections',reason:'Retains the explicit line-plane intersection, angles, required vector product and point-line distance separately.'},
 'ocr-y420-01-2023-june-q5':{remove:['Complex powers'],reason:'Finding sixth roots in exponential form is retained under complex polynomial roots and modulus-argument form, without an optional power tag.'},
 'ocr-y420-01-2023-june-q16':{primary:'Point to line distance',reason:'Equates the point-plane and point-line distances. The vector product is only one allowed method and is not added.'},
 'ocr-y420-01-2024-june-q11':{primary:'Point to plane distance',reason:'The point-plane distance is calculated and then verified using the assessed line intersection and line-plane angle.'},
 'ocr-y420-01-2024-june-q15':{add:['Intersection of three planes'],reason:'Part (b) explicitly determines the y-coordinate of the common intersection point and its independence from the parameter.'},
 'ocr-y420-01-2025-june-q11':{primary:'Intersecting lines in three dimensions',reason:'Part (a) finds the intersection under perpendicularity; part (b) separately assesses distance between parallel lines.'}
};
function normalised(q){
 const d=decisions[q.id]||{},tags=unique(q.subtopics.flatMap(s=>rules[s]||[s]));
 if(q.subtopics.includes('Argand diagram regions'))tags.push('Complex loci');
 if(q.subtopics.includes('Inverse of a product of matrices'))tags.push('Matrix inverses');
 tags.push(...d.add||[]);
 let primary=d.primary||(rules[q.subtopic]||[q.subtopic])[0];assert(primary,q.id+' needs an individual primary decision');
 const subtopics=unique([primary,...tags]).filter(s=>!(d.remove||[]).includes(s));
 const topics=unique([q.topic,...q.topics||[],...d.topics||[]]);
 if(q.yearGroup==='Year 1'){
  if(subtopics.some(s=>['Proof by induction'].includes(s)))topics.push('Proof by Induction');
  if(q.topic==='Proof by Induction'&&subtopics.includes('Matrix powers'))topics.push('Matrices');
  if(q.topic==='Proof by Induction'&&subtopics.includes('Finite sums'))topics.push('Series');
  if(q.topic==='Vectors'&&subtopics.includes('Determinants'))topics.push('Matrices');
  if(q.topic==='Complex Numbers'&&subtopics.includes('Transformed roots'))topics.push('Roots of Polynomials');
 }
 const out={...q,subtopic:primary,subtopics};
 if(topics.length>1||q.topics)out.topics=unique(topics);
 return out;
}
function create(){
 const before=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(before.length,3005);
 const rows=before.filter(scope);assert.equal(rows.length,188);
 const after=before.map(q=>scope(q)?normalised(q):q),changes=[];
 for(let i=0;i<before.length;i++){assert.deepEqual(protectedView(after[i]),protectedView(before[i]));if(JSON.stringify(before[i])!==JSON.stringify(after[i]))changes.push({id:before[i].id,yearGroup:before[i].yearGroup,before:classification(before[i]),after:classification(after[i]),reason:decisions[before[i].id]?.reason||'Standardises the existing assessed skill labels; compound labels are split without changing the approved primary main topic.',questionFile:before[i].questionFile,answerFile:before[i].answerFile});}
 const count=records=>Object.fromEntries(['Year 1','Year 2'].map(y=>[y,{questions:records.filter(q=>scope(q)&&q.yearGroup===y).length,subtopics:unique(records.filter(q=>scope(q)&&q.yearGroup===y).flatMap(q=>q.subtopics)).length,primarySubtopics:unique(records.filter(q=>scope(q)&&q.yearGroup===y).map(q=>q.subtopic)).length}]));
 const plan={date:'2026-11-29',scope:'A-Level Further Maths / Pure / Year 1 and Year 2',rules,decisions,before:count(before),after:count(after),protectedSHA256:sha(before.map(protectedView)),unaffectedSHA256:sha(before.filter(q=>!scope(q))),beforeIndexSHA256:sha(before),changes};
 fs.writeFileSync(planFile,JSON.stringify(plan,null,2)+'\n');fs.writeFileSync(file,JSON.stringify(after,null,2)+'\n');
 console.log(JSON.stringify({before:plan.before,after:plan.after,changed:changes.length,byYear:Object.fromEntries(['Year 1','Year 2'].map(y=>[y,changes.filter(x=>x.yearGroup===y).length]))},null,2));
}
// Both methods are idempotent and only project the explicitly reviewed classification fields.
function project(q,which){if(!fs.existsSync(planFile))return q;const change=require(planFile).changes.find(x=>x.id===q.id);if(!change)return q;const out={...q};for(const k of fields)if(k in change[which])out[k]=change[which][k];else delete out[k];return out;}
module.exports={scope,fields,rules,decisions,classification,protectedView,sha,normalised,apply:q=>project(q,'after'),before:q=>project(q,'before')};
if(require.main===module){if(fs.existsSync(planFile))throw new Error('Review plan exists; do not replace its before snapshot.');create();}
