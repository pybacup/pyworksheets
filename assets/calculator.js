
(function(){
'use strict';
let expression='',finished=false,decimal=false,lastExact=null;
const $=id=>document.getElementById(id);
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n}
function rat(n,d=1n){if(!d)throw Error('Math ERROR');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return {n:n/g,d:d/g}}
function literal(s){let [a,b='']=s.split('.');return rat(BigInt((a||'0')+b),10n**BigInt(b.length))}
function calculate(s,ans=lastExact||rat(0n)){let i=0;function eat(c){if(s[i]===c){i++;return true}return false}function atom(){if(eat('+'))return atom();if(eat('−')){let a=atom();return rat(-a.n,a.d)}if(eat('(')){let a=sum();if(!eat(')'))throw Error('Syntax ERROR');return a}if(s.startsWith('Ans',i)){i+=3;return ans}let m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)throw Error('Syntax ERROR');i+=m[0].length;return literal(m[0])}function term(){let a=atom();while(true){if(eat('×')){let b=atom();a=rat(a.n*b.n,a.d*b.d)}else if(eat('÷')){let b=atom();a=rat(a.n*b.d,a.d*b.n)}else return a}}function sum(){let a=term();while(true){if(eat('+')){let b=term();a=rat(a.n*b.d+b.n*a.d,a.d*b.d)}else if(eat('−')){let b=term();a=rat(a.n*b.d-b.n*a.d,a.d*b.d)}else return a}}let a=sum();if(i!==s.length)throw Error('Syntax ERROR');return a}
if(typeof module!=='undefined'&&module.exports){module.exports={calculate,rat,literal};return;}
function show(){ $('expr').textContent=expression||'0'}
function output(){let a=lastExact;if(!a)return;$('result').replaceChildren();if(!decimal&&a.d!==1n){let f=document.createElement('span');f.className='frac';for(let v of [a.n,a.d]){let p=document.createElement('span');p.textContent=v.toString();f.append(p)}$('result').append(f)}else{$('result').textContent=a.d===1n?a.n.toString():String(Number((Number(a.n)/Number(a.d)).toPrecision(12)))}}
function press(k){if(k==='AC'){expression='';finished=false;$('result').textContent='';show();return}if(k==='DEL'){expression=expression.endsWith('Ans')?expression.slice(0,-3):expression.slice(0,-1);finished=false;$('result').textContent='';show();return}if(k==='FORMAT'){if(finished&&lastExact){decimal=!decimal;output()}return}if(k==='EXE'){try{let a=calculate(expression);lastExact=a;finished=true;decimal=false;output()}catch(e){$('result').textContent=e.message;finished=false}return}if(finished){expression=['+','−','×','÷'].includes(k)?'Ans':'';finished=false;$('result').textContent=''}if(expression.length<180)expression+=k;show()}
function add(id,items){for(let [label,hint='',action=null] of items){let wrap=document.createElement('div');wrap.className='key';let h=document.createElement('span');h.className=id==='nav'?'navlabel':'hint';h.textContent=hint||'\u00a0';let b=document.createElement('button');b.textContent=label;b.type='button';b.disabled=action===null;if(label.length>2)b.classList.add('small');if(action!==null){b.dataset.action=action;b.addEventListener('click',()=>press(action));}else b.title='Reserved for future development';b.setAttribute('aria-label',label==='×'?'Multiply':label==='÷'?'Divide':label==='EXE'?'Calculate':label==='DEL'?'Delete':label==='AC'?'Clear':label);wrap.append(h,b);$(id).append(wrap)}}
add('nav',[['⏻','ON'],['⌂','HOME'],['◀',''],['▲',''],['▼',''],['▶','']]);add('science',[['⇧','SHIFT'],['x','VARIABLE'],['f(x)','FUNCTION'],['▤','CATALOG'],['•••','TOOLS'],['□/□',''],['√',''],['xʸ',''],['x²',''],['log',''],['ln',''],['π',''],['Ans','','Ans'],['sin','sin⁻¹'],['cos','cos⁻¹'],['tan','tan⁻¹'],['(','','('],[')','',' )'.trim()]]);add('numbers',[['7','π','7'],['8','e','8'],['9','','9'],['DEL','','DEL'],['AC','','AC'],['4','A','4'],['5','B','5'],['6','C','6'],['×','','×'],['÷','','÷'],['1','D','1'],['2','E','2'],['3','F','3'],['+','','+'],['−','(−)','−'],['0','x','0'],['.','y','.'],['×10ˣ','z'],['FORMAT','','FORMAT'],['EXE','','EXE']]);
// Keep native link/menu navigation and Tab/Enter button activation intact.
let keyboardNavigation=false;
document.addEventListener('pointerdown',()=>{keyboardNavigation=false});
document.addEventListener('keydown',e=>{
 if(e.key==='Tab'){keyboardNavigation=true;return;}
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('a, summary')||(e.target.closest('button')&&!e.target.closest('.calc')))return;
 if(e.key==='Enter'&&e.target.closest('.calc button')&&keyboardNavigation)return;
 const map={'*':'×','/':'÷','-':'−','Enter':'EXE','=':'EXE','Backspace':'DEL','Delete':'DEL','Escape':'AC'};
 if(map[e.key]||/^[0-9.+()]$/.test(e.key)){e.preventDefault();keyboardNavigation=false;press(map[e.key]||e.key)}
});
const menu=document.getElementById('calculatorMenu'),small=matchMedia('(max-width:700px)');
function navigation(){menu.open=!small.matches;}
navigation();small.addEventListener('change',navigation);
})();
