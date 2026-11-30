"""Plan only June 2025 Y420. Preserve original OCR text/figures as vector regions."""
import hashlib
import json
import pathlib
import re
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / 'tmp/pdfs/further-y2-pilot'
sha = lambda b: hashlib.sha256(b).hexdigest()
baseline = [q for q in json.loads((ROOT / 'exams/data/exam-index.json').read_text()) if not q['id'].startswith('ocr-y420-01-2025-june-q')]
assert len(baseline) == 2889
sources = {}
with zipfile.ZipFile(ROOT / 'A Level Further Core Pure.zip') as z:
    for kind, suffix, folder, tail in [('question', 'QP', '', ''), ('answerBooklet', 'AB', 'answer-booklets/', '-answer-booklet'), ('markScheme', 'MS', 'mark-schemes/', '-ms')]:
        file = f'exams/source/a-level-further-maths/year-2/pure/{folder}ocr-y420-01-2025-june{tail}.pdf'
        data = z.read(f'A Level Further Core Pure/2025 Core AL {suffix}.pdf')
        target = ROOT / file
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.exists():
            assert target.read_bytes() == data
        else:
            target.write_bytes(data)
        sources[kind] = file
def geometry(kind, suffix):
    cached = CACHE / f'2025 Core AL {suffix}.json'
    if cached.exists():
        return json.loads(cached.read_text())
    import pdfplumber
    with pdfplumber.open(ROOT / sources[kind]) as doc:
        return [dict(width=p.width,height=p.height,words=p.extract_words(),lines=p.lines,rects=p.rects,
                     curves=[{k:v for k,v in g.items() if k not in ['stream','path']} for g in p.curves],
                     images=[{k:v for k,v in g.items() if k!='stream'} for g in p.images]) for p in doc.pages]
ps = {kind: geometry(kind, suffix) for kind, suffix in [('question', 'QP'), ('answerBooklet', 'AB'), ('markScheme', 'MS')]}


def region(source, page, top, bottom, left=44, right=551):
    p = ps[source][page - 1]
    assert 0 <= top < bottom <= p['height'] and 0 <= left < right <= p['width']
    return dict(source=source, page=page, left=left, right=right, top=round(top, 3), bottom=round(bottom, 3))


def groups(parts):
    result = []
    for part in parts:
        if not result or sum(r['bottom'] - r['top'] + 6 for r in result[-1]) + part['bottom'] - part['top'] > 710:
            result.append([])
        result[-1].append(part)
    return result


starts = []
for pi, p in enumerate(ps['question'], 1):
    for w in p['words']:
        if w['text'] == str(len(starts) + 1) and 45 < w['x0'] < 56 and 55 < w['top'] < 775:
            starts.append(dict(n=len(starts) + 1, page=pi, top=w['top'] - 5))
assert len(starts) == 17
# Q13's opening dy/dx fraction extends above the question-number baseline.
# Split in the preceding whitespace so its numerator is never clipped into Q12.
next(s for s in starts if s['n']==13)['top'] = 494
questions = {n: [] for n in range(1, 18)}
marks = {}
for i, start in enumerate(starts):
    nxt = starts[i + 1] if i + 1 < len(starts) else None
    n = start['n']
    for pi in range(start['page'], (nxt['page'] if nxt else 9) + 1):
        p = ps['question'][pi - 1]
        lo = start['top'] if pi == start['page'] else 55
        hi = nxt['top'] if nxt and pi == nxt['page'] else 775
        endings = [w['top'] - 3 for w in p['words'] if w['text'] == 'END' and w['top'] > lo]
        hi = min([hi] + endings)
        ws = [w for w in p['words'] if 44 < w['x0'] < 552 and lo <= w['top'] < hi]
        section_rows = [w['top'] for w in p['words'] if w['text']=='Section']
        ws = [w for w in ws if not any(abs(w['top']-y)<4 for y in section_rows)]
        if ws:
            questions[n].append(region('question', pi, lo, min(hi, max(w['bottom'] for w in ws) + 5)))
    marks[n] = sum(int(m) for r in questions[n] for w in ps['question'][r['page'] - 1]['words'] if r['top'] <= w['top'] < r['bottom'] for m in re.findall(r'\[(\d+)\]', w['text']))
assert list(marks.values()) == [4, 4, 5, 7, 4, 9, 8, 7, 10, 4, 14, 8, 11, 10, 9, 12, 18]
assert sum(marks.values()) == 144 and sum(marks[n] for n in range(1, 7)) == 33

booklet = {n: [] for n in questions}
for pi, p in enumerate(ps['answerBooklet'], 1):
    if not 2 <= pi <= 22:
        continue
    here = []
    for w in p['words']:
        m = re.fullmatch(r'(\d{1,2})(?:\([a-zivx]+\))*', w['text'])
        if m and int(m[1]) in booklet and 49 < w['x0'] < 95 and 65 < w['top'] < 770:
            n = int(m[1])
            if not here or here[-1][0] != n:
                here.append((n, w['top'] - 8))
    assert here, (pi, 'booklet continuation must have an owner')
    for i, (n, top) in enumerate(here):
        bottom = here[i + 1][1] if i + 1 < len(here) else 770
        if pi == 2:  # Shared border at 428.03: preserve both complete answer regions.
            if n == 1:
                bottom = 428.5
            else:
                top = 427.5
        booklet[n].append(region('answerBooklet', pi, top, bottom))

# Reviewed physical PDF pages. Headerless alternative methods remain with their
# preceding question: Q9 p22, Q11 p26, Q13 p30, Q16 pp35/37 in particular.
answer_pages = {1:[11],2:[12],3:[13],4:[14],5:[15],6:[16],7:[17],8:[18,19],9:[20,21,22],10:[23],11:[24,25,26],12:[27,28],13:[29,30],14:[31,32],15:[33],16:[34,35,36,37],17:[38,39]}
assert sorted(v for pages in answer_pages.values() for v in pages) == list(range(11, 40))
answers = {}
for n, pages in answer_pages.items():
    answers[n] = []
    for pi in pages:
        p = ps['markScheme'][pi - 1]
        footers = [w['top'] - 3 for w in p['words'] if re.fullmatch(r'\d{1,2}', w['text']) and .45 * p['width'] < w['x0'] < .55 * p['width'] and w['top'] > p['height'] - 75]
        hi = min([p['height'] - 40] + footers)
        ws = [w for w in p['words'] if 40 < w['x0'] < 803 and 52 <= w['top'] < hi]
        graphics = [g for g in p['lines'] + p['rects'] + p['curves'] + p['images'] if g['x0'] >= 40 and g['x1'] <= 803 and g['top'] >= 52 and g['bottom'] < hi]
        bottom = min(hi, max([w['bottom'] for w in ws] + [g['bottom'] for g in graphics]) + 3)
        answers[n].append([region('markScheme', pi, 52, bottom, 40, 802)])

# One precise primary, plus genuinely assessed secondary skills. Existing Further
# labels are reused for the common Y410/Y420 skills rather than renamed.
labels = {
1:('Complex Numbers','Solving a complex equation',['Arithmetic with complex numbers'],[]),
2:('Vectors','Angles between planes',['Scalar product'],[]),
3:('Series','Summation formulae',['Finite sums'],[]),
4:('Matrices','Inverse of a product of matrices',['Matrix multiplication and inverse'],[]),
5:('Roots of Polynomials','Transformed roots',['Relations between roots'],[]),
6:('Polar Coordinates','Area enclosed by a polar curve',['Cartesian and polar conversion','Polar equations'],['Calculus']),
7:('Calculus','Integration using partial fractions',['Partial fractions','Definite integration','Integration'],[]),
8:('Proof by Induction','Proof by induction with differentiation',['Differentiation','Maclaurin series'],['Calculus','Series']),
9:('Complex Numbers','Roots of unity',['Argand diagrams','Modulus-argument form and powers','Trigonometry'],['Roots of Polynomials']),
10:('Calculus','Integration using inverse trigonometric functions',['Completing the square','Definite integration','Integration'],[]),
11:('Vectors','Vector geometry in three dimensions',['Intersecting lines in three dimensions','Distance between parallel lines','Scalar product'],[]),
12:('Roots of Polynomials','Relations between roots',['Complex roots of a quartic'],['Complex Numbers']),
13:('Differential Equations','Integrating factors',['First order differential equations','Stationary points','Differential equations'],['Calculus']),
14:('Hyperbolic Functions','Hyperbolic identities',['Hyperbolic equations','Matrix transformations and determinant','Exponentials and logarithms'],['Matrices']),
15:('Series','Complex geometric series',['Geometric series','Complex exponentials'],['Complex Numbers']),
16:('Calculus','Definite integration',['Volumes of revolution','Area under a curve','Integration'],[]),
17:('Differential Equations','Differential equation modelling',['First order differential equations','Second order differential equations','Initial conditions','Modelling','Differential equations'],[])
}
taxonomy = ['Proof by Induction','Complex Numbers','Matrices','Vectors','Roots of Polynomials','Series','Calculus','Polar Coordinates','Hyperbolic Functions','Differential Equations']
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
plan = dict(paperCode='Y420/01',examYear=2025,series='June',questionCount=17,totalMarks=144,baselineCount=len(baseline),baselineSHA256=sha(json.dumps(baseline,ensure_ascii=False,separators=(',',':')).encode()),sources=sources,sourceHashes={k:sha((ROOT/v).read_bytes()) for k,v in sources.items()},taxonomy=taxonomy,specification='https://www.ocr.org.uk/qualifications/as-and-a-level/further-mathematics-b-mei-h635-h645-from-2017/specification-at-a-glance/',questions=[])
for n in range(1, 18):
    topic, subtopic, subs, topics = labels[n]
    ident = f'ocr-y420-01-2025-june-q{n}'
    branch = f'a-level-further-maths/year-2/pure/{slug(topic)}'
    record = dict(id=ident,qualification='A-Level Further Maths',yearGroup='Year 2',component='Pure',tier='',examBoard='OCR',qualificationName='A Level Further Mathematics B (MEI)',paper='P1',paperNumber=1,paperCode='Y420/01',paperName='Core Pure',examYear=2025,series='June',examDate='2025-05-22',question=str(n),marks=marks[n],section='A' if n<=6 else 'B',topic=topic,topics=[topic]+topics,subtopic=subtopic,subtopics=[subtopic]+subs,questionFile=f'exams/questions/{branch}/{ident}.pdf',workingQuestionFile=f'exams/questions/{branch}/working-space/{ident}.pdf',answerFile=f'exams/answers/{branch}/{ident}.pdf',sourceFile=sources['question'],sourcePages=sorted({r['page'] for r in questions[n]}),answerBookletFile=sources['answerBooklet'],answerBookletPages=sorted({r['page'] for r in booklet[n]}),answerSourceFile=sources['markScheme'],answerSourcePages=answer_pages[n])
    plan['questions'].append(dict(record=record,compact=groups(questions[n]),working=groups(questions[n]+booklet[n]),answers=answers[n]))
target = ROOT / 'tools/exams/further-y2-june-2025-y420-01-plan.json'
if target.exists():
    prior = json.loads(target.read_text())
    for q in plan['questions']:
        old = next((x for x in prior['questions'] if x['record']['id']==q['record']['id']),{})
        for mode in ['compact','working','answers']:
            if mode+'SHA256' in old:
                q[mode+'SHA256'] = old[mode+'SHA256']
target.write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
for q in plan['questions']:
    r=q['record'];print(r['question'],r['marks'],r['topic'],r['subtopic'],'QP',r['sourcePages'],'AB',r['answerBookletPages'],'MS',r['answerSourcePages'])
