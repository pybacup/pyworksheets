(function(root){
'use strict';
class Basket{
 constructor(){this.items=[];}
 add(q){if(!this.items.some(e=>e.id===q.id))this.items.push(q);}
 remove(id){this.items=this.items.filter(e=>e.id!==id);}
 move(id,delta){const i=this.items.findIndex(e=>e.id===id),j=i+delta;if(i<0||j<0||j>=this.items.length)return;[this.items[i],this.items[j]]=[this.items[j],this.items[i]];}
 has(id){return this.items.some(e=>e.id===id);}
 clear(){this.items=[];}
 get marks(){return this.items.reduce((sum,e)=>sum+e.marks,0);}
}
function series(e){const label=String(e.examSeries||e.series||e.session||'').trim();return label?(label.includes(String(e.examYear))?label:label+' '+e.examYear):String(e.examYear);}
function sourceLines(e){const C=root.ExamCore||(typeof require==='function'?require('./core.js'):null),paper=C?C.paper(e):'',course=e.qualification+(e.qualification==='GCSE Maths'&&e.tier?' '+e.tier:e.qualification!=='GCSE Maths'&&e.yearGroup?' '+e.yearGroup:'');return [[e.examBoard,course,paper?'Paper '+paper.slice(1):'',e.paperCode].filter(Boolean).join(' \u00b7 '),series(e)+' \u00b7 Question '+e.question+' \u00b7 '+e.marks+' marks'];}
function filename(title){const clean=String(title).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120).replace(/-$/,'');return 'PY-Maths-'+(clean||'Practice')+'.pdf';}
function answerFilename(title){return filename(title).replace(/\.pdf$/,'-Answers.pdf');}
function requireAnswers(questions){const missing=questions.filter(q=>!q.answerFile);if(missing.length)throw Error('Missing official mark scheme for: '+missing.map(q=>sourceLines(q).join(' · ')).join('; ')+'.');}
function wrap(text,font,size,width){const lines=[];let line='';for(const word of String(text).replace(/[\r\n\t]+/g,' ').split(/\s+/)){const trial=line?line+' '+word:word;if(font.widthOfTextAtSize(trial,size)<=width){line=trial;continue;}if(line)lines.push(line);line='';for(const ch of word){if(font.widthOfTextAtSize(line+ch,size)>width&&line){lines.push(line);line='';}line+=ch;}}if(line)lines.push(line);return lines;}
// Embed the full CropBox as vector content; never crop to make a question fit.
function fileFor(q,includeWorkingSpace=false){
 if(!includeWorkingSpace)return q.questionFile;
 if(q.workingQuestionFile)return q.workingQuestionFile;
 if(q.qualification==='GCSE Maths')throw Error('Original working-space PDF is not available for this question. Choose compact mode.');
 return q.questionFile;
}
// Only a small moving window of compressed source PDFs is retained. Assembly stays ordered.
function prefetchJobs(jobs,load,concurrency){
 const limit=Math.max(1,Math.min(8,Math.floor(Number(concurrency)||1))),pending=new Map(),metrics={limit,active:0,maxActive:0,bufferedBytes:0,maxBufferedBytes:0};let next=0;
 function fill(index){while(next<jobs.length&&next<index+limit){const i=next++;pending.set(i,Promise.resolve().then(()=>{metrics.active++;metrics.maxActive=Math.max(metrics.maxActive,metrics.active);return load(jobs[i]);}).then(bytes=>{metrics.active--;metrics.bufferedBytes+=bytes.byteLength;metrics.maxBufferedBytes=Math.max(metrics.maxBufferedBytes,metrics.bufferedBytes);return {bytes};},error=>{metrics.active--;return {error};}));}}
 return {metrics,async take(index){fill(index);const result=await pending.get(index);pending.delete(index);if(result.error)throw result.error;metrics.bufferedBytes-=result.bytes.byteLength;return result.bytes;},advance(index){fill(index);},clear(){pending.clear();}};
}
async function build(questions,{title='Maths Practice',lib,load,includeWorkingSpace=false,answers=false,concurrency=4,onProgress=()=>{},onPipelineMetrics=()=>{}}){
 if(!questions.length)throw Error('Select at least one question.');
 if(answers)requireAnswers(questions);
 const width=595.28,height=841.89,margin=32,gap=answers?16:28,usable=width-2*margin;
 const out=await lib.PDFDocument.create(),font=await out.embedFont(lib.StandardFonts.Helvetica),bold=await out.embedFont(lib.StandardFonts.HelveticaBold);
 out.setTitle('PY Maths – '+title);out.setCreator('PY Maths');
 let page=null,cursor=0,hasContent=false;
 function newPage(){
  const first=out.getPageCount()===0;page=out.addPage([width,height]);cursor=height-margin;hasContent=false;
  if(first){const lines=wrap('PY Maths – '+title,bold,12,usable);if(lines.length>8)throw Error('Practice title is too long.');for(const text of lines){page.drawText(text,{x:margin,y:cursor-12,font:bold,size:12,color:lib.rgb(.075,.306,.29)});cursor-=15;}cursor-=12;}
 }
 const C=root.ExamCore||(typeof require==='function'?require('./core.js'):null),materials=answers?[]:C.requiredMaterials(questions);
 const jobs=[...questions.map(q=>({q})),...materials.map(material=>({q:material.question,material}))];
 const pipeline=prefetchJobs(jobs,({q,material})=>load({...q,questionFile:material?material.file:answers?q.answerFile:fileFor(q,includeWorkingSpace)}),concurrency);
 try{
 for(let i=0;i<jobs.length;i++){const {q,material}=jobs[i];try{
  onProgress(i,questions.length,q,material);if(material)newPage();const src=await lib.PDFDocument.load(await pipeline.take(i));const count=src.getPageCount();if(!count)throw Error('PDF has no pages.');
  for(let n=0;n<count;n++){
   const original=src.getPage(n),box=original.getCropBox(),rotation=((original.getRotation().angle%360)+360)%360;
   if(![0,90,180,270].includes(rotation))throw Error('Unsupported page rotation.');
   const rotated=rotation===90||rotation===270,dw=rotated?box.height:box.width,dh=rotated?box.width:box.height;
   if(!(dw>0&&dh>0))throw Error('Invalid PDF page dimensions.');
   const label=(material?[q.examBoard,q.qualification+' '+(q.yearGroup||''),q.paperCode,series(q),'Reading Insert – '+q.paperCode+' · '+material.title].join(' · '):sourceLines(q).join(' · ')+(!answers&&q.requiredMaterials?.length?' · Uses reading insert at end':''))+(count>1?' · Page '+(n+1)+' of '+count:'');
   const headers=wrap(label,font,8,usable),headerHeight=headers.length*11+10;
   if(headerHeight>150)throw Error('Source metadata is too long to fit the header.');
   if(!page||(!answers&&count>1&&hasContent))newPage();
   // Fit width at most 100%. Never reduce further simply to fill leftover space.
   let scale=Math.min(1,usable/dw),required=headerHeight+dh*scale;
   if(hasContent&&required>cursor-margin)newPage();
   // Exception: a source page taller than an entire usable sheet must fit A4.
   // It gets the full sheet, retaining all content and its original proportions.
   scale=Math.min(scale,(cursor-margin-headerHeight)/dh);
   let y=cursor;
   for(const text of headers){page.drawText(text,{x:margin,y:y-8,font,size:8,color:lib.rgb(.2,.25,.23)});y-=11;}
   page.drawLine({start:{x:margin,y:y-3},end:{x:width-margin,y:y-3},thickness:.5,color:lib.rgb(.72,.79,.75)});
   const embedded=await out.embedPage(original,{left:box.x,bottom:box.y,right:box.x+box.width,top:box.y+box.height});
   const w=box.width*scale,h=box.height*scale,bottom=cursor-headerHeight-dh*scale;
   let x=margin,y0=bottom;
   if(rotation===90)y0+=w;else if(rotation===180){x+=w;y0+=h;}else if(rotation===270)x+=h;
   page.drawPage(embedded,{x,y:y0,width:w,height:h,rotate:lib.degrees(-rotation)});
   cursor=bottom-gap;hasContent=true;
  }
  pipeline.advance(i+1);
 }catch(error){throw Error('Could not include '+(material?'required reading insert '+material.title+' for ':'')+q.examBoard+' '+q.paperCode+' · '+series(q)+' · Question '+q.question+': '+error.message);}}
 return out.save();
 }finally{onPipelineMetrics({...pipeline.metrics});pipeline.clear();}
}
async function loadPDF(file,prefix){if(!root.ExamCore.safePath(file,prefix))throw Error('Invalid PDF path.');const url=new URL(file,document.baseURI);if(url.origin!==location.origin)throw Error('PDF must be hosted on this site.');const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);try{const response=await fetch(url,{signal:controller.signal,redirect:'error'});if(!response.ok)throw Error('PDF request returned HTTP '+response.status+'.');const data=new Uint8Array(await response.arrayBuffer());if(data.length>80*1024*1024)throw Error('PDF exceeds 80 MB.');return data;}finally{clearTimeout(timer);}}
function loadQuestion(q){return loadPDF(q.questionFile,'exams/questions/');}
function loadAnswer(q){return loadPDF(q.answerFile,'exams/answers/');}
function buildAnswers(questions,options){return build(questions,{...options,title:(options.title||'Maths Practice')+' - Answers / Mark Scheme',includeWorkingSpace:false,answers:true});}
const api={Basket,series,sourceLines,filename,answerFilename,requireAnswers,wrap,fileFor,build,buildAnswers,loadQuestion,loadAnswer,prefetchJobs};if(typeof module!=='undefined')module.exports=api;else root.ExamPractice=api;
})(globalThis);
