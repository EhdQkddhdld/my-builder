#!/usr/bin/env python3
"""Isolated neutral Git fixtures. No network or real product data."""
import datetime as dt
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from turbo_report import PRODUCT, CHECKERS, CHECKS

SCRIPT = Path(__file__).with_name('turbo_report.py').resolve()

class TurboTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name) / 'repo'
        self.root.mkdir()
        self.git('init', '-q')
        self.git('config', 'user.email', 'fixture@example.invalid')
        self.git('config', 'user.name', 'Fixture')
        for path in PRODUCT + CHECKERS:
            p = self.root / path
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text('{"web":"3.5.10"}' if path == 'docs/version.json' else 'neutral fixture\n')
        shutil.copyfile(SCRIPT, self.root / 'tools/turbo_report.py')
        self.git('add', '.')
        self.git('commit', '-qm', 'baseline')
        self.base = self.git('rev-parse', 'HEAD').strip()
        self.git('update-ref', 'refs/remotes/origin/main', self.base)
        (self.root / 'docs/index.html').write_text('neutral candidate\n')
        self.git('commit', '-qam', 'candidate')
        self.head = self.git('rev-parse', 'HEAD').strip()
        self.env = dict(os.environ, GITHUB_SHA=self.head, GITHUB_RUN_ID='123', GITHUB_RUN_ATTEMPT='1',
                        TURBO_BASE=self.base, TURBO_STARTED=dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
        self.env.pop('GITHUB_STEP_SUMMARY', None)
        self.env.update({'TURBO_' + key.upper(): 'success' for key in CHECKS})
        self.report = Path(self.tmp.name) / 'report.json'

    def git(self, *args):
        return subprocess.check_output(['git', *args], cwd=self.root, text=True, stderr=subprocess.DEVNULL)

    def run_cli(self, *args, **overrides):
        return subprocess.run([sys.executable, str(self.root / 'tools/turbo_report.py'), *args], cwd=self.root,
                              env=dict(self.env, **overrides), text=True, capture_output=True)

    def evidence(self):
        result = self.run_cli('collect')
        self.assertEqual(result.returncode, 0, result.stderr)
        data = json.loads(result.stdout.removeprefix('TURBO_EVIDENCE_V1 '))
        self.report.write_text(json.dumps(data))
        return data

    def verify(self, **override):
        options = dict(head=self.head, base=self.base, run='123', attempt='1')
        options.update(override)
        return self.run_cli('verify', str(self.report), *[item for key, value in options.items() for item in ('--' + key, value)])

    def test_success_and_verify(self):
        data = self.evidence()
        self.assertEqual(data['qa_steps'], 'success')
        self.assertEqual(data['device'], 'not_asserted')
        self.assertEqual(data['deployment'], 'not_asserted')
        self.assertEqual(self.verify().returncode, 0)

    def test_failed_skipped_cancelled_unknown_missing(self):
        for outcome in ('failure', 'skipped', 'cancelled', 'unexpected', ''):
            with self.subTest(outcome=outcome):
                result = self.run_cli('collect', TURBO_SECRETS=outcome)
                self.assertNotEqual(result.returncode, 0)
                self.assertEqual(json.loads(result.stdout.removeprefix('TURBO_EVIDENCE_V1 '))['qa_steps'], 'incomplete_or_failed')

    def test_mismatched_candidate_or_baseline(self):
        for values in ({'GITHUB_SHA': self.base}, {'TURBO_BASE': self.head}):
            self.assertNotEqual(self.run_cli('collect', **values).returncode, 0)

    def test_working_tree_changed(self):
        self.evidence()
        (self.root / 'docs/index.html').write_text('modified')
        self.assertNotEqual(self.run_cli('collect').returncode, 0)
        self.assertNotEqual(self.verify().returncode, 0)

    def test_report_tampering(self):
        data = self.evidence()
        for key in ('product', 'checkers'):
            modified = json.loads(json.dumps(data))
            modified[key][next(iter(modified[key]))]['sha256'] = '0' * 64
            self.report.write_text(json.dumps(modified))
            self.assertNotEqual(self.verify().returncode, 0)
        self.report.write_text(json.dumps(data))
        self.assertNotEqual(self.verify(attempt='2').returncode, 0)
        self.assertNotEqual(self.verify(run='124').returncode, 0)

    def test_incomplete_report(self):
        data = self.evidence()
        data['checks']['build'] = 'skipped'
        self.report.write_text(json.dumps(data))
        self.assertNotEqual(self.verify().returncode, 0)

if __name__ == '__main__':
    unittest.main()
