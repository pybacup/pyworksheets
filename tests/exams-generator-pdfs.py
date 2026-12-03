"""Validate downloaded v1.1 review booklets; never changes source/question PDFs."""
import json,pathlib,sys
import pypdfium2 as pdfium
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'output/pyexams-v1.1-review'
report=json.loads((OUT/'browser-report.json').read_text(encoding='utf-8'))
assert report['passed']
normal=lambda s:' '.join(s.split())
checks=[]
for export in report['exports']:
    for field in ['file','answerFile']:
        if not export[field]:
            continue
        file=ROOT/export[field]
        with pdfium.PdfDocument(str(file)) as document:
            texts=[]
            for page in document:
                width,height=page.get_size()
                assert abs(width-595.28)<.05 and abs(height-841.89)<.05,file
                texts.append(page.get_textpage().get_text_range())
            text=normal(' '.join(texts))
            positions=[text.find(normal(heading)) for heading in export['headings']]
            assert all(p>=0 for p in positions),(file,'missing source heading',positions)
            assert positions==sorted(positions) and len(set(positions))==len(positions),(file,'question order')
            checks.append(dict(file=export[field],pages=len(document),a4=True,sourceHeadings=True,order=True))
result=dict(passed=True,pdfs=len(checks),checks=checks)
(OUT/'pdf-validation.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(f'PASS {len(checks)} downloaded v1.1 PDFs: A4, source headings and selected order.')
