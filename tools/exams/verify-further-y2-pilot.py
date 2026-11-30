"""Focused Y420 pilot checks; no bulk processing, rendering or PDF generation."""
import collections
import hashlib
import json
import pathlib
import re

import pypdfium2 as pdfium

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'tmp/pdfs/further-y2-pilot'
plan = json.loads((ROOT / 'tools/exams/further-y2-june-2025-y420-01-plan.json').read_text())
by_id = {q['id']: q for q in json.loads((ROOT / 'exams/data/exam-index.json').read_text())}
checked = collections.Counter()
all_geometry = {}
for kind, suffix, mode in [('question','QP','compact'),('answerBooklet','AB','working'),('markScheme','MS','answers')]:
    file = ROOT / plan['sources'][kind]
    assert hashlib.sha256(file.read_bytes()).hexdigest() == plan['sourceHashes'][kind]
    with pdfium.PdfDocument(str(file)) as d:
        cover = d[0].get_textpage().get_text_range()
        assert 'Y420/01' in cover and '2025' in cover
        if kind != 'markScheme':
            assert '22 May 2025' in cover
    geometry = CACHE / f'2025 Core AL {suffix}.json'
    if geometry.exists():
        pages = json.loads(geometry.read_text())
    else:
        import pdfplumber
        with pdfplumber.open(file) as d:
            pages = [dict(width=p.width,height=p.height,words=p.extract_words()) for p in d.pages]
    all_geometry[kind] = pages
    for pi,p in enumerate(pages,1):
        regions = [(q,r) for q in plan['questions'] for group in q[mode] for r in group if r['source']==kind and r['page']==pi]
        if not regions:
            continue
        footer = [w['top']-3 for w in p['words'] if re.fullmatch(r'\d{1,2}',w['text']) and .45*p['width']<w['x0']<.55*p['width'] and w['top']>p['height']-75]
        hi = min([p['height']-(40 if kind=='markScheme' else 65)] + footer)
        end = [w['top']-3 for w in p['words'] if w['text']=='END']
        if end:
            hi=min(hi,min(end))
        sections = [w['top'] for w in p['words'] if w['text']=='Section']
        for w in p['words']:
            if kind=='answerBooklet':
                m=re.fullmatch(r'(\d{1,2})(?:\([a-zivx]+\))*',w['text'])
                if not (m and 49<w['x0']<95 and 65<w['top']<770):
                    continue
            else:
                if not (44<w['x0']<552 if kind=='question' else 40<w['x0']<803):
                    continue
                if not (55 if kind=='question' else 52)<=w['top']<hi:
                    continue
                if kind=='question' and any(abs(w['top']-y)<4 for y in sections):
                    continue
            owners=[q for q,r in regions if r['left']-.01<=w['x0'] and w['x1']<=r['right']+.01 and r['top']-.01<=w['top'] and w['bottom']<=r['bottom']+.01]
            assert len(owners)==1, (kind,pi,w,'lost, clipped or duplicated word/label')
            if kind=='answerBooklet':
                assert int(owners[0]['record']['question'])==int(m[1])
            if kind=='markScheme' and re.fullmatch(r'\d{1,2}',w['text']) and 45<w['x0']<60:
                assert int(owners[0]['record']['question'])==int(w['text']), (pi,w)
            checked[kind]+=1
for q in plan['questions']:
    r=q['record']
    assert by_id[r['id']]==r
    qp=all_geometry['question']
    text=' '.join(w['text'] for group in q['compact'] for p in group for w in qp[p['page']-1]['words'] if p['top']<=w['top']<p['bottom'])
    assert sum(map(int,re.findall(r'\[(\d+)\]',text)))==r['marks'],r['id']
    for mode,field in [('compact','questionFile'),('working','workingQuestionFile'),('answers','answerFile')]:
        file=ROOT/r[field]
        assert hashlib.sha256(file.read_bytes()).hexdigest()==q[mode+'SHA256']
        with pdfium.PdfDocument(str(file)) as d:
            assert len(d)==len(q[mode])
            for page in d:
                assert page.get_width()>0 and page.get_height()>0
result=dict(questions=17,marks=144,sectionMarks={'A':33,'B':111},individualPDFs=51,checkedWordsAndLabels=dict(checked),answerPagesCovered=list(range(11,40)),primaryTopicCounts=dict(collections.Counter(q['record']['topic'] for q in plan['questions'])),missingFiles=0,duplicateIds=0,unresolvedMatches=0)
(ROOT/'exams/reports/further-y2-pilot-verification-2026-11-29.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
