"""Development-only, create-only R2 migration. No website changes or deletions.

manifest/plan are offline. pilot/upload/verify explicitly use the private S3 API.
Credentials come only from process environment; checkpoints live outside the repo.
"""
import argparse
import base64
import collections
import concurrent.futures as futures
import contextlib
import datetime
import hashlib
import json
import logging
import os
import pathlib
import re
import sqlite3
import subprocess
import sys
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[2]
BUCKET = "pymaths-pdfs"
INDEX = "exams/data/exam-index.json"
DEFAULT_MANIFEST = ROOT / "tools/r2/pdf-manifest.json"
MAX_PDF_BYTES = 80 * 1024 * 1024
FIELDS = {
    "questionFile": ("compact-question", "exams/questions/"),
    "workingQuestionFile": ("working-space-question", "exams/questions/"),
    "answerFile": ("official-answer", "exams/answers/"),
    "sourceFile": ("original-question-paper", "exams/source/"),
    "answerBookletFile": ("original-answer-booklet", "exams/source/"),
    "answerSourceFile": ("original-mark-scheme", "exams/source/"),
    "correctionSourceFile": ("official-correction", "exams/source/"),
}
S3_HINTS = {
    "AccessDenied": "Check Object Read & Write scope for this bucket and token expiry.",
    "Unauthorized": "Check the S3 credential pair and token expiry.",
    "InvalidAccessKeyId": "Use the S3 Access Key ID, not the account ID or API bearer token.",
    "InvalidToken": "Use the S3 credential pair generated for the R2 token.",
    "ExpiredToken": "Renew the bucket-scoped token; keep the existing checkpoint.",
    "SignatureDoesNotMatch": "Re-enter the S3 Secret Access Key and verify the account endpoint.",
    "AuthorizationHeaderMalformed": "Check the credential pair, endpoint jurisdiction and SigV4 region auto.",
    "RequestTimeTooSkewed": "Synchronise the Windows clock, then retry.",
    "RequestExpired": "Synchronise the Windows clock and check token expiry.",
    "NoSuchBucket": "Check the account endpoint, bucket name and jurisdiction.",
    "NoSuchKey": "The requested object does not exist.",
    "NotFound": "The requested resource was not found.",
    "InvalidBucketName": "The configured target must be pymaths-pdfs.",
    "InvalidArgument": "The service rejected a request argument; inspect the safe reason categories.",
    "InvalidRequest": "The service rejected the request; inspect the safe reason categories.",
    "NotImplemented": "A request feature is unsupported by this endpoint.",
    "InvalidDigest": "The service rejected the transport-checksum format.",
    "BadDigest": "The service rejected the transport checksum; no verification proof was saved.",
    "IncorrectEndpoint": "Use the exact S3 endpoint supplied for the bucket jurisdiction.",
    "PermanentRedirect": "Check the account and jurisdiction endpoint; do not change DNS.",
    "PreconditionFailed": "A conditional operation failed; existing content is never overwritten.",
    "ConditionalRequestConflict": "A concurrent writer changed the destination.",
    "InternalError": "R2 reported an internal error; retry later.",
    "ServiceUnavailable": "R2 is temporarily unavailable; retry later.",
    "TooManyRequests": "Reduce concurrency and retry later.",
}


class SafetyError(Exception):
    pass


def digest(data):
    return hashlib.sha256(data).hexdigest()


def file_digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat()


def local_path(root, key, prefix):
    if (not isinstance(key, str) or not key.startswith(prefix)
            or not key.endswith(".pdf") or "\\" in key
            or any(c in key for c in "?#%\x00")
            or any(p in ("", ".", "..") for p in key.split("/"))):
        raise SafetyError("Invalid examination PDF path.")
    path = (root / key).resolve()
    if not path.is_relative_to(root.resolve()) or not path.is_file():
        raise SafetyError("Missing or out-of-repository PDF: " + key)
    return path


def inventory(root):
    """Only explicit index references, never a recursive PDF-directory upload."""
    raw = (root / INDEX).read_bytes()
    questions = json.loads(raw)
    if not isinstance(questions, list) or not questions:
        raise SafetyError("Question index must be a nonempty array.")
    entries, ids, variants, identities = {}, set(), set(), set()

    def add(key, role, prefix, question_id):
        local_path(root, key, prefix)
        item = entries.setdefault(key, {"path": key, "key": key,
                                        "roles": set(), "questionIds": set()})
        item["roles"].add(role)
        item["questionIds"].add(question_id)

    for q in questions:
        qid = q.get("id")
        identity = tuple(str(q.get(k, "")) for k in (
            "qualification", "tier", "yearGroup", "examBoard", "paperCode",
            "examYear", "series", "question"))
        if not isinstance(qid, str) or not qid or qid in ids or identity in identities:
            raise SafetyError("Missing/duplicate question ID or identity.")
        ids.add(qid)
        identities.add(identity)
        for required in ("questionFile", "workingQuestionFile", "answerFile",
                         "sourceFile", "answerSourceFile"):
            if not q.get(required):
                raise SafetyError(qid + " missing " + required)
        for field in q:
            if field.endswith("File") and field not in FIELDS:
                raise SafetyError("Unrecognised PDF reference field: " + field)
        for field, (role, prefix) in FIELDS.items():
            if q.get(field):
                if field in ("questionFile", "workingQuestionFile", "answerFile"):
                    if q[field] in variants:
                        raise SafetyError("Duplicate individual PDF reference: " + q[field])
                    variants.add(q[field])
                add(q[field], role, prefix, qid)
        for material in q.get("requiredMaterials", []):
            add(material["file"], "export-reading-insert", "exams/questions/", qid)
            add(material["sourceFile"], "original-reading-insert", "exams/source/", qid)
    for item in entries.values():
        item["roles"] = sorted(item["roles"])
        item["questionIds"] = sorted(item["questionIds"])
    return raw, len(questions), entries


def generate_manifest(root, expected_questions=3116):
    raw, count, entries = inventory(root)
    if count != expected_questions:
        raise SafetyError("Unexpected question count: " + str(count))
    records = []
    for key, item in sorted(entries.items()):
        path = root / key
        size = path.stat().st_size
        if not 0 < size <= MAX_PDF_BYTES:
            raise SafetyError("Invalid/oversized PDF: " + key)
        with path.open("rb") as stream:
            if not stream.read(5).startswith(b"%PDF-"):
                raise SafetyError("Not a PDF: " + key)
        records.append({**item, "size": size, "sha256": file_digest(path)})
    commit = subprocess.check_output(
        ["git", "-C", str(root), "rev-parse", "HEAD"], text=True).strip()
    return {"schemaVersion": 1, "bucket": BUCKET, "hashAlgorithm": "SHA-256",
            "sourceIndex": INDEX, "sourceIndexSHA256": digest(raw),
            "sourceCommit": commit, "questionCount": count,
            "objectCount": len(records), "totalBytes": sum(r["size"] for r in records),
            "objects": records}


def create_manifest(path, manifest):
    data = (json.dumps(manifest, indent=2) + "\n").encode()
    if path.exists():
        if path.read_bytes() == data:
            return
        raise SafetyError("Manifest already exists and differs; choose a NEW output filename.")
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("xb") as stream:
        stream.write(data)


def load_manifest(root, path):
    data = path.read_bytes()
    m = json.loads(data)
    if (m.get("schemaVersion") != 1 or m.get("bucket") != BUCKET
            or m.get("sourceIndex") != INDEX or m.get("hashAlgorithm") != "SHA-256"):
        raise SafetyError("Unexpected migration manifest schema/target.")
    raw, count, expected = inventory(root)
    if digest(raw) != m["sourceIndexSHA256"] or count != m["questionCount"]:
        raise SafetyError("Question index changed after the manifest was generated.")
    seen = set()
    for item in m["objects"]:
        key = item["key"]
        if key in seen or key not in expected:
            raise SafetyError("Duplicate or non-index PDF in manifest.")
        seen.add(key)
        if any(item.get(k) != v for k, v in expected[key].items()):
            raise SafetyError("Manifest reference differs from current index: " + key)
        if (type(item["size"]) is not int or not 0 < item["size"] <= MAX_PDF_BYTES
                or not re.fullmatch(r"[0-9a-f]{64}", item["sha256"])):
            raise SafetyError("Invalid manifest size/hash: " + key)
        p = root / key
        if p.stat().st_size != item["size"] or file_digest(p) != item["sha256"]:
            raise SafetyError("Local PDF differs from manifest: " + key)
    if (seen != set(expected) or m["objectCount"] != len(seen)
            or m["totalBytes"] != sum(r["size"] for r in m["objects"])):
        raise SafetyError("Incomplete manifest or inconsistent totals.")
    return m, digest(data)


def endpoint_from_env():
    value = os.environ.get("R2_ENDPOINT", "").strip()
    u = urlsplit(value)
    if (u.scheme != "https" or not re.fullmatch(
            r"[0-9a-f]{32}(?:\.(?:eu|us|fedramp))?\.r2\.cloudflarestorage\.com", u.netloc)
            or u.path not in ("", "/") or u.query or u.fragment):
        raise SafetyError("Set R2_ENDPOINT to the HTTPS account S3 endpoint from Cloudflare.")
    return value.rstrip("/")


def credential_pair():
    access, secret = (os.environ.get(k, "") for k in
                      ("R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"))
    if not access or not secret:
        raise SafetyError("Set session-only R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY.")
    for name, value in (("R2_ACCESS_KEY_ID", access), ("R2_SECRET_ACCESS_KEY", secret)):
        if (any(c.isspace() for c in value) or not value.isascii()
                or value.startswith(('"', "'")) or value.endswith(('"', "'"))
                or value == "System.Security.SecureString"):
            raise SafetyError(name + " contains whitespace/quotes or an invalid header value. "
                              "Re-enter it using the masked prompts; its value has not been printed.")
    return access, secret


def r2_request_guard(request, **_):
    """Run BEFORE signing: omit optional read checksums; reject chunked trailers.

    R2 does not document HeadObject/GetObject ChecksumMode support. Our own full
    SHA-256 readback remains mandatory. Never strip a checksum after signing or
    remove a trailer header from a body already encoded with aws-chunked.
    """
    for name in list(request.headers):
        lower = name.lower()
        if request.method in ("HEAD", "GET") and lower == "x-amz-checksum-mode":
            del request.headers[name]
    for name, value in request.headers.items():
        lower = name.lower()
        if (lower.startswith("x-amz-checksum-") or lower in
                {"x-amz-sdk-checksum-algorithm", "x-amz-trailer", "transfer-encoding",
                 "x-amz-request-payer", "x-amz-expected-bucket-owner"}
                or (lower == "content-encoding" and "aws-chunked" in str(value).lower())):
            raise SafetyError("Unsupported S3 checksum/trailer/header would be sent; request blocked locally.")


def safe_request_summary(request, operation):
    """Never return header values, object paths, raw URLs or authorization data."""
    h = {k.lower(): v.decode('ascii', errors='replace') if isinstance(v, bytes) else str(v)
         for k, v in request.headers.items()}
    url = urlsplit(request.url)
    auth = h.get("authorization", "")
    return {"operation": operation, "method": request.method,
            "bucketInPath": url.path == "/" + BUCKET or url.path.startswith("/" + BUCKET + "/"),
            "signatureV4": auth.startswith("AWS4-HMAC-SHA256 "),
            "signingRegionAuto": "/auto/s3/aws4_request" in auth,
            "optionalChecksumModeSent": "x-amz-checksum-mode" in h,
            "optionalChecksumAlgorithmSent": "x-amz-sdk-checksum-algorithm" in h,
            "trailerSent": "x-amz-trailer" in h,
            "chunkedEncodingSent": "aws-chunked" in h.get("content-encoding", "").lower(),
            "contentMD5Sent": "content-md5" in h,
            "createOnlyConditionSent": h.get("if-none-match") == "*"}


def print_client_diagnostics(client, boto3_version, botocore_version, access, secret):
    hostname = urlsplit(client.meta.endpoint_url).hostname or ""
    suffix = hostname.split(".", 1)[1] if "." in hostname else "invalid"
    print("CONFIG " + json.dumps({
        "boto3": boto3_version, "botocore": botocore_version,
        "endpointPattern": "https://<account>." + suffix,
        "bucket": BUCKET, "region": client.meta.config.region_name,
        "signature": client.meta.config.signature_version,
        "addressingStyle": client.meta.config.s3.get("addressing_style"),
        "payloadSigning": client.meta.config.s3.get("payload_signing_enabled"),
        "requestChecksums": client.meta.config.request_checksum_calculation,
        "responseChecksums": client.meta.config.response_checksum_validation,
        "accessKeyHasUsualR2Shape": bool(re.fullmatch(r"[0-9a-fA-F]{32}", access)),
        "secretHasUsualR2Shape": bool(re.fullmatch(r"[0-9a-fA-F]{64}", secret)),
        "proxyEnvironmentPresent": any(os.environ.get(k) for k in
                                       ("HTTPS_PROXY", "HTTP_PROXY", "https_proxy", "http_proxy")),
    }), flush=True)


def s3_client(endpoint, diagnostics=False):
    access, secret = credential_pair()
    try:
        import boto3
        import botocore
        from botocore.config import Config
    except ImportError:
        raise SafetyError("Install tools/r2/requirements.txt in the external virtual environment.") from None
    # Diagnostics are our allowlisted summaries, never botocore's raw HTTP log.
    logging.getLogger("botocore").setLevel(logging.WARNING)
    logging.getLogger("boto3").setLevel(logging.WARNING)
    client = boto3.client("s3", endpoint_url=endpoint, region_name="auto",
                          aws_access_key_id=access, aws_secret_access_key=secret,
                          config=Config(signature_version="s3v4",
                                        s3={"addressing_style": "path", "payload_signing_enabled": True,
                                            "use_accelerate_endpoint": False},
                                        use_dualstack_endpoint=False, use_fips_endpoint=False,
                                        retries={"mode": "standard", "total_max_attempts": 5},
                                        connect_timeout=15, read_timeout=60,
                                        max_pool_connections=16,
                                        request_checksum_calculation="when_required",
                                        response_checksum_validation="when_required"))
    if "IfNoneMatch" not in client.meta.service_model.operation_model("PutObject").input_shape.members:
        raise SafetyError("Installed boto3 cannot enforce create-only uploads; upgrade it.")
    client.meta.events.register("before-sign.s3", r2_request_guard)
    if diagnostics:
        print_client_diagnostics(client, boto3.__version__, botocore.__version__, access, secret)
        for api in ("HeadObject", "GetObject", "PutObject", "ListObjectsV2"):
            operation = {"HeadObject": "head_object", "GetObject": "get_object",
                         "PutObject": "put_object", "ListObjectsV2": "list_objects_v2"}[api]
            def summary(request, operation=operation, **_):
                print("REQUEST " + json.dumps(safe_request_summary(request, operation)), flush=True)
            client.meta.events.register("before-send.s3." + api, summary)
    return client


def error_code(error):
    response = getattr(error, "response", {})
    return str(response.get("ResponseMetadata", {}).get("HTTPStatusCode", ""))


def safe_error_details(error):
    """HEAD errors often have no XML. Do not echo a raw server Message/body.

    Signature errors can include canonical requests, key IDs and signed strings.
    Only known S3 code names, fixed reason labels and safe request IDs are shown.
    """
    response = getattr(error, "response", {})
    meta = response.get("ResponseMetadata", {})
    headers = {str(k).lower(): str(v) for k, v in meta.get("HTTPHeaders", {}).items()}
    info = response.get("Error", {})
    code = str(info.get("Code", ""))
    if code not in S3_HINTS:
        header_code = headers.get("x-amz-error-code", "")
        code = header_code if header_code in S3_HINTS else "Unspecified"
    message = str(info.get("Message", "")).lower()
    reasons = [label for label, words in {
        "checksum/header": ("checksum", "header", "trailer", "digest"),
        "authentication": ("credential", "signature", "access key", "token", "authorization"),
        "endpoint/region": ("region", "endpoint", "jurisdiction"),
        "bucket": ("bucket",), "clock": ("clock", "time skew", "expired"),
    }.items() if any(word in message for word in words)]
    def identifier(value):
        value = str(value or "")
        secrets = [os.environ.get(k, "") for k in ("R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY")]
        if (re.fullmatch(r"[A-Za-z0-9_-]{1,128}", value)
                and not any(s and s in value for s in secrets)):
            return value
        return "unavailable"
    media_type = headers.get("content-type", "").split(";", 1)[0].lower()
    return {"httpStatus": error_code(error) if re.fullmatch(r"\d{3}", error_code(error)) else "unavailable",
            "s3Code": code, "reasonCategories": reasons,
            "requestId": identifier(meta.get("RequestId") or headers.get("x-amz-request-id")),
            "cloudflareRay": identifier(headers.get("cf-ray")),
            "responseType": media_type if media_type in
                {"application/xml", "text/xml", "application/json", "text/html", "text/plain"} else "unavailable",
            "hint": S3_HINTS.get(code, "Run diagnose to obtain a read-only XML error; verify the S3 key pair and endpoint.")}


def list_diagnostic(client):
    """One read-only request. No listing keys, response bodies or secrets printed."""
    try:
        response = client.list_objects_v2(Bucket=BUCKET, Prefix="exams/", MaxKeys=1)
        return {"operation": "list_objects_v2", "success": True,
                "keyCount": int(response.get("KeyCount", 0)),
                "truncated": bool(response.get("IsTruncated", False))}
    except Exception as error:
        return {"operation": "list_objects_v2", "success": False, **safe_error_details(error)}


def diagnose(client):
    listing = list_diagnostic(client)
    print("READ_ONLY " + json.dumps(listing), flush=True)
    try:
        # An expected 404 proves a valid object request only when bucket listing succeeds.
        head = request(client, "head_object", Key="exams/questions/__r2_connection_probe__.pdf")
        print("READ_ONLY " + json.dumps({"operation": "head_object", "success": True,
                                           "probeObjectExists": head is not None}), flush=True)
    except SafetyError as error:
        raise SafetyError("Read-only diagnosis failed. " + str(error)) from None
    if not listing["success"]:
        raise SafetyError("Bucket listing failed; no migration operations were attempted.")
    print("READ-ONLY DIAGNOSIS PASSED. No object was uploaded or changed.", flush=True)


def request(client, operation, **kwargs):
    try:
        return getattr(client, operation)(Bucket=BUCKET, **kwargs)
    except Exception as error:
        if isinstance(error, SafetyError):
            raise
        code = error_code(error)
        if operation == "head_object" and code == "404":
            return None
        if operation == "put_object" and code in ("409", "412"):
            return None  # Never fall back to an unconditional PUT.
        details = safe_error_details(error)
        message = "S3 " + operation + " failed (HTTP " + details["httpStatus"] + "). " + json.dumps(details)
        if operation == "head_object" and code == "400":
            message += " Read-only bucket diagnostic: " + json.dumps(list_diagnostic(client))
            message += " HEAD 400 is NOT treated as an absent object; uploads remain blocked."
        raise SafetyError(message) from None


def signature(head):
    return {"size": head.get("ContentLength"), "etag": head.get("ETag"),
            "lastModified": str(head.get("LastModified", ""))}


def download_verify(client, item, head):
    if head["ContentLength"] != item["size"] or not head.get("ETag"):
        raise SafetyError("Existing object size/identity conflict: " + item["key"])
    response = request(client, "get_object", Key=item["key"], IfMatch=head["ETag"])
    sha, total = hashlib.sha256(), 0
    try:
        while chunk := response["Body"].read(1024 * 1024):
            total += len(chunk)
            if total > item["size"]:
                raise SafetyError("Downloaded object is larger than expected: " + item["key"])
            sha.update(chunk)
    except SafetyError:
        raise
    except Exception:
        raise SafetyError("Download interrupted; object is NOT marked verified: " + item["key"]) from None
    finally:
        response["Body"].close()
    if total != item["size"] or sha.hexdigest() != item["sha256"]:
        raise SafetyError("SHA-256 mismatch; object left untouched: " + item["key"])
    # ETag is a freshness/conditional-request token, never the SHA-256 proof.
    if response.get("ETag") != head["ETag"]:
        raise SafetyError("Object changed during verification: " + item["key"])
    return {**signature(head), "sha256": sha.hexdigest(), "verifiedAt": now()}


def transfer(client, root, item, cached=None, verify_only=False, force_verify=False):
    head = request(client, "head_object", Key=item["key"])
    created = False
    if head is None:
        if verify_only:
            raise SafetyError("Missing R2 object: " + item["key"])
        data = local_path(root, item["path"], "exams/").read_bytes()
        if len(data) != item["size"] or digest(data) != item["sha256"]:
            raise SafetyError("Local PDF changed before upload: " + item["key"])
        result = request(client, "put_object", Key=item["key"], Body=data,
                         ContentLength=len(data), ContentType="application/pdf",
                         ContentMD5=base64.b64encode(hashlib.md5(data).digest()).decode(),
                         Metadata={"sha256": item["sha256"]}, StorageClass="STANDARD",
                         IfNoneMatch="*")
        created = result is not None
        head = request(client, "head_object", Key=item["key"])
        if head is None:
            raise SafetyError("Upload not confirmed; retry safely: " + item["key"])
    if (not force_verify and not verify_only and not created and cached
            and cached.get("sha256") == item["sha256"]
            and head.get("ETag") and head.get("LastModified")
            and all(cached.get(k) == v for k, v in signature(head).items())):
        return "skipped-verified", cached, False
    proof = download_verify(client, item, head)
    return ("uploaded-verified" if created else "existing-verified"), proof, created


@contextlib.contextmanager
def single_process(path):
    """OS-released lock: interruption/power loss does not leave a stale lock."""
    with path.open("a+b") as handle:
        handle.seek(0, 2)
        if handle.tell() == 0:
            handle.write(b"0")
            handle.flush()
        handle.seek(0)
        try:
            if os.name == "nt":
                import msvcrt
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            raise SafetyError("Another migration is using this checkpoint.") from None
        try:
            yield
        finally:
            handle.seek(0)
            if os.name == "nt":
                msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(handle, fcntl.LOCK_UN)


class Checkpoint:
    def __init__(self, path, root, target):
        path = path.resolve()
        if path.is_relative_to(root.resolve()):
            raise SafetyError("Checkpoint must be OUTSIDE the Git repository.")
        path.parent.mkdir(parents=True, exist_ok=True)
        self.lock = single_process(path.with_suffix(".lock"))
        self.lock.__enter__()
        self.db = None
        try:
            self.db = sqlite3.connect(path)
            self.db.execute("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
            self.db.execute("CREATE TABLE IF NOT EXISTS verified (key TEXT PRIMARY KEY, proof TEXT NOT NULL)")
            encoded = json.dumps(target, sort_keys=True)
            row = self.db.execute("SELECT value FROM settings WHERE key='target'").fetchone()
            if row and row[0] != encoded:
                raise SafetyError("Checkpoint belongs to a different manifest/bucket/endpoint.")
            with self.db:
                self.db.execute("INSERT OR IGNORE INTO settings VALUES ('target', ?)", (encoded,))
        except Exception:
            self.close()
            raise

    def close(self):
        if self.db is not None:
            self.db.close()
            self.db = None
        if self.lock is not None:
            self.lock.__exit__(None, None, None)
            self.lock = None

    def proofs(self):
        return {k: json.loads(v) for k, v in self.db.execute("SELECT key, proof FROM verified")}

    def save(self, key, proof):
        with self.db:
            self.db.execute("INSERT OR REPLACE INTO verified VALUES (?,?)", (key, json.dumps(proof)))

    def pilot(self):
        row = self.db.execute("SELECT value FROM settings WHERE key='pilot'").fetchone()
        return json.loads(row[0]) if row else None

    def save_pilot(self, key, proof):
        with self.db:
            self.db.execute("INSERT OR REPLACE INTO settings VALUES ('pilot',?)",
                            (json.dumps({"key": key, "sha256": proof["sha256"], "uploaded": True}),))


def pilot(client, root, manifest, state, key=None):
    prior = state.pilot()
    entries = {r["key"]: r for r in manifest["objects"]}
    if key is None and prior:
        key = prior["key"]
    if key is None:
        for item in sorted(manifest["objects"], key=lambda r: (r["size"], r["key"])):
            if "compact-question" in item["roles"]:
                if request(client, "head_object", Key=item["key"]) is None:
                    key = item["key"]
                    break
    if key not in entries:
        raise SafetyError("Choose an unoccupied manifest PDF key for the pilot; no extra test files are created.")
    status, proof, created = transfer(client, root, entries[key], force_verify=True)
    state.save(key, proof)
    if not created and not (prior and prior["key"] == key and prior.get("uploaded")):
        raise SafetyError("Existing PDF verified, but no test PUT occurred. Choose an unoccupied --key.")
    state.save_pilot(key, proof)
    print("PILOT PASSED: uploaded and downloaded SHA-256 verified: " + key, flush=True)


def batch(client, root, manifest, state, workers=4, limit=None, verify_only=False):
    items = {r["key"]: r for r in manifest["objects"]}
    if not verify_only:
        p = state.pilot()
        if not p or not p.get("uploaded") or p["key"] not in items or p["sha256"] != items[p["key"]]["sha256"]:
            raise SafetyError("Run and pass the pilot before bulk upload.")
        _, proof, _ = transfer(client, root, items[p["key"]], verify_only=True)
        state.save(p["key"], proof)
    cached = state.proofs()
    ordered = sorted(items.values(), key=lambda r: (r["key"] in cached, r["key"]))
    if limit is not None:
        ordered = ordered[:limit]
    pending = iter(ordered)
    counts, errors = collections.Counter(), []
    with futures.ThreadPoolExecutor(max_workers=workers) as pool:
        active = {}

        def submit():
            item = next(pending, None)
            if item:
                job = pool.submit(transfer, client, root, item, cached.get(item["key"]), verify_only)
                active[job] = item

        for _ in range(workers):
            submit()
        while active:
            done, _ = futures.wait(active, return_when=futures.FIRST_COMPLETED)
            for job in done:
                item = active.pop(job)
                try:
                    status, proof, _ = job.result()
                    state.save(item["key"], proof)
                    counts[status] += 1
                    completed = sum(counts.values())
                    if completed % 100 == 0 or completed == len(ordered):
                        print(json.dumps({"completed": completed, "scheduled": len(ordered), "results": counts}), flush=True)
                except SafetyError as error:
                    errors.append(str(error))
                except Exception:
                    errors.append("Unexpected error for " + item["key"] + "; resume after investigation.")
            if not errors:
                for _ in done:
                    submit()
            # On any failure, finish/checkpoint only the bounded in-flight work.
    if errors:
        raise SafetyError("Stopped; verified progress retained. " + " | ".join(errors))
    print(json.dumps({"success": True, "processed": len(ordered), "totalObjects": len(items),
                      "results": counts, "fullPass": len(ordered) == len(items)}), flush=True)
    return counts


def positive(value):
    n = int(value)
    if n < 1:
        raise argparse.ArgumentTypeError("Must be positive.")
    return n


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=["manifest", "plan", "diagnose", "pilot", "upload", "verify"])
    parser.add_argument("--diagnostics", action="store_true", help="Print allowlisted configuration/request booleans, never secrets.")
    parser.add_argument("--manifest", type=pathlib.Path, default=DEFAULT_MANIFEST)
    parser.add_argument("--output", type=pathlib.Path, help="New manifest filename (manifest command only).")
    parser.add_argument("--expected-questions", type=positive, default=3116)
    parser.add_argument("--state", type=pathlib.Path, help="Checkpoint SQLite path OUTSIDE repository.")
    parser.add_argument("--key", help="Pilot manifest object key.")
    parser.add_argument("--workers", type=positive, default=4)
    parser.add_argument("--limit", type=positive, help="Limit objects for a staged batch; not a full verification.")
    args = parser.parse_args(argv)
    if args.key is not None and args.command != "pilot":
        raise SafetyError("--key is only valid for the pilot, not a bulk command.")
    if args.output is not None and args.command != "manifest":
        raise SafetyError("--output is only valid when generating a manifest.")
    if args.limit is not None and args.command not in ("upload", "verify"):
        raise SafetyError("--limit is only valid for upload/verify batches.")
    if args.workers > 16:
        raise SafetyError("Use at most 16 workers.")
    if args.command == "diagnose":
        client = s3_client(endpoint_from_env(), diagnostics=True)
        try:
            diagnose(client)
        finally:
            client.close()
        return
    if args.command == "manifest":
        m = generate_manifest(ROOT, args.expected_questions)
        create_manifest(args.output or args.manifest, m)
    else:
        m, manifest_hash = load_manifest(ROOT, args.manifest)
    role_counts = collections.Counter(role for r in m["objects"] for role in r["roles"])
    print(json.dumps({"bucket": BUCKET, "questions": m["questionCount"],
                      "objects": m["objectCount"], "bytes": m["totalBytes"],
                      "roles": role_counts}), flush=True)
    if args.command in ("manifest", "plan"):
        print("OFFLINE ONLY: no R2 connection or upload.")
        return
    endpoint = endpoint_from_env()
    target = {"endpoint": endpoint, "bucket": BUCKET, "manifestSHA256": manifest_hash}
    name = digest(json.dumps(target, sort_keys=True).encode())[:24]
    base = pathlib.Path(os.environ.get("LOCALAPPDATA", pathlib.Path.home() / ".local/share"))
    path = args.state or base / "PYMaths/r2-migration" / (name + ".sqlite3")
    state = Checkpoint(path, ROOT, target)
    client = None
    try:
        if args.command == "upload" and not state.pilot():
            raise SafetyError("Run and pass the pilot before bulk upload.")
        client = s3_client(endpoint, diagnostics=args.diagnostics)
        if args.command == "pilot":
            pilot(client, ROOT, m, state, args.key)
        else:
            batch(client, ROOT, m, state, args.workers, args.limit, args.command == "verify")
    finally:
        if client is not None:
            client.close()
        state.close()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Interrupted. Verified progress retained; rerun the same command.", file=sys.stderr)
        sys.exit(130)
    except SafetyError as error:
        print("STOP: " + str(error), file=sys.stderr)
        sys.exit(1)
    except Exception as error:
        # Never echo arbitrary SDK exceptions, credentials, request headers or URLs.
        print("STOP: " + type(error).__name__ + ". No credentials printed. Investigate before resuming.", file=sys.stderr)
        sys.exit(1)
