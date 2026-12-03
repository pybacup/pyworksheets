// Y434 pilot only. Embed reviewed official vector regions; never rewrite answers.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../../assets/exams/core.js');
const root=path.resolve(__dirname,'../..'),file=path.join(__dirname,'further-y2-nm-june-2025-plan.json'),plan=JSON.parse(fs.readFileSync(file));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const index=path.join(root,'exams/data/exam-index.json'),all=JSON.parse(fs.readFileSync(index)),ids=new Set(plan.questions.map(q=>q.record.id)),old=all.filter(q=>!ids.has(q.id));
 assert.equal(old.length,3065);assert.equal(sha(Buffer.from(JSON.stringify(old))),plan.baselineSHA256);assert.equal(ids.size,8);
 for(const q of all.filter(q=>ids.has(q.id)))assert.deepEqual(q,plan.questions.find(p=>p.record.id===q.id).record);
 const docs={};for(const[k,f]of Object.entries(plan.sources)){const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),plan.sourceHashes[k]);docs[k]=await lib.PDFDocument.load(b);}
 for(const item of plan.questions)for(const[mode,key]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']]){
  const out=await lib.PDFDocument.create();out.setAuthor('OCR MEI');out.setTitle(item.record.id+' - '+mode);
  for(const group of item[mode]){
   const width=Math.max(...group.map(r=>r.right-r.left)),height=group.reduce((s,r)=>s+r.bottom-r.top,0)+6*(group.length-1),page=out.addPage([width+10,height+8]);let cursor=height+4;
   for(const r of group){const src=docs[r.source].getPage(r.page-1);assert(r.left>=0&&r.right<=src.getWidth()&&r.top>=0&&r.bottom<=src.getHeight());cursor-=r.bottom-r.top;const embedded=await out.embedPage(src,{left:r.left,right:r.right,top:src.getHeight()-r.top,bottom:src.getHeight()-r.bottom});page.drawPage(embedded,{x:5,y:cursor,width:r.right-r.left,height:r.bottom-r.top});cursor-=6;}
  }
  const b=await out.save(),target=path.join(root,item.record[key]);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b);item[mode+'SHA256']=sha(b);item[mode+'PageCount']=out.getPageCount();
 }
 const merged=[...old,...plan.questions.map(q=>q.record)];C.validateIndex(structuredClone(merged));fs.writeFileSync(file,JSON.stringify(plan,null,2)+'\n');fs.writeFileSync(index,JSON.stringify(merged,null,2)+'\n');
 console.log('Y434 pilot: 8 questions / 60 marks / 24 variants; 3065 prior records unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1;});
