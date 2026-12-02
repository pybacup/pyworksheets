// Sidecar coverage inventory; never consumed by the pupil-facing filters.
const assert=require('node:assert/strict');
const reviewedOn='2026-12-02';
const ocr='https://www.ocr.org.uk/qualifications/as-and-a-level/further-mathematics-b-mei-h635-h645-from-2017/assessment/';
const cancelled='https://www.gov.uk/government/statistics/entries-and-late-entries-for-gcse-as-and-a-level-2020-to-2021-academic-year/background-information-for-entries-and-late-entries-for-gcse-as-and-a-level-2020-to-2021-academic-year';
function session(series){if(/^(June|May)(?:\s|$)/i.test(series))return 'summer';if(/^(November|October|Autumn)(?:\s|$)/i.test(series))return 'autumn';throw Error('Unrecognised series '+series);}
function identity(q){return [q.qualification,q.tier||q.yearGroup,q.examBoard,q.paperCode,q.examYear,q.session||session(q.series)].join('|');}
function create(entries){
 const families=new Map(),sittings=new Map();
 for(const q of entries){const family={qualification:q.qualification,examBoard:q.examBoard,...(q.tier?{tier:q.tier}:{yearGroup:q.yearGroup}),module:q.component||q.paper,paperCode:q.paperCode};const key=[family.qualification,family.tier||family.yearGroup,family.examBoard,family.paperCode].join('|');families.set(key,family);
  const id=identity(q);if(!sittings.has(id))sittings.set(id,{...family,examYear:q.examYear,session:session(q.series),status:'imported',resourceAvailability:'stored',indexSeries:q.series,questionCount:0,sourceFiles:[],variantCounts:{compact:0,working:0,answers:0}});
  const row=sittings.get(id);assert.equal(row.indexSeries,q.series);row.questionCount++;if(!row.sourceFiles.includes(q.sourceFile))row.sourceFiles.push(q.sourceFile);for(const [name,field]of [['compact','questionFile'],['working','workingQuestionFile'],['answers','answerFile']])if(q[field])row.variantCounts[name]++;
 }
 const targets=[
  {qualification:'A-Level Further Maths',examBoard:'OCR',yearGroup:'Year 1',module:'Numerical Methods',paperCode:'Y414/01',firstYear:2018},
  {qualification:'A-Level Further Maths',examBoard:'OCR',yearGroup:'Year 2',module:'Pure',paperCode:'Y420/01',firstYear:2019},
  {qualification:'A-Level Further Maths',examBoard:'OCR',yearGroup:'Year 2',module:'Numerical Methods',paperCode:'Y434/01',firstYear:2019}
 ];
 function add(row){const id=identity(row);if(sittings.has(id)){assert(sittings.get(id).status==='imported'&&row.status!=='cancelled','Conflicting coverage status '+id);return;}sittings.set(id,{...row,questionCount:0});}
 for(const {firstYear,...family}of targets){const key=[family.qualification,family.yearGroup,family.examBoard,family.paperCode].join('|');if(!families.has(key))families.set(key,family);
  for(let year=firstYear;year<=2025;year++)add({...family,examYear:year,session:[2020,2021].includes(year)?'autumn':'summer',status:'missing',resourceAvailability:'officially-listed',evidence:ocr,reason:'Official question paper, printed answer booklet and mark scheme are listed, but this sitting has not been imported.'});
 }
 for(const family of families.values()){
  for(const year of [2020,2021])add({...family,examYear:year,session:'summer',status:'cancelled',resourceAvailability:'not-applicable',evidence:cancelled,reason:'Summer examinations were cancelled; the autumn sitting is recorded separately.'});
  add({...family,examYear:2026,session:'summer',status:'unverified',resourceAvailability:'not-established',reason:'Not stored locally. Availability/access for a suitable released official source set has not been established.'});
  if(family.qualification==='GCSE Maths')for(const year of [2025,2026])add({...family,examYear:year,session:'autumn',status:'unverified',resourceAvailability:'not-established',reason:'November sitting not stored locally. Public release/access has not been established; this is not a broken imported record.'});
 }
 const rows=[...sittings.values()].map(row=>({id:identity(row),...row})).sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));
 return {schemaVersion:1,reviewedOn,scope:'Current PY Exams banks plus configured Further Maths Pure and Numerical Methods modules; not a catalogue of every examination board or optional module.',
  statusDefinitions:{imported:'Sitting is represented by indexed questions and stored source files.',missing:'Confirmed official resources are listed but not imported locally.',cancelled:'The scheduled summer examination sitting was cancelled; no import is expected.',unverified:'No local import; external source availability/release/access has not been established.'},
  sessionDefinitions:{summer:'May/June examinations',autumn:'October/November/Autumn examinations'},
  notes:['Original index series labels and all public filters remain unchanged.','GCSE working space is in the question paper itself; a separate answer booklet is not expected.','Other boards and unconfigured optional modules are outside this register, not implicitly missing.','Missing means absent from PY Exams, not nonexistent externally.','Dates and availability are an explicit review snapshot, not a promise of automatic discovery.'],sittings:rows};
}
function validate(register,entries){
 assert.deepEqual(register,create(entries),'Coverage register is stale or inconsistent with the index/policy');
 const ids=new Set();for(const row of register.sittings){assert(!ids.has(row.id));ids.add(row.id);assert(['imported','missing','cancelled','unverified'].includes(row.status));if(row.status==='missing')assert(row.evidence&&row.resourceAvailability==='officially-listed');if(row.status==='unverified')assert.equal(row.resourceAvailability,'not-established');}
 const counts={};for(const row of register.sittings)counts[row.status]=(counts[row.status]||0)+1;return counts;
}
function markdown(register){
 const families=new Map();for(const row of register.sittings){const key=[row.qualification,row.examBoard,row.tier||row.yearGroup,row.paperCode].join(' / ');if(!families.has(key))families.set(key,{imported:0,missing:0,cancelled:0,unverified:0});families.get(key)[row.status]++;}
 const lines=['# PY Exams coverage register','','Reviewed: '+register.reviewedOn+'. This is a documented snapshot; no automatic external-resource discovery is implied.','',register.scope,'','[Machine-readable register: every sitting and its evidence](data/coverage-register.json)','','| Qualification / board / tier or year / paper | Imported | Missing | Cancelled | Unverified |','| --- | ---: | ---: | ---: | ---: |'];
 for(const [family,c]of families)lines.push('| '+family+' | '+[c.imported,c.missing,c.cancelled,c.unverified].join(' | ')+' |');
 lines.push('','## Status definitions','');for(const [status,definition]of Object.entries(register.statusDefinitions))lines.push('- **'+status+'**: '+definition);
 lines.push('','Summer means May/June; autumn means October/November. Existing index labels and public filters are unchanged.','','## Evidence and interpretation','','- [OCR official Further Maths resources]('+ocr+'): unimported Further Maths sittings have confirmed listed resources.','- [Ofqual cancellation record]('+cancelled+'): summer 2020/2021 examinations were cancelled.','- November 2025 GCSE and all listed 2026 sittings are unverified, not confirmed available imports.','- GCSE working space is part of the original question paper, so no separate answer booklet is expected.','- Other boards and unconfigured optional modules are outside this register.','','## Maintenance','','Run `node tools/exams/coverage.cjs` after an approved import to refresh these files. Run `node tools/exams/check-provenance.cjs` to check the index, extraction provenance and coverage together. Change availability policy only after reviewing official evidence; the tool does not infer public availability from the current date.','');return lines.join('\n');
}
module.exports={session,identity,create,validate,markdown};
if(require.main===module){const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..'),register=create(require('../../exams/data/exam-index.json'));fs.writeFileSync(path.join(root,'exams/data/coverage-register.json'),JSON.stringify(register,null,2)+'\n');fs.writeFileSync(path.join(root,'exams/coverage-register.md'),markdown(register));}
