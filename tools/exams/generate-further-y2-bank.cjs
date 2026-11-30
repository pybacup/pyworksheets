// Six approved Y420 sittings. Only new files and appended records are permitted.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),cp=require('node:child_process');
const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),C=require('../../assets/exams/core.js');
const root=path.resolve(__dirname,'../..'),file=path.join(__dirname,'further-y2-bank-plan.json'),plan=JSON.parse(fs.readFileSync(file)),pilot=require('./further-y2-june-2025-y420-01-plan.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const index=path.join(root,'exams/data/exam-index.json'),all=JSON.parse(fs.readFileSync(index)),questions=plan.papers.flatMap(p=>p.questions),ids=new Set(questions.map(q=>q.record.id));assert.equal(ids.size,99);
 const old=all.filter(q=>!ids.has(q.id)),original=old.filter(q=>!pilot.questions.some(p=>p.record.id===q.id));assert.equal(original.length,2889);assert.equal(sha(JSON.stringify(original)),plan.baselineSHA256);
 assert.equal(old.length,2906);for(const q of pilot.questions)assert.deepEqual(old.find(r=>r.id===q.record.id),q.record);
 // Capture the original committed PDF bank before creating any new output.
 const files=cp.execFileSync('git',['ls-tree','-r','--name-only',plan.baselineCommit,'exams'],{cwd:root,encoding:'utf8'}).split(/\r?\n/).filter(f=>f.endsWith('.pdf')).sort();assert.equal(files.length,9007);
 const aggregate=crypto.createHash('sha256');let total=0;for(const f of files){const b=fs.readFileSync(path.join(root,f));total+=b.length;aggregate.update(f+'\0'+sha(b)+'\n');}
 const preservation={count:files.length,bytes:total,aggregateSHA256:aggregate.digest('hex')};
 const audit=path.join(root,'exams/reports/further-y2-original-pdf-preservation.json');if(fs.existsSync(audit))assert.deepEqual(JSON.parse(fs.readFileSync(audit)),preservation);else fs.writeFileSync(audit,JSON.stringify(preservation,null,2)+'\n');
 for(const paper of plan.papers){
  const docs={};for(const[k,f]of Object.entries(paper.sources)){const b=fs.readFileSync(path.join(root,f));assert.equal(sha(b),paper.sourceHashes[k]);docs[k]=await lib.PDFDocument.load(b);}
  assert.equal(paper.questions.reduce((s,q)=>s+q.record.marks,0),144);
  for(const q of paper.questions)for(const mode of ['compact','working','answers']){
   const target=path.join(root,q.record[{compact:'questionFile',working:'workingQuestionFile',answers:'answerFile'}[mode]]);
   if(fs.existsSync(target)){assert(q[mode+'SHA256'],'Refusing to replace an unaudited PDF');assert.equal(sha(fs.readFileSync(target)),q[mode+'SHA256']);}
   const out=await lib.PDFDocument.create();out.setAuthor('OCR MEI');out.setTitle(q.record.id+' - '+mode);
   for(const group of q[mode]){const w=Math.max(...group.map(r=>r.right-r.left)),h=group.reduce((n,r)=>n+r.bottom-r.top,0)+6*(group.length-1),page=out.addPage([w+10,h+8]);let cursor=h+4;
    for(const r of group){const source=docs[r.source].getPage(r.page-1);assert.equal(source.getRotation().angle,0);const height=r.bottom-r.top;cursor-=height;for(const pc of r.pieces||[r]){const embed=await out.embedPage(source,{left:pc.left,right:pc.right,top:source.getHeight()-pc.top,bottom:source.getHeight()-pc.bottom});page.drawPage(embed,{x:5+pc.left-r.left,y:cursor+r.bottom-pc.bottom,width:pc.right-pc.left,height:pc.bottom-pc.top});}cursor-=6;}
   }
   const b=await out.save();fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,b);q[mode+'SHA256']=sha(b);
  }
  console.log(paper.examYear+': '+paper.questions.length+' questions / 144 marks');
 }
 const merged=[...old,...questions.map(q=>q.record)];C.validateIndex(structuredClone(merged));fs.writeFileSync(file,JSON.stringify(plan,null,2)+'\n');const serialized=JSON.stringify(merged,null,2)+'\n';if(fs.readFileSync(index,'utf8')!==serialized)fs.writeFileSync(index,serialized);
 console.log('99 added; 116 Y420 questions; 348 Y420 variants; '+merged.length+' total records.');
})().catch(e=>{console.error(e);process.exitCode=1;});
