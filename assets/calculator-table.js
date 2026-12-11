/* Function tables use the existing AST/evaluator; exact ranges never accumulate float steps. */
(function(root,factory){const node=typeof module==='object'&&module.exports,api=factory(node?require('./calculator-math.js'):root.PYCalculatorMath,node?require('./calculator-state.js'):root.PYCalculatorState,node?require('./calculator-statistics.js'):root.PYCalculatorStatistics);if(node)module.exports=api;else root.PYCalculatorTable=api;})(globalThis,function(M,State,S){
'use strict';
const KEY='pyCalculator.table.v1',MAX_ROWS=100,MAX_BYTES=131072;
const exactText=x=>x.d===1n?String(x.n):x.n+'/'+x.d;
function range(settings){
 const read=name=>{try{return S.parseValue(settings[name]);}catch(e){const err=Error(name[0].toUpperCase()+name.slice(1)+': '+e.message);err.field=name;throw err;}};
 const start=read('start'),end=read('end'),step=read('step'),delta=M.subtract(end,start);
 if(step.n===0n){const e=Error('Step must not be zero.');e.field='step';throw e;}
 if(delta.n!==0n&&(delta.n<0n)!==(step.n<0n)){const e=Error('Step must move from Start towards End.');e.field='step';throw e;}
 const q=M.divide(delta,step),count=q.n/q.d+1n;if(count>BigInt(MAX_ROWS)){const e=Error('Maximum '+MAX_ROWS+' table rows. Increase the step or reduce the range.');e.field='step';throw e;}
 return Array.from({length:Number(count)},(_,i)=>M.add(start,M.multiply(M.rat(BigInt(i)),step)));
}
function context({ans=null,variables={},angle='DEG'}={}){
 const clone=a=>M.decodeValue(M.encodeValue(a)),copy=Object.create(null);for(const name of M.VARIABLE_NAMES)if(Object.hasOwn(variables,name))copy[name]=clone(variables[name]);return {ans:ans?clone(ans):M.rat(0n),variables:copy,angle:M.angleMode(angle)};
}
function definitions(data){const f=State.documentCopy(data.f),g=State.documentCopy(data.g);if(!f.items.length){const e=Error('Enter f(x) first.');e.field='f';throw e;}if(data.two&&!g.items.length){const e=Error('Enter g(x), or turn off the second function.');e.field='g';throw e;}return {f,g,two:Boolean(data.two)};}
function cell(document,x,ctx){try{return {value:M.evaluate(document,ctx.ans,ctx.angle,{...ctx.variables,x})};}catch(e){return {error:e.message};}}
function evaluateRow(defs,x,ctx){return {x,f:cell(defs.f,x,ctx),...(defs.two?{g:cell(defs.g,x,ctx)}:{})};}
function generate(data,inputContext={}){const defs=definitions(data),xs=range(data.range),ctx=context(inputContext);return {definitions:defs,context:ctx,rows:xs.map(x=>evaluateRow(defs,x,ctx))};}
function editRow(table,index,text){if(!Number.isInteger(index)||index<0||index>=table.rows.length)throw Error('Invalid table row.');const x=S.parseValue(text);return evaluateRow(table.definitions,x,table.context);}
class Data{
 constructor(){this.f=M.sequence([M.variableNode('x')]);this.g=M.sequence();this.two=false;this.range={start:'0',end:'5',step:'1'};this.recovered=false;}
 serialise(){const text=JSON.stringify({version:1,f:State.documentCopy(this.f),g:State.documentCopy(this.g),two:this.two,range:{...this.range}});if(text.length>MAX_BYTES)throw Error('Table definitions are too large to save.');return text;}
 static restore(text){const data=new Data();if(text==null)return data;try{if(typeof text!=='string'||text.length>MAX_BYTES)throw Error();const saved=JSON.parse(text);if(saved.version!==1||typeof saved.two!=='boolean'||!saved.range||['start','end','step'].some(k=>typeof saved.range[k]!=='string'||saved.range[k].length>S.MAX_TEXT))throw Error();data.f=State.documentCopy(saved.f);data.g=State.documentCopy(saved.g);data.two=saved.two;data.range={start:saved.range.start,end:saved.range.end,step:saved.range.step};return data;}catch{data.recovered=true;return data;}}
}
return {KEY,MAX_ROWS,MAX_BYTES,Data,range,context,definitions,cell,evaluateRow,generate,editRow,exactText};
});
