"""Reviewed, question-by-question Y414 classification and source-region manifest.

Original vector content is retained. The sole authorised correction is 2018 Q3.
"""
import copy, hashlib, json, pathlib, re
ROOT=pathlib.Path(__file__).resolve().parents[2]
CACHE=ROOT/'tmp/pdfs/further-y1-nm'
read=lambda f:json.loads((ROOT/f).read_text(encoding='utf8'))
sha=lambda b:hashlib.sha256(b).hexdigest()
inventory=read('exams/reports/further-y1-nm-resource-audit-2026-12-01.json')
pilot=read('tools/exams/further-y1-nm-june-2025-plan.json')
rename={'Convergence of iterations':'Convergence','Loss of significant figures':'Loss of significance','Fixed point iteration':'Fixed-point iteration'}
taxonomy={k:[rename.get(s,s) for s in v] for k,v in pilot['taxonomy'].items()}
taxonomy['Use of technology']+=['Overflow']
taxonomy['Errors and accuracy']+=['Error accumulation','Average rounding error','Numerical stability']
taxonomy['Solution of equations']+=['Method comparison']
taxonomy['Numerical differentiation']+=['Method comparison']
taxonomy['Numerical integration']+=['Method comparison']
taxonomy['Interpolation']+=['Method comparison']
taxonomy={k:list(dict.fromkeys(v)) for k,v in taxonomy.items()}
# Reviewed from the question AND its official marking guidance. No keyword classifier.
# Each row is primary topic, primary subtopic, secondary skills, content/reason.
T='Use of technology';E='Errors and accuracy';S='Solution of equations';D='Numerical differentiation';I='Numerical integration';P='Interpolation'
labels={
2018:[
(E,'Bounds',['Rounding','Error propagation','Numerical stability'],'Bound numerator and denominator of a gradient; explain instability from nearly equal abscissae.'),
(I,"Simpson's rule",['Rounding','Justifying accuracy'],'Apply Simpson to logarithm values; limited input precision prevents a six-decimal guarantee.'),
(D,'Extrapolation to the limit',['Forward difference differentiation','Absolute cell references','Justifying accuracy','Linear approximation'],'Identify forward differences, explain fixed column, extrapolate derivative and estimate a nearby function value.'),
(S,'Fixed-point iteration',['Convergence','Divergence','Relaxation','Justifying accuracy'],'Derive and use fixed-point iteration; compare local convergence at two roots and apply both signs of relaxation.'),
(P,'Lagrange interpolation',["Newton's forward difference interpolation",'Difference tables','Polynomial extrapolation','Model limitations'],'Construct quadratic and cubic share-price models; test fit, constant third differences and long-run limitations.'),
(S,'False position method',['Spreadsheet formulae','Order of convergence','Convergence','Justifying accuracy'],'Explain sign-retaining spreadsheet algorithm, root precision and first-versus-second-order ratio analysis.'),
(I,"Simpson's rule",['Midpoint rule','Trapezium rule','Spreadsheet formulae','Extrapolation to the limit','Order of numerical methods','Justifying accuracy','Method comparison'],'Use linked quadrature estimates, explain bias and relative accuracy, extrapolate Simpson estimates.')],
2019:[
(S,'Bisection method',['Newton-Raphson method','Absolute error','Spreadsheet formulae','Order of convergence','Convergence'],'Bisection fails at repeated root; bracket the other root and error; analyse atypical first-order Newton convergence.'),
(D,'Central difference differentiation',['Absolute error','Linear approximation','Justifying accuracy'],'Calculate function error, infer derivative, compute three central differences and justify precision.'),
(E,'Average rounding error',['Rounding','Chopping','Error accumulation','Model limitations'],'Compare rounding with chopping interest, estimate expected total saving and assess reliability for larger samples.'),
(I,"Simpson's rule",['Midpoint rule','Trapezium rule','Limits','Justifying accuracy'],'Assume limiting endpoint value, complete linked quadrature table and justify integral precision.'),
(T,'Spreadsheet precision',['Loss of significance','Overflow','Standard form','Numerical stability'],'Distinguish display and stored precision, cancellation and numerical overflow in large-power calculations.'),
(S,'Secant method',['Spreadsheet formulae','Order of convergence','Convergence','Justifying accuracy'],'Identify secant algorithm from cells, verify root by sign change and infer order between one and two.'),
(P,"Newton's forward difference interpolation",['Difference tables'],'Use constant third differences to construct cubic polynomial.'),
(I,'Extrapolation to the limit',['Trapezium rule',"Simpson's rule",'Spreadsheet formulae','Justifying accuracy'],'Extrapolate two quadrature sequences using observed nonstandard ratios rather than assuming textbook orders.')],
2020:[
(D,'Central difference differentiation',['Forward difference differentiation','Order of numerical methods','Standard form','Justifying accuracy'],'Compute and illustrate finite differences; interpret quarter-ratio as second-order accuracy.'),
(E,'Relative error',['Rounding','Error propagation'],'Compare propagated relative errors for exp(x squared) and exp(x) squared; explain dependence on order of operations.'),
(P,'Lagrange interpolation',['Bounds','Rounding','Error propagation'],'Construct quadratic then bound leading coefficient from rounded ordinates.'),
(E,'Bounds',['Rounding','Chopping','Error accumulation','Average rounding error','Model limitations'],'Bound totals under rounding and chopping and use expected error to choose a budgeting model.'),
(I,"Simpson's rule",['Trapezium rule','Spreadsheet formulae','Spreadsheet precision','Justifying accuracy'],'Translate spreadsheet integral, form Simpson estimates and distinguish stored from displayed input precision.'),
(S,'Fixed-point iteration',['Staircase diagrams','Convergence','Divergence','Extrapolation to the limit','Justifying accuracy'],'Derive cube-root iteration, draw staircase, explain unstable middle root and extrapolate convergent iterates.'),
(S,'Secant method',['Numerical stability','Justifying accuracy'],'Apply secant, explain sensitivity near small denominator and verify attainable root precision.')],
2021:[
(P,'Lagrange interpolation',["Newton's forward difference interpolation",'Method comparison'],'Construct quadratic and explain why unequal spacing prevents Newton forward interpolation.'),
(E,'Bounds',['Rounding','Error propagation','Numerical stability'],'Bound reciprocal divided differences; explain large sensitivity and order-of-operations effect.'),
(D,'Forward difference differentiation',['Central difference differentiation','Order of numerical methods','Method comparison'],'Compute forward differences, explain unavailable central data and compare method orders.'),
(S,'Newton-Raphson method',['False position method','Order of convergence','Convergence','Domains of functions','Spreadsheet formulae','Justifying accuracy'],'Illustrate Newton tangent, verify root, explain invalid logarithm/square root, and execute false-position algorithm.'),
(I,'Extrapolation to the limit',["Simpson's rule",'Midpoint rule','Trapezium rule','Justifying accuracy'],'Complete related quadrature estimates and differences, then extrapolate integral with justified precision.'),
(E,'Relative error',['Error propagation','Spreadsheet formulae','Absolute cell references','Standard form','Model limitations'],'Model relative error of powers and roots, test fit, explain fixed reference and limits of linear error model.'),
(S,'Fixed-point iteration',['Central difference differentiation','Convergence','Order of convergence','Relaxation','Spreadsheet formulae','Justifying accuracy'],'Estimate derivative to test stability, analyse first-order ratios, then accelerate with relaxation.')],
2022:[
(E,'Error propagation',['Relative error','Chopping','Bounds','Numerical stability','Simultaneous equations'],'Find coefficient errors and solution bounds for nearly parallel simultaneous equations.'),
(D,'Central difference differentiation',['Justifying accuracy','Linear approximation','Error propagation'],'Compute two derivatives, justify precision and estimate nearby function error.'),
(I,"Simpson's rule",['Trapezium rule','Justifying accuracy'],'Derive Simpson values from trapezia, justify precision and infer concavity from increasing approximations.'),
(S,'False position method',['Newton-Raphson method','Spreadsheet formulae','Differentiation','Order of convergence','Convergence','Justifying accuracy'],'Set up false-position sheet and sign updates, derive Newton iteration and analyse its convergence.'),
(S,'Fixed-point iteration',['Convergence','Divergence','Relaxation','Overflow','Justifying accuracy'],'Explain convergence at one root and divergence/overflow at the other; stabilise with relaxation.'),
(I,'Midpoint rule',['Extrapolation to the limit','Spreadsheet precision','Justifying accuracy'],'Calculate missing midpoint values and differences, explain stored precision and extrapolate integral.'),
(P,'Lagrange interpolation',["Newton's forward difference interpolation",'Method comparison','Polynomial extrapolation','Model limitations'],'Reject unequal-spacing Newton formula, build quadratic/cubic cooling models and adapt long-term behaviour.')],
2023:[
(E,'Absolute error',['Chopping','Spreadsheet precision','Error propagation','Standard form'],'Calculate error in a chopped exponential, distinguish stored/display precision and operation-order effects.'),
(P,'Lagrange interpolation',[],'Construct quadratic interpolant through unequally spaced points.'),
(E,'Bounds',['Rounding','Error propagation','Numerical stability'],'Bound sums and differences in denominators; explain instability from nearly equal subtraction.'),
(S,'Fixed-point iteration',['Linear approximation','Error propagation','Convergence','Divergence','Relaxation','Justifying accuracy'],'Estimate function error, iterate stable root and relax unstable rearrangement for the other root.'),
(I,"Simpson's rule",['Midpoint rule','Trapezium rule','Order of numerical methods','Extrapolation to the limit','Justifying accuracy'],'Use quadrature relationships and fourth-order error to extrapolate integral.'),
(P,"Newton's forward difference interpolation",['Difference tables','Polynomial extrapolation','Model limitations'],'Construct cubic dog-mass model, test later observation and reject impossible long-term predictions.'),
(S,'Newton-Raphson method',['Differentiation','Spreadsheet formulae','Order of convergence','Convergence','Justifying accuracy'],'Derive Newton iterates and explain atypical first-order behaviour near repeated root.'),
(D,'Central difference differentiation',['Forward difference differentiation','Method comparison','Order of numerical methods','Extrapolation to the limit','Justifying accuracy'],'Compare actual derivative methods and their order, then extrapolate central-difference sequence.')],
2024:[
(P,'Difference tables',['Model limitations'],'Complete differences and reject cubic model because third differences are not constant.'),
(T,'Spreadsheet precision',['Rounding','Relative error'],'Explain stored-versus-displayed arithmetic with pi and e and compute relative rounding error.'),
(P,'Lagrange interpolation',['Polynomial extrapolation','Model limitations'],'Fit fitness-score quadratic, predict availability and explain unrealistic later model values.'),
(S,'False position method',['Newton-Raphson method','Spreadsheet formulae','Order of convergence','Convergence','Justifying accuracy','Method comparison'],'Draw false-position chords, translate/update sheet, analyse Newton ratios and compare explicit method advantages.'),
(D,'Forward difference differentiation',['Loss of significance','Numerical stability','Linear approximation','Error propagation','Justifying accuracy'],'Compute derivative table, explain why extremely small step loses accuracy, estimate nearby function error.'),
(S,'Fixed-point iteration',['Central difference differentiation','Forward difference differentiation','Method comparison','Order of numerical methods','Convergence','Divergence','Relaxation','Justifying accuracy'],'Iterate one root, compare finite-difference methods, use derivative test and relax unstable second root.'),
(I,"Simpson's rule",['Midpoint rule','Trapezium rule','Spreadsheet formulae','Order of convergence','Order of numerical methods','Extrapolation to the limit','Justifying accuracy'],'Interpret changing quadrature estimates and ratio sequence, identify nonstandard Simpson order and extrapolate.')]
}
# Explicit reviewed boundaries; all coordinates are top-origin points in ORIGINAL PDFs.
qp={
2018:[[(2,85,139)],[(2,163,323)],[(2,346,647),(3,59,165)],[(3,184,678),(4,59,180)],[(4,202,787),(5,59,192)],[(5,199,702),(6,59,465)],[(6,487,766),(7,59,541)]],
2019:[[(2,85,746),(3,59,787),(4,59,175)],[(4,196,354)],[(4,379,747)],[(5,59,759),(6,59,333)],[(7,59,780)],[(8,59,775)],[(9,59,277)],[(10,59,712)]],
2020:[[(2,85,577),(3,59,426)],[(4,59,538),(5,59,307)],[(5,331,604)],[(6,59,562)],[(7,59,727)],[(8,59,784),(9,59,646)],[(10,59,575)]],
2021:[[(2,85,304)],[(2,328,574)],[(3,59,235)],[(4,59,718),(5,59,769)],[(6,59,484)],[(8,59,688),(9,59,457)],[(10,59,709)]],
2022:[[(2,85,286)],[(2,323,496)],[(3,59,361)],[(4,59,727),(5,59,700)],[(6,59,790)],[(7,59,550)],[(8,59,565)]],
2023:[[(2,59,388)],[(2,427,604)],[(3,59,244)],[(3,280,556)],[(4,59,379)],[(5,59,640)],[(6,59,748)],[(7,59,502)]],
2024:[[(2,59,436)],[(2,484,790)],[(3,59,457)],[(4,59,755),(5,72,700)],[(6,59,589)],[(7,59,589)],[(8,59,637)]]}
expected_marks={2018:[4,4,8,11,13,8,12],2019:[8,8,6,5,8,6,7,12],2020:[9,8,7,8,11,11,6],2021:[5,6,5,13,10,9,12],2022:[7,6,5,12,7,10,13],2023:[6,4,5,9,9,9,9,9],2024:[3,5,8,11,10,11,12]}
ms_starts={2018:7,2019:6,2020:7,2021:7,2022:7,2023:12,2024:10}
dates={2018:'2018-05-22',2019:'2019-05-20',2020:'2020-10-22',2021:'2021-10-21',2022:'2022-06-17',2023:'2023-06-16',2024:'2024-06-14'}
def reg(kind,p,top,bottom,left=44,right=557):return dict(source=kind,page=p,left=left,right=right,top=round(top,3),bottom=round(bottom,3))
def group(parts):
 out=[]
 for r in parts:
  if not out or sum(x['bottom']-x['top']+6 for x in out[-1])+r['bottom']-r['top']>710:out.append([])
  out[-1].append(r)
 return out
def ab_regions(ps):
 out={};current=None
 for pi,p in enumerate(ps,1):
  if pi==1:continue
  ls=[w for w in p['words'] if 50<=w['x0']<93 and 60<w['top']<775 and re.fullmatch(r'\d+(?:\([a-zA-Z]+\))*',w['text'])]
  if not ls:continue
  transitions=[]
  for w in sorted(ls,key=lambda w:w['top']):
   n=int(re.match(r'\d+',w['text'])[0])
   if not transitions or transitions[-1][0]!=n:
    # Box borders precede their labels by ~7 points. Use actual original border.
    edges=[g['top'] for g in p['lines'] if g['width']>430 and w['top']-12<g['top']<w['top']]
    transitions.append((n,min(edges) if edges else w['top']-7.5))
  for j,(n,top) in enumerate(transitions):
   bottom=transitions[j+1][1]+.4 if j+1<len(transitions) else (654 if pi==12 else 770)
   out.setdefault(n,[]).append(reg('answerBooklet',pi,top-.5,bottom,50,550))
 return out
def ms_regions(ps,start):
 out={};current=None
 for pi in range(start,len(ps)+1):
  p=ps[pi-1]
  if p['width']<800:continue
  if any(w['text']=='APPENDIX' for w in p['words']):continue
  ws=[w for w in p['words'] if 55<w['top']<530 and 40<w['x0']<810]
  if not ws:continue
  # Ignore general front matter; preserve table header and every continuation row.
  nums=[w for w in ws if 56<w['x0']<73 and w['top']>75 and re.fullmatch(r'[1-9]',w['text'])]
  transitions=[]
  for w in sorted(nums,key=lambda w:w['top']):
   n=int(w['text'])
   if not transitions or transitions[-1][0]!=n:
    # Some official table rules intersect text glyph extents. Cut in the actual
    # clear inter-row gap, never through a subtotal or mathematical descender.
    candidates=[w['top']-20+j*.01 for j in range(2400)]
    candidates=[v for v in candidates if not any(a['top']-.01<v<a['bottom']+.01 for a in ws)]
    assert candidates,(pi,n)
    boundary=min(candidates,key=lambda v:abs(v-(w['top']-4)))
    transitions.append((n,boundary))
  if not transitions:
   assert current is not None
   transitions=[(current,min(w['top'] for w in ws)-3)]
  elif current and current!=transitions[0][0] and any(w['top']>70 and w['top']<transitions[0][1]-.1 and w['text'] not in ['Question','Answer','Marks','Mark','AO','AOs','Guidance'] for w in ws):
   transitions.insert(0,(current,min(w['top'] for w in ws)-3))
  # Complete table area, including images/diagrams and last guidance row.
  table_bottom=max([w['bottom']+3 for w in ws]+[g['bottom'] for g in p['rects'] if 55<g['bottom']<535])
  for j,(n,top) in enumerate(transitions):
   if j==0:top=min(top,min(w['top'] for w in ws)-3)
   bottom=transitions[j+1][1] if j+1<len(transitions) else table_bottom
   out.setdefault(n,[]).append(reg('markScheme',pi,top,bottom,40,805))
  current=transitions[-1][0]
 return out
papers=[]
for year in range(2018,2025):
 ps={k:json.loads((CACHE/f'{year}-{k}.json').read_text()) for k in ['question','answerBooklet','markScheme']}
 ab=ab_regions(ps['answerBooklet']);ms=ms_regions(ps['markScheme'],ms_starts[year])
 if year==2021:
  # Original row border separates Q6(g)'s subtotal from Q7(a). One math-font
  # denominator has misleading text extents; the rendered ink is above the rule.
  for r in ms[6]:
   if r['page']==12:r['bottom']=257.76
  for r in ms[7]:
   if r['page']==12:r['top']=257.76
 assert set(ab)==set(ms)==set(range(1,len(labels[year])+1)),(year,ab.keys(),ms.keys())
 sources={r['kind']:r['file'] for r in inventory['resources'] if r['year']==year}
 paper=dict(paperCode='Y414/01',examYear=year,series={2020:'November',2021:'Autumn'}.get(year,'June'),examDate=dates[year],sources=sources,sourceHashes={k:sha((ROOT/f).read_bytes()) for k,f in sources.items()},questions=[])
 for n,(topic,sub,subs,reason) in enumerate(labels[year],1):
  compact=[];observed=0
  for pi,top,bottom in qp[year][n-1]:
   p=ps['question'][pi-1];ws=[w for w in p['words'] if top<=w['top']<bottom]
   top=min(top,min(w['top'] for w in ws)-3);bottom=max(bottom,max(w['bottom'] for w in ws)+3)
   compact.append(reg('question',pi,top,bottom))
   observed+=sum(int(m) for w in ws for m in re.findall(r'\[(\d+)\]',w['text']))
  assert observed==expected_marks[year][n-1],(year,n,observed,expected_marks[year][n-1])
  ident=f"ocr-y414-01-{year}-{paper['series'].lower()}-q{n}";slug=re.sub('[^a-z0-9]+','-',topic.lower()).strip('-');branch='a-level-further-maths/year-1/numerical-methods/'+slug
  tags=[sub]+subs
  # Explicit shared skill routes, not arbitrary lexical matches.
  routes=[topic]
  for t,skills in taxonomy.items():
   if t not in routes and any(s in skills and s!='Method comparison' for s in tags):routes.append(t)
  if topic!=P and 'Model limitations' in tags and P in routes:routes.remove(P)
  r=dict(id=ident,qualification='A-Level Further Maths',yearGroup='Year 1',component='Numerical Methods',examBoard='OCR',qualificationName='AS Level Further Mathematics B (MEI)',paper='P1',paperNumber=1,paperCode='Y414/01',paperName='Numerical Methods',examYear=year,series=paper['series'],examDate=dates[year],question=str(n),marks=observed,topic=topic,topics=routes,subtopic=sub,subtopics=tags,questionFile=f'exams/questions/{branch}/{ident}.pdf',workingQuestionFile=f'exams/questions/{branch}/working-space/{ident}.pdf',answerFile=f'exams/answers/{branch}/{ident}.pdf',sourceFile=sources['question'],sourcePages=[x['page'] for x in compact],answerBookletFile=sources['answerBooklet'],answerBookletPages=[x['page'] for x in ab[n]],answerSourceFile=sources['markScheme'],answerSourcePages=[x['page'] for x in ms[n]])
  if year==2018 and n==3:r.update(correctionSourceFile=sources['correction'],correctionSourcePages=[1])
  working=group(compact+ab[n])
  if year==2019 and n==7:
   # The question paper supplies only x/f(x), but pupils must complete the
   # separate booklet's difference table. Keep that essential response grid.
   compact=[reg('question',9,59,198),reg('answerBooklet',8,555,755,178,465),reg('question',9,205,277)]
  paper['questions'].append(dict(record=r,classificationReason=reason,compact=group(compact),working=working,answers=group(ms[n]),officialCorrection=year==2018 and n==3))
 assert sum(q['record']['marks'] for q in paper['questions'])==60
 papers.append(paper)
# Only approved terminology changes to the pilot; do not regenerate its PDFs.
for q in pilot['questions']:
 r=q['record'];r['subtopic']=rename.get(r['subtopic'],r['subtopic']);r['subtopics']=[rename.get(s,s) for s in r['subtopics']]
pilot['taxonomy']=taxonomy
(ROOT/'tools/exams/further-y1-nm-june-2025-plan.json').write_text(json.dumps(pilot,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
plan=dict(reviewedOn='2026-12-02',baselineCount=3005,baselineSHA256=pilot['baselineSHA256'],taxonomy=taxonomy,papers=papers)
target=ROOT/'tools/exams/further-y1-nm-bank-plan.json'
if target.exists():
 old={q['record']['id']:q for p in read('tools/exams/further-y1-nm-bank-plan.json')['papers'] for q in p['questions']}
 for p in papers:
  for q in p['questions']:
   for k,v in old.get(q['record']['id'],{}).items():
    if k.endswith(('SHA256','PageCount')):
     mode=k.removesuffix('SHA256').removesuffix('PageCount')
     if q.get(mode)==old[q['record']['id']].get(mode):q[k]=v
target.write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
(ROOT/'tools/exams/numerical-methods-taxonomy.json').write_text(json.dumps(dict(qualifications=['Y414/01','Y434/01'],topics=taxonomy,supportingSkills=['Standard form','Differentiation','Simultaneous equations','Limits'],policy='Individual assessed skills only; Method comparison requires explicit comparison. No optional-solution tags.'),indent=2)+'\n')
print('Reviewed 51 additional questions / 420 marks; pilot retained, terminology standardised.')
