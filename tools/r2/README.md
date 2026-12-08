# Private R2 examination PDF migration

Development/admin tooling only. Do not include `tools/` in a future public-site
deployment. Nothing here changes the website, DNS, Pages settings or question
records. This is a **copy**, not a move or destructive sync. Public bucket access
must remain disabled during migration.

Target: `pymaths-pdfs`, Standard storage. Use the bucket's account S3 endpoint;
Western Europe placement does not itself mean an EU-jurisdiction endpoint.
Copy the exact endpoint displayed in Cloudflare. An EU-jurisdiction account
endpoint is accepted if that is what the dashboard supplies.

## Prepared inventory

`pdf-manifest.json` contains the current question-index hash, source commit, and
each required PDF's original relative path, identical R2 object key, byte size,
SHA-256, resource role and referring question IDs. Its expected inventory is:

| Role | Objects | Bytes |
|---|---:|---:|
| Compact questions | 3,116 | 1,414,741,941 |
| Original-working-space questions | 3,116 | 775,726,237 |
| Official answers | 3,116 | 657,283,128 |
| Original examination papers | 160 | 201,810,943 |
| Original answer booklets | 70 | 139,271,651 |
| Original mark schemes | 160 | 87,511,848 |
| Original reading inserts | 8 | 11,389,536 |
| Prepared export reading inserts | 8 | 1,771,867 |
| Official correction notice | 1 | 37,990 |
| **Total** | **9,755** | **3,289,545,141** |

All 3,116 questions and 9,348 individual variants are covered. Repeated source
references become one object. Keys retain the complete `exams/` prefix, e.g.
`exams/answers/gcse/higher/p1/edexcel-1ma1-1h-2024-june-q14.pdf`.
No `output/`, development samples, reports, plans, tests or unrelated PDFs are
selected. The upload is driven by explicit index references, not a folder glob.

## 1. Install the local tools (PowerShell, Python 3.11 or later)

Run these commands in a normal local PowerShell terminal. Use an external virtual
environment so neither packages nor credentials enter the repository:

```powershell
Set-Location 'C:\Users\pybac\Documents\pyworksheets'
$r2Venv = Join-Path $env:LOCALAPPDATA 'PYMaths\r2-migration-venv'
py -3 -m venv $r2Venv
$r2Python = Join-Path $r2Venv 'Scripts\python.exe'
& $r2Python -m pip install -r .\tools\r2\requirements.txt
```

If `py` is unavailable, use the full path to an installed Python 3.11+ executable
for the `-m venv` command. No shell activation or execution-policy change is needed.
In a later terminal, set `$r2Venv` and `$r2Python` again; do not recreate the venv.

The script imports boto3 only for explicitly remote commands. Offline manifest
generation, planning and unit tests use the Python standard library.

## 2. Offline review first

```powershell
& $r2Python .\tools\r2\migrate_pdfs.py plan
```

This hashes every local required PDF, checks the index against the prepared
manifest and prints totals. It makes **no network requests** and needs no keys.
Expected totals: **9,755 objects; 3,289,545,141 bytes**.

The manifest was generated with:

```powershell
& $r2Python .\tools\r2\migrate_pdfs.py manifest
```

An identical existing manifest is retained. A different existing manifest is
never overwritten: use a new `--output` filename and review changes first.
Every subsequent command must use `--manifest <that-new-file>` if it is adopted.
A changed index or local PDF makes the current migration stop rather than
silently incorporating new content.

## 3. Securely configure this terminal session

Use the **S3 Access Key ID and Secret Access Key** generated with the R2 token.
The Cloudflare API bearer-token value is not a replacement for either S3 key.
Do not paste secrets into this chat, a script, `.env`, a command argument,
PowerShell profile, `setx`, GitHub files or committed configuration.

These masked prompts avoid putting literal credentials into PowerShell command
history. Environment variables exist only in this PowerShell process and its
children; the SDK needs their plaintext values in memory while signing requests.
Use your trusted Windows login/session, and do not enable SDK HTTP/debug logging.

```powershell
$r2Access = Read-Host 'R2 Access Key ID (masked)' -AsSecureString
$r2Secret = Read-Host 'R2 Secret Access Key (masked)' -AsSecureString
$env:R2_ACCESS_KEY_ID = [System.Net.NetworkCredential]::new('', $r2Access).Password
$env:R2_SECRET_ACCESS_KEY = [System.Net.NetworkCredential]::new('', $r2Secret).Password
$env:R2_ENDPOINT = Read-Host 'Exact R2 S3 HTTPS endpoint from Cloudflare'
Remove-Variable r2Access, r2Secret
```

Endpoint shape: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`, with no bucket
suffix. The script accepts only official HTTPS account R2 endpoints and signs
with region `auto`. It always targets `pymaths-pdfs`. It does not inherit unrelated
AWS profiles or credentials. Endpoint/account information is not a secret, but
there is no reason to commit your account-specific configuration.

The supplied token expires **14 December 2026**. Finish verification before its
actual dashboard expiry time. Expiry/access errors stop the script without
resetting progress; a renewed bucket-scoped credential pair can resume with the
same endpoint/manifest. Do not extend permissions or enable public access.

## Troubleshooting HTTP 400 before the pilot

The migration has been checked with **boto3 1.44.19 / botocore 1.44.19**. There is
no evidence that these versions need downgrading. A bare HEAD 400 cannot establish
the cause: HEAD error responses often omit the XML body that identifies the error.
The existing configuration already uses `when_required` for both checksum options.

From the **same PowerShell session that holds your R2 environment variables**, run:

```powershell
Set-Location 'C:\Users\pybac\Documents\pyworksheets'
$r2Python = Join-Path $env:LOCALAPPDATA 'PYMaths\r2-migration-venv\Scripts\python.exe'
& $r2Python .\tools\r2\migrate_pdfs.py diagnose
```

`diagnose` is strictly read-only. It makes a single bounded
`ListObjectsV2(Prefix='exams/', MaxKeys=1)` request and probes an object with HEAD.
It uploads nothing, prints no listed object names, does not hash the PDF inventory
again, and does not open or reset a migration checkpoint. An absent probe object
is expected, provided listing succeeds. Object Read & Write includes bucket-scoped
object listing; no Admin permission or public access is required.

Useful safe output includes:
- SDK versions and a redacted endpoint pattern, with the account ID omitted.
- Region `auto`, SigV4, path-style addressing and explicit payload signing.
- Both checksum configuration values; usual R2 key-format checks as booleans only.
- Actual signed-request booleans for optional checksums/trailers and the PUT
  create-only condition. The condition is expected only on PUT, not read requests.
- HTTP status, a known S3 code, request ID/Cloudflare ray where safe, a fixed hint
  and fixed reason categories. Raw error messages are deliberately not printed:
  signature errors can echo credentials, canonical requests or signed URLs.

The client explicitly disables S3 acceleration, dual-stack and FIPS endpoints.
It keeps TLS verification enabled. Optional read checksum-mode headers are removed
**before signing**; unsupported checksum/trailer headers are blocked locally.
`Content-MD5` on PUT is supported by R2 and retained. Full downloaded SHA-256
verification is independent of these optional SDK checksum features.

If HEAD returns 400 during a normal migration command, the tool also makes that
bounded read-only listing request to obtain a more informative XML S3 error. It
never treats 400 as an absent object and never bypasses existence checks.

Interpret the result before retrying:
- If the key-shape booleans are false, check that the S3 Access Key ID and Secret
  Access Key were copied, rather than the account ID or Cloudflare bearer token.
  True shape checks do not prove a key pair is valid. Whitespace, wrapping quotes,
  non-ASCII characters or the literal `System.Security.SecureString` are rejected
  locally without echoing the entered values. Use the masked prompts above again.
- `SignatureDoesNotMatch`/`AuthorizationHeaderMalformed`: check the matching S3
  key pair and exact account/jurisdiction endpoint from the dashboard.
- `AccessDenied`: check this bucket's token scope and expiry, not Admin access.
- `RequestTimeTooSkewed`: synchronise the Windows clock.
- A proxy-environment flag is informational. An HTML error instead of an XML
  S3 error can indicate an intervening network/proxy response; proxy URLs and
  their potential credentials are never printed.
- Western Europe placement is not the same as EU jurisdiction. Use the exact
  endpoint supplied by Cloudflare; do not change DNS to troubleshoot this.

Once diagnosis passes, retry only the pilot:

```powershell
& $r2Python .\tools\r2\migrate_pdfs.py pilot --diagnostics
```

Keep the existing manifest and checkpoint. Do not regenerate either or run bulk
upload merely to work around an error. If diagnosis fails, share only the tool's
safe `CONFIG`, `REQUEST`, `READ_ONLY` and `STOP` output, never your environment
variables or a botocore debug log. No real R2 request was made in the offline tests.

## 4. Required small pilot (only when ready to upload)

```powershell
& $r2Python .\tools\r2\migrate_pdfs.py pilot
```

The script chooses the smallest currently absent compact-question PDF. It:

1. Checks the complete local inventory before making remote requests.
2. Uses an atomic **`If-None-Match: *` create-only PUT** with PDF content type,
   Standard storage, transport MD5 and SHA-256 metadata.
3. Downloads the complete stored bytes through the authenticated S3 API and
   independently calculates SHA-256 and byte length. The download is streamed
   into the hash; it does not overwrite or create a local PDF.
4. Saves a pilot-success checkpoint only after a real PUT and successful readback.

It prints `PILOT PASSED` with the key. The uploaded PDF is a genuine required
resource, stays private, and counts toward the eventual migration. No throwaway
test object needs deleting. To choose a specific unoccupied manifest PDF, use
`pilot --key 'exams/...'`. A matching pre-existing object is read-verified but
cannot establish the first successful test PUT; choose another absent key.
Rerunning a previously successful pilot re-downloads and verifies that pilot.

**Do not begin bulk transfer unless the pilot has passed and its result has been
reviewed. No live pilot was run when these tools were prepared.**

## 5. Resumable, create-only bulk copy

For a staged first batch, then the full transfer:

```powershell
& $r2Python .\tools\r2\migrate_pdfs.py upload --limit 20 --workers 2
& $r2Python .\tools\r2\migrate_pdfs.py upload --workers 4
```

Bulk upload is blocked without the matching pilot-success checkpoint. The pilot
is downloaded and verified again before a bulk run starts. Four concurrent
objects is the default; `--workers 1` is available for a slow connection.

- Every newly uploaded object is fully downloaded and SHA-256 verified.
- A pre-existing object without a saved proof is downloaded and compared first.
  Identical content is adopted without a PUT. Different content stops the run;
  it is never overwritten, repaired or deleted automatically.
- Already verified objects are skipped only when HEAD still matches the saved
  size, ETag and Last-Modified value for this target and manifest. **ETag and
  user metadata are not substituted for SHA-256 verification.** Changed objects
  are downloaded again, and conflicting content stops processing.
- PUT uses `If-None-Match: *` even after HEAD, so another writer cannot be
  overwritten between the existence check and upload. 409/412 conflicts are
  resolved by a fresh HEAD and full readback, never an unconditional retry.
- On a failure, no new work is scheduled; at most the small in-flight batch can
  finish. Verified results are committed individually to the checkpoint.
- Interrupt with Ctrl+C if necessary. Rerun the same command to resume. An upload
  completed just before interruption but not checkpointed is safely discovered
  and downloaded for verification on the next run.
- A successful `--limit` run is explicitly reported as a partial pass. It is not
  proof that the whole collection has migrated. Unverified objects are scheduled
  first on later limited runs.

Checkpoint and OS lock files are under:
`%LOCALAPPDATA%\PYMaths\r2-migration\`.
SQLite transactions preserve progress on interruption; OS locks release when the
process exits. The checkpoint binds the bucket, endpoint and manifest hash and
stores object proofs and timestamps, **never credentials**. Do not delete it
between pilot and upload. A custom `--state` is allowed only outside the repo;
use that same path for all commands. Only one process can use a checkpoint.

Files are small enough for single-object PUTs: no multipart uploads or orphaned
multipart parts are created. There are no delete, overwrite, bucket-policy, ACL,
public-access, DNS or deployment operations in this tool.

## 6. Final independent verification

```powershell
& $r2Python .\tools\r2\migrate_pdfs.py verify --workers 4
```

This command never uploads. It ignores cached skip proofs and downloads **all
9,755 objects** again for SHA-256 and byte-length verification. A missing or
mismatched object fails the run. `success: true`, `processed: 9755` and
`fullPass: true` are required for a complete verification. The script verifies
the required manifest keys; it does not enumerate, synchronise or delete unrelated
objects. A bounded read-only listing diagnostic is used only on HEAD 400 errors.

One upload plus immediate readback transfers approximately **3.29 GB up and
3.29 GB down**. Final independent verification adds another **3.29 GB down**.
R2 remains private throughout. Migration alone will not fix Pages deployment:
publication/routing is a separate future change requiring review.

## 7. Clear the session after use

```powershell
Remove-Item Env:R2_ACCESS_KEY_ID, Env:R2_SECRET_ACCESS_KEY, Env:R2_ENDPOINT -ErrorAction SilentlyContinue
```

Close the terminal and revoke the temporary token after the final verification
and approved handover. Keep the non-secret checkpoint for the migration record.
Do not put credentials into a future website or public workflow.

## Focused offline tests

```powershell
& $r2Python -B -m unittest discover -s tests -p test_r2_migration.py -v
```

Tests use an in-memory S3 double, no real credentials or bucket. They cover the
inventory, conflicts/races, actual downloaded-hash checks, resume behaviour,
pilot gate, endpoint validation and external checkpoint binding.

Official references:
- https://developers.cloudflare.com/r2/examples/aws/boto3/
- https://developers.cloudflare.com/r2/api/s3/conditional-operations/
- https://developers.cloudflare.com/r2/reference/consistency/
- https://developers.cloudflare.com/r2/api/s3/api/
