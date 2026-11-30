"""Read-only reconciliation aid; official alternative methods can repeat subtotals."""
import collections,json,pathlib,re
ROOT=pathlib.Path(__file__).resolve().parents[2]
plan=json.loads((ROOT/'tools/exams/further-y2-bank-plan.json').read_text())
report=[]
for p in plan['papers']:
 ps={k:json.loads((ROOT/f'tmp/pdfs/further-y2-bank/{p["examYear"]}-{k}.json').read_text()) for k in ['question','markScheme']}
 for q in p['questions']:
  def nums(mode):
   out=[]
   for g in q[mode]:
    for r in g:
     if r['source'] not in ps:continue
     for w in ps[r['source']][r['page']-1]['words']:
      if any(a['left']<=w['x0'] and w['x1']<=a['right'] and a['top']-.02<=w['top'] and w['bottom']<=a['bottom']+.02 for a in r.get('pieces',[r])):
       out.extend(int(t) for t in re.findall(r'^\[(\d+)\]$',w['text']))
   return out
  a,b=nums('compact'),nums('answers');missing=list((collections.Counter(a)-collections.Counter(b)).elements())
  report.append(dict(id=q['record']['id'],marks=q['record']['marks'],questionPartMarks=a,officialBracketedSubtotals=b,requiresAllocationReview=missing))
(ROOT/'tmp/pdfs/further-y2-bank/mark-subtotals.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps([r for r in report if r['requiresAllocationReview']],indent=2))
