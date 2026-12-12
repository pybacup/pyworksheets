"""Independent release-candidate references: no calculator implementation imports."""
import json, math, random
from decimal import Decimal as D, getcontext
from fractions import Fraction as F
from pathlib import Path
getcontext().prec=100
PI=D('3.1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679')
rows=[]
def add(s,v,mode='DEG',exact=None):
    rows.append(dict(expression=s,expected=str(v),mode=mode,exact=exact))
def sin(x):
    x=(x+PI)%(2*PI)-PI if x>=-PI else -((-x+PI)%(2*PI)-PI)
    t=total=x
    for k in range(1,350):
        t*=-x*x/D(2*k*(2*k+1));total+=t
        if abs(t)<D('1e-95'):break
    return total
def cos(x):return sin(PI/2-x)
for a in [-725,-181,-75,-30,0,1,15,45,60,89,90,120,225,270,359,721]:
    x=D(a)*PI/180
    for mode,arg in [('DEG',str(a)),('RAD',f'({a})*pi/180'),('GRA',f'({a})*10/9')]:
        for fn,value in [('sin',sin(x)),('cos',cos(x))]:
            if abs(value)<D('1e-85'):value=D(0)
            add(f'{fn}({arg})',value,mode)
        if a%180!=90:add(f'tan({arg})',D(0) if a%180==0 else sin(x)/cos(x),mode)
for v in ['-0.8','-0.25','0.1','0.7']:
    for mode,factor in [('DEG',180/math.pi),('RAD',1),('GRA',200/math.pi)]:
        for name in ['asin','acos','atan']:add(f'{name}({v})',D(str(getattr(math,name)(float(v))*factor)),mode,False)
for v in ['-100','-2','-0.000000000000000000000000000001','0.000000000000000000000000000001','2','100']:
    x=D(v);p=x.exp();q=(-x).exp()
    for name,value in [('sinh',(p-q)/2),('cosh',(p+q)/2),('tanh',(p-q)/(p+q)),('asinh',(x+(x*x+1).sqrt()).ln())]:add(f'{name}({v})',value,exact=False)
for v in ['1.0000000000000000000000000000000000000001','1.5','1e100']:
    x=D(v);s=v if 'e' not in v else '10^100';add(f'acosh({s})',(x+((x-1)*(x+1)).sqrt()).ln(),exact=False)
for v in ['-0.999999999999999999999999999999','0.999999999999999999999999999999']:
    x=D(v);add(f'atanh({v})',((1+x).ln()-(1-x).ln())/2,exact=False)
for n in [2,3,7,13,97]:
    x=D(n)
    add(f'ln({n})',x.ln(),exact=False);add(f'log({n})',x.log10(),exact=False)
    add(f'({n})^(1/3)',(x.ln()/3).exp())
for a,b in [(2,3),(3,5),(7,2),(11,13)]:
    x=D(a).sqrt();y=D(b).sqrt()
    add(f'(sqrt({a})+sqrt({b}))^2',D(a+b)+2*x*y,exact=True)
    add(f'1/(sqrt({a})+sqrt({b}))',1/(x+y),exact=True)
    add(f'((pi*sqrt({a}))/(pi*sqrt({b})))^2',F(a,b),exact=True)
for s,v in [('6/2(1+2)',F(1)),('-3^2',F(-9)),('(-3)^2',F(9)),('2^-3^2',F(1,512)),('3!^2',F(36)),('3^2!',F(9)),('200+10%',F(2001,10)),('ncr(52,5)',F(math.comb(52,5))),('gcd(500!,480!)',F(math.factorial(480))),('lcm(12,18)/gcd(12,18)',F(6)),('mod(-13/4,3/2)',F(5,4)),('rem(-13/4,3/2)',F(-1,4)),('(e^ln(7))!',F(5040)),('log(4,8)+ln(e^2)',F(7,2)),('sinh(ln(2))+cosh(ln(2))',F(2)),('tanh(ln(2))',F(3,5)),('root(3,-64)+2^-3',F(-31,8)),('rec(12,34,56)',F(61111,4950))]:add(s,v,exact=True)
random.seed(121226)
for i in range(45):
    a,b,c=[random.randint(1,30) for _ in range(3)]
    add(f'((({a}/{b})^2+({c}/{b})^2)/({a}+{c}))',F(a*a+c*c,b*b*(a+c)),exact=True)
Path(__file__).with_name('calculator-stage-e-references.json').write_text(json.dumps(rows,indent=2))
print(len(rows),'independent Stage E references')
