/* Weighted paired-data summaries and y-on-x regression. Never expands observations. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./calculator-math.js'):root.PYCalculatorMath,typeof module==='object'&&module.exports?require('./calculator-statistics.js'):root.PYCalculatorStatistics);if(typeof module==='object'&&module.exports)module.exports=api;else root.PYCalculatorRegression=api;})(globalThis,function(M,S){
'use strict';
const KEY='pyCalculator.pairedStatistics.v1',blank=()=>({x:'',y:'',frequency:'1'}),zero=()=>M.rat(0n);
function pairs(rows,frequency){
 if(!Array.isArray(rows)||rows.length>S.MAX_ROWS)throw Error('Use at most 160 data rows.');
 const values=[];
 rows.forEach((r,i)=>{
  const invalid=(column,message)=>{const e=Error(message);e.row=i;e.column=column;throw e;};
  if(!r||typeof r.x!=='string'||typeof r.y!=='string')throw Error('Invalid paired-data row.');
  if(!r.x.trim()&&!r.y.trim()){
   if(frequency&&r.frequency?.trim()){let f;try{f=S.parseFrequency(r.frequency);}catch(e){invalid('frequency',e.message);}if(f>1)invalid('x','Enter both x and y for this frequency.');}
   return;
  }
  if(!r.x.trim())invalid('x','Complete the pair: enter x.');
  if(!r.y.trim())invalid('y','Complete the pair: enter y.');
  let x,y,f=1;
  try{x=S.parseValue(r.x);}catch(e){invalid('x',e.message);}
  try{y=S.parseValue(r.y);}catch(e){invalid('y',e.message);}
  if(frequency)try{f=S.parseFrequency(r.frequency);}catch(e){invalid('frequency',e.message);}
  if(f)values.push({x,y,f,raw:r});
 });
 if(!values.length)throw Error('Enter at least one complete pair with a positive frequency.');
 return values;
}
function calculate(rows,frequency=false){
 const values=pairs(rows,frequency),marginal=column=>S.calculate(values.map(v=>({x:v.raw[column],frequency:String(v.f)})),true),x=marginal('x'),y=marginal('y'),n=x.n;
 let sumXY=zero(),dxSum=zero(),dySum=zero(),cross=zero();const originX=values[0].x,originY=values[0].y;
 for(const v of values){const f=M.rat(BigInt(v.f)),dx=M.subtract(v.x,originX),dy=M.subtract(v.y,originY);sumXY=M.add(sumXY,M.multiply(f,M.multiply(v.x,v.y)));dxSum=M.add(dxSum,M.multiply(f,dx));dySum=M.add(dySum,M.multiply(f,dy));cross=M.add(cross,M.multiply(f,M.multiply(dx,dy)));}
 const Sxx=M.multiply(n,x.populationVariance),Syy=M.multiply(n,y.populationVariance),Sxy=M.subtract(cross,M.divide(M.multiply(dxSum,dySum),n));
 const fitError=n.n<2n?'At least two observations are required.':Sxx.n===0n?'x is constant; the y-on-x gradient is undefined.':null;
 const correlationError=n.n<2n?'At least two observations are required.':Sxx.n===0n||Syy.n===0n?'Correlation and R² are undefined for a constant variable.':null;
 const b=fitError?null:M.divide(Sxy,Sxx),a=fitError?null:M.subtract(y.mean,M.multiply(b,x.mean));
 const rSquared=correlationError?null:M.divide(M.multiply(Sxy,Sxy),M.multiply(Sxx,Syy));
 // sqrt(r²), rather than sqrt(Sxx*Syy), avoids overflow in a numerical root fallback.
 const r=rSquared===null?null:M.multiply(M.rat(Sxy.n<0n?-1n:1n),M.nthRoot(rSquared));
 return {n,x,y,sumXY,Sxx,Syy,Sxy,a,b,r,rSquared,fitError,correlationError};
}
function predictY(fit,text){if(fit.fitError||fit.a===null||fit.b===null)throw Error(fit.fitError||'The fitted equation is undefined.');return M.add(fit.a,M.multiply(fit.b,S.parseValue(text)));}
function inverseX(fit,text){if(fit.fitError||fit.a===null||fit.b===null)throw Error(fit.fitError||'The fitted equation is undefined.');if(fit.b.n===0n)throw Error('Cannot invert the fitted equation: its gradient is zero.');return M.divide(M.subtract(S.parseValue(text),fit.a),fit.b);}
class Data{
 constructor(){this.rows=[blank()];this.frequency=false;this.recovered=false;}
 insert(index=this.rows.length){if(this.rows.length>=S.MAX_ROWS)throw Error('Maximum 160 rows.');this.rows.splice(Math.max(0,Math.min(index,this.rows.length)),0,blank());}
 remove(index){this.rows.splice(index,1);if(!this.rows.length)this.rows.push(blank());}
 clear(){this.rows=[blank()];}
 serialise(){return JSON.stringify({version:1,frequency:this.frequency,rows:this.rows});}
 static restore(text){const data=new Data();if(text==null)return data;try{if(typeof text!=='string'||text.length>S.MAX_ROWS*(3*S.MAX_TEXT+100))throw Error();const saved=JSON.parse(text);if(saved.version!==1||typeof saved.frequency!=='boolean'||!Array.isArray(saved.rows)||!saved.rows.length||saved.rows.length>S.MAX_ROWS)throw Error();data.rows=saved.rows.map(r=>{if(!r||['x','y','frequency'].some(k=>typeof r[k]!=='string'||r[k].length>S.MAX_TEXT))throw Error();return {x:r.x,y:r.y,frequency:r.frequency};});data.frequency=saved.frequency;return data;}catch{data.recovered=true;return data;}}
}
return {KEY,Data,pairs,calculate,predictY,inverseX};
});
