/* ============================================================================
 * My Builder v5.0.1 — Pure Standalone 5-Element Scene Core + Overlay Bridge
 * Pure JS · Zero DOM · Zero innerHTML · Zero Math.random · Zero Network
 * Dual-format: Browser window.rdSceneEngine + Node CommonJS module.exports
 * ============================================================================ */
(function (root) {
  "use strict";

  const WEIGHT_OPEN_RE = /(^|[\s,])([+-]?(?:\d+(?:\.\d+)?|\.\d+))::/g;
  const NESTED_OPEN_TAIL_RE = /(^|[\s,])([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/;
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
      let unwrapped = core.replace(/^[{\[]+/, "").replace(/[}\]]+$/, "").trim() || core;
      if (!prefix) {
        const um = NS_PREFIX_RE.exec(unwrapped);
        if (um) {
          prefix = um[1];
          unwrapped = um[2].trim();
        }
      }
      const norm = unwrapped.toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ");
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

  function findMatchingWeightClose(s, bodyStart, initDepth = 1) {
    const colons = [];
    for (let p = bodyStart, idx; (idx = s.indexOf("::", p)) !== -1; p = idx + 2) {
      colons.push(idx);
    }
    const total = colons.length;
    if (total < initDepth) return -1;
    const stride = total + 2;
    const failed = new Set();
    function solve(startCi, startDepth) {
      let ci = startCi;
      let depth = startDepth;
      while (ci < total) {
        if (depth > total - ci) return -1;
        const key = ci * stride + depth;
        if (failed.has(key)) return -1;
        const idx = colons[ci];
        const pos = ci === 0 ? bodyStart : colons[ci - 1] + 2;
        const before = s.slice(pos, idx);
        const after = s.slice(idx + 2);
        const nm = NESTED_OPEN_TAIL_RE.exec(before);
        const numVal = nm ? Math.abs(parseFloat(nm[2])) : Infinity;
        const isNestedCandidate =
          Boolean(nm) &&
          numVal <= 10 &&
          after.length > 0 &&
          !/^\s*(?:$|,|::)/.test(after);
        if (isNestedCandidate) {
          const balancedEnd = solve(ci + 1, depth + 1);
          if (balancedEnd !== -1) return balancedEnd;
        }
        depth -= 1;
        if (depth === 0) return idx;
        failed.add(key);
        ci += 1;
      }
      return -1;
    }
    return solve(0, initDepth);
  }

  function parseNaiAst(text) {
    const s = String(text || "");
    const nodes = [];
    let i = 0;

    while (i < s.length) {
      WEIGHT_OPEN_RE.lastIndex = i;
      const m = WEIGHT_OPEN_RE.exec(s);
      if (!m) {
        for (const it of parsePlainItems(s.slice(i))) nodes.push({ kind: "tag", ...it });
        break;
      }
      const leadLen = m[1].length;
      const tokenStart = m.index + leadLen;
      if (tokenStart > i) {
        for (const it of parsePlainItems(s.slice(i, tokenStart))) nodes.push({ kind: "tag", ...it });
      }
      const weightStr = m[2];
      const weight = Number(weightStr);
      const bodyStart = m.index + m[0].length;
      const closeIdx = findMatchingWeightClose(s, bodyStart);
      const body = closeIdx === -1 ? s.slice(bodyStart) : s.slice(bodyStart, closeIdx);
      i = closeIdx === -1 ? s.length : closeIdx + 2;

      const trailingComma = /,\s*$/.test(body);
      const children = parseNaiAst(body);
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
        const inner = serializeNaiAst(nd.children);
        if (!inner) continue;
        if (nd.trailingComma) out.push(nd.weightStr + "::" + inner + ", ::");
        else if (/\d$/.test(inner)) out.push(nd.weightStr + "::" + inner + " ::");
        else out.push(nd.weightStr + "::" + inner + "::");
      }
    }
    return out.join(", ");
  }

  function filterAstNodes(nodes, keepFn) {
    const out = [];
    for (const nd of nodes || []) {
      if (nd.kind === "tag") {
        if (keepFn(nd)) out.push(nd);
      } else if (nd.kind === "weight") {
        const kept = filterAstNodes(nd.children, keepFn);
        if (kept.length) out.push({ ...nd, children: kept });
      }
    }
    return out;
  }

  function filterNaiAst(text, keepFn) {
    return serializeNaiAst(filterAstNodes(parseNaiAst(text), keepFn));
  }

  function dedupeAstNodes(nodes, seenPos, seenNeg, inNeg) {
    const out = [];
    for (const nd of nodes || []) {
      if (nd.kind === "tag") {
        const bucket = inNeg ? seenNeg : seenPos;
        if (!nd.canonKey || bucket.has(nd.canonKey)) continue;
        bucket.add(nd.canonKey);
        out.push(nd);
      } else if (nd.kind === "weight") {
        const childNeg = inNeg || nd.weight < 0;
        const kept = dedupeAstNodes(nd.children, seenPos, seenNeg, childNeg);
        if (kept.length) out.push({ ...nd, children: kept });
      }
    }
    return out;
  }

  function dedupeNaiAst(text) {
    return serializeNaiAst(dedupeAstNodes(parseNaiAst(text), new Set(), new Set(), false));
  }

  function flattenAstTags(nodes, out) {
    for (const nd of nodes || []) {
      if (nd.kind === "tag") out.push(nd);
      else if (nd.kind === "weight") flattenAstTags(nd.children, out);
    }
    return out;
  }

  function stripWeightsKeepTags(text) {
    return flattenAstTags(parseNaiAst(text), []).map(t => t.raw).join(", ");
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
      const nx = Number(p && p.x);
      const ny = Number(p && p.y);
      const sx = Number.isFinite(nx) ? nx : 0.5;
      const sy = Number.isFinite(ny) ? ny : 0.5;
      const ci = Math.min(4, Math.max(0, Math.round((sx - 0.1) / 0.2)));
      const ri = Math.min(4, Math.max(0, Math.round((sy - 0.1) / 0.2)));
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
    const normCodexKey = s => String(s || "").trim().toLowerCase().replace(/\s+/g, "_");
    for (const r of rows || []) {
      if (!r || !r[0]) continue;
      const k = normCodexKey(r[0]);
      if (k) map.set(k, r);
      if (r[10]) {
        const nk = normCodexKey(r[10]);
        if (nk && !map.has(nk)) map.set(nk, r);
      }
      if (r[7]) {
        for (const al of String(r[7]).split(",")) {
          const ak = normCodexKey(al);
          if (ak && !map.has(ak)) map.set(ak, r);
        }
      }
    }
    return map;
  }

  const ZONE_HEAD_RE = /\b(face|eye|eyes|mouth|tongue|lip|blush|tear|tears|gaze|ahegao|hair|head|ear|chin|kiss|fellatio|oral|saliva|drool|expression|smile|smug|flustered)\b/;
  const ZONE_CHEST_RE = /\b(breast|breasts|nipple|nipples|cleavage|chest|paizuri|bra)\b/;
  const ZONE_HIP_RE = /\b(ass|butt|hip|hips|pussy|crotch|vaginal|anal|penis|panties|skirt|pelvis|thigh|thighs)\b/;
  const ZONE_LEG_RE = /\b(foot|feet|barefoot|toe|toes|sole|soles|ankle|ankles|leg|legs|heel|heels|sock|socks|stocking|stockings|thighhighs|kneehighs|pantyhose|shoe|shoes|boot|boots|sandal|sandals)\b/;
  const LOWER_CLOTH_RE = /\b(skirt|miniskirt|pleated_skirt|pants|shorts|panties|underwear|pantyhose|thighhighs|stockings)\b/i;
  const UPPER_CLOTH_RE = /\b(shirt|blouse|jacket|coat|bra|sweater|cardigan|vest|top|hoodie)\b/i;

  function collectPositiveTags(nodes, out) {
    for (const nd of nodes || []) {
      if (nd.kind === "tag") out.push(nd);
      else if (nd.kind === "weight" && nd.weight > 0) collectPositiveTags(nd.children, out);
    }
  }

  function inferChipTraitsFromCodex(chipTags, chipCat, codexIndex) {
    const flat = [];
    collectPositiveTags(parseNaiAst(chipTags), flat);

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
        if (/\b(two hands|both hands|double handjob|double grab)\b/.test(blob)) handCost = Math.max(handCost, 2);
        if (/\b(kiss|lick|bite|suck|fellatio|cunnilingus)\b/.test(blob)) mouthCost = Math.max(mouthCost, 1);
      }

      if (chipCat === "env") {
        if (scene === "any") {
          if (/\b(bed|bedroom|hotel|futon)\b/.test(blob)) scene = "bed";
          else if (/\b(desk|classroom|office)\b/.test(blob)) scene = "desk";
          else if (/\b(car|vehicle|train)\b/.test(blob)) scene = "car";
          else if (/\b(bathroom|locker|shower|wall|hallway)\b/.test(blob)) scene = "wall";
        }

        if (env === null) {
          if (/\b(outdoors|forest|street|alley|rooftop|beach|park)\b/.test(blob)) {
            env = /\bnight\b/.test(blob) ? "night-out" : "outdoor";
          } else if (/\b(window|curtain|blinds|classroom|bedroom|office)\b/.test(blob)) {
            env = "indoor-win";
          } else if (/\b(bathroom|locker|dungeon|cellar|basement|elevator)\b/.test(blob)) {
            env = "indoor-nowin";
          }
        }
      }

      if (chipCat === "light") {
        let nextAllowed = null;
        if (/\bdappled[_ ]sunlight\b/.test(rawKeyBlob)) nextAllowed = ["outdoor"];
        else if (/\b(window[_ ]shadow|window[_ ]light|window[_ ]blinds)\b/.test(rawKeyBlob)) nextAllowed = ["indoor-win"];
        else if (/\b(sunset|sunbeams|morning|dawn|golden[_ ]hour|sunlight)\b/.test(rawKeyBlob)) nextAllowed = ["indoor-win", "outdoor"];
        else if (/\b(candlelight|dim[_ ]lighting|chiaroscuro|spotlight|neon)\b/.test(rawKeyBlob)) {
          nextAllowed = ["indoor-win", "indoor-nowin", "night-out", "outdoor"];
        }
        if (nextAllowed) {
          allowedEnvs = allowedEnvs ? allowedEnvs.filter(e => nextAllowed.includes(e)) : nextAllowed;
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
    const slotOverrides = cfg.slotOverrides || {};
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

    const isMultiChannel = act => Boolean(act && (act.multiAllowed || act.channel === "bg1" || act.channel === "bg2"));
    const usedChannels = new Set();
    const girlTags = [];
    const rejected = [];
    const seenSecondary = new Set();

    for (let i = 0; i < count; i++) {
      const ovId = slotOverrides[i] ?? slotOverrides[String(i)];
      if (!ovId) continue;
      const a = actors[i];
      const pAct = primaryCatalog[ovId];
      const sAct = !pAct ? secondaryCatalog[ovId] : null;
      const act = pAct || sAct;
      if (!act) continue;
      const reqH = act.mHands || 0;
      const reqM = act.mMouth || 0;
      if (act.channel && !isMultiChannel(act) && usedChannels.has(act.channel)) {
        rejected.push({ id: ovId, reason: "channel_conflict:" + act.channel });
        continue;
      }
      if (a.remHands < reqH || a.remMouth < reqM) {
        rejected.push({ id: ovId, reason: "insufficient_actor_budget" });
        continue;
      }
      if (act.channel && !isMultiChannel(act)) usedChannels.add(act.channel);
      a.primary = ovId;
      if (!pAct) {
        seenSecondary.add(ovId);
        a.mods.push(ovId);
      }
      if (!actorOverrides[a.key] && act.role) a.role = act.role;
      a.remHands -= reqH;
      a.remMouth -= reqM;
      if (act.tagM) a.tags.push(act.tagM);
      if (act.tagF) girlTags.push(act.tagF);
    }

    for (const pid of primaryIds || []) {
      const act = primaryCatalog[pid];
      if (!act) continue;
      if (act.channel && !isMultiChannel(act) && usedChannels.has(act.channel)) {
        rejected.push({ id: pid, reason: "channel_conflict:" + act.channel });
        continue;
      }
      const freeActors = actors.filter(x => x.primary === null);
      if (!freeActors.length) {
        rejected.push({ id: pid, reason: "no_actor_left" });
        continue;
      }
      const reqH = act.mHands || 0;
      const reqM = act.mMouth || 0;
      const a = freeActors.find(x => x.remHands >= reqH && x.remMouth >= reqM);
      if (!a) {
        rejected.push({ id: pid, reason: "insufficient_actor_budget" });
        continue;
      }
      if (act.channel && !isMultiChannel(act)) usedChannels.add(act.channel);
      a.primary = pid;
      if (!actorOverrides[a.key]) a.role = act.role || "lead";
      a.remHands -= reqH;
      a.remMouth -= reqM;
      if (act.tagM) a.tags.push(act.tagM);
      if (act.tagF) girlTags.push(act.tagF);
    }

    for (const mid of secondaryIds || []) {
      if (seenSecondary.has(mid)) continue;
      seenSecondary.add(mid);
      const mod = secondaryCatalog[mid];
      if (!mod) continue;
      if (mod.channel && !isMultiChannel(mod) && usedChannels.has(mod.channel)) {
        rejected.push({ id: mid, reason: "channel_conflict:" + mod.channel });
        continue;
      }
      const preferIdle = mod.group === "support";
      const isIdleActor = x => x.primary === null || x.primary === "a_watch" || x.primary === "a_wait";
      const candidates = [...actors].sort((a, b) => {
        const idleA = preferIdle && isIdleActor(a) ? 0 : 1;
        const idleB = preferIdle && isIdleActor(b) ? 0 : 1;
        return idleA - idleB || b.remHands - a.remHands || a.key.localeCompare(b.key);
      });
      const picked = candidates.find(a => a.remHands >= (mod.mHands || 0) && a.remMouth >= (mod.mMouth || 0));
      if (!picked) {
        rejected.push({ id: mid, reason: "insufficient_actor_budget" });
        continue;
      }
      if (mod.channel && !isMultiChannel(mod)) usedChannels.add(mod.channel);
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
    const angleTokens = str => String(str || "").toLowerCase().split(",").map(t => t.trim()).filter(Boolean);
    const angleBucket = str => {
      const s = String(str || "").toLowerCase();
      if (/\bpov\b/.test(s)) return "pov";
      if (/\b(rear|behind|back)\b/.test(s)) return "rear";
      if (/\b(side|profile)\b/.test(s)) return "side";
      if (/\b(above|high|bird)/.test(s)) return "above";
      if (/\b(below|low|worm)/.test(s)) return "below";
      if (/\bfront\b/.test(s)) return "front";
      return "";
    };
    const pAngleToks = new Set(angleTokens(pAngle));
    const pBucket = angleBucket(pAngle);
    const angleScore = sAngle => {
      if (!pAngle || !sAngle) return 0;
      if (sAngle === pAngle) return 2;
      if (angleTokens(sAngle).some(t => pAngleToks.has(t))) return 1.8;
      const sb = angleBucket(sAngle);
      return pBucket && sb === pBucket ? 1.5 : 0;
    };
    const score = s => {
      const sDist = String(s.distTag || s.dist || "").toLowerCase();
      const sAngle = String(s.angleTag || s.angle || "").toLowerCase();
      return (pDist && sDist === pDist ? 3 : 0) + angleScore(sAngle) + (Boolean(s.isCrop) === pCrop ? 1 : 0);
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
  function parseLegacyCount(countStr) {
    const raw = String(countStr || "1:1").trim();
    if (raw === "solo") return { f: 1, m: 0, other: 0, special: [] };
    const m = /^(\d+):(\d+)$/.exec(raw);
    if (m) return { f: Math.max(0, Number(m[1])), m: Math.max(0, Number(m[2])), other: 0, special: [] };
    return { f: 1, m: 0, other: 0, special: [raw] };
  }

  function hydrateIntentFromLegacyLS(storage) {
    const st = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const safeJson = (k, fb) => {
      if (!st) return fb;
      try { const raw = st.getItem(k); return raw ? JSON.parse(raw) : fb; }
      catch (_) { return fb; }
    };
    const rawDraft = safeJson("rd_v30_draft_v1", {});
    const isWrapped = Boolean(rawDraft && rawDraft.version === 1 && rawDraft.state && typeof rawDraft.state === "object");
    const src = isWrapped ? rawDraft.state : rawDraft;
    const hasStylesKey = st ? (() => { try { return st.getItem("nai_art_styles_v2") !== null; } catch (_) { return false; } })() : false;
    const styles = hasStylesKey ? safeJson("nai_art_styles_v2", []) : null;
    const countStr = src.count || "1:1";
    const cast = rawDraft.castV2 || src.castV2 || parseLegacyCount(countStr);
    const artRaw = src.artId ?? rawDraft.artId ?? null;
    const artId = styles !== null && styles.length === 0 ? null : (artRaw === "" ? null : artRaw);

    return {
      schemaVersion: 2,
      engineOverlayVersion: 1,
      artId,
      charId: (src.char ?? rawDraft.char ?? null) || null,
      cast,
      poseId: (src.pose ?? rawDraft.pose ?? null) || null,
      shotId: (src.shot ?? rawDraft.shot ?? null) || null,
      refine: {
        bodyOverride: rawDraft.bodyOverride ?? src.bodyOverride ?? null,
        builtinActive: safeJson("mb_refine_tags_active_v1", []),
        customActive: safeJson("mb_custom_chips_active_v1", []),
        legacyPlace: src.place || rawDraft.place || "",
        legacyLight: src.light || rawDraft.light || "",
        bgEnrich: (rawDraft.bgEnrich ?? src.bgEnrich) !== false,
        transparentBg: Boolean(rawDraft.transparentBg ?? src.transparentBg),
      },
      v5Prose: st ? (() => { try { return st.getItem("rd_v5_prompt_v1") === "1"; } catch (_) { return false; } })() : false,
    };
  }

  function flushIntentToLegacyLS(intent, storage) {
    const st = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!st || !intent) return false;
    let draft = {};
    try { draft = JSON.parse(st.getItem("rd_v30_draft_v1") || "{}") || {}; } catch (_) {}
    const c = intent.cast || {};
    const f = c.f ?? 1, m = c.m ?? 0, special = Array.isArray(c.special) ? c.special : [];
    const countStr = special.length ? String(special[0]) : (f === 1 && m === 0 ? "solo" : (f + ":" + m));
    const isWrapped = Boolean(draft && draft.version === 1 && draft.state && typeof draft.state === "object");

    let nextDraft;
    if (isWrapped) {
      const nextState = {
        ...draft.state,
        char: intent.charId ?? "",
        count: countStr,
        pose: intent.poseId ?? "",
        shot: intent.shotId ?? "",
      };
      if (intent.artId !== null && intent.artId !== undefined) nextState.artId = intent.artId;
      else delete nextState.artId;
      nextDraft = {
        ...draft,
        schemaVersion: 2,
        castV2: intent.cast,
        bodyOverride: intent.refine?.bodyOverride ?? null,
        bgEnrich: intent.refine?.bgEnrich !== false,
        transparentBg: Boolean(intent.refine?.transparentBg),
        state: nextState,
      };
    } else {
      nextDraft = {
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
      else delete nextDraft.artId;
    }

    try {
      st.setItem("rd_v30_draft_v1", JSON.stringify(nextDraft));
      st.setItem("mb_custom_chips_active_v1", JSON.stringify(intent.refine?.customActive || []));
      st.setItem("mb_refine_tags_active_v1", JSON.stringify(intent.refine?.builtinActive || []));
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ---- 15-Step Canonical JSON Dirty-Check Undo Guard Store ---- */
  function canonicalJson(obj) {
    if (obj === null || typeof obj !== "object") return JSON.stringify(obj);
    if (Array.isArray(obj)) return "[" + obj.map(v => (v === undefined ? "null" : canonicalJson(v))).join(",") + "]";
    const keys = Object.keys(obj).filter(k => obj[k] !== undefined).sort();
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

  function isClothingMissingForMode(reqClothing, clothMode) {
    if (!Array.isArray(reqClothing) || !reqClothing.length) return "";
    const mode = String(clothMode || "full");
    if (mode === "nude") return reqClothing[0];
    if (mode === "bottomless") {
      return reqClothing.find(cl => LOWER_CLOTH_RE.test(String(cl || ""))) || "";
    }
    if (mode === "topless") {
      return reqClothing.find(cl => UPPER_CLOTH_RE.test(String(cl || ""))) || "";
    }
    return "";
  }

  function evaluateRefineSuspensions(activeChips, ctx, opts) {
    const c = ctx || {};
    const visZones = new Set(["head", "chest", "hip", "leg"]);
    if (c.shot?.hideFace) visZones.delete("head");
    if (c.shot?.hideChest) visZones.delete("chest");
    if (c.shot?.hideHip) visZones.delete("hip");
    if (c.shot?.showFeet === false || (c.shot?.isCrop && c.shot?.hideHip)) visZones.delete("leg");

    const poseScene = c.pose?.scene || "any";
    const clothMode = c.clothMode || "full";
    const activeCodex = opts && "codexIndex" in opts ? opts.codexIndex : _codexIndex;
    const explicitForce = opts && opts.forceOverrides
      ? (opts.forceOverrides instanceof Set ? opts.forceOverrides : new Set(opts.forceOverrides))
      : null;
    const forceSet = explicitForce || _forceOverrides;
    const dryRun = Boolean(opts?.dryRun || explicitForce);

    let hasTransparentBg = Boolean(c.transparentBg);
    const enriched = (activeChips || []).map(ch => {
      const traits = ch.inferredTraits || inferChipTraitsFromCodex(ch.tags || "", ch.cat || "", activeCodex);
      if (traits.transparentBg) hasTransparentBg = true;
      return { chip: ch, traits };
    });

    // Pass 2: detect effective env only from env chips that will NOT be suspended
    let detectedEnv = c.env || null;
    if (!detectedEnv && !hasTransparentBg) {
      for (const { chip, traits } of enriched) {
        if (chip.cat !== "env" || !traits.env) continue;
        if (traits.scene !== "any" && !isPlaceCompatible(traits.scene, poseScene)) continue;
        detectedEnv = traits.env;
        break;
      }
    }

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
      if (!reason && traits.reqClothing.length) {
        const missingCloth = isClothingMissingForMode(traits.reqClothing, clothMode);
        if (missingCloth) {
          reason = "선행 의상(" + missingCloth + ") 미착용 상태라 일시 보류했어요.";
        }
      }

      if (!reason && !dryRun && _forceOverrides.has(chip.id)) {
        _forceOverrides.delete(chip.id);
      }
      const forced = Boolean(reason) && forceSet.has(chip.id);
      results.push({
        id: chip.id,
        label: chip.label || chip.name || chip.id,
        cat: chip.cat || "",
        tags: chip.tags || "",
        uc: chip.uc || chip.neg || "",
        isCustom: Boolean(chip.isCustom),
        traits,
        suspended: Boolean(reason) && !forced,
        suspendReason: reason,
        forced,
      });
    }
    if (!dryRun) _lastEvaluated = results;
    return results;
  }

  function getSuspendedChipIds(evaluatedList) {
    const src = Array.isArray(evaluatedList) ? evaluatedList : _lastEvaluated;
    const ids = new Set();
    for (const r of src || []) {
      if (r && r.suspended && r.id) ids.add(r.id);
    }
    return ids;
  }

  function collectCanonKeys(nodes, drop) {
    for (const nd of nodes || []) {
      if (nd.kind === "tag") drop.add(nd.canonKey);
      else if (nd.kind === "weight") collectCanonKeys(nd.children, drop);
    }
  }

  function getSuspendedTagSet() {
    const drop = new Set();
    for (const r of _lastEvaluated) {
      if (!r.suspended) continue;
      collectCanonKeys(parseNaiAst(r.tags), drop);
    }
    return drop;
  }

  /* ============================================================================
   * v5.0 Standalone Pure Core (Zero DOM · catalog-v5.json Driven · Stage 1 ~ 6)
   * ============================================================================ */

  const BUILTIN_PLACE_META = {
    "bedroom, bed sheet": { scene: "bed", env: "indoor-win" },
    "hotel room, bed sheet": { scene: "bed", env: "indoor-win" },
    "bathroom, steam": { scene: "wall", env: "indoor-nowin" },
    "onsen, steam": { scene: "any", env: "outdoor" },
    "office, office chair": { scene: "desk", env: "indoor-win" },
    "classroom, school desk": { scene: "desk", env: "indoor-win" },
    "alley, night": { scene: "wall-out", env: "night-out" },
    "living room, couch": { scene: "wall", env: "indoor-win" },
    "kitchen, counter": { scene: "wall", env: "indoor-win" },
    "locker room, steam": { scene: "wall", env: "indoor-nowin" },
    "car interior": { scene: "car", env: "indoor-nowin" },
    "rooftop, night": { scene: "wall-out", env: "night-out" },
  };

  const BUILTIN_LIGHT_ALLOWED_ENVS = {
    "bright lighting": ["indoor-win", "indoor-nowin", "outdoor"],
    "dark, black background, dim lighting, flashlight": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "window light": ["indoor-win"],
    "window light, window blinds": ["indoor-win"],
    "sunset": ["indoor-win", "outdoor"],
    "dawn": ["indoor-win", "outdoor"],
    "dappled sunlight, sunbeams": ["outdoor"],
    "fluorescent lamp": ["indoor-win", "indoor-nowin"],
    "blue hour, cool lighting": ["indoor-win", "outdoor", "night-out"],
    "rim lighting": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "backlighting, rim light": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "backlighting, silhouette": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "soft lighting, warm lighting": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "neon lights, colorful lighting": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "neon lights": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "spotlight, dramatic shadows": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "candlelight, warm glow": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "candlelight": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "dim lighting": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
    "chiaroscuro, shadow": ["indoor-win", "indoor-nowin", "night-out", "outdoor"],
  };

  const DOT_DIET_DROP_KEYS = new Set([
    "depth_of_field", "blurry_background", "motion_blur", "chiaroscuro",
    "detailed_skin", "shiny_skin", "soft_skin", "smooth_skin", "skindentation",
    "detailed_face", "detailed_hair", "detailed_background", "viscous_liquid",
    "photorealistic", "bokeh", "chromatic_aberration", "bloom",
    "subsurface_scattering", "realistic",
  ]);

  const PARTNER_ONLY_FLUID_RE = /\b(cum in pussy|cum in ass|cum in mouth|facial|cumdrip|cum string|cum on body|cum on breasts)\b/i;
  const INSERTION_PULLOUT_DROP_RE = /^(?:vaginal penetration|anal penetration|double penetration|penis in pussy|penis in ass|sexual intercourse|insertion|deep insertion|deep penetration|simultaneous vaginal and anal penetration|source#vaginal|target#vaginal|source#anal|target#anal|source#penetration|target#penetration)$/i;
  const TIER_NSFW_WEIGHT = { 3: 1.15, 4: 1.25, 5: 1.35, 6: 1.5 };

  function normalizeSpecialToken(sp) {
    const s = String(sp || "").trim().toLowerCase();
    if (!s) return "";
    if (s === "tentacles") return "tentacle";
    return s;
  }

  function normalizeCast(castInput) {
    if (typeof castInput === "string") {
      const parsed = parseLegacyCount(castInput);
      return normalizeCast(parsed);
    }
    const raw = castInput && typeof castInput === "object" ? castInput : {};
    const f = Math.max(0, Math.floor(Number(raw.f ?? 1) || 0));
    const m = Math.max(0, Math.floor(Number(raw.m ?? 0) || 0));
    const other = Math.max(0, Math.floor(Number(raw.other ?? 0) || 0));
    const spList = Array.isArray(raw.special) ? raw.special : [];
    const special = [];
    const seen = new Set();
    for (const sp of spList) {
      const norm = normalizeSpecialToken(sp);
      if (norm && !seen.has(norm)) {
        seen.add(norm);
        special.push(norm);
      }
    }
    special.sort();
    const total = f + m + other;
    return { f, m, other, total, special, showMaleUi: m > 0 };
  }

  function createInitialIntent(overrides) {
    const ov = overrides && typeof overrides === "object" ? overrides : {};
    const base = {
      schemaVersion: 5,
      phase: "active",
      artStyle: null,
      char: null,
      char2: null,
      cast: { f: 1, m: 1, other: 0, special: [] },
      poseId: null,
      shotId: null,
      pitch: "",
      refine: {
        bodyOverride: null,
        clothMode: "full",
        clothTags: [],
        expr: [],
        touches: [],
        fluids: [],
        fluidLevel: 0,
        placeId: "",
        placeEnv: null,
        placeScene: null,
        lightId: "",
        bgEnrich: true,
        transparentBg: false,
        customChips: [],
        extraMain: "",
        extraChar: "",
        extraMale: "",
        extraUc: "",
      },
      options: {
        model: "nai-diffusion-5-full",
        effort: "high",
        dotMode: false,
        nsfwTier: 5,
        stabilizeWeights: false,
        v5Prose: false,
        pulledOut: false,
        multipleViews: false,
        observerInFrame: false,
      },
    };

    const merged = {
      ...base,
      ...ov,
      cast: normalizeCast(ov.cast !== undefined ? ov.cast : base.cast),
      refine: {
        ...base.refine,
        ...(ov.refine && typeof ov.refine === "object" ? ov.refine : {}),
      },
      options: {
        ...base.options,
        ...(ov.options && typeof ov.options === "object" ? ov.options : {}),
      },
    };
    merged.refine.clothTags = Array.isArray(merged.refine.clothTags) ? merged.refine.clothTags.slice() : [];
    merged.refine.expr = Array.isArray(merged.refine.expr) ? merged.refine.expr.slice() : [];
    merged.refine.touches = Array.isArray(merged.refine.touches) ? merged.refine.touches.slice() : [];
    merged.refine.fluids = Array.isArray(merged.refine.fluids) ? merged.refine.fluids.slice() : [];
    merged.refine.customChips = Array.isArray(merged.refine.customChips) ? cloneVal(merged.refine.customChips) : [];
    return merged;
  }

  function poseMatchesCast(pose, cast, opts) {
    if (!pose || typeof pose !== "object") return false;
    const o = opts || {};
    const phase = o.phase || "active";
    if (pose.phase && pose.phase !== phase) return false;
    if (pose.archived && !o.includeArchived && pose.id !== o.keepId) return false;
    const r = pose.rule;
    if (!r || typeof r !== "object") return false;
    if (cast.f < (r.minF ?? 0)) return false;
    if (r.maxF !== null && r.maxF !== undefined && cast.f > r.maxF) return false;
    if (cast.m < (r.minM ?? 0)) return false;
    if (r.maxM !== null && r.maxM !== undefined && cast.m > r.maxM) return false;
    if (cast.total < (r.minTotal ?? 0)) return false;
    if (r.maxTotal !== null && r.maxTotal !== undefined && cast.total > r.maxTotal) return false;
    const castSp = new Set(cast.special || []);
    for (const req of r.requiresSpecial || []) {
      if (!castSp.has(normalizeSpecialToken(req))) return false;
    }
    for (const ban of r.forbidSpecial || []) {
      if (castSp.has(normalizeSpecialToken(ban))) return false;
    }
    return true;
  }

  function scorePoseTier(pose, cast) {
    const r = pose && pose.rule ? pose.rule : {};
    const reqSp = Array.isArray(r.requiresSpecial) ? r.requiresSpecial : [];
    if (reqSp.length > 0) return 100;
    if (r.minTotal === 1 && r.maxTotal === 1 && cast.total === 1) return 95;
    if (r.minF === cast.f && r.maxF === cast.f && r.minM === cast.m && r.maxM === cast.m) return 90;
    if (cast.total === 1 && (r.minTotal ?? 0) <= 1) return 80;
    if ((r.minTotal ?? 0) >= 2) return 70;
    return 40;
  }

  function matchPose(castInput, catalog, opts) {
    const cast = normalizeCast(castInput);
    const o = opts || {};
    const allPoses = Array.isArray(catalog?.poses) ? catalog.poses : [];
    const prevPoseId = o.prevPoseId || null;

    const indexed = [];
    for (let i = 0; i < allPoses.length; i++) {
      const p = allPoses[i];
      if (!poseMatchesCast(p, cast, { phase: o.phase || "active", includeArchived: o.includeArchived, keepId: prevPoseId })) continue;
      indexed.push({ pose: p, score: scorePoseTier(p, cast), idx: i });
    }

    indexed.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const coreDiff = (b.pose.coreBed1v1 ? 1 : 0) - (a.pose.coreBed1v1 ? 1 : 0);
      if (coreDiff !== 0) return coreDiff;
      return a.idx - b.idx;
    });

    const availablePoses = indexed.map(x => x.pose);
    if (!availablePoses.length) {
      return { effPose: null, action: "TOP_FALLBACK", availablePoses: [] };
    }

    if (prevPoseId) {
      const exact = availablePoses.find(p => p.id === prevPoseId);
      if (exact) return { effPose: exact, action: "KEEP", availablePoses };

      const prevRef = o.prevPoseObj || allPoses.find(p => p.id === prevPoseId) || null;
      const prevFamily = prevRef && prevRef.family ? String(prevRef.family) : "";
      if (prevFamily) {
        const famMatch = availablePoses.find(p => p.family === prevFamily);
        if (famMatch) return { effPose: famMatch, action: "FAMILY_FALLBACK", availablePoses };
      }
    }

    return { effPose: availablePoses[0], action: "TOP_FALLBACK", availablePoses };
  }

  function getShotsForPosePure(pose, catalog) {
    if (!pose || !catalog) return [];
    const cfg = pose.shotConfig || (catalog.poseShotConfig ? catalog.poseShotConfig[pose.id] : null);
    if (!cfg || !cfg.tpl || !catalog.shotTemplates || !Array.isArray(catalog.shotTemplates[cfg.tpl])) {
      return [];
    }
    const removeSet = new Set(Array.isArray(cfg.removeShots) ? cfg.removeShots : []);
    const showFeetOn = new Set(Array.isArray(cfg.showFeetOn) ? cfg.showFeetOn : []);
    const list = [];

    for (const tplShot of catalog.shotTemplates[cfg.tpl]) {
      if (!tplShot || removeSet.has(tplShot.shotId)) continue;
      list.push(cloneVal(tplShot));
    }
    if (Array.isArray(cfg.extraShots) && catalog.extraShotDefs) {
      for (const exId of cfg.extraShots) {
        const ex = catalog.extraShotDefs[exId];
        if (ex) list.push(cloneVal(ex));
      }
    }

    return list.map(sh => {
      const next = { ...sh };
      if (cfg.forceHideChest) next.hideChest = true;
      if (cfg.showFeet === false && !showFeetOn.has(next.shotId)) next.showFeet = false;
      if (showFeetOn.has(next.shotId)) next.showFeet = true;
      if (cfg.maxHands !== undefined && next.maxHands === undefined) next.maxHands = cfg.maxHands;
      const isFullOrWide = /\b(?:full body|wide shot|feet focus)\b/i.test(String(next.distTag || ""));
      if (next.showFeet === undefined) {
        next.showFeet = isFullOrWide && !next.hideHip;
      }
      next.isPov = /\bpov\b/i.test(String(next.angleTag || "")) || Boolean(next.isPov);
      return next;
    });
  }

  function resolveShotForPose(pose, catalog, opts) {
    const o = opts || {};
    const availShots = getShotsForPosePure(pose, catalog);
    if (!availShots.length) {
      return { effShot: null, action: "TOP_FALLBACK", availableShots: [] };
    }
    const prevShotId = o.prevShotId || null;
    if (prevShotId) {
      const exact = availShots.find(s => s.shotId === prevShotId);
      if (exact) return { effShot: exact, action: "KEEP", availableShots: availShots };
    }
    let prevObj = o.prevShotObj || null;
    if (!prevObj && prevShotId && catalog) {
      for (const tplList of Object.values(catalog.shotTemplates || {})) {
        const hit = (tplList || []).find(s => s && s.shotId === prevShotId);
        if (hit) { prevObj = hit; break; }
      }
      if (!prevObj && catalog.extraShotDefs && catalog.extraShotDefs[prevShotId]) {
        prevObj = catalog.extraShotDefs[prevShotId];
      }
    }
    if (!prevObj) {
      return { effShot: availShots[0], action: "TOP_FALLBACK", availableShots: availShots };
    }
    const picked = pickSimilarShot(prevObj, availShots);
    return {
      effShot: picked.shot || availShots[0],
      action: picked.action,
      availableShots: availShots,
    };
  }

  function computeVisZones(pose, shot) {
    const base = Array.isArray(pose?.visZones) && pose.visZones.length
      ? pose.visZones.slice()
      : ["head", "chest", "hip", "leg"];
    const z = new Set(base);
    if (shot?.hideFace) z.delete("head");
    if (shot?.hideChest) z.delete("chest");
    if (shot?.hideHip) z.delete("hip");
    if (shot?.showFeet === false || (shot?.isCrop && shot?.hideHip)) z.delete("leg");
    return [...z];
  }

  function computeRecSize(pose, shot, cast) {
    const dist = String(shot?.distTag || "");
    const angle = String(shot?.angleTag || "");
    if (shot?.isCrop) return "1024x1024";
    const isCrowd = (cast?.m || 0) >= 3 || (cast?.total || 0) >= 4;
    const isWide = /\bwide shot\b/i.test(dist);
    const isHorizontal = (/\bfrom side\b/i.test(angle) && /\bfull body\b/i.test(dist)) ||
      /(?:spitroast|spooning|sandwich-stack|after-tangle)/i.test(String(pose?.id || ""));
    if (isCrowd || isWide || isHorizontal) return "1216x832";
    return "832x1216";
  }

  function isZoneExposedForCloth(zone, clothMode, clothTags) {
    const mode = String(clothMode || "full");
    const tags = new Set((clothTags || []).map(t => String(t || "").toLowerCase()));
    if (mode === "nude" || tags.has("nude")) return true;
    if (zone === "chest") {
      return mode === "topless" || tags.has("topless") || tags.has("shirt lift") || tags.has("bra pull") || tags.has("open clothes");
    }
    if (zone === "hip") {
      return mode === "bottomless" || tags.has("bottomless") || tags.has("no panties") || tags.has("panties aside") || tags.has("skirt lift") || tags.has("pants pull");
    }
    return true;
  }

  function resolvePlaceMeta(placeId, refine, codexIndex) {
    const raw = String(placeId || "").trim();
    if (!raw) return { scene: "any", env: null };
    if (Object.hasOwn(BUILTIN_PLACE_META, raw)) {
      const m = BUILTIN_PLACE_META[raw];
      return {
        scene: refine?.placeScene || m.scene,
        env: refine?.placeEnv || m.env,
      };
    }
    const inferred = inferChipTraitsFromCodex(raw, "env", codexIndex);
    return {
      scene: refine?.placeScene || inferred.scene || "any",
      env: refine?.placeEnv || inferred.env || null,
    };
  }

  function resolveLightAllowedEnvs(lightId, codexIndex) {
    const raw = String(lightId || "").trim();
    if (!raw) return null;
    if (Object.hasOwn(BUILTIN_LIGHT_ALLOWED_ENVS, raw)) {
      return BUILTIN_LIGHT_ALLOWED_ENVS[raw].slice();
    }
    const inferred = inferChipTraitsFromCodex(raw, "light", codexIndex);
    return inferred.allowedEnvs;
  }

  function resolveConflictList(tags, conflictGroups) {
    const kept = [];
    const dropped = [];
    const groups = Array.isArray(conflictGroups) ? conflictGroups : [];
    for (const raw of tags || []) {
      const t = String(raw || "").trim();
      if (!t) continue;
      const tNorm = t.toLowerCase();
      let conflictWith = "";
      for (const g of groups) {
        if (!Array.isArray(g)) continue;
        const gLower = g.map(x => String(x || "").toLowerCase());
        if (!gLower.includes(tNorm)) continue;
        const hit = kept.find(k => gLower.includes(k.toLowerCase()));
        if (hit) {
          conflictWith = hit;
          break;
        }
      }
      if (conflictWith) dropped.push({ tag: t, conflictWith });
      else if (!kept.some(k => k.toLowerCase() === tNorm)) kept.push(t);
    }
    return { kept, dropped };
  }

  function resolveScene(intentInput, catalogInput, opts) {
    const intent = createInitialIntent(intentInput);
    const catalog = catalogInput && typeof catalogInput === "object" ? catalogInput : {};
    const o = opts || {};
    const codexIndex = o.codexIndex !== undefined ? o.codexIndex : _codexIndex;

    // Stage 1: Character & Body Inheritance
    const charObj = intent.char || null;
    const defaultBody = charObj?.defaultBody || "medium";
    const effBody = intent.refine.bodyOverride !== null && intent.refine.bodyOverride !== undefined
      ? String(intent.refine.bodyOverride)
      : defaultBody;
    const bodyDirty = intent.refine.bodyOverride !== null && intent.refine.bodyOverride !== undefined && effBody !== defaultBody;

    // Stage 2: Cast
    const cast = normalizeCast(intent.cast);

    // Stage 3: Pose Hard Reconcile
    const poseMatch = matchPose(cast, catalog, {
      phase: intent.phase,
      prevPoseId: intent.poseId,
      prevPoseObj: o.prevPoseObj,
      includeArchived: o.includeArchived,
    });
    const effPose = poseMatch.effPose;

    // Stage 4: Shot Hard Reconcile & Visibility Matrix
    const shotMatch = resolveShotForPose(effPose, catalog, {
      prevShotId: intent.shotId,
      prevShotObj: o.prevShotObj,
    });
    const effShot = shotMatch.effShot;
    const visZones = computeVisZones(effPose, effShot);
    const visSet = new Set(visZones);
    const isPovShot = Boolean(effShot?.isPov || /\bpov\b/i.test(String(effShot?.angleTag || "")));
    const recSize = computeRecSize(effPose, effShot, cast);

    // Danbooru solo exclusivity guard
    const soloAllowed = (
      cast.total === 1 &&
      cast.f === 1 &&
      cast.m === 0 &&
      cast.special.length === 0 &&
      !isPovShot &&
      !intent.options.multipleViews &&
      !intent.options.observerInFrame
    );

    const castTags = [];
    if (cast.f === 1) castTags.push("1girl");
    else if (cast.f === 2) castTags.push("2girls", "multiple girls");
    else if (cast.f > 2) castTags.push(cast.f + "girls", "multiple girls");
    if (soloAllowed) castTags.push("solo");
    if (!isPovShot) {
      if (cast.m === 1) castTags.push("1boy");
      else if (cast.m === 2) castTags.push("2boys");
      else if (cast.m > 2) castTags.push(cast.m + "boys", "multiple boys");
    }
    if (cast.special.includes("tentacle")) castTags.push("tentacles");

    // Stage 5: Non-Destructive Refine Soft-Suspension
    const suspended = Object.create(null);
    const notices = [];
    const dirtyItems = [];
    if (bodyDirty) dirtyItems.push("body");
    if (intent.refine.clothMode !== "full" || intent.refine.clothTags.length) dirtyItems.push("cloth");

    // Detect transparentBg from toggle or active custom chips
    let effTransparentBg = Boolean(intent.refine.transparentBg);
    for (const ch of intent.refine.customChips) {
      const tr = ch.inferredTraits || inferChipTraitsFromCodex(ch.tags || "", ch.cat || "", codexIndex);
      if (tr.transparentBg) effTransparentBg = true;
    }

    // Place evaluation
    let effPlaceId = String(intent.refine.placeId || "").trim();
    let effPlaceEnv = null;
    let effPlaceScene = "any";
    if (effPlaceId) {
      dirtyItems.push("place");
      const pMeta = resolvePlaceMeta(effPlaceId, intent.refine, codexIndex);
      if (effTransparentBg) {
        suspended.place = "투명 배경 활성 상태라 장소를 일시 보류했어요.";
        notices.push(suspended.place);
        effPlaceId = "";
      } else if (pMeta.scene !== "any" && !isPlaceCompatible(pMeta.scene, effPose?.scene || "any")) {
        suspended.place = "현재 체위 공간(" + (effPose?.scene || "any") + ")과 맞지 않아 장소를 일시 보류했어요.";
        notices.push(suspended.place);
        effPlaceId = "";
      } else {
        effPlaceEnv = pMeta.env;
        effPlaceScene = pMeta.scene;
      }
    }

    // Light evaluation
    let effLightId = String(intent.refine.lightId || "").trim();
    if (effLightId) {
      dirtyItems.push("light");
      const allowedEnvs = resolveLightAllowedEnvs(effLightId, codexIndex);
      if (Array.isArray(allowedEnvs) && effPlaceEnv && !allowedEnvs.includes(effPlaceEnv)) {
        suspended.light = "현재 장소 환경(" + effPlaceEnv + ")과 맞지 않아 조명을 일시 보류했어요.";
        notices.push(suspended.light);
        effLightId = "";
      }
    }

    // bgEnrich evaluation
    let effBgEnrich = Boolean(intent.refine.bgEnrich && effPlaceId);
    if (intent.refine.bgEnrich && effPlaceId) {
      if (effTransparentBg) {
        suspended.bgEnrich = "투명 배경 활성 상태라 배경 소품 보강을 일시 보류했어요.";
        effBgEnrich = false;
      } else if (effShot?.isCrop) {
        suspended.bgEnrich = "초근접 샷이라 배경 소품 보강을 일시 보류했어요.";
        effBgEnrich = false;
      }
    }

    // Expression evaluation
    let effExpr = [];
    if (intent.refine.expr.length) {
      dirtyItems.push("expr");
      if (!visSet.has("head")) {
        suspended.expr = "얼굴 제외 샷이라 표정을 일시 보류했어요.";
        notices.push(suspended.expr);
      } else {
        const res = resolveConflictList(intent.refine.expr, catalog.conflictGroups);
        effExpr = res.kept;
        for (const d of res.dropped) {
          suspended["expr:" + d.tag] = "표정 충돌(" + d.conflictWith + ")로 일시 보류했어요.";
        }
      }
    }

    // Touches evaluation
    const effTouches = [];
    const toughLib = catalog.toughActionLib || {};
    if (intent.refine.touches.length) {
      dirtyItems.push("touches");
      if (!cast.showMaleUi) {
        suspended.touches = "남캐가 없는 구도라 남성 접촉을 일시 보류했어요.";
        notices.push(suspended.touches);
      } else {
        const rawMaxHands = effShot?.maxHands;
        let remHands = typeof rawMaxHands === "number" ? rawMaxHands : 2;
        let remMouth = 1;
        for (const tk of intent.refine.touches) {
          const def = toughLib[tk];
          if (!def) continue;
          if (def.zone && !visSet.has(def.zone)) {
            suspended["touch:" + tk] = def.zone + " 제외 샷이라 접촉(" + (def.ko || tk) + ")을 일시 보류했어요.";
            continue;
          }
          if (def.requiresBare && !isZoneExposedForCloth(def.bareZone || def.zone, intent.refine.clothMode, intent.refine.clothTags)) {
            suspended["touch:" + tk] = "노출 조건 미충족으로 접촉(" + (def.ko || tk) + ")을 일시 보류했어요.";
            continue;
          }
          const hCost = def.cost?.hands || 0;
          const mCost = def.cost?.mouth || 0;
          if (hCost > remHands || mCost > remMouth) {
            suspended["touch:" + tk] = "손/입 자원 한도 초과로 접촉(" + (def.ko || tk) + ")을 일시 보류했어요.";
            continue;
          }
          remHands -= hCost;
          remMouth -= mCost;
          effTouches.push({ key: tk, ...def });
        }
      }
    }

    // Fluids evaluation
    const effFluids = [];
    const disallowedFluids = new Set(Array.isArray(effPose?.disallowedFluids) ? effPose.disallowedFluids : []);
    if (intent.refine.fluids.length) {
      dirtyItems.push("fluids");
      for (const fl of intent.refine.fluids) {
        if (disallowedFluids.has(fl)) {
          suspended["fluid:" + fl] = "현재 체위와 맞지 않는 체액이라 일시 보류했어요.";
          continue;
        }
        if (!cast.showMaleUi && PARTNER_ONLY_FLUID_RE.test(fl)) {
          suspended["fluid:" + fl] = "남캐가 없는 구도라 파트너 체액을 일시 보류했어요.";
          continue;
        }
        if (/\b(mouth|facial|saliva|drooling)\b/i.test(fl) && !visSet.has("head")) {
          suspended["fluid:" + fl] = "얼굴 제외 샷이라 구강/안면 체액을 일시 보류했어요.";
          continue;
        }
        if (/\b(pussy|ass|cumdrip)\b/i.test(fl) && !visSet.has("hip")) {
          suspended["fluid:" + fl] = "하체 제외 샷이라 하체 체액을 일시 보류했어요.";
          continue;
        }
        effFluids.push(fl);
      }
    }

    // Custom chips evaluation (pure dryRun)
    const evaluatedChips = evaluateRefineSuspensions(
      intent.refine.customChips,
      {
        shot: effShot,
        pose: effPose,
        clothMode: intent.refine.clothMode,
        env: effPlaceEnv,
        transparentBg: effTransparentBg,
      },
      {
        dryRun: true,
        codexIndex,
        forceOverrides: o.forceOverrides || new Set(),
      }
    );
    if (intent.refine.customChips.length) dirtyItems.push("customChips");
    for (const r of evaluatedChips) {
      if (r.suspended) {
        suspended["chip:" + r.id] = r.suspendReason;
      }
    }

    const slotCount = isPovShot ? Math.max(1, cast.f) : (cast.total <= 1 ? 0 : cast.total);
    const coords = slotCount > 0 ? computeAutoCoords(slotCount, intent.options.model) : [];
    const gridCoords = coordsToGrid5x5(coords);

    return {
      schemaVersion: 5,
      intent,
      char: charObj,
      char2: intent.char2 || null,
      artStyle: intent.artStyle || null,
      cast,
      castTags,
      soloAllowed,
      effPose,
      poseAction: poseMatch.action,
      availablePoseCount: poseMatch.availablePoses.length,
      effShot,
      shotAction: shotMatch.action,
      availableShotCount: shotMatch.availableShots.length,
      visZones,
      isPovShot,
      recSize,
      effBody,
      bodyDirty,
      refine: {
        clothMode: intent.refine.clothMode,
        clothTags: intent.refine.clothTags.slice(),
        expr: effExpr,
        touches: effTouches,
        fluids: effFluids,
        fluidLevel: Number(intent.refine.fluidLevel) || 0,
        placeId: effPlaceId,
        placeEnv: effPlaceEnv,
        placeScene: effPlaceScene,
        lightId: effLightId,
        bgEnrich: effBgEnrich,
        transparentBg: effTransparentBg,
        customChips: evaluatedChips,
        extraMain: String(intent.refine.extraMain || "").trim(),
        extraChar: String(intent.refine.extraChar || "").trim(),
        extraMale: String(intent.refine.extraMale || "").trim(),
        extraUc: String(intent.refine.extraUc || "").trim(),
      },
      options: { ...intent.options },
      coords,
      gridCoords,
      suspended,
      notices,
      dirtyItems,
      catalogMeta: {
        placeBgEnrich: catalog.placeBgEnrich || {},
        roleTagMap: catalog.roleTagMap || {},
      },
    };
  }

  function bodyTagFor(body) {
    if (body === "voluptuous") return "large breasts";
    if (body === "small") return "small breasts";
    if (body === "medium") return "medium breasts";
    return "";
  }

  function applyDotDietPure(text) {
    if (!text) return "";
    const filtered = filterNaiAst(text, nd => !DOT_DIET_DROP_KEYS.has(nd.canonKey));
    return stripWeightsKeepTags(filtered);
  }

  function stripBedTagIfNeeded(text, placeScene) {
    if (!placeScene || placeScene === "bed" || placeScene === "any") return text;
    return filterNaiAst(text, nd => nd.norm !== "on bed");
  }

  function stripInsertionTagsPure(text) {
    if (!text) return "";
    return filterNaiAst(text, nd => !INSERTION_PULLOUT_DROP_RE.test(nd.canonKey.replace(/_/g, " ")) && !INSERTION_PULLOUT_DROP_RE.test(nd.raw));
  }

  function formatWeightPure(weight, body, isDot) {
    const clean = String(body || "").trim();
    if (!clean) return "";
    if (isDot || !Number.isFinite(weight) || weight === 1) return clean;
    return weight + "::" + clean + (/\d$/.test(clean) ? " ::" : "::");
  }

  function collectNegativeCanonKeys(text) {
    const seen = new Set();
    const walk = (nodes, inNeg) => {
      for (const nd of nodes || []) {
        if (nd.kind === "tag" && inNeg) seen.add(nd.canonKey);
        else if (nd.kind === "weight") walk(nd.children, inNeg || nd.weight < 0);
      }
    };
    walk(parseNaiAst(text), false);
    return seen;
  }

  function formatV5mNegBlock(prefix, tags, seenNeg) {
    const out = [];
    for (const raw of tags || []) {
      const clean = String(raw || "").trim().replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/, "").replace(/::$/, "").trim();
      if (!clean) continue;
      const k = clean.toLowerCase().replace(/_/g, " ").replace(/\s+/g, "_");
      if (!k || seenNeg.has(k)) continue;
      seenNeg.add(k);
      out.push(clean);
      if (out.length >= 8) break;
    }
    if (!out.length) return "";
    const inner = out.join(", ");
    return prefix + inner + (/\d$/.test(inner) ? " ::" : "::");
  }

  function buildDynamicV5Prose(resolved) {
    const shot = resolved.effShot;
    const pose = resolved.effPose;
    if (!shot || !pose) return "";
    const dist = String(shot.distTag || "").toLowerCase();
    const angle = String(shot.angleTag || "").toLowerCase();
    const view = /\bpov\b/.test(angle) ? "first-person POV"
      : /\bfrom behind\b/.test(angle) ? "rear"
      : /\bfrom side\b/.test(angle) ? "side profile"
      : /\bfrom above\b/.test(angle) ? "high-angle"
      : /\bfrom below\b/.test(angle) ? "low-angle"
      : "front";
    const framing = shot.isCrop ? "tight close-up"
      : /\bwide shot\b/.test(dist) ? "wide"
      : /\bfull body\b/.test(dist) ? "full-length"
      : /\bupper body\b/.test(dist) ? "upper-body"
      : "medium";
    const subject = resolved.cast.total === 1 ? "the girl"
      : resolved.cast.f >= 2 && resolved.cast.m === 0 ? "the two girls"
      : resolved.cast.m === 1 ? "the girl and the man"
      : "the girl and the men";
    return "A " + framing + " " + view + " composition frames " + subject + " clearly within the scene.";
  }

  function compilePrompt(resolved, opts) {
    if (!resolved || typeof resolved !== "object") {
      throw new Error("compilePrompt requires a resolved scene object from resolveScene()");
    }
    const o = opts || {};
    const rawModel = String(o.model || resolved.options?.model || "nai-diffusion-5-full");
    const effort = String(o.effort || resolved.options?.effort || "high").toLowerCase();
    const isV5Full = /^nai-diffusion-5-full/i.test(rawModel);
    const isV5Medium = /medium$/i.test(rawModel) || (isV5Full && effort === "medium");
    const model = isV5Medium ? "nai-diffusion-5-full-medium" : rawModel;
    const isV5 = /^nai-diffusion-5/i.test(model);
    const isV45 = /4-5|diffusion-4/i.test(model);
    const isDot = Boolean(o.dotMode ?? resolved.options?.dotMode ?? resolved.artStyle?.dotMode);
    const stabilize = Boolean(o.stabilizeWeights ?? resolved.options?.stabilizeWeights);
    const nsfwTier = Number(o.nsfwTier ?? resolved.options?.nsfwTier ?? 5);
    const rawNsfwW = TIER_NSFW_WEIGHT[nsfwTier] || 1.35;
    const nsfwW = stabilize && !isDot ? Math.min(rawNsfwW, 1.25) : rawNsfwW;

    const pose = resolved.effPose;
    const shot = resolved.effShot;
    const cast = resolved.cast;
    const ref = resolved.refine;
    const pulledOut = Boolean(resolved.options?.pulledOut && pose?.hasInsert && !shot?.hideHip);

    // Active non-suspended custom chips split by scope
    const activeChips = (ref.customChips || []).filter(ch => !ch.suspended);
    const mainChipTags = [];
    const charChipTags = [];
    const chipUcs = [];
    for (const ch of activeChips) {
      if (ch.cat === "expr" || ch.cat === "action") {
        if (ch.tags) charChipTags.push(ch.tags);
      } else if (ch.tags) {
        mainChipTags.push(ch.tags);
      }
      if (ch.uc) chipUcs.push(ch.uc);
    }

    // Background enrich tags
    let bgEnrichTag = "";
    if (ref.bgEnrich && ref.placeId && resolved.catalogMeta?.placeBgEnrich?.[ref.placeId]) {
      const entry = resolved.catalogMeta.placeBgEnrich[ref.placeId];
      const isUpper = /\bupper body\b/i.test(String(shot?.distTag || ""));
      if (isDot) bgEnrichTag = (isUpper && entry.upperDotTags) || entry.dotTags || "";
      else bgEnrichTag = (isUpper && entry.upperTags) || entry.tags || "";
    }

    // Main pose text
    let mainPoseStr = String(shot?.mainPatch || pose?.mainDesc || "").trim();
    if (pulledOut) {
      mainPoseStr = stripInsertionTagsPure(mainPoseStr);
      const insertType = pose?.insertType || "vaginal";
      const pullTag = insertType === "anal" ? "pulled out, penis out, after anal" : "pulled out, penis out, after vaginal";
      mainPoseStr = [mainPoseStr, pullTag].filter(Boolean).join(", ");
    }
    mainPoseStr = stripBedTagIfNeeded(mainPoseStr, ref.placeScene);

    // Cloth tags
    const clothParts = [];
    if (ref.clothMode === "nude") clothParts.push("nude");
    else if (ref.clothMode === "bottomless") clothParts.push("bottomless");
    else if (ref.clothMode === "topless") clothParts.push("breasts outside");
    else if (ref.clothMode === "disheveled") clothParts.push("disheveled clothes");
    for (const ct of ref.clothTags || []) {
      if (ct && !clothParts.includes(ct)) clothParts.push(ct);
    }
    const outfitStr = ref.clothMode === "nude"
      ? String(resolved.char?.nudeTags || "").trim()
      : String(resolved.char?.outfitTags || "").trim();

    // Shot framing tags
    const angleStr = String(shot?.angleTag || "").trim();
    const distStr = String(shot?.distTag || "").trim();
    const pitchTag = !shot?.isCrop && !resolved.isPovShot
      ? (resolved.intent?.pitch === "high" ? "high angle, from above"
        : resolved.intent?.pitch === "low" ? "low angle, from below" : "")
      : "";

    // Transparent background (V5 native alpha)
    const transBgTag = ref.transparentBg
      ? (isV5 && !isDot ? "2.1::transparent background::" : "transparent background")
      : "";

    const bodyTag = bodyTagFor(resolved.effBody);
    const girlPoseRaw = stripBedTagIfNeeded(String(shot?.posePatch || pose?.girlPose || "").trim(), ref.placeScene);
    const girlPoseStr = pulledOut ? stripInsertionTagsPure(girlPoseRaw) : girlPoseRaw;

    const isSingleSlot = cast.total <= 1;
    const chars = [];

    if (!isSingleSlot) {
      const targetCoords = computeAutoCoords(resolved.isPovShot ? Math.max(1, cast.f) : cast.total, model);
      const targetGrids = coordsToGrid5x5(targetCoords);

      // Character 1 (Primary Female)
      const f1Raw = [
        "girl",
        resolved.char?.baseTags || "",
        bodyTag,
        outfitStr,
        clothParts.join(", "),
        ref.expr.join(", "),
        girlPoseStr,
        pulledOut ? (pose?.insertType === "anal" ? "anal gaping" : "gaping") : "",
        charChipTags.join(", "),
        ref.extraChar,
      ].filter(Boolean).join(", ");
      const f1Cleaned = resolved.isPovShot
        ? filterNaiAst(f1Raw, nd => !/^(?:source|target)#/i.test(nd.prefix))
        : f1Raw;
      chars.push({
        role: "f1",
        prompt: dedupeNaiAst(isDot ? applyDotDietPure(f1Cleaned) : f1Cleaned),
        uc: "",
        center: targetCoords[0] || { x: 0.5, y: 0.5 },
        grid: targetGrids[0] || "C3",
      });

      // Additional Female Characters (2:0 / 2:1 / 3~4 female slots)
      let slotIdx = 1;
      for (let fi = 1; fi < cast.f; fi++) {
        const extraChar = fi === 1 ? resolved.char2 : (resolved.extraChars?.[fi - 2] || null);
        const fExtraRaw = [
          "girl",
          extraChar?.baseTags || "",
          bodyTagFor(extraChar?.defaultBody || ""),
          fi === 1 ? (pose?.girl2Pose || "") : "",
        ].filter(Boolean).join(", ");
        chars.push({
          role: "f" + (fi + 1),
          prompt: dedupeNaiAst(isDot ? applyDotDietPure(fExtraRaw) : fExtraRaw),
          uc: "",
          center: targetCoords[slotIdx] || { x: 0.7, y: 0.5 },
          grid: targetGrids[slotIdx] || "D3",
        });
        slotIdx += 1;
      }

      // Male actors (skipped on 1st-person POV)
      if (!resolved.isPovShot && cast.m > 0) {
        const roleMap = resolved.catalogMeta?.roleTagMap || {};
        const poseRoles = Array.isArray(pose?.roles) ? pose.roles : ["lead", "support"];
        for (let mi = 0; mi < cast.m; mi++) {
          const roleId = poseRoles[mi] || (mi === 0 ? "lead" : mi === 1 ? "support" : "observe");
          const legacyPose = mi === 0 ? pose?.boy1Pose : (mi === 1 ? pose?.boy2Pose : "");
          let mPose = String(legacyPose || roleMap[roleId]?.pose || "").trim();
          if (pulledOut) mPose = stripInsertionTagsPure(mPose);
          const touchTags = mi === 0 ? ref.touches.map(t => t.tag).filter(Boolean) : [];
          const mRaw = [
            "boy, faceless male",
            mPose,
            touchTags.join(", "),
            ref.extraMale,
          ].filter(Boolean).join(", ");
          chars.push({
            role: "m" + (mi + 1),
            prompt: dedupeNaiAst(isDot ? applyDotDietPure(mRaw) : mRaw),
            uc: "",
            center: targetCoords[slotIdx] || { x: 0.7, y: 0.5 },
            grid: targetGrids[slotIdx] || "D3",
          });
          slotIdx += 1;
        }
      }
    }

    // Assemble Base Prompt
    const singleSlotBody = (isSingleSlot && cast.total > 0)
      ? [
          resolved.char?.baseTags || "",
          bodyTag,
          outfitStr,
          clothParts.join(", "),
          girlPoseStr,
          ref.expr.join(", "),
          charChipTags.join(", "),
          ref.extraChar,
        ].filter(Boolean).join(", ")
      : "";

    const sceneParts = [
      resolved.castTags.join(", "),
      singleSlotBody,
      mainPoseStr,
      resolved.isPovShot ? ref.touches.map(t => t.tag).filter(Boolean).join(", ") : "",
      ref.fluids.join(", "),
      angleStr,
      pitchTag,
      distStr,
      ref.placeId,
      bgEnrichTag,
      ref.lightId,
      transBgTag,
      mainChipTags.join(", "),
      ref.extraMain,
    ].filter(Boolean).join(", ");

    const sceneClean = isDot ? applyDotDietPure(sceneParts) : sceneParts;
    const nsfwTag = isDot ? "" : formatWeightPure(nsfwW, "nsfw, rating:explicit, uncensored", false);
    const stylePos = String(resolved.artStyle?.pos || "").trim();
    const v5ProseStr = resolved.options?.v5Prose && !isDot ? buildDynamicV5Prose(resolved) : "";

    let basePrompt = dedupeNaiAst(
      [sceneClean, nsfwTag, stylePos].filter(Boolean).join(", ")
    );
    if (v5ProseStr) {
      basePrompt = basePrompt ? basePrompt + ", " + v5ProseStr : v5ProseStr;
    }

    // Assemble UC & V5M promotion
    let styleNeg = String(resolved.artStyle?.neg || "").trim();
    if (styleNeg && Array.isArray(resolved.artStyle?.ucStrip) && resolved.artStyle.ucStrip.length) {
      const stripSet = new Set(resolved.artStyle.ucStrip.map(t => String(t || "").trim().toLowerCase().replace(/_/g, " ")));
      styleNeg = filterNaiAst(styleNeg, nd => !stripSet.has(nd.norm));
    }

    const framingUcTags = extractV5mFramingUc(shot);
    const customUcRaw = [ref.extraUc, ...chipUcs].filter(Boolean).join(", ");
    let uc = "";

    if (isV5Medium) {
      const seenNeg = collectNegativeCanonKeys(basePrompt);
      const rawExtraList = customUcRaw ? customUcRaw.split(",").map(s => s.trim()).filter(Boolean) : [];
      const bExtra = formatV5mNegBlock("-3::", rawExtraList, seenNeg);
      const bFraming = formatV5mNegBlock("-2::", framingUcTags, seenNeg);
      const blocks = [bExtra, bFraming].filter(Boolean);
      if (blocks.length) {
        basePrompt = basePrompt ? basePrompt + ", " + blocks.join(", ") : blocks.join(", ");
      }
      uc = "";
      for (const c of chars) c.uc = "";
    } else {
      uc = dedupeNaiAst([styleNeg, framingUcTags.join(", "), customUcRaw].filter(Boolean).join(", "));
    }

    return {
      model,
      effort: isV5Medium ? "medium" : effort,
      isDot,
      isV5,
      isV5Medium,
      isV45,
      basePrompt,
      uc,
      chars,
      useCoords: chars.length > 0,
      recSize: resolved.recSize,
      soloAllowed: resolved.soloAllowed,
      suspended: { ...resolved.suspended },
      notices: resolved.notices.slice(),
    };
  }

  const api = {
    version: "5.0.1",
    // Existing v4.x Overlay & AST API (100% backwards compatible)
    parseNaiAst,
    serializeNaiAst,
    filterNaiAst,
    dedupeNaiAst,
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
    getSuspendedChipIds,
    setCodexIndex(idx) { _codexIndex = idx; },
    getCodexIndex() { return _codexIndex; },
    getLastEvaluated() { return _lastEvaluated.slice(); },
    toggleForceOverride(id) {
      if (_forceOverrides.has(id)) _forceOverrides.delete(id);
      else _forceOverrides.add(id);
      return _forceOverrides.has(id);
    },
    clearForceOverrides() { _forceOverrides.clear(); },
    // New v5.0 Standalone Pure Core API (Stage 1 ~ 6)
    createInitialIntent,
    normalizeCast,
    poseMatchesCast,
    scorePoseTier,
    matchPose,
    getShotsForPosePure,
    resolveShotForPose,
    computeVisZones,
    computeRecSize,
    resolveScene,
    compilePrompt,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === "object") {
    root.rdSceneEngine = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
