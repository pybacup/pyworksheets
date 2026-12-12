import json,math,random
from decimal import Decimal as D,getcontext
from fractions import Fraction as F
from pathlib import Path
getcontext().prec=85
rows=[]
def add(expr,value):rows.append(dict(expression=expr,expected=str(value)))
for n in [0,1,2,5,10,20,50,100,500]:add(f'factorial({n})',math.factorial(n))
for n,r in [(0,0),(10,4),(52,5),(100,50),(1000000,3),(1000000,0)]:
    add(f'ncr({n},{r})',math.comb(n,r))
    if r<=5:add(f'npr({n},{r})',math.perm(n,r))
random.seed(12012)
for _ in range(35):
    a=random.randint(-10000,10000);b=random.choice([x for x in range(-20,21) if x]);add(f'gcd({a},{b})',math.gcd(a,b));add(f'lcm({a},{b})',math.lcm(a,b));add(f'rem({a},{b})',a-b*int(F(a,b)));add(f'mod({a},{b})',a%b)
for x in [F(-7,3),F(7,3),F(-19,5),F(1,100),F(0)]:
    s=f'({x.numerator}/{x.denominator})';add(f'trunc({s})',int(x));add(f'floor({s})',math.floor(x));add(f'abs({s})',abs(x));add(f'percent({s})',x/100)
for whole,prefix,repeat in [('0','','3'),('0','','142857'),('1','2','34'),('0','02','03'),('12','34','56'),('0','','9')]:
    value=F(int(whole))+(F(int(prefix or '0'),10**len(prefix)))+F(int(repeat),10**len(prefix)*(10**len(repeat)-1));add(f'rec({whole},{prefix},{repeat})',value)
for s in ['-2','-0.1','0','0.1','1','2','10']:
    x=D(s);exp=x.exp();inv=(-x).exp();add(f'sinh({s})',(exp-inv)/2);add(f'cosh({s})',(exp+inv)/2);add(f'tanh({s})',(exp-inv)/(exp+inv));add(f'asinh({s})',(x+(x*x+1).sqrt()).ln())
for s in ['1','1.0000000000000000000000000000000000000001','1.5','2','100']:
    x=D(s);add(f'acosh({s})',(x+((x-1)*(x+1)).sqrt()).ln())
for s in ['-0.99999999999999999999','-0.5','0','0.5','0.99999999999999999999']:
    x=D(s);add(f'atanh({s})',((1+x).ln()-(1-x).ln())/2)
# At 10^1000 the omitted inverse-hyperbolic correction is below 10^-2000,
# far beyond these 85-digit references; both values round to ln(2*10^1000).
add('asinh(10^1000)',D(1000)*D(10).ln()+D(2).ln())
add('acosh(10^1000)',D(1000)*D(10).ln()+D(2).ln())
Path(__file__).with_name('calculator-stage-c-references.json').write_text(json.dumps(rows,indent=2));print(len(rows),'independent Python integer/Fraction/85-digit Decimal references')
factor_cases=[]
for n in [1,2,49,360,9999999967]+[random.randint(2,1000000) for _ in range(25)]:
    remainder=n;factors=[];p=2
    while p*p<=remainder:
        count=0
        while remainder%p==0:remainder//=p;count+=1
        if count:factors.append(dict(prime=str(p),power=count))
        p=3 if p==2 else p+2
    if remainder>1:factors.append(dict(prime=str(remainder),power=1))
    factor_cases.append(dict(n=str(n),factors=factors))
Path(__file__).with_name('calculator-stage-c-factors.json').write_text(json.dumps(factor_cases,indent=2))
