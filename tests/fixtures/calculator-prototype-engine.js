// Arithmetic-only baseline from the supplied PY Calculator v0.1 prototype.

'use strict';
let expression='',answer=0,finished=false,decimal=false,lastExact=null;
const $=id=>document.getElementById(id);
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n}
function rat(n,d=1n){if(!d)throw Error('Math ERROR');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return {n:n/g,d:d/g}}
function literal(s){let [a,b='']=s.split('.');return rat(BigInt((a||'0')+b),10n**BigInt(b.length))}
function calculate(s){let i=0;function eat(c){if(s[i]===c){i++;return true}return false}function atom(){if(eat('+'))return atom();if(eat('−')){let a=atom();return rat(-a.n,a.d)}if(eat('(')){let a=sum();if(!eat(')'))throw Error('Syntax ERROR');return a}if(s.startsWith('Ans',i)){i+=3;return lastExact||rat(0n)}let m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);if(!m)throw Error('Syntax ERROR');i+=m[0].length;return literal(m[0])}function term(){let a=atom();while(true){if(eat('×')){let b=atom();a=rat(a.n*b.n,a.d*b.d)}else if(eat('÷')){let b=atom();a=rat(a.n*b.d,a.d*b.n)}else return a}}function sum(){let a=term();while(true){if(eat('+')){let b=term();a=rat(a.n*b.d+b.n*a.d,a.d*b.d)}else if(eat('−')){let b=term();a=rat(a.n*b.d-b.n*a.d,a.d*b.d)}else return a}}let a=sum();if(i!==s.length)throw Error('Syntax ERROR');return a}
