"""Exercise the server decision path without contacting or changing production."""
from email.parser import BytesParser
from email.policy import default as email_policy
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location(
    'artifact_receiver', Path(__file__).resolve().parents[1] / 'scripts/tangsongpai-artifact-deploy.py')
receiver = importlib.util.module_from_spec(spec)
spec.loader.exec_module(receiver)

upload_spec = importlib.util.spec_from_file_location(
    'cloudflare_uploader', Path(__file__).resolve().parents[1] / 'scripts/tangsongpai-upload-cloudflare.py')
uploader = importlib.util.module_from_spec(upload_spec)
upload_spec.loader.exec_module(uploader)

REVISION = 'a' * 40
PREVIOUS = 'b' * 40
TAG = 'v' + REVISION
PREVIEW = 'https://preview.dachoupai.pages.dev'
ROLLBACK_ID = 'd2d41220-017d-4e86-bcf3-acdf03049da5'


class ArtifactReceiverTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.state = Path(directory.name)
        for name, value in [('STATE', self.state), ('LOG', self.state / 'deploy.log')]:
            replacement = patch.object(receiver, name, value)
            replacement.start()
            self.addCleanup(replacement.stop)

    def release(self, **changes):
        return {'tag_name': TAG, 'draft': False, 'prerelease': False,
                'assets': [{'name': name, 'state': 'uploaded', 'size': 1} for name in receiver.ASSETS],
                **changes}

    def test_release_lookup_uses_only_the_exact_published_tag(self):
        tag = {'object': {'type': 'commit', 'sha': REVISION}}
        with patch.object(receiver, 'command', side_effect=map(json.dumps, [self.release(), tag])) as command:
            self.assertEqual(receiver.release_for(REVISION), TAG)
            self.assertTrue(command.call_args_list[0].args[0][-1].endswith('/releases/tags/' + TAG))
        missing = subprocess.CalledProcessError(1, ['gh'], stderr='gh: Not Found (HTTP 404)')
        with patch.object(receiver, 'command', side_effect=missing) as command:
            self.assertIsNone(receiver.release_for(REVISION))
            command.assert_called_once()
        with patch.object(receiver, 'command', return_value=json.dumps(self.release(draft=True))):
            self.assertIsNone(receiver.release_for(REVISION))

    def test_rejects_incomplete_release_and_retargeted_tag(self):
        broken = self.release()
        broken['assets'][0]['state'] = 'new'
        with patch.object(receiver, 'command', return_value=json.dumps(broken)):
            with self.assertRaisesRegex(ValueError, 'incomplete'):
                receiver.release_for(REVISION)
        tag = {'object': {'type': 'commit', 'sha': PREVIOUS}}
        with patch.object(receiver, 'command', side_effect=map(json.dumps, [self.release(), tag])):
            with self.assertRaisesRegex(ValueError, 'tag does not point to main'):
                receiver.release_for(REVISION)

    def download(self, args, **_):
        self.assertEqual(args[:4], ['gh', 'release', 'download', TAG])
        directory = Path(args[args.index('--dir') + 1])
        for name in receiver.ASSETS:
            (directory / name).write_text('test')

    def test_failed_validation_cannot_call_pages(self):
        with patch.object(receiver, 'command', side_effect=self.download) as command, \
                patch.object(receiver.verifier, 'verify', side_effect=ValueError('checksum')), \
                patch.object(receiver, 'pages') as pages:
            with self.assertRaisesRegex(ValueError, 'checksum'):
                receiver.receive(REVISION, TAG)
            command.assert_called_once()
            pages.assert_not_called()
        self.assertFalse((self.state / 'artifact-pending.json').exists())

    def test_verified_artifact_is_skipped_if_main_moves_before_upload(self):
        with patch.object(receiver, 'command', side_effect=self.download) as command, \
                patch.object(receiver.verifier, 'verify') as verify, \
                patch.object(receiver, 'main_revision', return_value=PREVIOUS), \
                patch.object(receiver, 'pages') as pages:
            receiver.receive(REVISION, TAG)
            self.assertEqual(verify.call_args.args[1], REVISION)
            self.assertEqual(verify.call_args.kwargs['destination'].name, 'dist')
            command.assert_called_once()
            pages.assert_not_called()

    def write_pending(self, *, age=30):
        pending = {'revision': REVISION, 'url': PREVIEW, 'directory': str(self.state / 'retained'),
                   'createdAt': 1000 - age, 'previous': ROLLBACK_ID}
        (self.state / 'artifact-pending.json').write_text(json.dumps(pending))

    def test_state_waits_for_public_confirmation(self):
        (self.state / 'artifacts').mkdir()
        self.write_pending()
        with patch.object(receiver.time, 'time', return_value=1000), \
                patch.object(receiver, 'health', return_value=False):
            self.assertFalse(receiver.settle_pending(REVISION))
        self.assertTrue((self.state / 'artifact-pending.json').exists())
        self.assertFalse((self.state / 'deployed-revision').exists())
        with patch.object(receiver, 'health', return_value=True) as health:
            self.assertTrue(receiver.settle_pending(REVISION))
            health.assert_called_once_with(receiver.PUBLIC_URL, REVISION)
        self.assertEqual((self.state / 'deployed-revision').read_text().strip(), REVISION)
        self.assertFalse((self.state / 'artifact-pending.json').exists())

    def test_only_the_matching_unhealthy_deployment_is_rolled_back(self):
        for url, should_rollback in [(PREVIEW, True), ('https://newer.dachoupai.pages.dev', False)]:
            with self.subTest(url=url):
                self.write_pending(age=650)
                canonical = {'canonical_deployment': {'id': 'running', 'url': url}}
                with patch.object(receiver.time, 'time', return_value=1000), \
                        patch.object(receiver, 'health', return_value=False), \
                        patch.object(receiver, 'pages', return_value=canonical) as pages:
                    with self.assertRaisesRegex(ValueError, 'health check failed'):
                        receiver.settle_pending(REVISION)
                    self.assertEqual(pages.call_count, 2 if should_rollback else 1)
                    if should_rollback:
                        self.assertEqual(pages.call_args.args, (f'/deployments/{ROLLBACK_ID}/rollback', 'POST'))
                self.assertFalse((self.state / 'deployed-revision').exists())


class CloudflareUploadTest(unittest.TestCase):
    def make_dist(self, *, headers_text=None, extra_files=None):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        dist = Path(directory.name)
        (dist / 'index.html').write_text('<!doctype html><title>TangSongPai</title>', encoding='utf-8')
        (dist / 'build-info.json').write_text(json.dumps({'revision': REVISION}), encoding='utf-8')
        if headers_text is not None:
            (dist / '_headers').write_bytes(headers_text.encode('utf-8'))
        for rel, content in (extra_files or {}).items():
            target = dist / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content if isinstance(content, bytes) else content.encode('utf-8'))
        return dist

    def parse_multipart(self, body, content_type):
        raw = b'Content-Type: ' + content_type.encode('ascii') + b'\r\nMIME-Version: 1.0\r\n\r\n' + body
        message = BytesParser(policy=email_policy).parsebytes(raw)
        parts = {}
        for part in message.iter_parts():
            parts[part.get_param('name', header='Content-Disposition')] = {
                'filename': part.get_param('filename', header='Content-Disposition'),
                'content_type': part.get_content_type(),
                'payload': part.get_payload(decode=True),
            }
        return parts

    def test_dist_headers_uploaded_as_dedicated_multipart_field_and_excluded_from_manifest(self):
        headers_text = '/index.html\n  Cache-Control: no-cache, must-revalidate\n\n/assets/*\n  Cache-Control: public, max-age=86400\n'
        dist = self.make_dist(headers_text=headers_text, extra_files={'assets/app.js': 'console.log(1);'})
        calls = []

        def fake_call(url, token, data=None, content_type='application/json'):
            calls.append((url, token, data, content_type))
            if url.endswith('/upload-token'):
                return {'jwt': 'fake-jwt'}
            if url.endswith('/check-missing'):
                hashes = json.loads(data)['hashes']
                return hashes
            if url.endswith('/assets/upload'):
                return {}
            if url.endswith('/deployments'):
                return {'id': 'dep-1', 'url': PREVIEW}
            if url.endswith('/upsert-hashes'):
                return {}
            raise AssertionError('unexpected url: ' + url)

        with patch.object(uploader, 'load_credentials', return_value={'ACCOUNT_ID': 'acct', 'TOKEN': 'tok'}), \
                patch.object(uploader, 'call', side_effect=fake_call):
            deployment = uploader.upload(dist)

        self.assertEqual(deployment['url'], PREVIEW)
        check_missing_call = next(c for c in calls if c[0].endswith('/check-missing'))
        upload_call = next(c for c in calls if c[0].endswith('/assets/upload'))
        deploy_call = next(c for c in calls if c[0].endswith('/deployments'))
        upsert_call = next(c for c in calls if c[0].endswith('/upsert-hashes'))

        parts = self.parse_multipart(deploy_call[2], deploy_call[3])
        self.assertEqual(set(parts), {'manifest', 'branch', '_headers'})
        manifest = json.loads(parts['manifest']['payload'].decode('utf-8'))
        self.assertNotIn('/_headers', manifest)
        self.assertEqual(set(manifest), {'/index.html', '/build-info.json', '/assets/app.js'})
        self.assertEqual(parts['branch']['payload'], b'main')
        self.assertEqual(parts['_headers']['filename'], '_headers')
        self.assertEqual(parts['_headers']['content_type'], 'text/plain')
        self.assertEqual(parts['_headers']['payload'], headers_text.encode('utf-8'))

        expected_hashes = set(manifest.values())
        self.assertEqual(set(json.loads(check_missing_call[2])['hashes']), expected_hashes)
        self.assertEqual({item['key'] for item in json.loads(upload_call[2])}, expected_hashes)
        self.assertEqual(set(json.loads(upsert_call[2])['hashes']), expected_hashes)

    def test_missing_headers_preserves_existing_deployment_multipart_shape(self):
        dist = self.make_dist(headers_text=None)
        deploy_calls = []

        def fake_call(url, token, data=None, content_type='application/json'):
            if url.endswith('/upload-token'):
                return {'jwt': 'fake-jwt'}
            if url.endswith('/check-missing'):
                return []
            if url.endswith('/deployments'):
                deploy_calls.append((data, content_type))
                return {'id': 'dep-2', 'url': PREVIEW}
            if url.endswith('/upsert-hashes'):
                return {}
            raise AssertionError('unexpected url: ' + url)

        with patch.object(uploader, 'load_credentials', return_value={'ACCOUNT_ID': 'acct', 'TOKEN': 'tok'}), \
                patch.object(uploader, 'call', side_effect=fake_call):
            uploader.upload(dist)

        self.assertEqual(len(deploy_calls), 1)
        parts = self.parse_multipart(*deploy_calls[0])
        self.assertEqual(set(parts), {'manifest', 'branch'})
        self.assertNotIn('_headers', parts)

    def test_boundary_collision_and_nested_headers_are_handled_safely(self):
        dist = self.make_dist(
            headers_text='# ----tangsongpai-pages-boundary\n/index.html\n  Cache-Control: no-cache\n',
            extra_files={'assets/_headers': 'not-root-headers'},
        )
        manifest, _, headers_bytes = uploader.collect_dist(dist)
        self.assertNotIn('/_headers', manifest)
        self.assertIn('/assets/_headers', manifest)
        body, content_type = uploader.build_deployment_body(manifest, headers_bytes=headers_bytes)
        parts = self.parse_multipart(body, content_type)
        self.assertEqual(parts['_headers']['payload'], headers_bytes)

        symlink_dist = self.make_dist(headers_text=None)
        headers_path = symlink_dist / '_headers'
        try:
            headers_path.symlink_to(symlink_dist / 'index.html')
        except OSError:
            pass
        else:
            with self.assertRaisesRegex(ValueError, 'symlink'):
                uploader.collect_dist(symlink_dist)


if __name__ == '__main__':
    unittest.main()
