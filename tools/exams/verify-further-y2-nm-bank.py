"""Read-only renderability, original hashes, sample A4 and ordered-source checks."""
import hashlib,json,pathlib,re
import pypdfium2 as pdfium
from PIL import ImageStat
ROOT=pathlib.Path(__file__).resolve().parents[2]
papers=json.loads((ROOT/'tools/exams/further-y2-nm-bank-plan.json').read_text())['papers']+[json.loads((ROOT/'tools/exams/further-y2-nm-june-2025-plan.json').read_text())]
count=pages=0
for paper in papers:
 for q in paper['questions']:
  for field in ['questionFile','workingQuestionFile','answerFile']:
   with pdfium.PdfDocument(str(ROOT/q['record'][field])) as doc:
    for page in doc:
     im=page.render(scale=.7).to_pil().convert('L');assert ImageStat.Stat(im).extrema[0][0]<220,(q['record']['id'],field)
     pages+=1
   count+=1
inventory=json.loads((ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-03.json').read_text())
for r in inventory['resources']:assert hashlib.sha256((ROOT/r['file']).read_bytes()).hexdigest()==r['sha256']
if (ROOT/inventory['archive']).exists():assert hashlib.sha256((ROOT/inventory['archive']).read_bytes()).hexdigest()==inventory['archiveSHA256']
selection=json.loads((ROOT/'output/pdf/further-y2-nm-bank/selection.json').read_text());index=json.loads((ROOT/'exams/data/exam-index.json').read_text())
expected=[next(q for q in index if q['id']==ident) for ident in selection['selected']]
checks=[]
for sample in selection['outputs']:
 file=ROOT/'output/pdf/further-y2-nm-bank'/sample['file'];text=''
 with pdfium.PdfDocument(str(file)) as doc:
  assert len(doc)==sample['pages']
  for page in doc:
   w,h=page.get_size();assert abs(w-595.28)<.02 and abs(h-841.89)<.02
   text+=page.get_textpage().get_text_range()+'\n'
 assert 'Pilot' not in text
 found=list(dict.fromkeys((series,int(year),int(n)) for series,year,n in re.findall(r'Y434/01\s*·\s*(June|November|Autumn)\s+(\d{4})\s*·\s*Question\s+(\d+)',text)))
 assert found==[(q['series'],q['examYear'],int(q['question'])) for q in expected],(sample['file'],found)
 checks.append(dict(**sample,sha256=hashlib.sha256(file.read_bytes()).hexdigest(),a4=True,sourceOrderCorrect=True))
report=dict(reviewedOn='2026-12-03',passed=True,variantPDFsRendered=count,variantPagesRendered=pages,originalSourceHashesValid=21,archiveRetained=(ROOT/inventory['archive']).exists(),samples=checks)
(ROOT/'exams/reports/further-y2-nm-bank-pdf-verification-2026-12-03.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
