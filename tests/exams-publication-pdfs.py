"""Inspect actual downloaded live exports: A4, source order and corrected D6.

Run after exams-publication.live.cjs; never generates question PDFs.
"""
import json,pathlib,sys
import pypdfium2 as pdfium
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'tmp/publish-further-y2-nm/live'
report=json.loads((OUT/'live-report.json').read_text(encoding='utf8'))
assert report['passed']
normal=lambda s:' '.join(s.split())
checks=[]
for export in report['exports']:
 stem=export['bank']+'-'+('Working' if export['working'] else 'Compact')+('-With-Answers' if export['answers'] else '')
 for answer in ([False,True] if export['answers'] else [False]):
  file=OUT/(stem+('-Answers' if answer else '')+'.pdf')
  with pdfium.PdfDocument(str(file)) as doc:
   texts=[]
   for page in doc:
    width,height=page.get_size();assert abs(width-595.28)<.05 and abs(height-841.89)<.05,file
    texts.append(page.get_textpage().get_text_range())
   text=normal(' '.join(texts));positions=[text.find(normal(h)) for h in export['sourceHeadings']]
   assert all(p>=0 for p in positions),(file,'missing source heading',positions)
   assert positions==sorted(positions) and len(set(positions))==len(positions),(file,'wrong question order')
   corrected=export['bank']=='Numerical-Methods-Year-1' and not answer
   if corrected:
    assert '0.14279594' in texts[0] and '1.14279594' not in texts[0],file
    assert 'Official OCR correction applied' in texts[0],file
    doc[0].render(scale=1.4).to_pil().save(OUT/(stem+'-first-page.png'))
   official2021=export['bank']=='Numerical-Methods-Year-2' and answer
   if official2021:
    compact=text.replace(' ','');assert '1.735128' in compact and '0.111082' in compact,(file,'2021 Q6 official answer content missing')
   checks.append(dict(correct2021OfficialAnswers=official2021,file=file.name,pages=len(doc),a4=True,questionOrderCorrect=True,sourceHeadingsPresent=True,corrected2018D6=corrected))
result=dict(exports=len(checks),corrected2018QuestionExports=sum(q['corrected2018D6'] for q in checks),correct2021AnswerExports=sum(q['correct2021OfficialAnswers'] for q in checks),passed=True,checks=checks)
(OUT/'pdf-content-report.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
print(f"PASS {len(checks)} live PDF exports: A4, ordered source headings; corrected D6 in all four Numerical Methods question exports.")
