// Add official Y410 booklet/answer variants; preserve every original record field/PDF.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js');
const root=path.resolve(__dirname,'../..'),planFile=path.join(root,'tools/exams/further-y1-support-plan.json');
const plan=JSON.parse(fs.readFileSync(planFile)),indexFile=path.join(root,'exams/data/exam-index.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const all=JSON.parse(fs.readFileSync(indexFile)),items=plan.papers.flatMap(p=>p.questions),ids=new Set(items.map(q=>q.id));
 assert.equal(ids.size,72);
 for(const item of items){const current=all.find(q=>q.id===item.id);assert(current);const old={...current};for(const key of Object.keys(item.additions))delete old[key];assert.deepEqual(old,item.original);}
 const untouched=all.filter(q=>!ids.has(q.id));
 if(plan.baseline){assert.deepEqual(all,plan.baseline);plan.nonTargetSHA256=sha(JSON.stringify(untouched));plan.nonTargetCount=untouched.length;}
 else assert.equal(sha(JSON.stringify(untouched)),plan.nonTargetSHA256);
 for(const paper of plan.papers){
  const docs={};for(const [kind,file] of Object.entries(paper.sources)){const bytes=fs.readFileSync(path.join(root,file));assert.equal(sha(bytes),paper.sourceHashes[kind]);docs[kind]=await lib.PDFDocument.load(bytes);}
  for(const item of paper.questions){
   assert.equal(sha(fs.readFileSync(path.join(root,item.original.questionFile))),item.compactSHA256);
   for(const mode of ['working','answers']){
    const out=await lib.PDFDocument.create();out.setTitle(item.id+' - '+(mode==='working'?'Official working space':'Official mark scheme'));out.setAuthor('OCR');
    // As for H630/H640, combine question content with booklet regions where
    // their full original height fits. Never discard/shrink the answer space.
    const parts=[];
    if(mode==='working'){const compact=await lib.PDFDocument.load(fs.readFileSync(path.join(root,item.original.questionFile)));for(const original of compact.getPages()){const box=original.getCropBox();parts.push({original,left:box.x,right:box.x+box.width,bottom:box.y,top:box.y+box.height,w:box.width,h:box.height});}}
    const regions=mode==='working'?item.workingRegions:item.answerRegions,source=docs[mode==='working'?'answerBooklet':'markScheme'];
    for(const r of regions){const original=source.getPage(r.page-1);assert.equal(original.getRotation().angle,0);assert(r.left>=0&&r.top>=0&&r.right<=original.getWidth()&&r.bottom<=original.getHeight());
     parts.push({original,left:r.left,right:r.right,top:original.getHeight()-r.top,bottom:original.getHeight()-r.bottom,w:r.right-r.left,h:r.bottom-r.top});
    }
    const groups=[];for(const part of parts){const last=groups.at(-1);if(!last||mode==='answers'||last.reduce((s,p)=>s+p.h+6,0)+part.h>710)groups.push([part]);else last.push(part);}
    for(const group of groups){const h=group.reduce((s,p)=>s+p.h,0)+6*(group.length-1),page=out.addPage([Math.max(...group.map(p=>p.w))+10,h+8]);let y=h+4;for(const part of group){y-=part.h;const embedded=await out.embedPage(part.original,{left:part.left,right:part.right,top:part.top,bottom:part.bottom});page.drawPage(embedded,{x:5,y,width:part.w,height:part.h});y-=6;}}
    const file=item.additions[mode==='working'?'workingQuestionFile':'answerFile'],target=path.join(root,file);
    if(fs.existsSync(target)){assert(item[mode+'SHA256'],'Refusing to overwrite unaudited '+file);assert.equal(sha(fs.readFileSync(target)),item[mode+'SHA256']);}
    fs.mkdirSync(path.dirname(target),{recursive:true});const bytes=await out.save();fs.writeFileSync(target,bytes);item[mode+'SHA256']=sha(bytes);item[mode+'PageCount']=out.getPageCount();
   }
  }
  console.log(paper.year+': '+paper.questions.length+' questions, official working and answer PDFs created');
 }
 // Preserve index ordering and all existing keys; add only the seven support/mapping fields.
 const map=new Map(items.map(q=>[q.id,q]));const merged=all.map(q=>map.has(q.id)?{...q,...map.get(q.id).additions}:q);
 require('../../assets/exams/core.js').validateIndex(structuredClone(merged));
 plan.baselineCount=plan.baseline?.length||plan.baselineCount;delete plan.baseline;
 fs.writeFileSync(planFile,JSON.stringify(plan,null,2)+'\n');fs.writeFileSync(indexFile,JSON.stringify(merged,null,2)+'\n');
 console.log('72 existing records updated with support fields only. Compact/source question PDFs untouched.');
})().catch(e=>{console.error(e);process.exitCode=1;});
