#!/usr/bin/env python3
"""Lint gate for NAI Builder Korean codex translations + src/modules/codex-taxonomy.js.

Enforces Team 3 (Codex / Taxonomy) guardrails:
1. ko-override-v1.json baseCodexSha256, entryCount/count sync, 0 stale keys, 0 empty/non-Hangul curatedKo
2. 0 exact & 0 whitespace-folded duplicate curatedKo inside ko-override-v1.json
3. Top 1,000 / Top 3,000 / Top 5,000 useful tags: 0 exact collisions, 0 whitespace-folded collisions, 0 untranslated
4. All >= 1,000 count useful tags: 0 untranslated
5. 0 banned vague/abstract placeholders or English template fallbacks in Top 5,000 & >= 1,000 count tags
6. Live src/modules/codex-taxonomy.js check: 0 shadowed exact tokens in VIRTUAL_RULES, 0 dead @buckets in SUB_FILTERS
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / 'docs/codex/core_general_meta.json'
OVERRIDE_PATH = ROOT / 'docs/codex/ko-override-v1.json'
TAXONOMY_PATH = ROOT / 'src/modules/codex-taxonomy.js'

NOISE_SUBS = {'meta', 'copyright', 'character'}
GENERIC_DISPLAY_KO = {
    '소매', '장갑', '원피스', '포니테일', '성행위', '손자세', '팔자세', '다리자세',
    '앉기', '서기', '눕기', '체위', '망토', '테두리', '신발', '모자', '치마', '바지',
    '셔츠', '드레스', '머리', '눈', '표정',
}
META_KW_NOISE = {
    '개념그룹', '사물그룹', '신체특징', '일반태그', '기타태그', '카테고리', '메타태그',
    '의상그룹', '패션그룹', '신체그룹', '상황그룹', '행위그룹', '신체부위', '의상상태', '신체강조',
}
META_KW_SOFT = {
    '의상', '포즈', '행위', '교복', '모자', '액세서리', '리본', '배경', '소품', '표정', '동작', '신체',
    '의복', '액션', '텍스트', '격투기술', '강조', '노출', '상태', '자세', '장소', '장식',
    '학교 교복', '별자리 기호', '눈 특징', '머리 장식', '머리장식', '헤어스타일',
    '피부색', '옷깃', '디자인', '도구', '직업', '위치', '용기', '설정', '테마', '색상테마',
    '눈표현', '입표현', '행위 이후', '들기', '무늬', '색상', '레그웨어', '효과', '종족', '성격', '나이',
    '신체표현', '배경요소',
}
BANNED_VAGUE_KO = {
    '신체 특징', '신체특징', '신체부분', '의상부분', '사물', '개념', '성관계',
    '생리현상', '성적인 분비', '파이널 판타지 XIV', '언어', '기타태그', '일반태그',
}
TEMPLATE_LEAK_RE = re.compile(r'·.*\([a-z0-9_ -]+\)', re.I)

has_ko = lambda s: bool(re.search(r'[가-힣]', s or ''))
fold = lambda s: re.sub(r'[\s_-]+', '', (s or '').lower())
is_compound = lambda t: bool(re.search(r'[_\s\-()]', t or '') or re.match(r'^\d', t or ''))


def pick_display_ko(toks, tag='', generic_set=None):
    if not toks:
        return ''
    gset = generic_set if generic_set is not None else GENERIC_DISPLAY_KO
    idx = next((i for i, t in enumerate(toks) if t not in gset), 0)
    t0 = toks[idx]
    if is_compound(tag) and idx + 1 < len(toks):
        t1 = toks[idx + 1]
        c0 = re.sub(r'\s+', '', t0)
        c1 = re.sub(r'\s+', '', t1)
        if c0 and c0 in c1 and len(c1) > len(c0) and len(t1) <= 14:
            return t1
    return t0


def effective_ko(row, overrides, noise_set=None, soft_set=None, generic_set=None):
    key = row[0].replace('_', ' ')
    ov = overrides.get(key)
    if ov and ov.get('curatedKo'):
        return ov['curatedKo']
    nset = noise_set if noise_set is not None else META_KW_NOISE
    sset = soft_set if soft_set is not None else META_KW_SOFT
    ft = fold(row[0])
    seen, out, soft = set(), [], []
    for part in str(row[6] or '').split(','):
        t = part.strip()
        if not t or t in nset or not has_ko(t):
            continue
        fk = fold(t)
        if not fk or (ft and fk == ft) or fk in seen:
            continue
        seen.add(fk)
        if t in sset:
            soft.append(t)
        else:
            out.append(t)
    toks = out if out else soft
    if toks:
        return pick_display_ko(toks, row[0], generic_set=generic_set)
    return row[0]


def inspect_live_taxonomy() -> dict:
    if not TAXONOMY_PATH.is_file():
        return {'error': f'Missing {TAXONOMY_PATH}'}
    js = r"""
const fs = require('fs');
const tax = require(process.argv[1]);
const meta = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

function extractExactLiterals(reSrc) {
  const m = reSrc.match(/^\^\(\?:([a-z0-9_\\()'-|]+)\)\$$/);
  if (!m) return [];
  return m[1].split('|').filter(tok => !/[.*+?[\]{}^$]/.test(tok)).map(tok => tok.replace(/\\([()'])/g, '$1'));
}

const shadowed = [];
tax.VIRTUAL_RULES.forEach(([tab, re], idx) => {
  for (const lit of extractExactLiterals(re.source)) {
    for (let j = 0; j < idx; j++) {
      if (tax.VIRTUAL_RULES[j][1].test(lit)) {
        shadowed.push(`${lit} (rule#${idx} -> ${tab} shadowed by rule#${j} -> ${tax.VIRTUAL_RULES[j][0]})`);
        break;
      }
    }
  }
});

const byTab = {};
for (const r of meta.rows) {
  const c = tax.classifyTag(r[0], r[2], r[3]);
  if (!c.isJunk) (byTab[c.vtab] = byTab[c.vtab] || []).push(r);
}

const deadBuckets = [];
for (const [tab, defs] of Object.entries(tax.SUB_FILTERS)) {
  const arr = byTab[tab] || [];
  for (const [lbl, spec] of defs) {
    if (typeof spec === 'string' && spec.startsWith('@')) {
      const bKey = spec.slice(1);
      if (!tax.SUB_BUCKET_RE[bKey]) {
        deadBuckets.push(`${tab}/${lbl} (${spec}): missing SUB_BUCKET_RE['${bKey}']`);
      } else {
        const hits = arr.filter(r => tax.matchPureSubBucket(tab, r, spec)).length;
        if (hits === 0) deadBuckets.push(`${tab}/${lbl} (${spec}): matched 0 tags`);
      }
    }
  }
}

console.log(JSON.stringify({
  genericDisplayKo: [...tax.GENERIC_DISPLAY_KO],
  metaKwNoise: [...tax.META_KW_NOISE],
  metaKwSoft: [...tax.META_KW_SOFT],
  shadowed,
  deadBuckets,
  virtualRuleCount: tax.VIRTUAL_RULES.length,
  subBucketCount: Object.keys(tax.SUB_BUCKET_RE).length
}));
"""
    proc = subprocess.run(
        ['node', '-e', js, str(TAXONOMY_PATH), str(META_PATH)],
        capture_output=True,
        text=True,
        timeout=30,
    )
    if proc.returncode != 0:
        return {'error': (proc.stderr or proc.stdout or 'node taxonomy check failed').strip()}
    return json.loads(proc.stdout)


def main() -> int:
    meta_bytes = META_PATH.read_bytes()
    actual_meta_sha = hashlib.sha256(meta_bytes).hexdigest()
    rows = json.loads(meta_bytes.decode('utf-8'))['rows']
    ov_obj = json.loads(OVERRIDE_PATH.read_text('utf-8'))
    overrides = ov_obj.get('entries', {})

    errors: list[str] = []

    # 1. Override metadata & key hygiene
    base_sha = ov_obj.get('baseCodexSha256')
    if base_sha != actual_meta_sha:
        errors.append(f'baseCodexSha256 mismatch: {base_sha} != actual {actual_meta_sha}')
    actual_len = len(overrides)
    if ov_obj.get('entryCount') != actual_len:
        errors.append(f"entryCount={ov_obj.get('entryCount')} != actual entries={actual_len}")
    if 'count' in ov_obj and ov_obj.get('count') != actual_len:
        errors.append(f"count={ov_obj.get('count')} != actual entries={actual_len}")

    meta_keys = {r[0].replace('_', ' ') for r in rows}
    stale = [k for k in overrides if k not in meta_keys]
    if stale:
        errors.append(f'Stale override keys not in core_general_meta.json ({len(stale)}): {stale[:8]}')

    bad_ov_ko = [k for k, v in overrides.items() if not has_ko((v or {}).get('curatedKo', ''))]
    if bad_ov_ko:
        errors.append(f'Overrides missing Hangul curatedKo ({len(bad_ov_ko)}): {bad_ov_ko[:8]}')

    # 2. Override-internal exact & folded uniqueness
    ov_exact: dict[str, list[str]] = defaultdict(list)
    ov_folded: dict[str, list[str]] = defaultdict(list)
    for k, v in overrides.items():
        ko = str((v or {}).get('curatedKo') or '').strip()
        if ko:
            ov_exact[ko].append(k)
            ov_folded[fold(ko)].append(k)
    ov_ed = {k: v for k, v in ov_exact.items() if len(v) > 1}
    ov_fd = {k: v for k, v in ov_folded.items() if len(v) > 1}
    if ov_ed:
        errors.append(f'Override internal exact duplicates ({len(ov_ed)}): {list(ov_ed.items())[:5]}')
    if ov_fd:
        errors.append(f'Override internal folded duplicates ({len(ov_fd)}): {list(ov_fd.items())[:5]}')

    # 3. Live codex-taxonomy.js check + dynamic token set sync
    tax_info = inspect_live_taxonomy()
    if 'error' in tax_info:
        errors.append(f'codex-taxonomy.js check failed: {tax_info["error"]}')
        generic_set, noise_set, soft_set = GENERIC_DISPLAY_KO, META_KW_NOISE, META_KW_SOFT
    else:
        generic_set = set(tax_info['genericDisplayKo'])
        noise_set = set(tax_info['metaKwNoise'])
        soft_set = set(tax_info['metaKwSoft'])
        if tax_info['shadowed']:
            errors.append(f"Shadowed VIRTUAL_RULES tokens ({len(tax_info['shadowed'])}): {tax_info['shadowed'][:5]}")
        if tax_info['deadBuckets']:
            errors.append(f"Dead SUB_FILTERS @buckets ({len(tax_info['deadBuckets'])}): {tax_info['deadBuckets'][:5]}")

    # 4. Tier collision & coverage checks (Top 1,000 / 3,000 / 5,000)
    useful = sorted([r for r in rows if r[3] not in NOISE_SUBS], key=lambda r: -r[4])
    dup_counts = {}
    for tier_n, max_dup_groups in ((1000, 0), (3000, 0), (5000, 0)):
        g_exact: dict[str, list[str]] = defaultdict(list)
        g_fold: dict[str, list[str]] = defaultdict(list)
        untr = 0
        for r in useful[:tier_n]:
            ko = effective_ko(r, overrides, noise_set=noise_set, soft_set=soft_set, generic_set=generic_set)
            if not has_ko(ko):
                untr += 1
            else:
                g_exact[ko].append(r[0])
                g_fold[fold(ko)].append(r[0])
        ed = {k: v for k, v in g_exact.items() if len(v) > 1}
        fd = {k: v for k, v in g_fold.items() if len(v) > 1}
        dup_counts[tier_n] = (len(ed), len(fd))
        print(f'Top {tier_n:4d}: exact_dups={len(ed)} (max {max_dup_groups}), folded_dups={len(fd)} (max {max_dup_groups}), untranslated={untr}')
        if len(ed) > max_dup_groups:
            errors.append(f'Top {tier_n} exact_dups={len(ed)} > {max_dup_groups}: {list(ed.items())[:5]}')
        if len(fd) > max_dup_groups:
            errors.append(f'Top {tier_n} folded_dups={len(fd)} > {max_dup_groups}: {list(fd.items())[:5]}')
        if untr > 0:
            errors.append(f'Top {tier_n} has {untr} untranslated tags')

    # 5. >= 1,000 count untranslated & Top 5,000 / >= 1,000 vague/template leak check
    untr_1k = []
    vague_hits = []
    for idx, r in enumerate(useful, 1):
        ko = effective_ko(r, overrides, noise_set=noise_set, soft_set=soft_set, generic_set=generic_set)
        if r[4] >= 1000 and not has_ko(ko):
            untr_1k.append(r[0])
        if idx <= 5000 or r[4] >= 1000:
            if ko in BANNED_VAGUE_KO or TEMPLATE_LEAK_RE.search(ko):
                vague_hits.append(f'{r[0]}->{ko}({r[4]})')

    print(f'Useful >=1k count untranslated: {len(untr_1k)} | Top5k/>=1k vague_or_template: {len(vague_hits)}')
    if untr_1k:
        errors.append(f'Untranslated >=1k tags ({len(untr_1k)}): {untr_1k[:10]}')
    if vague_hits:
        errors.append(f'Banned vague/template labels in Top5k or >=1k ({len(vague_hits)}): {vague_hits[:10]}')

    if errors:
        for e in errors:
            print('FAIL:', e, file=sys.stderr)
        return 1

    dup_summary = ', '.join(f'Top {t}={e}/{f}' for t, (e, f) in dup_counts.items())
    tax_summary = '' if 'error' in tax_info else f", rules={tax_info['virtualRuleCount']}/{tax_info['subBucketCount']} shadow=0"
    print(f'PASS lint_codex_ko: {len(overrides):,} overrides verified ({dup_summary} exact/folded collisions{tax_summary})')
    return 0


if __name__ == '__main__':
    sys.exit(main())
