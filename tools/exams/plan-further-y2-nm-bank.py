"""Question-by-question reviewed Y434 2019-2024 classifications and vector regions."""
import copy,hashlib,json,pathlib,re
ROOT=pathlib.Path(__file__).resolve().parents[2];CACHE=ROOT/'tmp/pdfs/further-y2-nm'
read=lambda f:json.loads((ROOT/f).read_text(encoding='utf8'))
sha=lambda b:hashlib.sha256(b).hexdigest()
inventory=read('exams/reports/further-y2-nm-resource-audit-2026-12-03.json')
pilot=read('tools/exams/further-y2-nm-june-2025-plan.json')
taxonomy=read('tools/exams/numerical-methods-taxonomy.json')
T='Use of technology';E='Errors and accuracy';S='Solution of equations';D='Numerical differentiation';I='Numerical integration';P='Interpolation'
# Each row was reviewed against the complete question and official marking guidance.
labels={
2019:[
(T,'Spreadsheet precision',['Spreadsheet formulae','Sigma notation','Chopping','Relative error'],'Translate cumulative exponential sums into sigma notation; distinguish stored/display precision and compute chopping errors.'),
(S,'False position method',['Secant method','Method comparison','Spreadsheet formulae','Convergence','Bounds'],'Explain bracket preservation and spreadsheet sign checks; explicitly compare false-position and secant advantages.'),
(P,"Newton's forward difference interpolation",['Difference tables','Polynomial extrapolation','Model limitations'],'Construct cubic influenza model, test later observations and determine the last mathematically viable week.'),
(S,'Newton-Raphson method',['Fixed-point iteration','Convergence','Differentiation','Justifying accuracy'],'Derive Newton iteration, explain failure at a vertical tangent and construct an alternative fixed-point formula for the other root.'),
(D,'Forward difference differentiation',['Spreadsheet formulae','Spreadsheet precision','Loss of significance','Numerical stability','Order of numerical methods','Justifying accuracy','Standard form'],'Analyse derivative difference ratios; explain deterioration and zero caused by cancellation at tiny step sizes.'),
(I,'Extrapolation to the limit',["Simpson's rule",'Midpoint rule','Trapezium rule','Spreadsheet formulae','Justifying accuracy'],'Complete linked quadrature and Simpson difference/ratio table and extrapolate its nonstandard-ratio sequence.')],
2020:[
(T,'Spreadsheet precision',['Standard form'],'Explain non-zero subtraction of identically displayed values and recover the most precise stored-number estimate.'),
(P,'Lagrange interpolation',[],'Construct quadratic interpolant for three unequally spaced abscissae; official scheme uses Lagrange.'),
(E,'Bounds',['Rounding','Chopping','Error accumulation','Model limitations'],'Bound total luggage error under two models and assess the observed total against those bounds.'),
(I,"Simpson's rule",['Trapezium rule','Extrapolation to the limit','Order of numerical methods','Spreadsheet formulae','Justifying accuracy'],'Compute trapezium/Simpson values, form spreadsheet formula and extrapolate using fourth-order error.'),
(S,'Fixed-point iteration',['Central difference differentiation','Convergence','Divergence','Staircase diagrams','Relaxation','Overflow','Justifying accuracy'],'Estimate derivative, form fixed-point iteration, explain divergence and overflow, draw staircase and apply relaxation.'),
(S,'Bisection method',['Secant method','Spreadsheet formulae','Absolute error','Order of convergence','Convergence','Justifying accuracy'],'Implement bisection, bound root error, identify a separate secant iteration, analyse its ratios and test precision.'),
(D,'Extrapolation to the limit',['Forward difference differentiation','Order of numerical methods','Justifying accuracy','Linear approximation','Absolute error','Error propagation'],'Infer first-order derivative error, extrapolate gradient estimates and use the gradient to estimate nearby function error.')],
2021:[
(E,'Relative error',['Error propagation','Spreadsheet precision'],'Compare error in approximating square root of two with error after squaring; explain stored versus displayed precision.'),
(P,"Newton's forward difference interpolation",['Difference tables'],'Complete constant second differences and construct the quadratic Newton interpolant.'),
(S,'False position method',['Spreadsheet formulae','Order of convergence','Convergence'],'Identify function, implement bracket update, calculate further false-position values and analyse speed/order.'),
(D,'Forward difference differentiation',['Justifying accuracy'],'Calculate four derivative estimates and justify the best quoted precision.'),
(E,'Average rounding error',['Rounding','Chopping','Bounds','Error accumulation','Model limitations'],'Compare maximum and expected grocery-price errors and adapt a chopping model to have zero expected error.'),
(S,'Newton-Raphson method',['Differentiation','Fixed-point iteration','Relaxation','Convergence','Domains of functions','Method comparison','Justifying accuracy'],'Derive Newton iteration, illustrate tangent, compare methods, explain invalid logarithm and use fixed-point/relaxed schemes.'),
(I,'Extrapolation to the limit',['Trapezium rule','Midpoint rule',"Simpson's rule",'Order of numerical methods','Spreadsheet formulae','Justifying accuracy'],'Analyse nonstandard trapezium order, complete linked Simpson table and extrapolate with justified precision.')],
2022:[
(E,'Relative error',['Rounding','Error propagation'],'Calculate error in a hyperbolic identity from rounded inputs and explain the effect of operation order.'),
(D,'Central difference differentiation',['Forward difference differentiation','Method comparison','Linear approximation','Absolute error','Error propagation'],'Compute and compare forward/central derivative estimates and use supplied derivative to estimate nearby function error.'),
(S,'Secant method',['Spreadsheet precision','Standard form','Convergence','Justifying accuracy'],'Recognise secant formula, calculate iterates, justify accuracy and explain displayed-versus-stored values.'),
(S,'Newton-Raphson method',['Fixed-point iteration','Convergence','Order of convergence','Method comparison'],'Compare graph-based starting values for Newton/fixed-point methods and infer the method used from difference ratios.'),
(I,"Simpson's rule",['Midpoint rule','Trapezium rule','Extrapolation to the limit','Order of numerical methods','Spreadsheet formulae','Justifying accuracy'],'Complete linked quadrature table and extrapolate Simpson estimates with justified precision.'),
(S,'Relaxation',['Fixed-point iteration','Convergence','Divergence','Order of convergence','Extrapolation to the limit','Justifying accuracy'],'Extrapolate slowly alternating iterates, accelerate with relaxation and explain why nonconstant ratios prevent further extrapolation.'),
(P,"Newton's forward difference interpolation",['Difference tables','Polynomial extrapolation','Model limitations'],'Construct cubic and quartic mass models, assess later observations and reject implausible long-term behaviour.')],
2023:[
(E,'Bounds',['Rounding','Chopping','Error propagation','Numerical stability'],'Bound differences of rounded/chopped coordinates, bound the quotient and explain denominator sensitivity.'),
(P,'Lagrange interpolation',["Newton's forward difference interpolation",'Method comparison','Polynomial extrapolation','Model limitations'],'Reject unequal-spacing Newton formula, fit a Lagrange tyre-pressure model and assess later/long-term predictions.'),
(D,'Central difference differentiation',['Forward difference differentiation','Method comparison'],'Compute both derivative estimates, draw the central-difference chord and compare their likely accuracy.'),
(I,'Midpoint rule',['Spreadsheet formulae'],'Translate spreadsheet integrand and limits, then explain midpoint over-estimation from concavity.'),
(S,'Relaxation',['Fixed-point iteration','Convergence','Divergence','Order of convergence','Justifying accuracy'],'Explain unstable fixed-point gradient, apply relaxation and infer first-order convergence from limiting difference ratios.'),
(E,'Relative error',['Chopping','Error propagation','Spreadsheet precision','Standard form'],'Calculate chopped-input relative error, explain operation-order effects and interpret exponential/logarithm display precision.'),
(S,'Newton-Raphson method',['Order of convergence','Convergence','Justifying accuracy','Linear approximation','Absolute error','Error propagation'],'Estimate nearby function error and infer Newton convergence order and root precision from supplied iterates.'),
(S,'Secant method',['Spreadsheet formulae','Convergence','Justifying accuracy'],'Draw secant chord, write iteration cell formulae, assess root precision and choose starting values for another root.'),
(I,'Extrapolation to the limit',["Simpson's rule",'Trapezium rule','Order of numerical methods','Justifying accuracy'],'Derive Simpson estimates, infer nonstandard trapezium order and extrapolate the original trapezium sequence.')],
2024:[
(D,'Central difference differentiation',['Linear approximation','Absolute error','Error propagation'],'Choose the best available derivative estimate and use it to approximate nearby function error.'),
(E,'Relative error',['Rounding','Error propagation'],'Calculate errors in rounded hyperbolic values and their quotient and identify the error relationship.'),
(S,'Relaxation',['Fixed-point iteration','Convergence','Divergence','Justifying accuracy'],'Find the first root by fixed-point iteration, explain instability at the second and stabilise it by relaxation.'),
(P,"Newton's forward difference interpolation",['Difference tables','Polynomial extrapolation','Model limitations'],'Fit quadratic lake-temperature model, assess extrapolation and adapt it for a vertical shift in later data.'),
(S,'Bisection method',['Spreadsheet formulae','Absolute error','Bounds','Justifying accuracy'],'Implement bisection, justify root precision and determine the number of further interval halvings needed.'),
(D,'Extrapolation to the limit',['Forward difference differentiation','Central difference differentiation','Method comparison','Order of numerical methods','Justifying accuracy'],'Explain unavailable central data, compute forward difference, analyse its order and extrapolate derivative estimates.'),
(I,'Extrapolation to the limit',['Midpoint rule','Trapezium rule',"Simpson's rule",'Order of convergence','Order of numerical methods','Spreadsheet precision','Justifying accuracy'],'Complete quadrature values, explain stored precision, distinguish ratio convergence from method order and extrapolate Simpson estimates.')]
}
expected_marks={2019:[6,8,11,13,12,10],2020:[4,5,7,10,13,10,11],2021:[5,6,7,6,9,12,15],2022:[4,7,7,8,9,11,14],2023:[7,8,6,4,6,6,6,8,9],2024:[4,6,6,10,10,10,14]}
starts={2019:[(3,86),(4,61),(5,273),(6,61),(7,59),(8,64)],2020:[(3,86),(3,404),(4,58),(5,70),(6,58),(8,59),(10,59)],2021:[(3,86),(3,463),(4,58),(5,59),(5,242),(6,59),(8,70)],2022:[(2,86),(2,254),(3,59),(4,59),(6,58),(6,336),(8,58)],2023:[(2,59),(2,325),(3,59),(4,63),(5,59),(6,58),(7,64),(8,59),(10,63)],2024:[(2,59),(2,228),(3,59),(4,58),(5,279),(6,59),(7,59)]}
last_pages={2019:8,2020:10,2021:8,2022:8,2023:10,2024:7}
ms_start={2019:6,2020:7,2021:4,2022:7,2023:7,2024:10}
dates={2019:'2019-06-20',2020:'2020-10-21',2021:'2021-10-22',2022:'2022-06-22',2023:'2023-06-22',2024:'2024-06-19'}
def reg(kind,p,top,bottom,left=44,right=557):return dict(source=kind,page=p,left=left,right=right,top=round(top,3),bottom=round(bottom,3))
def group(parts):
 out=[]
 for r in parts:
  if not out or sum(x['bottom']-x['top']+6 for x in out[-1])+r['bottom']-r['top']>720:out.append([])
  out[-1].append(r)
 return out
def qp_regions(ps,year):
 out={}
 for n,(pi,top) in enumerate(starts[year],1):
  nxt=starts[year][n] if n<len(starts[year]) else (last_pages[year]+1,59)
  for page in range(pi,min(nxt[0],last_pages[year])+1):
   if page==nxt[0] and nxt[1]==59:continue
   p=ps[page-1];lo=top if page==pi else 59
   footers=[w['top'] for w in p['words'] if w['text']=='©' and w['top']>740]
   hi=min(footers)-7 if footers else 790
   ends=[w['top'] for w in p['words'] if w['text']=='END' and w['x0']>150 and w['top']>lo]
   if ends:hi=min(hi,min(ends)-7)
   if page==nxt[0]:hi=min(hi,nxt[1]-10)
   ws=[w for w in p['words'] if w['bottom']>lo and w['top']<hi]
   if not ws:continue
   lo=min(lo,min(w['top'] for w in ws)-3);hi=max(w['bottom'] for w in ws)+3
   out.setdefault(n,[]).append(reg('question',page,lo,hi,min(44,min(w['x0'] for w in ws)-3),max(557,max(w['x1'] for w in ws)+3)))
 return out
def ab_regions(ps):
 out={}
 for pi,p in enumerate(ps,1):
  if pi==1:continue
  ls=[w for w in p['words'] if 50<=w['x0']<93 and 60<w['top']<775 and re.fullmatch(r'\d+(?:\([a-zA-Z]+\))*',w['text'])]
  if not ls:continue
  transitions=[]
  for w in sorted(ls,key=lambda w:w['top']):
   n=int(re.match(r'\d+',w['text'])[0])
   if not transitions or transitions[-1][0]!=n:
    edges=[g['top'] for g in p['lines'] if g['width']>430 and w['top']-12<g['top']<w['top']]
    transitions.append((n,min(edges) if edges else w['top']-7.5))
  copyright_page=any(w['text']=='Copyright' and w['top']>600 for w in p['words'])
  for j,(n,top) in enumerate(transitions):out.setdefault(n,[]).append(reg('answerBooklet',pi,top-.5,transitions[j+1][1]+.4 if j+1<len(transitions) else (590 if copyright_page else 770),50,550))
 return out
def ms_regions(ps,start):
 out={};current=None
 for pi in range(start,len(ps)+1):
  p=ps[pi-1]
  if p['width']<800:continue
  appendix=[w['top'] for w in p['words'] if w['text']=='APPENDIX']
  limit=min(appendix)-8 if appendix else 530
  ws=[w for w in p['words'] if 55<w['top']<limit and 40<w['x0']<810]
  if not ws or (appendix and limit<100):continue
  nums=[w for w in ws if 56<w['x0']<73 and w['top']>75 and re.fullmatch(r'[1-9]',w['text'])]
  transitions=[]
  for w in sorted(nums,key=lambda w:w['top']):
   n=int(w['text'])
   if not transitions or transitions[-1][0]!=n:
    candidates=[w['top']-20+j*.01 for j in range(2400)]
    candidates=[v for v in candidates if not any(a['top']-.01<v<a['bottom']+.01 for a in ws)]
    assert candidates,(pi,n)
    transitions.append((n,min(candidates,key=lambda v:abs(v-(w['top']-4)))))
  if not transitions:
   assert current is not None;transitions=[(current,min(w['top'] for w in ws)-3)]
  elif current and current!=transitions[0][0] and any(w['top']>70 and w['top']<transitions[0][1]-.1 and w['text'] not in ['Question','Answer','Marks','Mark','AO','AOs','Guidance'] for w in ws):transitions.insert(0,(current,min(w['top'] for w in ws)-3))
  table_bottom=max([w['bottom']+3 for w in ws]+[g['bottom']+.5 for g in p['rects'] if 55<g['bottom']<min(limit,535)])
  for j,(n,top) in enumerate(transitions):
   if j==0:top=min(top,min(w['top'] for w in ws)-3)
   out.setdefault(n,[]).append(reg('markScheme',pi,top,transitions[j+1][1] if j+1<len(transitions) else table_bottom,40,805))
  current=transitions[-1][0]
 return out
papers=[]
for year in range(2019,2025):
 ps={k:json.loads((CACHE/f'{year}-{k}.json').read_text()) for k in ['question','answerBooklet','markScheme']}
 qp=qp_regions(ps['question'],year);ab=ab_regions(ps['answerBooklet']);ms=ms_regions(ps['markScheme'],ms_start[year])
 assert set(qp)==set(ab)==set(ms)==set(range(1,len(labels[year])+1)),(year,qp.keys(),ab.keys(),ms.keys())
 sources={r['kind']:r['file'] for r in inventory['resources'] if r['year']==year}
 paper=dict(paperCode='Y434/01',examYear=year,series={2020:'November',2021:'Autumn'}.get(year,'June'),examDate=dates[year],sources=sources,sourceHashes={k:sha((ROOT/f).read_bytes()) for k,f in sources.items()},questions=[])
 for n,(topic,sub,subs,reason) in enumerate(labels[year],1):
  compact=qp[n];observed=sum(int(m) for r in compact for w in ps['question'][r['page']-1]['words'] if r['top']<=w['top']<r['bottom'] for m in re.findall(r'\[(\d+)\]',w['text']))
  assert observed==expected_marks[year][n-1],(year,n,observed,expected_marks[year][n-1])
  # Essential blank response tables occur only in the official separate booklet.
  essential={(2019,3):reg('answerBooklet',4,69,354,96,407),(2019,6):reg('answerBooklet',9,160,383,96,544),(2020,5):reg('answerBooklet',8,72,495,120,538),(2021,2):reg('answerBooklet',3,78,295,102,424),(2022,7):reg('answerBooklet',10,296,512,163,504)}
  compact=compact+([essential[(year,n)]] if (year,n) in essential else [])
  tags=[sub]+subs;routes=[topic]
  # Explicit assessed cross-topic routes, using the approved shared hierarchy.
  for t,skills in taxonomy['topics'].items():
   if t not in routes and any(s in skills and s!='Method comparison' for s in tags):routes.append(t)
  if topic!=P and 'Model limitations' in tags and P in routes:routes.remove(P)
  ident=f"ocr-y434-01-{year}-{paper['series'].lower()}-q{n}";slug=re.sub('[^a-z0-9]+','-',topic.lower()).strip('-');branch='a-level-further-maths/year-2/numerical-methods/'+slug
  r=dict(id=ident,qualification='A-Level Further Maths',yearGroup='Year 2',component='Numerical Methods',examBoard='OCR',qualificationName='A Level Further Mathematics B (MEI)',paper='P1',paperNumber=1,paperCode='Y434/01',paperName='Numerical Methods',examYear=year,series=paper['series'],examDate=dates[year],question=str(n),marks=observed,topic=topic,topics=routes,subtopic=sub,subtopics=tags,questionFile=f'exams/questions/{branch}/{ident}.pdf',workingQuestionFile=f'exams/questions/{branch}/working-space/{ident}.pdf',answerFile=f'exams/answers/{branch}/{ident}.pdf',sourceFile=sources['question'],sourcePages=sorted({x['page'] for x in compact if x['source']=='question'}),answerBookletFile=sources['answerBooklet'],answerBookletPages=sorted({x['page'] for x in ab[n]}),answerSourceFile=sources['markScheme'],answerSourcePages=sorted({x['page'] for x in ms[n]}))
  paper['questions'].append(dict(record=r,classificationReason=reason,compact=group(compact),working=group(qp[n]+ab[n]),answers=group(ms[n])))
 assert sum(q['record']['marks'] for q in paper['questions'])==60
 papers.append(paper)
plan=dict(reviewedOn='2026-12-03',baselineCommit=pilot['baselineCommit'],baselineCount=3065,baselineSHA256=pilot['baselineSHA256'],taxonomyFile='tools/exams/numerical-methods-taxonomy.json',papers=papers)
target=ROOT/'tools/exams/further-y2-nm-bank-plan.json'
if target.exists():
 old={q['record']['id']:q for p in read('tools/exams/further-y2-nm-bank-plan.json')['papers'] for q in p['questions']}
 for p in papers:
  for q in p['questions']:
   for k,v in old.get(q['record']['id'],{}).items():
    if k.endswith(('SHA256','PageCount')):
     mode=k.removesuffix('SHA256').removesuffix('PageCount')
     if q.get(mode)==old[q['record']['id']].get(mode):q[k]=v
target.write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print('43 reviewed additions / 360 marks. Approved 2025 pilot unchanged; new assessed supporting skill: Sigma notation.')
