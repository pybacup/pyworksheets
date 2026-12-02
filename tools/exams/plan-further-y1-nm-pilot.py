"""Reviewed Y414 pilot only; 2018 Q3 is a separate, unindexed correction preview."""
import hashlib,json,pathlib,re
ROOT=pathlib.Path(__file__).resolve().parents[2];CACHE=ROOT/'tmp/pdfs/further-y1-nm'
sha=lambda b:hashlib.sha256(b).hexdigest()
inventory=json.loads((ROOT/'exams/reports/further-y1-nm-resource-audit-2026-12-01.json').read_text(encoding='utf8'))
ps={kind:json.loads((CACHE/f'2025-{kind}.json').read_text()) for kind in ['question','answerBooklet','markScheme']}
def region(source,page,top,bottom,left=44,right=557):
 p=ps[source][page-1];assert 0<=top<bottom<=p['height'] and 0<=left<right<=p['width']
 return dict(source=source,page=page,left=left,right=right,top=top,bottom=bottom)
def groups(parts):
 result=[]
 for r in parts:
  if not result or sum(p['bottom']-p['top']+6 for p in result[-1])+r['bottom']-r['top']>710:result.append([])
  result[-1].append(r)
 return result
taxonomy={
 'Use of technology':['Spreadsheet formulae','Absolute cell references','Spreadsheet precision'],
 'Errors and accuracy':['Absolute error','Relative error','Error propagation','Rounding','Chopping','Bounds','Loss of significance','Justifying accuracy','Extrapolation to the limit','Order of convergence','Order of numerical methods'],
 'Solution of equations':['Bisection method','False position method','Secant method','Fixed-point iteration','Newton-Raphson method','Relaxation','Convergence','Divergence','Staircase diagrams','Cobweb diagrams','Domains of functions'],
 'Numerical differentiation':['Forward difference differentiation','Central difference differentiation','Linear approximation'],
 'Numerical integration':['Midpoint rule','Trapezium rule',"Simpson's rule"],
 'Interpolation':['Lagrange interpolation',"Newton's forward difference interpolation",'Difference tables','Polynomial extrapolation','Model limitations']
}
# Complete subparts and the official marking allocations determine these choices.
labels={
 1:('Solution of equations','Bisection method',['Spreadsheet formulae','Justifying accuracy'],['Use of technology','Errors and accuracy']),
 2:('Interpolation','Lagrange interpolation',[],[]),
 3:('Errors and accuracy','Relative error',['Chopping','Rounding','Error propagation'],[]),
 4:('Numerical differentiation','Forward difference differentiation',['Spreadsheet precision','Justifying accuracy','Error propagation','Linear approximation'],['Use of technology','Errors and accuracy']),
 5:('Numerical integration',"Simpson's rule",['Trapezium rule','Order of numerical methods','Spreadsheet formulae','Justifying accuracy','Standard form'],['Errors and accuracy','Use of technology']),
 6:('Solution of equations','Relaxation',['Fixed-point iteration','Divergence','Convergence','Staircase diagrams','Domains of functions','Justifying accuracy'],['Errors and accuracy']),
 7:('Interpolation',"Newton's forward difference interpolation",['Difference tables','Polynomial extrapolation','Model limitations'],[]),
 8:('Numerical differentiation','Extrapolation to the limit',['Central difference differentiation','Justifying accuracy'],['Errors and accuracy']),
 9:('Solution of equations','Newton-Raphson method',['Order of convergence','Convergence','Justifying accuracy','Differentiation'],['Errors and accuracy'])
}
qp={1:(2,59,453),2:(2,512,682),3:(3,59,310),4:(4,59,654),5:(5,59,518),6:(6,59,769),7:(7,59,373),8:(7,419,762),9:(8,59,507)}
ab={1:[(2,63,770)],2:[(3,63,770)],3:[(4,63,474.1)],4:[(4,473.09,770),(5,63,428.73)],5:[(5,427.73,770),(6,63,269.99)],6:[(6,268.99,770),(7,63,770)],7:[(8,63,770),(9,63,179.28)],8:[(9,178.28,770)],9:[(10,63,770),(11,63,315.35)]}
ms={1:[12],2:[13],3:[14],4:[15],5:[16,17],6:[18,19],7:[20,21],8:[22],9:[23,24]}
marks=[5,4,5,8,7,6,10,7,8]
sources={r['kind']:r['file'] for r in inventory['resources'] if r['year']==2025}
all_records=json.loads((ROOT/'exams/data/exam-index.json').read_text(encoding='utf8'));baseline=[q for q in all_records if q.get('paperCode')!='Y414/01'];assert len(baseline)==3005
plan=dict(reviewedOn='2026-12-01',paperCode='Y414/01',examYear=2025,series='June',examDate='2025-06-06',baselineCount=3005,baselineSHA256=sha(json.dumps(baseline,ensure_ascii=False,separators=(',',':')).encode()),sources=sources,sourceHashes={k:sha((ROOT/f).read_bytes()) for k,f in sources.items()},taxonomy=taxonomy,specification='https://www.ocr.org.uk/Images/308764-specification-accredited-as-level-gce-further-mathematics-b-mei-h635.pdf',questions=[])
slug=lambda s:re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
for n in range(1,10):
 compact=[region('question',*qp[n])]
 # Include the full glyph height (and math descenders), not only line tops.
 for r in compact:
  ws=[w for w in ps['question'][r['page']-1]['words'] if w['bottom']>r['top'] and w['top']<r['bottom']]
  r['top']=round(min(r['top'],min(w['top'] for w in ws)-3),3)
  r['bottom']=round(max(r['bottom'],max(w['bottom'] for w in ws)+3),3)
 working=[region('answerBooklet',*p,left=50,right=550) for p in ab[n]];answers=[]
 for pi in ms[n]:
  p=ps['markScheme'][pi-1];ws=[w for w in p['words'] if 50<w['top']<520 and w['x0']>40]
  hi=max(w['bottom'] for w in ws)+4
  # Retain original final table border where it lies just below the final text.
  edges=[g['bottom'] for g in p['rects'] if g['top']>hi-4 and hi-4<g['bottom']<hi+8]
  hi=max([hi]+edges)
  # Table headers start lower on some source pages (notably Q9(a)); remove that margin.
  table_top=min(g['top'] for g in p['rects'] if g['top']>50 and g['x0']>40)-1
  answers.append(region('markScheme',pi,round(table_top,3),round(hi,3),40,779))
 observed=sum(int(m) for r in compact for w in ps['question'][r['page']-1]['words'] if r['top']<=w['top']<r['bottom'] for m in re.findall(r'\[(\d+)\]',w['text']));assert observed==marks[n-1],(n,observed)
 topic,sub,subs,topics=labels[n];ident=f'ocr-y414-01-2025-june-q{n}';branch=f'a-level-further-maths/year-1/numerical-methods/{slug(topic)}'
 r=dict(id=ident,qualification='A-Level Further Maths',yearGroup='Year 1',component='Numerical Methods',examBoard='OCR',qualificationName='AS Level Further Mathematics B (MEI)',paper='P1',paperNumber=1,paperCode='Y414/01',paperName='Numerical Methods',examYear=2025,series='June',examDate='2025-06-06',question=str(n),marks=marks[n-1],topic=topic,topics=[topic]+topics,subtopic=sub,subtopics=[sub]+subs,questionFile=f'exams/questions/{branch}/{ident}.pdf',workingQuestionFile=f'exams/questions/{branch}/working-space/{ident}.pdf',answerFile=f'exams/answers/{branch}/{ident}.pdf',sourceFile=sources['question'],sourcePages=[qp[n][0]],answerBookletFile=sources['answerBooklet'],answerBookletPages=[p[0] for p in ab[n]],answerSourceFile=sources['markScheme'],answerSourcePages=ms[n])
 plan['questions'].append(dict(record=r,compact=groups(compact),working=groups(compact+working),answers=groups(answers)))
# The exception is previewed, never added to the public index before bulk approval.
correction_sources={r['kind']:r['file'] for r in inventory['resources'] if r['year']==2018}
plan['correctionPreview']=dict(indexed=False,id='ocr-y414-01-2018-june-q3',marks=8,sources=correction_sources,sourceHashes={k:sha((ROOT/f).read_bytes()) for k,f in correction_sources.items()},sourcePages=[2,3],answerBookletPages=[3,4],answerSourcePages=[8],correctionSourceFile=correction_sources['correction'],correctionSourcePages=[1],correction=dict(question=3,figure='Fig. 3',cell='D6',page=2,oldValue='-1.14279594',newValue='-0.14279594',oldNumberBytes='312e3134323739353934',newNumberBytes='302e3134323739353934',numberBoundingBox=[267.8,450.8,320.5,461.1],operation='Replace the one numeric PDF text operand; preserve its original minus glyph, font, position and all other content.'),compact=[[dict(source='question',page=2,left=44,right=557,top=346,bottom=647),dict(source='question',page=3,left=44,right=557,top=59,bottom=165)]],working=[[dict(source='question',page=2,left=44,right=557,top=346,bottom=647),dict(source='question',page=3,left=44,right=557,top=59,bottom=165)],[dict(source='answerBooklet',page=3,left=50,right=550,top=223.64,bottom=770)],[dict(source='answerBooklet',page=4,left=50,right=550,top=63,bottom=179.28)]],answers=[[dict(source='markScheme',page=8,left=40,right=803,top=60,bottom=383)]])
target=ROOT/'tools/exams/further-y1-nm-june-2025-plan.json'
if target.exists():
 old=json.loads(target.read_text());
 for item in plan['questions']:
  prior=next((q for q in old['questions'] if q['record']['id']==item['record']['id']),{})
  for mode in ['compact','working','answers']:
   if mode+'SHA256' in prior:item[mode+'SHA256']=prior[mode+'SHA256']
target.write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print('9 questions /',sum(marks),'marks; correction preview unindexed; baseline 3005 intact.')
