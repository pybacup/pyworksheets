"""Rebuild ignored text/geometry caches from preserved originals, without the ZIP.

Never regenerates or edits source or question PDFs. Used by regression tests.
"""
import hashlib,json,pathlib
import pdfplumber
ROOT=pathlib.Path(__file__).resolve().parents[2]
def ensure_cache():
 inventory=json.loads((ROOT/'exams/reports/further-y1-nm-resource-audit-2026-12-01.json').read_text(encoding='utf8'))
 cache=ROOT/'tmp/pdfs/further-y1-nm';cache.mkdir(parents=True,exist_ok=True)
 for resource in inventory['resources']:
  source=ROOT/resource['file']
  assert hashlib.sha256(source.read_bytes()).hexdigest()==resource['sha256'],resource['file']
  target=cache/f"{resource['year']}-{resource['kind']}.json"
  if target.exists():continue
  with pdfplumber.open(source) as doc:
   pages=[dict(width=p.width,height=p.height,words=p.extract_words(),lines=p.lines,rects=p.rects,curves=[{k:v for k,v in g.items() if k not in ['stream','path','pts']} for g in p.curves],images=[{k:v for k,v in g.items() if k!='stream'} for g in p.images]) for p in doc.pages]
  target.write_text(json.dumps(pages,default=str),encoding='utf8')
if __name__=='__main__':ensure_cache()
