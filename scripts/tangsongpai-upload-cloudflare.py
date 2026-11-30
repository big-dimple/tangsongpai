#!/usr/bin/env python3
"""Upload only missing Pages assets without retaining the whole dist in memory."""
import base64
import hashlib
import importlib.util
import json
import mimetypes
from pathlib import Path
import sys
from urllib.request import Request, urlopen


def call(url, token, data=None, content_type='application/json'):
    request = Request(url, data=data, headers={'Authorization': 'Bearer ' + token, 'Content-Type': content_type},
                      method='POST' if data is not None else 'GET')
    with urlopen(request, timeout=120) as response:
        result = json.load(response)
    if not result.get('success'):
        raise RuntimeError('Cloudflare API rejected an asset or deployment request')
    return result['result']


def collect_dist(dist):
    dist = Path(dist)
    if not (dist / 'index.html').is_file() or not (dist / 'build-info.json').is_file():
        raise ValueError('dist has no production entry point or build metadata')
    manifest, files, headers_bytes = {}, {}, None
    for path in sorted(dist.rglob('*')):
        if path.is_symlink():
            raise ValueError('dist contains a symlink')
        if not path.is_file():
            continue
        relative = '/' + path.relative_to(dist).as_posix()
        if relative == '/_headers':
            headers_bytes = path.read_bytes()
            continue
        hasher = hashlib.md5()
        with path.open('rb') as stream:
            for block in iter(lambda: stream.read(1024 * 1024), b''):
                hasher.update(block)
        digest = hasher.hexdigest()
        manifest[relative] = digest
        files[digest] = (path, mimetypes.guess_type(relative)[0] or 'application/octet-stream')
    return manifest, files, headers_bytes


def build_deployment_body(manifest, headers_bytes=None, branch='main', boundary='----tangsongpai-pages-boundary'):
    manifest_bytes = json.dumps(manifest).encode('utf-8')
    branch_bytes = branch.encode('utf-8')
    payloads = [manifest_bytes, branch_bytes] + ([headers_bytes] if headers_bytes is not None else [])
    chosen = boundary
    suffix = 0
    while any(chosen.encode('ascii') in part for part in payloads):
        suffix += 1
        chosen = f'{boundary}-{suffix}'
    sep = f'--{chosen}\r\n'.encode('ascii')
    parts = [
        sep + b'Content-Disposition: form-data; name="manifest"\r\n\r\n' + manifest_bytes + b'\r\n',
        sep + b'Content-Disposition: form-data; name="branch"\r\n\r\n' + branch_bytes + b'\r\n',
    ]
    if headers_bytes is not None:
        parts.append(
            sep
            + b'Content-Disposition: form-data; name="_headers"; filename="_headers"\r\n'
            + b'Content-Type: text/plain\r\n\r\n'
            + headers_bytes
            + b'\r\n'
        )
    parts.append(f'--{chosen}--\r\n'.encode('ascii'))
    return b''.join(parts), 'multipart/form-data; boundary=' + chosen


def load_credentials():
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location('pages_cache', Path(__file__).with_name('tangsongpai-cache-cloudflare.py'))
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    return helper.credentials()


def upload(dist):
    manifest, files, headers_bytes = collect_dist(dist)
    config = load_credentials()
    api = 'https://api.cloudflare.com/client/v4/accounts/' + config['ACCOUNT_ID'] + '/pages/projects/dachoupai'
    jwt = call(api + '/upload-token', config['TOKEN'])['jwt']
    missing = call('https://api.cloudflare.com/client/v4/pages/assets/check-missing', jwt,
                   json.dumps({'hashes': list(files)}).encode())
    if not isinstance(missing, list) or any(key not in files for key in missing):
        raise ValueError('unexpected list of missing assets')
    batch, size = [], 0
    def flush():
        if batch:
            call('https://api.cloudflare.com/client/v4/pages/assets/upload', jwt, json.dumps(batch).encode())
            batch.clear()
    for digest in missing:
        path, mime = files[digest]
        file_size = path.stat().st_size
        if batch and size + file_size > 8 * 1024 * 1024:
            flush()
            size = 0
        batch.append({'key': digest, 'value': base64.b64encode(path.read_bytes()).decode('ascii'),
                      'metadata': {'contentType': mime}, 'base64': True})
        size += file_size
        if size >= 8 * 1024 * 1024 or len(batch) >= 300:
            flush()
            size = 0
    flush()
    body, content_type = build_deployment_body(manifest, headers_bytes=headers_bytes, branch='main')
    deployment = call(api + '/deployments', config['TOKEN'], body, content_type)
    if not deployment.get('id') or not deployment.get('url'):
        raise ValueError('Cloudflare returned no deployment identity')
    try:
        cache_jwt = call(api + '/upload-token', config['TOKEN'])['jwt']
        call('https://api.cloudflare.com/client/v4/pages/assets/upsert-hashes', cache_jwt,
             json.dumps({'hashes': list(files)}).encode())
    except Exception as error:
        print('Asset cache registration failed; deployment was created: ' + type(error).__name__)
    print(f"Uploaded {len(missing)} missing assets out of {len(manifest)} files; deployment: {deployment['url']}")
    return deployment


def main():
    if len(sys.argv) != 2:
        raise ValueError('usage: tangsongpai-upload-cloudflare.py DIST_DIR')
    upload(Path(sys.argv[1]))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        print(type(error).__name__ + ': ' + str(error), file=sys.stderr)
        sys.exit(1)
