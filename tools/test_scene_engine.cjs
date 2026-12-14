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
  eng.flushIntentToLegacyLS(intent, mockLS);
  assert.strictEqual(mem.get("nai_art_styles_v2"), "[]");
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

console.log("ALL SCENE ENGINE TESTS PASSED (" + passed + "/" + passed + ")");
