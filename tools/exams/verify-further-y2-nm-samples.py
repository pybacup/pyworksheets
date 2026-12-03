"""Inspect existing sample bytes only; never regenerate PDFs."""
import hashlib,json,pathlib,re
import pypdfium2 as pdfium
ROOT=pathlib.Path(__file__).resolve().parents[2]
folder=ROOT/'output/pdf/further-y2-nm-pilot'
selection=json.loads((folder/'selection.json').read_text())
checks=[]
for item in selection['outputs']:
 file=folder/item['file'];text=''
 with pdfium.PdfDocument(str(file)) as doc:
  assert len(doc)==item['pages']
  for page in doc:
   w,h=page.get_size();assert abs(w-595.28)<.02 and abs(h-841.89)<.02
   text+=page.get_textpage().get_text_range()+'\n'
  order=list(dict.fromkeys(int(n) for n in re.findall(r'Question\s+(\d+)\s*[·•]',text)))
  assert order==list(range(1,9)),(item['file'],order)
  assert 'Y434/01' in text and 'June 2025' in text
  if item['mode']=='Answers':assert '2.262752' in text and '0.03028' in text
  checks.append(dict(**item,sha256=hashlib.sha256(file.read_bytes()).hexdigest(),a4=True,questionOrder=order,sourceHeadings=True))
report=dict(reviewedOn='2026-12-03',passed=True,regenerated=False,samples=checks)
(ROOT/'exams/reports/further-y2-nm-sample-verification-2026-12-03.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
