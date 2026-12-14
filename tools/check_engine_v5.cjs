#!/usr/bin/env node
'use strict';

// My Builder v5.0 — 50-Case Golden Test Suite & Pure Core Gate (Phase 4 · Step 2-3)
// Run:
//   node tools/check_engine_v5.cjs --update   (generate/refresh tools/golden_v5_50.json after all 50 asserts pass)
//   node tools/check_engine_v5.cjs            (verify all 50 asserts + exact SHA-256 golden hashes)

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

const eng = require('../src/core/scene-engine.js');

const ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ROOT, 'src/core/catalog-v5.json');
const GOLDEN_PATH = path.join(ROOT, 'tools/golden_v5_50.json');

function sha256(str) {
  return createHash('sha256').update(str, 'utf8').digest('hex');
}

function canonicalJson(obj) {
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return '[' + obj.map(v => (v === undefined ? 'null' : canonicalJson(v))).join(',') + ']';
  const keys = Object.keys(obj).filter(k => obj[k] !== undefined).sort();
  return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalJson(obj[k])).join(',') + '}';
}

function runSceneCase(intentPatch, catalog, extraOpts) {
  const intent = eng.createInitialIntent(intentPatch);
  const resolved = eng.resolveScene(intent, catalog, extraOpts);
  const compiled = eng.compilePrompt(resolved, extraOpts);
  return {
    resolved: {
      effPoseId: resolved.effPose ? resolved.effPose.id : null,
      poseAction: resolved.poseAction,
      effShotId: resolved.effShot ? resolved.effShot.shotId : null,
      shotAction: resolved.shotAction,
      visZones: resolved.visZones,
      soloAllowed: resolved.soloAllowed,
      effBody: resolved.effBody,
      bodyDirty: resolved.bodyDirty,
      recSize: resolved.recSize,
      suspended: resolved.suspended,
    },
    compiled: {
      model: compiled.model,
      effort: compiled.effort,
      isDot: compiled.isDot,
      isV5Medium: compiled.isV5Medium,
      basePrompt: compiled.basePrompt,
      uc: compiled.uc,
      chars: compiled.chars,
      useCoords: compiled.useCoords,
      recSize: compiled.recSize,
    },
  };
}

const CHAR_HOSHINO = { name: '호시노', defaultBody: 'small', baseTags: 'takanashi hoshino, pink hair, blue eyes', outfitTags: 'school uniform, pleated skirt, white shirt', nudeTags: 'halo' };
const CHAR_MIYABI = { name: '미야비', defaultBody: 'medium', baseTags: 'hoshimi miyabi, black hair, fox ears', outfitTags: 'white shirt, black skirt', nudeTags: '' };
const STYLE_BA = { id: 'ba', name: '블루아카', dotMode: false, pos: '2::blue archive::, best quality', neg: 'lowres, bad anatomy' };
const STYLE_DOT = { id: 'dot', name: '도트', dotMode: true, pos: '3.5::pixel_art, ::, 2::aliasing::', neg: 'blurry, photorealistic' };

function buildCases(catalog) {
  return [
    // ---- 1. Solo & Solo Exclusivity (G01~G05) ----
    {
      id: 'G01', group: 'solo', desc: '단독 기본 1칸 출력 및 solo 허용',
      run: () => runSceneCase({ cast: 'solo', char: CHAR_HOSHINO, poseId: 'solo-masturbation' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.soloAllowed, true);
        assert.strictEqual(out.compiled.chars.length, 0);
        assert(out.compiled.basePrompt.includes('1girl, solo'));
      },
    },
    {
      id: 'G02', group: 'solo', desc: 'multipleViews 활성 시 solo 자동 제외',
      run: () => runSceneCase({ cast: 'solo', poseId: 'solo-masturbation', options: { multipleViews: true } }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.soloAllowed, false);
        assert(!/\bsolo\b/.test(out.compiled.basePrompt));
      },
    },
    {
      id: 'G03', group: 'solo', desc: 'observerInFrame 활성 시 solo 자동 제외',
      run: () => runSceneCase({ cast: 'solo', poseId: 'solo-masturbation', options: { observerInFrame: true } }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.soloAllowed, false);
        assert(!/\bsolo\b/.test(out.compiled.basePrompt));
      },
    },
    {
      id: 'G04', group: 'solo', desc: '단독 촉수 구도에서 solo 제외 및 tentacles 포함',
      run: () => runSceneCase({ cast: 'tentacles', poseId: 'tentacle-suspend' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.soloAllowed, false);
        assert(out.compiled.basePrompt.includes('tentacles'));
      },
    },
    {
      id: 'G05', group: 'solo', desc: '단독 사후여운 체위 해석',
      run: () => runSceneCase({ cast: 'solo', phase: 'aftersex', poseId: 'solo-after-finger' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.effPoseId, 'solo-after-finger');
        assert.strictEqual(out.resolved.soloAllowed, true);
      },
    },

    // ---- 2. 1:1 Core 5 + Aftersex (G06~G11) ----
    {
      id: 'G06', group: '1v1', desc: '1:1 정상위 기본 2슬롯 출력',
      run: () => runSceneCase({ cast: '1:1', char: CHAR_MIYABI, artStyle: STYLE_BA, poseId: '1v1-missionary' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.effPoseId, '1v1-missionary');
        assert.strictEqual(out.compiled.chars.length, 2);
      },
    },
    {
      id: 'G07', group: '1v1', desc: '1:1 후배위 기본 출력',
      run: () => runSceneCase({ cast: '1:1', char: CHAR_MIYABI, poseId: '1v1-doggy' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '1v1-doggy'),
    },
    {
      id: 'G08', group: '1v1', desc: '1:1 기승위 기본 출력',
      run: () => runSceneCase({ cast: '1:1', char: CHAR_MIYABI, poseId: '1v1-cowgirl' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '1v1-cowgirl'),
    },
    {
      id: 'G09', group: '1v1', desc: '1:1 서서 뒤에서 결합 기본 출력',
      run: () => runSceneCase({ cast: '1:1', char: CHAR_MIYABI, poseId: '1v1-standing-sex' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '1v1-standing-sex'),
    },
    {
      id: 'G10', group: '1v1', desc: '1:1 연꽃 자세 기본 출력',
      run: () => runSceneCase({ cast: '1:1', char: CHAR_MIYABI, poseId: '1v1-lotus' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '1v1-lotus'),
    },
    {
      id: 'G11', group: '1v1', desc: '1:1 사후여운 정상위 직후',
      run: () => runSceneCase({ cast: '1:1', phase: 'aftersex', poseId: '1v1-after-missionary' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '1v1-after-missionary'),
    },

    // ---- 3. Multi-Actor 1:2 ~ 1:5 (G12~G15) ----
    {
      id: 'G12', group: 'multi', desc: '1:2 기승위 DP 3슬롯 무충돌 좌표',
      run: () => runSceneCase({ cast: '1:2', poseId: '1v2-dp-cowgirl' }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.chars.length, 3);
        assert.strictEqual(new Set(out.compiled.chars.map(c => c.center.x + ',' + c.center.y)).size, 3);
      },
    },
    {
      id: 'G13', group: 'multi', desc: '1:3 3포인트 4슬롯 및 가로 권장 해상도',
      run: () => runSceneCase({ cast: '1:3', poseId: 'multi-3p-dp-oral' }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.chars.length, 4);
        assert.strictEqual(out.compiled.recSize, '1216x832');
      },
    },
    {
      id: 'G14', group: 'multi', desc: '1:4 스핏로스트+양손 5슬롯 무충돌 좌표',
      run: () => runSceneCase({ cast: '1:4', poseId: '1v4-spitroast-double-hand' }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.chars.length, 5);
        assert.strictEqual(new Set(out.compiled.chars.map(c => c.center.x + ',' + c.center.y)).size, 5);
      },
    },
    {
      id: 'G15', group: 'multi', desc: '1:5 5포인트 풀가동 6슬롯 무충돌 좌표',
      run: () => runSceneCase({ cast: '1:5', poseId: '1v5-full-service' }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.chars.length, 6);
        assert.strictEqual(new Set(out.compiled.chars.map(c => c.center.x + ',' + c.center.y)).size, 6);
      },
    },

    // ---- 4. Extended Casts: 2:0 Yuri · 2:1 FFM · Tentacles (G16~G22) ----
    {
      id: 'G16', group: 'extended', desc: '2:0 백합 키스 (f1+f2 2슬롯, 남캐 0)',
      run: () => runSceneCase({ cast: '2:0', char: CHAR_HOSHINO, char2: CHAR_MIYABI, poseId: '2v0-yuri-kiss' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.effPoseId, '2v0-yuri-kiss');
        assert.deepStrictEqual(out.compiled.chars.map(c => c.role), ['f1', 'f2']);
        assert(out.compiled.basePrompt.includes('2girls'));
      },
    },
    {
      id: 'G17', group: 'extended', desc: '2:0 백합 69 상호 구강',
      run: () => runSceneCase({ cast: '2:0', char: CHAR_HOSHINO, char2: CHAR_MIYABI, poseId: '2v0-yuri-69' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '2v0-yuri-69'),
    },
    {
      id: 'G18', group: 'extended', desc: '2:1 FFM 샌드위치 (f1+f2+m1 3슬롯)',
      run: () => runSceneCase({ cast: '2:1', char: CHAR_HOSHINO, char2: CHAR_MIYABI, poseId: '2v1-ffm-sandwich' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.effPoseId, '2v1-ffm-sandwich');
        assert.deepStrictEqual(out.compiled.chars.map(c => c.role), ['f1', 'f2', 'm1']);
      },
    },
    {
      id: 'G19', group: 'extended', desc: '2:1 FFM 더블 구강 봉사',
      run: () => runSceneCase({ cast: '2:1', char: CHAR_HOSHINO, char2: CHAR_MIYABI, poseId: '2v1-ffm-double-oral' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, '2v1-ffm-double-oral'),
    },
    {
      id: 'G20', group: 'extended', desc: '촉수 공중 포박 삽입',
      run: () => runSceneCase({ cast: 'tentacles', poseId: 'tentacle-suspend' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, 'tentacle-suspend'),
    },
    {
      id: 'G21', group: 'extended', desc: '촉수 다중 삽입+구강 풀가동',
      run: () => runSceneCase({ cast: 'tentacles', poseId: 'tentacle-dp' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, 'tentacle-dp'),
    },
    {
      id: 'G22', group: 'extended', desc: '촉수 사후여운 탈진',
      run: () => runSceneCase({ cast: 'tentacles', phase: 'aftersex', poseId: 'tentacle-after-collapse' }, catalog),
      verify: out => assert.strictEqual(out.resolved.effPoseId, 'tentacle-after-collapse'),
    },

    // ---- 5. Target Compilers: V5 High / V5M / V4.5 / Dot (G23~G26) ----
    {
      id: 'G23', group: 'compiler', desc: 'V5 High 동적 자연어 + 가중치 안정화 캡',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-missionary', options: { model: 'nai-diffusion-5-full', nsfwTier: 6, stabilizeWeights: true, v5Prose: true } }, catalog),
      verify: out => {
        assert(out.compiled.basePrompt.includes('1.25::nsfw'));
        assert(out.compiled.basePrompt.includes('composition frames'));
      },
    },
    {
      id: 'G24', group: 'compiler', desc: 'V5 Medium Effort 커스텀 UC(-3::) + 프레이밍 UC(-2::) 분리 및 uc=""',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-doggy', shotId: 'doggy-rear-classic', refine: { extraUc: 'watermark, text' }, options: { model: 'nai-diffusion-5-full', effort: 'medium' } }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.model, 'nai-diffusion-5-full-medium');
        assert.strictEqual(out.compiled.uc, '');
        assert(out.compiled.basePrompt.includes('-3::watermark, text::'));
        assert(out.compiled.basePrompt.includes('-2::'));
      },
    },
    {
      id: 'G25', group: 'compiler', desc: 'V4.5 Full 1:5 5x5 격자 고유 스냅',
      run: () => runSceneCase({ cast: '1:5', poseId: '1v5-full-service', options: { model: 'nai-diffusion-4-5-full' } }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.chars.length, 6);
        assert.strictEqual(new Set(out.compiled.chars.map(c => c.grid)).size, 6);
      },
    },
    {
      id: 'G26', group: 'compiler', desc: '도트 모드 3.5::pixel_art, :: 보존 및 도트 다이어트 적용',
      run: () => runSceneCase({ cast: 'solo', artStyle: STYLE_DOT, poseId: 'solo-masturbation', refine: { extraMain: 'depth of field, blurry background, bokeh' }, options: { dotMode: true } }, catalog),
      verify: out => {
        assert(out.compiled.basePrompt.includes('3.5::pixel_art, ::'));
        assert(!out.compiled.basePrompt.includes('blurry background'));
        assert(!out.compiled.basePrompt.includes('bokeh'));
      },
    },

    // ---- 6. Hard Reconcile Fallbacks (G27~G30) ----
    {
      id: 'G27', group: 'fallback', desc: 'FAMILY_FALLBACK: 1:1 doggy -> 1:2 doggy 계열 유지',
      run: () => runSceneCase({ cast: '1:2', poseId: '1v1-doggy' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.poseAction, 'FAMILY_FALLBACK');
        assert.strictEqual(out.resolved.effPoseId, '1v2-doggy');
      },
    },
    {
      id: 'G28', group: 'fallback', desc: 'FAMILY_FALLBACK: 1:1 cowgirl -> 1:2 cowgirl 계열 유지',
      run: () => runSceneCase({ cast: '1:2', poseId: '1v1-cowgirl' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.poseAction, 'FAMILY_FALLBACK');
        assert.strictEqual(out.resolved.effPoseId, '1v2-cowgirl-oral');
      },
    },
    {
      id: 'G29', group: 'fallback', desc: 'TOP_FALLBACK: 미존재 체위 ID 시 최상단 체위 폴백',
      run: () => runSceneCase({ cast: '2:0', poseId: 'nonexistent-pose-xyz' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.poseAction, 'TOP_FALLBACK');
        assert.strictEqual(out.resolved.effPoseId, '2v0-yuri-kiss');
      },
    },
    {
      id: 'G30', group: 'fallback', desc: 'SIMILAR_FALLBACK: 체위 전환 시 측면 전신 샷 유사도 폴백',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-missionary', shotId: 'doggy-side-full' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.shotAction, 'SIMILAR_FALLBACK');
        assert.strictEqual(out.resolved.effShotId, 'miss-side-full');
      },
    },

    // ---- 7. Crop / POV / Non-Destructive Roundtrip / Pulled-Out (G31~G35) ----
    {
      id: 'G31', group: 'suspend', desc: '후방 얼굴+가슴 차폐 샷에서 표정 비파괴 보류',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-doggy', shotId: 'doggy-rear-classic', refine: { expr: ['blush', 'ahegao'] } }, catalog),
      verify: out => {
        assert(Boolean(out.resolved.suspended.expr));
        assert(!out.compiled.chars[0].prompt.includes('ahegao'));
      },
    },
    {
      id: 'G32', group: 'suspend', desc: '왕복 복구: 후방 차폐 샷 -> 측면 전신 복귀 시 표정 자동 복원',
      run: () => {
        const intent = eng.createInitialIntent({ cast: '1:1', poseId: '1v1-doggy', shotId: 'doggy-rear-classic', refine: { expr: ['blush', 'ahegao'] } });
        const step1 = eng.resolveScene(intent, catalog);
        const step2 = eng.resolveScene({ ...intent, shotId: 'doggy-side-full' }, catalog);
        const c2 = eng.compilePrompt(step2);
        return { step1Suspended: Boolean(step1.suspended.expr), step2Suspended: Boolean(step2.suspended.expr), restored: c2.chars[0].prompt.includes('ahegao') };
      },
      verify: out => {
        assert.strictEqual(out.step1Suspended, true);
        assert.strictEqual(out.step2Suspended, false);
        assert.strictEqual(out.restored, true);
      },
    },
    {
      id: 'G33', group: 'suspend', desc: '얼굴 초근접 샷에서 하체 체액 + 다리 커스텀 칩(leg 존) 보류',
      run: () => runSceneCase({
        cast: '1:1', poseId: '1v1-missionary', shotId: 'miss-face-close',
        refine: {
          fluids: ['cum in pussy'],
          customChips: [{ id: 'c_feet', label: '발가락', cat: 'action', tags: 'barefoot, curled toes' }],
        },
      }, catalog),
      verify: out => {
        assert(Boolean(out.resolved.suspended['fluid:cum in pussy']));
        assert(Boolean(out.resolved.suspended['chip:c_feet']));
        assert.strictEqual(out.compiled.recSize, '1024x1024');
      },
    },
    {
      id: 'G34', group: 'suspend', desc: '1인칭 POV 샷: 남캐 슬롯 제외 및 source#/target# 정리',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-cowgirl', shotId: 'cow-pov-below' }, catalog),
      verify: out => {
        assert.strictEqual(out.compiled.chars.length, 1);
        assert(!/(?:source|target)#/i.test(out.compiled.chars[0].prompt));
      },
    },
    {
      id: 'G35', group: 'suspend', desc: 'pulledOut 활성 시 삽입 태그 제거 및 pulled out 추가',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-missionary', options: { pulledOut: true } }, catalog),
      verify: out => {
        assert(out.compiled.basePrompt.includes('pulled out'));
        assert(!/\bvaginal penetration\b/.test(out.compiled.basePrompt));
      },
    },

    // ---- 8. Place / Light / TransparentBg / BgEnrich (G36~G40) ----
    {
      id: 'G36', group: 'env', desc: '무창 욕실(indoor-nowin) + 노을빛(sunset) 조합 시 조명 보류',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-wall', shotId: 'wall-side-full', refine: { placeId: 'bathroom, steam', lightId: 'sunset' } }, catalog),
      verify: out => {
        assert(!out.resolved.suspended.place);
        assert(Boolean(out.resolved.suspended.light));
        assert(!out.compiled.basePrompt.includes('sunset'));
      },
    },
    {
      id: 'G37', group: 'env', desc: '무창 욕실 + 어두운 조명(dim lighting) 정상 공존',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-wall', shotId: 'wall-side-full', refine: { placeId: 'bathroom, steam', lightId: 'dim lighting' } }, catalog),
      verify: out => {
        assert(!out.resolved.suspended.place);
        assert(!out.resolved.suspended.light);
        assert(out.compiled.basePrompt.includes('bathroom, steam'));
        assert(out.compiled.basePrompt.includes('dim lighting'));
      },
    },
    {
      id: 'G38', group: 'env', desc: '침대 체위(1v1-doggy) + 교실(desk) 조합 시 장소 보류',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-doggy', refine: { placeId: 'classroom, school desk' } }, catalog),
      verify: out => assert(Boolean(out.resolved.suspended.place)),
    },
    {
      id: 'G39', group: 'env', desc: 'transparentBg 활성 시 장소·bgEnrich 보류 및 2.1::transparent background:: 주입',
      run: () => runSceneCase({ cast: 'solo', poseId: 'solo-masturbation', refine: { placeId: 'bedroom, bed sheet', bgEnrich: true, transparentBg: true } }, catalog),
      verify: out => {
        assert(Boolean(out.resolved.suspended.place));
        assert(out.compiled.basePrompt.includes('2.1::transparent background::'));
      },
    },
    {
      id: 'G40', group: 'env', desc: '초근접 샷에서 bgEnrich 자동 보류',
      run: () => runSceneCase({ cast: '1:1', poseId: '1v1-missionary', shotId: 'miss-face-close', refine: { placeId: 'bedroom, bed sheet', bgEnrich: true } }, catalog),
      verify: out => assert(Boolean(out.resolved.suspended.bgEnrich)),
    },

    // ---- 9. Body Inheritance / Conflicts / Touches (G41~G44) ----
    {
      id: 'G41', group: 'refine', desc: 'bodyOverride: null -> 캐릭터 기본 체형 상속 (bodyDirty: false)',
      run: () => runSceneCase({ cast: 'solo', char: CHAR_HOSHINO, poseId: 'solo-masturbation' }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.effBody, 'small');
        assert.strictEqual(out.resolved.bodyDirty, false);
        assert(out.compiled.basePrompt.includes('small breasts'));
      },
    },
    {
      id: 'G42', group: 'refine', desc: 'bodyOverride 변경 시 bodyDirty: true 및 오버라이드 반영',
      run: () => runSceneCase({ cast: 'solo', char: CHAR_HOSHINO, poseId: 'solo-masturbation', refine: { bodyOverride: 'voluptuous' } }, catalog),
      verify: out => {
        assert.strictEqual(out.resolved.effBody, 'voluptuous');
        assert.strictEqual(out.resolved.bodyDirty, true);
        assert(out.compiled.basePrompt.includes('large breasts'));
      },
    },
    {
      id: 'G43', group: 'refine', desc: 'CONFLICT_GROUPS 표정 충돌(ahegao + torogao) 자동 보류',
      run: () => runSceneCase({ cast: 'solo', poseId: 'solo-masturbation', refine: { expr: ['ahegao', 'torogao'] } }, catalog),
      verify: out => {
        assert(Boolean(out.resolved.suspended['expr:torogao']));
        assert(out.compiled.basePrompt.includes('ahegao'));
        assert(!out.compiled.basePrompt.includes('torogao'));
      },
    },
    {
      id: 'G44', group: 'refine', desc: 'touches 노출 조건 미충족(full) 보류 vs nude 허용',
      run: () => {
        const rFull = runSceneCase({ cast: '1:1', poseId: '1v1-missionary', shotId: 'miss-overhead', refine: { clothMode: 'full', touches: ['breast sucking'] } }, catalog);
        const rNude = runSceneCase({ cast: '1:1', poseId: '1v1-missionary', shotId: 'miss-overhead', refine: { clothMode: 'nude', touches: ['breast sucking'] } }, catalog);
        return { fullSuspended: Boolean(rFull.resolved.suspended['touch:breast sucking']), nudeSuspended: Boolean(rNude.resolved.suspended['touch:breast sucking']), nudeHasTag: rNude.compiled.chars[1].prompt.includes('breast sucking') };
      },
      verify: out => {
        assert.strictEqual(out.fullSuspended, true);
        assert.strictEqual(out.nudeSuspended, false);
        assert.strictEqual(out.nudeHasTag, true);
      },
    },

    // ---- 10. Pose Architect Resource Allocator b1~b5 (G45~G47) ----
    {
      id: 'G45', group: 'architect', desc: '1:1 주행위 1 + 보조 2(손1+입1) 자원 예산 정상 배분',
      run: () => eng.allocatePoseArchitect(1, ['a_vag'], ['m_hair', 'm_kiss'], {
        primaryCatalog: { a_vag: { channel: 'pussy', role: 'lead', mHands: 1, mMouth: 0, tagM: 'source#vaginal', tagF: 'target#vaginal' } },
        secondaryCatalog: {
          m_hair: { group: 'restraint', mHands: 1, mMouth: 0, tagM: 'source#hair pull', tagF: 'target#hair pull' },
          m_kiss: { group: 'touch', mHands: 0, mMouth: 1, tagM: 'mutual#kissing', tagF: 'mutual#kissing' },
        },
      }),
      verify: out => {
        assert.strictEqual(out.rejected.length, 0);
        assert.deepStrictEqual(out.budgetsLeft.b1, { hands: 0, mouth: 0 });
      },
    },
    {
      id: 'G46', group: 'architect', desc: '1:1 3손 초과 요청 거부 (insufficient_actor_budget)',
      run: () => eng.allocatePoseArchitect(1, ['a_vag'], ['m_pin2'], {
        primaryCatalog: { a_vag: { channel: 'pussy', role: 'lead', mHands: 1, mMouth: 0, tagM: 'source#vaginal' } },
        secondaryCatalog: { m_pin2: { group: 'restraint', mHands: 2, mMouth: 0, tagM: 'source#wrist grab' } },
      }),
      verify: out => {
        assert.strictEqual(out.rejected.length, 1);
        assert.strictEqual(out.rejected[0].reason, 'insufficient_actor_budget');
      },
    },
    {
      id: 'G47', group: 'architect', desc: '1:5 유휴 남캐 촬영 우선 배정 + 여캐 mouth 채널 충돌 차단',
      run: () => eng.allocatePoseArchitect(5, ['a_vag', 'a_oral', 'a_wait', 'a_wait', 'a_watch'], ['m_film', 'm_kiss'], {
        primaryCatalog: {
          a_vag: { channel: 'pussy', role: 'lead', mHands: 1, mMouth: 0, tagM: 'source#vaginal' },
          a_oral: { channel: 'mouth', role: 'oral_front', mHands: 0, mMouth: 0, tagM: 'target#fellatio' },
          a_wait: { channel: 'bg1', multiAllowed: true, role: 'queue_bg_l', mHands: 0, mMouth: 0, tagM: 'waiting' },
          a_watch: { channel: 'bg2', multiAllowed: true, role: 'observe', mHands: 0, mMouth: 0, tagM: 'watching' },
        },
        secondaryCatalog: {
          m_film: { group: 'support', mHands: 1, mMouth: 0, tagM: 'filming' },
          m_kiss: { group: 'touch', channel: 'mouth', mHands: 0, mMouth: 1, tagM: 'mutual#kissing' },
        },
      }),
      verify: out => {
        assert.strictEqual(out.rejected.length, 1);
        assert.strictEqual(out.rejected[0].reason, 'channel_conflict:mouth');
        assert(!out.maleTags[0].includes('filming'));
        assert(out.maleTags.slice(2).some(t => t.includes('filming')));
      },
    },

    // ---- 11. Storage & AST Invariants (G48~G50) ----
    {
      id: 'G48', group: 'invariants', desc: 'nai_art_styles_v2=[] 무부활 및 rd_nai_key_v1 무접근',
      run: () => {
        const mem = new Map([
          ['nai_art_styles_v2', '[]'],
          ['rd_nai_key_v1', 'FORBIDDEN_KEY'],
          ['rd_v30_draft_v1', JSON.stringify({ version: 1, state: { artId: 'ba', count: '2:0', pose: '2v0-yuri-kiss' } })],
        ]);
        const ls = {
          getItem: k => { if (k === 'rd_nai_key_v1') throw new Error('KEY_READ'); return mem.has(k) ? mem.get(k) : null; },
          setItem: (k, v) => { if (k === 'nai_art_styles_v2' || k === 'rd_nai_key_v1') throw new Error('FORBIDDEN_WRITE'); mem.set(k, String(v)); },
        };
        const it = eng.hydrateIntentFromLegacyLS(ls);
        eng.flushIntentToLegacyLS(it, ls);
        return { artId: it.artId, cast: it.cast, stylesRaw: mem.get('nai_art_styles_v2') };
      },
      verify: out => {
        assert.strictEqual(out.artId, null);
        assert.deepStrictEqual(out.cast, { f: 2, m: 0, other: 0, special: [] });
        assert.strictEqual(out.stylesRaw, '[]');
      },
    },
    {
      id: 'G49', group: 'invariants', desc: '_forceOverrides 사유 해소 시 실삭제(재충돌 시 유령 부활 차단)',
      run: () => {
        eng.clearForceOverrides();
        const chips = [{ id: 'c_ahegao', label: '아헤가오', cat: 'expr', tags: 'ahegao' }];
        eng.toggleForceOverride('c_ahegao');
        const r1 = eng.evaluateRefineSuspensions(chips, { shot: { hideFace: true } });
        const r2 = eng.evaluateRefineSuspensions(chips, { shot: { hideFace: false } });
        const r3 = eng.evaluateRefineSuspensions(chips, { shot: { hideFace: true } });
        eng.clearForceOverrides();
        return { step1Forced: r1[0].forced, step2Forced: r2[0].forced, step3ForcedAfterReconflict: r3[0].forced, step3Suspended: r3[0].suspended };
      },
      verify: out => {
        assert.strictEqual(out.step1Forced, true);
        assert.strictEqual(out.step2Forced, false);
        assert.strictEqual(out.step3ForcedAfterReconflict, false);
        assert.strictEqual(out.step3Suspended, true);
      },
    },
    {
      id: 'G50', group: 'invariants', desc: 'AST {artist:gomzi} 외곽 강조 네임스페이스 + 공백 중첩 가중치 라운드트립',
      run: () => {
        const parsed = eng.parseNaiAst('{artist:gomzi}, [[source#vaginal]], 1.2::foo 1.5::bar::::');
        const filtered = eng.filterNaiAst('{artist:gomzi}, [[source#vaginal]], 1.2::foo 1.5::bar::::', nd => nd.canonKey !== 'foo');
        return {
          keys: parsed.filter(n => n.kind === 'tag').map(n => ({ prefix: n.prefix, canonKey: n.canonKey })),
          filtered,
        };
      },
      verify: out => {
        assert.strictEqual(out.keys[0].prefix, 'artist:');
        assert.strictEqual(out.keys[0].canonKey, 'artist:gomzi');
        assert.strictEqual(out.keys[1].prefix, 'source#');
        assert.strictEqual(out.keys[1].canonKey, 'source#vaginal');
        assert.strictEqual(out.filtered, '{artist:gomzi}, [[source#vaginal]], 1.2::1.5::bar::::');
      },
    },
  ];
}

function main() {
  const args = process.argv.slice(2);
  const updateMode = args.includes('--update');

  const catalogRaw = fs.readFileSync(CATALOG_PATH, 'utf8');
  const catalogSha256 = sha256(catalogRaw);
  const catalog = JSON.parse(catalogRaw);

  const cases = buildCases(catalog);
  assert.strictEqual(cases.length, 50, 'Golden suite must contain exactly 50 cases');

  const results = [];
  for (const tc of cases) {
    const output = tc.run();
    tc.verify(output);
    const canon = canonicalJson(output);
    const hash = sha256(canon);
    results.push({
      id: tc.id,
      group: tc.group,
      desc: tc.desc,
      outputSha256: hash,
      output,
    });
  }

  if (updateMode) {
    const goldenDoc = {
      schemaVersion: 5,
      engineVersion: eng.version,
      catalogSha256,
      caseCount: results.length,
      cases: results.map(r => ({
        id: r.id,
        group: r.group,
        desc: r.desc,
        outputSha256: r.outputSha256,
      })),
    };
    const text = JSON.stringify(goldenDoc, null, 2) + '\n';
    fs.writeFileSync(GOLDEN_PATH, text, 'utf8');
    console.log(
      `UPDATED tools/golden_v5_50.json (50/50 asserts PASS · golden SHA-256 ${sha256(text)} · catalog SHA-256 ${catalogSha256})`
    );
    return;
  }

  assert(fs.existsSync(GOLDEN_PATH), 'Missing tools/golden_v5_50.json. Run with --update first.');
  const golden = JSON.parse(fs.readFileSync(GOLDEN_PATH, 'utf8'));
  assert.strictEqual(golden.schemaVersion, 5, 'Golden schemaVersion mismatch');
  assert.strictEqual(golden.caseCount, 50, 'Golden caseCount must be 50');
  assert.strictEqual(golden.catalogSha256, catalogSha256, 'catalog-v5.json SHA-256 changed since golden generation');

  const expectedById = new Map(golden.cases.map(c => [c.id, c]));
  let matched = 0;
  for (const r of results) {
    const exp = expectedById.get(r.id);
    assert(exp, `Missing golden entry for ${r.id}`);
    assert.strictEqual(r.outputSha256, exp.outputSha256, `Golden hash mismatch on ${r.id} (${r.desc})`);
    matched += 1;
  }
  console.log(`PASS check_engine_v5: ${matched}/50 golden cases verified (catalog SHA-256 ${catalogSha256.slice(0, 12)})`);
}

try {
  main();
} catch (err) {
  console.error('check_engine_v5 failed:', err.message);
  process.exitCode = 1;
}
