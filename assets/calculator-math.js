/* Structured mathematical document and exact arithmetic. No DOM or services. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PYCalculatorMath=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const MAX_NODES=512,MAX_DEPTH=12;
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a||1n;}
function rat(n,d=1n){if(d===0n)throw Error('Math ERROR');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
function literal(s){if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))throw Error('Syntax ERROR');const [a,b='']=s.split('.');return rat(BigInt((a||'0')+b),10n**BigInt(b.length));}
const sequence=(items=[])=>({type:'sequence',items});
const token=value=>({type:'token',value});
const fraction=(numerator=sequence(),denominator=sequence())=>({type:'fraction',numerator,denominator});
function fromText(text){const items=[];for(let i=0;i<text.length;){if(text.startsWith('Ans',i)){items.push({type:'ans'});i+=3;}else{const value=text[i++];if(!/[0-9.+−×÷()]/.test(value))throw Error('Syntax ERROR');items.push(token(value));}}return sequence(items);}
function toText(seq){return seq.items.map(n=>n.type==='token'?n.value:n.type==='ans'?'Ans':n.type==='fraction'?'('+toText(n.numerator)+')÷('+toText(n.denominator)+')':'?').join('');}
function sizeOf(seq,depth=0){if(depth>MAX_DEPTH)throw Error('Nesting limit reached');let count=0;for(const n of seq.items){count++;if(n.type==='fraction')count+=sizeOf(n.numerator,depth+1)+sizeOf(n.denominator,depth+1);}return count;}
function evaluate(document,ans=rat(0n)){
 if(sizeOf(document)>MAX_NODES)throw Error('Input limit reached');
 function evalSequence(seq){let i=0;const items=seq.items,at=v=>items[i]?.type==='token'&&items[i].value===v,eat=v=>at(v)?(i++,true):false;
  function atom(){if(eat('+'))return atom();if(eat('−')){const a=atom();return rat(-a.n,a.d);}if(eat('(')){const a=sum();if(!eat(')'))throw Error('Syntax ERROR');return a;}
   const n=items[i];if(!n)throw Error('Syntax ERROR');
   if(n.type==='fraction'){i++;const a=evalSequence(n.numerator),b=evalSequence(n.denominator);return rat(a.n*b.d,a.d*b.n);}
   if(n.type==='ans'){i++;return ans;}
   let value='';while(items[i]?.type==='token'&&/^[0-9.]$/.test(items[i].value))value+=items[i++].value;if(!value)throw Error('Syntax ERROR');return literal(value);
  }
  function term(){let a=atom();while(true){if(eat('×')){const b=atom();a=rat(a.n*b.n,a.d*b.d);}else if(eat('÷')){const b=atom();a=rat(a.n*b.d,a.d*b.n);}else return a;}}
  function sum(){let a=term();while(true){if(eat('+')){const b=term();a=rat(a.n*b.d+b.n*a.d,a.d*b.d);}else if(eat('−')){const b=term();a=rat(a.n*b.d-b.n*a.d,a.d*b.d);}else return a;}}
  const answer=sum();if(i!==items.length)throw Error('Syntax ERROR');return answer;
 }
 return evalSequence(document);
}
function calculate(text,ans=rat(0n)){return evaluate(typeof text==='string'?fromText(text):text,ans);}
function decimal(a,precision=10,scientific=false){if(a.n===0n)return '0';const sign=a.n<0n?'-':'',n=a.n<0n?-a.n:a.n,d=a.d;let exponent=n.toString().length-d.toString().length;if(exponent>=0?n<d*10n**BigInt(exponent):n*10n**BigInt(-exponent)<d)exponent--;const scale=precision-1-exponent,num=scale>=0?n*10n**BigInt(scale):n,den=scale>=0?d:d*10n**BigInt(-scale);let q=num/den;if((num%den)*2n>=den)q++;if(q>=10n**BigInt(precision)){q/=10n;exponent++;}let digits=q.toString().padStart(precision,'0').replace(/0+$/,'');if(scientific||exponent>=precision||exponent< -6)return sign+digits[0]+(digits.length>1?'.'+digits.slice(1):'')+'e'+(exponent>=0?'+':'')+exponent;if(exponent<0)return sign+'0.'+'0'.repeat(-exponent-1)+digits;const split=exponent+1;return sign+(digits.length<=split?digits+'0'.repeat(split-digits.length):digits.slice(0,split)+'.'+digits.slice(split));}
class Editor{
 constructor(){this.clear();}
 clear(){this.document=sequence();this.cursor={path:[],offset:0};}
 field(path=this.cursor.path){let seq=this.document;for(const step of path){const n=seq.items[step.index];if(!n||n.type!=='fraction'||!['numerator','denominator'].includes(step.slot))throw Error('Invalid cursor');seq=n[step.slot];}return seq;}
 setCursor(path,offset){const copy=path.map(x=>({...x})),seq=this.field(copy);if(!Number.isInteger(offset)||offset<0||offset>seq.items.length)throw Error('Invalid cursor');this.cursor={path:copy,offset};}
 insert(value){const nodes=value==='Ans'?[{type:'ans'}]:fromText(value).items;if(sizeOf(this.document)+nodes.length>MAX_NODES)throw Error('Input limit reached');this.field().items.splice(this.cursor.offset,0,...nodes);this.cursor.offset+=nodes.length;}
 insertFraction(){const path=this.cursor.path;if(path.length>=MAX_DEPTH)throw Error('Nesting limit reached');if(sizeOf(this.document)>=MAX_NODES)throw Error('Input limit reached');const seq=this.field(),end=this.cursor.offset;let start=end;
  const previous=seq.items[end-1];if(previous?.type==='fraction'||previous?.type==='ans')start=end-1;else if(previous?.type==='token'&&/^[0-9.]$/.test(previous.value)){while(start>0&&seq.items[start-1].type==='token'&&/^[0-9.]$/.test(seq.items[start-1].value))start--;}
  else if(previous?.type==='token'&&previous.value===')'){let depth=0;for(let k=end-1;k>=0;k--){const t=seq.items[k];if(t.type==='token'&&t.value===')')depth++;if(t.type==='token'&&t.value==='('&&--depth===0){start=k;break;}}}
  const numerator=sequence(seq.items.slice(start,end));sizeOf(numerator,path.length+1);seq.items.splice(start,end-start,fraction(numerator));this.setCursor([...path,{index:start,slot:numerator.items.length?'denominator':'numerator'}],0);
 }
 horizontal(direction){const {path,offset}=this.cursor,seq=this.field();if(direction==='right'){if(offset<seq.items.length){if(seq.items[offset].type==='fraction')this.setCursor([...path,{index:offset,slot:'numerator'}],0);else this.cursor.offset++;}else if(path.length){const step=path.at(-1),parent=path.slice(0,-1);if(step.slot==='numerator')this.setCursor([...parent,{index:step.index,slot:'denominator'}],0);else this.setCursor(parent,step.index+1);}}
  else if(offset>0){const previous=seq.items[offset-1];if(previous.type==='fraction')this.setCursor([...path,{index:offset-1,slot:'denominator'}],previous.denominator.items.length);else this.cursor.offset--;}else if(path.length){const step=path.at(-1),parent=path.slice(0,-1);if(step.slot==='denominator'){const f=this.field(parent).items[step.index];this.setCursor([...parent,{index:step.index,slot:'numerator'}],f.numerator.items.length);}else this.setCursor(parent,step.index);}
 }
 vertical(direction){const {path,offset}=this.cursor;if(path.length){const step=path.at(-1),parent=path.slice(0,-1),f=this.field(parent).items[step.index];if(direction==='up'&&step.slot==='denominator')this.setCursor([...parent,{index:step.index,slot:'numerator'}],Math.min(offset,f.numerator.items.length));else if(direction==='down'&&step.slot==='numerator')this.setCursor([...parent,{index:step.index,slot:'denominator'}],Math.min(offset,f.denominator.items.length));else this.setCursor(parent,step.index+(direction==='down'?1:0));return;}
  const seq=this.field();let index=offset;if(seq.items[index]?.type!=='fraction')index=offset-1;const f=seq.items[index];if(f?.type==='fraction'){const slot=direction==='up'?'numerator':'denominator';this.setCursor([{index,slot}],index<offset?f[slot].items.length:0);}
 }
 backspace(){const seq=this.field(),{path,offset}=this.cursor;if(offset>0){seq.items.splice(offset-1,1);this.cursor.offset--;return;}if(!path.length)return;const step=path.at(-1),parent=path.slice(0,-1),f=this.field(parent).items[step.index];if(!f.numerator.items.length&&!f.denominator.items.length){this.field(parent).items.splice(step.index,1);this.setCursor(parent,step.index);}else if(step.slot==='denominator')this.setCursor([...parent,{index:step.index,slot:'numerator'}],f.numerator.items.length);else this.setCursor(parent,step.index);}
 text(){return toText(this.document);}
}
return {rat,literal,calculate,evaluate,decimal,sequence,token,fraction,fromText,toText,Editor,MAX_NODES,MAX_DEPTH};
});
