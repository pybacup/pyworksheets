// Embed original regions, with the single documented official 2018 correction.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../../assets/exams/core.js');
const root=path.resolve(__dirname,'../..'),file=path.join(__dirname,'further-y1-nm-june-2025-plan.json'),plan=JSON.parse(fs.readFileSync(file));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),index=path.join(root,'exams/data/exam-index.json');
async function documents(sources,hashes,corrected=false){const docs={};for(const [kind,f]of Object.entries(sources)){const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),hashes[kind]);docs[kind]=await lib.PDFDocument.load(corrected&&kind==='question'?fs.readFileSync(path.join(root,'tmp/pdfs/further-y1-nm/2018-officially-corrected-question-copy.pdf')):b);}return docs;}
async function generate(item,docs,mode,target,correction=false){
 const out=await lib.PDFDocument.create();out.setAuthor('OCR MEI');out.setTitle((item.record?.id||item.id)+' - '+mode);
 for(const [i,group]of item[mode].entries()){const width=Math.max(...group.map(r=>r.right-r.left)),height=group.reduce((s,r)=>s+r.bottom-r.top,0)+6*(group.length-1),banner=correction&&mode!=='answers'&&i===0?24:0,p=out.addPage([width+10,height+8+banner]);let cursor=height+4;
  if(banner)p.drawText('Official OCR correction applied: Fig. 3, cell D6. See 2018 correction notice.',{x:5,y:height+16,size:8,font:await out.embedFont(lib.StandardFonts.Helvetica),color:lib.rgb(.07,.33,.31)});
  for(const r of group){const src=docs[r.source].getPage(r.page-1);assert(r.left>=0&&r.right<=src.getWidth()&&r.top>=0&&r.bottom<=src.getHeight());cursor-=r.bottom-r.top;const embedded=await out.embedPage(src,{left:r.left,right:r.right,top:src.getHeight()-r.top,bottom:src.getHeight()-r.bottom});p.drawPage(embedded,{x:5,y:cursor,width:r.right-r.left,height:r.bottom-r.top});cursor-=6;}
 }
 const b=await out.save();fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b);item[mode+'SHA256']=sha(b);item[mode+'PageCount']=out.getPageCount();
}
(async()=>{const all=JSON.parse(fs.readFileSync(index)),ids=new Set(plan.questions.map(q=>q.record.id)),old=all.filter(q=>!ids.has(q.id));assert.equal(old.length,3005);assert.equal(sha(Buffer.from(JSON.stringify(old))),plan.baselineSHA256);assert.equal(ids.size,9);
 for(const q of all.filter(q=>ids.has(q.id)))assert.deepEqual(q,plan.questions.find(p=>p.record.id===q.id).record);
 const docs=await documents(plan.sources,plan.sourceHashes);for(const q of plan.questions)for(const [mode,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']])await generate(q,docs,mode,path.join(root,q.record[field]));
 const preview=plan.correctionPreview,corrected=await documents(preview.sources,preview.sourceHashes,true);preview.files={};
 for(const mode of ['compact','working','answers']){const f='output/pdf/further-y1-nm-pilot/2018-correction/ocr-y414-01-2018-june-q3-'+mode+'.pdf';await generate(preview,corrected,mode,path.join(root,f),true);preview.files[mode]=f;}
 const merged=[...old,...plan.questions.map(q=>q.record)];C.validateIndex(structuredClone(merged));fs.writeFileSync(file,JSON.stringify(plan,null,2)+'\n');const serialized=JSON.stringify(merged,null,2)+'\n';if(fs.readFileSync(index,'utf8')!==serialized)fs.writeFileSync(index,serialized);console.log('9 pilot questions / 60 marks / 27 variants; 3005 prior records unchanged; 2018 Q3 preview NOT indexed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
