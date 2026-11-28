"""Match supplied Y410 booklets/schemes to existing records; never reclassify questions.

Coordinates are PDF points from the top; all page numbers are one-based.
The checked-in plan is the reviewable extraction manifest. No network requests.
"""
import collections
import hashlib
import json
import pathlib
import re
import zipfile

import pdfplumber

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'tmp/pdfs/further-y1'
PLAN = ROOT / 'tools/exams/further-y1-support-plan.json'
sha = lambda b: hashlib.sha256(b).hexdigest()
all_records = json.loads((CACHE / 'baseline-index.json').read_text())
bank = [q for q in all_records if q['qualification'] == 'A-Level Further Maths' and q.get('yearGroup') == 'Year 1']
plan = dict(baselineSHA256=sha(json.dumps(all_records, separators=(',', ':'), ensure_ascii=False).encode()),
            baseline=all_records, papers=[], issues=[])


def geometry(file):
    with pdfplumber.open(file) as doc:
        return [dict(width=p.width, height=p.height, words=p.extract_words(),
                     lines=p.lines, rects=p.rects) for p in doc.pages]


def reg(page, top, bottom, p, left=44, right=551):
    assert 0 <= top < bottom <= p['height']
    return dict(page=page, left=left, right=right, top=round(top, 3), bottom=round(bottom, 3))


def number(word):
    m = re.fullmatch(r'(\d{1,2})(?:\([a-zivx]+\))*', word['text'])
    return int(m[1]) if m else None


with zipfile.ZipFile(ROOT / 'AS Level Core Further.zip') as archive:
    for year in sorted({q['examYear'] for q in bank}):
        records = sorted([q for q in bank if q['examYear'] == year], key=lambda q: int(q['question']))
        count = len(records)
        assert [int(q['question']) for q in records] == list(range(1, count + 1))
        assert sum(q['marks'] for q in records) == 60
        base = 'exams/source/a-level-further-maths/year-1/pure'
        sources = dict(question=records[0]['sourceFile'])
        for kind, suffix, folder in [('answerBooklet', 'AB', 'answer-booklets'), ('markScheme', 'MS', 'mark-schemes')]:
            name = f'AS Level Core Further/{year} Core {suffix}.pdf'
            data = archive.read(name)
            target = f'{base}/{folder}/ocr-y410-01-{year}-' + ('answer-booklet.pdf' if suffix == 'AB' else 'ms.pdf')
            dest = ROOT / target
            dest.parent.mkdir(parents=True, exist_ok=True)
            if dest.exists():
                assert dest.read_bytes() == data, 'Refusing to replace existing source'
            else:
                dest.write_bytes(data)
            sources[kind] = target
        ps = {kind: geometry(ROOT / file) for kind, file in sources.items()}
        for kind, pages in ps.items():
            cover = ' '.join(w['text'] for w in pages[0]['words'])
            assert str(year) in cover and ('Y410/01' in cover or 'Y410:' in cover), (year, kind, cover)
        paper = dict(year=year, sources=sources, sourceHashes={k: sha((ROOT / v).read_bytes()) for k, v in sources.items()}, questions=[])

        # Existing question-paper numbers occupy the same left margin in all eight papers.
        starts = []
        for pi, p in enumerate(ps['question'], 1):
            for w in p['words']:
                n = number(w)
                if n == len(starts) + 1 and 45 < w['x0'] < 56 and 55 < w['top'] < 775:
                    starts.append(dict(question=n, page=pi, top=w['top'] - 5))
        assert len(starts) == count, (year, 'question starts', starts)
        qp = {n: [] for n in range(1, count + 1)}
        for i, s in enumerate(starts):
            nxt = starts[i + 1] if i + 1 < count else None
            for pi in range(s['page'], (nxt['page'] if nxt else len(ps['question'])) + 1):
                p = ps['question'][pi - 1]
                lo = s['top'] if pi == s['page'] else 55
                hi = nxt['top'] if nxt and pi == nxt['page'] else 775
                ws = [w for w in p['words'] if 44 < w['x0'] < 552 and lo <= w['top'] < hi]
                if not ws or any(w['text'] == 'BLANK' for w in ws):
                    continue
                # End-of-paper/copyright matter is excluded from a question's page mapping.
                if pi > s['page'] and not any(re.search(r'\[\d+\]', w['text']) for w in ws):
                    continue
                qp[s['question']].append(reg(pi, lo, min(hi, max(w['bottom'] for w in ws) + 3), p))
            marks = sum(int(m) for r in qp[s['question']] for w in ps['question'][r['page'] - 1]['words']
                        if r['top'] <= w['top'] < r['bottom'] for m in re.findall(r'\[(\d+)\]', w['text']))
            assert marks == records[i]['marks'], (year, s['question'], 'source/index marks', marks, records[i]['marks'])

        working = {n: [] for n in qp}
        for pi, p in enumerate(ps['answerBooklet'], 1):
            if pi == 1:
                continue
            here = [w for w in p['words'] if number(w) in working and 50 < w['x0'] < 95 and 60 < w['top'] < 770]
            unique = []
            for w in here:
                if not unique or unique[-1][0] != number(w):
                    unique.append((number(w), w['top'] - 8))
            for i, (n, top) in enumerate(unique):
                bottom = unique[i + 1][1] if i + 1 < len(unique) else 770
                # The 2018 final question uses the back page above the copyright block.
                copyright_y = [w['top'] for w in p['words'] if w['text'] in ['Copyright', 'Oxford'] and w['top'] > top + 20]
                if copyright_y:
                    bottom = min(bottom, min(copyright_y) - 5)
                working[n].append(reg(pi, top, bottom, p))

        answers = {n: [] for n in qp}
        current = None
        for pi, p in enumerate(ps['markScheme'], 1):
            headers = [w for w in p['words'] if w['text'] == 'Question' and 50 < w['top'] < 130]
            if not headers:
                continue  # General instructions, empty Qxx appendix and contact pages are not answers.
            head_bottom = max(w['bottom'] for w in headers)
            here = [w for w in p['words'] if number(w) in answers and 45 < w['x0'] < 86 and head_bottom < w['top'] < p['height'] - 45]
            unique = []
            for w in here:
                n = number(w)
                if unique and unique[-1][0] == n:
                    continue
                # Some matrix entries start above the number. Use the actual table row boundary.
                rules = [r['top'] for r in p['rects'] + p['lines']
                         if r['x0'] <= w['x0'] + 3 <= r['x1'] and r['x1'] - r['x0'] > 20
                         and r['bottom'] - r['top'] <= 1.3 and head_bottom <= r['top'] <= w['top']]
                unique.append((n, max(rules) if rules else w['top'] - 5))
            lo = head_bottom + 2
            if unique and unique[0][1] > lo + 20 and current:
                # Continuation before a new question on a shared page (2020 Q7).
                ws = [w for w in p['words'] if w['x0'] > 140 and lo < w['top'] < unique[0][1] - 1]
                if ws:
                    unique.insert(0, (current, lo))
            elif not unique and current:
                unique = [(current, lo)]  # 2019 Q3 alternative method, no repeated question number.
            # In the 2020 font, subtotal glyph boxes extend slightly below the
            # table rule. Split in the text-free gap, not through those marks.
            for i in range(1, len(unique)):
                n, boundary = unique[i]
                previous = unique[i - 1][1]
                above = [w['bottom'] for w in p['words'] if 45 < w['x0'] < 803 and previous <= w['top'] < boundary]
                below = [w['top'] for w in p['words'] if 45 < w['x0'] < 803 and boundary <= w['top'] < boundary + 35]
                if above and max(above) > boundary:
                    adjusted = max(above) + .2
                    assert below and adjusted < min(below), (year, pi, 'no safe text gap')
                    unique[i] = (n, adjusted)
            for i, (n, top) in enumerate(unique):
                footers = [w['top'] - 2 for w in p['words'] if re.fullmatch(r'\d{1,2}', w['text'])
                           and p['width'] * .45 < w['x0'] < p['width'] * .55 and w['top'] > p['height'] - 75]
                bottom = unique[i + 1][1] if i + 1 < len(unique) else min([p['height'] - 40] + footers)
                ws = [w for w in p['words'] if 45 < w['x0'] < 803 and top <= w['top'] < bottom]
                if not ws:
                    continue
                # Keep complete row height, diagrams and guidance; exclude the printed footer.
                rules = [r['bottom'] for r in p['rects'] + p['lines'] if r['x0'] < 120 and r['x1'] > 70
                         and r['bottom'] - r['top'] <= 1.3 and max(w['bottom'] for w in ws) <= r['top'] < bottom]
                end = min(rules) + 1 if rules else min(bottom, max(w['bottom'] for w in ws) + 5)
                answers[n].append(reg(pi, top, min(bottom, end), p, left=40, right=802))
                current = n

        for q in records:
            n = int(q['question'])
            assert working[n] and answers[n] and qp[n], (year, n, 'missing mapping')
            folder = pathlib.PurePosixPath(q['questionFile']).parent
            fields = dict(workingQuestionFile=str(folder / 'working-space' / (q['id'] + '.pdf')),
                          answerFile=str(pathlib.PurePosixPath(str(folder).replace('exams/questions/', 'exams/answers/')) / (q['id'] + '.pdf')),
                          sourcePages=sorted({r['page'] for r in qp[n]}),
                          answerBookletFile=sources['answerBooklet'], answerBookletPages=sorted({r['page'] for r in working[n]}),
                          answerSourceFile=sources['markScheme'], answerSourcePages=sorted({r['page'] for r in answers[n]}))
            assert not set(fields) & set(q), (q['id'], 'would replace existing metadata')
            paper['questions'].append(dict(id=q['id'], original=q, additions=fields, questionRegions=qp[n], workingRegions=working[n], answerRegions=answers[n], compactSHA256=sha((ROOT / q['questionFile']).read_bytes())))
        plan['papers'].append(paper)
        print(year, count, 'questions / 60 marks;', sum(len(v) for v in working.values()), 'booklet regions;', sum(len(v) for v in answers.values()), 'mark-scheme regions')

PLAN.write_text(json.dumps(plan, indent=2, ensure_ascii=False) + '\n', encoding='utf8')
print('Plan saved; index and compact PDFs unchanged.')
