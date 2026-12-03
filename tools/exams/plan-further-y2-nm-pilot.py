"""Individually reviewed Y434 June 2025 pilot; no other paper is split/indexed."""
import hashlib,json,pathlib,re
ROOT=pathlib.Path(__file__).resolve().parents[2]; CACHE=ROOT/'tmp/pdfs/further-y2-nm'
inventory=json.loads((ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-02.json').read_text(encoding='utf8'))
ps={k:json.loads((CACHE/f'2025-{k}.json').read_text()) for k in ['question','answerBooklet','markScheme']}
sha=lambda b:hashlib.sha256(b).hexdigest()
def region(source,page,top,bottom,left=44,right=557):
 p=ps[source][page-1]; assert 0<=top<bottom<=p['height'] and 0<=left<right<=p['width']
 return dict(source=source,page=page,left=left,right=right,top=top,bottom=bottom)
def groups(parts):
 result=[]
 for r in parts:
  if not result or sum(p['bottom']-p['top']+6 for p in result[-1])+r['bottom']-r['top']>720:result.append([])
  result[-1].append(r)
 return result
labels={
 1:('Numerical differentiation','Central difference differentiation',['Forward difference differentiation'],[]),
 2:('Errors and accuracy','Bounds',['Relative error','Rounding','Chopping','Error propagation','Numerical stability'],[]),
 3:('Numerical integration',"Simpson's rule",['Midpoint rule','Trapezium rule','Justifying accuracy'],['Errors and accuracy']),
 4:('Solution of equations','Newton-Raphson method',['Differentiation','Convergence','Justifying accuracy'],['Errors and accuracy']),
 5:('Solution of equations','Secant method',['Spreadsheet formulae','Convergence','Order of convergence','Justifying accuracy'],['Use of technology','Errors and accuracy']),
 6:('Numerical integration','Extrapolation to the limit',['Midpoint rule','Order of numerical methods','Justifying accuracy'],['Errors and accuracy']),
 7:('Solution of equations','Relaxation',['Fixed-point iteration','Convergence','Divergence','Spreadsheet precision','Justifying accuracy'],['Use of technology','Errors and accuracy']),
 8:('Interpolation',"Newton's forward difference interpolation",['Lagrange interpolation','Difference tables','Polynomial extrapolation','Model limitations'],[])
}
qp={1:[(2,59,195)],2:[(2,230,450)],3:[(2,477,690)],4:[(3,59,480)],5:[(4,59,724),(5,59,418)],6:[(5,435,789)],7:[(6,59,774),(7,59,250)],8:[(8,59,760),(9,59,180)]}
ab={1:[(2,63,428.73)],2:[(2,427.73,770),(3,63,770)],3:[(4,63,770)],4:[(5,63,770),(6,63,338.02)],5:[(6,337.02,770),(7,63,519.44)],6:[(7,518.44,770),(8,63,406.05)],7:[(8,405.05,770),(9,63,770)],8:[(10,63,770),(11,63,770)]}
ms={1:[12],2:[13],3:[14],4:[15],5:[16,17],6:[18],7:[19,20],8:[21,22]}
marks=[4,6,5,7,10,7,11,10]
sources={r['kind']:r['file'] for r in inventory['resources'] if r['year']==2025}
all_records=json.loads((ROOT/'exams/data/exam-index.json').read_text(encoding='utf8')); baseline=[q for q in all_records if q.get('paperCode')!='Y434/01'];assert len(baseline)==3065
plan=dict(reviewedOn='2026-12-02',paperCode='Y434/01',examYear=2025,series='June',examDate='2025-06-18',baselineCommit=inventory['baselineCommit'],baselineCount=3065,baselineSHA256=sha(json.dumps(baseline,ensure_ascii=False,separators=(',',':')).encode()),sources=sources,sourceHashes={k:sha((ROOT/f).read_bytes()) for k,f in sources.items()},taxonomyFile='tools/exams/numerical-methods-taxonomy.json',officialCorrections=[],sourceDiscrepancies=[
 dict(question='1',part='b',source='markScheme',page=12,description='Guidance prints -0.03028/0.2, but the printed data give -0.03208/0.2. The answer-column expression and final -0.1604 are correct. Original official guidance is preserved without unofficial correction.'),
 dict(question='5',part='c',source='markScheme',page=16,description='Alternative-method numerator prints 2.262752 rather than table value 2.627252, and alternative answer 2.62726340 does not agree to 6 dp with 2.627264. The main sign-change method and first alternative value 2.6272639(9067) are consistent. All official text is preserved unchanged.')
],questions=[])
slug=lambda s:re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
for n in range(1,9):
 compact=[region('question',*r) for r in qp[n]]
 for r in compact:
  ws=[w for w in ps['question'][r['page']-1]['words'] if w['bottom']>r['top'] and w['top']<r['bottom']]
  r['top']=round(min(r['top'],min(w['top'] for w in ws)-3),3);r['bottom']=round(max(r['bottom'],max(w['bottom'] for w in ws)+3),3)
 working=[region('answerBooklet',*r,left=50,right=550) for r in ab[n]]
 answers=[]
 for pi in ms[n]:
  p=ps['markScheme'][pi-1]; rects=[r for r in p['rects'] if r['x0']>40 and r['top']>50]
  answers.append(region('markScheme',pi,round(min(r['top'] for r in rects)-1,3),round(max(r['bottom'] for r in rects)+1,3),40,803))
 observed=sum(int(m) for r in compact for w in ps['question'][r['page']-1]['words'] if r['top']<=w['top']<r['bottom'] for m in re.findall(r'\[(\d+)\]',w['text']));assert observed==marks[n-1],(n,observed)
 topic,sub,subs,topics=labels[n];ident=f'ocr-y434-01-2025-june-q{n}'; branch=f'a-level-further-maths/year-2/numerical-methods/{slug(topic)}'
 r=dict(id=ident,qualification='A-Level Further Maths',yearGroup='Year 2',component='Numerical Methods',examBoard='OCR',qualificationName='A Level Further Mathematics B (MEI)',paper='P1',paperNumber=1,paperCode='Y434/01',paperName='Numerical Methods',examYear=2025,series='June',examDate='2025-06-18',question=str(n),marks=marks[n-1],topic=topic,topics=[topic]+topics,subtopic=sub,subtopics=[sub]+subs,questionFile=f'exams/questions/{branch}/{ident}.pdf',workingQuestionFile=f'exams/questions/{branch}/working-space/{ident}.pdf',answerFile=f'exams/answers/{branch}/{ident}.pdf',sourceFile=sources['question'],sourcePages=[r[0] for r in qp[n]],answerBookletFile=sources['answerBooklet'],answerBookletPages=[r[0] for r in ab[n]],answerSourceFile=sources['markScheme'],answerSourcePages=ms[n])
 plan['questions'].append(dict(record=r,compact=groups(compact),working=groups(compact+working),answers=groups(answers)))
assert sum(marks)==60
target=ROOT/'tools/exams/further-y2-nm-june-2025-plan.json'
if target.exists():
 old=json.loads(target.read_text())
 for item in plan['questions']:
  prior=next((q for q in old['questions'] if q['record']['id']==item['record']['id']),{})
  for key,value in prior.items():
   if key.endswith('SHA256') or key.endswith('PageCount'):item[key]=value
target.write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print('8 questions / 60 marks. 3065 previous records preserved. No new subtopic labels.')
