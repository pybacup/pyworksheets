"""Reviewed extraction plan for the six remaining supplied Y420 Core Pure papers."""
import collections,hashlib,importlib.util,json,pathlib,re,subprocess
ROOT=pathlib.Path(__file__).resolve().parents[2];CACHE=ROOT/'tmp/pdfs/further-y2-bank'
spec=importlib.util.spec_from_file_location('labels',ROOT/'tools/exams/further-y2-classifications.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
sha=lambda b:hashlib.sha256(b).hexdigest()
pilot=json.loads((ROOT/'tools/exams/further-y2-june-2025-y420-01-plan.json').read_text())
inv=json.loads((ROOT/'exams/reports/further-y2-resource-inventory-2026-11-29.json').read_text())
old=json.loads(subprocess.check_output(['git','show','HEAD:exams/data/exam-index.json'],cwd=ROOT))
assert len(old)==2889
plan=dict(baselineCount=2889,baselineSHA256=sha(json.dumps(old,ensure_ascii=False,separators=(',',':')).encode()),taxonomy=pilot['taxonomy'],papers=[])
dates={2019:'2019-06-03',2020:'2020-10-05',2021:'2021-10-04',2022:'2022-05-25',2023:'2023-05-25',2024:'2024-05-22'}
def groups(parts):
 out=[]
 for r in parts:
  if not out or sum(p['bottom']-p['top']+6 for p in out[-1])+r['bottom']-r['top']>710:out.append([])
  out[-1].append(r)
 return out
def region(source,page,top,bottom,left=44,right=551):
 p=ps[source][page-1];assert 0<=top<bottom<=p['height'] and 0<=left<right<=p['width'],(year,source,page,top,bottom)
 return dict(source=source,page=page,left=left,right=right,top=round(top,3),bottom=round(bottom,3))
def rows(p):
 result=[]
 for w in p['words']:
  if result and abs(result[-1][0]-w['top'])<2:result[-1][1].append(w)
  else:result.append((w['top'],[w]))
 return result
for year in range(2019,2025):
 series={2020:'November',2021:'Autumn'}.get(year,'June');slug=series.lower()
 ps={k:json.loads((CACHE/f'{year}-{k}.json').read_text()) for k in ['question','answerBooklet','markScheme']}
 starts=[]
 for pi,p in enumerate(ps['question'],1):
  if pi==1:continue
  for w in p['words']:
   if w['text']==str(len(starts)+1) and 47<w['x0']<55 and 50<w['top']<790:
    starts.append(dict(n=len(starts)+1,page=pi,top=w['top']-19))
 assert len(starts)==len(m.LABELS[year]),(year,starts)
 qp={s['n']:[] for s in starts};marks={}
 for i,s in enumerate(starts):
  nxt=starts[i+1] if i+1<len(starts) else None
  for pi in range(s['page'],(nxt['page'] if nxt else s['page'])+1):
   p=ps['question'][pi-1];lo=max(50,s['top']) if pi==s['page'] else 50;hi=nxt['top'] if nxt and pi==nxt['page'] else 798
   headings=[w['bottom']+5 for w in p['words'] if w['text'] in ['Section','Answer'] and w['top']<110]
   if headings:lo=max(lo,max(headings))
   ends=[w['top']-4 for w in p['words'] if w['text']=='END' and w['top']>lo];hi=min([hi]+ends)
   # Section labels/instructions sit outside question content.
   sec=[w['top'] for w in p['words'] if w['text']=='Section']
   ws=[w for w in p['words'] if w['x0']>=44 and w['x1']<=552 and lo<=w['top']<hi and not any(abs(w['top']-t)<4 for t in sec) and w['text']!='Answer' and not(w['top']>790 and w['text'] in ['Turn','over'])]
   if not ws:continue
   # Tight outer bounding box retains internal diagrams and original mathematical layout.
   bottom=min(hi,max(w['bottom'] for w in ws)+5)
   qp[s['n']].append(region('question',pi,lo,bottom))
  marks[s['n']]=sum(int(t) for r in qp[s['n']] for w in ps['question'][r['page']-1]['words'] if r['top']<=w['top']<r['bottom'] for t in re.findall(r'\[(\d+)\]',w['text']))
 assert sum(marks.values())==144,(year,marks,sum(marks.values()))
 ab={n:[] for n in qp}
 for pi,p in enumerate(ps['answerBooklet'],1):
  if pi==1:continue
  anchors=[]
  for w in p['words']:
   mt=re.fullmatch(r'(\d{1,2})(?:\([a-zivx]+\))*',w['text'])
   if mt and int(mt[1]) in ab and 49<w['x0']<96 and 65<w['top']<760:
    n=int(mt[1])
    if not anchors or anchors[-1][0]!=n:anchors.append((n,w['top']-8))
  for i,(n,top) in enumerate(anchors):
   hi=anchors[i+1][1] if i+1<len(anchors) else 770
   if year==2019 and pi==7:
    if n==6:hi=428.06
    if n==7:top=427.06 # Shared response-box rule is at y=427.56.
   ab[n].append(region('answerBooklet',pi,top,hi))
 assert all(ab.values()),(year,ab)
 # Official mark-scheme tables: identify question-column row boundaries, carrying
 # headerless alternative/continuation pages forward to their preceding question.
 ans={n:[] for n in qp};owner=None;first=None
 for pi,p in enumerate(ps['markScheme'],1):
  if p['width']<p['height']:continue
  anchors=[]
  for w in p['words']:
   if re.fullmatch(r'\d{1,2}',w['text']) and 50<w['x0']<85 and 60<w['top']<p['height']-65 and int(w['text']) in qp:
    n=int(w['text'])
    if not anchors or anchors[-1][0]!=n:anchors.append((n,w['top']))
  if owner is None:
   if not anchors or anchors[0][0]!=1:continue
   first=pi
  # Headers differ between years; preserve the table heading but remove page furniture.
  header=[w['top']-4 for w in p['words'] if w['text']=='Question' and 40<w['top']<100]
  top=min(header) if header else 52
  hi=p['height']-65
  foot=[w['top']-3 for w in p['words'] if w['text'].isdigit() and p['width']*.44<w['x0']<p['width']*.56 and w['top']>p['height']-85]
  if foot:hi=min(hi,min(foot))
  splits=[]
  for n,y in anchors:
   if not splits and n==owner:continue
   # Use the table rule immediately above the new row, preserving fractions and superscripts.
   lines=[g['top'] for g in p['lines'] if abs(g['bottom']-g['top'])<1 and g['x1']-g['x0']>600 and y-35<g['top']<=y+1]
   intervals=[]
   for w in sorted((w for w in p['words'] if w['text'].replace('\u200b','').strip() and 40<=w['x0'] and w['x1']<=803 and top<=w['top']<hi),key=lambda w:w['top']):
    if intervals and w['top']<=intervals[-1][1]+.15:intervals[-1][1]=max(intervals[-1][1],w['bottom'])
    else:intervals.append([w['top'],w['bottom']])
   cluster=next(i for i,(a,b) in enumerate(intervals) if a-.01<=y<=b+.01)
   cut=(intervals[cluster][0]+intervals[cluster-1][1])/2 if cluster else top
   if lines:cut=max(lines)
   splits.append((n,cut))
  if splits and splits[0][1]<top+45:
   owner=splits.pop(0)[0]
  assert owner is not None,(year,pi,anchors)
  if year==2021 and pi==21:
   owner=16;splits=[] # 'Alternative method' precedes Q16(a)'s row number.
  if year==2024 and pi>=36:
   owner=7 if pi==36 else 10;splits=[] # Question-specific official appendix exemplars.
  segments=[(owner,top)]+splits
  def column_cut(x0,x1,y):
   intervals=[]
   for w in sorted((w for w in p['words'] if w['text'].replace('\u200b','').strip() and x0<=w['x0'] and w['x1']<=x1 and top<=w['top']<hi),key=lambda w:w['top']):
    if intervals and w['top']<=intervals[-1][1]+.15:intervals[-1][1]=max(intervals[-1][1],w['bottom'])
    else:intervals.append([w['top'],w['bottom']])
   cluster=next((i for i,(a,b) in enumerate(intervals) if a-.01<=y<=b+.01),None)
   if cluster is None:return y-.2
   before=intervals[cluster-1][1] if cluster else top
   return max(y-12,(before+intervals[cluster][0])/2)
  for i,(n,lo) in enumerate(segments):
   end=segments[i+1][1] if i+1<len(segments) else hi
   ws=[w for w in p['words'] if 40<=w['x0'] and w['x1']<=803 and lo<=w['top']<end]
   gs=[g for g in p['lines']+p['rects']+p['curves']+p['images'] if g['x0']>=40 and g['x1']<=803 and g['top']>=lo and g['bottom']<=end]
   if ws:
    bottom=min(end,max([w['bottom'] for w in ws]+[g['bottom'] for g in gs])+3)
    r=region('markScheme',pi,lo,bottom,40,802)
    if len(segments)>1:
     # Adjacent rows can overlap vertically in DIFFERENT columns (e.g. an
     # old fraction's denominator and the next row's superscript). A single
     # horizontal cut would clip or misattribute content. Mask each official
     # table column independently and preserve its original x/y position.
     edges={2019:[40,148,386,438,486,802],2020:[40,148,386,442,490,802],2021:[40,150,402,450,490,802],2022:[40,150,402,450,490,802]}[year]
     pieces=[]
     for x0,x1 in zip(edges,edges[1:]):
      a=top if i==0 else column_cut(x0,x1,next(y for q,y in anchors if q==n))
      b=hi if i+1==len(segments) else column_cut(x0,x1,next(y for q,y in anchors if q==segments[i+1][0]))
      assert a<b,(year,pi,n,x0,a,b)
      pieces.append(dict(left=x0,right=x1,top=round(a,3),bottom=round(b,3)))
     # The bottom-most row can be cropped after its actual complete content.
     if i+1==len(segments):
      for pc in pieces:pc['bottom']=round(min(pc['bottom'],bottom),3)
     r['top']=min(pc['top'] for pc in pieces);r['bottom']=max(pc['bottom'] for pc in pieces);r['pieces']=pieces
    ans[n].append([r])
   owner=n
 assert all(ans.values()),(year,ans)
 sources={k:f'exams/source/a-level-further-maths/year-2/pure/{folder}ocr-y420-01-{year}-{slug}{tail}.pdf' for k,(folder,tail) in {'question':('',''),'answerBooklet':('answer-booklets/','-answer-booklet'),'markScheme':('mark-schemes/','-ms')}.items()}
 paper=dict(paperCode='Y420/01',examYear=year,series=series,questionCount=len(qp),totalMarks=144,sources=sources,sourceHashes={k:sha((ROOT/v).read_bytes()) for k,v in sources.items()},questions=[])
 # The 2021 transformation task requires the original booklet grid, absent from QP.
 compact_extra={9:[region('answerBooklet',11,64,290)]} if year==2021 else {}
 for n in qp:
  topic,sub,secondary,routes=m.LABELS[year][n];assert topic in plan['taxonomy']
  if topic=='Differential Equations':secondary=list(dict.fromkeys(secondary+['Differential equations']))
  ident=f'ocr-y420-01-{year}-{slug}-q{n}';branch=f'a-level-further-maths/year-2/pure/{re.sub(r"[^a-z0-9]+","-",topic.lower()).strip("-")}'
  record=dict(id=ident,qualification='A-Level Further Maths',yearGroup='Year 2',component='Pure',tier='',examBoard='OCR',qualificationName='A Level Further Mathematics B (MEI)',paper='P1',paperNumber=1,paperCode='Y420/01',paperName='Core Pure',examYear=year,series=series,examDate=dates[year],question=str(n),marks=marks[n],topic=topic,topics=list(dict.fromkeys([topic]+routes)),subtopic=sub,subtopics=list(dict.fromkeys([sub]+secondary)),questionFile=f'exams/questions/{branch}/{ident}.pdf',workingQuestionFile=f'exams/questions/{branch}/working-space/{ident}.pdf',answerFile=f'exams/answers/{branch}/{ident}.pdf',sourceFile=sources['question'],sourcePages=sorted({r['page'] for r in qp[n]}),answerBookletFile=sources['answerBooklet'],answerBookletPages=sorted({r['page'] for r in ab[n]}),answerSourceFile=sources['markScheme'],answerSourcePages=sorted({r['page'] for g in ans[n] for r in g}))
  paper['questions'].append(dict(record=record,compact=groups(qp[n]+compact_extra.get(n,[])),working=groups(qp[n]+ab[n]),answers=ans[n]))
  record['section']='A' if n<={2019:7,2020:6,2021:6,2022:6,2023:6,2024:7}[year] else 'B'
 plan['papers'].append(paper)
 # Human-readable content review, including official guidance/alternative methods.
 text=[]
 for q in paper['questions']:
  text.append('\n### '+q['record']['id']+' / '+str(q['record']['marks'])+' marks')
  for kind,key in [('QUESTION','compact'),('OFFICIAL MARK SCHEME','answers')]:
   text.append(kind)
   for g in q[key]:
    for r in g:
     p=ps[r['source']][r['page']-1]
     for y,ws in rows(p):
      if r['top']<=y<r['bottom']:text.append(' '.join(w['text'] for w in ws if r['left']<=w['x0']<r['right']))
 (CACHE/f'{year}-review.txt').write_text('\n'.join(text),encoding='utf8')
 print(year,len(qp),marks,'AB',[(n,[r['page'] for r in rs]) for n,rs in ab.items()],'MS',[(n,sorted({r['page'] for g in rs for r in g})) for n,rs in ans.items()])
target=ROOT/'tools/exams/further-y2-bank-plan.json'
if target.exists():
 prior={q['record']['id']:q for p in json.loads(target.read_text())['papers'] for q in p['questions']}
 for p in plan['papers']:
  for q in p['questions']:
   for mode in ['compact','working','answers']:
    if mode+'SHA256' in prior.get(q['record']['id'],{}):q[mode+'SHA256']=prior[q['record']['id']][mode+'SHA256']
target.write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
