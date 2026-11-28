// Read-only release check: node tools/exams/check-provenance.cjs
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const P=require('./provenance.cjs'),coverage=require('./coverage.cjs');
(async()=>{const entries=P.read('exams/data/exam-index.json'),mapping=P.mappings(),counts=await P.sourcePageCounts(entries);
 for(const [file,hash]of mapping.sourceHashes){const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(P.root,file))).digest('hex');assert.equal(actual,hash,'Official source changed: '+file);}
 const checked=P.validate(entries,{pageCounts:counts,expected:mapping.expected});
 console.log(JSON.stringify({...checked,sourceDocuments:counts.size,coverage:coverage.validate(P.read('exams/data/coverage-register.json'),entries),missingFiles:0,pageMappingErrors:0}));
})().catch(e=>{console.error(e);process.exitCode=1;});
