"""Focused source/metadata checks. No whole-bank render audit or PDF generation."""
import hashlib,json,pathlib,re,unittest
import pdfplumber
from pypdf import PdfReader
ROOT=pathlib.Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0,str(ROOT/'tools/exams'))
from cache_further_y1_nm_sources import ensure_cache
ensure_cache()
PLAN=json.loads((ROOT/'tools/exams/further-y1-nm-june-2025-plan.json').read_text())
class NumericalMethodsPilot(unittest.TestCase):
 def test_source_question_numbers_and_marks(self):
  with pdfplumber.open(ROOT/PLAN['sources']['question']) as source:
   for item in PLAN['questions']:
    r=item['record'];text='\n'.join(source.pages[p['page']-1].crop((p['left'],p['top'],p['right'],p['bottom'])).extract_text() or '' for g in item['compact'] for p in g)
    self.assertRegex(text,r'(?m)^'+r['question']+r'\s');self.assertEqual(sum(map(int,re.findall(r'\[(\d+)\]',text))),r['marks'],r['id'])
 def test_all_original_working_labels_and_page_mappings(self):
  with pdfplumber.open(ROOT/PLAN['sources']['answerBooklet']) as source:
   for item in PLAN['questions']:
    n=item['record']['question'];kept=[]
    for group in item['working']:
     for r in group:
      if r['source']=='answerBooklet':
       kept.extend(w['text'] for w in source.pages[r['page']-1].crop((r['left'],r['top'],r['right'],r['bottom'])).extract_words() if w['x0']<90 and re.match(r'^\d',w['text']))
    self.assertTrue(kept,item['record']['id']);self.assertTrue(all(w.startswith(n) for w in kept),(n,kept))
    expected=[]
    for page in source.pages:
     expected.extend(w['text'] for w in page.extract_words() if w['x0']<90 and 55<w['top']<770 and re.match(r'^'+n+r'(?:\(|$)',w['text']))
    self.assertEqual(kept,expected,(n,kept,expected))
 def test_crop_bounds_no_partially_clipped_content_words(self):
  for kind in ['question','markScheme']:
   geometry=json.loads((ROOT/f'tmp/pdfs/further-y1-nm/2025-{kind}.json').read_text())
   for item in PLAN['questions']:
    for group in item['compact' if kind=='question' else 'answers']:
     for r in group:
      if r['source']!=kind:continue
      page=geometry[r['page']-1]
      for w in page['words']:
       if w['bottom']>r['top'] and w['top']<r['bottom'] and w['x1']>r['left'] and w['x0']<r['right']:
        self.assertGreaterEqual(w['top'],r['top']-.2,(item['record']['id'],w));self.assertLessEqual(w['bottom'],r['bottom']+.2,(item['record']['id'],w));self.assertGreaterEqual(w['x0'],r['left']-.2);self.assertLessEqual(w['x1'],r['right']+.2)
 def test_answer_subtotals_and_official_source_identity(self):
  with pdfplumber.open(ROOT/PLAN['sources']['markScheme']) as source:
   for item in PLAN['questions']:
    text='\n'.join(source.pages[r['page']-1].crop((r['left'],r['top'],r['right'],r['bottom'])).extract_text() or '' for g in item['answers'] for r in g)
    self.assertRegex(text,r'(?m)^'+item['record']['question']+r'\s');self.assertEqual(sum(map(int,re.findall(r'\[(\d+)\]',text))),item['record']['marks'],item['record']['id'])
  for kind,file in PLAN['sources'].items():
   with pdfplumber.open(ROOT/file) as doc:
    cover=doc.pages[0].extract_text() or '';self.assertIn('Y414/01',cover);self.assertIn('2025',cover)
 def test_correction_notice_and_official_mark_scheme_agree(self):
  c=PLAN['correctionPreview']
  with pdfplumber.open(ROOT/c['sources']['correction']) as notice:self.assertIn('0.14279594',notice.pages[0].extract_text())
  with pdfplumber.open(ROOT/c['sources']['question']) as paper:self.assertIn('1.14279594',paper.pages[1].extract_text())
  with pdfplumber.open(ROOT/c['sources']['markScheme']) as source:
   text=source.pages[7].extract_text() or '';self.assertIn('0.142811869',text);self.assertEqual(sum(map(int,re.findall(r'\[(\d+)\]',text))),8)
  self.assertAlmostEqual(-.14281171-.00000143402*.1/.9,-.14281186933555556,places=14)
  report=json.loads((ROOT/'exams/reports/further-y1-nm-2018-correction-verification.json').read_text());self.assertEqual(report['pixelsOutsideD6Changed'],0)
 def test_generated_variants_have_all_planned_pages(self):
  for item in PLAN['questions']:
   for mode,key in [('compact','questionFile'),('working','workingQuestionFile'),('answers','answerFile')]:self.assertEqual(len(PdfReader(ROOT/item['record'][key]).pages),len(item[mode]))
if __name__=='__main__':unittest.main()
