"""Focused complete Y434 content/source integrity; no extraction or PDF regeneration."""
import hashlib,json,pathlib,re,sys,unittest,logging
logging.getLogger('pypdf').setLevel(logging.ERROR)
from pypdf import PdfReader
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools/exams'))
from cache_further_y2_nm_sources import ensure_cache
ensure_cache(range(2019,2026))
PAPERS=json.loads((ROOT/'tools/exams/further-y2-nm-bank-plan.json').read_text())['papers']+[json.loads((ROOT/'tools/exams/further-y2-nm-june-2025-plan.json').read_text())]
class NumericalMethodsYear2Bank(unittest.TestCase):
 def test_source_numbering_marks_and_separate_page_mappings(self):
  for p in PAPERS:
   geo=json.loads((ROOT/f"tmp/pdfs/further-y2-nm/{p['examYear']}-question.json").read_text())
   self.assertEqual(sum(q['record']['marks'] for q in p['questions']),60)
   for q in p['questions']:
    ws=[w for g in q['compact'] for r in g if r['source']=='question' for w in geo[r['page']-1]['words'] if r['top']<=w['top']<r['bottom']]
    self.assertEqual(sum(int(m) for w in ws for m in re.findall(r'\[(\d+)\]',w['text'])),q['record']['marks'],q['record']['id'])
    self.assertEqual(sorted({r['page'] for g in q['compact'] for r in g if r['source']=='question'}),q['record']['sourcePages'])
 def test_no_clipped_content_words_in_all_compact_and_answer_regions(self):
  for p in PAPERS:
   geo={k:json.loads((ROOT/f"tmp/pdfs/further-y2-nm/{p['examYear']}-{k}.json").read_text()) for k in p['sources']}
   for q in p['questions']:
    for mode in ['compact','answers']:
     for g in q[mode]:
      for r in g:
       for w in geo[r['source']][r['page']-1]['words']:
        if w['bottom']>r['top'] and w['top']<r['bottom'] and w['x1']>r['left'] and w['x0']<r['right']:
         self.assertTrue(w['top']>=r['top']-.2 and w['bottom']<=r['bottom']+.2 and w['x0']>=r['left']-.2 and w['x1']<=r['right']+.2,(q['record']['id'],mode,r,w))
 def test_every_original_response_label_retained_without_neighbours(self):
  for p in PAPERS:
   geo=json.loads((ROOT/f"tmp/pdfs/further-y2-nm/{p['examYear']}-answerBooklet.json").read_text())
   for q in p['questions']:
    n=q['record']['question'];pattern=r'\d+(?:\([a-zA-Z]+\))*'
    expected=[w['text'] for page in geo for w in page['words'] if w['x0']<93 and 60<w['top']<775 and re.fullmatch(pattern,w['text']) and re.match('^'+n+r'(?:\(|$)',w['text'])]
    actual=[w['text'] for g in q['working'] for r in g if r['source']=='answerBooklet' for w in geo[r['page']-1]['words'] if w['x0']<93 and r['top']<=w['top']<r['bottom'] and re.fullmatch(pattern,w['text'])]
    self.assertTrue(actual);self.assertEqual(actual,expected,q['record']['id'])
 def test_independent_official_mark_column_subtotals(self):
  for p in PAPERS:
   geo=json.loads((ROOT/f"tmp/pdfs/further-y2-nm/{p['examYear']}-markScheme.json").read_text())
   for q in p['questions']:
    allocations=[int(w['text'][1:-1]) for g in q['answers'] for r in g for w in geo[r['page']-1]['words'] if r['top']<=w['top']<r['bottom'] and 380<w['x0']<410 and re.fullmatch(r'\[\d+\]',w['text'])]
    # This official table prints both the primary and alternative Q5(f) [3].
    # Initial iterates [1] and the precision note 0.0542[3] lie outside the marks column.
    if p['examYear']==2024 and q['record']['question']=='5':self.assertEqual(allocations[-2:],[3,3]);allocations.pop()
    self.assertEqual(sum(allocations),q['record']['marks'],(q['record']['id'],allocations))
 def test_all_generated_variants_page_counts_and_hashes(self):
  for p in PAPERS:
   for q in p['questions']:
    for mode,field in [('compact','questionFile'),('working','workingQuestionFile'),('answers','answerFile')]:
     f=ROOT/q['record'][field];self.assertEqual(hashlib.sha256(f.read_bytes()).hexdigest(),q[mode+'SHA256']);self.assertEqual(len(PdfReader(f).pages),len(q[mode]))
 def test_essential_separate_booklet_tables_present_in_compact_versions(self):
  for year,n in [(2019,3),(2019,6),(2020,5),(2021,2),(2022,7)]:
   q=next(q for p in PAPERS if p['examYear']==year for q in p['questions'] if int(q['record']['question'])==n)
   self.assertTrue(any(r['source']=='answerBooklet' for g in q['compact'] for r in g))
if __name__=='__main__':unittest.main()
