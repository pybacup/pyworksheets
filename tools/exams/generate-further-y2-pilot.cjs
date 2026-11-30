// June 2025 Y420 pilot only. Embed original OCR regions; never touch existing banks.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../../assets/exams/core.js');
const root=path.resolve(__dirname,'../..'),file=path.join(__dirname,'further-y2-june-2025-y420-01-plan.json'),plan=JSON.parse(fs.readFileSync(file));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const index=path.join(root,'exams/data/exam-index.json'),all=JSON.parse(fs.readFileSync(index)),ids=new Set(plan.questions.map(q=>q.record.id));assert.equal(ids.size,17);assert.equal(plan.questions.reduce((n,q)=>n+q.record.marks,0),144);
 const old=all.filter(q=>!ids.has(q.id));assert.equal(old.length,plan.baselineCount);assert.equal(sha(JSON.stringify(old)),plan.baselineSHA256,'Existing bank changed');
 for(const q of all.filter(q=>ids.has(q.id)))assert.deepEqual(q,plan.questions.find(p=>p.record.id===q.id).record);
 const docs={};for(const [kind,file]of Object.entries(plan.sources)){const bytes=fs.readFileSync(path.join(root,file));assert.equal(sha(bytes),plan.sourceHashes[kind]);docs[kind]=await lib.PDFDocument.load(bytes);}
 for(const q of plan.questions)for(const mode of ['compact','working','answers']){
  const target=path.join(root,q.record[{compact:'questionFile',working:'workingQuestionFile',answers:'answerFile'}[mode]]);
  if(fs.existsSync(target)){assert(q[mode+'SHA256'],'Refusing to overwrite unaudited PDF');assert.equal(sha(fs.readFileSync(target)),q[mode+'SHA256']);}
  const out=await lib.PDFDocument.create();out.setAuthor('OCR MEI');out.setTitle(q.record.id+' - '+mode);
  for(const group of q[mode]){const w=Math.max(...group.map(r=>r.right-r.left)),h=group.reduce((n,r)=>n+r.bottom-r.top,0)+6*(group.length-1),page=out.addPage([w+10,h+8]);let cursor=h+4;
   for(const r of group){const source=docs[r.source].getPage(r.page-1);assert.equal(source.getRotation().angle,0);assert(r.left>=0&&r.right<=source.getWidth()&&r.top>=0&&r.bottom<=source.getHeight()&&r.bottom>r.top);const height=r.bottom-r.top;cursor-=height;const embedded=await out.embedPage(source,{left:r.left,right:r.right,top:source.getHeight()-r.top,bottom:source.getHeight()-r.bottom});page.drawPage(embedded,{x:5,y:cursor,width:r.right-r.left,height});cursor-=6;}
  }
  const bytes=await out.save();fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes);q[mode+'SHA256']=sha(bytes);
 }
 const merged=[...old,...plan.questions.map(q=>q.record)];C.validateIndex(structuredClone(merged));
 fs.writeFileSync(file,JSON.stringify(plan,null,2)+'\n');fs.writeFileSync(index,JSON.stringify(merged,null,2)+'\n');
 console.log('17 pilot questions / 144 marks; 51 PDFs; '+old.length+' existing records preserved.');
})().catch(e=>{console.error(e);process.exitCode=1;});
