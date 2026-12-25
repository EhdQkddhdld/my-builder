/* v4.0.1: 태그 도감 (4.1만 일반·메타·NAI V5) + 스튜디오 칩 내부 편집·가중치·칩 추가 */
(function installMb401Codex(){
 const {$,button,ep,mb313Dialog,node}=window._mbWsUi||{};
 const CODEX_URL='./codex/core_general_meta.json';
 const KO_OVERRIDE_URL='./codex/ko-override-v1.json';
 const KO_OVERRIDE_CACHE_KEY='mb_ko_override_v1';
 let koOverrideMap=new Map();
 let koOverridePromise=null;
 function applyKoOverridePayload(payload){
  const src=(payload&&typeof payload==='object'&&payload.entries&&typeof payload.entries==='object')?payload.entries:payload;
  if(!src||typeof src!=='object')return 0;
  const next=new Map();
  for(const [rawKey,val] of Object.entries(src)){
   if(!val||typeof val!=='object')continue;
   const ko=String(val.curatedKo||'').trim();
   if(!ko)continue;
   const aliases=Array.isArray(val.aliases)?val.aliases.map(x=>String(x||'').trim()).filter(Boolean):[];
   const rec={ko,aliases};
   const kSpace=String(rawKey||'').trim().toLowerCase().replace(/_/g,' ');
   const kUnder=kSpace.replace(/\s+/g,'_');
   if(kSpace)next.set(kSpace,rec);
   if(kUnder&&kUnder!==kSpace)next.set(kUnder,rec);
  }
  if(next.size){koOverrideMap=next;}
  return next.size;
 }
 try{
  const cachedOv=localStorage.getItem(KO_OVERRIDE_CACHE_KEY);
  if(cachedOv)applyKoOverridePayload(JSON.parse(cachedOv));
 }catch(_){}
 function loadKoOverride(){
  if(koOverridePromise)return koOverridePromise;
  koOverridePromise=(async()=>{
   try{
    const res=await fetch(KO_OVERRIDE_URL,{cache:'default'});
    if(!res.ok)return koOverrideMap.size;
    const data=await res.json();
    const n=applyKoOverridePayload(data);
    try{localStorage.setItem(KO_OVERRIDE_CACHE_KEY,JSON.stringify(data));}catch(_){}
    return n;
   }catch(_){return koOverrideMap.size;}
  })();
  return koOverridePromise;
 }
 const CODEX_DB='mb_codex_v1';
 const CODEX_STORE='meta';
 const CODEX_KEY='core_general_meta_v1';
 const CUSTOM_CHIPS_KEY='mb_custom_chips_v1';
 const CUSTOM_ACTIVE_KEY='mb_custom_chips_active_v1';
 const REFINE_TAGS_ACTIVE_KEY='mb_refine_tags_active_v1';
 const REFINE_TAGS_OV_KEY='mb_refine_tag_overrides_v1';
 // UI-only visibility. Never mutate the shared pose/shot tables.
 const HIDDEN_KEY='mb_hidden_builtins_v1';
 const emptyHidden=()=>({poses:[],shots:[],refine:[]});
 function parseHidden(raw){
  const data=JSON.parse(raw),result=emptyHidden();
  for(const k of Object.keys(result)){
   if(!Array.isArray(data?.[k])||data[k].some(x=>typeof x!=='string'||!x.trim()))throw Error('삭제한 기본 칩 목록 형식 오류');
   result[k]=[...new Set(data[k])].filter(x=>!/(^|::)(__default__|none)$/.test(x));
  }
  return result;
 }
 function readHidden(){
  try{return parseHidden(localStorage.getItem(HIDDEN_KEY));}catch(_){return emptyHidden();}
 }
 let hidden=readHidden();
 const isReset=chip=>chip.dataset.defaultChip==="1"||['','none','__default__'].includes(chip.dataset.mb406OrigVal||chip.dataset.val||'');
 const isHiddenRef=chip=>chip?.matches?.('.chip[data-val]')&&!isReset(chip)&&hidden.refine.includes(getRefineChipKey(chip));
 function enableTentacles(){
  const source=chipByVal('#group-count .chip','tentacles');
  if(source){source.hidden=false;source.classList.remove('hidden');}
 }
 enableTentacles();
 const priorShown=isShown;
 if(typeof resolveEffectiveFraming==='function'){
  const priorResolveFraming=resolveEffectiveFraming;
  resolveEffectiveFraming=function(...args){
   const res=priorResolveFraming(...args);
   if(res&&res.baseShot?.cameraCard&&typeof res.effectiveDist==='string'&&typeof unwrapWeightTagsV502==='function'){
    res.effectiveDist=unwrapWeightTagsV502(res.effectiveDist);
   }
   return res;
  };
 }
 isShown=function(el){return priorShown(el)&&(!hidden.refine.length||!isHiddenRef(el));};
 function syncHidden(){
  let changed=false;
  for(const id of hidden.refine)if(state.activeRefineTags.delete(id))changed=true;
  if(changed)saveActiveRefineTags();
  for(const chip of document.querySelectorAll('.chip[data-val]')){
   const hide=isHiddenRef(chip);
   if(hide&&chip.classList.contains('active')){
    chip.classList.remove('active');
    if(chip.closest('#group-cloth-state')&&!document.querySelector('#group-cloth-state .chip.active')){
     chipByVal('#group-cloth-state .chip','__default__')?.classList.add('active');
     updateClothVisibility();
    }
   }
   chip.classList.toggle('wave-hidden',hide);
  }
  for(const b of document.querySelectorAll('[data-recent-pose]'))b.hidden=hidden.poses.includes(b.dataset.recentPose);
 }
 function refreshBuiltins(){
  syncHidden();
  const pid=getActiveSingle('group-pose-preset'),sid=getActiveSingle('group-shot');
  updateOptionsByCount(pid,sid);
  updateAllDynamicFilters();window.generate?.();
  window.rdRefreshCanvasQuickSheet?.();window._mb409RefreshRefineCustom?.();window.rdSyncCanvasDock?.();
  for(const btn of document.querySelectorAll('.wave-restore'))setRestoreLabel(btn);
 }
 function setRestoreLabel(b){
  const n=hidden.refine.length;
  b.textContent='삭제한 기본 칩 복원 ('+n+'개)';b.disabled=!n;
 }
 function appendRestore(){return;}
 function hideBuiltin(kind,id,ids=[id]){
  if(hidden[kind].includes(id))return false;
  const next={...hidden,[kind]:[...new Set([...hidden[kind],...ids])]};
  if(!writeStorageWithUndo(HIDDEN_KEY,next))return false;
  hidden=next;
  const snap=undoStack.at(-1);
  refreshBuiltins();
  document.querySelector('.wave-undo')?.remove();
  const toast=node('div',null,'wave-undo','기본 칩을 숨겼어요');
  toast.setAttribute('role','status');
  toast.setAttribute('data-rd-ephemeral','1');
  let hideT=0;
  const armHide=(ms=6000)=>{clearTimeout(hideT);hideT=setTimeout(()=>toast.remove(),ms);};
  const pauseHide=()=>{clearTimeout(hideT);};
  toast.addEventListener('pointerenter',pauseHide);
  toast.addEventListener('pointerleave',()=>armHide(3000));
  toast.addEventListener('focusin',pauseHide);
  toast.addEventListener('focusout',()=>armHide(3000));
  const undo=button('되돌리기',()=>{
   clearTimeout(hideT);toast.remove();
   if(snap&&undoStack.at(-1)===snap)window.undoLast();
   else if(hidden[kind].includes(id)){
    const restored={...hidden,[kind]:hidden[kind].filter(x=>!ids.includes(x))};
    if(writeStorageWithUndo(HIDDEN_KEY,restored)){hidden=restored;refreshBuiltins();}
   }
  });
  toast.append(undo);
  setTimeout(()=>{(document.querySelector('dialog[open]')||document.body).append(toast);armHide(6000);},0);
  return true;
 }
 const priorUndo=window.undoLast;
 window.undoLast=async function(...args){
  const snap=undoStack.at(-1);
  const st=snap?.storage;
  const keys=(st&&!Array.isArray(st)&&st.multi&&Array.isArray(st.entries))?st.entries.map(([k])=>k):(Array.isArray(st)&&st[0]?[st[0]]:[]);
  if(keys.includes(HIDDEN_KEY)&&keys.length===1){
   const before=hidden;
   try{hidden=snap.storage[1]?parseHidden(snap.storage[1]):emptyHidden();}catch(_){hidden=emptyHidden();}
   try{await priorUndo(...args);}finally{
    hidden=undoStack.at(-1)===snap?before:readHidden();
    syncActiveRefineTagsFromStorage();refreshBuiltins();document.querySelector('.wave-undo')?.remove();
   }
   return;
  }
  await priorUndo(...args);
  if(undoStack.at(-1)===snap)return;
  if(keys.includes(CUSTOM_ACTIVE_KEY)){
   window.withUndoSuppressed(syncCustomChipsAfterUndo);
  }
  const syncKeys=keys.filter(k=>k===CAST_SLOTS_KEY||k===TAB_TAGS_KEY||k===HIDDEN_KEY||k==='mb513_scene_presets_v1'||k===MB513_TAG_OV_KEY);
  if(syncKeys.length){
   window.withUndoSuppressed(()=>syncRestoredSettings(new Map(syncKeys.map(k=>[k,true]))));
  }
 };
 // Include the key in ZIP rollback snapshots and plain JSON, leaving old imports untouched.
 const collectOriginal=collectBackupSettings,restoreOriginal=restoreBackup;
 collectBackupSettings=async function(...args){
  const data=await collectOriginal(...args);
  data.appExtras[CAST_SLOTS_KEY]=JSON.stringify(castSlots);
  data.appExtras[TAB_TAGS_KEY]=JSON.stringify(state.tabTags);
  data.appExtras[HIDDEN_KEY]=JSON.stringify(hidden);
  const tagOv=localStorage.getItem(MB513_TAG_OV_KEY);
  if(tagOv)data.appExtras[MB513_TAG_OV_KEY]=tagOv;
  if(typeof computeBackupChecksum==='function')data.checksum=computeBackupChecksum(data);return data;
 };
 restoreBackup=function(data,validateOnly=false){
  const pending=new Map(),extras=data?.appExtras||{};
  for(const key of [CAST_SLOTS_KEY,TAB_TAGS_KEY,HIDDEN_KEY]){
   if(!Object.hasOwn(extras,key))continue;
   const value=extras[key];
   if(typeof value!=='string'||value.length>2000000)throw new Error('설정 백업 형식 오류');
   const parsed=key===HIDDEN_KEY?parseHidden(value):JSON.parse(value);
   if(key===CAST_SLOTS_KEY?(!Array.isArray(parsed)||!parsed.length||parsed.length>6):(!parsed||typeof parsed!=='object'||Array.isArray(parsed)))throw new Error('설정 백업 형식 오류');
   pending.set(key,key===HIDDEN_KEY?JSON.stringify(parsed):value);
  }
  if(validateOnly)return [...restoreOriginal(data,true),...pending.keys()];
  const old=new Map([...pending.keys()].map(k=>[k,localStorage.getItem(k)]));
  try{
   for(const [k,v] of pending)localStorage.setItem(k,v);
   restoreOriginal(data);
  }catch(e){
   for(const [k,v] of old){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(_){}}
   throw e;
  }
  if(Object.hasOwn(extras,MB513_TAG_OV_KEY))pending.set(MB513_TAG_OV_KEY,true);
  if(!zipWriting)syncRestoredSettings(pending);
 };
 function syncRestoredSettings(pending){
  window._mb513CharIdx=null;
  if(pending.has(MB513_TAG_OV_KEY))mb513TagOvCache=null;
  if(pending.has(TAB_TAGS_KEY))state.tabTags=loadTabTags();
  if(pending.has(CAST_SLOTS_KEY)){
   castSlots=loadCastSlots();
   activeCastIdx=Math.min(activeCastIdx,castSlots.length-1);
   sharedTargetId='';
   targetIds.clear();
   syncLegacyCountFromCast();
   syncFirstFemale();
  }
  if(pending.has(HIDDEN_KEY))acceptHiddenBackup(readHidden());
  if(pending.has(CAST_SLOTS_KEY)||pending.has(TAB_TAGS_KEY)||pending.has('mb513_scene_presets_v1')||pending.has(MB513_TAG_OV_KEY)){
   window.generate?.();
   window.rdSyncCanvasDock?.();
   window.rdRefreshCanvasQuickSheet?.();
   window.rdMb401Codex?.syncGlobalSearch?.();
  }
 }

 function acceptHiddenBackup(next){
  hidden=next;
  syncActiveRefineTagsFromStorage();
  syncHidden();
 }
 let zipWriting=false;
 const prepareOriginal=prepareZipSettings;
 prepareZipSettings=async function(data){
  const commit=await prepareOriginal(data);
  const keys=new Set(Object.keys(data.appExtras));
  if(![CAST_SLOTS_KEY,TAB_TAGS_KEY,HIDDEN_KEY,'mb513_scene_presets_v1',MB513_TAG_OV_KEY].some(k=>keys.has(k)))return commit;
  return async gallery=>{
   zipWriting=true;
   try{await commit(gallery);}finally{zipWriting=false;}
   syncRestoredSettings(keys);
  };
 };

 const REFINE_TAG_CATS=new Set(['appearance','cloth','expr','action','camFx','light','env','fx']);
 const REFINE_TAG_CATALOG={
  expr:[
   {id:'rt_expr_viewer',g:'시선',label:'시선 마주침',tags:'looking at viewer'},
   {id:'rt_expr_away',g:'시선',label:'시선 회피',tags:'looking away'},
   {id:'rt_expr_up',g:'시선',label:'올려다보기',tags:'looking up'},
   {id:'rt_expr_back',g:'시선',label:'뒤돌아보기',tags:'looking back'},
   {id:'rt_expr_lust',g:'눈',label:'반쯤 감은 눈',tags:'half-closed eyes'},
   {id:'rt_expr_closed',g:'눈',label:'감은 눈',tags:'closed eyes'},
   {id:'rt_expr_tears',g:'눈',label:'눈물 · 글썽임',tags:'tears, watery eyes'},
   {id:'rt_expr_heart',g:'눈',label:'하트 눈',tags:'heart-shaped pupils'},
   {id:'rt_expr_parted',g:'입',label:'살짝 벌린 입',tags:'parted lips'},
   {id:'rt_expr_bite',g:'입',label:'입술 깨물기',tags:'biting lip'},
   {id:'rt_expr_tongue',g:'입',label:'혀 내밀기',tags:'tongue out'},
   {id:'rt_expr_smile',g:'입',label:'부드러운 미소',tags:'smile'},
   {id:'rt_expr_smirk',g:'입',label:'도발 · 여유',tags:'smirk'},
   {id:'rt_expr_shy',g:'볼 · 감정',label:'홍조',tags:'blush'},
   {id:'rt_expr_emb',g:'볼 · 감정',label:'부끄러움',tags:'embarrassed'},
   {id:'rt_expr_ecstasy',g:'볼 · 감정',label:'황홀 · 아헤가오',tags:'ahegao'},
   {id:'rt_expr_fluster',g:'볼 · 감정',label:'당황 · 놀람',tags:'flustered, surprised'},
   {id:'rt_expr_neutral',g:'볼 · 감정',label:'무표정 · 시크',tags:'expressionless'}
  ],
  action:[
   {id:'rt_act_sheets',g:'손 · 팔',label:'시트 움켜쥐기',tags:'grabbing sheets'},
   {id:'rt_act_hands',g:'손 · 팔',label:'손깍지 · 맞잡기',tags:'holding hands, interlocked fingers'},
   {id:'rt_act_armsup',g:'손 · 팔',label:'양손 머리 위',tags:'arms up'},
   {id:'rt_act_cover',g:'손 · 팔',label:'가슴 가리기',tags:'covering breasts'},
   {id:'rt_act_finger',g:'손 · 팔',label:'입술에 손가락',tags:'finger to mouth'},
   {id:'rt_act_clothes',g:'손 · 팔',label:'옷자락 잡기',tags:'grabbing own clothes'},
   {id:'rt_act_arch',g:'몸 · 밀착',label:'허리 젖히기',tags:'arched back'},
   {id:'rt_act_press',g:'몸 · 밀착',label:'가슴 밀착',tags:'breast press'},
   {id:'rt_act_hugback',g:'몸 · 밀착',label:'뒤에서 안기',tags:'hug from behind'},
   {id:'rt_act_wall',g:'몸 · 밀착',label:'벽 밀착',tags:'against wall'},
   {id:'rt_act_ribbon',g:'구속',label:'손목 결박',tags:'bound wrists'},
   {id:'rt_act_shibari',g:'구속',label:'로프 결박',tags:'shibari, tied up'}
  ],
  camFx:[
   {id:'rt_cam_dof',g:'초점 · 심도',label:'얕은 심도 (보케)',tags:'depth of field, bokeh'},
   {id:'rt_cam_soft',g:'초점 · 심도',label:'소프트 포커스',tags:'soft focus'},
   {id:'rt_cam_motion',g:'초점 · 심도',label:'모션블러',tags:'motion blur'},
   {id:'rt_cam_dutch',g:'렌즈 · 질감',label:'더치 앵글 (기울임)',tags:'dutch angle'},
   {id:'rt_cam_wide',g:'렌즈 · 질감',label:'광각 렌즈',tags:'wide-angle lens'},
   {id:'rt_cam_tele',g:'렌즈 · 질감',label:'망원 압축감',tags:'telephoto lens'},
   {id:'rt_cam_fish',g:'렌즈 · 질감',label:'어안 렌즈',tags:'fisheye'},
   {id:'rt_cam_flare',g:'렌즈 · 질감',label:'렌즈 플레어',tags:'lens flare'},
   {id:'rt_cam_grain',g:'렌즈 · 질감',label:'필름 그레인',tags:'film grain'}
  ],
  light:[
   {id:'rt_lt_bright',g:'광량',label:'밝은 자연광',tags:'sunlight, natural light'},
   {id:'rt_lt_dim',g:'광량',label:'어두운 저조도',tags:'dim lighting, dark'},
   {id:'rt_lt_window',g:'방향',label:'창가 빛',tags:'window lighting'},
   {id:'rt_lt_rim',g:'방향',label:'역광 · 림 라이트',tags:'backlighting, rim lighting'},
   {id:'rt_lt_vol',g:'방향',label:'빛줄기 (갓레이)',tags:'volumetric lighting, light rays'},
   {id:'rt_lt_spot',g:'방향',label:'스포트라이트',tags:'spotlight, dramatic shadows'},
   {id:'rt_lt_sunset',g:'광원 · 색감',label:'노을 · 골든아워',tags:'sunset, golden hour'},
   {id:'rt_lt_moon',g:'광원 · 색감',label:'달빛 · 푸른 밤',tags:'moonlight, blue hour'},
   {id:'rt_lt_candle',g:'광원 · 색감',label:'촛불 · 따뜻한 빛',tags:'candlelight, warm lighting'},
   {id:'rt_lt_neon',g:'광원 · 색감',label:'네온 광원',tags:'neon lights'}
  ],
  env:[
   {id:'rt_env_bed',g:'실내 · 휴식',label:'침실 · 침대',tags:'bedroom, bed'},
   {id:'rt_env_hotel',g:'실내 · 휴식',label:'호텔 룸',tags:'hotel room, luxury bedroom'},
   {id:'rt_env_sofa',g:'실내 · 휴식',label:'소파 · 거실',tags:'living room, couch'},
   {id:'rt_env_curtain',g:'실내 · 휴식',label:'창가 · 커튼',tags:'window, curtains'},
   {id:'rt_env_bath',g:'물가 · 일상',label:'욕실 · 샤워실',tags:'bathroom, tiled wall'},
   {id:'rt_env_onsen',g:'물가 · 일상',label:'온천 · 노천탕',tags:'onsen, hot spring'},
   {id:'rt_env_class',g:'물가 · 일상',label:'교실',tags:'classroom, school desk'},
   {id:'rt_env_office',g:'물가 · 일상',label:'사무실 · 책상',tags:'office, desk'},
   {id:'rt_env_car',g:'야외 · 심플',label:'차량 뒷좌석',tags:'car interior, backseat'},
   {id:'rt_env_alley',g:'야외 · 심플',label:'밤거리 · 골목',tags:'night, alley'},
   {id:'rt_env_beach',g:'야외 · 심플',label:'해변 · 바닷가',tags:'beach, ocean'},
   {id:'rt_env_simple',g:'야외 · 심플',label:'심플 단색 배경',tags:'simple background'}
  ],
  fx:[
   {id:'rt_fx_sweat',g:'피부 · 반응',label:'땀방울',tags:'sweat'},
   {id:'rt_fx_drenched',g:'피부 · 반응',label:'젖은 · 윤기 피부',tags:'wet skin, shiny skin'},
   {id:'rt_fx_tremble',g:'피부 · 반응',label:'전율 · 떨림',tags:'trembling'},
   {id:'rt_fx_breath',g:'피부 · 반응',label:'하얀 입김 · 거친 숨',tags:'heavy breathing, visible breath'},
   {id:'rt_fx_cum',g:'체액',label:'체액 · 정액',tags:'cum'},
   {id:'rt_fx_drip',g:'체액',label:'흘러내림',tags:'cumdrip, cum string'},
   {id:'rt_fx_creampie',g:'체액',label:'질내 사정 · 넘침',tags:'cum in pussy, cum overflow'},
   {id:'rt_fx_xray',g:'체액',label:'단면도',tags:'cross-section'},
   {id:'rt_fx_steam',g:'대기 · 입자',label:'수증기 · 김 서림',tags:'steam'},
   {id:'rt_fx_wet',g:'대기 · 입자',label:'물방울 · 젖은 머리',tags:'water drop, wet hair'},
   {id:'rt_fx_petals',g:'대기 · 입자',label:'꽃잎 흩날림',tags:'petals'},
   {id:'rt_fx_sparkle',g:'대기 · 입자',label:'반짝임 입자',tags:'sparkle, light particles'}
  ]
 };
 const REFINE_TAG_BY_ID=new Map(Object.entries(REFINE_TAG_CATALOG).flatMap(([cat,arr])=>arr.map(x=>[x.id,{...x,cat}])));
 const SHOT_OV_KEY='mb_shot_overrides_v1';
 const REFINE_OV_KEY='mb_refine_overrides_v1';
 const SYMBOLIC_REFINE_MAP={
  'group-body::small':{slot:'char',base:'small breasts'},
  'group-body::medium':{slot:'char',base:'medium breasts'},
  'group-body::voluptuous':{slot:'char',base:'large breasts'},
  'group-overlay::cut-in':{slot:'main',base:'inset, cut-in'},
  'group-overlay::xray':{slot:'main',base:'x-ray, cross-section'}
 };
 const RECENT_SEARCH_KEY='mb_codex_recent_v1';
 const NAI_OFFICIAL_RENAMES={
  '\\||/':'open \\m/',
  ';|':'neutral face',
  '<|>_<|>':'neco-arc eyes'
 };
 const CHO_LIST='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
 const KO_PARTICLE_RE=/^(?:에서|부터|까지|[이가은는을를의로와과도만서])?$/;
 const PHRASE_SYNONYMS={
  '검은방':['dark_room','dark_background','dim_lighting','black_background','darkness','shadow','dark','indoors'],
  '어두운방':['dark_room','dim_lighting','dark_background','darkness','shadow','indoors','dark'],
  '불꺼진방':['dark_room','dim_lighting','darkness','indoors','shadow'],
  '비오는':['rain','raining','umbrella','wet','raindrops','puddle','holding_umbrella','storm'],
  '비맞':['wet','rain','raining','wet_clothes','wet_hair','raindrops'],
  '눈오는':['snow','snowing','snowflake','winter','snowflakes'],
  '우는얼굴':['crying','tears','tearing_up','streaming_tears','crying_with_eyes_open','sobbing'],
  '웃는얼굴':['smile','open_mouth','happy','laughing','grin','light_smile','closed_eyes'],
  '창가빛':['window_light','window','sunlight','light_rays','sunbeam','dappled_sunlight','sitting_in_window'],
  '긴머리':['long_hair','very_long_hair','absurdly_long_hair'],
  '짧은머리':['short_hair','bob_cut','pixie_cut'],
  '붉은눈':['red_eyes','crimson_eyes'],
  '파란눈':['blue_eyes','aqua_eyes'],
  '금발':['blonde_hair'],
  '은발':['silver_hair','white_hair','grey_hair'],
  '흑발':['black_hair'],
  '해질녘':['sunset','dusk','evening','twilight','orange_sky','golden_hour'],
  '밤하늘':['night_sky','starry_sky','moon','night','milky_way'],
  '사이버펑크':['cyberpunk','neon_lights','neon','sci-fi','futuristic']
 };
 const KO_SYNONYMS={
  '어두운':['dark','dim_lighting','dark_room','dark_background','shadow','darkness','gloomy'],
  '어둡':['dark','dim_lighting','dark_room','dark_background','shadow','darkness'],
  '어둠':['darkness','dark','shadow','dark_room','dark_background'],
  '검은':['black','dark','black_background','dark_background'],
  '까만':['black','dark','black_background'],
  '방':['room','dark_room','bedroom','indoors','living_room'],
  '비':['rain','raining','raindrops','wet','umbrella'],
  '우는':['crying','tears','tearing_up','streaming_tears','sobbing','crying_with_eyes_open'],
  '울음':['crying','tears','sobbing','tearing_up'],
  '눈물':['tears','crying','tearing_up','streaming_tears'],
  '웃는':['smile','light_smile','grin','laughing','happy','smiling'],
  '웃음':['smile','laughing','grin','happy'],
  '미소':['smile','light_smile','gentle_smile','seductive_smile'],
  '창가':['window','window_light','sitting_in_window','looking_out_window','against_window','window_frame'],
  '창문':['window','window_light','open_window','window_frame'],
  '역광':['backlighting','rim_lighting','silhouette','lens_flare','sunlight'],
  '조명':['lighting','dim_lighting','cinematic_lighting','dramatic_lighting','backlighting','rim_lighting','neon_lights'],
  '빛':['light','sunlight','light_rays','glowing','lens_flare','light_particles','window_light'],
  '그림자':['shadow','shaded_face','dark','cast_shadow'],
  '실루엣':['silhouette','backlighting','shadow'],
  '노을':['sunset','evening','dusk','orange_sky'],
  '밤':['night','night_sky','starry_sky','moonlight','midnight'],
  '달빛':['moonlight','moon','full_moon','night'],
  '별빛':['starry_sky','stars','night_sky','sparkles'],
  '안개':['fog','mist','steam','haze'],
  '벚꽃':['cherry_blossoms','sakura','petals','falling_petals'],
  '화난':['angry','annoyed','frown','glaring','furrowed_brow'],
  '부끄':['blush','embarrassed','shy','full-face_blush'],
  '홍조':['blush','nose_blush','ear_blush','full-face_blush'],
  '놀란':['surprised','shocked','wide-eyed','open_mouth'],
  '졸린':['sleepy','tired','yawning','half-closed_eyes'],
  '무표정':['expressionless','neutral_face','blank_stare','poker_face'],
  '윙크':['one_eye_closed','wink'],
  '교실':['classroom','school_desk','blackboard','chalkboard'],
  '침대':['bed','on_bed','bed_sheet','bedroom','pillow'],
  '옥상':['rooftop','chain-link_fence','sky'],
  '카페':['cafe','coffee','coffee_cup','table'],
  '해변':['beach','ocean','shore','sand','waves'],
  '온천':['onsen','hot_spring','steam','towel'],
  '욕실':['bathroom','bathtub','shower','steam'],
  '폐허':['ruins','abandoned','crumbling'],
  '골목':['alley','street','back_alley'],
  '네온':['neon_lights','neon','cyberpunk','glowing'],
  '고양이귀':['cat_ears','animal_ears'],
  '여우귀':['fox_ears','animal_ears'],
  '토끼귀':['rabbit_ears','bunny_ears','animal_ears'],
  '안경':['glasses','round_eyewear','semi-rimless_eyewear'],
  '우산':['umbrella','holding_umbrella','transparent_umbrella','rain'],
  '교복':['school_uniform','serafuku','blazer'],
  '메이드':['maid','maid_headdress','maid_apron'],
  '수영복':['swimsuit','bikini','one-piece_swimsuit','school_swimsuit'],
  '드레스':['dress','white_dress','black_dress','evening_gown']
 };
 const toChoseong=s=>{
  let out='';
  for(const ch of String(s||'')){
   const c=ch.charCodeAt(0);
   if(c>=0xAC00&&c<=0xD7A3)out+=CHO_LIST[Math.floor((c-0xAC00)/588)];
   else if(c>=0x3131&&c<=0x314E)out+=ch;
   else if(ch===' '||ch===',')out+=' ';
  }
  return out.replace(/\s+/g,' ').trim();
 };
 const isHangulCh=ch=>{
  if(!ch)return false;
  const c=ch.charCodeAt(0);
  return c>=0xAC00&&c<=0xD7A3;
 };
 const hasWordMatch=(hay,tok)=>{
  if(!hay||!tok)return false;
  let pos=hay.indexOf(tok);
  while(pos!==-1){
   const prev=pos>0?hay[pos-1]:'';
   const next=pos+tok.length<hay.length?hay[pos+tok.length]:'';
   const prevOk=!prev||!/[a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]/.test(prev);
   const nextOk=!next||!/[a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]/.test(next);
   if(prevOk&&nextOk)return true;
   pos=hay.indexOf(tok,pos+1);
  }
  return false;
 };
 const hasKoWordMatch=(hay,tok)=>{
  if(!hay||!tok)return false;
  let pos=hay.indexOf(tok);
  while(pos!==-1){
   const prev=pos>0?hay[pos-1]:'';
   const next=pos+tok.length<hay.length?hay[pos+tok.length]:'';
   const next2=pos+tok.length+1<hay.length?hay[pos+tok.length+1]:'';
   const next3=pos+tok.length+2<hay.length?hay[pos+tok.length+2]:'';
   const next12=hay.slice(pos+tok.length,pos+tok.length+2);
   if(!isHangulCh(prev)){
    if(tok.length>=2)return true;
    if(!isHangulCh(next))return true;
    if(KO_PARTICLE_RE.test(next)&&!isHangulCh(next2))return true;
    if(next12.length===2&&KO_PARTICLE_RE.test(next12)&&!isHangulCh(next3))return true;
   }
   pos=hay.indexOf(tok,pos+1);
  }
  return false;
 };
 function readRecentSearches(){
  try{
   const arr=JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY)||'[]');
   return Array.isArray(arr)?arr.filter(x=>typeof x==='string'&&x.trim()).slice(0,6):[];
  }catch(_){return [];}
 }
 function pushRecentSearch(q){
  const v=String(q||'').trim();
  if(v.length<1||v.length>40)return;
  const next=[v,...readRecentSearches().filter(x=>x.toLowerCase()!==v.toLowerCase())].slice(0,6);
  try{localStorage.setItem(RECENT_SEARCH_KEY,JSON.stringify(next));}catch(_){}
 }
 const CAT_META=[
  ['all','전체'],
  ['appearance','외형'],
  ['clothing','의상'],
  ['pose','포즈'],
  ['scenery','배경'],
  ['equipment','소품'],
  ['creature','크리처'],
  ['nai_v5','NAI V5'],
  ['other','기타']
 ];
 const CAT_LABEL=Object.fromEntries(CAT_META);
 const CUSTOM_CATS=[
  ['mood','분위기·조명'],
  ['outfit','의상·소품'],
  ['pose','포즈·동작'],
  ['bg','배경·장소'],
  ['other','기타']
 ];

 const state={
  loaded:false,
  indexStage:0,
  loading:null,
  stage2Promise:null,
  rows:[],
  byTag:new Map(),
  byAlias:new Map(),
  idx:[],
  coreExactKo:new Map(),
  coreQuickLabels:new Map(),
  error:'',
  activeCustom:new Set(),
  activeRefineTags:new Set(),
  tabTags:{pose:[],shot:[],cloth:[],expr:[],action:[],undress:[],uc:[],char:[],fx:[],env:[],light:[],all:[]}
 };
 const TAB_TAGS_KEY='mb_tab_tags_v1';
 const TAB_TAG_IDS=['pose','shot','cloth','undress','expr','action','fx','env','light','uc','all','char'];
 function loadTabTags(){
  const empty={pose:[],shot:[],cloth:[],expr:[],action:[],undress:[],uc:[],char:[],fx:[],env:[],light:[],all:[]};
  try{
   const raw=JSON.parse(localStorage.getItem(TAB_TAGS_KEY)||'{}');
   if(!raw||typeof raw!=='object')return empty;
   for(const k of TAB_TAG_IDS){
    if(k==='action')raw.action=['action','hand','leg'].flatMap(id=>Array.isArray(raw[id])?raw[id]:[]);
    if(Array.isArray(raw[k])){
     empty[k]=raw[k].filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(x=>{const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};if(x.disabled===true)t.disabled=true;return t;});
    }
   }
  }catch(_){}
  return empty;
 }
 function saveTabTags(){
  saveCastSlots();
  try{localStorage.setItem(TAB_TAGS_KEY,JSON.stringify(state.tabTags));}catch(_){}
   window.rdMb401Codex?.syncActiveTray?.();
 }
 state.tabTags=loadTabTags();
 try{
  const legacy=JSON.parse(localStorage.getItem(TAB_TAGS_KEY));
  if(legacy&&(Array.isArray(legacy.hand)||Array.isArray(legacy.leg))){
   const next={...legacy,action:state.tabTags.action};
   delete next.hand;delete next.leg;
   localStorage.setItem(TAB_TAGS_KEY,JSON.stringify(next));
  }
  const chips=JSON.parse(localStorage.getItem(CUSTOM_CHIPS_KEY));
  if(Array.isArray(chips)&&chips.some(c=>['hand','leg'].includes(c?.cat))){
   for(const c of chips)if(['hand','leg'].includes(c?.cat))c.cat='action';
   localStorage.setItem(CUSTOM_CHIPS_KEY,JSON.stringify(chips));
  }
 }catch(_){}

 let lastCodexChipKind='pose';
 let lastCodexPoseCount='1:1';
 let lastCodexRefineSub='expr';

 const normKey=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,'_');
 const dispTag=s=>String(s||'').trim().replace(/_/g,' ');
 const fmtCount=n=>{
  const v=Number(n)||0;
  if(v>=1e6)return (v/1e6).toFixed(1)+'M';
  if(v>=1e3)return (v/1e3).toFixed(1)+'K';
  return v>0?String(v):'V5';
 };

 function parseWeightedTags(text){
  const raw=String(text||'').trim();
  if(!raw)return [];
  const parts=[];
  let start=0,depth=0,inCol=false;
  function add(end){
   const chunk=raw.slice(start,end),item=chunk.trim();
   if(!item)return;
   const offset=start+chunk.indexOf(item);
   const m=item.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))::([\s\S]+?)::$/);
   const weighted=m&&Number.isFinite(Number(m[1]));
   const weight=weighted?Number(m[1]):1;
   const rawInner=weighted?m[2]:item;
   const dotClose=Boolean(weighted&&/,\s*$/.test(rawInner));
   const cleanTag=dotClose?rawInner.replace(/,\s*$/,'').trim():rawInner;
   // Keep the original token and its exact bounds for untouched weights and separators.
   parts.push({tag:cleanTag,dotClose,weight,originalWeight:weight,original:item,source:raw,offset});
  }
  for(let i=0;i<raw.length;i++){
   const ch=raw[i];
   if(ch==='\\'){i++;continue;}
   if(ch===':'&&raw[i+1]===':'){
    if(!inCol){
     if(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw.slice(start,i).trim())){inCol=true;i++;continue;}
    }else{
     inCol=false;i++;continue;
    }
   }
   if(ch==='('||ch==='['||ch==='{')depth++;
   else if(ch===')'||ch===']'||ch==='}')depth=Math.max(0,depth-1);
   if(ch===','&&depth===0&&!inCol){add(i);start=i+1;}
  }
  add(raw.length);
  return parts;
 }

 function formatWeightedTag(item){
  if(item.original&&item.weight===item.originalWeight)return item.original;
  const raw=String(item?.tag||'').replace(/,\s*$/,'').trim();
  if(!raw)return '';
  const role=item.rolePrefix||'';
  const t=role?role+raw.replace(/^(?:source|target|mutual)#/i,''):raw;
  const w=Number(item?.weight);
  if(!Number.isFinite(w)||w===1)return t;
  return item?.dotClose?(String(w)+'::'+t+', ::'):((item.rolePrefix?w.toFixed(2):String(w))+'::'+t+'::');
 }

 function stepWeight(item,step){
  // Allow existing out-of-range values to move towards the usual range without jumping.
  const low=Math.min(0.5,item.originalWeight??1),high=Math.max(2,item.originalWeight??1);
  let next=Number((item.weight+step).toFixed(10));
  if(Math.abs(next)<0.0001)next=step>0?0.05:-0.05;
  return Math.min(high,Math.max(low,next));
 }

 function serializeWeightedTags(items){
  let out='',prev=null;
  for(const item of items){
   if(item?.disabled)continue;
   const text=formatWeightedTag(item);
   if(!text)continue;
   if(prev){
    const gap=prev.source&&prev.source===item.source?prev.source.slice(prev.offset+prev.original.length,item.offset):'';
    out+=/^\s*,\s*$/.test(gap)?gap:', ';
   }
   out+=text;prev=item;
  }
  return out;
 }

 function hasDuplicateTag(items,cand){
  const candFmt=formatWeightedTag(cand).toLowerCase();
  const candNorm=normKey(cand?.tag||'');
  return items.some(x=>formatWeightedTag(x).toLowerCase()===candFmt||(candNorm&&normKey(x.tag)===candNorm));
 }

 function openCodexDb(){
  return new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(new Error('IndexedDB 미지원'));return;}
   const req=indexedDB.open(CODEX_DB,1);
   req.onupgradeneeded=()=>{
    const db=req.result;
    if(!db.objectStoreNames.contains(CODEX_STORE))db.createObjectStore(CODEX_STORE);
   };
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error||new Error('IDB 오류'));
  });
 }

 async function readCodexCache(){
  let db;
  try{
   db=await openCodexDb();
   return await new Promise(resolve=>{
    const tx=db.transaction(CODEX_STORE,'readonly');
    const req=tx.objectStore(CODEX_STORE).get(CODEX_KEY);
    req.onsuccess=()=>resolve(req.result||null);
    req.onerror=()=>resolve(null);
   });
  }catch(_){return null;}finally{db?.close();}
 }

 async function writeCodexCache(data){
  let db;
  try{
   db=await openCodexDb();
   return await new Promise(resolve=>{
    const tx=db.transaction(CODEX_STORE,'readwrite');
    tx.oncomplete=()=>resolve(true);
    tx.onerror=()=>resolve(false);
    tx.onabort=()=>resolve(false);
    tx.objectStore(CODEX_STORE).put(data,CODEX_KEY);
   });
  }catch(_){return false;}finally{db?.close();}
 }

 let codexBuildSeq=0;
 const yieldIdleChunk=()=>new Promise(resolve=>{
  if(window.scheduler?.yield){window.scheduler.yield().then(resolve,()=>setTimeout(resolve,0));return;}
  if(typeof window.requestIdleCallback==='function'){window.requestIdleCallback(()=>resolve(),{timeout:45});return;}
  setTimeout(resolve,0);
 });
 const emitCodexStage=stage=>{
  try{window.dispatchEvent(new CustomEvent('mb5103-codex-stage',{detail:{stage,count:state.rows.length}}));}catch(_){}
 };
 const isCodexIndexing=()=>Boolean(state.loaded&&state.indexStage===1);
 function appendCodexStatusHint(el){
  if(!el||!isCodexIndexing())return;
  const old=el.querySelector?.('.mb5103-idx-hint');
  if(old)return;
  const hint=node('span',null,'mb5103-idx-hint','정확 검색 준비됨 · 확장 인덱스 준비 중');
  el.append(hint);
 }
 function renderCodexOfflineBox(container,onRetry,opts={}){
  if(!container)return;
  const box=node('div',null,'mb5103-offline-box'+(opts.compact?' is-compact':''));
  const msg=node('p',null,'mb5103-offline-msg',state.error||'오프라인 또는 서버 오류로 도감을 불러오지 못했어요.');
  const row=node('div',null,'mb5103-offline-actions');
  const directBadge=node('span',null,'mb5103-direct-badge','직접 입력 가능');
  const retryBtn=button('도감 재시도',()=>{
   retryBtn.disabled=true;
   retryBtn.textContent='재시도 중…';
   state.error='';
   loadCodex({force:true}).then(()=>{
    if(onRetry)onRetry();
   }).catch(()=>{
    if(onRetry)onRetry();
   });
  });
  retryBtn.className='mb401-btn mb5103-retry-btn';
  row.append(directBadge,retryBtn);
  box.append(msg,row);
  container.append(box);
  return box;
 }

 async function indexCodex(payload){
  if(!payload||!Array.isArray(payload.rows))throw new Error('도감 JSON 형식이 올바르지 않아요');
  const buildId=++codexBuildSeq;
  // Stage 1: Build core exact lookup (exact ID, Korean representative name, verified aliases, small keyword map)
  const rows=payload.rows,byTag=new Map(),byAlias=new Map(),exactKo=new Map(),coreRecords=new Map(),stage1ByTab=new Map(),stage1All=[];
  const quickLabels=new Map();
  for(const pair of [...CAST_QUICK_FEMALE,...CAST_QUICK_PARTNER,...CAST_QUICK_OTHER,...Object.values(TAB_SEARCH_META).flatMap(m=>m.quick)]){
   if(!Array.isArray(pair)||!pair[1])continue;
   const key=normKey(pair[0]);
   quickLabels.set(key,[...(quickLabels.get(key)||[]),pair[1].toLowerCase()]);
  }
  const addExactKo=(kw,r)=>{
   const k=String(kw||'').trim().toLowerCase().replace(/\s+/g,'');
   if(!k||k.length>24)return;
   let arr=exactKo.get(k);
   if(!arr){arr=[r];exactKo.set(k,arr);}
   else if(arr.length<12)arr.push(r);
  };
  for(let i=0;i<rows.length;i++){
   const r=rows[i],k=normKey(r[0]);
   if(!r[10]&&Object.hasOwn(NAI_OFFICIAL_RENAMES,k))r[10]=NAI_OFFICIAL_RENAMES[k];
   if(k&&!byTag.has(k))byTag.set(k,r);
   const ks=k.replace(/_/g,' ');
   const nai=dispTag(r[10]).toLowerCase();
   if(nai&&!byAlias.has(normKey(r[10])))byAlias.set(normKey(r[10]),r);
   const ov1=koOverrideMap.get(ks)||koOverrideMap.get(k);
   if(ov1){
    if(ov1.ko)addExactKo(ov1.ko,r);
    for(const oal of ov1.aliases)addExactKo(oal,r);
   }
   if(r[6]){
    const firstComma=String(r[6]).indexOf(',');
    const primaryKw=(firstComma>=0?String(r[6]).slice(0,firstComma):String(r[6])).trim();
    if(primaryKw)addExactKo(primaryKw,r);
   }
   if(quickLabels.has(k)){for(const ql of quickLabels.get(k))addExactKo(ql,r);}
   const cls=classifyTag(k,r[2],r[3]);
   const cnt=Number(r[4])||0;
   const pop=mb560Query.popBucket(cnt,r[2]==='nai_v5'||quickLabels.has(k),ks);
   const slimRec={r,k,ks,nai,cnt,pop,cat:r[2],sub:r[3],tag:ks,vtab:cls.vtab,isJunk:cls.isJunk};
   if(ks&&!coreRecords.has(ks))coreRecords.set(ks,slimRec);
   if(nai&&!coreRecords.has(nai))coreRecords.set(nai,slimRec);
   if(!cls.isJunk){
    let arr=stage1ByTab.get(cls.vtab);if(!arr){arr=[];stage1ByTab.set(cls.vtab,arr);}arr.push(slimRec);
    if(cls.vtab!=='char'&&(r[2]==='creature'||r[3]==='eyes')){
     let cArr=stage1ByTab.get('char');if(!cArr){cArr=[];stage1ByTab.set('char',cArr);}cArr.push(slimRec);
    }
    stage1All.push(slimRec);
   }
  }
  if(buildId!==codexBuildSeq)return rows.length;
  const byPopStage1=(a,b)=>b.pop-a.pop||b.cnt-a.cnt;
  for(const id of [...TAB_TAG_IDS,'all']){
   const list=id==='all'?stage1All:(stage1ByTab.get(id)||[]);
   mb560Top.set(id,list.filter(r=>id!=='uc'||r.tag!=='uncensored').sort(byPopStage1));
  }
  mb560Top.set('cloth_all',[...(mb560Top.get('cloth')||[]),...(mb560Top.get('undress')||[])].sort(byPopStage1));
  searchIndex=null;
  smartByTag=coreRecords;
  Object.assign(state,{rows,byTag,byAlias,coreExactKo:exactKo,coreQuickLabels:quickLabels,loaded:true,indexStage:1,error:''});
  emitCodexStage(1);
  queueMicrotask(()=>refreshProPanels());

  // Stage 2: Build full search records & inverted index asynchronously without blocking initial tab render
  state.stage2Promise=(async()=>{
   try{
    await yieldIdleChunk();
    if(buildId!==codexBuildSeq)return;
  const idx=new Array(rows.length),records=new Map();
  let slice=performance.now();
  for(let i=0;i<rows.length;i++){
   const r=rows[i],k=normKey(r[0]);
   if(!r[10]&&Object.hasOwn(NAI_OFFICIAL_RENAMES,k))r[10]=NAI_OFFICIAL_RENAMES[k];
   if(r[7]){
    for(const rawAl of String(r[7]).match(/[^,]+/g)||[]){
     const ak=normKey(rawAl);
     if(ak&&!byAlias.has(ak))byAlias.set(ak,r);
    }
   }
   const ks=k.replace(/_/g,' ');
   const kc=k.replace(/[_\s-]+/g,'');
   const ov2=koOverrideMap.get(ks)||koOverrideMap.get(k);
   const kwRaw=String(r[6]||'').toLowerCase();
   const kws=kwRaw?(kwRaw.match(/[^,]+/g)||[]).map(x=>x.trim()).filter(Boolean):[];
   if(ov2){
    const ovKo=ov2.ko.toLowerCase();
    if(ovKo){const idxOld=kws.indexOf(ovKo);if(idxOld>=0)kws.splice(idxOld,1);kws.unshift(ovKo);}
    for(const oal of ov2.aliases){const lo=oal.toLowerCase();if(lo&&!kws.includes(lo))kws.push(lo);}
   }
   for(const label of quickLabels.get(k)||quickLabels.get(normKey(r[10]))||[])if(!kws.includes(label))kws.push(label);
   const kwc=kws.map(x=>x.replace(/\s+/g,'')).join(' ');
   const choSrc=ov2?[ov2.ko,...ov2.aliases,String(r[6]||'')].filter(Boolean).join(', '):(r[6]||'');
   const cho=toChoseong(choSrc);
   const desc=String(r[5]||'').toLowerCase();
   const al=String(r[7]||'').toLowerCase().replace(/_/g,' ');
   const rel=String(r[8]||'').toLowerCase().replace(/_/g,' ');
   const nai=dispTag(r[10]).toLowerCase(),cnt=Number(r[4])||0,cat=r[2],sub=r[3];
   const kwsNS=kws.map(w=>w.replace(/\s+/g,''));
   const rec=idx[i]={r,k,ks,kc,kws,kwc,cho,desc,al,rel,nai,cnt,cat,sub,
    tag:ks,tagNS:kc,tagWords:ks.split(/[\s-]+/),kwsNS,kwsCho:kws.map(toKoChosung),
    kwsJamo:kwsNS.map(w=>toCompatJamo(w)),descNS:desc.replace(/\s+/g,''),
    aliases:al.match(/[^,\s][^,]*/g)?.map(x=>x.trim())||[],related:rel.match(/[^,\s][^,]*/g)?.map(x=>x.trim())||[],
    pop:mb560Query.popBucket(cnt,cat==='nai_v5'||quickLabels.has(k),ks),...classifyTag(k,cat,sub)};
   records.set(ks,rec);
   if(nai)records.set(nai,rec);
   if((i&511)===511&&performance.now()-slice>=8){
    await yieldIdleChunk();
    if(buildId!==codexBuildSeq)return rows.length;
    slice=performance.now();
   }
  }
  const builtSearchIndex=await mb560Query.buildSearchInvertedIndex(idx,yieldIdleChunk);
  if(buildId!==codexBuildSeq)return rows.length;
  searchIndex=builtSearchIndex;
  orderPopular(idx);
  smartByTag=records;
  Object.assign(state,{rows,byTag,byAlias,idx,loaded:true,indexStage:2,error:''});
  emitCodexStage(2);
  queueMicrotask(()=>refreshProPanels());
    if(window.rdSceneEngine?.buildCodexIndex&&window.rdSceneEngine?.setCodexIndex){
     window.rdSceneEngine.setCodexIndex(window.rdSceneEngine.buildCodexIndex(rows));
     queueMicrotask(()=>{
      if(typeof window.generate==='function')window.generate();
      else window._mb411SyncRefineStrip?.();
     });
    }
   }catch(_){}
  })();
  return rows.length;
 }

 function loadCodex(opts={}){
  if(state.loaded&&!opts.force)return Promise.resolve(state.rows.length);
  if(state.loading&&!opts.force)return state.loading;
  if(opts.force)state.error='';
  state.loading=(async()=>{
   const [cached]=await Promise.all([readCodexCache(),loadKoOverride().catch(()=>0)]);
   if(cached&&cached.v===1&&Array.isArray(cached.rows)&&cached.rows.length>1000){
    try{
     const n=await indexCodex(cached);
     if(navigator.onLine&&location.protocol!=='file:'){
      (async()=>{
       try{
        const hr=await fetch(CODEX_URL,{method:'HEAD',cache:'no-cache'});
        if(!hr.ok)return;
        const sig=(hr.headers.get('etag')||hr.headers.get('last-modified')||'').trim();
        let prevSig='';
        try{prevSig=localStorage.getItem('mb_codex_etag_v1')||'';}catch(_){}
        if(sig&&sig!==prevSig){
         const fr=await fetch(CODEX_URL,{cache:'no-cache'});
         if(!fr.ok)return;
         const fresh=await fr.json();
         if(fresh&&fresh.v===1&&Array.isArray(fresh.rows)&&fresh.rows.length>1000){
          await indexCodex(fresh);
          writeCodexCache(fresh);
          try{localStorage.setItem('mb_codex_etag_v1',sig);}catch(_){}
         }
        }else if(sig&&!prevSig){
         try{localStorage.setItem('mb_codex_etag_v1',sig);}catch(_){}
        }
       }catch(_){}
      })();
     }
     return n;
    }catch(_){}
   }
   try{
    const res=await fetch(CODEX_URL,{cache:'default'});
    if(!res.ok)throw new Error('HTTP '+res.status);
    const sig=(res.headers.get('etag')||res.headers.get('last-modified')||'').trim();
    const data=await res.json();
    const n=await indexCodex(data);
    writeCodexCache(data);
    if(sig){try{localStorage.setItem('mb_codex_etag_v1',sig);}catch(_){}}
    return n;
   }catch(e){
    state.error='오프라인 또는 로컬 파일 환경에서는 도감 JSON을 불러올 수 없어요. 아래에서 도감 파일(core_general_meta.json)을 한 번 선택하면 브라우저에 영구 캐시돼요.';
    return 0;
   }
  })().finally(()=>{state.loading=null;});
  return state.loading;
 }

 const STUDIO_TAG_KO={"anal_penetration":"애널 삽입 묘사","complementary_colors":"보색 대비 컬러 배색","cool_colors":"차가운 한색 계열 색감","game_asset":"게임 리소스·에셋 스타일","holding_penis":"손으로 성기를 쥐고 있는 동작","missing_limb":"팔다리 누락(오류 방지용)","muted_color":"채도를 낮춘 차분한 색감","muted_colors":"채도를 낮춘 차분한 색감","pale_colors":"연하고 옅은 파스텔 톤 색감","warm_colors":"따뜻한 난색 계열 색감","masterpiece":"걸작·최상급 퀄리티(NAI 품질 태그)","best_quality":"최고 품질(NAI 품질 태그)","amazing_quality":"매우 뛰어난 품질(NAI V4/V5 품질 태그)","very_aesthetic":"매우 미적이고 세련된 작화(NAI 미학 태그)","newest":"최신 작화 스타일(NAI V4/V5 연도 태그)","no_text":"이미지 내 텍스트·글자 제거","worst_quality":"최악의 저품질(네거티브용)","bad_quality":"낮은 품질(네거티브용)","low_quality":"저품질(네거티브용)","normal_quality":"평범한 품질(네거티브용)","displeasing":"불쾌하거나 어색한 작화(네거티브용)","very_displeasing":"매우 어색하고 거친 작화(네거티브용)","amateur":"아마추어·미숙한 그림체(네거티브용)","bad_illustration":"완성도가 떨어지는 일러스트(네거티브용)","best_illustration":"완성도 높은 일러스트","bad_eyes":"어색하거나 뭉개진 눈(네거티브용)","bad_fingers":"어색하거나 뒤틀린 손가락(네거티브용)","bad_hand_structure":"손 구조 오류(네거티브용)","bad_hands":"어색한 손 묘사(네거티브용)","bad_legs":"어색한 다리 묘사(네거티브용)","bad_limb":"어색한 팔다리(네거티브용)","bad_limbs":"어색한 팔다리(네거티브용)","bad_portrait":"어색한 인물화 구도(네거티브용)","bad_posture":"어색한 자세(네거티브용)","anatomical_structure_error":"인체 해부학 구조 오류(네거티브용)","animation_error":"작화 붕괴·애니메이션 오류(네거티브용)","asymmetrical_face":"좌우 비대칭 얼굴(네거티브용)","cloned_face":"복제된 듯 똑같은 얼굴(네거티브용)","deformed_feet":"기형적인 발 묘사(네거티브용)","malformed_feet":"뒤틀린 발 묘사(네거티브용)","distorted":"왜곡된 형태(네거티브용)","distorted_anatomy":"왜곡된 인체 비율(네거티브용)","distorted_body":"왜곡된 신체(네거티브용)","distorted_composition":"무너진 화면 구도(네거티브용)","distorted_face":"왜곡된 얼굴(네거티브용)","extra_feet":"발 개수가 많음(네거티브용)","extra_leg":"다리 개수가 많음(네거티브용)","extra_limbs":"팔다리 개수가 많음(네거티브용)","extra_toes":"발가락 개수가 많음(네거티브용)","fused_toes":"붙어버린 발가락(네거티브용)","missing_limbs":"팔다리 누락(네거티브용)","missing_toes":"발가락 누락(네거티브용)","imperfect_fingers":"불완전한 손가락(네거티브용)","mutated":"기형·변형(네거티브용)","poorly_drawn_face":"어설프게 그려진 얼굴(네거티브용)","wrong_body_proportions":"어색한 신체 비율(네거티브용)","wrong_head_size":"어색한 머리 크기(네거티브용)","ugly":"추하거나 망가진 외형(네거티브용)","deficient":"완성도 부족(네거티브용)","inadequate":"품질 미달(네거티브용)","incomplete":"미완성 작화(네거티브용)","subpar":"수준 미달(네거티브용)","unsatisfactory":"만족스럽지 못한 품질(네거티브용)","cheesy":"촌스럽거나 유치한 연출(네거티브용)","blotches":"얼룩·번짐 노이즈(네거티브용)","captions":"자막·캡션 텍스트(네거티브용)","disorganized_colors":"정리되지 않은 산만한 색감(네거티브용)","dull_colors":"칙칙하고 탁한 색감(네거티브용)","uneven_coloring":"고르지 못한 채색(네거티브용)","unnatural_hair":"부자연스러운 머리카락(네거티브용)","unrealistic_colors":"부자연스러운 색감(네거티브용)","unrealistic_proportions":"부자연스러운 인체 비율(네거티브용)","overexposed":"노출 과다·하얗게 날아간 화면(네거티브용)","washed_out":"색이 바래고 흐릿한 화면(네거티브용)","white_blank_page":"빈 흰 종이·여백(네거티브용)","white_haze":"하얀 안개·뿌연 막(네거티브용)","yellow_tint":"누런 색감 끼임(네거티브용)","yellow_tone":"누런 톤 치우침(네거티브용)","vertical_banding":"세로 줄무늬 노이즈(네거티브용)","vertical_lines":"세로선 노이즈(네거티브용)","fewer_details":"디테일 부족(네거티브용)","low_detail":"낮은 디테일(네거티브용)","messy_details":"지저분하고 뭉개진 디테일(네거티브용)","sketchy":"거친 스케치 느낌","screentone":"만화 스크린톤 질감","western_comics":"서양 코믹스 화풍","simple_illustration":"단순한 일러스트 스타일","simple_shading":"단순한 명암 채색","semi-realistic":"반실사 화풍","clean_lineart":"깔끔하고 정돈된 선화","bright_color":"밝고 화사한 색감","vibrant_colors":"선명하고 생동감 있는 색감","cool_tone":"차가운 톤 색감","hot_coloring":"강렬하고 따뜻한 채색","color_shadow":"컬러가 감도는 그림자 명암","dim_shadow":"은은하고 어두운 그림자","deep_shadows":"깊고 진한 그림자","depthness":"명암과 입체감 깊이 강화(NAI V5 전용)","soft_lighting":"부드럽고 은은한 조명","volumetric_lighting":"공기 중 빛줄기가 느껴지는 볼류메트릭 조명","night_window_backlighting":"밤 창가에서 들어오는 역광 조명","enhanced_body_contours_through_light_and_shadow":"빛과 그림자로 신체 윤곽 강조","realistic_skin_textures":"사실적인 피부 질감 묘사","high_detail":"높은 디테일 묘사","highly_detailed":"매우 세밀한 묘사","ultra_detailed":"초고밀도 디테일 묘사","detailed_eyes":"세밀하게 묘사된 눈동자","detailed_face":"세밀한 얼굴 묘사","detailed_hair":"세밀한 머리카락 묘사","detailed_nose":"세밀한 코 묘사","detailed_pupils":"세밀한 동공 묘사","shiny_hair":"윤기 흐르는 머리카락","colored_lips":"혈색·색조가 들어간 입술","reddish_lips":"붉은빛이 감도는 입술","flushed_cheeks":"붉게 달아오른 뺨","rosy_cheeks":"장밋빛 뺨","soft_blush":"은은한 홍조","cheek_blush_lines":"뺨 위 홍조 사선","striped_blush":"줄무늬 홍조 표현","red_ears":"붉어진 귀","cloudy_eyes":"초점 없이 흐려진 눈빛","cel_rendering":"셀 애니메이션식 채색","thick_outlines":"굵고 또렷한 외곽선","pastel_colors":"부드러운 파스텔 톤 색감","no_lineart":"외곽선 없는 무테 채색","blue_archive":"블루 아카이브 스타일","blue_archive_style":"블루 아카이브 공식 화풍","official_art":"공식 일러스트 느낌","official_style":"공식 원화 스타일","reference":"레퍼런스 시트·설정화(네거티브용)","sequence":"연속 컷·시퀀스(네거티브용)","ych_(character)":"YCH 템플릿 캐릭터(네거티브용)","high_angle":"위에서 내려다보는 하이 앵글","extreme_close-up":"극도로 가까이 당긴 익스트림 클로즈업","close_perspective":"가까운 원근감·밀착 시점","close-up_expression":"표정을 가까이 담은 클로즈업","close-up_intimacy":"밀착된 친밀한 클로즈업 구도","face_focus":"얼굴에 초점을 맞춘 구도","upper_body_focus":"상반신에 초점을 맞춘 구도","from_front":"정면에서 바라본 구도","dramatic_foreshortening":"강렬한 원근 단축법 구도","dynamic_silhouette":"역동적인 실루엣 강조","widescreen":"와이드스크린 시네마 비율","looking_back_over_shoulder":"어깨 너머로 뒤돌아보는 시선","looking_down_at_viewer":"보는 이를 내려다보는 시선","looking_up_at_viewer":"보는 이를 올려다보는 시선","peeking_upward":"위로 슬쩍 올려다보는 시선","teasing_gaze":"장난스럽고 도발적인 시선","upside-down_face":"거꾸로 뒤집힌 얼굴 구도","looming":"위에서 덮치듯 다가오는 압박감","mirror_reflection":"거울에 비친 반사 모습","facing_mirror":"거울을 마주 보고 있는 구도","in_front_of_mirror":"거울 앞 배치","sexual_intercourse":"성교·결합 장면 묘사","anal_intercourse":"애널 성교 묘사","deep_insertion":"깊은 삽입 묘사","penetration":"삽입 묘사","oral":"구강 애무 묘사","hug":"포옹 동작","about_to_penetrate":"삽입 직전의 긴장감 있는 순간","penis_in_pussy":"질 내 결합·삽입 묘사","penis_in_ass":"애널 결합·삽입 묘사","penis_in_mouth":"구강 내 삽입·펠라치오 묘사","penis_between_thighs":"허벅지 사이에 끼운 대퇴 성교 묘사","piledriver_position":"파일드라이버(다리 접어 올린) 체위","sitting_sex":"앉은 자세로 결합하는 체위","standing_sex_from_behind":"서서 뒤에서 결합하는 후배위","woman_on_top":"여성이 위에 올라탄 기승위 계열","on_top":"상대 위에 올라탄 자세","straddling_on_top":"상대 위에 걸터앉은 자세","weight_on_female":"여성 쪽에 무게 중심이 실린 자세","dominant":"주도적이고 압도하는 분위기","dominant_female":"여성이 주도권을 쥔 구도","confident_posture":"자신감 넘치는 당당한 자세","deep_kiss":"깊고 진한 키스","intimate":"친밀하고 밀착된 분위기","close_embrace":"몸을 바짝 밀착한 포옹","intimate_embrace":"친밀하게 껴안은 자세","intimate_foreplay":"친밀한 애무·전희 장면","romantic_mood":"로맨틱하고 감성적인 분위기","romantic_tension":"설레고 긴장감 감도는 로맨틱 무드","heightened_tension":"고조된 긴장감","hushed_tension":"숨 죽인 듯 조용한 긴장감","muffled_tension":"억눌린 숨결과 긴장감","secret":"은밀하고 비밀스러운 분위기","sensitive_reaction":"민감하게 반응하는 표정·몸짓","back_against_wall":"등을 벽에 기댄 자세","backseat":"차량 뒷좌석 공간","behind_curtain":"커튼 뒤 은밀한 공간","cramped_space":"좁고 밀착된 공간감","cornered":"구석에 몰린 구도","bent_over_sofa_armrest":"소파 팔걸이에 상체를 숙인 자세","closed_legs":"두 다리를 모은 자세","folded_legs":"다리를 접어 올린 자세","knees_apart":"양 무릎을 벌린 자세","raised_legs":"다리를 위로 들어 올린 자세","one_leg_held_up":"한쪽 다리를 들고 있는 자세","one_leg_lifted_high":"한쪽 다리를 높이 들어 올린 자세","one_leg_lifted_high_over_his_arm":"한쪽 다리를 상대 팔 위로 높이 올린 자세","other_leg_lifted_high":"반대쪽 다리를 높이 들어 올린 자세","leg_over_his_hip":"다리를 상대 허리에 걸친 자세","legs_wrapped_around_waist":"두 다리로 허리를 감싼 자세","legs_wrapped_around_his_waist":"두 다리로 상대 허리를 감싼 자세","holding_thigh":"허벅지를 붙잡은 손동작","gripping_curtain_fabric":"커튼 천을 꽉 쥔 손","gripping_cushion":"쿠션을 꽉 쥔 손","gripping_handrail":"난간을 꽉 쥔 손","hair_cascading_down":"머리카락이 아래로 흘러내리는 묘사","hair_falling_forward":"머리카락이 앞으로 쏟아져 내리는 묘사","hand_on_his_chin":"상대 턱에 손을 올린 동작","hands_guiding":"손으로 이끌어주는 동작","hands_on_counter":"카운터·선반에 양손을 짚은 자세","hands_on_mirror":"거울 표면에 손을 짚은 자세","hands_pinning_wrists":"손으로 상대 손목을 제압해 누른 동작","hands_resting_on_his_arms":"상대 팔 위에 손을 얹은 자세","palms_on_glass":"유리창에 손바닥을 댄 자세","head_hanging_off_bed_edge":"침대 끝으로 머리가 젖혀져 늘어진 자세","head_hanging_off_edge_of_bed":"침대 끝으로 머리가 늘어진 자세","head_tilted_to_side":"고개를 옆으로 기울인 자세","head_tilted_up":"고개를 위로 젖힌 자세","held_from_behind":"뒤에서 안겨 붙잡힌 자세","lifted":"몸이 번쩍 들어 올려진 자세","lifted_up":"위로 들어 올려진 자세","pinned_against_wall":"벽에 밀착되어 제압된 자세","pinned_down":"아래로 눌려 제압된 자세","pinned_male":"남성이 눌려 제압된 구도","pinning":"상대를 눌러 제압하는 동작","pinning_his_wrists_down":"상대의 양 손목을 눌러 제압한 동작","female_pinning_male_wrists_down_on_bed":"여성이 침대 위에서 남성의 손목을 누른 구도","pressed_against_glass":"유리벽에 몸이 밀착된 자세","pressed_against_wall":"벽에 몸이 밀착된 자세","pressed_against_wall_behind_curtain":"커튼 뒤 벽에 밀착된 자세","wrists_held_above_head":"양 손목이 머리 위로 붙잡힌 자세","wrists_pinned":"손목이 제압된 자세","ribbon_bound_wrists":"리본으로 손목이 묶인 연출","wrists_tied_with_silk_ribbon":"실크 리본으로 손목이 묶인 연출","silk_ribbon":"부드러운 실크 리본","soft_bondage":"부드러운 결박 연출","wearing_blindfold":"안대를 착용한 상태","kneeling_under_desk":"책상 아래 무릎 꿇은 자세","kneeling_under_table":"테이블 아래 무릎 꿇은 자세","leaning_against_window":"창가에 기댄 자세","leaning_close":"얼굴·몸을 가까이 숙인 자세","leaning_close_to_his_face":"상대 얼굴 가까이 다가간 자세","leaning_forward_on_railing":"난간에 상체를 기대어 숙인 자세","leaning_forward_on_wet_rock":"젖은 바위에 상체를 기대어 숙인 자세","leaning_into_him":"상대 품에 기대어 밀착한 자세","leaning_on_railing":"난간에 기댄 자세","leaning_on_wet_rock":"젖은 바위에 기댄 자세","sitting_close":"바짝 붙어 앉은 자세","sitting_on_bed_edge":"침대 가장자리에 걸터앉은 자세","sitting_on_edge_of_bed":"침대 가장자리에 걸터앉은 자세","sitting_on_chair":"의자에 앉은 자세","sitting_on_counter":"카운터·식탁 위에 올라앉은 자세","standing_close":"바짝 붙어 서 있는 자세","standing_male":"서 있는 남성","standing_on_stairs":"계단 위에 서 있는 자세","in_hot_spring_water":"온천수 안에 몸을 담근 장면","outdoor_onsen":"야외 노천 온천 배경","rising_steam":"피어오르는 수증기·김","water_ripples":"수면에 번지는 물결 파문","1girl_embraced_from_behind_by_a_man_sliding_his_hand_under_her_clothes":"뒤에서 남성이 여성을 안고 옷 안으로 손을 넣는 장면","1girl_facing_away":"여성이 뒤돌아 등지고 있는 구도","1girl_kneeling_and_performing_fellatio_on_a_standing_man":"무릎 꿇은 여성이 서 있는 남성에게 구강 애무하는 구도","1girl_kneeling_and_stroking_a_standing_man":"무릎 꿇은 여성이 서 있는 남성을 손으로 애무하는 구도","1girl_kneeling_in_front_of_a_standing_man":"서 있는 남성 앞에 여성이 무릎 꿇은 구도","1girl_leaning_over_and_pinning_down_a_lying_man_on_bed":"여성이 침대에 누운 남성 위로 올라타 제압하는 구도","1girl_lifted_facing_a_man":"여성이 남성과 마주 본 채 들어 올려진 구도(대면좌위)","1girl_lying_on_back_with_a_man_on_top":"여성이 등을 대고 눕고 남성이 위에 있는 정상위 구도","1girl_lying_on_back_with_a_man_thrusting_between_her_closed_thighs":"누운 여성의 모은 허벅지 사이로 남성이 밀착하는 구도","1girl_lying_on_side_with_a_man_lying_behind_her":"옆으로 누운 여성의 뒤에서 남성이 밀착해 누운 측위 구도","1girl_lying_prone_with_a_man_on_top":"엎드린 여성 위에 남성이 올라탄 엎드린 후배위 구도","1girl_on_all_fours_with_a_man_kneeling_behind":"네 발로 엎드린 여성 뒤에 남성이 무릎 꿇은 후배위 구도","1girl_on_back_with_a_butt_plug_and_a_man_between_her_legs":"누운 여성 다리 사이에 남성이 자리한 토이 연출 구도","1girl_on_back_with_a_man_kneeling_between_her_legs":"누운 여성의 다리 사이에 남성이 무릎 꿇고 마주한 구도","1girl_on_back_with_a_man_kneeling_between_her_legs_using_a_dildo":"누운 여성 다리 사이에서 남성이 토이를 사용하는 구도","1girl_on_back_with_a_man_on_top":"여성이 등을 대고 눕고 남성이 위에 올라탄 정상위 구도","1girl_on_back_with_legs_folded_to_chest_and_a_man_pressing_down_on_top":"누운 여성의 다리를 가슴 쪽으로 접고 남성이 위에서 누른 구도","1girl_on_back_with_legs_pushed_back":"등을 대고 누운 여성의 다리가 뒤로 밀려 올라간 구도","1girl_pressed_against_wall_by_a_man":"남성에 의해 벽에 밀착된 여성 구도","1girl_pressed_against_wall_by_a_standing_man":"서 있는 남성에 의해 벽에 밀착된 여성 구도","1girl_pressed_front-first_against_a_glass_wall_by_a_man_behind_her":"뒤의 남성에 의해 여성 앞면이 유리벽에 밀착된 구도","1girl_sitting_and_using_her_feet_on_a_standing_man":"앉은 여성이 발로 서 있는 남성을 애무하는 구도","1girl_sitting_on_desk_leaning_back_with_a_man_standing_between_legs":"책상 위에 앉아 뒤로 기댄 여성 다리 사이에 남성이 선 구도","1girl_sitting_while_a_man_kneels_between_her_legs_holding_a_vibrator":"앉은 여성 다리 사이에 남성이 무릎 꿇고 바이브레이터를 든 구도","1girl_standing_bent_over_with_a_man_standing_behind_her":"서서 상체를 숙인 여성 뒤에 남성이 선 입위 후배위 구도","1girl_standing_pressed_facing_a_large_mirror_with_a_man_penetrating_her_from_behind":"큰 거울을 마주 보고 선 여성 뒤에서 남성이 결합하는 구도","1girl_standing_with_a_man_behind_her":"서 있는 여성 뒤에 남성이 밀착해 선 구도","1girl_straddling_a_man":"남성 위에 여성이 걸터앉은 기승위 구도","1girl_straddling_a_man_facing_away":"남성 위에 여성이 뒤돌아 걸터앉은 배면 기승위 구도","1girl_straddling_a_man_in_the_cramped_backseat_of_a_car":"좁은 차 뒷좌석에서 여성이 남성 위에 걸터앉은 구도","1girl_straddling_a_man_on_bed":"침대 위에서 여성이 남성 위에 걸터앉은 기승위 구도","1girl_straddling_a_sitting_man_without_penetration":"앉은 남성 위에 삽입 없이 밀착해 걸터앉은 구도","1girl_straddling_and_sitting_on_a_lying_man's_face":"누운 남성의 얼굴 위에 여성이 걸터앉은 구도","from_above":"위에서 내려다보는 부감 구도","from_below":"아래에서 올려다보는 로우 앵글","from_behind":"등 뒤에서 바라본 백뷰 구도","from_side":"측면에서 바라본 사이드 뷰","dutch_angle":"기울어진 사선 더치 앵글","wide_shot":"배경까지 넓게 담은 와이드 샷","cowboy_shot":"무릎 위 허벅지까지 담은 카우보이 샷","full_body":"머리부터 발끝까지 전신 구도","upper_body":"허리 위 상반신 구도","portrait":"얼굴·어깨 중심 인물 포트레이트","rim_lighting":"윤곽선을 따라 빛나는 림 라이트","backlighting":"뒤에서 비추는 역광 조명","dramatic_shadows":"명암 대비가 강한 드라마틱 그림자","bokeh":"배경이 몽환적으로 흐려지는 보케 효과","depth_of_field":"피사계 심도·원근 아웃포커싱","motion_blur":"역동적인 움직임 모션 블러","lens_flare":"렌즈에 번지는 빛 반사 플레어","sweat":"피부 위 땀방울 묘사","tears":"눈가에 맺힌 눈물 묘사","steam":"따뜻하게 피어오르는 김·수증기","medium_close-up":"허벅지·상반신 중심 미디엄 클로즈업","thighs_up":"허벅지 위부터 담는 반신 구도","tight_close-up":"아주 가까이 밀착한 타이트 클로즈업","tight_framing":"피사체에 꽉 차게 잡은 타이트 프레이밍","eye-level":"눈높이에서 수평으로 보는 아이레벨","top-down":"정수리 위에서 수직으로 내려다보는 탑다운","overhead_shot":"머리 위에서 내려다보는 오버헤드 샷","low_angle":"아래에서 올려다보는 로우 앵글","diagonal_angle":"사선으로 기울어진 다이애거널 앵글","dynamic_angle":"역동적인 원근의 다이내믹 앵글","side_view":"측면에서 바라본 사이드 뷰","side_profile_view_from_a_low_angle":"로우 앵글 측면 프로필 뷰","three-quarter_view":"약간 비스듬한 45도 사선 뷰","three-quarter_rear_view":"뒤쪽 45도 사선에서 바라본 후면 뷰","standing_rear_view":"서 있는 뒷모습 후면 뷰","lotus_female_rear_view":"연꽃 자세 여성 뒷모습 뷰","over-the-shoulder":"어깨 너머로 바라보는 숄더 샷","from_behind_male":"남성 등 뒤 너머로 보는 시점","behind_male":"남성 뒤쪽에서 바라본 구도","male_back_in_foreground":"전경에 남성의 등을 배치한 구도","viewed_from_behind_the_woman":"여성 뒤쪽에서 바라본 구도","far_away":"멀리서 넓게 잡은 원거리 샷","feet_focus":"발·다리 끝에 초점을 맞춘 구도","face_to_face":"서로 마주 보는 대면 구도","lying_on_back":"등을 대고 누운 자세","hands_on_her_hips":"여성의 허리·골반을 잡은 손","erect_penis":"발기한 남성 성기 묘사","two_men":"남성 2명 구도","three_men":"남성 3명 구도","two_penises":"성기 2개 동시 구도","extra_people":"배경·추가 인원 제외용(네거티브)","beside_her":"여성 옆에 자리한 배치","in_front_of_her_face":"여성 얼굴 바로 앞 배치","one_man_beside_another":"남성 둘이 나란히 선 배치","spit_roast":"앞뒤 동시 결합(스핏로스트)","simultaneous_vaginal_and_anal_penetration":"질·애널 동시 삽입(DP)","medium_shot":"허리~허벅지 기준 미디엄 샷","close-up":"얼굴·상체 중심 클로즈업","bird's-eye_view":"높은 곳에서 내려다보는 버즈아이 뷰","worm's-eye_view":"바닥 가까이서 올려다보는 로우 앵글","shallow_depth_of_field":"배경 흐림이 강한 얕은 심도","soft_focus":"부드럽게 번지는 소프트 포커스","fisheye":"강한 왜곡의 어안 렌즈 구도","telephoto_lens":"압축감이 느껴지는 망원 렌즈","wide-angle_lens":"시원한 원근감의 광각 렌즈","doggystyle":"네 발로 엎드린 후배위 체위","cowgirl_position":"여성이 위에 올라탄 기승위 체위","reverse_cowgirl_position":"등을 돌리고 올라탄 배면 기승위","mating_press":"다리를 접어 누른 프레스 체위","standing_sex":"서서 결합하는 입위 체위","spooning":"옆으로 누워 뒤에서 밀착한 측위","lotus_position":"마주 보고 안겨 앉은 대면 좌위","suspended_congress":"안아 들어 올린 대면 좌위","reverse_suspended_congress":"뒤에서 들어 올린 배면 대면 좌위","missionary":"등을 대고 누운 정상위 체위","pov_hands":"1인칭 시점의 손이 보이는 구도","pov_crotch":"1인칭 시점 하체 밀착 구도","vaginal":"질 내 결합·삽입 묘사","anal":"애널 결합·삽입 묘사","paizuri":"가슴 사이로 애무하는 파이즈리","handjob":"손으로 애무하는 핸드잡","fellatio":"구강 애무(펠라치오)","footjob":"발로 애무하는 풋잡","cunnilingus":"여성기 구강 애무","fingering":"손가락 애무","thigh_sex":"허벅지 사이 대퇴 애무","facesitting":"얼굴 위에 앉은 페이스시팅","on_back":"등을 대고 누운 자세","on_stomach":"배를 대고 엎드린 자세","on_side":"옆으로 누운 자세","all_fours":"네 발로 엎드린 자세","bent_over":"상체를 앞으로 숙인 자세","straddling":"상대 위에 걸터앉은 자세","kneeling":"무릎을 꿇은 자세","squatting":"쪼그려 앉은 자세","spread_legs":"양 다리를 벌린 자세","leg_up":"한쪽 다리를 들어 올린 자세","legs_up":"양 다리를 위로 들어 올린 자세","leg_lock":"다리로 상대 허리를 감싸 잠근 자세","arched_back":"허리를 활처럼 휘게 젖힌 자세","arm_grab":"팔을 붙잡은 동작","wrist_grab":"손목을 붙잡은 동작","hip_grab":"골반·허리를 붙잡은 동작","hands_on_bed":"침대 시트에 손을 짚은 자세","hand_on_hip":"허리에 손을 얹은 동작","arms_up":"양팔을 위로 들어 올린 자세","grabbing_sheets":"침대 시트를 꽉 움켜쥔 손","holding_hands":"서로 손을 맞잡은 동작","interlocked_fingers":"손가락을 깍지 껴 맞잡은 동작","hug_from_behind":"뒤에서 꼭 껴안은 자세","butt_focus":"엉덩이에 초점을 맞춘 구도","hip_focus":"골반·허리 라인에 초점을 맞춘 구도","breast_focus":"가슴에 초점을 맞춘 구도","pussy_focus":"하체 결합부에 초점을 맞춘 구도","crotch_focus":"하체 중심에 초점을 맞춘 구도","back_focus":"등·뒷모습에 초점을 맞춘 구도","cross-section":"내부 단면도 연출","internal_cumshot":"질내 사정 단면·연출","cum_in_pussy":"질내 사정 묘사","cum_drip":"흘러내리는 체액 묘사","heavy_breathing":"거친 숨결·헐떡임 묘사","trembling":"몸이 떨리는 전율 묘사","blush":"뺨이 붉게 달아오른 홍조","cinematic_composition":"시네마틱 구도","rim_light":"윤곽선을 따라 빛나는 림 라이트","warm_lighting":"따뜻한 조명","dimly_lit":"어두운 조명","glossy_skin":"윤기 나는 피부","asymmetric_eyes":"비대칭 눈(네거티브용)","stiff_pose":"어색하고 굳은 자세(네거티브용)","missing_fingers":"손가락 누락(네거티브용)","fused_fingers":"붙은 손가락(네거티브용)","underexposed":"노출 부족·어두운 화면(네거티브용)","harsh_shadows":"강한 그림자(네거티브용)","flat_lighting":"평면 조명(네거티브용)","cluttered_background":"복잡한 배경(네거티브용)","three_quarter_view":"45도 반측면 뷰","pale_color":"연한 파스텔 색감"};
 function lookupSingleDesc(cleaned){
  const k=normKey(cleaned);
  if(!k)return null;
  const r=state.byTag.get(k)||state.byAlias.get(k);
  if(r&&r[5])return {tag:r[0],dcat:r[1],cat:r[2],subcat:r[3],count:r[4],desc:r[5],kw:r[6],aliases:r[7],rel:r[8],req:Array.isArray(r[9])?r[9]:[],nai:r[10]||''};
  if(Object.hasOwn(STUDIO_TAG_KO,k))return {tag:cleaned,desc:STUDIO_TAG_KO[k],req:[]};
  const kU=k.replace(/-/g,"_"),kH=k.replace(/_/g,"-");
  if(Object.hasOwn(STUDIO_TAG_KO,kU))return {tag:cleaned,desc:STUDIO_TAG_KO[kU],req:[]};
  if(Object.hasOwn(STUDIO_TAG_KO,kH))return {tag:cleaned,desc:STUDIO_TAG_KO[kH],req:[]};
  const mArt=cleaned.match(/^artist\s*:\s*(.+)$/i);
  if(mArt)return {tag:cleaned,desc:'작가 화풍 태그 ('+mArt[1].trim()+')',req:[]};
  const mYear=cleaned.match(/^year\s+(\d{4})$/i);
  if(mYear)return {tag:cleaned,desc:'NAI 연도별 화풍 기준 ('+mYear[1]+'년)',req:[]};
  const mAct=cleaned.match(/^(source|target)#(.+)$/i);
  if(mAct){
   const role=mAct[1].toLowerCase()==='source'?'행위 주체':'행위 대상';
   const inner=lookupSingleDesc(mAct[2].trim());
   return {tag:cleaned,desc:'['+role+'] '+(inner?.desc||mAct[2].trim()),req:[]};
  }
  const mDraw=cleaned.match(/^draw\s+(eyes|face)(?:\s+like)?\s+artist\s*:\s*(.+)$/i);
  if(mDraw)return {tag:cleaned,desc:(mDraw[1].toLowerCase()==='eyes'?'눈':'얼굴')+' 작화 참고 ('+mDraw[2].trim()+')',req:[]};
  if(r&&r[6])return {tag:r[0],dcat:r[1],cat:r[2],subcat:r[3],count:r[4],desc:r[6],kw:r[6],aliases:r[7],rel:r[8],req:Array.isArray(r[9])?r[9]:[],nai:r[10]||''};
  return null;
 }

 function lookupMeta(rawTag){
  const cleaned=String(rawTag||'').replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/, '').replace(/,?\s*::$/,'').replace(/,\s*$/,'').trim();
  if(!cleaned)return null;
  const direct=lookupSingleDesc(cleaned);
  if(direct)return direct;
  if(cleaned.includes(',')){
   const subs=cleaned.split(',').map(x=>x.trim()).filter(Boolean);
   const descs=[];
   for(const s of subs){
    const m=lookupSingleDesc(s);
    if(m?.desc&&!descs.includes(m.desc))descs.push(m.desc);
   }
   if(descs.length)return {tag:cleaned,desc:descs.slice(0,4).join(' · '),req:[]};
  }
  return null;
 }

 // Ranked offline search: exact > keyword > prefix/word-boundary > Korean 초성/synonyms > related/desc + -exclude.
 function searchCodex(query,cat='all',limit=Infinity,opts={}){
  if(!state.loaded)return [];
  const sortMode=opts.sort==='popular'?'popular':'relevance';
  const onlyNai=Boolean(opts.onlyNai);
  const onlyReq=Boolean(opts.onlyReq);
  const rawQ=String(query||'').trim().toLowerCase();
  const rawTokens=rawQ?rawQ.split(/\s+/).filter(Boolean):[];
  const pos=[],neg=[];
  for(const tk of rawTokens){
   if(tk.length>=2&&tk[0]==='-')neg.push(tk.slice(1));
   else pos.push(tk);
  }
  if(!pos.length&&!neg.length&&cat==='all'&&!onlyNai&&!onlyReq){
   return limit===Infinity?state.rows:state.rows.slice(0,limit);
  }
  const posJoined=pos.join(' ');
  const posCompact=pos.join('').replace(/[_\s-]+/g,'');
  const phraseSyns=[posCompact,posJoined].map(key=>Object.hasOwn(PHRASE_SYNONYMS,key)?PHRASE_SYNONYMS[key]:null).find(Array.isArray);
  const phraseSynNorm=phraseSyns?phraseSyns.map(s=>s.replace(/_/g,' ')):null;
  const tokSpecs=pos.map(tk=>{
   const isCho=/^[ㄱ-ㅎ]+$/.test(tk);
   const hasKo=/[가-힣]/.test(tk);
   const syns=hasKo?(KO_SYNONYMS[tk]||null):null;
   return {
    tk,
    tkSpace:tk.replace(/_/g,' '),
    tkCompact:tk.replace(/[_\s-]+/g,''),
    isCho,
    hasKo,
    syns:syns?syns.map(s=>({k:s,ks:s.replace(/_/g,' ')})):null
   };
  });

  const scored=[];
  const plain=[];
  scan:for(let i=0;i<state.rows.length;i++){
   const r=state.rows[i];
   if(cat!=='all'&&(cat==='nai_v5'?r[1]!==9:r[2]!==cat))continue;
   if(onlyNai&&!r[10]&&r[1]!==9)continue;
   if(onlyReq&&(!Array.isArray(r[9])||!r[9].length))continue;
   const it=state.idx[i];
   if(it.isJunk&&!(pos.length===1&&normKey(pos[0])===it.k))continue;
   for(const nt of neg){
    const nts=nt.replace(/_/g,' ');
    if(it.k.includes(nt)||it.ks.includes(nts)||it.desc.includes(nt)||it.kwc.includes(nt)||it.nai.includes(nts))continue scan;
   }
   if(!pos.length){
    plain.push(r);
    if(plain.length===limit&&sortMode==='popular')break;
    continue;
   }

   let totalScore=0;
   let phraseBoost=0;
   if(phraseSyns){
    for(let p=0;p<phraseSyns.length;p++){
     const pk=phraseSyns[p],pks=phraseSynNorm[p];
     if(it.k===pk||it.ks===pks||it.nai===pks){phraseBoost=Math.max(phraseBoost,145-p*6);break;}
     if(hasWordMatch(it.ks,pks)){phraseBoost=Math.max(phraseBoost,75-p*3);}
     else if(it.rel&&hasWordMatch(it.rel,pks)){phraseBoost=Math.max(phraseBoost,42-p*2);}
    }
   }

   let allMatched=true;
   for(const sp of tokSpecs){
    let s=0;
    const {tk,tkSpace,tkCompact,isCho,hasKo,syns}=sp;
    if(isCho){
     if(it.cho){
      if(it.cho===tk)s=120;
      else if(hasWordMatch(it.cho,tk))s=105;
      else if(it.cho.split(' ').some(w=>w.startsWith(tk)))s=82;
      else if(it.cho.replace(/\s+/g,'').includes(tk))s=55;
     }
    }else if(hasKo){
     for(const kw of it.kws){
      if(kw===tk){s=Math.max(s,135);break;}
      if(kw.replace(/\s+/g,'')===tkCompact){s=Math.max(s,125);}
      else if(hasKoWordMatch(kw,tk)){s=Math.max(s,98);}
      else if(tk.length>=3&&kw.includes(tk)){s=Math.max(s,70);}
     }
     if(s<90&&it.desc){
      if(hasKoWordMatch(it.desc,tk))s=Math.max(s,62);
      else if(tk.length>=3&&it.desc.includes(tk))s=Math.max(s,34);
     }
     if(syns){
      for(let j=0;j<syns.length;j++){
       const sy=syns[j];
       if(it.k===sy.k||it.ks===sy.ks||it.nai===sy.ks){s=Math.max(s,138-j*5);break;}
       if(it.ks.startsWith(sy.ks+' ')||it.ks.endsWith(' '+sy.ks)){s=Math.max(s,88-j*3);}
       else if(hasWordMatch(it.ks,sy.ks)){s=Math.max(s,78-j*3);}
       else if(it.rel&&hasWordMatch(it.rel,sy.ks)){s=Math.max(s,40-j*2);}
      }
     }
    }else{
     if(it.k===tk||it.ks===tkSpace||it.nai===tkSpace){s=155;}
     else if(it.kc===tkCompact){s=140;}
     else if(it.ks.startsWith(tkSpace+' ')||it.k.startsWith(tk+'_')){s=112;}
     else if(hasWordMatch(it.ks,tkSpace)||hasWordMatch(it.nai,tkSpace)){s=95;}
     else if(it.ks.startsWith(tkSpace)||it.k.startsWith(tk)){s=84;}
     else if(it.al&&hasWordMatch(it.al,tkSpace)){s=76;}
     else if(it.ks.includes(tkSpace)||it.k.includes(tk)){s=58;}
     else if(it.rel&&hasWordMatch(it.rel,tkSpace)){s=42;}
     else if(it.al&&it.al.includes(tkSpace)){s=36;}
     else if(it.desc&&hasWordMatch(it.desc,tkSpace)){s=24;}
    }
    if(!s){allMatched=false;break;}
    totalScore+=s;
   }

   if(!allMatched){
    if(phraseBoost>=60){
     totalScore=phraseBoost+it.pop;
    }else{
     continue scan;
    }
   }else{
    if(it.ks===posJoined||it.k===posJoined.replace(/\s+/g,'_')||it.kc===posCompact||it.nai===posJoined)totalScore+=95;
    else if(it.kws.includes(posJoined)||it.kwc===posCompact)totalScore+=85;
    totalScore+=phraseBoost+it.pop;
   }
   scored.push([totalScore,r[4]||0,r]);
  }

  if(!pos.length){
   return limit===Infinity?plain:plain.slice(0,limit);
  }
  if(sortMode==='popular'){
   scored.sort((a,b)=>(b[1]-a[1])||(b[0]-a[0]));
  }else{
   scored.sort((a,b)=>(b[0]-a[0])||(b[1]-a[1]));
  }
  const out=limit===Infinity?scored.map(x=>x[2]):scored.slice(0,limit).map(x=>x[2]);
  return out;
 }

 function formatTagRowDisplay(item,meta){
  const rawTag=String(item?.tag||'')
   .replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::+\s*/,'')
   .replace(/^:+\s*/,'')
   .replace(/,?\s*::+$/,'')
   .trim();
  const mArt=rawTag.match(/^artist\s*:\s*(.+)$/i);
  if(mArt)return {primary:mArt[1].trim(),sub:rawTag};
  const mStyle=rawTag.match(/^style\s*:\s*(.+)$/i);
  if(mStyle)return {primary:mStyle[1].trim(),sub:rawTag};
  const desc=String(meta?.desc||'').replace(/^작가 화풍 태그\s*\([^)]*\)\s*/,'').trim();
  return {primary:rawTag||String(item?.tag||''),sub:desc};
 }

 function updateWeight(item,value,info,control){
  if(item.weight===value)return;
  item.weight=value;
  const disp=formatTagRowDisplay(item,lookupMeta(item.tag));
  const enEl=info?.querySelector?.('.mb401-tag-en');
  if(enEl)enEl.textContent=disp.primary;
  control.textContent=value.toFixed(2);
  control.classList.toggle('is-weighted',Math.abs(value-1)>=0.005);
 }

 /* ---- Custom Chips & Shot Overrides storage ---- */
 function listCustomChips(){
  try{
   const arr=JSON.parse(localStorage.getItem(CUSTOM_CHIPS_KEY)||'[]');
   return Array.isArray(arr)?arr.filter(x=>x&&x.id&&x.name):[];
  }catch(_){return [];}
 }
 function syncCustomChipsAfterUndo(){
  loadActiveCustom();
  saveActiveCustom();
  syncActiveRefineTagsFromStorage();
  saveActiveRefineTags();
  if(typeof updateOptionsByCount==='function')updateOptionsByCount(getActiveSingle('group-pose-preset'));
  window._mb409RefreshRefineCustom?.();
  window.rdRefreshCanvasQuickSheet?.();
  window.generate?.();
 }
 function loadActiveCustom(){
  try{
   const raw=JSON.parse(localStorage.getItem(CUSTOM_ACTIVE_KEY)||'[]');
   const valid=new Set(listCustomChips().map(c=>c.id));
   state.activeCustom=new Set((Array.isArray(raw)?raw:[]).filter(id=>typeof id==='string'&&valid.has(id)));
  }catch(_){state.activeCustom=new Set();}
 }
 function saveActiveCustom(){
  window.rdMb401Codex?.syncActiveTray?.();
  try{
   const arr=[...state.activeCustom];
   if(!arr.length)localStorage.removeItem(CUSTOM_ACTIVE_KEY);
   else localStorage.setItem(CUSTOM_ACTIVE_KEY,JSON.stringify(arr));
  }catch(_){}
 }
 function readRefineTagOverrides(){
  try{const o=JSON.parse(localStorage.getItem(REFINE_TAGS_OV_KEY)||'{}');return (o&&typeof o==='object'&&!Array.isArray(o))?o:{};}catch(_){return {};}
 }
 function saveRefineTagOverrides(o){
  return writeStorageWithUndo(REFINE_TAGS_OV_KEY,o,{remove:!Object.keys(o).length});
 }
 function syncActiveRefineTagsFromStorage(){
  try{
   const raw=JSON.parse(localStorage.getItem(REFINE_TAGS_ACTIVE_KEY)||'[]');
   state.activeRefineTags=new Set((Array.isArray(raw)?raw:[]).filter(id=>typeof id==='string'&&REFINE_TAG_BY_ID.has(id)&&!hidden.refine.includes(id)));
  }catch(_){state.activeRefineTags=new Set();}
 }
 function saveActiveRefineTags(){
  const arr=[...state.activeRefineTags];
  try{if(arr.length)localStorage.setItem(REFINE_TAGS_ACTIVE_KEY,JSON.stringify(arr));else localStorage.removeItem(REFINE_TAGS_ACTIVE_KEY);}catch(_){}
 }
 syncActiveRefineTagsFromStorage();
 function getEffectiveRefineTag(id){
  if(hidden.refine.includes(id))return null;
  const def=REFINE_TAG_BY_ID.get(id);if(!def)return null;
  const ovAll=readRefineTagOverrides();
  const ov=Object.hasOwn(ovAll,id)?ovAll[id]:null;
  const lbl=(ov&&typeof ov.label==='string'&&ov.label.trim())||def.label;
  return {id:def.id,cat:def.cat,label:lbl,tags:ov&&typeof ov.tags==='string'?ov.tags:def.tags,neg:ov&&typeof ov.neg==='string'?ov.neg:(def.neg||''),modified:Boolean(ov)};
 }
 function buildRefineTagSpec(id){
  const eff=getEffectiveRefineTag(id);
  const def=REFINE_TAG_BY_ID.get(id);
  if(!eff||!def)return null;
  return {
   editable:true,
   kind:'refineTag',
   id:eff.id,
   name:eff.label,
   isDefault:true,
   modified:eff.modified,
   title:eff.label+' · 세부 태그 칩 편집',
   sub:'칩 이름 · 내부 NAI V5 태그 · 가중치 · UC를 자유롭게 수정하세요',
   sections:[
    {key:'tags',label:'적용 태그 목록',text:eff.tags||''},
    {key:'neg',label:'UC · 네거티브 태그 (선택)',text:eff.neg||''}
   ],
   onSave(nextMap,nextName){
    const ovAll=readRefineTagOverrides();
    const nt=(nextMap.tags||'').trim(), nn=(nextMap.neg||'').trim();
    const nl=(typeof nextName==='string'?nextName.trim():'')||eff.label;
    if(nt===def.tags.trim()&&nn===(def.neg||'')&&nl===def.label)delete ovAll[id];
    else ovAll[id]={tags:nt,neg:nn,...(nl!==def.label?{label:nl}:{})};
    if(!saveRefineTagOverrides(ovAll))return false;
    window.generate?.();
    window._mb409RefreshRefineCustom?.();
    window.rdToast?.('세부 태그 칩을 저장했어요','ok');
   },
   onReset(){
    const ovAll=readRefineTagOverrides();
    delete ovAll[id];
    if(!saveRefineTagOverrides(ovAll))return false;
    window.generate?.();
    window._mb409RefreshRefineCustom?.();
    window.rdToast?.('기본 이름과 태그로 복원했어요','ok');
   }
  };
 }
 loadActiveCustom();

 function readShotOverrides(){
  try{
   const obj=JSON.parse(localStorage.getItem(SHOT_OV_KEY)||'{}');
   return (obj&&typeof obj==='object'&&!Array.isArray(obj))?obj:{};
  }catch(_){return {};}
 }
 function saveShotOverrides(obj){
  return writeStorageWithUndo(SHOT_OV_KEY,obj,{remove:!Object.keys(obj).length});
 }
 function isStyleModified(id){
  if(!id||typeof readArtStyles!=='function'||typeof DEFAULT_ART_STYLES==='undefined')return false;
  const cur=readArtStyles().find(x=>x.id===id);
  const def=DEFAULT_ART_STYLES.find(x=>x.id===id);
  if(!cur)return false;
  if(!def)return false;
  return (cur.name||'').trim()!==(def.name||'').trim()||(cur.pos||'').trim()!==(def.pos||'').trim()||(cur.neg||'').trim()!==(def.neg||'').trim();
 }
 function isPoseModified(pid){
  if(!pid||typeof window.rdReadPromptOverrides!=='function')return false;
  const ov=window.rdReadPromptOverrides();
  return Boolean(ov&&ov.poses&&Object.hasOwn(ov.poses,pid));
 }
 function isShotModified(sid){
  if(!sid)return false;
  return Object.hasOwn(readShotOverrides(),sid);
 }
 function syncStyleUiAfterEdit(){
  if(typeof paintArtStyles==='function')paintArtStyles();
  if(typeof syncArtEditorFromSelection==='function')syncArtEditorFromSelection();
  if(typeof paintArtResult==='function')paintArtResult();
  if(typeof updateAllDynamicFilters==='function')updateAllDynamicFilters();
  window.generate?.();
 }

 /* ---- Pure main-prompt overlay helper called by engine renderBlock & A/B compare (0-byte no-op when inactive) ---- */
 function applyCodexMainOverlay(txt,overrideShotId,suspendedIds){
  const base=String(txt||'');
  const skip=suspendedIds instanceof Set?suspendedIds:(window.rdSceneEngine?.getSuspendedChipIds?.()||new Set());
  const shotOvAll=readShotOverrides();
  const activeShotId=overrideShotId!==undefined?String(overrideShotId||''):(typeof getActiveSingle==='function'?(getActiveSingle('group-shot')||''):'');
  const shotOv=activeShotId&&Object.hasOwn(shotOvAll,activeShotId)?shotOvAll[activeShotId]:null;
  const inlineFemale=['solo','tentacles',''].includes(getActiveSingle('group-count')||'');
  const activeChips=listCustomChips().filter(c=>c.cat!=='uc'&&(inlineFemale||c.cat!=='expr')&&c.cat!=='pose'&&c.cat!=='shot'&&state.activeCustom.has(c.id)&&!skip.has(c.id)&&c.tags&&c.tags.trim());
  const activeRefTags=[...state.activeRefineTags].filter(id=>!skip.has(id)).map(getEffectiveRefineTag).filter(x=>x&&(inlineFemale||x.cat!=='expr')&&x.tags&&x.tags.trim());
  const liveTabStrs=[];
  for(const tk of TAB_TAG_IDS){
   if(tk==='uc')continue;
   const arr=state.tabTags?.[tk];
   if(Array.isArray(arr)&&arr.length){
    const s=serializeWeightedTags(arr);
    if(s)liveTabStrs.push(s);
   }
  }
  if(!shotOv&&!activeChips.length&&!activeRefTags.length&&!liveTabStrs.length)return base;
  let out=base;
  if(shotOv){
   const drop=new Set((shotOv.removeTags||[]).map(t=>t.toLowerCase()));
   if(drop.size){
    const kept=parseWeightedTags(out).filter(x=>!drop.has(formatWeightedTag(x).toLowerCase())&&!drop.has(x.tag.toLowerCase()));
    out=serializeWeightedTags(kept);
   }
   if(Array.isArray(shotOv.addTags)&&shotOv.addTags.length){
    out=[out,...shotOv.addTags].filter(Boolean).join(', ');
   }
  }
  if(activeRefTags.length){
   const rExtras=activeRefTags.map(c=>c.tags.trim()).filter(Boolean);
   if(rExtras.length)out=[out,...rExtras].filter(Boolean).join(', ');
  }
  if(activeChips.length){
   const extras=activeChips.map(c=>c.slotRoles?stripSlotRoles(c.tags.trim()):c.tags.trim()).filter(Boolean);
   if(extras.length)out=[out,...extras].filter(Boolean).join(', ');
  }
  if(liveTabStrs.length){
   out=[out,...liveTabStrs].filter(Boolean).join(', ');
  }
  return out;
 }
 function readRefineOverrides(){
  try{
   const obj=JSON.parse(localStorage.getItem(REFINE_OV_KEY)||'{}');
   return (obj&&typeof obj==='object'&&!Array.isArray(obj))?obj:{};
  }catch(_){return {};}
 }
 function saveRefineOverrides(obj){
  return writeStorageWithUndo(REFINE_OV_KEY,obj,{remove:!Object.keys(obj).length});
 }
 function getRefineChipKey(chip){
  const grp=chip?.closest?.('[id^="group-"]')?.id||'refine';
  const orig=chip?.dataset?.mb406OrigVal??chip?.dataset?.val??'';
  return orig?(grp+'::'+orig):'';
 }
 function isRefineChipModified(chip){
  const key=getRefineChipKey(chip);
  if(!key)return false;
  return Object.hasOwn(readRefineOverrides(),key);
 }
 function applyAllRefineOverrides(){
  const all=readRefineOverrides();
  document.querySelectorAll('.flow-refine-drawer .chip[data-val], #rd-main .chip[data-val]').forEach(chip=>{
   if(!chip.dataset.mb406OrigVal)chip.dataset.mb406OrigVal=chip.dataset.val||'';
   const key=getRefineChipKey(chip);
   const ov=key&&Object.hasOwn(all,key)?all[key]:null;
   if(ov){
    chip.classList.add('mb401-edited');
    if(!key.startsWith('group-cloth-state::')&&!Object.hasOwn(SYMBOLIC_REFINE_MAP,key)&&typeof ov.val==='string'){
     chip.dataset.val=ov.val;
    }
   }else{
    chip.classList.remove('mb401-edited');
    if(!Object.hasOwn(SYMBOLIC_REFINE_MAP,key)&&chip.dataset.mb406OrigVal){
     chip.dataset.val=chip.dataset.mb406OrigVal;
    }
   }
  });
 }
 function applySymbolicRefineOverrides(txt,targetSlot){
  const all=readRefineOverrides();
  if(!Object.keys(all).length)return String(txt||'');
  let out=String(txt||'');
  for(const [key,meta] of Object.entries(SYMBOLIC_REFINE_MAP)){
   if(meta.slot!==targetSlot)continue;
   const ov=all[key];
   if(!ov)continue;
   const [gid,val]=key.split('::');
   const els=document.querySelectorAll('#'+gid+' .chip.active');
   let matched=false;
   for(const el of els){if((el.dataset.mb406OrigVal||el.dataset.val)===val){matched=true;break;}}
   if(!matched)continue;
   out=applyDiffTags(out,ov.addTags,ov.removeTags);
  }
  return out;
 }
 let _mb411CompareSuspendedIds=null;
 function applyClothEdits(out){
  const overrides=readRefineOverrides();
  for(const chip of document.querySelectorAll('#group-cloth-state .chip.active')){
   const ov=overrides[getRefineChipKey(chip)];
   if(!isShown(chip)||typeof ov?.val!=='string')continue;
   const v=chip.dataset.val;
   const base=v==='topless'?'breasts outside':v==='disheveled clothes'?'disheveled':v;
   const diff=computeTagDiff(base,ov.val);
   out=applyDiffTags(out,diff.addTags,diff.removeTags);
  }
  return out;
 }
 function applyCodexCharOverlay(txt,isComparePass){
  const skip=isComparePass&&_mb411CompareSuspendedIds?_mb411CompareSuspendedIds:(window.rdSceneEngine?.getSuspendedChipIds?.()||new Set());
  let out=applySymbolicRefineOverrides(txt,'char');
  out=applyClothEdits(out);
  const exprRef=[...state.activeRefineTags].filter(id=>!skip.has(id)).map(getEffectiveRefineTag).filter(x=>x&&x.cat==='expr'&&x.tags&&x.tags.trim()).map(x=>x.tags.trim());
  const exprCustom=listCustomChips().filter(c=>c.cat==='expr'&&state.activeCustom.has(c.id)&&!skip.has(c.id)&&c.tags&&c.tags.trim()).map(c=>c.slotRoles?stripSlotRoles(c.tags.trim()):c.tags.trim());
  const extras=[...exprRef,...exprCustom];
  if(extras.length)out=[out,...extras].filter(Boolean).join(', ');
  return out;
 }
 function applyCodexUcOverlay(txt){
  const base=String(txt||'');
  const skip=window.rdSceneEngine?.getSuspendedChipIds?.()||new Set();
  const allCustom=listCustomChips();
  const curPid=typeof getActiveSingle==='function'?(getActiveSingle('group-pose-preset')||''):'';
  const curSid=typeof getActiveSingle==='function'?(getActiveSingle('group-shot')||''):'';
  const fcUc=[];
  for(const c of allCustom){
   if(!c||!c.neg||!c.neg.trim())continue;
   if((c.cat==='pose'&&c.id===curPid)||(c.cat==='shot'&&c.id===curSid))fcUc.push(c.neg.trim());
  }
  const refUc=[...state.activeRefineTags].filter(id=>!skip.has(id)).map(getEffectiveRefineTag).filter(x=>x&&x.neg&&x.neg.trim()).map(x=>x.neg.trim());
  const activeUc=[...fcUc,...refUc,...allCustom.filter(c=>c.cat!=='pose'&&c.cat!=='shot'&&state.activeCustom.has(c.id)&&!skip.has(c.id)&&c.neg&&c.neg.trim()).map(c=>c.neg.trim())];
  if(!activeUc.length)return base;
  return [base,...activeUc].filter(Boolean).join(', ');
 }
 function collectActiveRefineChipsForOverlay(){
  const out=[];
  for(const id of state.activeRefineTags){
   const eff=getEffectiveRefineTag(id);
   if(eff)out.push({id,label:eff.label||id,cat:eff.cat||'',tags:eff.tags||'',isCustom:false});
  }
  const customs=listCustomChips();
  for(const c of customs){
   if(!c||!state.activeCustom.has(c.id))continue;
   if(c.cat==='pose'||c.cat==='shot'||c.cat==='uc')continue;
   out.push({id:c.id,label:c.name||c.id,cat:c.cat||'',tags:c.tags||'',isCustom:true});
  }
  return out;
 }
 function paintRefineReasonBar(bar,item){
  const msg=node('span',null,null,item.label+': '+item.suspendReason);
  const acts=node('div',null,'mb418-reason-acts');
  const forceBtn=button('강제 적용',()=>{
   bar.hidden=true;
   window.rdSceneEngine?.toggleForceOverride(item.id);
   window.generate?.();
  });
  forceBtn.className='mb418-reason-force';
  const delBtn=button('제거',()=>{
   bar.hidden=true;
   if(item.isCustom){state.activeCustom.delete(item.id);saveActiveCustom();}
   else{state.activeRefineTags.delete(item.id);saveActiveRefineTags();}
   window._mb409RefreshRefineCustom?.();
   window.generate?.();
  });
  delBtn.className='mb418-reason-remove';
  acts.append(forceBtn,delBtn);
  bar.replaceChildren(msg,acts);
  bar.hidden=false;
 }
 function paintRefineStatusStrip(){
  const host=document.querySelector('#rd-nai-modal .flow-refine-options')||document.querySelector('.flow-refine-options');
  if(!host||!window.rdSceneEngine?.getLastEvaluated)return;
  const items=window.rdSceneEngine.getLastEvaluated();
  let strip=host.querySelector('#mb418-refine-status-strip');
  let reasonBar=host.querySelector('#mb418-refine-reason-bar');
  if(!strip){
   strip=node('div','mb418-refine-status-strip');
   strip.setAttribute('data-nai-ephemeral','');
   strip.setAttribute('role','group');
   strip.setAttribute('aria-label','활성 및 보류 세부 태그 상태');
   reasonBar=node('div','mb418-refine-reason-bar');
   reasonBar.setAttribute('data-nai-ephemeral','');
   reasonBar.setAttribute('role','status');
   reasonBar.setAttribute('aria-live','polite');
   reasonBar.hidden=true;
   host.prepend(strip,reasonBar);
  }
  const frag=document.createDocumentFragment();
  for(const it of items){
   const kind=it.suspended?'suspended':(it.forced?'forced':'active');
   const btn=button('',()=>{
    if(kind==='suspended'){
     const closing=!reasonBar.hidden&&reasonBar.dataset.curId===it.id;
     strip.querySelectorAll('.mb418-st-pill[data-kind="suspended"]').forEach(b=>b.setAttribute('aria-expanded','false'));
     if(closing){reasonBar.hidden=true;reasonBar.dataset.curId='';return;}
     reasonBar.dataset.curId=it.id;
     btn.setAttribute('aria-expanded','true');
     paintRefineReasonBar(reasonBar,it);
    }else if(kind==='forced'){
     window.rdSceneEngine?.toggleForceOverride(it.id);
     window.generate?.();
    }else{
     if(it.isCustom){state.activeCustom.delete(it.id);saveActiveCustom();}
     else{state.activeRefineTags.delete(it.id);saveActiveRefineTags();}
     window._mb409RefreshRefineCustom?.();
     window.generate?.();
    }
   });
   btn.className='mb418-st-pill';
   btn.dataset.kind=kind;
   if(kind==='suspended'){
    btn.append(node('span',null,'mb418-st-badge','보류'),node('span',null,null,it.label));
    btn.setAttribute('aria-label',it.label+' 보류됨: '+it.suspendReason);
    btn.setAttribute('aria-controls','mb418-refine-reason-bar');
    btn.setAttribute('aria-expanded',String(!reasonBar.hidden&&reasonBar.dataset.curId===it.id));
   }else if(kind==='forced'){
    btn.append(node('span',null,'mb418-st-badge','강제'),node('span',null,null,it.label+' ×'));
    btn.setAttribute('aria-label',it.label+' 강제 적용 해제');
   }else{
    btn.append(node('span',null,null,it.label+' ×'));
    btn.setAttribute('aria-label',it.label+' 끄기');
   }
   frag.append(btn);
  }
  strip.hidden=items.length===0;
  strip.replaceChildren(frag);
  if(!items.some(x=>x.suspended)){reasonBar.hidden=true;reasonBar.dataset.curId='';}
 }
 function readCurrentClothMode(){
  const clothEls=document.querySelectorAll('#group-cloth-state .chip.active, #cloth-quick-bar > button[aria-pressed="true"]');
  let blob='';
  clothEls.forEach(el=>{blob+=' '+(el.dataset?.val||'')+' '+(el.textContent||'');});
  const clothVal=blob.toLowerCase();
  return /nude|전라/.test(clothVal)?'nude':(/partial|반탈/.test(clothVal)?'partial':'full');
 }
 function syncRefineOverlaySuspensions(opts){
  if(!window.rdSceneEngine?.evaluateRefineSuspensions)return new Set();
  const activeList=collectActiveRefineChipsForOverlay();
  const curShot=typeof window.getCurrentShot==='function'?window.getCurrentShot():null;
  const curPose=typeof window.getCurrentPoseObj==='function'?window.getCurrentPoseObj():null;
  const clothMode=readCurrentClothMode();
  const evaluated=window.rdSceneEngine.evaluateRefineSuspensions(activeList,{shot:curShot,pose:curPose,clothMode},{dryRun:Boolean(opts?.dryRun)});
  if(!opts?.dryRun)queueMicrotask(paintRefineStatusStrip);
  return window.rdSceneEngine.getSuspendedChipIds?window.rdSceneEngine.getSuspendedChipIds(evaluated):new Set();
 }
 window._mb411SyncRefineStrip=syncRefineOverlaySuspensions;
 window.rdApplyCodexCharOverlay=applyCodexCharOverlay;
 window.rdApplyCodexUcOverlay=applyCodexUcOverlay;
 window.rdApplyCodexMainOverlay=function(txt,overrideShotId,isComparePass){
  const skip=syncRefineOverlaySuspensions({dryRun:Boolean(isComparePass)});
  if(isComparePass)_mb411CompareSuspendedIds=skip;
  else _mb411CompareSuspendedIds=null;
  const base=applyCodexMainOverlay(txt,overrideShotId,skip);
  const out=applySymbolicRefineOverrides(base,'main');
  const count=getActiveSingle('group-count');
  return !count||count==='solo'||count==='tentacles'?applyClothEdits(out):out;
 };
 function isCharModified(cid){
  if(!cid||typeof readCharCustom!=='function')return false;
  if(typeof CHARACTERS==='undefined'||!CHARACTERS||!Object.hasOwn(CHARACTERS,cid))return false;
  const ov=readCharCustom()?.overrides;
  return Boolean(ov&&Object.hasOwn(ov,cid));
 }
 function buildCharSpec(cid,lbl){
  const catalog=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
  const ch=catalog[cid];
  const baseBuiltin=(typeof CHARACTERS!=='undefined'&&CHARACTERS)?CHARACTERS[cid]:null;
  const defSkin=ch?.skins?.default||(ch?.skins?Object.values(ch.skins)[0]:null);
  const name=ch?.name||lbl||cid;
  return {
   editable:true,
   kind:'char',
   id:cid,
   name,
   isDefault:Boolean(baseBuiltin),
   modified:isCharModified(cid),
   title:name+' · 캐릭터 칩 편집',
   sub:'캐릭터 기본 태그 · 기본 의상 태그 및 가중치 조절',
   sections:[
    {key:'baseTags',label:'캐릭터 기본 태그',text:String(ch?.baseTags||'').trim()},
    {key:'skinTags',label:'기본 의상 태그',text:String(defSkin?.tags||'').trim()}
   ],
   onSave(nextMap){
    if(typeof readCharCustom!=='function'||typeof writeStorageWithUndo!=='function')return false;
    const data=readCharCustom();
    if(!ch||(!baseBuiltin&&!Object.hasOwn(data.overrides,cid)))return false;
    const next={...data.overrides[cid],baseTags:nextMap.baseTags??ch.baseTags??'',skinTags:nextMap.skinTags??defSkin?.tags??''};
    delete next.defaultSkinTags;
    data.overrides[cid]=next;
    if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return false;
    window._mb513CharIdx=null;
    paintCharacters();
    syncCharEditorFromSelection();
    window.generate?.();
    window.rdToast?.('캐릭터 칩 변경사항을 저장했어요','ok');
   },
   onDelete:ch?()=>{
    const data=readCharCustom();
    const selected=getActiveSingle('group-char');
    delete data.overrides[cid];
    if(baseBuiltin&&!data.deletedBuiltins.includes(cid))data.deletedBuiltins.push(cid);
    if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return false;
    window._mb513CharIdx=null;
    refreshCharacters(selected===cid?'':selected);
    syncCharEditorFromSelection();
    window.rdMb401Codex?.syncCharEditorChange?.(cid,true);
   }:null,
   onReset:(baseBuiltin&&isCharModified(cid))?()=>{
    if(typeof readCharCustom!=='function'||typeof writeStorageWithUndo!=='function')return false;
    const data=readCharCustom();
    if(data.overrides&&Object.hasOwn(data.overrides,cid))delete data.overrides[cid];
    if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return false;
    window._mb513CharIdx=null;
    paintCharacters();
    syncCharEditorFromSelection();
    window.generate?.();
    window.rdToast?.('캐릭터 칩을 기본값으로 복원했어요','ok');
   }:null
  };
 }
 function buildRefineChipSpec(chip){
  if(!chip||isReset(chip))return null;
  if(!chip.dataset.mb406OrigVal)chip.dataset.mb406OrigVal=chip.dataset.val||'';
  const key=getRefineChipKey(chip);
  const origVal=chip.dataset.mb406OrigVal||'';
  const lbl=(chip.querySelector('.ko')?.textContent||chip.textContent||origVal).trim().split('\n')[0].trim();
  const isSym=Object.hasOwn(SYMBOLIC_REFINE_MAP,key);
  const clothTag=origVal==='topless'?'breasts outside':origVal==='disheveled clothes'?'disheveled':origVal;
  const baseText=isSym?SYMBOLIC_REFINE_MAP[key].base:key.startsWith('group-cloth-state::')?clothTag:origVal;
  const all=readRefineOverrides();
  const ov=all[key];
  const effText=ov?(isSym?applyDiffTags(baseText,ov.addTags,ov.removeTags):(ov.val??baseText)):baseText;
  return {
   editable:true,
   kind:'refine',
   id:key,
   name:lbl,
   isDefault:true,
   modified:Boolean(ov),
   title:lbl+' · 세부 태그 칩 편집',
   sub:'태그 추가·삭제 및 NAI V5 가중치 조절 (기본값 복원 가능)',
   sections:[{key:'tags',label:'적용 태그',text:effText}],
   onSave(nextMap){
    const cur=readRefineOverrides();
    const nextVal=String(nextMap.tags||'').trim();
    if(isSym){
     const diff=computeTagDiff(baseText,nextVal);
     if(diff.addTags.length||diff.removeTags.length)cur[key]=diff;
     else delete cur[key];
    }else{
     if(nextVal!==baseText)cur[key]={val:nextVal};
     else delete cur[key];
    }
    if(!saveRefineOverrides(cur))return false;
    applyAllRefineOverrides();
    window.generate?.();
    window.rdToast?.('세부 태그 칩 변경사항을 저장했어요','ok');
   },
   onReset:ov?()=>{
    const cur=readRefineOverrides();
    delete cur[key];
    if(!saveRefineOverrides(cur))return false;
    applyAllRefineOverrides();
    window.generate?.();
    window.rdToast?.('세부 태그 칩을 기본값으로 복원했어요','ok');
   }:null
  };
 }
 (function installRefineChipLongPress(){
  const SKIP_GROUPS=new Set(['group-style','group-char','group-pose-preset','group-shot','group-count','group-scene-phase','group-skin','group-skin-balance','group-common-outfit','group-outfit-addon','group-tough','group-male-quick','group-male-build','group-male-size','group-expr-mode','group-female-hand','group-mood-recipe','group-extremity','group-gaze','group-helpless']);
  const findEditableChip=target=>{
   const chip=target?.closest?.('.flow-refine-drawer .chip[data-val], #rd-main .chip[data-val]');
   if(!chip)return null;
   const grp=chip.closest('[id^="group-"]')?.id||'';
   if(SKIP_GROUPS.has(grp))return null;
   if(isReset(chip))return null;
   return chip;
  };
  function syncPencils(root){
   for(const wrap of root.querySelectorAll('.wave-split')){
    const body=wrap.firstElementChild;
    if(body)wrap.replaceWith(body);else wrap.remove();
   }
  }
  const watch=root=>{
   if(!root||root._waveWatch)return;
   root._waveWatch=true;
   const sync=()=>{
    for(const c of root.querySelectorAll('.chip[data-val]'))c.classList.toggle('wave-hidden',isHiddenRef(c));
    syncPencils(root);
   };
   new MutationObserver(sync).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
   sync();
  };
  window.rdWaveSyncCloth=()=>{syncHidden();applyAllRefineOverrides();};
  window.rdWatchChipSheet=watch;
  const start=()=>{
   document.querySelectorAll('.flow-refine-drawer,#mb332-quick-sheet').forEach(watch);
   if(Object.values(hidden).some(ids=>ids.length)||getActiveSingle('group-count')==='tentacles')refreshBuiltins();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();

  let timer=0,activeChip=null,sx=0,sy=0;
  const clear=()=>{if(timer){clearTimeout(timer);timer=0;}};
  const armReset=(chip,ms=350)=>{if(!chip)return;if(chip._mb406LpTimer)clearTimeout(chip._mb406LpTimer);chip._mb406LpTimer=setTimeout(()=>{chip._mb406LpTimer=0;chip._mb406LpFired=false;},ms);};
  document.addEventListener('pointerdown',e=>{
   if(e.isPrimary===false||(e.button&&e.button!==0))return;
   const chip=findEditableChip(e.target);
   if(!chip)return;
   activeChip=chip;chip._mb406LpFired=false;sx=e.clientX;sy=e.clientY;clear();
   timer=setTimeout(()=>{
    timer=0;chip._mb406LpFired=true;
    armReset(chip,2500);
    try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(15);}catch(_){}
    const spec=buildRefineChipSpec(chip);
    if(spec)openChipEditor(spec,chip,()=>applyAllRefineOverrides());
   },420);
  });
  document.addEventListener('pointermove',e=>{
   if(timer&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))clear();
  });
  const end=()=>{clear();if(activeChip&&activeChip._mb406LpFired)armReset(activeChip);activeChip=null;};
  document.addEventListener('pointerup',end);
  document.addEventListener('pointercancel',end);
  document.addEventListener('pointerleave',end);
  document.addEventListener('click',e=>{
   const chip=findEditableChip(e.target);
   if(!chip)return;
   if(chip._mb406LpFired){chip._mb406LpFired=false;e.preventDefault();e.stopImmediatePropagation();return;}
  },true);
  document.addEventListener('contextmenu',e=>{
   const chip=findEditableChip(e.target);
   if(!chip)return;
   e.preventDefault();clear();
   const spec=buildRefineChipSpec(chip);
   if(spec)openChipEditor(spec,chip,()=>applyAllRefineOverrides());
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(applyAllRefineOverrides,80));
  else setTimeout(applyAllRefineOverrides,80);
 })();

 /* ---- Spec builders for Style / Pose / Shot / Custom ---- */
  function buildStyleSpec(id,lbl){
   const list=typeof readArtStyles==='function'?readArtStyles():[];
   const item=list.find(x=>x.id===id);
   const def=(typeof DEFAULT_ART_STYLES!=='undefined')?DEFAULT_ART_STYLES.find(x=>x.id===id):null;
   return {
    editable:true,
    kind:'style',
    id,
    name:item?.name||lbl||id,
    isDefault:Boolean(def),
    modified:isStyleModified(id),
    title:(item?.name||lbl||'화풍')+' · 화풍 칩 편집',
    sub:'화풍 이름 · 태그 추가·삭제 및 NAI V5 가중치 조절 (기본 1.00)',
    genParams:item?.genParams||null,
    sections:[
     {key:'pos',label:'화풍 · 퀄리티 태그',text:item?.pos||''},
     {key:'neg',label:'화풍 전용 네거티브 (UC)',text:item?.neg||''}
    ],
    onSave(nextMap,nextName,nextGenParams){
     const nn=(typeof nextName==='string'?nextName.trim():'')||(item?.name||lbl||id);
     const arr=readArtStyles().map(s=>{
      if(s.id!==id)return s;
      const upd={...s,name:nn,pos:nextMap.pos||'',neg:nextMap.neg||''};
      if(nextGenParams&&Object.keys(nextGenParams).length)upd.genParams=nextGenParams;
      else delete upd.genParams;
      return upd;
     });
     if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return false;
     syncStyleUiAfterEdit();
     window.rdToast?.('화풍 칩 변경사항을 저장했어요','ok');
    },
    onReset:def?()=>{
     const arr=readArtStyles().map(s=>s.id===id?{...def}:s);
     if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return false;
     syncStyleUiAfterEdit();
     window.rdToast?.('화풍 칩을 기본값으로 복원했어요','ok');
    }:null,
    onDelete:!def?()=>{
     const arr=readArtStyles().filter(s=>s.id!==id);
     if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return false;
     if(typeof selectedArtId!=='undefined'&&selectedArtId===id)selectedArtId='';
     syncStyleUiAfterEdit();
     window.rdToast?.('커스텀 화풍 칩을 삭제했어요','ok');
    }:null
   };
  }

  function applyDiffTags(baseText,addTags,removeTags){
   let items=parseWeightedTags(baseText);
   if(Array.isArray(removeTags)&&removeTags.length){
    const drop=new Set(removeTags.map(t=>t.toLowerCase()));
    items=items.filter(x=>!drop.has(formatWeightedTag(x).toLowerCase())&&!drop.has(x.tag.toLowerCase()));
   }
   if(Array.isArray(addTags)&&addTags.length){
    items=items.concat(parseWeightedTags(addTags.join(', ')));
   }
   return serializeWeightedTags(items);
  }

  function computeTagDiff(baseText,editedText){
   const baseArr=parseWeightedTags(baseText).map(formatWeightedTag);
   const editArr=parseWeightedTags(editedText).map(formatWeightedTag);
   const baseSet=new Set(baseArr.map(x=>x.toLowerCase()));
   const editSet=new Set(editArr.map(x=>x.toLowerCase()));
   const removeTags=baseArr.filter(x=>!editSet.has(x.toLowerCase()));
   const addTags=editArr.filter(x=>!baseSet.has(x.toLowerCase()));
   return {removeTags,addTags};
  }

  function buildPoseSpec(pid,lbl,countHint){
   return buildCustomChipSpec(pid);
  }

  function buildShotSpec(sh){
   return buildCustomChipSpec(sh?.shotId);
  }

 function buildCustomChipSpec(id){
  const ch=listCustomChips().find(x=>x.id===id);
  if(!ch)return null;
  if(ch.cat==='pose'){
   const cnt=String(ch.count||'1:1');
   const mCnt=cnt==='solo'?0:cnt==='1:2'?2:cnt==='1:3'?3:cnt==='1:4'?4:cnt==='1:5'?5:1;
   const mt=Array.isArray(ch.maleTags)?ch.maleTags:[];
   const secs=[
    {key:'tags',label:'장면(메인) 체위 태그',text:ch.tags||''},
    {key:'girlTags',label:'여캐 포즈 태그 (선택)',text:ch.girlTags||''}
   ];
   for(let i=0;i<mCnt;i++){
    const roleHint=i===0?' (주도)':i===1?' (보조)':'';
    secs.push({key:'m'+(i+1),label:'남자 '+(i+1)+roleHint+' 태그 (선택)',text:mt[i]||''});
   }
   secs.push({key:'neg',label:'UC · 네거티브 태그 (선택)',text:ch.neg||''});
   return {
    editable:true,
    kind:'pose',
    id:ch.id,
    name:ch.name,
    isDefault:false,
    modified:false,
    title:ch.name+' ('+cnt+') · 체위 편집',
    sub:cnt+' 인원 전용 1급 체위 · 남캐 슬롯 자동 배분',
    sections:secs,
    onSave(nextMap,nextName){
     const nextMales=[];
     for(let i=0;i<mCnt;i++)nextMales.push((nextMap['m'+(i+1)]||'').trim());
     const arr=listCustomChips().map(x=>{if(x.id!==id)return x;const next={...x,name:(nextName||x.name).trim()||x.name,tags:nextMap.tags||'',girlTags:nextMap.girlTags||'',maleTags:nextMales,neg:nextMap.neg||''};return next;});
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return false;
     if(typeof updateOptionsByCount==='function')updateOptionsByCount(getActiveSingle('group-pose-preset'));
     window.generate?.();
     window.rdToast?.('체위 칩을 저장했어요','ok');
    },
    onDelete:()=>{
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,listCustomChips().filter(x=>x.id!==id)))return false;
     state.activeCustom.delete(id);
     saveActiveCustom();
     if(typeof updateOptionsByCount==='function')updateOptionsByCount(getActiveSingle('group-pose-preset')===id?'':getActiveSingle('group-pose-preset'));
     window.generate?.();
     window.rdToast?.('체위 칩을 삭제했어요','ok');
    }
   };
  }
  if(ch.cat==='shot'){
   return {
    editable:true,
    kind:'shot',
    id:ch.id,
    name:ch.name,
    isDefault:false,
    modified:false,
    title:ch.name+' (공통) · 샷 편집',
    sub:'전 인원 공통 1급 샷 · 카메라 태그 및 UC 조절',
    sections:[
     {key:'tags',label:'카메라 · 샷 태그',text:ch.tags||''},
     {key:'neg',label:'UC · 네거티브 태그 (선택)',text:ch.neg||''}
    ],
    onSave(nextMap,nextName){
     const arr=listCustomChips().map(x=>x.id===id?{...x,name:(nextName||x.name).trim()||x.name,tags:nextMap.tags||'',neg:nextMap.neg||''}:x);
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return false;
     if(typeof renderShots==='function')renderShots(getActiveSingle('group-shot'));
     window.generate?.();
     window.rdToast?.('샷 칩을 저장했어요','ok');
    },
    onDelete:()=>{
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,listCustomChips().filter(x=>x.id!==id)))return false;
     state.activeCustom.delete(id);
     saveActiveCustom();
     if(typeof renderShots==='function')renderShots(getActiveSingle('group-shot')===id?'':getActiveSingle('group-shot'));
     window.generate?.();
     window.rdToast?.('샷 칩을 삭제했어요','ok');
    }
   };
  }
  return {
   editable:true,
   kind:'custom',
   id:ch.id,
   name:ch.name,
   isDefault:false,
   modified:false,
   title:ch.name+' · 내 칩 편집',
   sub:'세부 태그 탭 1탭 켜기/끄기 · 꾹탭으로 바로 수정',
   sections:[
    {key:'tags',label:'적용 태그 목록',text:ch.tags||''},
    {key:'neg',label:'UC · 네거티브 태그 (선택)',text:ch.neg||''}
   ],
   onSave(nextMap,nextName){
    const arr=listCustomChips().map(x=>x.id===id?{...x,name:(nextName||x.name).trim()||x.name,tags:nextMap.tags||'',neg:nextMap.neg||''}:x);
    if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return false;
    window._mb409RefreshRefineCustom?.();
    window.generate?.();
    window.rdToast?.('내 칩을 저장했어요','ok');
   },
   onDelete:()=>{
    if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,listCustomChips().filter(x=>x.id!==id)))return false;
    state.activeCustom.delete(id);
    saveActiveCustom();
    window._mb409RefreshRefineCustom?.();
    window.generate?.();
    window.rdToast?.('내 칩을 삭제했어요','ok');
   }
  };
 }

 /* ---- Interactive Chip Editor Modal (Tags + Weights + Inline Codex Search) ---- */
 function openChipEditor(spec,anchor,onDone,onBack){
  const existingCodex=document.querySelector('dialog.mb401-codex-dialog[open]');
  if(existingCodex)existingCodex.close();
  const ui=mb313Dialog(spec.title||'칩 편집',anchor);
  if(!ui)return;
  ui.d.classList.add('mb401-ed-dialog');
  if(spec.sub)ui.content.append(node('p',null,'mb401-sub',spec.sub));

  let nameInput=null;
  if(spec.kind!=='char'){
   const nw=node('label',null,'mb401-field');
   nw.append(node('span',null,null,'칩 이름'));
   nameInput=node('input',null,'mb401-input');
   nameInput.type='text';nameInput.value=spec.name||'';nameInput.maxLength=28;
   nw.append(nameInput);ui.content.append(nw);
  }

  const sectionModels=spec.sections.map(s=>({
   key:s.key,
   label:s.label,
   original:s.text||'',items:parseWeightedTags(s.text||'')
  }));

  let genParamGetter=null,genParamInitialKey='';
  if(spec.kind==='style'){
   const gpInit=spec.genParams&&typeof spec.genParams==='object'?spec.genParams:null;
   const gpCard=node('section',null,'mb401-ed-card mb52024-ed-params');
   const gpHead=node('div',null,'mb401-ed-head');
   const gpToggleLbl=node('label',null,'mb52024-gp-toggle');
   const gpChk=node('input',null,'mb52024-gp-chk');gpChk.type='checkbox';gpChk.checked=Boolean(gpInit);
   gpToggleLbl.append(gpChk,node('span',null,null,'생성 설정 저장 (Steps · CFG · Rescale)'));
   const gpApplyNow=button('지금 적용',()=>{
    const cur=genParamGetter?.();
    if(!cur||!Object.keys(cur).length){window.rdToast?.('적용할 Steps/CFG/Rescale 값을 입력해 주세요','warn');return;}
    const patch={};
    if(cur.steps!==undefined)patch.steps=cur.steps;
    if(cur.cfg!==undefined)patch.scale=cur.cfg;
    if(cur.rescale!==undefined)patch.rescale=cur.rescale;
    const res=window.rdNai?.applyInspectParams?.(patch);
    if(patch.steps>28)window.rdToast?.('Opus 무료 한도(28스텝) 초과 설정(S'+patch.steps+')을 직접 적용했어요','warn');
    else if(res?.applied?.length)window.rdToast?.('생성 설정 적용: '+res.applied.join(' · '),'ok');
   });
   gpApplyNow.className='mb401-mini-btn';
   gpHead.append(gpToggleLbl,gpApplyNow);
   const gpGrid=node('div',null,'mb52024-gp-grid');
   const mkNum=(lbl,ph,min,max,step,val)=>{
    const w=node('label',null,'mb52024-gp-field');
    w.append(node('span',null,null,lbl));
    const inp=node('input',null,'mb401-input mb52024-gp-inp');
    inp.type='number';inp.min=String(min);inp.max=String(max);inp.step=String(step);inp.placeholder=ph;
    if(val!==undefined&&val!==null&&val!=='')inp.value=String(val);
    w.append(inp);
    return {w,inp};
   };
   const fSteps=mkNum('Steps','1~50',1,50,1,gpInit?.steps);
   const fCfg=mkNum('CFG','0~10',0,10,0.1,gpInit?.cfg);
   const fRescale=mkNum('Rescale','0~1',0,1,0.02,gpInit?.rescale);
   gpGrid.append(fSteps.w,fCfg.w,fRescale.w);
   const gpHint=node('p',null,'mb52024-gp-hint','자동 덮어쓰기 안 함 · 화풍 카드 배지를 눌러 직접 적용 (Opus 무료 28스텝 보호)');
   const syncGpVis=()=>{gpGrid.hidden=!gpChk.checked;gpApplyNow.hidden=!gpChk.checked;gpHint.hidden=!gpChk.checked;};
   gpChk.addEventListener('change',syncGpVis);
   syncGpVis();
   genParamGetter=()=>{
    if(!gpChk.checked)return null;
    const out={};
    const st=parseFloat(fSteps.inp.value),cf=parseFloat(fCfg.inp.value),rs=parseFloat(fRescale.inp.value);
    if(Number.isFinite(st)&&st>=1&&st<=50)out.steps=Math.round(st);
    if(Number.isFinite(cf)&&cf>=0&&cf<=10)out.cfg=Math.round(cf*10)/10;
    if(Number.isFinite(rs)&&rs>=0&&rs<=1)out.rescale=Math.round(rs*100)/100;
    return Object.keys(out).length?out:null;
   };
   genParamInitialKey=JSON.stringify(genParamGetter());
   gpCard.append(gpHead,gpGrid,gpHint);
   ui.content.append(gpCard);
  }

  const bodyHost=node('div',null,'mb401-ed-sections');
  ui.content.append(bodyHost);

  const paintSections=()=>{
   bodyHost.replaceChildren();
   for(const sec of sectionModels){
    const card=node('section',null,'mb401-ed-card');
    const head=node('div',null,'mb401-ed-head');
    const titleEl=node('h3',null,'mb401-ed-title',sec.label+' ('+sec.items.length+')');
    head.append(titleEl);
    const cpBtn=button('복사',()=>{
     const str=serializeWeightedTags(sec.items);
     if(!str){window.rdToast?.('복사할 태그가 없어요','warn');return;}
     navigator.clipboard?.writeText(str).then(()=>window.rdToast?.('태그를 복사했어요','ok')).catch(()=>window.rdToast?.('복사에 실패했어요','warn'));
    });
    cpBtn.className='mb401-mini-btn';
    head.append(cpBtn);
    card.append(head);

    const listEl=node('div',null,'mb401-tag-list');
    const paintList=()=>{
     titleEl.textContent=sec.label+' ('+sec.items.length+')';
     listEl.replaceChildren();
     if(!sec.items.length){
      listEl.append(node('p',null,'mb401-empty','등록된 태그가 없어요. 아래에서 도감 검색으로 추가해 보세요.'));
      return;
     }
     sec.items.forEach((item,idx)=>{
      const row=node('div',null,'mb401-tag-row');
      const info=node('div',null,'mb401-tag-info');
      info.setAttribute('role','button');
      info.tabIndex=0;
      info.title='탭하여 태그 이름 수정';
      const renderInfo=()=>{
       info.replaceChildren();
       const meta=lookupMeta(item.tag);
       const disp=formatTagRowDisplay(item,meta);
       info.append(node('strong',null,'mb401-tag-en',disp.primary));
       if(disp.sub)info.append(node('small',null,'mb401-tag-ko',disp.sub));
       else if(!state.loaded){
        const hint=node('small',null,'mb401-tag-ko','도감 뜻 불러오는 중…');
        info.append(hint);
        loadCodex().then(()=>{
         if(!hint.isConnected)return;
         const sub=formatTagRowDisplay(item,lookupMeta(item.tag)).sub;
         if(sub)hint.textContent=sub;
         else hint.remove();
        });
       }
      };
      const startInlineEdit=()=>{
       if(info.querySelector('.mb401-tag-edit-inp'))return;
       const curClean=String(item.tag||'').replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::+\s*/,'').replace(/^:+\s*/,'').replace(/,?\s*::+$/,'').trim();
       const ed=node('input',null,'mb401-tag-edit-inp');
       ed.type='text';
       ed.value=curClean;
       ed.setAttribute('aria-label','태그 이름 수정');
       let done=false;
       const finish=(save)=>{
        if(done)return;done=true;
        if(save){
         const cleaned=ed.value.trim().replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::+\s*/,'').replace(/^:+\s*/,'').replace(/,?\s*::+$/,'').trim();
         if(cleaned){
          item.tag=cleaned;
          dec.setAttribute('aria-label',cleaned+' 가중치 줄이기');
          val.setAttribute('aria-label',cleaned+' 가중치 초기화');
          inc.setAttribute('aria-label',cleaned+' 가중치 올리기');
          del.setAttribute('aria-label',cleaned+' 삭제');
         }
        }
        renderInfo();
       };
       ed.addEventListener('keydown',ev=>{
        if(ev.key==='Enter'){ev.preventDefault();finish(true);}
        else if(ev.key==='Escape'){ev.preventDefault();finish(false);}
       });
       ed.addEventListener('blur',()=>finish(true));
       info.replaceChildren(ed);
       ed.focus();
       ed.select();
      };
      info.addEventListener('click',startInlineEdit);
      info.addEventListener('keydown',ev=>{
       if(ev.target!==info)return;
       if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();startInlineEdit();}
      });
      renderInfo();

      const ctrl=node('div',null,'mb401-wt-ctrl');
      const dec=button('−',()=>{
       updateWeight(item,stepWeight(item,-0.05),info,val);
      });
      dec.className='mb401-wt-btn';dec.setAttribute('aria-label',item.tag+' 가중치 줄이기');
      const val=button(item.weight.toFixed(2),()=>{
       updateWeight(item,1,info,val);
      });
      val.className='mb401-wt-val'+(Math.abs(item.weight-1)>=0.005?' is-weighted':'');
      val.setAttribute('aria-label',item.tag+' 가중치 초기화');
      const inc=button('+',()=>{
       updateWeight(item,stepWeight(item,0.05),info,val);
      });
      inc.className='mb401-wt-btn';inc.setAttribute('aria-label',item.tag+' 가중치 올리기');
      const del=button('×',()=>{
       sec.items.splice(idx,1);paintList();
      });
      del.className='mb401-wt-del';del.setAttribute('aria-label',item.tag+' 삭제');
      ctrl.append(dec,val,inc,del);
      row.append(info,ctrl);
      listEl.append(row);
     });
    };
    paintList();
    card.append(listEl);

    /* Inline Codex search + manual tag add */
    const addBox=node('div',null,'mb401-add-box');
    const searchRow=node('div',null,'mb401-add-row');
    const inp=node('input',null,'mb401-input');
    inp.type='search';inp.placeholder='도감 검색(한글/영문) 또는 태그 직접 입력';
    inp.setAttribute('aria-label',sec.label+' 태그 검색 및 추가');
    const directBtn=button('+ 추가',()=>{
     const raw=inp.value.trim();
     if(!raw)return;
     let added=0,skipped=0;
     for(const p of parseWeightedTags(raw)){
      if(hasDuplicateTag(sec.items,p)){skipped++;continue;}
      sec.items.push(p);added++;
     }
     inp.value='';sug.replaceChildren();
     if(added)paintList();
     if(skipped&&!added)window.rdToast?.('이미 포함된 태그예요','warn');
    });
    directBtn.className='mb401-mini-btn mb401-primary';
    searchRow.append(inp,directBtn);
    const sug=node('div',null,'mb401-sug-list');
    addBox.append(searchRow,sug);

    let waiting=false;
    const addSuggested=(tag,row=null)=>{
     const cand={tag,weight:1};
     if(hasDuplicateTag(sec.items,cand))return;
     sec.items.push(cand);
     inp.value='';sug.replaceChildren();
     paintList();
     if(Array.isArray(row?.[9])&&row[9].length)window.rdToast?.('추천 선행 의상: '+row[9].map(dispTag).join(', '));
    };
    let chipSearchCtrl=null;
    const renderSug=(ep=chipSearchCtrl?.getEpoch?.()||0)=>{
     sug.replaceChildren();
     const q=inp.value.trim();
     if(!q){chipSearchCtrl?.markFresh?.();return;}
     if(!state.loaded){
      if(state.error){
       renderCodexOfflineBox(sug,()=>{if(inp.isConnected&&ui.d.open)renderSug();},{compact:true});
       return;
      }
      sug.append(node('p',null,'mb401-empty','도감 로딩 중… (직접 추가는 바로 가능해요)'));
      if(!waiting){
       waiting=true;
       loadCodex().then(()=>{
        waiting=false;
        if(!inp.isConnected||!ui.d.open||!inp.value.trim())return;
        renderSug();
       });
      }
      return;
     }
     if(isCodexIndexing()){
      const idxNote=node('p',null,'mb5103-idx-hint','정확 검색 준비됨 · 확장 인덱스 준비 중');
      sug.append(idxNote);
     }
     const res=searchCodexSmart(q);
     appendQueryCompletions(sug,inp,res);
     const rows=new Map();
     for(const row of res.rows){
      const tag=row[10]||dispTag(row[0]),key=normKey(tag);
      if(!rows.has(key))rows.set(key,{tag,row});
      if(rows.size>=8)break;
     }
     const activeTags=sec.items.map(x=>x.tag);
     const related=res.relatedSeeds.length?getRelatedTagsFor(res.relatedSeeds.map(tag=>({tag})),5,{tabId:'all',fromSearch:true,activeTags,excludeTags:[...rows.values()].map(x=>x.tag)}):[];
     if(related.length){
      const rail=node('div',null,'mb560-recommend mb596-editor-rel');
      rail.append(node('strong',null,'','연관 태그'));
      for(const item of related){
       if(hasDuplicateTag(sec.items,{tag:item.tag,weight:1}))continue;
       const rb=button('',()=>{if(rb.closest('[data-stale="1"]')||(chipSearchCtrl&&!chipSearchCtrl.isFresh(rb.dataset.qEpoch,rb.dataset.qStr)))return;addSuggested(item.tag);});
       rb.dataset.qEpoch=String(ep);rb.dataset.qStr=q;
       rail.append(paintSearchPill(rb,searchChipName(item.tag,item.ko),item.tag));
      }
      if(rail.childElementCount>1)sug.append(rail);
     }
     if(!rows.size){
      for(const tag of res.synth||res.extracted){
       const row=smartByTag.get(mb560Query.fold(tag))?.r;
       if(row)rows.set(normKey(tag),{tag,row});
      }
     }
     if(!rows.size){
      if(!sug.childElementCount)sug.append(node('p',null,'mb401-empty','도감에 일치하는 태그가 없어요. [+ 추가]로 직접 넣을 수 있어요.'));
      return;
     }
     for(const {tag,row} of rows.values()){
      const sb=button('',()=>{if(sb.closest('[data-stale="1"]')||(chipSearchCtrl&&!chipSearchCtrl.isFresh(sb.dataset.qEpoch,sb.dataset.qStr)))return;addSuggested(tag,row);});
      sb.className='mb401-sug-item';sb.dataset.tag=tag;sb.dataset.qEpoch=String(ep);sb.dataset.qStr=q;
      const added=hasDuplicateTag(sec.items,{tag,weight:1});
      sb.disabled=added;
      const top=node('span',null,'mb401-sug-top');
      const ko=getKoForTag(tag,row[6])||cleanKoTokens(row[6],tag)[0];
      top.append(node('strong',null,null,searchChipName(tag,ko)));
      if(added)top.append(node('em',null,'mb401-badge','이미 포함'));
      else if(row[10])top.append(node('em',null,'mb401-badge','V5 치환'));
      else if(row[1]===9)top.append(node('em',null,'mb401-badge','V5 전용'));
      sb.append(top,node('small',null,'mb401-sug-desc',tag));
      sug.append(sb);
     }
    };
    chipSearchCtrl=bindLiveTagSearch(inp,renderSug,(_ep,q)=>{
     handleSearchEnter(sug,q,t=>smartByTag.get(mb560Query.fold(t))?.r);
    },()=>{if(!inp.value.trim())sug.replaceChildren();},75,{staleTargets:[sug],listEl:sug});
    card.append(addBox);
    bodyHost.append(card);
   }
  };

  paintSections();
  const onStageUpdate=()=>{
   if(!ui.d.open)return;
   for(const inpEl of ui.d.querySelectorAll('input[type="search"]')){
    if(inpEl.value.trim())inpEl.dispatchEvent(new Event('input',{bubbles:true}));
   }
  };
  window.addEventListener('mb5103-codex-stage',onStageUpdate);
  ui.onCleanup?.(()=>window.removeEventListener('mb5103-codex-stage',onStageUpdate));
  requestAnimationFrame(()=>window.__rdSyncKeyboard?.());
  if(!state.loaded)loadCodex();

  let backHandled=false;
  const finishBack=()=>{
   if(backHandled||!onBack)return;
   backHandled=true;
   queueMicrotask(()=>onBack());
  };
  if(onBack)ui.d.addEventListener('close',()=>{finishBack();},{once:true});

  const foot=node('div',null,'mb401-ed-foot');
  const saveBtn=button('저장 및 적용',()=>{
   const nextMap={};
   let changed=Boolean(nameInput&&nameInput.value.trim()!==spec.name);
   for(const s of sectionModels){
    const value=serializeWeightedTags(s.items);
    if(value===s.original.trim())nextMap[s.key]=s.original;
    else{nextMap[s.key]=value;changed=true;}
   }
   const nextGp=genParamGetter?genParamGetter():undefined;
   if(genParamGetter&&JSON.stringify(nextGp)!==genParamInitialKey)changed=true;
   if(changed&&spec.onSave?.(nextMap,nameInput?nameInput.value:'',nextGp)===false)return;
   ui.d.close();
   onDone?.();
   finishBack();
  });
  saveBtn.className='mb401-btn mb401-primary';
  foot.append(saveBtn);

  if(spec.onReset){
   const resetBtn=button('기본값 복원',()=>{
    if(spec.onReset()===false)return;
    ui.d.close();
    onDone?.();
    finishBack();
   });
   resetBtn.className='mb401-btn';
   foot.append(resetBtn);
  }
  const bucket=spec.isDefault&&({pose:'poses',shot:'shots',refine:'refine',refineTag:'refine'})[spec.kind];
  if(bucket&&spec.id&&!spec.onDelete)spec.onDelete=()=>hideBuiltin(bucket,spec.id,spec.hiddenIds);
  if(spec.onDelete){
   const delBtn=button('칩 삭제',async()=>{
    if(!ui.d.open)return;
    if(!await rdConfirm({title:'칩 삭제',body:'"'+spec.name+'" 칩을 삭제할까요?',confirmText:'삭제',danger:true}))return;
    if(spec.onDelete()===false)return;
    ui.d.close();
    onDone?.();
    finishBack();
   });
   delBtn.className='mb401-btn mb401-danger';
   foot.append(delBtn);
  }
  if(onBack){
   const backBtn=button('도감으로',()=>{ui.d.close();finishBack();});
   backBtn.className='mb401-btn';
   foot.append(backBtn);
  }
  ui.content.append(foot);
  ui.show();
 }

 /* ---- New Chip Creator Modal (Custom Chip or New Style Chip) ---- */

 const PROMPT_GUIDE_DEF={
  light:{
   title:'조명 만들기 가이드',
   sub:'광량 · 방향 · 색온도 · 대비를 패싯별로 조합해 나만의 조명 칩을 만들어요.',
   steps:[
    {k:'1. 광량 · 시간대',multi:false,items:[
     {l:'밝은 자연광',t:'sunlight, natural light'},
     {l:'노을 · 골든아워',t:'sunset, golden hour'},
     {l:'어두운 저조도',t:'dim lighting, dark'},
     {l:'밤 · 어둠',t:'night, dark'},
     {l:'강한 역광 실루엣',t:'backlighting, silhouette'}
    ]},
    {k:'2. 빛 방향 · 형태',multi:true,items:[
     {l:'창가 빛',t:'window lighting'},
     {l:'림 라이트 (윤곽광)',t:'rim lighting'},
     {l:'빛줄기 (갓레이)',t:'volumetric lighting, light rays'},
     {l:'스포트라이트',t:'spotlight'},
     {l:'위에서 내리는 빛',t:'top-down lighting'},
     {l:'측면광',t:'side lighting'}
    ]},
    {k:'3. 색온도 · 광원',multi:true,items:[
     {l:'따뜻한 빛',t:'warm lighting'},
     {l:'차가운 푸른 빛',t:'cool lighting, blue hour'},
     {l:'달빛',t:'moonlight'},
     {l:'촛불 · 간접등',t:'candlelight'},
     {l:'네온 광원',t:'neon lights'},
     {l:'형광등',t:'fluorescent lighting'}
    ]},
    {k:'4. 그림자 · 분위기',multi:true,items:[
     {l:'부드러운 빛',t:'soft lighting'},
     {l:'강한 명암 대비',t:'dramatic shadows, chiaroscuro'},
     {l:'렌즈 플레어',t:'lens flare'},
     {l:'은은한 글로우',t:'glowing'}
    ]}
   ]
  },
  env:{
   title:'배경 만들기 가이드',
   sub:'공간 · 가구 · 날씨 · 배경 밀도를 순서대로 골라 나만의 장소 칩을 만들어요.',
   steps:[
    {k:'1. 공간 종류',multi:false,items:[
     {l:'침실',t:'bedroom'},
     {l:'호텔 룸',t:'hotel room'},
     {l:'욕실 · 샤워실',t:'bathroom'},
     {l:'온천 · 노천탕',t:'onsen, hot spring'},
     {l:'교실',t:'classroom'},
     {l:'거실',t:'living room'},
     {l:'사무실',t:'office'},
     {l:'차량 내부',t:'car interior'},
     {l:'밤거리 · 골목',t:'alley, street'},
     {l:'해변 · 바닷가',t:'beach, ocean'},
     {l:'숲 · 공원',t:'forest'},
     {l:'심플 단색 배경',t:'simple background'}
    ]},
    {k:'2. 핵심 가구 · 소품',multi:true,items:[
     {l:'침대 · 시트',t:'bed, bed sheet, pillow'},
     {l:'소파',t:'couch'},
     {l:'책상 · 테이블',t:'desk'},
     {l:'창가 · 커튼',t:'window, curtains'},
     {l:'거울',t:'mirror'},
     {l:'타일 벽',t:'tiled wall'},
     {l:'욕조 · 물',t:'bathtub, water'},
     {l:'벽 · 문',t:'against wall, door'}
    ]},
    {k:'3. 시간 · 날씨',multi:false,items:[
     {l:'낮',t:'day'},
     {l:'석양',t:'sunset'},
     {l:'밤',t:'night'},
     {l:'비 오는 날',t:'rain, wet'},
     {l:'눈 오는 날',t:'snow'},
     {l:'안개 · 수증기',t:'steam, mist'}
    ]},
    {k:'4. 실내외 · 배경 밀도',multi:true,items:[
     {l:'실내',t:'indoors'},
     {l:'실외',t:'outdoors'},
     {l:'정교한 배경',t:'detailed background'},
     {l:'흐린 배경',t:'blurry background'},
     {l:'어두운 배경',t:'dark background'},
     {l:'단색 배경',t:'solid background'}
    ]}
   ]
  }
 };
  /* v5.0 Step 2-4: Zero-result 1-tap filter reset CTA */
  function appendFilterResetCta(host, label, onReset) {
   if (!host || typeof onReset !== 'function') return null;
   const wrap = node('div', null, 'mb500-empty-wrap');
   wrap.setAttribute('data-nai-ephemeral', '');
   const btn = button(label || '필터·검색 모두 해제', () => {
    onReset();
    window.rdToast?.('필터와 검색어를 초기화했어요', 'ok');
   });
   btn.className = 'mb401-btn mb401-primary mb500-empty-reset';
   wrap.append(btn);
   host.append(wrap);
   return btn;
  }
 function openPromptGuideModal(mode,anchor,onDone,onBack){
  if(mode!=='light'&&mode!=='env')return;
  const existingCodex=document.querySelector('dialog.mb401-codex-dialog[open]');
  if(existingCodex)existingCodex.close();
  const catMode=mode;
  const def=PROMPT_GUIDE_DEF[catMode];
  const ui=mb313Dialog(def.title,anchor);if(!ui)return;
  ui.d.classList.add('mb401-ed-dialog','mb408-guide-dialog');
  let backHandled=false,skipCloseBack=false;
  const finishBack=()=>{
   if(backHandled||!onBack)return;
   backHandled=true;
   queueMicrotask(()=>onBack());
  };
  if(onBack)ui.d.addEventListener('close',()=>{if(!skipCloseBack)finishBack();},{once:true});

  const sub=node('p',null,'mb401-ed-sub',def.sub);

  const picks=def.steps.map(()=>[]),weightMap=new Map(),removedBaseTags=new Set();
  let extraTags=[];
  const nameWrap=node('label',null,'mb401-field');
  nameWrap.append(node('span',null,null,'칩 이름'));
  const nameInp=node('input',null,'mb401-input');
  nameInp.type='text';nameInp.maxLength=28;
  nameInp.placeholder=catMode==='light'?'예: 노을 창가 역광':'예: 비 오는 호텔 창가';
  nameWrap.append(nameInp);
  let manualName=false;
  nameInp.addEventListener('input',()=>{manualName=Boolean(nameInp.value.trim());});

  const stepsHost=node('div',null,'mb408-steps');
  const inlineCard=node('section',null,'mb401-ed-card');
  const inlineTitle=node('h3',null,'mb401-ed-title','조합된 NAI V5 태그 (0)');
  const inlineList=node('div',null,'mb401-tag-list mb417-inline-tags');
  const addRow=node('div',null,'mb401-add-row');
  const addInp=node('input',null,'mb401-input');
  addInp.type='search';addInp.placeholder='태그 직접 추가 (예: skin indentation)';
  const addBtn=button('+ 추가',()=>{
   const raw=addInp.value.trim();if(!raw)return;
   for(const p of parseWeightedTags(raw)){
    const k=p.tag.toLowerCase();
    removedBaseTags.delete(k);
    if(!extraTags.some(x=>x.tag.toLowerCase()===k))extraTags.push(p);
    if(Math.abs(p.weight-1)>=0.005)weightMap.set(k,p.weight);
   }
   addInp.value='';
   syncPreview();
  });
  addBtn.className='mb401-mini-btn mb401-primary';
  addInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();addBtn.click();}});
  addRow.append(addInp,addBtn);
  inlineCard.append(inlineTitle,inlineList,addRow);

  const getWeightedItems=()=>{
   const rawStr=picks.flat().map(it=>it.t).join(', ');
   const seen=new Set(),out=[];
   for(const p of parseWeightedTags(rawStr)){
    const k=p.tag.toLowerCase();
    if(removedBaseTags.has(k)||seen.has(k))continue;
    seen.add(k);
    const w=weightMap.has(k)?weightMap.get(k):p.weight;
    out.push({tag:p.tag,weight:w,originalWeight:p.originalWeight??p.weight,dotClose:Boolean(p.dotClose),isExtra:false});
   }
   for(const p of extraTags){
    const k=p.tag.toLowerCase();
    if(seen.has(k))continue;
    seen.add(k);
    const w=weightMap.has(k)?weightMap.get(k):p.weight;
    out.push({tag:p.tag,weight:w,originalWeight:p.originalWeight??p.weight,dotClose:Boolean(p.dotClose),isExtra:true});
   }
   return out;
  };

  const syncPreview=()=>{
   const items=getWeightedItems();
   inlineTitle.textContent='조합된 NAI V5 태그 ('+items.length+')';
   inlineList.replaceChildren();
   if(!items.length){
    inlineList.append(node('p',null,'mb401-empty','위 단계에서 칩을 누르면 태그가 여기 모여 가중치를 바로 조절할 수 있어요.'));
   }else{
    for(const it of items){
     const k=it.tag.toLowerCase();
     const row=node('div',null,'mb401-tag-row');
     const info=node('div',null,'mb401-tag-info');
     const disp=formatTagRowDisplay(it,lookupMeta(it.tag));
     info.append(node('strong',null,'mb401-tag-en',disp.primary));
     if(disp.sub)info.append(node('small',null,'mb401-tag-ko',disp.sub));
     const ctrl=node('div',null,'mb401-wt-ctrl');
     const dec=button('−',()=>{const nw=stepWeight(it,-0.05);weightMap.set(k,nw);updateWeight(it,nw,info,val);});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{weightMap.set(k,1);updateWeight(it,1,info,val);});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{const nw=stepWeight(it,0.05);weightMap.set(k,nw);updateWeight(it,nw,info,val);});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{
      if(it.isExtra)extraTags=extraTags.filter(x=>x.tag.toLowerCase()!==k);
      else removedBaseTags.add(k);
      syncPreview();
     });
     del.className='mb401-wt-del';
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     inlineList.append(row);
    }
   }
   const autoName=picks.flat().map(x=>x.l).slice(0,2).join(' · ');
   if(!manualName)nameInp.value=autoName.slice(0,28);
  };

   def.steps.forEach((step,si)=>{
    const sec=node('section',null,'mb408-step');
    const head=node('div',null,'mb408-step-head');
    head.append(node('strong',null,null,step.k),node('span',null,'mb408-step-hint',step.multi?'복수 선택':'1개 선택'));
    const grid=node('div',null,'mb408-chip-grid');
    for(const item of step.items){
     const b=button('',()=>{
      const arr=picks[si];
      const idx=arr.indexOf(item);
      if(step.multi){if(idx>=0)arr.splice(idx,1);else arr.push(item);}
      else{if(idx>=0)arr.length=0;else{arr.length=0;arr.push(item);}}
      for(const ch of grid.children){const act=arr.includes(ch._item);ch.classList.toggle('active',act);ch.setAttribute('aria-pressed',String(act));}
      removedBaseTags.clear();
      syncPreview();
     });
     b._item=item;
     b.className='mb408-gchip';
     b.setAttribute('aria-pressed','false');
     b.append(node('span',null,'mb408-glbl',item.l),node('span',null,'mb408-gtag',item.t));
     grid.append(b);
    }
    sec.append(head,grid);
    stepsHost.append(sec);
   });
   syncPreview();

  const foot=node('div',null,'mb401-ed-foot');
  const saveLbl=catMode==='light'?'조명 프리셋으로 저장·켜기':'배경 프리셋으로 저장·켜기';
  const saveBtn=button(saveLbl,()=>{
   const items=getWeightedItems();
   const tagStr=serializeWeightedTags(items);
   if(!tagStr){window.rdToast?.('최소 1개 이상 선택하거나 태그를 추가해 주세요','warn');return;}
   const autoName=picks.flat().map(x=>x.l).slice(0,2).join(' · ');
   const defName=catMode==='light'?'내 조명':'내 배경';
   const name=(nameInp.value.trim()||autoName||defName).slice(0,28);
   const list=listCustomChips();
   const idGen=window.rdSceneEngine?.createDeterministicIdGen?.(list.length);
   let id=idGen?idGen('mb420_'+catMode,name+':1:1'):('mb420_'+catMode+'_'+Date.now().toString(36));
   while(list.some(x=>x.id===id))id+='_';
    list.push({id,name,cat:catMode,tags:tagStr,neg:''});
    if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,list))return;
    state.activeCustom.add(id);
    saveActiveCustom();
    window._mb409RefreshRefineCustom?.();
    window.generate?.();
    window.rdToast?.('"'+name+'" '+(catMode==='light'?'조명':'배경')+' 칩을 저장하고 켰어요','ok');
   skipCloseBack=Boolean(onDone);
   ui.d.close();
   if(onDone)onDone();
   else finishBack();
  });
  saveBtn.className='mb401-btn mb401-primary';
  foot.append(saveBtn);
  if(onBack){
   const b=button('도감으로',()=>{ui.d.close();finishBack();});
   b.className='mb401-btn';foot.append(b);
  }
  ui.content.append(sub,stepsHost,nameWrap,inlineCard,foot);
  ui.show();
 }
 const REFINE_BROWSE={
  appearance:{cats:['appearance','creature'],subs:[]},
  cloth:{cats:['clothing','equipment'],subs:[]},
  expr:{cats:['appearance'],subs:['expression','eyes','physiological']},
  action:{cats:['pose'],subs:['gesture','interaction','kinetic','combat']},
  camFx:{cats:['nai_v5'],subs:['layout','camera','style']},
  light:{cats:['scenery'],subs:['shading','atmosphere']},
  env:{cats:['scenery'],subs:['setting','props','era']},
  fx:{cats:['other','nai_v5'],subs:['physiological','atmosphere','kinetic']}
 };
 const REFINE_CODEX_CAT={appearance:'appearance',cloth:'clothing',expr:'appearance',action:'pose',camFx:'all',light:'scenery',env:'scenery',fx:'other'};
 const REFINE_QUICK_TAGS={
  appearance:['long hair','short hair','blue eyes'],cloth:['jacket','dress','white shirt','skirt'],
  expr:['blush','ahegao','half-closed eyes','tears','open mouth','looking at viewer','saliva','heavy breathing','flustered','smile','smug','biting own lip'],
  action:['hands up','reaching towards viewer','arched back','grabbing own breast','holding hands','covering face','kneeling','sitting','leaning forward','legs up'],
  camFx:['depth of field','blurry background','bokeh','dutch angle','cinematic composition','foreshortening','film grain','lens flare','chromatic aberration','motion lines'],
  light:['backlighting','rim light','sunlight','volumetric lighting','dramatic shadows','neon lights','warm lighting','moonlight','dimly lit','soft lighting'],
  env:['indoors','bedroom','hotel room','bathroom','classroom','night sky','cityscape','rain','window','bed','dark background'],
  fx:['sweat','sweatdrop','steam','water droplets','glowing','sparkles','petals','raindrops','wet','glossy skin','heart','cum']
 };
 const REFINE_UC_COMMON=['lowres','bad anatomy','bad hands','blurry','extra digits','text','watermark','3d','worst quality','jpeg artifacts'];
 const REFINE_UC_BY_CAT={
  expr:['closed eyes','expressionless','blank eyes','asymmetric eyes'],
  action:['stiff pose','extra arms','missing fingers','fused fingers'],
  camFx:['motion blur','chromatic aberration','lens flare','cropped'],
  light:['overexposed','underexposed','harsh shadows','flat lighting'],
  env:['simple background','white background','cluttered background','crowd'],
  fx:['sweat','cum','tears','saliva','blood','censored']
 };

 function openNewChipModal(anchor,preset={},onDone,onBack){
  const existingCodex=document.querySelector('dialog.mb401-codex-dialog[open]');
  if(existingCodex)existingCodex.close();
  const ui=mb313Dialog('새 세부 태그 칩 추가',anchor);
  if(!ui)return;
  ui.d.classList.add('mb401-ed-dialog');
  let backHandled=false,skipCloseBack=false;
  const finishBack=()=>{
   if(backHandled||!onBack)return;
   backHandled=true;
   queueMicrotask(()=>onBack());
  };
  if(onBack)ui.d.addEventListener('close',()=>{if(!skipCloseBack)finishBack();},{once:true});

  const REFINE_SUBS=[['appearance','인물'],['cloth','의상'],['expr','표정'],['action','동작'],['camFx','카메라'],['light','조명'],['env','장소'],['fx','효과']];
  let selRefineCat=REFINE_TAG_CATS.has(preset.cat)?preset.cat:(REFINE_TAG_CATS.has(lastCodexRefineSub)?lastCodexRefineSub:'expr');

  const refSubRow=node('div',null,'mb401-cats');
  refSubRow.setAttribute('role','group');refSubRow.setAttribute('aria-label','세부 태그 탭 선택');
  for(const [rk,rl] of REFINE_SUBS){
   const rb=button(rl,()=>{
    selRefineCat=rk;
    for(const ch of refSubRow.children)ch.setAttribute('aria-pressed',String(ch.dataset.rc===selRefineCat));
    paintRecTags();
    resetBrowse();
    paintUcRecs();
    if(inp.value.trim())renderSug();
   });
   rb.dataset.rc=rk;rb.className='mb401-cat-chip';
   rb.setAttribute('aria-pressed',String(rk===selRefineCat));
   refSubRow.append(rb);
  }
  ui.content.append(refSubRow);

  const nameField=node('label',null,'mb401-field');
  nameField.append(node('span',null,null,'칩 이름'));
  const nameInput=node('input',null,'mb401-input');
  nameInput.type='text';nameInput.placeholder='예: 몽환 홍조, 땀 맺힌 피부, 필름 그레인';nameInput.maxLength=28;
  nameInput.value=preset.name||'';
  nameField.append(nameInput);
  ui.content.append(nameField);

  const items=parseWeightedTags(preset.tags||'');
  const tagCard=node('section',null,'mb401-ed-card');
  const tagTitle=node('h3',null,'mb401-ed-title','포함할 태그');
  const listEl=node('div',null,'mb401-tag-list');
  const recWrap=node('div',null,'mb417-rec-wrap');

  const paintRecTags=()=>{
   recWrap.replaceChildren();
   const catName=(REFINE_SUBS.find(([k])=>k===selRefineCat)||['','세부 태그'])[1];
   recWrap.append(node('div',null,'mb417-rec-title',catName+' 추천 태그 · 탭하여 추가/해제'));
   const row=node('div',null,'mb417-rec-row');
   const seen=new Set();
   const pool=[];
   const pushTag=t=>{
    const clean=String(t||'').trim();
    const nk=normKey(clean);
    if(!clean||seen.has(nk))return;
    seen.add(nk);pool.push(clean);
   };
   for(const t of (REFINE_QUICK_TAGS[selRefineCat]||[]))pushTag(t);
   for(const it of (REFINE_TAG_CATALOG[selRefineCat]||[]).slice(0,8)){
    for(const p of parseWeightedTags(it.tags||''))pushTag(p.tag);
   }
   for(const tag of pool.slice(0,18)){
    const active=hasDuplicateTag(items,{tag,weight:1});
    const m=lookupMeta(tag);
    const koName=getKoForTag(tag)||(m?.desc?String(m.desc).split(/[,.(]/)[0].trim():'');
    const lbl=/[가-힣]/.test(koName)?(koName+' · '+tag):tag;
    const cb=button(lbl,()=>{
     const idx=items.findIndex(x=>normKey(x.tag)===normKey(tag));
     if(idx>=0)items.splice(idx,1);
     else items.push({tag,weight:1});
     paintItems();
    });
    cb.className='mb417-rec-chip';
    cb.setAttribute('aria-pressed',String(active));
    row.append(cb);
   }
   recWrap.append(row);
  };

  const paintItems=()=>{
   tagTitle.textContent='포함할 태그 ('+items.length+')';
   listEl.replaceChildren();
   if(!items.length){
    listEl.append(node('p',null,'mb401-empty','아래 추천 태그를 탭하거나 도감 검색으로 추가해 보세요.'));
   }else{
    items.forEach((it,idx)=>{
     const row=node('div',null,'mb401-tag-row');
     const info=node('div',null,'mb401-tag-info');
     const disp=formatTagRowDisplay(it,lookupMeta(it.tag));
     info.append(node('strong',null,'mb401-tag-en',disp.primary));
     if(disp.sub)info.append(node('small',null,'mb401-tag-ko',disp.sub));
     const ctrl=node('div',null,'mb401-wt-ctrl');
     const dec=button('−',()=>{updateWeight(it,stepWeight(it,-0.05),info,val);});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{updateWeight(it,1,info,val);});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{updateWeight(it,stepWeight(it,0.05),info,val);});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{items.splice(idx,1);paintItems();});
     del.className='mb401-wt-del';
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     listEl.append(row);
    });
   }
   paintRecTags();
   for(const b of ui.content.querySelectorAll('.wave-results button[data-wave-tag]')){b.setAttribute('aria-pressed',String(hasDuplicateTag(items,{tag:b.dataset.waveTag,weight:1})));}
  };

  const addRow=node('div',null,'mb401-add-row');
  const inp=node('input',null,'mb401-input');
  inp.type='search';inp.placeholder='도감 검색(한글/영문) 또는 태그 직접 입력';
  const addBtn=button('+ 추가',()=>{
   const raw=inp.value.trim();if(!raw)return;
   let added=0,skipped=0;
   for(const p of parseWeightedTags(raw)){
    if(hasDuplicateTag(items,p)){skipped++;continue;}
    items.push(p);added++;
   }
   inp.value='';sug.replaceChildren();
   if(added)paintItems();
   if(skipped&&!added)window.rdToast?.('이미 포함된 태그예요','warn');
  });
  addBtn.className='mb401-mini-btn mb401-primary';
  addRow.append(inp,addBtn);
  const sug=node('div',null,'mb401-sug-list');
  let st=0;
  const renderSug=()=>{
   sug.replaceChildren();
   const q=inp.value.trim();if(!q)return;
   if(!state.loaded){
    sug.append(node('p',null,'mb401-empty','도감 로딩 중…'));
    loadCodex().then(()=>{if(inp.isConnected&&inp.value.trim()){if(state.loaded)renderSug();else sug.textContent='도감 연결 실패 · 직접 추가할 수 있어요.';}});
    return;
   }
   const prefCat=REFINE_CODEX_CAT[selRefineCat]||'all';
   const picked=[];
   const seenTag=new Set();
   if(prefCat!=='all'){
    for(const r of searchCodex(q,prefCat,5)){seenTag.add(r[0]);picked.push(r);}
   }
   for(const r of searchCodex(q,'all',8)){
    if(picked.length>=8)break;
    if(seenTag.has(r[0]))continue;
    seenTag.add(r[0]);picked.push(r);
   }
   for(const r of picked){
    const ft=r[10]?r[10]:dispTag(r[0]);
    const sb=button('',()=>{
     const cand={tag:ft,weight:1};
     if(hasDuplicateTag(items,cand)){window.rdToast?.('이미 포함된 태그예요','warn');return;}
     items.push(cand);inp.value='';sug.replaceChildren();paintItems();
    });
    sb.className='mb401-sug-item';
    sb.append(node('strong',null,null,ft));
    if(r[5])sb.append(node('small',null,'mb401-sug-desc',r[5]));
    sug.append(sb);
   }
  };
  inp.addEventListener('input',e=>{if(e.isComposing)return;clearTimeout(st);st=setTimeout(()=>{if(inp.isConnected)renderSug();},60);});
  inp.addEventListener('compositionend',()=>{clearTimeout(st);st=setTimeout(()=>{if(inp.isConnected)renderSug();},40);});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();addBtn.click();}});
  tagCard.append(tagTitle,listEl,addRow,sug,recWrap);
  ui.content.append(tagCard);
  const browse=node('section',null,'wave-browse');
  const total=node('strong',null,'wave-total','도감 불러오는 중…');
  const query=node('input',null,'mb401-input');
  query.type='search';query.placeholder='분류 내 한글·영문 검색';query.setAttribute('aria-label',query.placeholder);
  const results=node('div',null,'wave-results');
  const more=button('더 보기',()=>appendPage());
  more.className='mb401-btn wave-more';
  browse.append(total,query,results,more);ui.content.append(browse);
  let pool=[],matches=[],cursor=0,timer=0,composing=false;
  function appendPage(){
   const frag=document.createDocumentFragment();
   const end=Math.min(cursor+60,matches.length);
   while(cursor<end){
    const row=matches[cursor++];
    const tag=row[10]||dispTag(row[0]);
    const pick=button('',()=>{
     const item={tag,weight:1};
     if(hasDuplicateTag(items,item)){window.rdToast?.('이미 포함된 태그예요','warn');return;}
     items.push(item);paintItems();pick.setAttribute('aria-pressed','true');
    });
    pick.className='mb401-sug-item';
    pick.dataset.waveTag=tag;
    pick.append(node('strong',null,null,tag),node('small',null,'mb401-sug-desc',row[5]||row[6]||''));
    pick.setAttribute('aria-pressed',String(hasDuplicateTag(items,{tag,weight:1})));
    frag.append(pick);
   }
   results.append(frag);more.hidden=cursor>=matches.length;
  }
  function filterBrowse(){
   const tokens=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
   matches=tokens.length?pool.filter(r=>{
    const text=[r[0],r[5],r[6],r[7],r[10]].join(' ').toLowerCase().replaceAll('_',' ');
    return tokens.every(t=>text.includes(t.replaceAll('_',' ')));
   }):pool;
   total.textContent='이 분류 전체 '+pool.length.toLocaleString()+'개'+(tokens.length?' · 검색 '+matches.length.toLocaleString()+'개':'');
   cursor=0;results.replaceChildren();appendPage();
  }
  function resetBrowse(){
   clearTimeout(timer);query.value='';results.replaceChildren();more.hidden=true;
   if(!state.loaded){total.textContent=state.error||'도감 불러오는 중…';return;}
   const {cats,subs}=REFINE_BROWSE[selRefineCat];
   pool=state.rows.filter(r=>subs.length?subs.includes(r[3]):cats.includes(r[2])).sort((a,b)=>Number(b[4])-Number(a[4]));
   filterBrowse();
  }
  query.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer);});
  query.addEventListener('compositionend',()=>{composing=false;filterBrowse();});
  query.addEventListener('input',e=>{
   clearTimeout(timer);
   if(!composing&&!e.isComposing)timer=setTimeout(filterBrowse,75);
  });
  resetBrowse();
  if(!state.loaded)loadCodex().then(()=>{if(browse.isConnected)resetBrowse();});


  const negWrap=node('div',null,'mb401-field');
  negWrap.append(node('span',null,null,'UC · 네거티브 태그 (선택)'));
  const negInput=node('input',null,'mb401-input');
  negInput.type='text';negInput.placeholder='예: lowres, bad anatomy, 3d, blurry';
  negInput.value=preset.neg||'';
  negInput.setAttribute('aria-label','UC 네거티브 태그');
  const ucRecWrap=node('div',null,'mb417-rec-wrap');
  const parseUcList=()=>String(negInput.value||'').split(',').map(x=>x.trim()).filter(Boolean);
  const paintUcRecs=()=>{
   ucRecWrap.replaceChildren();
   ucRecWrap.append(node('div',null,'mb417-rec-title','추천 UC 태그 · 탭하여 추가/제거'));
   const row=node('div',null,'mb417-rec-row');
   const cur=parseUcList();
   const curSet=new Set(cur.map(normKey));
   const ucPool=[...(REFINE_UC_BY_CAT[selRefineCat]||[]),...REFINE_UC_COMMON];
   const seen=new Set();
   for(const u of ucPool){
    const nk=normKey(u);
    if(seen.has(nk))continue;
    seen.add(nk);
    const active=curSet.has(nk);
    const ub=button(u,()=>{
     const list=parseUcList();
     const idx=list.findIndex(x=>normKey(x)===nk);
     if(idx>=0)list.splice(idx,1);
     else list.push(u);
     negInput.value=list.join(', ');
     paintUcRecs();
    });
    ub.className='mb417-rec-chip';
    ub.setAttribute('aria-pressed',String(active));
    row.append(ub);
   }
   ucRecWrap.append(row);
  };
  negInput.addEventListener('input',()=>paintUcRecs());
  negWrap.append(negInput,ucRecWrap);
  ui.content.append(negWrap);

  paintItems();
  paintUcRecs();
  if(!state.loaded)loadCodex().then(()=>{if(ui.d.open)paintItems();});

  const foot=node('div',null,'mb401-ed-foot');
  const save=button('칩 만들기',()=>{
   const name=nameInput.value.trim();
   const tagStr=serializeWeightedTags(items);
   const negStr=negInput.value.trim();
   if(!ui.d.open)return;
   if(!name){window.rdToast?.('칩 이름을 입력해 주세요','warn');nameInput.focus();return;}
   if(!tagStr&&!negStr){window.rdToast?.('태그 또는 UC를 1개 이상 입력해 주세요','warn');inp.focus();return;}
   const arr=listCustomChips();
   let id='mb401_chip_'+Date.now().toString(36);
   while(arr.some(x=>x.id===id))id+='_';
   arr.push({id,name,cat:selRefineCat,tags:tagStr,neg:negStr});
   if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return;
   state.activeCustom.add(id);
   saveActiveCustom();
   lastCodexChipKind='refine';
   lastCodexRefineSub=selRefineCat;
   window._mb409RefreshRefineCustom?.();
   window.generate?.();
   window.rdToast?.('새 세부 태그 칩 "'+name+'"을 추가하고 켰어요','ok');
   skipCloseBack=Boolean(onDone);
   ui.d.close();
   if(onDone)onDone();
   else finishBack();
  });
  save.className='mb401-btn mb401-primary';
  foot.append(save);
  if(onBack){
   const b=button('도감으로',()=>{ui.d.close();finishBack();});
   b.className='mb401-btn';foot.append(b);
  }
  ui.content.append(foot);
  ui.show();
 }

 /* ---- Main Home Codex Dialog (Browse 41K Tags + Studio Chips Inspector) ---- */
 function openCodex(anchor,initialTab='browse'){
  const ui=mb313Dialog('태그 도감',anchor);
  if(!ui)return;
  ui.d.classList.add('mb401-codex-dialog');
  const mkCodexSvg=(paths,sz=17)=>{
   const NS='http://www.w3.org/2000/svg';
   const s=document.createElementNS(NS,'svg');
   s.setAttribute('width',String(sz));s.setAttribute('height',String(sz));s.setAttribute('viewBox','0 0 24 24');
   s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2');
   s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
   for(const d of paths){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);s.append(p);}
   return s;
  };
  const closeBtn=[...ui.d.querySelectorAll('button')].find(b=>b.textContent.trim()==='닫기');
  if(closeBtn){
   closeBtn.textContent='✕';
   closeBtn.classList.add('mb5205-codex-close');
   closeBtn.setAttribute('aria-label','닫기');
   closeBtn.title='닫기';
  }

  let tab='browse';
  let cat='all',query='',limit=60,chipKind=lastCodexChipKind,chipQuery='';
  let sortMode='relevance',onlyNai=false,onlyReq=false;

  const stage=node('div',null,'mb401-stage');
  ui.content.append(stage);

  const paintBrowse=()=>{
   stage.replaceChildren();
   const sRow=node('div',null,'mb401-add-row');
   const inp=node('input',null,'mb401-input');
   inp.type='search';inp.value=query;
   inp.placeholder='한글·초성·영문·제외(-skin) 검색 (예: 검은방, 비 오는, ㅁㅅ)';
   inp.setAttribute('aria-label','태그 도감 검색');
   const clrBtn=button('×',()=>{
    query='';inp.value='';limit=60;syncClr();renderResults();inp.focus();
   });
   clrBtn.className='mb401-clr-btn';clrBtn.setAttribute('aria-label','검색어 지우기');
   const syncClr=()=>{clrBtn.hidden=!inp.value;};
   sRow.append(inp,clrBtn);
   syncClr();

   const recentRow=node('div',null,'mb401-recent-row');
   const paintRecent=()=>{
    recentRow.replaceChildren();
    const recents=readRecentSearches();
    if(!recents.length){recentRow.hidden=true;return;}
    recentRow.hidden=false;
    recentRow.append(node('span',null,'mb401-req-lbl','최근:'));
    for(const rq of recents){
     const chipWrap=node('span',null,'mb518-codex-rec-wrap');
     const rb=button(rq,()=>{
      query=rq;inp.value=rq;limit=60;syncClr();renderResults();
     });
     rb.className='mb401-recent-chip';
     const delOne=button('×',()=>{
      const next=readRecentSearches().filter(x=>x!==rq);
      try{localStorage.setItem(RECENT_SEARCH_KEY,JSON.stringify(next));}catch(_){}
      paintRecent();
     });
     delOne.className='mb518-codex-rec-del';
     delOne.setAttribute('aria-label',rq+' 최근 검색 삭제');
     chipWrap.append(rb,delOne);
     recentRow.append(chipWrap);
    }
    const clrAll=button('',()=>{
     try{localStorage.setItem(RECENT_SEARCH_KEY,'[]');}catch(_){}
     paintRecent();
     window.rdToast?.('최근 검색 기록을 지웠어요','ok');
    });
    clrAll.className='mb518-codex-rec-clr mb5205-codex-rec-icon';
    clrAll.setAttribute('aria-label','최근 검색 기록 삭제');
    clrAll.title='기록 삭제';
    clrAll.append(mkCodexSvg(['M3 6h18','M8 6V4h8v2','M19 6l-1 14H6L5 6','M10 11v6','M14 11v6'],16));
    recentRow.append(clrAll);
   };

   const catRow=node('div',null,'mb401-cats');
   catRow.setAttribute('role','group');catRow.setAttribute('aria-label','태그 분류 필터');
   for(const [cid,clbl] of CAT_META){
    const cb=button(clbl,()=>{cat=cid;limit=60;renderResults();syncCats();});
    cb.dataset.cat=cid;cb.className='mb401-cat-chip';
    catRow.append(cb);
   }
   const syncCats=()=>{
    for(const b of catRow.children)b.setAttribute('aria-pressed',String(b.dataset.cat===cat));
   };

   const toolRow=node('div',null,'mb401-tool-row');
   toolRow.setAttribute('role','group');toolRow.setAttribute('aria-label','정렬');
   const sortBtn=button('',()=>{
    sortMode=sortMode==='relevance'?'popular':'relevance';
    limit=60;syncTools();renderResults();
   });
   sortBtn.className='mb401-tool-chip';
   const syncTools=()=>{
    sortBtn.textContent=sortMode==='relevance'?'정렬: 정확도순':'정렬: 인기순';
    sortBtn.setAttribute('aria-pressed',String(sortMode==='popular'));
   };
   toolRow.append(sortBtn);

   const stat=node('p',null,'mb401-stat');
   stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
   const resBox=node('div',null,'mb401-res-list');
   const credit=node('p',null,'mb401-credit');
   const mkLink=(href,label)=>{const a=node('a',null,'mb401-credit-link',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};
   credit.append('데이터 출처: ',mkLink('https://huggingface.co/datasets/Mexes/danbooru-tag-taxonomy','Mexes'),' (',mkLink('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'),') · ',mkLink('https://huggingface.co/datasets/mengod-hf/danbooru-tags-kr','mengod-hf'),' · ',mkLink('https://huggingface.co/datasets/Jio7/danbooru-tags-classified','Jio7'),' (MIT) · ',mkLink('https://danbooru.donmai.us/wiki_pages/help:tags','Danbooru'),' · 작가/캐릭터 제외');
   stage.append(sRow,recentRow,catRow,toolRow,stat,resBox,credit);
   syncCats();syncTools();paintRecent();

   let dt=0,waiting=false,composing=false;
   const runTagJump=nextQ=>{
    query=nextQ;inp.value=nextQ;limit=60;
    if(state.loaded&&(cat!=='all'||onlyNai||onlyReq)){
     const hit=searchCodex(nextQ,cat,1,{sort:sortMode,onlyNai,onlyReq});
     if(!hit.length){cat='all';onlyNai=false;onlyReq=false;syncCats();syncTools();window.rdToast?.('필터를 해제하고 전체 도감에서 찾았어요');}
    }
    pushRecentSearch(nextQ);paintRecent();syncClr();renderResults();
    ui.content.scrollTop=0;
   };
   mb513ActiveCodexRefresh=()=>{if(ui.d.open&&resBox.isConnected)renderResults();};
   ui.onCleanup(()=>{mb513ActiveCodexRefresh=null;});
   const renderResults=()=>{
    clearTimeout(dt);
    resBox.replaceChildren();
    if(!state.loaded){
     if(state.error){
      stat.textContent=state.error;
      const finp=node('input');finp.type='file';finp.accept='.json,application/json';finp.hidden=true;
      finp.addEventListener('change',async()=>{
       const f=finp.files?.[0];finp.value='';if(!f)return;
       try{
        const data=JSON.parse(await f.text());
        const n=await indexCodex(data);
        const cachedOk=await writeCodexCache(data);
        window.rdToast?.(cachedOk?('도감 '+n.toLocaleString()+'건 캐시 완료'):('도감 '+n.toLocaleString()+'건 불러옴 (영구 캐시 저장 실패)'),cachedOk?'ok':'warn');
        renderResults();
       }catch(e){window.rdToast?.('JSON 오류: '+(e?.message||'형식 확인'),'warn');}
      });
      const loadBtn=button('core_general_meta.json 파일 불러오기',()=>finp.click());
      loadBtn.className='mb401-btn mb401-primary';
      renderCodexOfflineBox(resBox,()=>renderResults());
      resBox.append(finp,loadBtn);
     }else{
      stat.textContent='태그 도감(41,165건) 불러오는 중…';
      if(!waiting){
       waiting=true;
       loadCodex().then(()=>{waiting=false;if(ui.d.open&&resBox.isConnected)renderResults();});
      }
     }
     return;
    }
    let matches;
    if(query.trim()&&cat==='all'&&!onlyNai&&!onlyReq&&sortMode==='relevance'&&searchIndex){
     const sr=searchCodexSmart(query,{tabId:'all'});
     matches=sr.rows.concat(sr.fallbackRows).slice(0,600);
    }else{
     matches=searchCodex(query,cat,query.trim()?600:1200,{sort:sortMode,onlyNai,onlyReq});
    }
    const total=matches.length;
    stat.textContent='전체 '+state.rows.length.toLocaleString()+'건 중 '+total.toLocaleString()+'건 표시'+(query.trim()?(sortMode==='relevance'?' (정확도순)':' (인기순)'):'');
    if(!total){
     resBox.append(node('p',null,'mb401-empty','검색 결과가 없어요. 한글 단어·초성(ㅁㅅ)·영문 태그 또는 -제외어로 다시 찾아보세요.'));
     if(query.trim()||cat!=='all'||onlyNai||onlyReq){
      appendFilterResetCta(resBox,'필터·검색 초기화',()=>{
       query='';inp.value='';cat='all';onlyNai=false;onlyReq=false;limit=60;
       syncClr();syncCats();syncTools();renderResults();
      });
     }
     return;
    }
    const appendPage=(start,focusFirstNew=false)=>{
     const fragment=document.createDocumentFragment();
     const end=Math.min(limit,total);
     let firstNewCard=null;
     for(let i=start;i<end;i++){
      const r=matches[i];
      const card=node('article',null,'mb401-tag-card');
      const finalTag=r[10]?r[10]:dispTag(r[0]);
      const uOv=getUserTagOverride(finalTag);
      const codexTabMap={pose:'pose',clothing:'cloth',undress:'undress',expression:'expr',action:'action',scenery:'env',lighting:'light',fx:'fx',camera:'shot',character:'char'};
      const guessTabId=uOv?.subTab||codexTabMap[r[2]]||'all';
      const top=node('div',null,'mb401-tag-card-top');
      const titleWrap=node('div',null,'mb401-tag-card-title');
      titleWrap.append(node('strong',null,null,finalTag));
      if(uOv?.ko)titleWrap.append(node('span',null,'mb401-badge','표시명 · '+uOv.ko));
      if(uOv?.hidden)titleWrap.append(node('span',null,'mb401-badge','숨김'));
      if(r[10])titleWrap.append(node('span',null,'mb401-badge','NAI 치환 ← '+dispTag(r[0])));
      else if(r[1]===9)titleWrap.append(node('span',null,'mb401-badge','V5 전용'));
      const acts=node('div',null,'mb401-card-acts');
      const ed=button('',()=>{openTagOverrideModal(finalTag,guessTabId,()=>renderResults());});
      ed.className='mb401-mini-btn mb5205-codex-act';
      ed.setAttribute('aria-label',finalTag+' 편집');ed.title='편집';
      ed.append(mkCodexSvg(['M12 20h9','M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'],16));
      const cp=button('',()=>{
       if(query.trim()){pushRecentSearch(query.trim());paintRecent();}
       navigator.clipboard?.writeText(finalTag).then(()=>window.rdToast?.('"'+finalTag+'" 복사했어요','ok')).catch(()=>window.rdToast?.('복사 실패','warn'));
      });
      cp.className='mb401-mini-btn mb5205-codex-act';
      cp.setAttribute('aria-label',finalTag+' 복사');cp.title='복사';
      cp.append(mkCodexSvg(['M8 8h12v12H8z','M4 16V4h12'],16));
      const mk=button('',()=>{
       if(query.trim()){pushRecentSearch(query.trim());paintRecent();}
       const guessCat=r[2]==='scenery'?'env':(r[2]==='pose'?'action':(r[2]==='appearance'?'expr':'fx'));
       lastCodexChipKind='refine';
       lastCodexRefineSub=guessCat;
       openNewChipModal(anchor,{cat:guessCat,name:(uOv?.ko||r[6]||r[5]||finalTag).split(',')[0].trim().slice(0,16),tags:finalTag},null,()=>openCodex(anchor,'browse'));
      });
      mk.className='mb401-mini-btn mb401-primary mb5205-codex-act';
      mk.setAttribute('aria-label',finalTag+' 프리셋에 추가');mk.title='+프리셋';
      mk.append(mkCodexSvg(['M12 5v14','M5 12h14'],17));
      acts.append(ed,cp,mk);
      top.append(titleWrap,acts);
      bindTagLongPress(card,finalTag,guessTabId,()=>renderResults());
      const SUBCAT_KO={demographics:'인물·성별',meta:'메타',anatomy:'신체',expression:'표정',gesture:'손·제스처',posture:'자세',interaction:'상호작용',camera:'카메라',layout:'구도',top:'상의',bottom:'하의',outfit:'전신 의상',underwear:'속옷',legwear:'다리 의상',footwear:'신발',headwear:'머리 장식',eyewear:'안경·눈',accents:'액세서리',hair:'헤어',eyes:'눈',setting:'장소',props:'소품',atmosphere:'분위기·조명',handheld:'소품',weapon:'무기',animal:'동물',physiological:'신체 반응',kinetic:'동작 효과',combat:'전투',style:'화풍·색감',shading:'명암',complexity:'디테일',era:'시대',character:'캐릭터',copyright:'작품',artist:'작가'};
      const subKo=r[3]&&r[3]!=='unclassified'?(SUBCAT_KO[r[3]]||r[3]):'';
      const metaLine=node('span',null,'mb401-meta',(CAT_LABEL[r[2]]||r[2])+(subKo?' · '+subKo:'')+' · '+fmtCount(r[4]));
      card.append(top);
      if(r[5])card.append(node('p',null,'mb401-desc',r[5]));
      card.append(metaLine);
      if(r[8]){
       const relTags=String(r[8]).split(',').map(x=>x.trim()).filter(Boolean).slice(0,4);
       if(relTags.length){
        const relRow=node('div',null,'mb401-rel-row');
        relRow.append(node('span',null,'mb401-req-lbl','연관'));
        for(const relTag of relTags){
         const lb=dispTag(relTag);
         const rb=button(lb,()=>runTagJump(lb));
         rb.className='mb401-rel-chip';
         relRow.append(rb);
        }
        card.append(relRow);
       }
      }
      if(Array.isArray(r[9])&&r[9].length){
       const reqRow=node('div',null,'mb401-req-row');
       reqRow.append(node('span',null,'mb401-req-lbl','선행 의상'));
       for(const reqTag of r[9].slice(0,5)){
        const rb=button('+ '+dispTag(reqTag),()=>{
         navigator.clipboard?.writeText(dispTag(reqTag)).then(()=>window.rdToast?.('선행 의상 "'+dispTag(reqTag)+'" 복사됨','ok')).catch(()=>{});
        });
        rb.className='mb401-req-chip';
        reqRow.append(rb);
       }
       card.append(reqRow);
      }
      if(!firstNewCard)firstNewCard=card;
      fragment.append(card);
     }
     if(total>end){
      const more=button('더 보기 ('+(total-end).toLocaleString()+'건 남음)',()=>{
       more.remove();limit=end+60;appendPage(end,true);
      });
      more.className='mb401-btn';
      fragment.append(more);
     }
     resBox.append(fragment);
     if(focusFirstNew&&firstNewCard){
      const target=firstNewCard.querySelector('button')||firstNewCard;
      if(target===firstNewCard)firstNewCard.tabIndex=-1;
      target.focus({preventScroll:true});
     }
    };
    appendPage(0);
   };

   const scheduleSearch=()=>{
    query=inp.value;limit=60;syncClr();clearTimeout(dt);
    dt=setTimeout(()=>{if(resBox.isConnected){limit=60;renderResults();}},70);
   };
   inp.addEventListener('compositionstart',()=>{composing=true;});
   inp.addEventListener('compositionend',()=>{composing=false;scheduleSearch();});
   inp.addEventListener('input',()=>{syncClr();if(!composing)scheduleSearch();});
   inp.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!composing&&!e.isComposing&&e.keyCode!==229){
     if(inp.value.trim()){pushRecentSearch(inp.value.trim());paintRecent();}
     query=inp.value;limit=60;renderResults();
    }
   });
   renderResults();
  };

  const paintChips=()=>{
   stage.replaceChildren();
   if(!['pose','shot','refine'].includes(chipKind))chipKind='pose';
   const COUNT_OPTS=[['1:1','1:1'],['1:2','1:2'],['1:3','1:3'],['1:4','1:4'],['1:5','1:5'],['solo','단독'],['tentacles','촉수']];
   const REFINE_SUBS=[['appearance','인물'],['cloth','의상'],['expr','표정'],['action','동작'],['camFx','카메라'],['light','조명'],['env','장소'],['fx','효과']];
   let poseCountFilter=COUNT_OPTS.some(([v])=>v===lastCodexPoseCount)?lastCodexPoseCount:((typeof getActiveSingle==='function'?getActiveSingle('group-count'):'')||'1:1');
   if(!COUNT_OPTS.some(([v])=>v===poseCountFilter))poseCountFilter='1:1';
   let refineSubFilter=REFINE_SUBS.some(([v])=>v===lastCodexRefineSub)?lastCodexRefineSub:'expr';

   const topBar=node('div',null,'mb401-chips-top');
   const kindRow=node('div',null,'mb401-cats');
   kindRow.setAttribute('role','group');kindRow.setAttribute('aria-label','프리셋·칩 종류');
   const kindBtns=[];
   for(const [k,l] of [['pose','체위'],['shot','샷·구도'],['refine','세부 태그']]){
    const kb=button(l,()=>{chipKind=k;lastCodexChipKind=k;syncKinds();renderChipList();});
    kb.dataset.kind=k;kb.className='mb401-cat-chip';
    kindBtns.push(kb);kindRow.append(kb);
   }

   const poseCntRow=node('div',null,'mb401-cats');
   poseCntRow.setAttribute('role','group');poseCntRow.setAttribute('aria-label','체위 인원 필터');
   for(const [cv,cl] of COUNT_OPTS){
    const cb=button(cl,()=>{
     poseCountFilter=cv;lastCodexPoseCount=cv;
     for(const ch of poseCntRow.children)ch.setAttribute('aria-pressed',String(ch.dataset.cnt===poseCountFilter));
     renderChipList();
    });
    cb.dataset.cnt=cv;cb.className='mb401-cat-chip';
    cb.setAttribute('aria-pressed',String(cv===poseCountFilter));
    poseCntRow.append(cb);
   }

   const refSubRow=node('div',null,'mb401-cats');
   refSubRow.setAttribute('role','group');refSubRow.setAttribute('aria-label','세부 태그 탭 필터');
   for(const [rk,rl] of REFINE_SUBS){
    const rb=button(rl,()=>{
     refineSubFilter=rk;lastCodexRefineSub=rk;
     for(const ch of refSubRow.children)ch.setAttribute('aria-pressed',String(ch.dataset.rc===refineSubFilter));
     paintActs();
     renderChipList();
    });
    rb.dataset.rc=rk;rb.className='mb401-cat-chip';
    rb.setAttribute('aria-pressed',String(rk===refineSubFilter));
    refSubRow.append(rb);
   }

   const sRow=node('div',null,'mb401-add-row');
   const cinp=node('input',null,'mb401-input');
   cinp.type='search';cinp.value=chipQuery;
   cinp.placeholder='이름 · 초성 · 포함 태그 검색 (예: 로우앵글, 역광, low angle)';
   cinp.setAttribute('aria-label','프리셋·칩 검색');
   const cClr=button('×',()=>{
    chipQuery='';cinp.value='';syncCClr();renderChipList();cinp.focus();
   });
   cClr.className='mb401-clr-btn';cClr.setAttribute('aria-label','검색어 지우기');
   const syncCClr=()=>{cClr.hidden=!cinp.value;};
   sRow.append(cinp,cClr);
   syncCClr();

   const actRow=node('div',null,'mb408-codex-acts');
   const paintActs=()=>{
    actRow.replaceChildren();
    if(chipKind==='refine'){
     if(refineSubFilter==='light'||refineSubFilter==='env'){
      const gLbl=refineSubFilter==='light'?'조명 가이드':'배경 가이드';
      const g=button(gLbl,()=>openPromptGuideModal(refineSubFilter,anchor,()=>{lastCodexChipKind='refine';lastCodexRefineSub=refineSubFilter;openCodex(anchor,'chips');},()=>openCodex(anchor,'chips')));
      g.className='mb401-btn mb401-primary';actRow.append(g);
     }else{
      const b=button('+ 새 세부 태그 칩',()=>openNewChipModal(anchor,{cat:refineSubFilter},null,()=>openCodex(anchor,'chips')));
      b.className='mb401-btn mb401-primary';actRow.append(b);
     }
    }
   };
   const syncKinds=()=>{
    for(const kb of kindBtns)kb.setAttribute('aria-pressed',String(kb.dataset.kind===chipKind));
    poseCntRow.hidden=chipKind!=='pose';
    refSubRow.hidden=chipKind!=='refine';
    paintActs();
   };
   topBar.append(kindRow,poseCntRow,refSubRow,sRow,actRow);
   stage.append(topBar);

   const stat=node('p',null,'mb401-stat');
   stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
   const list=node('div',null,'mb401-res-list');
   stage.append(stat,list);

   const matchesChipQuery=(title,preview,id)=>{
    const q=chipQuery.trim().toLowerCase();
    if(!q)return true;
    const hay=(String(title||'')+' '+String(preview||'')+' '+String(id||'')).toLowerCase();
    const cho=toChoseong(title||'');
    return q.split(/\s+/).filter(Boolean).every(tk=>{
     if(/^[ㄱ-ㅎ]+$/.test(tk))return cho.includes(tk);
     return hay.includes(tk)||hay.includes(tk.replace(/_/g,' '));
    });
   };

   const makeChipCard=(title,preview,badgeText,onOpen)=>{
    const card=button('',onOpen);
    card.className='mb401-chip-card';
    const top=node('div',null,'mb401-chip-card-top');
    top.append(node('strong',null,null,title));
    if(badgeText)top.append(node('span',null,'mb401-badge',badgeText));
    card.append(top,node('small',null,'mb401-chip-prev',preview||'태그 없음'));
    list.append(card);
   };

   const renderChipList=()=>{
    list.replaceChildren();
    let total=0,shown=0;
    if(chipKind==='pose'){
     const poses=listCustomChips().filter(c=>c?.cat==='pose'&&String(c.count||'1:1')===poseCountFilter);
     total=poses.length;
     for(const p of poses){
      const preview=[p.tags,p.girlTags].filter(Boolean).join(' · ');
      if(!matchesChipQuery(p.name,preview,p.id))continue;
      shown++;
      makeChipCard(p.name,preview,'내 체위',()=>{
       openChipEditor(buildCustomChipSpec(p.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
    }else if(chipKind==='shot'){
     const shots=listCustomChips().filter(c=>c?.cat==='shot');
     total=shots.length;
     for(const sh of shots){
      if(!matchesChipQuery(sh.name,sh.tags,sh.id))continue;
      shown++;
      makeChipCard(sh.name,sh.tags,'내 샷',()=>{
       openChipEditor(buildCustomChipSpec(sh.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
    }else{
     const baseList=(REFINE_TAG_CATALOG[refineSubFilter]||[]).filter(x=>!hidden.refine.includes(x.id));
     const customList=listCustomChips().filter(c=>c&&c.cat===refineSubFilter);
     total=baseList.length+customList.length;
     for(const ch of customList){
      if(!matchesChipQuery(ch.name,ch.tags,ch.id))continue;
      shown++;
      makeChipCard(ch.name,ch.tags,state.activeCustom.has(ch.id)?'적용 중':'내 칩',()=>{
       openChipEditor(buildCustomChipSpec(ch.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
     for(const it of baseList){
      const eff=getEffectiveRefineTag(it.id)||it;
      const lbl=(it.g?('['+it.g+'] '):'')+(eff.label||it.label);
      if(!matchesChipQuery(lbl,eff.tags,it.id))continue;
      shown++;
      const badge=state.activeRefineTags.has(it.id)?'적용 중':(eff.modified?'수정됨':'');
      makeChipCard(lbl,eff.tags,badge,()=>{
       openChipEditor(buildRefineTagSpec(it.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
    }
    stat.textContent='총 '+total.toLocaleString()+'건 중 '+shown.toLocaleString()+'건 표시';
    if(!shown){
     list.append(node('p',null,'mb401-empty',chipKind==='pose'&&!total?'이 인원에 저장된 체위가 없어요. 스튜디오에서 태그를 담아 프리셋으로 저장할 수 있어요.':'일치하는 프리셋·칩이 없어요. 다른 검색어나 카테고리를 선택해 보세요.'));
    }
   };

   let cComposing=false,ct=0;
   const scheduleChipSearch=()=>{
    chipQuery=cinp.value;syncCClr();clearTimeout(ct);
    ct=setTimeout(()=>{if(list.isConnected)renderChipList();},50);
   };
   cinp.addEventListener('compositionstart',()=>{cComposing=true;});
   cinp.addEventListener('compositionend',()=>{cComposing=false;scheduleChipSearch();});
   cinp.addEventListener('input',()=>{syncCClr();scheduleChipSearch();});
   syncKinds();
   renderChipList();
  };

  const paint=()=>{
   if(tab==='browse')paintBrowse();
   else paintChips();
  };
  paint();
  ui.show();
 }

  /* v5.0 Step 2-4: Attach zero-result filter reset CTA to #pose-filter-empty */
  const syncPoseFilterEmptyCta=()=>{
   const emptyEl=document.getElementById('pose-filter-empty');
   if(!emptyEl)return;
   const pSearch=document.getElementById('pose-search');
   const pFav=document.getElementById('pose-fav-only');
   const hasFilter=Boolean((pSearch&&pSearch.value.trim())||(pFav&&pFav.getAttribute('aria-pressed')==='true'));
   if(emptyEl.classList.contains('hidden')||!hasFilter){
    emptyEl.querySelector('.mb500-empty-wrap')?.remove();
    return;
   }
   if(!emptyEl.querySelector('.mb500-empty-wrap')){
    appendFilterResetCta(emptyEl,'필터·검색 모두 해제',()=>{
     if(pSearch&&pSearch.value){pSearch.value='';pSearch.dispatchEvent(new Event('input',{bubbles:true}));}
     if(pFav&&pFav.getAttribute('aria-pressed')==='true')pFav.click();
     queueMicrotask(()=>window.rdRefreshCanvasQuickSheet?.());
    });
   }
  };
  const poseEmptyNode=document.getElementById('pose-filter-empty');
  if(poseEmptyNode&&typeof MutationObserver==='function'){
   new MutationObserver(()=>syncPoseFilterEmptyCta()).observe(poseEmptyNode,{attributes:true,attributeFilter:['class'],childList:true});
   syncPoseFilterEmptyCta();
  }

  let tabChipSeq=0;
  const TAB_SEARCH_META={
   pose:{
    label:'체위',
    placeholder:'체위 검색',
    quick:[['sex','성행위'],['vaginal','질내 결합'],['anal','애널'],['double penetration','이중 삽입'],['missionary','정상위'],['doggystyle','후배위'],['cowgirl position','기승위'],['standing sex','입위'],['fellatio','펠라치오'],['sitting on face','안면기승'],['mating press','교배 프레스'],['spitroast','스핏로스트']],
    cats:['pose'],subs:['interaction','combat']
   },
   shot:{
    label:'샷·구도',
    placeholder:'카메라 · 구도 검색',
    quick:[['cowboy shot','반신 샷'],['upper body','상반신'],['full body','전신'],['close-up','클로즈업'],['wide shot','와이드 샷'],['straight-on','정면'],['from side','측면'],['from behind','후방'],['from above','부감 (위에서)'],['from below','로우앵글'],['pov','1인칭 POV'],['dutch angle','기울임 구도']],
    cats:['pose','other'],subs:['camera','layout']
   },
   cloth:{
    label:'의상',
    placeholder:'의상 · 속옷 검색',
    quick:[['school uniform','교복'],['lingerie','란제리'],['thighhighs','니삭스'],['kimono','기모노'],['apron','앞치마'],['swimsuit','수영복']],
    cats:['clothing'],subs:[]
   },
   expr:{
    label:'표정·시선',
    placeholder:'표정 · 시선 검색',
    quick:[['blush','홍조'],['ahegao','아헤가오'],['half-closed eyes','반쯤 감은 눈'],['tears','눈물'],['open mouth','벌린 입'],['looking at viewer','정면 시선'],['looking back','뒤돌아봄'],['flustered','당황'],['smile','미소'],['biting own lip','입술 깨물기']],
    cats:['pose','appearance'],subs:['expression','eyes']
   },
   undress:{
    label:'탈의·노출',placeholder:'탈의·노출 검색',cats:['clothing'],subs:[],
    quick:[['nude','알몸'],['completely nude','완전 나체'],['topless','상의 탈의'],['bottomless','하의 탈의'],['skirt lift','치마 들침'],['clothes lift','옷 올림'],['panty pull','팬티 내림'],['panties aside','팬티 젖힘'],['partially undressed','반탈의'],['open clothes','열린 옷'],['torn clothes','찢어진 옷'],['no panties','노팬티']]
   },
   action:{
    label:'동작',placeholder:'동작 · 자세 검색',cats:['pose'],subs:[],
    quick:[['arms up','양팔 들기'],['hands up','두 손 들기'],['arms behind back','뒷짐·결박'],['sheet grab','시트 움켜쥠'],['covering breasts','가슴 가리기'],['spread legs','다리 벌림'],['legs up','다리 들기'],['leg lock','다리 감싸기'],['all fours','네발 자세'],['kneeling','무릎 꿇기'],['squatting','쪼그려 앉기'],['arched back','허리 아치']]
   },
   uc:{
    label:'제외 (UC)',placeholder:'제외할 태그 검색',cats:['other'],subs:[],
    quick:[['censored','검열'],['mosaic censoring','모자이크'],['bar censor','검은 막대'],['watermark','워터마크'],['speech bubble','말풍선'],['lowres','저해상도'],['bad anatomy','인체 오류'],['bad hands','손 오류'],['simple background','단순 배경'],['monochrome','흑백'],['comic','만화'],['blurry','흐림']]
   },
   fx:{
    label:'효과',
    placeholder:'체액 · 효과 검색',
    quick:[['sweat','땀'],['cum','정액'],['pussy juice','애액'],['saliva','타액 · 침'],['heavy breathing','거친 숨'],['steam','수증기 · 김'],['wet','젖음'],['motion lines','모션 라인'],['depth of field','피사계 심도'],['lens flare','렌즈 플레어']],
    cats:['pose','appearance'],subs:['physiological','kinetic','anatomy']
   },
   env:{
    label:'배경',
    placeholder:'장소 · 배경 검색',
    quick:[['bedroom','침실'],['on bed','침대 위'],['hotel room','호텔 룸'],['bathroom','욕실'],['classroom','교실'],['onsen','온천'],['couch','소파'],['desk','책상'],['window','창문'],['mirror','거울']],
    cats:['scenery','equipment','creature'],subs:['setting','props','handheld','weapon','animal']
   },
   light:{
    label:'조명·분위기',
    placeholder:'조명 · 분위기 검색',
    quick:[['backlighting','역광'],['shadow','그림자'],['sunlight','햇빛'],['sunset','노을 · 석양'],['night','밤'],['dim lighting','어두운 조명'],['moonlight','달빛'],['rain','비'],['glowing','빛남'],['scenery','풍경·배경']],
    cats:['scenery','nai_v5'],subs:['atmosphere','shading','style','complexity']
   },
   cloth_all:{
    label:'의상·노출',
    placeholder:'의상·탈의 검색',
    quick:[['school uniform','교복'],['lingerie','란제리'],['thighhighs','니삭스'],['swimsuit','수영복'],['nude','알몸'],['topless','상의 탈의'],['skirt lift','치마 들침'],['open clothes','열린 옷']],
    cats:['clothing'],subs:[]
   },
   all:{
    label:'전체 검색',
    placeholder:'4.1만 전체 도감 검색',
    quick:[['highres','고해상도'],['absurdres','초고해상도'],['scenery','풍경·배경'],['solo','단독'],['1girl','여캐 1명'],['hetero','남녀 결합'],['yuri','백합'],['tentacles','촉수']],
    cats:[],subs:[]
   }
  };
  const personTabs=['cloth','undress','cloth_all','pose','expr','action','fx','shot'];
  const charOnlyTabs=['cloth','undress','cloth_all','expr'];
  const allDefaultTabs=['pose','shot'];
  let sharedTargetId='';
  const targetIds=new Map();
  function targetSlot(tab){
   if(!personTabs.includes(tab)||castSlots.length<2)return null;
   if(charOnlyTabs.includes(tab)){
    const chosen=targetIds.has(tab)?targetIds.get(tab):sharedTargetId;
    if(chosen&&chosen!=='__all__'){
     const hit=castSlots.find(s=>s.id===chosen);
     if(hit)return hit;
    }
    return castSlots[0]||null;
   }
   if(allDefaultTabs.includes(tab)&&!targetIds.has(tab))return null;
   const chosen=targetIds.has(tab)?targetIds.get(tab):sharedTargetId;
   if(chosen==='__all__')return null;
   return castSlots.find(s=>s.id===chosen)||castSlots[0]||null;
  }
  function resolveCanonicalTabId(tabId,tagStr){
   if(tabId==='uc')return 'uc';
   const rec=smartByTag.get(mb560Query.fold(tagStr))||smartByTag.get(dispTag(tagStr).toLowerCase());
   if(rec&&rec.vtab&&TAB_TAG_IDS.includes(rec.vtab)&&rec.vtab!=='all'&&rec.vtab!=='uc')return rec.vtab;
   if(tabId==='cloth_all')return 'cloth';
   return TAB_TAG_IDS.includes(tabId)?tabId:'all';
  }
  function getRawTabArr(tid,forceMain=false){
   if(!TAB_TAG_IDS.includes(tid))return [];
   if(forceMain)return Array.isArray(state.tabTags?.[tid])?state.tabTags[tid]:(state.tabTags[tid]=[]);
   const slot=targetSlot(tid);
   if(slot)return (slot.targets??={})[tid]??=[];
   return Array.isArray(state.tabTags?.[tid])?state.tabTags[tid]:(state.tabTags[tid]=[]);
  }
  let activePromptMode='pos';
  const getPromptMode=()=>activePromptMode;
  const setPromptMode=(next)=>{
   const m=next==='uc'?'uc':'pos';
   activePromptMode=m;
   try{document.body.classList.toggle('mb52016-uc-mode',m==='uc');}catch(_){}
   return m;
  };
  function getTargetUcArr(tabId){
   const slot=targetSlot(tabId);
   if(slot){if(!Array.isArray(slot.ucTags))slot.ucTags=[];return slot.ucTags;}
   if(!Array.isArray(state.tabTags?.uc))state.tabTags.uc=[];
   return state.tabTags.uc;
  }
  function toggleTargetUcTag(tabId,tagStr,weight=1,defer=false){
   const raw=String(tagStr||'').trim();
   const t=smartByTag.get(dispTag(raw).toLowerCase())?.nai||raw;
   if(!t)return false;
   const arr=getTargetUcArr(tabId);
   const i=arr.findIndex(x=>normKey(x.tag)===normKey(t)||normKey(x.tag)===normKey(raw));
   let removed=false;
   if(i>=0){arr.splice(i,1);removed=true;}
   else{arr.push({tag:t,weight:Number.isFinite(Number(weight))?Number(weight):1});rememberTag(t);}
   if(!defer){saveTabTags();window.generate?.();}
   return !removed;
  }
  function setTargetUcWeight(tabId,tagStr,nextWeight){
   const arr=getTargetUcArr(tabId);
   const k=normKey(tagStr);
   const item=arr.find(x=>normKey(x.tag)===k);
   if(!item)return;
   item.weight=Math.max(-3,Math.min(3,Math.round(Number(nextWeight)*20)/20));
   saveTabTags();
   window.generate?.();
  }
  function clearTargetUcTags(tabId){
   const arr=getTargetUcArr(tabId);
   if(!arr.length)return;
   arr.length=0;
   saveTabTags();
   window.generate?.();
  }
  function getTabTags(tabId){
   if(tabId==='cloth_all'){
    const seen=new Set(),out=[];
    for(const tid of ['cloth','undress']){
     for(const item of getRawTabArr(tid)){
      const nk=normKey(item.tag);
      if(!seen.has(nk)){seen.add(nk);out.push(item);}
     }
    }
    return out;
   }
   const slot=targetSlot(tabId);
   if(slot)return (slot.targets??={})[tabId]??=[];

   return Array.isArray(state.tabTags?.[tabId])?state.tabTags[tabId]:[];
  }
  function findScopeConflict(tagStr,scopeSlot){
   const fk=mb560Query.fold(dispTag(tagStr));
   const opps=proConflicts.get(fk);
   if(!opps||!opps.length)return '';
   const activeSet=new Set();
   if(scopeSlot){
    for(const x of scopeSlot.tags||[]){if(!x.disabled)activeSet.add(mb560Query.fold(dispTag(x.tag)));}
   }
   for(const tid of TAB_TAG_IDS){
    if(tid==='uc')continue;
    const list=scopeSlot?(scopeSlot.targets?.[tid]||[]):(state.tabTags?.[tid]||[]);
    for(const x of list){if(!x.disabled)activeSet.add(mb560Query.fold(dispTag(x.tag)));}
   }
   for(const opp of opps){if(activeSet.has(opp))return opp;}
   return '';
  }
  function toggleTabTag(tabId,tagStr,weight=1,forceMain=false,defer=false){
   if(tabId!=='cloth_all'&&!TAB_TAG_IDS.includes(tabId))return false;
   const raw=String(tagStr||'').trim();
   const t=smartByTag.get(dispTag(raw).toLowerCase())?.nai||raw;if(!t)return false;
   if(tabId==='uc'&&normKey(t)==='uncensored')return false;
   const dstTab=resolveCanonicalTabId(tabId,t);
   const checkTabs=new Set([dstTab]);
   if(TAB_TAG_IDS.includes(tabId))checkTabs.add(tabId);
   if(tabId==='cloth'||tabId==='undress'||tabId==='cloth_all'||dstTab==='cloth'||dstTab==='undress'){
    checkTabs.add('cloth');checkTabs.add('undress');
   }
   let removed=false;
   for(const cid of checkTabs){
    const a=getRawTabArr(cid,forceMain);
    const i=a.findIndex(x=>normKey(x.tag)===normKey(t)||normKey(x.tag)===normKey(raw));
    if(i>=0){a.splice(i,1);removed=true;}
    if(forceMain||!targetSlot(cid))state.tabTags[cid]=a;
   }
   if(!removed){
    const scopeSlot=forceMain?null:targetSlot(dstTab);
    const conflictOpp=dstTab!=='uc'?findScopeConflict(t,scopeSlot):'';
    const arr=getRawTabArr(dstTab,forceMain);
    arr.push({tag:t,weight:Number.isFinite(Number(weight))?Number(weight):1});
    rememberTag(t);
    if(forceMain||!targetSlot(dstTab))state.tabTags[dstTab]=arr;
    if(conflictOpp){
     const koNew=getKoForTag(t)||t,koOpp=getKoForTag(conflictOpp)||conflictOpp;
     window.rdToast?.('충돌 주의: '+koNew+' ↔ '+koOpp,'warn');
    }else if(dstTab!==tabId&&tabId!=='cloth_all'&&tabId!=='all'&&TAB_SEARCH_META[dstTab]){
     window.rdToast?.(TAB_SEARCH_META[dstTab].label+' 분류로 자동 저장했어요','ok');
    }
   }
   if(!defer){saveTabTags();window.generate?.();}
   return !removed;
  }
  function setTabTagWeight(tabId,tagStr,nextWeight){
   if(tabId!=='cloth_all'&&!TAB_TAG_IDS.includes(tabId))return;
   const k=normKey(tagStr);
   const searchTabs=tabId==='cloth_all'?['cloth','undress']:[tabId,resolveCanonicalTabId(tabId,tagStr)];
   let item=null;
   for(const tid of new Set(searchTabs)){
    const arr=getRawTabArr(tid);
    item=arr.find(x=>normKey(x.tag)===k);
    if(item)break;
   }
   if(!item)return;
   item.weight=Math.max(-3,Math.min(3,Math.round(Number(nextWeight)*20)/20));
   saveTabTags();
   window.generate?.();
  }
  function clearTabTags(tabId){
   let changed=false;
   if(tabId==='cloth_all'){
    for(const tid of ['cloth','undress']){
     const a=getRawTabArr(tid);if(a.length){a.length=0;changed=true;}
    }
   }else if(tabId&&TAB_TAG_IDS.includes(tabId)){
    const a=getTabTags(tabId);if(a.length){a.length=0;changed=true;}
   }else{
    for(const slot of castSlots){if(slot.targets){slot.targets={};changed=true;}if(slot.ucTags?.length){slot.ucTags=[];changed=true;}}
    for(const k of TAB_TAG_IDS){
     if(state.tabTags[k]?.length){state.tabTags[k]=[];changed=true;}
    }
   }
   if(changed){saveTabTags();window.generate?.();}
   window.rdMb401Codex?.syncGlobalSearch?.();
  }
  function saveTabTagsAsChip(tabId,rawName,countVal){
   if(!TAB_TAG_IDS.includes(tabId))return null;
   const items=getTabTags(tabId);
   if(!items.length)return null;
   const tags=serializeWeightedTags(items);
   const slot=targetSlot(tabId);
   const tagStr=slot?tags:stripSlotRoles(tags);
   if(!tagStr)return null;
   const name=String(rawName||'').trim().slice(0,28)||(items[0].tag.slice(0,20)+' 프리셋');
   const list=listCustomChips();
   tabChipSeq+=1;
   const id='c_'+Date.now().toString(36)+'_'+tabChipSeq;
   const cat=tabId==='pose'&&slot?(slot.role==='partner'?'cast_partner':'cast_female'):tabId;
   const chip={id,cat,name,tags:tagStr,neg:'',createdAt:Date.now()};
   if(cat!==tabId)chip.sourceTab=tabId;
   if(slot&&tagStr!==stripSlotRoles(tagStr))chip.slotRoles=true;
   if(tabId==='pose'&&!slot){
    const cnt=(countVal&&countVal!=='2:0'&&countVal!=='2:1')?countVal:((typeof getActiveSingle==='function'?getActiveSingle('group-count'):'')||'1:1');
    const floorBase=cnt==='1:1'?'hetero':cnt==='1:2'?'hetero, threesome, group sex':/^1:[3-5]$/.test(cnt)?'hetero, group sex':cnt==='tentacles'?'tentacles':'';
    const fullMain=floorBase?[floorBase,tagStr].join(', '):tagStr;
    chip.count=cnt;
    chip.tags=window.rdSceneEngine?.dedupeNaiAst?window.rdSceneEngine.dedupeNaiAst(fullMain):fullMain;
    const mNum=/^1:(\d+)$/.test(cnt)?Math.min(5,Math.max(1,parseInt(cnt.split(':')[1],10))):0;
    chip.maleTags=mNum>0?Array.from({length:mNum},()=>'1boy'):[];
   }
   list.push(chip);
   if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,list)){window.rdToast?.('프리셋을 저장하지 못했어요','warn');return null;}
   rememberPresetTags(tagStr);
   items.length=0;
   saveTabTags();
   if(slot){
    toggleCastSlotPreset(castSlots.indexOf(slot),id);
   }else if(tabId==='pose'){
    updateOptionsByCount(id);
    updateAllDynamicFilters();
    window.generate?.();
   }else if(tabId==='shot'){
    renderShots(id);
    updateAllDynamicFilters();
    window.generate?.();
   }else{
    state.activeCustom.add(id);
    saveActiveCustom();
    window.generate?.();
   }
   window.rdToast?.('내 프리셋으로 저장했어요: '+name,'ok');
   return chip;
  }
  const tabSearchQueries={pose:'',shot:'',cloth:'',expr:'',action:'',undress:'',uc:'',char:'',fx:'',env:'',light:'',all:''};
  const KO_CHO_LIST=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  function toKoChosung(str){
   let out='';
   for(const ch of String(str||'')){
    const code=ch.charCodeAt(0);
    if(code>=0xAC00&&code<=0xD7A3)out+=KO_CHO_LIST[Math.floor((code-0xAC00)/588)];
    else if(code>=0x3131&&code<=0x314E)out+=ch;
   }
   return out;
  }
  const KO_JUNG_LIST=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const KO_JONG_LIST=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  function toCompatJamo(str){
   let out='';
   for(const c of String(str||'')){
    const n=c.charCodeAt(0);
    if(n>=0xac00&&n<=0xd7a3){
     const d=n-0xac00;
     out+=KO_CHO_LIST[Math.floor(d/588)]+KO_JUNG_LIST[Math.floor(d/28)%21]+KO_JONG_LIST[d%28];
    }else{
     out+=(KO_CHO_LIST[n-0x1100]||KO_JUNG_LIST[n-0x1161]||KO_JONG_LIST[n-0x11a7]||c);
    }
   }
   return out;
  }
  const IS_CHO_ONLY_RE=/^[ㄱ-ㅎ\s]+$/;
  const KO_SYNONYM_MAP = {
   '도기':['doggystyle','standing doggystyle'],'도기스타일':['doggystyle','standing doggystyle'],
   '카우걸':['cowgirl position'],'미셔너리':['missionary'],'핸드잡':['handjob'],
   '페니스':['penis'],'자지':['penis'],'보지':['pussy'],'클리':['clitoris'],'클리토리스':['clitoris'],
   '유두':['nipples'],'젖꼭지':['nipples'],'사정':['ejaculation','cum'],'트윈테일':['twintails'],'포니테일':['ponytail'],
  // 1) 체위 · 성행위
  '섹스':['sex','vaginal'], '성행위':['sex','vaginal'], '삽입':['vaginal'],
  '질내':['vaginal'], '질내삽입':['vaginal'], '질내결합':['vaginal'],
  '애널':['anal'], '항문':['anal'], '이중삽입':['double penetration'], '양면삽입':['spitroast'],
  '정상위':['missionary'], '후배위':['doggystyle','sex from behind'], '뒤치기':['doggystyle','sex from behind'],
  '뒷치기':['doggystyle','sex from behind'], '기승위':['cowgirl position'], '역기승위':['reverse cowgirl position'],
  '입위':['standing sex'], '서서':['standing sex','standing'], '벽치기':['against wall','standing sex'],
  '프레스':['mating press'], '교배프레스':['mating press'], '측위':['spooning'], '엎드려':['prone bone','on stomach'],
  '대면좌위':['girl on top','sitting on lap'], '연꽃':['lotus position'],
  '펠라':['fellatio'], '펠라치오':['fellatio'], '구강':['fellatio','oral'], '립서비스':['fellatio'], '딥스로트':['deepthroat','irrumatio'],
  '안면기승':['sitting on face'], '얼굴앉기':['sitting on face'], '커닐':['cunnilingus'], '쿤닐':['cunnilingus'],
  '파이즈리':['paizuri'], '가슴치기':['paizuri'], '수음':['handjob'], '손장난':['handjob'], '풋잡':['footjob'],
  '핑거링':['fingering'], '자위':['masturbation'], '난교':['group sex','gangbang'], '쓰리섬':['threesome','mmf threesome'],
  '촉수':['tentacles','tentacle sex'], '촉수플':['tentacle sex','tentacles'], '결박':['bound','shibari','bondage'],
  '본디지':['bondage','shibari'], '구속':['bound','bondage'], '스팽킹':['spanking'],
  '키스':['kiss','french kiss'], '딥키스':['french kiss','kiss'], '백허그':['hug from behind'], '뒤에서안기':['hug from behind'], '포옹':['hug'],
  '애무':['groping'], '가슴만지기':["grabbing another's breast"], '사후':['after sex','afterglow'],
  '질싸':['cum in pussy'], '콘돔':['condom'], '딜도':['dildo'], '바이브':['vibrator'], '분수':['female ejaculation'],

  // 2) 샷 · 카메라 · 구도
  '반신':['cowboy shot','upper body'], '카우보이':['cowboy shot'], '상반신':['upper body','cowboy shot'],
  '하반신':['lower body'], '전신':['full body'], '풀샷':['full body'], '얼굴':['portrait','close-up'],
  '클로즈업':['close-up'], '초근접':['close-up'], '와이드':['wide shot'], '원경':['wide shot'],
  '1인칭':['pov','pov hands'], '시점':['pov'], '정면':['straight-on'],
  '측면':['from side','profile'], '옆에서':['from side'], '옆모습':['from side','profile'], '옆얼굴':['profile'],
  '후방':['from behind'], '뒤에서':['from behind'], '뒷모습':['from behind'],
  '부감':['from above'], '위에서':['from above'], '하이앵글':['from above'],
  '로우앵글':['from below'], '아래서':['from below'], '아래에서':['from below'],
  '기울임':['dutch angle'], '더치앵글':['dutch angle'], '아웃포커싱':['depth of field','blurry background'],
  '보케':['bokeh','depth of field','shallow depth of field'], '어안':['fisheye'],
  '탑다운':['from directly above','top-down','overhead shot','from above'], '탑다운뷰':['from directly above','top-down','overhead shot','from above'],
  '오버헤드':['overhead shot','from directly above','from above'], '버즈아이':["bird's-eye view",'from above'],
  '웜즈아이':["worm's-eye view",'from below'], '아이레벨':['eye-level'], '쿼터뷰':['isometric'],
  '시네마틱':['cinematic composition','widescreen'], '광각':['wide-angle lens'], '망원':['telephoto lens'],

  // 3) 의상 · 속옷 · 소품
  '교복':['school uniform','serafuku'], '세라복':['serafuku'], '메이드':['maid','maid headdress'],
  '바니걸':['playboy bunny'], '수영복':['swimsuit','bikini'], '비키니':['bikini'],
  '스쿠미즈':['school swimsuit'], '레오타드':['leotard'], '기모노':['kimono','japanese clothes'],
  '유카타':['yukata'], '치파오':['china dress'], '드레스':['dress'], '원피스':['dress'],
  '치마':['skirt','pleated skirt','miniskirt'], '셔츠':['shirt','white shirt'], '반바지':['shorts'],
  '정장':['suit','business suit'], '오피스':['office lady','pencil skirt'], '간호사':['nurse'],
  '수녀':['nun'], '무녀':['miko'], '앞치마':['apron'], '갑옷':['armor'],
  '속옷':['underwear','lingerie','panties','bra'], '란제리':['lingerie'], '팬티':['panties'], '브라':['bra'],
  '스타킹':['pantyhose','thighhighs'], '검스':['black pantyhose','black thighhighs'], '흰스':['white pantyhose','white thighhighs'],
  '니삭스':['thighhighs','kneehighs'], '망사':['fishnets','fishnet pantyhose'], '가터':['garter straps','garter belt'],
  '초커':['choker'], '안경':['glasses'], '선글라스':['sunglasses'], '안대':['eyepatch','blindfold'], '마스크':['mouth mask','mask'],

  // 4) 탈의 · 노출
  '알몸':['nude','completely nude'], '전라':['completely nude','nude'], '누드':['nude'],
  '상탈':['topless'], '상의탈의':['topless'], '하탈':['bottomless'], '하의탈의':['bottomless'],
  '반탈의':['partially undressed','clothes pull'], '탈의':['undressing','partially undressed'],
  '치마들침':['skirt lift'], '옷올림':['clothes lift','shirt lift'], '팬티젖힘':['panties aside'],
  '팬티내림':['panty pull'], '노브라':['no bra'], '노팬티':['no panties'],
  '찢어진옷':['torn clothes'], '시스루':['see-through clothes'], '젖은옷':['wet clothes'],
  '흐트러짐':['disheveled','messy hair'], '유두노출':['nipples','nipple slip'], '가슴골':['cleavage'],
  '옆가슴':['sideboob'], '밑가슴':['underboob'], '유륜':['areolae'], '음모':['pubic hair'], '살눌림':['skindentation'],

  // 5) 표정 · 시선 · 입
  '홍조':['blush'], '부끄':['blush','embarrassed'], '당황':['flustered','embarrassed'],
  '아헤가오':['ahegao'], '떡실신':['ahegao','mind break','rolling eyes'], '절정':['orgasm','ahegao'],
  '눈물':['tears','crying'], '울음':['crying','tears'], '미소':['smile'], '웃음':['smile','grin'],
  '무표정':['expressionless'], '경멸':['disgust'], '혐오':['disgust'],
  '반감은눈':['half-closed eyes'], '감은눈':['closed eyes'], '윙크':['one eye closed'],
  '하트눈':['heart-shaped pupils'], '풀린눈':['empty eyes','rolling eyes'],
  '혀내밀기':['tongue out'], '벌린입':['open mouth'], '입술깨물기':['biting own lip'],
  '시선':['looking at viewer','looking back'], '뒤돌아보기':['looking back'], '정면시선':['looking at viewer'],

  // 6) 동작 · 자세 · 팔다리
  '다리벌림':['spread legs'], 'm자':['m legs','spread legs'], '네발':['all fours'],
  '무릎꿇기':['kneeling'], '쪼그려':['squatting'], '눕기':['lying','on back'], '앉기':['sitting'],
  '허리아치':['arched back'], '숙이기':['leaning forward','bent over'],
  '양팔들기':['arms up','hands up'], '뒷짐':['arms behind back'], '팔짱':['crossed arms'],
  '시트잡기':['sheet grab'], '가슴가리기':['covering breasts'], '브이':['peace sign','v'], '깍지':['interlocked fingers'],

  // 7) 캐릭터 특성 · 종족 · 상대
  '후타':['futanari'], '후타나리':['futanari'], '백합':['yuri'], '거유':['large breasts','huge breasts'],
  '폭유':['huge breasts','gigantic breasts'], '빈유':['small breasts','flat chest'],
  '가슴':['breasts','large breasts'], '엉덩이':['ass'], '허벅지':['thighs'], '발':['feet','barefoot'],
  '임신':['pregnant'], '고양이귀':['cat ears','cat girl'], '여우귀':['fox ears','fox girl'],
  '엘프':['elf','pointy ears'], '악마':['demon girl','demon horns'], '헤일로':['halo'],
  '오크':['orc'], '고블린':['goblin'], '근육남':['muscular male'], '아저씨':['old man','ugly bastard'],
  '거구':['giant','size difference'], '몬스터':['monster'], '슬라임':['slime (substance)'], '수인':['furry','furry male'],
  '얼굴가림':['faceless male'], '금발':['blonde hair'], '은발':['grey hair','white hair'], '흑발':['black hair'],

  // 8) 체액 · 효과 · 배경 · 조명 · UC
  '땀':['sweat'], '정액':['cum'], '질내사정':['cum in pussy'], '얼굴사정':['facial'],
  '애액':['pussy juice'], '침':['saliva','drooling'], '타액':['saliva','saliva trail'], '김':['steam'],
  '침대':['on bed','bed','bedroom'], '침실':['bedroom'], '호텔':['hotel room','love hotel'],
  '욕실':['bathroom'], '화장실':['bathroom','toilet'], '교실':['classroom'], '온천':['onsen'],
  '소파':['couch'], '책상':['desk'], '거울':['mirror'], '창문':['window'],
  '역광':['backlighting'], '노을':['sunset'], '석양':['sunset'], '밤':['night'], '달빛':['moonlight'],
  '비':['rain','wet'], '어두운조명':['dim lighting','dark'], '그림자':['shadow'],
  '투명배경':['transparent background'], '단색배경':['simple background','white background'],
  '모자이크':['mosaic censoring','censored'], '검열':['censored','bar censor'], '워터마크':['watermark']
  };
  const HARD_JUNK=/(?:^|_)(?:commentary|translation_request|translated|check_translation|partially_translated|bad_(?:id|pixiv_id|twitter_id|link|source)|source_request|non-web_source|commission|variant_set|image_sample|md5_mismatch|revision|rescan|upscaled|check_commentary|missing_commentary|untranslatable_commentary|photoshop_\(medium\)|clip_studio_paint|ibispaint|procreate|paid_reward|patreon_reward|fanbox_reward|gumroad_reward|skeb_commission|username|twitter_logo|weibo_logo|patreon_logo|web_address|credits|credits_page|creator_connection|artist_self-reference|check_character|tagme|third-party_edit|artist_request|copyright_request|absurd_filesize)(?:$|_)/;
  const VIRTUAL_RULES=[
   ['uc',/^(?:censored|bar_censor|mosaic_censoring|convenient_censoring|watermark|signature|artist_name|artist_logo|character_signature|dated|lowres|worst_quality|bad_quality|bad_anatomy|bad_hands|extra_digits|fewer_digits|extra_limbs|jpeg_artifacts|scan_artifacts)$/],
   ['env',/^portrait_\(object\)$/],
   ['action',/^top-down_bottom-up$/],
   ['shot',/^(?:full_body|upper_body|lower_body|cowboy_shot|close-up|portrait|wide_shot|absurdly_wide_shot|very_wide_shot|medium_shot|dutch_angle|isometric|from_(?:front|side|behind|above|below|directly_above)|pov(?:_.*)?|.*_out_of_frame|cropped_(?:torso|legs|shoulders|head|arms|arm|body|face|hands|feet|wings|tail|hair)|.*_focus|tachi-e|profile|straight-on|depth_of_field|blurry_background|fisheye|4koma|2koma|3koma|split_screen|borderless_panels|letterboxed|pillarboxed|inset_border|fading_border|reference_sheet|multiple_views|side-by-side|symmetry|negative_space|split_crop)$/],
   ['env',/^(?:mirror_sex|car_sex|public_sex|underwater_sex)$/],
   ['cloth',/^(?:clothed_sex)$/],
   ['expr',/^(?:emotionless_sex|rough_sex|stealth_sex)$/],
   ['action',/^(?:legs_wrapped_around_waist|folded_legs|exhibitionism|bestiality)$/],
   ['pose',/(?:^|_)(?:sex|vaginal|anal|oral|fellatio|cunnilingus|paizuri|handjob|footjob|fingering|fisting|spitroast|cowgirl|missionary|doggystyle|facesitting|penetration|threesome|foursome|gangbang|group_sex|irrumatio|frottage|grinding|masturbation|bondage|shibari|bound(?:_.*)?|restraint|tentacle_sex|after_sex|69|mating_press|piledriver|spooning|prone_bone|standing_carry|pressed_against_glass|bent_over_desk)(?:$|_)/],
   ['action',/(?:^|_)(?:grab|grabbing|groping|touching|choking|strangling|spanking|slapping|hitting|kissing|kiss|hug|hugging|embrace|holding_hands|hand_on|hair_pull|pulling_another's)(?:_|$)/],
   ['undress',/(?:^|_)(?:nude|naked|topless|bottomless|undress(?:ed|ing)?|clothes_lift|skirt_lift|dress_lift|shirt_lift|panty_pull|pants_pull|shorts_pull|bra_pull|bra_lift|panties_aside|panties_down|panties_around_one_leg|clothes_pull|clothes_tug|unzipped|open_clothes|open_shirt|open_jacket|open_coat|open_kimono|open_robe|unbuttoned|disheveled|torn_clothes|ripped_.*|no_bra|no_panties|underwear_only|areola_slip|nipple_slip|strap_slip|wardrobe_malfunction|crotchless|exposed_.*|bare_shoulders|off_shoulder|see-through|half_undressed|lifted_hem|slipped_strap|clinging_fabric|sheer_fabric|translucent_clothes|damp_clothes|rumpled_clothes|body_contour)(?:$|_)/],
   ['expr',/^(?:looking_.*|eye_contact|averting_eyes|sideways_glance|staring|streaming_tears|ahegao|upper_teeth_only|lower_teeth_only|biting_own_lip|heavy_breathing)$/],
   ['action',/^(?:hands_up|hands_behind_back|arm_up|arms_up|arms_behind_back|head_rest|leg_lock|grabbing_own_.*|grabbing_sheets|holding_(?!hands$).*|reaching_.*|hugging_object)$/],
   ['action',/(?:^|_)(?:sucking|licking|biting|fondling|caressing|tweaking|pinching|nipple_tweak|nipple_pull|nipple_pinch|nipple_rub|nipple_stimulation|breast_squeeze|breast_grab|breast_press)(?:_|$)/],
   ['fx',/^(?:blurry|blurry_foreground|motion_blur|motion_lines|speed_lines|chromatic_aberration|bokeh|wet|wet_clothes|wet_skin|steam|sweat|cum(?:_.*)?|pussy_juice(?:_.*)?|saliva(?:_.*)?|drooling|stomach_bulge|body_blush|hickey|bite_mark)$/],
   ['cloth',/^(?:kimono|apron|armor|maid|fur_trim|buttons|detached_collar|dougi|school_uniform|lingerie|swimsuit|bikini|aqua_bow)$/],
   ['char',/^(?:halo|futanari|horse_girl|cat_girl|fox_girl|wolf_girl|demon_girl|yuri|makeup|piercing|tattoo|.*_ears|.*_tail|.*_horns|.*_wings|erune|viera|zora|squirrel_girl)$/],
   ['env',/^(?:transparent_background|on_bed|on_couch|on_floor|on_table|on_chair|on_grass|on_bench|in_bed|in_water|in_pool|in_bathtub)$/],['light',/^(?:highres|absurdres|official_art)$/]
  ];
  const SUB_TAB={atmosphere:'light',style:'light',complexity:'light',era:'light',shading:'light',
   interaction:'action',camera:'shot',expression:'expr',eyes:'expr',gesture:'action',posture:'action',
   kinetic:'action',combat:'action',physiological:'fx',layout:'uc',unclassified:'other',
   anatomy:'char',hair:'char',demographics:'char',animal:'char',appearance:'char'};
  function classifyTag(k,cat,sub){
   if(k==='uncensored')return {vtab:'other',isJunk:false};
   const hit=VIRTUAL_RULES.find(([,re])=>re.test(k))?.[0];
   const hard=HARD_JUNK.test(k)||cat==='other'&&(sub==='copyright'||sub==='character'&&/^(?:character_name|borrowed_character|name_connection|historical_name_connection|object_namesake|character_request)$/.test(k));
   const base=cat==='clothing'?'cloth':k==='fur_dataset'?'char':SUB_TAB[sub]||'env';
   const vtab=hit||(cat==='other'&&!SUB_TAB[sub]?'other':base);
   const isJunk=hard?!['uc','env','light','char','cloth'].includes(hit):!hit&&cat==='other'&&['meta','character','artist','copyright'].includes(sub);
   return {vtab,isJunk};
  }
  let smartByTag=new Map();
  const ensureSmartIndex=()=>state.loaded?state.idx:[];
  const recentKey='mb_search_recent_v1';
  let recent=[];
  try{const a=JSON.parse(localStorage.getItem(recentKey));if(Array.isArray(a))recent=a.filter(v=>typeof v==='string'&&v.trim()).slice(0,50);}catch(_){}
  function rememberTag(tag){
   const key=dispTag(tag).toLowerCase();
   learnTag(key);
   recent=[key,...recent.filter(t=>t!==key)].slice(0,50);
   try{localStorage.setItem(recentKey,JSON.stringify(recent));}catch(_){}
  }
  const EXTRA_W2_KO_SYN={
   '수영복':['swimsuit','bikini','school swimsuit','one-piece swimsuit'],
   '비키니':['bikini','string bikini','side-tie bikini bottom'],
   '교복':['school uniform','serafuku','sailor collar','blazer'],
   '메이드':['maid','maid headdress','maid apron'],
   '안경':['glasses','round eyewear','semi-rimless eyewear'],
   '트윈테일':['twintails','low twintails'],
   '포니테일':['ponytail','high ponytail','side ponytail'],
   '침대':['bed','on bed','pillow','bed sheet'],
   '해변':['beach','ocean','sand','wave'],
   '바다':['ocean','beach','water','horizon'],
   '카페':['cafe','coffee','cup'],
   '잠옷':['pajamas','nightgown','negligee'],
   '스타킹':['thighhighs','pantyhose','stockings'],
   '가터벨트':['garter belt','garter straps'],
   '고양이귀':['cat ears','animal ears','cat girl'],
   '여우귀':['fox ears','animal ears','fox girl'],
   '천사':['angel','angel wings','halo'],
   '악마':['demon','demon horns','demon wings','demon tail'],
   '클로즈업':['close-up','portrait','face focus'],
   '전신':['full body','standing'],
   '반신':['upper body','cowboy shot'],
   '로우앵글':['from below','low angle'],
   '하이앵글':['from above','high angle'],
   '뒤태':['from behind','looking back','back'],
   '옆모습':['from side','profile'],
   '땀':['sweat','sweatdrop','wet skin'],
   '네온':['neon lights','cyberpunk','glowing'],
   '옥상':['rooftop','fence','sky'],
   '도서관':['library','bookshelf','book'],
   '신사':['shrine','torii']
  };
  const VERIFIED_SEARCH_ALIASES=(typeof mb5101SearchAliases!=='undefined'&&mb5101SearchAliases)?mb5101SearchAliases:{};
  const UNIFIED_KO_SYN={__proto__:null};
  const mergeSynMap=(src,front=false)=>{
   for(const [k,vals] of Object.entries(src||{})){
    const nk=String(k||'').trim().toLowerCase();
    if(!nk)continue;
    const normVals=(Array.isArray(vals)?vals:[vals]).map(v=>String(v||'').trim().toLowerCase().replace(/_/g,' ')).filter(Boolean);
    if(!UNIFIED_KO_SYN[nk])UNIFIED_KO_SYN[nk]=[];
    if(front){
     for(let i=normVals.length-1;i>=0;i--){
      const v=normVals[i];
      const idx=UNIFIED_KO_SYN[nk].indexOf(v);
      if(idx>=0)UNIFIED_KO_SYN[nk].splice(idx,1);
      UNIFIED_KO_SYN[nk].unshift(v);
     }
    }else{
     for(const v of normVals)if(!UNIFIED_KO_SYN[nk].includes(v))UNIFIED_KO_SYN[nk].push(v);
    }
   }
  };
  mergeSynMap(VERIFIED_SEARCH_ALIASES,true);
  mergeSynMap(KO_SYNONYM_MAP);
  mergeSynMap(KO_SYNONYMS);
  mergeSynMap(PHRASE_SYNONYMS);
  mergeSynMap(EXTRA_W2_KO_SYN);
  mergeSynMap(VERIFIED_SEARCH_ALIASES,true);
  const choTargets=new Map();
  const addChoEntries=(obj,front=false)=>{
   for(const [key,tags] of Object.entries(obj||{})){
    const c=IS_CHO_ONLY_RE.test(key)?key:toKoChosung(key);
    if(c.length>=2){
     const prev=choTargets.get(c)||[];
     const list=Array.isArray(tags)?tags:[tags];
     if(front){
      for(let i=list.length-1;i>=0;i--){
       const t=list[i],idx=prev.indexOf(t);
       if(idx>=0)prev.splice(idx,1);
       prev.unshift(t);
      }
     }else{
      for(const t of list)if(!prev.includes(t))prev.push(t);
     }
     choTargets.set(c,prev);
    }
   }
  };
  addChoEntries(UNIFIED_KO_SYN,false);
  addChoEntries(VERIFIED_SEARCH_ALIASES,true);

  function editDistLe2(a,b){
   const la=a.length,lb=b.length;
   if(Math.abs(la-lb)>2)return 3;
   let prev=new Array(lb+1);
   let cur=new Array(lb+1);
   let pprev=new Array(lb+1);
   for(let j=0;j<=lb;j++)prev[j]=j;
   for(let i=1;i<=la;i++){
    cur[0]=i;
    let rowMin=i;
    for(let j=1;j<=lb;j++){
     const cost=a[i-1]===b[j-1]?0:1;
     let v=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+cost);
     if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]){
      v=Math.min(v,pprev[j-2]+1);
     }
     cur[j]=v;
     if(v<rowMin)rowMin=v;
    }
    if(rowMin>2)return 3;
    const tmp=pprev;pprev=prev;prev=cur;cur=tmp;
   }
   return prev[lb];
  }
  const proSyn={__proto__:null,...UNIFIED_KO_SYN,'누빔':['quilted jacket','quilted coat','padded coat'],'서서':['standing','standing doggystyle'],'서':['standing','standing doggystyle'],
   'ㅅㅅ':['standing','standing doggystyle',...(choTargets.get('ㅅㅅ')||[])],
   'ㄷㄱ':['doggystyle','standing doggystyle',...(choTargets.get('ㄷㄱ')||[])],
   '도기':['doggystyle','sex from behind','standing doggystyle'],'도기자세':['doggystyle']};
  const KNOWN_TYPO={__proto__:null,dogistyle:'doggystyle',mishenary:'missionary'};
  function proVariants(word){
   const exact=proSyn[word]||choTargets.get(word)||[];
   const reverse=mb560Query.keyboard(word);
   const fromKey=proSyn[reverse]||[];
   const vals=new Set([word,...exact]);
   if(reverse&&reverse!==word)vals.add(reverse);
   for(const t of fromKey)vals.add(t);
   let i=0;
   if(/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(word)&&word.length>=2&&!/^[ㄱ-ㅎ]+$/.test(word)){
    const j=toCompatJamo(word);
    const variants=proSynEntries.filter(([k,jamo])=>k.startsWith(word)||jamo.startsWith(j));
    for(const [, , list] of variants)for(const v of list){vals.add(v);if(++i>=48)return vals;}
   }
   return vals;
  }
  const proSynEntries=Object.entries(proSyn).map(([key,values])=>[key,toCompatJamo(key),values]);
  let searchIndex=null;
  const FOCUS_CONFLICTS=[
   ['standing','lying'],['standing','sitting'],['standing','kneeling'],['standing','squatting'],['standing','all fours'],['lying','sitting'],
   ['lying','kneeling'],['lying','all fours'],['sitting','all fours'],['nude','fully clothed'],['nude','school uniform'],
   ['nude','armor'],['topless','fully clothed'],['indoors','outdoors'],['day','night'],['sunlight','night'],
   ['pov','third-person'],['from above','from below'],['doggystyle','missionary'],['doggystyle','cowgirl position'],['missionary','cowgirl position'],
   ['monochrome','colorful'],['open mouth','closed mouth'],['open eyes','closed eyes'],
   ['short hair','long hair'],['wet','dry'],['solo','multiple girls'],['solo','multiple boys'],
   ['close-up','wide shot'],['full body','portrait']
  ];
  const proConflicts=new Map();
  const addConflictPair=(a,b)=>{for(const [x,y] of [[a,b],[b,a]]){const list=proConflicts.get(x)||[];if(!list.includes(y))list.push(y);proConflicts.set(x,list);}};
  for(const [a,b] of FOCUS_CONFLICTS)addConflictPair(a,b);
  if(typeof mb560Antonyms!=='undefined'){for(const [a,b] of mb560Antonyms)addConflictPair(a,b);}
  function sourceUsage(){
   try{
    const raw=JSON.parse(localStorage.getItem('mb_tag_usage_v1')||'{}');
    return new Map(Object.entries(raw||{}).filter(([,v])=>Number.isFinite(v?.count)&&v.count>0&&Number.isFinite(v.lastUsedAt))
     .sort((a,b)=>b[1].lastUsedAt-a[1].lastUsedAt).slice(0,500));
   }catch(_){return new Map();}
  }
  const tagUsage=sourceUsage();
  function learnTag(tag){
   const key=mb560Query.fold(tag);
   if(!key||key.length>220)return;
   const count=Math.min(100000,(tagUsage.get(key)?.count||0)+1);
   tagUsage.delete(key);tagUsage.set(key,{count,lastUsedAt:Date.now()});
   if(tagUsage.size>500){
    const oldest=[...tagUsage].reduce((a,b)=>a[1].lastUsedAt<=b[1].lastUsedAt?a:b)[0];tagUsage.delete(oldest);
   }
   try{localStorage.setItem('mb_tag_usage_v1',JSON.stringify(Object.fromEntries(tagUsage)));}catch(_){}
  }
  function rememberPresetTags(text){
   window.rdSceneEngine.filterNaiAst(text,n=>{learnTag(n.norm);return true;});
  }
  function castSearchContext(){
   const f=castSlots.filter(isFemaleCastSlot).length;
   const m=castSlots.filter(s=>!isFemaleCastSlot(s)&&(inferPartnerKind(s)==='male'||slotHasTag(s,HUMAN_MALE_TAG))).length;
   return f>=2&&!m?'female':m>=2&&!f?'male':f===1&&m===1?'pair':castSlots.length===1?'solo':'';
  }
  const CAST_BOOST={
   female:/^(?:yuri|multiple girls|\d+girls|girl on girl)\b/,
   male:/^(?:yaoi|multiple boys|\d+boys|boy on boy)\b/,
   pair:/^(?:hetero|couple|male female|man and woman)\b/,
   solo:/^(?:solo|standing|sitting|portrait|looking at viewer)\b/
  };
  function searchCodexSmart(rawQuery,opts={}){
   const tab=opts.tabId||opts.vtab||'all',raw=mb560Query.fold(rawQuery);
   const result={rows:[],fallbackRows:[],crossTabTags:new Set(),fuzzy:false,extracted:[],synth:null,uc:null,corrections:[],popular:[],completions:[],relatedSeeds:[],tabId:tab,indexingStage:state.indexStage};
   if(!raw){
    const topList=mb560Top.get(tab)||[];
    if(topList.length){result.rows=topList.map(r=>r.r);return result;}
   }
   if(state.indexStage===1&&!searchIndex&&raw){
    const hits=[],seen=new Set();
    const pushRow=r=>{if(!r)return;const k=normKey(r[10]||r[0]);if(!k||seen.has(k))return;seen.add(k);hits.push(r);};
    const norm=mb560Query.compact(raw);
    const verified=VERIFIED_SEARCH_ALIASES[raw]||VERIFIED_SEARCH_ALIASES[norm]||null;
    if(verified){for(const vt of verified){const rec=smartByTag.get(vt);if(rec)pushRow(rec.r);}}
    const exactRec=smartByTag.get(raw)||smartByTag.get(norm);
    if(exactRec)pushRow(exactRec.r);
    const byTagRow=state.byTag.get(normKey(raw));
    if(byTagRow)pushRow(byTagRow);
    const byAliasRow=state.byAlias.get(normKey(raw));
    if(byAliasRow)pushRow(byAliasRow);
    const koHits=state.coreExactKo?.get(norm)||[];
    for(const r of koHits)pushRow(r);
    const synTargets=proSyn[raw]||proSyn[norm]||[];
    for(const st of synTargets){const rec=smartByTag.get(st);if(rec)pushRow(rec.r);}
    result.rows=hits;
    return result;
   }
   const idx=ensureSmartIndex();if(!idx.length||!searchIndex)return result;
   const local=r=>tab==='all'||r.vtab===tab||(tab==='cloth_all'&&(r.vtab==='cloth'||r.vtab==='undress'))||tab==='char'&&(r.cat==='creature'||r.sub==='eyes');
   const ok=r=>!(tab==='uc'&&r.tag==='uncensored')&&(!r.isJunk||tab==='all'&&r.tag===raw);
   const popular=()=>mb560Top.get(tab)||[];
   if(!raw){result.rows=popular().map(r=>r.r);return result;}
   const p=mb560Query.parse(raw,proSyn,state.coreExactKo);
   const contexts=CAST_BOOST[castSearchContext()],now=Date.now();
   // 4-tier ranking hierarchy: personal usage & current-tab boost only adjust score within the same tier
   const rank=(rec,tier,intent=0)=>{
    const use=tagUsage.get(rec.nai||rec.tag)||tagUsage.get(rec.tag);
    const personal=use?Math.min(40,Math.log2(use.count+1)*11+9*Math.exp(-Math.max(0,now-use.lastUsedAt)/1209600000)):0;
    const tabBoost=tab!=='all'&&local(rec)?22:0;
    return {rec,tier,score:intent+tabBoost+rec.pop*5+(contexts?.test(rec.tag)?12:0)+personal-(rec.vtab==='other'?10:0)};
   };
   const order=(a,b)=>a.tier-b.tier||b.score-a.score||b.rec.cnt-a.rec.cnt||a.rec.k.localeCompare(b.rec.k);
   function recordsFor(word){
    const targets=proVariants(word),ids=new Set(),exact=new Set();
    for(const alt of targets){
     const match=smartByTag.get(alt);
     if(match)exact.add(match);
     if(match&&alt!==word)continue;
     const k=mb560Query.compact(alt);
     for(const i of mb560Query.posting(k,searchIndex,toCompatJamo))ids.add(i);
    }
    const norm=mb560Query.compact(word);
    const verified=VERIFIED_SEARCH_ALIASES[word]||VERIFIED_SEARCH_ALIASES[norm]||null;
    const preferred=verified||proSyn[word]||proSyn[norm]||choTargets.get(word)||proSyn[mb560Query.keyboard(word)]||[];
    const strongest=preferred.find(key=>smartByTag.has(key));
    const verifiedTop=verified?verified.find(key=>smartByTag.has(key)):null;
    return {targets,ids,exact,strongest,verifiedTop,norm,word,jamo:toCompatJamo(norm)};
   }
   // Returns {tier: 1..4, intent: number} or null
   function scoreTerm(r,t){
    if(r.tag===t.word||r.nai===t.word)return {tier:1,intent:140};
    if(t.verifiedTop&&(r.tag===t.verifiedTop||r.nai===t.verifiedTop))return {tier:1,intent:135};
    const isKo=/[가-힣]/.test(t.word);
    const isCho=IS_CHO_ONLY_RE.test(t.word);
    if((isKo||isCho)&&t.strongest&&(r.tag===t.strongest||r.nai===t.strongest))return {tier:1,intent:115};
    if(isKo&&r.kwsNS.includes(t.norm))return {tier:1,intent:90};
    if(t.exact.has(r))return {tier:2,intent:80};
    if(isCho){
     if(r.kwsCho.some(k=>k===t.norm))return {tier:2,intent:70};
     if(r.kwsCho.some(k=>k.startsWith(t.norm)))return {tier:3,intent:40};
     if(r.kwsCho.some(k=>k.includes(t.norm)))return {tier:4,intent:15};
     return null;
    }
    if(r.tagWords.includes(t.word)||r.aliases.includes(t.word))return {tier:2,intent:65};
    if(r.tagNS.startsWith(t.norm)||r.nai.startsWith(t.word)||r.kwsNS.some(k=>k.startsWith(t.norm)))return {tier:3,intent:50};
    if(isKo&&r.kwsNS.some(k=>k.includes(t.norm)))return {tier:4,intent:35};
    if(r.tagNS.includes(t.norm)||r.nai.includes(t.word)||r.kwsJamo.some(k=>k.includes(t.jamo))||r.aliases.some(x=>x.includes(t.word)))return {tier:4,intent:20};
    if(t.word.length>=3&&r.descNS.includes(t.norm))return {tier:4,intent:8};
    return null;
   }
   const exclusions=p.exclusions.map(recordsFor),terms=p.terms.map(recordsFor);
   const allow=r=>ok(r)&&!exclusions.some(x=>scoreTerm(r,x));
   function match(ts,cap=800){
    if(!ts.length)return [];
    const phrase=ts.map(t=>t.word).join(' ');
    const phraseNorm=mb560Query.compact(phrase);
    const phraseVerified=VERIFIED_SEARCH_ALIASES[phrase]||VERIFIED_SEARCH_ALIASES[phraseNorm]||null;
    const phraseVerifiedRec=phraseVerified?smartByTag.get(phraseVerified[0]):null;
    const phraseDirectRec=smartByTag.get(phrase)||null;
    const phraseSynTags=proSyn[phrase]||proSyn[phraseNorm]||null;
    const phraseSynRec=phraseSynTags?smartByTag.get(phraseSynTags[0]):null;
    const lists=ts.map(t=>t.ids).sort((a,b)=>a.size-b.size);
    let ids=lists[0];
    if(lists.length>1)ids=new Set([...ids].filter(i=>lists.every(l=>l.has(i))));
    const exact=new Set(ts.flatMap(t=>[...t.exact]));
    if(phraseVerifiedRec)exact.add(phraseVerifiedRec);
    if(phraseDirectRec)exact.add(phraseDirectRec);
    if(phraseSynRec)exact.add(phraseSynRec);
    const candidates=new Set([...exact,...(ids.size<=cap?[...ids].map(i=>idx[i]):
     [...ids].slice(0,cap).map(i=>idx[i]))]);
    const hits=[];
    const score=r=>{
     if(!allow(r))return;
     const direct=r.tag===phrase||r.nai===phrase;
     if(direct){hits.push(rank(r,1,180));return;}
     if(phraseVerifiedRec&&r===phraseVerifiedRec){hits.push(rank(r,1,165));return;}
     if(phraseSynRec&&r===phraseSynRec){hits.push(rank(r,1,155));return;}
     if(ts.length>1&&/[가-힣]/.test(phrase)&&r.kwsNS.includes(phraseNorm)){hits.push(rank(r,1,145));return;}
     const all=ts.map(t=>scoreTerm(r,t));
     if(all.every(Boolean)){
      let tier;
      if(ts.length===1){
       tier=all[0].tier;
      }else{
       const lastTier=all[all.length-1].tier;
       const initMax=Math.max(...all.slice(0,-1).map(x=>x.tier));
       tier=initMax<=2&&lastTier<=2?2:initMax<=2&&lastTier===3?3:4;
      }
      const intentSum=Math.round(all.reduce((acc,x)=>acc+x.intent,0)/all.length);
      hits.push(rank(r,tier,intentSum));
     }
    };
    for(const r of candidates)score(r);
    if(!hits.length&&!ids.size&&ts.length===1&&ts[0].norm.length>=3&&/[가-힣]/.test(ts[0].word)){
     const fallback=popular();
     for(let i=0;i<Math.min(fallback.length,800);i++)if(!candidates.has(fallback[i]))score(fallback[i]);
    }
    return hits.sort(order);
   }
   let ucMatched=[];
   if(p.uc.length){
    ucMatched=match(p.uc.map(recordsFor));
    const rec=ucMatched[0]?.rec;
    result.uc=rec?.nai||rec?.tag||(/^[a-z0-9][a-z0-9 _-]{0,79}$/i.test(p.uc.join(' '))?p.uc.join(' '):null);
    if(result.uc==='uncensored')result.uc=null;
   }
   const compoundInput=(!p.uc.length&&!p.exclusions.length)?raw:p.terms.join(' ');
   const synthesized=mb560Query.compound(compoundInput,smartByTag);
   let matches=terms.length?match(terms):ucMatched.length?ucMatched:exclusions.length?popular().slice(0,800).filter(allow).map(r=>rank(r,4)):[];
   if(synthesized?.record&&allow(synthesized.record)){
    matches=[rank(synthesized.record,1,195),...matches.filter(h=>h.rec!==synthesized.record)];
   }else if(synthesized?.tags){
    const hasDirectPhrase=matches.length>0&&matches[0].tier===1&&matches[0].score>=140;
    result.synth=synthesized.tags;
    const synthRecs=(synthesized.records||synthesized.tags.map(t=>smartByTag.get(t))).filter(r=>r&&allow(r));
    if(synthRecs.length){
     if(hasDirectPhrase){
      const existing=new Set(matches.map(h=>h.rec));
      matches=[...matches,...synthRecs.filter(r=>!existing.has(r)).map((r,i)=>rank(r,2,120-i*5))];
     }else{
      const synthSet=new Set(synthRecs);
      matches=[...synthRecs.map((r,i)=>rank(r,1,190-i*5)),...matches.filter(h=>!synthSet.has(h.rec))];
     }
    }
   }
   if(!matches.length&&!result.synth&&terms.length>=2){
    result.extracted=[...new Set(terms.slice(0,6).map(t=>{
     const h=match([t])[0];
     return (h&&h.tier<=2)?h.rec:null;
    }).filter(Boolean).map(r=>r.nai||r.tag))];
   }
   if(matches.length<3&&terms.length===1&&!p.uc.length){
    const t=terms[0],s=t.norm,isKo=/[가-힣]/.test(s);
    const probe=isKo?t.jamo:s;
    const limit=probe.length>=7?2:1;
    if(probe.length>=4&&s.length<=40){
     const candidates=new Set(),known=smartByTag.get(KNOWN_TYPO[s]);
     if(known)candidates.add(known);
     if(!known){
      if(isKo){
       for(let i=0;i<probe.length-1;i++){
        const rows=searchIndex.jamo2?.get(probe.slice(i,i+2))||[];
        if(rows.length>2500)continue;
        for(const j of rows)if(candidates.size<1200)candidates.add(idx[j]);
       }
      }else{
       for(let i=0;i<s.length-1;i++){
        const rows=mb560Query.posting(s.slice(i,i+2),searchIndex,toCompatJamo);
        if(rows.size>2500)continue;
        for(const j of rows)if(candidates.size<1200)candidates.add(idx[j]);
       }
      }
     }
     const fuzzy=[];
     for(const r of candidates){
      if(!allow(r)||matches.some(h=>h.rec===r))continue;
      const near=(isKo?r.kwsJamo:[r.tagNS,...r.tagWords]).some(v=>v&&Math.abs(v.length-probe.length)<=limit&&editDistLe2(probe,v)<=limit);
      if(r===known||near)fuzzy.push(rank(r,4,r===known?75:0));
     }
     fuzzy.sort(order);result.fuzzy=!!fuzzy.length;
     if(!matches.length)result.corrections=fuzzy.slice(0,3).map(x=>x.rec.nai||x.rec.tag);
     matches.push(...fuzzy.slice(0,10));
    }
   }
   const inTab=matches.filter(h=>local(h.rec));
   const outside=matches.filter(h=>!local(h.rec));
   // Strictly separate in-tab results from full-codex cross-tab results (never mix cross-tab into inTab)
   const promoteOutside=[];
   if(promoteOutside.length){
    const promSet=new Set(promoteOutside);
    for(const h of promoteOutside)result.crossTabTags.add(mb560Query.fold(dispTag(h.rec.r[10]||h.rec.r[0])));
    const merged=promoteOutside.concat(inTab).sort(order);
    result.rows=merged.map(h=>h.rec.r);
    result.fallbackRows=outside.filter(h=>!promSet.has(h)).slice(0,60).map(h=>h.rec.r);
   }else{
    result.rows=inTab.map(h=>h.rec.r);
    result.fallbackRows=outside.slice(0,60).map(h=>h.rec.r);
   }
   const first=matches[0];
   // Verified short-query completions (<= 3 chips, including 2-char Korean queries like '포니' -> '포니테일')
   if(/^[가-힣]{1,2}$/.test(raw)){
    const names=new Map();
    const addName=name=>{
     const clean=String(name||'').trim();
     const key=mb560Query.compact(clean);
     if(!clean||clean===raw||!clean.startsWith(raw)||names.has(key))return;
     names.set(key,clean);
    };
    const byPopularity=(a,b)=>b.rec.cnt-a.rec.cnt||b.rec.pop-a.rec.pop||a.key.localeCompare(b.key,'ko');
    const curated=[];
    for(const [key,,values] of proSynEntries){
     if(key===raw||!key.startsWith(raw))continue;
     const rec=values.map(v=>smartByTag.get(v)).find(r=>r&&allow(r));
     if(rec)curated.push({key,rec});
    }
    curated.sort(byPopularity);
    const localCur=curated.filter(x=>local(x.rec));
    const otherCur=curated.filter(x=>!local(x.rec));
    for(const x of [...localCur,...otherCur]){
     addName(x.key);
     if(names.size>=3)break;
    }
    if(names.size<3){
     const orderedRows=[...result.rows.slice(0,12),...result.fallbackRows.slice(0,8)];
     for(const row of orderedRows){
      for(const name of cleanKoTokens(row[6],dispTag(row[0]))){
       if(name.startsWith(raw)&&name!==raw)addName(name);
       if(names.size>=3)break;
      }
      if(names.size>=3)break;
     }
    }
    result.completions=[...names.values()].slice(0,3);
   }
   const short=/^[가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]$/i.test(raw);
   if(first&&!p.uc.length&&(!short||first.tier<=1)){
    const seeds=matches.filter(h=>h.tier<=Math.min(3,first.tier+1));
    result.relatedSeeds=[...new Set(seeds.slice(0,first.tier<=2?2:1).map(h=>h.rec.nai||h.rec.tag))];
   }
   result.popular=popular().filter(allow).slice(0,4).map(r=>r.nai||r.tag);
   return result;
  }
  const mb560Top=new Map();
  function orderPopular(index){
   const byPop=(a,b)=>b.pop-a.pop||b.cnt-a.cnt;
   for(const id of [...TAB_TAG_IDS,'all']){
    const list=id==='all'?index.filter(r=>!r.isJunk):(searchIndex.byTab.get(id)||[]).map(i=>index[i]);
    mb560Top.set(id,list.filter(r=>id!=='uc'||r.tag!=='uncensored').sort(byPop));
   }
   mb560Top.set('cloth_all',[...(mb560Top.get('cloth')||[]),...(mb560Top.get('undress')||[])].sort(byPop));
  }

  const GENERIC_RECENT_KO=new Set(['성행위','소매','손자세','팔자세','다리자세','앉기','서기','눕기','체위','망토','테두리']);
  const GENERIC_DISPLAY_KO=new Set(['소매','장갑','원피스','포니테일','성행위','손자세','팔자세','다리자세','앉기','서기','눕기','체위','망토','테두리','신발','모자','치마','바지','셔츠','드레스','머리','눈','표정']);
  const META_KW_NOISE=new Set(['개념그룹','사물그룹','신체특징','일반태그','기타태그','카테고리','메타태그','의상그룹','패션그룹','신체그룹','상황그룹','행위그룹','신체부위','의상상태','신체강조']);
  const META_KW_SOFT=new Set(['의상','포즈','행위','교복','모자','액세서리','리본','배경','소품','표정','동작','신체','의복','액션','텍스트','격투기술','강조','노출','상태','자세','장소','장식','학교 교복','별자리 기호','눈 특징','머리 장식','머리장식','헤어스타일','피부색','옷깃','디자인','도구','직업','위치','용기','설정','테마','색상테마','눈표현','입표현','행위 이후','들기','무늬','색상','레그웨어','효과','종족','성격','나이','신체표현','배경요소']);
  function cleanKoTokens(raw,tag){
   const foldTag=mb560Query.fold(tag||'');
   const seen=new Set(),out=[],soft=[];
   for(const part of String(raw||'').split(',')){
    const t=part.trim();
    if(!t||META_KW_NOISE.has(t)||!/[가-힣]/.test(t))continue;
    const fk=mb560Query.fold(t);
    if(!fk||(foldTag&&fk===foldTag)||seen.has(fk))continue;
    seen.add(fk);
    if(META_KW_SOFT.has(t))soft.push(t);
    else out.push(t);
   }
   return out.length?out:soft;
  }
  function pickDisplayKo(toks,tag=''){
   if(!toks||!toks.length)return '';
   let idx=toks.findIndex(t=>!GENERIC_DISPLAY_KO.has(t));
   if(idx<0)idx=0;
   const t0=toks[idx];
   const tagStr=String(tag||'');
   if((/[_\s\-()]/.test(tagStr)||/^\d/.test(tagStr))&&idx+1<toks.length){
    const t1=toks[idx+1];
    const c0=t0.replace(/\s+/g,''),c1=t1.replace(/\s+/g,'');
    if(c0&&c1.includes(c0)&&c1.length>c0.length&&t1.length<=14)return t1;
   }
   return t0;
  }

  /* v5.13.2 User Long-Press Tag Override Store (Korean label, sub-category move, hide) */
  const MB513_TAG_OV_KEY='mb513_user_tag_overrides_v1';
  let mb513TagOvCache=null;
  function readUserTagOverrides(){
   if(mb513TagOvCache)return mb513TagOvCache;
   try{
    const raw=JSON.parse(localStorage.getItem(MB513_TAG_OV_KEY)||'{}');
    mb513TagOvCache=(raw&&typeof raw==='object'&&!Array.isArray(raw))?raw:{};
   }catch(_){mb513TagOvCache={};}
   return mb513TagOvCache;
  }
  function saveUserTagOverrides(map){
   const next=map||{};
   try{
    localStorage.setItem(MB513_TAG_OV_KEY,JSON.stringify(next));
    mb513TagOvCache=next;
    return true;
   }catch(_){return false;}
  }
  function getUserTagOverride(tag){
   const k=normKey(tag);
   return k?(readUserTagOverrides()[k]||null):null;
  }
  let mb513ActiveCodexRefresh=null;
  function bindTagLongPress(el,tag,tabId,onSaved){
   if(!el||!tag)return;
   let tId=0,sx=0,sy=0,armed=false,suppressClick=false;
   const clearT=()=>{if(tId){clearTimeout(tId);tId=0;}};
   const disarm=()=>{clearT();armed=false;el.classList.remove('mb513-lp-arming');};
   el.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    if(e.target!==el&&e.target?.closest?.('.mb401-mini-btn,.mb401-rel-chip'))return;
    suppressClick=false;sx=e.clientX;sy=e.clientY;
    disarm();
    tId=setTimeout(()=>{
     tId=0;armed=true;
     el.classList.add('mb513-lp-arming');
     try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
    },420);
   });
   el.addEventListener('pointermove',e=>{
    if(!tId&&!armed)return;
    if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)disarm();
   });
   el.addEventListener('pointerup',()=>{
    const wasArmed=armed;
    disarm();
    if(wasArmed){
     suppressClick=true;
     openTagOverrideModal(tag,tabId,onSaved);
     setTimeout(()=>{suppressClick=false;},120);
    }
   });
   el.addEventListener('pointercancel',disarm);
   el.addEventListener('contextmenu',e=>{e.preventDefault();});
   el.addEventListener('click',e=>{
    if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}
   },true);
  }
  function openTagOverrideModal(tag,tabId,onSaved){
   const old=$('mb513-tag-ed-dlg');if(old)old.remove();
   const k=normKey(tag);
   if(!k)return;
   const cur=getUserTagOverride(tag)||{};
   const dlg=ep(node('dialog','mb513-tag-ed-dlg','mb513-tag-ed-dlg'));
   dlg.setAttribute('aria-label','태그 편집');
   const closeDlg=()=>{try{dlg.close();}catch(_){} dlg.remove();};
   dlg.addEventListener('close',()=>{if(dlg.isConnected)dlg.remove();},{once:true});
   const head=node('div',null,'mb513-tag-ed-hd');
   const titleWrap=node('div',null,'mb513-tag-ed-tw');
   titleWrap.append(
    node('strong',null,'mb513-tag-ed-title','태그 직접 수정'),
    node('span',null,'mb513-tag-ed-en',dispTag(tag))
   );
   const xBtn=button('×',closeDlg);
   xBtn.className='mb513-tag-ed-x';
   xBtn.setAttribute('aria-label','닫기');
   head.append(titleWrap,xBtn);

   const body=node('div',null,'mb513-tag-ed-body');
   const koLbl=node('label',null,'mb513-tag-ed-lbl','한글 표시 이름');
   const koInp=node('input',null,'mb401-input mb513-tag-ed-inp');
   koInp.type='text';koInp.maxLength=36;
   koInp.placeholder='비우면 기본 한글명 사용';
   koInp.value=cur.ko||getKoForTag(tag)||'';
   body.append(koLbl,koInp);

   const subList=tabId==='cloth_all'
    ?[...(SUB_FILTERS.undress||[]).map(([lbl])=>[lbl,'undress']),...(SUB_FILTERS.cloth||[]).map(([lbl])=>[lbl,'cloth'])]
    :(SUB_FILTERS[tabId]||[]).map(([lbl])=>[lbl,tabId]);
   let selSub=(cur.sub&&(cur.subTab===tabId||(tabId==='cloth_all'&&(cur.subTab==='cloth'||cur.subTab==='undress'))))?cur.sub:'';
   let selSubTab=selSub?(cur.subTab||tabId):'';
   if(subList.length){
    body.append(node('label',null,'mb513-tag-ed-lbl','세부 분류 이동'));
    const subWrap=node('div',null,'mb513-tag-ed-subs');
    const opts=[['','자동 (기본)',''],...subList.map(([lbl,st])=>[lbl,lbl,st])];
    const paintSubs=()=>{
     subWrap.replaceChildren();
     for(const [val,lbl,st] of opts){
      const sb=button(lbl,()=>{selSub=val;selSubTab=st;paintSubs();});
      sb.className='mb513-tag-ed-sub'+(selSub===val?' active':'');
      sb.setAttribute('aria-pressed',String(selSub===val));
      subWrap.append(sb);
     }
    };
    paintSubs();
    body.append(subWrap);
   }

   const hideRow=node('label',null,'mb513-tag-ed-chk');
   const hideChk=document.createElement('input');
   hideChk.type='checkbox';
   hideChk.checked=Boolean(cur.hidden);
   hideRow.append(hideChk,node('span',null,null,'이 태그 도감 목록에서 숨기기'));
   body.append(hideRow);

   const foot=node('div',null,'mb513-tag-ed-foot');
   const resetBtn=button('기본값 복원',()=>{
    const map={...readUserTagOverrides()};
    delete map[k];
    if(!saveUserTagOverrides(map)){window.rdToast?.('설정을 저장하지 못했어요','warn');return;}
    closeDlg();
    if(typeof onSaved==='function')onSaved();
    try{mb513ActiveCodexRefresh?.();}catch(_){}
    window.rdRefreshCanvasQuickSheet?.();
    window.rdSyncCanvasDock?.();
    window.rdMb401Codex?.syncGlobalSearch?.();
    window.rdToast?.('기본 태그 설정으로 복원했어요','ok');
   });
   resetBtn.className='mb513-preset-act-btn';
   const saveBtn=button('저장',()=>{
    const map={...readUserTagOverrides()};
    const nextKo=(koInp.value||'').trim().slice(0,36);
    const entry={};
    if(nextKo)entry.ko=nextKo;
    if(subList.length){
     if(selSub){entry.sub=selSub;entry.subTab=selSubTab||tabId;}
    }else if(cur.sub&&cur.subTab){
     entry.sub=cur.sub;entry.subTab=cur.subTab;
    }
    if(hideChk.checked)entry.hidden=true;
    if(Object.keys(entry).length)map[k]=entry;
    else delete map[k];
    if(!saveUserTagOverrides(map)){window.rdToast?.('설정을 저장하지 못했어요','warn');return;}
    closeDlg();
    if(typeof onSaved==='function')onSaved();
    try{mb513ActiveCodexRefresh?.();}catch(_){}
    window.rdRefreshCanvasQuickSheet?.();
    window.rdSyncCanvasDock?.();
    window.rdMb401Codex?.syncGlobalSearch?.();
    window.rdToast?.('태그 설정을 저장했어요','ok');
   });
   saveBtn.className='mb513-preset-act-btn is-primary';
   koInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();saveBtn.click();}});
   foot.append(resetBtn,saveBtn);

   dlg.append(head,body,foot);
   dlg.addEventListener('click',e=>{if(e.target===dlg)closeDlg();});
   document.body.append(dlg);
   try{dlg.showModal();}catch(_){dlg.setAttribute('open','');}
   koInp.focus();
  }

  function getKoForTag(tag,fallbackKo){
   const uOv=getUserTagOverride(tag);
   if(uOv?.ko)return uOv.ko;
   const k=String(tag||'').trim().toLowerCase().replace(/_/g,' ');
   const ov=koOverrideMap.get(k)||koOverrideMap.get(k.replace(/\s+/g,'_'));
   if(ov?.ko)return ov.ko;
   if(fallbackKo){
    const cleaned=cleanKoTokens(fallbackKo,tag);
    if(cleaned.length)return pickDisplayKo(cleaned,tag);
    if(/[가-힣]/.test(fallbackKo))return fallbackKo;
   }
   const rec=smartByTag.get(k);
   if(rec){
    const toks=cleanKoTokens(rec.r[6],tag);
    if(toks.length)return pickDisplayKo(toks,tag);
    const d=String(rec.r[5]||'').trim();
    if(d&&/[가-힣]/.test(d))return d.split(/[,.(]/)[0].trim().slice(0,24);
   }
   const m=lookupMeta(tag);
   if(m?.desc&&/[가-힣]/.test(m.desc))return String(m.desc).split(/[,.(]/)[0].trim().slice(0,24);
   return '';
  }
  function searchChipName(tag,ko){
   return /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ko||'')&&mb560Query.fold(ko)!==mb560Query.fold(tag)?ko:tag;
  }
  function disambiguateChipLabels(items){
   const counts=new Map();
   for(const it of items){
    const base=searchChipName(it.tag,it.ko);
    counts.set(base,(counts.get(base)||0)+1);
   }
   return items.map(it=>{
    const base=searchChipName(it.tag,it.ko);
    const dup=(counts.get(base)||0)>1&&mb560Query.fold(base)!==mb560Query.fold(it.tag);
    return {...it,label:dup?(base+' · '+it.tag):base};
   });
  }
  function paintSearchPill(b,label,title=label){
   b.title=title;
   b.classList.add('mb563-chip');
   b.append(node('span',null,'mb563-chip-face',label));
   return b;
  }
  function getRoleBadgeInfo(tag,isCard=false){
   const raw=String(tag||'');
   const m=raw.match(SLOT_ROLE_RE);
   if(m){
    const rp=m[0].toLowerCase();
    if(rp==='source#')return {text:'주체',kind:'source'};
    if(rp==='target#')return {text:'대상',kind:'target'};
    if(rp==='mutual#')return {text:'상호',kind:'mutual'};
   }
   const baseKey=mb560Query.fold(raw.replace(SLOT_ROLE_RE,''));
   const rec=smartByTag.get(baseKey);
   if(isCard){
    for(const sl of castSlots){
     for(const tArr of Object.values(sl?.targets||{})){
      if(!Array.isArray(tArr))continue;
      const hit=tArr.find(it=>mb560Query.fold(String(it?.tag||'').replace(SLOT_ROLE_RE,''))===baseKey&&it?.rolePrefix);
      if(hit){
       const rp=String(hit.rolePrefix).toLowerCase();
       if(rp==='source#')return {text:'주체',kind:'source'};
       if(rp==='target#')return {text:'대상',kind:'target'};
       if(rp==='mutual#')return {text:'상호',kind:'mutual'};
      }
     }
    }
    if(rec&&rec.sub==='interaction')return {text:'상호',kind:'mutual'};
   }
   return null;
  }
  function appendSearchTagLabel(b,tag,ko,{card=false,prefix='',detail='',displayTag=tag}={}){
   const translated=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ko||'')&&mb560Query.fold(ko)!==mb560Query.fold(tag);
   const pEl=node(card?'strong':'span',null,'mb562-tag-primary'+(card?' mb510-ci-ko':''),prefix+(translated?ko:displayTag));
   const badge=getRoleBadgeInfo(displayTag||tag,card);
   if(badge){
    const bEl=node('span',null,'mb52021-role-badge is-'+badge.kind,badge.text);
    bEl.dataset.roleKind=badge.kind;
    bEl.setAttribute('aria-label','역할: '+badge.text);
    pEl.append(' ',bEl);
   }
   b.append(pEl);
   const secondary=translated?displayTag+(detail?' · '+detail:''):detail;
   if(secondary)b.append(node('small',null,'mb562-tag-secondary'+(card?' mb510-ci-en':''),secondary));
  }
  const COOCCUR_KEY='mb_tag_cooccur_v1';
  const tagCooccur=(()=>{
   try{
    const raw=JSON.parse(localStorage.getItem(COOCCUR_KEY)||'{}');
    const m=new Map();
    for(const [k,obj] of Object.entries(raw||{})){
     if(obj&&typeof obj==='object')m.set(k,obj);
    }
    return m;
   }catch(_){return new Map();}
  })();
  function learnCooccurrence(tagList){
   const keys=[...new Set((tagList||[]).map(t=>mb560Query.fold(typeof t==='string'?t:t?.tag)).filter(k=>k&&k.length<=60))].slice(0,12);
   if(keys.length<2)return;
   for(let i=0;i<keys.length;i++){
    for(let j=i+1;j<keys.length;j++){
     const a=keys[i],b=keys[j];
     if((proConflicts.get(a)||[]).includes(b))continue;
     for(const [u,v] of [[a,b],[b,a]]){
      const map=tagCooccur.get(u)||{};
      map[v]=Math.min(99,(map[v]||0)+1);
      tagCooccur.set(u,map);
     }
    }
   }
   if(tagCooccur.size>250){
    const firstKey=tagCooccur.keys().next().value;
    if(firstKey)tagCooccur.delete(firstKey);
   }
   try{localStorage.setItem(COOCCUR_KEY,JSON.stringify(Object.fromEntries(tagCooccur)));}catch(_){}
  }
  const REL_MODE_KEY='mb_rel_mode_v1';
  const relRefreshers=new Set();
  function getRelMode(){
   try{return localStorage.getItem(REL_MODE_KEY)==='tab'?'tab':'mix';}catch(_){return 'mix';}
  }
  function setRelMode(next){
   const mode=next==='tab'?'tab':'mix';
   try{localStorage.setItem(REL_MODE_KEY,mode);}catch(_){}
   for(const entry of [...relRefreshers]){
    if(!entry?.host?.isConnected){relRefreshers.delete(entry);continue;}
    try{entry.refresh();}catch(_){}
   }
   return mode;
  }
  const GENERIC_REL_PENALTY=new Set(['1girl','solo','looking at viewer','smile','long hair','short hair','simple background','white background','highres','absurdres','masterpiece','best quality','blush','open mouth','closed mouth','upper body','outdoors','indoors','sky','clouds','blue sky','sunlight','window','night','cute','casual']);
  const REL_STEM_STOP=new Set(['in','on','of','to','at','by','from','with','and','or','the','a','an','up','down','out','off','over','under','own','one','two','girl','girls','boy','boys','position','view','focus','shot','style','clothes','dress','shirt','skirt','hair','eyes','legs','arms','hands']);
  function relStemOf(tag){
   const words=mb560Query.fold(tag).split(/[\s_-]+/).filter(w=>w.length>=3&&!REL_STEM_STOP.has(w));
   return words[0]||mb560Query.fold(tag);
  }
  function isRelLocalTab(r,curTab){
   if(!curTab||curTab==='all')return true;
   if(!r)return false;
   if(r.vtab===curTab)return true;
   if(curTab==='char'&&(r.cat==='creature'||r.sub==='eyes'))return true;
   return false;
  }
  function getRelatedTagsFor(items,limit=8,opts={}){
   const curTab=opts.tabId||'';
   const rawMode=opts.mode||getRelMode();
   const mode=curTab==='uc'?'tab':(!curTab||curTab==='all')?'mix':rawMode;
   const rawList=(items||[]).filter(Boolean);
   if(!rawList.length)return [];
   const seeds=opts.fromSearch?rawList.slice(0,3):rawList.slice(-6).reverse();
   const RECENCY_W=[1.0,0.78,0.62,0.50,0.42,0.36];
   const activeKeys=new Set(rawList.map(x=>mb560Query.fold(x.tag)).filter(Boolean));
   if(opts.activeTags){
    for(const t of opts.activeTags){const k=mb560Query.fold(t);if(k)activeKeys.add(k);}
   }
   const blocked=new Set(activeKeys);
   if(opts.excludeTags){
    for(const t of opts.excludeTags){const k=mb560Query.fold(t);if(k)blocked.add(k);}
   }
   for(const k of activeKeys){
    for(const opp of (proConflicts.get(k)||[]))blocked.add(opp);
   }
   if(curTab==='uc')blocked.add('uncensored');
   const allowCross=mode==='mix'&&Boolean(curTab&&curTab!=='all'&&curTab!=='uc');
   const cand=new Map();
   const addScore=(r,delta,tier,direct=false)=>{
    if(!r||r.isJunk||!delta)return;
    const k=mb560Query.fold(r.tag),nk=mb560Query.fold(r.nai);
    if(blocked.has(k)||(nk&&blocked.has(nk)))return;
    let e=cand.get(r);
    if(!e){e={r,score:0,hits:0,direct:false,tier:3};cand.set(r,e);}
    e.score+=delta;
    e.hits+=1;
    if(direct)e.direct=true;
    if(tier<e.tier)e.tier=tier;
   };
   const resolveRec=tag=>{
    if(!tag)return null;
    const k=mb560Query.fold(tag);
    return smartByTag.get(dispTag(tag).toLowerCase())||smartByTag.get(k)||null;
   };
   for(let si=0;si<seeds.length;si++){
    const item=seeds[si];
    const w=RECENCY_W[si]||0.36;
    const sk=mb560Query.fold(item.tag);
    const sr=resolveRec(item.tag);
    // 1) Curated directed family & scene synergy
    const fam=familyMap.get(sk)||(sr?familyMap.get(sr.tag):null);
    if(fam){
     for(const tag of (fam.same||[]))addScore(resolveRec(tag),36*w,1,true);
     for(const tag of (fam.parent||[]))addScore(resolveRec(tag),20*w,1,true);
     if(allowCross||!curTab||curTab==='all'){
      for(const tag of (fam.cross||[]))addScore(resolveRec(tag),26*w,1,true);
     }
    }
    // 2) Codex bidirectional graph
    if(sr&&!sr.isJunk){
     const fwdSet=new Set((sr.related||[]).map(t=>mb560Query.fold(t)));
     const extra=sr.tag==='cowboy shot'?['full body']:sr.tag==='full body'?['cowboy shot']:[];
     const rev=(searchIndex?.revRelated?.get(sr.tag)||[]).slice(0,16);
     const seenGraph=new Set();
     for(const tag of [...(sr.related||[]),...extra,...rev]){
      const t=resolveRec(tag);
      if(!t||t.isJunk||t===sr||seenGraph.has(t))continue;
      seenGraph.add(t);
      const isFwd=fwdSet.has(t.tag);
      const isRev=(t.related||[]).some(x=>mb560Query.fold(x)===sr.tag);
      let base=(isFwd&&isRev)?22:isFwd?15:10;
      if(t.sub&&sr.sub&&t.sub===sr.sub)base+=6;
      if(t.vtab&&sr.vtab&&t.vtab===sr.vtab)base+=5;
      addScore(t,base*w,2,false);
     }
    }
    // 3) Personal co-occurrence
    const coMap=tagCooccur.get(sk)||(sr?tagCooccur.get(sr.tag):null);
    if(coMap){
     for(const [other,cnt] of Object.entries(coMap)){
      const t=resolveRec(other);
      if(t)addScore(t,Math.min(30,Math.log2(cnt+1)*12)*w,3,false);
     }
    }
   }
   const scored=[];
   for(const e of cand.values()){
    const r=e.r;
    const local=isRelLocalTab(r,curTab);
    if(mode==='tab'&&curTab&&curTab!=='all'&&!local)continue;
    let s=e.score+(r.pop*1.4);
    if(local)s+=10;
    if(e.hits>=2)s+=6*Math.min(3,e.hits-1);
    const deg=searchIndex?.revDeg?.get(r.tag)||0;
    if(deg>=60)s-=Math.min(26,Math.log2(deg/40)*10);
    if(GENERIC_REL_PENALTY.has(r.tag)&&!(r.tag==='blush'&&(curTab==='expr'||e.direct)))s-=28;
    scored.push({r,score:s,local,direct:e.direct,tier:e.tier});
   }
   scored.sort((a,b)=>(b.score-a.score)||(b.r.pop-a.r.pop)||a.r.tag.localeCompare(b.r.tag));
   // Root stem diversity cap (max 2 per stem before deferring)
   const stemCnt=new Map(),primary=[],deferred=[];
   for(const x of scored){
    const st=relStemOf(x.r.tag);
    const c=stemCnt.get(st)||0;
    if(c<2){stemCnt.set(st,c+1);primary.push(x);}
    else deferred.push(x);
   }
   const ordered=[...primary,...deferred];
   const seenOut=new Set();
   const chosen=[];
   const tryPush=x=>{
    const r=x.r;
    const k=mb560Query.fold(r.tag),nk=mb560Query.fold(r.nai);
    if(seenOut.has(k)||(nk&&seenOut.has(nk)))return false;
    seenOut.add(k);if(nk)seenOut.add(nk);
    const cross=Boolean(!x.local&&curTab&&curTab!=='all'&&r.vtab&&TAB_SEARCH_META[r.vtab]);
    chosen.push({tag:r.nai||r.tag,ko:getKoForTag(r.tag),vtab:r.vtab,crossLabel:cross?TAB_SEARCH_META[r.vtab].label:'',tier:x.tier});
    return true;
   };
   if(allowCross){
    const locals=ordered.filter(x=>x.local);
    const crosses=ordered.filter(x=>!x.local&&(x.direct||x.score>=22));
    const maxCross=Math.min(2,crosses.length,Math.max(1,Math.floor(limit/3)));
    const localTarget=Math.max(0,limit-maxCross);
    for(const x of locals){if(chosen.length>=localTarget)break;tryPush(x);}
    let cAdded=0;
    for(const x of crosses){if(chosen.length>=limit||cAdded>=maxCross)break;if(tryPush(x))cAdded++;}
    for(const x of locals){if(chosen.length>=limit)break;tryPush(x);}
    for(const x of crosses){if(chosen.length>=limit||cAdded>=2)break;if(tryPush(x))cAdded++;}
   }else{
    for(const x of ordered){if(chosen.length>=limit)break;tryPush(x);}
   }
   return chosen;
  }
  function appendQueryCompletions(host,input,result){
   if(!result?.completions?.length)return;
   const row=node('div',null,'mb560-recommend mb596-query-completions');
   row.append(node('strong',null,'','검색어 완성'));
   for(const value of result.completions){
    const b=button('',()=>{
     input.value=value;
     input.dispatchEvent(new Event('input',{bubbles:true}));
     input.focus({preventScroll:true});
    });
    b.addEventListener('mousedown',e=>e.preventDefault());
    row.append(paintSearchPill(b,value));
   }
   host.append(row);
  }
  function isExactTagQueryMatch(rawQ,tag,row){
   const q=mb560Query.fold(rawQ);
   if(!q)return false;
   const qNoSp=q.replace(/\s+/g,'');
   const tFold=mb560Query.fold(tag);
   if(tFold===q||tFold.replace(/\s+/g,'')===qNoSp)return true;
   const koList=row?cleanKoTokens(row[6],tag):[];
   const ko0=getKoForTag(tag);
   if(ko0)koList.push(ko0);
   for(const k of koList){
    const kf=mb560Query.fold(k);
    if(kf===q||kf.replace(/\s+/g,'')===qNoSp)return true;
   }
   const syns=[...(UNIFIED_KO_SYN[q]||[]),...(qNoSp!==q?(UNIFIED_KO_SYN[qNoSp]||[]):[])];
   if(syns.some(s=>mb560Query.fold(s)===tFold))return true;
   return false;
  }
  function handleSearchEnter(listEl,rawQ,rowForTag){
   /* v5.20.7: never auto-add/click tags on Enter or IME confirm; only direct card tap adds */
   if(!listEl||!rawQ)return false;
   const btns=Array.from(listEl.querySelectorAll('button[data-tag]')).filter(b=>!b.disabled&&!b.hidden);
   if(!btns.length)return false;
   const exact=btns.length===1?btns[0]:btns.find(b=>isExactTagQueryMatch(rawQ,b.dataset.tag,rowForTag?rowForTag(b.dataset.tag):null));
   const target=btns.find(b=>b.classList.contains('mb510-kbd-focus'))||exact||btns[0];
   for(const b of btns){b.classList.remove('mb510-kbd-focus');b.removeAttribute('aria-selected');}
   target.classList.add('mb510-kbd-focus');
   target.setAttribute('aria-selected','true');
   target.scrollIntoView?.({block:'nearest'});
   return false;
  }
  function bindLiveTagSearch(input,paint,enter,immediate=()=>{},delay=120,opts={}){
   let composing=false,timer=0,lastPaintedQuery=null,pendingQuery=null,queryEpoch=0;
   const staleTargets=Array.isArray(opts?.staleTargets)?opts.staleTargets:[];
   const listEl=opts?.listEl||null;
   const setStale=on=>{
    for(const el of staleTargets){
     if(!el)continue;
     if(on){el.dataset.stale='1';el.setAttribute('aria-busy','true');}
     else{delete el.dataset.stale;el.removeAttribute('aria-busy');}
    }
   };
   const runPaint=()=>{
    clearTimeout(timer);timer=0;pendingQuery=null;
    if(!input.isConnected)return;
    lastPaintedQuery=input.value;
    paint(queryEpoch,input.value.trim());
    setStale(false);
   };
   const schedule=(fromCompEnd=false)=>{
    const cur=input.value;
    if(fromCompEnd&&(cur===lastPaintedQuery||(timer&&cur===pendingQuery)))return;
    queryEpoch++;
    setStale(true);
    immediate();
    clearTimeout(timer);
    pendingQuery=cur;
    timer=setTimeout(()=>{runPaint();},delay);
   };
   input.addEventListener('compositionstart',()=>{composing=true;});
   input.addEventListener('compositionend',()=>{composing=false;schedule(true);});
   input.addEventListener('input',()=>{schedule(false);});
   input.addEventListener('keydown',e=>{
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&listEl&&!composing&&!e.isComposing&&e.keyCode!==229){
     const btns=Array.from(listEl.querySelectorAll('button[data-tag]')).filter(b=>!b.disabled&&!b.hidden);
     if(!btns.length)return;
     e.preventDefault();
     const idx=btns.findIndex(b=>b.classList.contains('mb510-kbd-focus'));
     const next=e.key==='ArrowDown'?(idx+1)%btns.length:(idx<=0?btns.length-1:idx-1);
     btns.forEach((b,i)=>{b.classList.toggle('mb510-kbd-focus',i===next);if(i===next)b.setAttribute('aria-selected','true');else b.removeAttribute('aria-selected');});
     btns[next].scrollIntoView?.({block:'nearest'});
     return;
    }
    if(e.key!=='Enter'||composing||e.isComposing||e.keyCode===229)return;
    e.preventDefault();
    if(timer||input.value!==lastPaintedQuery)runPaint();
    enter(queryEpoch,input.value.trim());
   });
   const ctrl=()=>composing;
   ctrl.getEpoch=()=>queryEpoch;
   ctrl.isFresh=(ep,qStr)=>Number(ep)===queryEpoch&&String(qStr??'')===input.value.trim();
   ctrl.markFresh=()=>{setStale(false);lastPaintedQuery=input.value;};
   return ctrl;
  }
  function mountActiveTray(dock,wrap,changed){
   const tray=node('div',null,'mb550-active-tray');
   const list=node('div',null,'mb551-tray-list');
   const isReducedMotion=()=>{
    try{return document.documentElement.hasAttribute('data-ob-reduced')||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;}
    catch(_){return false;}
   };
   const pulseDockAnim=(el,cls)=>{
    if(!el||isReducedMotion())return;
    el.classList.remove('mb513-anim-up','mb513-anim-down');
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._mb513AnimT);
    el._mb513AnimT=setTimeout(()=>{el.classList.remove('mb513-anim-up','mb513-anim-down');},260);
   };
   const syncGrabberState=()=>{
    const g=dock.querySelector('.mb513-dock-grabber');
    if(!g)return;
    const hint=g.querySelector('.mb513-dock-hint');
    const expanded=document.body.classList.contains('mb513-tray-expanded');
    const folded=document.body.classList.contains('mb513-dock-folded');
    g.dataset.state=expanded?'expanded':(folded?'folded':'open');
    g.setAttribute('aria-expanded',String(!folded));
    if(hint){
     if(expanded)hint.textContent='▼ 아래로 내려서 12탭으로';
     else if(folded)hint.textContent='▲ 위로 올려서 12탭 펼치기';
     else hint.textContent=tray.hidden?'▼ 내려서 이미지창 크게':'▲ 전체 프롬프트 · ▼ 이미지창 크게';
    }
   };
   let inDragPreview=false,lastOpenStageH=0;
   const syncTrayExpandClass=()=>{
    if(inDragPreview)return;
    const expanded=!tray.hidden&&!list.hidden;
    document.body.classList.toggle('mb513-tray-expanded',expanded);
    if(expanded)document.body.classList.remove('mb513-dock-folded');
    syncGrabberState();
   };
   const setTrayOpen=(open,skipPulse)=>{
    if(tray.hidden)return;
    const prevOpen=!list.hidden;
    list.hidden=!open;
    syncTrayExpandClass();
    paintTray();
    if(!skipPulse&&prevOpen!==open)pulseDockAnim(open?list:dock,open?'mb513-anim-up':'mb513-anim-down');
    if(!list.hidden&&!state.loaded)loadCodex().then(()=>{if(dock.isConnected&&!list.hidden)paintTray();}).catch(()=>{});
   };
   dock._mb513CollapseTray=()=>{
    if(!document.body.classList.contains('mb513-tray-expanded')&&list.hidden)return false;
    dock._mb513AbortSwipe?.();
    setTrayOpen(false,true);
    return true;
   };
   let suppressGrabClick=false;
   const summary=button('',()=>{
    if(suppressGrabClick){suppressGrabClick=false;return;}
    setTrayOpen(list.hidden);
   });
   summary.className='mb551-tray-summary';
   list.hidden=true;tray.append(summary,list);
   if(wrap)wrap.after(tray);else dock.prepend(tray);
   if(!dock.querySelector('.mb513-dock-grabber')){
    let vy0=0,vx0=0,vLastY=0,vLastT=0,vVel=0,vTrack=false,vDragging=false,vFromList=false;
    let dState='open',startStageH=0,startDockH=0,lastOpenDockH=0,startListH=0,targetListH=0,previewOpened=false;
    let vRaf=0,vPending=null,settleEndFn=null;
    const getModal=()=>document.getElementById('rd-nai-modal')||document.documentElement;
    const getStage=()=>document.querySelector('#rd-nai-modal #rd-nai-stage');
    const getMedia=()=>document.querySelector('#rd-nai-modal .mb313-media');
    const isUnfold=()=>Boolean(window.matchMedia&&window.matchMedia('(min-width:840px)').matches);
    const clamp01=x=>x<0?0:(x>1?1:x);
    const smoothstep=t=>{const c=clamp01(t);return c*c*(3-2*c);};
    const rubber=(over,dim)=>{
     if(!over)return 0;
     const a=Math.abs(over),d=Math.max(48,dim);
     return Math.sign(over)*(1-1/(1+a*0.55/d))*d*0.32;
    };
    const getFoldedDockH=()=>{
     const cs=getComputedStyle(dock);
     const pad=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0)+(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.borderBottomWidth)||0);
     const gh=grabber.getBoundingClientRect().height||34;
     return Math.max(46,Math.round(gh+pad));
    };
    const setShadeVars=(stageH,stageOp,listH,listOp,dockOp,dockY=0,dockScale=1,stageScale=1,sheetY=0,dockH=null,grabMb=null,pillW=null)=>{
     const st=getModal().style;
     st.setProperty('--mb513-stage-h',Math.max(0,stageH).toFixed(1)+'px');
     st.setProperty('--mb513-stage-op',clamp01(stageOp).toFixed(3));
     st.setProperty('--mb513-stage-scale',Math.max(0.94,Math.min(1.03,stageScale)).toFixed(4));
     st.setProperty('--mb513-list-h',Math.max(0,listH).toFixed(1)+'px');
     st.setProperty('--mb513-list-op',clamp01(listOp).toFixed(3));
     st.setProperty('--mb513-dock-op',clamp01(dockOp).toFixed(3));
     st.setProperty('--mb513-dock-y',dockY.toFixed(1)+'px');
     st.setProperty('--mb513-dock-scale',Math.max(0.88,Math.min(1.02,dockScale)).toFixed(4));
     st.setProperty('--mb513-sheet-y',sheetY.toFixed(1)+'px');
     if(dockH!==null&&dockH!==undefined)st.setProperty('--mb513-dock-h',Math.max(44,dockH).toFixed(1)+'px');
     else st.removeProperty('--mb513-dock-h');
     if(grabMb!==null&&grabMb!==undefined)st.setProperty('--mb513-grab-mb',Math.max(0,grabMb).toFixed(2)+'px');
     else st.removeProperty('--mb513-grab-mb');
     if(pillW!==null&&pillW!==undefined)st.setProperty('--mb513-pill-w',Math.max(36,pillW).toFixed(1)+'px');
     else st.removeProperty('--mb513-pill-w');
    };
    const cancelShadeRaf=()=>{
     if(vRaf){cancelAnimationFrame(vRaf);vRaf=0;}
     vPending=null;
    };
    const clearShadeVars=()=>{
     cancelShadeRaf();
     if(settleEndFn){dock.removeEventListener('transitionend',settleEndFn);settleEndFn=null;}
     const st=getModal().style;
     ['--mb513-stage-h','--mb513-stage-op','--mb513-stage-scale','--mb513-list-h','--mb513-list-op','--mb513-dock-op','--mb513-dock-y','--mb513-dock-scale','--mb513-sheet-y','--mb513-dock-h','--mb513-grab-mb','--mb513-pill-w','--mb513-settle-ms','--mb513-settle-op-ms'].forEach(k=>st.removeProperty(k));
     document.body.classList.remove('mb513-shade-live','mb513-shade-settle','mb513-is-dragging');
     grabber.classList.remove('is-dragging');
     dock.style.transition='';dock.style.transform='';
    };
    const settleShade=(stageH,stageOp,listH,listOp,dockOp,onDone,dockY=0,dockScale=1,stageScale=1,sheetY=0,durationMs=250,dockH=null,grabMb=null,pillW=null)=>{
     clearTimeout(dock._mb513ShadeT);
     cancelShadeRaf();
     if(settleEndFn){dock.removeEventListener('transitionend',settleEndFn);settleEndFn=null;}
     document.body.classList.remove('mb513-is-dragging');
     grabber.classList.remove('is-dragging');
     if(isReducedMotion()||!document.body.classList.contains('mb513-shade-live')){
      clearShadeVars();
      if(onDone)onDone();
      return;
     }
     const ms=Math.max(175,Math.min(310,Math.round(durationMs)));
     const st=getModal().style;
     st.setProperty('--mb513-settle-ms',ms+'ms');
     st.setProperty('--mb513-settle-op-ms',Math.max(140,ms-35)+'ms');
     document.body.classList.add('mb513-shade-settle');
     void dock.offsetWidth;
     let done=false;
     const finish=()=>{
      if(done)return;
      done=true;
      clearTimeout(dock._mb513ShadeT);
      clearShadeVars();
      if(onDone)onDone();
     };
     settleEndFn=ev=>{if(ev.target===dock&&(ev.propertyName==='transform'||ev.propertyName==='height'))finish();};
     dock.addEventListener('transitionend',settleEndFn);
     setShadeVars(stageH,stageOp,listH,listOp,dockOp,dockY,dockScale,stageScale,sheetY,dockH,grabMb,pillW);
     dock._mb513ShadeT=setTimeout(finish,ms+45);
    };
    const computeSettleMs=(remPx,velPxMs)=>{
     const base=195+Math.min(105,Math.abs(remPx)*0.42);
     const boost=Math.min(75,Math.abs(velPxMs)*95);
     return Math.max(180,Math.min(300,base-boost));
    };
    const grabber=button('',()=>{
     if(suppressGrabClick){suppressGrabClick=false;return;}
     try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const foldedStageRef=Math.min(520,Math.round(vh*0.62));
     const media=getMedia()||getStage();
     const curH=media?media.getBoundingClientRect().height:openStageRef;
     if(document.body.classList.contains('mb513-tray-expanded')){
      if(isReducedMotion()){setTrayOpen(false);return;}
      const curListH=list.getBoundingClientRect().height||Math.round(vh*0.55);
      inDragPreview=true;
      setShadeVars(0,0,curListH,1,0,28,0.95,0.97,0);
      document.body.classList.add('mb513-shade-live');
      void dock.offsetWidth;
      settleShade(openStageRef,1,0,0,1,()=>{inDragPreview=false;setTrayOpen(false,true);},0,1,1,0,260);
      return;
     }
     const willFold=!document.body.classList.contains('mb513-dock-folded');
     if(isReducedMotion()){
      document.body.classList.toggle('mb513-dock-folded',willFold);
      syncGrabberState();
      return;
     }
     const curDockH=dock.getBoundingClientRect().height||0;
     const foldDockRef=getFoldedDockH();
     const unfold=isUnfold();
     const mst=getModal().style;
     if(willFold){
      if(curH>60)lastOpenStageH=curH;
      if(curDockH>80)lastOpenDockH=curDockH;
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      if(unfold){
       mst.setProperty('--mb513-unfold-slot-h',openDockRef.toFixed(1)+'px');
       mst.setProperty('--mb513-folded-offset',foldDelta.toFixed(1)+'px');
      }
      const targetStageH=(curH||openStageRef)+foldDelta;
      setShadeVars(curH||openStageRef,1,0,0,1,0,1,1,0,curDockH||openDockRef,3,52);
      document.body.classList.add('mb513-shade-live');
      void dock.offsetWidth;
      settleShade(targetStageH,1,0,0,0,()=>{
       document.body.classList.add('mb513-dock-folded');
       syncGrabberState();
      },18,0.96,1,unfold?foldDelta:0,255,foldDockRef,0,52);
     }else{
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      const targetStageH=Math.max(openStageRef,(curH||foldedStageRef)-foldDelta);
      setShadeVars(curH||foldedStageRef,1,0,0,0,18,0.96,1,unfold?foldDelta:0,curDockH||foldDockRef,0,52);
      document.body.classList.add('mb513-shade-live');
      void dock.offsetWidth;
      settleShade(targetStageH,1,0,0,1,()=>{
       document.body.classList.remove('mb513-dock-folded');
       mst.removeProperty('--mb513-unfold-slot-h');
       mst.removeProperty('--mb513-folded-offset');
       syncGrabberState();
      },0,1,1,0,255,openDockRef,3,52);
     }
    });
    grabber.className='mb513-dock-grabber';
    grabber.setAttribute('aria-label','전체 프롬프트 · 12탭 스와이프 손잡이');
    grabber.append(
     node('span',null,'mb513-dock-pill',''),
     node('span',null,'mb513-dock-hint','▼ 내려서 이미지창 크게')
    );
    dock.prepend(grabber);
window.rdMountSeedInHistBar?.();queueMicrotask(()=>window.rdMountSeedInHistBar?.());
    const abortShadeSwipe=()=>{
     const wasPreview=previewOpened;
     vTrack=false;vDragging=false;suppressGrabClick=false;
     cancelShadeRaf();
     if(wasPreview){previewOpened=false;list.hidden=true;}
     if(!document.body.classList.contains('mb513-dock-folded')){
      const mst=getModal().style;
      mst.removeProperty('--mb513-unfold-slot-h');
      mst.removeProperty('--mb513-folded-offset');
     }
     if(inDragPreview||document.body.classList.contains('mb513-shade-live')||document.body.classList.contains('mb513-is-dragging')){
      clearShadeVars();inDragPreview=false;syncTrayExpandClass();
     }
    };
    dock._mb513AbortSwipe=abortShadeSwipe;
    const applyDragFrame=()=>{
     vRaf=0;
     if(!vPending||!vDragging)return;
     const dy=vPending.dy;
     vPending=null;
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const foldedStageRef=Math.min(520,Math.round(vh*0.62));
     if(dState==='open'){
      if(dy<0&&!tray.hidden){
       if(!previewOpened){
        inDragPreview=true;
        previewOpened=true;
        list.hidden=false;
        paintTray();
        targetListH=Math.min(Math.round(vh*0.68),Math.max(160,list.scrollHeight||260));
       }
       const maxPull=Math.max(startStageH,targetListH,180);
       const raw=-dy;
       const pull=Math.min(maxPull,raw);
       const over=raw>maxPull?rubber(raw-maxPull,110):0;
       const p=clamp01(pull/Math.max(150,startStageH||220));
       const fade=smoothstep((p-0.08)/0.82);
       document.body.classList.add('mb513-shade-live');
       const curStageH=Math.max(0,startStageH-pull);
       const curListH=Math.min(targetListH,pull);
       setShadeVars(curStageH,1-fade,curListH,0.2+fade*0.8,1-fade,p*26,1-p*0.05,1-p*0.03,-over);
      }else if(dy<0&&tray.hidden){
       document.body.classList.add('mb513-shade-live');
       setShadeVars(startStageH,1,0,0,1,0,1,1,rubber(dy,100));
      }else if(dy>0){
       if(previewOpened){
        previewOpened=false;
        list.hidden=true;
       }
       const foldDockRef=getFoldedDockH();
       const openDockRef=startDockH>80?startDockH:(lastOpenDockH>80?lastOpenDockH:212);
       const maxPull=Math.max(120,openDockRef-foldDockRef);
       const pull=Math.min(maxPull,dy);
       const over=dy>maxPull?rubber(dy-maxPull,110):0;
       const p=clamp01(pull/Math.max(120,maxPull));
       const unfold=isUnfold();
       if(unfold){
        const mst=getModal().style;
        mst.setProperty('--mb513-unfold-slot-h',openDockRef.toFixed(1)+'px');
        mst.setProperty('--mb513-folded-offset',maxPull.toFixed(1)+'px');
       }
       const fade=smoothstep((p-0.08)/0.78);
       const pillW=52+Math.sin(p*Math.PI)*12;
       document.body.classList.add('mb513-shade-live');
       setShadeVars(startStageH+pull,1,0,0,1-fade,p*18,1-p*0.04,1,(unfold?pull:0)+over,openDockRef-pull,3*(1-p),pillW);
      }
     }else if(dState==='expanded'){
      if(dy>0){
       inDragPreview=true;
       const maxPull=Math.max(openStageRef,startListH,180);
       const pull=Math.min(maxPull,dy);
       const over=dy>maxPull?rubber(dy-maxPull,110):0;
       const p=clamp01(pull/Math.max(150,openStageRef));
       const fade=smoothstep((p-0.05)/0.85);
       document.body.classList.add('mb513-shade-live');
       const curStageH=Math.min(openStageRef,pull);
       const curListH=Math.max(0,startListH-pull);
       setShadeVars(curStageH,fade,curListH,1-fade*0.92,fade,(1-p)*28,0.95+p*0.05,0.97+p*0.03,over);
      }else if(dy<0){
       document.body.classList.add('mb513-shade-live');
       setShadeVars(0,0,startListH,1,0,26,0.95,0.97,rubber(dy,96));
      }
     }else if(dState==='folded'){
      const foldDockRef=getFoldedDockH();
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      if(dy<0){
       const maxPull=Math.max(120,openDockRef-foldDockRef);
       const raw=-dy;
       const pull=Math.min(maxPull,raw);
       const over=raw>maxPull?rubber(raw-maxPull,110):0;
       const p=clamp01(pull/Math.max(120,maxPull));
       const unfold=isUnfold();
       const fade=smoothstep((p-0.08)/0.82);
       const pillW=52+Math.sin(p*Math.PI)*12;
       document.body.classList.add('mb513-shade-live');
       setShadeVars(Math.max(openStageRef,startStageH-pull),1,0,0,fade,(1-p)*18,0.96+p*0.04,1,(unfold?Math.max(0,maxPull-pull):0)-over,foldDockRef+pull,3*p,pillW);
      }else if(dy>0){
       const unfold=isUnfold();
       const maxPull=Math.max(120,openDockRef-foldDockRef);
       document.body.classList.add('mb513-shade-live');
       setShadeVars(startStageH,1,0,0,0,18,0.96,1,(unfold?maxPull:0)+rubber(dy,96),foldDockRef,0,52);
      }
     }
    };
    const onSwipeStart=e=>{
     if(e.touches.length!==1||document.body.classList.contains('mb513-tag-dragging'))return;
     vFromList=e.currentTarget===list;
     const expanded=document.body.classList.contains('mb513-tray-expanded');
     const folded=document.body.classList.contains('mb513-dock-folded');
     if(vFromList&&(!expanded||list.scrollTop>1))return;
     clearTimeout(dock._mb513ShadeT);
     cancelShadeRaf();
     if(document.body.classList.contains('mb513-shade-settle')){
      clearShadeVars();
      if(inDragPreview){inDragPreview=false;syncTrayExpandClass();}
     }
     vx0=e.touches[0].clientX;
     vy0=vLastY=e.touches[0].clientY;
     vLastT=performance.now();vVel=0;
     vTrack=true;vDragging=false;previewOpened=false;targetListH=0;
     dState=expanded?'expanded':(folded?'folded':'open');
     const media=getMedia()||getStage();
     startStageH=media?media.getBoundingClientRect().height:0;
     startDockH=dock.getBoundingClientRect().height||0;
     if(dState==='open'&&startStageH>60)lastOpenStageH=startStageH;
     if(dState==='open'&&startDockH>80)lastOpenDockH=startDockH;
     startListH=!list.hidden?list.getBoundingClientRect().height:0;
    };
    const onSwipeMove=e=>{
     if(document.body.classList.contains('mb513-tag-dragging')){abortShadeSwipe();return;}
     if(!vTrack||!e.touches.length)return;
     const cy=e.touches[0].clientY,cx=e.touches[0].clientX;
     const dx=cx-vx0,dy=cy-vy0;
     const now=performance.now(),dt=now-vLastT;
     if(dt>0&&dt<80){
      const inst=(cy-vLastY)/dt;
      vVel=vVel*0.35+inst*0.65;
     }else if(dt>=80){
      vVel=0;
     }
     vLastY=cy;vLastT=now;
     if(!vDragging){
      if(Math.abs(dy)<6)return;
      if(vFromList&&dy<=0){vTrack=false;return;}
      if(Math.abs(dy)<=Math.abs(dx)*1.05){vTrack=false;return;}
      vDragging=true;
      suppressGrabClick=true;
      document.body.classList.add('mb513-is-dragging');
      grabber.classList.add('is-dragging');
     }
     if(isReducedMotion())return;
     vPending={dy};
     if(!vRaf)vRaf=requestAnimationFrame(applyDragFrame);
    };
    const finishCancel=()=>{
     cancelShadeRaf();
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const ms=computeSettleMs(Math.abs(vLastY-vy0),vVel);
     const foldDockRef=getFoldedDockH();
     const openDockRef=startDockH>80?startDockH:(lastOpenDockH>80?lastOpenDockH:212);
     if(dState==='open'){
      settleShade(startStageH||openStageRef,1,0,0,1,()=>{
       inDragPreview=false;
       if(previewOpened){previewOpened=false;list.hidden=true;}
       const mst=getModal().style;
       mst.removeProperty('--mb513-unfold-slot-h');
       mst.removeProperty('--mb513-folded-offset');
       syncTrayExpandClass();
      },0,1,1,0,ms,previewOpened?null:openDockRef,3,52);
     }else if(dState==='expanded'){
      settleShade(0,0,startListH||Math.round(vh*0.55),1,0,()=>{
       inDragPreview=false;
       syncTrayExpandClass();
      },26,0.95,0.97,0,ms);
     }else{
      const unfold=isUnfold();
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      settleShade(startStageH||Math.min(520,Math.round(vh*0.62)),1,0,0,0,()=>{
       inDragPreview=false;
       syncGrabberState();
      },18,0.96,1,unfold?foldDelta:0,ms,foldDockRef,0,52);
     }
     setTimeout(()=>{suppressGrabClick=false;},60);
    };
    const onSwipeCancel=()=>{
     if(!vTrack)return;
     vTrack=false;vDragging=false;
     finishCancel();
    };
    const onSwipeEnd=e=>{
     if(document.body.classList.contains('mb513-tag-dragging')){abortShadeSwipe();return;}
     if(!vTrack||!e.changedTouches.length)return;
     vTrack=false;
     cancelShadeRaf();
     const wasDrag=vDragging;vDragging=false;
     const dx=e.changedTouches[0].clientX-vx0,dy=e.changedTouches[0].clientY-vy0;
     const freshVel=(performance.now()-vLastT)<90?vVel:0;
     const flickDown=freshVel>=0.35&&dy>=18;
     const flickUp=freshVel<=-0.35&&dy<=-18;
     const isAlignedFlick=(dy>0&&flickDown)||(dy<0&&flickUp);
     const reversedFlick=(dy>0&&freshVel<=-0.45)||(dy<0&&freshVel>=0.45);
     const passed=(Math.abs(dy)>=42||isAlignedFlick)&&!reversedFlick&&Math.abs(dy)>Math.abs(dx)*1.15;
     if(!wasDrag||!passed){
      if(wasDrag)finishCancel();
      return;
     }
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const foldedStageRef=Math.min(520,Math.round(vh*0.62));
     const haptic=()=>{try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}};
     if(dState==='expanded'&&dy>0){
      haptic();
      settleShade(openStageRef,1,0,0,1,()=>{
       inDragPreview=false;
       setTrayOpen(false,true);
      },0,1,1,0,computeSettleMs(Math.max(0,openStageRef-dy),freshVel));
     }else if(dState==='open'&&dy<0&&!tray.hidden){
      haptic();
      const finalListH=targetListH||Math.min(Math.round(vh*0.68),Math.max(180,list.scrollHeight||280));
      settleShade(0,0,finalListH,1,0,()=>{
       inDragPreview=false;
       previewOpened=false;
       setTrayOpen(true,true);
      },26,0.95,0.97,0,computeSettleMs(Math.max(0,finalListH+dy),freshVel));
     }else if(dState==='open'&&dy>0){
      haptic();
      const unfold=isUnfold();
      const foldDockRef=getFoldedDockH();
      const openDockRef=startDockH>80?startDockH:(lastOpenDockH>80?lastOpenDockH:212);
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      if(unfold){
       const mst=getModal().style;
       mst.setProperty('--mb513-unfold-slot-h',openDockRef.toFixed(1)+'px');
       mst.setProperty('--mb513-folded-offset',foldDelta.toFixed(1)+'px');
      }
      const targetStageH=startStageH+foldDelta;
      const rem=Math.max(0,foldDelta-dy);
      settleShade(targetStageH,1,0,0,0,()=>{
       inDragPreview=false;
       previewOpened=false;
       document.body.classList.add('mb513-dock-folded');
       syncGrabberState();
      },18,0.96,1,unfold?foldDelta:0,computeSettleMs(rem,freshVel),foldDockRef,0,52);
     }else if(dState==='folded'&&dy<0){
      haptic();
      const foldDockRef=getFoldedDockH();
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      const targetStageH=Math.max(openStageRef,startStageH-foldDelta);
      const rem=Math.max(0,foldDelta+dy);
      settleShade(targetStageH,1,0,0,1,()=>{
       inDragPreview=false;
       document.body.classList.remove('mb513-dock-folded');
       const mst=getModal().style;
       mst.removeProperty('--mb513-unfold-slot-h');
       mst.removeProperty('--mb513-folded-offset');
       syncGrabberState();
      },0,1,1,0,computeSettleMs(rem,freshVel),openDockRef,3,52);
     }else{
      finishCancel();
      return;
     }
     setTimeout(()=>{suppressGrabClick=false;},60);
    };
    [grabber,summary,list].forEach(el=>{
     el.addEventListener('touchstart',onSwipeStart,{passive:true});
     el.addEventListener('touchmove',onSwipeMove,{passive:true});
     el.addEventListener('touchcancel',onSwipeCancel,{passive:true});
     el.addEventListener('touchend',onSwipeEnd,{passive:true});
    });
    syncGrabberState();
   }
   function paintTray(){
    if(!dock.isConnected)return;
    const items=TAB_TAG_IDS.flatMap(id=>(state.tabTags[id]||[]).map(item=>({item,id,arr:state.tabTags[id]})));
    const presets=new Map(listCustomChips().map(c=>[c.id,c]));
    function collect(ids,slotNo){
     for(const key of ids){
      const chip=presets.get(key);
      if(chip)items.push({chip,id:chip.cat,slotNo});
     }
    }
    collect(state.activeCustom);
    castSlots.forEach((slot,i)=>{
     for(const id of personTabs){
      const arr=slot.targets?.[id]||[];
      for(const item of arr)items.push({item,id,arr,slotNo:i+1});
     }
     collect(slot.presetIds,i+1);
    });
    tray.hidden=!items.length;
    if(tray.hidden)list.hidden=true;
    syncTrayExpandClass();
    const scroll=list.scrollTop;
    list.replaceChildren();
    const labels=[];
    const trayGroups=[];
    const trayGroupMap=new Map();
    const getGroupMeta=(slotNo,id)=>{
     if(id==='uc'&&!slotNo)return {key:'uc',scope:'uc',title:'제외 (UC)',order:999};
     if(slotNo){
      const sl=castSlots[slotNo-1];
      const lbl=typeof getCastSlotLabel==='function'?getCastSlotLabel(sl,slotNo-1):('캐릭 '+slotNo);
      const scope=slotNo===1?'c1':(slotNo===2?'c2':'c3');
      return {key:'slot-'+slotNo,scope,title:lbl,order:10+slotNo};
     }
     return {key:'common',scope:'common',title:'공용 (전체)',order:0};
    };
    for(const entry of items){
     const {item,id,slotNo,chip}=entry;
     const badge=[slotNo||'',id==='uc'?'제외':'',chip?'프리셋':''].filter(Boolean).join('·');
     const prefix=badge?'['+badge+'] ':'';
     labels.push(prefix+(chip?chip.name:formatWeightedTag(item)));
     if(list.hidden)continue;
     const gm=getGroupMeta(slotNo,id);
     let grp=trayGroupMap.get(gm.key);
     if(!grp){grp={...gm,entries:[]};trayGroupMap.set(gm.key,grp);trayGroups.push(grp);}
     grp.entries.push(entry);
    }
    if(!list.hidden){
     castSlots.forEach((sl,si)=>{
      const gm=getGroupMeta(si+1,'cloth');
      if(!trayGroupMap.has(gm.key)){
       const emptyGrp={...gm,entries:[]};
       trayGroupMap.set(gm.key,emptyGrp);
       trayGroups.push(emptyGrp);
      }
     });
    }
    trayGroups.sort((a,b)=>a.order-b.order);
    for(const grp of trayGroups){
     const sec=node('div',null,'mb512-tray-grp');
     sec.dataset.scope=grp.scope;
     sec.dataset.scopeKey=grp.key==='common'?'common':(grp.key==='uc'?'uc':'slot-'+(parseInt(grp.key.slice(5),10)-1));
     sec.dataset.scopeLabel=grp.title;
     const head=node('div',null,'mb512-tray-grp-head');
     head.append(
      node('span',null,'mb512-tray-grp-pill',grp.title),
      node('span',null,'mb512-tray-grp-cnt',grp.entries.length+'개')
     );
     sec.append(head);
     if(!grp.entries.length){
      const emptyRow=node('div',null,'mb52020-tray-empty','추가 태그 없음 · 기본 역할 적용');
      emptyRow.dataset.scope=grp.scope;
      sec.append(emptyRow);
     }
     for(const {item,id,arr,slotNo,chip} of grp.entries){
      const badge=[chip?'프리셋':''].filter(Boolean).join('·');
      const prefix=badge?'['+badge+'] ':'';
      const row=node('div',null,'mb551-tray-row');
      row.dataset.tab=id;
      row.dataset.scope=grp.scope;
      if(!chip&&item)row.dataset.tagKey=normKey(item.tag);
      if(id==='uc')row.classList.add('mb550-tray-uc');
      if(!chip&&item?.disabled)row.classList.add('is-disabled');
     const nameEl=node('div',null,'mb551-tray-name');
     if(chip){
      nameEl.append(node('span',null,'mb562-tag-primary',prefix+chip.name));
      const sub=chip.tags||chip.neg||'';
      if(sub)nameEl.append(node('small',null,'mb562-tag-secondary',sub));
     }else{
      appendSearchTagLabel(nameEl,item.tag,getKoForTag(item.tag),{prefix,displayTag:formatWeightedTag(item)});
     }
     if(!chip&&item&&arr){
      nameEl.classList.add('mb513-lp-target');
      const curScopeKey=(id==='uc'&&!slotNo)?'uc':(slotNo?'slot-'+(slotNo-1):'common');
      const moveItemTo=(targetKey,targetLabel)=>{
       if(!row.isConnected||!arr.includes(item))return;
       const srcIdx=arr.indexOf(item);
       if(srcIdx<0)return;
       let destArr=null;
       if(targetKey==='common'){
        const destTab=(id==='uc'||!TAB_TAG_IDS.includes(id))?'action':id;
        if(!Array.isArray(state.tabTags[destTab]))state.tabTags[destTab]=[];
        destArr=state.tabTags[destTab];
       }else if(targetKey==='uc'){
        if(!Array.isArray(state.tabTags.uc))state.tabTags.uc=[];
        destArr=state.tabTags.uc;
       }else if(targetKey.startsWith('slot-')){
        const sIdx=parseInt(targetKey.slice(5),10);
        const sl=castSlots[sIdx];
        if(!sl)return;
        if(!sl.targets)sl.targets={};
        const destTab=personTabs.includes(id)?id:'action';
        if(!Array.isArray(sl.targets[destTab]))sl.targets[destTab]=[];
        destArr=sl.targets[destTab];
       }
       if(!destArr||destArr===arr)return;
       pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
       const [moved]=arr.splice(srcIdx,1);
       if(targetKey==='common'||targetKey==='uc'){delete moved.role;delete moved.rolePrefix;delete moved.autoPaired;}
       const exists=destArr.some(x=>normKey(x.tag)===normKey(moved.tag));
       if(!exists)destArr.push(moved);
       saveTabTags();
       window.generate?.();
       paintTray();
       changed();
       window.rdRefreshCanvasQuickSheet?.();
       window.rdToast?.(exists?targetLabel+'에 이미 있어 정리했어요':targetLabel+'(으)로 옮겼어요','ok');
      };
      const showMovePop=()=>{
       const old=$('mb513-move-pop');if(old){old._closeMove?.();old.remove();}
       const pop=ep(node('div','mb513-move-pop','mb513-move-pop'));
       pop.setAttribute('role','menu');
       pop.setAttribute('aria-label','태그 분류 이동');
       let armT=0,off=null;
       const closePop=()=>{
        if(armT){clearTimeout(armT);armT=0;}
        if(off){document.removeEventListener('pointerdown',off,true);off=null;}
        row.classList.remove('mb513-lp-arming');
        pop.remove();
       };
       pop._closeMove=closePop;
       pop.append(node('span',null,'mb513-move-lbl','분류 이동'));
       const opts=[{key:'common',label:'공용 (전체)',scope:'common'}];
       castSlots.forEach((sl,si)=>{
        const lbl=typeof getCastSlotLabel==='function'?getCastSlotLabel(sl,si):('캐릭 '+(si+1));
        opts.push({key:'slot-'+si,label:lbl,scope:si===0?'c1':(si===1?'c2':'c3')});
       });
       opts.push({key:'uc',label:'제외 (UC)',scope:'uc'});
       for(const opt of opts){
        const isCur=opt.key===curScopeKey;
        const mb=button(opt.label,()=>{
         closePop();
         if(!isCur)moveItemTo(opt.key,opt.label);
        });
        mb.className='mb513-move-btn';
        mb.dataset.scope=opt.scope;
        mb.disabled=isCur;
        if(isCur)mb.setAttribute('aria-current','true');
        pop.append(mb);
       }
       const cancelBtn=button('닫기',closePop);
       cancelBtn.className='mb513-move-cancel';
       pop.append(cancelBtn);
       row.append(pop);
       armT=setTimeout(()=>{armT=0;if(!pop.isConnected)return;off=e=>{if(!pop.contains(e.target))closePop();};document.addEventListener('pointerdown',off,true);},20);
      };
      let lpTimer=0,lpX=0,lpY=0,dragActive=false,dragMoved=false;
      let ghostEl=null,dropBarEl=null,hoverKey='',hoverLabel='';
      let hoverRow=null,hoverPos='after',scrollRaf=0,lastPtrX=0,lastPtrY=0;
      const findScrollHost=()=>{
       let el=tray.parentElement;
       while(el&&el!==document.body){
        const ov=getComputedStyle(el).overflowY;
        if((ov==='auto'||ov==='scroll')&&el.scrollHeight>el.clientHeight+8)return el;
        el=el.parentElement;
       }
       return document.scrollingElement||document.documentElement;
      };
      const stopAutoScroll=()=>{if(scrollRaf){cancelAnimationFrame(scrollRaf);scrollRaf=0;}};
      const clearRowIns=()=>{
       for(const el of list.querySelectorAll('.mb518-ins-before,.mb518-ins-after'))el.classList.remove('mb518-ins-before','mb518-ins-after');
      };
      const cleanupDrag=()=>{
       stopAutoScroll();
       clearRowIns();
       dragActive=false;dragMoved=false;hoverKey='';hoverLabel='';hoverRow=null;hoverPos='after';
       row.classList.remove('mb513-lp-arming','mb513-drag-source','mb518-drag-origin');
       document.body.classList.remove('mb513-tag-dragging');
       if(ghostEl){ghostEl.remove();ghostEl=null;}
       if(dropBarEl){dropBarEl.remove();dropBarEl=null;}
       for(const el of document.querySelectorAll('.mb513-drop-over'))el.classList.remove('mb513-drop-over');
      };
      const startTagDrag=(cx,cy)=>{
       tray.closest('#mb332-canvas-dock')?._mb513AbortSwipe?.();
       dragActive=true;dragMoved=false;hoverKey='';hoverLabel='';hoverRow=null;hoverPos='after';lastPtrX=cx;lastPtrY=cy;
       row.classList.remove('mb513-lp-arming');
       row.classList.add('mb513-drag-source','mb518-drag-origin');
       document.body.classList.add('mb513-tag-dragging');
       const oldBar=$('mb513-drop-bar');if(oldBar)oldBar.remove();
       const oldGhost=$('mb513-drag-ghost');if(oldGhost)oldGhost.remove();
       dropBarEl=ep(node('div','mb513-drop-bar','mb513-drop-bar mb518-sticky-drop'));
       const opts=[{key:'common',label:'공용',full:'공용 (전체)',scope:'common'}];
       castSlots.forEach((sl,si)=>{
        const lbl=typeof getCastSlotLabel==='function'?getCastSlotLabel(sl,si):('캐릭 '+(si+1));
        opts.push({key:'slot-'+si,label:lbl,full:lbl,scope:si===0?'c1':(si===1?'c2':'c3')});
       });
       opts.push({key:'uc',label:'제외',full:'제외 (UC)',scope:'uc'});
       for(const opt of opts){
        const pill=node('div',null,'mb513-drop-pill'+(opt.key===curScopeKey?' is-current':''),opt.label);
        pill.dataset.scope=opt.scope;
        pill.dataset.scopeKey=opt.key;
        pill.dataset.scopeLabel=opt.full;
        dropBarEl.append(pill);
       }
       tray.prepend(dropBarEl);
       ghostEl=ep(node('div','mb513-drag-ghost','mb513-drag-ghost'));
       const koLbl=getKoForTag(item.tag);
       ghostEl.append(
        node('span',null,'mb513-ghost-ko',koLbl||item.tag),
        node('small',null,'mb513-ghost-en',formatWeightedTag(item))
       );
       document.body.append(ghostEl);
       ghostEl.style.transform='translate3d('+Math.round(cx-60)+'px,'+Math.round(cy-28)+'px,0) scale(1.06)';
       const scHost=findScrollHost();
       const tickScroll=()=>{
        if(!dragActive){scrollRaf=0;return;}
        const rect=scHost===document.documentElement||scHost===document.body?{top:0,bottom:window.innerHeight}:scHost.getBoundingClientRect();
        const edge=76;
        let dy=0;
        if(lastPtrY<rect.top+edge)dy=-Math.ceil(((rect.top+edge-lastPtrY)/edge)*14);
        else if(lastPtrY>rect.bottom-edge)dy=Math.ceil(((lastPtrY-(rect.bottom-edge))/edge)*14);
        if(dy){
         const prevTop=scHost.scrollTop;
         scHost.scrollTop+=dy;
         if(scHost.scrollTop!==prevTop)updateTagDrag(lastPtrX,lastPtrY);
        }
        scrollRaf=requestAnimationFrame(tickScroll);
       };
       scrollRaf=requestAnimationFrame(tickScroll);
      };
      const updateTagDrag=(cx,cy)=>{
       if(!dragActive||!ghostEl)return;
       lastPtrX=cx;lastPtrY=cy;
       if(Math.abs(cx-lpX)>10||Math.abs(cy-lpY)>10)dragMoved=true;
       ghostEl.style.transform='translate3d('+Math.round(cx-60)+'px,'+Math.round(cy-28)+'px,0) scale(1.06)';
       for(const el of document.querySelectorAll('.mb513-drop-over'))el.classList.remove('mb513-drop-over');
       clearRowIns();
       const prevKey=hoverKey,prevRow=hoverRow,prevPos=hoverPos;
       hoverKey='';hoverLabel='';hoverRow=null;
       const hit=(el)=>{
        const r=el.getBoundingClientRect();
        return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom;
       };
       let matched=null;
       if(dropBarEl){
        for(const pill of dropBarEl.querySelectorAll('.mb513-drop-pill')){
         if(hit(pill)){matched=pill;break;}
        }
       }
       if(!matched){
        for(const rEl of list.querySelectorAll('.mb551-tray-row')){
         if(rEl===row)continue;
         if(hit(rEl)){
          const rr=rEl.getBoundingClientRect();
          const pos=(cy<rr.top+rr.height/2)?'before':'after';
          rEl.classList.add(pos==='before'?'mb518-ins-before':'mb518-ins-after');
          hoverRow=rEl;hoverPos=pos;
          const gEl=rEl.closest('.mb512-tray-grp[data-scope-key]');
          if(gEl){
           gEl.classList.add('mb513-drop-over');
           hoverKey=gEl.dataset.scopeKey||'';
           hoverLabel=gEl.dataset.scopeLabel||'';
          }
          break;
         }
        }
       }
       if(!matched&&!hoverRow){
        for(const gEl of list.querySelectorAll('.mb512-tray-grp[data-scope-key]')){
         if(hit(gEl)){matched=gEl;break;}
        }
       }
       if(matched){
        const k=matched.dataset.scopeKey||'';
        if(k){
         matched.classList.add('mb513-drop-over');
         hoverKey=k;
         hoverLabel=matched.dataset.scopeLabel||matched.textContent.trim();
        }
       }
       if((hoverRow!==prevRow||hoverPos!==prevPos||hoverKey!==prevKey)&&(hoverRow||hoverKey)){
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','subtle');}catch(_){}
       }
      };
      const clearLp=()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=0;}row.classList.remove('mb513-lp-arming');};
      const onDocMove=e=>{
       if(!dragActive)return;
       const pt=e.touches?e.touches[0]:e;
       if(!pt)return;
       if(e.cancelable)e.preventDefault();
       e.stopPropagation();
       updateTagDrag(pt.clientX,pt.clientY);
      };
      const onDocEnd=()=>{
       document.removeEventListener('pointermove',onDocMove,true);
       document.removeEventListener('pointerup',onDocEnd,true);
       document.removeEventListener('pointercancel',onDocEnd,true);
       document.removeEventListener('touchmove',onDocMove,true);
       document.removeEventListener('touchend',onDocEnd,true);
       document.removeEventListener('touchcancel',onDocEnd,true);
       if(!dragActive)return;
       const k=hoverKey,lbl=hoverLabel,moved=dragMoved,insRow=hoverRow,insPos=hoverPos;
       cleanupDrag();
       if(insRow&&k===curScopeKey&&insRow.dataset.tagKey){
        const dstIdx=arr.findIndex(x=>normKey(x.tag)===insRow.dataset.tagKey);
        const srcIdx=arr.indexOf(item);
        if(srcIdx>=0&&dstIdx>=0&&srcIdx!==dstIdx){
         pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
         const [m]=arr.splice(srcIdx,1);
         let to=arr.findIndex(x=>normKey(x.tag)===insRow.dataset.tagKey);
         if(to<0)to=arr.length;
         else if(insPos==='after')to+=1;
         arr.splice(to,0,m);
         saveTabTags();window.generate?.();paintTray();changed();
         try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        }
       }else if(k&&k!==curScopeKey){
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        moveItemTo(k,lbl);
       }else if(!moved){
        showMovePop();
       }
      };
      nameEl.addEventListener('pointerdown',e=>{
       if(e.button&&e.button!==0)return;
       lpX=e.clientX;lpY=e.clientY;
       row.classList.add('mb513-lp-arming');
       lpTimer=setTimeout(()=>{
        lpTimer=0;
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        startTagDrag(lpX,lpY);
        document.addEventListener('pointermove',onDocMove,true);
        document.addEventListener('pointerup',onDocEnd,true);
        document.addEventListener('pointercancel',onDocEnd,true);
        document.addEventListener('touchmove',onDocMove,{capture:true,passive:false});
        document.addEventListener('touchend',onDocEnd,true);
        document.addEventListener('touchcancel',onDocEnd,true);
       },300);
      });
      nameEl.addEventListener('pointermove',e=>{
       if(lpTimer&&(Math.abs(e.clientX-lpX)>10||Math.abs(e.clientY-lpY)>10))clearLp();
      });
      nameEl.addEventListener('pointerup',clearLp);
      nameEl.addEventListener('pointercancel',clearLp);
      nameEl.addEventListener('contextmenu',e=>{
       e.preventDefault();
       clearLp();
       if(!dragActive){
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        showMovePop();
       }
      });
     }
     row.append(nameEl);
     if(slotNo&&!chip&&typeof roleStepButton==='function'&&canShowRoleBtn(id,item)){
      row.append(roleStepButton(item,paintTray,changed,{slotIdx:slotNo-1,tabId:id}));
     }
     if(!chip&&item){
      const isOff=!!item.disabled;
      const tgl=button(isOff?'OFF':'ON',()=>{
       if(!row.isConnected||(arr&&!arr.includes(item)))return;
       pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
       if(item.disabled)delete item.disabled;
       else item.disabled=true;
       if(slotNo&&typeof syncPairedItemState==='function')syncPairedItemState(slotNo-1,id,item,{hasDisabled:true,disabled:!!item.disabled});
       try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
       saveTabTags();
       window.generate?.();
       paintTray();
       changed();
       window.rdRefreshCanvasQuickSheet?.();
      });
      tgl.className='mb513-toggle-btn'+(isOff?' is-off':'');
      tgl.setAttribute('aria-pressed',String(!isOff));
      tgl.setAttribute('aria-label',(isOff?'태그 활성화: ':'태그 비활성화: ')+item.tag);
      tgl.title=isOff?'비활성화됨 (눌러서 다시 적용)':'활성화됨 (눌러서 임시 끄기)';
      row.append(tgl);
     }
     const act=fn=>()=>{
      if(!row.isConnected||arr&&!arr.includes(item))return;
      pushUndo(slotNo?CAST_SLOTS_KEY:chip?CUSTOM_ACTIVE_KEY:TAB_TAGS_KEY,true);
      if(chip){
       if(slotNo)toggleCastSlotPreset(slotNo-1,chip.id);
       else window.rdMb401Codex.toggleCustomChip(chip.id);
      }else{fn();saveTabTags();window.generate?.();}
      changed();window.rdRefreshCanvasQuickSheet?.();
     };
     const weighted=!chip&&Math.abs(item.weight-1)>=0.005;
     const applyWeight=nw=>{
      item.weight=setLiveWeight(nw);
      if(slotNo&&typeof syncPairedItemState==='function')syncPairedItemState(slotNo-1,id,item,{weight:item.weight});
     };
     const controls=chip?[]:[
      ['−','가중치 내리기',()=>applyWeight(stepWeight(item,-0.05)),'mb564-tray-wt-btn'],
      [item.weight.toFixed(2),'기본 가중치로 되돌리기',()=>applyWeight(1),'mb564-tray-wt-val'+(weighted?' is-weighted':'')],
      ['+','가중치 올리기',()=>applyWeight(stepWeight(item,0.05)),'mb564-tray-wt-btn']
     ];
     controls.push(['×',chip?'프리셋 해제':'태그 삭제',()=>arr.splice(arr.indexOf(item),1),'mb564-tray-del']);
     for(const [txt,aria,fn,cls] of controls){
      const ctl=button(txt,act(fn));ctl.setAttribute('aria-label',aria);
      if(cls)ctl.className=cls;
      if(txt!=='×')ctl.disabled=item.weight===(txt==='−'?stepWeight(item,-0.05):txt==='+'?stepWeight(item,0.05):1);
       if(cls&&cls.includes('mb564-tray-wt-val')){
        let lpT=0;
        const showSnap=()=>{
         const old=$('mb570-wt-snap');if(old){old._closeSnap?.();old.remove();}
         const pop=ep(node('div','mb570-wt-snap','mb570-wt-snap'));
         let armT=0,off=null;
         const closePop=()=>{
          if(armT){clearTimeout(armT);armT=0;}
          if(off){document.removeEventListener('pointerdown',off,true);off=null;}
          pop.remove();
         };
         pop._closeSnap=closePop;
         for(const v of [0.85,1.00,1.15,1.30,1.50]){
          const sb=button(v.toFixed(2),()=>{
           if(!row.isConnected||(arr&&!arr.includes(item))){closePop();return;}
           pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
           item.weight=setLiveWeight(v);
           if(slotNo&&typeof syncPairedItemState==='function')syncPairedItemState(slotNo-1,id,item,{weight:item.weight});
           closePop();
           saveTabTags();
           window.generate?.();
           paintTray();
           changed();
           window.rdRefreshCanvasQuickSheet?.();
          });
          if(Math.abs(item.weight-v)<0.01)sb.setAttribute('aria-pressed','true');
          pop.append(sb);
         }
         row.append(pop);
         armT=setTimeout(()=>{armT=0;if(!pop.isConnected)return;off=e=>{if(!pop.contains(e.target))closePop();};document.addEventListener('pointerdown',off,true);},20);
        };
        ctl.addEventListener('pointerdown',()=>{lpT=setTimeout(()=>{lpT=0;window.AndroidBridge?.hapticKind?.('step','normal');showSnap();},380);});
        ctl.addEventListener('pointerup',()=>{if(lpT){clearTimeout(lpT);lpT=0;}});
        ctl.addEventListener('pointercancel',()=>{if(lpT){clearTimeout(lpT);lpT=0;}});
        ctl.addEventListener('contextmenu',e=>{e.preventDefault();showSnap();});
       }
       row.append(ctl);
      }
      sec.append(row);
     }
     list.append(sec);
    }
    const tokLimit=typeof getModelTokenLimit==='function'?getModelTokenLimit().limit:1471;
    const activeItems=items.filter(it=>it.chip||!it.item?.disabled);
    const posItems=activeItems.filter(it=>it.id!=='uc');
    const tokSrc=(posItems.length?posItems:activeItems).map(it=>it.chip?(it.chip.tags||it.chip.name||''):(it.item?.tag||it.tag||it.text||'')).filter(Boolean).join(', ');
    const estTok=tokSrc?(typeof estimateT5Tokens==='function'?estimateT5Tokens(tokSrc):Math.ceil(tokSrc.trim().split(/[\s_,]+/).filter(Boolean).length*1.35)):0;
    const nearAt=Math.round(tokLimit*0.8);
    const cntLbl=activeItems.length===items.length?(items.length+'개'):(activeItems.length+'/'+items.length+'개');
    summary.textContent='전체 프롬프트 ('+cntLbl+') · '+estTok+'/'+tokLimit+' tok'+(list.hidden?' ▾':' ▴');
    summary.dataset.tokWarn=estTok>tokLimit?'over':(estTok>nearAt?'near':'ok');
    summary.setAttribute('aria-label','전체 프롬프트 ('+items.length+'개 태그 '+(list.hidden?'펼치기':'접기')+')');
    summary.setAttribute('aria-expanded',String(!list.hidden));
    /* v5.15.0: Actual NAI Transmission Prompt Preview */
    let rawDet=list.querySelector('.mb515-raw-preview');
    const wasRawOpen=rawDet?rawDet.open:Boolean(list._mb515RawOpen);
    const outBoxes=[...document.querySelectorAll('#output-blocks .output-box')];
    const boxText=b=>String(b?.querySelector('.output-text,textarea,pre')?.value??b?.querySelector('.output-text,textarea,pre')?.textContent??'').trim();
    const mainBox=outBoxes.find(b=>!/^\[Character\s+\d/i.test(b.querySelector('.output-title')?.textContent||'')&&!/UC|부정|Undesired/i.test(b.querySelector('.output-title')?.textContent||''))||outBoxes[0];
    let rawPayload={pos:boxText(mainBox),neg:(typeof window.getEffectiveMainUC==='function'?String(window.getEffectiveMainUC()||''):'').trim(),chars:[]};
    if(!rawPayload.pos&&items.length){
     rawPayload.pos=items.filter(it=>it.id!=='uc'&&(it.chip||!it.item?.disabled)).map(it=>it.chip?(it.chip.tags||it.chip.name||''):formatWeightedTag(it.item||{tag:it.tag||it.text,weight:1})).filter(Boolean).join(', ');
    }
    try{
     if(typeof applyCastOverlay==='function')rawPayload=applyCastOverlay(rawPayload,{includeBuilderGrid:false});
    }catch(_){}
    const mainPos=String(rawPayload.pos||'').trim();
    const mainUc=String(rawPayload.neg||'').trim();
    const charList=Array.isArray(rawPayload.chars)?rawPayload.chars.filter(c=>String(c?.text||'').trim()):[];
    if(mainPos||mainUc||charList.length){
     const det=node('details',null,'mb515-raw-preview');
     det.open=wasRawOpen;
     det.addEventListener('toggle',()=>{list._mb515RawOpen=det.open;});
     const sum=node('summary',null,'mb515-raw-summary','실제 전송 프롬프트 미리보기 (NAI 전송본)');
     const bodyBox=node('div',null,'mb515-raw-body');
     const posHead=node('div',null,'mb515-raw-head');
     posHead.append(node('span',null,'mb515-raw-lbl','Base Positive (전송본)'));
     const copyBtn=button('복사',()=>{
      if(navigator.clipboard?.writeText){navigator.clipboard.writeText(mainPos).then(()=>window.rdToast?.('전송 프롬프트를 복사했어요','ok'),()=>{});}
     });
     copyBtn.className='mb515-raw-copy';
     posHead.append(copyBtn);
     bodyBox.append(posHead,node('pre',null,'mb515-raw-pre',mainPos||'(비어 있음)'));
     charList.forEach((ch,ci)=>{
      bodyBox.append(node('span',null,'mb515-raw-lbl','Character '+(ci+1)),node('pre',null,'mb515-raw-pre',String(ch.text||'').trim()));
     });
     if(mainUc){
      bodyBox.append(node('span',null,'mb515-raw-lbl','Undesired Content (UC)'),node('pre',null,'mb515-raw-pre is-uc',mainUc));
     }
     det.append(sum,bodyBox);
     list.append(det);
    }
    list.scrollTop=scroll;
   }
   return paintTray;
  }
  function setLiveWeight(n){return Math.max(-3,Math.min(3,Math.round(n*20)/20));}
  const AI_SEARCH_CFG_KEY='mb_ai_search_cfg_v1';
  let aiConfigGeneration=0;
  const proPanels=new Set();
  function refreshProPanels(){
   for(const p of proPanels){if(p.panel.isConnected)p.refresh();else proPanels.delete(p);}
  }
  function validAiConfig(raw){
   if(!raw||typeof raw.endpoint!=='string'||typeof raw.model!=='string'||!raw.model.trim()||raw.model.length>120)throw new Error('주소와 모델명을 확인해 주세요');
   if(raw.endpoint.length>500)throw new Error('주소가 너무 길어요');
   let u;try{u=new URL(raw.endpoint.trim());}catch(_){throw new Error('올바른 전체 URL을 입력해 주세요');}
   const loop=['127.0.0.1','localhost','[::1]'].includes(u.hostname);
   if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||loop&&u.protocol==='http:'))throw new Error('외부 서버에는 HTTPS 주소만 사용할 수 있어요');
   const key=typeof raw.key==='string'?raw.key.trim():'';
   if(key.length>2048||/[\r\n]/.test(key))throw new Error('키 형식을 확인해 주세요');
   return {endpoint:u.href,model:raw.model.trim(),key,loop};
  }
  function loadAiConfig(){
   try{return validAiConfig(JSON.parse(localStorage.getItem(AI_SEARCH_CFG_KEY)||'null'));}catch(_){return null;}
  }
  async function aiQuery(cfg,query,signal){
   const abort=new AbortController();
   const forward=()=>abort.abort();
   if(signal?.aborted)forward();else signal?.addEventListener('abort',forward,{once:true});
   let timeout=false;
   const timer=setTimeout(()=>{timeout=true;abort.abort();},15000);
   try{
    let res;
    try{
     const headers={'Content-Type':'application/json'};
     if(cfg.key)headers.Authorization='Bearer '+cfg.key;
     res=await fetch(cfg.endpoint,{method:'POST',headers,signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
      body:JSON.stringify({model:cfg.model,stream:false,messages:[
       {role:'system',content:'Return only a JSON array of at most 8 short English illustration tags. Each element is either a tag string or an object {tag, slot, role}. Optional slot is 1–6 and optional role is source, target, or mutual. No explanations.'},
       {role:'user',content:String(query).slice(0,500)}
      ],temperature:0.2})});
    }catch(e){
     if(timeout)throw new Error('AI 응답 시간 초과 (15초)');
     if(signal?.aborted)throw new Error('요청 취소');
     throw new Error(cfg.loop?'로컬 서버 실행·CORS·HTTPS의 로컬 HTTP 접근 권한을 확인해 주세요':'AI 서버 연결 또는 CORS 설정을 확인해 주세요');
    }
    if(!res.ok)throw new Error('AI 서버 응답 오류 ('+res.status+')');
    const reader=res.body?.getReader();
    if(!reader)throw new Error('AI 응답이 비어 있어요');
    const decoder=new TextDecoder();let txt='',size=0;
    while(true){
     let packet;try{packet=await reader.read();}catch(_){throw new Error('AI 응답을 받는 중 연결이 끊겼어요');}
     const {done,value}=packet;
     if(done)break;
     if((size+=value.byteLength)>65536){abort.abort();throw new Error('AI 응답이 너무 커요');}
     txt+=decoder.decode(value,{stream:true});
    }
    txt+=decoder.decode();
    let list;
    try{
     const o=JSON.parse(txt),content=o?.choices?.[0]?.message?.content;
     if(typeof content!=='string')throw new Error();
     const cleaned=content.replace(/<think>[\s\S]*?<\/think>/gi,'').trim().replace(/^```(?:json)?\s*|\s*```$/gi,'');
     try{list=JSON.parse(cleaned);}catch(_){
      const m=cleaned.match(/\[[\s\S]*\]/);
      if(!m)throw new Error();
      list=JSON.parse(m[0]);
     }
     if(!Array.isArray(list))throw new Error();
    }catch(_){throw new Error('AI가 태그 배열을 보내지 않았어요');}
    const suggestions=new Map();
    for(const item of list.slice(0,8)){
     const val=typeof item==='string'?item:item?.tag;
     if(typeof val!=='string'||!/^[a-z\d][a-z\d _'().-]{0,75}$/i.test(val.trim()))continue;
     const tag=dispTag(val).toLowerCase(),r=smartByTag.get(tag),label=r?.nai||r?.tag||tag;
     if(suggestions.has(label))continue;
     const si=item?.slot;
     const slot=Number.isInteger(si)&&si>=1&&si<=6?si:null;
     const role=['source','target','mutual'].includes(item?.role)?item.role:null;
     suggestions.set(label,{tag:label,known:!!r,slot,role});
    }
    if(!suggestions.size)throw new Error('담을 수 있는 AI 태그가 없어요');
    return [...suggestions.values()];
   }catch(e){if(timeout)throw new Error('AI 응답 시간 초과 (15초)');throw e;}
   finally{clearTimeout(timer);signal?.removeEventListener('abort',forward);}
  }
  function installAiSearchSettings(){
   const settings=$('rd-v30-settings');
   if(!settings||settings.querySelector('.mb560-ai-settings'))return;
   const api=[...settings.querySelectorAll('.r25-settings-group')].find(el=>el.querySelector('h3')?.textContent==='연결 · API')||settings;
   const box=node('details',null,'mb560-ai-settings');
   box.append(node('summary',null,'','로컬 AI 검색 연결 (선택)'),
    node('p',null,'','Ollama · Gemma · llama.cpp · OpenAI 호환. 버튼을 눌렀을 때만 검색어와 입력한 키를 지정한 서버에 보내요. 연결 설정은 설정 백업에 넣지 않아요.'));
   const fields={};
   for(const [name,title,type,example] of [
    ['endpoint','엔드포인트 URL','url','http://127.0.0.1:11434/v1/chat/completions'],
    ['model','모델명','text','gemma4:e4b'],['key','API 키 (선택)','password','로컬 서버는 보통 필요 없음']
   ]){
    const label=node('label',null,'mb560-ai-field'),input=node('input',null,'mb401-input');
    input.type=type;input.placeholder=example;input.autocomplete='off';input.spellcheck=false;
    label.append(node('span',null,'',title),input);box.append(label);fields[name]=input;
   }
   const fill=()=>{const cfg=loadAiConfig();for(const name in fields)fields[name].value=cfg?.[name]||'';};
   const draft=()=>Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
   const status=node('p',null,'mb560-ai-status');status.setAttribute('role','status');
   let testController=null;
   const test=button('로컬 AI 연결 테스트',async()=>{
    testController?.abort();
    const req=new AbortController();testController=req;
    status.textContent='연결 테스트 중…';test.disabled=true;
    try{
     await aiQuery(validAiConfig(draft()),'blue sky',req.signal);
     if(!req.signal.aborted)status.textContent='연결 정상';
    }catch(e){if(!req.signal.aborted)status.textContent=e.message;}
    finally{if(testController===req){testController=null;test.disabled=false;}}
   });
   function resetConnection(){
    try{localStorage.removeItem(AI_SEARCH_CFG_KEY);}
    catch(_){status.textContent='브라우저에서 연결을 지우지 못했어요';return;}
    testController?.abort();aiConfigGeneration++;fill();refreshProPanels();status.textContent='AI 연결을 껐어요';
   }
   const save=button('저장',()=>{
    try{
     const val=draft();
     if(!val.endpoint.trim()){resetConnection();return;}
     const cfg=validAiConfig(val);
     localStorage.setItem(AI_SEARCH_CFG_KEY,JSON.stringify({endpoint:cfg.endpoint,model:cfg.model,key:cfg.key}));
     aiConfigGeneration++;refreshProPanels();status.textContent='이 브라우저에 저장했어요';
    }catch(e){status.textContent=e.message;}
   });
   const reset=button('초기화',resetConnection);
   const bar=node('div',null,'mb560-ai-actions');bar.append(test,save,reset);
   box.append(bar,status);api.append(box);fill();
   const preferenceReset=button('검색 취향 기록 초기화',()=>{
    try{localStorage.removeItem('mb_tag_usage_v1');tagUsage.clear();refreshProPanels();window.rdToast?.('검색 취향 기록을 지웠어요','ok');}
    catch(_){window.rdToast?.('검색 취향 기록을 지우지 못했어요','warn');}
   });preferenceReset.className='mb560-reset-preference';api.append(preferenceReset);
  }
  const AMBIENT_SEED_STOP=new Set(['sunlight','window','night','smile','cute','casual','indoors','outdoors','wind','water','long hair','short hair','blue sky','clouds','sky','warm lighting','dim lighting','blush','wet','sitting','standing','looking at viewer','couple','dress','black dress','red dress','white dress','sweater','glasses','book','desk','chair','bed','pillow','rain','sunset','moonlight','city','park','forest','school uniform','kimono','glowing','dark','cool','morning','evening']);
  const familyMap=new Map();
  const ensureFam=k=>{
   let f=familyMap.get(k);
   if(!f){f={same:[],cross:[],parent:[]};familyMap.set(k,f);}
   return f;
  };
  const pushUniq=(arr,val,front=false,cap=8)=>{
   if(!val||arr.includes(val))return;
   if(front)arr.unshift(val);else arr.push(val);
   if(arr.length>cap)arr.length=cap;
  };
  for(const group of [...mb560FamilySeed,...(typeof mb572ExtraFamilies!=='undefined'?mb572ExtraFamilies:[])]){
   const parent=mb560Query.fold(group[0]);
   if(!parent)continue;
   const close=group.slice(1,4).map(mb560Query.fold).filter(Boolean);
   const tail=group.slice(4).map(mb560Query.fold).filter(Boolean);
   const pf=ensureFam(parent);
   for(const c of close)if(c!==parent)pushUniq(pf.same,c,false,8);
   for(const t of tail)if(t!==parent&&!AMBIENT_SEED_STOP.has(t))pushUniq(pf.cross,t,false,8);
   for(const c of close){
    if(c===parent||AMBIENT_SEED_STOP.has(c))continue;
    const cf=ensureFam(c);
    if(!AMBIENT_SEED_STOP.has(parent))pushUniq(cf.parent,parent,false,4);
    for(const s of close)if(s!==c&&!AMBIENT_SEED_STOP.has(s))pushUniq(cf.same,s,false,8);
   }
  }
  if(typeof mb577SceneFamilies!=='undefined'){
   for(const [rawAnchor,rawSame,rawCross] of mb577SceneFamilies){
    const anchor=mb560Query.fold(rawAnchor);
    if(!anchor)continue;
    const sameList=(rawSame||[]).map(mb560Query.fold).filter(t=>t&&t!==anchor);
    const crossList=(rawCross||[]).map(mb560Query.fold).filter(t=>t&&t!==anchor);
    const af=ensureFam(anchor);
    for(let i=sameList.length-1;i>=0;i--)pushUniq(af.same,sameList[i],true,10);
    for(let i=crossList.length-1;i>=0;i--)pushUniq(af.cross,crossList[i],true,10);
    for(const sib of sameList.slice(0,2)){
     if(AMBIENT_SEED_STOP.has(sib))continue;
     const sf=ensureFam(sib);
     if(!AMBIENT_SEED_STOP.has(anchor))pushUniq(sf.parent,anchor,true,4);
     for(const o of sameList.slice(0,3))if(o!==sib&&!AMBIENT_SEED_STOP.has(o))pushUniq(sf.same,o,true,8);
    }
   }
  }
  function activeSearchTags(pending,slotScope=null){
   const tags=new Set(pending.map(mb560Query.fold));
   const isMainOnly=slotScope==='__main__';
   const isSlotOnly=Number.isInteger(slotScope)||(typeof slotScope==='string'&&slotScope&&!isMainOnly);
   const activeIds=new Set(isSlotOnly?[]:state.activeCustom);
   const positive=isSlotOnly?[]:Object.entries(state.tabTags).filter(([k])=>k!=='uc').flatMap(([,xs])=>xs.filter(x=>!x.disabled).map(x=>x.tag));
   const scopedSlots=isMainOnly?[]:(Number.isInteger(slotScope)?(castSlots[slotScope]?[castSlots[slotScope]]:[]):
    (isSlotOnly?castSlots.filter(s=>s&&s.id===slotScope):castSlots));
   for(const s of scopedSlots){
    for(const x of s.tags||[])if(!x.disabled)positive.push(x.tag);
    for(const [tk,arr] of Object.entries(s.targets||{})){if(tk==='uc')continue;for(const x of arr)if(!x.disabled)positive.push(x.tag);}
    for(const id of s.presetIds||[])activeIds.add(id);
   }
   for(const c of listCustomChips())if(c.cat!=='uc'&&activeIds.has(c.id))positive.push(c.tags);
   window.rdSceneEngine.filterNaiAst(positive.filter(Boolean).join(', '),n=>{tags.add(n.norm);return true;});
   return tags;
  }
  function proConflict(tag,active){
   const key=mb560Query.fold(tag);
   return (proConflicts.get(key)||[]).find(opposite=>active.has(opposite));
  }
  function paintProConflict(b,tag,active,onReplace){
   const old=b.querySelector('.mb560-conflict-badge');
   const entry=b.closest('.mb560-result');
   entry?.querySelector('.mb5100-replace-btn')?.remove();
   const conflict=proConflict(tag,active);
   const isOn=b.classList.contains('active');
   if(!conflict||isOn){old?.remove();delete b.dataset.conflictOpp;return;}
   const confKo=getKoForTag(conflict)||conflict;
   const badge=old||node('small',null,'mb560-conflict-badge');
   badge.textContent='충돌 · '+confKo;if(!old)b.append(badge);
   b.dataset.conflictOpp=conflict;
  }
  function proResultRow(buttonNode,tag,active,onReplace){
   const entry=node('div',null,'mb560-result');
   entry.append(buttonNode);
   buttonNode.title=tag;
   paintProConflict(buttonNode,tag,active,onReplace);
   return entry;
  }
  function makeProPanel(cart,input,onChange,getTargetInfo){
   const panel=node('div',null,'mb560-pro-panel mb515-pro-top');panel.hidden=true;
   const suggestions=node('div',null,'mb560-suggestions mb561-chip-rail');
   const bottomPanel=node('div',null,'mb560-pro-panel mb515-pro-bottom');bottomPanel.hidden=true;
   const bottomSuggestions=node('div',null,'mb560-suggestions mb561-chip-rail');
   const ai=node('div',null,'mb560-ai-panel mb561-chip-rail');ai.hidden=true;
   let query='',model=null,request=null,lastVersion=-1,aiResults=[];
   const refresh=()=>paint(query,model);
   for(const p of proPanels)if(!p.panel.isConnected)proPanels.delete(p);
   proPanels.add({panel,refresh});
   function pickChips(title,items,extraClass='',reason='',targetBox=suggestions){
    if(!items.length)return;
    const sec=node('div',null,'mb560-recommend '+extraClass);
    sec.append(node('strong',null,'',title));
    if(reason)sec.append(node('p',null,'mb5101-zero-reason',reason));
    const labeled=disambiguateChipLabels(items.map(tag=>({tag,ko:getKoForTag(tag)})));
    for(const it of labeled){
     const b=cart.result(it.tag,cart.hasCurrent(it.tag));sec.append(paintSearchPill(b,it.label,it.tag));
    }
    targetBox.append(sec);
   }
   const aiCartTag=x=>x.role&&!/^(?:source|target|mutual)#/i.test(x.tag)?x.role+'#'+x.tag:x.tag;
   function renderAi(){
    ai.replaceChildren();ai.hidden=!aiResults.length;
    for(const x of aiResults){
     const tag=aiCartTag(x);
     const b=cart.result(tag,cart.hasCurrent(tag));
     const info=(x.known?'도감 확인':'직접 태그')+(x.slot?' · 슬롯 '+x.slot:'')+(x.role?' · '+x.role:'');
     const label=searchChipName(x.tag,getKoForTag(x.tag));
     b.setAttribute('aria-label',label+' · '+x.tag+' · '+info);
     ai.append(paintSearchPill(b,label+' · '+info,x.tag+' · '+info));
    }
   }
   let activeGoBtn=null;
   function syncGoBtn(){
    if(!activeGoBtn)return;
    activeGoBtn.disabled=!!request;
    if(activeGoBtn.firstElementChild)activeGoBtn.firstElementChild.textContent=request?'AI 응답 기다리는 중…':'AI 문장 분해';
   }
   function clearAi(){
    request?.abort();request=null;aiResults=[];ai.replaceChildren();ai.hidden=true;syncGoBtn();
   }
   function paint(next,res){
    const config=loadAiConfig();
    if(query!==next||lastVersion!==aiConfigGeneration){clearAi();lastVersion=aiConfigGeneration;}
    query=next;model=res;
    suggestions.replaceChildren();
    bottomSuggestions.replaceChildren();
    const queryValid=!!next;
    const noResults=!res?.rows.length&&!res?.fallbackRows.length;
    if(queryValid&&res?.uc){
     const tag=res.uc;
     const tInfo=typeof getTargetInfo==='function'?getTargetInfo():null;
     const ucLbl=tInfo?.slotLabel?('공용 제외(UC) · '+tag+' ('+tInfo.slotLabel+' 아닌 공용 제외)'):('공용 제외(UC) 바로 담기 · '+tag);
     const shortcut=button(ucLbl,()=>{
      if(state.tabTags.uc.some(x=>normKey(x.tag)===normKey(tag)))return;
      const snap=captureUndoSnapshot(TAB_TAGS_KEY,true);
      if(toggleTabTag('uc',tag,1,true)){pushUndoSnapshot(snap);onChange();window.rdToast?.('제외(UC)에 담았어요','ok');}
      shortcut.disabled=true;
     });
     shortcut.disabled=state.tabTags.uc.some(x=>normKey(x.tag)===normKey(tag));
     const label=shortcut.textContent;shortcut.textContent='';
     suggestions.append(paintSearchPill(shortcut,label));
    }
    if(res?.synth?.length){
     const combined=button('조합 추천 · '+res.synth.join(', '),()=>{
      const on=res.synth.some(t=>!cart.picked(t)&&!cart.hasCurrent(t));for(const t of res.synth)cart.setPicked(t,on);
      combined.setAttribute('aria-pressed',String(on));
     });
     combined.className='mb560-compound';combined.setAttribute('aria-pressed',String(res.synth.every(t=>cart.picked(t)||cart.hasCurrent(t))));
     const label=combined.textContent;combined.textContent='';
     suggestions.append(paintSearchPill(combined,label));
    }
    pickChips('문장 분해 추천',res?.extracted||[]);
    if(queryValid)appendQueryCompletions(suggestions,input,res);
    if(queryValid&&res?.relatedSeeds?.length){
     const seedItems=res.relatedSeeds.map(tag=>({tag}));
     const relTabId=res.tabId||'';
     const relMode=getRelMode();
     const excl=new Set(res.rows.slice(0,12).map(r=>mb560Query.fold(dispTag(r[10]||r[0]))));
     const actSet=activeSearchTags(cart.pending(),cart.getScope?.()??null);
     // Collect alternative/antonym candidates for '다른 선택' and exclude them from '함께 쓰기'
     const altTags=[];
     const altSeen=new Set();
     const seedKeys=[...new Set([...res.relatedSeeds,...res.rows.slice(0,2).map(r=>dispTag(r[10]||r[0]))].map(mb560Query.fold))];
     for(const sk of seedKeys){
      for(const opp of (proConflicts.get(sk)||[])){
       if(altSeen.has(opp)||seedKeys.includes(opp))continue;
       const rec=smartByTag.get(opp);
       if(rec&&!rec.isJunk){
        altSeen.add(opp);
        excl.add(opp);
        altTags.push(rec.nai||rec.tag);
        if(altTags.length>=4)break;
       }
      }
      if(altTags.length>=4)break;
     }
     const inSearchRel=getRelatedTagsFor(seedItems,6,{tabId:relTabId,mode:relMode,activeTags:actSet,excludeTags:excl,fromSearch:true});
     const hasMixFallback=!inSearchRel.length&&relMode==='tab'&&relTabId&&relTabId!=='all'&&relTabId!=='uc'&&getRelatedTagsFor(seedItems,2,{tabId:relTabId,mode:'mix',activeTags:actSet,excludeTags:excl,fromSearch:true}).length>0;
     if(inSearchRel.length||hasMixFallback){
      const sec=node('div',null,'mb560-recommend mb572-insearch-rel');
      const rHead=node('div',null,'mb577-rel-head');
      rHead.append(node('strong',null,'','함께 쓰기'));
      if(relTabId&&relTabId!=='all'&&relTabId!=='uc'){
       const modeBtn=button(relMode==='tab'?'이 탭만':'혼합',()=>{
        setRelMode(getRelMode()==='tab'?'mix':'tab');
        paint(query,res);
       });
       modeBtn.className='mb577-rel-mode-btn'+(relMode==='tab'?' is-tab':'');
       modeBtn.setAttribute('aria-pressed',String(relMode==='tab'));
       modeBtn.setAttribute('aria-label','연관 추천 범위 전환');
       rHead.append(modeBtn);
      }
      sec.append(rHead);
      if(inSearchRel.length){
       const labeledRel=disambiguateChipLabels(inSearchRel);
       for(const item of labeledRel){
        const b=cart.result(item.tag,cart.hasCurrent(item.tag));
        const lbl=item.label+(item.crossLabel?' · '+item.crossLabel:'');
        sec.append(paintSearchPill(b,lbl,item.tag));
       }
      }else{
       sec.append(node('p',null,'mb577-rel-empty','이 탭 함께 쓰기 태그가 없어요 · 혼합으로 전환하면 다른 탭 시너지 태그를 볼 수 있어요'));
      }
      bottomSuggestions.append(sec);
     }
     if(altTags.length){
      pickChips('다른 선택',altTags,'mb5101-alt-rel','',bottomSuggestions);
     }
    }
    if(queryValid&&(noResults||res?.corrections.length)){
     if(res?.corrections.length){
      pickChips('혹시 이 태그를 찾으셨나요?',res.corrections,'mb560-zero-rescue','입력하신 검색어와 철자가 비슷한 도감 후보를 찾았어요.');
     }else if(noResults){
      const zeroBox=node('div',null,'mb560-recommend mb560-zero-rescue mb5101-zero-box');
      zeroBox.append(node('strong',null,'','일치하는 도감 태그가 없어요'));
      zeroBox.append(node('p',null,'mb5101-zero-reason','오타를 확인하거나 상단 [+ 직접담기]로 입력한 문구를 바로 담을 수 있어요.'));
      suggestions.append(zeroBox);
     }
     pickChips('이 탭 인기 추천',res?.popular||[],'mb560-zero-rescue');
    }
    const showAi=config&&next&&(next.length>=10||next.split(/\s+/).length>=3||noResults);
    activeGoBtn=null;
    if(showAi){
     const go=button('',async()=>{
      clearAi();
      const active=new AbortController();request=active;
      const captured=query,version=aiConfigGeneration;
      syncGoBtn();
      try{
       const res=await aiQuery(config,captured,active.signal);
       if(active.signal.aborted||version!==aiConfigGeneration||captured!==input.value.trim()||!panel.isConnected)return;
       aiResults=res;
       for(const x of res)cart.setPicked(aiCartTag(x),true);
       renderAi();
      }catch(e){
       if(!active.signal.aborted&&panel.isConnected)window.rdToast?.(e.message,'warn');
      }finally{if(request===active){request=null;syncGoBtn();}}
     });
     go.className='mb560-ai-go';
     paintSearchPill(go,'AI 문장 분해');
     activeGoBtn=go;
     syncGoBtn();
     suggestions.append(go);
    }else if(aiResults.length)clearAi();
    panel.hidden=!suggestions.childElementCount&&ai.hidden;
    bottomPanel.hidden=!bottomSuggestions.childElementCount;
   }
   panel.append(suggestions,ai);
   bottomPanel.append(bottomSuggestions);
   return {panel,bottomPanel,paint,hasRescue:()=>!!suggestions.querySelector('.mb560-zero-rescue'),invalidate:()=>{if(query!==input.value.trim())clearAi();}};
  }

  function mountGlobalSearch(dock,changed){
   if(dock.querySelector('.mb550-active-tray'))return;
   const paintTray=mountActiveTray(dock,null,changed);
   window.rdMb401Codex.syncActiveTray=paintTray;
   window.rdMb401Codex.syncGlobalSearch=()=>{paintTray();};
   window.rdMb401Codex.applyKoOverride=applyKoOverridePayload;
   window.rdMb401Codex.getKoOverrideCount=()=>koOverrideMap.size;
   window.rdMb401Codex.getKoForTag=getKoForTag;
  window.rdMb401Codex.expandKoQuery=tok=>{const k=mb560Query.fold(tok);return [k,...(UNIFIED_KO_SYN[k]||[]),...(choTargets.get(k)||[])];};
  window.rdMb401Codex.toKoChosung=toKoChosung;
   paintTray();
  }
  function resultCount(filtered,fallback,fuzzy){
   if(fallback.length)return '이 탭 '+filtered.length.toLocaleString()+'개 · 전체 도감 '+fallback.length.toLocaleString()+'개';
   return (fuzzy?'오타 보정 포함 · ':'')+'정확도순 '+filtered.length.toLocaleString()+'개';
  }
  function bindKeyboardDismiss(input,targets){
   if(!input||input.dataset.mb512KbBound==='1')return;
   input.dataset.mb512KbBound='1';
   try{input.enterKeyHint='search';}catch(_){}
   input.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
     e.preventDefault();
     input.blur();
    }
   });
   const dismiss=()=>{if(document.activeElement===input)input.blur();};
   for(const el of targets||[]){
    if(!el)continue;
    el.addEventListener('touchmove',dismiss,{passive:true});
    el.addEventListener('scroll',dismiss,{passive:true});
   }
  }
  function syncTagSearchLayout(host,input,resetScroll=false){
   const searching=Boolean(input.value.trim());
   host.classList.toggle('mb550-tab-searching',searching);
   if(resetScroll&&searching&&host.scrollTop!==0)host.scrollTop=0;
  }
  const SUB_FILTERS={
   char:[['연령·성별','@char:demo'],['체형·신체','@char:body'],['종족·귀·꼬리','@char:race'],['머리·헤어','@char:hair'],['눈·얼굴','@char:face']],
   cloth:[['속옷·수영복','@cloth:inner'],['원피스·세트',['outfit']],['상의',['top']],['하의',['bottom']],['스타킹·양말',['legwear']],['신발',['footwear']],['머리장식',['headwear']],['안경·장식',['eyewear','accents']]],
   undress:[['전신 노출·누드','@undress:nude'],['상의 탈의·젖힘','@undress:top'],['하의·속옷 탈의','@undress:bottom'],['옷 찢어짐·흐트러짐','@undress:torn'],['비침·밀착','@undress:sheer']],
   pose:[['기본·삽입','@pose:basic'],['정상위','@pose:missionary'],['후배위','@pose:doggy'],['기승위','@pose:cowgirl'],['오럴','@pose:oral'],['가슴·손·발','@pose:hand_foot'],['입위·좌위','@pose:stand_sit'],['애널','@pose:anal'],['단독·자위','@pose:solo'],['다인·그룹','@pose:group'],['결박·속박','@pose:bondage'],['사후','@pose:after']],
   action:[['상체·전신','@action:body'],['팔·손','@action:arm'],['다리·발','@action:leg'],['머리·얼굴','@action:head'],['이동·전투','@action:move']],
   expr:[['감정·표정','@expr:mood'],['눈·시선','@expr:eyes'],['입·혀','@expr:mouth'],['홍조·눈물','@expr:blush']],
   shot:[['거리·프레이밍','@shot:dist'],['앵글·시점(POV)','@shot:angle'],['부위 포커스','@shot:focus'],['렌즈·심도','@shot:lens']],
   env:[['실내·방','@env:indoor'],['야외·자연','@env:outdoor'],['도시·시설','@env:urban'],['가구·소품',['props']],['소지품·무기',['handheld','weapon']]],
   light:[['조명·빛','@light:lighting'],['색감·채색','@light:color'],['연출·질감',['style']],['날씨·시간대','@light:weather'],['V5 전용',['nai_v5']]],
   fx:[['체액·사정','@fx:fluid'],['땀·김·젖음','@fx:sweat'],['신체 반응·자국','@fx:body'],['화면 효과','@fx:screen']],
   uc:[['검열·모자이크','@uc:censor'],['품질·작화 붕괴','@uc:quality'],['인체·손가락 오류','@uc:anatomy'],['텍스트·레이아웃','@uc:layout'],['색감·노이즈','@uc:color']]
  };
  const SUB_BUCKET_RE={
   'char:hair':/(?:^|[-_])(?:hair|bangs|ponytail|twintails|braid|braids|ahoge|bun|buns|bob_cut|hime_cut|drill|drills|sidelocks|bald)(?:$|[-_])/,
   'char:face':/(?:^|[-_])(?:eye|eyes|pupil|pupils|sclera|eyelash|eyelashes|eyebrow|eyebrows|freckle|freckles|mole|fang|fangs|makeup|lipstick|scar|scars|face|cheek|cheeks|earring|earrings)(?:$|[-_])/,
   'char:body':/(?:^|[-_])(?:breast|breasts|chest|cleavage|nipple|nipples|thigh|thighs|hip|hips|ass|butt|waist|navel|abs|muscle|muscular|skin|tan|tanned|tanlines|tall|petite|plump|curvy|slender|futanari|penis|pussy|armpit|armpits|collarbone|back|shoulder|shoulders|foot|feet|toe|toes|finger|fingers|nail|nails|body)(?:$|[-_])/,
   'char:race':/(?:^|[-_])(?:ears|tail|tails|horn|horns|wing|wings|halo|elf|demon|angel|kemonomimi|furry|cat_girl|fox_girl|wolf|bunny|dragon|vampire|orc|goblin|monster|mermaid|oni|kitsune|alien|android|cyborg|robot|animal)(?:$|[-_])/,
   'char:demo':/^(?!.*(?:old_woman|wonder_woman|trans_woman)).*?(?:^(?:[1-9]\d*\+?)?(?:girls?|boys?)$|(?:^|_)(?:woman|man|male|female|solo|multiple_girls|multiple_boys|couple|loli|shota|milf|mature|older|young|age|child|adult|dark-skinned|pale_skin)(?:$|_))/,
   'cloth:inner':/^(?!.*cosplay).*?(?:^|[-_])(?:underwear|panties|bra|lingerie|swimsuit|bikini|leotard|bodysuit|babydoll|negligee|corset|garter|thong|fundoshi|bloomers|boxers|briefs)(?:$|[-_])/,
   'undress:nude':/^(?!.*(?:no_brand|filipino_clothes|cospenis|cospussy)).*?(?:^|[-_])(?:nude|completely_nude|naked|no_clothes|no_panties|no_bra|bottomless|topless|nipples|areolae|pussy|penis|pubic_hair|uncensored)(?:$|[-_])/,
   'undress:top':/(?:shirt_lift|clothes_lift|dress_lift|bra_lift|bra_pull|clothes_pull|clothes_tug|open_shirt|open_jacket|open_coat|open_kimono|open_robe|open_clothes|off_shoulder|cleavage|sideboob|underboob|breasts_out|one_breast_out|strap_slip|unbuttoned)/,
   'undress:bottom':/(?:panties_aside|panties_down|panties_around|pants_down|skirt_lift|skirt_hold|pantyshot|crotchless|zipper|unzipped|pulling_down|pulled_down)/,
   'undress:torn':/(?:^|_)(?:torn|ripped|damaged|disheveled|wardrobe_malfunction|strap_slip|nipple_slip|areola_slip|falling_off|untied|loose_clothes|loose_shirt|messy_clothes|undressing|removing)(?:$|_)/,
   'undress:sheer':/^(?!.*(?:tights_day|tightrope)).*?(?:^|[-_])(?:see-through|sheer|transparent|wet_clothes|translucent|tight|skin-tight|latex|clingy|body_contour|nipple_poke)(?:$|[-_])/,
   'pose:basic':/^(?:sex|vaginal|penetration|imminent_penetration|imminent_vaginal|deep_penetration|implied_sex|hetero|sexual_intercourse|vaginal_penetration|insertion|consensual_sex)$/,
   'pose:missionary':/(?:^|_)(?:missionary|mating_press|piledriver_\(sex\)|anvil_position)(?:$|_)/,
   'pose:doggy':/^(?!.*(?:fingering|footjob|masturbation)).*?(?:^|_)(?:doggystyle|from_behind|all_fours|bent_over|spit_roast|standing_sex_from_behind|prone_bone)(?:$|_)/,
   'pose:cowgirl':/(?:^|_)(?:cowgirl_position|reverse_cowgirl_position|squatting_cowgirl_position|reverse_squatting_cowgirl_position|girl_on_top|woman_on_top|amazon_position|reverse_amazon_position|dildo_riding|belly_riding|riding_person)(?:$|_)/,
   'pose:oral':/(?:^|_)(?:fellatio|blowjob|deepthroat|irrumatio|cunnilingus|69|sixty-nine|facesitting|oral|licking_penis|licking_pussy|testicle_sucking|double_fellatio|gangbang_oral|autofellatio|auto_fellatio|autocunnilingus)(?:$|_)/,
   'pose:hand_foot':/(?:^|_)(?:paizuri|titfuck|handjob|footjob|thigh_sex|intercrural|buttjob|grinding|fingering|fisting|frottage|tribadism|breast_press|double_handjob|double_paizuri|autopaizuri|autofootjob)(?:$|_)/,
   'pose:stand_sit':/(?:^|_)(?:standing_sex|standing_sex_from_behind|standing_carry|sitting_sex|lap_sex|lotus_position|half_lotus_position|suspended_congress|reverse_suspended_congress|spooning|spooning_sex|wall_sex|desk_sex|chair_sex|pressed_against_glass|bent_over_desk|pinned_against_wall)(?:$|_)/,
   'pose:anal':/^(?!anal_autograph$|anal_wink$).*(?:^|_)(?:anal|double_penetration|triple_penetration|pegging|butt_plug|prostate|enema|a2m)(?:$|_)/,
   'pose:solo':/(?:^|_)(?:masturbation|dildo|vibrator|sex_toy|sex_machine|milking_machine|breeding_machine|self_fondle|clitoral_stimulation|object_insertion|tentacle_sex|tentaclejob)(?:$|_)/,
   'pose:group':/(?:^|_)(?:group_sex|threesome|foursome|gangbang|orgy|spitroast|spit_roast|double_vaginal|reverse_gangbang)(?:$|_)/,
   'pose:bondage':/(?:^|_)(?:bound|bondage|shibari|restraint|restrained|tied_up|hogtie|suspension_bondage|rope_bondage)(?:$|_)/,
   'pose:after':/(?:^|_)(?:after_sex|after_vaginal|after_anal|after_oral|after_masturbation|cum_overflow|used_condom|exhausted|post-coital|resting|sleeping_together)(?:$|_)/,
   'action:head':/(?:^|[-_])(?:head|heads|neck|chin|head_tilt|hair_pull|hair_flip|hair_tuck|headpat|head_pat|kiss|kissing|french_kiss|cheek|cheeks|forehead|whisper|whispering|bite|biting|lick|licking|suck|sucking|looking_back|turning_head|nodding|resting_head|face_to_face|face-to-face|head_rest|licking_lips|shaking_head|bowing_head|head_down|tilted_head)(?:$|[-_])/,
   'action:arm':/^(?:v|w)$|(?:^|[-_])(?:arm|arms|hand|hands|finger|fingers|thumb|thumbs|wrist|wrists|palm|palms|fist|fists|elbow|elbows|shoulder|shoulders|double_v|v_sign|peace|thumbs_up|paw_pose|claw_pose|shushing|adjusting_hair|nail_biting|biting_glove|pointing|waving|salute|clapping|snapping|holding|grabbing|groping|fondling|pinching|squeezing|caressing|covering|reaching|pushing|pulling|slapping|strangling|choking|scratching|interlocked|beckoning|finger_gun|ok_sign|middle_finger|heart_hands|rock_on|wiping|stroking|patting|poking|flicking|pinch|rubbing|tugging)(?:$|[-_])/,
   'action:leg':/^(?:legs_wrapped_around_waist|folded_legs)$|(?:^|[-_])(?:leg|legs|knee|knees|foot|feet|toe|toes|thigh|thighs|ankle|ankles|heel|heels|kick|kicking|stomp|stomping|squat|squatting|kneel|kneeling|seiza|yokozuwari|tiptoe|tiptoeing|splits|cross-legged|wariza|lap_pillow|stepping|treading|leg_lock|spread_legs|legs_up|crossed_legs|knees_up|foot_up|standing_on_one_leg|kneeling_on_one_knee)(?:$|[-_])/,
   'action:body':/(?:^|[-_])(?:stand|standing|sit|sitting|lie|lying|on_back|on_stomach|on_side|all_fours|bent_over|lean|leaning|arch|arching|arched_back|stretch|stretching|crouch|crouching|hug|hugging|embrace|embracing|cuddle|cuddling|carry|carrying|lift|lifting|pin|pinned|pinning|pressed_against|kabedon|straddle|straddling|mount|mounting|tachi-e|bowing|curtsy|sleeping|resting|lounging|slouching|bending|twisting|turning|reclining|sprawled|hunched|standing_straight|hands_and_knees)(?:$|[-_])/,
   'action:move':/(?:^|[-_])(?:walk|walking|run|running|jog|jogging|sprint|sprinting|jump|jumping|leap|leaping|fly|flying|float|floating|swim|swimming|wade|wading|climb|climbing|fall|falling|drop|dropping|dive|diving|dance|dancing|spin|spinning|dodge|dodging|dash|dashing|ride|riding|driving|fight|fighting|combat|battle|attack|attacking|punch|punching|slash|slashing|shoot|shooting|aim|aiming|dual_wield|dual_wielding|parry|block|guard|cast|casting|spell|trigger_discipline|wheelie)(?:$|[-_])/,
   'expr:mood':/(?:^|[-_])(?:emotionless_sex|rough_sex|stealth_sex|smile|smiling|grin|grinning|laugh|laughing|smirk|happy|sad|angry|annoyed|scowl|frown|pout|surprised|shocked|scared|fear|nervous|shy|embarrassed|smug|seductive|aroused|ahegao|ecstasy|orgasm|bored|serious|expressionless|blank_expression|confident|evil|yandere|tsundere)(?:$|[-_])/,
   'expr:eyes':/(?:^|[-_])(?:eye|eyes|gaze|looking|stare|staring|wink|winking|blink|blinking|closed_eyes|half-closed|narrowed|wide-eyed|rolling_eyes|cross-eyed|upturned|downturned|sideways_glance|glare|empty_eyes|heart-shaped_pupils|glowing_eyes|sanpaku)(?:$|[-_])/,
   'expr:mouth':/(?:^|[-_])(?:mouth|lip|lips|tongue|fang|fangs|teeth|bite|biting|open_mouth|closed_mouth|parted_lips|licking|drool|drooling|saliva|puckered|whistling|yawning|screaming|shouting|panting|heavy_breathing|gag|gagged|puffing)(?:$|[-_])/,
   'expr:blush':/(?:^|[-_])(?:blush|blushing|flushed|red_face|red_ears|tear|tears|tearing_up|cry|crying|sob|sobbing|sweatdrop|nosebleed|shy|embarrassed|steam_from)(?:$|[-_])/,
   'shot:dist':/(?:close-up|portrait|upper_body|lower_body|cowboy_shot|full_body|wide_shot|long_shot|medium_shot|extreme_close-up|medium_close-up|thighs_up|head_only|tachi-e|out_of_frame|cropped|far_away|tight_framing|establishing|macro_shot)/,
   'shot:angle':/(?:^|[-_])(?:from_above|from_directly_above|from_below|from_behind|from_side|from_front|from_outside|high_angle|low_angle|dutch_angle|eye-level|top-down(?!_bottom-up)|overhead|bird's-eye|worm's-eye|isometric|rear_view|diagonal_angle|pov|first-person|over-the-shoulder|over_shoulder|straight-on|facing_viewer|facing_away|facing_another|facing_to_the_side|facing_ahead|facing_down|facing_up|profile|three-quarter|three_quarter|upside-down|upskirt|selfie|perspective|sideways|voyeurism|dynamic_angle|foreshortening|vanishing_point)(?:$|[-_])/,
   'shot:focus':/(?:_focus$|face_focus|breast_focus|ass_focus|butt_focus|hip_focus|foot_focus|feet_focus|hand_focus|eye_focus|back_focus|pussy_focus|crotch_focus|armpit_focus|thigh_focus|navel_focus|solo_focus|male_focus|female_focus)/,
   'shot:lens':/(?:^|[-_])(?:bokeh|depth_of_field|blurry|fisheye|telephoto|wide-angle|lens_flare|vignette|motion_blur|chromatic_aberration|tilt-shift|panoramic|widescreen|cinematic_composition|split_screen|mirror|reflection|framing|zoom_layer|cross-section|viewfinder|underwater_shot|fourth_wall|grand_scale|symmetry|4koma|2koma|3koma|borderless_panels|letterboxed|pillarboxed|inset_border|fading_border|reference_sheet|multiple_views|side-by-side|negative_space|split_crop)(?:$|[-_])/,
   'env:indoor':/(?:^|[-_])(?:mirror_sex|car_sex|indoors|room|bedroom|bathroom|kitchen|living_room|classroom|library|office|hallway|corridor|stairs|elevator|locker|onsen|bathhouse|sauna|hotel|motel|love_hotel|bar|cafe|restaurant|shop|store|gym|hospital|clinic|prison|dungeon|church|shrine_interior|train_interior|car_interior|backseat|curtain|curtains|window)(?:$|[-_])/,
   'env:outdoor':/(?:^|[-_])(?:underwater_sex|outdoors|sky|cloud|clouds|forest|woods|tree|trees|park|garden|flower|flowers|field|meadow|grass|mountain|mountains|hill|beach|ocean|sea|water|river|lake|pool|waterfall|island|desert|snow|ice|cave|cliff|ruins|nature|landscape|horizon|moon|star|stars|sun)(?:$|[-_])/,
   'env:urban':/(?:^|[-_])(?:public_sex|city|cityscape|street|alley|road|sidewalk|crosswalk|bridge|building|skyscraper|rooftop|balcony|station|train|subway|bus|airport|school|campus|shrine|temple|castle|town|village|market|festival|stadium|stage|amusement_park|parking|neon|cyberpunk)(?:$|[-_])/,
   'light:lighting':/(?:^|[-_])(?:light|lights|lighting|backlight|backlighting|rim_light|sunlight|moonlight|candlelight|neon|glow|glowing|shadow|shadows|chiaroscuro|volumetric|god_rays|sunbeam|lens_flare|spotlight|dimly_lit|dark|darkness|bright|contrast|silhouette|reflection|caustics)(?:$|[-_])/,
   'light:weather':/(?:^|[-_])(?:day|night|sunset|sunrise|twilight|dusk|dawn|evening|morning|noon|midnight|rain|raining|snow|snowing|fog|mist|storm|thunder|lightning|wind|windy|breeze|overcast|cloudy|clear_sky|starry_sky|autumn|spring|summer|winter)(?:$|[-_])/,
   'light:color':/(?:^|[-_])(?:color|colour|colors|monochrome|greyscale|sepia|pastel|vibrant|muted|warm_color|cool_color|neon_color|gradient|palette|tone|saturated|desaturated|complementary|high_contrast|flat_color|cel_shading|painterly|watercolor|oil_painting|sketch|lineart|no_lineart)(?:$|[-_])/,
   'fx:fluid':/(?:^|[-_])(?:cum|cumdrip|precum|cumshot|semen|ejaculation|creampie|bukkake|facial|pussy_juice|squirt|squirting|saliva|drool|drooling|milk|lactation|urine|pee|peeing|lubricant|slime|drip|dripping|splatter|puddle|trail)(?:$|[-_])/,
   'fx:sweat':/(?:^|[-_])(?:sweat|sweating|sweatdrop|perspiration|wet|soaked|drenched|steam|steaming|vapor|breath|breathing|condensation|water_drop|splash|ripple|bubble|bubbles|foam)(?:$|[-_])/,
   'fx:body':/(?:^|[-_])(?:blush|blushing|flush|flushed|hickey|bite_mark|bruise|scratch|scratches|scar|scars|vein|veins|veiny|goosebump|trembling|shiver|twitch|twitching|heartbeat|stomach_bulge|x-ray|cross-section|internal|ahegao|panting|exhausted|glowing_body|tattoo_glow)(?:$|[-_])/,
   'fx:screen':/(?:^|[-_])(?:blur|blurry|motion_lines|speed_lines|emphasis_lines|sparkle|sparkles|glitter|particle|particles|petal|petals|feather|feathers|smoke|fire|flame|flames|ember|embers|lightning|aura|magic|halo|chromatic|glitch|vignette|bokeh|hearts|music_note|sound_effects)(?:$|[-_])/,
   'uc:censor':/(?:^|_)(?:censored|bar_censor|mosaic_censoring|convenient_censoring|out-of-frame_censoring|blank_censor|blur_censor|light_censor|heart_censor|novelty_censor|pointless_censoring|censor)(?:$|_)/,
   'uc:quality':/(?:^|_)(?:worst_quality|low_quality|bad_quality|normal_quality|displeasing|amateur|ugly|deficient|inadequate|incomplete|subpar|unsatisfactory|cheesy|poorly_drawn|sketchy|unfinished|messy|fewer_details|low_detail|lowres)(?:$|_)/,
   'uc:anatomy':/(?:^|_)(?:anatomy|bad_(?:anatomy|hands|feet|proportions|posture|face|eyes|neck|legs|arms)|extra_(?:digits|fingers|limbs|arms|legs|ears|eyes|heads|faces)|missing_(?:fingers|limbs|arms|legs|toes)|fewer_digits|fused_fingers|too_many_fingers|mutated|deformed|malformed|disfigured|distorted|polydactyly|asymmetric|cloned|stiff_pose|long_neck|long_body|poorly_drawn_(?:hands|face|feet))(?:$|_)/,
   'uc:layout':/(?:^|_)(?:text|watermark|signature|logo|username|artist_name|caption|subtitle|speech_bubble|comic|4koma|border|frame|letterboxed|pillarboxed|cropped|cut_off|out_of_frame|split_screen|collage|reference|sheet|sequence|grid|extra_people|crowd|cluttered)(?:$|_)/,
   'uc:color':/(?:^|_)(?:overexposed|underexposed|washed_out|dull_color|uneven_color|disorganized_color|unrealistic_color|yellow_tint|yellow_tone|white_haze|white_blank|blotch|artifact|jpeg|noise|grain|banding|vertical_lines|harsh_shadow|flat_lighting|muddy_colors|chromatic)(?:$|_)/
  };
  function matchSubFilter(tabId,r,subs,subLabel){
   if(!subs)return true;
   const uOv=getUserTagOverride(r[10]||r[0]);
   if(uOv&&uOv.sub&&(uOv.subTab===tabId||(tabId==='cloth_all'&&(uOv.subTab==='cloth'||uOv.subTab==='undress')))){
    if(subLabel)return uOv.sub===subLabel;
   }
   if(typeof subs==='string'&&subs.startsWith('@')){
    const bKey=subs.slice(1);
    const re=SUB_BUCKET_RE[bKey];
    const k=normKey(r[0]);
    if(bKey==='char:hair'&&r[3]==='hair')return true;
    if(bKey==='char:face'&&r[3]==='eyes')return true;
    if(bKey==='char:race'&&r[2]==='creature')return true;
    if(bKey==='char:demo'&&r[3]==='demographics')return true;
    if(bKey==='cloth:inner'&&r[3]==='underwear')return true;
    if(bKey==='expr:blush'&&r[0]==='streaming_tears')return true;
    if(bKey==='expr:eyes'&&r[3]==='eyes')return true;
    if(bKey.startsWith('action:')){
     const bucket=bKey.slice(7);
     const pureHeadRe=/(?:^|[-_])(?:head_tilt|headpat|head_pat|kiss|kissing|french_kiss|licking_lips|neck_kiss|forehead_kiss|cheek_kiss|nose_kiss|whisper|whispering|nodding|resting_head|head_rest|looking_back|turning_head|face_to_face|face-to-face|biting_lip|lip_biting|biting_neck|shaking_head|head_down|tilted_head)(?:$|[-_])/;
     const kRaw=String(r[0]||'').toLowerCase().trim().replace(/\s+/g,'_');
     if(pureHeadRe.test(kRaw))return bucket==='head';
     const prio=['move','arm','leg','head','body'];
     for(const pk of prio){if(SUB_BUCKET_RE['action:'+pk]?.test(kRaw))return pk===bucket;}
     return false;
    }
    if(re&&re.test(k))return true;
    return false;
   }
   if(Array.isArray(subs)){
    if(r[0]==='aqua_bow'&&subs.includes('accents'))return true;
    return subs.includes(tabId==='light'&&r[2]==='nai_v5'?r[2]:r[3]);
   }
   return true;
  }
  const josa=(word,withBatchim,without)=>{
   const s=String(word||'').trim();
   if(!s)return withBatchim;
   const code=s.charCodeAt(s.length-1);
   if(code>=0xAC00&&code<=0xD7A3){
    const jong=(code-0xAC00)%28;
    if(withBatchim==='으로'&&jong===8)return without;
    return jong===0?without:withBatchim;
   }
   return without;
  };
  function makeCart(row,input,current,undoKey,insert,finish,remove,getScope=null,isUcMode=null){
   const top=node('div',null,'mb551-sticky-top');
   const resolveUndoKey=()=>typeof undoKey==='function'?undoKey():undoKey;
   const captureCartUndo=()=>captureUndoSnapshot(resolveUndoKey(),true);
   const isCastSlotCart=()=>typeof undoKey!=='function'&&undoKey===CAST_SLOTS_KEY;
   const add=button('＋',()=>{
    if(!input.value.trim())return;
    if(/(?:^|\s)[!-][^\s\d.]/.test(input.value)){
     window.rdToast?.('검색 결과를 선택하거나 제외(UC) 바로 담기를 눌러 주세요','warn');return;
    }
    const tags=parseWeightedTags(input.value);
    const snap=captureCartUndo();
    let count=0;
    for(const p of tags){
     const tag=smartByTag.get(dispTag(p.tag).toLowerCase())?.nai||p.tag;
     if(!current().some(x=>normKey(x.tag)===normKey(tag)||normKey(x.tag)===normKey(p.tag))&&insert(tag,p.weight))count++;
    }
    if(count){pushUndoSnapshot(snap);if(!isUcMode?.())learnCooccurrence([...current().map(x=>x.tag),...tags.map(x=>x.tag)]);}
    input.value='';clrBtn.hidden=true;paint();finish(count,false);
   });
   add.className='mb510-mini-btn';
   add.addEventListener('mousedown',e=>e.preventDefault());
   const clrBtn=button('×',()=>{
    input.value='';
    clrBtn.hidden=true;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();
   });
   clrBtn.className='mb572-search-clr';
   clrBtn.setAttribute('aria-label','검색어 지우기');
   clrBtn.hidden=!input.value;
   clrBtn.addEventListener('mousedown',e=>e.preventDefault());
   input.addEventListener('input',()=>{clrBtn.hidden=!input.value;});
   row.append(input,clrBtn,add);top.append(row);
   const hasCurrent=tag=>{
    const nk=normKey(tag);
    if(current().some(x=>normKey(x.tag)===nk))return true;
    if(isUcMode?.())return false;
    if(isCastSlotCart())return false;
    const dst=resolveCanonicalTabId('all',tag);
    return dst!=='all'&&getTabTags(dst).some(x=>normKey(x.tag)===nk);
   };
   function paint(){
    add.textContent='＋';
    add.setAttribute('aria-label','입력한 태그 직접 담기');
    add.title='직접 담기';
    add.classList.add('mb5205-direct-icon');
   }
   let freshGuard=null;
   function setFreshGuard(fn){freshGuard=fn;}
   function syncButtonsAfterChange(changedTags){
    const active=activeSearchTags([],typeof getScope==='function'?getScope():null);
    const changedSet=new Set(changedTags.map(t=>normKey(t)));
    for(const b of top.parentElement?.querySelectorAll('.mb510-codex-item[data-tag]')||[]){
     if(changedSet.has(normKey(b.dataset.tag))){
      const on=hasCurrent(b.dataset.tag);
      b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
     }
     if(b.closest('.mb560-result'))paintProConflict(b,b.dataset.tag,active,replaceTagNow);
    }
   }
   function toggleTagNow(tag,btn){
    const ucNow=Boolean(isUcMode?.());
    const isOn=hasCurrent(tag);
    if(!isOn&&!ucNow){
     const scope=typeof getScope==='function'?getScope():null;
     const conflictOpp=proConflict(tag,activeSearchTags([],scope));
     if(conflictOpp&&hasCurrent(conflictOpp)){
      replaceTagNow(tag,conflictOpp);
      return;
     }
    }
    const snap=captureCartUndo();
    if(!isOn){
     if(insert(tag,1)){
      pushUndoSnapshot(snap);
      if(!ucNow)learnCooccurrence([...current().map(x=>x.tag),tag]);
     }
    }else{
     if(typeof remove==='function')remove(tag);
     else insert(tag,1);
     if(!hasCurrent(tag))pushUndoSnapshot(snap);
    }
    const nowOn=hasCurrent(tag);
    if(btn){
     btn.classList.toggle('active',nowOn);
     btn.setAttribute('aria-pressed',String(nowOn));
    }
    syncButtonsAfterChange([tag]);
    finish(1,true);
   }
   function replaceTagNow(newTag,oldTag){
    if(!hasCurrent(oldTag)&&hasCurrent(newTag))return false;
    const snap=captureCartUndo();
    let mutated=false;
    if(hasCurrent(oldTag)){
     if(typeof remove==='function')remove(oldTag);
     else insert(oldTag,1);
     if(!hasCurrent(oldTag))mutated=true;
    }
    if(!hasCurrent(newTag)){
     insert(newTag,1);
     if(hasCurrent(newTag))mutated=true;
    }
    if(!mutated)return false;
    pushUndoSnapshot(snap);
    if(!isUcMode?.())learnCooccurrence([...current().map(x=>x.tag),newTag]);
    syncButtonsAfterChange([oldTag,newTag]);
    const koOld=getKoForTag(oldTag)||oldTag,koNew=getKoForTag(newTag)||newTag;
    window.rdToast?.(koOld+' → '+koNew+josa(koNew,'으로','로')+' 교체했어요','ok');
    finish(1,true);
    return true;
   }
   function setPicked(tag,on){
    if(Boolean(on)!==hasCurrent(tag))toggleTagNow(tag,null);
   }
   function result(tag,on,stamp){
    const b=button('',()=>{
     if(b.closest('[data-stale="1"]'))return;
     if(typeof freshGuard==='function'&&b.dataset.qEpoch&&!freshGuard(b.dataset.qEpoch,b.dataset.qStr))return;
     toggleTagNow(tag,b);
    });
    b.addEventListener('mousedown',e=>e.preventDefault());
    b.dataset.tag=tag;
    if(stamp){b.dataset.qEpoch=String(stamp.epoch);b.dataset.qStr=stamp.query;}
    b.className='mb510-codex-item'+(on?' active':'');
    b.setAttribute('aria-pressed',String(Boolean(on)));
    return b;
   }
   paint();
   return {top,add,result,paint,setPicked,hasCurrent,replaceTagNow,setFreshGuard,getScope:()=>typeof getScope==='function'?getScope():null,picked:tag=>hasCurrent(tag),pending:()=>[]};
  }
  const lastSubTabByRoot=new Map();
  const mb515VsecLimitsByTab=new Map();
  function renderUnifiedTabSearch(host,rootTabId,opts={}){
   if(!host||(rootTabId!=='cloth_all'&&!TAB_TAG_IDS.includes(rootTabId)))return;
   const MERGED_CHILD={};
   let tabId=(opts.initialSubTab&&(opts.initialSubTab==='cloth_all'||TAB_TAG_IDS.includes(opts.initialSubTab)))?opts.initialSubTab:(lastSubTabByRoot.get(rootTabId)||rootTabId);
   let meta=TAB_SEARCH_META[tabId]||TAB_SEARCH_META[rootTabId];
   const onChange=typeof opts.onChange==='function'?opts.onChange:()=>{};
   const wrap=node('div',null,'mb510-tab-search');
   wrap.dataset.tabId=tabId;
   let targetBar=null;
   const targetBarItems=[];
   const mkTargetCharSvg=(sz=15)=>{
    const NS='http://www.w3.org/2000/svg';
    const s=document.createElementNS(NS,'svg');
    s.setAttribute('width',String(sz));s.setAttribute('height',String(sz));s.setAttribute('viewBox','0 0 24 24');
    s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2.1');
    s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
    s.setAttribute('aria-hidden','true');
    const c=document.createElementNS(NS,'circle');c.setAttribute('cx','12');c.setAttribute('cy','8');c.setAttribute('r','4');s.append(c);
    const p=document.createElementNS(NS,'path');p.setAttribute('d','M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6');s.append(p);
    return s;
   };
   const syncTargetBarLabels=()=>{
    if(targetBar)targetBar.hidden=(tabId==='uc');
    if(!targetBarItems.length)return;
    const activeSlot=targetSlot(tabId);
    const countTabs=tabId==='cloth_all'?['cloth','undress']:(MERGED_CHILD[rootTabId]?[rootTabId,MERGED_CHILD[rootTabId]]:[tabId]);
    for(const item of targetBarItems){
     const cnt=countTabs.reduce((s,tid)=>s+(item.slot?(item.slot.targets?.[tid]?.length||0):(state.tabTags?.[tid]?.length||0)),0);
     if(item.slot){
      const disp=getCastSlotDisplay(item.slot,item.idx);
      const ariaLbl=disp.full+(cnt?' ('+cnt+')':'');
      const txt=node('span',null,'mb5206-tgt-lbl',disp.short);
      item.btn.classList.add('mb5206-tgt-char');
      item.btn.replaceChildren(mkTargetCharSvg(15),txt);
      item.btn.setAttribute('aria-label',ariaLbl);
      item.btn.title=ariaLbl;
     }else{
      const allLbl=cnt?'전체 ('+cnt+')':'전체';
      item.btn.classList.remove('mb5206-tgt-char');
      item.btn.textContent=allLbl;
      item.btn.setAttribute('aria-label',allLbl);
      item.btn.title=allLbl;
     }
     item.btn.setAttribute('aria-pressed',String(item.slot?activeSlot?.id===item.slot.id:!activeSlot));
    }
    if(targetBar?._syncSegPill)requestAnimationFrame(()=>targetBar._syncSegPill(true));
   };
   const isUcModeActive=()=>activePromptMode==='uc'&&tabId!=='uc';
   const activeTagsForMode=()=>isUcModeActive()?getTargetUcArr(tabId):getTabTags(tabId);
   const toggleTagForMode=(tStr,w=1,defer=false)=>isUcModeActive()?toggleTargetUcTag(tabId,tStr,w,defer):toggleTabTag(tabId,tStr,w,false,defer);
   const setWeightForMode=(tStr,nw)=>isUcModeActive()?setTargetUcWeight(tabId,tStr,nw):setTabTagWeight(tabId,tStr,nw);
   const clearTagsForMode=()=>isUcModeActive()?clearTargetUcTags(tabId):clearTabTags(tabId);
   const hasPersonSub=personTabs.includes(rootTabId)||(MERGED_CHILD[rootTabId]&&personTabs.includes(MERGED_CHILD[rootTabId]));
   const showModeToggle=tabId!=='uc';
   if((hasPersonSub&&castSlots.length>=2)||showModeToggle){
    const bar=node('div',null,'mb540-target-bar');
    bar.setAttribute('aria-label','적용 대상 및 긍정/UC 모드');
    const syncModeUi=()=>{
     const isUc=isUcModeActive();
     bar.classList.toggle('is-uc-mode',isUc);
     try{document.body.classList.toggle('mb52016-uc-mode',isUc);}catch(_){}
     if(modePosBtn)modePosBtn.setAttribute('aria-pressed',String(!isUc));
     if(modeUcBtn)modeUcBtn.setAttribute('aria-pressed',String(isUc));
    };
    let modePosBtn=null,modeUcBtn=null;
    if(showModeToggle){
     const modeSeg=node('div',null,'mb52016-mode-seg');
     modeSeg.setAttribute('role','group');
     modeSeg.setAttribute('aria-label','긍정 / UC 모드 전환');
     modePosBtn=button('긍정',()=>{
      if(activePromptMode==='pos')return;
      setPromptMode('pos');
      syncModeUi();
      paintAll();
      onChange(false);
     });
     modePosBtn.className='mb52016-mode-btn mb52016-mode-pos';
     modeUcBtn=button('UC',()=>{
      if(activePromptMode==='uc')return;
      setPromptMode('uc');
      syncModeUi();
      paintAll();
      onChange(false);
     });
     modeUcBtn.className='mb52016-mode-btn mb52016-mode-uc';
     modeSeg.append(modePosBtn,modeUcBtn);
     bar.append(modeSeg);
    }
    if(hasPersonSub&&castSlots.length>=2){
     const slotWrap=node('div',null,'mb52016-slot-wrap');
     const isCharOnly=charOnlyTabs.includes(tabId);
     const slotList=isCharOnly?[...castSlots]:[null,...castSlots];
     slotList.forEach((slot,i)=>{
      const sIdx=isCharOnly?i:(i-1);
      const b=button('',()=>{
       if(slot){sharedTargetId=slot.id;targetIds.set(tabId,slot.id);}
       else{targetIds.set(tabId,'__all__');}
       syncTargetBarLabels();
       paintAll();
       onChange(false);
      });
      targetBarItems.push({btn:b,slot,idx:sIdx});
      slotWrap.append(b);
     });
     const segPill=node('span',null,'mb5208-seg-pill');
     segPill.setAttribute('aria-hidden','true');
     slotWrap.prepend(segPill);
     bar.classList.add('has-seg-pill');
     let segReady=false;
     const syncSegPill=(animate=true)=>{
      const actBtn=targetBarItems.find(it=>it.btn.getAttribute('aria-pressed')==='true')?.btn;
      if(!actBtn||!slotWrap.isConnected){segPill.style.opacity='0';return;}
      const w=actBtn.offsetWidth,x=actBtn.offsetLeft;
      if(w<=0){return;}
      if(!animate||!segReady){segPill.style.transition='none';}
      segPill.style.width=w+'px';
      segPill.style.transform='translateX('+x+'px)';
      segPill.style.opacity='1';
      if(!animate||!segReady){void segPill.offsetWidth;segPill.style.transition='';segReady=true;}
     };
     bar._syncSegPill=syncSegPill;
     if(typeof ResizeObserver==='function'){
      const ro=new ResizeObserver(()=>{if(!slotWrap.isConnected){ro.disconnect();return;}syncSegPill(false);});
      ro.observe(slotWrap);
     }else{
      const onRsz=()=>{if(!slotWrap.isConnected){window.removeEventListener('resize',onRsz);return;}syncSegPill(false);};
      window.addEventListener('resize',onRsz,{passive:true});
     }
     bar.append(slotWrap);
     syncTargetBarLabels();
     requestAnimationFrame(()=>syncSegPill(false));
    }else{
     bar.classList.add('is-mode-only');
    }
    if(typeof window.rdOpenCoordPadModal==='function'){
     const customCoordCnt=Object.keys(window.rdNai?.getCustomCoords?.()||{}).length;
     const tbCoordBtn=button('',()=>window.rdOpenCoordPadModal?.(tbCoordBtn));
     tbCoordBtn.className='mb52025-coord-btn mb52028-bar-coord-btn'+(customCoordCnt?' has-custom':'');
     tbCoordBtn.setAttribute('aria-label',customCoordCnt?('캐릭터 2D 좌표 패드 열기 (커스텀 '+customCoordCnt+'명)'):'캐릭터 2D 좌표 패드 열기');
     tbCoordBtn.title='캐릭터 2D 좌표 패드';
     tbCoordBtn.append(node('span',null,'mb52025-coord-lbl',customCoordCnt?'좌표*':'좌표'));
     bar.append(tbCoordBtn);
    }
    syncModeUi();
    targetBar=bar;
   }

   /* 1) Selected Live Tags + Weight Controls (Per-tab preset UI removed in v5.13.2) */
   const liveSec=node('div',null,'mb510-live-sec');
   const liveHead=node('div',null,'mb510-sec-head');
   const liveTitle=node('span',null,'mb510-sec-title','담은 태그');
   const liveActs=node('div',null,'mb510-live-acts');
   const clearBtn=button('비우기',()=>{clearTabTags(tabId);paintAll();onChange();});
   clearBtn.className='mb510-mini-btn';
   liveActs.append(clearBtn);
   liveHead.append(liveTitle,liveActs);

   const liveList=node('div',null,'mb510-live-list');
   liveSec.append(liveHead,liveList);

   /* 2) Verified Same-Category Related Tag Recommendations */
   const relSec=node('div',null,'mb511-rel-sec');
   relSec.hidden=true;
   const relHead=node('div',null,'mb577-rel-head');
   const relLbl=node('span',null,'mb511-rel-lbl','연관 추천');
   const relModeBtn=button('',()=>{setRelMode(getRelMode()==='tab'?'mix':'tab');});
   relModeBtn.className='mb577-rel-mode-btn';
   relModeBtn.setAttribute('aria-label','연관 추천 범위 전환');
   relModeBtn.hidden=(tabId==='all'||tabId==='uc');
   relHead.append(relLbl,relModeBtn);
   const relGrid=node('div',null,'mb511-rel-grid');
   relSec.append(relHead,relGrid);

   /* 3) Search Bar (Promoted above Quick Chips for immediate search) */
   const searchBar=node('div',null,'mb510-search-row');
   const qInp=node('input',null,'mb401-input mb510-search-inp');
   qInp.type='search';qInp.placeholder=meta.placeholder+' (초성/오타)';qInp.value=tabSearchQueries[tabId]||'';
   qInp.setAttribute('aria-label',meta.label+' 태그 검색');
   const preserveScrollDelta=(fn)=>{
    const sc=opts.scrollContainer||host;
    const anchor=codexSec;
    const prevTop=anchor&&anchor.isConnected?anchor.getBoundingClientRect().top:null;
    const prevST=sc?sc.scrollTop:0;
    fn();
    if(sc&&prevTop!==null&&anchor.isConnected){
     const delta=anchor.getBoundingClientRect().top-prevTop;
     if(Math.abs(delta)>=1)sc.scrollTop=Math.max(0,prevST+delta);
    }
   };
   const cart=makeCart(searchBar,qInp,()=>activeTagsForMode(),()=>targetSlot(tabId)?CAST_SLOTS_KEY:TAB_TAGS_KEY,
    (tag,weight)=>toggleTagForMode(tag,weight,true),(count,keepQuery)=>{
     if(!keepQuery)tabSearchQueries[tabId]='';
     if(!count){if(!keepQuery)paintAll(true);return;}
     saveTabTags();
     window.generate?.();
     if(keepQuery){preserveScrollDelta(()=>{paintLive();paintRecent();});onChange(false);}
     else{preserveScrollDelta(()=>paintAll(true));onChange();}
    },tag=>{if(activeTagsForMode().some(x=>normKey(x.tag)===normKey(tag)))toggleTagForMode(tag,1,true);},()=>targetSlot(tabId)?.id||'__main__',isUcModeActive);
   const directAddBtn=cart.add;
   const getDestInfo=()=>{
    const sl=targetSlot(tabId);
    if(sl){
     const sIdx=castSlots.indexOf(sl);
     const disp=getCastSlotDisplay(sl,sIdx);
     const lbl=disp.mode==='named'?disp.short:disp.full;
     return {slotLabel:lbl,destLabel:lbl};
    }
    return {slotLabel:'',destLabel:tabId==='uc'?'공용 제외':meta.label};
   };
   const pro=makeProPanel(cart,qInp,()=>onChange(),getDestInfo);

   /* 5) 41K Smart Codex Search Results */
   const codexSec=node('div',null,'mb510-codex-sec');
   const codexHead=node('div',null,'mb579-codex-head');
   const statusLine=node('div',null,'mb510-codex-status','');
   const sortMode='pop';
   codexHead.append(statusLine);
   const resGrid=node('div',null,'mb510-codex-grid');
   const moreBtn=button('더 보기',()=>{shown+=60;paintCodex(false);});
   moreBtn.className='mb401-btn mb510-more-btn';moreBtn.hidden=true;
   codexSec.append(codexHead,pro.panel,resGrid,moreBtn,pro.bottomPanel);

   const recentRow=node('div',null,'mb550-recent-row');recentRow.hidden=true;
   wrap.append(cart.top);
   const hostKids=Array.from(host.children);
   const poseJump=hostKids.find(el=>el.classList?.contains('mb332-qtabs')&&el.querySelector('.mb503-count-jump'));
   if(targetBar)wrap.append(targetBar);
   else if(poseJump){wrap.append(poseJump);hostKids.splice(hostKids.indexOf(poseJump),1);}
   let subs=null,subLabel='';
   let vsecLimits=mb515VsecLimitsByTab.get(tabId);if(!vsecLimits){vsecLimits=new Map();mb515VsecLimitsByTab.set(tabId,vsecLimits);}
   wrap.append(recentRow);
   wrap.append(...hostKids,liveSec,relSec,codexSec);
   host.prepend(wrap);
   bindKeyboardDismiss(qInp,[host,codexSec,resGrid]);
   const layout=(resetScroll=false)=>syncTagSearchLayout(host,qInp,resetScroll);

   let filtered=[],fallback=[],shown=60,lastFuzzy=false,proModel=null,searchScope='tab',lastScopeQuery='';
   let initialQuick=true;
   const hasTag=tag=>{
    const k=normKey(tag);
    if(isUcModeActive())return getTargetUcArr(tabId).some(x=>normKey(x.tag)===k);
    if(getTabTags(tabId).some(x=>normKey(x.tag)===k))return true;
    const dst=resolveCanonicalTabId(tabId,tag);
    return dst!==tabId?getTabTags(dst).some(x=>normKey(x.tag)===k):false;
   };
   const paintRelated=()=>{
    const items=getTabTags(tabId);
    const curMode=getRelMode();
    relModeBtn.hidden=(tabId==='all'||tabId==='uc');
    relModeBtn.textContent=curMode==='tab'?'이 탭만':'혼합';
    relModeBtn.classList.toggle('is-tab',curMode==='tab');
    relModeBtn.setAttribute('aria-pressed',String(curMode==='tab'));
    const actSet=activeSearchTags([],targetSlot(tabId)?.id||'__main__');
    const rels=getRelatedTagsFor(items,8,{tabId,mode:curMode,activeTags:actSet});
    const hasMixFallback=!rels.length&&items.length>0&&curMode==='tab'&&tabId!=='all'&&tabId!=='uc'&&getRelatedTagsFor(items,2,{tabId,mode:'mix',activeTags:actSet}).length>0;
    relSec.hidden=!rels.length&&!hasMixFallback;
    relGrid.replaceChildren();
    if(hasMixFallback){
     relGrid.append(node('p',null,'mb577-rel-empty','이 탭 연관 태그가 없어요 · 혼합으로 전환하면 다른 탭 시너지 태그를 볼 수 있어요'));
     return;
    }
    for(const item of rels){
     const b=button('',()=>{
      const dstTab=(item.crossLabel&&item.vtab&&TAB_TAG_IDS.includes(item.vtab))?item.vtab:tabId;
      if(dstTab===tabId&&!hasTag(item.tag)){
       const conflictOpp=proConflict(item.tag,activeSearchTags([],targetSlot(tabId)?.id||'__main__'));
       if(conflictOpp&&cart.hasCurrent(conflictOpp)){
        if(cart.replaceTagNow(item.tag,conflictOpp)){paintRecent();return;}
       }
      }
      if(isUcModeActive()){toggleTagForMode(item.tag,1,false);}
      else{toggleTabTag(dstTab,item.tag,1);learnCooccurrence([...items.map(x=>x.tag),item.tag]);if(dstTab!==tabId)window.rdToast?.(item.crossLabel+' 탭에 함께 담았어요','ok');}
      paintAll();onChange();
     });
     b.className='mb511-rel-chip'+(item.crossLabel?' is-cross':'');
     b.addEventListener('mousedown',e=>e.preventDefault());
     const lbl=searchChipName(item.tag,item.ko)+(item.crossLabel?' · '+item.crossLabel:'');
     relGrid.append(paintSearchPill(b,lbl,item.tag));
    }
   };
   relRefreshers.add({host:relSec,refresh:paintRelated});
   /* v5.20.7 cart-sheet: keep inline liveSec hidden for 0px shift, expose floating pill + bottom sheet drawer */
   let cartLastCnt=-1;
   const mkCartBagSvg=(sz=17)=>{
    const NS='http://www.w3.org/2000/svg';
    const s=document.createElementNS(NS,'svg');
    s.setAttribute('width',String(sz));s.setAttribute('height',String(sz));s.setAttribute('viewBox','0 0 24 24');
    s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2');
    s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
    s.setAttribute('aria-hidden','true');
    const p1=document.createElementNS(NS,'path');p1.setAttribute('d','M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z');s.append(p1);
    const p2=document.createElementNS(NS,'line');p2.setAttribute('x1','3');p2.setAttribute('y1','6');p2.setAttribute('x2','21');p2.setAttribute('y2','6');s.append(p2);
    const p3=document.createElementNS(NS,'path');p3.setAttribute('d','M16 10a4 4 0 0 1-8 0');s.append(p3);
    return s;
   };
   const oldCartFab=document.querySelector('.mb5207-cart-fab');if(oldCartFab)oldCartFab.remove();
   const oldCartOv=document.querySelector('.mb5207-cart-ov');if(oldCartOv)oldCartOv.remove();
   const cartFab=button('',()=>{openCartSheet();});cartFab.setAttribute('data-rd-ephemeral','');
   cartFab.className='mb5207-cart-fab';
   cartFab.setAttribute('aria-label','담은 태그 장바구니 열기');
   const cartFabLbl=node('span',null,'mb5207-cart-fab-lbl','담김');
   const cartFabBadge=node('span',null,'mb5207-cart-fab-badge','0');
   cartFab.append(mkCartBagSvg(16),cartFabLbl,cartFabBadge);

   const cartOv=node('div',null,'mb5207-cart-ov');cartOv.setAttribute('data-rd-ephemeral','');
   cartOv.hidden=true;
   const cartSheet=node('div',null,'mb5207-cart-sheet');
   cartSheet.setAttribute('role','dialog');
   cartSheet.setAttribute('aria-modal','true');
   cartSheet.setAttribute('aria-label','담은 태그 목록');
   const cartGrab=node('div',null,'mb5207-cart-grab');
   const cartHead=node('div',null,'mb5207-cart-head');
   const cartTitle=node('div',null,'mb5207-cart-title','담은 태그 (0)');
   const cartHeadActs=node('div',null,'mb5207-cart-head-acts');
   const cartClearBtn=button('비우기',()=>{clearTagsForMode();paintAll();onChange();});
   cartClearBtn.className='mb5207-cart-clr';
   const cartCloseBtn=button('×',()=>{closeCartSheet();});
   cartCloseBtn.className='mb5207-cart-close';
   cartCloseBtn.setAttribute('aria-label','닫기');
   cartHeadActs.append(cartClearBtn,cartCloseBtn);
   cartHead.append(cartTitle,cartHeadActs);
   const cartList=node('div',null,'mb5207-cart-list');
   cartSheet.append(cartGrab,cartHead,cartList);
   cartOv.append(cartSheet);
   cartOv.addEventListener('click',e=>{if(e.target===cartOv)closeCartSheet();});

   let cartCloseTimer=null;
   const setCartOriginFromFab=()=>{
    const fr=cartFab.getBoundingClientRect();
    const sr=cartSheet.getBoundingClientRect();
    if(fr.width>0&&sr.width>0){
     const ox=fr.left+fr.width/2-sr.left;
     const oy=fr.top+fr.height/2-sr.top;
     cartSheet.style.transformOrigin=ox.toFixed(1)+'px '+oy.toFixed(1)+'px';
    }
   };
   const openCartSheet=()=>{
    if(cartCloseTimer){clearTimeout(cartCloseTimer);cartCloseTimer=null;}
    cartOv.classList.remove('is-closing');
    cartOv.hidden=false;
    document.body.classList.add('mb5207-cart-open');
    setCartOriginFromFab();
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){cartOv.classList.add('is-open');return;}
    cartOv.classList.remove('is-open');
    void cartSheet.offsetWidth;
    requestAnimationFrame(()=>cartOv.classList.add('is-open'));
   };
   const closeCartSheet=()=>{
    if(cartOv.hidden)return;
    if(cartCloseTimer){clearTimeout(cartCloseTimer);cartCloseTimer=null;}
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced){
     cartOv.classList.remove('is-open','is-closing');
     cartOv.hidden=true;
     document.body.classList.remove('mb5207-cart-open');
     return;
    }
    setCartOriginFromFab();
    cartOv.classList.remove('is-open');
    cartOv.classList.add('is-closing');
    cartCloseTimer=setTimeout(()=>{
     cartCloseTimer=null;
     cartOv.hidden=true;
     cartOv.classList.remove('is-closing');
     document.body.classList.remove('mb5207-cart-open');
    },190);
   };
   window._mb5207CloseCartSheet=closeCartSheet;
   if(window._mb5207EscHandler)document.removeEventListener('keydown',window._mb5207EscHandler);
   window._mb5207EscHandler=e=>{if(e.key==='Escape'&&!cartOv.hidden)closeCartSheet();};
   document.addEventListener('keydown',window._mb5207EscHandler);

   const sheetHost=document.getElementById('mb332-quick-sheet')||document.body;
   sheetHost.append(cartFab);
   document.body.append(cartOv);

   const paintLive=()=>{
    syncTargetBarLabels();
    const isUc=isUcModeActive();
    const items=activeTagsForMode();
    liveSec.hidden=true;
    liveTitle.textContent=(isUc?'담은 UC 태그 (':'담은 태그 (')+items.length+')';
    liveList.replaceChildren();
    cartFab.classList.toggle('is-empty',!items.length);
    cartFab.classList.toggle('has-items',items.length>0);
    cartFab.classList.toggle('is-uc-mode',isUc);
    cartFabLbl.textContent=isUc?'UC':'담김';
    cartFabBadge.textContent=String(items.length);
    cartFab.setAttribute('aria-label',(isUc?'담은 UC 태그 ':'담은 태그 ')+items.length+'개 보기');
    if(cartLastCnt>=0&&cartLastCnt!==items.length){
     cartFab.classList.remove('is-pulse');
     void cartFab.offsetWidth;
     cartFab.classList.add('is-pulse');
    }
    cartLastCnt=items.length;
    cartSheet.classList.toggle('is-uc-mode',isUc);
    cartTitle.textContent=(isUc?'UC 제외 태그 (':'담은 태그 (')+items.length+')';
    cartClearBtn.disabled=!items.length;
    cartList.replaceChildren();
    if(!items.length){
     cartList.append(node('div',null,'mb5207-cart-empty',isUc?'담은 UC 제외 태그가 없어요. 위 목록에서 탭해 제외할 태그를 담아 보세요.':'담은 태그가 없어요. 위 목록에서 태그를 탭해 담아 보세요.'));
    }
    for(const it of items){
     const row=node('div',null,'mb510-live-row mb5207-cart-row'+(isUc?' is-uc-row':''));
     const info=node('div',null,'mb510-live-info');
     if(isUc)info.append(node('span',null,'mb52016-uc-pill','UC'));
     appendSearchTagLabel(info,it.tag,getKoForTag(it.tag),{displayTag:formatWeightedTag(it)});
     bindTagLongPress(info,it.tag,tabId,()=>{paintAll(true);onChange();});
     const ctrl=node('div',null,'mb510-live-ctrl');
     const dec=button('−',()=>{setWeightForMode(it.tag,stepWeight(it,-0.05));paintLive();onChange();});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{setWeightForMode(it.tag,1);paintLive();onChange();});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{setWeightForMode(it.tag,stepWeight(it,0.05));paintLive();onChange();});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{toggleTagForMode(it.tag);paintAll();onChange();});
     del.className='mb401-wt-del';
     if(!isUc&&targetSlot(tabId)&&canShowRoleBtn(tabId,it))ctrl.append(roleStepButton(it,paintLive,onChange,{slotIdx:castSlots.indexOf(targetSlot(tabId)),tabId}));
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     cartList.append(row);
    }
    paintRelated();
   };
   const paintRecent=()=>{
    const isQuick=r=>meta.quick.some(e=>normKey(Array.isArray(e)?e[0]:e)===normKey(r.tag));
    const records=[...new Set(recent.map(tag=>smartByTag.get(tag)).filter(r=>r&&!r.isJunk&&
     (tabId==='all'||(tabId==='cloth_all'?(r.vtab==='cloth'||r.vtab==='undress'):r.vtab===tabId)||isQuick(r))&&!(tabId==='uc'&&r.tag==='uncensored')))].slice(0,8);
    recentRow.replaceChildren();recentRow.hidden=!records.length;
    if(!records.length)return;
    const recentRail=node('div',null,'mb565-recent-rail');
    recentRail.append(node('span',null,'mb550-recent-title','최근'));
    const firstCounts=new Map();
    const tokLists=records.map(r=>{
     const tag=r.nai||r.tag;
     const toks=cleanKoTokens(r.r[6],tag);
     const f=toks[0]||getKoForTag(tag);
     if(f)firstCounts.set(f,(firstCounts.get(f)||0)+1);
     return {r,tag,toks,first:f};
    });
    for(const {tag,toks,first} of tokLists){
     let ko=first;
     if(ko&&(GENERIC_RECENT_KO.has(ko)||(firstCounts.get(ko)||0)>1)){
      if(toks[1])ko=toks[1];
      else if((firstCounts.get(ko)||0)>1)ko=ko+' ('+tag+')';
     }
     const b=button('',()=>{
      if(!hasTag(tag)){
       const conflictOpp=proConflict(tag,activeSearchTags([],targetSlot(tabId)?.id||'__main__'));
       if(conflictOpp&&cart.hasCurrent(conflictOpp)){
        if(cart.replaceTagNow(tag,conflictOpp)){paintRecent();return;}
       }
      }
      const added=toggleTagForMode(tag);
      if(added){const cur=getTabTags(tabId);if(cur.length>=2)learnCooccurrence(cur.map(x=>x.tag));}
      paintAll();onChange();
     });
     b.setAttribute('aria-pressed',String(hasTag(tag)));
     bindTagLongPress(b,tag,tabId,()=>{paintAll(true);onChange();});
     recentRail.append(paintSearchPill(b,searchChipName(tag,ko),tag));
    }
    recentRow.append(recentRail);
    const clrRecent=button('기록 삭제',()=>{
     const snapshot=recent.slice();
     recent.length=0;
     try{localStorage.removeItem('mb_search_recent_v1');}catch(_){}
     paintRecent();
     const oldU=$('mb570-undo-toast');if(oldU)oldU.remove();
     const ut=ep(node('div','mb570-undo-toast','mb570-undo-toast'));
     ut.append(node('span',null,null,'최근 태그 비움'));
     const ub=button('되돌리기',()=>{
      recent.splice(0,recent.length,...snapshot);
      try{localStorage.setItem('mb_search_recent_v1',JSON.stringify(recent));}catch(_){}
      paintRecent();ut.remove();window.rdToast?.('최근 기록을 복원했어요','ok');
     });
     ut.append(ub);document.body.append(ut);
     setTimeout(()=>{if(ut.isConnected)ut.remove();},5000);
    });
    clrRecent.className='mb564-recent-clear';
    clrRecent.setAttribute('aria-label','최근 태그 기록 비우기');
    recentRow.append(clrRecent);
   };
   const paintUcBundles=()=>{
     const bHost=quickGrid.parentElement;if(!bHost)return;let bRow=bHost.querySelector('.mb570-uc-bundles');
     if(tabId!=='uc'){if(bRow)bRow.remove();return;}
     if(!bRow){bRow=node('div',null,'mb570-uc-bundles');quickGrid.before(bRow);}
     bRow.replaceChildren(node('span',null,'mb570-uc-blbl','묶음 프리셋'));
     const bundles=[
      ['인체·손가락 보정',['bad anatomy','bad hands','extra digits','fewer digits','missing fingers','mutated hands']],
      ['텍스트·워터마크 제거',['text','watermark','signature','username','logo','speech bubble','bar censor','mosaic censoring']],
      ['저화질·흐림 제거',['lowres','worst quality','bad quality','blurry','jpeg artifacts','chromatic aberration']]
     ];
     for(const [lbl,tags] of bundles){
      const allOn=tags.every(t=>hasTag(t));
      const bb=button(lbl,()=>{
       for(const t of tags){if(allOn){if(hasTag(t))toggleTagForMode(t);}else{if(!hasTag(t))toggleTagForMode(t);}}
       paintAll();onChange();
      });
      bb.className='mb570-uc-bchip';bb.setAttribute('aria-pressed',String(allOn));
      bRow.append(bb);
     }
    };
    const paintQuick=()=>{paintUcBundles();
    quickGrid.replaceChildren();
    for(const entry of meta.quick){
     const qt=Array.isArray(entry)?entry[0]:entry;
     const ko=Array.isArray(entry)?entry[1]:getKoForTag(qt);
     const on=hasTag(qt);
     const b=button('',()=>{const added=toggleTagForMode(qt,1,false);if(added&&!isUcModeActive()){const cur=getTabTags(tabId);if(cur.length>=2)learnCooccurrence(cur.map(x=>x.tag));}paintAll();onChange();});
     b.className='mb510-qchip'+(on?' active':'');
     b.setAttribute('aria-pressed',String(on));
     quickGrid.append(paintSearchPill(b,searchChipName(qt,ko),qt));
    }
   };
   const paintCodex=(reset=true)=>{
    layout();cart.paint();
    if(reset)shown=60;
    if(!state.loaded){
     resGrid.replaceChildren();moreBtn.hidden=true;
     if(state.error){
      statusLine.textContent='도감 오프라인 · 직접 입력 가능';
      renderCodexOfflineBox(resGrid,()=>paintCodex(true));
     }else{
      statusLine.textContent='4.1만 도감 불러오는 중…';
     }
     return;
    }
    const rawQ=(qInp.value||'').trim();
    if(reset||!filtered.length){
     const res=proModel=searchCodexSmart(rawQ,{tabId});
     const baseRows=!rawQ&&subs?res.rows.filter(r=>matchSubFilter(tabId,r,subs,subLabel)):res.rows;
     filtered=rawQ?baseRows:baseRows.filter(r=>!getUserTagOverride(r[10]||r[0])?.hidden);
     fallback=res.fallbackRows;
     lastFuzzy=res.fuzzy;
    }
    const destInfo=getDestInfo();
    statusLine.classList.toggle('mb561-query-status',!!rawQ);
    statusLine.replaceChildren();
    if(rawQ){
     if(personTabs.includes(tabId)&&castSlots.length>=2){
      const curSl=targetSlot(tabId);
      const curLbl=destInfo.slotLabel||'전체';
      const cycBtn=button('적용: '+curLbl+' ↻',()=>{
       const order=charOnlyTabs.includes(tabId)?[...castSlots]:[null,...castSlots];
       const curIdx=curSl?order.findIndex(s=>s&&s.id===curSl.id):0;
       const nextSlot=order[(curIdx+1)%order.length];
       if(nextSlot){sharedTargetId=nextSlot.id;targetIds.set(tabId,nextSlot.id);}
       else{targetIds.set(tabId,'__all__');}
       try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
       syncTargetBarLabels();
       paintAll();
       onChange(false);
      });
      cycBtn.className='mb515-dest-cycle-btn';
      cycBtn.setAttribute('aria-label','검색 적용 대상 변경 (현재: '+curLbl+')');
      statusLine.append(cycBtn,document.createTextNode(' · '+resultCount(filtered,fallback,lastFuzzy)));
     }else{
      statusLine.textContent=(destInfo.slotLabel?'적용: '+destInfo.slotLabel+' · ':'')+resultCount(filtered,fallback,lastFuzzy);
     }
    }else{
     statusLine.textContent=isCodexIndexing()?'정확 검색 준비됨 · 확장 인덱스 준비 중':((meta.cats.length||meta.subs.length?meta.label:'전체')+' 도감 · '+filtered.length.toLocaleString()+'개');
    }
    if(rawQ&&isCodexIndexing())appendCodexStatusHint(statusLine);
    pro.paint(rawQ,rawQ?proModel:null);
    const active=activeSearchTags(cart.pending(),targetSlot(tabId)?.id||'__main__');
    resGrid.replaceChildren();
    if(!rawQ){lastScopeQuery='';searchScope='tab';}
    if(!filtered.length&&!fallback.length){
     if(!pro.hasRescue())resGrid.append(node('p',null,'mb504-empty-inline','검색 결과가 없어요. 위 [+ 직접담기]로 영문 태그를 바로 넣을 수 있어요.'));
     moreBtn.hidden=true;
     return;
    }
    const sortRows=rows=>{
     if(sortMode==='pop'||rows.length<=1)return rows;
     const arr=rows.slice();
     if(sortMode==='recent'){
      const recRank=new Map();
      recent.forEach((t,i)=>{const k=normKey(t);if(k&&!recRank.has(k))recRank.set(k,i);});
      arr.sort((a,b)=>{
       const ra=recRank.get(normKey(dispTag(a[10]||a[0])))??999999;
       const rb=recRank.get(normKey(dispTag(b[10]||b[0])))??999999;
       return ra-rb;
      });
     }else if(sortMode==='ko'){
      const koKey=r=>{const t=dispTag(r[10]||r[0]);return (getKoForTag(t,r[6])||String(r[5]||'').trim()||t);};
      arr.sort((a,b)=>koKey(a).localeCompare(koKey(b),'ko'));
     }
     return arr;
    };
    const sortedMain=sortRows(filtered);
    const sortedFallback=sortRows(fallback);
    const stamp={epoch:tabSearchCtrl?.getEpoch?.()||0,query:rawQ};
    const fbSet=new Set(sortedFallback);
    const crossSet=proModel?.crossTabTags;
    const charSlotOwners=(tag)=>{
     if(!personTabs.includes(tabId)||castSlots.length<2||targetSlot(tabId))return [];
     const nk=normKey(tag);
     const out=[];
     castSlots.forEach((sl,idx)=>{
      if((sl.targets?.[tabId]||[]).some(x=>normKey(x.tag)===nk)){
       const disp=getCastSlotDisplay(sl,idx);
       const lbl=disp.mode==='named'?disp.short:disp.full;
       out.push({idx,lbl});
      }
     });
     return out;
    };
    const makeCard=r=>{
     const tag=dispTag(r[10]||r[0]);
     const ko=getKoForTag(tag,r[6])||String(r[5]||'').trim();
     const b=cart.result(tag,hasTag(tag),stamp);
     appendSearchTagLabel(b,tag,ko,{card:true});
     const owners=charSlotOwners(tag);
     if(owners.length){
      b.classList.add('mb513-has-char-pick');
      const wrapB=node('span',null,'mb513-slot-badges');
      for(const o of owners){
       const chip=node('span',null,'mb513-slot-pill mb513-slot-c'+(o.idx+1),o.lbl);
       wrapB.append(chip);
      }
      b.append(wrapB);
     }
     bindTagLongPress(b,tag,tabId,()=>{paintAll(true);onChange();});
     const isCross=fbSet.has(r)||(crossSet&&crossSet.has(mb560Query.fold(tag)));
     if(isCross){
      const rec=smartByTag.get(mb560Query.fold(tag));
      const srcLbl=TAB_SEARCH_META[rec?.vtab]?.label||(rec?.vtab==='char'?'캐릭터':'기타');
      b.append(node('small',null,'mb5100-dest-badge',srcLbl+' → '+destInfo.destLabel));
     }
     return proResultRow(b,tag,active,cart.replaceTagNow);
    };
    const subDefs=!rawQ?(tabId==='cloth_all'?[...SUB_FILTERS.undress,...SUB_FILTERS.cloth]:(SUB_FILTERS[tabId]||null)):null;
    if(subDefs){
     codexHead.hidden=true;
     resGrid.classList.add('is-vsec');
     moreBtn.hidden=true;
     const VSEC_INIT=9,VSEC_STEP=30;
     const used=new Set();
     const groups=[];
     for(const [sLabel,sKeys] of subDefs){
      const rows=sortedMain.filter(r=>matchSubFilter(tabId,r,sKeys,sLabel));
      for(const r of rows)used.add(r);
      if(rows.length)groups.push([sLabel,rows]);
     }
     const rest=sortedMain.filter(r=>!used.has(r));
     if(rest.length)groups.push(['기타',rest]);
     const frag=document.createDocumentFragment();
     const openTabGroupModal=(editing,trigger)=>{
      const ui=mb313Dialog(editing?'내 분류 라인 편집':'내 분류 라인 만들기',trigger);
      if(!ui)return;
      ui.d.classList.add('mb5156-rename-dlg');
      const form=node('form',null,'mb5156-rename-form');
      const lbl1=node('label',null,'mb5156-rename-lbl','분류 이름');
      const nameI=node('input',null,'mb401-input mb5156-rename-inp');
      nameI.type='text';nameI.maxLength=24;nameI.value=editing?.name||'';nameI.placeholder='예: 자주 쓰는 구도, 야외 연출';
      const lbl2=node('label',null,'mb5156-rename-lbl','포함할 태그 (쉼표로 구분 · 영문/한글)');
      const ta=node('textarea',null,'mb401-input mb5156-grp-ta');
      ta.rows=3;ta.value=editing?(editing.tags||[]).join(', '):'';
      ta.placeholder='예: hand focus, pov hands, upper body';
      const curTabTags=getTabTags(tabId).map(x=>dispTag(x.tag)).filter(Boolean);
      const fillBtn=button('현재 담은 태그 불러오기 ('+curTabTags.length+'개)',()=>{
       if(!curTabTags.length){window.rdToast?.('이 탭에 담은 태그가 아직 없어요','warn');return;}
       const curList=(ta.value||'').split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
       const merged=[...new Set([...curList,...curTabTags])];
       ta.value=merged.join(', ');
      });
      fillBtn.className='mb5156-grp-fill-btn';
      const acts=node('div',null,'mb5156-rename-acts');
      const cancelB=button('취소',()=>ui.d.close());cancelB.className='mb5156-rename-cancel';
      const okB=button('저장',()=>{});okB.type='submit';okB.className='mb5156-rename-ok';
      form.addEventListener('submit',e=>{
       e.preventDefault();
       const cleanName=(nameI.value||'').trim().slice(0,24);
       const rawTags=(ta.value||'').split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
       if(!cleanName){window.rdToast?.('분류 이름을 입력해 주세요','warn');nameI.focus();return;}
       if(!rawTags.length){window.rdToast?.('태그를 1개 이상 입력해 주세요','warn');ta.focus();return;}
       const resolved=[...new Set(rawTags.map(tok=>{
        const fold=mb560Query.fold(tok);
        const exact=smartByTag.get(fold);
        if(exact)return dispTag(exact.r[10]||exact.r[0]);
        return tok;
       }))];
       const cur=readTabCustomGroups(tabId);
       mb5156Seq+=1;
       const next=editing
        ?cur.map(g=>g.id===editing.id?{...g,name:cleanName,tags:resolved}:g)
        :[{id:'tg_'+Date.now().toString(36)+'_'+mb5156Seq.toString(36),name:cleanName,tags:resolved},...cur];
       ui.d.close();
       if(writeTabCustomGroups(tabId,next)){
        paintCodex(false);
        window.rdToast?.('"'+cleanName+'" 분류 라인을 저장했어요','ok');
       }
      });
      acts.append(cancelB,okB);
      form.append(lbl1,nameI,lbl2,ta,fillBtn,acts);
      ui.content.append(form);
      ui.show();
      requestAnimationFrame(()=>{nameI.focus();});
     };
const customGroups=readTabCustomGroups(tabId);
     for(const cg of customGroups){
      const sec=node('div',null,'mb513-vsec mb5156-custom-vsec');
      const hd=node('div',null,'mb513-vsec-hd');
      const title=node('div',null,'mb513-vsec-title');
      title.append(node('span',null,'mb513-vsec-dot'),node('span',null,null,cg.name),node('span',null,'mb513-vsec-cnt',cg.tags.length+'개'));
      hd.append(title);
      const acts=node('div',null,'mb513-vsec-acts');
      const edB=button('편집',()=>openTabGroupModal(cg,edB));edB.className='mb513-vsec-fold';
      const delB=button('삭제',async()=>{
       if(!await rdConfirm({title:'내 분류 삭제',body:'"'+cg.name+'" 분류 라인을 삭제할까요?',confirmText:'삭제',danger:true}))return;
       const next=readTabCustomGroups(tabId).filter(x=>x.id!==cg.id);
       if(writeTabCustomGroups(tabId,next)){paintCodex(false);window.rdToast?.('분류 라인을 삭제했어요','ok');}
      });
      delB.className='mb513-vsec-fold is-del';
      acts.append(edB,delB);
      hd.append(acts);
      const grid=node('div',null,'mb513-vsec-grid');
      for(const t of cg.tags){
       const rec=smartByTag.get(mb560Query.fold(t));
       if(rec?.r){grid.append(makeCard(rec.r));}
       else{
        const ko=getKoForTag(t)||t;
        const b=cart.result(t,hasTag(t),stamp);
        appendSearchTagLabel(b,t,ko,{card:true});
        grid.append(proResultRow(b,t,active,cart.replaceTagNow));
       }
      }
      sec.append(hd,grid);
      frag.append(sec);
     }
     for(const [sLabel,rows] of groups){
      const isExpanded=(vsecLimits.get(sLabel)||0)>VSEC_INIT;
      const needMore=!isExpanded&&rows.length>VSEC_INIT;
      const visibleRows=isExpanded?rows:(needMore?rows.slice(0,VSEC_INIT-1):rows);
      const sec=node('div',null,'mb513-vsec');
      const hd=node('div',null,'mb513-vsec-hd');
      const title=node('div',null,'mb513-vsec-title');
      title.append(node('span',null,'mb513-vsec-dot'),node('span',null,null,sLabel),node('span',null,'mb513-vsec-cnt',rows.length.toLocaleString()+'개'));
      hd.append(title);
      const grid=node('div',null,'mb513-vsec-grid'+(isExpanded?' mb5209-vsec-anim':''));
      for(const r of visibleRows)grid.append(makeCard(r));
      if(needMore){
       const rem=rows.length-(VSEC_INIT-1);
       const expBtn=button('더 보기 +'+Math.min(60,rem).toLocaleString()+' (남은 '+rem.toLocaleString()+')',()=>{const cur=vsecLimits.get(sLabel)||VSEC_INIT;vsecLimits.set(sLabel,Math.min(rows.length,cur+60));paintCodex(false);});
       expBtn.className='mb513-vsec-more mb5209-grid-toggle';
       expBtn.setAttribute('aria-expanded','false');
       grid.append(expBtn);
      }else if(isExpanded&&rows.length>VSEC_INIT){
       const foldBtn=button('접기',()=>{vsecLimits.delete(sLabel);paintCodex(false);});
       foldBtn.className='mb513-vsec-fold mb5209-grid-toggle';
       foldBtn.setAttribute('aria-expanded','true');
       grid.append(foldBtn);
      }
      sec.append(hd,grid);
      frag.append(sec);
     }
     resGrid.append(frag);
    }else{
     codexHead.hidden=false;
     resGrid.classList.remove('is-vsec');
     const frag=document.createDocumentFragment();
     const splitScope=Boolean(rawQ&&tabId!=='all');
     if(splitScope){
      if(rawQ!==lastScopeQuery){
       lastScopeQuery=rawQ;
       searchScope=sortedMain.length>0?'tab':'all';
      }else if(searchScope==='tab'&&!sortedMain.length&&sortedFallback.length){
       searchScope='all';
      }else if(searchScope==='all'&&!sortedFallback.length&&sortedMain.length){
       searchScope='tab';
      }
      const tabShortLbl=(meta.label||'이 탭').replace(/\s*\([^)]*\)/g,'').trim()||'현 탭';
      const scopeBar=node('div',null,'mb5156-scope-seg');
      scopeBar.setAttribute('role','tablist');
      scopeBar.setAttribute('aria-label','검색 범위 선택');
      const mkScopeBtn=(mode,lbl,cnt,disabled)=>{
       const on=searchScope===mode;
       const sb=button(lbl+' ('+cnt.toLocaleString()+')',()=>{
        if(disabled||searchScope===mode)return;
        searchScope=mode;shown=60;
        paintCodex(false);
       });
       sb.className='mb5156-scope-btn'+(on?' is-active':'');
       sb.setAttribute('role','tab');
       sb.setAttribute('aria-selected',String(on));
       sb.disabled=disabled;
       return sb;
      };
      scopeBar.append(
       mkScopeBtn('tab',tabShortLbl+' 내',sortedMain.length,sortedMain.length===0),
       mkScopeBtn('all','전체 도감',sortedFallback.length,sortedFallback.length===0)
      );
      frag.append(scopeBar);
      if(searchScope==='tab'){
       const visibleRows=sortedMain.slice(0,shown);
       for(const r of visibleRows)frag.append(makeCard(r));
       if(sortedFallback.length){
        const jumpBtn=button('전체 도감에서 찾은 결과 '+sortedFallback.length.toLocaleString()+'개 보기 →',()=>{
         searchScope='all';shown=60;paintCodex(false);
        });
        jumpBtn.className='mb5156-scope-jump';
        frag.append(jumpBtn);
       }
       moreBtn.hidden=sortedMain.length<=shown;
       if(!moreBtn.hidden)moreBtn.textContent='더 보기 (+'+Math.min(60,sortedMain.length-shown)+')';
      }else{
       if(!sortedMain.length){
        frag.append(node('p',null,'mb5156-scope-note',tabShortLbl+' 탭 내 일치 태그가 없어 전체 도감 결과를 보여드려요 · '+destInfo.destLabel+'에 적용'));
       }else{
        frag.append(node('strong',null,'mb540-fallback','전체 도감 결과 ('+sortedFallback.length.toLocaleString()+'개) · '+destInfo.destLabel+'에 적용'));
       }
       const visibleRows=sortedFallback.slice(0,shown);
       for(const r of visibleRows)frag.append(makeCard(r));
       moreBtn.hidden=sortedFallback.length<=shown;
       if(!moreBtn.hidden)moreBtn.textContent='더 보기 (+'+Math.min(60,sortedFallback.length-shown)+')';
      }
      resGrid.append(frag);
     }else{
      const visibleRows=sortedMain.concat(sortedFallback).slice(0,shown);
      for(const r of visibleRows){
       if(r===sortedFallback[0])frag.append(node('strong',null,'mb540-fallback','전체 도감에서 찾은 결과 · '+destInfo.destLabel+'에 적용'));
       frag.append(makeCard(r));
      }
      resGrid.append(frag);
      moreBtn.hidden=sortedMain.length+sortedFallback.length<=shown;
      if(!moreBtn.hidden)moreBtn.textContent='더 보기 (+'+Math.min(60,sortedMain.length+sortedFallback.length-shown)+')';
     }
    }
   };
   const paintAll=(reset=false)=>{paintLive();paintRecent();paintCodex(reset);};
   let tabSearchCtrl=null;
   tabSearchCtrl=bindLiveTagSearch(qInp,()=>paintCodex(true),(_ep,q)=>{
    handleSearchEnter(resGrid,q,t=>smartByTag.get(mb560Query.fold(t))?.r);
   },()=>{
    pro.invalidate();tabSearchQueries[tabId]=qInp.value;layout(true);
   },120,{staleTargets:[resGrid,pro.panel,pro.bottomPanel],listEl:resGrid});
   cart.setFreshGuard((ep,qStr)=>tabSearchCtrl.isFresh(ep,qStr));
   let pendingScrollRestore=Number(opts.restoreScroll)||0;
   const scrollEl=opts.scrollContainer||host;
   const ready=()=>{
    if(!wrap.isConnected)return;
    paintLive();paintRecent();
    paintCodex(true);
    if(pendingScrollRestore>0&&scrollEl&&scrollEl.isConnected){
     const targetY=pendingScrollRestore;
     pendingScrollRestore=0;
     scrollEl.scrollTop=targetY;
     requestAnimationFrame(()=>{if(scrollEl.isConnected)scrollEl.scrollTop=targetY;});
    }
   };
   if(state.indexStage<2){
    const onTabStage=()=>{if(!wrap.isConnected||state.indexStage>=2){window.removeEventListener('mb5103-codex-stage',onTabStage);if(!wrap.isConnected)return;}ready();};
    window.addEventListener('mb5103-codex-stage',onTabStage);
   }
   queueMicrotask(ready);
   if(!state.loaded)loadCodex().then(ready,ready);
  }

  /* ---- v5.3.0 Multi-Character Cast Slots (Female / Futanari / Partner / Species) ---- */
  const CAST_SLOTS_KEY='mb_cast_slots_v1';
  let castSlotSeq=0;
  let activeCastIdx=0;
  const SLOT_ROLE_RE=/^(?:source|target|mutual)#/i;
  const SLOT_ROLE_VALUES=['','source#','target#','mutual#'];
  const SLOT_ROLE_LABELS=['기본','주체','대상','상호'];
  const ROLE_ALLOWED_TABS=new Set(['action','pose']);
  function canShowRoleBtn(tabId,item){
   if(castSlots.length<2||!item)return false;
   if(ROLE_ALLOWED_TABS.has(tabId))return true;
   return Boolean(item.rolePrefix||SLOT_ROLE_RE.test(String(item.tag||'')));
  }
  function oppositeRolePrefix(role){
   if(role==='source#')return 'target#';
   if(role==='target#')return 'source#';
   if(role==='mutual#')return 'mutual#';
   return '';
  }
  function syncPairedRole(slotIdx,tabId,item,newRole){
   if(castSlots.length!==2||slotIdx<0||slotIdx>1)return;
   const partner=castSlots[1-slotIdx];
   if(!partner)return;
   const tKey=ROLE_ALLOWED_TABS.has(tabId)?tabId:'action';
   if(!partner.targets)partner.targets={};
   if(!Array.isArray(partner.targets[tKey]))partner.targets[tKey]=[];
   const pArr=partner.targets[tKey];
   const baseTag=String(item.tag||'').replace(SLOT_ROLE_RE,'').trim();
   const nk=normKey(baseTag);
   const pIdx=pArr.findIndex(x=>normKey(String(x.tag||'').replace(SLOT_ROLE_RE,''))===nk);
   const opp=oppositeRolePrefix(newRole);
   if(!opp){
    if(pIdx>=0){
     if(pArr[pIdx].autoPaired)pArr.splice(pIdx,1);
     else{delete pArr[pIdx].rolePrefix;pArr[pIdx].tag=String(pArr[pIdx].tag||'').replace(SLOT_ROLE_RE,'');}
    }
    return;
   }
   if(pIdx>=0){
    pArr[pIdx].tag=baseTag;
    pArr[pIdx].rolePrefix=opp;
   }else{
    pArr.push({tag:baseTag,weight:1,rolePrefix:opp,autoPaired:true});
   }
  }
  function syncPairedItemState(slotIdx,tabId,item,patch){
   if(!item||castSlots.length<2||!Number.isInteger(slotIdx)||slotIdx<0||slotIdx>=castSlots.length)return 0;
   const baseTag=String(item.tag||'').replace(SLOT_ROLE_RE,'').trim();
   const nk=normKey(baseTag);
   if(!nk)return 0;
   const selfPaired=Boolean(item.autoPaired===true||item.rolePrefix||SLOT_ROLE_RE.test(String(item.tag||'')));
   if(!selfPaired)return 0;
   const tKey=ROLE_ALLOWED_TABS.has(tabId)?tabId:(personTabs.includes(tabId)?tabId:'action');
   let updated=0;
   castSlots.forEach((partner,pi)=>{
    if(pi===slotIdx||!partner?.targets)return;
    const scanKeys=[tKey,...Object.keys(partner.targets).filter(k=>k!==tKey)];
    for(const k of scanKeys){
     const pArr=partner.targets[k];
     if(!Array.isArray(pArr))continue;
     for(const pt of pArr){
      if(!pt)continue;
      const pNk=normKey(String(pt.tag||'').replace(SLOT_ROLE_RE,''));
      if(pNk!==nk)continue;
      const partnerPaired=Boolean(pt.autoPaired===true||pt.rolePrefix||SLOT_ROLE_RE.test(String(pt.tag||'')));
      if(!partnerPaired)continue;
      if(patch.hasDisabled){
       if(patch.disabled)pt.disabled=true;
       else delete pt.disabled;
      }
      if(typeof patch.weight==='number'&&Number.isFinite(patch.weight)){
       pt.weight=setLiveWeight(patch.weight);
      }
      updated++;
     }
    }
   });
   return updated;
  }
  function roleStepButton(item,paint,changed,ctx={}){
   const existing=String(item.tag).match(SLOT_ROLE_RE)?.[0].toLowerCase()||'';
   const idx=Math.max(0,SLOT_ROLE_VALUES.indexOf(item.rolePrefix||existing));
   const curVal=SLOT_ROLE_VALUES[idx];
   const roleHints=['기본 (역할 지정 없음)','주체 (source# · 하는 쪽)','대상 (target# · 받는 쪽)','상호 (mutual# · 서로)'];
   const isPaired=castSlots.length===2&&Boolean(curVal);
   const lbl=SLOT_ROLE_LABELS[idx]+(isPaired?' ⇄':'');
   const applyRole=(nextVal)=>{
    pushUndo(CAST_SLOTS_KEY,true);
    item.tag=String(item.tag||'').replace(SLOT_ROLE_RE,'');
    if(nextVal){item.rolePrefix=nextVal;delete item.autoPaired;}
    else{delete item.rolePrefix;delete item.autoPaired;}
    const sIdx=Number.isInteger(ctx.slotIdx)?ctx.slotIdx:castSlots.findIndex(sl=>sl.tags?.includes(item)||Object.values(sl.targets||{}).some(a=>Array.isArray(a)&&a.includes(item)));
    syncPairedRole(sIdx,ctx.tabId||'action',item,nextVal);
    saveCastSlots();window.generate?.();paint();changed();
   };
   const b=button(lbl,ev=>{
    ev?.stopPropagation?.();
    const old=$('mb518-role-pop');if(old){const same=old._anchor===b;old._closePop?.();old.remove();if(same)return;}
    const pop=ep(node('div','mb518-role-pop','mb518-role-pop'));
    pop._anchor=b;
    pop.setAttribute('role','menu');pop.setAttribute('aria-label','태그 역할 선택');
    let armT=0;
    const onOut=e=>{if(!pop.contains(e.target)&&e.target!==b)close();};
    const close=()=>{
     if(armT){clearTimeout(armT);armT=0;}
     document.removeEventListener('pointerdown',onOut,true);
     if(pop.isConnected)pop.remove();
    };
    pop._closePop=close;
    SLOT_ROLE_VALUES.forEach((rv,ri)=>{
     const opt=button(SLOT_ROLE_LABELS[ri],()=>{close();applyRole(rv);});
     opt.className='mb518-role-opt'+(rv===curVal?' active':'');
     opt.dataset.role=rv;
     opt.title=roleHints[ri];
     pop.append(opt);
    });
    document.body.append(pop);
    const r=b.getBoundingClientRect();
    const pw=pop.offsetWidth||220,ph=pop.offsetHeight||52;
    const left=Math.max(8,Math.min(window.innerWidth-pw-8,r.right-pw));
    const top=r.top-ph-6>8?(r.top-ph-6):Math.min(window.innerHeight-ph-8,r.bottom+6);
    pop.style.left=Math.round(left)+'px';
    pop.style.top=Math.round(top)+'px';
    armT=setTimeout(()=>{armT=0;if(pop.isConnected)document.addEventListener('pointerdown',onOut,true);},0);
   });
   b.className='mb550-role-btn'+(isPaired?' is-paired':'');
   b.dataset.role=curVal;
   b.title=roleHints[idx]+(isPaired?' · 2인 자동 짝맞춤':'');
   b.setAttribute('aria-label','태그 역할: '+roleHints[idx]);
   return b;
  }
  function loadSlotTag(x){
   const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};
   if(SLOT_ROLE_VALUES.includes(x.rolePrefix)&&x.rolePrefix)t.rolePrefix=x.rolePrefix;
   if(x.autoPaired===true)t.autoPaired=true;
   if(x.disabled===true)t.disabled=true;
   return t;
  }
  function stripSlotRoles(text){
   if(!/(?:source|target|mutual)#/i.test(text))return text;
   const {parseNaiAst,serializeNaiAst}=window.rdSceneEngine;
   const strip=nodes=>nodes.map(n=>n.kind==='weight'?{...n,children:strip(n.children)}:
    SLOT_ROLE_RE.test(n.prefix)?{...n,raw:n.core}:n);
   return serializeNaiAst(strip(parseNaiAst(text)));
  }
  const SPECIES_TAG=/\b(?:orc|goblin|monster|tentacles?|slime|furry|giant|demon|alien)\b/i;
  const HUMAN_MALE_TAG=/^(?:[1-9]\d*\s?)?boys?$|^(?:male|(?:faceless|muscular|adult) male|(?:old|adult) man|man)$/i;
  function slotHasTag(slot,pattern){
   let result=false;
   window.rdSceneEngine.filterNaiAst(getSlotCombinedTags(slot).join(', '),n=>{
    if(pattern.test(n.norm))result=true;
    return true;
   });
   return result;
  }
  function inferPartnerKind(slot){
   if(['male','female','other'].includes(slot.partnerKind))return slot.partnerKind;
   if(slotHasTag(slot,/^(?:[1-9]\d*\s?)?girls?$|^(?:female|woman|faceless female)$/i))return 'female';
   return slotHasTag(slot,SPECIES_TAG)?'other':'male';
  }
  function isFemaleCastSlot(slot){return slot.role==='female'||inferPartnerKind(slot)==='female';}
  function partnerDefaults(kind){
   return (kind==='male'?['boy','faceless male']:kind==='female'?['girl']:[]).map(tag=>({tag,weight:1}));
  }
  function isUntouchedFreeSlot(slot,kind){
   const defaults=partnerDefaults(kind);
   return !slot.presetIds?.length&&slot.tags.length===defaults.length&&
    (defaults.length>0||slot.kindAuto===true)&&defaults.every(d=>slot.tags.some(t=>t.tag===d.tag&&t.weight===1&&!t.rolePrefix));
  }
  function changePartnerKind(slot,kind){
   const previous=inferPartnerKind(slot);
   if(previous===kind)return;
   pushUndo(CAST_SLOTS_KEY,true);
   const untouched=isUntouchedFreeSlot(slot,previous);
   if(untouched)slot.tags=partnerDefaults(kind);
   slot.partnerKind=kind;slot.kindAuto=untouched;
   saveCastSlots();window.withUndoSuppressed(syncLegacyCountFromCast);window.generate?.();
  }
  const CAST_QUICK_FEMALE=[
   ['futanari','후타나리'],['penis','페니스'],['large breasts','거유'],['small breasts','빈유'],
   ['cat ears','고양이귀'],['fox ears','여우귀'],['elf','엘프'],['pregnant','임신'],
   ['halo','헤일로'],['demon horns','악마 뿔']
  ];
  const CAST_QUICK_PARTNER=[
   ['1boy','남자'],['faceless male','얼굴 가림'],['orc','오크'],['goblin','고블린'],
   ['green skin','초록 피부'],['muscular male','근육남'],['old man','아저씨'],['giant','거구'],
   ['monster','몬스터'],['tentacles','촉수'],['slime (substance)','슬라임'],['furry male','수인(남)']
  ];
  const CAST_QUICK_OTHER=[
   ['orc','오크'],['goblin','고블린'],['monster','몬스터'],['tentacles','촉수'],['slime (substance)','슬라임'],
   ['furry male','수인(남)'],['giant','거구'],['demon','악마'],['alien','외계인']
  ];
  function defaultCastSlots(){
   const curChar=typeof getActiveSingle==='function'?(getActiveSingle('group-char')||''):'';
   return [
    {id:'cs_1',role:'female',charId:curChar,tags:[],presetIds:[]},
    {id:'cs_2',role:'partner',charId:'',partnerKind:'male',kindAuto:true,tags:partnerDefaults('male'),presetIds:[]}
   ];
  }
  function loadCastSlots(){
   try{
    const raw=JSON.parse(localStorage.getItem(CAST_SLOTS_KEY)||'null');
    if(Array.isArray(raw)&&raw.length){
     const loaded=raw.slice(0,6).map((s,i)=>{
      const slot={
      id:typeof s?.id==='string'&&s.id?s.id:'cs_'+(i+1),
      role:s?.role==='partner'?'partner':'female',
      charId:typeof s?.charId==='string'?s.charId:'',
      tags:Array.isArray(s?.tags)?s.tags.filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(loadSlotTag):[],
      targets:Object.fromEntries(personTabs.map(k=>[k,Array.isArray(s?.targets?.[k])?s.targets[k].filter(t=>typeof t?.tag==='string'&&t.tag.trim()).map(loadSlotTag):[]])),
      ucTags:Array.isArray(s?.ucTags)?s.ucTags.filter(t=>typeof t?.tag==='string'&&t.tag.trim()).map(loadSlotTag):[],
      presetIds:Array.isArray(s?.presetIds)?s.presetIds.filter(x=>typeof x==='string'):[]
      };
      if(slot.role==='partner'){
       slot.partnerKind=s?.partnerKind;
       slot.partnerKind=inferPartnerKind(slot);
       if(s?.kindAuto===true)slot.kindAuto=true;
      }
      return slot;
     });
     if(cleanupOrphanSlotRoles(loaded,true)){
      try{localStorage.setItem(CAST_SLOTS_KEY,JSON.stringify(loaded));}catch(_){}
     }
     return loaded;
    }
   }catch(_){}
   return defaultCastSlots();
  }
  let castSlots=loadCastSlots();
  function saveCastSlots(){
   try{localStorage.setItem(CAST_SLOTS_KEY,JSON.stringify(castSlots));}catch(_){}
   window.rdMb401Codex?.syncActiveTray?.();
   queueMicrotask(()=>window.rdNai?.syncAutoSize?.());
  }
  function syncLegacyCountFromCast(){
   const fCnt=castSlots.filter(isFemaleCastSlot).length;
   const pCnt=castSlots.filter(s=>!isFemaleCastSlot(s)&&!isTentacleOnlySlot(s)&&(inferPartnerKind(s)==='male'||slotHasTag(s,HUMAN_MALE_TAG))).length;
   const hasTent=castSlots.some(isTentacleOnlySlot);
   let target='1:1';
   if(fCnt===1&&pCnt===0)target=hasTent?'tentacles':'solo';
   else if(fCnt>=2&&pCnt===0)target='2:0';
   else if(pCnt>=1&&pCnt<=5)target='1:'+pCnt;
   const cur=typeof getActiveSingle==='function'?(getActiveSingle('group-count')||''):'';
   if(cur!==target){
    const c=document.querySelector('#group-count .chip[data-val="'+target+'"]');
    if(c&&!c.hidden&&!c.classList.contains('hidden'))c.click();
   }
  }
  function getSlotCombinedTags(slot){
   if(!slot)return [];
   const parts=[];
   const customMap=new Map(listCustomChips().map(c=>[c.id,c]));
   for(const pid of (slot.presetIds||[])){
    const ch=customMap.get(pid);
    if(typeof ch?.tags==='string'&&ch.tags.trim())parts.push(ch.tags.trim());
   }
   if(Array.isArray(slot.tags)&&slot.tags.length){
    const s=serializeWeightedTags(slot.tags);
    if(s)parts.push(s);
   }
   for(const tab of personTabs){
    if(slot.targets?.[tab]?.length)parts.push(serializeWeightedTags(slot.targets[tab]));
   }
   return parts.filter(Boolean);
  }
  function isTentacleOnlySlot(slot){
   if(!slot||slot.role!=='partner'||isFemaleCastSlot(slot))return false;
   return slotHasTag(slot,/\btentacles?\b/)&&!slotHasTag(slot,/\b(boy|male|man|orc|goblin|monster|furry|slime)\b/);
  }
  function getCastSlotDisplay(slot,idx){
   const num=idx+1;
   const defFull='캐릭'+num;
   if(!slot)return {mode:'empty',short:String(num),full:defFull};
   const cat=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
   const rawNamed=(slot.charId&&cat[slot.charId]?.name)||'';
   if(rawNamed){
    const baseName=rawNamed.replace(/\s*\([^)]*\)\s*$/,'').trim()||rawNamed;
    const blob=getSlotCombinedTags(slot).join(', ').toLowerCase();
    const nm=/\bfutanari\b/.test(blob)?(baseName+'(후타)'):baseName;
    return {mode:'named',short:nm,full:nm};
   }
   const hasAnyTags=Boolean(
    (Array.isArray(slot.tags)&&slot.tags.length)||
    (Array.isArray(slot.presetIds)&&slot.presetIds.length)||
    (slot.targets&&Object.values(slot.targets).some(a=>Array.isArray(a)&&a.length))
   );
   if(!hasAnyTags){
    if(slot.role==='partner'&&(slot.partnerKind||'male')==='male'){
     return {mode:'generic',short:'남자'+num,full:'남자'+num};
    }
    return {mode:'empty',short:String(num),full:defFull};
   }
   const blob=getSlotCombinedTags(slot).join(', ').toLowerCase();
   const isMale=/\b(boy|boys|male|man|men|1boy|2boys|faceless\s*male|shota|dilf)\b/.test(blob)||(slot.role==='partner'&&(slot.partnerKind||'male')==='male');
   const isFemale=/\b(girl|girls|female|woman|women|1girl|2girls|milf|loli)\b/.test(blob);
   if(isMale&&!isFemale)return {mode:'generic',short:'남자'+num,full:'남자'+num};
   if(isFemale&&!isMale)return {mode:'generic',short:'여자'+num,full:'여자'+num};
   if(slot.role==='partner')return {mode:'generic',short:'남자'+num,full:'남자'+num};
   if(slot.role==='female'&&(Array.isArray(slot.tags)&&slot.tags.length))return {mode:'generic',short:'여자'+num,full:'여자'+num};
   return {mode:'empty',short:String(num),full:defFull};
  }
  function getCastSlotLabel(slot,idx){
   return getCastSlotDisplay(slot,idx).full;
  }
  function getCastSummary(){
   const fSlots=castSlots.filter(s=>s.role==='female');
   const pSlots=castSlots.filter(s=>s.role==='partner'&&!isTentacleOnlySlot(s));
   const hasTent=castSlots.some(isTentacleOnlySlot);
   const hasFuta=fSlots.some(s=>/\bfutanari\b/i.test(getSlotCombinedTags(s).join(', ')));
   if(fSlots.length===1&&pSlots.length===0&&!hasTent){
    const cat=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
    const nm=fSlots[0].charId&&cat[fSlots[0].charId]?.name;
    return nm?(hasFuta?nm+'(후타)':nm):(hasFuta?'단독(후타)':'단독');
   }
   const parts=[];
   if(fSlots.length)parts.push('여'+fSlots.length+(hasFuta?'(후타)':''));
   if(pSlots.length)parts.push('자유'+pSlots.length);
   if(hasTent)parts.push('촉수');
   return parts.join('·')||'선택';
  }
  function addCastSlot(role){
   if(castSlots.length>=6){window.rdToast?.('등장인물은 최대 6명까지 추가할 수 있어요','warn');return false;}
   pushUndo(CAST_SLOTS_KEY,true);
   castSlotSeq+=1;
   const id='cs_'+Date.now().toString(36)+'_'+castSlotSeq;
   const slot=role==='partner'
    ?{id,role:'partner',charId:'',partnerKind:'male',kindAuto:true,tags:partnerDefaults('male'),presetIds:[]}
    :{id,role:'female',charId:'',tags:[],presetIds:[]};
   castSlots.push(slot);
   activeCastIdx=castSlots.length-1;
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
   return true;
  }
  function cleanupOrphanSlotRoles(slots,persistTabTags){
   if(!Array.isArray(slots)||!slots.length)return false;
   let dirtySlots=false,dirtyTabs=false;
   if(slots.length<2){
    const sole=slots[0];
    if(sole?.targets&&typeof sole.targets==='object'){
     for(const tKey of Object.keys(sole.targets)){
      const arr=sole.targets[tKey];
      if(!Array.isArray(arr)||!arr.length)continue;
      dirtySlots=true;
      for(const it of arr){
       if(!it||it.autoPaired===true)continue;
       const baseTag=String(it.tag||'').replace(SLOT_ROLE_RE,'').trim();
       if(!baseTag)continue;
       if(state.tabTags&&Array.isArray(state.tabTags[tKey])){
        const nk=normKey(baseTag);
        if(!state.tabTags[tKey].some(x=>normKey(String(x.tag||'').replace(SLOT_ROLE_RE,''))===nk)){
         const migrated={tag:baseTag,weight:Number.isFinite(Number(it.weight))?Number(it.weight):1};
         if(it.disabled===true)migrated.disabled=true;
         state.tabTags[tKey].push(migrated);
         dirtyTabs=true;
        }
       }
      }
      sole.targets[tKey]=[];
     }
    }
    if(Array.isArray(sole?.tags)){
     for(const it of sole.tags){
      if(!it)continue;
      if(it.rolePrefix){delete it.rolePrefix;dirtySlots=true;}
      if(it.autoPaired){delete it.autoPaired;dirtySlots=true;}
      const clean=String(it.tag||'').replace(SLOT_ROLE_RE,'').trim();
      if(clean&&clean!==it.tag){it.tag=clean;dirtySlots=true;}
     }
    }
   }else{
    for(let si=0;si<slots.length;si++){
     const sl=slots[si];
     if(!sl?.targets||typeof sl.targets!=='object')continue;
     for(const tKey of Object.keys(sl.targets)){
      const arr=sl.targets[tKey];
      if(!Array.isArray(arr)||!arr.length)continue;
      const kept=[];
      for(const it of arr){
       if(it&&it.autoPaired===true){
        const nk=normKey(String(it.tag||'').replace(SLOT_ROLE_RE,''));
        const hasPartnerRole=slots.some((other,oj)=>{
         if(oj===si||!other?.targets||!Array.isArray(other.targets[tKey]))return false;
         return other.targets[tKey].some(ot=>{
          if(!ot||ot.autoPaired===true)return false;
          const onk=normKey(String(ot.tag||'').replace(SLOT_ROLE_RE,''));
          if(onk!==nk)return false;
          return Boolean(ot.rolePrefix||SLOT_ROLE_RE.test(String(ot.tag||'')));
         });
        });
        if(!hasPartnerRole){dirtySlots=true;continue;}
       }
       kept.push(it);
      }
      if(kept.length!==arr.length)sl.targets[tKey]=kept;
     }
    }
   }
   if(dirtyTabs&&persistTabTags!==false){
    try{localStorage.setItem(TAB_TAGS_KEY,JSON.stringify(state.tabTags));}catch(_){}
   }
   return dirtySlots||dirtyTabs;
  }
  function removeCastSlot(idx){
   if(castSlots.length<=1)return false;
   if(!castSlots[idx])return false;
   pushUndo(CAST_SLOTS_KEY,true);
   const first=castSlots.find(s=>s.role==='female');
   const [removed]=castSlots.splice(idx,1);
   if(sharedTargetId===removed.id||castSlots.length<2)sharedTargetId='';
   for(const [k,v] of targetIds)if(v===removed.id||castSlots.length<2)targetIds.delete(k);
   cleanupOrphanSlotRoles(castSlots,true);
   window.withUndoSuppressed?.(()=>{
    if(removed===first)syncFirstFemale();
   });
   if(activeCastIdx>idx)activeCastIdx--;
   if(activeCastIdx>=castSlots.length)activeCastIdx=castSlots.length-1;
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
   return true;
  }
  function syncFirstFemale(){
   const id=castSlots.find(s=>s.role==='female')?.charId||'';
   const chips=[...document.querySelectorAll('#group-char .chip')];
   const old=chips.find(c=>c.classList.contains('active')),next=chips.find(c=>id&&c.dataset.val===id);
   if(old!==next)(next||old)?.click();
   if((getActiveSingle('group-char')||'')!==(next?.dataset.val||'')){
    for(const c of chips)c.classList.toggle('active',c===next);
    updateAllDynamicFilters();
   }
  }
  function setCastSlotChar(idx,charId){
   const s=castSlots[idx];if(!s||s.role!=='female')return;
   const nextId=s.charId===charId?'':charId;
   if(nextId===s.charId)return;
   pushUndo(CAST_SLOTS_KEY,true);
   s.charId=nextId;
   saveCastSlots();
   window.withUndoSuppressed?.(()=>{
    if(s===castSlots.find(x=>x.role==='female'))syncFirstFemale();
   });
   window.generate?.();
  }
  function toggleCastSlotTag(idx,tagStr,weight=1,defer=false){
   const s=castSlots[idx];if(!s)return false;
   const raw=String(tagStr||'').trim();
   const t=smartByTag.get(dispTag(raw).toLowerCase())?.nai||raw;if(!t)return false;
   const k=t.toLowerCase();
   if(!defer)pushUndo(CAST_SLOTS_KEY,true);
   if(s.role==='partner'&&inferPartnerKind(s)==='male'&&['tentacles','monster','slime','slime (substance)'].includes(k)&&isUntouchedFreeSlot(s,'male')){s.tags=[];s.partnerKind='other';}
   s.kindAuto=false;
   const i=s.tags.findIndex(x=>normKey(x.tag)===normKey(t)||normKey(x.tag)===normKey(raw));
   if(i>=0)s.tags.splice(i,1);
   else {rememberTag(t);s.tags.push({tag:t,weight:Number.isFinite(Number(weight))?Number(weight):1});}
   if(!defer){saveCastSlots();window.withUndoSuppressed?.(syncLegacyCountFromCast);window.generate?.();}
   return i<0;
  }
  function setCastSlotTagWeight(idx,tagStr,nextWeight){
   const s=castSlots[idx];if(!s)return;
   const k=normKey(tagStr);
   const it=s.tags.find(x=>normKey(x.tag)===k);
   if(!it)return;
   pushUndo(CAST_SLOTS_KEY,true);
   it.weight=Math.max(-3,Math.min(3,Math.round(Number(nextWeight)*20)/20));
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
  }
  function clearCastSlotTags(idx){
   const s=castSlots[idx];if(!s)return;
   if(!s.tags.length&&!s.presetIds.length)return;
   pushUndo(CAST_SLOTS_KEY,true);
   s.tags=[];s.presetIds=[];s.kindAuto=false;
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
  }
  function toggleCastSlotPreset(idx,presetId){
   const s=castSlots[idx];if(!s)return;
   pushUndo(CAST_SLOTS_KEY,true);
   const i=s.presetIds.indexOf(presetId);
   if(i>=0)s.presetIds.splice(i,1);
   else s.presetIds.push(presetId);
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
  }
  function saveCastSlotAsPreset(idx,rawName){
   const s=castSlots[idx];if(!s||!s.tags.length)return null;
   const tagStr=serializeWeightedTags(s.tags);if(!tagStr)return null;
   const cat=s.role==='partner'?'cast_partner':'cast_female';
   const name=String(rawName||'').trim().slice(0,28)||((getKoForTag(s.tags[0].tag)||s.tags[0].tag).slice(0,20)+' 프리셋');
   const list=listCustomChips();
   tabChipSeq+=1;
   const id='c_'+Date.now().toString(36)+'_'+tabChipSeq;
   list.push({id,cat,name,tags:tagStr,neg:'',createdAt:Date.now()});
   if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,list)){window.rdToast?.('프리셋을 저장하지 못했어요','warn');return null;}
   rememberPresetTags(tagStr);
   s.tags=[];
   if(!s.presetIds.includes(id))s.presetIds.push(id);
   saveCastSlots();
   syncLegacyCountFromCast();
   window.generate?.();
   window.rdToast?.('슬롯 프리셋으로 저장했어요: '+name,'ok');
   return id;
  }
  function resetCastSlots(){
   sharedTargetId='';
   targetIds.clear();
   castSlots=defaultCastSlots();
   activeCastIdx=0;
   saveCastSlots();
  }
  function buildFemaleCharText(slot){
   const cat=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
   const ch=slot.charId&&cat[slot.charId]?cat[slot.charId]:null;
   const parts=['girl'];
   if(ch){
    if(ch.baseTags)parts.push(ch.baseTags);
    const defSkin=ch.skins?.default;
    if(defSkin&&defSkin.tags)parts.push(defSkin.tags);
   }
   for(const extra of getSlotCombinedTags(slot))parts.push(extra);
   const joined=parts.filter(Boolean).join(', ');
   return window.rdSceneEngine?.dedupeNaiAst?window.rdSceneEngine.dedupeNaiAst(joined):joined;
  }
  function buildPartnerSlotText(slot){
   const extras=getSlotCombinedTags(slot);
   const joined=extras.join(', ');
   return window.rdSceneEngine?.dedupeNaiAst?window.rdSceneEngine.dedupeNaiAst(joined):joined;
  }
  const LEGACY_COUNT_TOK_RE=/^(?:[1-9]\d*girls?|multiple\s+girls|[1-9]\d*boys?|multiple\s+boys|solo|tentacles)$/i;
  function applyCastOverlay(promptObj,opts={}){
   if(!promptObj||!Array.isArray(castSlots)||!castSlots.length)return promptObj;
   const fSlots=castSlots.filter(isFemaleCastSlot);
   const tentSlots=castSlots.filter(isTentacleOnlySlot);
   const actorSlots=castSlots.filter(s=>!isTentacleOnlySlot(s));
   const pActorSlots=actorSlots.filter(s=>!isFemaleCastSlot(s));
   const hasTent=tentSlots.length>0||castSlots.some(s=>/\btentacles?\b/i.test(getSlotCombinedTags(s).join(', ')));
   const hasFuta=fSlots.some(s=>/\bfutanari\b/i.test(getSlotCombinedTags(s).join(', ')));
   const boyCount=pActorSlots.filter(s=>inferPartnerKind(s)==='male'||slotHasTag(s,HUMAN_MALE_TAG)).length;
   const {dedupeNaiAst,filterNaiAst}=window.rdSceneEngine;
   const merge=(...parts)=>dedupeNaiAst(parts.filter(Boolean).join(', '));
   const ucChips=listCustomChips().filter(c=>c.cat==='uc'&&state.activeCustom.has(c.id));
   const tabUc=merge(serializeWeightedTags(state.tabTags.uc),...ucChips.map(c=>c.tags));
   const neg=tabUc?merge(promptObj.neg,tabUc):promptObj.neg;
   const headTags=[];
   if(fSlots.length===1)headTags.push('1girl');
   else if(fSlots.length>=2)headTags.push(fSlots.length+'girls','multiple girls');
   if(boyCount===1)headTags.push('1boy');
   else if(boyCount>=2)headTags.push(boyCount+'boys','multiple boys');
   if(actorSlots.length===1&&fSlots.length===1&&!hasTent)headTags.push('solo');
   if(hasFuta){
    headTags.push('futanari');
    if(fSlots.length>=2)headTags.push('futanari with female');
   }else if(fSlots.length>=2&&boyCount===0){
    headTags.push('yuri');
   }
   if(hasTent)headTags.push('tentacles');

   const hideNsfwBase=(()=>{try{return localStorage.getItem('mb_nsfw_base_v1')==='0';}catch(_){return false;}})();
   const NSFW_BASE_STRIP_RE=/^(?:nsfw|rating:\s*explicit|uncensored)$/i;
   const cleanPos=filterNaiAst(String(promptObj.pos||''),nd=>{
    const t=nd.norm||nd.raw;
    if(hideNsfwBase&&NSFW_BASE_STRIP_RE.test(String(t||'').trim()))return false;
    return nd.prefix||(!LEGACY_COUNT_TOK_RE.test(t)&&(boyCount>0||!/^hetero$/i.test(t)));
   });
   const roleBaseTags=[];
   if(actorSlots.length>=2){
    const seenRoleBase=new Set();
    for(const sl of actorSlots){
     for(const tKey of ['action','pose']){
      for(const it of (sl.targets?.[tKey]||[])){
       if(it?.disabled)continue;
       const hasRole=Boolean(it?.rolePrefix||SLOT_ROLE_RE.test(String(it?.tag||'')));
       if(!hasRole)continue;
       const base=String(it.tag||'').replace(SLOT_ROLE_RE,'').trim();
       const nk=normKey(base);
       if(base&&nk&&!seenRoleBase.has(nk)){seenRoleBase.add(nk);roleBaseTags.push(base);}
      }
     }
    }
   }
   const pos=merge(...headTags,cleanPos,...roleBaseTags,...tentSlots.flatMap(getSlotCombinedTags).map(stripSlotRoles));
   const first=fSlots.find(s=>s.role==='female'),original=promptObj.chars?.[0];
   const origMales=Array.isArray(promptObj.chars)?promptObj.chars.slice(1):[];
   let origMaleIdx=0;
   const useCoords=opts?.includeBuilderGrid!==false;
   const model=window.rdNai?.getOpts?.()?.model||'nai-diffusion-5-full';
   const autoPts=useCoords&&actorSlots.length>1?window.rdSceneEngine.computeAutoCoords(actorSlots.length,model):[];
   if(actorSlots.length<=1&&!original?.text){
    const soleUc=actorSlots[0]?.ucTags?serializeWeightedTags(actorSlots[0].ucTags):'';
    const nextTabUc=soleUc?merge(tabUc,soleUc):tabUc;
    const nextNeg=soleUc?merge(neg,soleUc):neg;
    return {...promptObj,neg:nextNeg,tabUc:nextTabUc,pos:merge(pos,stripSlotRoles(actorSlots[0]?getSlotCombinedTags(actorSlots[0]).join(', '):'')),chars:[]};
   }
   const chars=[];
   for(let i=0;i<actorSlots.length;i++){
    const slot=actorSlots[i];
    const pt=autoPts[i];
    if(isFemaleCastSlot(slot)){
     const base=slot===first?original:null;
     const cell=useCoords?(pt?{x:pt.x,y:pt.y}:base?.cell||null):null;
     const joined=base?.text?merge(base.text,...getSlotCombinedTags(slot)):buildFemaleCharText(slot);
     const text=actorSlots.length<2?stripSlotRoles(joined):joined;
     const hasMaleParts=/\b(?:futanari|penis|shemale|hermaphrodite)\b/i.test(text);
     const slotUc=Array.isArray(slot.ucTags)&&slot.ucTags.length?serializeWeightedTags(slot.ucTags):'';
     const uc=merge(base?.uc,'muscular male, beard, stubble, facial hair, bara',!hasMaleParts&&'penis',slotUc);
     chars.push({...base,text,cell,uc:hasMaleParts?filterNaiAst(uc,n=>n.prefix||n.norm!=='penis'):uc});
    }else{
     const pKind=inferPartnerKind(slot);
     const isMale=pKind==='male'||slotHasTag(slot,HUMAN_MALE_TAG);
     const origMale=isMale?(origMales[origMaleIdx++]||null):null;
     const extra=buildPartnerSlotText(slot);
     const rawJoined=origMale?.text?merge(origMale.text,extra):extra;
     const fallbackSeed=actorSlots.length>=2?(isMale?'boy':(pKind==='female'?'girl':'character')):'';
     const joined=rawJoined||fallbackSeed;
     const text=actorSlots.length<2?stripSlotRoles(joined):joined;
     if(!text)continue;
     const cell=useCoords?(pt?{x:pt.x,y:pt.y}:origMale?.cell||null):null;
     const slotUc=Array.isArray(slot.ucTags)&&slot.ucTags.length?serializeWeightedTags(slot.ucTags):'';
     const uc=isMale?merge(origMale?.uc,'feminine face, lipstick, eyelashes, skirt, dress',slotUc):merge(origMale?.uc,slotUc);
     chars.push({...origMale,text,uc,cell});
    }
   }
   return {...promptObj,pos,neg,tabUc,chars};
  }

  function renderCastSlotTagEditor(host,slotIdx,opts={}){
   const slot=castSlots[slotIdx];
   if(!host||!slot)return;
   const onChange=typeof opts.onChange==='function'?opts.onChange:()=>{};
   const isPartner=slot.role==='partner';
   const presetCat=isPartner?'cast_partner':'cast_female';
   const kind=isPartner?inferPartnerKind(slot):'female';
   const quickList=kind==='other'?CAST_QUICK_OTHER:kind==='male'?CAST_QUICK_PARTNER:CAST_QUICK_FEMALE;
   const wrap=node('div',null,'mb510-tab-search mb530-slot-editor');

   const repaint=()=>{
    host.classList.remove('mb550-tab-searching');
    if(opts.topHost)opts.topHost.querySelector(':scope > .mb551-sticky-top')?.remove();
    wrap.remove();
    renderCastSlotTagEditor(host,slotIdx,opts);
    onChange(true);
   };
   if(isPartner){
    const seg=node('div',null,'mb550-kind-seg');
    seg.setAttribute('role','group');seg.setAttribute('aria-label','자유 슬롯 종류');
    for(const [value,label] of [['male','남'],['female','여'],['other','이종']]){
     const b=button(label,()=>{if(value!==kind){changePartnerKind(slot,value);repaint();}});
     b.setAttribute('aria-pressed',String(kind===value));seg.append(b);
    }
    if(opts.kindHost)opts.kindHost.replaceChildren(seg);else wrap.append(seg);
   }
   const liveSec=node('div',null,'mb510-live-sec');
   const liveHead=node('div',null,'mb510-sec-head');
   const liveTitle=node('span',null,'mb510-sec-title','이 슬롯 태그');
   const liveActs=node('div',null,'mb510-live-acts');
   const clearBtn=button('',()=>{clearCastSlotTags(slotIdx);repaint();});
   clearBtn.className='mb510-mini-btn mb5205-slot-clear';
   clearBtn.setAttribute('aria-label','이 슬롯 태그 비우기');
   clearBtn.title='비우기';
   {
    const NS='http://www.w3.org/2000/svg';
    const s=document.createElementNS(NS,'svg');
    s.setAttribute('width','18');s.setAttribute('height','18');s.setAttribute('viewBox','0 0 24 24');
    s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2');
    s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');
    for(const d of ['M3 6h18','M8 6V4h8v2','M19 6l-1 14H6L5 6','M10 11v6','M14 11v6']){
     const p=document.createElementNS(NS,'path');p.setAttribute('d',d);s.append(p);
    }
    clearBtn.append(s);
   }
   liveActs.append(clearBtn);
   liveHead.append(liveTitle,liveActs);

   const liveList=node('div',null,'mb510-live-list');
   liveSec.append(liveHead,liveList);

   const searchBar=node('div',null,'mb510-search-row');
   const qInp=node('input',null,'mb401-input mb510-search-inp');
   qInp.type='search';qInp.placeholder=isPartner?'종족 · 상대 태그 검색':'캐릭터 태그 검색';
   const cart=makeCart(searchBar,qInp,()=>slot.tags,CAST_SLOTS_KEY,
    (tag,weight)=>toggleCastSlotTag(slotIdx,tag,weight,true),(count,keepQuery)=>{
     if(!count){if(!keepQuery)paintAll(true);return;}
     saveCastSlots();window.withUndoSuppressed?.(syncLegacyCountFromCast);
     window.generate?.();
     if(keepQuery){paintLive();onChange(false);}
     else{paintAll(true);onChange();host.scrollTop=0;}
    },tag=>toggleCastSlotTag(slotIdx,tag,1,true),()=>slotIdx);
   const directAddBtn=cart.add;
   const pro=makeProPanel(cart,qInp,()=>onChange(),()=>({slotLabel:getCastSlotLabel(slot,slotIdx),destLabel:getCastSlotLabel(slot,slotIdx)}));

   const quickSec=node('div',null,'mb510-quick-sec');
   const quickGrid=node('div',null,'mb510-quick-grid');
   quickSec.append(node('span',null,'mb520-sec-lbl',isPartner?'빠른 종족 · 상대 태그':'빠른 캐릭터 특성 태그'),quickGrid);

   const codexSec=node('div',null,'mb510-codex-sec');
   const statusLine=node('div',null,'mb510-codex-status','');
   const resGrid=node('div',null,'mb510-codex-grid');
   const moreBtn=button('더 보기',()=>{shown+=60;paintCodex(false);});
   moreBtn.className='mb401-btn mb510-more-btn';moreBtn.hidden=true;
   codexSec.append(statusLine,pro.panel,resGrid,moreBtn);

   if(opts.topHost){
    opts.topHost.querySelector(':scope > .mb551-sticky-top')?.remove();
    const _cb2=opts.topHost.querySelector(':scope > .mb530-cast-bar');
    if(_cb2)_cb2.after(cart.top);else opts.topHost.prepend(cart.top);
    if(typeof opts.onSearchStart==='function'){
     qInp.addEventListener('focus',()=>opts.onSearchStart());
     qInp.addEventListener('input',()=>opts.onSearchStart());
    }
   }else{
    wrap.prepend(cart.top);
   }
   wrap.append(liveSec,quickSec,codexSec);
   host.append(wrap);
   bindKeyboardDismiss(qInp,[host,codexSec,resGrid]);
   const layout=()=>syncTagSearchLayout(host,qInp);

   let filtered=[],fallback=[],shown=60,lastFuzzy=false,proModel=null;
   const hasTag=tag=>slot.tags.some(x=>x.tag.toLowerCase()===String(tag||'').trim().toLowerCase());
   const paintLive=()=>{
    liveSec.hidden=!slot.tags.length&&!slot.presetIds.length;
    liveTitle.textContent='이 슬롯 태그 ('+slot.tags.length+') · 프리셋 '+slot.presetIds.length;
    liveList.replaceChildren();
    for(const it of slot.tags){
     const row=node('div',null,'mb510-live-row');
     const info=node('div',null,'mb510-live-info');
     appendSearchTagLabel(info,it.tag,getKoForTag(it.tag),{displayTag:formatWeightedTag(it)});
     const ctrl=node('div',null,'mb510-live-ctrl');
     const dec=button('−',()=>{setCastSlotTagWeight(slotIdx,it.tag,stepWeight(it,-0.05));paintLive();onChange();});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{setCastSlotTagWeight(slotIdx,it.tag,1);paintLive();onChange();});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{setCastSlotTagWeight(slotIdx,it.tag,stepWeight(it,0.05));paintLive();onChange();});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{toggleCastSlotTag(slotIdx,it.tag);paintAll();onChange();});
     del.className='mb401-wt-del';
     if(castSlots.length>=2&&canShowRoleBtn('cast',it))ctrl.append(roleStepButton(it,paintLive,onChange,{slotIdx,tabId:'action'}));
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     liveList.append(row);
    }
   };
   const paintQuick=()=>{
    quickGrid.replaceChildren();
    for(const [qt,ko] of quickList){
     const on=hasTag(qt);
     const b=button('',()=>{toggleCastSlotTag(slotIdx,qt,1);paintAll();onChange();});
     b.className='mb510-qchip'+(on?' active':'');
     b.setAttribute('aria-pressed',String(on));
     quickGrid.append(paintSearchPill(b,searchChipName(qt,ko),qt));
    }
   };
   const paintCodex=(reset=true)=>{
    layout();cart.paint();
    if(reset)shown=60;
    if(!state.loaded){
     resGrid.replaceChildren();moreBtn.hidden=true;
     if(state.error){
      statusLine.textContent='도감 오프라인 · 직접 입력 가능';
      renderCodexOfflineBox(resGrid,()=>paintCodex(true));
     }else{
      statusLine.textContent='4.1만 도감 불러오는 중…';
     }
     return;
    }
    const rawQ=(qInp.value||'').trim();
    if(!rawQ){
     pro.paint('',null);
     statusLine.classList.remove('mb561-query-status');
     statusLine.textContent='';
     statusLine.hidden=true;
     resGrid.replaceChildren();moreBtn.hidden=true;
     return;
    }
    if(reset||!filtered.length){
     const res=proModel=searchCodexSmart(rawQ,{tabId:'char'});
     filtered=res.rows;fallback=res.fallbackRows;lastFuzzy=res.fuzzy;
    }
    statusLine.hidden=false;
    statusLine.classList.add('mb561-query-status');
    statusLine.textContent=resultCount(filtered,fallback,lastFuzzy);
    if(isCodexIndexing())appendCodexStatusHint(statusLine);
    pro.paint(rawQ,rawQ?proModel:null);
    const active=activeSearchTags(cart.pending(),slotIdx);
    resGrid.replaceChildren();
    if(!filtered.length&&!fallback.length){if(!pro.hasRescue())resGrid.append(node('p',null,'mb504-empty-inline','검색 결과가 없어요. 위 [+ 직접담기]로 바로 추가할 수 있어요.'));moreBtn.hidden=true;return;}
    const stamp={epoch:slotSearchCtrl?.getEpoch?.()||0,query:rawQ};
    const slotLbl=getCastSlotLabel(slot,slotIdx);
    const frag=document.createDocumentFragment();
    for(const r of filtered.concat(fallback).slice(0,shown)){
     if(r===fallback[0])frag.append(node('strong',null,'mb540-fallback','전체 도감에서 찾은 결과 · '+slotLbl+'에 적용'));
     const tag=dispTag(r[10]||r[0]);
     const ko=getKoForTag(tag,r[6])||String(r[5]||'').trim();
     const b=cart.result(tag,hasTag(tag),stamp);
     appendSearchTagLabel(b,tag,ko,{card:true});
     frag.append(proResultRow(b,tag,active,cart.replaceTagNow));
    }
    resGrid.append(frag);
    moreBtn.hidden=filtered.length+fallback.length<=shown;
    if(!moreBtn.hidden)moreBtn.textContent='더 보기 (+'+Math.min(60,filtered.length+fallback.length-shown)+')';
   };
   const paintAll=(reset=false)=>{paintLive();paintQuick();paintCodex(reset);};
   let slotSearchCtrl=null;
   slotSearchCtrl=bindLiveTagSearch(qInp,()=>paintCodex(true),(_ep,q)=>{
    handleSearchEnter(resGrid,q,t=>smartByTag.get(mb560Query.fold(t))?.r);
   },()=>{pro.invalidate();layout();},120,{staleTargets:[resGrid,pro.panel],listEl:resGrid});
   cart.setFreshGuard((ep,qStr)=>slotSearchCtrl.isFresh(ep,qStr));
   if(state.indexStage<2){
    const onSlotStage=()=>{if(!wrap.isConnected||state.indexStage>=2){window.removeEventListener('mb5103-codex-stage',onSlotStage);if(!wrap.isConnected)return;}paintLive();paintCodex(true);};
    window.addEventListener('mb5103-codex-stage',onSlotStage);
   }
   paintLive();paintQuick();
   if(state.loaded)paintCodex(true);
   else loadCodex().then(()=>{if(wrap.isConnected){paintLive();paintCodex(true);}}).catch(()=>{});
  }


  /* v5.13.2 Unified Scene Preset Tab (excludes Art Style & Character identity) */
  const MB513_SCENE_PRESETS_KEY='mb513_scene_presets_v1';
  let scenePresetSeq=0;
  const MB513_PRESET_TABS=['cloth','undress','pose','action','expr','shot','env','light','fx','uc','all'];
  const MB513_BUILDER_GROUPS=[
   ['scenePhase','group-scene-phase'],
   ['pose','group-pose-preset'],
   ['shot','group-shot'],
   ['lens','group-lens'],
   ['overlay','group-overlay'],
   ['cineFrame','group-cine-frame']
  ];
  function readScenePresets(){
   try{
    const arr=JSON.parse(localStorage.getItem(MB513_SCENE_PRESETS_KEY)||'[]');
    return Array.isArray(arr)?arr.filter(x=>x&&typeof x==='object'&&x.id):[];
   }catch(_){return [];}
  }
  function writeScenePresets(list){
   return writeStorageWithUndo(MB513_SCENE_PRESETS_KEY,list,{viewOnly:true});
  }
  function cloneTagList(arr){
   return (Array.isArray(arr)?arr:[])
    .filter(x=>x&&typeof x.tag==='string'&&x.tag.trim())
    .map(x=>{
     const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};
     if(SLOT_ROLE_VALUES.includes(x.rolePrefix)&&x.rolePrefix)t.rolePrefix=x.rolePrefix;
     if(x.disabled===true||x.enabled===false)t.disabled=true;
     return t;
    });
  }
  function captureCurrentScenePreset(){
   const tabTags={};
   let commonCount=0,ucCount=0,slotTagCount=0;
   for(const tid of MB513_PRESET_TABS){
    const items=cloneTagList(state.tabTags[tid]);
    if(items.length){
     tabTags[tid]=items;
     if(tid==='uc')ucCount+=items.length;
     else commonCount+=items.length;
    }
   }
   const slotTargets=[];
   castSlots.forEach((sl,idx)=>{
    const tMap={};
    let hasAny=false;
    for(const tid of ['cloth','undress','pose','expr','action','fx']){
     const items=cloneTagList(sl?.targets?.[tid]);
     if(items.length){tMap[tid]=items;slotTagCount+=items.length;hasAny=true;}
    }
    const ucs=cloneTagList(sl?.ucTags);if(ucs.length){slotTagCount+=ucs.length;hasAny=true;}if(hasAny)slotTargets.push(ucs.length?{idx,targets:tMap,ucTags:ucs}:{idx,targets:tMap});
   });
   const builder={};
   let builderCount=0;
   if(typeof getActiveSingle==='function'){
    for(const [k,gid] of MB513_BUILDER_GROUPS){
     const v=getActiveSingle(gid);
     if(v){builder[k]=v;builderCount++;}
    }
   }
   return {
    tabTags,
    slotTargets,
    builder,
    counts:{common:commonCount,slot:slotTagCount,uc:ucCount,builder:builderCount,total:commonCount+slotTagCount+ucCount+builderCount}
   };
  }
  function collectPresetPreviewTags(p){
   const out=[];
   const seen=new Set();
   const pushTag=(t,isUc)=>{
    const k=normKey(t);
    if(!k||seen.has(k))return;
    seen.add(k);
    const ko=getKoForTag(t)||'';
    out.push({tag:t,ko,isUc:Boolean(isUc)});
   };
   for(const tid of MB513_PRESET_TABS){
    if(tid==='uc')continue;
    for(const it of (p.tabTags?.[tid]||[]))pushTag(it.tag,false);
   }
   for(const st of (p.slotTargets||[])){
    for(const tid of Object.keys(st.targets||{})){
     for(const it of (st.targets[tid]||[]))pushTag(it.tag,false);
    }
    for(const it of (st.tags||[]))pushTag(it.tag,false);
   }
   for(const it of (p.tabTags?.uc||[]))pushTag(it.tag,true);
   return out;
  }
  function applyBuilderGroupSingle(gid,val){
   const grp=document.getElementById(gid);
   if(!grp)return;
   const cur=grp.querySelector('.chip.active');
   if(!val){
    if(cur)cur.click();
    return;
   }
   if(cur&&cur.dataset.val===val)return;
   const target=grp.querySelector('.chip[data-val="'+CSS.escape(String(val))+'"]');
   if(target&&!target.classList.contains('active'))target.click();
  }
  function applyScenePreset(preset,mode){
   if(!preset)return;
   const isReplace=mode==='replace';
   const undoBefore=typeof captureUndoSnapshot==='function'?captureUndoSnapshot([TAB_TAGS_KEY,CAST_SLOTS_KEY]):null;
   let skippedSlots=0;
   window.withUndoSuppressed?.(()=>{
    if(isReplace){
     for(const tid of MB513_PRESET_TABS){
      state.tabTags[tid]=cloneTagList(preset.tabTags?.[tid]);
     }
     for(const sl of castSlots){
      if(!sl)continue;
      sl.targets={};
     }
     for(const st of (preset.slotTargets||[])){
      const sl=castSlots[st.idx];
      if(!sl){skippedSlots++;continue;}
      if(!sl.targets)sl.targets={};
      for(const [tid,items] of Object.entries(st.targets||{})){
       sl.targets[tid]=cloneTagList(items);
      }
      if(Array.isArray(st.tags)&&st.tags.length){
       const existing=new Set((sl.tags||[]).map(x=>normKey(x.tag)));
       for(const it of cloneTagList(st.tags)){
        if(!existing.has(normKey(it.tag))){sl.tags.push(it);existing.add(normKey(it.tag));}
       }
      }
     }
     for(const [k,gid] of MB513_BUILDER_GROUPS){
      applyBuilderGroupSingle(gid,preset.builder?.[k]||'');
     }
    }else{
     for(const tid of MB513_PRESET_TABS){
      if(!Array.isArray(state.tabTags[tid]))state.tabTags[tid]=[];
      const dst=state.tabTags[tid];
      const seen=new Set(dst.map(x=>normKey(x.tag)));
      for(const it of cloneTagList(preset.tabTags?.[tid])){
       if(!seen.has(normKey(it.tag))){dst.push(it);seen.add(normKey(it.tag));}
      }
     }
     for(const st of (preset.slotTargets||[])){
      const sl=castSlots[st.idx];
      if(!sl){skippedSlots++;continue;}
      if(!sl.targets)sl.targets={};
      for(const [tid,items] of Object.entries(st.targets||{})){
       if(!Array.isArray(sl.targets[tid]))sl.targets[tid]=[];
       const dst=sl.targets[tid];
       const seen=new Set(dst.map(x=>normKey(x.tag)));
       for(const it of cloneTagList(items)){
        if(!seen.has(normKey(it.tag))){dst.push(it);seen.add(normKey(it.tag));}
       }
      }
      if(Array.isArray(st.tags)&&st.tags.length){
       const seen=new Set((sl.tags||[]).map(x=>normKey(x.tag)));
       for(const it of cloneTagList(st.tags)){
        if(!seen.has(normKey(it.tag))){sl.tags.push(it);seen.add(normKey(it.tag));}
       }
      }
     }
     for(const [k,gid] of MB513_BUILDER_GROUPS){
      const v=preset.builder?.[k];
      if(v&&typeof getActiveSingle==='function'&&!getActiveSingle(gid))applyBuilderGroupSingle(gid,v);
     }
    }
   });
   if(undoBefore)pushUndoSnapshot(undoBefore);
   saveTabTags();
   saveCastSlots();
   window.generate?.();
   window.rdRefreshCanvasQuickSheet?.();
   const skipNote=skippedSlots?(' · 없는 캐릭터 슬롯 '+skippedSlots+'개 건너뜀'):'';
   window.rdToast?.('"'+preset.name+'" '+(isReplace?'교체 적용했어요':'덧붙였어요')+' (화풍·캐릭터 유지'+skipNote+')',skippedSlots?'warn':'ok');
  }
  function formatPresetDate(ts){
   if(!ts)return '';
   const d=new Date(ts);
   const mm=String(d.getMonth()+1).padStart(2,'0');
   const dd=String(d.getDate()).padStart(2,'0');
   const hh=String(d.getHours()).padStart(2,'0');
   const mi=String(d.getMinutes()).padStart(2,'0');
   return mm+'/'+dd+' '+hh+':'+mi;
  }
  const MB5156_PRESET_GRP_KEY='mb5156_preset_groups_v1';
  const MB5156_TAB_GRP_KEY='mb5156_tab_groups_v1';
  let mb5156Seq=0;
  function readPresetGroups(){
   try{
    const arr=JSON.parse(localStorage.getItem(MB5156_PRESET_GRP_KEY)||'[]');
    return Array.isArray(arr)?arr.filter(g=>g&&g.id&&g.name):[];
   }catch(_){return [];}
  }
  function writePresetGroups(arr){
   try{localStorage.setItem(MB5156_PRESET_GRP_KEY,JSON.stringify(Array.isArray(arr)?arr:[]));return true;}
   catch(_){return false;}
  }
  function readAllTabCustomGroups(){
   try{
    const obj=JSON.parse(localStorage.getItem(MB5156_TAB_GRP_KEY)||'{}');
    return obj&&typeof obj==='object'&&!Array.isArray(obj)?obj:{};
   }catch(_){return {};}
  }
  function readTabCustomGroups(tid){
   const all=readAllTabCustomGroups();
   const arr=all[tid];
   return Array.isArray(arr)?arr.filter(g=>g&&g.id&&g.name&&Array.isArray(g.tags)):[];
  }
  function writeTabCustomGroups(tid,arr){
   try{
    const all=readAllTabCustomGroups();
    all[tid]=Array.isArray(arr)?arr:[];
    localStorage.setItem(MB5156_TAB_GRP_KEY,JSON.stringify(all));
    return true;
   }catch(_){return false;}
  }
  function openTextInputModal(title,label,initVal,placeholder,trigger,onSubmit){
   const ui=mb313Dialog(title,trigger);
   if(!ui)return;
   ui.d.classList.add('mb5156-rename-dlg');
   const form=node('form',null,'mb5156-rename-form');
   const lbl=node('label',null,'mb5156-rename-lbl',label);
   const inp=node('input',null,'mb401-input mb5156-rename-inp');
   inp.type='text';inp.maxLength=32;inp.value=initVal||'';inp.placeholder=placeholder||'이름 입력 (최대 32자)';
   const acts=node('div',null,'mb5156-rename-acts');
   const cancelBtn=button('취소',()=>ui.d.close());
   cancelBtn.className='mb5156-rename-cancel';
   const okBtn=button('저장',()=>{});
   okBtn.type='submit';
   okBtn.className='mb5156-rename-ok';
   form.addEventListener('submit',e=>{
    e.preventDefault();
    const clean=(inp.value||'').trim().slice(0,32);
    if(!clean){window.rdToast?.('이름을 입력해 주세요','warn');inp.focus();return;}
    ui.d.close();
    onSubmit(clean);
   });
   acts.append(cancelBtn,okBtn);
   form.append(lbl,inp,acts);
   ui.content.append(form);
   ui.show();
   requestAnimationFrame(()=>{inp.focus();inp.select();});
  }
  function renderUnifiedPresetTab(host,opts={}){
   const onChange=typeof opts.onChange==='function'?opts.onChange:()=>{};
   const wrap=node('div',null,'mb513-preset-wrap');
   const saveCard=node('div',null,'mb513-preset-save-card');
   const saveMeta=node('div',null,'mb513-preset-save-meta');
   let selectedGroupId='';
   const foldedGroups=new Set();
   const grpBar=node('div',null,'mb5156-grp-bar');
   const paintGrpBar=()=>{
    grpBar.replaceChildren();
    const groups=readPresetGroups();
    if(selectedGroupId&&!groups.some(g=>g.id===selectedGroupId))selectedGroupId='';
    const addPill=(gid,lbl)=>{
     const on=selectedGroupId===gid;
     const b=button(lbl,()=>{selectedGroupId=gid;paintGrpBar();});
     b.className='mb5156-grp-pill'+(on?' is-active':'');
     b.setAttribute('aria-pressed',String(on));
     grpBar.append(b);
    };
    addPill('','기본');
    for(const g of groups)addPill(g.id,g.name);
    const addBtn=button('+ 분류 추가',()=>{
     openTextInputModal('새 분류 만들기','프리셋을 묶을 분류 이름을 입력해 주세요','','예: 실내 연출, 데이트, 야외',addBtn,clean=>{
      const cur=readPresetGroups();
      mb5156Seq+=1;
      const id='pg_'+Date.now().toString(36)+'_'+mb5156Seq.toString(36);
      cur.push({id,name:clean});
      if(writePresetGroups(cur)){
       selectedGroupId=id;
       paintGrpBar();
       paintList();
       window.rdToast?.('"'+clean+'" 분류 라인을 추가했어요','ok');
      }
     });
    });
    addBtn.className='mb5156-grp-add';
    grpBar.append(addBtn);
   };
   const saveRow=node('div',null,'mb513-preset-save-row');
   const nameInp=node('input',null,'mb401-input mb513-preset-inp');
   nameInp.type='text';nameInp.maxLength=32;nameInp.placeholder='프리셋 이름 입력 (비우면 자동 이름)';
   nameInp.setAttribute('aria-label','통합 프리셋 이름');
   const saveBtn=button('저장',()=>{
    const snap=captureCurrentScenePreset();
    if(!snap.counts.total){
     window.rdToast?.('화풍·캐릭터 외에 저장할 태그가 없어요','warn');
     return;
    }
    const preview=collectPresetPreviewTags(snap);
    const autoName=preview.slice(0,2).map(x=>x.ko||dispTag(x.tag)).filter(Boolean).join(' · ').slice(0,28)||('연출 프리셋 '+(readScenePresets().length+1));
    const name=(nameInp.value||'').trim().slice(0,32)||autoName;
    const list=readScenePresets();
    scenePresetSeq+=1;
    list.unshift({
     id:'sp_'+Date.now().toString(36)+'_'+scenePresetSeq.toString(36),
     name,
     groupId:selectedGroupId||'',
     createdAt:Date.now(),
     tabTags:snap.tabTags,
     slotTargets:snap.slotTargets,
     builder:snap.builder,
     counts:snap.counts
    });
    if(!writeScenePresets(list)){window.rdToast?.('프리셋을 저장하지 못했어요','warn');return;}
    nameInp.value='';
    window.rdToast?.('"'+name+'" 프리셋을 저장했어요 (화풍·캐릭터 제외)','ok');
    paintAll();
    onChange();
   });
   saveBtn.className='mb510-mini-btn mb510-accent mb513-preset-save-btn';
   nameInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();saveBtn.click();}});
   saveRow.append(nameInp,saveBtn);
   saveCard.append(saveMeta,grpBar,saveRow);

   const searchRow=node('div',null,'mb513-preset-search');
   const qInp=node('input',null,'mb401-input mb510-search-inp');
   qInp.type='search';qInp.placeholder='프리셋 이름 · 포함된 태그 검색';
   qInp.setAttribute('aria-label','프리셋 검색');
   searchRow.append(qInp);

   const listHost=node('div',null,'mb513-preset-list');
   wrap.append(saveCard,searchRow,listHost);
   host.append(wrap);

   const paintSaveMeta=()=>{
    const snap=captureCurrentScenePreset();
    const c=snap.counts;
    saveMeta.replaceChildren();
    saveMeta.append(node('span',null,'mb513-preset-badge','화풍·캐릭터 제외'));
    const txt=c.total
     ?('현재 연출 '+[c.common?('공용 '+c.common):'',c.slot?('슬롯 '+c.slot):'',c.uc?('제외 '+c.uc):'',c.builder?('구도 '+c.builder):''].filter(Boolean).join(' · '))
     :'화풍·캐릭터 외에 담은 태그가 아직 없어요';
    saveMeta.append(node('span',null,'mb513-preset-meta-txt',txt));
    saveBtn.disabled=!c.total;
   };

   const paintList=()=>{
    const q=(qInp.value||'').trim().toLowerCase();
    const all=readScenePresets();
    const filtered=q?all.filter(p=>{
     if((p.name||'').toLowerCase().includes(q))return true;
     const tags=collectPresetPreviewTags(p);
     return tags.some(t=>t.tag.toLowerCase().includes(q)||(t.ko||'').toLowerCase().includes(q));
    }):all;
    listHost.replaceChildren();
    if(!all.length){
     listHost.append(node('div',null,'mb513-preset-empty','저장된 프리셋이 아직 없어요. 의상·배경·조명 등을 맞추고 위에서 바로 저장해 보세요.'));
     return;
    }
    if(!filtered.length){
     listHost.append(node('div',null,'mb513-preset-empty','검색 결과와 일치하는 프리셋이 없어요.'));
     return;
    }
    const groups=readPresetGroups();
    const validGrpIds=new Set(groups.map(g=>g.id));
    const renderPresetCard=p=>{
     const card=node('div',null,'mb513-preset-card');
     const hd=node('div',null,'mb513-preset-card-hd');
     const titleWrap=node('div',null,'mb513-preset-title-wrap');
     const titleEl=node('strong',null,'mb513-preset-name',p.name);
     const cntTags=(p.counts?.common||0)+(p.counts?.slot||0)+(p.counts?.builder||0);
     const cntUc=p.counts?.uc||0;
     const subParts=[cntTags?('태그 '+cntTags):'',cntUc?('제외 '+cntUc):'',formatPresetDate(p.createdAt)].filter(Boolean).join(' · ');
     titleWrap.append(titleEl,node('span',null,'mb513-preset-sub',subParts));

     const tools=node('div',null,'mb513-preset-tools');
     const renameBtn=button('이름',()=>{
      openTextInputModal('프리셋 이름 변경','프리셋 새 이름을 입력해 주세요',p.name,'프리셋 이름 (최대 32자)',renameBtn,clean=>{
       if(clean===p.name)return;
       const list=readScenePresets().map(x=>x.id===p.id?{...x,name:clean}:x);
       if(writeScenePresets(list)){paintList();window.rdToast?.('프리셋 이름을 바꿨어요','ok');}
      });
     });
     renameBtn.className='mb513-preset-ico-btn';
     renameBtn.setAttribute('aria-label',p.name+' 이름 변경');
     const delBtn=button('×',async()=>{
      if(!await rdConfirm({title:'프리셋 삭제',body:'"'+p.name+'" 프리셋을 삭제할까요?',confirmText:'삭제',danger:true}))return;
      const list=readScenePresets().filter(x=>x.id!==p.id);
      if(writeScenePresets(list)){paintAll();onChange();window.rdToast?.('프리셋을 삭제했어요','ok');}
     });
     delBtn.className='mb513-preset-ico-btn is-del';
     delBtn.setAttribute('aria-label',p.name+' 삭제');
     const moveBtn=button('분류',()=>{
      const curGrps=readPresetGroups();
      const ui=mb313Dialog('프리셋 분류 이동',moveBtn);
      if(!ui)return;
      ui.d.classList.add('mb5156-rename-dlg');
      const box=node('div',null,'mb5156-move-list');
      const pick=(gid,lbl)=>{
       const active=(p.groupId||'')===gid;
       const opt=button(lbl+(active?' ✓':''),()=>{
        ui.d.close();
        const nextList=readScenePresets().map(x=>x.id===p.id?{...x,groupId:gid}:x);
        if(writeScenePresets(nextList)){paintList();window.rdToast?.('"'+lbl+'" 분류로 옮겼어요','ok');}
       });
       opt.className='mb5156-move-opt'+(active?' is-active':'');
       box.append(opt);
      };
      pick('','기본');
      for(const g of curGrps)pick(g.id,g.name);
      ui.content.append(box);
      ui.show();
     });
     moveBtn.className='mb513-preset-ico-btn';
     moveBtn.setAttribute('aria-label',p.name+' 분류 이동');
     tools.append(moveBtn,renameBtn,delBtn);
     hd.append(titleWrap,tools);

     const tags=collectPresetPreviewTags(p);
     const tagWrap=node('div',null,'mb513-preset-tags');
     const shown=tags.slice(0,6);
     for(const t of shown){
      const chip=node('span',null,'mb513-preset-tag'+(t.isUc?' is-uc':''),t.ko||dispTag(t.tag));
      chip.title=t.tag;
      tagWrap.append(chip);
     }
     if(tags.length>6)tagWrap.append(node('span',null,'mb513-preset-tag is-more','+'+(tags.length-6)));

     const acts=node('div',null,'mb513-preset-acts');
     const replaceBtn=button('교체 적용',()=>{
      applyScenePreset(p,'replace');
      paintSaveMeta();
      onChange();
     });
     replaceBtn.className='mb513-preset-act-btn is-primary';
     const mergeBtn=button('+ 덧붙이기',()=>{
      applyScenePreset(p,'merge');
      paintSaveMeta();
      onChange();
     });
     mergeBtn.className='mb513-preset-act-btn';
     acts.append(replaceBtn,mergeBtn);

     card.append(hd);
     if(tags.length)card.append(tagWrap);
     card.append(acts);
     return card;
    };
    if(!groups.length){
     for(const p of filtered)listHost.append(renderPresetCard(p));
    }else{
     const sections=[];
     for(const g of groups){
      const rows=filtered.filter(p=>p.groupId===g.id);
      if(rows.length||!q)sections.push({id:g.id,name:g.name,custom:true,rows});
     }
     const baseRows=filtered.filter(p=>!p.groupId||!validGrpIds.has(p.groupId));
     if(baseRows.length)sections.push({id:'',name:'기본',custom:false,rows:baseRows});
     for(const sec of sections){
      const box=node('div',null,'mb513-vsec mb5156-preset-sec');
      const hd=node('div',null,'mb513-vsec-hd');
      const title=node('div',null,'mb513-vsec-title');
      title.append(node('span',null,'mb513-vsec-dot'),node('span',null,null,sec.name),node('span',null,'mb513-vsec-cnt',sec.rows.length+'개'));
      hd.append(title);
      const secActs=node('div',null,'mb513-vsec-acts');
      const isFolded=foldedGroups.has(sec.id);
      const foldB=button(isFolded?'펼치기':'접기',()=>{
       if(foldedGroups.has(sec.id))foldedGroups.delete(sec.id);else foldedGroups.add(sec.id);
       paintList();
      });
      foldB.className='mb513-vsec-fold';
      secActs.append(foldB);
      if(sec.custom){
       const renG=button('이름',()=>{
        openTextInputModal('분류 이름 변경','새 분류 이름을 입력해 주세요',sec.name,'분류 이름',renG,clean=>{
         const nextG=readPresetGroups().map(x=>x.id===sec.id?{...x,name:clean}:x);
         if(writePresetGroups(nextG)){paintGrpBar();paintList();window.rdToast?.('분류 이름을 바꿨어요','ok');}
        });
       });
       renG.className='mb513-vsec-fold';
       const delG=button('삭제',async()=>{
        if(!await rdConfirm({title:'분류 삭제',body:'"'+sec.name+'" 분류만 삭제할까요? 안의 프리셋은 기본 분류로 이동돼요.',confirmText:'삭제',danger:true}))return;
        const nextG=readPresetGroups().filter(x=>x.id!==sec.id);
        const nextP=readScenePresets().map(x=>x.groupId===sec.id?{...x,groupId:''}:x);
        writePresetGroups(nextG);writeScenePresets(nextP);
        if(selectedGroupId===sec.id)selectedGroupId='';
        paintGrpBar();paintList();
        window.rdToast?.('분류를 삭제했어요 (프리셋은 기본에 보관됨)','ok');
       });
       delG.className='mb513-vsec-fold is-del';
       secActs.append(renG,delG);
      }
      hd.append(secActs);
      box.append(hd);
      if(!isFolded){
       const bodyList=node('div',null,'mb5156-preset-sec-list');
       if(!sec.rows.length){
        bodyList.append(node('div',null,'mb5156-preset-sec-empty','이 분류에 저장된 프리셋이 아직 없어요.'));
       }else{
        for(const p of sec.rows)bodyList.append(renderPresetCard(p));
       }
       box.append(bodyList);
      }
      listHost.append(box);
     }
    }
   };

   const paintAll=()=>{paintSaveMeta();paintGrpBar();paintList();};
   qInp.addEventListener('input',paintList);
   if(!state.loaded)loadCodex().then(()=>{if(wrap.isConnected)paintList();}).catch(()=>{});
   paintAll();
  }

 queueMicrotask(installAiSearchSettings);
 function getAutoSizeSignal(){
  const tags=[];
  for(const [tid,arr] of Object.entries(state.tabTags||{})){
   if(tid==='uc'||tid==='style'||!Array.isArray(arr))continue;
   for(const item of arr){
    const raw=typeof item==='string'?item:item?.tag;
    if(raw)tags.push(String(raw));
   }
  }
  const customList=typeof listCustomChips==='function'?listCustomChips():[];
  for(const c of customList){
   if(c&&c.cat!=='uc'&&c.cat!=='style'&&state.activeCustom?.has?.(c.id)&&c.tags)tags.push(String(c.tags));
  }
  let actorCount=0;
  for(const sl of (Array.isArray(castSlots)?castSlots:[])){
   if(!sl)continue;
   if(!isTentacleOnlySlot(sl))actorCount++;
   for(const item of (Array.isArray(sl.tags)?sl.tags:[])){
    const raw=typeof item==='string'?item:item?.tag;
    if(raw)tags.push(String(raw));
   }
   for(const [tid,arr] of Object.entries(sl.targets||{})){
    if(tid==='uc'||tid==='style'||!Array.isArray(arr))continue;
    for(const item of arr){
     const raw=typeof item==='string'?item:item?.tag;
     if(raw)tags.push(String(raw));
    }
   }
  }
  return {tags,actorCount};
 }
 window.rdMb401Codex={
  getAutoSizeSignal,
  getScenePresetCount:()=>readScenePresets().length,
  renderUnifiedPresetTab,
  installAiSearchSettings,
  loadCodex,
  mountCustomTabBar:function(host,tabId,onChanged){
   if(!host||!tabId)return;
   const GROUPS_KEY='mb_custom_tab_groups_v1';
   const ITEMS_KEY='mb_custom_tab_items_v1';
   const REF_DB_NAME='mb_custom_refs_db_v1';
   const REF_STORE='refs';
   const REF_TAB_MAP={char:'character'};
   const REF_TYPE_KO={character:'캐릭터 (character)',style:'화풍 (style)',costume:'의상 (costume · V5)'};
   const readGroups=()=>{try{const o=JSON.parse(localStorage.getItem(GROUPS_KEY)||'{}');return o&&typeof o==='object'?o:{};}catch(_){return {};}};
   const saveGroups=(o)=>{try{localStorage.setItem(GROUPS_KEY,JSON.stringify(o));return true;}catch(_){window.rdToast?.('분류 정보를 저장하지 못했어요','warn');return false;}};
   const readItems=()=>{try{const a=JSON.parse(localStorage.getItem(ITEMS_KEY)||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}};
   const saveItems=(a)=>{try{localStorage.setItem(ITEMS_KEY,JSON.stringify(a));return true;}catch(_){window.rdToast?.('저장 공간이 부족해요. 오래된 항목을 정리해 주세요','warn');return false;}};
   const openRefDb=()=>new Promise((res,rej)=>{
    if(!window.indexedDB){rej(new Error('IndexedDB 미지원'));return;}
    const req=indexedDB.open(REF_DB_NAME,1);
    req.onupgradeneeded=()=>{
     const db=req.result;
     if(!db.objectStoreNames.contains(REF_STORE))db.createObjectStore(REF_STORE,{keyPath:'id'});
    };
    req.onsuccess=()=>res(req.result);
    req.onerror=()=>rej(req.error||new Error('IndexedDB 열기 실패'));
   });
   const putRefBlob=async(id,b64)=>{
    const db=await openRefDb();
    try{
     await new Promise((res,rej)=>{
      const tx=db.transaction(REF_STORE,'readwrite');
      tx.objectStore(REF_STORE).put({id,b64});
      tx.oncomplete=()=>res(true);
      tx.onerror=()=>rej(tx.error||new Error('저장 실패'));
     });
     return true;
    }finally{try{db.close();}catch(_){}}
   };
   const getRefBlob=async(id)=>{
    try{
     const db=await openRefDb();
     try{
      return await new Promise((res)=>{
       const tx=db.transaction(REF_STORE,'readonly');
       const req=tx.objectStore(REF_STORE).get(id);
       req.onsuccess=()=>res(req.result?.b64||'');
       req.onerror=()=>res('');
      });
     }finally{try{db.close();}catch(_){}}
    }catch(_){return '';}
   };
   const delRefBlob=async(id)=>{
    try{
     const db=await openRefDb();
     try{
      await new Promise((res)=>{
       const tx=db.transaction(REF_STORE,'readwrite');
       tx.objectStore(REF_STORE).delete(id);
       tx.oncomplete=()=>res(true);
       tx.onerror=()=>res(false);
      });
     }finally{try{db.close();}catch(_){}}
    }catch(_){}
   };
   const nextItemId=()=>{
    window.__mbCustomItemSeq=(window.__mbCustomItemSeq||0)+1;
    return 'ci_'+Date.now().toString(36)+'_'+window.__mbCustomItemSeq.toString(36);
   };
   const confirmDelete=(anchor,name,onConfirm)=>{
    const ui=mb313Dialog('커스텀 항목 삭제',anchor);
    if(!ui){onConfirm();return;}
    const msg=node('p',null,'mb518-add-msg','‘'+name+'’ 커스텀 항목을 삭제할까요?');
    const actRow=node('div',null,'mb518-add-row');
    const cancelB=button('취소',()=>ui.d.close());
    cancelB.className='mb518-cgrp-chip';
    const delB=button('삭제',()=>{ui.d.close();onConfirm();});
    delB.className='mb518-grp-del';
    actRow.append(cancelB,delB);
    ui.content.append(msg,actRow);
    ui.show();
   };
   let activeGrp='';
   const box=node('div',null,'mb518-custom-box');
   const bar=node('div',null,'mb518-custom-bar');
   const grid=node('div',null,'mb518-custom-grid');
   box.append(bar,grid);
   const openAddDlg=(anchor)=>{
    const ui=mb313Dialog('커스텀 분류 · 항목 추가',anchor);
    if(!ui)return;
    const allowRef=Object.prototype.hasOwnProperty.call(REF_TAB_MAP,tabId);
    let mode='item';
    const seg=node('div',null,'mb518-add-seg');
    const bItem=button('항목 추가',()=>{mode='item';paintDlg();});
    const bGrp=button('분류 추가',()=>{mode='group';paintDlg();});
    seg.append(bItem,bGrp);
    const bodyEl=node('div',null,'mb518-add-body');
    ui.content.append(seg,bodyEl);
    const paintDlg=()=>{
     bItem.setAttribute('aria-pressed',String(mode==='item'));
     bGrp.setAttribute('aria-pressed',String(mode==='group'));
     bodyEl.replaceChildren();
     const allGrps=readGroups();
     const tabGrps=Array.isArray(allGrps[tabId])?allGrps[tabId]:[];
     if(mode==='group'){
      const inp=node('input',null,'mb401-input');
      inp.type='text';inp.placeholder='분류 이름 입력 (예: 젠레스 존 제로)';inp.maxLength=24;
      const addB=button('분류 추가',()=>{
       const nm=(inp.value||'').trim();if(!nm)return;
       if(!tabGrps.includes(nm)){tabGrps.push(nm);allGrps[tabId]=tabGrps;if(!saveGroups(allGrps))return;}
       inp.value='';paintDlg();paintBox();window.rdToast?.('‘'+nm+'’ 분류를 추가했어요','ok');
      });
      addB.className='mb518-add-submit';
      const row=node('div',null,'mb518-add-row');row.append(inp,addB);
      bodyEl.append(row);
      if(tabGrps.length){
       const gl=node('div',null,'mb518-grp-list');
       for(const g of tabGrps){
        const gi=node('div',null,'mb518-grp-item');
        gi.append(node('span',null,null,g));
        const gd=button('삭제',()=>{
         allGrps[tabId]=tabGrps.filter(x=>x!==g);
         if(!saveGroups(allGrps))return;
         if(activeGrp===g)activeGrp='';
         paintDlg();paintBox();
        });
        gd.className='mb518-grp-del';
        gi.append(gd);gl.append(gi);
       }
       bodyEl.append(gl);
      }
      return;
     }
     let kind='tag',refB64='',refThumb='';
     const nameInp=node('input',null,'mb401-input');
     nameInp.type='text';nameInp.placeholder='항목 이름 (예: 엘렌 조)';nameInp.maxLength=28;
     const collectExistingCats=()=>{
      const seen=new Set();
      const out=[];
      const pushCat=(raw)=>{
       const nm=String(raw||'').trim();
       if(!nm||seen.has(nm))return;
       seen.add(nm);out.push(nm);
      };
      if(tabId==='char'){
       document.querySelectorAll('#group-char .char-folder').forEach(f=>{
        const lbl=f.dataset.label||f.querySelector('summary')?.textContent?.replace(/\d+명?$/,'').trim();
        pushCat(lbl);
       });
      }
      host.querySelectorAll('.mb513-vsec:not(.mb5156-custom-vsec) .mb513-vsec-title > span:nth-child(2)').forEach(el=>pushCat(el.textContent));
      return out;
     };
     const existingCats=collectExistingCats();
     const ddOptions=[{value:'',label:'분류 없음 (기본)',kind:'default'}];
     for(const g of existingCats){ddOptions.push({value:g,label:g,kind:'builtin'});}
     for(const g of tabGrps){if(!existingCats.includes(g))ddOptions.push({value:g,label:g,kind:'custom'});}
     let selectedGrp=ddOptions.some(o=>o.value===activeGrp)?activeGrp:'';
     const ddWrap=node('div',null,'mb5209-dd-wrap');
     const ddTrig=button('',()=>toggleDd());
     ddTrig.className='mb5209-dd-trigger';
     ddTrig.setAttribute('aria-haspopup','listbox');
     ddTrig.setAttribute('aria-expanded','false');
     const ddTrigLbl=node('span',null,'mb5209-dd-val','');
     const ddTrigCaret=node('span',null,'mb5209-dd-caret','▾');
     ddTrig.append(ddTrigLbl,ddTrigCaret);
     const ddList=node('div',null,'mb5209-dd-list');
     ddList.setAttribute('role','listbox');
     ddList.hidden=true;
     let ddOpen=false;
     const syncDdLabel=()=>{
      const cur=ddOptions.find(o=>o.value===selectedGrp)||ddOptions[0];
      ddTrigLbl.textContent=cur?cur.label:'분류 없음 (기본)';
      ddList.querySelectorAll('.mb5209-dd-opt').forEach(optEl=>{
       const act=optEl.dataset.val===selectedGrp;
       optEl.classList.toggle('is-selected',act);
       optEl.setAttribute('aria-selected',String(act));
      });
     };
     const closeDd=()=>{
      if(!ddOpen)return;
      ddOpen=false;
      ddWrap.classList.remove('is-open');
      ddTrig.setAttribute('aria-expanded','false');
      ddList.hidden=true;
     };
     const toggleDd=()=>{
      ddOpen=!ddOpen;
      ddWrap.classList.toggle('is-open',ddOpen);
      ddTrig.setAttribute('aria-expanded',String(ddOpen));
      ddList.hidden=!ddOpen;
      if(ddOpen){
       const selEl=ddList.querySelector('.is-selected');
       if(selEl)requestAnimationFrame(()=>selEl.scrollIntoView?.({block:'nearest'}));
      }
     };
     for(const opt of ddOptions){
      const ob=button('',()=>{
       selectedGrp=opt.value;
       syncDdLabel();
       closeDd();
      });
      ob.className='mb5209-dd-opt';
      ob.dataset.val=opt.value;
      ob.setAttribute('role','option');
      const oLbl=node('span',null,'mb5209-dd-opt-lbl',opt.label);
      ob.append(oLbl);
      if(opt.kind==='custom')ob.append(node('span',null,'mb5209-dd-opt-badge','내 분류'));
      else if(opt.kind==='builtin')ob.append(node('span',null,'mb5209-dd-opt-badge','기존'));
      ddList.append(ob);
     }
     syncDdLabel();
     const onDocClickDd=(ev)=>{if(!ddWrap.isConnected){document.removeEventListener('click',onDocClickDd,true);return;}if(!ddWrap.contains(ev.target))closeDd();};
     document.addEventListener('click',onDocClickDd,true);
     ddWrap.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&ddOpen){ev.stopPropagation();closeDd();ddTrig.focus();}});
     ddWrap.append(ddTrig,ddList);
     const kindRow=node('div',null,'mb518-kind-row'+(allowRef?'':' is-single'));
     const kTag=button('태그 방식',()=>{kind='tag';syncKind();});
     const kRef=button('',()=>{kind='ref';syncKind();});
     kRef.className='mb5209-kind-ref-btn';
     kRef.append(node('span',null,'mb5209-kind-main','정밀 레퍼런스'),node('span',null,'mb5209-kind-sub','+5 Anlas'));
     kindRow.append(kTag);if(allowRef)kindRow.append(kRef);
     const tagInp=node('textarea',null,'mb518-add-ta');
     tagInp.rows=3;tagInp.placeholder='영문 태그 입력 (쉼표 구분, 예: ellen joe, shark tail, maid)';
     const refWrap=node('div',null,'mb518-ref-pick');refWrap.hidden=true;refWrap.style.display='none';
     const refFile=node('input');refFile.type='file';refFile.accept='image/*';refFile.hidden=true;
     const refPrev=node('img',null,'mb518-ref-prev');refPrev.hidden=true;
     const refBtn=button('레퍼런스 이미지 선택',()=>refFile.click());refBtn.className='mb518-ref-btn';
     const refInfo=node('small',null,'mb518-ref-info',allowRef?(REF_TYPE_KO[REF_TAB_MAP[tabId]]+' 자동 연동 · 선택 시 자동 장착 · 기기 저장소(IDB) 보관'):'');
     refFile.addEventListener('change',async()=>{
      const f=refFile.files?.[0];refFile.value='';if(!f)return;
      try{
       const enc=await window.rdNai?.encodePreciseRefBlob?.(f);
       if(!enc?.b64){window.rdToast?.('이미지를 읽지 못했어요','warn');return;}
       refB64=enc.b64;
       refThumb=enc.thumbDataUrl||enc.thumbUrl||'';
       if(enc.thumbUrl&&enc.thumbUrl.startsWith('blob:')&&enc.thumbDataUrl){try{URL.revokeObjectURL(enc.thumbUrl);}catch(_){}}
       if(refThumb){refPrev.src=refThumb;refPrev.hidden=false;}
       refBtn.textContent='이미지 변경';
      }catch(_){window.rdToast?.('이미지 처리 중 오류가 났어요','warn');}
     });
     refWrap.append(refFile,refBtn,refPrev,refInfo);
     const syncKind=()=>{
      const showRef=allowRef&&kind==='ref';
      kTag.setAttribute('aria-pressed',String(!showRef));
      kRef.setAttribute('aria-pressed',String(showRef));
      refWrap.hidden=!showRef;
      refWrap.style.display=showRef?'':'none';
      tagInp.placeholder=showRef?'보조 태그 (선택 사항 · 머리색/눈색 등 2~3개 추천)':'영문 태그 입력 (쉼표 구분)';
     };
     syncKind();
     const saveB=button('저장하기',async()=>{
      const nm=(nameInp.value||'').trim();
      const tg=(tagInp.value||'').trim();
      if(!nm){window.rdToast?.('이름을 입력해 주세요','warn');return;}
      if(kind==='tag'&&!tg){window.rdToast?.('태그를 입력해 주세요','warn');return;}
      if(kind==='ref'&&!refB64){window.rdToast?.('레퍼런스 이미지를 선택해 주세요','warn');return;}
      const newId=nextItemId();
      saveB.disabled=true;
      try{
       if(kind==='ref'){
        try{await putRefBlob(newId,refB64);}
        catch(_){window.rdToast?.('레퍼런스 이미지를 저장하지 못했어요 (IndexedDB 확인)','warn');return;}
       }
       const items=readItems();
       items.push({
        id:newId,
        tabId,group:selectedGrp||'',name:nm,tags:tg,
        mode:kind,refType:kind==='ref'?REF_TAB_MAP[tabId]:'',
        refThumb:kind==='ref'?refThumb:'',
        hasRefBlob:kind==='ref'
       });
       if(!saveItems(items)){
        if(kind==='ref')await delRefBlob(newId);
        return;
       }
       ui.d.close();paintBox();window.rdToast?.('‘'+nm+'’ 항목을 추가했어요','ok');
      }finally{saveB.disabled=false;}
     });
     saveB.className='mb518-add-submit';
     bodyEl.append(nameInp,ddWrap,kindRow,refWrap,tagInp,saveB);
    };
    paintDlg();
    ui.show();
   };
   const resolveCustomDst=()=>tabId==='cloth'?'cloth_all':(tabId==='style'?'all':(TAB_TAG_IDS.includes(tabId)?tabId:'all'));
   const isItemActive=(it)=>{
    if(it.mode==='ref')return Boolean(window.rdNai?.hasNamedRef?.('custom_'+it.id));
    const tags=String(it.tags||'').split(',').map(s=>s.trim()).filter(Boolean);
    if(!tags.length)return false;
    const dstTab=resolveCustomDst();
    const cur=getTabTags(dstTab);
    return tags.every(t=>cur.some(x=>normKey(x.tag)===normKey(t)));
   };
   const toggleCustomItem=async(it)=>{
    const tags=String(it.tags||'').split(',').map(s=>s.trim()).filter(Boolean);
    if(it.mode==='ref'){
     const sk='custom_'+it.id;
     const wasOn=Boolean(window.rdNai?.hasNamedRef?.(sk));
     if(wasOn){
      window.rdNai.unequipNamedRef(sk);
      window.rdToast?.('‘'+it.name+'’ 레퍼런스를 해제했어요');
     }else{
      const b64=(await getRefBlob(it.id))||it.refB64||'';
      if(!b64){window.rdToast?.('저장된 레퍼런스 이미지를 찾지 못했어요. 다시 등록해 주세요','warn');return;}
      const ok=window.rdNai?.equipNamedRef?.(sk,{b64,thumbUrl:it.refThumb||'',type:it.refType||'character',label:it.name,strength:1.0});
      if(!ok)return;
      window.rdToast?.('‘'+it.name+'’ 정밀 레퍼런스를 장착했어요 (+5 Anlas)','ok');
     }
     if(tags.length){
      const dstTab=resolveCustomDst();
      for(const t of tags){
       const cur=getTabTags(dstTab);
       const has=cur.some(x=>normKey(x.tag)===normKey(t));
       if(wasOn&&has)toggleTabTag(dstTab,t);
       else if(!wasOn&&!has)toggleTabTag(dstTab,t,1);
      }
     }
     paintBox();onChanged?.();
     return;
    }
    if(tags.length){
     const dstTab=resolveCustomDst();
     const on=isItemActive(it);
     for(const t of tags){
      const cur=getTabTags(dstTab);
      const has=cur.some(x=>normKey(x.tag)===normKey(t));
      if(on&&has)toggleTabTag(dstTab,t);
      else if(!on&&!has)toggleTabTag(dstTab,t,1);
     }
    }
    paintBox();onChanged?.();
   };
   const makeFolderPlusSvg=()=>{
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('width','18');svg.setAttribute('height','18');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');
    svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2.1');
    svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');
    const p1=document.createElementNS(ns,'path');
    p1.setAttribute('d','M12 10v6M9 13h6');
    const p2=document.createElementNS(ns,'path');
    p2.setAttribute('d','M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z');
    svg.append(p1,p2);
    return svg;
   };
   const mountInlineIconBtn=(container)=>{
    container.querySelectorAll(':scope > .mb518-cadd-icon').forEach(el=>el.remove());
    const ib=button('',()=>openAddDlg(ib));
    ib.className='mb518-cadd-btn mb518-cadd-icon';
    ib.setAttribute('aria-label','커스텀 분류 또는 항목 추가');
    ib.title='커스텀 분류 · 항목 추가';
    ib.append(makeFolderPlusSvg());
    container.append(ib);
    return ib;
   };
   const searchRowEl=host.querySelector('.mb510-search-row')||(tabId==='char'?(document.querySelector('#mb332-quick-sheet .mb513-char-active-bar')||document.querySelector('#mb332-quick-sheet .mb336-qsearch-wrap')):null);
   const styleActsEl=!searchRowEl&&tabId==='style'?host.querySelector('.mb408-bar-acts'):null;
   const hasInlineTarget=Boolean(searchRowEl||styleActsEl);
   if(searchRowEl)mountInlineIconBtn(searchRowEl);
   else if(styleActsEl)mountInlineIconBtn(styleActsEl);
   const paintBox=()=>{
    bar.replaceChildren();grid.replaceChildren();
    const grps=readGroups()[tabId]||[];
    const items=readItems().filter(x=>x.tabId===tabId);
    if(activeGrp&&!grps.includes(activeGrp))activeGrp='';
    const hasCustom=Boolean(grps.length||items.length);
    if(hasCustom){
     const allB=button('내 커스텀'+(items.length?' ('+items.length+')':''),()=>{activeGrp='';paintBox();});
     allB.className='mb518-cgrp-chip'+(activeGrp===''?' active':'');
     bar.append(allB);
     for(const g of grps){
      const cnt=items.filter(x=>x.group===g).length;
      const gb=button(g+(cnt?' ('+cnt+')':''),()=>{activeGrp=g;paintBox();});
      gb.className='mb518-cgrp-chip'+(activeGrp===g?' active':'');
      bar.append(gb);
     }
    }
    if(!hasInlineTarget){
     const addBtn=button('+ 추가',()=>openAddDlg(addBtn));
     addBtn.className='mb518-cadd-btn';
     addBtn.setAttribute('aria-label','커스텀 분류 또는 항목 추가');
     bar.append(addBtn);
    }
    box.hidden=hasInlineTarget&&!hasCustom;
    const shown=activeGrp?items.filter(x=>x.group===activeGrp):items;
    grid.hidden=!shown.length;
    for(const it of shown){
     const on=isItemActive(it);
     const wrap=node('div',null,'mb518-citem-wrap'+(on?' active':''));
     const btn=button('',()=>{toggleCustomItem(it);});
     btn.className='mb518-citem-btn'+(on?' active':'');
     btn.setAttribute('aria-pressed',String(on));
     if(it.mode==='ref'&&it.refThumb&&!String(it.refThumb).startsWith('blob:')){
      const th=node('img',null,'mb518-citem-th');th.src=it.refThumb;th.alt='';btn.append(th);
     }
     btn.append(node('span',null,'mb518-citem-nm',it.name));
     if(it.mode==='ref')btn.append(node('span',null,'mb518-citem-ref','REF'));
     const del=button('×',()=>confirmDelete(del,it.name,async()=>{
      if(it.mode==='ref'){window.rdNai?.unequipNamedRef?.('custom_'+it.id);await delRefBlob(it.id);}
      saveItems(readItems().filter(x=>x.id!==it.id));
      paintBox();onChanged?.();
     }));
     del.className='mb518-citem-del';del.setAttribute('aria-label',it.name+' 삭제');
     wrap.append(btn,del);grid.append(wrap);
    }
   };
   paintBox();
   if(searchRowEl&&searchRowEl.parentElement)searchRowEl.after(box);
   else{
    const castBarEl=host.querySelector(':scope > .mb530-cast-bar');
    if(castBarEl)castBarEl.after(box);
    else host.prepend(box);
   }
  },
  openCodex,
  openChipEditor,
  openNewChipModal,
  openPromptGuideModal,
  appendFilterResetCta,
  syncCustomChipsAfterUndo,
  getTabTags,
  isTargetPresetActive:(tab,id)=>targetSlot(tab)?targetSlot(tab).presetIds.includes(id):state.activeCustom.has(id),
  toggleTargetPreset:(tab,id)=>targetSlot(tab)?toggleCastSlotPreset(castSlots.indexOf(targetSlot(tab)),id):window.rdMb401Codex.toggleCustomChip(id),
  tabCount:id=>(state.tabTags[id]?.length||0)+castSlots.reduce((n,s)=>n+(s.targets?.[id]?.length||0),0),
  toggleTabTag,
  setTabTagWeight,
  clearTabTags,
  saveTabTagsAsChip,
  renderUnifiedTabSearch,
  searchCodexSmart,
  searchCodexSmart,getRelatedTagsFor,mountGlobalSearch,
  getCastSlots:()=>castSlots,
  getActiveCastIdx:()=>activeCastIdx,
  getCastDetailCount:idx=>{
   const sl=castSlots[idx];
   return sl&&!(sl.role==='partner'&&isUntouchedFreeSlot(sl,inferPartnerKind(sl)))?sl.tags.length:0;
  },
  setActiveCastIdx:i=>{const next=Math.max(0,Math.min(castSlots.length-1,Number(i)||0));const changed=next!==activeCastIdx;activeCastIdx=next;return changed;},
  getCastSlotLabel,
  getCastSlotDisplay,
  getCastSummary,
  addCastSlot,
  removeCastSlot,
  getPromptMode,
  setPromptMode,
  getTargetUcArr,
  toggleTargetUcTag,
  clearTargetUcTags,
  setCastSlotChar,
  toggleCastSlotTag,
  resetCastSlots,
  applyCastOverlay,
  renderCastSlotTagEditor,
  buildStyleSpec,
  buildCharSpec,
  buildPoseSpec,
  buildRefineChipSpec,
  isCharModified,
  isRefineChipModified,
  applyAllRefineOverrides,
  buildShotSpec,
  buildCustomChipSpec,
  getRefineTagCatalog:cat=>(REFINE_TAG_CATALOG[cat]||[]).filter(x=>!hidden.refine.includes(x.id)),
  getEffectiveRefineTag,
  isRefineTagActive:id=>state.activeRefineTags.has(id),
  isRefineTagModified:id=>Object.hasOwn(readRefineTagOverrides(),id),
  toggleRefineTag:id=>{
   if(!REFINE_TAG_BY_ID.has(id)||hidden.refine.includes(id))return;
   if(state.activeRefineTags.has(id))state.activeRefineTags.delete(id);
   else state.activeRefineTags.add(id);
   saveActiveRefineTags();
   window.generate?.();
  },
  hasAnyRefineTagActive:cat=>{
   const list=REFINE_TAG_CATALOG[cat]||[];
   if(list.some(x=>state.activeRefineTags.has(x.id)))return true;
   return listCustomChips().some(c=>c.cat===cat&&state.activeCustom.has(c.id));
  },
  getRefineTagSummary:cat=>{
   const names=[];
   for(const item of (REFINE_TAG_CATALOG[cat]||[])){if(state.activeRefineTags.has(item.id))names.push(getEffectiveRefineTag(item.id)?.label||item.label||item.id);}
   for(const c of listCustomChips()){if(c.cat===cat&&state.activeCustom.has(c.id))names.push(c.name);}
   return names.join(', ');
  },
  getActiveRefineTagIds:()=>[...state.activeRefineTags],
  getActiveCustomIds:()=>[...state.activeCustom],
  restoreActiveSets:(refineIds,customIds)=>{
   if(Array.isArray(refineIds)){
    state.activeRefineTags=new Set(refineIds.filter(id=>typeof id==='string'&&REFINE_TAG_BY_ID.has(id)&&!hidden.refine.includes(id)));
    saveActiveRefineTags();
   }
   if(Array.isArray(customIds)){
    const valid=new Set(listCustomChips().map(c=>c.id));
    state.activeCustom=new Set(customIds.filter(id=>typeof id==='string'&&valid.has(id)));
    saveActiveCustom();
   }
   window._mb409RefreshRefineCustom?.();
   window.rdRefreshCanvasQuickSheet?.();
  },
  clearAllRefineTags:(opts={})=>{
   let changed=false;
   if(state.activeRefineTags.size){state.activeRefineTags.clear();saveActiveRefineTags();changed=true;}
   for(const c of listCustomChips()){
    if(REFINE_TAG_CATS.has(c.cat)&&state.activeCustom.has(c.id)){state.activeCustom.delete(c.id);changed=true;}
   }
   if(changed){saveActiveCustom();if(!opts.silent)window.generate?.();}
  },
  appendRestore,poseHidden:id=>hidden.poses.includes(id),
  buildRefineTagSpec,
  bindSpecLongPress:(el,getSpec)=>{
   el._editChip=()=>openChipEditor(getSpec(),el,()=>window._mb409RefreshRefineCustom?.());
   let timer=0,resetTimer=0,sx=0,sy=0;
   const clear=()=>{if(timer){clearTimeout(timer);timer=0;}};
   const armReset=(ms)=>{if(resetTimer)clearTimeout(resetTimer);resetTimer=setTimeout(()=>{resetTimer=0;el._mb409LpFired=false;},ms);};
   const fire=()=>{
    const spec=getSpec();
    if(!spec)return;
    el._mb409LpFired=true;
    if(navigator.userActivation?.hasBeenActive)try{navigator.vibrate?.(18);}catch(_){}
    openChipEditor(spec,el,()=>{window._mb409RefreshRefineCustom?.();});
    armReset(2500);
   };
   el.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false||(e.button&&e.button!==0))return;
    el._mb409LpFired=false;sx=e.clientX;sy=e.clientY;clear();
    timer=setTimeout(()=>{timer=0;fire();},480);
   });
   el.addEventListener('pointermove',e=>{if(timer&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))clear();});
   el.addEventListener('pointerup',()=>{clear();if(el._mb409LpFired)armReset(350);});
   el.addEventListener('pointercancel',()=>{clear();if(el._mb409LpFired)armReset(350);});
   el.addEventListener('pointerleave',()=>{clear();});
   el.addEventListener('contextmenu',e=>{e.preventDefault();clear();if(el._mb409LpFired)return;fire();});
   el.addEventListener('click',e=>{
    if(el._mb409LpFired){el._mb409LpFired=false;e.preventDefault();e.stopImmediatePropagation();return;}
   },true);
  },
  listCustomChips,
  isCustomChipActive:id=>state.activeCustom.has(id),
  toggleCustomChip(id){
   if(state.activeCustom.has(id))state.activeCustom.delete(id);
   else state.activeCustom.add(id);
   saveActiveCustom();
   window.generate?.();
  },
  clearActiveCustom(){
   if(!state.activeCustom.size)return;
   state.activeCustom.clear();
   saveActiveCustom();
  },
  exportCastSlots:()=>JSON.parse(JSON.stringify(castSlots)),
  restoreCastSlots:(slots)=>{
   if(!Array.isArray(slots)||!slots.length)return;
   castSlots=slots.slice(0,6).map((s,i)=>({
    id:typeof s?.id==='string'&&s.id?s.id:'cs_'+(i+1),
    role:s?.role==='partner'?'partner':'female',
    charId:typeof s?.charId==='string'?s.charId:'',
    partnerKind:s?.role==='partner'?(s?.partnerKind||'male'):undefined,
    kindAuto:s?.kindAuto===true?true:undefined,
    tags:Array.isArray(s?.tags)?s.tags.filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(loadSlotTag):[],
    targets:Object.fromEntries(personTabs.map(k=>[k,Array.isArray(s?.targets?.[k])?s.targets[k].filter(t=>typeof t?.tag==='string'&&t.tag.trim()).map(loadSlotTag):[]])),
    presetIds:Array.isArray(s?.presetIds)?s.presetIds.filter(x=>typeof x==='string'):[]
   }));
   saveCastSlots();
  },
  exportTabTags:()=>JSON.parse(JSON.stringify(state.tabTags)),
  restoreTabTags:(tt)=>{
   if(!tt||typeof tt!=='object')return;
   for(const id of TAB_TAG_IDS){
    state.tabTags[id]=Array.isArray(tt[id])?tt[id].filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(x=>{const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};if(x.disabled===true)t.disabled=true;return t;}):[];
   }
   saveTabTags();
  },
  syncCharEditorChange:(charId,deleted)=>{
   window._mb513CharIdx=null;
   if(!charId)return;
   let dirty=false;
   for(const slot of castSlots){
    if(slot.charId===charId&&deleted){slot.charId='';dirty=true;}
   }
   if(dirty)saveCastSlots();
   window.generate?.();
  },
  collapseActiveTray:()=>{document.body.classList.remove('mb52016-uc-mode');
   const dock=$('mb332-canvas-dock');
   if(dock&&typeof dock._mb513CollapseTray==='function')return dock._mb513CollapseTray();
   if(document.body.classList.contains('mb513-tray-expanded')){
    document.body.classList.remove('mb513-tray-expanded');
    const list=dock?.querySelector('.mb551-tray-list');
    if(list)list.hidden=true;
    return true;
   }
   return false;
  },
  isStyleModified,
  isPoseModified,
  isShotModified
 };
 const restoreCast=()=>{
  try{
   const pr=JSON.parse(localStorage.getItem('rd_v30_prefs_v1')||'null');
   if(pr&&pr.restoreDraft===false){
    castSlots=defaultCastSlots();
    for(const k of TAB_TAG_IDS)state.tabTags[k]=[];
    window.rdMb401Codex?.syncActiveTray?.();
    window.generate?.();
    return;
   }
   if(!localStorage.getItem(CAST_SLOTS_KEY))return;
  }catch(_){return;}
  syncLegacyCountFromCast();
  syncFirstFemale();
  window.generate?.();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restoreCast,{once:true});
 else queueMicrotask(restoreCast);
 const scheduleCodexPreload=()=>{
  if(state.loaded||state.loading)return;
  const kick=()=>{if(!state.loaded&&!state.loading)loadCodex().catch(()=>{});};
  if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(kick,{timeout:1500});
  else setTimeout(kick,450);
 };
 const armCodexPreload=()=>setTimeout(scheduleCodexPreload,350);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',armCodexPreload,{once:true});
 else armCodexPreload();
})();
