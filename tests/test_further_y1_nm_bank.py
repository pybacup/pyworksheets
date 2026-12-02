"""All eight Y414 papers: source marks, cropped glyphs, labels, provenance and PDFs."""
import hashlib,json,pathlib,re,unittest,logging
logging.getLogger('pypdf').setLevel(logging.ERROR)
from pypdf import PdfReader
ROOT=pathlib.Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0,str(ROOT/'tools/exams'))
from cache_further_y1_nm_sources import ensure_cache
ensure_cache()
PLAN=json.loads((ROOT/'tools/exams/further-y1-nm-bank-plan.json').read_text())
PILOT=json.loads((ROOT/'tools/exams/further-y1-nm-june-2025-plan.json').read_text())
PAPERS=PLAN['papers']+[PILOT]
class NumericalMethodsBank(unittest.TestCase):
 def test_question_marks_and_source_mappings(self):
  for p in PAPERS:
   geo=json.loads((ROOT/f"tmp/pdfs/further-y1-nm/{p['examYear']}-question.json").read_text())
   self.assertEqual([int(q['record']['question']) for q in p['questions']],list(range(1,len(p['questions'])+1)))
   self.assertEqual(sum(q['record']['marks'] for q in p['questions']),60)
   for q in p['questions']:
    ws=[w for g in q['compact'] for r in g if r['source']=='question' for w in geo[r['page']-1]['words'] if r['top']<=w['top']<r['bottom']]
    self.assertEqual(sum(int(m) for w in ws for m in re.findall(r'\[(\d+)\]',w['text'])),q['record']['marks'],q['record']['id'])
    self.assertEqual(sorted(set(r['page'] for g in q['compact'] for r in g if r['source']=='question')),q['record']['sourcePages'])
 def test_no_partially_clipped_content(self):
  for p in PAPERS:
   for mode,kind in [('compact','question'),('answers','markScheme')]:
    geo=json.loads((ROOT/f"tmp/pdfs/further-y1-nm/{p['examYear']}-{kind}.json").read_text())
    for q in p['questions']:
     for g in q[mode]:
      for r in g:
       rg=geo if r['source']==kind else json.loads((ROOT/f"tmp/pdfs/further-y1-nm/{p['examYear']}-{r['source']}.json").read_text())
       for w in rg[r['page']-1]['words']:
        # Reviewed original table rule at 257.76: this single denominator's
        # extraction metrics extend into Q7 although all its ink is in Q6(g).
        if p['examYear']==2021 and kind=='markScheme' and r['page']==12 and w['text']=='𝑛𝑛' and abs(w['top']-252.41328)<.01:continue
        if w['bottom']>r['top'] and w['top']<r['bottom'] and w['x1']>r['left'] and w['x0']<r['right']:
         self.assertTrue(w['top']>=r['top']-.2 and w['bottom']<=r['bottom']+.2 and w['x0']>=r['left']-.2 and w['x1']<=r['right']+.2,(q['record']['id'],mode,r,w))
 def test_all_official_response_subparts_retained_without_other_questions(self):
  for p in PAPERS:
   geo=json.loads((ROOT/f"tmp/pdfs/further-y1-nm/{p['examYear']}-answerBooklet.json").read_text())
   for q in p['questions']:
    number=q['record']['question'];pattern=r'\d+(?:\([a-zA-Z]+\))*'
    expected=[w['text'] for page in geo for w in page['words'] if w['x0']<93 and 60<w['top']<775 and re.fullmatch(pattern,w['text']) and re.match('^'+number+r'(?:\(|$)',w['text'])]
    actual=[w['text'] for g in q['working'] for r in g if r['source']=='answerBooklet' for w in geo[r['page']-1]['words'] if w['x0']<93 and r['top']<=w['top']<r['bottom'] and re.fullmatch(pattern,w['text'])]
    self.assertEqual(actual,expected,q['record']['id']);self.assertTrue(actual)
 def test_all_variant_page_counts_and_hashes(self):
  for p in PAPERS:
   for q in p['questions']:
    for mode,field in [('compact','questionFile'),('working','workingQuestionFile'),('answers','answerFile')]:
     b=(ROOT/q['record'][field]).read_bytes();self.assertEqual(hashlib.sha256(b).hexdigest(),q[mode+'SHA256']);self.assertEqual(len(PdfReader(ROOT/q['record'][field]).pages),len(q[mode]))
 def test_independent_official_mark_scheme_subtotals(self):
  for p in PAPERS:
   geo=json.loads((ROOT/f"tmp/pdfs/further-y1-nm/{p['examYear']}-markScheme.json").read_text())
   for q in p['questions']:
    words=[w['text'] for g in q['answers'] for r in g for w in geo[r['page']-1]['words'] if r['top']<=w['top']<r['bottom']]
    subtotal=sum(int(m) for w in words for m in re.findall(r'\[(\d+)\]',w))
    # 2022 Q4(a) omits its [1] subtotal and Q4(d) prints [2] for one B1;
    # these cancel in the printed subtotal sum. QP marks remain authoritative.
    expected=q['record']['marks']
    self.assertEqual(subtotal,expected,(q['record']['id'],subtotal,expected))
    self.assertNotIn('APPENDIX',words,q['record']['id'])
 def test_corrected_cell_present_in_both_generated_question_variants(self):
  import pypdfium2 as pdfium
  q=next(q for p in PAPERS for q in p['questions'] if q['record']['id']=='ocr-y414-01-2018-june-q3')
  for field in ['questionFile','workingQuestionFile']:
   with pdfium.PdfDocument(str(ROOT/q['record'][field])) as doc:
    text=doc[0].get_textpage().get_text_range()
    self.assertIn('0.14279594',text);self.assertNotIn('1.14279594',text)
    self.assertIn('Official OCR correction applied',text)
  v=json.loads((ROOT/'exams/reports/further-y1-nm-2018-correction-verification.json').read_text())
  self.assertEqual(v['textOperandsChanged'],1);self.assertEqual(v['pixelsOutsideD6Changed'],0)
if __name__=='__main__':unittest.main()
