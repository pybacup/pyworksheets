const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),P=require('../../assets/exams/practice.js');
const root=path.resolve(__dirname,'../..'),all=require('../../exams/data/exam-index.json');
const ids=['ocr-y410-01-2018-q1','ocr-y410-01-2018-q10','ocr-y410-01-2019-q3','ocr-y410-01-2020-q7','ocr-y410-01-2021-q6','ocr-y410-01-2022-q3','ocr-y410-01-2023-q7','ocr-y410-01-2024-q9','ocr-y410-01-2025-q5','ocr-y410-01-2025-q7'];
const selected=ids.map(id=>all.find(q=>q.id===id));assert(selected.every(Boolean));module.exports=selected;
if(require.main===module)(async()=>{
 const out=path.resolve(process.argv[2]||path.join(root,'output/pdf/further-y1-support'));fs.mkdirSync(out,{recursive:true});
 for(const mode of ['Compact','Working-Space','Answers']){
  const bytes=await(mode==='Answers'?P.buildAnswers:P.build)(selected,{title:'AS Further Maths Core Pure Mixed Practice',lib,includeWorkingSpace:mode==='Working-Space',load:q=>fs.readFileSync(path.join(root,q.questionFile))});
  const doc=await lib.PDFDocument.load(bytes);for(const page of doc.getPages())assert.deepEqual(page.getSize(),{width:595.28,height:841.89});
  fs.writeFileSync(path.join(out,'PY-Maths-AS-Further-Core-Pure-'+mode+'.pdf'),bytes);console.log(mode+': '+doc.getPageCount()+' A4 pages');
 }
 fs.writeFileSync(path.join(out,'selection.json'),JSON.stringify(selected,null,2)+'\n');
 console.log(selected.length+' questions / '+selected.reduce((n,q)=>n+q.marks,0)+' marks');
})().catch(e=>{console.error(e);process.exitCode=1;});
