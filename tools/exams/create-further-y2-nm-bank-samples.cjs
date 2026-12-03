const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),P=require('../../assets/exams/practice.js');
const root=path.resolve(__dirname,'../..'),all=require('../../exams/data/exam-index.json');
const cases=[[2019,1],[2020,3],[2021,6],[2022,7],[2023,3],[2024,6],[2024,7],[2025,7]];
const selected=cases.map(([y,n])=>all.find(q=>q.paperCode==='Y434/01'&&q.examYear===y&&+q.question===n));assert(selected.every(Boolean));module.exports=selected;
if(require.main===module)(async()=>{const dir=path.join(root,'output/pdf/further-y2-nm-bank');fs.mkdirSync(dir,{recursive:true});const details=[];
 for(const mode of ['Compact','Working-Space','Answers']){const b=await(mode==='Answers'?P.buildAnswers:P.build)(selected,{title:'Further Maths Year 2 Numerical Methods Practice',lib,includeWorkingSpace:mode==='Working-Space',load:q=>fs.readFileSync(path.join(root,q.questionFile))});const d=await lib.PDFDocument.load(b);for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const file='PY-Maths-Year-2-Numerical-Methods-'+mode+'.pdf';fs.writeFileSync(path.join(dir,file),b);details.push({mode,file,pages:d.getPageCount()});}
 fs.writeFileSync(path.join(dir,'selection.json'),JSON.stringify({selected:selected.map(q=>q.id),marks:selected.reduce((s,q)=>s+q.marks,0),outputs:details},null,2)+'\n');console.log(details);
})().catch(e=>{console.error(e);process.exitCode=1;});
