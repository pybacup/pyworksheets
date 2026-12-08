"""Offline migration safety tests. Never connects to R2 or modifies exam PDFs."""
import contextlib
import copy
import importlib.util
import io
import json
import os
import pathlib
import tempfile
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("r2_migration", ROOT / "tools/r2/migrate_pdfs.py")
M = importlib.util.module_from_spec(spec)
spec.loader.exec_module(M)


class RemoteError(Exception):
    def __init__(self, status):
        self.response = {"ResponseMetadata": {"HTTPStatusCode": status}}
        super().__init__("Never print credentials or raw SDK errors")


class S3Double:
    def __init__(self):
        self.objects = {}
        self.puts = []
        self.gets = []
        self.heads = []
        self.race = None
        self.corrupt_download = False
        self.denied = False
        self.head_error = None
        self.list_error = None
        self.lists = []

    def head_object(self, Bucket, Key):
        assert Bucket == M.BUCKET
        self.heads.append(Key)
        if self.head_error:
            raise self.head_error
        if self.denied:
            raise RemoteError(403)
        if Key not in self.objects:
            raise RemoteError(404)
        data, stamp = self.objects[Key]
        return {"ContentLength": len(data), "ETag": '"' + M.digest(data) + '"',
                "LastModified": stamp}

    def list_objects_v2(self, Bucket, Prefix, MaxKeys):
        assert Bucket == M.BUCKET and Prefix == "exams/" and MaxKeys == 1
        self.lists.append((Bucket, Prefix, MaxKeys))
        if self.list_error:
            raise self.list_error
        return {"KeyCount": 0, "IsTruncated": False,
                "Contents": [{"Key": "do-not-print-diagnostic-objects"}]}

    def close(self):
        pass

    def get_object(self, Bucket, Key, IfMatch):
        h = self.head_object(Bucket, Key)
        if IfMatch != h["ETag"]:
            raise RemoteError(412)
        self.gets.append(Key)
        data = self.objects[Key][0]
        if self.corrupt_download:
            data = b"!" + data[1:]
        return {**h, "Body": io.BytesIO(data)}

    def put_object(self, **kwargs):
        assert kwargs["Bucket"] == M.BUCKET
        assert kwargs["IfNoneMatch"] == "*"
        assert kwargs["StorageClass"] == "STANDARD"
        assert kwargs["ContentType"] == "application/pdf"
        assert kwargs["Metadata"]["sha256"] == M.digest(kwargs["Body"])
        key = kwargs["Key"]
        self.puts.append(kwargs)
        if self.race is not None:
            self.objects[key] = (self.race, "race")
            self.race = None
        if key in self.objects:
            raise RemoteError(412)
        self.objects[key] = (kwargs["Body"], "initial")
        return {"ETag": '"' + M.digest(kwargs["Body"]) + '"'}


class MigrationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(dir=ROOT / "tmp")
        self.addCleanup(self.temp.cleanup)
        self.base = pathlib.Path(self.temp.name)
        self.root = self.base / "repository"
        self.root.mkdir()
        self.record = {"id": "fixture-q1", "qualification": "GCSE Maths", "tier": "Higher",
                       "paperCode": "fixture/1H", "examBoard": "Fixture", "examYear": 2024,
                       "series": "June", "question": "1"}
        for field, (_, prefix) in M.FIELDS.items():
            key = prefix + field + ".pdf"
            p = self.root / key
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(b"%PDF-1.7\n" + field.encode())
            self.record[field] = key
        p = self.root / M.INDEX
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(json.dumps([self.record]), encoding="utf-8")
        with patch.object(M.subprocess, "check_output", return_value="a" * 40):
            self.manifest = M.generate_manifest(self.root, 1)
        self.item = next(r for r in self.manifest["objects"] if "compact-question" in r["roles"])
        self.client = S3Double()

    def state(self, name="progress", target=None):
        s = M.Checkpoint(self.base / (name + ".sqlite3"), self.root,
                         target or {"bucket": M.BUCKET, "manifest": "test"})
        self.addCleanup(s.close)
        return s

    def test_inventory_uses_all_reference_roles_and_excludes_unreferenced_samples(self):
        sample = self.root / "output/sample.pdf"
        sample.parent.mkdir()
        sample.write_bytes(b"%PDF-unused")
        self.assertEqual(self.manifest["objectCount"], 7)
        self.assertEqual({r["key"] for r in self.manifest["objects"]}, set(self.record[k] for k in M.FIELDS))
        for r in self.manifest["objects"]:
            self.assertEqual(r["path"], r["key"])
            self.assertEqual(M.file_digest(self.root / r["path"]), r["sha256"])

    def test_reading_insert_and_its_original_are_both_included(self):
        q = copy.deepcopy(self.record)
        q["requiredMaterials"] = [{"file": "exams/questions/insert.pdf", "sourceFile": "exams/source/insert.pdf"}]
        for v in q["requiredMaterials"][0].values():
            (self.root / v).write_bytes(b"%PDF-insert")
        (self.root / M.INDEX).write_text(json.dumps([q]))
        _, _, records = M.inventory(self.root)
        self.assertEqual(len(records), 9)
        self.assertEqual(records["exams/questions/insert.pdf"]["roles"], ["export-reading-insert"])

    def test_duplicate_question_and_unknown_reference_are_rejected(self):
        for data in [[self.record, self.record], [{**self.record, "newUnknownFile": "exams/source/x.pdf"}]]:
            (self.root / M.INDEX).write_text(json.dumps(data))
            with self.assertRaises(M.SafetyError):
                M.inventory(self.root)

    def test_traversal_external_url_missing_and_non_pdf_paths_rejected(self):
        for key in ["exams/source/../x.pdf", "https://example.test/a.pdf", "exams/source/missing.pdf",
                    "exams/source/./sourceFile.pdf", "exams/source/sourceFile.pdf?x", "exams/source//x.pdf"]:
            with self.assertRaises(M.SafetyError):
                M.local_path(self.root, key, "exams/source/")

    def test_manifest_roundtrip_and_no_overwrite(self):
        p = self.base / "manifest.json"
        M.create_manifest(p, self.manifest)
        M.create_manifest(p, self.manifest)
        result, sha = M.load_manifest(self.root, p)
        self.assertEqual(result, self.manifest)
        self.assertEqual(sha, M.file_digest(p))
        with self.assertRaises(M.SafetyError):
            M.create_manifest(p, {**self.manifest, "totalBytes": 1})

    def test_manifest_changed_pdf_index_omission_and_extra_object_fail(self):
        p = self.base / "manifest.json"
        for data in [{**self.manifest, "objects": self.manifest["objects"][:-1]},
                     {**self.manifest, "objects": self.manifest["objects"] + [self.item]},
                     {**self.manifest, "sourceIndexSHA256": "0" * 64}]:
            p.write_text(json.dumps(data))
            with self.assertRaises(M.SafetyError):
                M.load_manifest(self.root, p)
        p.write_text(json.dumps(self.manifest))
        (self.root / self.item["path"]).write_bytes(b"changed PDF")
        with self.assertRaises(M.SafetyError):
            M.load_manifest(self.root, p)

    def test_endpoint_allows_only_account_https_r2_hosts(self):
        for endpoint in ["https://" + "a" * 32 + ".r2.cloudflarestorage.com/",
                         "https://" + "a" * 32 + ".eu.r2.cloudflarestorage.com"]:
            with patch.dict(os.environ, {"R2_ENDPOINT": endpoint}):
                self.assertTrue(M.endpoint_from_env().startswith("https://"))
        for endpoint in ["http://example.com", "https://example.com", "https://evil@" + "a" * 32 + ".r2.cloudflarestorage.com",
                         "https://" + "a" * 32 + ".r2.cloudflarestorage.com/bucket"]:
            with patch.dict(os.environ, {"R2_ENDPOINT": endpoint}):
                with self.assertRaises(M.SafetyError):
                    M.endpoint_from_env()

    def test_create_only_put_then_full_sha256_download(self):
        status, proof, created = M.transfer(self.client, self.root, self.item)
        self.assertTrue(created)
        self.assertEqual(status, "uploaded-verified")
        self.assertEqual(proof["sha256"], self.item["sha256"])
        self.assertEqual(len(self.client.gets), 1)

    def test_existing_equal_object_is_read_verified_without_put(self):
        self.client.objects[self.item["key"]] = ((self.root / self.item["path"]).read_bytes(), "existing")
        status, _, created = M.transfer(self.client, self.root, self.item)
        self.assertFalse(created)
        self.assertEqual(status, "existing-verified")
        self.assertEqual(self.client.puts, [])

    def test_existing_different_content_is_never_overwritten(self):
        original = b"!" * self.item["size"]
        self.client.objects[self.item["key"]] = (original, "existing")
        with self.assertRaisesRegex(M.SafetyError, "SHA-256 mismatch"):
            M.transfer(self.client, self.root, self.item)
        self.assertEqual(self.client.puts, [])
        self.assertEqual(self.client.objects[self.item["key"]][0], original)

    def test_download_corruption_is_not_accepted(self):
        self.client.corrupt_download = True
        with self.assertRaisesRegex(M.SafetyError, "SHA-256 mismatch"):
            M.transfer(self.client, self.root, self.item)

    def test_resume_skips_only_unchanged_previously_verified_objects(self):
        _, proof, _ = M.transfer(self.client, self.root, self.item)
        status, _, _ = M.transfer(self.client, self.root, self.item, proof)
        self.assertEqual(status, "skipped-verified")
        self.assertEqual(len(self.client.gets), 1)
        data, _ = self.client.objects[self.item["key"]]
        self.client.objects[self.item["key"]] = (data, "new timestamp")
        self.assertEqual(M.transfer(self.client, self.root, self.item, proof)[0], "existing-verified")
        self.assertEqual(len(self.client.gets), 2)

    def test_interruption_after_put_can_resume_by_verifying_existing(self):
        self.client.corrupt_download = True
        with self.assertRaises(M.SafetyError):
            M.transfer(self.client, self.root, self.item)
        self.client.corrupt_download = False
        M.transfer(self.client, self.root, self.item)
        self.assertEqual(len(self.client.puts), 1)
        self.assertEqual(len(self.client.gets), 2)

    def test_racing_writer_does_not_get_overwritten(self):
        self.client.race = b"X" * self.item["size"]
        with self.assertRaises(M.SafetyError):
            M.transfer(self.client, self.root, self.item)
        self.assertEqual(self.client.objects[self.item["key"]][0], b"X" * self.item["size"])
        self.assertEqual(len(self.client.puts), 1)

    def test_identical_racing_writer_is_adopted_without_second_put(self):
        self.client.race = (self.root / self.item["path"]).read_bytes()
        status, _, created = M.transfer(self.client, self.root, self.item)
        self.assertEqual(status, "existing-verified")
        self.assertFalse(created)
        self.assertEqual(len(self.client.puts), 1)

    def test_permission_denied_is_not_treated_as_absent_and_is_sanitised(self):
        self.client.denied = True
        with self.assertRaisesRegex(M.SafetyError, "HTTP 403") as caught:
            M.transfer(self.client, self.root, self.item)
        self.assertNotIn("Never print", str(caught.exception))
        self.assertEqual(self.client.puts, [])

    def test_checkpoint_must_be_external_and_target_bound(self):
        with self.assertRaises(M.SafetyError):
            M.Checkpoint(self.root / "bad.sqlite3", self.root, {})
        s = M.Checkpoint(self.base / "bound.sqlite3", self.root, {"manifest": "one"})
        s.close()
        with self.assertRaises(M.SafetyError):
            M.Checkpoint(self.base / "bound.sqlite3", self.root, {"manifest": "two"})

    def test_bulk_cannot_start_before_real_pilot(self):
        state = self.state()
        with self.assertRaisesRegex(M.SafetyError, "pilot"):
            M.batch(self.client, self.root, self.manifest, state)
        self.assertEqual(self.client.puts, [])

    def test_failed_pilot_never_unlocks_bulk(self):
        state = self.state()
        self.client.corrupt_download = True
        with self.assertRaises(M.SafetyError):
            M.pilot(self.client, self.root, self.manifest, state)
        self.assertIsNone(state.pilot())

    def test_full_pilot_upload_resume_and_independent_verify(self):
        state = self.state()
        with contextlib.redirect_stdout(io.StringIO()):
            M.pilot(self.client, self.root, self.manifest, state)
            M.batch(self.client, self.root, self.manifest, state, workers=2)
            gets = len(self.client.gets)
            counts = M.batch(self.client, self.root, self.manifest, state, workers=2)
            self.assertEqual(counts["skipped-verified"], 7)
            self.assertEqual(len(self.client.gets), gets + 1)  # pilot recheck
            M.batch(self.client, self.root, self.manifest, state, workers=2, verify_only=True)
        self.assertEqual(len(state.proofs()), 7)
        self.assertEqual(len(self.client.puts), 7)
        self.assertEqual(len(self.client.gets), gets + 1 + 7)

    def test_verify_never_uploads_missing_objects(self):
        state = self.state()
        with self.assertRaisesRegex(M.SafetyError, "Missing R2 object"):
            M.batch(self.client, self.root, self.manifest, state, workers=1, verify_only=True)
        self.assertEqual(self.client.puts, [])

    def test_local_change_prevents_upload(self):
        (self.root / self.item["path"]).write_bytes(b"changed")
        with self.assertRaisesRegex(M.SafetyError, "Local PDF changed"):
            M.transfer(self.client, self.root, self.item)
        self.assertEqual(self.client.puts, [])

    def test_pilot_checkpoint_persists_across_process_sessions(self):
        state = M.Checkpoint(self.base / "resume.sqlite3", self.root, {"manifest": "same"})
        with contextlib.redirect_stdout(io.StringIO()):
            M.pilot(self.client, self.root, self.manifest, state)
        state.close()
        reopened = M.Checkpoint(self.base / "resume.sqlite3", self.root, {"manifest": "same"})
        self.addCleanup(reopened.close)
        self.assertTrue(reopened.pilot()["uploaded"])
        self.assertEqual(len(reopened.proofs()), 1)

    def test_conflict_stops_batch_without_scheduling_the_remaining_inventory(self):
        state = self.state()
        with contextlib.redirect_stdout(io.StringIO()):
            M.pilot(self.client, self.root, self.manifest, state)
        next_item = sorted((r for r in self.manifest["objects"] if r["key"] not in state.proofs()),
                           key=lambda r: r["key"])[0]
        self.client.objects[next_item["key"]] = (b"!" * next_item["size"], "other writer")
        with self.assertRaises(M.SafetyError):
            M.batch(self.client, self.root, self.manifest, state, workers=1)
        self.assertEqual(len(self.client.puts), 1)  # pilot only
        self.assertEqual(len(state.proofs()), 1)

    def test_bulk_with_key_cannot_accidentally_upload_everything(self):
        with self.assertRaisesRegex(M.SafetyError, "only valid for the pilot"):
            M.main(["upload", "--key", self.item["key"]])

    def test_real_prepared_manifest_covers_current_bank(self):
        manifest = json.loads((ROOT / "tools/r2/pdf-manifest.json").read_text())
        index_bytes = (ROOT / M.INDEX).read_bytes()
        self.assertEqual(manifest["sourceIndexSHA256"], M.digest(index_bytes))
        self.assertEqual(manifest["questionCount"], 3116)
        self.assertEqual(manifest["objectCount"], 9755)
        self.assertEqual(manifest["totalBytes"], 3289545141)
        keys = [r["key"] for r in manifest["objects"]]
        self.assertEqual(len(keys), len(set(keys)))
        self.assertTrue(all(k.startswith("exams/") for k in keys))

    def test_head_400_runs_bounded_read_only_diagnostic_but_never_uploads(self):
        self.client.head_error = RemoteError(400)
        with self.assertRaises(M.SafetyError) as caught:
            M.transfer(self.client, self.root, self.item)
        self.assertIn('"operation": "list_objects_v2", "success": true', str(caught.exception))
        self.assertIn("NOT treated as an absent object", str(caught.exception))
        self.assertEqual(len(self.client.lists), 1)
        self.assertEqual(self.client.puts, [])
        self.assertNotIn("do-not-print-diagnostic-objects", str(caught.exception))

    def test_list_xml_error_reports_known_code_without_raw_messages_or_secrets(self):
        access, secret = "1" * 32, "2" * 64
        error = RemoteError(400)
        error.response.update({"Error": {
            "Code": "AuthorizationHeaderMalformed", "Message":
                "Authorization signature Credential=" + access + " Secret=" + secret
                + " https://example.test/?X-Amz-Signature=DO-NOT-PRINT"}})
        error.response["ResponseMetadata"].update({"RequestId": access,
            "HTTPHeaders": {"content-type": "application/xml", "cf-ray": "fixture-ray"}})
        self.client.head_error = RemoteError(400)
        self.client.list_error = error
        with patch.dict(os.environ, {"R2_ACCESS_KEY_ID": access, "R2_SECRET_ACCESS_KEY": secret}):
            with self.assertRaises(M.SafetyError) as caught:
                M.transfer(self.client, self.root, self.item)
        text = str(caught.exception)
        self.assertIn("AuthorizationHeaderMalformed", text)
        self.assertIn("authentication", text)
        self.assertIn('"requestId": "unavailable"', text)
        for forbidden in [access, secret, "DO-NOT-PRINT", "https://", "Credential="]:
            self.assertNotIn(forbidden, text)
        self.assertEqual(self.client.puts, [])

    def test_unrecognised_error_code_and_arbitrary_body_are_not_echoed(self):
        error = RemoteError(400)
        error.response["Error"] = {"Code": "ARBITRARY-SECRET", "Message": "RAW-SECRET-BODY"}
        details = json.dumps(M.safe_error_details(error))
        self.assertNotIn("ARBITRARY-SECRET", details)
        self.assertNotIn("RAW-SECRET-BODY", details)
        self.assertIn("Unspecified", details)

    def test_diagnose_is_read_only_and_does_not_read_manifest_or_write_checkpoint(self):
        text = io.StringIO()
        with patch.object(M, "s3_client", return_value=self.client) as make_client, \
                patch.object(M, "endpoint_from_env", return_value="fixture-endpoint"), \
                patch.object(M, "load_manifest", side_effect=AssertionError("Must not hash PDFs")), \
                patch.object(M, "Checkpoint", side_effect=AssertionError("Must not write state")), \
                contextlib.redirect_stdout(text):
            M.main(["diagnose"])
        make_client.assert_called_once_with("fixture-endpoint", diagnostics=True)
        self.assertIn("READ-ONLY DIAGNOSIS PASSED", text.getvalue())
        self.assertEqual(self.client.puts, [])
        self.assertNotIn("do-not-print-diagnostic-objects", text.getvalue())

    def test_list_permission_failure_is_not_ignored_by_diagnose(self):
        self.client.list_error = RemoteError(403)
        with contextlib.redirect_stdout(io.StringIO()):
            with self.assertRaises(M.SafetyError):
                M.diagnose(self.client)
        self.assertEqual(self.client.puts, [])

    def test_malformed_credential_values_fail_locally_without_echoing_values(self):
        for value in [" key-with-space ", "key\nnewline", '"quoted-key"', "System.Security.SecureString", "nonascii-\u00e9"]:
            with patch.dict(os.environ, {"R2_ACCESS_KEY_ID": value, "R2_SECRET_ACCESS_KEY": "fixture-secret"}):
                with self.assertRaises(M.SafetyError) as caught:
                    M.credential_pair()
            self.assertNotIn(value, str(caught.exception))


@unittest.skipUnless(importlib.util.find_spec("boto3"), "Optional real SDK request-model checks need boto3")
class SDKTests(unittest.TestCase):
    def client(self, diagnostics=False):
        with patch.dict(os.environ, {
            "R2_ENDPOINT": "https://" + "a" * 32 + ".r2.cloudflarestorage.com",
            "R2_ACCESS_KEY_ID": "not-a-real-key", "R2_SECRET_ACCESS_KEY": "not-a-real-secret"
        }):
            return M.s3_client(M.endpoint_from_env(), diagnostics=diagnostics)

    def test_actual_boto3_model_accepts_create_only_pdf_put_without_network(self):
        from botocore.stub import Stubber
        client = self.client()
        self.addCleanup(client.close)
        body = b"%PDF-sdk-fixture"
        args = dict(Bucket=M.BUCKET, Key="exams/questions/fixture.pdf", Body=body,
                    ContentLength=len(body), ContentType="application/pdf", StorageClass="STANDARD",
                    ContentMD5=M.base64.b64encode(M.hashlib.md5(body).digest()).decode(),
                    Metadata={"sha256": M.digest(body)}, IfNoneMatch="*")
        with Stubber(client) as stub:
            stub.add_response("put_object", {"ETag": '"fixture"'}, args)
            self.assertEqual(client.put_object(**args)["ETag"], '"fixture"')
            stub.assert_no_pending_responses()
        self.assertEqual(client.meta.config.region_name, "auto")
        self.assertEqual(client.meta.config.s3["addressing_style"], "path")
        self.assertEqual(client.meta.config.request_checksum_calculation, "when_required")
        self.assertEqual(client.meta.config.response_checksum_validation, "when_required")
        self.assertTrue(client.meta.config.s3["payload_signing_enabled"])

    def test_actual_sdk_404_and_412_are_handled_without_unconditional_retry(self):
        from botocore.stub import Stubber
        client = self.client()
        self.addCleanup(client.close)
        with Stubber(client) as stub:
            stub.add_client_error("head_object", service_error_code="404", http_status_code=404,
                                  expected_params={"Bucket": M.BUCKET, "Key": "exams/questions/missing.pdf"})
            self.assertIsNone(M.request(client, "head_object", Key="exams/questions/missing.pdf"))
            args = {"Key": "exams/questions/fixture.pdf", "Body": b"%PDF", "IfNoneMatch": "*"}
            stub.add_client_error("put_object", service_error_code="PreconditionFailed", http_status_code=412,
                                  expected_params={"Bucket": M.BUCKET, **args})
            self.assertIsNone(M.request(client, "put_object", **args))
            stub.assert_no_pending_responses()

    def test_explicit_config_overrides_unrelated_aws_environment_defaults(self):
        with patch.dict(os.environ, {
            "AWS_REQUEST_CHECKSUM_CALCULATION": "when_supported",
            "AWS_RESPONSE_CHECKSUM_VALIDATION": "when_supported",
            "AWS_DEFAULT_REGION": "us-east-1", "AWS_SESSION_TOKEN": "not-a-real-session-token",
            "AWS_ENDPOINT_URL_S3": "https://must-not-be-used.invalid"
        }):
            client = self.client()
        self.addCleanup(client.close)
        self.assertEqual(client.meta.config.region_name, "auto")
        self.assertEqual(client.meta.config.request_checksum_calculation, "when_required")
        self.assertEqual(client.meta.config.response_checksum_validation, "when_required")
        self.assertEqual(client.meta.endpoint_url, "https://" + "a" * 32 + ".r2.cloudflarestorage.com")
        self.assertIsNone(client._request_signer._credentials.token)

    def test_actual_signed_head_get_put_and_list_headers_without_network(self):
        from botocore.awsrequest import AWSResponse
        from urllib.parse import urlsplit, parse_qs
        class Raw(io.BytesIO):
            def stream(self, amt=1024, decode_content=False):
                while chunk := self.read(amt):
                    yield chunk
        printed, observed = io.StringIO(), []
        with contextlib.redirect_stdout(printed):
            client = self.client(diagnostics=True)
            self.addCleanup(client.close)
            body = b"%PDF-wire-fixture"
            def send(req):
                headers = {k.lower(): v.decode() if isinstance(v, bytes) else str(v)
                           for k, v in req.headers.items()}
                summary = M.safe_request_summary(req, req.method)
                observed.append(summary)
                self.assertTrue(summary["signatureV4"])
                self.assertTrue(summary["signingRegionAuto"])
                self.assertTrue(summary["bucketInPath"])
                self.assertNotIn("x-amz-checksum-mode", headers)
                self.assertNotIn("x-amz-checksum-mode", headers["authorization"])
                self.assertNotIn("x-amz-sdk-checksum-algorithm", headers)
                self.assertNotIn("x-amz-trailer", headers)
                self.assertNotIn("x-amz-security-token", headers)
                if req.method == "HEAD":
                    return AWSResponse(req.url, 404, {"x-amz-request-id": "offline-head"}, Raw(b""))
                if req.method == "PUT":
                    self.assertEqual(headers["if-none-match"], "*")
                    self.assertEqual(headers["x-amz-content-sha256"], M.digest(body))
                    self.assertIn("content-md5", headers)
                    return AWSResponse(req.url, 200, {"etag": '"fixture"'}, Raw(b""))
                query = parse_qs(urlsplit(req.url).query)
                if query.get("list-type") == ["2"]:
                    self.assertEqual(query["prefix"], ["exams/"])
                    self.assertEqual(query["max-keys"], ["1"])
                    xml = b'<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><KeyCount>0</KeyCount><IsTruncated>false</IsTruncated></ListBucketResult>'
                    return AWSResponse(req.url, 200, {"content-type": "application/xml"}, Raw(xml))
                return AWSResponse(req.url, 200, {"etag": '"fixture"', "content-length": str(len(body))}, Raw(body))
            with patch.object(client._endpoint.http_session, "send", side_effect=send):
                self.assertIsNone(M.request(client, "head_object", Key="exams/questions/fixture.pdf",
                                           ChecksumMode="ENABLED"))
                response = M.request(client, "get_object", Key="exams/questions/fixture.pdf", IfMatch='"fixture"')
                self.assertEqual(response["Body"].read(), body)
                response["Body"].close()
                M.request(client, "put_object", Key="exams/questions/fixture.pdf", Body=body,
                          ContentLength=len(body), ContentType="application/pdf", StorageClass="STANDARD",
                          Metadata={"sha256": M.digest(body)}, IfNoneMatch="*",
                          ContentMD5=M.base64.b64encode(M.hashlib.md5(body).digest()).decode())
                self.assertTrue(M.list_diagnostic(client)["success"])
        self.assertEqual(len(observed), 4)
        for secret in ["not-a-real-key", "not-a-real-secret", "Credential=", "X-Amz-Signature=", "Authorization:"]:
            self.assertNotIn(secret, printed.getvalue())
        self.assertIn('"requestChecksums": "when_required"', printed.getvalue())
        self.assertIn('"createOnlyConditionSent": true', printed.getvalue())

    def test_guard_removes_optional_read_mode_before_signing_but_blocks_trailers(self):
        from botocore.awsrequest import AWSRequest
        req = AWSRequest(method="HEAD", url="https://example.test/", headers={"x-amz-checksum-mode": "ENABLED"})
        M.r2_request_guard(req)
        self.assertNotIn("x-amz-checksum-mode", req.headers)
        for headers in [{"x-amz-sdk-checksum-algorithm": "CRC32"}, {"x-amz-trailer": "x-amz-checksum-crc32"},
                        {"Content-Encoding": "aws-chunked"}, {"x-amz-request-payer": "requester"}]:
            req = AWSRequest(method="PUT", url="https://example.test/", headers=headers)
            with self.assertRaises(M.SafetyError):
                M.r2_request_guard(req)


if __name__ == "__main__":
    unittest.main()
