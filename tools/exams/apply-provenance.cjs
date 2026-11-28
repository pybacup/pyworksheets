// Idempotent metadata-only migration; does not touch any PDF.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),P=require('./provenance.cjs');
const planFile=path.join(P.root,'tools/exams/alevel-y1-bank-plan.json'),plan=P.read('tools/exams/alevel-y1-bank-plan.json');let manifestCorrections=0;
for(const paper of plan.papers)for(const q of paper.questions){const correct=P.pages(q.compact.flat().filter(p=>p.source==='question'));if(JSON.stringify(q.record.sourcePages)!==JSON.stringify(correct)){q.record.sourcePages=correct;manifestCorrections++;}}
assert([0,8].includes(manifestCorrections));if(manifestCorrections)fs.writeFileSync(planFile,JSON.stringify(plan,null,2)+'\n');
const all=P.read('exams/data/exam-index.json'),{expected}=P.mappings();let sourceCorrections=0,gcseAdditions=0;
const updated=all.map(q=>{const fields=expected.get(q.id).fields;const out={...q};if(q.qualification==='GCSE Maths'){
 if(q.answerSourceFile===undefined){gcseAdditions++;out.answerSourceFile=fields.answerSourceFile;out.answerSourcePages=fields.answerSourcePages;}
 else{assert.deepEqual(q.answerSourceFile,fields.answerSourceFile);assert.deepEqual(q.answerSourcePages,fields.answerSourcePages);}
 }if(q.qualification==='A-Level Maths'&&JSON.stringify(q.sourcePages)!==JSON.stringify(fields.sourcePages)){assert.equal(q.yearGroup,'Year 1');out.sourcePages=fields.sourcePages;sourceCorrections++;}return out;});
assert([0,8].includes(sourceCorrections));assert([0,2257].includes(gcseAdditions));P.validate(updated);
if(sourceCorrections||gcseAdditions)fs.writeFileSync(path.join(P.root,'exams/data/exam-index.json'),JSON.stringify(updated,null,2)+'\n');
console.log(JSON.stringify({sourceCorrections,gcseAnswerProvenanceAdded:gcseAdditions,manifestCorrections,pdfsModified:0}));
