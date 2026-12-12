/* Derive a strict calculator-only release from the actual bytes being published. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function inventory(root){const seen=new Set(),pending=['/calculator.html','/calculator.webmanifest'];
function add(value,from){if(!value||value.startsWith('#')||value.startsWith('data:'))return;const u=new URL(value,'https://calculator.invalid'+from);if(u.origin!=='https://calculator.invalid'||u.search||u.hash)throw Error('External or unpinned calculator runtime resource: '+value);if(u.pathname!=='/calculator.html'&&u.pathname!=='/calculator.webmanifest'&&!/^\/assets\/(calculator[-.][\w.-]+|landing\.css|favicon\.svg)$/.test(u.pathname))throw Error('Non-calculator offline resource: '+u.pathname);pending.push(u.pathname);}
while(pending.length){const p=pending.shift();if(seen.has(p))continue;seen.add(p);const file=path.join(root,p.slice(1));if(!fs.existsSync(file))throw Error('Missing calculator runtime asset: '+p);const text=/\.(html|css|webmanifest)$/.test(p)?fs.readFileSync(file,'utf8'):'';
if(p.endsWith('.html'))for(const tag of text.matchAll(/<(script|link)\b[^>]*>/gi)){const a=tag[0],type=tag[1].toLowerCase();if(type==='script'){const m=a.match(/\bsrc=["']([^"']+)/i);if(m)add(m[1],p);}else if(/\brel=["'](?:stylesheet|icon|manifest|apple-touch-icon)["']/i.test(a)){const m=a.match(/\bhref=["']([^"']+)/i);if(m)add(m[1],p);}}
if(p.endsWith('.css')){for(const m of text.matchAll(/url\(\s*["']?([^)'"\s]+)["']?\s*\)/g))add(m[1],p);if(/@import\b/i.test(text))throw Error('Explicitly inventory CSS imports before adding them');}
if(p.endsWith('.webmanifest'))for(const icon of JSON.parse(text).icons||[])add(icon.src,p);
}
return [...seen].sort().map(p=>{const b=fs.readFileSync(path.join(root,p.slice(1)));return {path:p,bytes:b.length,sha256:sha(b)};});}
function build(root){const assets=inventory(root),template=fs.readFileSync(path.join(__dirname,'../../calculator-sw.js'),'utf8'),version=sha(JSON.stringify({assets,worker:sha(template)})),release={schema:1,applicationVersion:JSON.parse(fs.readFileSync(path.join(root,'calculator.webmanifest'),'utf8')).version||null,version,assets};if(!template.includes('/*__CALCULATOR_PRECACHE__*/ null'))throw Error('Worker generation marker missing');fs.writeFileSync(path.join(root,'calculator-sw.js'),template.replace('/*__CALCULATOR_PRECACHE__*/ null',JSON.stringify(release)));return {...release,bytes:assets.reduce((n,a)=>n+a.bytes,0)};}
module.exports={build,inventory};
