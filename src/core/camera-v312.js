// Ordered camera cards from the v3.12.4 specification. The first card is the default.
// F/S/R/T/P = front three-quarter / side / rear three-quarter / above / POV.
// H/W/C = half / full / close-up, followed by the close-up subject when applicable.
const CAMERA_CARDS_V312 = {
  "tentacle-suspend": "SW FW TW RH",
  "tentacle-wrap": "FW SW FH RH",
  "tentacle-dp": "SH SW TW SCaction FH RH",
  "tentacle-wall": "SW FW FH RH",
  "tentacle-pit": "TW SW TH FH RH",
  "solo-masturbation": "TH SH TW TCaction FH RH",
  "solo-dildo": "TH SW SH SCaction FH RH",
  "solo-leg-lift": "TW FW SW RH",
  "solo-allfours": "RH SW TH RCface FH",
  "solo-kneel-present": "FH FW SH FCface RH",
  "solo-sit": "FH SW TH RH",
  "solo-squat": "FW SW TH RH",
  "solo-wall": "SW FW SH RH",
  "solo-wand": "TH SH SW TCaction FH RH",
  "solo-machine": "SW TW SH SCaction FH RH",
  "solo-plug": "RH SW TW RCaction FH",
  "solo-beads": "SH RW FW SCaction",
  "solo-foreplay-undress": "FH SW FW RH",
  "1v1-cowgirl": "FH SH RH PH",
  "1v1-rev-cowgirl": "RH SH FH PH",
  "1v1-missionary": "FH SH RH PH",
  "1v1-mating-press": "FH SH RH TH",
  "1v1-standing-sex": "FH SH RH PH",
  "1v1-lotus": "FH SH RH PH",
  "1v1-anal": "RH SH FH TH",
  "1v1-spooning": "SH RH FH SCface",
  "1v1-irrumatio": "SH FH TH PH RH",
  "1v1-wall": "SH FH FW TH",
  "1v1-desk": "SH FH RH TH",
  "1v1-doggy": "FH SH RH PH",
  "1v1-prone": "SH RH FH TH",
  "1v1-missionary-flat": "SH FH TH RH",
  "1v1-cunnilingus": "SH FH TH SCaction RH",
  "1v1-paizuri": "FH SH TH PH FCaction RH",
  "1v1-vibrator": "SH FH TH SCaction RH",
  "1v1-dildo-use": "SH FH TH SCaction RH",
  "1v1-plug-sex": "SH RH FH SCaction",
  "1v1-fellatio": "SH FH TH PH RH",
  "1v1-handjob": "SH FH TH SCaction RH",
  "1v1-footjob": "SW FW SH SCfeet RH",
  "1v1-thigh": "SH RH FH SCaction",
  "1v1-pussyjob": "SH FH RH SCaction",
  "1v1-suspend": "SW FW RW",
  "1v1-piledriver": "SH FH TH SW RH",
  "1v1-full-nelson": "FH SH RH SW",
  "1v1-amazon": "FH SH RH TH",
  "1v1-folded": "SH FH RH TH",
  "1v1-foreplay-tip": "SH FH TH SCaction RH",
  "1v1-foreplay-grope": "FH SH RH TH",
  "1v1-foreplay-intercrural": "SH FH RH SCaction",
  "1v1-foreplay-wall-pin": "FH SH RH TH",
  "1v1-mirror-standing": "FH SH RH FCmirror",
  "1v1-glass-press": "FH SH RH TH",
  "1v1-car-backseat": "SH FH RH TH",
  "1v1-facesitting": "SH FH RH TH",
  "1v1-rev-missionary": "FH SH RH TH",
  "1v1-69": "SH FH RH TH",
  "1v1-bent-over": "RH SH FH TH",
  "1v1-fingering": "FH SH RH SCaction",
  "1v1-sitting-lap": "FH SH RH FCface",
  "1v1-standing-front": "FH SH RH FCface",
  "1v1-bed-edge": "SH FH RH TH",
  "1v1-chair-cowgirl": "FH SH RH PH",
  "1v1-carry-behind": "SH RH FH SW",
  "1v1-deep-kiss": "FH SH RH FCface",
  "1v1-side-face": "SH FH RH FCface",
  "1v1-window-standing": "SH RH FH TH",
  "1v1-bathtub-lap": "FH SH RH FCface",
  "1v1-counter-sit": "SH FH RH TH",
  "1v1-stairs-rail": "SH RH FH TH",
  "1v1-wrists-pinned": "FH SH RH PH",
  "1v1-cowgirl-pov": "PH FH SH RH",
  "1v1-oral-pov": "PH FH SH RH",
  "1v1-standing-leg-up": "SH RH FH TH",
  "1v1-bed-head-hang": "SH FH TH RH",
  "1v1-sofa-armrest": "RH SH FH TH",
  "1v1-chair-femdom": "FH SH RH FCface",
  "1v1-female-pin": "FH SH RH PH",
  "1v1-under-desk": "FH SH RH PH",
  "1v1-behind-curtain": "SH FH RH FCface",
  "1v1-hotspring-rock": "SH RH FH TH",
  "1v1-ribbon-bound": "FH SH TH RH",
  "1v1-blindfold-chin": "FH SH RH FCface",
  "1v1-back-hug-kiss": "SH RH FH FCface",
  "1v1-wall-leg-up": "SH FH RH TH",
  "1v2-dp-cowgirl": "SH SW TW FH RH",
  "1v2-spitroast": "SW SH TW SCaction FH RH",
  "1v2-mating-dp": "SW TW SH FH RH",
  "1v2-wall-dp": "SW FW SH RH",
  "1v2-bed-side": "TW SW SH FH RH",
  "1v2-cowgirl-oral": "SH SW TW SCaction FH RH",
  "1v2-double-oral": "FH SW TH FCaction RH",
  "1v2-doggy": "RH SW TW FH",
  "1v2-vibrator-sex": "SW TW SH FH RH",
  "1v2-foreplay-surround": "FH SW TW RH",
  "1v2-kiss-vaginal": "SH SW TW SCface FH RH",
  "1v2-paizuri-oral": "FH SW TH SCaction RH",
  "1v2-cunnilingus-oral": "SW TW SH FH RH",
  "1v2-standing-spitroast": "SW FW RH",
  "multi-3p-dp-oral": "SW TW SH FH RH",
  "multi-allfours-dp-oral": "SW TW RH FH",
  "multi-spitroast-hands": "SW TW FW RH",
  "multi-missionary-oral-hands": "TW SW TH FH RH",
  "multi-prone-oral-hands": "SW TW RH FH",
  "multi-standing-bent-oral": "SW FW RH",
  "multi-dp-surround": "SW TW SH FH RH",
  "multi-spitroast": "SW TW FW RH",
  "multi-mating-surround": "TW SW FW RH",
  "multi-wall-surround": "SW FW TW RH",
  "multi-bukkake": "FH TW SW RH",
  "multi-foreplay-surround": "FW TW SW RH",
  "1v4-spitroast-double-hand": "SW TW FW RH",
  "1v4-missionary-double-hand": "TW SW FW RH",
  "1v4-allfours-double-hand": "SW TW RW FH",
  "1v4-standing-quad": "SW FW RW",
  "1v5-full-service": "SW TW FW RH",
  "1v5-air-lift": "SW FW TW RH",
  "1v5-human-restraint": "TW SW FW RH",
  "1v5-filming-mix": "FW SW TW RH",
  "1v5-sandwich-stack": "SW TW FW RH",
  "1v5-foreplay-press": "TW SW FW RH",
  "1v5-bed-all-hands": "TW SW FW RH",
  "1v5-allfours-full": "SW TW RW FH",
  "1v5-standing-bent-full": "SW FW TW RH",
  "solo-after-finger": "TH SH SW FH RH",
  "solo-after-dildo": "SH TW TH FH RH",
  "solo-after-prone": "SH RH TW FH",
  "solo-after-oral": "FH SH FW RH",
  "solo-after-wall": "SH FW SW RH",
  "1v1-after-missionary": "SH FH RH TH",
  "1v1-after-cowgirl": "SH FH RH TH",
  "1v1-after-doggy": "SH RH FH TH",
  "1v1-after-spoon": "SH RH FH TH",
  "1v1-after-oral": "FH SH RH TH",
  "1v1-after-anal": "SH RH FH TH",
  "1v1-after-allfours": "RH SH FH TH",
  "1v2-after-dp": "TW SW FW RH",
  "1v2-after-spit": "SW TW FW RH",
  "1v2-after-cowgirl": "SH TW SW FH RH",
  "1v2-after-oral": "FH SW TH RH",
  "1v2-after-doggy": "SW RH TW FH",
  "multi-after-bed": "TW SW FW RH",
  "multi-after-spit": "SW TW FW RH",
  "multi-after-wall": "SW FW TW RH",
  "1v5-after-tangle": "TW SW FW RH",
  "1v5-after-filming": "FW SW TW RH",
  "tentacle-chair": "FH SH RH SW",
  "tentacle-prone": "SH RH FH SW",
  "tentacle-bed-limbs": "TH FH SH SW RH",
  "tentacle-water": "FH SH RH SW",
  "tentacle-under-clothes": "FH SH RH SW",
  "1v2-standing-hug": "SH FH RH SW",
  "1v2-sofa-between": "FH SH SW RH",
  "1v2-arms-held": "FH SH SW RH",
  "1v2-bed-kiss-caress": "SH FH SW TH RH",
  "multi-3p-chair-flanked": "FH SW SH TW RH",
  "multi-3p-table-surrounded": "SW TW FH SH RH",
  "1v1-after-embrace": "FH SH RH TH",
  "1v1-after-sheet-wrap": "FH SH RH TH",
  "1v1-after-sofa-slump": "FH SH RH TH",
  "1v1-after-shower": "SH FH RH TH",
  "1v1-after-overhead-sheets": "TH FH SH RH",
};

const CAMERA_DIRECTIONS_V312 = {
  F: {label:"정면 사선", icon:"정면 사선", tags:"from front, three-quarter view, dynamic angle", old:"front"},
  S: {label:"측면", icon:"측면", tags:"from side, side view, profile", old:"side"},
  R: {label:"후방 사선", icon:"후방 사선", tags:"from behind, 3/4 rear view, three-quarter view", old:"behind"},
  T: {label:"위 사선", icon:"위에서", tags:"high angle, from above, looking down, foreshortening", old:"above"},
  L: {label:"아래 사선", icon:"아래에서", tags:"low angle, from below, three-quarter view", old:"below"},
  P: {label:"1인칭 POV", icon:"1인칭 POV", tags:"pov, from above", old:"above"}
};
const CAMERA_CLOSEUP_V312 = {
  face: ["얼굴·표정","face focus"],
  action: ["동작","tight close-up, extreme close-up, crotch focus, lower body"],
  feet: ["다리·발","feet focus"],
  mirror: ["거울·표정","mirror reflection, face focus"]
};

function cameraLegacyDirection(shot) {
  const tags=shot.angleTag||"";
  if (/\bpov\b/i.test(tags)) return "P";
  if (/\bfrom (?:directly )?behind\b/i.test(tags)) return "R";
  if (/\bfrom side\b/i.test(tags)) return "S";
  if (/\bfrom (?:directly )?above\b/i.test(tags)) return "T";
  if (/\bfrom (?:directly )?below\b/i.test(tags)) return "L";
  return "F";
}

let cameraPitchV328 = "";
function getCameraPitchV328() { return cameraPitchV328; }
function setCameraPitchV328(val) {
  const next = val === "high" || val === "low" ? val : "";
  if (next === cameraPitchV328) return false;
  cameraPitchV328 = next;
  return true;
}
if (typeof window !== "undefined") {
  window.rdGetCameraPitch = getCameraPitchV328;
  window.rdSetCameraPitch = setCameraPitchV328;
}

function buildCameraCardsV312(pose,count,cfg,legacy) {
  const plan=CAMERA_CARDS_V312[pose.id];
  if(!plan)throw new Error("Missing v3.12 camera plan for "+pose.id);
  const multi=["1:2","1:3","1:4","1:5"].includes(count);
  const poseBlob=(pose.mainDesc||"")+" "+(pose.girlPose||"");
  const otsRearPose=pose.id!=="1v1-cowgirl"&&pose.id!=="1v1-lotus"&&/\b(?:on back|missionary|mating press|face to face|facing another|back against wall|pressed against wall|lotus)\b/i.test(poseBlob);
  const isRearSexPose=/\bsex from behind\b/i.test(poseBlob);
  const oralPovPose=/\b(?:oral|fellatio|irrumatio|deepthroat|facefuck|paizuri)\b/i.test(poseBlob);
  const rawCodes=plan.split(" ").filter(code=>(code[0]!=="P"||count==="1:1")&&((code[0]!=="T"&&code[0]!=="L")||code[1]==="C"));
  const dirOrder="FSRTLP", rangeOrder="HWC";
  const codes=[...rawCodes].sort((a,b)=>{
    const ac=a[1]==="C"?1:0, bc=b[1]==="C"?1:0;
    if(ac!==bc)return ac-bc;
    const ad=dirOrder.indexOf(a[0]), bd=dirOrder.indexOf(b[0]);
    if(ad!==bd)return (ad<0?99:ad)-(bd<0?99:bd);
    return rangeOrder.indexOf(a[1])-rangeOrder.indexOf(b[1]);
  });
  const activeCineKey=typeof getActiveSingle==="function"?getActiveSingle("group-cine-frame"):"";
  const cineOverridesAngle=Boolean(activeCineKey&&typeof CINE_FRAME_PRESETS!=="undefined"&&CINE_FRAME_PRESETS[activeCineKey]?.overrideAngle?.length);
  const pitch=cineOverridesAngle?"":cameraPitchV328;
  return codes.map(code=>{
    const [dir,range]=code;
    const direction=CAMERA_DIRECTIONS_V312[dir];
    const subject=CAMERA_CLOSEUP_V312[code.slice(2)];
    const closeup=range==="C";
    const full=range==="W";
    const fullDistance=multi?"full body":"full body, tight framing";
    const distance=full?fullDistance:closeup?"close-up":"medium close-up, thighs up, knees out of frame";
    const otsRearEarly=dir==="R"&&otsRearPose&&!closeup;
    const label=(otsRearEarly&&pose.id==="1v1-missionary"?"어깨너머 후방":direction.label)+" "+(full?"전신":closeup?subject[0]+" 초근접":"반신");
    const backbone=legacy.find(shot=>cameraLegacyDirection(shot)===dir&&!shot.isCrop&&
      (dir==="P"||(full?/\bfull body\b/.test(shot.distTag)&&!/\bwide shot\b/.test(shot.distTag):/\bcowboy shot\b/.test(shot.distTag))))||
      buildExpandedShotV391(pose,count,cfg,full?"full":"cow",direction.old);
    const nativePov=(backbone.angleTag.match(/\bfrom (?:above|behind|below)\b/i)||[])[0];
    const safePovDir=nativePov&&!/\bfrom behind\b/i.test(nativePov)?nativePov:"from above";
    const otsRear=otsRearEarly;
    const standingRearPov=dir==="P"&&pose.id==="1v1-standing-sex";
    const lotusFemaleRear=!otsRear&&dir==="R"&&!closeup&&pose.id==="1v1-lotus";
    const standingRear=!otsRear&&dir==="R"&&!closeup&&pose.id==="1v1-standing-sex";
    const angleTag=standingRearPov?"pov, from behind, from above":dir==="P"?(oralPovPose?"pov, oral, "+safePovDir:"pov, "+safePovDir):
      otsRear?"over-the-shoulder, 3/4 rear view":lotusFemaleRear?"lotus female rear view":standingRear?"standing rear view":direction.tags;
    const pitchUc=(dir==="P"||closeup||cineOverridesAngle)?[]:
      pitch==="high"?["from below","low angle","eye-level"]:
      pitch==="low"?["from above","high angle","eye-level","bird's-eye view"]:
      dir==="T"||dir==="L"?[]:["from above","from below"];
    const shotAddUc=dir==="F"?[...(isRearSexPose?[]:["from behind"]),"from side",...pitchUc]:
      dir==="R"?(otsRear?["from front","straight-on","from side","side view","profile",...pitchUc]:["from front","straight-on",...pitchUc]):
      dir==="S"?["from front",...(isRearSexPose?[]:["from behind"]),...pitchUc]:
      dir==="T"?["from below","low angle","eye-level"]:
      dir==="L"?["from above","high angle","eye-level","bird's-eye view"]:[];
    if(full)shotAddUc.push("wide shot","very wide shot","distant");
    else if(!closeup)shotAddUc.push("full body","wide shot","far away","distant");
    if(pose.id==="1v1-doggy"||pose.id==="1v1-anal")shotAddUc.push("missionary","on back","lying on back");
    if(pose.id==="1v1-doggy"&&dir==="S")shotAddUc.push("bird's-eye view","top-down","overhead shot");
    if(pose.id==="1v1-standing-sex"){shotAddUc.push("lying","on bed","sitting");if(standingRear)shotAddUc.push("from side","side view","profile","2boys","2girls","extra people");}
    if(pose.id==="1v1-lotus"){shotAddUc.push("lying","on back","doggystyle");if(lotusFemaleRear)shotAddUc.push("from side","side view","profile","side-by-side");}
    const doggyRearLookback=!otsRear&&dir==="R"&&!closeup&&(pose.id==="1v1-doggy"||pose.id==="1v1-lotus");
    const hideFace=dir==="P"||otsRear||doggyRearLookback?false:(backbone.hideFace&&subject!==CAMERA_CLOSEUP_V312.face);
    const hideChest=dir==="P"||otsRear?false:(!otsRear&&dir==="R"&&!closeup&&pose.id==="1v1-lotus")?true:backbone.hideChest;
    const hideHip=closeup&&subject===CAMERA_CLOSEUP_V312.face;
    const frame={...backbone,hideFace,hideChest,hideHip};
    const allowedTouches=Array.isArray(backbone.allowedTouches)?patchPool(backbone.allowedTouches,cfg,frame):
      Object.fromEntries(Object.entries(backbone.allowedTouches).map(([role,pool])=>[role,patchPool(pool,cfg,frame)]));
    const focus=closeup&&subject[1]!=="close-up"?", "+subject[1].replace(/^close-up,\s*/i,""):"";
    const actionCloseup=closeup&&code.endsWith("action");
    const distOut=closeup&&code.endsWith("face")?CROP.FACE:actionCloseup?subject[1]:distance+focus;
    let cleanGirlPatch=(dir==="L"||pose.id==="1v1-standing-sex")&&typeof backbone.girlPatchAdd==="string"
      ?backbone.girlPatchAdd.replace(/\bbetween legs perspective\b/gi,"").replace(/,\s*,+/g,",").replace(/^\s*,\s*|\s*,\s*$/g,"")
      :backbone.girlPatchAdd;
    if(otsRear&&pose.id==="1v2-cowgirl-oral"){
      cleanGirlPatch=[cleanGirlPatch,"facing another"].filter(Boolean).join(", ");
    }
    if(otsRear&&pose.id==="1v1-missionary"){
      cleanGirlPatch=[cleanGirlPatch,"facing viewer"].filter(Boolean).join(", ");
    }
    if(standingRearPov||(!otsRear&&dir==="R"&&!closeup&&pose.id==="1v1-lotus")){
      cleanGirlPatch=[cleanGirlPatch,"back to viewer, looking back"].filter(Boolean).join(", ");
    }
    const boy1PatchAdd=otsRear
      ?[backbone.boy1PatchAdd,"back to viewer, back, over-the-shoulder"].filter(Boolean).join(", ")
      :lotusFemaleRear
        ?[backbone.boy1PatchAdd,"facing viewer"].filter(Boolean).join(", ")
      :standingRear
        ?[backbone.boy1PatchAdd,"back to viewer"].filter(Boolean).join(", ")
      :(dir==="R"&&!closeup&&pose.id==="1v1-anal")
        ?[backbone.boy1PatchAdd,"male hands on her hips, partial male torso, male waist, silhouette"].filter(Boolean).join(", ")
        :backbone.boy1PatchAdd;
    return {
      ...frame,shotId:"v312-"+pose.id+"-"+code.toLowerCase(),cameraCard:true,
      label,angleTag,distTag:distOut,
      isCrop:closeup,keepFocusTags:actionCloseup,cameraRange:range,cameraDirection:dir,cameraSubject:code.slice(2),
      isLookback:!otsRear&&dir==="R"&&(doggyRearLookback||pose.id==="1v1-rev-cowgirl"||pose.id==="solo-allfours"||backbone.isLookback),
      keepFullDist:full,showFeet:full||subject===CAMERA_CLOSEUP_V312.feet,allowedTouches,
      shotAddUc,
      girlPatchAdd:cleanGirlPatch,
      boy1PatchAdd
    };
  });
}

function restoreRemovedCameraWideShotV3192(shots, pose, count, id) {
  if(typeof id!=="string")return undefined;
  const prefix="v312-"+pose.id+"-";
  if(!id.startsWith(prefix))return undefined;
  const tail=id.slice(prefix.length);
  if(/^[tl][hw]$/.test(tail)){
    const fallback=prefix+"f"+tail[1];
    return shots.find(shot=>shot.cameraCard&&shot.shotId===fallback)||shots.find(shot=>shot.cameraCard);
  }
  if(pose.id==="1v1-wall"&&tail==="rh"){
    return shots.find(shot=>shot.cameraCard&&shot.shotId===prefix+"sh")||shots.find(shot=>shot.cameraCard);
  }
  if(count!=="1:1"||!/^[fsrt]w$/.test(tail))return undefined;
  const half=id.slice(0,-1)+"h";
  return shots.find(shot=>shot.cameraCard&&shot.shotId===half);
}

function preferredCameraShots(shots, selectedId) {
  const cameraCards=shots.filter(shot=>shot.cameraCard);
  const customShots=shots.filter(shot=>shot.customShot);
  const base=cameraCards.length?cameraCards:shots.filter(shot=>!shot.customShot);
  const result=[...base,...customShots];
  const selected=shots.find(shot=>shot.shotId===selectedId&&!result.includes(shot));
  return selected?[...result,selected]:result;
}

const VERTICAL_ANGLE_RE=/\b(?:from (?:directly )?above|high angle|steep high angle|bird's-eye view|overhead shot|from (?:directly )?below|low angle|worm's-eye view)\b/i;
function formatCameraCardAngle(angle,isDot) {
  if(!angle)return angle;
  const curShot=typeof getCurrentShot==="function"?getCurrentShot():null;
  const cineKey=typeof getActiveSingle==="function"?getActiveSingle("group-cine-frame"):"";
  const cineOverrides=Boolean(cineKey&&typeof CINE_FRAME_PRESETS!=="undefined"&&CINE_FRAME_PRESETS[cineKey]?.overrideAngle?.length);
  const pitch=(angle.startsWith("pov, ")||curShot?.isCrop||cineOverrides||VERTICAL_ANGLE_RE.test(angle)||angle===CAMERA_DIRECTIONS_V312.T.tags||angle===CAMERA_DIRECTIONS_V312.L.tags)?"":cameraPitchV328;
  const curPose=typeof getCurrentPoseObj==="function"?getCurrentPoseObj():null;
  const normSentinel=a=>String(a||"").replace(/\b(?:lotus female rear view|standing rear view)\b/gi,"from behind, 3/4 rear view");
  if(isDot){
    const dotBase=(angle.startsWith("pov, oral, ")&&curPose?.id==="1v1-paizuri")?"pov, "+angle.slice(11):normSentinel(angle);
    if(pitch==="high")return dotBase+", high angle, from above";
    if(pitch==="low")return dotBase+", low angle, from below";
    return dotBase;
  }
  let base;
  if(angle===CAMERA_DIRECTIONS_V312.F.tags)base="1.35::from front, three-quarter view::, 1.1::dynamic angle::";
  else if(angle===CAMERA_DIRECTIONS_V312.S.tags)base="1.25::from side, side view, profile::";
  else if(angle==="lotus female rear view")base="1.25::from behind, three-quarter rear view::, viewed from behind the woman's back looking past her toward the man's front";
  else if(angle==="standing rear view")base="1.25::from behind, three-quarter rear view::";
  else if(angle===CAMERA_DIRECTIONS_V312.R.tags)base="1.25::from behind, 3/4 rear view::, 1.15::three-quarter view, diagonal angle::";
  else if(angle==="over-the-shoulder, 3/4 rear view")base="1.45::over-the-shoulder, behind male, male back in foreground::, 1.25::from behind male, 3/4 rear view::";
  else if(angle===CAMERA_DIRECTIONS_V312.T.tags){
    const w=curShot?.cameraRange==="W"?"1.6":"1.55";
    return w+"::high angle, from above::, 1.25::looking down, foreshortening::";
  }
  else if(angle===CAMERA_DIRECTIONS_V312.L.tags)return "1.35::low angle, from below::, 1.15::three-quarter view::";
  else if(angle==="pov, from behind, from above")return "1.45::pov, pov hands, hands on her hips::, 1.3::from behind, from above::";
  else if(angle.startsWith("pov, oral, ")){ const tail=angle.slice(11); return "1.45::pov, pov crotch::, 1.3::penis, erect penis::, "+(tail.includes("::")?tail:"1.2::"+tail+"::"); }
  else if(angle.startsWith("pov, ")){ const tail=angle.slice(5); return "1.45::pov::, "+(tail.includes("::")?tail:"1.25::"+tail+"::"); }
  else { const na=normSentinel(angle); base=na.includes("::")?na:"1.2::"+na+"::"; }
  const isSideAng=angle===CAMERA_DIRECTIONS_V312.S.tags;
  if(pitch==="high")return base+", 1.25::high angle, from above::, "+(isSideAng?"side profile view from a slightly elevated angle":"camera positioned above looking down");
  if(pitch==="low")return base+", 1.25::low angle, from below::, "+(isSideAng?"side profile view from a low angle":"camera positioned low looking upward");
  return base;
}

const CAMERA_POSE_PATCH_V312 = {
  "1v1-bent-over": {mainDesc:"arched back, standing, bent over"},
  "1v1-doggy": {mainDesc:"1.25::doggystyle, sex from behind, all fours::"},
  "1v1-standing-sex": {mainDesc:"1.25::standing sex, sex from behind::, standing doggystyle, penis in pussy"},
  "1v1-desk": {girlPose:"facing another",boy1Pose:"facing another"},
  "1v1-standing-front": {mainDesc:"standing missionary, facing another"},
  "1v2-spitroast": {mainDesc:"1.3::spit roast, two men, penis in mouth, penis in pussy::"},
  "1v2-bed-side": {mainDesc:"1.25::two men, penis in mouth, penis in pussy::"},
  "1v2-wall-dp": {mainDesc:"1.3::double penetration, two penises, two men::"},
  "1v2-mating-dp": {mainDesc:"1.3::double penetration, two penises, two men::"},
  "1v2-kiss-vaginal": {mainDesc:"face to face",boy2Pose:"beside her"},
  "1v2-cunnilingus-oral": {mainDesc:"boy sandwich",boy2Pose:"in front of her face"},
  "1v2-paizuri-oral": {mainDesc:"one man beside another",boy2Pose:"beside her"},
  "multi-3p-dp-oral": {mainDesc:"1.35::three men, double penetration, oral, fellatio::"},
  "multi-allfours-dp-oral": {mainDesc:"1.35::three men, double penetration, oral, fellatio::"}
};
const CAMERA_SANDWICH_V312=new Set(["1v2-dp-cowgirl","1v2-cowgirl-oral","1v2-spitroast","1v2-standing-spitroast","1v2-mating-dp","1v2-wall-dp"]);

function retuneCameraPoseV312(pose) {
  const activeTwo=POSE_BY_COUNT["1:2"].some(item=>item.id===pose.id)&&!ARCHIVED_POSE_IDS.has(pose.id);
  const crowd=Object.keys(POSE_BY_COUNT).some(count=>["1:3","1:4","1:5"].includes(count)&&
    POSE_BY_COUNT[count].some(item=>item.id===pose.id));
  const extra={...(CAMERA_POSE_PATCH_V312[pose.id]||{})};
  const main=[extra.mainDesc,activeTwo?"mmf threesome":"",CAMERA_SANDWICH_V312.has(pose.id)?"boy sandwich":"",
    crowd&&!ARCHIVED_POSE_IDS.has(pose.id)?"surrounded":"",
    crowd&&POSE_SHOT_CONFIG[pose.id]?.insertType==="dp"?"double penetration, simultaneous vaginal and anal penetration":""]
    .filter(Boolean);
  if(main.length)extra.mainDesc=main.join(", ");
  if(!Object.keys(extra).length)return pose;
  const next={...pose};
  for(const [key,addition] of Object.entries(extra)){
    next[key]=dedupePrompt([pose[key],addition].filter(Boolean).join(", "));
  }
  return next;
}
