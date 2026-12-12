/* Local Pages bundle only. Never uploads, modifies sources, or copies PDFs. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const ROOT_PAGES=['index.html','worksheets.html','games.html','pyexams.html','calculator.html','calculator.webmanifest','calculator-sw.js','standard-form-match.html','negative-blaster.html','fraction-frenzy.html'];
function sourceFiles(){
 const tracked=cp.execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
 return [...new Set([...ROOT_PAGES,...tracked.filter(f=>f.startsWith('assets/')||/^games\/[^/]+\.html$/.test(f)||(/^fell-results\//.test(f)&&(/\.(html|css|js)$/.test(f)||f.startsWith('fell-results/data/')&&f.endsWith('.json')))),'exams/data/exam-index.json'])].sort();
}
function build(out=path.join(root,'tmp/cloudflare-pages/site'),{batch=false,environment='staging',manifest='tools/r2/pdf-manifest.json'}={}){
 if(!['staging','production'].includes(environment)||environment==='production'&&batch)throw Error('Choose staging or production; batch experiments cannot ship to production.');
 out=path.resolve(out);const tmp=path.join(root,'tmp')+path.sep;
 if(!out.startsWith(tmp))throw Error('Staging output must be inside repository tmp/; source directories cannot be overwritten.');
 const manifestPath=path.resolve(root,manifest);if(!manifestPath.startsWith(path.join(root,'tools/r2')+path.sep)||!/^pdf-manifest(?:[-.][\w.-]+)?\.json$/.test(path.basename(manifestPath)))throw Error('Use a versioned PDF manifest under tools/r2/.');
 const manifestBytes=fs.readFileSync(manifestPath),m=JSON.parse(manifestBytes),index=fs.readFileSync(path.join(root,'exams/data/exam-index.json'));
 const records=JSON.parse(index);
 if(m.sourceIndexSHA256!==hash(index)||m.questionCount!==records.length||m.objectCount!==m.objects.length||m.totalBytes!==m.objects.reduce((n,r)=>n+r.size,0))throw Error('Migration manifest and index totals/hash differ. Regenerate and verify an approved manifest before building.');
 const files=sourceFiles(),objects={};for(const r of m.objects){if(r.path!==r.key||!/^exams\/(questions|answers|source)\/.+\.pdf$/.test(r.key)||!Number.isSafeInteger(r.size)||! /^[a-f0-9]{64}$/.test(r.sha256)||objects[r.key])throw Error('Invalid migration allowlist.');objects[r.key]=[r.size,r.sha256];}
 if(Object.keys(objects).length!==m.objectCount)throw Error('Incomplete PDF allowlist.');
 for(const q of records)for(const field of ['questionFile','workingQuestionFile','answerFile'])if(!q[field]||!objects[q[field]])throw Error('Index PDF is absent from the verified manifest: '+q.id+' '+field);
 let worker=fs.readFileSync(path.join(root,'hosting/cloudflare/pdf-worker.mjs'),'utf8').replace('/*__PDF_OBJECTS__*/ {}',JSON.stringify(objects));
 if(batch)worker=worker.replace('export default createPdfWorker(PDF_OBJECTS);',fs.readFileSync(path.join(root,'hosting/cloudflare/pdf-batch.mjs'),'utf8')+'\nexport default createBatchWorker(createPdfWorker(PDF_OBJECTS),PDF_OBJECTS);');
 const generated={'_worker.js':worker,'_routes.json':JSON.stringify({version:1,include:['/exams/questions/*','/exams/answers/*','/exams/source/*',...(batch?['/exams/pdf-batch']:[])],exclude:[]},null,2)+'\n',
  '_headers':'/*\n'+(environment==='staging'?'  X-Robots-Tag: noindex, nofollow\n':'')+'  X-Content-Type-Options: nosniff\n/exams/data/exam-index.json\n  Cache-Control: no-cache\n'+(environment==='production'?'https://pymaths-production.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\nhttps://:preview.pymaths-production.pages.dev/*\n  X-Robots-Tag: noindex, nofollow\n':''),
  'robots.txt':environment==='production'?'User-agent: *\nAllow: /\n':'User-agent: *\nDisallow: /\n','404.html':'<!doctype html><title>Not found | PY Maths</title><h1>Page not found</h1><p><a href="/">PY Maths home</a></p>'};
 generated._headers+='\n/calculator-sw.js\n  Cache-Control: no-cache\n  Service-Worker-Allowed: /calculator\n/calculator.webmanifest\n  Cache-Control: no-cache\n';
 const expected=new Set([...files,...Object.keys(generated)]);
 if(fs.existsSync(out))for(const e of fs.readdirSync(out,{recursive:true,withFileTypes:true})){if(e.isFile()){const f=path.relative(out,path.join(e.parentPath||e.path,e.name)).split(path.sep).join('/');if(!expected.has(f))throw Error('Unexpected existing bundle file; not deleting or publishing it: '+f);}}
 fs.mkdirSync(out,{recursive:true});for(const f of files){if(f.endsWith('.pdf')||f.includes('..'))throw Error('Unsafe static file.');const dest=path.join(out,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
 for(const [f,text] of Object.entries(generated))fs.writeFileSync(path.join(out,f),text);
 const calculatorOffline=require('../calculator-pwa/build.cjs').build(out);
 const stats=[...expected].map(f=>({path:f,size:fs.statSync(path.join(out,f)).size,sha256:hash(fs.readFileSync(path.join(out,f)))}));
 const report={calculatorOffline,stagingOnly:environment==='staging',environment,experimentalBatch:batch,output:out,files:stats.length,totalBytes:stats.reduce((n,f)=>n+f.size,0),pdfFiles:0,r2Objects:m.objectCount,r2Bytes:m.totalBytes,questionCount:records.length,manifest:path.relative(root,manifestPath).split(path.sep).join('/'),manifestSHA256:hash(manifestBytes),indexSHA256:hash(index),workerBytes:Buffer.byteLength(worker),staticFiles:stats};
 fs.writeFileSync(path.join(path.dirname(out),'build-report.json'),JSON.stringify(report,null,2)+'\n');return report;
}
if(require.main===module){try{const args=process.argv.slice(2),options={};let output;for(let i=0;i<args.length;i++){const a=args[i];if(a==='--production')options.environment='production';else if(a==='--batch')options.batch=true;else if(a==='--manifest')options.manifest=args[++i];else if(a.startsWith('--')||output)throw Error('Unexpected build argument');else output=a;}const r=build(output,options);console.log(JSON.stringify({...r,staticFiles:undefined},null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={build,sourceFiles,ROOT_PAGES};
