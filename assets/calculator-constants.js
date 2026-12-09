/* Exact Laurent polynomials in pi, with the existing rational/surd coefficient field. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./calculator-values.js'):root.PYCalculatorValues);if(typeof module==='object'&&module.exports)module.exports=api;else root.PYCalculatorConstants=api;})(typeof globalThis!=='undefined'?globalThis:this,function(V){
'use strict';
const isPi=a=>a.kind==='pi',MAX_PI_POWER=16,MAX_PI_TERMS=16;
const list=a=>isPi(a)?a.terms:[{p:0,c:a}],zero=a=>!isPi(a)&&!V.isSurd(a)&&!V.isApprox(a)&&a.n===0n;
const raw=(n,d=1n)=>{if(!d)throw Error('Math ERROR');if(d<0n){n=-n;d=-d;}const g=V.gcd(n,d);return {n:n/g,d:d/g};};
const ra=(a,b)=>raw(a.n*b.d+b.n*a.d,a.d*b.d),rn=a=>raw(-a.n,a.d),rm=(a,b)=>raw(a.n*b.n,a.d*b.d),cmp=(a,b)=>a.n*b.d-b.n*a.d;
const point=a=>({low:a,high:a}),ia=(a,b)=>({low:ra(a.low,b.low),high:ra(a.high,b.high)});
function im(a,b){const xs=[rm(a.low,b.low),rm(a.low,b.high),rm(a.high,b.low),rm(a.high,b.high)].sort((x,y)=>cmp(x,y)<0n?-1:cmp(x,y)>0n?1:0);return {low:xs[0],high:xs[3]};}
function ii(a){if(a.low.n<=0n&&a.high.n>=0n)throw Error('Refine interval');return {low:raw(a.high.d,a.high.n),high:raw(a.low.d,a.low.n)};}
function ip(a,k){if(k<0)return ip(ii(a),-k);let r=point(raw(1n));while(k){if(k%2)r=im(r,a);k=Math.floor(k/2);if(k)a=im(a,a);}return r;}
const piCache=new Map();
function piBounds(digits){if(piCache.has(digits))return piCache.get(digits);const scale=10n**BigInt(digits+12);
 // Machin's identity, alternating-series remainder plus every integer-division error.
 function atan(q){let sum=0n,p=BigInt(q),count=0,sign=1n;for(let k=0;;k++){const t=scale/(p*BigInt(2*k+1));if(!t)break;sum+=sign*t;sign=-sign;p*=BigInt(q*q);count++;}const error=BigInt(count+1);return {low:raw(sum-error,scale),high:raw(sum+error,scale)};}
 const a=atan(5),b=atan(239),r={low:ra(rm(raw(16n),a.low),rn(rm(raw(4n),b.high))),high:ra(rm(raw(16n),a.high),rn(rm(raw(4n),b.low)))};piCache.set(digits,r);return r;}
function bounds(a,digits){if(!isPi(a))return V.isSurd(a)?V.bounds(a,digits):point(a);let r=point(raw(0n));const pi=piBounds(digits);for(const t of a.terms)r=ia(r,im(bounds(t.c,digits),ip(pi,t.p)));return r;}
function number(a){if(!isPi(a))return V.number(a);for(let digits=24;digits<=384;digits*=2){const b=bounds(a,digits),low=b.low.n*b.high.d,high=b.high.n*b.low.d,mid=low+high,width=high-low;if(width*100000000000000000n<(mid<0n?-mid:mid)){const value=V.number(raw(mid,2n*b.low.d*b.high.d));if(!Number.isFinite(value)||value===0)throw Error('Range ERROR');return value;}}throw Error('Range ERROR');}
function fallback(ts){return V.approximate(number({kind:'pi',terms:ts}));}
function canonical(ts){const m=new Map();for(const {p,c} of ts)m.set(p,V.add(m.get(p)||V.rat(0n),c));const out=[...m].filter(([,c])=>!zero(c)).sort(([a],[b])=>b-a).map(([p,c])=>({p,c}));if(!out.length)return V.rat(0n);if(out.length===1&&out[0].p===0)return out[0].c;if(out.some(t=>V.isApprox(t.c))){return V.approximate(out.reduce((s,t)=>s+V.number(t.c)*Math.PI**t.p,0));}if(out.length>MAX_PI_TERMS||out.some(t=>Math.abs(t.p)>MAX_PI_POWER))return fallback(out);return {kind:'pi',terms:out};}
const constant=name=>name==='pi'?canonical([{p:1,c:V.rat(1n)}]):name==='e'?V.approximate(Math.E):(()=>{throw Error('Syntax ERROR');})();
function negate(a){return isPi(a)?canonical(a.terms.map(t=>({p:t.p,c:V.negate(t.c)}))):V.negate(a);}
function add(a,b){if(!isPi(a)&&!isPi(b))return V.add(a,b);if(V.isApprox(a)||V.isApprox(b))return V.approximate(number(a)+number(b));return canonical([...list(a),...list(b)]);}
const subtract=(a,b)=>add(a,negate(b));
function multiply(a,b){if(!isPi(a)&&!isPi(b))return V.multiply(a,b);if(V.isApprox(a)||V.isApprox(b))return V.multiply(V.approximate(number(a)),V.approximate(number(b)));const ts=[];for(const x of list(a))for(const y of list(b))ts.push({p:x.p+y.p,c:V.multiply(x.c,y.c)});return canonical(ts);}
function divide(a,b){if(!isPi(a)&&!isPi(b))return V.divide(a,b);if(zero(b))throw Error('Math ERROR');if(zero(a))return a;if(V.isApprox(a)||V.isApprox(b))return V.divide(V.approximate(number(a)),V.approximate(number(b)));const bs=list(b),as=list(a);if(bs.length===1)return canonical(as.map(t=>({p:t.p-bs[0].p,c:V.divide(t.c,bs[0].c)})));
 // Exact polynomial long division; a non-zero remainder becomes a marked approximation.
 const minA=Math.min(...as.map(t=>t.p)),minB=Math.min(...bs.map(t=>t.p)),den=bs.map(t=>({p:t.p-minB,c:t.c})),rem=new Map(as.map(t=>[t.p-minA,t.c])),quot=[];
 for(let step=0;step<64&&rem.size;step++){const degree=Math.max(...rem.keys());if(degree<den[0].p)break;const p=degree-den[0].p,c=V.divide(rem.get(degree),den[0].c);if(V.isApprox(c))break;quot.push({p:p+minA-minB,c});for(const t of den){const k=p+t.p,v=V.subtract(rem.get(k)||V.rat(0n),V.multiply(c,t.c));if(zero(v))rem.delete(k);else rem.set(k,v);}}if(!rem.size)return canonical(quot);return V.divide(V.approximate(number(a)),V.approximate(number(b)));}
function power(a,b){if(!isPi(a)&&!isPi(b))return V.power(a,b);if(!isPi(b)&&!V.isSurd(b)&&!V.isApprox(b)&&b.d===1n){let k=b.n;if(k===0n)return V.rat(1n);if(k<0n)return divide(V.rat(1n),power(a,V.rat(-k)));if(k>10000n)throw Error('Range ERROR');let result=V.rat(1n);while(k){if(k&1n)result=multiply(result,a);k>>=1n;if(k)a=multiply(a,a);}return result;}if(!isPi(b)&&!V.isSurd(b)&&!V.isApprox(b)){if(b.d>10000n)return V.power(V.approximate(number(a)),b);return power(nthRoot(a,V.rat(b.d)),V.rat(b.n));}return V.power(V.approximate(number(a)),V.approximate(number(b)));}
function nthRoot(a,index=V.rat(2n)){if(!isPi(a)&&!isPi(index))return V.nthRoot(a,index);if(isPi(index)||V.isApprox(index)||V.isSurd(index)||index.d!==1n||!index.n||index.n>10000n||index.n< -10000n)throw Error('Math ERROR');if(index.n<0n)return divide(V.rat(1n),nthRoot(a,V.rat(-index.n)));if(isPi(a)&&a.terms.length===1&&a.terms[0].p%Number(index.n)===0){const t=a.terms[0],c=V.nthRoot(t.c,index);if(!V.isApprox(c))return canonical([{p:t.p/Number(index.n),c}]);}return V.nthRoot(V.approximate(number(a)),index);}
return {...V,isPi,constant,number,bounds,piBounds,negate,add,subtract,multiply,divide,power,nthRoot,MAX_PI_POWER,MAX_PI_TERMS};
});
