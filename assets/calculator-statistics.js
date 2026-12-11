/* Single-variable statistics: bounded rational input, exact centred moments and weighted ranks. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./calculator-math.js'):root.PYCalculatorMath);if(typeof module==='object'&&module.exports)module.exports=api;else root.PYCalculatorStatistics=api;})(globalThis,function(M){
'use strict';
const KEY='pyCalculator.statistics.v1',MAX_ROWS=160,MAX_FREQUENCY=1000000000,MAX_TEXT=128,MAX_DIGITS=60;
const row=()=>({x:'',frequency:'1'}),fail=message=>{throw Error(message);};
function parseValue(text){
 if(typeof text!=='string'||text.length>MAX_TEXT)fail('Enter a number or fraction (up to 60 digits).');
 const s=text.trim().replaceAll('−','-'),parts=s.split('/');
 if(parts.length>2)fail('Enter a number or fraction, such as -2.5 or 1/3.');
 const decimal=s=>{if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)||s.replace(/\D/g,'').length>MAX_DIGITS)fail('Enter a number or fraction (up to 60 digits).');const negative=s[0]==='-',u=s.replace(/^[+-]/,''),[a,b='']=u.split('.');return M.rat(BigInt((a||'0')+b)*(negative?-1n:1n),10n**BigInt(b.length));};
 const a=decimal(parts[0]);if(parts.length===1)return a;const b=decimal(parts[1]);if(b.n===0n)fail('A fraction denominator cannot be zero.');return M.divide(a,b);
}
function parseFrequency(text){if(typeof text!=='string'||!/^\d+$/.test(text.trim())||text.trim().length>10)fail('Frequency must be a whole number from 0 to 1,000,000,000.');const n=Number(text);if(!Number.isSafeInteger(n)||n>MAX_FREQUENCY)fail('Frequency must be a whole number from 0 to 1,000,000,000.');return n;}
function calculate(rows,frequency=false){
 if(!Array.isArray(rows)||rows.length>MAX_ROWS)fail('Use at most 160 data rows.');
 const values=[];for(let i=0;i<rows.length;i++){const r=rows[i];if(!r||typeof r.x!=='string')fail('Invalid data row.');if(!r.x.trim()){if(frequency&&r.frequency?.trim()&&!['0','1'].includes(r.frequency.trim())){const e=Error('Enter x for this frequency.');e.row=i;e.column='x';throw e;}continue;}try{const x=parseValue(r.x),f=frequency?parseFrequency(r.frequency):1;if(f)values.push({x,f});}catch(e){e.row=i;e.column=frequency&&(()=>{try{parseValue(r.x);return true;}catch{return false;}})()?'frequency':'x';throw e;}}
 if(!values.length)fail('Enter at least one observation with a positive frequency.');
 const zero=M.rat(0n),origin=values[0].x;let n=0,sum=zero,squares=zero,centred=zero,centredSquares=zero;
 for(const {x,f}of values){const weight=M.rat(BigInt(f)),d=M.subtract(x,origin);n+=f;sum=M.add(sum,M.multiply(x,weight));squares=M.add(squares,M.multiply(M.multiply(x,x),weight));centred=M.add(centred,M.multiply(d,weight));centredSquares=M.add(centredSquares,M.multiply(M.multiply(d,d),weight));}
 const count=M.rat(BigInt(n)),mean=M.divide(sum,count),moment=M.subtract(centredSquares,M.divide(M.multiply(centred,centred),count)),populationVariance=M.divide(moment,count),sampleVariance=n>1?M.divide(moment,M.rat(BigInt(n-1))):null;
 values.sort((a,b)=>{const d=a.x.n*b.x.d-b.x.n*a.x.d;return d<0n?-1:d>0n?1:0;});
 const rank=k=>{let total=0;for(const v of values){total+=v.f;if(k<=total)return v.x;}throw Error('Invalid rank');},medianRange=(start,length)=>length%2?rank(start+Math.floor(length/2)):M.divide(M.add(rank(start+length/2-1),rank(start+length/2)),M.rat(2n));
 const median=medianRange(1,n),half=Math.floor(n/2),q1=n===1?median:medianRange(1,half),q3=n===1?median:medianRange(n-half+1,half);
 return {n:count,mean,sum,squares,populationVariance,populationSD:M.nthRoot(populationVariance),sampleVariance,sampleSD:sampleVariance?M.nthRoot(sampleVariance):null,min:values[0].x,q1,median,q3,max:values.at(-1).x};
}
class Data{
 constructor(){this.rows=[row()];this.frequency=false;this.recovered=false;}
 insert(index=this.rows.length){if(this.rows.length>=MAX_ROWS)fail('Maximum 160 rows.');this.rows.splice(Math.max(0,Math.min(index,this.rows.length)),0,row());}
 remove(index){this.rows.splice(index,1);if(!this.rows.length)this.rows.push(row());}
 clear(){this.rows=[row()];}
 serialise(){return JSON.stringify({version:1,frequency:this.frequency,rows:this.rows});}
 static restore(text){const d=new Data();if(text==null)return d;try{if(typeof text!=='string'||text.length>MAX_ROWS*(2*MAX_TEXT+80))throw Error();const s=JSON.parse(text);if(s.version!==1||typeof s.frequency!=='boolean'||!Array.isArray(s.rows)||!s.rows.length||s.rows.length>MAX_ROWS)throw Error();d.rows=s.rows.map(r=>{if(!r||typeof r.x!=='string'||typeof r.frequency!=='string'||r.x.length>MAX_TEXT||r.frequency.length>MAX_TEXT)throw Error();return {x:r.x,frequency:r.frequency};});d.frequency=s.frequency;return d;}catch{d.recovered=true;return d;}}
}
return {KEY,MAX_ROWS,MAX_FREQUENCY,MAX_TEXT,parseValue,parseFrequency,calculate,Data};
});
