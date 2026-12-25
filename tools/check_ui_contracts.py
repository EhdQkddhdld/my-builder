#!/usr/bin/env python3
"""Fast (<0.5s) static UI & Multi-Agent Ownership Contract Checker for NAI Builder.

Enforces Team 2 (Core/UI Coding) & Cross-Team Guardrails:
1. Version & Date SSOT: docs/version.json internal parity, docs/index.html title/meta/patch-box parity,
   0 hardcoded 'NAI Builder vX.Y.Z' in CSS content:, 0 hardcoded '5.20.x'/'5.21.x'/APP_DATE literals in src/modules/.
2. CSS Safety: balanced braces & comments across src/styles/*, and 0 unguarded `display: ... !important` rules
   whose terminal selector subject is a `[hidden]`-toggled container/control without `:not([hidden])` or a later `[hidden]{display:none!important}`.
3. Runtime DOM & Security Purity: 0 Math.random in src/modules/ & scene-engine.js, 0 new innerHTML above legacy ceiling,
   0 native blocking prompt/confirm/alert, 0 `(미리보기)` toast stubs.
4. Multi-Agent File Ownership Boundary: src/modules/codex-taxonomy.js has 0 DOM/localStorage access;
   src/modules/codex-v401.js does not redeclare taxonomy tables; private IIFE symbols (syncStyleUiAfterEdit) are not called cross-file.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION_PATH = ROOT / 'docs/version.json'
INDEX_PATH = ROOT / 'docs/index.html'
STYLES_DIR = ROOT / 'src/styles'
MODULES_DIR = ROOT / 'src/modules'

INNER_HTML_CEILING = {
    'nai-gallery.js': 9,
    'pose-thumbs.js': 1,
    'rd-shell.js': 2,
    'ux-sheets.js': 1,
}

HIDDEN_TOGGLED_TOKENS = (
    '#rd-v30-home',
    '#rd-v30-lab',
    '#rd-gal',
    '#rd-gal-viewer',
    '#rd-fs-viewer',
    '#rd-gv-more-sheet',
    '#rd-gv-reuse-pop',
    '#rd-gal-selbar',
    '#rd-gal-selmode',
    '.mb52011-selbar',
    '.mb540-target-bar',
    '.mb5205-gal-icon',
    '.mb5207-cart-ov',
)


def strip_js_comments(src: str) -> str:
    # Remove block and line comments while keeping string literals intact enough for contract scanning
    out = []
    i, n = 0, len(src)
    in_str = ''
    while i < n:
        ch = src[i]
        if in_str:
            out.append(ch)
            if ch == '\\' and i + 1 < n:
                out.append(src[i + 1])
                i += 2
                continue
            if ch == in_str:
                in_str = ''
            i += 1
            continue
        if ch in ("'", '"', '`'):
            in_str = ch
            out.append(ch)
            i += 1
            continue
        if ch == '/' and i + 1 < n and src[i + 1] == '/':
            while i < n and src[i] != '\n':
                i += 1
            continue
        if ch == '/' and i + 1 < n and src[i + 1] == '*':
            end = src.find('*/', i + 2)
            i = n if end < 0 else end + 2
            continue
        out.append(ch)
        i += 1
    return ''.join(out)


def extract_css_from_style_file(path: Path, errors: list[str]) -> str:
    raw = path.read_text('utf-8')
    if path.suffix == '.html':
        blocks = re.findall(r'<style\b[^>]*>([\s\S]*?)</style>', raw, re.I)
        css = '\n'.join(blocks) if blocks else raw
    else:
        css = raw
    # Check unclosed CSS comments
    pos = 0
    while True:
        start = css.find('/*', pos)
        if start < 0:
            break
        end = css.find('*/', start + 2)
        if end < 0:
            errors.append(f'{path.name}: unclosed CSS comment /*')
            break
        pos = end + 2
    clean = re.sub(r'/\*[\s\S]*?\*/', '', css)
    opens, closes = clean.count('{'), clean.count('}')
    if opens != closes:
        errors.append(f'{path.name}: unbalanced CSS braces ({{={opens}, }}={closes})')
    return clean


def terminal_subject(sel: str) -> str:
    # Strip functional pseudo-classes' inner spaces lightly so combinator split stays accurate
    s = sel.strip()
    depth = 0
    last_split = 0
    for idx, ch in enumerate(s):
        if ch == '(':
            depth += 1
        elif ch == ')' and depth > 0:
            depth -= 1
        elif depth == 0 and ch in (' ', '>', '+', '~', '\t', '\n'):
            last_split = idx + 1
    return s[last_split:].strip()


def check_version_ssot(errors: list[str]) -> str:
    ver_obj = json.loads(VERSION_PATH.read_text('utf-8'))
    web = str(ver_obj.get('web') or '')
    updated = str(ver_obj.get('web_updated') or '')
    apk = str(ver_obj.get('apk') or '')
    if not re.fullmatch(r'\d+\.\d+\.\d+', web):
        errors.append(f'docs/version.json invalid web version: {web!r}')
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', updated):
        errors.append(f'docs/version.json invalid web_updated: {updated!r}')
    for k in ('web_version', 'version'):
        if k in ver_obj and ver_obj[k] != web:
            errors.append(f'docs/version.json {k}={ver_obj[k]!r} != web={web!r}')
    if 'apk_version' in ver_obj and ver_obj['apk_version'] != apk:
        errors.append(f"docs/version.json apk_version={ver_obj['apk_version']!r} != apk={apk!r}")

    if INDEX_PATH.is_file():
        html = INDEX_PATH.read_text('utf-8')
        if f'<title>NAI Builder v{web} ' not in html:
            errors.append(f'docs/index.html <title> missing v{web}')
        if f'<meta name="rd-version" content="{web}">' not in html:
            errors.append(f'docs/index.html <meta name="rd-version"> missing {web}')
        if f'<strong>NAI Builder v{web} ({updated})</strong>' not in html:
            errors.append(f'docs/index.html .patch-box missing NAI Builder v{web} ({updated})')
    return web


def check_styles(errors: list[str]) -> int:
    checked = 0
    for p in sorted(STYLES_DIR.glob('*')):
        if not p.is_file():
            continue
        checked += 1
        clean = extract_css_from_style_file(p, errors)
        # 1. Ban hardcoded NAI Builder vX.Y.Z in CSS content:
        if re.search(r'content\s*:\s*["\'][^"\']*NAI Builder v\d+\.\d+', clean):
            errors.append(f'{p.name}: hardcoded NAI Builder version in CSS content: (use attr(data-mb-home-ver))')

        # 2. Check polish-v519.html for [hidden] override hazards on terminal subjects
        if p.name == 'polish-v519.html':
            for m in re.finditer(r'([^{}]+)\{([^{}]*)\}', clean):
                sel_group, body = m.group(1), m.group(2)
                if not re.search(r'display\s*:\s*(?:inline-)?(?:flex|grid|block)\s*!important', body):
                    continue
                if re.search(r'display\s*:\s*none\s*!important', body):
                    continue
                tail_css = clean[m.end():]
                for raw_sel in sel_group.split(','):
                    subj = terminal_subject(raw_sel)
                    if not subj or '[hidden]' in raw_sel:
                        continue
                    for tok in HIDDEN_TOGGLED_TOKENS:
                        if tok in subj:
                            has_later_guard = bool(
                                re.search(
                                    re.escape(tok) + r'[^\n{]*\[hidden\][^{]*\{[^}]*display\s*:\s*none\s*!important',
                                    tail_css,
                                )
                            )
                            if not has_later_guard:
                                errors.append(
                                    f"{p.name}: '{raw_sel.strip()}' forces display!important on [hidden]-toggled '{tok}' without :not([hidden]) or later [hidden]{{display:none!important}}"
                                )
    return checked


def check_modules(errors: list[str]) -> int:
    checked = 0
    tax_path = MODULES_DIR / 'codex-taxonomy.js'
    if not tax_path.is_file():
        errors.append('Missing src/modules/codex-taxonomy.js (Team 3 taxonomy module required)')

    for p in sorted(MODULES_DIR.glob('*.js')):
        checked += 1
        raw = p.read_text('utf-8')
        clean = strip_js_comments(raw)

        # 1. Zero Math.random across all src/modules/
        if re.search(r'\bMath\.random\s*\(', clean):
            errors.append(f'{p.name}: Math.random() is forbidden (AGENTS.md §3)')

        # 2. innerHTML / outerHTML / insertAdjacentHTML ceiling
        ih_count = len(re.findall(r'\.(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(', clean))
        limit = INNER_HTML_CEILING.get(p.name, 0)
        if ih_count > limit:
            errors.append(f'{p.name}: innerHTML/outerHTML count {ih_count} exceeds ceiling {limit} (AGENTS.md §3)')

        # 3. Native blocking dialogs & preview stubs in active modules
        if p.name in ('workspace-v30.js', 'codex-v401.js', 'codex-taxonomy.js', 'nai-gallery.js', 'app-runtime-v516.js'):
            if re.search(r'(?<![.\w])(?:window\.)?(?:prompt|confirm|alert)\s*\(', clean):
                errors.append(f'{p.name}: native prompt/confirm/alert() is forbidden (use mb313Dialog/rdConfirm)')
            if re.search(r'(?:rdToast|toast)\s*\([^)]*\(미리보기\)', clean):
                errors.append(f'{p.name}: unimplemented "(미리보기)" toast stub is forbidden')

        # 4. Hardcoded stale 5.20.x / 5.21.x fallback or hardcoded APP_DATE literal in JS code
        if re.search(r"""['"]5\.(?:1[89]|2\d)\.\d+['"]""", clean):
            errors.append(f'{p.name}: hardcoded 5.x.y version literal in JS code (derive from meta[name=rd-version])')
        if re.search(r"""\bAPP_DATE\s*=\s*['"]\d{4}-\d{2}-\d{2}['"]""", clean):
            errors.append(f'{p.name}: hardcoded APP_DATE literal (derive dynamically from .patch-box > strong)')

        # 5. Ownership boundaries
        if p.name == 'codex-taxonomy.js':
            if re.search(r'\b(?:document|localStorage|indexedDB|fetch|XMLHttpRequest)\b', clean):
                errors.append('codex-taxonomy.js: DOM/storage/network access is forbidden in pure taxonomy module')
        elif p.name == 'codex-v401.js':
            for sym in ('const VIRTUAL_RULES=', 'const SUB_BUCKET_RE=', 'const HARD_JUNK=', 'const KO_SYNONYM_MAP'):
                if sym in clean:
                    errors.append(f'codex-v401.js: {sym} must live exclusively in codex-taxonomy.js')
        else:
            if re.search(r'\bsyncStyleUiAfterEdit\b', clean):
                errors.append(f'{p.name}: calls private codex-v401 IIFE helper syncStyleUiAfterEdit across files')

    # Also verify scene-engine.js has 0 Math.random
    se_path = ROOT / 'src/core/scene-engine.js'
    if se_path.is_file():
        se_clean = strip_js_comments(se_path.read_text('utf-8'))
        if re.search(r'\bMath\.random\s*\(', se_clean):
            errors.append('src/core/scene-engine.js: Math.random() is forbidden')
    return checked


def main() -> int:
    errors: list[str] = []
    web_ver = check_version_ssot(errors)
    n_styles = check_styles(errors)
    n_modules = check_modules(errors)

    if errors:
        print(f'FAIL check_ui_contracts ({len(errors)} issue(s)):', file=sys.stderr)
        for e in errors:
            print(' -', e, file=sys.stderr)
        return 1

    print(
        f'PASS check_ui_contracts: v{web_ver} SSOT verified, {n_styles} style files & {n_modules} JS modules passed all UI/ownership contracts'
    )
    return 0


if __name__ == '__main__':
    sys.exit(main())
