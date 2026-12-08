"""Summarise saved real staging trials; never deploy or rerun benchmarks."""
import collections, datetime, hashlib, html, json, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
def read(p):
    return json.loads((ROOT / p).read_text(encoding='utf-8-sig'))
def table(head, rows):
    esc=lambda v:html.escape(str(v))
    return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+esc(x)+'</th>' for x in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+esc(x)+'</td>' for x in r)+'</tr>' for r in rows)+'</tbody></table></div>'
def milliseconds(v): return f'{v:.1f}'
def percent(v): return 'n/a' if v is None else f'{v:+.1f}%'
def main():
    baseline=read('tmp/cloudflare-pages/benchmarks/github-pages.json')
    stage=read('tmp/cloudflare-pages/benchmarks/cloudflare-staging.json')
    comparison=read('tmp/cloudflare-pages/benchmarks/comparison.json')
    integration=read('tmp/cloudflare-pages/staging-integration/integration-report.json')
    materials=read('tmp/cloudflare-pages/staging-materials/browser-report.json')
    account=read('tmp/cloudflare-pages/account-status.json')
    tail=read('tmp/cloudflare-pages/tail-summary.json')
    investigation=read('tmp/cloudflare-pages/performance-investigation.json')
    pdfcheck=read('tmp/cloudflare-pages/staging-pdf-review/verification.json')
    dashboard=read('hosting/cloudflare/staging-dashboard-verification.json')
    calculator=read('tmp/cloudflare-pages/staging-calculator/browser-report.json')
    http=read('tmp/cloudflare-pages/http-verification.json')
    build=read('tmp/cloudflare-pages/build-report.json')
    index=read('exams/data/exam-index.json')
    assert stage['passed'] and integration['passed'] and materials['passed']
    assert not stage.get('localSimulation') and stage['base'].endswith('.pages.dev/')
    assert len(index)==3116
    assert hashlib.sha256((ROOT/'exams/data/exam-index.json').read_bytes()).hexdigest()=='bf6b26af39ddc211208c791b582d5be6806dcbd0fdfc22d0e9f7389fe518ac6c'
    assert subprocess.run(['git','diff','--quiet','HEAD','--','exams/data/exam-index.json','index.html','pyexams.html','calculator.html','worksheets.html','games.html'],cwd=ROOT).returncode==0
    banks=collections.defaultdict(list)
    for q in index:
        key=' / '.join(filter(None,[q['qualification'],q.get('tier') or q.get('yearGroup'),q.get('component') if q['qualification']=='A-Level Further Maths' else None]))
        banks[key].append(q)
    assert len(banks)==8
    bankrows=[]
    for name,qs in banks.items():
        papers={(q['paperCode'],q['examYear'],q.get('series')) for q in qs}
        bankrows.append([name,len(qs),len(papers),', '.join(map(str,sorted({q['examYear'] for q in qs}))),*[sum(bool(q.get(f)) for q in qs) for f in ['questionFile','workingQuestionFile','answerFile']]])
    report={'generatedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'stagingURL':stage['base'],'deployment':'0b4a4047-344d-4d2f-be8c-8867c754135f','gitHEAD':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),'build':build,'banks':bankrows,'benchmarks':comparison,'stagingSummary':stage['summary'],'baselineSummary':baseline['summary'],'integration':integration,'materials':materials,'pdfVerification':pdfcheck,'account':account,'tail':tail,'investigation':investigation,'tests':{'javascript':231,'python':37,'stagingPDFs':54},'recommendation':'Keep staging available for review; do not switch the live domain yet. Investigate bounded parallel PDF loading before migration approval. No exporter or UI changes have been made.','limitations':['Single computer and UK/LHR connection; logical concurrency, not independent physical iPads.','Three generation repeats per cell: p95 equals worst observed sample, not a production SLA.','GitHub CDN cold state cannot be forced; Cloudflare cold partitions deliberately bypass this Worker cache.','Tail captures a subset at integer-ms precision; Analytics returned no rows, so account-wide billable totals are not confirmed.','Current login cannot read R2 management privacy settings (HTTP 403); no bucket settings were changed; the user-reported private configuration was retained.','No billing plan, DNS, GitHub Pages, repository main or R2 public-access settings changed.']}
    report['observedMainBenchmarkRequests']=sum(len(x['requests']) for x in stage['generation'])+len(stage['previews'])+sum(x['requests'] for x in stage['concurrency'])
    assert calculator['passed'] and dashboard['bucket']['privacyConfirmed']
    report['dashboard']=dashboard
    report['calculator']=calculator
    report['httpVerification']=http
    assert http['passed']
    report['limitations']=[x for x in report['limitations'] if not x.startswith('Current login cannot read R2')]
    rowdata=[]
    for r in comparison['rows']:
        rowdata.append([r['target'],'Working' if r['working'] else 'Compact','Yes' if r['answers'] else 'No',r['phase'],*[milliseconds(r[k][m]) for m in ['median','p95','max'] for k in ['baseline','staging']],*[percent(r['percentDifference'][m]) for m in ['median','p95','max']]])
    previewrows=[]
    for r in comparison['previews']:
        previewrows.append([r['phase'],*[milliseconds(r[k][m]) for m in ['median','p95','max'] for k in ['baseline','staging']],*[percent(r['percentDifference'][m]) for m in ['median','p95','max']]])
    concurrentrows=[]
    for r in comparison['concurrency']:
        concurrentrows.append([r['logicalUsers'],r['phase'],r['requests'],*[milliseconds(r[k][m]) for m in ['median','p95','max'] for k in ['baseline','staging']],r['stagingCacheHits'],*[percent(r['percentDifference'][m]) for m in ['median','p95','max']]])
    performance_head=['Marks','Mode','Answers','Cache','GH median ms','CF median ms','GH p95 ms','CF p95 ms','GH worst ms','CF worst ms','Median change','p95 change','Worst change']
    sections=[f'<h1>PY Maths — Cloudflare staging verification</h1><p><a href="{html.escape(stage["base"])}">Open staging website</a></p><p>Staging only. Existing pymaths.co.uk and GitHub Pages remain unchanged. Negative percentage changes mean faster Cloudflare timings.</p>',
      '<h2>Preserved question bank</h2>'+table(['Bank','Questions','Papers','Years','Compact','Working','Answers'],bankrows),
      '<h2>Identical export workload — all measured timings</h2><p>Three repeats per cell. With only three observations, p95 is the worst observation. These are exploratory measurements, not an SLA. Cold Cloudflare partitions are verified against cache headers; GitHub CDN cold state cannot be controlled.</p>'+table(performance_head,rowdata),
      '<h2>Individual PDF previews</h2>'+table(['Cache','GH median ms','CF median ms','GH p95 ms','CF p95 ms','GH worst ms','CF worst ms','Median change','p95 change','Worst change'],previewrows),
      '<h2>Concurrent PDF users</h2>'+table(['Users','Cache','Requests','GH median ms','CF median ms','GH p95 ms','CF p95 ms','GH worst ms','CF worst ms','CF HITs','Median change','p95 change','Worst change'],concurrentrows),
      '<h2>Cache evidence</h2><pre>'+html.escape(json.dumps(comparison['cacheEvidence'],indent=2))+'</pre>',
      '<h2>Three simultaneous 80-mark builds</h2><pre>'+html.escape(json.dumps(comparison['concurrentPaperBuilds'],indent=2))+'</pre>',
      '<h2>Actual runtime telemetry</h2><p>Tail values are actual staging execution data, at integer-ms precision; not a complete billing ledger. Zero means below the reported resolution, not free computation.</p><pre>'+html.escape(json.dumps(tail,indent=2))+'</pre><h3>Cloudflare Analytics response</h3><pre>'+html.escape(json.dumps(account['analytics'],indent=2))+'</pre>',
      '<h2>Dashboard usage and privacy confirmation</h2><p>Read-only dashboard inspection independently confirmed the R2 public development URL is disabled, no custom domain is assigned and Standard/Western Europe is retained. During the recent 30-minute test window the dashboard reported approximately 2.56k Class B operations, zero Class A operations and no errors. Earlier migration traffic is excluded from that window. Pages Metrics with Preview selected still had no data; account-wide Function billing totals remain unconfirmed.</p><p>The live-tail subset covers 480 successful executions, 340 reported CPU-ms in total, median/p95 1 ms and worst 20 ms. Two observations exceeded 10 ms (12 and 20 ms) without failure. Cloudflare documents CPU rollover; these successes do not guarantee Free-plan headroom for every future request. Consider the $5 Paid base for production headroom only after approval; no plan was purchased.</p><pre>'+html.escape(json.dumps(dashboard,indent=2))+'</pre>',
      '<h2>Regression investigation and recommendation</h2><p><strong>Do not migrate the live domain yet.</strong> All warm PDF requests hit the edge cache, so cache misses do not explain warm regressions. Repeated warm responses report roughly 4–6 ms of Worker cache/header work and no R2 lookup. A targeted follow-up disabled live tailing and alternated ten warmed requests per host for three PDF sizes in Node and Chrome. All bytes matched SHA-256. Cloudflare remained slower, so logging or a failed cache is not the sole explanation.</p><p>In Chrome, median warm downloads ranged from 31.1–46.0 ms on Cloudflare versus 15.1–31.6 ms on GitHub. The tested connections negotiated HTTP/3 and HTTP/2 respectively; Node also showed a difference, so this is not established as an HTTP/3-only problem. The current exporter loads PDFs serially, accumulating per-object latency. For 200-mark working-space papers with answers, median network time rose from 2.22 to 4.42 seconds while non-network processing stayed close (0.82 vs 0.78 seconds). In some 80/100-mark cells browser processing also varied materially; those differences cannot be assigned to Cloudflare server CPU.</p><p>The apparently faster warm 200-mark compact+answers median includes two slow GitHub baseline observations (9.46/9.79 seconds). GitHub also achieved 3.94 seconds in that cell; keep the raw distribution visible. A later approved change could test bounded parallel loading while preserving question order; no such engine change was made here. Physical school iPad/Wi-Fi trials remain necessary.</p><pre>'+html.escape(json.dumps(investigation['summary'],indent=2))+'</pre>',
      '<h2>Functional verification</h2><pre>'+html.escape(json.dumps({'integration':integration,'materials':materials},indent=2))+'</pre>',
      '<h2>Regression tests and PDF checks</h2><p>231/231 JavaScript tests and 37/37 Python tests passed. All 54 staging sample PDFs passed A4, source-heading and ordering checks. Representative compact, working-space and official-answer pages were rendered and visually inspected.</p>',
      '<h2>Calculator and navigation</h2><p>All 22 active Calculator keys, exact fraction/decimal arithmetic, BIDMAS, brackets, negative numbers, Ans, errors, keyboard and touch interactions passed against staging. Seven viewport sizes include desktop, iPad portrait/landscape and mobile. The homepage fourth card remains bottom-right on two-column layouts. These are Chrome viewport simulations, not physical Safari/iPad hardware tests.</p>',
      '<h2>Deployed PDF delivery protocol</h2><p>The largest required PDF (4,121,311 bytes) passed complete SHA-256 verification and 30 concurrent warm suffix-range previews. HEAD, byte-exact 206 ranges, conditional ETag 304 and attachment downloads passed. POST was rejected. Worker source, migration manifest, admin importer and unknown PDFs returned 404.</p><p>Use the r2-staging preview URL above. This separate project has no production deployment or custom domain; its bare project hostname therefore returns 404 by design.</p>',
      '<h2>Potential costs</h2><p>3.290 GB of Standard R2 fits the shared 10 GB-month allowance; R2 includes 10 million reads monthly and free egress. Above allowance, storage is $0.015/GB-month and reads $0.36/million. Pages Functions Free allows 100,000 daily requests and 10 ms CPU per invocation. Paid starts at $5/month including 10 million requests and 30 million CPU-ms; excess $0.30/million requests and $0.02/million CPU-ms. No paid plan was enabled.</p><p>5,000 worksheets/month at the measured fixture sizes mean approximately 220,000 Function requests for 80-mark papers with answers or 540,000 for 200-mark papers with answers, plus any inserts, previews and retries. Warm cache hits still invoke the Function, but avoid R2 reads. The estimates are not an invoice and assume unused shared allowances.</p><p><a href="https://developers.cloudflare.com/r2/pricing/">R2 pricing</a> · <a href="https://developers.cloudflare.com/workers/platform/pricing/">Workers and Pages Functions pricing</a></p>',
      '<h2>Investigation flags</h2><pre>'+html.escape(json.dumps({k:comparison[k] for k in ['investigate','previewWarnings','concurrencyWarnings']},indent=2))+'</pre>',
      '<h2>Limits and unchanged production</h2><ul>'+''.join('<li>'+html.escape(x)+'</li>' for x in report['limitations'])+'</ul>']
    dest=ROOT/'hosting/cloudflare';dest.mkdir(exist_ok=True)
    (dest/'staging-report.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    (dest/'staging-report.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PY Maths Cloudflare staging results</title><style>body{font:16px/1.5 system-ui,sans-serif;color:#183b38;background:#f6faf8;margin:28px auto;padding:0 20px;max-width:1500px}h1,h2{color:#125b55}h2{margin-top:40px}.scroll{overflow:auto}table{border-collapse:collapse;background:white;width:100%;font-size:13px}th,td{padding:9px;border:1px solid #d1dedb;text-align:left;white-space:nowrap}th{background:#e0efea}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;padding:16px;border:1px solid #d1dedb}a{color:#125b55}</style>'+''.join(sections)+'</html>',encoding='utf8')
    print('Saved hosting/cloudflare/staging-report.html and staging-report.json')
if __name__=='__main__': main()
