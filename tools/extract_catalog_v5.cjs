#!/usr/bin/env node
'use strict';

// My Builder v5.0 — Deterministic Pure JSON Catalog Extractor (Phase 4 · Step 2-1)
// Run:
//   node --expose-internals tools/extract_catalog_v5.cjs
//   node --expose-internals tools/extract_catalog_v5.cjs --check
// Read-only against src/poses.json, src/core/engine.js, src/core/camera-v312.js, docs/version.json.
// Zero external dependencies, zero Math.random, zero DOM, zero network.

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

let acorn;
try {
  acorn = require('internal/deps/acorn/acorn/dist/acorn');
} catch (_) {
  console.error('Failed to load bundled Acorn. Run with: node --expose-internals tools/extract_catalog_v5.cjs');
  process.exit(1);
}

const ROOT = path.resolve(__dirname, '..');
const POSES_PATH = path.join(ROOT, 'src/poses.json');
const ENGINE_PATH = path.join(ROOT, 'src/core/engine.js');
const CAMERA_PATH = path.join(ROOT, 'src/core/camera-v312.js');
const VERSION_PATH = path.join(ROOT, 'docs/version.json');
const DEFAULT_OUT_PATH = path.join(ROOT, 'src/core/catalog-v5.json');

const POSES_DECL_NAMES = [
  'CORE_BED_1V1_IDS',
  'ARCHIVED_POSE_IDS',
  'POSE_BY_COUNT',
  'POSE_AFTER_BY_COUNT',
  'EXTRA_SHOT_DEFS',
  'SHOT_TEMPLATES',
  'POSE_SHOT_CONFIG',
  'POSE_ROLE_PATCH_V313',
];

const ENGINE_TARGETS = [
  'CROP',
  'TP',
  'S',
  'CONFLICT_GROUPS',
  'TOUGH_ACTION_LIB',
  'ROLE_TAG_MAP',
  'PLACE_BG_ENRICH',
  'MOOD_RECIPES',
];

const CAMERA_TARGETS = [
  'CAMERA_CARDS_V312',
  'CAMERA_DIRECTIONS_V312',
  'CAMERA_CLOSEUP_V312',
  'CAMERA_POSE_PATCH_V312',
  'CAMERA_SANDWICH_V312',
];

function readUtf8(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function sha256(bufOrStr) {
  return createHash('sha256').update(bufOrStr).digest('hex');
}

/* ---- AST Top-Level Declaration & Transitive Pure Dependency Collector ---- */
function indexTopLevelDecls(source, label) {
  const ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  const byName = new Map();
  for (const node of ast.body) {
    if (node.type === 'FunctionDeclaration' && node.id && node.id.name) {
      if (!byName.has(node.id.name)) byName.set(node.id.name, node);
    } else if (node.type === 'VariableDeclaration') {
      for (const d of node.declarations) {
        if (d.id && d.id.type === 'Identifier' && !byName.has(d.id.name)) {
          byName.set(d.id.name, node);
        }
      }
    }
  }
  assert(byName.size > 0, `No top-level declarations parsed in ${label}`);
  return byName;
}

function collectIdentifiers(node, out) {
  if (!node || typeof node !== 'object') return;
  switch (node.type) {
    case 'Identifier':
      out.add(node.name);
      return;
    case 'MemberExpression':
      collectIdentifiers(node.object, out);
      if (node.computed) collectIdentifiers(node.property, out);
      return;
    case 'Property':
      if (node.computed) collectIdentifiers(node.key, out);
      collectIdentifiers(node.value, out);
      return;
    case 'VariableDeclarator':
      collectIdentifiers(node.init, out);
      return;
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression': {
      const paramNames = new Set();
      const grabParams = p => {
        if (!p || typeof p !== 'object') return;
        if (p.type === 'Identifier') paramNames.add(p.name);
        else if (p.type === 'AssignmentPattern') {
          grabParams(p.left);
          collectIdentifiers(p.right, out);
        } else if (p.type === 'RestElement') grabParams(p.argument);
        else if (p.type === 'ArrayPattern') (p.elements || []).forEach(grabParams);
        else if (p.type === 'ObjectPattern') (p.properties || []).forEach(pr => grabParams(pr.value || pr.argument));
      };
      (node.params || []).forEach(grabParams);
      const inner = new Set();
      collectIdentifiers(node.body, inner);
      for (const name of inner) {
        if (!paramNames.has(name)) out.add(name);
      }
      return;
    }
    default:
      for (const [k, v] of Object.entries(node)) {
        if (k === 'start' || k === 'end' || k === 'type') continue;
        if (Array.isArray(v)) v.forEach(item => collectIdentifiers(item, out));
        else if (v && typeof v === 'object') collectIdentifiers(v, out);
      }
  }
}

function extractClosureSource(source, targets, label) {
  const byName = indexTopLevelDecls(source, label);
  const pickedByStart = new Map();
  const queue = [];
  const visitedNames = new Set();

  for (const name of targets) {
    assert(byName.has(name), `Missing required declaration "${name}" in ${label}`);
    queue.push(name);
  }

  while (queue.length > 0) {
    const name = queue.shift();
    if (visitedNames.has(name)) continue;
    visitedNames.add(name);
    const declNode = byName.get(name);
    if (!declNode) continue;
    if (!pickedByStart.has(declNode.start)) {
      pickedByStart.set(declNode.start, declNode);
      const refs = new Set();
      collectIdentifiers(declNode, refs);
      for (const ref of refs) {
        if (byName.has(ref) && !visitedNames.has(ref)) {
          queue.push(ref);
        }
      }
    }
  }

  const ordered = [...pickedByStart.values()].sort((a, b) => a.start - b.start);
  return ordered.map(n => source.slice(n.start, n.end)).join('\n');
}

function evalIsolated(code, returnNames, label) {
  const ctx = vm.createContext(Object.create(null));
  const exportExpr = '({' + returnNames.map(n => `${n}: ${n}`).join(', ') + '});';
  try {
    return vm.runInContext(`${code}\n${exportExpr}`, ctx, { filename: label, timeout: 5000 });
  } catch (err) {
    throw new Error(`Isolated VM evaluation failed for ${label}: ${err.message}`);
  }
}

/* ---- Pose Rule / Family / Scene Normalization ---- */
function buildRuleForBucket(bucket) {
  if (bucket === 'solo') {
    return { minF: 1, maxF: 1, minM: 0, maxM: 0, minTotal: 1, maxTotal: 1, requiresSpecial: [], forbidSpecial: ['tentacle'] };
  }
  if (bucket === 'tentacles') {
    return { minF: 1, maxF: 1, minM: 0, maxM: 0, minTotal: 1, maxTotal: 1, requiresSpecial: ['tentacle'], forbidSpecial: [] };
  }
  if (bucket === 'multi') {
    return { minF: 1, maxF: 1, minM: 3, maxM: 4, minTotal: 4, maxTotal: 5, requiresSpecial: [], forbidSpecial: ['tentacle'] };
  }
  const m = /^(\d+):(\d+)$/.exec(String(bucket || ''));
  if (m) {
    const f = Number(m[1]);
    const boys = Number(m[2]);
    return {
      minF: f,
      maxF: f,
      minM: boys,
      maxM: boys,
      minTotal: f + boys,
      maxTotal: f + boys,
      requiresSpecial: [],
      forbidSpecial: ['tentacle'],
    };
  }
  throw new Error(`Unsupported legacy pose bucket: ${bucket}`);
}

function inferPoseFamily(pose, bucket, phase) {
  const id = String(pose.id || '').toLowerCase();
  const blob = `${id} ${pose.mainDesc || ''} ${pose.girlPose || ''}`.toLowerCase();
  if (bucket === '2:0') {
    if (/(cunnilingus|69|oral)/.test(blob)) return 'oral';
    return 'yuri';
  }
  if (bucket === '2:1') {
    if (/(fellatio|oral)/.test(blob)) return 'oral';
    if (/cowgirl/.test(blob)) return 'cowgirl';
    return 'ffm';
  }
  if (bucket === 'tentacles' || /^tentacle-/.test(id)) return 'tentacle';
  if (phase === 'aftersex' || /-after-/.test(id)) {
    if (/(doggy|allfours|prone|anal|spit)/.test(id)) return 'doggy';
    if (/(cowgirl|sofa)/.test(id)) return 'cowgirl';
    if (/(oral|shower)/.test(id)) return 'oral';
    if (/(spoon|embrace)/.test(id)) return 'spooning';
    if (/wall/.test(id)) return 'standing';
    return 'missionary';
  }
  if (/(spitroast|spit-roast|spit roast)/.test(blob)) return 'spitroast';
  if (/(\bdp\b|double penetration|double-penetration)/.test(blob)) return 'dp';
  if (/(rev-cowgirl|reverse cowgirl)/.test(blob)) return 'rev-cowgirl';
  if (/(cowgirl|amazon|chair-femdom|female-pin|sitting-lap|pussyjob|facesitting)/.test(blob)) return 'cowgirl';
  if (/(lotus|bathtub-lap)/.test(blob)) return 'lotus';
  if (/(doggy|allfours|all fours|bent-over|sofa-armrest|anal)/.test(blob)) return 'doggy';
  if (/prone/.test(blob)) return 'prone';
  if (/(spooning|side-face)/.test(blob)) return 'spooning';
  if (/(mating-press|piledriver|folded)/.test(blob)) return 'press';
  if (/(missionary|bed-edge|bed-head-hang|wrists-pinned|ribbon-bound|foreplay-tip|intercrural|dildo-use|plug-sex)/.test(blob)) return 'missionary';
  if (/(irrumatio|fellatio|oral|paizuri|cunnilingus|69|bukkake|deep-kiss|under-desk|blindfold-chin)/.test(blob)) return 'oral';
  if (/(handjob|footjob|fingering|vibrator|thigh)/.test(blob)) return 'service';
  if (/(standing|wall|window|stairs|suspend|carry-behind|behind-curtain|hotspring|back-hug|glass-press|mirror-standing|air-lift)/.test(blob)) return 'standing';
  if (/(desk|counter)/.test(blob)) return 'desk';
  if (/car-/.test(id)) return 'car';
  if (bucket === 'solo') {
    if (pose.type === 'standing') return 'standing';
    if (pose.type === 'sitting') return 'cowgirl';
    return 'missionary';
  }
  return pose.type || 'general';
}

function inferPoseScene(pose) {
  if (pose.scene && ['bed', 'desk', 'wall', 'indoor', 'car', 'any'].includes(pose.scene)) {
    return pose.scene;
  }
  const id = String(pose.id || '').toLowerCase();
  const blob = `${id} ${pose.mainDesc || ''} ${pose.girlPose || ''}`.toLowerCase();
  if (/car-backseat|car interior/.test(blob)) return 'car';
  if (/1v1-desk|under-desk|on desk|counter-sit/.test(blob)) return 'desk';
  if (/mirror-standing|glass-press|behind-curtain|bathtub-lap|shower|sofa/.test(blob)) return 'indoor';
  if (/wall|window-standing|stairs-rail/.test(blob)) return 'wall';
  if (pose.isBed) return 'bed';
  return 'any';
}

function defaultVisZones(shotCfg) {
  const zones = ['head', 'chest', 'hip', 'leg'];
  if (shotCfg && shotCfg.forceHideChest) {
    return zones.filter(z => z !== 'chest');
  }
  return zones;
}

/* ---- v5.0 Extended Asymmetric / Special Cast Poses (2:0 Yuri · 2:1 FFM · 1:0+Tentacle Aftersex) ---- */
const EXTENDED_V5_POSES = [
  {
    bucket: '2:0',
    phase: 'active',
    pose: {
      id: '2v0-yuri-kiss',
      type: 'sitting',
      label: '마주보고 키스 · 밀착 포옹 (yuri kiss & embrace)',
      mainDesc: '2girls, yuri, french kiss, intimate embrace, face to face, sitting close, intertwined fingers',
      girlPose: 'sitting, facing another, kissing, eyes closed, arms around neck, mutual#kissing',
      girl2Pose: 'sitting, facing another, kissing, hand on cheek, embracing closely, mutual#kissing',
      isBed: false,
      scene: 'any',
      hasInsert: false,
      hasOral: true,
      disallowedFluids: ['cum in pussy', 'cum in ass'],
      reachZones: ['head', 'chest', 'hip'],
    },
    shotConfig: { tpl: 'T_COWGIRL', insertType: null, maxHands: 0 },
    cameraCardPlan: 'FH SH RH FCface',
  },
  {
    bucket: '2:0',
    phase: 'active',
    pose: {
      id: '2v0-yuri-tribadism',
      type: 'lying',
      label: '침대 밀착 비비기 · 트리바디즘 (tribadism, scissoring)',
      mainDesc: '2girls, yuri, tribadism, scissoring, on bed, spread legs, pussy juice, intertwined legs',
      girlPose: 'on back, on bed, spread legs, arched back, mutual#tribadism',
      girl2Pose: 'sitting, straddling, spread legs, leaning forward, mutual#tribadism',
      isBed: true,
      scene: 'bed',
      hasInsert: false,
      hasOral: false,
      disallowedFluids: ['cum in pussy', 'cum in ass', 'cum in mouth, facial'],
      reachZones: ['head', 'chest', 'hip', 'leg'],
    },
    shotConfig: { tpl: 'T_MISSIONARY', insertType: null, maxHands: 0 },
    cameraCardPlan: 'FH SH RH TH',
  },
  {
    bucket: '2:0',
    phase: 'active',
    pose: {
      id: '2v0-yuri-cunnilingus',
      type: 'lying',
      label: '침대 커닐링구스 · 여캐 구강 봉사 (yuri cunnilingus)',
      mainDesc: '2girls, yuri, oral, cunnilingus, on bed, spread legs, pussy juice',
      girlPose: 'on back, on bed, spread legs, looking down, target#cunnilingus',
      girl2Pose: 'kneeling, between legs, on bed, head between thighs, source#cunnilingus',
      isBed: true,
      scene: 'bed',
      hasInsert: false,
      hasOral: true,
      disallowedFluids: ['cum in pussy', 'cum in ass', 'cum in mouth, facial'],
      reachZones: ['chest', 'hip', 'leg'],
    },
    shotConfig: { tpl: 'T_CUNNI', insertType: null, maxHands: 0 },
    cameraCardPlan: 'SH FH TH SCaction RH',
  },
  {
    bucket: '2:0',
    phase: 'active',
    pose: {
      id: '2v0-yuri-69',
      type: 'lying',
      label: '침대 69 상호 구강 (yuri 69)',
      mainDesc: '2girls, yuri, 69, mutual cunnilingus, on bed, lying on side, pussy juice',
      girlPose: 'lying on side, on bed, head between thighs, source#cunnilingus, target#cunnilingus',
      girl2Pose: 'lying on side, on bed, head between thighs, source#cunnilingus, target#cunnilingus',
      isBed: true,
      scene: 'bed',
      hasInsert: false,
      hasOral: true,
      disallowedFluids: ['cum in pussy', 'cum in ass', 'cum in mouth, facial'],
      reachZones: ['head', 'chest', 'hip', 'leg'],
    },
    shotConfig: { tpl: 'T_CUNNI', insertType: null, maxHands: 0 },
    cameraCardPlan: 'SH FH RH TH',
  },
  {
    bucket: '2:1',
    phase: 'active',
    pose: {
      id: '2v1-ffm-sandwich',
      type: 'lying',
      label: '침대 FFM 밀착 결합 · 측면 키스 (ffm threesome)',
      mainDesc: '2girls, 1boy, ffm threesome, group sex, hetero, vaginal penetration, on bed, kissing',
      girlPose: 'on back, on bed, spread legs, target#vaginal, target#penetration',
      girl2Pose: 'lying on side, beside another, on bed, embracing, kissing',
      boy1Pose: 'kneeling, between legs, on bed, source#vaginal, source#penetration',
      boy1Role: '중앙/결합',
      isBed: true,
      scene: 'bed',
      hasInsert: true,
      hasOral: false,
      disallowedFluids: ['cum in ass'],
      reachZones: ['head', 'chest', 'hip', 'leg'],
    },
    shotConfig: { tpl: 'T_MISSIONARY', insertType: 'vaginal', maxHands: 1 },
    cameraCardPlan: 'FH SH RH TH',
  },
  {
    bucket: '2:1',
    phase: 'active',
    pose: {
      id: '2v1-ffm-double-oral',
      type: 'sitting',
      label: '무릎 꿇고 더블 구강 봉사 (ffm double fellatio)',
      mainDesc: '2girls, 1boy, ffm threesome, group sex, hetero, oral, fellatio, kneeling, saliva',
      girlPose: 'kneeling, on left, looking up, open mouth, source#fellatio, source#oral',
      girl2Pose: 'kneeling, on right, looking up, tongue out, source#fellatio, source#oral',
      boy1Pose: 'standing, looking down, between two girls, target#fellatio, target#oral',
      boy1Role: '전방/더블구강',
      isBed: false,
      scene: 'any',
      hasInsert: false,
      hasOral: true,
      disallowedFluids: ['cum in pussy', 'cum in ass'],
      reachZones: ['head', 'chest'],
    },
    shotConfig: { tpl: 'T_ORAL', insertType: null, maxHands: 1 },
    cameraCardPlan: 'FH SH TH PH RH',
  },
  {
    bucket: '2:1',
    phase: 'active',
    pose: {
      id: '2v1-ffm-cowgirl-assist',
      type: 'sitting',
      label: '기승위 결합 + 상체 키스 보조 (ffm cowgirl & kiss)',
      mainDesc: '2girls, 1boy, ffm threesome, group sex, hetero, cowgirl position, vaginal penetration, on bed',
      girlPose: 'straddling, sitting, leaning forward, spread legs, target#vaginal, target#penetration',
      girl2Pose: 'kneeling, beside head, on bed, leaning in, kissing',
      boy1Pose: 'on back, beneath female, on bed, source#vaginal, source#penetration',
      boy1Role: '하단/기승위결합',
      isBed: true,
      scene: 'bed',
      hasInsert: true,
      hasOral: false,
      disallowedFluids: ['cum in ass'],
      reachZones: ['head', 'chest', 'hip', 'leg'],
    },
    shotConfig: { tpl: 'T_COWGIRL', insertType: 'vaginal', maxHands: 1 },
    cameraCardPlan: 'FH SH RH TH',
  },
  {
    bucket: 'tentacles',
    phase: 'aftersex',
    pose: {
      id: 'tentacle-after-collapse',
      type: 'lying',
      label: '촉수 결박 직후 탈진 여운 (after tentacle sex)',
      mainDesc: '1girl, tentacles, after sex, exhausted, lying on back, slack tentacles coiling around limbs',
      girlPose: 'on back, spread legs, exhausted, panting, loose tentacles around body',
      isBed: true,
      scene: 'any',
      hasInsert: false,
      hasOral: false,
      disallowedFluids: [],
      reachZones: ['head', 'chest', 'hip', 'leg'],
    },
    shotConfig: { tpl: 'T_AFTER_SUPINE', insertType: null, maxHands: 0 },
    cameraCardPlan: 'TH SH SW FH RH',
  },
];

const CAST_PRESETS = [
  { id: 'solo', label: '단독 (1:0)', cast: { f: 1, m: 0, other: 0, special: [] }, extended: false },
  { id: '1:1', label: '여1 · 남1 (1:1)', cast: { f: 1, m: 1, other: 0, special: [] }, extended: false },
  { id: '1:2', label: '여1 · 남2 (1:2)', cast: { f: 1, m: 2, other: 0, special: [] }, extended: false },
  { id: '1:3', label: '여1 · 남3 (1:3)', cast: { f: 1, m: 3, other: 0, special: [] }, extended: false },
  { id: '1:4', label: '여1 · 남4 (1:4)', cast: { f: 1, m: 4, other: 0, special: [] }, extended: false },
  { id: '1:5', label: '여1 · 남5 (1:5)', cast: { f: 1, m: 5, other: 0, special: [] }, extended: false },
  { id: '2:0', label: '백합 (2:0)', cast: { f: 2, m: 0, other: 0, special: [] }, extended: true },
  { id: '2:1', label: 'FFM (2:1)', cast: { f: 2, m: 1, other: 0, special: [] }, extended: true },
  { id: 'tentacles', label: '촉수 (1:0 + 촉수)', cast: { f: 1, m: 0, other: 0, special: ['tentacle'] }, extended: true },
];

function stripUndefined(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizePoseEntry(rawPose, bucket, phase, ctx) {
  const id = String(rawPose.id || '').trim();
  assert(id.length > 0, `Pose missing id in bucket=${bucket} phase=${phase}`);
  const shotConfig = ctx.poseShotConfig[id] || null;
  const cameraCardPlan = ctx.cameraCards[id] || null;
  const rolePatch = ctx.poseRolePatch[id] || null;

  return stripUndefined({
    id,
    label: String(rawPose.label || id),
    type: String(rawPose.type || 'lying'),
    phase,
    legacyBucket: bucket,
    extended: Boolean(ctx.extended),
    archived: ctx.archivedSet.has(id),
    coreBed1v1: ctx.coreBedSet.has(id),
    rule: buildRuleForBucket(bucket),
    family: inferPoseFamily(rawPose, bucket, phase),
    scene: inferPoseScene(rawPose),
    isBed: Boolean(rawPose.isBed),
    hasInsert: Boolean(rawPose.hasInsert),
    hasOral: Boolean(rawPose.hasOral),
    insertType: rawPose.insertType !== undefined ? rawPose.insertType : (shotConfig ? (shotConfig.insertType ?? null) : null),
    visZones: defaultVisZones(shotConfig),
    mainDesc: String(rawPose.mainDesc || ''),
    girlPose: String(rawPose.girlPose || ''),
    girl2Pose: rawPose.girl2Pose ? String(rawPose.girl2Pose) : undefined,
    boy1Pose: rawPose.boy1Pose ? String(rawPose.boy1Pose) : undefined,
    boy2Pose: rawPose.boy2Pose ? String(rawPose.boy2Pose) : undefined,
    boy1Role: rawPose.boy1Role ? String(rawPose.boy1Role) : undefined,
    boy2Role: rawPose.boy2Role ? String(rawPose.boy2Role) : undefined,
    roles: Array.isArray(rawPose.roles) ? rawPose.roles.slice() : undefined,
    boy1Zones: Array.isArray(rawPose.boy1Zones) ? rawPose.boy1Zones.slice() : undefined,
    boy2Zones: Array.isArray(rawPose.boy2Zones) ? rawPose.boy2Zones.slice() : undefined,
    reachZones: Array.isArray(rawPose.reachZones) ? rawPose.reachZones.slice() : undefined,
    disallowedFluids: Array.isArray(rawPose.disallowedFluids) ? rawPose.disallowedFluids.slice() : [],
    shotConfig,
    cameraCardPlan,
    rolePatch,
  });
}

function validateCatalog(catalog) {
  assert.strictEqual(catalog.schemaVersion, 5, 'schemaVersion must be 5');
  const seenIds = new Set();
  for (const p of catalog.poses) {
    assert(!seenIds.has(p.id), `Duplicate pose id: ${p.id}`);
    seenIds.add(p.id);
    const r = p.rule;
    assert(r && Number.isInteger(r.minF) && Number.isInteger(r.minM) && Number.isInteger(r.minTotal), `Invalid rule on ${p.id}`);
    if (r.maxF !== null) assert(r.minF <= r.maxF, `minF > maxF on ${p.id}`);
    if (r.maxM !== null) assert(r.minM <= r.maxM, `minM > maxM on ${p.id}`);
    if (r.maxTotal !== null) assert(r.minTotal <= r.maxTotal, `minTotal > maxTotal on ${p.id}`);
    if (p.shotConfig && p.shotConfig.tpl) {
      assert(Object.hasOwn(catalog.shotTemplates, p.shotConfig.tpl), `Missing shot template ${p.shotConfig.tpl} for ${p.id}`);
    }
    if (p.shotConfig && Array.isArray(p.shotConfig.extraShots)) {
      for (const ex of p.shotConfig.extraShots) {
        assert(Object.hasOwn(catalog.extraShotDefs, ex), `Missing extra shot ${ex} for ${p.id}`);
      }
    }
  }
  assert(catalog.poses.some(p => p.legacyBucket === '2:0'), 'Missing extended 2:0 poses');
  assert(catalog.poses.some(p => p.legacyBucket === '2:1'), 'Missing extended 2:1 poses');
  assert(catalog.poses.some(p => p.rule.requiresSpecial.includes('tentacle') && p.phase === 'active'), 'Missing active tentacle poses');
  assert(catalog.poses.some(p => p.rule.requiresSpecial.includes('tentacle') && p.phase === 'aftersex'), 'Missing aftersex tentacle pose');
  assert(Object.keys(catalog.shotTemplates).length > 0, 'Empty shotTemplates');
  assert(catalog.conflictGroups.length > 0, 'Empty conflictGroups');
  assert(Object.keys(catalog.toughActionLib).length > 0, 'Empty toughActionLib');
}

function buildCatalog() {
  const versionObj = JSON.parse(readUtf8(VERSION_PATH));
  const posesJson = JSON.parse(readUtf8(POSES_PATH));
  assert.strictEqual(posesJson.schemaVersion, 1, 'Expected src/poses.json schemaVersion === 1');

  const engineSrc = readUtf8(ENGINE_PATH);
  const cameraSrc = readUtf8(CAMERA_PATH);

  const engineClosure = extractClosureSource(engineSrc, ENGINE_TARGETS, 'src/core/engine.js');
  const posesCode = POSES_DECL_NAMES.map(name => {
    const lines = posesJson.declarations[name];
    assert(Array.isArray(lines) && lines.length > 0, `Missing declaration ${name} in src/poses.json`);
    return lines.join('\n');
  }).join('\n');

  const combinedEngineAndPoses = evalIsolated(
    `${engineClosure}\n${posesCode}`,
    [...ENGINE_TARGETS.filter(n => n !== 'S'), ...POSES_DECL_NAMES],
    'engine+poses'
  );

  const cameraClosure = extractClosureSource(cameraSrc, CAMERA_TARGETS, 'src/core/camera-v312.js');
  const cameraData = evalIsolated(cameraClosure, CAMERA_TARGETS, 'camera-v312');

  const coreBedSet = new Set(combinedEngineAndPoses.CORE_BED_1V1_IDS);
  const archivedSet = new Set(combinedEngineAndPoses.ARCHIVED_POSE_IDS);
  const poseShotConfig = stripUndefined({ ...combinedEngineAndPoses.POSE_SHOT_CONFIG });
  const cameraCards = stripUndefined({ ...cameraData.CAMERA_CARDS_V312 });
  const poseRolePatch = stripUndefined({ ...combinedEngineAndPoses.POSE_ROLE_PATCH_V313 });

  for (const ext of EXTENDED_V5_POSES) {
    if (ext.shotConfig && !Object.hasOwn(poseShotConfig, ext.pose.id)) {
      poseShotConfig[ext.pose.id] = stripUndefined(ext.shotConfig);
    }
    if (ext.cameraCardPlan && !Object.hasOwn(cameraCards, ext.pose.id)) {
      cameraCards[ext.pose.id] = ext.cameraCardPlan;
    }
  }

  const normCtx = {
    coreBedSet,
    archivedSet,
    poseShotConfig,
    cameraCards,
    poseRolePatch,
    extended: false,
  };

  const poses = [];
  let activeCount = 0;
  let afterCount = 0;
  let extendedCount = 0;

  for (const [bucket, list] of Object.entries(combinedEngineAndPoses.POSE_BY_COUNT)) {
    for (const rawPose of list || []) {
      poses.push(normalizePoseEntry(rawPose, bucket, 'active', normCtx));
      activeCount += 1;
    }
  }
  for (const [bucket, list] of Object.entries(combinedEngineAndPoses.POSE_AFTER_BY_COUNT)) {
    for (const rawPose of list || []) {
      poses.push(normalizePoseEntry(rawPose, bucket, 'aftersex', normCtx));
      afterCount += 1;
    }
  }
  for (const ext of EXTENDED_V5_POSES) {
    poses.push(normalizePoseEntry(ext.pose, ext.bucket, ext.phase, { ...normCtx, extended: true }));
    extendedCount += 1;
  }

  const conflictGroups = stripUndefined(combinedEngineAndPoses.CONFLICT_GROUPS)
    .filter(g => Array.isArray(g) && g.length >= 2);

  const finder = fs.readFileSync(path.join(ROOT, 'src/modules/pro-search-v56.js'), 'utf8');
  const seedMatch = finder.match(/^const mb560FamilySeed=(\[.*\]);$/m);
  assert(seedMatch, 'missing canonical search family seed');
  const fam = JSON.parse(seedMatch[1]);
  const tags = new Set(fam.flat());
  assert(tags.size >= 150 && tags.size <= 250 && Buffer.byteLength(seedMatch[1]) <= 81920, 'invalid family size');
  const codex = JSON.parse(fs.readFileSync(path.join(ROOT,'docs/codex/core_general_meta.json'),'utf8'));
  const counts = new Map(codex.rows.map(r => [String(r[0]).replaceAll('_', ' '), Number(r[4])||0]));
  const names = new Set([...counts.keys(), ...codex.rows.filter(r=>r[10]).map(r=>String(r[10]).replaceAll('_',' '))]);
  for(const tag of tags)assert(names.has(tag), 'unknown tag-family entry: '+tag);
  const familia = {fam, pop:Object.fromEntries([...tags].sort().map(tag=>{
   const count=counts.get(tag)||0;
   return [tag,count>0?Math.min(9,Math.max(1,Math.floor(Math.log10(count+1)*1.75))):8];
  }))};
  const catalog = {
    schemaVersion: 5,
    sourceWebVersion: String(versionObj.web || '0.0.0'),
    proSearch: familia,
    counts: {
      posesActive: activeCount,
      posesAfter: afterCount,
      posesExtended: extendedCount,
      posesTotal: poses.length,
      shotTemplates: Object.keys(combinedEngineAndPoses.SHOT_TEMPLATES).length,
      extraShots: Object.keys(combinedEngineAndPoses.EXTRA_SHOT_DEFS).length,
      conflictGroups: conflictGroups.length,
      toughActions: Object.keys(combinedEngineAndPoses.TOUGH_ACTION_LIB).length,
      roles: Object.keys(combinedEngineAndPoses.ROLE_TAG_MAP).length,
    },
    castPresets: CAST_PRESETS,
    coreBed1v1Ids: [...coreBedSet].sort(),
    archivedPoseIds: [...archivedSet].sort(),
    cropConstants: stripUndefined(combinedEngineAndPoses.CROP),
    poses,
    shotTemplates: stripUndefined(combinedEngineAndPoses.SHOT_TEMPLATES),
    extraShotDefs: stripUndefined(combinedEngineAndPoses.EXTRA_SHOT_DEFS),
    poseShotConfig,
    conflictGroups,
    toughActionLib: stripUndefined(combinedEngineAndPoses.TOUGH_ACTION_LIB),
    roleTagMap: stripUndefined(combinedEngineAndPoses.ROLE_TAG_MAP),
    placeBgEnrich: stripUndefined(combinedEngineAndPoses.PLACE_BG_ENRICH),
    moodRecipes: stripUndefined(combinedEngineAndPoses.MOOD_RECIPES),
    cameraV312: {
      cards: cameraCards,
      directions: stripUndefined(cameraData.CAMERA_DIRECTIONS_V312),
      closeup: stripUndefined(cameraData.CAMERA_CLOSEUP_V312),
      posePatch: stripUndefined(cameraData.CAMERA_POSE_PATCH_V312),
      sandwichIds: [...cameraData.CAMERA_SANDWICH_V312].sort(),
    },
  };

  validateCatalog(catalog);
  return catalog;
}

function main() {
  const args = process.argv.slice(2);
  let check = false;
  let outPath = DEFAULT_OUT_PATH;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--check') check = true;
    else if (args[i] === '--output' && args[i + 1]) outPath = path.resolve(ROOT, args[++i]);
    else throw new Error(`Unknown or incomplete option: ${args[i]}`);
  }

  const catalog = buildCatalog();
  const jsonText = JSON.stringify(catalog, null, 2) + '\n';
  const buf = Buffer.from(jsonText, 'utf8');
  const digest = sha256(buf);

  if (check) {
    assert(fs.existsSync(outPath), `Missing catalog artifact: ${outPath}`);
    const existing = fs.readFileSync(outPath);
    assert(buf.equals(existing), `catalog-v5.json differs from deterministic extraction (expected SHA-256 ${digest})`);
    console.log(`PASS catalog-v5 check: ${buf.length} bytes · SHA-256 ${digest}`);
  } else {
    fs.writeFileSync(outPath, buf);
    console.log(
      `Extracted: ${path.relative(ROOT, outPath)} (${buf.length} bytes · SHA-256 ${digest})\n` +
      `Counts: ${JSON.stringify(catalog.counts)}`
    );
  }
}

try {
  main();
} catch (err) {
  console.error('extract_catalog_v5 failed:', err.message);
  process.exitCode = 1;
}
