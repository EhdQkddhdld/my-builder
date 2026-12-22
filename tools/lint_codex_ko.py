#!/usr/bin/env python3
"""Lint gate for My Builder Korean codex translations + ko-override-v1.json."""
import json, re, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / 'docs/codex/core_general_meta.json'
OVERRIDE_PATH = ROOT / 'docs/codex/ko-override-v1.json'

NOISE_SUBS = {'meta', 'copyright', 'character'}
GENERIC_DISPLAY_KO = {
    '소매','장갑','원피스','포니테일','성행위','손자세','팔자세','다리자세',
    '앉기','서기','눕기','체위','망토','테두리','신발','모자','치마','바지',
    '셔츠','드레스','머리','눈','표정'
}
META_KW_NOISE = {
    '개념그룹','사물그룹','신체특징','일반태그','기타태그','카테고리','메타태그',
    '의상그룹','패션그룹','신체그룹','상황그룹','행위그룹','신체부위','의상상태','신체강조'
}
META_KW_SOFT = {
    '의상','포즈','행위','교복','모자','액세서리','리본','배경','소품','표정','동작','신체',
    '의복','액션','텍스트','격투기술','강조','노출','상태','자세','장소','장식',
    '학교 교복','별자리 기호','눈 특징','머리 장식','머리장식','헤어스타일',
    '피부색','옷깃','디자인','도구','직업','위치','용기','설정','테마','색상테마',
    '눈표현','입표현','행위 이후','들기','무늬','색상','레그웨어','효과','종족','성격','나이',
    '신체표현','배경요소'
}

has_ko = lambda s: bool(re.search(r'[가-힣]', s or ''))
fold = lambda s: re.sub(r'[\s_-]+', '', (s or '').lower())
is_compound = lambda t: bool(re.search(r'[_\s\-()]', t or '') or re.match(r'^\d', t or ''))

def pick_display_ko(toks, tag=''):
    if not toks:
        return ''
    idx = next((i for i, t in enumerate(toks) if t not in GENERIC_DISPLAY_KO), 0)
    t0 = toks[idx]
    if is_compound(tag) and idx + 1 < len(toks):
        t1 = toks[idx + 1]
        c0 = re.sub(r'\s+', '', t0)
        c1 = re.sub(r'\s+', '', t1)
        if c0 and c0 in c1 and len(c1) > len(c0) and len(t1) <= 14:
            return t1
    return t0

def effective_ko(row, overrides):
    key = row[0].replace('_', ' ')
    ov = overrides.get(key)
    if ov and ov.get('curatedKo'):
        return ov['curatedKo']
    ft = fold(row[0])
    seen, out, soft = set(), [], []
    for part in str(row[6] or '').split(','):
        t = part.strip()
        if not t or t in META_KW_NOISE or not has_ko(t):
            continue
        fk = fold(t)
        if not fk or (ft and fk == ft) or fk in seen:
            continue
        seen.add(fk)
        if t in META_KW_SOFT:
            soft.append(t)
        else:
            out.append(t)
    toks = out if out else soft
    if toks:
        return pick_display_ko(toks, row[0])
    return row[0]

def main():
    rows = json.loads(META_PATH.read_text('utf-8'))['rows']
    ov_obj = json.loads(OVERRIDE_PATH.read_text('utf-8'))
    overrides = ov_obj.get('entries', {})
    useful = sorted([r for r in rows if r[3] not in NOISE_SUBS], key=lambda r: -r[4])

    errors = []
    dup_counts = {}
    for tier_n, max_dup_groups in ((1000, 0), (3000, 0)):
        g = defaultdict(list)
        untr = 0
        for r in useful[:tier_n]:
            ko = effective_ko(r, overrides)
            if not has_ko(ko):
                untr += 1
            else:
                g[ko].append(r[0])
        dups = {k: v for k, v in g.items() if len(v) > 1}
        dup_counts[tier_n] = len(dups)
        print(f'Top {tier_n:4d}: dup_groups={len(dups)} (max {max_dup_groups}), untranslated={untr}')
        if len(dups) > max_dup_groups:
            errors.append(f'Top {tier_n} dup_groups={len(dups)} > {max_dup_groups}: {list(dups.items())[:5]}')
        if untr > 0:
            errors.append(f'Top {tier_n} has {untr} untranslated tags')

    # Check all >= 1000 count useful tags have Korean translation
    untr_1k = [r[0] for r in useful if r[4] >= 1000 and not has_ko(effective_ko(r, overrides))]
    print(f'Useful >=1k count untranslated: {len(untr_1k)}')
    if untr_1k:
        errors.append(f'Untranslated >=1k tags: {untr_1k[:10]}')

    if errors:
        for e in errors:
            print('FAIL:', e, file=sys.stderr)
        sys.exit(1)
    dup_summary = ', '.join(f'Top {t}={c}' for t, c in dup_counts.items())
    print(f'PASS lint_codex_ko: {len(overrides):,} overrides verified ({dup_summary} collisions)')

if __name__ == '__main__':
    main()
