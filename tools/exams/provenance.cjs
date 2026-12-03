// Development-only metadata validation. Never generates PDFs or changes public filters.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),C=require('../../assets/exams/core.js');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file)));
const pages=regions=>[...new Set(regions.map(r=>r.sourcePage??r.page))].sort((a,b)=>a-b);
function mappings(){
 const expected=new Map(),sourceHashes=new Map();
 function add(id,meta,fields){assert(!expected.has(id),'Duplicate extraction identity '+id);expected.set(id,{meta,fields});}
 function source(file,hash){if(hash){assert(!sourceHashes.has(file)||sourceHashes.get(file)===hash,'Conflicting source hash '+file);sourceHashes.set(file,hash);}}
 const working=new Map(read('tools/exams/gcse-working-space-plan.json').questions.map(q=>[q.id,q]));
 for(const paper of read('tools/exams/gcse-answer-plan.json')){
  source(paper.sourceFile,paper.sourceSHA256);
  for(const q of paper.questions){const w=working.get(q.id);assert(w);add(q.id,{qualification:'GCSE Maths',tier:'Higher',examYear:paper.year,paperCode:'1MA1/'+paper.paper+'H',question:String(q.question),marks:q.marks},
   {sourceFile:w.sourceFile,sourcePages:pages(w.parts),answerFile:q.answerFile,answerSourceFile:paper.sourceFile,answerSourcePages:pages(q.segments)});}
 }
 const pilot=read('tools/exams/foundation-june-2024-p1-plan.json');
 for(const paper of [...read('tools/exams/foundation-bank-plan.json'),pilot]){
  source(paper.sourceFile,paper.sourceSHA256);source(paper.markSchemeFile,paper.markSchemeSHA256);
  for(const q of paper.questions){const r=q.record;add(r.id,{qualification:r.qualification,tier:r.tier,examYear:r.examYear,paperCode:r.paperCode,question:r.question,marks:r.marks},
   {questionFile:r.questionFile,workingQuestionFile:r.workingQuestionFile,answerFile:r.answerFile,sourceFile:r.sourceFile,sourcePages:r.sourcePages,answerSourceFile:paper.markSchemeFile,answerSourcePages:pages(q.answers)});}
 }
 for(const file of ['alevel-y1-bank-plan.json','alevel-y1-june-2025-h630-01-plan.json','alevel-y2-bank-plan.json','alevel-y2-june-2025-h640-03-plan.json','further-y2-june-2025-y420-01-plan.json','further-y2-bank-plan.json','further-y1-nm-june-2025-plan.json','further-y1-nm-bank-plan.json','further-y2-nm-june-2025-plan.json','further-y2-nm-bank-plan.json']){
  const plan=read('tools/exams/'+file);
  for(const paper of plan.papers||[plan]){
   const sources=paper.sources||{question:paper.sourceFile,answerBooklet:paper.answerBookletFile,markScheme:paper.markSchemeFile};
   const hashes=paper.sourceHashes||{question:paper.sourceSHA256,answerBooklet:paper.answerBookletSHA256,markScheme:paper.markSchemeSHA256};
   for(const [kind,file] of Object.entries(sources))source(file,hashes[kind]);
   for(const q of paper.questions){const r=q.record,qp=pages(q.compact.flat().filter(p=>p.source==='question'));
    assert.deepEqual(r.sourcePages,qp,'Manifest mixes question-paper and booklet pages: '+r.id);
    add(r.id,{qualification:r.qualification,yearGroup:r.yearGroup,examYear:r.examYear,paperCode:r.paperCode,question:r.question,marks:r.marks},
     {questionFile:r.questionFile,workingQuestionFile:r.workingQuestionFile,answerFile:r.answerFile,sourceFile:sources.question,sourcePages:qp,answerBookletFile:sources.answerBooklet,answerBookletPages:pages(q.working.flat().filter(p=>p.source==='answerBooklet')),answerSourceFile:sources.markScheme,answerSourcePages:pages(q.answers.flat())});
   }
  }
 }
 for(const paper of read('tools/exams/further-y1-support-plan.json').papers){
  for(const [kind,file] of Object.entries(paper.sources))source(file,paper.sourceHashes[kind]);
  for(const q of paper.questions){const r=q.original;add(r.id,{qualification:r.qualification,yearGroup:r.yearGroup,examYear:r.examYear,paperCode:r.paperCode,question:r.question,marks:r.marks},
   {questionFile:r.questionFile,workingQuestionFile:q.additions.workingQuestionFile,answerFile:q.additions.answerFile,sourceFile:paper.sources.question,sourcePages:pages(q.questionRegions),answerBookletFile:paper.sources.answerBooklet,answerBookletPages:pages(q.workingRegions),answerSourceFile:paper.sources.markScheme,answerSourcePages:pages(q.answerRegions)});}
 }
 return {expected,sourceHashes};
}
function validate(entries,{pageCounts,expected=mappings().expected}={}){
 C.validateIndex(structuredClone(entries));const variants=new Set(),files=new Set(),identities=new Set();
 assert.equal(entries.length,expected.size,'Index/extraction manifest coverage differs');
 for(const q of entries){const mapping=expected.get(q.id);assert(mapping,'No reviewed provenance for '+q.id);
  for(const [k,v] of Object.entries({...mapping.meta,...mapping.fields}))assert.deepEqual(q[k],v,q.id+' '+k);
  const identity=[q.qualification,q.tier||q.yearGroup,q.examBoard,q.paperCode,q.examYear,q.series,q.question].join('|');assert(!identities.has(identity),'Duplicate question identity '+identity);identities.add(identity);
  for(const field of ['questionFile','workingQuestionFile','answerFile']){assert(q[field],q.id+' missing '+field);assert(!variants.has(q[field]),'Duplicate PDF '+q[field]);variants.add(q[field]);}
  for(const [field,value] of Object.entries(q))if(field.endsWith('File')){assert(C.safePath(value,field==='answerFile'?'exams/answers/':field==='questionFile'||field==='workingQuestionFile'?'exams/questions/':'exams/source/'),q.id+' unsafe '+field);files.add(value);}
  for(const [field,source] of [['sourcePages','sourceFile'],['answerBookletPages','answerBookletFile'],['answerSourcePages','answerSourceFile']]){
   if(field==='answerBookletPages'&&!q[source])continue;
   assert(Array.isArray(q[field])&&q[field].length,q.id+' missing '+field);assert.deepEqual(q[field],[...new Set(q[field])].sort((a,b)=>a-b),q.id+' unsorted/duplicate '+field);
   for(const n of q[field]){assert(Number.isInteger(n)&&n>=1,q.id+' invalid '+field);if(pageCounts)assert(n<=pageCounts.get(q[source]),q.id+' out-of-range '+field);}
  }
  for(const m of q.requiredMaterials||[]){files.add(m.file);files.add(m.sourceFile);}
 }
 for(const file of files)assert(fs.statSync(path.join(root,file)).isFile(),'Missing file '+file);
 return {questions:entries.length,variantReferences:variants.size,uniqueFiles:files.size};
}
async function sourcePageCounts(entries){
 const lib=require('../../assets/vendor/pdf-lib/pdf-lib.min.js'),files=new Set();for(const q of entries)for(const key of ['sourceFile','answerBookletFile','answerSourceFile'])if(q[key])files.add(q[key]);
 const counts=new Map();for(const file of files){const doc=await lib.PDFDocument.load(fs.readFileSync(path.join(root,file)));counts.set(file,doc.getPageCount());}return counts;
}
module.exports={root,read,pages,mappings,validate,sourcePageCounts};
