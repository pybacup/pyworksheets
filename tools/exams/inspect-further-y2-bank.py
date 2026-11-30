"""Cache supplied Y420 source geometry for reviewed, content-based extraction."""
import contextlib,hashlib,json,pathlib,zipfile
import pdfplumber
ROOT=pathlib.Path(__file__).resolve().parents[2]
CACHE=ROOT/'tmp/pdfs/further-y2-bank';CACHE.mkdir(parents=True,exist_ok=True)
inventory=json.loads((ROOT/'exams/reports/further-y2-resource-inventory-2026-11-29.json').read_text())
with (zipfile.ZipFile(ROOT/inventory['archive']) if (ROOT/inventory['archive']).exists() else contextlib.nullcontext()) as z:
 for item in inventory['resources']:
  if item['year']==2025:continue
  year=item['year'];kind=item['kind'];series=item['series'].lower()
  folder,tail={'question':('',''),'answerBooklet':('answer-booklets/','-answer-booklet'),'markScheme':('mark-schemes/','-ms')}[kind]
  file=f'exams/source/a-level-further-maths/year-2/pure/{folder}ocr-y420-01-{year}-{series}{tail}.pdf'
  data=z.read(item['archiveEntry']) if z else (ROOT/file).read_bytes();assert hashlib.sha256(data).hexdigest()==item['sha256']
  target=ROOT/file;target.parent.mkdir(parents=True,exist_ok=True)
  if target.exists():assert target.read_bytes()==data
  else:target.write_bytes(data)
  cache=CACHE/f'{year}-{kind}.json'
  if not cache.exists():
   with pdfplumber.open(target) as doc:
    pages=[dict(width=p.width,height=p.height,words=p.extract_words(),lines=p.lines,rects=p.rects,curves=[{k:v for k,v in g.items() if k not in ['stream','path']} for g in p.curves],images=[{k:v for k,v in g.items() if k!='stream'} for g in p.images]) for p in doc.pages]
   cache.write_text(json.dumps(pages,default=str),encoding='utf8')
  pages=json.loads(cache.read_text())
  lines=[]
  for i,p in enumerate(pages,1):
   lines.append(f'\n=== {year} {kind} PAGE {i} ({p["width"]} x {p["height"]}) ===')
   rows={}
   for w in p['words']:rows.setdefault(round(w['top']/3)*3,[]).append(w)
   for y,ws in sorted(rows.items()):lines.append(f'{y:6.1f}: '+ ' '.join(f'{w["text"]}' for w in sorted(ws,key=lambda w:w['x0'])))
  (CACHE/f'{year}-{kind}.txt').write_text('\n'.join(lines),encoding='utf8')
  print(year,kind,len(pages),flush=True)
