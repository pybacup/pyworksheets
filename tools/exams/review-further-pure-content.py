"""Read existing individual PDFs for classification review; never regenerate PDFs."""
import json,pathlib
import pypdfium2 as pdfium
ROOT=pathlib.Path(__file__).resolve().parents[2]
OUT=ROOT/'tmp/further-pure-taxonomy';OUT.mkdir(parents=True,exist_ok=True)
index=json.loads((ROOT/'exams/data/exam-index.json').read_text(encoding='utf8'))
rows=[q for q in index if q['qualification']=='A-Level Further Maths' and q.get('component')=='Pure']
cache={}
for q in rows:
 text={}
 for name,field in [('question','questionFile'),('officialAnswer','answerFile')]:
  with pdfium.PdfDocument(str(ROOT/q[field])) as doc:
   text[name]='\n'.join(p.get_textpage().get_text_range() for p in doc)
 cache[q['id']]=dict(record=q,**text)
(OUT/'content.json').write_text(json.dumps(cache,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
for year in [1,2]:
 for examyear in sorted({q['examYear'] for q in rows if q['yearGroup']==f'Year {year}'}):
  lines=[]
  for q in rows:
   if q['yearGroup']!=f'Year {year}' or q['examYear']!=examyear:continue
   item=cache[q['id']]
   lines.extend(['\n### '+q['id']+' / '+str(q['marks'])+' marks',q['topic']+' / '+q['subtopic'],'Tags: '+'; '.join(q['subtopics']),'QUESTION',item['question'],'OFFICIAL ANSWER',item['officialAnswer']])
  (OUT/f'year-{year}-{examyear}.txt').write_text('\n'.join(lines),encoding='utf8')
print(f'Read {len(rows)} existing questions and official answers. No PDF changed.')
