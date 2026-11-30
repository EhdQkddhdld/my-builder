#!/usr/bin/env python3
"""Read-only evidence collection; never grants independent, device or release approval."""
import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

PRODUCT = ('src/app.html', 'src/poses.json', 'docs/index.html', 'docs/version.json')
CHECKERS = ('tools/build_app.cjs', 'tools/check_build.cjs', 'tools/check_index.py',
            'tools/scan_secrets.py', 'tools/check_protected.cjs',
            '.github/workflows/auto-qa.yml', 'tools/turbo_report.py')
CHECKS = ('build', 'html', 'secrets', 'protected')
HEX = re.compile(r'[0-9a-f]{40}')
DIGITS = re.compile(r'[1-9][0-9]*')


def require(test, reason):
    if not test:
        raise ValueError(reason)


def git(*args):
    return subprocess.check_output(['git', *args], stderr=subprocess.DEVNULL)


def oid(ref):
    value = git('rev-parse', '--verify', ref).decode().strip()
    require(HEX.fullmatch(value), 'invalid Git object ID')
    return value


def fingerprints(ref, paths):
    records = {}
    for path in paths:
        data = git('show', f'{ref}:{path}')
        require(Path(path).read_bytes() == data, 'working tree differs from commit: ' + path)
        records[path] = {'blob': oid(f'{ref}:{path}'), 'sha256': hashlib.sha256(data).hexdigest(),
                         'bytes': len(data)}
    return records


def collect():
    head = oid('HEAD')
    base = os.environ['TURBO_BASE']
    require(HEX.fullmatch(base) and base == oid('refs/remotes/origin/main'), 'baseline changed or missing')
    require(head == os.environ['GITHUB_SHA'], 'checkout SHA differs from run')
    require(not git('status', '--porcelain', '--untracked-files=all'), 'working tree is not clean')
    run = os.environ['GITHUB_RUN_ID']
    attempt = os.environ['GITHUB_RUN_ATTEMPT']
    require(DIGITS.fullmatch(run) and DIGITS.fullmatch(attempt), 'invalid run identity')
    start = dt.datetime.strptime(os.environ['TURBO_STARTED'], '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=dt.timezone.utc)
    now = dt.datetime.now(dt.timezone.utc)
    require(now >= start, 'invalid collection clock')
    checks = {key: os.environ.get('TURBO_' + key.upper(), 'missing') for key in CHECKS}
    allowed = ('success', 'failure', 'cancelled', 'skipped', 'missing')
    checks = {key: value if value in allowed else 'missing' for key, value in checks.items()}
    product = fingerprints(head, PRODUCT)
    checkers = fingerprints(head, CHECKERS)
    version = json.loads(git('show', f'{head}:docs/version.json'))['web']
    require(isinstance(version, str) and re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version), 'invalid version')
    passed = all(value == 'success' for value in checks.values())
    report = {'schema': 1, 'head': head, 'base': base, 'web_version': version,
              'run_id': run, 'run_attempt': attempt, 'product': product, 'checkers': checkers,
              'checks': checks, 'qa_steps': 'success' if passed else 'incomplete_or_failed',
              'elapsed_to_collection_seconds': int((now - start).total_seconds()),
              'independent_review': 'not_asserted', 'device': 'not_asserted',
              'release_approval': 'not_asserted', 'deployment': 'not_asserted'}
    payload = json.dumps(report, ensure_ascii=True, sort_keys=True, separators=(',', ':'))
    print('TURBO_EVIDENCE_V1 ' + payload)
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        with open(summary, 'a', encoding='utf-8') as f:
            f.write('## TURBO 1.0 evidence (QA steps only)\n\n```json\n' + payload + '\n```\n')
    return 0 if passed else 1


def verify(path, expected_head, expected_base, expected_run, expected_attempt):
    """Local comparison only; caller must independently authenticate the Actions run."""
    report = json.loads(Path(path).read_text(encoding='utf-8'))
    require(report['schema'] == 1, 'unsupported schema')
    require(HEX.fullmatch(expected_head) and HEX.fullmatch(expected_base), 'expected full commit IDs required')
    require(DIGITS.fullmatch(expected_run) and DIGITS.fullmatch(expected_attempt), 'expected run identity required')
    require(report['head'] == expected_head == oid('HEAD'), 'candidate mismatch')
    require(report['base'] == expected_base == oid('refs/remotes/origin/main'), 'baseline mismatch')
    require(report['run_id'] == expected_run and report['run_attempt'] == expected_attempt, 'run mismatch')
    require(report['qa_steps'] == 'success' and report['checks'] == dict.fromkeys(CHECKS, 'success'), 'checks incomplete')
    require(report['product'] == fingerprints(expected_head, PRODUCT), 'product fingerprint mismatch')
    require(report['checkers'] == fingerprints(expected_head, CHECKERS), 'checker fingerprint mismatch')
    require(not git('status', '--porcelain', '--untracked-files=all'), 'working tree is not clean')
    print('TURBO identity match only; verify official run and required approvals independently.')
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('collect')
    check = commands.add_parser('verify')
    check.add_argument('report')
    for option in ('head', 'base', 'run', 'attempt'):
        check.add_argument('--' + option, required=True)
    args = parser.parse_args()
    try:
        if args.command == 'collect':
            return collect()
        return verify(args.report, args.head, args.base, args.run, args.attempt)
    except (ValueError, TypeError, KeyError, OSError, subprocess.CalledProcessError):
        # Never dump inputs, paths from a report, environment values or file contents.
        print('TURBO: evidence validation failed; inspect fixed run and local checkout.', file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
