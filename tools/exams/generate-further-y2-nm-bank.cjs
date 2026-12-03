// Embed only the reviewed six-paper additions; preserve the approved pilot exactly.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../../assets/exams/core.js');
const root=path.resolve(__dirname,'../..'),file=path.join(__dirname,'further-y2-nm-bank-plan.json'),plan=JSON.parse(fs.readFileSync(file)),pilot=require('./further-y2-nm-june-2025-plan.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function generate(q,docs,mode){
 const field={compact:'questionFile',working:'workingQuestionFile',answers:'answerFile'}[mode],target=path.join(root,q.record[field]);
 if(fs.existsSync(target)&&q[mode+'SHA256']){assert.equal(sha(fs.readFileSync(target)),q[mode+'SHA256']);return;}
 const out=await lib.PDFDocument.create();out.setAuthor('OCR MEI');out.setTitle(q.record.id+' - '+mode);
 for(const group of q[mode]){
  const width=Math.max(...group.map(r=>r.right-r.left)),height=group.reduce((s,r)=>s+r.bottom-r.top,0)+6*(group.length-1),page=out.addPage([width+10,height+8]);let cursor=height+4;
  for(const r of group){const src=docs[r.source].getPage(r.page-1);assert(r.left>=0&&r.right<=src.getWidth()&&r.top>=0&&r.bottom<=src.getHeight());cursor-=r.bottom-r.top;const e=await out.embedPage(src,{left:r.left,right:r.right,top:src.getHeight()-r.top,bottom:src.getHeight()-r.bottom});page.drawPage(e,{x:5,y:cursor,width:r.right-r.left,height:r.bottom-r.top});cursor-=6;}
 }
 const b=await out.save();fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b);q[mode+'SHA256']=sha(b);q[mode+'PageCount']=out.getPageCount();
}
(async()=>{
 const index=path.join(root,'exams/data/exam-index.json'),all=JSON.parse(fs.readFileSync(index)),old=all.filter(q=>q.paperCode!=='Y434/01');assert.equal(old.length,3065);assert.equal(sha(Buffer.from(JSON.stringify(old))),plan.baselineSHA256);
 const records=[...plan.papers.flatMap(p=>p.questions.map(q=>q.record)),...pilot.questions.map(q=>q.record)];assert.equal(records.length,51);assert.equal(new Set(records.map(q=>q.id)).size,51);
 for(const q of all.filter(q=>q.paperCode==='Y434/01'))assert.deepEqual(q,records.find(r=>r.id===q.id));
 for(const q of pilot.questions)for(const[mode,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']])assert.equal(sha(fs.readFileSync(path.join(root,q.record[field]))),q[mode+'SHA256']);
 for(const p of plan.papers){const docs={};for(const[k,f]of Object.entries(p.sources)){const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),p.sourceHashes[k]);docs[k]=await lib.PDFDocument.load(b);}
  for(const q of p.questions)for(const mode of ['compact','working','answers'])await generate(q,docs,mode);console.log(p.examYear,p.questions.length,'questions / 60 marks');
 }
 const merged=[...old,...records];C.validateIndex(structuredClone(merged));const manifestText=JSON.stringify(plan,null,2)+'\n',indexText=JSON.stringify(merged,null,2)+'\n';if(fs.readFileSync(file,'utf8')!==manifestText)fs.writeFileSync(file,manifestText);if(fs.readFileSync(index,'utf8')!==indexText)fs.writeFileSync(index,indexText);console.log('3116 total questions; 3065 baseline records unchanged. Pilot records/PDFs retained.');
})().catch(e=>{console.error(e);process.exitCode=1;});
