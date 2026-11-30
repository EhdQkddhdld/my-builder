#!/usr/bin/env python3
"""Neutral fixture tests. No network, no real product data."""
import json
import os
import subprocess
import tempfile
import unittest
import zipfile
from pathlib import Path
from turbo_direct import pack, verify, file_hash, write_entry


class DirectTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name); self.repo = self.root / 'repo'; self.repo.mkdir()
        cwd = Path.cwd(); os.chdir(self.repo); self.addCleanup(os.chdir, cwd)
        self.git('init', '-q'); self.git('config', 'user.name', 'Fixture'); self.git('config', 'user.email', 'fixture@example.invalid')
        (self.repo / 'a.txt').write_bytes(b'neutral\x00bytes\n'); (self.repo / 'tools').mkdir()
        script = self.repo / 'tools' / 'run.sh'; script.write_text('#!/bin/sh\n'); script.chmod(0o755)
        (self.repo / '.gitignore').write_text('ignored\n'); self.git('add', '.'); self.git('commit', '-qm', 'fixture')
        (self.repo / 'ignored').write_text('not in archive')
        self.head = self.git('rev-parse', 'HEAD').strip(); self.tree = self.git('rev-parse', 'HEAD^{tree}').strip()
        entries = []
        for line in self.git('ls-tree', '-r', 'HEAD').splitlines():
            m, name = line.split('\t'); mode, typ, oid = m.split(); entries.append(dict(path=name, mode=mode, type=typ, sha=oid))
        self.remote = self.root / 'remote.json'; self.expected = dict(sha=self.tree, truncated=False, tree=entries)
        self.remote.write_text(json.dumps(self.expected)); self.archive = self.root / 'source.zip'
        pack(self.archive, self.head); self.digest = file_hash(self.archive)

    def git(self, *args):
        return subprocess.check_output(['git', *args], text=True, stderr=subprocess.DEVNULL)

    def check(self, **kwargs):
        return verify(self.archive, self.remote, self.head, self.tree, kwargs.pop('digest', self.digest), **kwargs)

    def mutate(self, name, data, extra=False):
        with zipfile.ZipFile(self.archive) as z:
            items = [(i.filename, z.read(i), str(oct((i.external_attr >> 16) & 0o777))[2:]) for i in z.infolist()]
        with zipfile.ZipFile(self.archive, 'w') as z:
            for n, d, mode in items:
                write_entry(z, n, data if n == name and not extra else d, '100' + mode)
            if extra: write_entry(z, name, data)
        self.digest = file_hash(self.archive)

    def test_roundtrip_and_determinism(self):
        other = self.root / 'second.zip'; pack(other, self.head); self.assertEqual(self.digest, file_hash(other))
        out = self.root / 'extracted'; report = self.check(extract=out)
        self.assertEqual(report['files'], 3); self.assertEqual((out / 'a.txt').read_bytes(), b'neutral\x00bytes\n')
        self.assertEqual((out / 'tools/run.sh').stat().st_mode & 0o777, 0o755)
        self.assertFalse((out / 'ignored').exists()); self.assertFalse((out / '.git').exists())
        with self.assertRaises(FileExistsError): self.check(extract=out)

    def test_wrong_digest(self):
        with self.assertRaises(ValueError): self.check(digest='0' * 64)

    def test_changed_payload(self):
        self.mutate('source/a.txt', b'altered')
        with self.assertRaises(ValueError): self.check()

    def test_extra_traversal(self):
        self.mutate('../evil', b'x', extra=True)
        with self.assertRaises(ValueError): self.check()

    def test_duplicate_entry(self):
        self.mutate('source/a.txt', b'x', extra=True)
        with self.assertRaises(ValueError): self.check()

    def test_incomplete_tree(self):
        self.expected['truncated'] = True; self.remote.write_text(json.dumps(self.expected))
        with self.assertRaises(ValueError): self.check()

    def test_mismatched_remote_blob(self):
        self.expected['tree'][0]['sha'] = '0' * 40; self.remote.write_text(json.dumps(self.expected))
        with self.assertRaises(ValueError): self.check()

    def test_symlink_mode(self):
        self.expected['tree'][0]['mode'] = '120000'; self.remote.write_text(json.dumps(self.expected))
        with self.assertRaises(ValueError): self.check()

    def test_dirty_checkout(self):
        (self.repo / 'new').write_text('untracked')
        with self.assertRaises(ValueError): pack(self.root / 'new.zip', self.head)

    def test_manifest_forgery(self):
        self.mutate('manifest.json', b'{"schema":1}')
        with self.assertRaises((ValueError, KeyError)): self.check()


if __name__ == '__main__': unittest.main()
