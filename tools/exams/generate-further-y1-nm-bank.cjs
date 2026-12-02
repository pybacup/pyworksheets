// Preserve source vector content; merge only the reviewed Y414 records.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../../assets/exams/core.js');
const root=path.resolve(__dirname,'../..'),file=path.join(__dirname,'further-y1-nm-bank-plan.json'),plan=JSON.parse(fs.readFileSync(file));
const pilot=require('./further-y1-nm-june-2025-plan.json'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function generate(q,docs,mode){
 const field={compact:'questionFile',working:'workingQuestionFile',answers:'answerFile'}[mode],target=path.join(root,q.record[field]);
 if(fs.existsSync(target)&&q[mode+'SHA256']){assert.equal(sha(fs.readFileSync(target)),q[mode+'SHA256']);return;}
 const out=await lib.PDFDocument.create();out.setAuthor('OCR MEI');out.setTitle(q.record.id+' - '+mode);
 for(const [i,group]of q[mode].entries()){
  const banner=q.officialCorrection&&mode!=='answers'&&i===0?24:0,width=Math.max(...group.map(r=>r.right-r.left)),height=group.reduce((s,r)=>s+r.bottom-r.top,0)+6*(group.length-1),page=out.addPage([width+10,height+8+banner]);let cursor=height+4;
  if(banner)page.drawText('Official OCR correction applied: Fig. 3, cell D6. See 2018 correction notice.',{x:5,y:height+16,size:8,font:await out.embedFont(lib.StandardFonts.Helvetica),color:lib.rgb(.07,.33,.31)});
  for(const r of group){const src=docs[q.officialCorrection&&r.source==='question'?'corrected':r.source].getPage(r.page-1);assert(r.left>=0&&r.right<=src.getWidth()&&r.top>=0&&r.bottom<=src.getHeight());cursor-=r.bottom-r.top;const e=await out.embedPage(src,{left:r.left,right:r.right,top:src.getHeight()-r.top,bottom:src.getHeight()-r.bottom});page.drawPage(e,{x:5,y:cursor,width:r.right-r.left,height:r.bottom-r.top});cursor-=6;}
 }
 const b=await out.save();fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b);q[mode+'SHA256']=sha(b);q[mode+'PageCount']=out.getPageCount();
}
(async()=>{
 const index=path.join(root,'exams/data/exam-index.json'),all=JSON.parse(fs.readFileSync(index)),old=all.filter(q=>q.paperCode!=='Y414/01');assert.equal(old.length,3005);assert.equal(sha(Buffer.from(JSON.stringify(old))),plan.baselineSHA256);
 const records=[...plan.papers.flatMap(p=>p.questions.map(q=>q.record)),...pilot.questions.map(q=>q.record)];assert.equal(records.length,60);assert.equal(new Set(records.map(q=>q.id)).size,60);
 for(const p of plan.papers){const docs={};for(const[k,f]of Object.entries(p.sources)){const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),p.sourceHashes[k]);docs[k]=await lib.PDFDocument.load(b);}if(p.examYear===2018){const corrected=fs.readFileSync(path.join(root,'tmp/pdfs/further-y1-nm/2018-officially-corrected-question-copy.pdf')),verification=require('../../exams/reports/further-y1-nm-2018-correction-verification.json');assert.equal(sha(corrected),verification.correctedSourceSHA256);assert.equal(verification.pixelsOutsideD6Changed,0);docs.corrected=await lib.PDFDocument.load(corrected);}
  for(const q of p.questions)for(const mode of ['compact','working','answers'])await generate(q,docs,mode);console.log(p.examYear,p.questions.length,'questions / 60 marks');
 }
 const merged=[...old,...records];C.validateIndex(structuredClone(merged));fs.writeFileSync(file,JSON.stringify(plan,null,2)+'\n');fs.writeFileSync(index,JSON.stringify(merged,null,2)+'\n');console.log('3065 total questions; 3005 baseline unchanged. Pilot PDFs retained.');
})().catch(e=>{console.error(e);process.exitCode=1;});
