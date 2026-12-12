/* Real trigonometry: certified special-angle recognition, otherwise marked doubles. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./calculator-constants.js'):root.PYCalculatorConstants);if(typeof module==='object'&&module.exports)module.exports=api;else root.PYCalculatorTrig=api;})(typeof globalThis!=='undefined'?globalThis:this,function(C){
'use strict';
const NAMES=Object.freeze(['sin','cos','tan','asin','acos','atan']);
const inverseProofs=new WeakMap();
function angleMode(mode='DEG'){if(!['DEG','RAD','GRA'].includes(mode))throw Error('Invalid angle mode');return mode;}
const rational=a=>typeof a.n==='bigint'&&typeof a.d==='bigint',zero=a=>rational(a)&&a.n===0n;
function raw(n,d){const g=C.gcd(n,d);return {n:n/g,d:d/g};}
function turns(a,mode){if(zero(a))return C.rat(0n);if(mode==='DEG'&&rational(a))return raw(a.n,a.d*360n);if(mode==='GRA'&&rational(a))return raw(a.n,a.d*400n);if(mode==='RAD'&&C.isPi(a)&&a.terms.length===1&&a.terms[0].p===1&&rational(a.terms[0].c)){const c=a.terms[0].c;return raw(c.n,c.d*2n);}return null;}
let table;
function sineTable(){if(!table){const r2=C.nthRoot(C.rat(2n)),r3=C.nthRoot(C.rat(3n)),r6=C.nthRoot(C.rat(6n));table=[C.rat(0n),C.divide(C.subtract(r6,r2),C.rat(4n)),C.rat(1n,2n),C.divide(r2,C.rat(2n)),C.divide(r3,C.rat(2n)),C.divide(C.add(r6,r2),C.rat(4n)),C.rat(1n)];}return table;}
function sinExact(k){k=(k%24+24)%24;const t=sineTable();if(k<=6)return t[k];if(k<=12)return t[12-k];if(k<=18)return C.negate(t[k-12]);return C.negate(t[24-k]);}
function exact(name,k){const s=sinExact(k),c=sinExact(k+6);if(name==='sin')return s;if(name==='cos')return c;if(zero(c))throw Error('Math ERROR');return C.divide(s,c);}
function sign(a){if(rational(a))return a.n<0n?-1:a.n>0n?1:0;if(C.isApprox(a))return Math.sign(a.value);for(let digits=24;digits<=384;digits*=2){const b=C.bounds(a,digits);if(b.low.n>0n)return 1;if(b.high.n<0n)return -1;}throw Error('Range ERROR');}
function equals(a,b){return zero(C.subtract(a,b));}
function inverseAngle(k,mode){return mode==='DEG'?C.rat(BigInt(k*15)):mode==='GRA'?C.rat(BigInt(k*50),3n):C.multiply(C.rat(BigInt(k),12n),C.constant('pi'));}
function inverse(name,a,mode){if(name!=='atan'&&(sign(C.subtract(a,C.rat(-1n)))<0||sign(C.subtract(a,C.rat(1n)))>0))throw Error('Math ERROR');if(!C.isApprox(a)){const first=name==='acos'?0:name==='atan'?-5:-6,last=name==='acos'?12:name==='atan'?5:6;for(let k=first;k<=last;k++)if(equals(a,exact(name==='asin'?'sin':name==='acos'?'cos':'tan',k)))return inverseAngle(k,mode);}
 const v=C.number(a);if(!Number.isFinite(v)||name!=='acos'&&v===0&&!zero(a)&&!C.isApprox(a))throw Error('Range ERROR');let r;
 if(name==='atan')r=Math.atan(v);
 else{const minus=C.subtract(C.rat(1n),a),plus=C.add(C.rat(1n),a),root=x=>{const y=C.number(C.nthRoot(x));if(y===0&&sign(x)!==0)throw Error('Range ERROR');return y;};
 // Form the complements before binary conversion: acos(1-epsilon) remains
 // nonzero even when converting 1-epsilon itself would round to 1.
 r=name==='acos'?2*Math.atan2(root(minus),root(plus)):Math.atan2(v,root(minus)*root(plus));}
 const answer=mode==='RAD'?r:mode==='DEG'?r*180/Math.PI:r*200/Math.PI;if(name==='atan'&&Math.abs(answer)>=(mode==='RAD'?Math.PI/2:mode==='DEG'?90:100))throw Error('Range ERROR');const out=C.approximate(answer);inverseProofs.set(out,{name,argument:a,mode});return out;}
// A finite approximation is its stored binary64 value, not a nearby exact angle.
function binaryRational(value){if(!value)return C.rat(0n);const buffer=new ArrayBuffer(8),view=new DataView(buffer);view.setFloat64(0,value);const bits=view.getBigUint64(0),negative=bits>>63n,exp=Number(bits>>52n&2047n),mantissa=(bits&((1n<<52n)-1n))+(exp?1n<<52n:0n),power=(exp||1)-1023-52;return raw((negative?-1n:1n)*mantissa*(power>0?1n<<BigInt(power):1n),power<0?1n<<BigInt(-power):1n);}
function composed(name,a,mode){const p=inverseProofs.get(a);if(!p||p.mode!==mode)return null;const x=p.argument;if(name===p.name.slice(1))return x;const one=C.rat(1n),complement=()=>C.multiply(C.nthRoot(C.subtract(one,x)),C.nthRoot(C.add(one,x)));let s,c;if(p.name==='asin'){s=x;c=complement();}else if(p.name==='acos'){s=complement();c=x;}else{const den=C.nthRoot(C.add(one,C.multiply(x,x)));s=C.divide(x,den);c=C.divide(one,den);}return name==='sin'?s:name==='cos'?c:C.divide(s,c);}
function reducedNumeric(name,t){const n=((t.n%t.d)+t.d)%t.d,q=(8n*n+t.d)/(2n*t.d),r=raw(4n*n-q*t.d,4n*t.d),v=C.number(r);if(r.n&&v===0)throw Error('Range ERROR');const s=Math.sin(v*2*Math.PI),c=Math.cos(v*2*Math.PI),quadrant=Number(q%4n),ss=[s,c,-s,-c][quadrant],cc=[c,-s,-c,s][quadrant];const value=name==='sin'?ss:name==='cos'?cc:ss/cc;if(value===0&&(name==='sin'?r.n!==0n&&quadrant%2===0:name==='cos'?r.n!==0n&&quadrant%2===1:r.n!==0n))throw Error('Range ERROR');return C.approximate(value);}
function trig(name,a,mode='DEG'){angleMode(mode);if(!NAMES.includes(name))throw Error('Syntax ERROR');if(name[0]==='a')return inverse(name,a,mode);const composition=composed(name,a,mode);if(composition!==null)return composition;const t=turns(a,mode);if(t){const n=((t.n%t.d)+t.d)%t.d;if(n*24n%t.d===0n)return exact(name,Number(n*24n/t.d));return reducedNumeric(name,t);}
 const value=C.number(a);if(!Number.isFinite(value)||Math.abs(value)>1e12||value===0&&!zero(a)&&!C.isApprox(a))throw Error('Range ERROR');const input=C.isApprox(a)?binaryRational(value):a;
 if(mode!=='RAD'&&rational(input)){const turn=turns(input,mode),n=((turn.n%turn.d)+turn.d)%turn.d;if(name==='tan'&&n*4n%turn.d===0n&&(n*4n/turn.d)%2n===1n)throw Error('Math ERROR');return reducedNumeric(name,turn);}
 // Subtract a quadrant using certified pi bounds, before rounding its residual.
 // This preserves which side of a pole a decimal/rational radian angle is on.
 const radians=mode==='RAD'?input:C.multiply(input,C.divide(C.constant('pi'),C.rat(mode==='DEG'?180n:200n))),radianValue=mode==='RAD'?value:value*Math.PI/(mode==='DEG'?180:200),q=Math.round(radianValue/(Math.PI/2)),delta=C.subtract(radians,C.multiply(C.rat(BigInt(q),2n),C.constant('pi'))),v=C.number(delta);if(v===0&&sign(delta)!==0)throw Error('Range ERROR');const s=Math.sin(v),c=Math.cos(v),k=(q%4+4)%4,ss=[s,c,-s,-c][k],cc=[c,-s,-c,s][k];if(name==='tan'&&cc===0)throw Error('Math ERROR');return C.approximate(name==='sin'?ss:name==='cos'?cc:ss/cc);}
// Validate and rebuild provenance on reload; never trust a saved claim of exactness.
function encodeTrigValue(a,encode,depth=0){const out=encode(a),p=inverseProofs.get(a);if(p&&depth<12)out.trigProof={name:p.name,mode:p.mode,argument:encodeTrigValue(p.argument,encode,depth+1)};return out;}
function decodeTrigValue(saved,decode,depth=0){const a=decode(saved);if(saved?.trigProof){if(depth>=12)throw Error('Invalid saved trigonometry');const p=saved.trigProof;if(!['asin','acos','atan'].includes(p.name)||!C.isApprox(a))throw Error('Invalid saved trigonometry');const rebuilt=inverse(p.name,decodeTrigValue(p.argument,decode,depth+1),angleMode(p.mode));if(C.isApprox(rebuilt)&&Object.is(a.value,rebuilt.value))return rebuilt;}return a;}
return {trig,angleMode,TRIG_NAMES:NAMES,encodeTrigValue,decodeTrigValue};
});
