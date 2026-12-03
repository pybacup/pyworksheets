/* Read-only question selection: no index mutation, PDF processing or dependencies. */
(function(root){
'use strict';
const C=typeof module!=='undefined'?require('./core.js'):root.ExamCore;
const distinct=items=>[...new Map(items.map(q=>[q.id,q])).values()];
const marks=items=>distinct(items).reduce((sum,q)=>sum+q.marks,0);
function shuffle(items,rng=Math.random){const out=items.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function positive(value,name,max=10000){if(!Number.isSafeInteger(value)||value<1||value>max)throw Error(name+' must be a whole number from 1 to '+max+'.');}
function randomQuestions(items,count,{existing=[],add=false,rng=Math.random}={}){
 positive(count,'Question count');const selected=new Set(existing.map(q=>q.id)),pool=distinct(items).filter(q=>!add||!selected.has(q.id));
 if(count>pool.length)throw Error('Only '+pool.length+' matching '+(add?'unselected ':'')+'questions are available; choose '+pool.length+' or fewer.');
 return shuffle(pool,rng).slice(0,count);
}
function balance(items,topics){
 const loads=new Map(topics.map(t=>[t,0]));
 // Each question contributes its marks to exactly one assessed topic, never to all its tags.
 for(const q of [...items].sort((a,b)=>C.topics(a).filter(t=>loads.has(t)).length-C.topics(b).filter(t=>loads.has(t)).length||b.marks-a.marks)){
  const eligible=C.topics(q).filter(t=>loads.has(t)).sort((a,b)=>loads.get(a)-loads.get(b)||a.localeCompare(b));
  if(eligible.length)loads.set(eligible[0],loads.get(eligible[0])+q.marks);
 }
 return {loads:Object.fromEntries(loads),covered:[...loads.values()].filter(n=>n>0).length,cost:[...loads.values()].reduce((sum,n)=>sum+n*n,0)};
}
function subset(pool,target){
 // Descending sums make this a 0/1 subset sum: a question cannot be used twice.
 // Immutable parent nodes preserve a valid reconstruction even as later sums are added.
 const dp=Array(target+1).fill(null);dp[0]={q:null,parent:null};let maximum=0;
 for(const q of pool){if(q.marks>target)continue;maximum=Math.min(target,maximum+q.marks);for(let sum=maximum;sum>=q.marks;sum--)if(!dp[sum]&&dp[sum-q.marks])dp[sum]={q,parent:dp[sum-q.marks]};}
 let sum=target;while(sum>0&&!dp[sum])sum--;const items=[];for(let n=dp[sum];n?.q;n=n.parent)items.push(n.q);return {items,marks:sum};
}
function generate(items,target,{rng=Math.random,balanceTopics=false,topics=[],previous=[]}={}){
 positive(target,'Target marks',1000);const pool=distinct(items);for(const q of pool)positive(q.marks,'Question marks');
 const groups=topics.length?C.unique(topics):C.unique(pool.flatMap(C.topics)),old=new Set(previous.map(q=>q.id)),same=qs=>old.size===qs.length&&qs.every(q=>old.has(q.id));
 let best=null;
 function consider(result){const score=balance(result.items,groups),candidate={...result,score};
  if(!best||candidate.marks>best.marks||(candidate.marks===best.marks&&((same(best.items)&&!same(candidate.items))||(same(best.items)===same(candidate.items)&&balanceTopics&&(score.covered>best.score.covered||(score.covered===best.score.covered&&score.cost<best.score.cost))))))best=candidate;
 }
 for(let attempt=0;attempt<(balanceTopics?20:4);attempt++)consider(subset(shuffle(pool,rng),target));
 // If shuffling finds the previous set again, exclude each of its members in turn.
 // Any genuinely different solution must omit at least one member of that set.
 if(previous.length&&same(best.items)){for(const q of previous){const candidate=subset(shuffle(pool.filter(e=>e.id!==q.id),rng),target);if(candidate.marks===best.marks&&!same(candidate.items)){consider(candidate);if(!balanceTopics)break;}}}
 return {items:best.items,marks:best.marks,target,exact:best.marks===target,topicMarks:best.score.loads,coveredTopics:best.score.covered,alternative:previous.length?!same(best.items):null};
}
function order(items,mode='original',rng=Math.random){
 const original=(a,b)=>a.examYear-b.examYear||C.examSeries(a).localeCompare(C.examSeries(b))||String(a.paperCode).localeCompare(String(b.paperCode),undefined,{numeric:true})||String(a.question).localeCompare(String(b.question),undefined,{numeric:true});
 if(mode==='random')return shuffle(items,rng);return items.slice().sort(mode==='marks'?(a,b)=>a.marks-b.marks||original(a,b):mode==='topic'?(a,b)=>a.topic.localeCompare(b.topic)||original(a,b):original);
}
const api={distinct,marks,shuffle,randomQuestions,balance,generate,order};if(typeof module!=='undefined')module.exports=api;else root.ExamSelection=api;
})(globalThis);
