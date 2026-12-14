/* ============================================================================
 * My Builder v4.1.0 — Non-Invasive 5-Element Scene Overlay Engine
 * Pure JS · Zero DOM · Zero innerHTML · Zero Math.random
 * Dual-format: Browser window.rdSceneEngine + Node CommonJS module.exports
 * ============================================================================ */
(function (root) {
  "use strict";

  const WEIGHT_OPEN_RE = /(-?\d+(?:\.\d+)?)::/g;
  const NS_PREFIX_RE = /^(artist:|style:|copyright:|character:|source#|target#|mutual#)(.+)$/i;

  function parsePlainItems(chunk) {
    const items = [];
    for (const raw of String(chunk || "").split(",")) {
      const t = raw.trim();
      if (!t) continue;
      let prefix = "";
      let core = t;
      const m = NS_PREFIX_RE.exec(t);
      if (m) {
        prefix = m[1];
        core = m[2].trim();
      }
      const norm = core.toLowerCase().replace(/_/g, " ");
      items.push({
        raw: t,
        prefix,
        core,
        norm,
        canonKey: (prefix ? prefix.toLowerCase() : "") + norm.replace(/\s+/g, "_"),
      });
    }
    return items;
  }

  function parseNaiAst(text) {
    const s = String(text || "");
    const nodes = [];
    let i = 0;
    WEIGHT_OPEN_RE.lastIndex = 0;

    while (i < s.length) {
      WEIGHT_OPEN_RE.lastIndex = i;
      const m = WEIGHT_OPEN_RE.exec(s);
      if (!m) {
        for (const it of parsePlainItems(s.slice(i))) nodes.push({ kind: "tag", ...it });
        break;
      }
      if (m.index > i) {
        for (const it of parsePlainItems(s.slice(i, m.index))) nodes.push({ kind: "tag", ...it });
      }
      const weightStr = m[1];
      const weight = Number(weightStr);
      const bodyStart = m.index + m[0].length;
      const closeIdx = s.indexOf("::", bodyStart);
      const body = closeIdx === -1 ? s.slice(bodyStart) : s.slice(bodyStart, closeIdx);
      i = closeIdx === -1 ? s.length : closeIdx + 2;

      const trailingComma = /,\s*$/.test(body);
      const children = parsePlainItems(body);
      if (children.length) {
        nodes.push({ kind: "weight", weight, weightStr, children, trailingComma });
      }
    }
    return nodes;
  }

  function serializeNaiAst(nodes) {
    const out = [];
    for (const nd of nodes || []) {
      if (nd.kind === "tag") {
        out.push(nd.raw);
      } else if (nd.kind === "weight" && nd.children && nd.children.length) {
        const inner = nd.children.map(c => c.raw).join(", ");
        if (nd.trailingComma) out.push(nd.weightStr + "::" + inner + ", ::");
        else if (/\d$/.test(inner)) out.push(nd.weightStr + "::" + inner + " ::");
        else out.push(nd.weightStr + "::" + inner + "::");
      }
    }
    return out.join(", ");
  }

  function filterNaiAst(text, keepFn) {
    const out = [];
    for (const nd of parseNaiAst(text)) {
      if (nd.kind === "tag") {
        if (keepFn(nd)) out.push(nd);
      } else if (nd.kind === "weight") {
        const kept = nd.children.filter(c => keepFn(c));
        if (kept.length) out.push({ ...nd, children: kept });
      }
    }
    return serializeNaiAst(out);
  }

  /* ---- 1~22 Actor Collision-Free 2D Coordinates (V5 Continuous / V4.5 5x5 Snap) ---- */
  function computeAutoCoords(n, model) {
    const count = Math.floor(Number(n) || 0);
    if (count <= 0) return [];
    const mStr = String(model || "nai-diffusion-5-full");
    let pts = [];

    if (count === 1) {
      pts = [{ x: 0.50, y: 0.50 }];
    } else if (count === 2) {
      pts = [{ x: 0.30, y: 0.50 }, { x: 0.70, y: 0.50 }];
    } else if (count === 3) {
      pts = [{ x: 0.50, y: 0.52 }, { x: 0.22, y: 0.48 }, { x: 0.78, y: 0.48 }];
    } else if (count <= 6) {
      pts = [{ x: 0.50, y: 0.64 }];
      const rem = count - 1;
      const backN = rem >= 3 ? Math.ceil(rem / 2) : rem;
      const frontN = rem - backN;
      const spread = (k, lo, hi) => {
        if (k <= 0) return [];
        if (k === 1) return [0.50];
        return Array.from({ length: k }, (_, i) => +(lo + i * ((hi - lo) / (k - 1))).toFixed(2));
      };
      for (const x of spread(backN, 0.14, 0.86)) pts.push({ x, y: 0.30 });
      if (frontN === 1) pts.push({ x: 0.16, y: 0.66 });
      if (frontN === 2) pts.push({ x: 0.16, y: 0.66 }, { x: 0.84, y: 0.66 });
    } else {
      const cols = Math.ceil(Math.sqrt(count * 1.35));
      const rows = Math.ceil(count / cols);
      let rem = count;
      for (let r = 0; r < rows; r++) {
        const cnt = Math.min(cols, rem);
        rem -= cnt;
        const y = +(0.18 + r * (0.64 / Math.max(1, rows - 1))).toFixed(2);
        const xs = cnt === 1
          ? [0.50]
          : Array.from({ length: cnt }, (_, i) => +(0.12 + i * (0.76 / (cnt - 1))).toFixed(2));
        for (const x of xs) pts.push({ x, y });
      }
    }

    if (/4-5|diffusion-4/i.test(mStr)) {
      const grid = [0.1, 0.3, 0.5, 0.7, 0.9];
      const used = new Set();
      pts = pts.map(p => {
        const cells = [];
        for (const gx of grid) for (const gy of grid) cells.push([gx, gy]);
        cells.sort((a, b) => ((a[0] - p.x) ** 2 + (a[1] - p.y) ** 2) - ((b[0] - p.x) ** 2 + (b[1] - p.y) ** 2));
        const pick = cells.find(([gx, gy]) => !used.has(gx + "," + gy)) || cells[0];
        used.add(pick[0] + "," + pick[1]);
        return { x: pick[0], y: pick[1] };
      });
    }
    return pts;
  }

  function coordsToGrid5x5(pts) {
    const cols = ["A", "B", "C", "D", "E"];
    return (pts || []).map(p => {
      const ci = Math.min(4, Math.max(0, Math.round((Number(p.x) - 0.1) / 0.2)));
      const ri = Math.min(4, Math.max(0, Math.round((Number(p.y) - 0.1) / 0.2)));
      return cols[ci] + String(ri + 1);
    });
  }

  /* ---- Zero Math.random Deterministic ID Generator (Monotonic Seq + FNV-1a 32-bit) ---- */
  function createDeterministicIdGen(initialSeq) {
    let seq = Number(initialSeq) || 0;
    return function nextId(prefix, seedText) {
      seq += 1;
      const raw = String(prefix || "id") + ":" + seq + ":" + String(seedText || "");
      let h = 2166136261;
      for (let i = 0; i < raw.length; i++) {
        h ^= raw.charCodeAt(i);
        h = Math.imul(h, 16777619) >>> 0;
      }
      return String(prefix || "id") + "_" + String(seq).padStart(4, "0") + "_" + h.toString(16).padStart(8, "0");
    };
  }

  /* ---- 41K Codex Index & Auto Trait Inference ---- */
  function buildCodexIndex(rows) {
    const map = new Map();
    for (const r of rows || []) {
      if (!r || !r[0]) continue;
      map.set(String(r[0]).trim().toLowerCase().replace(/\s+/g, "_"), r);
    }
    return map;
  }

  const ZONE_HEAD_RE = /\b(face|eye|eyes|mouth|tongue|lip|blush|tear|tears|gaze|ahegao|hair|head|ear|chin|kiss|fellatio|oral|saliva|drool|expression|smile|smug|flustered)\b/;
  const ZONE_CHEST_RE = /\b(breast|breasts|nipple|nipples|cleavage|chest|paizuri|bra)\b/;
  const ZONE_HIP_RE = /\b(ass|butt|hip|hips|pussy|crotch|vaginal|anal|penis|panties|skirt|pelvis|thigh|thighs)\b/;
  const ZONE_LEG_RE = /\b(foot|feet|ankle|leg|legs|heel|sock|stocking|shoe)\b/;

  function inferChipTraitsFromCodex(chipTags, chipCat, codexIndex) {
    const flat = [];
    for (const nd of parseNaiAst(chipTags)) {
      if (nd.kind === "tag") flat.push(nd);
      else if (nd.kind === "weight" && nd.weight > 0) flat.push(...nd.children);
    }

    const reqZones = new Set();
    const reqClothing = new Set();
    const naiReplacements = [];
    let scene = "any";
    let env = null;
    let allowedEnvs = null;
    let transparentBg = false;
    let handCost = 0;
    let mouthCost = 0;

    for (const item of flat) {
      const key = item.norm.replace(/\s+/g, "_");
      const row = codexIndex ? codexIndex.get(key) : null;
      const subcat = row ? String(row[3] || "") : "";
      const blob = row
        ? (String(row[0] || "") + " " + String(row[7] || "") + " " + String(row[8] || "")).toLowerCase().replace(/_/g, " ")
        : item.norm;
      const rawKeyBlob = (key + " " + blob).toLowerCase();

      if (row && Array.isArray(row[9])) {
        for (const cl of row[9]) reqClothing.add(cl);
      }
      if (row && row[10] && String(row[10]).trim().toLowerCase() !== item.norm) {
        naiReplacements.push([item.core, String(row[10]).trim()]);
      }

      if (subcat === "expression" || chipCat === "expr" || ZONE_HEAD_RE.test(blob)) reqZones.add("head");
      if (ZONE_CHEST_RE.test(blob)) reqZones.add("chest");
      if (ZONE_HIP_RE.test(blob)) reqZones.add("hip");
      if (ZONE_LEG_RE.test(blob)) reqZones.add("leg");

      if (chipCat === "action" || subcat === "interaction" || subcat === "gesture") {
        if (/\b(grab|pull|hold|grope|groping|pin|spank|choke|caress|fondle|finger|handjob)\b/.test(blob)) {
          handCost = Math.max(handCost, 1);
        }
        if (/\b(two hands|both hands|double)\b/.test(blob)) handCost = Math.max(handCost, 2);
        if (/\b(kiss|lick|bite|suck|fellatio|cunnilingus)\b/.test(blob)) mouthCost = Math.max(mouthCost, 1);
      }

      if (chipCat === "env") {
        if (/\b(bed|bedroom|hotel|futon)\b/.test(blob)) scene = "bed";
        else if (/\b(desk|classroom|office)\b/.test(blob)) scene = "desk";
        else if (/\b(car|vehicle|train)\b/.test(blob)) scene = "car";
        else if (/\b(bathroom|locker|shower|wall|hallway)\b/.test(blob)) scene = "wall";

        if (/\b(outdoors|forest|street|alley|rooftop|beach|park)\b/.test(blob)) {
          env = /\bnight\b/.test(blob) ? "night-out" : "outdoor";
        } else if (/\b(window|curtain|blinds|classroom|bedroom|office)\b/.test(blob)) {
          env = "indoor-win";
        } else if (/\b(bathroom|locker|dungeon|cellar|basement|elevator)\b/.test(blob)) {
          env = "indoor-nowin";
        }
      }

      if (chipCat === "light") {
        if (/\bdappled[_ ]sunlight\b/.test(rawKeyBlob)) allowedEnvs = ["outdoor"];
        else if (/\b(window[_ ]shadow|window[_ ]light|window[_ ]blinds)\b/.test(rawKeyBlob)) allowedEnvs = ["indoor-win"];
        else if (/\b(sunset|sunbeams|morning|dawn|golden[_ ]hour|sunlight)\b/.test(rawKeyBlob)) allowedEnvs = ["indoor-win", "outdoor"];
        else if (/\b(candlelight|dim[_ ]lighting|chiaroscuro|spotlight|neon)\b/.test(rawKeyBlob)) {
          allowedEnvs = ["indoor-win", "indoor-nowin", "night-out", "outdoor"];
        }
      }

      if (key === "transparent_background" || key === "has_alpha") transparentBg = true;
    }

    return {
      reqZones: [...reqZones],
      reqClothing: [...reqClothing],
      scene,
      env,
      allowedEnvs,
      transparentBg,
      handCost,
      mouthCost,
      naiReplacements,
    };
  }

  function isPlaceCompatible(placeScene, poseScene) {
    const ps = poseScene || "any";
    const ks = placeScene || "any";
    if (ps === "any" || ks === "any") return true;
    if (ps === "bed") return ks === "bed";
    if (ps === "desk") return ks === "desk";
    if (ps === "wall") return ks === "wall" || ks === "wall-out" || ks === "desk";
    if (ps === "indoor") return ks === "bed" || ks === "wall" || ks === "desk";
    return ks === ps;
  }

  /* ---- Pose Architect 2-Layer Resource Allocator (b1~b5) ---- */
  function allocatePoseArchitect(mCnt, primaryIds, secondaryIds, opts) {
    const cfg = opts || {};
    const primaryCatalog = cfg.primaryCatalog || {};
    const secondaryCatalog = cfg.secondaryCatalog || {};
    const bodyOccupiedHands = cfg.bodyOccupiedHands || {};
    const actorOverrides = cfg.actorOverrides || {};
    const model = cfg.model || "nai-diffusion-5-full";
    const count = Math.max(0, Math.min(5, Math.floor(Number(mCnt) || 0)));

    const actors = Array.from({ length: count }, (_, i) => {
      const key = "b" + (i + 1);
      return {
        key,
        role: actorOverrides[key] || "observe",
        primary: null,
        mods: [],
        remHands: Math.max(0, 2 - (bodyOccupiedHands[key] || 0)),
        remMouth: 1,
        tags: [],
      };
    });

    const usedChannels = new Set();
    const girlTags = [];
    const rejected = [];
    let cursor = 0;

    for (const pid of primaryIds || []) {
      const act = primaryCatalog[pid];
      if (!act) continue;
      if (act.channel && usedChannels.has(act.channel)) {
        rejected.push({ id: pid, reason: "channel_conflict:" + act.channel });
        continue;
      }
      if (cursor >= actors.length) {
        rejected.push({ id: pid, reason: "no_actor_left" });
        continue;
      }
      const a = actors[cursor++];
      if (act.channel) usedChannels.add(act.channel);
      a.primary = pid;
      if (!actorOverrides[a.key]) a.role = act.role || "lead";
      a.remHands = Math.max(0, a.remHands - (act.mHands || 0));
      a.remMouth = Math.max(0, a.remMouth - (act.mMouth || 0));
      if (act.tagM) a.tags.push(act.tagM);
      if (act.tagF) girlTags.push(act.tagF);
    }

    for (const mid of secondaryIds || []) {
      const mod = secondaryCatalog[mid];
      if (!mod) continue;
      const preferIdle = mod.group === "support";
      const candidates = [...actors].sort((a, b) => {
        const idleA = preferIdle && a.primary === null ? 0 : 1;
        const idleB = preferIdle && b.primary === null ? 0 : 1;
        return idleA - idleB || b.remHands - a.remHands || a.key.localeCompare(b.key);
      });
      const picked = candidates.find(a => a.remHands >= (mod.mHands || 0) && a.remMouth >= (mod.mMouth || 0));
      if (!picked) {
        rejected.push({ id: mid, reason: "insufficient_actor_budget" });
        continue;
      }
      picked.remHands -= mod.mHands || 0;
      picked.remMouth -= mod.mMouth || 0;
      picked.mods.push(mid);
      if (mod.tagM) picked.tags.push(mod.tagM);
      if (mod.tagF) girlTags.push(mod.tagF);
    }

    const coords = computeAutoCoords(1 + count, model);

    return {
      girlTags: girlTags.join(", "),
      maleTags: actors.map(a => a.tags.join(", ")),
      roles: actors.map(a => a.role),
      actors,
      budgetsLeft: Object.fromEntries(actors.map(a => [a.key, { hands: a.remHands, mouth: a.remMouth }])),
      coords,
      gridCoords: coordsToGrid5x5(computeAutoCoords(1 + count, "nai-diffusion-4-5")),
      rejected,
    };
  }

  /* ---- Shot Similarity Fallback (distance +3, angle +2, crop +1) ---- */
  function pickSimilarShot(prevShot, availShots) {
    if (!Array.isArray(availShots) || !availShots.length) return { shot: null, action: "TOP_FALLBACK" };
    const prevId = prevShot && (prevShot.shotId || prevShot.id);
    if (prevId) {
      const exact = availShots.find(s => (s.shotId || s.id) === prevId);
      if (exact) return { shot: exact, action: "KEEP" };
    }
    if (!prevShot) return { shot: availShots[0], action: "TOP_FALLBACK" };
    const pDist = String(prevShot.distTag || prevShot.dist || "").toLowerCase();
    const pAngle = String(prevShot.angleTag || prevShot.angle || "").toLowerCase();
    const pCrop = Boolean(prevShot.isCrop);
    const score = s => {
      const sDist = String(s.distTag || s.dist || "").toLowerCase();
      const sAngle = String(s.angleTag || s.angle || "").toLowerCase();
      return (pDist && sDist === pDist ? 3 : 0) + (pAngle && sAngle === pAngle ? 2 : 0) + (Boolean(s.isCrop) === pCrop ? 1 : 0);
    };
    const sorted = [...availShots].sort((a, b) => score(b) - score(a));
    return { shot: sorted[0], action: score(sorted[0]) > 0 ? "SIMILAR_FALLBACK" : "TOP_FALLBACK" };
  }

  /* ---- V5M Framing/Occlusion UC Promotion (-2::...::) ---- */
  function extractV5mFramingUc(shotObj, opts) {
    const out = [];
    if (shotObj) {
      if (shotObj.hideFace) out.push("detailed face", "looking at viewer", "eyes");
      if (shotObj.hideChest) out.push("breasts", "nipples");
      if (shotObj.hideHip) out.push("ass", "hips", "crotch", "penetration");
      if (shotObj.isCrop) out.push("full body", "cowboy shot", "upper body");
      if (/\bpov\b/i.test(String(shotObj.angleTag || "")) || shotObj.isPov) {
        out.push("third-person", "male face", "male head");
      }
    }
    if (opts && Array.isArray(opts.extraTags)) {
      for (const t of opts.extraTags) {
        const clean = String(t || "").trim();
        if (clean) out.push(clean);
      }
    }
    const seen = new Set();
    const dedup = [];
    for (const t of out) {
      const k = t.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      dedup.push(t);
      if (dedup.length >= 8) break;
    }
    return dedup;
  }

  /* ---- Bidirectional Legacy Storage Adapter (Zero Resurrection of nai_art_styles_v2=[]) ---- */
  function hydrateIntentFromLegacyLS(storage) {
    const st = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const safeJson = (k, fb) => {
      if (!st) return fb;
      try { const raw = st.getItem(k); return raw ? JSON.parse(raw) : fb; }
      catch (_) { return fb; }
    };
    const draft = safeJson("rd_v30_draft_v1", {});
    const hasStylesKey = st ? st.getItem("nai_art_styles_v2") !== null : false;
    const styles = hasStylesKey ? safeJson("nai_art_styles_v2", []) : null;
    const countStr = draft.count || "1:1";
    const cast = draft.castV2 || (
      countStr === "solo"
        ? { f: 1, m: 0, other: 0, special: [] }
        : (() => {
            const parts = String(countStr).split(":");
            return { f: Math.max(0, Number(parts[0]) || 1), m: Math.max(0, Number(parts[1]) || 0), other: 0, special: [] };
          })()
    );

    return {
      schemaVersion: 2,
      engineOverlayVersion: 1,
      artId: styles !== null && styles.length === 0 ? null : (draft.artId ?? null),
      charId: draft.char ?? null,
      cast,
      poseId: draft.pose ?? null,
      shotId: draft.shot ?? null,
      refine: {
        bodyOverride: draft.bodyOverride ?? null,
        builtinActive: safeJson("mb_refine_tags_active_v1", []),
        customActive: safeJson("mb_custom_chips_active_v1", []),
        legacyPlace: draft.place || "",
        legacyLight: draft.light || "",
        bgEnrich: draft.bgEnrich !== false,
        transparentBg: Boolean(draft.transparentBg),
      },
      v5Prose: st ? st.getItem("rd_v5_prompt_v1") === "1" : false,
    };
  }

  function flushIntentToLegacyLS(intent, storage) {
    const st = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!st || !intent) return;
    let draft = {};
    try { draft = JSON.parse(st.getItem("rd_v30_draft_v1") || "{}") || {}; } catch (_) {}
    const c = intent.cast || {};
    const f = c.f ?? 1, m = c.m ?? 0, special = c.special || [];
    const countStr = f === 1 && m === 0 && !special.length ? "solo" : (f + ":" + m);

    const nextDraft = {
      ...draft,
      schemaVersion: 2,
      char: intent.charId,
      count: countStr,
      castV2: intent.cast,
      pose: intent.poseId,
      shot: intent.shotId,
      bodyOverride: intent.refine?.bodyOverride ?? null,
      bgEnrich: intent.refine?.bgEnrich !== false,
      transparentBg: Boolean(intent.refine?.transparentBg),
    };
    if (intent.artId !== null && intent.artId !== undefined) nextDraft.artId = intent.artId;

    st.setItem("rd_v30_draft_v1", JSON.stringify(nextDraft));
    st.setItem("mb_custom_chips_active_v1", JSON.stringify(intent.refine?.customActive || []));
    st.setItem("mb_refine_tags_active_v1", JSON.stringify(intent.refine?.builtinActive || []));
  }

  /* ---- 15-Step Canonical JSON Dirty-Check Undo Guard Store ---- */
  function canonicalJson(obj) {
    if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
    if (Array.isArray(obj)) return "[" + obj.map(canonicalJson).join(",") + "]";
    const keys = Object.keys(obj).sort();
    return "{" + keys.map(k => JSON.stringify(k) + ":" + canonicalJson(obj[k])).join(",") + "}";
  }

  function cloneVal(v) {
    if (typeof structuredClone === "function") return structuredClone(v);
    return JSON.parse(JSON.stringify(v));
  }

  function createOverlayStore(initialIntent, hooks) {
    const h = hooks || {};
    let state = cloneVal(initialIntent);
    const undoStack = [];
    const MAX_UNDO = 15;

    function dispatch(mutator) {
      const before = canonicalJson(state);
      const candidate = cloneVal(state);
      mutator(candidate);
      if (canonicalJson(candidate) === before) return false;
      undoStack.push(cloneVal(state));
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      if (typeof h.onBeforeLegacyPushUndo === "function") h.onBeforeLegacyPushUndo();
      state = candidate;
      if (typeof h.onCommit === "function") h.onCommit(state);
      return true;
    }

    return {
      getIntent: () => cloneVal(state),
      dispatch,
      undo() {
        if (!undoStack.length) return false;
        state = undoStack.pop();
        if (typeof h.onCommit === "function") h.onCommit(state);
        return true;
      },
      resetAll(defaults) {
        return dispatch(s => {
          const fresh = cloneVal(defaults || initialIntent);
          for (const k of Object.keys(s)) delete s[k];
          Object.assign(s, fresh);
        });
      },
      undoDepth: () => undoStack.length,
    };
  }

  /* ---- Non-Destructive Refine Soft-Suspension Runtime Bridge ---- */
  let _codexIndex = null;
  let _lastEvaluated = [];
  const _forceOverrides = new Set();

  function evaluateRefineSuspensions(activeChips, ctx) {
    const c = ctx || {};
    const visZones = new Set(["head", "chest", "hip", "leg"]);
    if (c.shot?.hideFace) visZones.delete("head");
    if (c.shot?.hideChest) visZones.delete("chest");
    if (c.shot?.hideHip) visZones.delete("hip");

    const poseScene = c.pose?.scene || "any";
    const clothMode = c.clothMode || "full";
    let detectedEnv = c.env || null;
    let hasTransparentBg = Boolean(c.transparentBg);

    const enriched = (activeChips || []).map(ch => {
      const traits = ch.inferredTraits || inferChipTraitsFromCodex(ch.tags || "", ch.cat || "", _codexIndex);
      if (traits.transparentBg) hasTransparentBg = true;
      if (ch.cat === "env" && traits.env && !detectedEnv) detectedEnv = traits.env;
      return { chip: ch, traits };
    });

    const results = [];
    for (const { chip, traits } of enriched) {
      let reason = "";
      if (hasTransparentBg && chip.cat === "env") {
        reason = "투명 배경 활성 상태라 장소를 일시 보류했어요.";
      } else if (traits.reqZones.length) {
        const missing = traits.reqZones.find(z => !visZones.has(z));
        if (missing) {
          const zLabel = missing === "head" ? "얼굴" : missing === "chest" ? "상반신" : missing === "hip" ? "하체" : "다리";
          reason = zLabel + " 제외 샷이라 일시 보류했어요.";
        }
      }
      if (!reason && chip.cat === "env" && traits.scene !== "any" && !isPlaceCompatible(traits.scene, poseScene)) {
        reason = "현재 체위 공간(" + poseScene + ")과 맞지 않아 일시 보류했어요.";
      }
      if (!reason && chip.cat === "light" && Array.isArray(traits.allowedEnvs) && detectedEnv && !traits.allowedEnvs.includes(detectedEnv)) {
        reason = "현재 장소 환경(" + detectedEnv + ")과 맞지 않아 일시 보류했어요.";
      }
      if (!reason && traits.reqClothing.length && clothMode === "nude") {
        reason = "선행 의상(" + traits.reqClothing[0] + ") 미착용 상태라 일시 보류했어요.";
      }

      const forced = _forceOverrides.has(chip.id);
      results.push({
        id: chip.id,
        label: chip.label || chip.name || chip.id,
        cat: chip.cat || "",
        tags: chip.tags || "",
        isCustom: Boolean(chip.isCustom),
        traits,
        suspended: Boolean(reason) && !forced,
        suspendReason: reason,
        forced,
      });
    }
    _lastEvaluated = results;
    return results;
  }

  function getSuspendedTagSet() {
    const drop = new Set();
    for (const r of _lastEvaluated) {
      if (!r.suspended) continue;
      for (const nd of parseNaiAst(r.tags)) {
        if (nd.kind === "tag") drop.add(nd.canonKey);
        else if (nd.kind === "weight") {
          for (const ch of nd.children) drop.add(ch.canonKey);
        }
      }
    }
    return drop;
  }

  const api = {
    version: "4.1.0",
    parseNaiAst,
    serializeNaiAst,
    filterNaiAst,
    computeAutoCoords,
    coordsToGrid5x5,
    createDeterministicIdGen,
    buildCodexIndex,
    inferChipTraitsFromCodex,
    isPlaceCompatible,
    allocatePoseArchitect,
    pickSimilarShot,
    extractV5mFramingUc,
    hydrateIntentFromLegacyLS,
    flushIntentToLegacyLS,
    createOverlayStore,
    evaluateRefineSuspensions,
    getSuspendedTagSet,
    setCodexIndex(idx) { _codexIndex = idx; },
    getCodexIndex() { return _codexIndex; },
    getLastEvaluated() { return _lastEvaluated.slice(); },
    toggleForceOverride(id) {
      if (_forceOverrides.has(id)) _forceOverrides.delete(id);
      else _forceOverrides.add(id);
      return _forceOverrides.has(id);
    },
    clearForceOverrides() { _forceOverrides.clear(); },
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === "object") {
    root.rdSceneEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
