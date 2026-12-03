const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),P=require('../../assets/exams/practice.js');
const root=path.resolve(__dirname,'../..'),all=require('../../exams/data/exam-index.json');
const selected=[1,2,3,4,5,6,7,8].map(n=>all.find(q=>q.id==='ocr-y434-01-2025-june-q'+n));assert(selected.every(Boolean));module.exports=selected;
if(require.main===module)(async()=>{const dir=path.join(root,'output/pdf/further-y2-nm-pilot');fs.mkdirSync(dir,{recursive:true});const details=[];
 for(const mode of ['Compact','Working-Space','Answers']){const b=await(mode==='Answers'?P.buildAnswers:P.build)(selected,{title:'Further Maths Year 2 Numerical Methods Pilot',lib,includeWorkingSpace:mode==='Working-Space',load:q=>fs.readFileSync(path.join(root,q.questionFile))});const d=await lib.PDFDocument.load(b);for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});const file='PY-Maths-Year-2-Numerical-Methods-Pilot-'+mode+'.pdf';fs.writeFileSync(path.join(dir,file),b);details.push({mode,file,pages:d.getPageCount()});}
 fs.writeFileSync(path.join(dir,'selection.json'),JSON.stringify({selected:selected.map(q=>q.id),marks:selected.reduce((s,q)=>s+q.marks,0),outputs:details},null,2)+'\n');console.log(details);
})().catch(e=>{console.error(e);process.exitCode=1;});
