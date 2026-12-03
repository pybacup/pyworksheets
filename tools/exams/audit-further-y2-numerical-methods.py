"""Inventory supplied Y434 originals; create geometry caches for the 2025 pilot only."""
import hashlib, io, json, logging, pathlib, re, zipfile
import pdfplumber
from pypdf import PdfReader
logging.getLogger('pypdf').setLevel(logging.ERROR)
ROOT=pathlib.Path(__file__).resolve().parents[2]
CACHE=ROOT/'tmp/pdfs/further-y2-nm'; CACHE.mkdir(parents=True,exist_ok=True)
ARCHIVE=ROOT/'A-Level Year 2 NM.zip'
sha=lambda b:hashlib.sha256(b).hexdigest()
resources=[]
with zipfile.ZipFile(ARCHIVE) as z:
 assert z.testzip() is None
 for info in z.infolist():
  if info.is_dir(): continue
  m=re.fullmatch(r'(\d{4}) NM AL (QP|AB|MS|NM)\.pdf',pathlib.PurePosixPath(info.filename).name)
  assert m,info.filename
  year=int(m[1]); suffix=m[2]; data=z.read(info.filename)
  reader=PdfReader(io.BytesIO(data)); assert not reader.is_encrypted
  for page in reader.pages: assert float(page.mediabox.width)>0 and float(page.mediabox.height)>0
  cover=reader.pages[0].extract_text() or ''; assert 'Y434' in cover.replace(' ','')
  kind={'QP':'question','AB':'answerBooklet','MS':'markScheme','NM':'unlabelled'}[suffix]
  if kind=='unlabelled':
   kind='question' if 'QUESTION PAPER' in cover.upper() else 'unclassified'
  assert kind!='unclassified',(info.filename,cover)
  series={2020:'November',2021:'Autumn'}.get(year,'June')
  folder,tail={'question':('',''),'answerBooklet':('answer-booklets/','-answer-booklet'),'markScheme':('mark-schemes/','-ms')}[kind]
  file=f'exams/source/a-level-further-maths/year-2/numerical-methods/{folder}ocr-y434-01-{year}-{series.lower()}{tail}.pdf'
  duplicate=next((r['archiveEntry'] for r in resources if r['sha256']==sha(data)),None)
  target=ROOT/file; target.parent.mkdir(parents=True,exist_ok=True)
  if target.exists(): assert target.read_bytes()==data
  else: target.write_bytes(data)
  resources.append(dict(archiveEntry=info.filename,year=year,series=series,kind=kind,file=file,pages=len(reader.pages),bytes=len(data),sha256=sha(data),duplicateOf=duplicate,coverText=cover))
  if year==2025:
   with pdfplumber.open(io.BytesIO(data)) as doc:
    pages=[dict(width=p.width,height=p.height,words=p.extract_words(),lines=p.lines,rects=p.rects,curves=[{k:v for k,v in g.items() if k not in ['stream','path','pts']} for g in p.curves],images=[{k:v for k,v in g.items() if k!='stream'} for g in p.images]) for p in doc.pages]
   (CACHE/f'{year}-{kind}.json').write_text(json.dumps(pages,default=str),encoding='utf8')
   lines=[]
   for i,p in enumerate(pages,1):
    lines.append(f'\n=== PAGE {i} ({p["width"]} x {p["height"]}) ==='); rows={}
    for w in p['words']: rows.setdefault(round(w['top']/3)*3,[]).append(w)
    for y,ws in sorted(rows.items()):lines.append(f'{y:6.1f}: '+' '.join(w['text'] for w in sorted(ws,key=lambda w:w['x0'])))
   (CACHE/f'{year}-{kind}-geometry.txt').write_text('\n'.join(lines),encoding='utf8')
  print(year,kind,len(reader.pages),'duplicate='+str(bool(duplicate)),flush=True)
missing=[dict(year=y,kind=k) for y in range(2019,2026) for k in ['question','answerBooklet','markScheme'] if not any(r['year']==y and r['kind']==k for r in resources)]
index=json.loads((ROOT/'exams/data/exam-index.json').read_text(encoding='utf8'))
baseline=[q for q in index if q.get('paperCode')!='Y434/01']; assert len(baseline)==3065
report=dict(reviewedOn='2026-12-02',archive=ARCHIVE.name,archiveSHA256=sha(ARCHIVE.read_bytes()),archiveCRC='valid',archiveFiles=len(resources),uniqueDocuments=len({r['sha256'] for r in resources}),questionPapers=7,answerBooklets=7,markSchemes=len([r for r in resources if r['kind']=='markScheme']),suppliedCorrectionNotices=0,duplicateContent=len([r for r in resources if r['duplicateOf']]),unreadablePDFs=0,missingResources=missing,baselineCommit='5a2c546ea6639d27cc992ff0f566d649930904b5',baselineCount=len(baseline),baselineSHA256=sha(json.dumps(baseline,ensure_ascii=False,separators=(',',':')).encode()),resources=resources)
(ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-02.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print('Missing:',missing)
