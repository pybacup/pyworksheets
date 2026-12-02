const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),P=require('../../assets/exams/practice.js'),all=require('../../exams/data/exam-index.json');
const root=path.resolve(__dirname,'../..');
const selection=[[2018,3],[2019,5],[2020,6],[2021,1],[2022,1],[2023,8],[2024,7],[2025,2]];
const selected=selection.map(([y,n])=>all.find(q=>q.paperCode==='Y414/01'&&q.examYear===y&&+q.question===n));assert(selected.every(Boolean));module.exports=selected;
if(require.main===module)(async()=>{const dir=path.join(root,'output/pdf/further-y1-nm-bank');fs.mkdirSync(dir,{recursive:true});const outputs=[];
 for(const mode of ['Compact','Working-Space','Answers']){const b=await(mode==='Answers'?P.buildAnswers:P.build)(selected,{title:'Further Maths Numerical Methods Practice',lib,includeWorkingSpace:mode==='Working-Space',load:q=>fs.readFileSync(path.join(root,q.questionFile))});const d=await lib.PDFDocument.load(b);for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const file='PY-Maths-Numerical-Methods-Practice-'+mode+'.pdf';fs.writeFileSync(path.join(dir,file),b);outputs.push({mode,file,pages:d.getPageCount()});}
 fs.writeFileSync(path.join(dir,'selection.json'),JSON.stringify({selected:selected.map(q=>q.id),marks:selected.reduce((s,q)=>s+q.marks,0),outputs},null,2)+'\n');console.log(outputs);
})().catch(e=>{console.error(e);process.exitCode=1;});
