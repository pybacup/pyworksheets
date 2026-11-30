"""Independent geometry, text ownership, marks, source and PDF integrity checks."""
import collections,hashlib,json,pathlib,re,subprocess
import pypdfium2 as pdfium
ROOT=pathlib.Path(__file__).resolve().parents[2];CACHE=ROOT/'tmp/pdfs/further-y2-bank'
plan=json.loads((ROOT/'tools/exams/further-y2-bank-plan.json').read_text());index=json.loads((ROOT/'exams/data/exam-index.json').read_text());by_id={q['id']:q for q in index}
errors=[];checked=collections.Counter();papers=[]
for paper in plan['papers']:
 year=paper['examYear'];ps={k:json.loads((CACHE/f'{year}-{k}.json').read_text()) for k in paper['sources']}
 for k,f in paper['sources'].items():
  assert hashlib.sha256((ROOT/f).read_bytes()).hexdigest()==paper['sourceHashes'][k]
  with pdfium.PdfDocument(str(ROOT/f)) as d:
   text=d[0].get_textpage().get_text_range();assert 'Y420/01' in text and str(year) in text
 for kind,mode in [('question','compact'),('answerBooklet','working'),('markScheme','answers')]:
  for pi,p in enumerate(ps[kind],1):
   regions=[(q,{**r,**pc}) for q in paper['questions'] for g in q[mode] for r in g if r['source']==kind and r['page']==pi for pc in r.get('pieces',[r])]
   if not regions:continue
   # Every content word on a used source page must belong to exactly one complete crop.
   # Ignore boilerplate outside question/answer table regions and invisible zero-width spaces.
   ends=[w['top']-3 for w in p['words'] if w['text']=='END'];hi=min([798 if kind=='question' else p['height']-65]+ends)
   heading=[w['top'] for w in p['words'] if w['text'] in ['Section','Answer'] and w['top']<110]
   for w in p['words']:
    if not w['text'].replace('\u200b','').strip():continue
    if kind=='question' and w['top']>790 and w['text'] in ['Turn','over']:continue
    if kind=='answerBooklet':
     mt=re.fullmatch(r'(\d{1,2})(?:\([a-zivx]+\))*',w['text'])
     if not(mt and 49<w['x0']<96 and 65<w['top']<760):continue
    else:
     if not(44<=w['x0'] and w['x1']<=552 if kind=='question' else 40<=w['x0'] and w['x1']<=803):continue
     if not(50<=w['top']<hi):continue
     if kind=='question' and (any(abs(w['top']-y)<4 for y in heading) or w['top']<min(r['top'] for q,r in regions)):continue
     if kind=='markScheme' and w['top']<min(r['top'] for q,r in regions):continue
    owners=[q for q,r in regions if r['left']-.02<=w['x0'] and w['x1']<=r['right']+.02 and r['top']-.02<=w['top'] and w['bottom']<=r['bottom']+.02]
    if len(owners)!=1:errors.append(dict(year=year,source=kind,page=pi,word=w,owners=[q['record']['question'] for q in owners]))
    elif kind=='answerBooklet' and int(owners[0]['record']['question'])!=int(mt[1]):errors.append(dict(year=year,source=kind,page=pi,wrongOwner=True,word=w))
    elif kind=='markScheme' and not(year==2024 and pi>=36) and re.fullmatch(r'\d{1,2}',w['text']) and 50<w['x0']<85 and int(w['text'])<=paper['questionCount'] and int(owners[0]['record']['question'])!=int(w['text']):errors.append(dict(year=year,source=kind,page=pi,wrongOwner=True,word=w))
    checked[kind]+=1
 for q in paper['questions']:
  r=q['record'];assert by_id[r['id']]==r
  text=' '.join(w['text'] for g in q['compact'] for a in g if a['source']=='question' for w in ps['question'][a['page']-1]['words'] if a['top']<=w['top']<a['bottom'])
  assert sum(map(int,re.findall(r'\[(\d+)\]',text)))==r['marks'],r['id']
  for mode,field in [('compact','questionFile'),('working','workingQuestionFile'),('answers','answerFile')]:
   f=ROOT/r[field];assert hashlib.sha256(f.read_bytes()).hexdigest()==q[mode+'SHA256']
   with pdfium.PdfDocument(str(f)) as d:
    assert len(d)==len(q[mode])
    for p in d:assert p.get_width()>0 and p.get_height()>0
 papers.append(dict(year=year,series=paper['series'],questions=len(paper['questions']),marks=sum(q['record']['marks'] for q in paper['questions'])))
result=dict(papers=papers,checkedWordsAndLabels=dict(checked),geometryErrors=errors)
(ROOT/'exams/reports/further-y2-bank-verification-2026-11-29.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(dict(papers=papers,checked=dict(checked),errors=len(errors),examples=errors[:12]),ensure_ascii=False,indent=2))
assert not errors,'Content ownership/boundary errors require review'
