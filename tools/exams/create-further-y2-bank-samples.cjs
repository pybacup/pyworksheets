const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),P=require('../../assets/exams/practice.js');
const root=path.resolve(__dirname,'../..'),all=require('../../exams/data/exam-index.json');
// All ten topic families, every sitting, a required booklet grid, and a long model.
const keys=[[2019,9],[2020,11],[2021,9],[2022,13],[2023,10],[2024,10],[2019,6],[2022,5],[2024,12],[2025,17]];
const selected=keys.map(([year,n])=>all.find(q=>q.paperCode==='Y420/01'&&q.examYear===year&&q.question===String(n)));assert(selected.every(Boolean));module.exports=selected;
if(require.main===module)(async()=>{const out=path.resolve(process.argv[2]||path.join(root,'output/pdf/further-y2-bank'));fs.mkdirSync(out,{recursive:true});
 for(const mode of ['Compact','Working-Space','Answers']){const bytes=await(mode==='Answers'?P.buildAnswers:P.build)(selected,{title:'Further Maths Year 2 Core Pure Mixed Practice',lib,includeWorkingSpace:mode==='Working-Space',load:q=>fs.readFileSync(path.join(root,q.questionFile))});const d=await lib.PDFDocument.load(bytes);for(const p of d.getPages())assert.deepEqual(p.getSize(),{width:595.28,height:841.89});fs.writeFileSync(path.join(out,'PY-Maths-Further-Year-2-Mixed-'+mode+'.pdf'),bytes);console.log(mode+': '+d.getPageCount()+' A4 pages');}
 fs.writeFileSync(path.join(out,'selection.json'),JSON.stringify(selected,null,2)+'\n');console.log(selected.length+' questions / '+selected.reduce((n,q)=>n+q.marks,0)+' marks');
})().catch(e=>{console.error(e);process.exitCode=1;});
