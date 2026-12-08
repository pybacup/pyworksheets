// Experimental staging-only, bounded read batch. No R2 mutations or arbitrary URLs.
export function createBatchWorker(pdfWorker,objects){
 return {async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(url.pathname!=='/exams/pdf-batch')return pdfWorker.fetch(request,env,ctx);
  const fail=(status,text)=>new Response(text,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
  if(env.PY_ENV!=='staging')return fail(404,'Not found.');
  if(request.method!=='GET')return fail(405,'GET required.');
  let keys;try{keys=JSON.parse(url.searchParams.get('keys'));}catch{return fail(400,'Invalid batch.');}
  if(!Array.isArray(keys)||!keys.length||keys.length>4||new Set(keys).size!==keys.length||keys.some(k=>typeof k!=='string'||!Object.hasOwn(objects,k)))return fail(400,'Use one to four allowlisted PDF keys.');
  const total=keys.reduce((n,k)=>n+objects[k][0],0);if(total>8*1024*1024)return fail(413,'Batch exceeds eight MiB.');
  const responses=await Promise.all(keys.map(k=>{const next=new URL('/'+k,url);if(url.searchParams.has('py_bench'))next.searchParams.set('py_bench',url.searchParams.get('py_bench'));return pdfWorker.fetch(new Request(next),env,ctx);}));
  if(responses.some(r=>r.status!==200)){await Promise.all(responses.map(r=>r.body?.cancel().catch(()=>{})));return fail(502,'A required PDF is unavailable; no partial batch returned.');}
  const metadata=keys.map((key,i)=>({key,size:objects[key][0],sha256:objects[key][1],cache:responses[i].headers.get('X-PY-PDF-Cache')}));
  const encoded=new TextEncoder().encode(JSON.stringify(metadata)),prefix=new Uint8Array(4);new DataView(prefix.buffer).setUint32(0,encoded.byteLength);
  let index=0,reader=null,headerSent=false;
  const stream=new ReadableStream({async pull(controller){try{if(!headerSent){controller.enqueue(prefix);controller.enqueue(encoded);headerSent=true;return;}while(index<responses.length){if(!reader)reader=responses[index].body.getReader();const chunk=await reader.read();if(!chunk.done){controller.enqueue(chunk.value);return;}reader=null;index++;}controller.close();}catch(e){controller.error(e);}},async cancel(){if(reader)await reader.cancel().catch(()=>{});for(let i=index+1;i<responses.length;i++)await responses[i].body?.cancel().catch(()=>{});}});
  return new Response(stream,{headers:{'Content-Type':'application/octet-stream','Content-Length':String(4+encoded.byteLength+total),'Cache-Control':'no-store','X-PY-Batch-Count':String(keys.length),'X-Robots-Tag':'noindex, nofollow'}});
 }};
}
