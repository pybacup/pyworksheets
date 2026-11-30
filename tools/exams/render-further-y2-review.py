"""Render only the new import and its mixed review outputs for visual inspection."""
import json,pathlib
import pypdfium2 as pdfium
from PIL import Image,ImageDraw
ROOT=pathlib.Path(__file__).resolve().parents[2];OUT=ROOT/'tmp/pdfs/further-y2-bank/visual';OUT.mkdir(parents=True,exist_ok=True)
plan=json.loads((ROOT/'tools/exams/further-y2-bank-plan.json').read_text())
def sheets(items,prefix):
 for offset in range(0,len(items),4):
  canvas=Image.new('RGB',(1240,1740),'#d5dddf');draw=ImageDraw.Draw(canvas)
  for pos,(file,pageno,label) in enumerate(items[offset:offset+4]):
   with pdfium.PdfDocument(str(ROOT/file)) as d:im=d[pageno].render(scale=1.4).to_pil().convert('RGB')
   im.thumbnail((604,826));x=pos%2*620+8;y=pos//2*870+30
   draw.text((x,y-23),label,fill='black');canvas.paste(im,(x,y))
  canvas.save(OUT/f'{prefix}-{offset//4+1:02}.png')
for p in plan['papers']:
 items=[]
 for q in p['questions']:
  with pdfium.PdfDocument(str(ROOT/q['record']['questionFile'])) as d:count=len(d)
  items.extend((q['record']['questionFile'],i,f'{p["examYear"]} Q{q["record"]["question"]} compact p{i+1}') for i in range(count))
 sheets(items,str(p['examYear']))
for mode in ['Compact','Working-Space','Answers']:
 f=f'output/pdf/further-y2-bank/PY-Maths-Further-Year-2-Mixed-{mode}.pdf'
 with pdfium.PdfDocument(str(ROOT/f)) as d:count=len(d)
 sheets([(f,i,f'{mode} A4 page {i+1}') for i in range(count)],'sample-'+mode)
print('Rendered new compact extracts and every mixed sample page only.')
