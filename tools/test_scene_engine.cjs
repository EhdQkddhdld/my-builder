#!/usr/bin/env node
"use strict";
const assert = require("assert");
const eng = require("../src/core/scene-engine.js");

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log("PASS", name);
}

/* 1. AST Parser roundtrip & occlusion filtering */
test("AST preserves weights, namespaces, dot-close , ::, and strips empty blocks", () => {
  const src = "1.2::1girl, artist:xinzoruo, source#hair pull::, 3.5::pixel_art, ::, style:ba_clean, copyright:blue_archive, -2::detailed face, eyes::, target#vaginal, blush, open_mouth";
  const drop = new Set(["detailed_face", "eyes", "blush", "open_mouth"]);
  const filtered = eng.filterNaiAst(src, nd => !drop.has(nd.canonKey));
  assert(filtered.includes("1.2::1girl, artist:xinzoruo, source#hair pull::"));
  assert(filtered.includes("3.5::pixel_art, ::"));
  assert(filtered.includes("style:ba_clean"));
  assert(filtered.includes("copyright:blue_archive"));
  assert(filtered.includes("target#vaginal"));
  assert(!filtered.includes("-2::"));
  assert(!filtered.includes("blush"));
  assert(!filtered.includes("open_mouth"));
});

/* 2. 1~22 Actor Collision-Free 2D Coordinates & V4.5 5x5 Snap */
test("computeAutoCoords produces unique coords for 1..22 in V5 and V4.5 5x5 snap", () => {
  for (const n of [1, 2, 3, 4, 5, 6, 8, 12, 16, 22]) {
    const v5 = eng.computeAutoCoords(n, "nai-diffusion-5-full");
    assert.strictEqual(v5.length, n);
    assert.strictEqual(new Set(v5.map(p => p.x + "," + p.y)).size, n, "V5 unique coords for n=" + n);

    const v45 = eng.computeAutoCoords(n, "nai-diffusion-4-5-full");
    assert.strictEqual(v45.length, n);
    assert.strictEqual(new Set(v45.map(p => p.x + "," + p.y)).size, n, "V4.5 5x5 unique coords for n=" + n);
  }
});

/* 3. 41K Codex 9-Chip Auto Trait Inference */
test("inferChipTraitsFromCodex accurately infers 9 representative custom chips", () => {
  const sampleRows = [
    ["ahegao", 0, "appearance", "expression", 100000, "", "", "", "", [], ""],
    ["skirt_lift", 0, "pose", "gesture", 90000, "", "", "", "", ["skirt", "pleated_skirt", "miniskirt"], ""],
    ["hair_pull", 0, "pose", "interaction", 50000, "", "", "", "", [], ""],
    ["v", 0, "pose", "gesture", 300000, "", "", "", "", [], "peace sign"],
    ["dappled_sunlight", 0, "scenery", "atmosphere", 40000, "", "", "", "", [], ""],
    ["window_shadow", 0, "scenery", "atmosphere", 20000, "", "", "", "", [], ""],
    ["classroom", 0, "scenery", "setting", 200000, "", "", "", "", [], ""],
    ["bathroom", 0, "scenery", "setting", 120000, "", "", "", "", [], ""],
    ["transparent_background", 9, "nai_v5", "meta", 1000, "", "", "", "", [], ""],
  ];
  const idx = eng.buildCodexIndex(sampleRows);
  assert(eng.inferChipTraitsFromCodex("1.2::ahegao::", "expr", idx).reqZones.includes("head"));
  const sk = eng.inferChipTraitsFromCodex("skirt_lift", "action", idx);
  assert(sk.reqZones.includes("hip") && sk.reqClothing.includes("skirt"));
  const hp = eng.inferChipTraitsFromCodex("hair_pull", "action", idx);
  assert(hp.reqZones.includes("head") && hp.handCost === 1);
  assert.deepStrictEqual(eng.inferChipTraitsFromCodex("v", "action", idx).naiReplacements, [["v", "peace sign"]]);
  assert.deepStrictEqual(eng.inferChipTraitsFromCodex("dappled_sunlight", "light", idx).allowedEnvs, ["outdoor"]);
  assert.deepStrictEqual(eng.inferChipTraitsFromCodex("window_shadow", "light", idx).allowedEnvs, ["indoor-win"]);
  const cl = eng.inferChipTraitsFromCodex("classroom", "env", idx);
  assert.strictEqual(cl.scene, "desk");
  assert.strictEqual(cl.env, "indoor-win");
  const br = eng.inferChipTraitsFromCodex("bathroom", "env", idx);
  assert.strictEqual(br.scene, "wall");
  assert.strictEqual(br.env, "indoor-nowin");
  assert.strictEqual(eng.inferChipTraitsFromCodex("2.1::transparent_background::", "fx", idx).transparentBg, true);
});

/* 4. Pose Architect 2-Layer Resource Allocation (b1~b5) */
test("allocatePoseArchitect resolves 1:1 multi-mod, rejects 3-hand overflow, and assigns idle b5 in 1:5", () => {
  const primaryCatalog = {
    act_vaginal: { channel: "vagina", role: "lead", mHands: 1, mMouth: 0, tagM: "source#vaginal", tagF: "target#vaginal" },
    act_anal: { channel: "anus", role: "support", mHands: 1, mMouth: 0, tagM: "source#anal", tagF: "target#anal" },
    act_oral: { channel: "mouth", role: "oral_front", mHands: 0, mMouth: 0, tagM: "source#fellatio", tagF: "target#fellatio" },
    act_handjob: { channel: "f_hand_l", role: "handjob_l", mHands: 0, mMouth: 0, tagM: "source#handjob", tagF: "target#handjob" },
  };
  const secondaryCatalog = {
    mod_hair_pull: { group: "restraint", mHands: 1, mMouth: 0, tagM: "source#hair pull", tagF: "target#hair pull" },
    mod_neck_kiss: { group: "touch", mHands: 0, mMouth: 1, tagM: "source#neck kiss", tagF: "target#neck kiss" },
    mod_wrist_pin: { group: "restraint", mHands: 2, mMouth: 0, tagM: "source#wrist grab", tagF: "target#wrist grab" },
    mod_grope: { group: "touch", mHands: 1, mMouth: 0, tagM: "source#groping", tagF: "target#groping" },
    mod_film: { group: "support", mHands: 1, mMouth: 0, tagM: "holding phone, filming", tagF: "" },
  };

  // 1:1 vaginal + hair_pull + neck_kiss => PASS
  const r1 = eng.allocatePoseArchitect(1, ["act_vaginal"], ["mod_hair_pull", "mod_neck_kiss"], { primaryCatalog, secondaryCatalog });
  assert.strictEqual(r1.rejected.length, 0);
  assert.deepStrictEqual(r1.budgetsLeft.b1, { hands: 0, mouth: 0 });
  assert(r1.maleTags[0].includes("source#hair pull") && r1.maleTags[0].includes("source#neck kiss"));

  // 1:1 vaginal (1 hand) + wrist_pin (2 hands) => rejected
  const r2 = eng.allocatePoseArchitect(1, ["act_vaginal"], ["mod_wrist_pin"], { primaryCatalog, secondaryCatalog });
  assert.strictEqual(r2.rejected.length, 1);
  assert.strictEqual(r2.rejected[0].reason, "insufficient_actor_budget");

  // 1:5 4 primary + filming => idle b5 gets filming
  const r3 = eng.allocatePoseArchitect(5, ["act_vaginal", "act_anal", "act_oral", "act_handjob"], ["mod_hair_pull", "mod_grope", "mod_film"], { primaryCatalog, secondaryCatalog });
  assert.strictEqual(r3.rejected.length, 0);
  assert(r3.maleTags[4].includes("holding phone, filming"));
});

/* 5. Legacy LS Adapter (Zero nai_art_styles_v2=[] resurrection, Zero rd_nai_key_v1 access) */
test("Legacy LS adapter preserves empty nai_art_styles_v2=[] and never touches rd_nai_key_v1", () => {
  const mem = new Map([
    ["nai_art_styles_v2", "[]"],
    ["rd_nai_key_v1", "SECRET_DO_NOT_READ"],
    ["rd_v30_draft_v1", JSON.stringify({ schemaVersion: 2, artId: "ba", char: "hoshino", count: "1:2" })],
  ]);
  const mockLS = {
    getItem(k) {
      if (k === "rd_nai_key_v1") throw new Error("FORBIDDEN_API_KEY_READ");
      return mem.has(k) ? mem.get(k) : null;
    },
    setItem(k, v) {
      if (k === "nai_art_styles_v2" || k === "rd_nai_key_v1") throw new Error("FORBIDDEN_WRITE:" + k);
      mem.set(k, String(v));
    },
  };
  const intent = eng.hydrateIntentFromLegacyLS(mockLS);
  assert.strictEqual(intent.artId, null);
  assert.deepStrictEqual(intent.cast, { f: 1, m: 2, other: 0, special: [] });
  assert.strictEqual(eng.flushIntentToLegacyLS(intent, mockLS), true);
  assert.strictEqual(mem.get("nai_art_styles_v2"), "[]");
  const flushed = JSON.parse(mem.get("rd_v30_draft_v1"));
  assert.strictEqual("artId" in flushed, false);
});

/* 6. 15-Step Dirty-Check Undo Store + resetAll + Deterministic ID Gen */
test("OverlayStore guards identical dispatches, caps Undo at 15, and resetAll works atomically", () => {
  const store = eng.createOverlayStore({ poseId: "p1", shotId: "s1" });
  assert.strictEqual(store.dispatch(s => { s.poseId = "p1"; }), false);
  assert.strictEqual(store.undoDepth(), 0);
  for (let i = 1; i <= 20; i++) store.dispatch(s => { s.poseId = "p" + i; });
  assert.strictEqual(store.undoDepth(), 15);
  assert.strictEqual(store.resetAll({ poseId: "p0", shotId: "s0" }), true);
  assert.strictEqual(store.getIntent().poseId, "p0");
  assert.strictEqual(store.undo(), true);
  assert.strictEqual(store.getIntent().poseId, "p20");

  const gen1 = eng.createDeterministicIdGen(0);
  const gen2 = eng.createDeterministicIdGen(0);
  assert.strictEqual(gen1("mb418_pose", "doggy"), gen2("mb418_pose", "doggy"));
});

/* 7. V5M Framing UC Promotion + Shot Similarity Fallback */
test("V5M framing UC promotion & pickSimilarShot work deterministically", () => {
  const uc = eng.extractV5mFramingUc({ hideFace: true, isCrop: true, angleTag: "pov" });
  assert(uc.includes("detailed face") && uc.includes("full body") && uc.includes("third-person") && uc.length <= 8);

  const avail = [
    { shotId: "s_front_full", distTag: "full body", angleTag: "front", isCrop: false },
    { shotId: "s_side_full", distTag: "full body", angleTag: "from side", isCrop: false },
  ];
  const pick = eng.pickSimilarShot({ shotId: "old", distTag: "full body", angleTag: "from side", isCrop: false }, avail);
  assert.strictEqual(pick.action, "SIMILAR_FALLBACK");
  assert.strictEqual(pick.shot.shotId, "s_side_full");
});

/* 8. v4.1.1 Regression: AST nested weights, .5::, +1.2::, token boundary */
test("MB410-03 AST handles nested ::, leading dot/plus weights, and colon-digit boundaries", () => {
  const nested = eng.filterNaiAst("1.2::1girl, 1.5::blush, tears::, smile::", nd => nd.canonKey !== "blush");
  assert.strictEqual(nested, "1.2::1girl, 1.5::tears::, smile::");

  const dec = eng.filterNaiAst(".5::blush::, -.5::eyes::, +1.2::smile::", () => true);
  assert.strictEqual(dec, ".5::blush::, -.5::eyes::, +1.2::smile::");

  const colon = eng.filterNaiAst("01:23::foo::, 1.2::year 2024::", () => true);
  assert(colon.includes("01:23::foo::"), "must not split 01:23::");
  assert(colon.includes("1.2::year 2024 ::"), "must pad trailing digit before ::");

  const numCloseSpace = eng.filterNaiAst("1.2::year 2024:: 1girl, 1.5::blush::", nd => nd.canonKey !== "blush");
  assert(numCloseSpace.includes("1.2::year 2024 ::"), "must close year 2024:: cleanly before space-separated token");
  assert(numCloseSpace.includes("1girl"), "must preserve trailing 1girl after year 2024::");
  assert(!numCloseSpace.includes("blush"), "must still filter subsequent weight block");
});

/* 9. v4.1.1 Regression: rd_v30_draft_v1 version:1 wrapper, 0:2/tentacles count, setItem quota guard */
test("MB410-02 LS adapter preserves version:1 wrapper, parses 0:2/tentacles, and catches setItem errors", () => {
  const wrappedDraft = {
    version: 1,
    state: { artId: "ba", char: "hoshino", count: "0:2", pose: "p1", shot: "s1", place: "classroom", light: "sunset" },
    manualEdits: {},
    copiedKeys: {},
    cutId: null,
    step: "step-2",
  };
  const mem = new Map([["rd_v30_draft_v1", JSON.stringify(wrappedDraft)]]);
  const mockLS = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
  };
  const intent = eng.hydrateIntentFromLegacyLS(mockLS);
  assert.strictEqual(intent.artId, "ba");
  assert.strictEqual(intent.charId, "hoshino");
  assert.deepStrictEqual(intent.cast, { f: 0, m: 2, other: 0, special: [] });

  intent.artId = null;
  intent.poseId = "p2";
  assert.strictEqual(eng.flushIntentToLegacyLS(intent, mockLS), true);
  const saved = JSON.parse(mem.get("rd_v30_draft_v1"));
  assert.strictEqual(saved.version, 1);
  assert.strictEqual(saved.state.pose, "p2");
  assert.strictEqual(saved.state.count, "0:2");
  assert.strictEqual("artId" in saved.state, false);
  assert.strictEqual(saved.step, "step-2");

  // Special count ("tentacles")
  mem.set("rd_v30_draft_v1", JSON.stringify({ version: 1, state: { count: "tentacles" } }));
  const tIntent = eng.hydrateIntentFromLegacyLS(mockLS);
  assert.deepStrictEqual(tIntent.cast.special, ["tentacles"]);

  // QuotaExceededError safety
  const quotaLS = {
    getItem: () => null,
    setItem: () => { throw new Error("QuotaExceededError"); },
  };
  assert.strictEqual(eng.flushIntentToLegacyLS(intent, quotaLS), false);
});

/* 10. v4.1.1 Regression: coordsToGrid5x5 NaN guard, codex double_penetration & light intersection, allocator budget/dedup, canonicalJson undefined */
test("MB410-04/06/07/08 guards: NaN grid, codex double & light intersection, primary budget, secondary dedup, undefined canonicalJson", () => {
  assert.deepStrictEqual(eng.coordsToGrid5x5([{ x: NaN, y: undefined }]), ["C3"]);

  const dp = eng.inferChipTraitsFromCodex("double_penetration", "action", null);
  assert.strictEqual(dp.handCost, 0);

  const lt = eng.inferChipTraitsFromCodex("dappled_sunlight, candlelight", "light", null);
  assert.deepStrictEqual(lt.allowedEnvs, ["outdoor"]);

  const rBudget = eng.allocatePoseArchitect(
    1,
    ["act_heavy"],
    ["mod_film", "mod_film"],
    {
      primaryCatalog: { act_heavy: { channel: "vagina", role: "lead", mHands: 2, mMouth: 0, tagM: "heavy" } },
      secondaryCatalog: { mod_film: { group: "support", mHands: 0, mMouth: 0, tagM: "filming" } },
      bodyOccupiedHands: { b1: 2 },
    }
  );
  assert.strictEqual(rBudget.rejected.length, 1);
  assert.strictEqual(rBudget.rejected[0].reason, "insufficient_actor_budget");
  assert.strictEqual(rBudget.maleTags[0], "filming");

  const store = eng.createOverlayStore({ a: 1, b: undefined });
  assert.strictEqual(store.dispatch(s => { delete s.b; }), false);
  assert.strictEqual(store.undoDepth(), 0);
});


/* 11. MB411-07/08/16: codex alias/r[10] index, dryRun, forced auto-clear & {} bracket norm */
test("MB411-07/08/16: codex alias/r[10] index, dryRun, forced auto-clear & {} bracket norm", () => {
  const rows = [
    ["skirt_lift", 0, "clothing", "clothing", 50000, "", "", "lifting_skirt, lifted_skirt", "", ["skirt"], "skirt_lift_nai"],
  ];
  const idx = eng.buildCodexIndex(rows);
  assert.ok(idx.get("skirt_lift"), "primary key indexed");
  assert.ok(idx.get("lifting_skirt"), "alias indexed");
  assert.ok(idx.get("skirt_lift_nai"), "NAI official name indexed");

  const astBracket = eng.parseNaiAst("{blush}, [smile]");
  assert.strictEqual(astBracket[0].canonKey, "blush");
  assert.strictEqual(astBracket[0].raw, "{blush}");
  assert.strictEqual(astBracket[1].canonKey, "smile");
  assert.strictEqual(astBracket[1].raw, "[smile]");

  eng.clearForceOverrides();
  eng.setCodexIndex(idx);
  const chips = [{ id: "c_skirt", label: "치마 올림", cat: "action", tags: "lifting_skirt" }];
  const r1 = eng.evaluateRefineSuspensions(chips, { clothMode: "nude" });
  assert.strictEqual(r1[0].suspended, true);
  assert.strictEqual(eng.getSuspendedChipIds().has("c_skirt"), true);

  const rDry = eng.evaluateRefineSuspensions(chips, { clothMode: "full" }, { dryRun: true });
  assert.strictEqual(rDry[0].suspended, false);
  assert.strictEqual(eng.getSuspendedChipIds(rDry).has("c_skirt"), false);
  assert.strictEqual(eng.getSuspendedChipIds().has("c_skirt"), true, "global state preserved after dryRun");

  eng.toggleForceOverride("c_skirt");
  const rForced = eng.evaluateRefineSuspensions(chips, { clothMode: "nude" });
  assert.strictEqual(rForced[0].forced, true);
  assert.strictEqual(rForced[0].suspended, false);
  const rResolved = eng.evaluateRefineSuspensions(chips, { clothMode: "full" });
  assert.strictEqual(rResolved[0].forced, false, "forced must clear when reason is empty");
  eng.clearForceOverrides();
  eng.setCodexIndex(null);
});

/* 12. v4.2.2 Regression: whitespace nested AST, slotOverrides, bg1 multiAllowed, female mouth channel, preferIdle, pickSimilarShot token overlap */
test("MB421-02/05/09/10: whitespace nested AST, slotOverrides, bg1 multiAllowed, mouth clash, preferIdle, angle overlap", () => {
  // Whitespace-separated nested weight
  const ws = eng.filterNaiAst("1.2::foo 1.5::bar::::", () => true);
  assert.strictEqual(ws, "1.2::foo, 1.5::bar::::");

  const primaryCatalog = {
    a_vag: { channel: "pussy", role: "lead", mHands: 1, mMouth: 0, tagM: "source#vaginal", tagF: "target#vaginal" },
    a_oral: { channel: "mouth", role: "oral_front", mHands: 0, mMouth: 0, tagM: "target#fellatio", tagF: "source#fellatio" },
    a_wait: { channel: "bg1", multiAllowed: true, role: "queue_bg_l", mHands: 0, mMouth: 0, tagM: "waiting", tagF: "" },
    a_watch: { channel: "bg2", multiAllowed: true, role: "observe", mHands: 0, mMouth: 0, tagM: "watching", tagF: "" },
  };
  const secondaryCatalog = {
    a_grope: { group: "touch", channel: "", role: "grope_l", mHands: 1, mMouth: 0, tagM: "source#groping", tagF: "target#groping" },
    a_kiss: { group: "touch", channel: "mouth", role: "support", mHands: 0, mMouth: 1, tagM: "mutual#kissing", tagF: "mutual#kissing" },
    a_phone: { group: "support", channel: "", role: "film_phone", mHands: 1, mMouth: 0, tagM: "filming", tagF: "" },
  };

  // slotOverrides pins Layer 2 a_grope on b1 without shifting a_vag from b2, and preserves girlTags target#groping
  const rOv = eng.allocatePoseArchitect(2, ["a_vag"], [], {
    primaryCatalog,
    secondaryCatalog,
    slotOverrides: { 0: "a_grope" },
    actorOverrides: { b1: "grope_l" },
  });
  assert.strictEqual(rOv.rejected.length, 0);
  assert(rOv.maleTags[0].includes("source#groping"));
  assert(rOv.maleTags[1].includes("source#vaginal"));
  assert(rOv.girlTags.includes("target#groping") && rOv.girlTags.includes("target#vaginal"));

  // Multi a_wait in 1:4 + preferIdle for a_phone on a_watch/a_wait actor
  const rWait = eng.allocatePoseArchitect(4, ["a_vag", "a_wait", "a_wait", "a_watch"], ["a_phone"], { primaryCatalog, secondaryCatalog });
  assert.strictEqual(rWait.rejected.length, 0);
  assert(rWait.maleTags[1].includes("waiting") && rWait.maleTags[2].includes("waiting"));
  assert(!rWait.maleTags[0].includes("filming"), "a_phone must prefer idle wait/watch actor over active b1");

  // Female mouth channel collision: a_oral + a_kiss rejected
  const rMouth = eng.allocatePoseArchitect(1, ["a_oral"], ["a_kiss"], { primaryCatalog, secondaryCatalog });
  assert.strictEqual(rMouth.rejected.length, 1);
  assert.strictEqual(rMouth.rejected[0].reason, "channel_conflict:mouth");

  // pickSimilarShot angle token overlap: missionary-rh -> doggy-rh
  const avail = [
    { shotId: "doggy-fh", distTag: "cowboy shot", angleTag: "from front", isCrop: false },
    { shotId: "doggy-rh", distTag: "cowboy shot", angleTag: "from behind, 3/4 rear view, three-quarter view", isCrop: false },
  ];
  const pick = eng.pickSimilarShot({ shotId: "missionary-rh", distTag: "cowboy shot", angleTag: "over-the-shoulder, 3/4 rear view", isCrop: false }, avail);
  assert.strictEqual(pick.action, "SIMILAR_FALLBACK");
  assert.strictEqual(pick.shot.shotId, "doggy-rh");
});

/* 13. v5.0.1 Regression: MB500-03 findMatchingWeightClose memoization & pruning (no exponential backtracking) */
test("MB500-03: findMatchingWeightClose completes adversarial nested :: in < 50ms", () => {
  const adversarial = "1.2::" + "a 1::".repeat(40) + "end";
  const t0 = Date.now();
  const ast = eng.parseNaiAst(adversarial);
  const dt = Date.now() - t0;
  assert(Array.isArray(ast) && ast.length > 0);
  assert(dt < 50, "Expected <50ms, got " + dt + "ms");
  // Balanced nested weight still parses identically
  const nested = eng.filterNaiAst("1.2::foo, 1.5::bar::::, baz", () => true);
  assert.strictEqual(nested, "1.2::foo, 1.5::bar::::, baz");
});

console.log("ALL SCENE ENGINE TESTS PASSED (" + passed + "/" + passed + ")");
