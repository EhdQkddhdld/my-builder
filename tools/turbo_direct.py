#!/usr/bin/env python3
"""TURBO DIRECT LINK: bounded tracked-source snapshot; not a Git checkout or QA approval."""
import argparse
import hashlib
import json
import re
import stat
import subprocess
import sys
import time
import zipfile
from pathlib import Path

LIMIT = 64 * 1024 * 1024
MAX_FILES = 4096
MANIFEST = 'manifest.json'
MODES = {'100644', '100755'}
HEX = re.compile(r'[0-9a-f]{40}')
REPO = 'https://github.com/EhdQkddhdld/my-builder'


def require(ok):
    if not ok:
        raise ValueError('invalid or mismatched snapshot')


def git(*args):
    return subprocess.check_output(['git', *args], stderr=subprocess.DEVNULL)


def oid(value):
    require(isinstance(value, str) and HEX.fullmatch(value))
    return value


def safe_path(path):
    require(isinstance(path, str) and 0 < len(path) <= 1024)
    require(not re.search(r'[\x00-\x1f\x7f\\:]', path))
    require(all(p and p not in ('.', '..') and p.casefold() != '.git'
                and not p.endswith(('.', ' ')) for p in path.split('/')))
    return path


def records(entries):
    result, folded = {}, set()
    for path, mode, blob in entries:
        path = safe_path(path)
        require(mode in MODES and path.casefold() not in folded)
        folded.add(path.casefold())
        result[path] = {'mode': mode, 'blob': oid(blob)}
        require(len(result) <= MAX_FILES)
    require(result)
    # A file may not also be a parent directory (including case-fold aliases).
    for path in result:
        parts = path.casefold().split('/')
        require(not any('/'.join(parts[:i]) in folded for i in range(1, len(parts))))
    return result


def sha(data):
    return hashlib.sha256(data).hexdigest()


def blob_id(data):
    return hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()


def json_bytes(value):
    return (json.dumps(value, sort_keys=True, ensure_ascii=True, separators=(',', ':')) + '\n').encode()


def unique_json(data):
    def pairs(items):
        d = {}
        for key, value in items:
            require(key not in d)
            d[key] = value
        return d
    return json.loads(data, object_pairs_hook=pairs)


def file_hash(path):
    require(path.is_file() and path.stat().st_size <= LIMIT)
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def write_entry(z, name, data, mode='100644'):
    info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
    info.create_system = 3
    info.external_attr = (stat.S_IFREG | int(mode[-3:], 8)) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(info, data, compresslevel=6)


def pack(output, head):
    start = time.monotonic()
    require(oid(head) == git('rev-parse', 'HEAD').decode().strip())
    root = Path(git('rev-parse', '--show-toplevel').decode().strip()).resolve()
    output = output.resolve()
    require(not output.is_relative_to(root) and not output.exists())
    require(not git('status', '--porcelain', '--untracked-files=all'))
    tree = oid(git('rev-parse', 'HEAD^{tree}').decode().strip())
    entries = []
    for line in git('ls-tree', '-r', '-z', head).split(b'\0'):
        if line:
            metadata, name = line.split(b'\t', 1)
            mode, typ, blob = metadata.decode('ascii').split()
            require(typ == 'blob')
            entries.append((name.decode('utf-8'), mode, blob))
    files = records(entries)
    total = 0
    # Output is exclusive; remove only the incomplete file created by this call.
    with output.open('xb') as stream:
        try:
            with zipfile.ZipFile(stream, 'w') as z:
                for name, rec in sorted(files.items()):
                    size = int(git('cat-file', '-s', rec['blob']))
                    require(0 <= size <= LIMIT - total)
                    data = git('cat-file', 'blob', rec['blob'])
                    require(len(data) == size)
                    total += len(data)
                    require(total <= LIMIT and blob_id(data) == rec['blob'])
                    rec.update(bytes=len(data), sha256=sha(data))
                    write_entry(z, 'source/' + name, data, rec['mode'])
                manifest = json_bytes({'schema': 1, 'head': head, 'tree': tree, 'files': files})
                require(total + len(manifest) <= LIMIT)
                write_entry(z, MANIFEST, manifest)
            require(not git('status', '--porcelain', '--untracked-files=all'))
            require(output.stat().st_size <= LIMIT)
        except BaseException:
            stream.close()
            output.unlink(missing_ok=True)
            raise
    return {'head': head, 'tree': tree, 'files': len(files), 'archive_sha256': file_hash(output),
            'pack_seconds': round(time.monotonic() - start, 3), 'snapshot_only': True}


def remote_records(tree_file, tree):
    require(tree_file.stat().st_size <= LIMIT)
    remote = unique_json(tree_file.read_bytes())
    require(remote['truncated'] is False and remote['sha'] == oid(tree))
    entries = []
    for item in remote['tree']:
        if item['type'] == 'tree':
            safe_path(item['path'])
            require(item['mode'] == '040000')
        else:
            require(item['type'] == 'blob')
            entries.append((item['path'], item['mode'], item['sha']))
    return records(entries)


def verify(archive, tree_file, head, tree, digest, extract=None):
    start = time.monotonic()
    require(oid(head) and oid(tree))
    require(re.fullmatch(r'[0-9a-f]{64}', digest) and file_hash(archive) == digest)
    expected = remote_records(tree_file, tree)
    with zipfile.ZipFile(archive) as z:
        infos = z.infolist()
        require(len(infos) == len(expected) + 1)
        names = {i.filename for i in infos}
        require(len(names) == len(infos) and names == {MANIFEST} | {'source/' + p for p in expected})
        require(sum(i.file_size for i in infos) <= LIMIT)
        for i in infos:
            mode = (i.external_attr >> 16) & 0xffff
            require(i.create_system == 3 and stat.S_ISREG(mode) and not i.flag_bits & 1)
            require(i.compress_type in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED))
            require(stat.S_IMODE(mode) == (0o644 if i.filename == MANIFEST else int(expected[i.filename[7:]]['mode'][-3:], 8)))
        manifest = unique_json(z.read(MANIFEST))
        require(set(manifest) == {'schema', 'head', 'tree', 'files'} and type(manifest['schema']) is int
                and manifest['schema'] == 1 and manifest['head'] == head and manifest['tree'] == tree)
        require(set(manifest['files']) == set(expected))
        for name, rec in expected.items():
            data = z.read('source/' + name)
            require(blob_id(data) == rec['blob'])
            require(manifest['files'][name] == dict(rec, bytes=len(data), sha256=sha(data)))
        if extract is not None:
            # Never overwrite existing paths. Caller must choose a new directory.
            extract.mkdir(parents=False, exist_ok=False)
            for name, rec in expected.items():
                target = extract / name
                target.parent.mkdir(parents=True, exist_ok=True)
                with target.open('xb') as f:
                    f.write(z.read('source/' + name))
                target.chmod(int(rec['mode'][-3:], 8))
    return {'head': head, 'tree': tree, 'files': len(expected), 'archive_sha256': digest,
            'verify_seconds': round(time.monotonic() - start, 3), 'snapshot_only': True,
            'commit_url': REPO + '/commit/' + head,
            'official_qa': 'not_asserted', 'independent_review': 'not_asserted', 'deployment': 'not_asserted'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('pack'); a.add_argument('--head', required=True); a.add_argument('output', type=Path)
    v = sub.add_parser('verify'); v.add_argument('archive', type=Path); v.add_argument('--remote-tree', type=Path, required=True)
    v.add_argument('--head', required=True); v.add_argument('--tree', required=True); v.add_argument('--sha256', required=True)
    v.add_argument('--extract', type=Path); v.add_argument('--route', choices=('direct', 'artifact', 'drive', 'blob'), required=True)
    v.add_argument('--run'); v.add_argument('--artifact')
    args = p.parse_args()
    try:
        if args.cmd == 'pack':
            report = pack(args.output, args.head)
        else:
            for val in (args.run, args.artifact):
                require(val is None or re.fullmatch(r'[1-9][0-9]*', val))
            report = verify(args.archive, args.remote_tree, args.head, args.tree, args.sha256, args.extract)
            report['route'] = args.route
            if args.run:
                report['run_url'] = REPO + '/actions/runs/' + args.run
            if args.artifact:
                report['artifact_id'] = args.artifact
            report['run_identity'] = 'caller_supplied_not_authenticated'
        print('TURBO_DIRECT_V1 ' + json_bytes(report).decode().strip())
        return 0
    except (ValueError, TypeError, KeyError, AttributeError, OSError, RuntimeError, zipfile.BadZipFile, subprocess.CalledProcessError):
        print('TURBO DIRECT: snapshot operation rejected; verify inputs and fixed source.', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
