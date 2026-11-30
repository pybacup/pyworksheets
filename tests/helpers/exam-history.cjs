// Historical import tests coexist with later approved classification/provenance migrations.
// Compare the complete prior bank to the committed baseline, never to a stale import count.
const assert=require('node:assert/strict'),cp=require('node:child_process'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const taxonomy=require('../../tools/exams/normalise-further-pure-taxonomy.cjs');
let baseline,mappings;const verified=new WeakSet();
function preserved(all){if(verified.has(all))return;baseline??=JSON.parse(cp.execFileSync('git',['show','HEAD:exams/data/exam-index.json'],{cwd:root,encoding:'utf8',maxBuffer:10e6}));const byId=new Map(all.map(q=>[q.id,q]));for(const q of baseline)assert.deepEqual(byId.get(q.id),taxonomy.apply(q),q.id+' differs from approved baseline and reviewed classification migration');verified.add(all);}
function imported(actual,record){
 mappings??=require('../../tools/exams/provenance.cjs').mappings().expected;const expected=mappings.get(record.id);assert(expected);
 for(const[k,v]of Object.entries(record))if(!['topic','topics','subtopic','subtopics','sourcePages'].includes(k))assert.deepEqual(actual[k],v,record.id+' '+k);
 for(const[k,v]of Object.entries(expected.fields))assert.deepEqual(actual[k],v,record.id+' reviewed provenance '+k);
 preserved(require('../../exams/data/exam-index.json'));
}
module.exports={preserved,imported};
