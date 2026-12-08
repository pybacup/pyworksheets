"""Create a local versioned ZIP of the exact prepared website; no PDF/upload/DNS work."""
import hashlib,json,pathlib,subprocess,zipfile
ROOT=pathlib.Path(__file__).resolve().parents[2]
VERSION='pymaths-cloudflare-v1.0.0-rc.1'
def main():
    report=ROOT/'tmp/cloudflare-pages/production/build-report.json'
    build=json.loads(report.read_text())
    assert build['environment']=='production' and build['pdfFiles']==0 and not build['experimentalBatch']
    site=pathlib.Path(build['output']);destination=ROOT/'tmp/cloudflare-pages/releases'/VERSION
    destination.mkdir(parents=True,exist_ok=True)
    output=destination/(VERSION+'.zip')
    assert not output.exists(),'Release ZIP exists; preserve it instead of overwriting.'
    with zipfile.ZipFile(output,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as archive:
        for row in sorted(build['staticFiles'],key=lambda r:r['path']):
            data=(site/row['path']).read_bytes();assert len(data)==row['size'] and hashlib.sha256(data).hexdigest()==row['sha256']
            assert not row['path'].endswith('.pdf')
            entry=zipfile.ZipInfo(row['path'],date_time=(2026,12,8,0,0,0));entry.compress_type=zipfile.ZIP_DEFLATED
            archive.writestr(entry,data)
    commit=subprocess.check_output(['git','rev-parse',VERSION+'^{commit}'],cwd=ROOT,text=True).strip()
    result=dict(version=VERSION,checkpoint=commit,archive=str(output.relative_to(ROOT)),bytes=output.stat().st_size,sha256=hashlib.sha256(output.read_bytes()).hexdigest(),files=build['files'],uncompressedBytes=build['totalBytes'],pdfs=0,indexSHA256=build['indexSHA256'],manifestSHA256=build['manifestSHA256'])
    (destination/'release-artifacts.json').write_text(json.dumps(result,indent=2))
    (destination/'SHA256SUMS.txt').write_text(result['sha256']+'  '+output.name+'\n')
    print(json.dumps(result,indent=2))
if __name__=='__main__':main()
