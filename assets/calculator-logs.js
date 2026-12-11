/* Certified logarithm identities; numerical results retain bounded private provenance. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./calculator-constants.js'):root.PYCalculatorConstants);if(typeof module==='object'&&module.exports)module.exports=api;else root.PYCalculatorLogs=api;})(typeof globalThis!=='undefined'?globalThis:this,function(C){
'use strict';
const proofs=new WeakMap(),rational=a=>typeof a?.n==='bigint'&&typeof a?.d==='bigint',zero=a=>rational(a)&&a.n===0n,one=a=>rational(a)&&a.n===a.d;
const proof=a=>proofs.get(a),depth=a=>proof(a)?.depth||0;
function tagged(value,p,children){const a=C.approximate(value),d=1+Math.max(0,...children.map(depth));if(d<=12)proofs.set(a,{...p,depth:d});return a;}
function equal(a,b){if(C.isApprox(a)||C.isApprox(b))return false;return zero(C.subtract(a,b));}
function sign(a){if(rational(a))return a.n<0n?-1:a.n>0n?1:0;if(C.isApprox(a))return Math.sign(a.value);for(let d=24;d<=384;d*=2){const b=C.bounds(a,d);if(b.low.n>0n)return 1;if(b.high.n<0n)return -1;}throw Error('Range ERROR');}
function logBig(n){const bits=n.toString(2).length,shift=Math.max(0,bits-53);return Math.log(Number(n>>BigInt(shift)))+shift*Math.LN2;}
function naturalNumeric(a){if(C.isApprox(a))return Math.log(a.value);const delta=C.subtract(a,C.rat(1n)),v=C.number(delta);if(Math.abs(v)<.5){if(v===0&&!zero(delta))throw Error('Range ERROR');return Math.log1p(v);}if(rational(a))return logBig(a.n)-logBig(a.d);return Math.log(C.number(a));}
// Refine a gcd-free basis; matching exponent ratios prove rational logarithms
// without floating-point guesses, primality assumptions or integer factorisation.
function rationalLog(base,arg){if(!rational(base)||!rational(arg))return null;if(arg.n===arg.d)return C.rat(0n);let terms=[[base.n,1n,0n],[base.d,-1n,0n],[arg.n,0n,1n],[arg.d,0n,-1n]].filter(t=>t[0]>1n);
 for(let steps=0;steps<8192;steps++){let changed=false;outer:for(let i=0;i<terms.length;i++)for(let j=i+1;j<terms.length;j++){const a=terms[i],b=terms[j],g=C.gcd(a[0],b[0]);if(g===1n)continue;terms.splice(j,1);terms.splice(i,1);for(const t of [[g,a[1]+b[1],a[2]+b[2]],[a[0]/g,a[1],a[2]],[b[0]/g,b[1],b[2]]])if(t[0]>1n&&(t[1]||t[2]))terms.push(t);changed=true;break outer;}if(!changed){let ratio=null;for(const [,b,a]of terms){if(!b){if(a)return null;continue;}const q=C.rat(a,b);if(ratio&&!equal(q,ratio))return null;ratio=q;}return ratio;}}
 return null;
}
function log(base,arg){if(sign(base)<=0||equal(base,C.rat(1n))||C.isApprox(base)&&base.value===1||sign(arg)<=0)throw Error('Math ERROR');const bp=proof(base),ap=proof(arg);if(bp?.type==='exp'&&ap?.type==='exp')return divide(ap.exponent,bp.exponent);if(!C.isApprox(arg)&&one(arg))return C.rat(0n);if(equal(base,arg))return C.rat(1n);
 let exact=rationalLog(base,arg);if(exact)return exact;
 if(!C.isApprox(base)&&!C.isApprox(arg)&&(C.isSurd(base)||C.isSurd(arg))){const b=C.multiply(base,base),a=C.multiply(arg,arg);exact=rationalLog(b,a);if(exact)return exact;}
 const lnBase=bp?.type==='exp'&&one(bp.exponent)?1:naturalNumeric(base),lnArg=ap?.type==='exp'?C.number(ap.exponent):naturalNumeric(arg),value=lnArg/lnBase;if(!lnBase||value===0&&lnArg!==0)throw Error('Range ERROR');return tagged(value,{type:'log',base,argument:arg},[base,arg]);
}
function constant(name){return name==='e'?tagged(Math.E,{type:'exp',exponent:C.rat(1n)},[]):C.constant(name);}
function exponential(a){const p=proof(a);if(p?.type==='log'){const b=proof(p.base);if(b?.type==='exp'&&one(b.exponent))return p.argument;}if(zero(a))return C.rat(1n);const value=Math.exp(C.number(a));if(!value)throw Error('Range ERROR');return tagged(value,{type:'exp',exponent:a},[a]);}
function scaledLog(a,k,value){const p=proof(a);if(p?.type==='log'&&rational(k))try{return tagged(value.value,{type:'log',base:p.base,argument:C.power(p.argument,k)},[a,k]);}catch(e){if(e.message!=='Range ERROR')throw e;}return value;}
function add(a,b){if(zero(a))return b;if(zero(b))return a;return C.add(a,b);}
function subtract(a,b){if(zero(b))return a;return C.subtract(a,b);}
function negate(a){return scaledLog(a,C.rat(-1n),C.negate(a));}
function multiply(a,b){if(one(a))return b;if(one(b))return a;const x=proof(a),y=proof(b);if(x?.type==='exp'&&y?.type==='exp')return exponential(add(x.exponent,y.exponent));const value=C.multiply(a,b);return x?.type==='log'?scaledLog(a,b,value):y?.type==='log'?scaledLog(b,a,value):value;}
function divide(a,b){const x=proof(a),y=proof(b);if(x?.type==='exp'&&y?.type==='exp')return exponential(subtract(x.exponent,y.exponent));if(one(b))return a;const value=C.divide(a,b);return x?.type==='log'&&rational(b)?scaledLog(a,C.divide(C.rat(1n),b),value):value;}
function power(a,b){const x=proof(a),y=proof(b),yb=y?.type==='log'?proof(y.base):null;if(y?.type==='log'&&(equal(a,y.base)||x?.type==='exp'&&yb?.type==='exp'&&equal(x.exponent,yb.exponent)))return y.argument;if(x?.type==='exp')return exponential(multiply(x.exponent,b));if(y?.type==='log'&&equal(a,y.base))return y.argument;return C.power(a,b);}
function nthRoot(a,index=C.rat(2n)){const x=proof(a);if(x?.type==='exp'){C.nthRoot(C.rat(1n),index);return exponential(divide(x.exponent,index));}return C.nthRoot(a,index);}
// Explicit, bounded codecs: JSON never evaluates code or guesses an exact value.
function encodeValue(a,d=0){if(d>32)throw Error('Invalid saved value');if(C.isApprox(a)){const p=proof(a),out={type:'approx',value:a.value};if(p)out.proof=p.type==='exp'?{type:'exp',exponent:encodeValue(p.exponent,d+1)}:{type:'log',base:encodeValue(p.base,d+1),argument:encodeValue(p.argument,d+1)};return out;}if(C.isPi(a))return {type:'pi',terms:a.terms.map(t=>({p:t.p,c:encodeValue(t.c,d+1)}))};if(C.isSurd(a))return {type:'surd',terms:a.terms.map(t=>({r:String(t.r),n:String(t.n),d:String(t.d)}))};if(rational(a))return {type:'rational',n:String(a.n),d:String(a.d)};throw Error('Invalid saved value');}
function decodeValue(a,d=0){if(d>32||!a||typeof a!=='object'||Array.isArray(a))throw Error('Invalid saved value');const integer=s=>{if(typeof s!=='string'||s.length>1235||!/^(-?)(0|[1-9]\d*)$/.test(s))throw Error('Invalid saved integer');const n=BigInt(s);if((n<0n?-n:n).toString(2).length>C.MAX_BITS)throw Error('Invalid saved integer');return n;},ratio=t=>{const n=integer(t.n),den=integer(t.d);if(den<=0n)throw Error('Invalid saved denominator');return C.rat(n,den);};
 if(a.type==='rational')return ratio(a);
 if(a.type==='surd'){if(!Array.isArray(a.terms)||!a.terms.length||a.terms.length>C.MAX_TERMS)throw Error('Invalid saved surd');return C.canonical(a.terms.map(t=>{const r=integer(t.r);if(r<1n)throw Error('Invalid saved radical');return {r,...ratio(t)};}));}
 if(a.type==='pi'){if(!Array.isArray(a.terms)||!a.terms.length||a.terms.length>C.MAX_PI_TERMS)throw Error('Invalid saved pi');let out=C.rat(0n);for(const t of a.terms){if(!Number.isInteger(t.p)||Math.abs(t.p)>C.MAX_PI_POWER)throw Error('Invalid saved pi power');const c=decodeValue(t.c,d+1);if(C.isPi(c)||C.isApprox(c))throw Error('Invalid saved pi coefficient');out=C.add(out,C.multiply(c,C.power(C.constant('pi'),C.rat(BigInt(t.p)))));}if(C.isApprox(out))throw Error('Invalid saved exact value');return out;}
 if(a.type==='approx'){if(typeof a.value!=='number'||!Number.isFinite(a.value))throw Error('Invalid saved approximation');const plain=C.approximate(a.value);if(a.proof){let rebuilt;const p=a.proof;if(p.type==='exp')rebuilt=exponential(decodeValue(p.exponent,d+1));else if(p.type==='log')rebuilt=log(decodeValue(p.base,d+1),decodeValue(p.argument,d+1));else throw Error('Invalid saved proof');if(C.isApprox(rebuilt)&&Object.is(rebuilt.value,plain.value))return rebuilt;}return plain;}
 throw Error('Invalid saved value');
}
return {...C,constant,add,subtract,negate,multiply,divide,power,nthRoot,log,ln:a=>log(constant('e'),a),exponential,encodeValue,decodeValue};
});
