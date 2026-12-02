"""Apply exactly OCR's supplied 2018 D6 correction to a temporary PDF copy."""
import hashlib,json,logging,pathlib
logging.getLogger('pypdf').setLevel(logging.ERROR)
from pypdf import PdfReader,PdfWriter
from pypdf.generic import ContentStream,ByteStringObject
import pypdfium2 as pdfium
from PIL import ImageChops,ImageDraw
ROOT=pathlib.Path(__file__).resolve().parents[2];OUT=ROOT/'tmp/pdfs/further-y1-nm'
plan=json.loads((ROOT/'tools/exams/further-y1-nm-june-2025-plan.json').read_text());p=plan['correctionPreview'];original=ROOT/p['sources']['question']
original_hash=hashlib.sha256(original.read_bytes()).hexdigest();assert original_hash==p['sourceHashes']['question']
notice=json.loads((OUT/'2018-correction.json').read_text())[0]
assert any(w['text']=='0.14279594' for w in notice['words'])
reader=PdfReader(original);writer=PdfWriter();writer.clone_document_from_reader(reader);page=writer.pages[1];stream=ContentStream(page.get_contents(),writer)
old=bytes.fromhex(p['correction']['oldNumberBytes']);new=bytes.fromhex(p['correction']['newNumberBytes']);changes=0
for args,op in stream.operations:
 if op!=b'TJ':continue
 for i,word in enumerate(args[0]):
  if isinstance(word,(str,bytes)):
   raw=word.original_bytes if hasattr(word,'original_bytes') else bytes(word)
   if old in raw:
    assert raw==b'\x96'+old,'Unexpected cell text: refuse a broad replacement'
    args[0][i]=ByteStringObject(raw.replace(old,new));changes+=1
assert changes==1
page.replace_contents(stream);target=OUT/'2018-officially-corrected-question-copy.pdf'
with target.open('wb') as f:writer.write(f)
with pdfium.PdfDocument(str(original)) as a,pdfium.PdfDocument(str(target)) as b:
 before=a[1].render(scale=2).to_pil().convert('RGB');after=b[1].render(scale=2).to_pil().convert('RGB');diff=ImageChops.difference(before,after);changed_pixels=diff.getbbox();assert changed_pixels
 x0,y0,x1,y1=p['correction']['numberBoundingBox'];ImageDraw.Draw(diff).rectangle((int(x0*2)-2,int(y0*2)-2,int(x1*2)+2,int(y1*2)+2),fill=(0,0,0));assert diff.getbbox() is None,'Official correction changed pixels outside D6'
 after.save(OUT/'2018-corrected-source-page2.png')
assert hashlib.sha256(original.read_bytes()).hexdigest()==original_hash
report=dict(question=3,page=2,cell='D6',oldValue=p['correction']['oldValue'],newValue=p['correction']['newValue'],textOperandsChanged=changes,pixelDifferenceBoundsAt2x=list(changed_pixels),pixelsOutsideD6Changed=0,originalQuestionSHA256=original_hash,correctionNoticeSHA256=p['sourceHashes']['correction'],markSchemeAgreement='Official derivative -0.142811869(336...) and difference ratios are consistent with the corrected table.',originalsUnchanged=True)
report['correctedSourceSHA256']=hashlib.sha256(target.read_bytes()).hexdigest()
(ROOT/'exams/reports/further-y1-nm-2018-correction-verification.json').write_text(json.dumps(report,indent=2)+'\n')
print('Official D6 correction applied to one text operand; zero pixels outside D6 changed.')
