/* Optional study helper only. Not included in the public bundle. */
(function(root){'use strict';
function install(P,{limit=8*1024*1024,ttl=15*60*1000}={}){
 const entries=new Map(),pending=new Map();let size=0,hits=0;
 function clearPDFCache(){entries.clear();size=0;hits=0;}
 function pdfCacheStats(){return {bytes:size,entries:entries.size,hits,limit};}
 async function get(q,answer){const file=answer?q.answerFile:q.questionFile,prefix=answer?'exams/answers/':'exams/questions/';if(!root.ExamCore.safePath(file,prefix))throw Error('Invalid PDF path.');const url=new URL(file,document.baseURI);if(url.origin!==location.origin)throw Error('PDF must be hosted on this site.');const key=url.href,cached=entries.get(key);if(cached){entries.delete(key);if(Date.now()-cached.at<ttl){entries.set(key,cached);hits++;return cached.data;}size-=cached.data.byteLength;}if(pending.has(key))return pending.get(key);
  const task=Promise.resolve().then(()=>answer?P.loadAnswer(q):P.loadQuestion(q)).then(data=>{if(data.byteLength<=limit){while(size+data.byteLength>limit&&entries.size){const oldest=entries.keys().next().value;size-=entries.get(oldest).data.byteLength;entries.delete(oldest);}entries.set(key,{data,at:Date.now()});size+=data.byteLength;}return data;});pending.set(key,task);try{return await task;}finally{pending.delete(key);}}
 return {...P,loadQuestion:q=>get(q,false),loadAnswer:q=>get(q,true),clearPDFCache,pdfCacheStats};
}
const api={install};if(typeof module!=='undefined')module.exports=api;else root.ExamPDFBufferCache=api;
})(globalThis);
