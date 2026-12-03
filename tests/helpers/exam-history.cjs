// Historical import tests coexist with later approved classification/provenance migrations.
// Compare the complete prior bank to the committed baseline, never to a stale import count.
const assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const taxonomy=require('../../tools/exams/normalise-further-pure-taxonomy.cjs');
let baseline,mappings;const verified=new WeakSet();
function preserved(all){if(verified.has(all))return;baseline??=JSON.parse(cp.execFileSync('git',['show','fc186d7b5850ff5d13b6fb167ffb7e3a75598098:exams/data/exam-index.json'],{cwd:root,encoding:'utf8',maxBuffer:10e6}));const byId=new Map(all.map(q=>[q.id,q]));for(const q of baseline)assert.deepEqual(byId.get(q.id),taxonomy.apply(q),q.id+' differs from approved baseline and reviewed classification migration');verified.add(all);}
function imported(actual,record){
 mappings??=require('../../tools/exams/provenance.cjs').mappings().expected;const expected=mappings.get(record.id);assert(expected);
 for(const[k,v]of Object.entries(record))if(!['topic','topics','subtopic','subtopics','sourcePages'].includes(k))assert.deepEqual(actual[k],v,record.id+' '+k);
 for(const[k,v]of Object.entries(expected.fields))assert.deepEqual(actual[k],v,record.id+' reviewed provenance '+k);
 preserved(require('../../exams/data/exam-index.json'));
}
// Historical import assertions retain their exact bank snapshot. Excluded additions
// are the 60 Y414 and 51 Y434 records, each checked against its exact manifest.
function beforeNumericalPilot(entries){
 entries=beforeYear2NumericalPilot(entries);
 const items=[...require('../../tools/exams/further-y1-nm-june-2025-plan.json').questions,...require('../../tools/exams/further-y1-nm-bank-plan.json').papers.flatMap(p=>p.questions)];
 assert.equal(items.length,60);const ids=new Set(items.map(q=>q.record.id));
 for(const q of items)assert.deepEqual(entries.find(r=>r.id===q.record.id),q.record);
 return entries.filter(q=>!ids.has(q.id));
}
function expectedFor(entries){const ids=new Set(entries.map(q=>q.id));return new Map([...require('../../tools/exams/provenance.cjs').mappings().expected].filter(([id])=>ids.has(id)));}
function beforeYear2NumericalPilot(entries){
 const items=[...require('../../tools/exams/further-y2-nm-june-2025-plan.json').questions,...require('../../tools/exams/further-y2-nm-bank-plan.json').papers.flatMap(p=>p.questions)];
 assert.equal(items.length,51);const ids=new Set(items.map(q=>q.record.id));
 for(const q of items)assert.deepEqual(entries.find(r=>r.id===q.record.id),q.record);
 return entries.filter(q=>!ids.has(q.id));
}
module.exports={preserved,imported,beforeNumericalPilot,beforeYear2NumericalPilot,expectedFor};
