"""Resume the source inventory with the separately supplied 2021 scheme; no extraction."""
import hashlib,json,pathlib,shutil
from pypdf import PdfReader
ROOT=pathlib.Path(__file__).resolve().parents[2]
sha=lambda b:hashlib.sha256(b).hexdigest()
initial=json.loads((ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-02.json').read_text(encoding='utf8'))
assert sha((ROOT/initial['archive']).read_bytes())==initial['archiveSHA256']
for resource in initial['resources']:
 assert sha((ROOT/resource['file']).read_bytes())==resource['sha256'],resource['file']
source=ROOT/'2021 NM AL MS.pdf';data=source.read_bytes();reader=PdfReader(source)
assert not reader.is_encrypted
cover=reader.pages[0].extract_text() or ''
assert 'Y434/01' in cover.replace(' ','') and '2021' in cover and 'Mark Scheme' in cover
for page in reader.pages:assert float(page.mediabox.width)>0 and float(page.mediabox.height)>0
target='exams/source/a-level-further-maths/year-2/numerical-methods/mark-schemes/ocr-y434-01-2021-autumn-ms.pdf'
dest=ROOT/target;dest.parent.mkdir(parents=True,exist_ok=True)
if dest.exists():assert dest.read_bytes()==data
else:shutil.copyfile(source,dest)
assert sha(data) not in {r['sha256'] for r in initial['resources']}
supplement=dict(suppliedFile=source.name,year=2021,series='Autumn',kind='markScheme',file=target,pages=len(reader.pages),bytes=len(data),sha256=sha(data),duplicateOf=None,coverText=cover)
report={**initial,'reviewedOn':'2026-12-03','suppliedFiles':initial['archiveFiles']+1,'uniqueDocuments':initial['uniqueDocuments']+1,'markSchemes':7,'missingResources':[],'initialMissingResources':initial['missingResources'],'resolution':'The separately supplied 2021 NM AL MS.pdf is the correct official Y434/01 October 2021 mark scheme. It is preserved byte-for-byte; no 2021 question extraction was performed.','resources':initial['resources']+[supplement]}
(ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-03.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
print(json.dumps({k:report[k] for k in ['reviewedOn','archiveFiles','suppliedFiles','uniqueDocuments','questionPapers','answerBooklets','markSchemes','duplicateContent','missingResources']},indent=2))
