"""Cache hash-verified Y434 source geometry; never alter or generate PDFs."""
import argparse,hashlib,json,pathlib
import pdfplumber
ROOT=pathlib.Path(__file__).resolve().parents[2]
def ensure_cache(years=(2025,)):
 inventory=json.loads((ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-03.json').read_text(encoding='utf8'))
 cache=ROOT/'tmp/pdfs/further-y2-nm';cache.mkdir(parents=True,exist_ok=True)
 for resource in inventory['resources']:
  if resource['year'] not in years or resource['duplicateOf']:continue
  kind,file,year=resource['kind'],resource['file'],resource['year']
  source=ROOT/file;assert hashlib.sha256(source.read_bytes()).hexdigest()==resource['sha256']
  target=cache/f'{year}-{kind}.json'
  if target.exists():continue
  with pdfplumber.open(source) as doc:
   pages=[dict(width=p.width,height=p.height,words=p.extract_words(),lines=p.lines,rects=p.rects,curves=[{k:v for k,v in g.items() if k not in ['stream','path','pts']} for g in p.curves],images=[{k:v for k,v in g.items() if k!='stream'} for g in p.images]) for p in doc.pages]
  target.write_text(json.dumps(pages,default=str),encoding='utf8')
  lines=[]
  for i,p in enumerate(pages,1):
   lines.append(f'\n=== PAGE {i} ({p["width"]} x {p["height"]}) ===');rows={}
   for w in p['words']:rows.setdefault(round(w['top']/3)*3,[]).append(w)
   for y,ws in sorted(rows.items()):lines.append(f'{y:6.1f}: '+' '.join(w['text'] for w in sorted(ws,key=lambda w:w['x0'])))
  (cache/f'{year}-{kind}-geometry.txt').write_text('\n'.join(lines),encoding='utf8')
  print(year,kind,'cached',len(pages),'pages',flush=True)
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--years',nargs='+',type=int,default=[2025]);args=parser.parse_args();ensure_cache(args.years)
