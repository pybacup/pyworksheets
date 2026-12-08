"""Check only the saved staging export samples, not the source question bank."""
import json,pathlib,re
import pypdfium2 as pdfium
from PIL import Image, ImageDraw
ROOT=pathlib.Path(__file__).resolve().parents[2]
OUT=ROOT/'tmp/cloudflare-pages/staging-pdf-review';OUT.mkdir(parents=True,exist_ok=True)
def norm(s):return re.sub(r'\s+',' ',s).strip()
results=[];images=[]
for report in ['staging-integration/browser-report.json','staging-materials/browser-report.json']:
    source=json.loads((ROOT/'tmp/cloudflare-pages'/report).read_text(encoding='utf8'))
    for row in source['exports']:
        for field in ['file','answerFile']:
            if not row.get(field):continue
            file=ROOT/row[field]
            with pdfium.PdfDocument(str(file)) as doc:
                texts=[]
                for page in doc:
                    w,h=page.get_size();assert abs(w-595.28)<.02 and abs(h-841.89)<.02,(file,w,h)
                    text=page.get_textpage()
                    try:texts.append(text.get_text_range())
                    finally:text.close()
                content=norm(' '.join(texts));positions=[]
                for heading in row['headings']:
                    pos=content.find(norm(heading));assert pos>=0,(file,heading);positions.append(pos)
                assert positions==sorted(positions),(file,'source heading order')
                if row.get('materials') and field=='file':
                    assert content.count('Reading Insert - H640/03')+content.count('Reading Insert – H640/03')>=1,(file,'insert heading')
                results.append({'file':str(file.relative_to(ROOT)),'pages':len(doc),'a4':True,'sourceHeadings':len(positions),'ordered':True})
                if len(images)<4 and (field=='answerFile' or row.get('working') or len(images)==0 or row.get('materials')):
                    image=doc[0].render(scale=.85).to_pil().convert('RGB');images.append((file.name,image.copy()))
assert len(results)==54,len(results)
if images:
    w=max(i.width for _,i in images);h=max(i.height for _,i in images)+45;canvas=Image.new('RGB',(w*2,h*2),'#eef5f1');draw=ImageDraw.Draw(canvas)
    for n,(name,i) in enumerate(images):x=(n%2)*w;y=(n//2)*h;draw.text((x+8,y+8),name[:60],fill='#125b55');canvas.paste(i,(x,y+40))
    canvas.save(OUT/'sample-contact-sheet.png')
(OUT/'verification.json').write_text(json.dumps({'passed':True,'pdfs':len(results),'results':results},indent=2))
print('PASS 54 staging PDFs: A4, source labels and question order; representative pages rendered.')
