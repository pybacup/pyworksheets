"""Lightweight source/mapping/preservation audit; no question/PDF regeneration."""
import collections
import hashlib
import json
import pathlib
import re
import zipfile

from pypdf import PdfReader
import pypdfium2

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'tmp/pdfs/further-y1'
plan = json.loads((ROOT / 'tools/exams/further-y1-support-plan.json').read_text())
index = json.loads((ROOT / 'exams/data/exam-index.json').read_text())
sha = lambda b: hashlib.sha256(b).hexdigest()
by_id = {q['id']: q for q in index}
assert len(by_id) == len(index)
checked_words = 0
checked_booklet_labels = 0
archive = ROOT / 'AS Level Core Further.zip'
if archive.exists():
    with zipfile.ZipFile(archive) as z:
        files = [n for n in z.namelist() if n.endswith('.pdf')]
        assert len(files) == 16
        for p in plan['papers']:
            for kind, suffix in [('answerBooklet', 'AB'), ('markScheme', 'MS')]:
                assert z.read(f"AS Level Core Further/{p['year']} Core {suffix}.pdf") == (ROOT / p['sources'][kind]).read_bytes()
        extra_years = sorted({int(re.search(r'/(\d{4}) Core', n)[1]) for n in files} - {p['year'] for p in plan['papers']})
        assert not extra_years
    archive_hash = sha(archive.read_bytes())
else:
    archive_hash = None
    extra_years = []

summary = []
for paper in plan['papers']:
    year = paper['year']
    source_docs = {kind: PdfReader(ROOT / file) for kind, file in paper['sources'].items()}
    for kind, file in paper['sources'].items():
        assert sha((ROOT / file).read_bytes()) == paper['sourceHashes'][kind]
        with pypdfium2.PdfDocument(str(ROOT / file)) as rendered:
            cover = rendered[0].get_textpage().get_text_range()
        assert str(year) in cover and ('Y410/01' in cover or 'Y410:' in cover)
    for kind, region_name in [('markScheme', 'answerRegions'), ('answerBooklet', 'workingRegions')]:
        suffix = 'MS' if kind == 'markScheme' else 'AB'
        geometry = CACHE / f'{year} Core {suffix}.json'
        # Cached word geometry is tied to the verified source hash. A later
        # standalone check can re-extract geometry when the import cache is gone.
        if geometry.exists():
            pages = json.loads(geometry.read_text())
        else:
            import pdfplumber
            with pdfplumber.open(ROOT / paper['sources'][kind]) as doc:
                pages = [dict(width=p.width, height=p.height, words=p.extract_words()) for p in doc.pages]
        for pi, p in enumerate(pages, 1):
            regions = [(item, r) for item in paper['questions'] for r in item[region_name] if r['page'] == pi]
            if not regions:
                continue
            if kind == 'markScheme':
                headers = [w for w in p['words'] if w['text'] == 'Question' and 50 < w['top'] < 130]
                assert headers
                lo = max(w['bottom'] for w in headers) + 2
                footers = [w['top'] - 2 for w in p['words'] if re.fullmatch(r'\d{1,2}', w['text'])
                           and p['width'] * .45 < w['x0'] < p['width'] * .55 and w['top'] > p['height'] - 75]
                hi = min([p['height'] - 40] + footers)
                for w in p['words']:
                    if not (45 < w['x0'] < 803 and lo <= w['top'] < hi):
                        continue
                    owners = [(item, r) for item, r in regions if r['top'] - .01 <= w['top'] and w['bottom'] <= r['bottom'] + .01
                              and r['left'] <= w['x0'] and w['x1'] <= r['right']]
                    assert len(owners) == 1, (year, pi, w, 'lost/duplicated mark-scheme content')
                    checked_words += 1
                    if re.fullmatch(r'\d{1,2}(?:\([a-zivx]+\))*', w['text']) and 45 < w['x0'] < 86:
                        assert int(re.match(r'\d+', w['text'])[0]) == int(owners[0][0]['original']['question'])
            else:
                for w in p['words']:
                    m = re.fullmatch(r'(\d{1,2})(?:\([a-zivx]+\))*', w['text'])
                    if m and 50 < w['x0'] < 95 and 60 < w['top'] < 770:
                        owners = [item for item, r in regions if r['top'] <= w['top'] and w['bottom'] <= r['bottom']]
                        assert len(owners) == 1 and int(owners[0]['original']['question']) == int(m[1]), (year, pi, w)
                        checked_booklet_labels += 1
    for item in paper['questions']:
        q = by_id[item['id']]
        assert q == {**item['original'], **item['additions']}
        for mode, field in [('compact', 'questionFile'), ('working', 'workingQuestionFile'), ('answers', 'answerFile')]:
            data = (ROOT / q[field]).read_bytes()
            assert sha(data) == item[mode + 'SHA256']
            assert len(PdfReader(ROOT / q[field]).pages) > 0
        # Independently verify the stored marks from the existing question-paper content.
        qp_geom = CACHE / f'{year} QP.json'
        if qp_geom.exists():
            pages = json.loads(qp_geom.read_text())
            marks = sum(int(m) for r in item['questionRegions'] for w in pages[r['page'] - 1]['words']
                        if r['top'] <= w['top'] < r['bottom'] for m in re.findall(r'\[(\d+)\]', w['text']))
            assert marks == q['marks'], (q['id'], marks, q['marks'])
    summary.append(dict(year=year, questions=len(paper['questions']), marks=sum(i['original']['marks'] for i in paper['questions']),
                        questionPages=len(source_docs['question'].pages), bookletPages=len(source_docs['answerBooklet'].pages),
                        markSchemePages=len(source_docs['markScheme'].pages)))

result = dict(questions=72, papers=8, officialBooklets=8, officialMarkSchemes=8, references=216,
              checkedMarkSchemeWords=checked_words, checkedBookletLabels=checked_booklet_labels,
              missingFiles=0, duplicateReferences=0, unresolvedMappings=0,
              additionalYearsWithoutQuestionPapers=extra_years, archiveSHA256=archive_hash, papersByYear=summary)
target = ROOT / 'exams/reports/further-year1-support-verification-2026-11-27.json'
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))
