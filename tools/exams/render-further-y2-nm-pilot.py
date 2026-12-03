"""Render the pilot review booklets and individual content/answer extracts for visual QA."""
import json,pathlib,shutil,subprocess
from PIL import Image,ImageDraw
ROOT=pathlib.Path(__file__).resolve().parents[2]; CACHE=ROOT/'tmp/pdfs/further-y2-nm/rendered';CACHE.mkdir(parents=True,exist_ok=True)
plan=json.loads((ROOT/'tools/exams/further-y2-nm-june-2025-plan.json').read_text())
poppler=shutil.which('pdftoppm');assert poppler
files=list((ROOT/'output/pdf/further-y2-nm-pilot').glob('*.pdf'))
files += [ROOT/q['record'][key] for q in plan['questions'] for key in ['questionFile','answerFile']]
images=[]
for number,file in enumerate(files,1):
 prefix=CACHE/f'{number:02}-{file.stem}'
 subprocess.run([poppler,'-scale-to','1300','-png',str(file),str(prefix)],check=True,capture_output=True)
 images.extend(sorted(CACHE.glob(prefix.name+'-*.png')))
sheets=[]
for start in range(0,len(images),4):
 sheet=Image.new('RGB',(1300,1880),'#e6e9eb');draw=ImageDraw.Draw(sheet)
 for slot,file in enumerate(images[start:start+4]):
  im=Image.open(file).convert('RGB');im.thumbnail((640,900));x=(slot%2)*650+(650-im.width)//2;y=(slot//2)*940+30
  sheet.paste(im,(x,y));draw.text(((slot%2)*650+8,(slot//2)*940+8),file.name[:90],fill='black')
 dest=CACHE/f'contact-{start//4+1:02}.jpg';sheet.save(dest,quality=92);sheets.append(str(dest.relative_to(ROOT)))
(CACHE/'render-inventory.json').write_text(json.dumps(dict(pdfFiles=len(files),pagesRendered=len(images),contactSheets=sheets),indent=2)+'\n')
print(json.dumps(dict(pdfFiles=len(files),pagesRendered=len(images),contactSheets=sheets),indent=2))
