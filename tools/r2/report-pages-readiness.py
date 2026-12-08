"""Summarise saved completed trials. No network, extraction or benchmark reruns."""
import collections
import hashlib
import html
import json
import pathlib
import re
import statistics
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'hosting/cloudflare'


def read(name):
    return json.loads((ROOT / name).read_text(encoding='utf-8'))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def median(rows, field):
    return statistics.median(r[field] for r in rows)


def table(headings, rows):
    esc = lambda value: html.escape(str(value))
    return '<div class="table"><table><thead><tr>' + ''.join('<th>' + esc(h) + '</th>' for h in headings) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>' + esc(v) + '</td>' for v in row) + '</tr>' for row in rows) + '</tbody></table></div>'


def main():
    gh = read('tmp/cloudflare-pages/benchmarks/github-pages.json')
    local = read('tmp/cloudflare-pages/benchmarks/local-emulator.json')
    build = read('tmp/cloudflare-pages/build-report.json')
    manifest_bytes = (ROOT / 'tools/r2/pdf-manifest.json').read_bytes()
    manifest = json.loads(manifest_bytes)
    index_bytes = (ROOT / 'exams/data/exam-index.json').read_bytes()
    index = json.loads(index_bytes)
    assert gh['passed'] and local['passed'] and not gh['errors'] and not local['errors']
    assert len(gh['generation']) == 120 and len(gh['previews']) == 144
    assert gh['manifestSHA256'] == local['manifestSHA256'] == sha(manifest_bytes)
    assert gh['fixtureSHA256'] == local['fixtureSHA256']
    assert sha(index_bytes) == manifest['sourceIndexSHA256'] == build['indexSHA256']
    assert index_bytes == subprocess.check_output(['git', 'show', 'HEAD:exams/data/exam-index.json'], cwd=ROOT)
    refs = [q[k] for q in index for k in ('questionFile', 'workingQuestionFile', 'answerFile')]
    identities = [tuple(str(q.get(k, '')) for k in ('qualification', 'tier', 'yearGroup', 'examBoard', 'paperCode', 'examYear', 'series', 'question')) for q in index]
    assert len(refs) == len(set(refs)) == 9348
    assert len(set(q['id'] for q in index)) == len(index) == 3116
    assert len(set(identities)) == 3116
    assert all((ROOT / r['path']).is_file() and (ROOT / r['path']).stat().st_size == r['size'] for r in manifest['objects'])
    assert manifest['objectCount'] == 9755 and manifest['totalBytes'] == 3289545141
    integrity = {'questions': 3116, 'papers': len(set(i[:-1] for i in identities)),
                 'individualPDFReferences': 9348, 'requiredPDFObjects': 9755,
                 'requiredPDFBytes': 3289545141, 'missingOrSizeChangedPDFs': 0,
                 'duplicateIDs': 0, 'duplicateQuestionIdentities': 0,
                 'indexUnchangedFromHEAD': True, 'indexSHA256': sha(index_bytes),
                 'manifestSHA256': sha(manifest_bytes),
                 'head': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
                 'stableTags': {t: subprocess.check_output(['git', 'rev-parse', t + '^{commit}'], cwd=ROOT, text=True).strip() for t in ('pyexams-v1.0.0', 'pyexams-v1.1.0')}}
    bundle_dir = pathlib.Path(build['output'])
    actual = [p for p in bundle_dir.rglob('*') if p.is_file()]
    assert len(actual) == build['files'] and not any(p.suffix.lower() == '.pdf' for p in actual)
    assert sum(p.stat().st_size for p in actual) == build['totalBytes']
    assert all(sha((bundle_dir / r['path']).read_bytes()) == r['sha256'] for r in build['staticFiles'])
    all_js = (ROOT / 'tmp/cloudflare-javascript-tests.log').read_text(encoding='utf-8')
    final_js = (ROOT / 'tmp/cloudflare-final-unit-tests.log').read_text(encoding='utf-8')
    passed_names = lambda s: set(re.findall(r'^✔ (.*?) \(', s, flags=re.M))
    assert 'ℹ fail 0' in all_js and 'ℹ fail 0' in final_js
    # Distinct test cases can share a title in different files. Keep Node's full
    # case count, then add only the new focused hosting cases, avoiding reruns.
    full_case_count = int(re.search(r'ℹ tests (\d+)', all_js).group(1))
    unique_js = full_case_count + len(passed_names(final_js) - passed_names(all_js))
    assert unique_js == 230
    integration = read('tmp/cloudflare-pages/integration/integration-report.json')
    materials = read('tmp/cloudflare-pages/materials/browser-report.json')
    smoke = read('tmp/cloudflare-pages/wrangler-smoke.json')
    assert integration['passed'] and materials['passed']
    assert [x['status'] for x in smoke] == [200, 200, 404, 404, 404]
    native_log = (ROOT / 'tmp/cloudflare-runtime-tests.log').read_text()
    assert 'PASS actual local workerd' in native_log and '30 concurrent warm' in native_log
    assert 'Ran 37 tests' in (ROOT / 'tmp/cloudflare-python-tests.log').read_text()
    generation = []
    for target in (20, 50, 80, 100, 200):
        for working in (False, True):
            for answers in (False, True):
                rows = [r for r in gh['generation'] if (r['target'], r['working'], r['answers']) == (target, working, answers)]
                cold = [r for r in rows if r['phase'] == 'cold']
                warm = [r for r in rows if r['phase'] == 'warm']
                assert len(cold) == len(warm) == 3 and all(r['a4'] for r in rows)
                generation.append({'marks': target, 'questions': len(rows[0]['questionIds']), 'working': working, 'answers': answers,
                                   'coldMedianMs': median(cold, 'totalMs'), 'warmMedianMs': median(warm, 'totalMs'),
                                   'warmTrialsMs': [r['totalMs'] for r in warm], 'warmNetworkMs': median(warm, 'networkMs'),
                                   'sourceBytes': sum(r['bytes'] for r in rows[0]['requests']),
                                   'outputBytes': rows[0]['outputBytes'] + rows[0]['answerBytes']})
    warm_reqs = [q for r in local['generation'] if r['phase'] == 'warm' for q in r['requests']]
    warnings = [
        'Real Cloudflare Pages/R2 timings, account usage and CPU metrics are pending approved staging deployment.',
        'GitHub cold phase is not controlled CDN cold: 24 preview requests were MISS and 48 were HIT; all 72 warm previews were HIT.',
        'The 200-mark compact+answers warm trials varied from 3.94 to 9.79 seconds; 2.58–8.29 seconds was recorded in sequential fetch waits, with about 1.36–1.50 seconds outside fetches.',
        'That 200-mark case transfers 51.36 MB and creates about 49.79 MB of PDFs. Physical iPad memory/performance and school Wi-Fi remain staging acceptance checks.',
        'Local Node/cache timings are simulation evidence only and cannot establish a real Cloudflare performance improvement or regression.',
        'Cache API is per data centre. Simultaneous cold requests can duplicate R2 reads before cache fill. Every warm PDF request still invokes a billed Function.',
        'Server-Timing records header/cache/R2 lookup work, not full body transfer time or provider-billed CPU. Browser total/network timings are reported separately.',
        'Benchmark sourceBytesTransferred covers previews, serial generation matrix and concurrent previews; it excludes static assets and the three concurrent paper builds.',
        'Small-sample medians/p95 and one-machine logical concurrency are not an SLA or a physical 30-iPad classroom test.'
    ]
    report = {'schemaVersion': 1, 'preparedOn': '2026-12-07', 'readiness': 'Ready for approval to deploy temporary pages.dev staging only; not production/cutover approval',
              'deploymentPerformed': False, 'dnsChanged': False, 'committed': False, 'pushed': False,
              'migrationMilestone': read('tools/r2/migration-complete.json'), 'integrity': integrity,
              'bundle': {k: v for k, v in build.items() if k != 'staticFiles'},
              'tests': {'uniqueJavaScriptTestsPassed': unique_js, 'completedFullJavaScriptRun': 225,
                        'finalFocusedHostingTests': 20, 'focusedPythonTestsPassed': 37,
                        'browserExportCombinations': 36, 'banks': 8, 'generatedPDFsValidated': 54,
                        'nativeRuntime': 'Passed, including largest 4,121,311-byte PDF and 30 concurrent warm range previews',
                        'wranglerSmoke': smoke, 'browserIntegration': integration, 'supplementalSourcePDFHashes': len(materials['sourceChecks']),
                        'supplementalInsertExportModes': len(materials['exports'])},
              'benchmarks': {'githubBaselineComplete': True, 'githubOrigin': gh['base'], 'githubTrials': 120,
                             'githubPreviewRequests': 144, 'generation': generation,
                             'githubPreviewSummary': gh['summary'], 'githubConcurrency': gh['concurrency'],
                             'githubConcurrentPaperBuilds': gh['concurrentPaperBuilds'],
                             'localSimulation': {'summary': local['summary'], 'warmGenerationCacheHits': sum(r['cache'] == 'HIT' for r in warm_reqs),
                                                 'warmGenerationRequests': len(warm_reqs), 'concurrency': local['concurrency']},
                             'realCloudflareComparison': 'Pending staging approval/deployment; no real Cloudflare regression verdict yet'},
              'runningCosts': {'currency': 'USD, before tax', 'accountWideAllowancesApply': True,
                               'r2StorageGB': 3.289545141, 'r2FreeStorageGBMonth': 10,
                               'r2FreeReadsPerMonth': 10000000, 'r2ExtraStoragePerGBMonth': 0.015,
                               'r2ExtraReadsPerMillion': 0.36, 'r2EgressCost': 0,
                               'workerFreeRequestsPerDay': 100000, 'workerFreeCPUmsPerRequest': 10,
                               'workerPaidBasePerMonth': 5, 'workerPaidIncludedRequestsPerMonth': 10000000,
                               'workerPaidIncludedCPUmsPerMonth': 30000000,
                               'workerExtraRequestsPerMillion': 0.30, 'workerExtraCPUmsPerMillion': 0.02,
                               'example80MarksWithAnswers': {'papersPerMonth': 5000, 'pdfRequestsPerPaper': 44, 'functionRequestsPerMonth': 220000, 'r2ReadsUpperBound': 220000},
                               'example200MarksWithAnswers': {'papersPerMonth': 5000, 'pdfRequestsPerPaper': 108, 'functionRequestsPerMonth': 540000, 'r2ReadsUpperBound': 540000},
                               'estimate': 'Potentially $0 inside available Free allowances, or $5/month paid Worker base inside included usage; no plan changes performed'},
              'warningsAndLimitations': warnings,
              'nextApprovalScope': ['Create a new staging-only Pages project if the chosen name is available', 'Bind private pymaths-pdfs without enabling public access', 'Deploy current generated bundle to a pages.dev preview only', 'Run real hash/export/range/cache and comparative performance checks', 'Report findings before any DNS/cutover or production approval']}
    (OUT / 'predeployment-report.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    generation_rows = [[r['marks'], r['questions'], 'Working' if r['working'] else 'Compact', 'Yes' if r['answers'] else 'No', f"{r['coldMedianMs']/1000:.3f}", f"{r['warmMedianMs']/1000:.3f}", f"{r['sourceBytes']/1e6:.2f}", 'Pending'] for r in generation]
    parallel = gh['concurrentPaperBuilds']
    sections = [
        '<h2>Decision and preservation</h2><p>Local preparation is complete. Approval requested only for temporary pages.dev staging, not for production or DNS cutover. No deployment has occurred. The bucket remains private according to the verified migration milestone supplied by the owner.</p>' + table(['Check', 'Result'], [['Questions / papers', '3,116 / 160'], ['Individual PDF references', '9,348 unique; present'], ['R2 object inventory', '9,755; 3,289,545,141 bytes'], ['Index', 'Byte-identical to HEAD'], ['Original PDFs / source references', 'Retained; no extraction or regeneration'], ['Stable releases', 'pyexams-v1.0.0 and pyexams-v1.1.0 preserved'], ['Git HEAD', integrity['head']], ['Website / DNS / GitHub Pages', 'Unchanged']]),
        '<h2>Delivery implementation</h2><p>The same-origin /exams/questions/, /exams/answers/ and /exams/source/ routes use a private EXAM_PDFS R2 binding. Only verified allowlisted keys can be read; mutation methods are rejected. There are no S3 credentials or external redirects in the frontend. The PDF engine and question records are unchanged.</p><p>Complete 200 representations are cached per edge data centre for 24 hours, keyed by origin, SHA-256 and namespace. Browser caching is one hour. Range/HEAD, strong ETags, conditional requests, inline preview and attachment downloads are covered. Cache-hit GET/HEAD needs no R2 read. Cold ranges fill the complete cache entry while returning only the requested bytes; partial PDFs are never stored as full objects.</p>' + table(['Bundle property', 'Result'], [['Bytes', f"{build['totalBytes']:,} ({build['totalBytes']/1e6:.3f} MB)"], ['Files / PDF files', f"{build['files']} / 0"], ['Worker bytes', f"{build['workerBytes']:,}"], ['PY Calculator', 'Included, v0.1'], ['Excluded', 'PDFs, tools/admin, tests, reports, samples, archives, CNAME, Jekyll config'], ['Staging indexing', 'robots.txt disallow plus noindex headers']]),
        '<h2>Completed tests</h2>' + table(['Coverage', 'Passed result'], [['JavaScript', f'{unique_js} unique tests: saved full run of 225 plus final focused run of 20 (15 overlap)'], ['Python migration / manifest checks', '37'], ['Main browser export matrix', '32 combinations / 8 banks'], ['Supplemental insert exports', '4 modes; shared insert fetched once and appended'], ['Generated PDF checks', '54 PDFs: A4, correct source headings and question order'], ['Private R2 native workerd', report['tests']['nativeRuntime']], ['Original source / correction hash checks', f"{len(materials['sourceChecks'])} PDFs; corrected compact/working variants retained"], ['Wrangler local server', 'Calculator and Exams 200; admin, migration manifest and Worker source 404'], ['Existing frontend', 'Calculator at four viewports, Games filtering, real Google Sheets and search'], ['Cloudflare compile/config', 'Compiled locally; local private R2 binding and staging vars recognised']]),
        '<h2>GitHub Pages baseline — completed, real network</h2><p>Three repeats per target/mode/phase; 120 generation trials, 144 preview requests, unchanged engine and identical deterministic GCSE Higher selections. Preview samples span all eight banks; the separate functional export matrix also covers all eight. Times below are median seconds. “Cold” means fresh client/query, not a purge of GitHub’s CDN: cold-phase previews observed 24 MISS and 48 HIT; all 72 warm previews were HIT.</p>' + table(['Marks', 'Questions', 'Question mode', 'Answers', 'GitHub cold s', 'GitHub warm s', 'Source MB', 'Real Cloudflare'], generation_rows),
        '<h2>Preview and concurrency baseline</h2>' + table(['GitHub preview phase', 'Requests', 'Median ms', 'p95 ms'], [[phase, gh['summary'][f'preview{phase.title()}Ms']['n'], f"{gh['summary'][f'preview{phase.title()}Ms']['median']:.1f}", f"{gh['summary'][f'preview{phase.title()}Ms']['p95']:.1f}"] for phase in ['cold', 'warm']]) + table(['Logical users', 'Phase', 'Requests', 'Median ms', 'p95 ms', 'Batch wall ms'], [[r['logicalUsers'], r['phase'], r['requests'], f"{r['latencyMs']['median']:.1f}", f"{r['latencyMs']['p95']:.1f}", f"{r['wallMs']:.1f}"] for r in gh['concurrency']]) + f"<p>Three simultaneous 80-mark compact builds: {parallel['wallMs']/1000:.3f} seconds batch wall time; individual builds {min(parallel['perUserMs'])/1000:.3f}–{max(parallel['perUserMs'])/1000:.3f} seconds. These clients share one computer and network; this is not three physical iPads.</p>",
        '<h2>Performance investigation and limits</h2><ul>' + ''.join('<li>' + html.escape(w) + '</li>' for w in warnings) + '</ul><p>No functional regressions were found locally. A real Cloudflare speed improvement or regression cannot be established before staging. The prepared comparator checks matching manifests/fixtures and reports generation, preview and concurrency regressions plus unconfirmed warm-cache evidence. It rejects local simulation reports as CDN evidence.</p>',
        '<h2>Local simulation — functional evidence only</h2><p>One repeat per matrix cell; 40 successful builds. All 714 warm generation PDF requests were cache HITs. At 30 logical warm preview users, 90/90 requests hit cache. Native workerd independently passed 30 concurrent 64-KiB previews of the largest source PDF. These local figures do not predict real edge latency or provider CPU billing.</p>',
        '<h2>Potential running costs</h2><p>USD before tax; checked 7 December 2026. Account-wide allowances apply. No billing changes have been made.</p>' + table(['Resource', 'Allowance / rate'], [['Current R2 storage', '3.290 GB; within shared 10 GB-month free allowance if available'], ['R2 reads', '10 million/month free; then $0.36/million'], ['Extra R2 storage', '$0.015/GB-month'], ['R2 egress', '$0'], ['Workers Free', '100,000 Function requests/day; 10 ms CPU/request'], ['Workers Paid', '$5/month base; 10 million requests + 30 million CPU-ms included'], ['Paid excess', '$0.30/million requests + $0.02/million CPU-ms'], ['Static frontend', 'No Function invocation for static routes'], ['80-mark+answers example', '5,000 papers/month × 44 PDFs = 220,000 Function requests; ≤220,000 R2 reads'], ['200-mark+answers example', '5,000 papers/month × 108 PDFs = 540,000 Function requests; ≤540,000 R2 reads']]) + '<p>These example read totals fit the R2 allowance. The Free daily limit can still be exceeded by concentrated use. Warm cache avoids R2 reads but not Function request billing. A $5 paid base gives more headroom within included usage; real account traffic and CPU must be checked after staging. Delivery writes no new R2 objects. Generated papers remain client-side, so there is no per-paper server storage growth.</p><p>Sources: <a href="https://developers.cloudflare.com/r2/pricing/">R2 pricing</a> · <a href="https://developers.cloudflare.com/pages/functions/pricing/">Pages Functions pricing</a> · <a href="https://developers.cloudflare.com/workers/platform/pricing/">Workers pricing</a></p>',
        '<h2>Staging approval scope and next checks</h2><ol>' + ''.join('<li>' + html.escape(s) + '</li>' for s in report['nextApprovalScope']) + '</ol><p>Proposed project name: pymaths-staging, subject to availability. Use an exact pages.dev preview hostname for comparisons; switching hostname changes cache identity. Keep pymaths.co.uk and GitHub Pages untouched. Staging will remain noindex. No production speed or cost approval is implied.</p><p>See <a href="README.md">implementation, commands and safeguards</a>, <a href="predeployment-report.json">structured report</a>, and the saved <a href="../../tmp/cloudflare-pages/benchmarks/github-pages.json">GitHub raw trials</a> / <a href="../../tmp/cloudflare-pages/benchmarks/local-emulator.json">local simulation</a>.</p>'
    ]
    page = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PY Maths — Cloudflare pre-deployment report</title><style>body{margin:0;background:#f2f6f3;color:#173e39;font:16px/1.65 system-ui}main{max-width:1180px;margin:auto;padding:24px}header,section{background:white;border:1px solid #d3e1d9;border-radius:16px;padding:24px;margin-bottom:22px}header{border-top:5px solid #d99a26}h1,h2{line-height:1.2;color:#134e4a}.status{background:#fff3d9;padding:14px;border-radius:9px}.table{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px;margin:16px 0}th,td{padding:10px;border-bottom:1px solid #d6e2db;text-align:left;vertical-align:top}th{background:#edf5f0}a{color:#115e59}li{margin:9px 0}@media print{body{background:white}main{padding:0}section{break-inside:auto}thead{display:table-header-group}tr{break-inside:avoid}.table{overflow:visible}table{font-size:10px}header,section{border:0;padding:12px}}</style><main><header><h1>PY Maths: Cloudflare pre-deployment report</h1><p class="status"><strong>Ready for staging approval only.</strong> Nothing committed, pushed, deployed or changed in DNS. Real Cloudflare performance results are pending an approved pages.dev deployment.</p><p>Prepared 7 December 2026 from completed saved benchmarks and local implementation tests. No full benchmark or extraction work was repeated after the interruption.</p></header>' + ''.join('<section>' + s + '</section>' for s in sections) + '</main></html>'
    (OUT / 'predeployment-report.html').write_text(page, encoding='utf-8')
    print(json.dumps({'report': str(OUT / 'predeployment-report.html'), 'integrity': integrity,
                      'uniqueJavaScriptTests': unique_js, 'baselineTrials': len(gh['generation']),
                      'bundleBytes': build['totalBytes'], 'realCloudflare': 'pending staging approval'}, indent=2))


if __name__ == '__main__':
    main()
