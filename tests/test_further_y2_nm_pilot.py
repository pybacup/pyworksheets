"""Focused Y434 pilot content, source boundaries, response labels and official marks."""
import hashlib,json,pathlib,re,sys,unittest,logging
logging.getLogger('pypdf').setLevel(logging.ERROR)
from pypdf import PdfReader
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools/exams'))
from cache_further_y2_nm_sources import ensure_cache
ensure_cache()
PLAN=json.loads((ROOT/'tools/exams/further-y2-nm-june-2025-plan.json').read_text())
GEO={k:json.loads((ROOT/f'tmp/pdfs/further-y2-nm/2025-{k}.json').read_text()) for k in PLAN['sources']}
def words(item,mode):
 return [w for g in item[mode] for r in g for w in GEO[r['source']][r['page']-1]['words'] if r['top']<=w['top']<r['bottom'] and r['left']<=w['x0']<r['right']]
class NumericalMethodsYear2Pilot(unittest.TestCase):
 def test_official_numbering_and_marks(self):
  self.assertEqual([int(q['record']['question']) for q in PLAN['questions']],list(range(1,9)))
  self.assertEqual(sum(q['record']['marks'] for q in PLAN['questions']),60)
  for q in PLAN['questions']:
   self.assertEqual(sum(int(m) for w in words(q,'compact') for m in re.findall(r'\[(\d+)\]',w['text'])),q['record']['marks'])
   self.assertEqual(sum(int(m) for w in words(q,'answers') for m in re.findall(r'\[(\d+)\]',w['text'])),q['record']['marks'])
 def test_no_partially_clipped_content(self):
  for q in PLAN['questions']:
   for mode in ['compact','answers']:
    for g in q[mode]:
     for r in g:
      for w in GEO[r['source']][r['page']-1]['words']:
       if w['bottom']>r['top'] and w['top']<r['bottom'] and w['x1']>r['left'] and w['x0']<r['right']:
        self.assertTrue(w['top']>=r['top']-.2 and w['bottom']<=r['bottom']+.2 and w['x0']>=r['left']-.2 and w['x1']<=r['right']+.2,(q['record']['id'],mode,r,w))
 def test_all_original_response_labels_preserved_without_neighbours(self):
  pattern=r'\d+(?:\([a-zA-Z]+\))*'
  for q in PLAN['questions']:
   n=q['record']['question']
   expected=[w['text'] for p in GEO['answerBooklet'] for w in p['words'] if w['x0']<93 and 60<w['top']<775 and re.fullmatch(pattern,w['text']) and re.match('^'+n+r'(?:\(|$)',w['text'])]
   actual=[w['text'] for g in q['working'] for r in g if r['source']=='answerBooklet' for w in GEO['answerBooklet'][r['page']-1]['words'] if w['x0']<93 and r['top']<=w['top']<r['bottom'] and re.fullmatch(pattern,w['text'])]
   self.assertTrue(actual);self.assertEqual(actual,expected,q['record']['id'])
 def test_sources_and_archive_hashes_and_duplicate_diagnosis(self):
  inv=json.loads((ROOT/'exams/reports/further-y2-nm-resource-audit-2026-12-03.json').read_text())
  if (ROOT/inv['archive']).exists():self.assertEqual(hashlib.sha256((ROOT/inv['archive']).read_bytes()).hexdigest(),inv['archiveSHA256'])
  for r in inv['resources']:self.assertEqual(hashlib.sha256((ROOT/r['file']).read_bytes()).hexdigest(),r['sha256'])
  self.assertEqual(inv['missingResources'],[]);self.assertEqual(inv['duplicateContent'],1)
  self.assertEqual(inv['uniqueDocuments'],21);self.assertEqual(inv['markSchemes'],7)
  self.assertEqual(inv['initialMissingResources'],[dict(year=2021,kind='markScheme')])
 def test_every_variant_hash_and_page_count(self):
  for q in PLAN['questions']:
   for mode,field in [('compact','questionFile'),('working','workingQuestionFile'),('answers','answerFile')]:
    f=ROOT/q['record'][field];self.assertEqual(hashlib.sha256(f.read_bytes()).hexdigest(),q[mode+'SHA256']);self.assertEqual(len(PdfReader(f).pages),len(q[mode]))
 def test_official_discrepancies_preserved_without_unofficial_corrections(self):
  import pypdfium2 as pdfium
  self.assertEqual(PLAN['officialCorrections'],[])
  for n,required in [(1,['0.03028','0.1604']),(5,['2.262752','2.62726340'])]:
   q=PLAN['questions'][n-1]
   with pdfium.PdfDocument(str(ROOT/q['record']['answerFile'])) as doc:text='\n'.join(p.get_textpage().get_text_range() for p in doc)
   for value in required:self.assertIn(value,text)
if __name__=='__main__':unittest.main()
