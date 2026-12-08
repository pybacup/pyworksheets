const {start}=require('./local-pages.cjs'),{benchmark}=require('./benchmark-pages.cjs');
(async()=>{const s=await start();try{await benchmark({base:s.url,label:'local-emulator',repeats:1,users:[1,5,15,30],local:true});console.log('Local mock R2 counters:',JSON.stringify(s.stats));}finally{await s.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
