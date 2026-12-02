"""Audit supplied originals. Only the 2025 pilot and 2018 correction get crop caches."""
import collections,hashlib,io,json,pathlib,re,zipfile,logging,sys
import pdfplumber
from pypdf import PdfReader
logging.getLogger('pypdf').setLevel(logging.ERROR)
ROOT=pathlib.Path(__file__).resolve().parents[2]
CACHE=ROOT/'tmp/pdfs/further-y1-nm';CACHE.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
archive=ROOT/'AS Level NM.zip';resources=[];texts=[];names=[]
index=json.loads((ROOT/'exams/data/exam-index.json').read_text(encoding='utf8'))
baseline=[q for q in index if q.get('paperCode')!='Y414/01']
assert len(baseline)==3005
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 for info in z.infolist():
  if info.is_dir():continue
  names.append(info.filename)
  m=re.fullmatch(r'(\d{4}) AS NM (QP Correction|QP|AB|MS)\.pdf',pathlib.PurePosixPath(info.filename).name)
  assert m,info.filename
  year=int(m[1]);suffix=m[2];kind={'QP':'question','AB':'answerBooklet','MS':'markScheme','QP Correction':'correction'}[suffix]
  series={2020:'November',2021:'Autumn'}.get(year,'June')
  folder,tail={'question':('',''),'answerBooklet':('answer-booklets/','-answer-booklet'),'markScheme':('mark-schemes/','-ms'),'correction':('corrections/','-correction')}[kind]
  file=f'exams/source/a-level-further-maths/year-1/numerical-methods/{folder}ocr-y414-01-{year}-{series.lower()}{tail}.pdf'
  data=z.read(info.filename);reader=PdfReader(io.BytesIO(data));assert not reader.is_encrypted
  for p in reader.pages:assert float(p.mediabox.width)>0 and float(p.mediabox.height)>0
  cover=reader.pages[0].extract_text() or '';assert 'Y414' in cover.replace(' ','')
  target=ROOT/file;target.parent.mkdir(parents=True,exist_ok=True)
  if target.exists():assert target.read_bytes()==data
  else:target.write_bytes(data)
  resource=dict(archiveEntry=info.filename,year=year,series=series,kind=kind,file=file,pages=len(reader.pages),bytes=len(data),sha256=sha(data),coverText=cover)
  resources.append(resource)
  if kind in ['question','correction']:
   text='\n'.join(f'\n=== PAGE {i} ===\n'+(p.extract_text() or '') for i,p in enumerate(reader.pages,1))
   (CACHE/f'{year}-{kind}-text.txt').write_text(text,encoding='utf8');texts.append(f'\n{year} {kind}\n'+text)
  if year in [2018,2025] or '--all-geometry' in sys.argv:
   with pdfplumber.open(io.BytesIO(data)) as doc:
    pages=[dict(width=p.width,height=p.height,words=p.extract_words(),lines=p.lines,rects=p.rects,curves=[{k:v for k,v in g.items() if k not in ['stream','path','pts']} for g in p.curves],images=[{k:v for k,v in g.items() if k!='stream'} for g in p.images]) for p in doc.pages]
    (CACHE/f'{year}-{kind}.json').write_text(json.dumps(pages,default=str),encoding='utf8')
    lines=[]
    for i,p in enumerate(pages,1):
     lines.append(f'\n=== PAGE {i} ({p["width"]} x {p["height"]}) ===');rows={}
     for w in p['words']:rows.setdefault(round(w['top']/3)*3,[]).append(w)
     for y,ws in sorted(rows.items()):lines.append(f'{y:6.1f}: '+ ' '.join(w['text'] for w in sorted(ws,key=lambda w:w['x0'])))
    (CACHE/f'{year}-{kind}-geometry.txt').write_text('\n'.join(lines),encoding='utf8')
  print(year,kind,len(reader.pages),file,flush=True)
assert len(resources)==25 and len(set(names))==25
assert len({r['sha256'] for r in resources})==25
missing=[]
for y in range(2018,2026):
 for kind in ['question','answerBooklet','markScheme']:
  if not any(r['year']==y and r['kind']==kind for r in resources):missing.append([y,kind])
report=dict(reviewedOn='2026-12-01',archive=archive.name,archiveSHA256=sha(archive.read_bytes()),archiveCRC='valid',sittings=8,documents=25,questionPapers=8,answerBooklets=8,markSchemes=8,correctionNotices=1,missingResources=missing,duplicateNames=0,duplicateContent=0,unreadablePDFs=0,baselineCount=len(baseline),baselineSHA256=sha(json.dumps(baseline,ensure_ascii=False,separators=(',',':')).encode()),resources=resources)
(ROOT/'exams/reports/further-y1-nm-resource-audit-2026-12-01.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
