/* rd-nai: NovelAI 이미지 생성 애드온 (v2.5 · 기록/갤러리 분리, 생성 창 먼저 열기, 미리보기 생성)
   - 기존 프롬프트 로직은 읽기만 함 (copySlots / getEffectiveMainUC)
   - API 키는 이 브라우저 localStorage(rd_nai_key_v1)에만 저장, HTML 저장/백업에 절대 포함 안 됨
   - 모든 UI는 data-nai-ephemeral → HTML 저장 시 잠시 떼었다가 복원 */
(function(){
  "use strict";
  if(window.__rdNaiLoaded)return; window.__rdNaiLoaded=true;
  const ENDPOINT="https://image.novelai.net/ai/generate-image";
  const STREAM_ENDPOINT="https://image.novelai.net/ai/generate-image-stream";
  const KEY_LS="rd_nai_key_v1", OPT_LS="rd_nai_opts_v1", AUTOSIZE_DEF_LS="rd_nai_autosize_def_v5180", SCALE7_DEF_LS="rd_nai_scale7_def_v3359";
  const FREE_PIXELS=1048576, FREE_STEPS=28;
  const MODELS=[["nai-diffusion-5-full","V5 Full"],["nai-diffusion-5-curated","V5 Curated"],["nai-diffusion-4-5-full","V4.5 Full"],["nai-diffusion-4-5-curated","V4.5 Curated"]];
  const SIZES=[["832x1216","세로 832×1216"],["1216x832","가로 1216×832"],["1024x1024","정사각 1024×1024"],["1024x1536","세로 대형 1024×1536 (Anlas)"],["1536x1024","가로 대형 1536×1024 (Anlas)"]];
  const SAMPLERS=[["k_euler_ancestral","Euler Ancestral"],["k_euler","Euler"],["k_dpmpp_2s_ancestral","DPM++ 2S Ancestral"],["k_dpmpp_2m_sde","DPM++ 2M SDE"],["k_dpmpp_2m","DPM++ 2M"],["k_dpmpp_sde","DPM++ SDE"],["ddim_v3","DDIM v3"]];
  const UC_PRESETS=[["none","없음"],["light","약함 (Light)"],["heavy","강함 (Heavy)"]];
  const DEF={model:"nai-diffusion-5-full",effort:"high",v5mUcToNeg:true,inpaintV5:true,streamPreview:true,varietyPlus:false,decrisp:false,ucPreset:"none",qualityToggle:false,qualityPreset:"default",customQuality:"",customUc:"",size:"832x1216",autoSize:true,steps:24,stepsLock:false,scale:5.5,scaleLock:false,sampler:"k_euler_ancestral",seed:"",seedLock:false,noise:"karras",rescale:0};
  const HEAVY_UC_OVERLAP=new Set(["lowres","worst quality","bad quality","very displeasing","artistic error","jpeg artifacts","scan artifacts","chromatic aberration","dithering","halftone","screentone","multiple views","negative space","blank page","logo","too many watermarks","blurry"]);
  function resolveUcPresetNum(model,preset){
    const key=preset==="heavy"||preset==="light"||preset==="none"?preset:"none";
    const m=String(model||"");
    if(/curated/i.test(m))return key==="heavy"?0:key==="light"?1:2;
    return key==="heavy"?0:key==="light"?1:3;
  }
  function stripHeavyUcOverlap(neg){
    if(!neg)return "";
    if(typeof filterPromptTags==="function"){
      return filterPromptTags(neg,tag=>!HEAVY_UC_OVERLAP.has(String(tag||"").trim().toLowerCase().replace(/_/g," ")));
    }
    return String(neg).split(",").map(s=>s.trim()).filter(s=>s&&!HEAVY_UC_OVERLAP.has(s.toLowerCase().replace(/_/g," "))).join(", ");
  }
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const randU32=()=>{const u=new Uint32Array(1);if(typeof crypto!=="undefined"&&crypto.getRandomValues)crypto.getRandomValues(u);else u[0]=(Date.now()^0x5a5a5a5a)>>>0;return u[0];};
  const toast=(m,k)=>{try{window.rdToast&&window.rdToast(m,k);}catch(e){}};

  /* ---------- 키 / 옵션 저장 ---------- */
  const getKey=()=>{try{return localStorage.getItem(KEY_LS)||"";}catch(e){return "";}};
  const clearKeyTestStatus=()=>{const ks=$("mb315-key-status");if(ks){ks.hidden=true;ks.textContent="";delete ks.dataset.state;ks.dispatchEvent(new Event("rd:key-test-reset"));}};
  const SVG_ICO_KEY='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/><path d="M14.5 8.5l2.5 2.5"/></svg>';
  const SVG_ICO_REF='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-4.5 4.5-2.5-2.5L3 19"/></svg>';
  const SVG_ICO_PIN='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>';
  const SVG_ICO_DICE='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/></svg>';
  const SVG_ICO_LOCK='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>';
  const SVG_ICO_UNLOCK='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/></svg>';
  const SVG_ICO_VIBE='<svg class="mb5153-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/></svg>';
  const createLockIconEl=locked=>{
    const ns="http://www.w3.org/2000/svg";
    const s=document.createElementNS(ns,"svg");
    s.setAttribute("class","mb5153-ico");s.setAttribute("viewBox","0 0 24 24");
    s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");
    s.setAttribute("stroke-width","1.9");s.setAttribute("stroke-linecap","round");
    s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");
    const r=document.createElementNS(ns,"rect");
    r.setAttribute("x","5");r.setAttribute("y","11");r.setAttribute("width","14");r.setAttribute("height","9");r.setAttribute("rx","2");
    const p=document.createElementNS(ns,"path");
    p.setAttribute("d",locked?"M8 11V7.5a4 4 0 0 1 8 0V11":"M8 11V7.5a4 4 0 0 1 7.6-1.7");
    s.append(r,p);return s;
  };
  const digitJosa=(v,withB,withoutB)=>{const s=String(v??"").trim();const ch=s.slice(-1);return /[013678]/.test(ch)?withB:withoutB;};
  const setKey=v=>{try{v?localStorage.setItem(KEY_LS,v):localStorage.removeItem(KEY_LS);clearKeyTestStatus();window.rdV30RefreshHome?.();return true;}catch(e){return false;}};
  function getOpts(){let o={};try{o=JSON.parse(localStorage.getItem(OPT_LS)||"{}")||{};}catch(e){}
    return Object.assign({},DEF,o);}
  function saveOpts(o){try{localStorage.setItem(OPT_LS,JSON.stringify(o));}catch(e){if(e&&e.name==="QuotaExceededError")toast("저장 공간이 부족해 옵션을 저장하지 못했어요.","warn");}}
  function ensureAutoSizeDefault(){try{if(localStorage.getItem(AUTOSIZE_DEF_LS)==="1")return;const o=getOpts();if(!o.autoSize){o.autoSize=true;saveOpts(o);}localStorage.setItem(AUTOSIZE_DEF_LS,"1");}catch(e){}}
  function ensureScale7Default(){/* v3.36.0: V5 권장 CFG(5.0~5.5) 보존을 위해 강제 7 승격 중단 */}
  function normalizeAutoTag(raw){
    return String(raw||"")
      .replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/,"")
      .replace(/::$/,"")
      .replace(/[{}\[\]]/g,"")
      .replace(/_/g," ")
      .replace(/\s+/g," ")
      .trim()
      .toLowerCase();
  }
  function collectPositiveTags(text,outSet){
    const s=String(text||"");
    if(!s.trim())return outSet;
    if(window.rdSceneEngine&&typeof window.rdSceneEngine.parseNaiAst==="function"){
      const walk=(nodes,inNeg)=>{
        for(const nd of nodes||[]){
          if(nd.kind==="tag"){
            if(inNeg)continue;
            const n=normalizeAutoTag(nd.norm||nd.core||nd.raw);
            if(n)outSet.add(n);
          }else if(nd.kind==="weight"){
            walk(nd.children,inNeg||nd.weight<0);
          }
        }
      };
      walk(window.rdSceneEngine.parseNaiAst(s),false);
      return outSet;
    }
    for(const part of s.split(",")){
      if(/^\s*-\s*(?:\d+(?:\.\d+)?|\.\d+)::/.test(part))continue;
      const n=normalizeAutoTag(part);
      if(n)outSet.add(n);
    }
    return outSet;
  }
  function collectCodexAutoSignal(override){
    let rawTags=[], actorCount=0;
    if(override&&(Array.isArray(override.codexTags)||typeof override.actorCount==="number")){
      rawTags=Array.isArray(override.codexTags)?override.codexTags:[];
      actorCount=Number(override.actorCount)||0;
    }else if(window.rdMb401Codex&&typeof window.rdMb401Codex.getAutoSizeSignal==="function"){
      try{
        const sig=window.rdMb401Codex.getAutoSizeSignal()||{};
        rawTags=Array.isArray(sig.tags)?sig.tags:[];
        actorCount=Number(sig.actorCount)||0;
      }catch(_){}
    }
    const tagSet=new Set();
    for(const item of rawTags)collectPositiveTags(item,tagSet);
    return {tagSet,actorCount};
  }
  function hasCodexTerm(tagSet,terms){
    for(const term of terms){
      if(tagSet.has(term))return true;
    }
    return false;
  }
  function recommendFromCodexTags(tagSet,actorCount){
    if(!tagSet.size&&actorCount<3)return null;
    const cWide=hasCodexTerm(tagSet,["wide shot","very wide shot","landscape","scenery","panoramic","panorama","establishing shot","distant view","far away"]);
    const cFace=hasCodexTerm(tagSet,["face focus","portrait","headshot","extreme close-up","face close-up"]);
    const cBreast=hasCodexTerm(tagSet,["breast focus"]);
    const cClose=cBreast||hasCodexTerm(tagSet,["close-up","upper body","eye focus","mouth focus"]);
    const cFull=hasCodexTerm(tagSet,["full body","wide full body","head to toe"]);
    const cSide=hasCodexTerm(tagSet,["from side","side view","profile"]);
    let cMulti3=actorCount>=3||hasCodexTerm(tagSet,["multiple girls","multiple boys","group sex","orgy","gangbang","crowd","many people","reverse gangbang","threesome","foursome"]);
    if(!cMulti3){
      for(const t of tagSet){
        if(/^(?:[3-9]|\d{2,})\+?\s*(?:girls|boys|others)$/.test(t)){cMulti3=true;break;}
      }
    }
    const cLying=hasCodexTerm(tagSet,["lying","on back","on stomach","on side","all fours","doggystyle","top-down bottom-up","sprawled","reclining","prone bone","missionary","spooning","sleeping"]);
    const cStanding=hasCodexTerm(tagSet,["standing","cowboy shot","from below","from above","dutch angle"]);

    if(cWide)return {size:"1216x832",label:"가로",reason:"도감 와이드·풍경 구도"};
    if(cMulti3&&!cFace)return {size:"1216x832",label:"가로",reason:"도감 다인원 구도"};
    if(cLying){
      if(cSide||cFull)return {size:"1216x832",label:"가로",reason:cSide?"도감 누운 측면 구도":"도감 누운 전신 구도"};
      if(cFace)return {size:"832x1216",label:"세로",reason:"도감 인물·표정 중심"};
      return {size:"1024x1024",label:"정사각",reason:"도감 누운·밀착 구도"};
    }
    if(cBreast&&!cStanding&&!cFace)return {size:"1024x1024",label:"정사각",reason:"도감 근접 밸런스"};
    if(cSide&&cFull&&!cStanding)return {size:"1216x832",label:"가로",reason:"도감 측면 전신 구도"};
    if(cStanding)return {size:"832x1216",label:"세로",reason:"도감 서 있는 세로 구도"};
    if(cFace||cClose)return {size:"832x1216",label:"세로",reason:"도감 인물 중심 구도"};
    return null;
  }
  function recommendSizeForScene(override=null){
    const count=override&&override.count!==undefined?override.count:(typeof getActiveSingle==="function"?getActiveSingle("group-count"):"");
    const phase=override&&override.phase!==undefined?override.phase:(typeof getActiveSingle==="function"?getActiveSingle("group-scene-phase"):"");
    const pose=override&&override.pose!==undefined?override.pose:(typeof getCurrentPoseObj==="function"?getCurrentPoseObj():null);
    const shot=override&&override.shot!==undefined?override.shot:(typeof getCurrentShot==="function"?getCurrentShot():null);
    const raw=override&&override.shot!==undefined?override.shot:(typeof getRawCurrentShot==="function"?getRawCurrentShot():shot);
    const dist=String(shot?.distTag||raw?.distTag||"").toLowerCase();
    const angle=String(shot?.angleTag||raw?.angleTag||"").toLowerCase();
    const pid=String(pose?.id||"");
    const ptype=String(pose?.type||"");
    const isMulti3=/^1:[3-5]$/.test(count);
    const isWide=/\bwide shot\b/.test(dist);
    const isFull=/\bfull body\b/.test(dist);
    const isUpper=/\bupper body\b/.test(dist);
    const isFace=/\bface focus\b|\bportrait\b/.test(dist)&&Boolean(raw?.isCrop);
    const isBreast=/\bbreast focus\b/.test(dist)&&Boolean(raw?.isCrop);
    const isFullTight=Boolean(shot?.fullTight);
    const isSide=/\bfrom side\b/.test(angle);
    const isTwoWidePose=count==="1:2"&&/^(?:1v2-spitroast|1v2-standing-spitroast|1v2-bed-side|1v2-mating-dp|1v2-wall-dp|1v2-cowgirl-oral|1v2-double-oral|1v2-dp-cowgirl)$/.test(pid);
    const codexSig=collectCodexAutoSignal(override);
    const codexRec=recommendFromCodexTags(codexSig.tagSet,codexSig.actorCount);
    if(isFullTight)return {size:"832x1216",label:"세로",reason:"원근 밀착(하체→얼굴)"};
    if(isWide)return {size:"1216x832",label:"가로",reason:isMulti3?"다인원 와이드 구도":"와이드 전경 구도"};
    if(codexRec&&codexRec.reason==="도감 와이드·풍경 구도")return codexRec;
    if(isMulti3&&!isFace)return {size:"1216x832",label:"가로",reason:"다인원 구도 공간 확보"};
    if(isTwoWidePose&&!isFace)return {size:"1216x832",label:"가로",reason:"1:2 좌우 배치 공간 확보"};
    if(phase==="aftersex"&&isFull)return {size:"1216x832",label:"가로",reason:"사후여운 누운 전신"};
    if(ptype==="standing"||/cowgirl|suspend|lift|wall/.test(pid)){
      if(isSide&&isFull&&/doggy|allfours/.test(pid))return {size:"1216x832",label:"가로",reason:"측면 전신 구도"};
      return {size:"832x1216",label:"세로",reason:ptype==="standing"?"서 있는 세로 구도":"상하 중심 구도"};
    }
    if(ptype==="lying"){
      if(isSide||isFull||/prone|spoon|doggy|press/.test(pid)&&!isUpper&&!isFace&&!isBreast){
        return {size:"1216x832",label:"가로",reason:isSide?"누운 측면 구도":"누운 전신·밀착 구도"};
      }
      if(isFace||isUpper)return {size:"832x1216",label:"세로",reason:"상반신·표정 중심"};
      return {size:"1024x1024",label:"정사각",reason:"누운 반신 밸런스"};
    }
    if(isBreast)return {size:"1024x1024",label:"정사각",reason:"가슴 초근접 밸런스"};
    if(isFace||isUpper)return {size:"832x1216",label:"세로",reason:"상반신·표정 중심"};
    if(codexRec)return codexRec;
    if(count==="1:2"&&!isFull)return {size:"1024x1024",label:"정사각",reason:"1:2 밀착 밸런스"};
    if(isSide&&isFull)return {size:"1216x832",label:"가로",reason:"측면 전신 구도"};
    return {size:"832x1216",label:"세로",reason:"인물 표준 구도"};
  }
  function getAutoSizeInfo(){
    const o=getOpts();
    const rec=recommendSizeForScene();
    const size=o.autoSize?rec.size:o.size;
    const label=size==="1216x832"?"가로":size==="1024x1024"?"정사각":size==="832x1216"?"세로":size.replace("x","×");
    return {auto:Boolean(o.autoSize),size,label,reason:rec.reason,recommended:rec};
  }
  let _lastAutoRatioLabel="", _autoBooted=false;
  function syncAutoSize(force=false){
    const o=getOpts();
    if(!force&&!o.autoSize)return getAutoSizeInfo();
    const rec=recommendSizeForScene();
    const prevSize=o.size;
    const prevLabel=prevSize==="1216x832"?"가로":prevSize==="1024x1024"?"정사각":prevSize==="832x1216"?"세로":prevSize.replace("x","×");
    const szInput=$("rd-nai-size");
    if(szInput&&szInput.value!==rec.size){szInput.value=rec.size;paintSizes();}
    if(o.size!==rec.size){o.size=rec.size;saveOpts(o);}
    if(_autoBooted&&_lastAutoRatioLabel&&_lastAutoRatioLabel!==rec.label&&prevLabel!==rec.label){
      toast("자동 비율 전환 · "+prevLabel+" → "+rec.label+" ("+rec.reason+")");
    }
    _lastAutoRatioLabel=rec.label;_autoBooted=true;
    if($("rd-nai-modal"))refreshSettings();
    window.rdFlowSyncStudioBadges?.();
    return {auto:true,size:rec.size,label:rec.label,reason:rec.reason,recommended:rec};
  }

  /* ---------- 현재 프롬프트 읽기 (읽기 전용) ---------- */
  function readPrompt(includeBuilderGrid=false,readOnly=false){
    let slots=[];try{slots=(typeof copySlots!=="undefined"&&Array.isArray(copySlots))?copySlots:[];}catch(e){}
    if(!slots.length)return null;
    const main=slots.find(s=>s.name==="메인")||slots[0];
    let neg="";try{neg=typeof getEffectiveMainUC==="function"?String((readOnly?poseShotABText("UC",negativeText()):getEffectiveMainUC())||""):"";}catch(e){}
    const charSlots=slots.filter(s=>s!==main&&s.name!=="UC");
    const boxes=[...document.querySelectorAll("#output-blocks .output-box")];
    const chars=charSlots.map(s=>{
      const index=s.name==="여"?1:/^남[1-5]$/.test(s.name)?Number(s.name.slice(1))+1:0;
      const box=boxes.find(b=>index&&new RegExp("^\\[Character "+index+"(?: |\\()", "i").test(b.querySelector(".output-title")?.textContent||""));
      const badge=box?.querySelector(".coord-badge")?.textContent||"";
      return {text:String(s.text||""),uc:String(s.charUC||""),cell:builderPromptCell(badge,includeBuilderGrid)};
    });
    const res={pos:String(main.text||""),neg,chars};
    return window.rdMb401Codex?.applyCastOverlay?window.rdMb401Codex.applyCastOverlay(res,{includeBuilderGrid}):res;
  }

  /* v2.7 request-local editor; never writes to builder state or storage. */
  function studioNode(tag,text,cls){
    const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;
  }
  function studioField(host,label,value,kind){
    const wrap=studioNode("label",undefined,"rd-v27-field");
    wrap.append(studioNode("span",label));
    const n=studioNode("textarea");n.rows=kind==="main"?4:3;n.value=String(value??"");
    wrap.append(n);host.append(wrap);return n;
  }
  function studioCellLabel(c){
    if(!c)return "";const v=[0.1,0.3,0.5,0.7,0.9];
    const x=v.findIndex(n=>Math.abs(n-c.x)<1e-6),y=v.findIndex(n=>Math.abs(n-c.y)<1e-6);
    if(x>=0&&y>=0)return "ABCDE"[x]+(y+1);
    return (Number.isFinite(c.x)&&Number.isFinite(c.y))?(c.x.toFixed(2)+","+c.y.toFixed(2)):"";
  }
  function studioCellValue(v){
    if(/^[A-E][1-5]$/.test(v))return {x:(2*"ABCDE".indexOf(v[0])+1)/10,y:(2*(Number(v[1])-1)+1)/10};
    const m=/^(\d(?:\.\d+)?),(\d(?:\.\d+)?)$/.exec(String(v||"").trim());
    if(!m)return null;
    const x=Number(m[1]),y=Number(m[2]);
    return (Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=1&&y>=0&&y<=1)?{x,y}:null;
  }
  let studioFields=null, studioMode="builder";
  function selectStudioMode(mode){
    studioMode=mode;
    if(mode==="manual"&&!studioFields)resetStudioFields();
    const host=$("rd-v27-prompts");
    if(host)host.hidden=mode!=="manual";
    for(const b of document.querySelectorAll("#r25-source button"))b.setAttribute("aria-pressed",String(b.dataset.source===mode));
    updateCost();poseShotAB.refresh();if(typeof paintCoordPad==="function")paintCoordPad();
  }
  function buildSourceSwitch(){
    if($("r25-source"))return;
    const row=studioNode("div",undefined,"r25-tabs r25-source");row.id="r25-source";
    for(const [key,label] of [["builder","빌더 연동"],["manual","직접 입력"]]){
      const b=studioNode("button",label);b.type="button";b.dataset.source=key;
      b.addEventListener("click",()=>selectStudioMode(key));row.append(b);
    }
    $("rd-nai-form").prepend(row);selectStudioMode(studioMode);
  }
  function resetStudioFields(source=null){
    const form=$("rd-nai-form");if(!form)return;
    let host=$("rd-v27-prompts");if(!host){host=studioNode("section",undefined,"rd-st-sec rd-v27-prompts");host.id="rd-v27-prompts";form.prepend(host);}
    host.replaceChildren();
    const p=source?.chars?source:(readPrompt(true)||{pos:"",neg:"",chars:[]});
    const title=studioNode("div",undefined,"rd-v27-prompt-head");
    title.append(studioNode("b","메인 프롬프트"));
    const reset=studioNode("button","빌더 값으로 초기화","rd-nai-btn ghost");reset.type="button";reset.addEventListener("click",resetStudioFields);title.append(reset);host.append(title);
    const main=studioField(host,"긍정 프롬프트",p.pos,"main"),neg=studioField(host,"부정 프롬프트 (UC)",p.neg,"main");
    const n=p.chars.length;
    const chars=[];
    for(let i=0;i<n;i++){
      const c=p.chars[i]||{text:"",uc:"",cell:null};
      const card=studioNode("section",undefined,"rd-v27-char-prompt");card.append(studioNode("b","캐릭터 "+(i+1)));host.append(card);
      const text=studioField(card,"긍정 프롬프트",c.text),uc=studioField(card,"부정 프롬프트 (UC)",c.uc);
      const lab=studioNode("label",undefined,"rd-v27-field"),select=studioNode("select");lab.append(studioNode("span","위치"));
      const auto=studioNode("option","AI's choice");auto.value="";select.append(auto);
      for(const x of "ABCDE")for(let y=1;y<=5;y++){const op=studioNode("option",x+y);op.value=x+y;select.append(op);}
      const lbl=studioCellLabel(c.cell);
      if(lbl&&!/^[A-E][1-5]$/.test(lbl)){const cont=studioNode("option",lbl+" (연속)");cont.value=lbl;select.append(cont);}
      select.value=lbl;lab.append(select);card.append(lab);chars.push({text,uc,select});
    }
    if(n)host.append(studioNode("p","좌표는 모든 활성 캐릭터를 수동 지정하거나 모두 AI's choice로 지정하세요. 빈 긍정 칸은 요청에서 제외됩니다.","rd-nai-note"));
    studioFields={main,neg,chars};
  }
  function readStudioPrompt(){
    if(!studioFields||!studioFields.main.isConnected)resetStudioFields();
    if(!studioFields)return null;
    const chars=studioFields.chars.map(c=>({text:c.text.value,uc:c.uc.value,cell:studioCellValue(c.select.value)})).filter(c=>c.text.trim()!=="");
    if(chars.some(c=>c.cell)&&chars.some(c=>!c.cell))throw new Error("캐릭터 위치를 모두 수동 또는 모두 AI's choice로 맞춰 주세요.");
    return {pos:studioFields.main.value,neg:studioFields.neg.value,chars,studio:true};
  }
  function freezeGenerationMeta(body,builderState,source){
    const parameters=Object.fromEntries(Object.entries(body.parameters).filter(([key])=>!key.startsWith("director_reference_")&&key!=="reference_image_multiple"));
    return structuredClone({body:{...body,parameters},builderState,source});
  }
  function sentPromptMeta(body){
    const p=body.parameters.v4_prompt,n=body.parameters.v4_negative_prompt;
    return {prompt:p.caption.base_caption,uc:n.caption.base_caption,useCoords:p.use_coords,
      chars:p.caption.char_captions.map((c,i)=>({prompt:c.char_caption,uc:n.caption.char_captions[i].char_caption,cell:p.use_coords?{...c.centers[0]}:null}))};
  }
  function galleryPromptSections(meta){
    const m=meta||{};const rows=[];
    if(typeof m.prompt==="string")rows.push(["메인 프롬프트",m.prompt]);
    if(typeof m.uc==="string")rows.push(["메인 UC",m.uc]);
    for(const [i,c] of (Array.isArray(m.chars)?m.chars:[]).entries()){
      if(!c||typeof c!=="object")continue;
      rows.push(["캐릭터 "+(i+1)+" 긍정",String(c.prompt??"")],["캐릭터 "+(i+1)+" UC",String(c.uc??"")]);
      if(Object.hasOwn(c,"cell"))rows.push(["캐릭터 "+(i+1)+" 위치",studioCellLabel(c.cell)||"AI's choice"]);
    }return rows;
  }
  function paintGalleryPrompt(meta){
    const host=$("rd-gv-ptext");if(!host)return;host.replaceChildren();
    const rows=galleryPromptSections(meta);
    if(!rows.length)host.append(studioNode("p","이 이미지에는 저장된 프롬프트 정보가 없습니다."));
    for(const [label,value] of rows)host.append(studioNode("b",label),studioNode("p",value));
    $("rd-gv-cprompt").disabled=!rows.some(([,value])=>value!=="");
  }
  function copyGalleryPrompt(meta){
    const rows=galleryPromptSections(meta);if(rows.length)copyText(rows.map(([label,value])=>"["+label+"]\n"+value).join("\n\n"),"프롬프트");
  }


  /* ---------- v3.38.0: MsgPack 스트리밍 디코더 · V5 정밀/의상 레퍼런스 · 2D 연속 좌표 패드 ---------- */
  let preciseRefs=[], preciseRefSeq=1, vibeRefs=[];
  const customCoords=new Map();
  let streamPrevUrl=null;
  const REF_TYPES=[["character","캐릭터 (character)"],["style","화풍 (style)"],["character&style","캐릭터+화풍"],["costume","의상 (costume · V5)"]];

  function clearStreamPreview(){
    if(streamPrevUrl){try{URL.revokeObjectURL(streamPrevUrl);}catch(_){}streamPrevUrl=null;}
    const st=$("rd-nai-stage");
    if(st){st.classList.remove("has-stream");const w=st.querySelector(".mb338-stream-wrap");if(w)w.remove();}
  }
  function showStreamPreview(imgBytes,stepIx){
    const st=$("rd-nai-stage");if(!st||!imgBytes||!imgBytes.length)return;
    const isJpeg=imgBytes.length>=2&&imgBytes[0]===0xFF&&imgBytes[1]===0xD8;
    const nextUrl=URL.createObjectURL(new Blob([imgBytes],{type:isJpeg?"image/jpeg":"image/png"}));
    if(streamPrevUrl){try{URL.revokeObjectURL(streamPrevUrl);}catch(_){}}
    streamPrevUrl=nextUrl;
    st.classList.add("has-stream");
    let wrap=st.querySelector(".mb338-stream-wrap");
    if(!wrap){
      wrap=studioNode("div",undefined,"mb338-stream-wrap");
      const im=document.createElement("img");im.className="mb338-stream-prev";im.alt="생성 중 실시간 프리뷰";
      const pill=studioNode("span","실시간 프리뷰","mb338-stream-pill");
      wrap.append(im,pill);
      st.prepend(wrap);
    }
    const im=wrap.querySelector(".mb338-stream-prev");if(im)im.src=nextUrl;
    const pill=wrap.querySelector(".mb338-stream-pill");
    if(pill)pill.textContent=Number.isFinite(stepIx)?("실시간 프리뷰 · Step "+(stepIx+1)):"실시간 프리뷰";
  }

  function decodeMsgpack(u8){
    const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
    const td=new TextDecoder();
    let off=0;
    const need=n=>{if(off+n>u8.length)throw new Error("MsgPack truncated");};
    function read(){
      need(1);const b=u8[off++];
      if(b<=0x7f)return b;
      if(b>=0xe0)return b-256;
      if((b&0xf0)===0x80)return readMap(b&0x0f);
      if((b&0xf0)===0x90)return readArr(b&0x0f);
      if((b&0xe0)===0xa0)return readStr(b&0x1f);
      switch(b){
        case 0xc0:return null;
        case 0xc2:return false;
        case 0xc3:return true;
        case 0xc4:{need(1);const n=u8[off++];return readBin(n);}
        case 0xc5:{need(2);const n=dv.getUint16(off,false);off+=2;return readBin(n);}
        case 0xc6:{need(4);const n=dv.getUint32(off,false);off+=4;return readBin(n);}
        case 0xc7:{need(1);const n=u8[off++];need(1+n);off+=1+n;return null;}
        case 0xc8:{need(2);const n=dv.getUint16(off,false);off+=2;need(1+n);off+=1+n;return null;}
        case 0xc9:{need(4);const n=dv.getUint32(off,false);off+=4;need(1+n);off+=1+n;return null;}
        case 0xca:{need(4);const v=dv.getFloat32(off,false);off+=4;return v;}
        case 0xcb:{need(8);const v=dv.getFloat64(off,false);off+=8;return v;}
        case 0xcc:{need(1);return u8[off++];}
        case 0xcd:{need(2);const v=dv.getUint16(off,false);off+=2;return v;}
        case 0xce:{need(4);const v=dv.getUint32(off,false);off+=4;return v;}
        case 0xcf:{need(8);const hi=dv.getUint32(off,false),lo=dv.getUint32(off+4,false);off+=8;return hi*4294967296+lo;}
        case 0xd0:{need(1);const v=dv.getInt8(off);off+=1;return v;}
        case 0xd1:{need(2);const v=dv.getInt16(off,false);off+=2;return v;}
        case 0xd2:{need(4);const v=dv.getInt32(off,false);off+=4;return v;}
        case 0xd3:{need(8);const hi=dv.getInt32(off,false),lo=dv.getUint32(off+4,false);off+=8;return hi*4294967296+lo;}
        case 0xd4:{need(2);off+=2;return null;}
        case 0xd5:{need(3);off+=3;return null;}
        case 0xd6:{need(5);off+=5;return null;}
        case 0xd7:{need(9);off+=9;return null;}
        case 0xd8:{need(17);off+=17;return null;}
        case 0xd9:{need(1);return readStr(u8[off++]);}
        case 0xda:{need(2);const n=dv.getUint16(off,false);off+=2;return readStr(n);}
        case 0xdb:{need(4);const n=dv.getUint32(off,false);off+=4;return readStr(n);}
        case 0xdc:{need(2);const n=dv.getUint16(off,false);off+=2;return readArr(n);}
        case 0xdd:{need(4);const n=dv.getUint32(off,false);off+=4;return readArr(n);}
        case 0xde:{need(2);const n=dv.getUint16(off,false);off+=2;return readMap(n);}
        case 0xdf:{need(4);const n=dv.getUint32(off,false);off+=4;return readMap(n);}
        default:throw new Error("Unsupported MsgPack byte 0x"+b.toString(16));
      }
    }
    function readBin(n){need(n);const out=u8.slice(off,off+n);off+=n;return out;}
    function readStr(n){need(n);const out=td.decode(u8.subarray(off,off+n));off+=n;return out;}
    function readArr(n){const a=new Array(n);for(let i=0;i<n;i++)a[i]=read();return a;}
    function readMap(n){const o={};for(let i=0;i<n;i++){const k=read();o[k]=read();}return o;}
    return read();
  }
  function b64ToU8(b64){
    const raw=String(b64||"").replace(/^data:[^;]+;base64,/,"");
    const bin=atob(raw);const out=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
    return out;
  }
  function toImageBytes(val){
    if(val instanceof Uint8Array&&val.length)return val;
    if(typeof val==="string"&&val.length>16){try{return b64ToU8(val);}catch(_){}}
    return null;
  }
  async function readStreamResponse(res,onPreview){
    const ct=String(res.headers?.get?.("content-type")||"").toLowerCase();
    if(!res.body||typeof res.body.getReader!=="function"){
      const buf=await res.arrayBuffer();
      return unzipFirstImage(buf);
    }
    const reader=res.body.getReader();
    let mode=ct.includes("text/event-stream")?"sse":"auto";
    let chunks=[],total=0,buf=new Uint8Array(0),pending=[],pendingLen=0;
    let finalBytes=null,streamErr="",sseText="";
    const td=new TextDecoder();
    const flushPending=()=>{
      if(!pendingLen)return;
      const c=new Uint8Array(buf.length+pendingLen);
      c.set(buf,0);let off=buf.length;
      for(const p of pending){c.set(p,off);off+=p.length;}
      buf=c;pending=[];pendingLen=0;
    };
    const handleStreamObj=(obj)=>{
      if(!obj||typeof obj!=="object")return;
      const evType=String(obj.event_type||"").toLowerCase();
      if(evType==="error"||obj.error){
        const msg=String(obj.message||obj.error||"스트리밍 생성 중 서버 오류가 발생했어요.");
        streamErr=msg;
        return;
      }
      const img=toImageBytes(obj.image);
      if(img){
        if(evType==="final")finalBytes=img;
        else if(typeof onPreview==="function")onPreview(img,obj.step_ix!=null&&Number.isFinite(Number(obj.step_ix))?Number(obj.step_ix):NaN);
      }
    };
    const peekFrameLen=()=>{
      const avail=buf.length+pendingLen;
      if(avail<4)return -1;
      let b0,b1,b2,b3;
      if(buf.length>=4){b0=buf[0];b1=buf[1];b2=buf[2];b3=buf[3];}
      else{
        const h=new Uint8Array(4);let k=0;
        for(let i=0;i<buf.length&&k<4;i++)h[k++]=buf[i];
        for(let c=0;c<pending.length&&k<4;c++){
          const arr=pending[c];
          for(let i=0;i<arr.length&&k<4;i++)h[k++]=arr[i];
        }
        b0=h[0];b1=h[1];b2=h[2];b3=h[3];
      }
      return (((b0<<24)|(b1<<16)|(b2<<8)|b3)>>>0);
    };
    const consumeMsgpack=()=>{
      const need=peekFrameLen();
      if(need<=0||need>64*1024*1024)return;
      if((buf.length+pendingLen)<4+need)return;
      flushPending();
      let off=0;
      while(buf.length-off>=4){
        const dv=new DataView(buf.buffer,buf.byteOffset+off,buf.length-off);
        const len=dv.getUint32(0,false);
        if(len===0||len>64*1024*1024)break;
        if(buf.length-off<4+len)break;
        const frame=buf.subarray(off+4,off+4+len);
        off+=4+len;
        let obj=null;
        try{obj=decodeMsgpack(frame);}catch(_){}
        handleStreamObj(obj);
      }
      if(off>0)buf=off>=buf.length?new Uint8Array(0):buf.slice(off);
    };
    const parseSSEBlock=(blk)=>{
      const dataLines=blk.split(/\r?\n/).filter(l=>l.startsWith("data:")).map(l=>l.slice(5).trim());
      if(!dataLines.length)return;
      try{handleStreamObj(JSON.parse(dataLines.join("")));}catch(_){}
    };
    const consumeSSE=(chunk,flush=false)=>{
      if(chunk&&chunk.length)sseText+=td.decode(chunk,{stream:!flush});
      else if(flush)sseText+=td.decode();
      const parts=sseText.split(/\r?\n\r?\n/);
      sseText=flush?"":(parts.pop()||"");
      for(const blk of parts){if(blk.trim())parseSSEBlock(blk);}
    };
    try{
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        if(!value||!value.length)continue;
        if(mode==="raw"){chunks.push(value);total+=value.length;continue;}
        if(mode==="sse"){consumeSSE(value,false);continue;}
        pending.push(value);pendingLen+=value.length;
        if(mode==="auto"&&(buf.length+pendingLen)>=4){
          flushPending();
          const b0=buf[0],b1=buf[1],b2=buf[2],b3=buf[3];
          const isPng=b0===0x89&&b1===0x50&&b2===0x4E&&b3===0x47;
          const isZip=b0===0x50&&b1===0x4B&&b2===0x03&&b3===0x04;
          const headTxt=td.decode(buf.subarray(0,Math.min(16,buf.length)));
          if(isPng||isZip){mode="raw";chunks.push(buf);total=buf.length;buf=new Uint8Array(0);continue;}
          if(/^(event:|data:)/i.test(headTxt)){mode="sse";const tmp=buf;buf=new Uint8Array(0);consumeSSE(tmp,false);continue;}
          if(buf.length<6&&/^(e|ev|eve|even|event|d|da|dat|data)$/i.test(headTxt))continue;
          mode="msgpack";
        }
        if(mode==="msgpack"&&(buf.length+pendingLen)>=4)consumeMsgpack();
      }
    }finally{try{reader.releaseLock();}catch(_){}}
    if(mode==="raw"){
      const all=new Uint8Array(total);let p=0;for(const c of chunks){all.set(c,p);p+=c.length;}
      return unzipFirstImage(all.buffer);
    }
    if(mode==="sse")consumeSSE(null,true);
    if(mode==="msgpack"&&(buf.length+pendingLen)>=4)consumeMsgpack();
    if(finalBytes)return {name:"image.png",data:finalBytes};
    if(streamErr){const se=new Error(streamErr);se._isStreamErr=true;throw se;}
    throw new Error("스트리밍 응답에서 최종 이미지를 받지 못했어요.");
  }

  async function encodeRefImageTo1MP(blob){
    const url=URL.createObjectURL(blob);
    try{
      const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error("이미지를 읽지 못했어요."));im.src=url;});
      const w=img.naturalWidth||img.width||1024,h=img.naturalHeight||img.height||1024;
      let bw=1472,bh=1472;
      if(h>w*1.15){bw=1024;bh=1536;}else if(w>h*1.15){bw=1536;bh=1024;}
      const cv=document.createElement("canvas");cv.width=bw;cv.height=bh;
      const ctx=cv.getContext("2d");
      ctx.fillStyle="#000000";ctx.fillRect(0,0,bw,bh);
      const sc=Math.min(bw/w,bh/h);
      const dw=Math.round(w*sc),dh=Math.round(h*sc);
      ctx.drawImage(img,Math.round((bw-dw)/2),Math.round((bh-dh)/2),dw,dh);
      const dataUrl=cv.toDataURL("image/png");
      const b64=dataUrl.replace(/^data:image\/png;base64,/,"");
      const thumbCv=document.createElement("canvas");thumbCv.width=96;thumbCv.height=96;
      const tctx=thumbCv.getContext("2d");tctx.fillStyle="#0b0d16";tctx.fillRect(0,0,96,96);
      const tsc=Math.min(96/w,96/h);tctx.drawImage(img,(96-w*tsc)/2,(96-h*tsc)/2,w*tsc,h*tsc);
      const thumbBlob=await new Promise(r=>thumbCv.toBlob(r,"image/jpeg",0.82));
      const thumbUrl=thumbBlob?URL.createObjectURL(thumbBlob):dataUrl;
      const thumbDataUrl=thumbCv.toDataURL("image/jpeg",0.8);
      return {b64,w:bw,h:bh,thumbUrl,thumbDataUrl};
    }finally{URL.revokeObjectURL(url);}
  }
  function addPreciseRefItem(item){
    if(preciseRefs.length>=3){toast("레퍼런스는 최대 3장까지 추가할 수 있어요","warn");return false;}
    const validType=REF_TYPES.some(t=>t[0]===item.type)?item.type:"character";
    const rawStr=Number(item.strength);const ref={id:"ref_"+(preciseRefSeq++),sourceKey:String(item.sourceKey||""),b64:String(item.b64||""),thumbUrl:String(item.thumbUrl||""),type:validType,strength:Math.max(0.1,Math.min(5,Number.isFinite(rawStr)?rawStr:1.0)),fidelity:Math.max(0,Math.min(1,Number(item.fidelity??1))),label:String(item.label||"레퍼런스")};
    if(!ref.b64)return false;
    preciseRefs.push(ref);
    paintPreciseRefs();refreshSettings();window.dispatchEvent(new CustomEvent("rd-nai-ref-change"));
    return true;
  }
  function equipNamedRef(sourceKey,item){
    const k=String(sourceKey||"");if(!k||!item?.b64)return false;
    const idx=preciseRefs.findIndex(r=>r.sourceKey===k);
    if(idx>=0){
      const old=preciseRefs[idx];
      if(old.thumbUrl&&old.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(old.thumbUrl);}catch(_){}}
      preciseRefs.splice(idx,1);
    }
    return addPreciseRefItem({...item,sourceKey:k});
  }
  function unequipNamedRef(sourceKey){
    const k=String(sourceKey||"");if(!k)return false;
    const before=preciseRefs.length;
    preciseRefs=preciseRefs.filter(r=>{
      if(r.sourceKey!==k)return true;
      if(r.thumbUrl&&r.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(r.thumbUrl);}catch(_){}}
      return false;
    });
    if(preciseRefs.length!==before){paintPreciseRefs();refreshSettings();window.dispatchEvent(new CustomEvent("rd-nai-ref-change"));return true;}
    return false;
  }
  function hasNamedRef(sourceKey){return preciseRefs.some(r=>r.sourceKey===String(sourceKey||""));}
  function clearPreciseRefs(){
    for(const r of preciseRefs){if(r.thumbUrl&&r.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(r.thumbUrl);}catch(_){}}}
    preciseRefs=[];
    paintPreciseRefs();refreshSettings();window.dispatchEvent(new CustomEvent("rd-nai-ref-change"));
  }
  function paintPreciseRefs(){
    const list=$("mb338-ref-list"),sum=$("mb338-ref-sum"),curBtn=$("mb338-ref-cur-btn"),fileBtn=$("mb338-ref-file-btn"),note=$("mb338-ref-note");
    if(sum)sum.textContent=preciseRefs.length+"/3"+(preciseRefs.length?" (+"+(preciseRefs.length*5)+" Anlas)":"");
    try{
      let refWarn=$("mb52034-ref-warn");
      const genBtn=$("mb334-gen-btn")||document.querySelector("#rd-v30-studio .mb334-studio-actions");
      if(preciseRefs.length>0&&genBtn&&genBtn.parentElement){
        if(!refWarn){
          refWarn=document.createElement("div");
          refWarn.id="mb52034-ref-warn";
          refWarn.setAttribute("data-rd-ephemeral","");
          refWarn.className="mb52034-ref-warn";
          const txt=document.createElement("span");txt.className="mb52034-ref-warn-txt";
          const clr=document.createElement("button");clr.type="button";clr.className="mb52034-ref-warn-btn";clr.textContent="레퍼런스 해제";
          clr.addEventListener("click",()=>{clearPreciseRefs();toast("정밀 레퍼런스를 모두 해제했어요","ok");});
          refWarn.append(txt,clr);
          genBtn.parentElement.insertBefore(refWarn,genBtn);
        }
        const tEl=refWarn.querySelector(".mb52034-ref-warn-txt");
        if(tEl)tEl.textContent="정밀 레퍼런스 "+preciseRefs.length+"장 활성 · +"+(preciseRefs.length*5)+" Anlas 과금";
        refWarn.hidden=false;
      }else if(refWarn){
        refWarn.hidden=true;
      }
    }catch(_){}
    if(curBtn)curBtn.disabled=!curBlob||preciseRefs.length>=3;
    if(fileBtn)fileBtn.disabled=preciseRefs.length>=3;
    const o=$("rd-nai-steps")?readForm():getOpts();
    const isV5M=/^nai-diffusion-5-full/i.test(String(o.model||""))&&o.effort==="medium";
    if(note){
      note.textContent=preciseRefs.length&&isV5M
        ?"V5M 모드는 레퍼런스 미지원 → 생성 시 V5 High로 자동 전환돼요 (+5 Anlas/장 · 인페인트 제외)"
        :"장당 +5 Anlas · 캐릭터/화풍/의상(V5) 정밀 유지 (인페인트에는 자동 제외)";
    }
    if(!list)return;
    list.replaceChildren();
    if(!preciseRefs.length){
      const empty=studioNode("p","추가된 레퍼런스가 없어요. 파일 업로드나 현재 생성 그림으로 바로 추가해 보세요.","rd-nai-note");
      list.append(empty);return;
    }
    for(const ref of preciseRefs){
      const card=studioNode("div",undefined,"mb338-ref-card");card.dataset.refId=ref.id;
      const thumb=document.createElement("img");thumb.className="mb338-ref-thumb";thumb.alt=ref.label;if(ref.thumbUrl)thumb.src=ref.thumbUrl;
      const body=studioNode("div",undefined,"mb338-ref-body");
      const top=studioNode("div",undefined,"mb338-ref-top");
      const sel=document.createElement("select");sel.className="mb338-ref-type";sel.setAttribute("aria-label","레퍼런스 유형");
      for(const [val,lbl] of REF_TYPES){const op=document.createElement("option");op.value=val;op.textContent=lbl;if(val===ref.type)op.selected=true;sel.append(op);}
      sel.addEventListener("change",()=>{ref.type=sel.value;});
      const del=studioNode("button","삭제","mb338-ref-del");del.type="button";del.setAttribute("aria-label","레퍼런스 삭제");
      del.addEventListener("click",()=>{
        if(ref.thumbUrl&&ref.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(ref.thumbUrl);}catch(_){}}
        preciseRefs=preciseRefs.filter(x=>x.id!==ref.id);
        paintPreciseRefs();refreshSettings();window.dispatchEvent(new CustomEvent("rd-nai-ref-change"));
      });
      top.append(sel,del);
      const strRow=studioNode("div",undefined,"mb338-ref-str");
      const isV5Model=/^nai-diffusion-5/i.test(String(o.model||""));
      const strPresets=isV5Model?[[0.5,"약 0.5"],[1.0,"중 1.0"],[2.0,"강 2.0"]]:[[0.4,"약 0.4"],[0.7,"중 0.7"],[1.0,"강 1.0"]];
      const effStr=isV5Model?ref.strength:Math.min(1,ref.strength);
      for(const [sv,sl] of strPresets){
        const b=studioNode("button",sl,"mb338-str-btn");b.type="button";
        b.setAttribute("aria-pressed",String(Math.abs(effStr-sv)<0.05));
        b.addEventListener("click",()=>{ref.strength=sv;paintPreciseRefs();});
        strRow.append(b);
      }
      body.append(top,strRow);
      card.append(thumb,body);
      list.append(card);
    }
  }

  function clampCoord(v){const n=Number(v);return Math.round(Math.max(0.05,Math.min(0.95,Number.isFinite(n)?n:0.5))*100)/100;}
  function defaultCharCenter(idx,total,model){
    const n=Math.max(1,Math.floor(Number(total)||1));
    const i=Math.max(0,Math.floor(Number(idx)||0));
    if(typeof window!=="undefined"&&window.rdSceneEngine?.computeAutoCoords){
      const pts=window.rdSceneEngine.computeAutoCoords(n,model||"nai-diffusion-5-full");
      if(pts[i])return pts[i];
    }
    if(n<=1)return {x:0.5,y:0.5};
    if(n===2)return {x:i===0?0.3:0.7,y:0.5};
    if(n===3)return {x:[0.2,0.5,0.8][i]??0.5,y:0.5};
    const topN=Math.ceil(n/2),botN=n-topN;
    const isTop=i<topN;
    const rowN=isTop?topN:botN,col=isTop?i:(i-topN);
    const x=rowN<=1?0.5:Math.round((0.2+(0.6*col)/(rowN-1))*100)/100;
    return {x,y:isTop?0.35:0.65};
  }
  function snapV45Grid(pt){
    if(!pt)return pt;
    const snap=v=>Math.round((Math.min(4,Math.max(0,Math.floor(Number(v)*5)))*0.2+0.1)*100)/100;
    return {x:snap(pt.x),y:snap(pt.y)};
  }
  const COORD_GRID=[0.1,0.3,0.5,0.7,0.9];
  const COORD_COLS="ABCDE";
  let coordPadMode="grid";
  function snapIdx5(v){return Math.min(4,Math.max(0,Math.floor(Number(v)*5)));}
  function cellOfPt(pt){
    const cx=snapIdx5(pt?.x??0.5),cy=snapIdx5(pt?.y??0.5);
    return {cx,cy,code:COORD_COLS[cx]+(cy+1),x:COORD_GRID[cx],y:COORD_GRID[cy]};
  }
  function setCustomCoord(idx,x,y){
    const i=Math.max(0,Math.floor(Number(idx)||0));
    customCoords.set(i,{x:clampCoord(x),y:clampCoord(y)});
    paintCoordPad();
    window.rdSyncCoordBadges?.();
  }
  function clearCustomCoords(){
    customCoords.clear();
    paintCoordPad();
    window.rdSyncCoordBadges?.();
  }
  function getActiveCharLabels(){
    let p=null;
    try{p=studioMode==="manual"?readStudioPrompt():readPrompt(true,true);}catch(_){p=null;}
    const chars=(p&&Array.isArray(p.chars))?p.chars:[];
    let castList=[];
    try{
      const st=window.rdMb401Codex?.getCastState?.();
      if(Array.isArray(st?.chars))castList=st.chars;
    }catch(_){}
    return chars.map((c,i)=>{
      const rawName=String(castList[i]?.koName||castList[i]?.name||castList[i]?.label||"").trim();
      const shortName=rawName?rawName.slice(0,4):"";
      const label="C"+(i+1);
      return {idx:i,cell:c.cell,label,shortName,display:shortName?(label+" "+shortName):label};
    });
  }
  function paintCoordPad(){
    const pad=$("mb338-coord-pad"),sum=$("mb338-coord-sum"),readout=$("mb338-coord-readout"),resetBtn=$("mb338-coord-reset");
    const chars=getActiveCharLabels();
    for(const k of [...customCoords.keys()]){if(k<0||k>=chars.length)customCoords.delete(k);}
    const activeCnt=chars.length?customCoords.size:0;
    const hasBuilderGrid=chars.length>0&&chars.every(c=>Boolean(c.cell));
    if(sum)sum.textContent=activeCnt?("커스텀 "+activeCnt+"명"):(hasBuilderGrid?("빌더 배치 "+chars.length+"명"):"AI 자동");
    if(resetBtn)resetBtn.disabled=activeCnt===0;
    if(!pad)return;
    pad.replaceChildren();
    pad.classList.toggle("mb52113-grid-host",coordPadMode==="grid");
    pad.classList.toggle("mb52113-free-host",coordPadMode==="free");
    if(!chars.length){
      if(readout)readout.textContent="캐릭터 없음";
      pad.append(studioNode("span","캐릭터를 1명 이상 선택하면 좌표를 배치할 수 있어요.","mb338-coord-empty"));
      return;
    }
    const curPts=chars.map(ch=>customCoords.get(ch.idx)||ch.cell||defaultCharCenter(ch.idx,chars.length));
    const parts=chars.map((ch,i)=>{
      const pt=curPts[i],ov=customCoords.has(ch.idx);
      const cellStr=coordPadMode==="grid"?cellOfPt(pt).code:("("+pt.x.toFixed(2)+", "+pt.y.toFixed(2)+")");
      return ch.label+":"+cellStr+(ov?"*":"");
    });
    if(readout)readout.textContent=parts.join(" · ");

    /* 상단 바: 캐릭터 색상 범례(선택 탭 없음) + 모드 전환(자유/5x5) + AI 자동 */
    const topBar=studioNode("div",undefined,"mb52113-coord-top");
    const legendWrap=studioNode("div",undefined,"mb52113-char-legend");
    chars.forEach((ch,i)=>{
      const item=studioNode("span",undefined,"mb52113-legend-item mb52113-c"+((i%6)+1));
      const dot=studioNode("span",undefined,"mb52113-cdot");
      const cellCode=cellOfPt(curPts[i]).code;
      item.append(dot,document.createTextNode(ch.display+" "+cellCode));
      legendWrap.append(item);
    });
    const actWrap=studioNode("div",undefined,"mb52113-coord-acts");
    const modeBtn=studioNode("button",coordPadMode==="grid"?"자유":"5×5 셀","mb52113-act-chip"+(coordPadMode==="free"?" is-on":""));
    modeBtn.type="button";
    modeBtn.setAttribute("aria-pressed",String(coordPadMode==="free"));
    modeBtn.addEventListener("click",()=>{
      coordPadMode=coordPadMode==="grid"?"free":"grid";
      paintCoordPad();
    });
    const rstChip=studioNode("button","AI 자동","mb52113-act-chip");
    rstChip.type="button";
    rstChip.disabled=activeCnt===0;
    rstChip.addEventListener("click",()=>{clearCustomCoords();toast("AI 자동 배치로 초기화했어요","ok");});
    actWrap.append(modeBtn,rstChip);
    topBar.append(legendWrap,actWrap);
    pad.append(topBar);

    const hint=studioNode("p",coordPadMode==="grid"
      ?"캐릭터 칸을 드래그해 원하는 칸에 놓으세요 (다른 캐릭터 칸에 놓으면 자동 교환 · 점선=가장자리)"
      :"핀을 드래그해 미세 위치를 조절하세요 (초록 점선 안쪽이 잘림 안전 영역)",
      "mb52113-coord-hint");
    pad.append(hint);

    if(coordPadMode==="grid"){
      const grid=studioNode("div",undefined,"mb52113-grid");
      grid.setAttribute("role","grid");
      grid.setAttribute("aria-label","5x5 캐릭터 드래그 배치 그리드");
      const occMap=new Map();
      chars.forEach((ch,i)=>{
        const cinfo=cellOfPt(curPts[i]);
        if(!occMap.has(cinfo.code))occMap.set(cinfo.code,i);
      });
      const cellEls=new Map();
      for(let r=0;r<5;r++){
        for(let c=0;c<5;c++){
          const code=COORD_COLS[c]+(r+1);
          const isEdge=(r===0||r===4||c===0||c===4);
          const occIdx=occMap.has(code)?occMap.get(code):-1;
          const cellBtn=studioNode("div",undefined,"mb52113-cell"+(isEdge?" is-edge":"")+(occIdx>=0?(" is-occ mb52113-c"+((occIdx%6)+1)):""));
          cellBtn.setAttribute("role","gridcell");
          cellBtn.dataset.cell=code;
          cellBtn.dataset.col=String(c);
          cellBtn.dataset.row=String(r);
          cellBtn.setAttribute("aria-label",code+(occIdx>=0?(" "+chars[occIdx].display+" 드래그 이동"):" 빈 칸"));
          if(occIdx>=0){
            cellBtn.append(studioNode("span",chars[occIdx].display,"mb52113-cell-lbl"),studioNode("span",code,"mb52113-cell-code"));
            cellBtn.addEventListener("pointerdown",ev=>{
              ev.preventDefault();
              const pid=ev.pointerId;
              const startX=ev.clientX,startY=ev.clientY;
              let moved=false;
              let hoverCode=code,hoverCol=c,hoverRow=r;
              try{cellBtn.setPointerCapture(pid);}catch(_){}
              cellBtn.classList.add("is-dragging");
              const ghost=studioNode("div",undefined,"mb52113-drag-ghost mb52113-c"+((occIdx%6)+1));
              ghost.append(studioNode("span",chars[occIdx].display,"mb52113-ghost-lbl"));
              const gRect0=grid.getBoundingClientRect();
              ghost.style.left=(ev.clientX-gRect0.left)+"px";
              ghost.style.top=(ev.clientY-gRect0.top)+"px";
              grid.append(ghost);

              const clearHover=()=>{
                cellEls.forEach(el=>el.classList.remove("is-drop-target","is-swap-target"));
              };
              const onMove=e=>{
                if(e.pointerId!==pid)return;
                if(!moved&&Math.hypot(e.clientX-startX,e.clientY-startY)>=6)moved=true;
                const gr=grid.getBoundingClientRect();
                if(!gr.width||!gr.height)return;
                const rx=Math.min(gr.width,Math.max(0,e.clientX-gr.left));
                const ry=Math.min(gr.height,Math.max(0,e.clientY-gr.top));
                ghost.style.left=rx+"px";
                ghost.style.top=ry+"px";
                const tc=Math.min(4,Math.max(0,Math.floor((rx/gr.width)*5)));
                const tr=Math.min(4,Math.max(0,Math.floor((ry/gr.height)*5)));
                const tCode=COORD_COLS[tc]+(tr+1);
                hoverCol=tc;hoverRow=tr;hoverCode=tCode;
                clearHover();
                if(tCode!==code){
                  const targetEl=cellEls.get(tCode);
                  if(targetEl){
                    const tOcc=occMap.has(tCode)?occMap.get(tCode):-1;
                    targetEl.classList.add(tOcc>=0&&tOcc!==occIdx?"is-swap-target":"is-drop-target");
                  }
                }
              };
              const cleanup=()=>{
                cellBtn.removeEventListener("pointermove",onMove);
                cellBtn.removeEventListener("pointerup",onUp);
                cellBtn.removeEventListener("pointercancel",onCancel);
                try{cellBtn.releasePointerCapture(pid);}catch(_){}
                cellBtn.classList.remove("is-dragging");
                clearHover();
                ghost.remove();
              };
              const onCancel=e=>{
                if(e.pointerId!==pid)return;
                cleanup();
              };
              const onUp=e=>{
                if(e.pointerId!==pid)return;
                cleanup();
                if(!moved||hoverCode===code)return;
                const nx=COORD_GRID[hoverCol],ny=COORD_GRID[hoverRow];
                const targetOcc=occMap.has(hoverCode)?occMap.get(hoverCode):-1;
                if(targetOcc>=0&&targetOcc!==occIdx){
                  customCoords.set(targetOcc,{x:COORD_GRID[c],y:COORD_GRID[r]});
                  customCoords.set(occIdx,{x:nx,y:ny});
                  toast(chars[occIdx].label+" ↔ "+chars[targetOcc].label+" 자리를 교환했어요","ok");
                }else{
                  customCoords.set(occIdx,{x:nx,y:ny});
                }
                paintCoordPad();
                window.rdSyncCoordBadges?.();
              };
              cellBtn.addEventListener("pointermove",onMove);
              cellBtn.addEventListener("pointerup",onUp);
              cellBtn.addEventListener("pointercancel",onCancel);
            });
          }else{
            cellBtn.append(studioNode("span",code,"mb52113-cell-code"));
          }
          cellEls.set(code,cellBtn);
          grid.append(cellBtn);
        }
      }
      pad.append(grid);
    }else{
      const freeBox=studioNode("div",undefined,"mb52113-free-box");
      const safeBox=studioNode("div",undefined,"mb52113-safe-zone");
      safeBox.append(studioNode("span","안전 영역 (잘림 방지)","mb52113-safe-lbl"));
      freeBox.append(safeBox);
      for(const gy of COORD_GRID){
        for(const gx of COORD_GRID){
          const dot=studioNode("span",undefined,"mb52113-gdot");
          dot.style.left=(gx*100)+"%";dot.style.top=(gy*100)+"%";
          freeBox.append(dot);
        }
      }
      for(const ch of chars){
        const pt=curPts[ch.idx],ov=customCoords.has(ch.idx);
        const pin=studioNode("button",ch.display,"mb338-coord-pin mb52113-pin-c"+((ch.idx%6)+1)+(ov?" custom":""));
        pin.type="button";pin.dataset.idx=String(ch.idx);
        pin.style.left=(pt.x*100).toFixed(1)+"%";
        pin.style.top=(pt.y*100).toFixed(1)+"%";
        pin.setAttribute("aria-label",ch.display+" 좌표 "+pt.x.toFixed(2)+", "+pt.y.toFixed(2));
        pin.addEventListener("pointerdown",ev=>{
          ev.preventDefault();
          const pid=ev.pointerId;
          try{pin.setPointerCapture(pid);}catch(_){}
          const updateFromEvent=e=>{
            if(e.pointerId!==pid)return;
            const rect=freeBox.getBoundingClientRect();
            if(!rect.width||!rect.height)return;
            const nx=clampCoord((e.clientX-rect.left)/rect.width);
            const ny=clampCoord((e.clientY-rect.top)/rect.height);
            customCoords.set(ch.idx,{x:nx,y:ny});
            pin.classList.add("custom");
            pin.style.left=(nx*100).toFixed(1)+"%";
            pin.style.top=(ny*100).toFixed(1)+"%";
            if(readout)readout.textContent=ch.label+" ("+nx.toFixed(2)+", "+ny.toFixed(2)+")";
            if(sum)sum.textContent="커스텀 "+customCoords.size+"명";
            if(resetBtn)resetBtn.disabled=false;
          };
          const onUp=e=>{
            if(e.pointerId!==pid)return;
            pin.removeEventListener("pointermove",updateFromEvent);
            pin.removeEventListener("pointerup",onUp);
            pin.removeEventListener("pointercancel",onUp);
            try{pin.releasePointerCapture(pid);}catch(_){}
            paintCoordPad();
            window.rdSyncCoordBadges?.();
          };
          pin.addEventListener("pointermove",updateFromEvent);
          pin.addEventListener("pointerup",onUp);
          pin.addEventListener("pointercancel",onUp);
          updateFromEvent(ev);
        });
        freeBox.append(pin);
      }
      pad.append(freeBox);
    }

    /* 하단 원탭 배치 프리셋 */
    const preBar=studioNode("div",undefined,"mb52113-presets");
    const applyPreset=(kind)=>{
      const n=chars.length;
      if(kind==="side"){
        const map=n===1?[[0.5,0.5]]:n===2?[[0.3,0.5],[0.7,0.5]]:n===3?[[0.1,0.5],[0.5,0.5],[0.9,0.5]]:null;
        chars.forEach((ch,i)=>{
          if(map&&map[i])customCoords.set(ch.idx,{x:map[i][0],y:map[i][1]});
          else{const pt=cellOfPt(defaultCharCenter(i,n));customCoords.set(ch.idx,{x:pt.x,y:pt.y});}
        });
      }else if(kind==="flip"){
        chars.forEach((ch,i)=>{
          const p0=curPts[i];
          const nx=clampCoord(1-p0.x);
          const pt=coordPadMode==="grid"?cellOfPt({x:nx,y:p0.y}):{x:nx,y:p0.y};
          customCoords.set(ch.idx,{x:pt.x,y:pt.y});
        });
      }else if(kind==="depth"){
        const map=n===1?[[0.5,0.7]]:n===2?[[0.3,0.7],[0.7,0.3]]:[[0.3,0.7],[0.7,0.5],[0.5,0.3]];
        chars.forEach((ch,i)=>{
          const m=map[i%map.length];
          customCoords.set(ch.idx,{x:m[0],y:m[1]});
        });
      }
      paintCoordPad();
      window.rdSyncCoordBadges?.();
    };
    const presets=[["side","나란히"],["flip","좌우 반전"],["depth","앞/뒤 원근"]];
    for(const [k,lbl] of presets){
      const pb=studioNode("button",lbl,"mb52113-preset-btn");
      pb.type="button";
      pb.addEventListener("click",()=>applyPreset(k));
      preBar.append(pb);
    }
    pad.append(preBar);
  }

  function buildBody(p,o,seed){
    const [w,h]=o.size.split("x").map(Number);
    const isV5AnyModel=/^nai-diffusion-5/i.test(String(o.model||""));
    const hasCustomCoords=!o._noCustomCoords&&p.chars.length>0&&[...customCoords.keys()].some(i=>i>=0&&i<p.chars.length);
    const resolvedCells=p.chars.map((c,i)=>{
      const ov=!o._noCustomCoords?customCoords.get(i):null;
      const rawPt=ov?{x:ov.x,y:ov.y}:(c.cell||(hasCustomCoords?defaultCharCenter(i,p.chars.length,o.model):null));
      return (rawPt&&!isV5AnyModel)?snapV45Grid(rawPt):rawPt;
    });
    const useCoords=p.chars.length>0&&(hasCustomCoords||resolvedCells.every(Boolean));
    const useRefs=!o._noRefs&&preciseRefs.length>0;
    const isV5Full=/^nai-diffusion-5-full/i.test(String(o.model||""));
    const isV5Medium=isV5Full&&o.effort==="medium"&&!useRefs;
    const FULL_UNDRESS_RE=/\b(?:nude|completely nude|naked|unclothed|no clothes|full nude|all fours nude)\b/i;
    const TOP_UNDRESS_RE=/\b(?:topless|breasts outside|bare breasts)\b/i;
    const BOT_UNDRESS_RE=/\bbottomless\b/i;
    const TOP_CLOTH_RE=/\b(?:shirt|blouse|t-shirt|tee|sweater|hoodie|cardigan|vest|jacket|blazer|coat|trench coat|cape|cloak|poncho|tank top|crop top|tube top|camisole|halterneck|bikini top|bra|brassiere|sports bra|strapless bra|uniform|school uniform|sailor uniform|serafuku|maid|apron|dress|gown|sundress|kimono|yukata|hanbok|china dress|qipao|cheongsam|leotard|bodysuit|plugsuit|swimsuit|bikini|lingerie|corset|bustier|pajamas|nightgown|robe|suit|tuxedo|hood|sleeves|long sleeves|short sleeves|puffy sleeves|collar|sailor collar|necktie|bowtie|ribbon|ascot|scarf|suspenders|overalls|tracksuit|gym uniform|buruma|armor|breastplate|pauldron)\b/i;
    const BOT_CLOTH_RE=/\b(?:skirt|miniskirt|pleated skirt|pencil skirt|pants|jeans|shorts|hotpants|denim shorts|leggings|tights|pantyhose|stockings|thighhighs|kneehighs|socks|garter belt|garter straps|panties|underwear|briefs|boxers|thong|bikini bottom|swimsuit|bikini|leotard|bodysuit|plugsuit|dress|uniform|school uniform|overalls|bloomers|buruma|petticoat|loincloth|shoes|boots|high heels|heels|loafers|sneakers|sandals|slippers|footwear)\b/i;
    const ALL_CLOTH_RE=/\b(?:clothes|clothing|outfit|dressed|shirt|blouse|t-shirt|tee|sweater|hoodie|cardigan|vest|jacket|blazer|coat|cape|cloak|poncho|tank top|crop top|tube top|camisole|halterneck|bra|brassiere|panties|underwear|lingerie|corset|bustier|bikini|swimsuit|leotard|bodysuit|plugsuit|uniform|school uniform|sailor uniform|serafuku|maid|apron|dress|gown|sundress|kimono|yukata|hanbok|china dress|qipao|cheongsam|pajamas|nightgown|robe|suit|tuxedo|skirt|miniskirt|pleated skirt|pants|jeans|shorts|leggings|tights|pantyhose|stockings|thighhighs|kneehighs|socks|garter|sleeves|collar|necktie|bowtie|scarf|gloves|mittens|belt|suspenders|overalls|tracksuit|armor|shoes|boots|heels|loafers|sneakers|sandals|slippers|footwear)\b/i;
    const KEEP_TRAIT_RE=/\b(?:hair|eyes|ears|tail|wings|halo|horns|skin|breasts|chest|nipples|pussy|penis|nude|naked|topless|bottomless|undress|bare|blush|smile|open mouth|looking|source#|target#|mutual#)\b/i;
    const stripOutfitTags=(text,mode)=>{
      if(!text||!mode)return text;
      const re=mode==="full"?ALL_CLOTH_RE:(mode==="top"?TOP_CLOTH_RE:BOT_CLOTH_RE);
      const keepTag=raw=>{
        const clean=String(raw||"").replace(/^-?\d+(?:\.\d+)?::|::$/g,"").replace(/_/g," ").trim();
        if(!clean)return false;
        if(KEEP_TRAIT_RE.test(clean)&&!ALL_CLOTH_RE.test(clean))return true;
        if(FULL_UNDRESS_RE.test(clean)||TOP_UNDRESS_RE.test(clean)||BOT_UNDRESS_RE.test(clean))return true;
        return !re.test(clean);
      };
      if(window.rdSceneEngine?.filterNaiAst)return window.rdSceneEngine.filterNaiAst(String(text),nd=>keepTag((nd.prefix||"")+(nd.norm||nd.core||nd.raw||"")));
      return String(text).split(",").map(s=>s.trim()).filter(keepTag).join(", ");
    };
    const posTagsForStrip=[...collectPositiveTags(p.pos,new Set())].join(", ");
    const baseFullUndress=FULL_UNDRESS_RE.test(posTagsForStrip);
    const baseTopUndress=!baseFullUndress&&TOP_UNDRESS_RE.test(posTagsForStrip);
    const baseBotUndress=!baseFullUndress&&BOT_UNDRESS_RE.test(posTagsForStrip);
    const baseEffectiveFull=baseFullUndress||(baseTopUndress&&baseBotUndress);
    const charStripModes=p.chars.map(c=>{
      const normC=[...collectPositiveTags(c.text,new Set())].join(", ");
      const cFull=baseEffectiveFull||FULL_UNDRESS_RE.test(normC);
      if(cFull)return "full";
      const cTop=baseTopUndress||TOP_UNDRESS_RE.test(normC);
      const cBot=baseBotUndress||BOT_UNDRESS_RE.test(normC);
      if(cTop&&cBot)return "full";
      if(cTop)return "top";
      if(cBot)return "bot";
      return "";
    });
    const cc=p.chars.map((c,i)=>({char_caption:charStripModes[i]?stripOutfitTags(c.text,charStripModes[i]):c.text,centers:[useCoords?(resolvedCells[i]||{x:0.5,y:0.5}):{x:0.5,y:0.5}]}));
    const nc=p.chars.map((c,i)=>{
      let u=isV5Medium?"":String(c.uc||"");
      if(!isV5Medium&&charStripModes[i]==="full"&&!/\bclothes\b/i.test(u))u=u?(u+", clothes, dressed, outfit"):"clothes, dressed, outfit";
      return {char_caption:u,centers:[useCoords?(resolvedCells[i]||{x:0.5,y:0.5}):{x:0.5,y:0.5}]};
    });
    const ucPresetNum=isV5Medium?0:resolveUcPresetNum(o.model,"none");
    // v3.35.6: NAI server quality/UC presets removed; always send None + qualityToggle:false.
    const extraUc=String(o.customUc||"").trim();
    const baseStripMode=baseEffectiveFull?"full":(baseTopUndress?"top":(baseBotUndress?"bot":""));
    let effectivePos=baseStripMode?stripOutfitTags(p.pos,baseStripMode):p.pos;
    let v5Transparent=false;
    try{v5Transparent=localStorage.getItem("rd_v5_transparent_v1")==="1";}catch(_){}
    if(isV5AnyModel&&v5Transparent&&!o._noTransparent&&!/\btransparent[\s_]+background\b/i.test(String(effectivePos||""))){
      effectivePos=effectivePos?(effectivePos+", transparent background"):"transparent background";
    }
    let baseNeg=p.neg;
    // v3.36.0: Style x UC Auto-Conflict Guard (runtime only; never mutates NEGATIVE_* constants)
    const activeStyle=typeof getSelectedArtStyle==="function"?getSelectedArtStyle():null;
    if(activeStyle&&Array.isArray(activeStyle.ucStrip)&&activeStyle.ucStrip.length&&baseNeg){
      const stripSet=new Set(activeStyle.ucStrip.map(t=>String(t||"").trim().toLowerCase().replace(/_/g," ")));
      if(typeof filterPromptTags==="function"){
        baseNeg=filterPromptTags(baseNeg,tag=>!stripSet.has(String(tag||"").trim().toLowerCase().replace(/_/g," ")));
      }else{
        baseNeg=String(baseNeg).split(",").map(s=>s.trim()).filter(s=>s&&!stripSet.has(s.toLowerCase().replace(/_/g," "))).join(", ");
      }
    }
    let effectiveNeg=extraUc?(baseNeg?(baseNeg+", "+extraUc):extraUc):baseNeg;
    if(isV5Medium){
      // V5 Medium Effort: 14 steps, k_euler_ancestral, no custom UC / CFG rescale; preserve custom UC (-3::) & framing UC (-2::) separately
      if(o.v5mUcToNeg!==false){
        const normNegKey=t=>String(t||"").trim().toLowerCase().replace(/_/g," ").replace(/\s+/g," ");
        const seenNeg=new Set();
        if(typeof window.rdSceneEngine?.parseNaiAst==="function"){
          const markNeg=(nodes,inNeg)=>{
            for(const nd of nodes||[]){
              if(nd.kind==="tag"&&inNeg)seenNeg.add(normNegKey(nd.core||nd.raw));
              else if(nd.kind==="weight")markNeg(nd.children,inNeg||nd.weight<0);
            }
          };
          markNeg(window.rdSceneEngine.parseNaiAst(effectivePos),false);
        }
        const fmtNegBlock=(prefix,list)=>{
          if(!list.length)return "";
          const inner=list.join(", ");
          return prefix+inner+(/\d$/.test(inner)?" ::":"::");
        };
        const rawExtra=extraUc?extraUc.split(",").map(s=>s.trim().replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/,"").replace(/::$/,"").trim()).filter(Boolean):[];
        const extraDedup=[];
        for(const t of rawExtra){
          const k=normNegKey(t);
          if(!k||seenNeg.has(k))continue;
          seenNeg.add(k);
          extraDedup.push(t);
          if(extraDedup.length>=8)break;
        }
        const curShot=o._noFramingUc?null:(p._shotObj!==undefined?p._shotObj:(p.studio&&typeof window.getCurrentShot==="function"?window.getCurrentShot():null));
        const rawFraming=(curShot&&typeof window.rdSceneEngine?.extractV5mFramingUc==="function")?window.rdSceneEngine.extractV5mFramingUc(curShot):[];
        const framingDedup=[];
        for(const t of rawFraming){
          const k=normNegKey(t);
          if(!k||seenNeg.has(k))continue;
          seenNeg.add(k);
          framingDedup.push(t);
          if(framingDedup.length>=8)break;
        }
        if(p.tabUc){
          window.rdSceneEngine.filterNaiAst(p.tabUc,nd=>{
            const cleanTag=nd.prefix?nd.raw.trim():String(nd.core||nd.raw||'').trim();
            const k=normNegKey(cleanTag);
            if(k&&!seenNeg.has(k)){seenNeg.add(k);framingDedup.push(cleanTag);}
            return true;
          });
        }
        if(baseEffectiveFull||charStripModes.includes("full")){
          for(const ct of ["clothes","dressed","outfit","uniform"]){const k=normNegKey(ct);if(!seenNeg.has(k)){seenNeg.add(k);framingDedup.push(ct);}}
        }
        const blocks=[fmtNegBlock("-3::",extraDedup),fmtNegBlock("-2::",framingDedup)].filter(Boolean);
        if(blocks.length){
          effectivePos=effectivePos?(effectivePos+", "+blocks.join(", ")):blocks.join(", ");
        }
      }
      effectiveNeg="";
    }
    const runSteps=isV5Medium?14:+o.steps;
    const runModel=isV5Medium?"nai-diffusion-5-full-medium":o.model;
    const isV5Run=/^nai-diffusion-5/i.test(String(runModel||""));
    const useVibe=!o._noRefs&&!isV5Run&&vibeRefs.length>0;
    const runSampler=isV5Medium?"k_euler_ancestral":(isV5Run&&o.sampler==="ddim_v3"?"k_euler_ancestral":o.sampler);
    const runNoise=isV5Run?((o.noise==="native"||o.noise==="karras")?o.noise:"karras"):(o.noise||"karras");
    const runRescale=isV5Medium?0:+(o.rescale||0);
    const body={input:effectivePos,model:runModel,action:"generate",parameters:{
      params_version:4,width:w,height:h,scale:+o.scale,sampler:runSampler,steps:runSteps,seed,n_samples:1,
      ucPreset:ucPresetNum,qualityToggle:false,dynamic_thresholding:(!isV5Run&&Boolean(o.decrisp)),controlnet_strength:1,legacy:false,
      add_original_image:false,cfg_rescale:runRescale,noise_schedule:runNoise,legacy_v3_extend:false,uncond_scale:1,
      negative_prompt:effectiveNeg,prompt:effectivePos,reference_image_multiple:useVibe?vibeRefs.map(v=>v.b64):[],reference_information_extracted_multiple:useVibe?vibeRefs.map(v=>Number(v.info??1)):[],
      reference_strength_multiple:useVibe?vibeRefs.map(v=>Number(v.strength??0.6)):[],skip_cfg_above_sigma:(!isV5Run&&Boolean(o.varietyPlus))?(/nai-diffusion-4-5/i.test(runModel)?58:19):null,extra_noise_seed:seed,
      use_coords:useCoords,
      v4_prompt:{use_coords:useCoords,use_order:p.chars.length>0,caption:{base_caption:effectivePos,char_captions:cc}},
      legacy_uc:false,
      v4_negative_prompt:{caption:{base_caption:effectiveNeg,char_captions:nc},legacy_uc:false}}};
    if(p.chars.length)body.parameters.characterPrompts=cc.map((c,i)=>({prompt:c.char_caption,uc:nc[i]?.char_caption||"",center:c.centers[0],enabled:true}));
    if(useRefs){
      const maxStr=isV5Run?5:1;
      body.parameters.director_reference_images=preciseRefs.map(r=>r.b64);
      body.parameters.director_reference_descriptions=preciseRefs.map(r=>({caption:{base_caption:(r.type==="costume"&&!isV5Run)?"character":r.type,char_captions:[]},legacy_uc:false}));
      body.parameters.director_reference_information_extracted=preciseRefs.map(()=>1);
      body.parameters.director_reference_strength_values=preciseRefs.map(r=>{const v=Number(r.strength);return Math.max(0.1,Math.min(maxStr,Number.isFinite(v)?v:(isV5Run?1.0:0.7)));});
      if(!isV5Run)body.parameters.director_reference_secondary_strength_values=preciseRefs.map(r=>Math.max(0,Math.min(1,1-(Number(r.fidelity??1)))));
    }
    return body;
  }
  const isFree=o=>{const isV5M=/^nai-diffusion-5/i.test(String(o.model||""));if(!o?._noRefs&&(preciseRefs.length>0||(!isV5M&&vibeRefs.length>0)))return false;const [w,h]=o.size.split("x").map(Number);const effSteps=(/^nai-diffusion-5-full/i.test(String(o.model||""))&&o.effort==="medium")?14:+o.steps;return w*h<=FREE_PIXELS&&effSteps<=FREE_STEPS;};

  /* ---------- 초소형 ZIP 리더 (stored / deflate) ---------- */
  async function inflateRaw(u8){
    if(typeof DecompressionStream!=="function")throw new Error("이 브라우저는 압축 해제(DecompressionStream)를 지원하지 않아요.");
    const s=new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  async function unzipFirstImage(buf){
    const u8=new Uint8Array(buf), dv=new DataView(buf);
    if(u8[0]===0x89&&u8[1]===0x50&&u8[2]===0x4E&&u8[3]===0x47)return {name:"image.png",data:u8};
    let eocd=-1;for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;}}
    if(eocd<0)throw new Error("응답이 ZIP/PNG 형식이 아니에요.");
    const n=dv.getUint16(eocd+10,true);let p=dv.getUint32(eocd+16,true);const entries=[];
    for(let k=0;k<n;k++){
      if(p+46>u8.length||dv.getUint32(p,true)!==0x02014b50)break;
      const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
      if(p+46+nl>u8.length)break;
      const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));entries.push({name,method,csize,off});p+=46+nl+el+cl;
    }
    const e=entries.find(x=>/\.(png|webp|jpe?g)$/i.test(x.name))||entries[0];
    if(!e)throw new Error("ZIP 안에 이미지가 없어요.");
    if(e.off+30>u8.length||dv.getUint32(e.off,true)!==0x04034b50)throw new Error("ZIP 헤더가 손상됐어요.");
    const start=e.off+30+dv.getUint16(e.off+26,true)+dv.getUint16(e.off+28,true);
    if(start+e.csize>u8.length)throw new Error("ZIP 이미지 데이터가 손상됐어요.");
    const raw=u8.subarray(start,start+e.csize);
    if(e.method===0)return {name:e.name,data:raw.slice()};
    if(e.method===8)return {name:e.name,data:await inflateRaw(raw)};
    throw new Error("지원하지 않는 ZIP 압축 방식("+e.method+")");
  }
  async function unzipDirectorImage(buf,reqType){
    const u8=new Uint8Array(buf), dv=new DataView(buf);
    if(u8[0]===0x89&&u8[1]===0x50&&u8[2]===0x4E&&u8[3]===0x47)return {name:"image.png",data:u8};
    if(reqType!=="bg-removal")return unzipFirstImage(buf);
    let eocd=-1;for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;}}
    if(eocd<0)return unzipFirstImage(buf);
    const n=dv.getUint16(eocd+10,true);let p=dv.getUint32(eocd+16,true);const entries=[];
    for(let k=0;k<n;k++){
      if(p+46>u8.length||dv.getUint32(p,true)!==0x02014b50)break;
      const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
      if(p+46+nl>u8.length)break;
      const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
      if(/\.(png|webp|jpe?g)$/i.test(name))entries.push({name,method,csize,off});
      p+=46+nl+el+cl;
    }
    if(!entries.length)return unzipFirstImage(buf);
    const nonMask=entries.filter(x=>!/mask/i.test(x.name));
    const pool=nonMask.length?nonMask:entries;
    const decodeEntry=async e=>{
      if(e.off+30>u8.length||dv.getUint32(e.off,true)!==0x04034b50)return null;
      const start=e.off+30+dv.getUint16(e.off+26,true)+dv.getUint16(e.off+28,true);
      if(start+e.csize>u8.length)return null;
      const raw=u8.subarray(start,start+e.csize);
      const data=e.method===0?raw.slice():e.method===8?await inflateRaw(raw):null;
      return data?{name:e.name,data}:null;
    };
    let first=null;
    for(const e of pool){
      const dec=await decodeEntry(e);
      if(!dec)continue;
      if(!first)first=dec;
      if(pool.length===1)return dec;
      try{
        const bmp=await createImageBitmap(new Blob([dec.data],{type:mimeOf(dec.name)}));
        const cv=document.createElement("canvas");cv.width=64;cv.height=64;
        const cx=cv.getContext("2d");cx.drawImage(bmp,0,0,64,64);bmp.close?.();
        const px=cx.getImageData(0,0,64,64).data;
        let hasAlpha=false;
        for(let i=3;i<px.length;i+=4){if(px[i]<250){hasAlpha=true;break;}}
        if(hasAlpha)return dec;
      }catch(_){}
    }
    return first||unzipFirstImage(buf);
  }
  const mimeOf=n=>/\.webp$/i.test(n)?"image/webp":/\.jpe?g$/i.test(n)?"image/jpeg":"image/png";

  /* ---------- 갤러리 저장소 (IndexedDB: meta+썸네일 / full 원본 분리, 키는 절대 저장 안 함) ---------- */
  const GDB="rd-nai-gallery";let gdbp=null;const memMeta=[],memFull=new Map();
  function gdb(){
    if(gdbp)return gdbp;
    gdbp=new Promise(res=>{try{const r=indexedDB.open(GDB,2);r.onupgradeneeded=ev=>{const d=r.result;if(!d.objectStoreNames.contains("meta"))d.createObjectStore("meta",{keyPath:"id"});if(!d.objectStoreNames.contains("full"))d.createObjectStore("full",{keyPath:"id"});
        /* v2: pinned 필드. 기존(v2.4) 항목은 기록으로만 취급(pinned=false) */
        try{const os=ev.target.transaction.objectStore("meta");const q=os.openCursor();q.onsuccess=e=>{const c=e.target.result;if(!c)return;if(c.value.pinned===undefined){c.value.pinned=false;c.update(c.value);}c.continue();};}catch(e){}
      };r.onsuccess=()=>{const d=r.result;try{d.onclose=()=>{gdbp=null;};d.onversionchange=()=>{try{d.close();}catch(_){}gdbp=null;};}catch(_){}res(d);};r.onerror=()=>{gdbp=null;res(null);};r.onblocked=()=>{gdbp=null;res(null);};}catch(e){gdbp=null;res(null);}});
    return gdbp;
  }
  const txp=t=>new Promise(res=>{t.oncomplete=()=>res(true);t.onerror=t.onabort=()=>res(false);});
  async function galList(){
    const d=await gdb();if(!d)return memMeta.slice().sort((a,b)=>b.ts-a.ts);
    return new Promise(res=>{try{const q=d.transaction("meta").objectStore("meta").getAll();q.onsuccess=()=>res((q.result||[]).map(r=>({...r,meta:r.meta||{},pinned:!!r.pinned})).sort((a,b)=>b.ts-a.ts||b.id-a.id));q.onerror=()=>res([]);}catch(e){res([]);}});
  }
  async function galFull(id){
    const d=await gdb();if(!d)return memFull.get(id)||null;
    return new Promise(res=>{try{const q=d.transaction("full").objectStore("full").get(id);q.onsuccess=()=>res(q.result?q.result.blob:null);q.onerror=()=>res(null);}catch(e){res(null);}});
  }
  async function makeThumb(blob){
    try{const bmp=await createImageBitmap(blob);const s=Math.min(1,360/Math.max(bmp.width,bmp.height));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(bmp.width*s));c.height=Math.max(1,Math.round(bmp.height*s));c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);bmp.close&&bmp.close();
      const t=await new Promise(r=>c.toBlob(r,"image/webp",.82));return t||blob;}catch(e){return blob;}
  }
  let idSeq=0;const HIST_CAP=500;
  async function galAdd(blob,meta){try{window.AndroidBridge?.hapticKind?.("success","normal");}catch(_){}
    const id=Date.now()*100+(idSeq++%100);const thumb=await makeThumb(blob);
    const rec={id,ts:Date.now(),thumb,bytes:blob.size+thumb.size,meta,pinned:false};
    const d=await gdb();
    if(!d){rec.temporary=true;memMeta.push(rec);memFull.set(id,blob);if((await evictHistory()).includes(id))throw new Error("보관된 핀 때문에 세션 기록이 가득 찼습니다.");return rec;}
    const t=d.transaction(["meta","full"],"readwrite");t.objectStore("meta").put(rec);t.objectStore("full").put({id,blob});
    if(!(await txp(t)))throw new Error("기록에 저장하지 못했어요 (저장 공간 부족일 수 있어요).");
    const removed=await evictHistory();
    if(removed.includes(rec.id))throw new Error("보관 공간이 핀으로 가득 차서 새 결과를 기록하지 못했어요.");
    try{window.dispatchEvent(new CustomEvent("rd:gallery-updated"));}catch(_){}
    return rec;
  }
  async function evictHistory(){
    const all=await galList();const over=all.length-HIST_CAP;if(over<=0)return [];
    const drop=all.filter(r=>!r.pinned).sort((a,b)=>a.ts-b.ts).slice(0,over);
    const ids=drop.map(r=>r.id);if(ids.length)await galDelete(ids);return ids;
  }
  async function galSetPinned(id,on){
    id=+id;
    const d=await gdb();
    let rec=null;
    if(d){
      // Keep pin writes ordered with history deletion; never restore metadata for a deleted image.
      const tx=d.transaction("meta","readwrite"),meta=tx.objectStore("meta");
      const q=meta.get(id);
      q.onsuccess=()=>{if(q.result){rec={...q.result,pinned:!!on};meta.put(rec);}};
      if(!await txp(tx)){toast("핀 저장 실패","warn");return null;}
    }else{
      rec=memMeta.find(r=>r.id===id)||null;
      if(rec)rec.pinned=!!on;
    }
    if(rec&&prevRec?.id===id){prevRec.pinned=rec.pinned;syncPreviewActions();}
    return rec;
  }
  async function galSetNote(id,note){
    id=+id;
    const clean=String(note||"").trim().slice(0,120);
    const d=await gdb();
    let rec=null;
    if(d){
      const tx=d.transaction("meta","readwrite"),meta=tx.objectStore("meta");
      const q=meta.get(id);
      q.onsuccess=()=>{if(q.result){rec={...q.result,note:clean};meta.put(rec);}};
      if(!await txp(tx)){toast("메모 저장 실패","warn");return null;}
    }else{
      rec=memMeta.find(r=>r.id===id)||null;
      if(rec)rec.note=clean;
    }
    return rec;
  }
  const GAL_PRUNE_AGE_MS=7*24*60*60*1000;
  const GAL_PRUNE_KEEP=10;
  function oldUnpinned(rows,cutoff){
    return rows.filter(r=>!r.pinned&&Number.isFinite(r.ts))
      .sort((a,b)=>b.ts-a.ts||b.id-a.id).slice(GAL_PRUNE_KEEP).filter(r=>r.ts<cutoff);
  }
  async function galDelete(ids,{unpinnedOnly=false,pruneBefore=null,keepPinned=false}={}){
    ids=ids.map(Number);
    if(unpinnedOnly&&ids.length!==1)throw new Error("한 장씩만 확인할 수 있어요.");
    const d=await gdb();
    const prune=keepPinned||Number.isFinite(pruneBefore);
    const requested=prune?new Set(ids):null;
    const pruneIds=rows=>(keepPinned?rows.filter(r=>!r.pinned):oldUnpinned(rows,pruneBefore)).map(r=>r.id).filter(id=>requested.has(id));
    if(d){
      const tx=d.transaction(["meta","full"],"readwrite");
      const meta=tx.objectStore("meta"),full=tx.objectStore("full");
      const erase=id=>{meta.delete(id);full.delete(id);};
      let pinned=false;
      if(prune){
        // Recheck age, pins and the retention floor in the same transaction that deletes.
        const q=meta.getAll();
        q.onsuccess=()=>{ids=pruneIds(q.result);ids.forEach(erase);};
      }else if(unpinnedOnly){
        // Check and delete inside one write transaction so a second tab cannot pin between them.
        const q=meta.get(ids[0]);
        q.onsuccess=()=>{pinned=Boolean(q.result?.pinned);if(!pinned)erase(ids[0]);};
      }else{
        for(const id of ids)erase(id);
      }
      if(!await txp(tx))throw new Error("기록을 삭제하지 못했습니다.");
      if(pinned)return false;
    }else if(prune){ids=pruneIds(memMeta);}
    else if(unpinnedOnly&&memMeta.some(r=>r.id===ids[0]&&r.pinned))return false;
    for(const id of ids){
      const index=memMeta.findIndex(r=>r.id===id);if(index>=0)memMeta.splice(index,1);
      memFull.delete(id);revokeId(id);revokeViewCacheId(id);
    }
    if(nextOrigin&&ids.includes(nextOrigin.parentId))setOrigin(null);
    if(prevRec&&ids.includes(prevRec.id)){prevRec.saved=false;prevRec.pinned=false;syncPreviewActions();}
    if(cur&&ids.includes(cur.id)){cur.saved=false;cur.pinned=false;if($("rd-nai-togal"))$("rd-nai-togal").disabled=true;syncPinBtn();}
    try{window.dispatchEvent(new CustomEvent("rd:gallery-updated"));}catch(_){}
    try{
      const dead=new Set(ids.map(String));
      if(dead.size&&typeof readGalAlbums==="function"&&typeof saveGalAlbums==="function"){
        const albs=readGalAlbums();let changed=false;
        const nextAlbs=albs.map(a=>{const kept=(Array.isArray(a.ids)?a.ids:[]).filter(x=>!dead.has(String(x)));if(kept.length!==(Array.isArray(a.ids)?a.ids.length:0)){changed=true;return {...a,ids:kept};}return a;});
        if(changed)saveGalAlbums(nextAlbs);
      }
    }catch(_){}
    return prune?ids:true;
  }
  async function galClear(){const all=await galList();await galDelete(all.map(r=>r.id));}
  /* v2.2 최근 기록(rd-nai-history) → 갤러리로 한 번만 옮김 */
  async function migrateOld(){
    try{
      if(localStorage.getItem("rd_nai_gal_migrated_v1"))return;
      // Do not migrate or mark completion if persistent gallery storage is unavailable.
      if(!await gdb())return;
      if(indexedDB.databases){const l=await indexedDB.databases();if(!l.some(x=>x.name==="rd-nai-history")){localStorage.setItem("rd_nai_gal_migrated_v1","1");return;}}
      const old=await new Promise(res=>{const r=indexedDB.open("rd-nai-history",1);r.onupgradeneeded=()=>{try{r.result.createObjectStore("img",{keyPath:"id"});}catch(e){}};r.onsuccess=()=>{try{const q=r.result.transaction("img").objectStore("img").getAll();q.onsuccess=()=>{res(q.result||[]);r.result.close();};q.onerror=()=>res([]);}catch(e){res([]);}};r.onerror=()=>res([]);});
      for(const o of old.sort((a,b)=>a.id-b.id)){if(o&&o.blob)await galAdd(o.blob,Object.assign({prompt:"",uc:"",migrated:true},o.meta||{}));}
      localStorage.setItem("rd_nai_gal_migrated_v1","1");
    }catch(e){}
  }
  const thumbUrls=new Map();
  const viewCache=new Map();
  function revokeViewCacheId(id){const u=viewCache.get(id);if(u){URL.revokeObjectURL(u);viewCache.delete(id);}}
  function clearViewCache(){for(const u of viewCache.values())URL.revokeObjectURL(u);viewCache.clear();}
  function pruneViewCache(keepIds){for(const id of [...viewCache.keys()])if(!keepIds.has(id))revokeViewCacheId(id);}
  function pruneThumbUrls(){
    const used=new Set([...document.querySelectorAll("#rd-gal-grid img[src],#rd-nai-hist img[src],#rd-gv-img[src],#rd-fs-img[src]")].map(img=>img.getAttribute("src")));
    const keepIds=new Set();
    if($("rd-gal-grid")?.childElementCount)for(const r of galItems)if(r?.id!=null)keepIds.add(r.id);
    if($("rd-nai-hist")?.childElementCount)for(const r of histItems)if(r?.id!=null)keepIds.add(r.id);
    for(const [id,url] of thumbUrls)if(!used.has(url)&&!keepIds.has(id))revokeId(id);
  }
  let stopHoldCompare=()=>{},prepareHold=()=>{},abPending=false;
  function leaveGalleryView(space){
    if(typeof closeFullscreen==="function")closeFullscreen();
    if(space==="gallery"){
      galObs?.disconnect();galObs=null;selMode(false);$("rd-gal-grid")?.replaceChildren();clearViewCache();
    }else if(space==="studio"){stopHoldCompare();prepareHold(false);if(typeof exitABCompare==="function")exitABCompare(true);histLimit=12;$("rd-nai-hist")?.replaceChildren();const hb=$("mb315-hist-bar");if(hb)hb.hidden=true;}
    pruneThumbUrls();
  }
  function thumbUrl(rec){if(!thumbUrls.has(rec.id))thumbUrls.set(rec.id,URL.createObjectURL(rec.thumb));return thumbUrls.get(rec.id);}
  function revokeId(id){const u=thumbUrls.get(id);if(u){URL.revokeObjectURL(u);thumbUrls.delete(id);}}
  const fmtBytes=b=>b>=1048576?(b/1048576).toFixed(1)+"MB":Math.max(1,Math.round(b/1024))+"KB";

  /* ---------- 오류 메시지 ---------- */
  function errMsg(status,body){
    let m="";try{m=JSON.parse(body).message||"";}catch(e){m=(body||"").slice(0,160);}
    if(status===401)return "API 키가 올바르지 않거나 만료됐어요 (401). ☰ 메뉴 → NAI 생성 설정에서 키를 다시 넣어 주세요.";
    if(status===402)return "Anlas가 부족하거나 구독이 필요한 설정이에요 (402). 크기를 1024×1024 이하, 스텝을 28 이하로 낮춰 보세요.";
    if(status===429)return "요청이 너무 잦아요 (429). 이전 생성이 끝났는지 확인하고 잠시 뒤 다시 눌러 주세요. 자동 재시도는 하지 않아요.";
    if(status===400)return "요청 형식 오류 (400)"+(m?": "+m:"")+". 모델/크기 설정을 확인해 주세요.";
    if(status>=500)return "NovelAI 서버 오류 ("+status+")"+(m?": "+m:"")+". 잠시 뒤 다시 시도해 주세요.";
    return "생성 실패 ("+status+")"+(m?": "+m:"");
  }

  /* ---------- UI: NAI 생성 스튜디오 (v2.3) ---------- */
  const SIZE_TILES=[
    ["832x1216","세로","일반"],["1216x832","가로","일반"],["1024x1024","정사각","일반"],
    ["512x768","세로 S","작게"],["768x512","가로 S","작게"],["640x640","정사각 S","작게"],
    ["1024x1536","세로 L","크게"],["1536x1024","가로 L","크게"],["1472x1472","정사각 L","크게"],
    ["1088x1920","배경 세로","배경화면"],["1920x1088","배경 가로","배경화면"]];
  const NOISE=[["karras","Karras (기본)"],["native","Native"],["exponential","Exponential"],["polyexponential","Polyexponential"]];
  const opt=(list,v)=>list.map(([k,l])=>'<option value="'+k+'"'+(k===v?" selected":"")+">"+esc(l)+"</option>").join("");
  function mask(k){return k?(k.slice(0,4)+"…"+k.slice(-4)):"";}
  const sizeFree=s=>{const [w,h]=s.split("x").map(Number);return w*h<=FREE_PIXELS;};
  function sizeTileEl(val,label,compact){
    const [w,h]=val.split("x").map(Number);const m=Math.max(w,h);
    const szMax=compact?22:30, bw=Math.round(szMax*w/m), bh=Math.round(szMax*h/m);
    const free=sizeFree(val);
    const btn=document.createElement("button");
    btn.type="button";btn.className=compact?"rd-sz rd-sz-compact":"rd-sz";
    btn.setAttribute("role","radio");btn.setAttribute("aria-checked","false");
    btn.dataset.size=val;
    btn.setAttribute("aria-label",label+" "+w+"×"+h+(free?" 무료":" Anlas 소모"));
    const frame=studioNode("span",undefined,"rd-sz-frame");
    const boxEl=studioNode("span",undefined,"rd-sz-box");
    boxEl.style.width=bw+"px";boxEl.style.height=bh+"px";
    frame.append(boxEl);
    btn.append(frame,studioNode("span",label,"rd-sz-l"),studioNode("span",w+"×"+h,"rd-sz-px"));
    if(!compact){
      btn.append(studioNode("span",free?"✓ 무료":"Anlas","rd-sz-b "+(free?"free":"paid")));
    }
    return btn;
  }
  function paintSizes(){
    const box=$("rd-nai-sizes");if(!box)return;const v=$("rd-nai-size").value;
    const prevMore=box.querySelector(".rd-sz-more");
    const wasOpen=Boolean(prevMore&&prevMore.open);
    const primaryTiles=SIZE_TILES.filter(t=>t[2]==="일반");
    const extraTiles=SIZE_TILES.filter(t=>t[2]!=="일반");
    const isCustom=!SIZE_TILES.some(t=>t[0]===v)&&/^\d+x\d+$/.test(v);
    const inExtra=extraTiles.some(t=>t[0]===v)||isCustom;
    const frag=document.createDocumentFragment();
    const priRow=studioNode("div",undefined,"rd-sz-row rd-sz-primary");priRow.dataset.g="일반";
    for(const [val,l] of primaryTiles)priRow.append(sizeTileEl(val,l,true));
    frag.append(priRow);
    const more=document.createElement("details");more.className="rd-sz-more";
    if(wasOpen||inExtra)more.open=true;
    const sum=document.createElement("summary");
    const curExtra=extraTiles.find(t=>t[0]===v);
    sum.append(studioNode("span","다른 해상도 더 보기 (소형 · 대형 Anlas · 배경)"),studioNode("span",curExtra?curExtra[1]:isCustom?v:"▾","rd-sz-more-meta"));
    more.append(sum);
    const extraBody=studioNode("div",undefined,"rd-sz-more-body");
    let grp="", row=null;
    for(const [val,l,g] of extraTiles){
      if(g!==grp){grp=g;row=studioNode("div",undefined,"rd-sz-row");row.dataset.g=g;row.append(studioNode("span",g,"rd-sz-g"));extraBody.append(row);}
      row.append(sizeTileEl(val,l,false));
    }
    if(isCustom){
      const crow=studioNode("div",undefined,"rd-sz-row");crow.dataset.g="사용자";
      crow.append(studioNode("span","불러온 크기","rd-sz-g"),sizeTileEl(v,"사용자",false));
      extraBody.append(crow);
    }
    more.append(extraBody);frag.append(more);
    box.replaceChildren(frag);
    box.querySelectorAll(".rd-sz").forEach(b=>{const on=b.dataset.size===v;b.setAttribute("aria-checked",String(on));b.classList.toggle("on",on);});
  }
  function buildSettings(){ /* ☰ 메뉴에는 진입 버튼만, 설정은 스튜디오 안에 */
    if($("rd-nai-open"))return;
    const header=document.querySelector("#rd-left header")||document.querySelector("header");if(!header)return;
    const b=document.createElement("button");b.type="button";b.id="rd-nai-open";b.className="rd-nai-btn rd-nai-openbtn";b.setAttribute("data-nai-ephemeral","");
    b.innerHTML='🎨 NAI 생성 창 <span id="rd-nai-keystate-menu" class="rd-nai-pill"></span>';
    const anchor=header.querySelector(".preset-row")||header.querySelector(".header-actions");
    anchor?anchor.after(b):header.append(b);
  }
  function buildModal(){
    if($("rd-nai-modal"))return;
    const host=$("rd-shell")||document.body;const o=getOpts();
    const m=document.createElement("div");m.id="rd-nai-modal";m.className="rd-st-wrap";m.setAttribute("data-nai-ephemeral","");m.hidden=true;
    m.innerHTML='<div class="rd-st" role="dialog" aria-modal="true" aria-label="NAI 이미지 생성">'+
      '<div class="rd-st-head"><b>NAI 생성</b><span id="rd-nai-keystate" class="rd-nai-pill"></span><span class="rd-st-sp"></span>'+
        '<button type="button" id="rd-nai-dl" class="rd-st-ic rd-st-res-act" disabled aria-label="저장" title="저장">⬇</button>'+
        '<button type="button" id="rd-nai-again" class="rd-st-ic rd-st-res-act" aria-label="다시 생성" title="다시 생성">↻</button>'+
        '<button type="button" id="rd-nai-pin" class="rd-st-ic rd-st-res-act" disabled aria-pressed="false" aria-label="갤러리에 핀" title="핀">📌</button>'+
        '<button type="button" id="rd-nai-togal" class="rd-st-ic rd-st-res-act" disabled aria-label="기록 보기" title="기록 보기">🕒</button>'+
        '<button type="button" class="rd-st-ic" data-gal-open aria-label="갤러리" title="갤러리">🖼</button><button type="button" class="rd-nai-x" data-nai-close aria-label="닫기" title="닫기">✕</button></div>'+
      '<div class="rd-st-body">'+
        '<section class="rd-st-view" aria-label="결과">'+
          '<div id="mb315-offline-bar" class="mb315-offline-bar" role="status" hidden>오프라인 상태예요 — 인터넷 연결을 확인한 뒤 생성해 주세요.</div>'+
          '<div id="rd-nai-stage" class="rd-nai-stage"></div><div id="rd-nai-meta" class="rd-nai-meta"></div>'+
          '<div id="rd-nai-hist" class="rd-nai-hist" aria-label="최근 결과"></div>'+
        '</section>'+
        '<section id="rd-nai-form" class="rd-st-form" aria-label="생성 설정">'+
          '<details id="rd-nai-settings" class="rd-st-sec rd-st-key"><summary><span class="mb5153-sum-lbl">'+SVG_ICO_KEY+'<span>API 키</span></span><span id="rd-nai-keyinfo" class="rd-st-sum"></span></summary>'+
            '<div class="rd-nai-keyrow mb5153-key-inp-row"><input id="rd-nai-key" type="password" autocomplete="off" spellcheck="false" placeholder="pst-로 시작하는 토큰" aria-label="NovelAI API 키"></div>'+
            '<div class="rd-nai-keyrow mb5153-key-act-row"><button type="button" id="rd-nai-keysave" class="rd-nai-btn">저장</button><button type="button" id="rd-nai-keyforget" class="rd-nai-btn ghost">키 지우기</button></div>'+
            '<p class="rd-nai-note">이 브라우저에만 저장 · HTML 저장/백업에 안 들어가요</p>'+
            '<p class="rd-nai-note">발급: NovelAI 웹 → 설정 → Account → Get Persistent API Token</p></details>'+
          '<div class="rd-st-sec"><div class="rd-st-sz-head"><div class="rd-st-lab">이미지 크기</div><span id="rd-nai-cost" class="rd-nai-cost"></span></div><input type="hidden" id="rd-nai-size" value="'+esc(o.size)+'"><div id="rd-nai-sizes" class="rd-sz-list" role="radiogroup" aria-label="이미지 크기"></div></div>'+
          '<div class="rd-st-sec rd-st-grid">'+
            '<label class="rd-nai-f rd-st-wide"><span>모델</span><select id="rd-nai-model">'+opt(MODELS,o.model)+'</select></label>'+'<div id="mb336-effort-row" class="rd-nai-f rd-st-wide mb336-effort-row"><span>V5 생성 모드</span><div class="mb336-effort-seg" role="group" aria-label="V5 Effort 모드"><button type="button" id="rd-nai-effort-high" class="mb336-effort-btn" data-effort="high" aria-pressed="'+(o.effort!=='medium'?'true':'false')+'">High (고화질)</button><button type="button" id="rd-nai-effort-medium" class="mb336-effort-btn" data-effort="medium" aria-pressed="'+(o.effort==='medium'?'true':'false')+'">V5M (14스텝·빠름)</button></div><p id="mb336-effort-note" class="rd-nai-note" hidden>V5M 모드: 14스텝·Euler A 고정, 커스텀 UC는 -3::강조::로 자동 변환돼요.</p></div>'+
            '<div class="rd-nai-f"><div class="rd-st-lock-head"><span>스텝 <b id="rd-nai-steps-v">'+esc(o.steps)+'</b></span><button type="button" id="rd-nai-stepslock" class="rd-st-lock-btn" aria-pressed="'+(o.stepsLock?"true":"false")+'" aria-label="스텝 잠금" title="스텝 고정/해제">'+(o.stepsLock?SVG_ICO_LOCK:SVG_ICO_UNLOCK)+'</button></div><input id="rd-nai-steps-r" type="range" min="1" max="50" step="1" value="'+esc(o.steps)+'" aria-label="스텝 슬라이더"'+(o.stepsLock?" disabled":"")+'><input id="rd-nai-steps" aria-label="스텝" type="number" min="1" max="50" step="1" value="'+esc(o.steps)+'"'+(o.stepsLock?" disabled":"")+'></div>'+
            '<div class="rd-nai-f"><div class="rd-st-lock-head"><span>가이던스(CFG) <b id="rd-nai-scale-v">'+esc(o.scale)+'</b></span><button type="button" id="rd-nai-scalelock" class="rd-st-lock-btn" aria-pressed="'+(o.scaleLock?"true":"false")+'" aria-label="가이던스 잠금" title="가이던스(CFG) 고정/해제">'+(o.scaleLock?SVG_ICO_LOCK:SVG_ICO_UNLOCK)+'</button></div><input id="rd-nai-scale-r" type="range" min="0" max="10" step="0.1" value="'+esc(o.scale)+'" aria-label="CFG 슬라이더"'+(o.scaleLock?" disabled":"")+'><input id="rd-nai-scale" aria-label="가이던스(CFG)" type="number" min="0" max="10" step="0.1" value="'+esc(o.scale)+'"'+(o.scaleLock?" disabled":"")+'></div>'+
            '<div class="rd-nai-f rd-st-wide"><span>시드</span><div class="rd-st-seed"><input id="rd-nai-seed" type="text" inputmode="numeric" min="0" max="4294967295" step="1" placeholder="매번 랜덤" value="'+esc(o.seed)+'" aria-label="시드">'+
              '<button type="button" id="rd-nai-seedrand" class="rd-nai-btn ghost mb5153-ico-btn" hidden aria-label="새 랜덤 시드">'+SVG_ICO_DICE+'<span>새 시드</span></button>'+
              '<button type="button" id="rd-nai-seedlock" class="rd-nai-btn ghost mb5153-ico-btn" hidden aria-pressed="'+(o.seedLock?"true":"false")+'">'+(o.seedLock?(SVG_ICO_LOCK+"<span>고정</span>"):(SVG_ICO_UNLOCK+"<span>랜덤</span>"))+'</button></div></div>'+
            '<details id="rd-nai-param-inline" class="flow-param-inline"><summary><span>권장 파라미터 안내</span><span aria-hidden="true">▾</span></summary><div id="rd-nai-param-badges" class="flow-param-badges"></div></details>'+
          '</div>'+
          '<details id="mb338-ref-sec" class="rd-st-sec mb338-sec"><summary><span class="mb5153-sum-lbl">'+SVG_ICO_REF+'<span>V5 정밀 · 의상 레퍼런스</span></span><span id="mb338-ref-sum" class="rd-st-sum">0/3</span></summary>'+
            '<div class="mb338-ref-acts"><input id="mb338-ref-file" type="file" accept="image/*" hidden>'+
              '<button type="button" id="mb338-ref-file-btn" class="rd-nai-btn ghost mb338-act-btn">+ 이미지 추가</button>'+
              '<button type="button" id="mb338-ref-cur-btn" class="rd-nai-btn ghost mb338-act-btn" disabled>현재 그림 추가</button></div>'+
            '<p id="mb338-ref-note" class="rd-nai-note">장당 +5 Anlas · 캐릭터/화풍/의상(V5) 정밀 유지 (인페인트에는 자동 제외)</p>'+
            '<div id="mb338-ref-list" class="mb338-ref-list"></div></details>'+
          '<details id="mb338-coord-sec" class="rd-st-sec mb338-sec"><summary><span class="mb5153-sum-lbl">'+SVG_ICO_PIN+'<span>캐릭터 2D 좌표 패드</span></span><span id="mb338-coord-sum" class="rd-st-sum">AI 자동</span></summary>'+
            '<div class="mb338-coord-top"><span id="mb338-coord-readout" class="rd-nai-note">AI 자동 배치</span>'+
              '<button type="button" id="mb338-coord-reset" class="rd-nai-btn ghost mb338-act-btn" disabled>AI 자동(초기화)</button></div>'+
            '<div id="mb338-coord-pad" class="mb338-coord-pad" aria-label="캐릭터 2D 좌표 배치 패드"></div></details>'+
          '<details class="rd-st-sec rd-st-adv"><summary><span>고급 설정</span><span class="rd-st-sum">샘플러 · 노이즈 · 스트리밍</span></summary><div class="rd-st-grid">'+
            '<label class="rd-nai-f rd-st-wide"><span>샘플러</span><select id="rd-nai-sampler">'+opt(SAMPLERS,o.sampler)+'</select></label>'+
            '<label class="rd-nai-f rd-st-wide"><span>노이즈 스케줄 <em id="mb570-noise-hint" class="rd-nai-note" style="font-style:normal;margin-left:6px"></em></span><select id="rd-nai-noise">'+opt(NOISE,o.noise)+'</select></label>'+
            '<label class="rd-nai-f rd-st-wide"><span>CFG 리스케일 <b id="rd-nai-rescale-v">'+esc(o.rescale)+'</b></span><input id="rd-nai-rescale" type="range" min="0" max="1" step="0.02" value="'+esc(o.rescale)+'"></label>'+
            '<label class="rd-nai-f rd-st-wide mb338-chk-row"><input id="rd-nai-variety" type="checkbox"'+(o.varietyPlus?' checked':'')+'><span>Variety+ (구도·얼굴 다양성 강화 · V4/V4.5 무료 · V5 자동)</span></label>'+
            '<label class="rd-nai-f rd-st-wide mb338-chk-row"><input id="rd-nai-decrisp" type="checkbox"'+(o.decrisp?' checked':'')+'><span>Decrisp (고CFG 색 번짐·과포화 완화 · V4/V4.5)</span></label>'+
            '<label class="rd-nai-f rd-st-wide"><span>인페인트 엔진</span><select id="rd-nai-inpaint-v5"><option value="v5"'+(o.inpaintV5!==false?' selected':'')+'>V5 네이티브 인페인트 (권장)</option><option value="v45"'+(o.inpaintV5===false?' selected':'')+'>V4.5 인페인트 (호환 폴백)</option></select></label>'+
            '<label class="rd-nai-f rd-st-wide mb338-chk-row"><input id="rd-nai-stream" type="checkbox"'+(o.streamPreview!==false?' checked':'')+'><span>실시간 스트리밍 프리뷰 (생성 중 단계별 미리보기)</span></label>'+
            '<div id="mb570-vibe-sec" class="rd-nai-f rd-st-wide mb570-vibe-sec"><span class="mb5153-sum-lbl">'+SVG_ICO_VIBE+'<span>Vibe Transfer (화풍·색감 전이 · V4/V4.5)</span></span><div class="mb338-ref-acts"><input id="mb570-vibe-file" type="file" accept="image/*" hidden><button type="button" id="mb570-vibe-add" class="rd-nai-btn ghost mb338-act-btn">+ 화풍 이미지 추가 (최대 2장)</button><button type="button" id="mb570-vibe-clear" class="rd-nai-btn ghost mb338-act-btn" hidden>비우기</button></div><div id="mb570-vibe-list" class="mb338-ref-list"></div></div>'+
          '</div></details>'+
        '</section>'+
      '</div>'+
      '<div class="rd-st-foot">'+
        '<button type="button" id="mb315-stop-rest" class="rd-nai-btn ghost mb315-stop-rest" hidden>남은 취소</button>'+
        '<button type="button" id="rd-nai-cancel" class="rd-nai-btn ghost" hidden>취소</button>'+
        '<button type="button" id="rd-nai-go" class="rd-st-go">생성</button></div>'+
      '</div>';
    host.append(m);
    const batchRow=studioNode("div",undefined,"mb315-batch-row");batchRow.id="mb315-batch-row";
    const batchSeg=studioNode("div",undefined,"mb315-batch-seg");batchSeg.id="mb315-batch-seg";
    batchSeg.setAttribute("role","group");batchSeg.setAttribute("aria-label","연속 생성 장수");
    for(const n of [1,2,4]){
      const pick=studioNode("button","×"+n,"mb315-batch-btn");pick.type="button";
      pick.dataset.batch=String(n);pick.setAttribute("aria-pressed",String(n===1));batchSeg.append(pick);
    }
    const allShotPick=studioNode("button","샷전체","mb315-batch-btn mb315-batch-allshots");allShotPick.type="button";
    allShotPick.dataset.batch="all-shots";allShotPick.setAttribute("aria-pressed","false");batchSeg.append(allShotPick);
    const batchGo=studioNode("button","","rd-st-go");batchGo.type="button";batchGo.id="mb315-batch-go";
    const goPill=studioNode("button","~0 토큰 · 무료","mb590-go-pill");
    goPill.type="button";goPill.id="mb590-go-pill";
    goPill.dataset.tokWarn="ok";goPill.dataset.hasConflict="0";
    goPill.setAttribute("aria-label","프롬프트 토큰·비용·충돌 점검");
    const showGoLintToast=()=>{
      const pairs=goPill._conflicts||[];
      const reason=goPill._costReason||"";
      if(pairs.length){
        toast("충돌 태그: "+pairs.slice(0,4).map(([a,b])=>a+" ↔ "+b).join(", ")+(reason?" · "+reason:""),"warn");
      }else{
        toast("프롬프트 점검: "+(goPill.textContent||"정상")+(reason?" ("+reason+")":""),"info");
      }
    };
    goPill.addEventListener("click",e=>{e.stopPropagation();showGoLintToast();});
    const goLabel=studioNode("span","이미지 생성","mb590-go-label");
    batchGo.append(goLabel);
    batchSeg.hidden=true;
    batchGo.addEventListener("click",()=>{batchCount=1;batchAllShots=false;generateConfigured();});batchRow.append(batchSeg,goPill,batchGo);
    m.querySelector(".rd-st-foot").prepend(batchRow);
    const dlBtn=$("rd-nai-dl");
    if(dlBtn){
      const fsBtn=studioNode("button","⛶","rd-st-ic rd-st-res-act");
      fsBtn.type="button";fsBtn.id="rd-nai-fs";fsBtn.disabled=true;
      fsBtn.setAttribute("aria-label","전체화면 보기");fsBtn.title="전체화면 보기";
      const cpBtn=studioNode("button","📋","rd-st-ic rd-st-res-act");
      cpBtn.type="button";cpBtn.id="rd-nai-copy";cpBtn.disabled=true;
      cpBtn.setAttribute("aria-label","프롬프트 복사");cpBtn.title="프롬프트 복사";
      dlBtn.before(fsBtn,cpBtn);
    }
    const szList=$("rd-nai-sizes");
    if(szList){
      const autoBar=studioNode("div",undefined,"rd-sz-auto-bar");autoBar.id="rd-sz-auto-bar";
      const autoBtn=studioNode("button","자동 크기","rd-sz-auto-btn");autoBtn.type="button";autoBtn.id="rd-nai-autosize";
      autoBtn.setAttribute("aria-pressed",String(Boolean(o.autoSize)));
      autoBtn.setAttribute("aria-label","구도·샷 맞춤 크기 자동 연동");
      const reasonEl=studioNode("span","","rd-sz-auto-reason");reasonEl.id="rd-nai-autoreason";
      autoBar.append(autoBtn,reasonEl);
      szList.before(autoBar);
    }
    const results=studioNode("section",undefined,"pose-ab-grid");
    results.id="pose-ab-results";results.hidden=true;results.setAttribute("aria-label","A/B 생성 결과");
    const stEl=$("rd-nai-stage");
    stEl.before(results);
    mountStageWave3(stEl);
    const refFile=$("mb338-ref-file"),refFileBtn=$("mb338-ref-file-btn"),refCurBtn=$("mb338-ref-cur-btn"),coordReset=$("mb338-coord-reset");
    if(refFileBtn&&refFile)refFileBtn.addEventListener("click",()=>refFile.click());
    if(refFile)refFile.addEventListener("change",async ()=>{
      const f=refFile.files&&refFile.files[0];refFile.value="";if(!f)return;
      try{
        const enc=await encodeRefImageTo1MP(f);
        if(addPreciseRefItem({b64:enc.b64,thumbUrl:enc.thumbUrl,type:"character",strength:1.0,label:f.name||"레퍼런스"}))toast("레퍼런스 이미지를 추가했어요","ok");
        else if(enc.thumbUrl&&enc.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(enc.thumbUrl);}catch(_){}}
      }catch(e){toast(e.message||"레퍼런스 이미지를 불러오지 못했어요","warn");}
    });
    if(refCurBtn)refCurBtn.addEventListener("click",async ()=>{
      if(!curBlob){toast("먼저 이미지를 생성하거나 불러와 주세요","warn");return;}
      try{
        const enc=await encodeRefImageTo1MP(curBlob);
        if(addPreciseRefItem({b64:enc.b64,thumbUrl:enc.thumbUrl,type:"character",strength:1.0,label:"현재 그림"}))toast("현재 그림을 레퍼런스로 추가했어요","ok");
        else if(enc.thumbUrl&&enc.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(enc.thumbUrl);}catch(_){}}
      }catch(e){toast(e.message||"현재 그림을 레퍼런스로 변환하지 못했어요","warn");}
    });
    if(coordReset)coordReset.addEventListener("click",()=>{clearCustomCoords();toast("캐릭터 좌표를 AI 자동으로 초기화했어요","ok");});
    const out=$("output-blocks");
    if(out)new MutationObserver(()=>updateCost()).observe(out,{childList:true,subtree:true,characterData:true});
    m.addEventListener("input",e=>{if(!e.isComposing&&e.target.closest?.("#rd-v27-prompts"))updateCost();});
    paintSizes();refreshSettings();paintPreciseRefs();paintCoordPad();
  }
  function updateCost(o=getOpts()){
    const isV5Model=/^nai-diffusion-5/i.test(String(o.model||""));
    const freeNow=isFree(o)&&(!vibeRefs.length||isV5Model);
    const pillEl=$("mb590-go-pill")||$("mb315-batch-go")?.querySelector(".mb590-go-pill");
    if(pillEl){
      let pNow;
      try{pNow=studioMode==="manual"?readStudioPrompt():readPrompt(false,true);}catch(_){return;}
      const allPos=[pNow?.pos||"",...(pNow?.chars||[]).map(c=>c.text||"")].filter(Boolean).join(", ");
      const words=allPos.trim()?allPos.trim().split(/[\s,]+/).filter(Boolean).length:0;
      const estTok=words?Math.max(1,Math.round(words*1.25)):0;
      const tokLvl=estTok>450?"over":estTok>225?"near":"ok";
      const [cw,ch]=String(o.size||"").split("x").map(Number);
      const effSt=(!preciseRefs.length&&/^nai-diffusion-5-full/i.test(String(o.model||""))&&o.effort==="medium")?14:+o.steps;
      const costReasons=[];
      if(preciseRefs.length)costReasons.push("정밀 레퍼런스 "+preciseRefs.length+"장");
      if(cw*ch>FREE_PIXELS)costReasons.push("해상도 1024×1024 초과");
      if(effSt>FREE_STEPS)costReasons.push("28스텝 초과");
      if(vibeRefs.length&&!isV5Model)costReasons.push("Vibe Transfer");
      const costTxt=preciseRefs.length?("+"+(preciseRefs.length*5)+" Anlas"):(freeNow?"무료":"유료");
      const promptSets=[collectPositiveTags(pNow?.pos||"",new Set()),...(pNow?.chars||[]).map(c=>collectPositiveTags(c.text||"",new Set()))];
      const pairs=[];
      const seenPair=new Set();
      const ants=(typeof mb560Antonyms!=="undefined"&&Array.isArray(mb560Antonyms))?mb560Antonyms:[];
      for(const [a,b] of ants){
        const na=String(a||"").toLowerCase().replace(/_/g," "),nb=String(b||"").toLowerCase().replace(/_/g," ");
        if(!na||!nb)continue;
        const pk=na+"|"+nb;
        if(!seenPair.has(pk)&&promptSets.some(ts=>ts.has(na)&&ts.has(nb))){seenPair.add(pk);pairs.push([a,b]);}
      }
      pillEl._conflicts=pairs;
      pillEl._costReason=costReasons.join(" · ");
      pillEl.dataset.tokWarn=tokLvl;
      pillEl.dataset.hasConflict=pairs.length?"1":"0";
      const parts=["~"+estTok+" 토큰",costTxt];
      if(pairs.length)parts.push("충돌 "+pairs.length+"건");
      const next=parts.join(" · ");
      if(pillEl.textContent!==next)pillEl.textContent=next;
    }
  }
  function refreshSettings(){
    const k=getKey();
    [$("rd-nai-keystate"),$("rd-nai-keystate-menu")].forEach(st=>{if(st){st.textContent=k?"키 있음":"키 없음";st.classList.toggle("on",!!k);}});
    const info=$("rd-nai-keyinfo");if(info)info.textContent=k?mask(k):"저장된 키 없음";
    const f=$("rd-nai-keyforget");if(f)f.disabled=!k;
    const o=$("rd-nai-steps")?readForm():getOpts();
    const autoBtn=$("rd-nai-autosize"), reasonEl=$("rd-nai-autoreason");
    const rec=recommendSizeForScene();
    if(autoBtn){
      autoBtn.setAttribute("aria-pressed",String(Boolean(o.autoSize)));
      autoBtn.textContent=o.autoSize?"자동 크기 ON":"자동 크기 OFF";
    }
    if(reasonEl){
      reasonEl.textContent=o.autoSize?("자동 · "+rec.label+" ("+rec.reason+")"):("수동 · 추천: "+rec.label);
    }
    const c=$("rd-nai-cost");if(c){const free=isFree(o);c.className="rd-nai-cost "+(free?"free":"paid");
      const [cw,ch]=String(o.size||"").split("x").map(Number);
      const effSt=(!preciseRefs.length&&/^nai-diffusion-5-full/i.test(String(o.model||""))&&o.effort==="medium")?14:+o.steps;
      const extraReasons=[cw*ch>FREE_PIXELS?"해상도 초과":"",effSt>FREE_STEPS?"28스텝 초과":""].filter(Boolean);
      c.textContent=preciseRefs.length?("Anlas 소모 (+"+(preciseRefs.length*5)+" · 레퍼런스 "+preciseRefs.length+"장"+(extraReasons.length?" · "+extraReasons.join(" · "):"")+")"):(free?"Opus 무료 조건 범위":"Anlas 소모 범위 ("+(extraReasons.join(" · ")||"유료 조건")+")");
      c.title=preciseRefs.length?("정밀 레퍼런스 장당 +5 Anlas 소모"+(extraReasons.length?" + "+extraReasons.join(", "):"")):(free?"1장 · 1024×1024 면적 이하 · 28스텝 이하":"1024×1024 면적 초과 또는 28스텝 초과");}
    paintPreciseRefs();paintCoordPad();
    const sl=$("rd-nai-seedlock");if(sl){const on=sl.getAttribute("aria-pressed")==="true";sl.replaceChildren(createLockIconEl(on),studioNode("span",on?"고정":"랜덤"));sl.classList.toggle("on",on);}
    for(const [k,lbl] of [["steps","스텝"],["scale","가이던스"]]){
      const lb=$("rd-nai-"+k+"lock");
      const on=lb?lb.getAttribute("aria-pressed")==="true":Boolean(getOpts()[k+"Lock"]);
      if(lb){lb.replaceChildren(createLockIconEl(on));lb.classList.toggle("on",on);lb.setAttribute("aria-label",lbl+(on?" 잠금 해제":" 잠금"));}
      const r=$("rd-nai-"+k+"-r"),num=$("rd-nai-"+k);
      if(r)r.disabled=on;if(num)num.disabled=on;
    }
    const isV5Full=/^nai-diffusion-5-full/i.test(String(o.model||""));
    const userV5M=isV5Full&&o.effort==="medium";
    const isV5M=userV5M&&preciseRefs.length===0;
    const effRow=$("mb336-effort-row"),effH=$("rd-nai-effort-high"),effM=$("rd-nai-effort-medium"),effNote=$("mb336-effort-note");
    if(effRow)effRow.hidden=!isV5Full;
    if(effH)effH.setAttribute("aria-pressed",String(!userV5M));
    if(effM)effM.setAttribute("aria-pressed",String(userV5M));
    if(effNote)effNote.hidden=!isV5M;
    if(isV5M){
      for(const id of ["rd-nai-steps-r","rd-nai-steps","rd-nai-sampler","rd-nai-rescale"]){const el=$(id);if(el)el.disabled=true;}
    }else{
      for(const id of ["rd-nai-sampler","rd-nai-rescale"]){const el=$(id);if(el)el.disabled=false;}
    }
    ["steps","scale","rescale"].forEach(n=>{const v=$("rd-nai-"+n+"-v"),i=$("rd-nai-"+n);if(v&&i)v.textContent=n==="steps"&&isV5M?"14 (V5M)":i.value;});
    const isV5Any=/^nai-diffusion-5/i.test(String(o.model||""));
    const nSel=$("rd-nai-noise"),nHint=$("mb570-noise-hint");
    if(nSel){for(const optEl of nSel.options){optEl.disabled=isV5Any&&optEl.value!=="karras"&&optEl.value!=="native";}if(isV5Any&&nSel.value!=="karras"&&nSel.value!=="native")nSel.value="karras";}
    if(nHint)nHint.textContent=isV5Any?"V5는 Karras·Native 지원":"";
    const bGo=$("mb315-batch-go");
    const freeNow=isFree(o)&&(!vibeRefs.length||isV5Any);
    if(bGo){
      if(!busy){
        const baseTxt=batchAllShots?"샷 전체 생성":(batchCount>1?"이미지 생성 ×"+batchCount:"이미지 생성");
        const lblEl=bGo.querySelector(".mb590-go-label");
        if(lblEl)lblEl.textContent=baseTxt;
        bGo.dataset.costState=freeNow?"free":"paid";
      }
    }
    updateCost(o);
    if(typeof paintVibeRefs==="function")paintVibeRefs();
    const pb=$("rd-nai-param-badges"),pg=$("param-guide");
    if(pb&&pg){
      pb.replaceChildren(...[...pg.querySelectorAll(".step-badge")].map(s=>{const sp=document.createElement("span");sp.className="step-badge";sp.textContent=s.textContent;return sp;}));
      if(!pb.childElementCount){const sp=document.createElement("span");sp.className="rd-nai-note";sp.textContent="장면을 선택하면 권장 파라미터가 표시돼요.";pb.append(sp);}
    }
    if(!abMode&&cur&&cur.meta&&$("rd-nai-meta-seed")){
      paintStageMeta(cur.meta,poseShotABLabel(cur.meta));
    }
  }
  function readForm(){
    const g=id=>{const e=$(id);return e?e.value:undefined;};
    const o=getOpts();
    const lockEl=$("rd-nai-seedlock"),stLockEl=$("rd-nai-stepslock"),scLockEl=$("rd-nai-scalelock"),autoEl=$("rd-nai-autosize");
    const stepsLock=stLockEl?stLockEl.getAttribute("aria-pressed")==="true":Boolean(o.stepsLock);
    const scaleLock=scLockEl?scLockEl.getAttribute("aria-pressed")==="true":Boolean(o.scaleLock);
    const autoSize=autoEl?autoEl.getAttribute("aria-pressed")==="true":Boolean(o.autoSize);
    const ucPreset="none";
    const effM=$("rd-nai-effort-medium");
    const effort=effM?(effM.getAttribute("aria-pressed")==="true"?"medium":"high"):(o.effort||"high");
    const inpSel=$("rd-nai-inpaint-v5");
    const inpaintV5=inpSel?inpSel.value!=="v45":(o.inpaintV5!==false);
    const stChk=$("rd-nai-stream");
    const streamPreview=stChk?Boolean(stChk.checked):(o.streamPreview!==false);
    const varChk=$("rd-nai-variety"),decChk=$("rd-nai-decrisp");
    const varietyPlus=varChk?Boolean(varChk.checked):Boolean(o.varietyPlus);
    const decrisp=decChk?Boolean(decChk.checked):Boolean(o.decrisp);
    const n={model:g("rd-nai-model")||o.model,effort,v5mUcToNeg:o.v5mUcToNeg!==false,inpaintV5,streamPreview,varietyPlus,decrisp,ucPreset,qualityToggle:false,qualityPreset:o.qualityPreset||DEF.qualityPreset,customQuality:String(o.customQuality||""),customUc:String(o.customUc||""),size:g("rd-nai-size")||o.size,autoSize,
      steps:stepsLock?o.steps:Math.max(1,Math.min(50,parseInt(g("rd-nai-steps"),10)||DEF.steps)),stepsLock,
      scale:scaleLock?o.scale:Math.max(0,Math.min(10,parseFloat(g("rd-nai-scale"))||0)),scaleLock,
      sampler:g("rd-nai-sampler")||o.sampler,seed:(g("rd-nai-seed")??o.seed??"").trim(),
      seedLock:lockEl?lockEl.getAttribute("aria-pressed")==="true":o.seedLock,
      noise:NOISE.some(x=>x[0]===g("rd-nai-noise"))?g("rd-nai-noise"):o.noise,
      rescale:Math.max(0,Math.min(1,parseFloat(g("rd-nai-rescale")??o.rescale)||0))};
    if(n.seed!==""&&!/^\d+$/.test(n.seed))n.seed="";
    if(!/^\d+x\d+$/.test(n.size))n.size=DEF.size;
    return n;
  }
  function buildGenButton(){
    if($("rd-nai-gen"))return;
    const all=$("copybar-all");const host=all?all.parentElement:document.querySelector(".copybar-btns");if(!host)return;
    const b=document.createElement("button");b.type="button";b.id="rd-nai-gen";b.className="rd-nai-gen";b.setAttribute("data-nai-ephemeral","");
    b.title="NAI 생성 창 열기 (그림은 창 안에서 생성)";b.innerHTML='<span class="rd-nai-ico" aria-hidden="true">🎨</span><span class="rd-nai-lbl">생성 창</span>';
    host.append(b);
  }
  let curUrl=null,cur=null,curBlob=null,busy=false,curAC=null,cancelled=false;
  function showPoseShotABResult(rec,blob,index){
    const host=$("pose-ab-results");
    host.hidden=false;
    const label=poseShotAB.titles[index];
    const card=studioNode("article",undefined,"pose-ab-card");
    const image=studioNode("img");
    image.alt=label;
    image.src=URL.createObjectURL(blob);
    const choose=studioNode("button",label,"rd-nai-btn ghost pose-ab-result");
    choose.type="button";
    choose.addEventListener("click",()=>showRec(rec,blob));
    card.append(image,choose);host.append(card);
  }
  function clearPoseShotABResults(){
    const host=$("pose-ab-results");
    for(const image of host.querySelectorAll("img"))URL.revokeObjectURL(image.src);
    host.replaceChildren();host.hidden=true;
  }
  function poseShotABLabel(meta){
    return meta.poseShotAB==="A"?"A(기존)":meta.poseShotAB==="B"?"B(개선)":"";
  }

  function openModal(){buildModal();const wasHidden=$("rd-nai-modal").hidden;if(window.rdV30Route)window.rdV30Route("studio");else{$("rd-nai-modal").hidden=false;document.body.classList.add("rd-nai-open");}buildSourceSwitch();syncAutoSize();paintHist();syncPinBtn();
    syncOfflineBar();const kd=$("rd-nai-settings");if(kd)kd.open=!getKey();window.rdFlowSyncGenTop?.();window.rdFlowSyncRefine?.(cur);
    if(!cur&&!busy&&$("rd-nai-stage").childElementCount===0)showState("idle",'<div class="rd-nai-ph" aria-hidden="true"></div><p>생성된 이미지가 여기에 표시돼요.</p>');}
  function closeModal(silent=false){if(window.rdV30Route){if(!silent&&window.rdV30Current()==="studio")window.rdV30Route("home");return;}const m=$("rd-nai-modal");if(m)m.hidden=true;document.body.classList.remove("rd-nai-open");}
  function syncOfflineBar(){
    const bar=$("mb315-offline-bar");
    if(bar)bar.hidden=(typeof navigator!=="undefined"&&navigator.onLine===false)?false:true;
  }
  window.addEventListener("online",syncOfflineBar);
  window.addEventListener("offline",()=>{syncOfflineBar();toast("오프라인 상태예요. 연결을 확인해 주세요.","warn");});
  function showState(kind,html){const s=$("rd-nai-stage");s.className="rd-nai-stage "+kind;
    if(kind==="busy"&&cur&&curUrl&&$("pose-ab-results").hidden){
      s.classList.add("mb315-has-bg");
      s.innerHTML=html;
      const pic=studioNode("img",undefined,"mb315-busy-bg");pic.alt="";pic.setAttribute("aria-hidden","true");pic.src=curUrl;
      const overlay=studioNode("div",undefined,"mb315-busy-ov");overlay.append(...s.childNodes);s.replaceChildren(pic,overlay);
    }else{
      s.innerHTML=html;
      if(kind!=="img"&&kind!=="busy"&&cur&&curUrl&&$("pose-ab-results").hidden){
        const prior=studioNode("figure");const pic=studioNode("img");pic.alt="직전 성공 결과";pic.src=curUrl;pic.style.maxHeight="180px";
        prior.append(studioNode("figcaption","직전 성공 결과 · 시드 "+(cur.meta.seed??"기록 없음")),pic);s.append(prior);
      }
    }
    if(kind!=="img"){const sz=readForm().size.split("x").map(Number);s.style.setProperty("--ar",sz[0]+"/"+sz[1]);}}
  function showRec(rec,blob,opts={}){
    stopHoldCompare();
    if(curUrl)URL.revokeObjectURL(curUrl);cur=rec;curBlob=blob;curUrl=URL.createObjectURL(blob);
    showState("img","");
    const stage=$("rd-nai-stage");
    const imgEl=document.createElement("img");
    imgEl.id="rd-nai-img";imgEl.alt="생성된 이미지";imgEl.src=curUrl;imgEl.title="더블탭하여 전체화면 보기";imgEl.tabIndex=0;imgEl.setAttribute("role","button");
    if(opts.reveal)imgEl.className="mb316-reveal";
    stage.replaceChildren(imgEl);
    const p=rec.meta;
    [...$("pose-ab-results").querySelectorAll("button")].forEach((button,index)=>button.setAttribute("aria-pressed",String("AB"[index]===p.poseShotAB)));
    const variant=poseShotABLabel(p);
    paintStageMeta(p,variant);
    $("rd-nai-dl").disabled=false;$("rd-nai-togal").disabled=!rec.saved;
    if($("rd-nai-fs"))$("rd-nai-fs").disabled=false;
    if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=false;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=false;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=false;
    if($("rd-nai-copy"))$("rd-nai-copy").disabled=false;
    syncPinBtn();
    paintHist();window.rdFlowSyncRefine?.(rec);
  }
  function paintStageMeta(p,variant){
    const metaEl=$("rd-nai-meta");if(!metaEl)return;
    metaEl.replaceChildren();
    const head=(variant?variant+" · ":"")+(MODELS.find(x=>x[0]===p.model)||[0,p.model])[1]+" · "+p.width+"×"+p.height+" · "+p.steps+"스텝 · CFG "+p.scale;
    metaEl.append(document.createTextNode(head));
    if(p.seed!==undefined&&p.seed!==null&&String(p.seed)!==""){
      const seedStr=String(p.seed);
      const o=$("rd-nai-steps")?readForm():getOpts();
      const locked=Boolean(o.seedLock&&String(o.seed??"")===seedStr);
      const btn=document.createElement("button");
      btn.type="button";btn.id="rd-nai-meta-seed";
      btn.className="mb322-seed-pill"+(locked?" on":"");
      btn.setAttribute("aria-pressed",String(locked));
      btn.title="탭하여 시드 복사 및 고정 전환";
      btn.textContent=(locked?"🔒 시드 ":"시드 ")+seedStr+(locked?" 고정됨":" · 고정");
      btn.addEventListener("click",()=>{
        const curO=$("rd-nai-steps")?readForm():getOpts();
        const wasLocked=Boolean(curO.seedLock&&String(curO.seed??"")===seedStr);
        const res=setUnifiedSeedLock(!wasLocked,seedStr);
        try{copyText(seedStr,"시드");}catch(_){}
        toast(res.locked?"🔒 시드 "+res.seed+" 복사 · 고정됨 (해제 전까지 유지)":"시드 고정 해제됨");
      });
      metaEl.append(btn);
    }
  }
  function getLockedSeedState(){
    const o=$("rd-nai-steps")?readForm():getOpts();
    const locked=Boolean(o.seedLock&&o.seed!==undefined&&o.seed!==null&&String(o.seed).trim()!=="");
    return {locked,seed:locked?String(o.seed).trim():""};
  }
  function setUnifiedSeedLock(on,explicitSeed){
    const curO=$("rd-nai-steps")?readForm():getOpts();
    const seedInp=$("rd-nai-seed"),lockBtn=$("rd-nai-seedlock");
    if(on){
      const raw=explicitSeed!==undefined&&explicitSeed!==null&&String(explicitSeed).trim()!==""
        ?String(explicitSeed).trim()
        :(cur?.meta?.seed!=null&&String(cur.meta.seed).trim()!==""?String(cur.meta.seed).trim():String(curO.seed||"").trim());
      const num=Number(raw);
      if(!raw||!Number.isInteger(num)||num<0||num>4294967295){
        return {locked:false,seed:"",error:"고정할 시드가 없어요. 먼저 이미지를 뽑거나 히스토리 사진을 선택해 주세요."};
      }
      const sStr=String(num);
      refineSeedLock=true;
      if(seedInp)seedInp.value=sStr;
      if(lockBtn)lockBtn.setAttribute("aria-pressed","true");
      saveOpts(Object.assign({},curO,{seed:sStr,seedLock:true}));
      refreshSettings();
      if(cur?.meta)paintStageMeta(cur.meta,poseShotABLabel(cur.meta));
      window.rdFlowSyncStudioBadges?.();
      window.rdFlowSyncRefine?.(cur);
      return {locked:true,seed:sStr};
    }
    refineSeedLock=false;
    if(lockBtn)lockBtn.setAttribute("aria-pressed","false");
    saveOpts(Object.assign({},curO,{seedLock:false}));
    refreshSettings();
    if(cur?.meta)paintStageMeta(cur.meta,poseShotABLabel(cur.meta));
    window.rdFlowSyncStudioBadges?.();
    window.rdFlowSyncRefine?.(cur);
    return {locked:false,seed:""};
  }
  let refineGroupId="",refineSeedLock=Boolean(getOpts().seedLock&&String(getOpts().seed||"").trim()!==""),batchCount=1,batchAllShots=false,stopAfterCurrent=false,lastGenTapAt=0;
  let histItems=[],histLimit=12,stageSwipeAt=0;
  let abMode=false,abView="tap",abSplit=50,abIds=[null,null],abActive="A",abUrls={A:null,B:null},abRecs={A:null,B:null};
  const SVG_TRASH=[{"viewBox":"0 0 24 24","width":"18","height":"18","fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"},[["path",{"d":"M3 6h18"}],["path",{"d":"M8 6V4h8v2"}],["path",{"d":"M6 6l1 14h10l1-14"}],["path",{"d":"M10 11v6"}],["path",{"d":"M14 11v6"}]]];
  const SVG_LOCK_MINI=[{"viewBox":"0 0 24 24","width":"11","height":"11","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"},[["rect",{"x":"5","y":"11","width":"14","height":"10","rx":"2"}],["path",{"d":"M8 11V7a4 4 0 0 1 8 0v4"}]]];
  const SVG_REFINE_MINI=[{"viewBox":"0 0 24 24","width":"11","height":"11","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"},[["path",{"d":"M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2Z"}]]];
  function makeHistoryIcon([attrs,shapes]){
    const ns="http://www.w3.org/2000/svg";
    const icon=document.createElementNS(ns,"svg");
    for(const [name,value] of Object.entries(attrs))icon.setAttribute(name,value);
    for(const [tag,attributes] of shapes){
      const shape=document.createElementNS(ns,tag);
      for(const [name,value] of Object.entries(attributes))shape.setAttribute(name,value);
      icon.append(shape);
    }
    return icon;
  }
  function newRefineGroup(){refineGroupId="rg_"+Date.now().toString(36)+"_"+randU32().toString(36).slice(0,4);return refineGroupId;}
  function alignStageToView(){
    const stage=$("rd-nai-stage");if(!stage)return;
    const rect=stage.getBoundingClientRect();
    const vh=window.innerHeight||800;
    if(rect.top<56||rect.bottom>vh-64){
      try{stage.scrollIntoView({behavior:"smooth",block:"center",inline:"nearest"});}
      catch(_){stage.scrollIntoView({block:"center"});}
    }
  }
  function revokeABUrls(){
    if(abUrls.A){URL.revokeObjectURL(abUrls.A);abUrls.A=null;}
    if(abUrls.B){URL.revokeObjectURL(abUrls.B);abUrls.B=null;}
  }
  function exitABCompare(silent=false,force=false){
    if(!abMode&&!force)return;
    abMode=false;abView="tap";abSplit=50;abIds=[null,null];abActive="A";abRecs={A:null,B:null};
    revokeABUrls();
    const stage=$("rd-nai-stage");
    $("mb315-ab-pill")?.remove();
    $("mb316-curtain-wrap")?.remove();
    if(stage){delete stage.dataset.mb315Ab;delete stage.dataset.mb316Curtain;}
    if(!silent&&cur&&curBlob){
      const img=$("rd-nai-img");
      if(img&&curUrl)img.src=curUrl;
      const p=cur.meta||{};
      const variant=poseShotABLabel(p);
      paintStageMeta(p,variant);
    }
    paintHist();
  }
  function updateCurtainSplit(pct){
    abSplit=Math.max(5,Math.min(95,pct));
    const bImg=$("mb316-curtain-b"),line=$("mb316-curtain-line"),handle=$("mb316-curtain-handle");
    if(bImg)bImg.style.clipPath="inset(0 0 0 "+abSplit.toFixed(1)+"%)";
    if(line)line.style.left=abSplit.toFixed(1)+"%";
    if(handle)handle.style.left=abSplit.toFixed(1)+"%";
  }
  function paintABStage(){
    if(!abMode)return;
    const stage=$("rd-nai-stage");const img=$("rd-nai-img");
    const rec=abRecs[abActive];const url=abUrls[abActive];
    if(!stage||!img||!rec||!url)return;
    const idxA=histItems.findIndex(x=>x.id===abRecs.A?.id);
    const idxB=histItems.findIndex(x=>x.id===abRecs.B?.id);
    const numA=idxA>=0?(histItems.length-idxA):"?";
    const numB=idxB>=0?(histItems.length-idxB):"?";
    const num=abActive==="A"?numA:numB;
    let pill=$("mb315-ab-pill");
    if(!pill){
      pill=studioNode("div",undefined,"mb315-ab-pill");pill.id="mb315-ab-pill";
      const tag=studioNode("span","","mb315-ab-tag-txt");tag.id="mb315-ab-tag-txt";
      const hint=studioNode("span","탭해 전환","mb315-ab-hint");hint.id="mb315-ab-hint";
      const modeBtn=studioNode("button","커튼 비교","mb316-ab-mode");modeBtn.type="button";modeBtn.id="mb316-ab-mode";
      modeBtn.addEventListener("click",ev=>{
        ev.stopPropagation();
        abView=abView==="curtain"?"tap":"curtain";
        if(abView==="curtain")abSplit=50;
        paintABStage();
      });
      const done=studioNode("button","종료","mb315-ab-exit");done.type="button";done.id="mb315-ab-exit";
      done.addEventListener("click",ev=>{ev.stopPropagation();exitABCompare(false);});
      pill.append(tag,hint,modeBtn,done);
    }
    if(pill.nextSibling!==stage)stage.before(pill);
    const tagEl=$("mb315-ab-tag-txt"),hintEl=$("mb315-ab-hint"),modeEl=$("mb316-ab-mode");
    if(abView==="curtain"){
      stage.dataset.mb315Ab="curtain";stage.dataset.mb316Curtain="true";
      img.src=abUrls.A;
      let wrap=$("mb316-curtain-wrap");
      if(!wrap){
        wrap=studioNode("div",undefined,"mb316-curtain-wrap");wrap.id="mb316-curtain-wrap";
        const bImg=document.createElement("img");bImg.id="mb316-curtain-b";bImg.className="mb316-curtain-b";bImg.alt="비교 이미지 B";bImg.draggable=false;
        const line=studioNode("div",undefined,"mb316-curtain-line");line.id="mb316-curtain-line";
        const handle=studioNode("button",undefined,"mb316-curtain-handle");handle.type="button";handle.id="mb316-curtain-handle";handle.setAttribute("aria-label","비교 커튼 좌우 드래그");
        handle.textContent="◀ ▶";
        const lblA=studioNode("span","A","mb316-curtain-lbl left");lblA.id="mb316-curtain-la";
        const lblB=studioNode("span","B","mb316-curtain-lbl right");lblB.id="mb316-curtain-lb";
        wrap.append(bImg,line,handle,lblA,lblB);
        let dragging=false,dragId=null;
        const moveTo=clientX=>{
          const r=stage.getBoundingClientRect();
          if(r.width<=0)return;
          updateCurtainSplit(((clientX-r.left)/r.width)*100);
        };
        wrap.addEventListener("pointerdown",ev=>{
          dragging=true;dragId=ev.pointerId;
          try{wrap.setPointerCapture(ev.pointerId);}catch(_){}
          moveTo(ev.clientX);
        });
        wrap.addEventListener("pointermove",ev=>{if(dragging&&dragId===ev.pointerId)moveTo(ev.clientX);});
        const stopDrag=ev=>{if(dragId===ev.pointerId){dragging=false;dragId=null;}};
        wrap.addEventListener("pointerup",stopDrag);
        wrap.addEventListener("pointercancel",stopDrag);
        stage.append(wrap);
      }
      const bImg=$("mb316-curtain-b");if(bImg&&abUrls.B)bImg.src=abUrls.B;
      const la=$("mb316-curtain-la"),lb=$("mb316-curtain-lb");
      if(la)la.textContent="A · #"+numA;
      if(lb)lb.textContent="B · #"+numB;
      updateCurtainSplit(abSplit);
      if(tagEl)tagEl.textContent="A #"+numA+" ↔ B #"+numB;
      if(hintEl)hintEl.textContent="좌우 드래그";
      if(modeEl){modeEl.textContent="탭 전환";modeEl.setAttribute("aria-pressed","true");}
      $("rd-nai-meta").textContent="[커튼 비교] A #"+numA+" (시드 "+(abRecs.A?.meta?.seed??"")+") ↔ B #"+numB+" (시드 "+(abRecs.B?.meta?.seed??"")+")";
    }else{
      $("mb316-curtain-wrap")?.remove();
      delete stage.dataset.mb316Curtain;
      img.src=url;
      stage.dataset.mb315Ab=abActive;
      if(tagEl)tagEl.textContent=abActive+" · #"+num;
      if(hintEl)hintEl.textContent="탭해 전환";
      if(modeEl){modeEl.textContent="커튼 비교";modeEl.setAttribute("aria-pressed","false");}
      const p=rec.meta||{};
      $("rd-nai-meta").textContent="["+abActive+" · #"+num+"] "+(MODELS.find(x=>x[0]===p.model)||[0,p.model])[1]+" · "+p.width+"×"+p.height+" · 시드 "+(p.seed??"");
    }
    syncHistBar();
  }
  async function loadABSlot(slot,id){
    const rec=histItems.find(x=>x.id===id);if(!rec)return false;
    const blob=await galFull(id);if(!blob)return false;
    if(abUrls[slot])URL.revokeObjectURL(abUrls[slot]);
    abUrls[slot]=URL.createObjectURL(blob);
    abRecs[slot]=Object.assign({saved:true},rec);
    abIds[slot==="A"?0:1]=id;
    return true;
  }
  async function enterABCompare(){
    if(busy||abPending||histItems.length<2)return;
    stopHoldCompare();
    abPending=true;
    try{
      const curIdx=cur?histItems.findIndex(x=>x.id===cur.id):-1;
      const aIdx=curIdx>=0?curIdx:0;
      const bIdx=aIdx+1<histItems.length?aIdx+1:0;
      if(aIdx===bIdx)return;
      if(!cur||cur.id!==histItems[aIdx].id)await showFromGallery(histItems[aIdx].id,false,{scrollStage:false});
      const okA=await loadABSlot("A",histItems[aIdx].id);
      const okB=await loadABSlot("B",histItems[bIdx].id);
      if(!okA||!okB){exitABCompare(false,true);toast("비교할 이미지를 불러오지 못했어요","warn");return;}
      abMode=true;abActive="A";
      paintABStage();
      paintHist();
      alignStageToView();
      toast("A/B 비교 중 — 이미지를 탭하면 번갈아 볼 수 있어요");
    }finally{abPending=false;}
  }
  async function toggleABCompare(){
    if(abPending)return;
    if(abMode){exitABCompare(false);return;}
    await enterABCompare();
  }
  async function handleABThumbTap(id){
    if(abIds[0]===id){abActive="A";paintABStage();paintHist();alignStageToView();return;}
    if(abIds[1]===id){abActive="B";paintABStage();paintHist();alignStageToView();return;}
    const ok=await loadABSlot("B",id);
    if(ok){abActive="B";paintABStage();paintHist();alignStageToView();}
  }
  async function stepHistoryBy(delta){
    if(busy||abMode||histItems.length<2)return;
    const idx=cur?histItems.findIndex(x=>x.id===cur.id):-1;
    if(idx<0)return;
    const next=idx+delta;
    if(next<0){toast("가장 최근 기록이에요");return;}
    if(next>=histItems.length){toast("가장 처음 기록이에요");return;}
    await showFromGallery(histItems[next].id,true,{scrollStage:false,quiet:true});
    const activeBtn=$("rd-nai-hist")?.querySelector('.rd-nai-th[data-id="'+histItems[next].id+'"]');
    activeBtn?.scrollIntoView({behavior:"smooth",inline:"nearest",block:"nearest"});
  }
  let histDeletePending=false;
  async function deleteCurrentHistoryCut(){
    if(busy||abMode||histDeletePending)return;
    if(!cur?.saved){if(histItems.length)toast("현재 표시된 컷이 없어요 (길게 누르면 전체 삭제)");return;}
    const delId=cur.id;
    const idx=histItems.findIndex(x=>x.id===delId);
    const num=idx>=0?(histItems.length-idx):null;
    histDeletePending=true;
    syncHistBar();
    try{
      if(!await galDelete([delId],{unpinnedOnly:true})){
        if(cur?.id===delId){cur.pinned=true;syncPinBtn();}
        if(!await rdConfirm({title:"핀 고정 이미지 삭제",body:"핀 고정된 이미지예요. 정말 삭제할까요?",confirmText:"삭제",danger:true})){paintHist();return;}
        await galDelete([delId]);
      }
      const remaining=await galList();
      histItems=remaining;
      if(cur?.id!==delId){paintHist();galRefreshCount();return;}
      if(remaining.length){
        const nextIdx=Math.min(Math.max(0,idx),remaining.length-1);
        await showFromGallery(remaining[nextIdx].id,false,{scrollStage:false});
      }else{
        if(curUrl){URL.revokeObjectURL(curUrl);curUrl=null;}
        cur=null;curBlob=null;
        showState("idle",'<div class="rd-nai-ph" aria-hidden="true"></div><p>생성된 이미지가 여기에 표시돼요.</p>');
        $("rd-nai-meta").textContent="";
        $("rd-nai-dl").disabled=true;$("rd-nai-togal").disabled=true;
        if($("rd-nai-fs"))$("rd-nai-fs").disabled=true;
        if($("rd-nai-copy"))$("rd-nai-copy").disabled=true;
        if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=true;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=true;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=true;
        syncPinBtn();
        paintHist();
      }
      galRefreshCount();
      toast((num?"#"+num+" ":"")+"기록을 삭제했어요","ok");
    }catch(error){toast(error.message,"warn");}
    finally{histDeletePending=false;syncHistBar();}
  }
  async function clearAllHistoryCuts(){
    if(busy||histDeletePending)return;
    const idbAll=await galList();
    const all=idbAll.length?idbAll:histItems.slice();
    if(!all.length){toast("삭제할 히스토리가 없어요");return;}
    const unpinned=all.filter(r=>!r.pinned);
    const hasPinned=unpinned.length<all.length;
    const body=hasPinned
      ? ("히스토리 전체("+all.length+"장, 핀 고정 "+(all.length-unpinned.length)+"장 포함)를 모두 삭제할까요? 되돌릴 수 없어요.")
      : ("히스토리 "+all.length+"장을 모두 삭제할까요? 되돌릴 수 없어요.");
    if(!await rdConfirm({title:"히스토리 전체 삭제",body,confirmText:"전체 삭제",danger:true}))return;
    stopHoldCompare();if(abMode&&typeof exitABCompare==="function")exitABCompare(true);
    histDeletePending=true;syncHistBar();
    try{
      await galDelete(all.map(r=>r.id));
      histItems=[];
      if(curUrl){URL.revokeObjectURL(curUrl);curUrl=null;}
      cur=null;curBlob=null;
      showState("idle",'<div class="rd-nai-ph" aria-hidden="true"></div><p>화풍 · 캐릭터 · 체위 · 샷·구도를 고르고 생성해 보세요.</p>');
      $("rd-nai-meta").textContent="";
      $("rd-nai-dl").disabled=true;$("rd-nai-togal").disabled=true;
      if($("rd-nai-fs"))$("rd-nai-fs").disabled=true;
      if($("rd-nai-copy"))$("rd-nai-copy").disabled=true;
      if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=true;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=true;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=true;
      syncPinBtn();
      paintHist();
      galRefreshCount();
      toast("히스토리 "+all.length+"장을 모두 삭제했어요","ok");
    }catch(error){toast(error.message,"warn");}
    finally{histDeletePending=false;syncHistBar();}
  }
  function mountStageWave3(stage){
    if(!stage||stage.dataset.mb315Wave3)return;
    stage.dataset.mb315Wave3="1";
    let sx=null,sy=null,spId=null;
    stage.addEventListener("pointerdown",ev=>{
      if(ev.pointerType==="touch")return;
      if(busy||abMode||!cur||histItems.length<2)return;
      if(ev.target.closest?.("button"))return;
      sx=ev.clientX;sy=ev.clientY;spId=ev.pointerId;
    },{passive:true});
    stage.addEventListener("pointerup",ev=>{
      if(ev.pointerType==="touch"||sx==null||spId!==ev.pointerId)return;
      const dx=ev.clientX-sx,dy=ev.clientY-sy;sx=null;spId=null;
      if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.35){
        stageSwipeAt=Date.now();
        stepHistoryBy(dx<0?1:-1);
      }
    },{passive:true});
    stage.addEventListener("pointercancel",ev=>{if(spId===ev.pointerId){sx=null;spId=null;}},{passive:true});
    let tx=null,ty=null,tLastX=null,tAxis="";
    stage.addEventListener("touchstart",ev=>{
      if(busy||abMode||!cur||histItems.length<2||ev.touches.length!==1)return;
      if(ev.target.closest?.("button"))return;
      const t=ev.touches[0];tx=tLastX=t.clientX;ty=t.clientY;tAxis="";
    },{passive:true});
    stage.addEventListener("touchmove",ev=>{
      if(tx===null||ev.touches.length!==1){tx=null;tAxis="";return;}
      const t=ev.touches[0],dx=t.clientX-tx,dy=t.clientY-ty;tLastX=t.clientX;
      if(!tAxis){
        if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.1)tAxis="x";
        else if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*1.2)tAxis="y";
      }
      if(tAxis==="x"&&ev.cancelable)ev.preventDefault();
    },{passive:false});
    stage.addEventListener("touchend",()=>{
      if(tx===null)return;
      const dx=(tLastX??tx)-tx,axis=tAxis;tx=ty=tLastX=null;tAxis="";
      if(axis==="x"&&Math.abs(dx)>40){
        stageSwipeAt=Date.now();
        stepHistoryBy(dx<0?1:-1);
      }
    },{passive:true});
    stage.addEventListener("touchcancel",()=>{tx=ty=tLastX=null;tAxis="";},{passive:true});
    stage.addEventListener("click",ev=>{
      if(Date.now()-stageSwipeAt<400){
        ev.preventDefault();ev.stopImmediatePropagation();return;
      }
      if(abMode){
        if(abView==="curtain"){ev.preventDefault();ev.stopImmediatePropagation();return;}
        if(ev.target.closest?.("#rd-nai-img")){
          ev.preventDefault();ev.stopImmediatePropagation();
          abActive=abActive==="A"?"B":"A";
          paintABStage();
          paintHist();
        }
      }
    },true);
  }
  function ensureHistBar(box){
    let bar=$("mb315-hist-bar");
    if(!bar){
      bar=studioNode("div",undefined,"mb315-hist-bar");bar.id="mb315-hist-bar";
      const pos=studioNode("span","","mb315-hist-pos");pos.id="mb315-hist-pos";
      const acts=studioNode("div",undefined,"mb315-hist-acts");
      const delBtn=studioNode("button",undefined,"mb315-hist-del");delBtn.type="button";delBtn.id="mb315-hist-del";
      delBtn.append(makeHistoryIcon(SVG_TRASH));
      delBtn.setAttribute("aria-label","현재 컷 삭제 (길게 눌러 전체 삭제)");delBtn.title="탭: 1개 삭제 · 꾹 누르기: 전체 삭제";
      let delLpTimer=0,delLpFired=false;
      const clearDelLp=()=>{if(delLpTimer){clearTimeout(delLpTimer);delLpTimer=0;}};
      delBtn.addEventListener("pointerdown",ev=>{
        if(ev.button&&ev.button!==0)return;
        delLpFired=false;clearDelLp();
        delLpTimer=setTimeout(()=>{
          delLpTimer=0;delLpFired=true;
          window.rdHaptic?.("tap");
          clearAllHistoryCuts();
        },550);
      });
      delBtn.addEventListener("pointerup",clearDelLp);
      delBtn.addEventListener("pointercancel",clearDelLp);
      delBtn.addEventListener("pointerleave",clearDelLp);
      delBtn.addEventListener("contextmenu",ev=>ev.preventDefault());
      delBtn.addEventListener("click",ev=>{
        if(delLpFired){ev.preventDefault();delLpFired=false;return;}
        deleteCurrentHistoryCut();
      });
      const holdBtn=studioNode("button",undefined,"mb3372-hold-cmp");holdBtn.type="button";holdBtn.id="mb3372-hold-cmp";
      const holdIco=document.createElementNS("http://www.w3.org/2000/svg","svg");
      holdIco.setAttribute("viewBox","0 0 24 24");holdIco.setAttribute("width","14");holdIco.setAttribute("height","14");
      holdIco.setAttribute("fill","none");holdIco.setAttribute("stroke","currentColor");holdIco.setAttribute("stroke-width","1.9");
      holdIco.setAttribute("stroke-linecap","round");holdIco.setAttribute("stroke-linejoin","round");holdIco.setAttribute("aria-hidden","true");
      const hr=document.createElementNS("http://www.w3.org/2000/svg","rect");hr.setAttribute("x","3");hr.setAttribute("y","5");hr.setAttribute("width","12");hr.setAttribute("height","14");hr.setAttribute("rx","2");
      const hp=document.createElementNS("http://www.w3.org/2000/svg","path");hp.setAttribute("d","M9 3h10a2 2 0 0 1 2 2v12");
      holdIco.append(hr,hp);holdBtn.append(holdIco,document.createTextNode("꾹 이전컷"));
      holdBtn.setAttribute("aria-label","길게 눌러 이전 컷과 비교");holdBtn.title="길게 누르고 있으면 이전 컷을 보여줘요";
      let holding=false,preview=null;
      const resolvePrevCut=cutSettings.previous;
      const stopHold=()=>{
        holding=false;
        holdBtn.setAttribute("aria-pressed","false");
        $("rd-nai-img")?.style.removeProperty("content");
      };
      stopHoldCompare=stopHold;
      // Keep a single decoded cut. Changing src would trigger the stage loading animation.
      const displayPreview=()=>{
        const img=$("rd-nai-img");
        if(holding&&img&&preview?.ready)img.style.content='url("'+preview.url+'")';
      };
      prepareHold=async enabled=>{
        const prev=enabled?resolvePrevCut():null;
        if(prev&&preview?.id===prev.id)return;
        if(preview?.url)URL.revokeObjectURL(preview.url);
        if(holding)stopHold();
        preview=null;
        if(!prev)return;
        const entry=preview={id:prev.id,image:new Image()};
        try{
          const blob=await galFull(prev.id);
          if(preview!==entry)return;
          entry.image.src=entry.url=URL.createObjectURL(blob);
          await entry.image.decode();
          if(preview!==entry)return;
          entry.ready=true;
          displayPreview();
        }catch(_){
          if(preview!==entry)return;
          if(holding)toast("이전 컷을 불러오지 못했어요","warn");
          prepareHold(false);
        }
      };
      holdBtn.addEventListener("pointerdown",ev=>{
        if(ev.button!==0||busy||abMode||!cur||holding||!resolvePrevCut())return;
        ev.preventDefault();
        try{holdBtn.setPointerCapture(ev.pointerId);}catch(_){}
        prepareHold(true);
        holding=true;
        holdBtn.setAttribute("aria-pressed","true");
        displayPreview();
      });
      holdBtn.addEventListener("pointerup",stopHold);
      holdBtn.addEventListener("pointercancel",stopHold);
      holdBtn.addEventListener("lostpointercapture",stopHold);
      holdBtn.addEventListener("pointerleave",stopHold);
      window.addEventListener("blur",stopHold);
      document.addEventListener("visibilitychange",()=>{if(document.hidden)stopHold();});
      holdBtn.addEventListener("contextmenu",ev=>ev.preventDefault());
      acts.append(holdBtn,delBtn);
      bar.append(pos,acts);
    }
    if(box&&bar.nextSibling!==box)box.before(bar);
    window.rdMountSeedInHistBar?.();
    return bar;
  }
  function syncHistBar(){
    const box=$("rd-nai-hist");if(!box)return;
    const bar=ensureHistBar(box);
    const total=histItems.length;
    bar.hidden=!total;
    prepareHold(total&&cur&&!busy&&!abMode&&document.body.dataset.rdWorkspace==="studio");
    if(!total)return;
    const activeId=abMode?(abRecs[abActive]?.id??null):(cur?.id??null);
    const idx=activeId!=null?histItems.findIndex(x=>x.id===activeId):-1;
    const pos=$("mb315-hist-pos");
    if(pos){
      if(idx>=0){
        const num=total-idx;
        pos.textContent=(abMode?(abActive+" · "):"")+"#"+num+" / "+total;
      }else pos.textContent="총 "+total+"장";
    }
    const holdBtn=$("mb3372-hold-cmp");
    if(holdBtn){const hasPrev=Boolean(cur&&(idx>=0?(idx+1<total):total>=1));holdBtn.disabled=!hasPrev||busy||abMode;}
    const abBtn=$("mb315-ab-btn");
    if(abBtn){
      abBtn.disabled=total<2||busy;
      abBtn.setAttribute("aria-pressed",String(abMode));
      abBtn.textContent=abMode?"A/B 종료":"A/B 비교";
    }
    window.rdMountSeedInHistBar?.();
    const delBtn=$("mb315-hist-del");
    if(delBtn)delBtn.disabled=busy||(!histItems.length&&(!cur||!cur.saved))||abMode||histDeletePending;
  }
  // Session-only protection for history navigation and gallery reuse. A lock
  // keeps the live selection at restore time, not the value when first checked.
  // Only explicit sources are linked. Freeze the link once per request plan,
  // so retries and batch siblings never inherit the most recent result.
  let nextOrigin=null;
  function setOrigin(id,kind="branch"){
    nextOrigin=Number.isSafeInteger(id)&&id>0?{parentId:id,kind}:null;
    $("mb341-open")?.classList.toggle("mb342-linked",!!nextOrigin);
  }
  const cutSettings=(()=>{
    const groups=[
      ["style","화풍",["artId","style","dotToggleMode"]],
      ["char","캐릭터",["char","body","maleBuild","maleSize","maleQuick"]],
      ["cloth","의상",["skin","commonOutfit","cloth","outfitAddons"]],
      ["pose","포즈",["count","phase","pose","insertState"]],
      ["shot","샷",["shot","closeupScope","shotVariation","femaleFocusCrop"]],
      ["expr","표정",["exprMode","exprIdx","gaze","helpless"]],
      ["action","동작",["femaleHand","tough","touchAssignments","bind","extremity"]],
      ["camera","카메라",["overlay","lens","cineFrame"]],
      ["light","조명",["light"]],
      ["place","장소",["place","bgEnrich"]],
      ["fx","효과",["tier","toneIdx","sweatIdx","motionIdx","fluidIdx","fluids"]],
      ["tags","직접 입력",["customTags","t5Anchor"]]
    ];
    const locked=new Set();
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    function protectedGroup(id){
      return locked.has(id)||(id==="pose"&&locked.has("shot"))||(id==="char"&&locked.has("cloth"));
    }
    function previous(){
      if(!cur)return null;
      const idx=histItems.findIndex(x=>x.id===cur.id);
      return histItems[idx+1]||null;
    }
    function pair(){
      const a=previous(),b=cur;
      const describe=r=>{
        if(!r)return null;
        const idx=histItems.findIndex(x=>x.id===r.id);
        return {meta:r.meta||{},thumb:r.thumb||(r===cur?curBlob:null),number:idx<0?null:histItems.length-idx};
      };
      return {a:describe(a),b:describe(b)};
    }
    function restore(source,only){
      const current=captureState();
      const next=structuredClone(only?current:source);
      const checked=[];
      for(const [id,label,fields] of groups){
        const protect=protectedGroup(id);
        const selected=only?.has(id)&&!protect;
        for(const key of fields){
          if(protect)next[key]=current[key];
          else if(selected&&Object.hasOwn(source,key))next[key]=source[key];
          if(protect||only)checked.push([key,label]);
        }
      }
      if(only||locked.size)next.chaosLocks=current.chaosLocks;
      if(next.artId&&!readArtStyles().some(x=>x.id===next.artId)){
        if(only)return "삭제된 화풍은 가져올 수 없어요.";
        next.artId=defaultArtStyleIdV29();
        toast("삭제된 화풍을 기본 화풍으로 대체해 복원했어요","warn");
      }
      if(same(current,next))return "";
      if(!only&&!locked.size){pushUndo();applyState(next);return "";}
      const snap=captureUndoSnapshot();
      if(!snap)return "다른 작업이 끝나면 다시 시도하세요.";
      const edits=exportManualEdits(),copied=exportCopiedKeys();
      applyState(next);
      const actual=captureState();
      const conflict=checked.find(([key])=>!same(actual[key],next[key]));
      if(conflict){
        applyState(current,{manualEdits:edits,copiedKeys:copied});
        return conflict[1]+" 조건이 맞지 않아 기존 장면을 유지했어요.";
      }
      if(!same(current,actual))pushUndoSnapshot(snap);
      return "";
    }
    function copyFromPrevious(ids,expected){
      const source=previous()?.meta?.builderState;
      if(busy||abMode||histDeletePending||!source||source!==expected||!validateSavedState(source))return "기록이 바뀌었어요. 비교 화면을 다시 열어 주세요.";
      if(!ids.length||ids.some(protectedGroup))return "잠기지 않은 항목을 선택하세요.";
      const error=restore(source,new Set(ids));
      if(!error){
        window.rdFlowSyncStudioBadges?.();window.rdFlowSyncRefine?.(cur);
        window.rdSyncCanvasDock?.();
      }
      return error;
    }
    return {setOrigin,origin:()=>nextOrigin,groups,locked,protectedGroup,previous,pair,restore,copyFromPrevious,sections:galleryPromptSections,
      available:()=>!busy&&!abMode&&!histDeletePending};
  })();
  function applyHistoryBuilderState(meta){
    if(!meta||!meta.builderState||!validateSavedState(meta.builderState))return false;
    const error=cutSettings.restore(meta.builderState);
    if(error){toast(error,"warn");return null;}
    return true;
  }
  async function paintHist(){
    const box=$("rd-nai-hist");if(!box)return;const list=await galList();if(window.rdV30Current&&window.rdV30Current()!=="studio")return;
    histItems=list;
    const total=list.length;
    const items=list.slice(0,histLimit);
    box.hidden=!items.length;
    box.replaceChildren(...items.map((r,i)=>{
      const historyNumber=total-i;
      const isA=abMode&&abIds[0]===r.id;
      const isB=abMode&&abIds[1]===r.id;
      const isOn=abMode?((abActive==="A"&&isA)||(abActive==="B"&&isB)):Boolean(cur&&cur.id===r.id);
      const isLocked=Boolean(r.meta?.seedLocked||r.meta?.refineSeedLock);
      const isRefined=r.meta?.isRefine===true;
      const b=document.createElement("button");b.type="button";
      b.className="rd-nai-th"+(isOn?" on":"")+(r.pinned?" is-pin":"")+(isA?" ab-a":"")+(isB?" ab-b":"");
      b.dataset.id=r.id;
      b.setAttribute("aria-label",(r.pinned?"핀 고정 · ":"")+(isLocked?"시드 고정 · ":"")+(isRefined?"다듬기 · ":"")+"#"+historyNumber+" 결과 보기 · 시드 "+(r.meta?.seed??""));
      const im=document.createElement("img");im.alt="";im.loading="lazy";im.decoding="async";im.src=thumbUrl(r);
      const num=document.createElement("span");num.className="mb314-hist-num";num.textContent="#"+historyNumber;
      b.append(im,num);
      if(r.pinned){const pin=document.createElement("span");pin.className="mb314-hist-pin";pin.setAttribute("aria-hidden","true");b.append(pin);}
      if(isLocked){const lk=document.createElement("span");lk.className="mb315-hist-lock";lk.append(makeHistoryIcon(SVG_LOCK_MINI));lk.title="시드 고정";b.append(lk);}
      if(isRefined){const rf=document.createElement("span");rf.className="mb315-hist-ref";rf.append(makeHistoryIcon(SVG_REFINE_MINI));rf.title="다듬기 결과";b.append(rf);}
      if(isA||isB){const abTag=document.createElement("span");abTag.className="mb315-ab-badge";abTag.textContent=isA?"A":"B";b.append(abTag);}
      return b;
    }));
    if(total>histLimit){
      const left=total-histLimit;
      const more=studioNode("button","+ 더 보기 ("+left+")","mb315-hist-more");more.type="button";
      more.addEventListener("click",()=>{histLimit+=12;paintHist();});
      box.append(more);
    }
    const all=studioNode("button","전체 보기","mb313-all-history");all.type="button";all.addEventListener("click",()=>galOpen(null,"hist"));box.prepend(all);
    syncHistBar();
    pruneThumbUrls();
  }
  function applyHistoryGenSettings(m){
    if(!m||typeof m!=="object")return false;
    buildModal();
    const curOpts=readForm();
    const rawM=String(m.model||"").trim();
    const baseM=rawM.replace(/-inpainting$/i,"");
    const isV5MHist=/^nai-diffusion-5-full-medium$/i.test(baseM);
    const normModel=isV5MHist?"nai-diffusion-5-full":baseM;
    const msel=$("rd-nai-model");
    if(msel&&normModel&&![...msel.options].some(x=>x.value===normModel)){const op=document.createElement("option");op.value=normModel;op.textContent=normModel;msel.append(op);}
    const size=Number.isInteger(m.width)&&m.width>0&&Number.isInteger(m.height)&&m.height>0?m.width+"x"+m.height:null;
    if(size&&$("rd-nai-size")){$("rd-nai-size").value=size;const ab=$("rd-nai-autosize");if(ab)ab.setAttribute("aria-pressed","false");paintSizes();}
    if(msel&&normModel)msel.value=normModel;
    const eh=$("rd-nai-effort-high"),em=$("rd-nai-effort-medium");
    if(eh)eh.setAttribute("aria-pressed",String(!isV5MHist));
    if(em)em.setAttribute("aria-pressed",String(isV5MHist));
    for(const [field,val] of Object.entries({steps:m.steps,scale:m.scale,sampler:m.sampler,noise:m.noise,rescale:m.rescale})){
      if(field==="steps"&&curOpts.stepsLock)continue;
      if(field==="scale"&&curOpts.scaleLock)continue;
      const el=$("rd-nai-"+field);if(el&&val!=null){el.value=String(val);if($(el.id+"-r"))$(el.id+"-r").value=String(val);if($(el.id+"-v"))$(el.id+"-v").textContent=String(val);}
    }
    const nextOpts=readForm();
    saveOpts(Object.assign({},nextOpts,{seed:curOpts.seed,seedLock:curOpts.seedLock}));
    refreshSettings();window.rdFlowSyncStudioBadges?.();window.rdFlowSyncRefine?.(cur);window.rdV3372SyncSubSuggest?.();
    return Boolean(normModel||size||m.steps!=null||m.scale!=null);
  }
  async function showFromGallery(id,restore=true,opts={}){
    const all=await galList();const r=all.find(x=>x.id===id);if(!r)return;const b=await galFull(id);
    if(b){
      clearPoseShotABResults();
      const nextGid=r.meta?.refineGroupId||"";
      refineGroupId=nextGid;
      showRec(Object.assign({saved:true},r),b);
      if(opts.scrollStage)alignStageToView();
      setOrigin(null);
      if(!restore)return;
      const restoredBuilder=applyHistoryBuilderState(r.meta);
      if(restoredBuilder===null)return;
      const restoredGen=applyHistoryGenSettings(r.meta);
      if(restoredBuilder)setOrigin(r.id,"history");
      if(!opts.quiet){
        if(restoredBuilder&&restoredGen)toast("이 컷의 장면과 생성 설정을 불러왔어요","ok");
        else if(restoredBuilder)toast("이 시점의 장면 구성을 불러왔어요","ok");
        else if(restoredGen)toast("이 컷의 생성 설정을 불러왔어요","ok");
        else if(r.meta&&!r.meta.builderState)toast("빌더 스냅샷이 없는 기존 기록이라 이미지만 불러왔어요","ok");
      }
    }
  }
  let _dlTimer=0;
  function download(){
    if(!cur||!curUrl)return;
    saveBlobAs(curUrl,cur);
    const b=$("rd-nai-dl");
    if(b){
      b.setAttribute("data-saved","true");
      clearTimeout(_dlTimer);
      _dlTimer=setTimeout(()=>b.removeAttribute("data-saved"),2000);
    }
    toast("다운로드 요청","ok");
  }
  function setBusy(on){
    busy=on;const gb=$("rd-nai-gen");if(gb){gb.disabled=on;gb.classList.toggle("busy",on);}
    const go=$("rd-nai-go");if(go){go.disabled=on;go.toggleAttribute("data-ob-busy",on);if(on)go.removeAttribute("data-ob-success");go.textContent=on?"생성 중…":(batchAllShots?"샷 전체 생성":(batchCount>1?"생성 ×"+batchCount:"생성"));}
    const bRow=$("mb315-batch-row");
    if(bRow){
      bRow.hidden=false;
      for(const x of bRow.querySelectorAll("button"))x.disabled=on;
      const bGo=$("mb315-batch-go");
      if(bGo){
        bGo.toggleAttribute("data-ob-busy",on);
        const lbl=bGo.querySelector(".mb590-go-label");
        if(lbl)lbl.textContent=on?"생성 중…":(batchAllShots?"샷 전체 생성":(batchCount>1?"이미지 생성 ×"+batchCount:"이미지 생성"));
      }
    }
    const sr=$("mb315-stop-rest");if(sr&&!on){sr.hidden=true;sr.disabled=false;sr.textContent="남은 취소";}
    poseShotAB.refresh();
    const c=$("rd-nai-cancel");if(c)c.hidden=true;const a=$("rd-nai-again");if(a)a.disabled=on;
    const pb=$("rd-prev-btn");if(pb){if(on){pb.disabled=true;pb.classList.add("busy");pb.setAttribute("aria-disabled","true");}else{pb.classList.remove("busy");syncPrev();}}syncPreviewActions();
  }
  // Session log contains counts only. Never retain request bodies, keys or images.
  const jobs=(()=>{
    let active=null;
    const recent=[];
    const notify=()=>window.dispatchEvent(new Event("mb346-change"));
    function start(label,total){
      active={label,total,done:0,saved:0,start:Date.now(),status:"진행 중"};
      notify();
    }
    function complete(rec){
      active.done++;
      if(rec.saved&&!rec.temporary)active.saved++;
      notify();
    }
    function finish(){
      if(!active)return;
      active.status=active.done===active.total?"완료":cancelled?"취소":stopAfterCurrent?"중단":"실패";
      active.end=Date.now();
      recent.unshift(active);recent.length=Math.min(20,recent.length);
      active=null;notify();
    }
    function quote(){
      const o=readForm(),refs=preciseRefs.length;
      const steps=!refs&&/^nai-diffusion-5-full/i.test(o.model)&&o.effort==="medium"?14:Number(o.steps);
      const [w,h]=o.size.split("x").map(Number);
      return {refs,steps,size:o.size,large:w*h>FREE_PIXELS,high:steps>FREE_STEPS,free:isFree(o),auto:o.autoSize};
    }
    return {start,complete,finish,notify,quote,read:()=>({active,recent,stopping:stopAfterCurrent||cancelled,stopAfterCurrent,cancelled,until:studioRateLimitUntil})};
  })();
  let studioRateLimitUntil=0;
  function noteStudioRateLimit(raw){
    const v=(raw||"").trim(),now=Date.now();
    const retryAt=/^\d+$/.test(v)?now+Number(v)*1000:Date.parse(v);
    studioRateLimitUntil=Math.max(now+3000,Number.isFinite(retryAt)?retryAt:0);
  }
  function availableBatchShots(){
    return [...document.querySelectorAll("#group-shot .chip[data-val]")]
      .filter(c=>!c.hidden&&!c.matches(".hidden,.filtered,.dimmed,.locked")&&getComputedStyle(c).display!=="none");
  }
  async function generate(pair=null,refineOpts=null,imageCount=1,resume=null,allShots=false){
    if(busy||window.rd210PoseBusy?.()){toast("생성 중이에요. 끝날 때까지 기다려 주세요.","warn");return;}
    const nowTap=Date.now();
    if(nowTap<studioRateLimitUntil){toast("요청 제한이 풀릴 때까지 "+Math.ceil((studioRateLimitUntil-nowTap)/1000)+"초 기다려 주세요.","warn");return;}
    if(!resume&&nowTap-lastGenTapAt<750){return;}
    lastGenTapAt=nowTap;
    const goBtn=$("rd-nai-go");if(goBtn){goBtn.classList.add("mb315-tap-cool");setTimeout(()=>goBtn.classList.remove("mb315-tap-cool"),420);}
    openModal();
    if(allShots&&!resume&&studioMode!=="builder"){toast("샷 전체 생성은 빌더 적용에서만 할 수 있어요.","warn");return;}
    const chosenShots=allShots&&!resume?availableBatchShots():null;
    if(chosenShots&&!chosenShots.length){toast("먼저 포즈를 선택해 주세요.","warn");return;}
    syncOfflineBar();
    if(typeof navigator!=="undefined"&&navigator.onLine===false){
      showState("err",'<div class="rd-nai-erricon" aria-hidden="true">!</div><p id="rd-nai-err" role="alert">오프라인 상태예요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p>');
      const retry=studioNode("button","다시 시도","mb313-retry");retry.type="button";retry.addEventListener("click",()=>generate(pair,refineOpts,imageCount,resume,allShots),{once:true});$("rd-nai-stage").append(retry);
      toast("오프라인 상태예요. 연결을 확인해 주세요.","warn");return;
    }
    const key=getKey();
    if(!key){if(window.rd313OpenInputSetup?.({keyOnly:true})){
      showState("err",'<p id="rd-nai-err" role="alert">NovelAI API 키를 등록하면 이미지를 생성할 수 있어요.</p>');
      const retry=studioNode("button","다시 시도","mb313-retry");retry.type="button";retry.addEventListener("click",()=>generate(pair,refineOpts,imageCount,resume,allShots));$("rd-nai-stage").append(retry);return;
    }const d=$("rd-nai-settings");if(d){d.open=true;d.scrollIntoView&&d.scrollIntoView({block:"nearest"});}
      const inp=$("rd-nai-key");inp&&inp.focus();toast("먼저 API 키를 저장해 주세요.","warn");return;}
    let plan=resume;
    if(!plan){
      const isRefine=Boolean(refineOpts&&refineOpts.refine);
      if(studioMode==="builder"||isRefine)syncAutoSize();
      const curShotSnap=typeof window.getCurrentShot==="function"?window.getCurrentShot():null;
      let p;try{p=pair?{...pair.a,_shotObj:pair.a._shotObj!==undefined?pair.a._shotObj:curShotSnap}:!isRefine&&studioMode==="manual"?{...readStudioPrompt(),_shotObj:null}:{...readPrompt(true),studio:true,_shotObj:curShotSnap};}catch(e){toast(e.message,"warn");return;}
      if(!p?.pos?.trim()){toast("먼저 프롬프트를 만들어 주세요.","warn");return;}
      const o=readForm();
      if(isRefine&&!isFree(o)){toast(preciseRefs.length?"정밀 레퍼런스(+5 Anlas)가 켜져 있어 무료 다듬기를 실행할 수 없어요. 레퍼런스를 비운 뒤 시도해 주세요.":"다듬기 다시 뽑기는 Opus 무료 조건(1024×1024 이하·28스텝 이하)에서만 실행할 수 있어요.","warn");return;}
      const lockedState=getLockedSeedState();
      const effectiveLock=Boolean(lockedState.locked);
      let seed;
      if(effectiveLock&&!pair){
        const rawSeed=lockedState.seed!== ""?lockedState.seed:String(cur?.meta?.seed??"");
        const parsedSeed=Number(rawSeed);
        if(!rawSeed||!Number.isInteger(parsedSeed)||parsedSeed<0||parsedSeed>4294967295){toast("고정할 유효 시드가 없어요. 시드 고정을 끄고 다시 뽑아 주세요.","warn");return;}
        seed=parsedSeed;
        o.seedLock=true;o.seed=String(seed);
      }else{
        seed=randU32();
      }
      if(!Number.isInteger(seed)||seed<0||seed>4294967295){toast("시드는 0~4294967295 사이 정수로 입력해 주세요.","warn");return;}
      const secondSeed=pair?randU32():seed;
      const copies=Math.min(4,Math.max(1,Number.isInteger(imageCount)?imageCount:1));
      const requestSeeds=pair?[seed,secondSeed===seed?(seed+1)>>>0:secondSeed]:Array.from({length:copies},(_,i)=>(seed+i)>>>0);
      if(!isRefine){
        if(!o.seedLock){const si=$("rd-nai-seed");if(si)si.value=String(seed);o.seed=String(seed);}
        saveOpts(o);
      }
      const activeGroupId=isRefine?(cur?.meta?.refineGroupId||newRefineGroup()):newRefineGroup();
      let requests=pair?[p,pair.b].map(prompt=>({...prompt,studio:true,_shotObj:prompt._shotObj!==undefined?prompt._shotObj:curShotSnap})):Array.from({length:copies},()=>p);
      let finalSeeds=requestSeeds;
      const builderState=captureState();
      if(chosenShots){
        const shots=chosenShots.map(c=>({id:c.dataset.val,label:(c.querySelector(".ko")?.textContent||c.textContent||"").trim()}));
        const restoreOpts={manualEdits:Object.fromEntries(manualEdits),copiedKeys:Object.fromEntries(copiedTextByKey)};
        const oldAutoRoll=autoRollTouch,oldSlot=copySlotKeep;
        const folds=[...document.querySelectorAll("#rd-main details")].map(el=>[el,el.open]);
        const built=[];
        let changed=false;
        try{
          for(const shot of shots){
            let prompt=p,state=builderState;
            if(shot.id!==builderState.shot){
              changed=true;
              applyState({...builderState,shot:shot.id,shotVariation:"",closeupScope:builderState.closeupScope||"full_tight"},restoreOpts);
              state=captureState();
              prompt=readPrompt(true,true);
            }
            if(state.shot!==shot.id||!prompt?.pos?.trim())throw new Error("샷을 준비하지 못했어요: "+shot.label);
            const stepShotObj=typeof window.getCurrentShot==="function"?window.getCurrentShot():null;
            const recSz=o.autoSize?(shot.id===builderState.shot?o.size:(recommendSizeForScene()?.size||o.size)):o.size;
            built.push({...prompt,studio:true,_shotObj:stepShotObj,_stepOpts:{...o,size:recSz},_stepState:state,_shotLabel:shot.label});
          }
        }catch(e){toast(e.message,"warn");return;}
        finally{
          if(changed){
            copySlotKeep=oldSlot;
            applyState(builderState,restoreOpts);
            if(autoRollTouch!==oldAutoRoll)setAutoRoll(oldAutoRoll);
            for(const [fold,wasOpen] of folds)if(fold.isConnected)fold.open=wasOpen;
          }
        }
        requests=built;
        finalSeeds=built.map((_,idx)=>o.seedLock?seed:(seed+idx)>>>0);
      }
      const source=pair?"builder":studioMode;
      const lineage=isRefine&&cur?.saved?{parentId:cur.id,kind:"refine"}:nextOrigin;
      plan={projectId:window.rdProjectId?.(),lineage,requests,requestSeeds:finalSeeds,o,builderState,source,activeGroupId,isRefine,seedLocked:Boolean(isRefine?refineSeedLock:o.seedLock),next:0};
      clearPoseShotABResults();
    }
    const {requests,requestSeeds,o,builderState,source,activeGroupId,isRefine,seedLocked}=plan;
    exitABCompare(true);
    setBusy(true);cancelled=false;
    let elapsedTimer=0, isMulti=false;
    const ac=new AbortController();curAC=ac;
    try{
    if($("rd-nai-dl"))$("rd-nai-dl").disabled=true;if($("rd-nai-togal"))$("rd-nai-togal").disabled=true;
    if($("rd-nai-fs"))$("rd-nai-fs").disabled=true;
    if($("rd-nai-copy"))$("rd-nai-copy").disabled=true;
    if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=true;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=true;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=true;
    if($("rd-nai-meta"))$("rd-nai-meta").textContent="";
    window.rdCloseCanvasQuickSheet?.();window.rdCloseCanvasRefine?.();
    window.rdOpenDesignTab?.("result");
    const stage=$("rd-nai-stage");
    if(stage){
      stage.className="rd-nai-stage load";
      const spin=studioNode("div",undefined,"rd-nai-spin");spin.setAttribute("aria-hidden","true");
      const elapsedEl=studioNode("p","생성 중… 0초");elapsedEl.id="rd-nai-elapsed";
      const bar=studioNode("div",undefined,"rd-nai-bar");bar.append(studioNode("i"));
      stage.replaceChildren(spin,elapsedEl,bar);
      if(cur&&curUrl){
        const prior=studioNode("figure");const pic=studioNode("img");pic.alt="직전 성공 결과";pic.src=curUrl;pic.style.maxHeight="180px";
        prior.append(studioNode("figcaption","직전 성공 결과 · 시드 "+(cur.meta.seed??"기록 없음")),pic);stage.append(prior);
      }
      const szPair=o.size.split("x").map(Number);stage.style.setProperty("--ar",szPair[0]+"/"+szPair[1]);
    }
    stopAfterCurrent=false;
    isMulti=requests.length>1;
    const srBtn=$("mb315-stop-rest");
    if(srBtn)srBtn.hidden=!isMulti;
    jobs.start(resume?"재시도":allShots?"샷 전체":pair?"비교":isRefine?"다듬기":"이미지 생성",requests.length-plan.next);
    let curStepIdx=plan.next;
    let stepStartedAt=Date.now();
    const updateProgressUI=()=>{
      const sec=Math.max(1,Math.floor((Date.now()-stepStartedAt)/1000));
      const el=$("rd-nai-elapsed");
      const sLbl=requests[curStepIdx]?._shotLabel||"";
      const prefix=isMulti?(sLbl?("샷 "+(curStepIdx+1)+"/"+requests.length+" · "+sLbl+" · "):((curStepIdx+1)+"/"+requests.length+" 생성 중 · ")):"생성 중 · ";
      if(el)el.textContent=prefix+sec+"초";
      const progTxt=isMulti?(sLbl?("샷 "+(curStepIdx+1)+"/"+requests.length+" 생성 중 · "+sec+"초"):("생성 중 "+(curStepIdx+1)+"/"+requests.length+" · "+sec+"초")):("생성 중 · "+sec+"초");
      const go=$("rd-nai-go");
      if(go&&busy)go.textContent=progTxt;
      const bGoLbl=$("mb315-batch-go")?.querySelector(".mb590-go-label");
      if(bGoLbl&&busy)bGoLbl.textContent=progTxt;
    };
    updateProgressUI();
    elapsedTimer=setInterval(updateProgressUI,1000);
    const startIdx=plan.next;
      for(let index=startIdx;index<requests.length;index++){
        if(stopAfterCurrent)break;
        plan.next=index;curStepIdx=index;stepStartedAt=Date.now();
        if(index>startIdx){
          showState("busy",'<div class="rd-nai-bar"><i></i></div><p id="rd-nai-elapsed">'+(index+1)+'/'+requests.length+' 준비 중…</p>');
          updateProgressUI();
          await waitCooldown(1500,ac.signal);
          if(cancelled)throw new Error("__cancel");
          if(stopAfterCurrent){if(cur&&curBlob)showRec(cur,curBlob);break;}
        }
        const prompt=requests[index];
        const requestSeed=requestSeeds[index];
        const stepOpts=prompt._stepOpts||o;
        const stepState=prompt._stepState||builderState;
        if(index===0&&preciseRefs.length>0&&/^nai-diffusion-5-full/i.test(String(stepOpts.model||""))&&stepOpts.effort==="medium"){
          toast("정밀 레퍼런스 적용을 위해 V5 High 모드로 전환해 생성해요","ok");
        }
        const body=buildBody(prompt,stepOpts,requestSeed);
        const frozen=freezeGenerationMeta(body,stepState,source);
        const to=setTimeout(()=>ac.abort(),120000);
        let blob;
        try{
          const wantStream=stepOpts.streamPreview!==false;
          let img=null;
          if(wantStream){
            const sBody=structuredClone(body);sBody.parameters.stream="msgpack";
            let sRes;
            try{sRes=await fetch(STREAM_ENDPOINT,{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(sBody),signal:ac.signal,credentials:"omit",referrerPolicy:"no-referrer"});}
            catch(e){
              if(cancelled)throw new Error("__cancel");
              if(e?.name==="AbortError")throw new Error("응답이 너무 늦어요 (120초 초과). 자동 재요청하지 않았어요.");
              throw new Error("스트리밍 연결이 끊겼어요. 중복 생성을 막기 위해 자동 재요청하지 않았어요.");
            }
            if(sRes.ok){
              try{
                img=await readStreamResponse(sRes,(bytes,stepIx)=>{if(!cancelled)showStreamPreview(bytes,stepIx);});
                const finalUrl=URL.createObjectURL(new Blob([img.data],{type:mimeOf(img.name)}));
                try{
                  const decoded=new Image();decoded.src=finalUrl;await decoded.decode();
                  if(ac.signal.aborted)throw ac.signal.reason;
                }finally{URL.revokeObjectURL(finalUrl);}
              }catch(e){
                if(cancelled)throw new Error("__cancel");
                if(e?.name==="AbortError")throw new Error("응답이 너무 늦어요 (120초 초과). 자동 재요청하지 않았어요.");
                if(e?._isStreamErr&&e.message)throw new Error(e.message);
                throw new Error("스트리밍 최종 이미지를 받지 못했어요. 중간 결과를 저장하거나 자동 재요청하지 않았어요.");
              }
            }else if(![404,405,501].includes(sRes.status)){
              if(sRes.status===429)noteStudioRateLimit(sRes.headers.get("Retry-After"));
              let t="";try{t=await sRes.text();}catch(e){}
              const failure=new Error(errMsg(sRes.status,t));failure.status=sRes.status;throw failure;
            }
          }
          if(!img){
            if(cancelled)throw new Error("__cancel");
            let res;
            try{res=await fetch(ENDPOINT,{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:ac.signal,credentials:"omit",referrerPolicy:"no-referrer"});}
            catch(e){if(cancelled)throw new Error("__cancel");throw new Error(e&&e.name==="AbortError"?"응답이 너무 늦어요 (120초 초과). 잠시 뒤 다시 시도해 주세요.":"네트워크/CORS 오류: NovelAI 서버에 연결하지 못했어요. 인터넷 연결, 광고 차단·보안 확장 프로그램, 회사/학교 방화벽을 확인해 주세요.");}
            if(!res.ok){
              if(res.status===429)noteStudioRateLimit(res.headers.get("Retry-After"));
              let t="";try{t=await res.text();}catch(e){}
              const failure=new Error(errMsg(res.status,t));failure.status=res.status;throw failure;
            }
            let buf;
            try{buf=await res.arrayBuffer();}catch(e){if(cancelled)throw new Error("__cancel");throw new Error(e&&e.name==="AbortError"?"응답이 너무 늦어요 (120초 초과). 잠시 뒤 다시 시도해 주세요.":"네트워크 연결이 끊겨 이미지를 받지 못했어요.");}
            if(cancelled)throw new Error("__cancel");
            img=await unzipFirstImage(buf);
          }
          if(cancelled)throw new Error("__cancel");
          blob=new Blob([img.data],{type:mimeOf(img.name)});
        }finally{clearTimeout(to);clearStreamPreview();}
        const activeCharName=document.querySelector("#group-char .chip.active .ko")?.textContent?.trim()||"";
        const metaShotId=stepState?.shot||document.querySelector("#group-shot .chip.active")?.dataset?.val||"";
        const metaShotLabel=prompt._shotLabel||document.querySelector("#group-shot .chip.active")?.textContent?.trim()||"";
        const meta={...frozen,...sentPromptMeta(frozen.body),model:body.model,width:body.parameters.width,height:body.parameters.height,steps:body.parameters.steps,scale:body.parameters.scale,sampler:body.parameters.sampler,noise:body.parameters.noise_schedule,rescale:body.parameters.cfg_rescale,seed:requestSeed,refineGroupId:activeGroupId,seedLocked:Boolean(seedLocked),isRefine:Boolean(isRefine),charName:activeCharName,shotId:metaShotId,shotLabel:metaShotLabel};
        if(plan.projectId)meta.projectId=plan.projectId;
        meta.lineage=plan.lineage||{kind:"root"};
        if(pair)meta.poseShotAB="AB"[index];
        let rec;try{rec=await galAdd(blob,meta);rec.saved=true;}catch(e){rec={id:Date.now(),ts:Date.now(),meta,saved:false};toast(e.message,"warn");}
        if(pair)showPoseShotABResult(rec,blob,index);
        if(rec.saved&&(isRefine||nextOrigin===plan.lineage))setOrigin(null);
        plan.next=index+1;
        jobs.complete(rec);
        showRec(rec,blob,{reveal:true});galRefreshCount();syncPinBtn();window.rdV28Complete?.("studio");window.rdV3372RefreshSub?.(false,{afterGen:true});
        if(window.rdV30Current?.()==="studio"){window.rdCloseCanvasQuickSheet?.();window.rdCloseCanvasRefine?.();window.rdOpenDesignTab?.("result");}
        stage.scrollIntoView({block:"start"});
        toast(rec.temporary?"생성 완료 · 이번 세션에만 보관":rec.saved?(isMulti?("생성 완료 ("+(index+1)+"/"+requests.length+")"):"생성 완료 · 기록에 저장"):"생성 완료 · 기록 저장 실패",rec.saved&&!rec.temporary?"ok":"warn");
      }
      if(stopAfterCurrent&&plan.next<requests.length)toast("현재 장까지 완료하고 남은 생성을 멈췄어요","ok");
    }catch(e){
      if(e&&e.message==="__cancel")showState("idle",'<p>생성을 취소했어요.</p>');
      else {
        const msg=e.message||String(e);
        const is429=e.status===429;
        const isKey=e.status===401||e.status===403;
        const friendly=isKey?"API 키를 확인해 주세요 — 키가 만료됐거나 올바르지 않아요.":msg;
        showState("err",'<div class="rd-nai-erricon" aria-hidden="true">!</div><p id="rd-nai-err" role="alert">'+esc(friendly)+"</p>");
        const actRow=studioNode("div",undefined,"mb315-err-actions");
        if(isKey){
          const keyBtn=studioNode("button","API 설정 열기","mb313-retry");keyBtn.type="button";
          keyBtn.addEventListener("click",()=>window.rd313OpenInputSetup?.({keyOnly:true}));
          actRow.append(keyBtn);
        }
        if(!stopAfterCurrent){
          const retry=studioNode("button",is429?"대기 후 직접 다시 시도":"바로 다시 시도","mb313-retry");retry.type="button";
          retry.addEventListener("click",()=>generate(pair,refineOpts,imageCount,plan,allShots));
          actRow.append(retry);
          if(is429){
            retry.disabled=true;
            const updateRetry=()=>{
              if(!retry.isConnected){clearInterval(timer);return;}
              const left=Math.ceil((studioRateLimitUntil-Date.now())/1000);
              retry.disabled=left>0;
              retry.textContent=left>0?left+"초 뒤 다시 시도 가능":"직접 다시 시도";
              if(left<=0)clearInterval(timer);
            };
            const timer=setInterval(updateRetry,250);
            queueMicrotask(updateRetry);
          }
        }
        stage.append(actRow);
        window.rdV28GenerationError?.(msg,"studio");
      }
    }finally{clearInterval(elapsedTimer);curAC=null;setBusy(false);jobs.finish();stopAfterCurrent=false;
      if(cur){$("rd-nai-dl").disabled=false;$("rd-nai-togal").disabled=!cur.saved;if($("rd-nai-fs"))$("rd-nai-fs").disabled=false;if($("rd-nai-copy"))$("rd-nai-copy").disabled=false;if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=false;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=false;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=false;syncPinBtn();}
    }
  }

  function generateConfigured(){
    if(busy||window.rd210PoseBusy?.())return generate();
    if(batchAllShots)return generate(null,null,1,null,true);
    if(studioMode!=="builder"||!poseShotAB.isEnabled())return generate(null,null,batchCount);
    let pair;
    try{pair=poseShotAB.currentPair();}catch(e){toast(e.message,"warn");return;}
    if(!pair)toast("비교 차이가 없는 구도입니다. 일반 생성으로 진행합니다.","warn");
    return generate(pair);
  }
  /* ---------- 이벤트 (위임, 재로딩마다 1회) ---------- */
  document.addEventListener("click",ev=>{
    const t=ev.target;if(!(t instanceof Element))return;
    if(t.closest("#rd-nai-gen")){openModal();return;}
    if(t.closest("#rd-prev-btn")){previewGen();return;}
    if(t.closest("#rd-prev-go")){openFullFromPreview();return;}
    if(t.closest("#rd-prev-close")){hidePrevCard();return;}
    if(t.closest("#rd-nai-go")){generateConfigured();return;}
    if(t.closest("#rd-nai-open")){document.body.classList.remove("rd-menu-open");openModal();return;}
    if(t.closest("#rd-nai-cancel")){if(curAC){cancelled=true;curAC.abort();jobs.notify();}else if(compareOwned)rd210Compare.controller?.abort();return;}
    if(t.closest("[data-nai-close]")){closeModal();return;}
    const bBtn=t.closest(".mb315-batch-btn");
    if(bBtn&&!busy){
      if(bBtn.dataset.batch==="all-shots"){
        batchAllShots=true;batchCount=1;
      }else{
        batchAllShots=false;batchCount=Number(bBtn.dataset.batch)||1;
      }
      document.querySelectorAll(".mb315-batch-btn").forEach(x=>{
        const on=batchAllShots?(x.dataset.batch==="all-shots"):(x.dataset.batch!=="all-shots"&&Number(x.dataset.batch)===batchCount);
        x.setAttribute("aria-pressed",String(on));
      });
      const shotCnt=availableBatchShots().length;
      const go=$("rd-nai-go");if(go&&!busy)go.textContent=batchAllShots?(shotCnt>0?"샷 전체 ("+shotCnt+"장)":"샷 전체 생성"):(batchCount>1?"생성 ×"+batchCount:"생성");
      const activeGo=$("mb315-batch-go"),activeGoLbl=activeGo?.querySelector(".mb590-go-label");if(activeGoLbl)activeGoLbl.textContent=batchAllShots?(shotCnt>0?"샷 전체 생성 ("+shotCnt+"장)":"샷 전체 생성"):(batchCount>1?"이미지 생성 ×"+batchCount:"이미지 생성");
      return;
    }
    if(t.closest("#mb315-stop-rest")){
      stopAfterCurrent=true;jobs.notify();
      const sr=$("mb315-stop-rest");if(sr){sr.disabled=true;sr.textContent="현재 장 완료 후 중단";}
      toast("현재 장까지만 생성하고 나머지는 취소할게요");
      return;
    }
    if(t.closest("#rd-nai-fs")){if(cur&&curUrl)openFullscreen("studio");return;}
    if(t.closest("#rd-gv-img")){if(galIdx>=0&&galItems[galIdx])openFullscreen("gallery");return;}
    if(t.closest("#rd-nai-copy")){if(cur?.meta)copyGalleryPrompt(cur.meta);return;}
    if(t.closest("#rd-nai-dl")){download();return;}
    if(t.closest("#rd-nai-again")){generateConfigured();return;}
    if(t.closest("#rd-nai-togal")){if(cur&&cur.saved){closeModal(true);galOpen(cur.id,"hist");}return;}
    const th=t.closest(".rd-nai-th");if(th){const tid=Number(th.dataset.id);showFromGallery(tid,true,{scrollStage:true});return;}
    if(t.closest("#rd-nai-autosize")){
      const b=$("rd-nai-autosize");
      const nextOn=b.getAttribute("aria-pressed")!=="true";
      b.setAttribute("aria-pressed",String(nextOn));
      if(nextOn){const rec=recommendSizeForScene();$("rd-nai-size").value=rec.size;paintSizes();}
      saveOpts(Object.assign({},readForm(),{autoSize:nextOn}));refreshSettings();window.rdFlowSyncStudioBadges?.();
      return;
    }
    const sz=t.closest(".rd-sz");
    if(sz){
      $("rd-nai-size").value=sz.dataset.size;
      const ab=$("rd-nai-autosize");if(ab)ab.setAttribute("aria-pressed","false");
      paintSizes();const nextOpts=Object.assign({},readForm(),{autoSize:false});
      saveOpts(nextOpts);refreshSettings();window.rdFlowSyncStudioBadges?.();
      const [sw,sh]=String(nextOpts.size||"").split("x").map(Number);
      if(sw*sh>1048576&&!window.__rdAnlasWarned){
        window.__rdAnlasWarned=true;
        toast("대형 해상도예요 — Opus 무료 범위를 넘어 Anlas가 소모돼요","warn");
      }
      return;
    }
    if(t.closest("#rd-nai-seedrand")){const si=$("rd-nai-seed");si.value=String(randU32());saveOpts(readForm());refreshSettings();return;}
    if(t.closest("#rd-nai-seedlock")){const b=$("rd-nai-seedlock");const on=b.getAttribute("aria-pressed")!=="true";const seedVal=String($("rd-nai-seed")?.value||"").trim();if(on&&!seedVal&&!(cur?.meta?.seed!=null&&cur.meta.seed!=="")){toast("고정할 시드를 먼저 입력하거나 이미지를 생성해 주세요","warn");return;}setUnifiedSeedLock(on,seedVal||undefined);return;}
    if(t.closest("#rd-nai-stepslock")){const b=$("rd-nai-stepslock");const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",String(on));saveOpts(Object.assign({},readForm(),{stepsLock:on}));refreshSettings();return;}
    if(t.closest("#rd-nai-scalelock")){const b=$("rd-nai-scalelock");const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",String(on));saveOpts(Object.assign({},readForm(),{scaleLock:on}));refreshSettings();return;}
    if(t.closest("#rd-nai-keysave")){
      const inp=$("rd-nai-key");const v=(inp.value||"").trim();
      if(!v){toast("키를 입력해 주세요.","warn");return;}
      if(!setKey(v)){toast("키를 저장하지 못했어요 (저장소 오류).","warn");return;}
      inp.value="";refreshSettings();window.rdV3372RefreshSub?.(false);const d=$("rd-nai-settings");if(d&&!d.closest("dialog.mb5153-key-only-dialog[open]"))d.open=false;toast(/^pst-/.test(v)?"키 저장 완료":"키 저장 완료 (보통 pst-로 시작해요)","ok");return;}
    if(t.closest("#rd-nai-keyforget")){if(!setKey("")){toast("키 삭제에 실패했어요.","warn");return;}const inp=$("rd-nai-key");if(inp)inp.value="";refreshSettings();toast("키를 지웠어요","ok");return;}
  });
  document.addEventListener("keydown",ev=>{
    if(document.body.classList.contains("rd-fs-open")){
      if(ev.key==="Escape"){ev.preventDefault();ev.stopImmediatePropagation();closeFullscreen();}
      else if(ev.key==="ArrowLeft"){ev.preventDefault();ev.stopImmediatePropagation();fsStep(-1);}
      else if(ev.key==="ArrowRight"){ev.preventDefault();ev.stopImmediatePropagation();fsStep(1);}
      return;
    }
    if(ev.key==="Escape"&&document.body.classList.contains("rd-nai-open")&&!document.body.classList.contains("rd-gal-open"))closeModal();
    if(ev.key==="Enter"&&ev.target&&ev.target.id==="rd-nai-key"){ev.preventDefault();$("rd-nai-keysave").click();}
  });
  document.addEventListener("input",ev=>{
    const t=ev.target;if(!t||!t.id)return;
    if(t.id==="rd-nai-seed"){
      const cleaned=String(t.value||"").replace(/\D+/g,"").slice(0,10);
      if(t.value!==cleaned)t.value=cleaned;
      const validSeed=cleaned!==""&&Number.isInteger(Number(cleaned))&&Number(cleaned)>=0&&Number(cleaned)<=4294967295;
      const sl=$("rd-nai-seedlock");
      if(sl)sl.setAttribute("aria-pressed",String(validSeed));
      refineSeedLock=validSeed;
      saveOpts(Object.assign({},readForm(),{seed:cleaned,seedLock:validSeed}));
      window.rdFlowSyncStudioBadges?.();
    }
    if((t.id==="rd-nai-steps"||t.id==="rd-nai-steps-r")&&$("rd-nai-stepslock")?.getAttribute("aria-pressed")==="true")return;
    if((t.id==="rd-nai-scale"||t.id==="rd-nai-scale-r")&&$("rd-nai-scalelock")?.getAttribute("aria-pressed")==="true")return;
    const pair={"rd-nai-steps-r":"rd-nai-steps","rd-nai-scale-r":"rd-nai-scale","rd-nai-steps":"rd-nai-steps-r","rd-nai-scale":"rd-nai-scale-r"}[t.id];
    if(pair){const o=$(pair);if(o)o.value=t.value;}
    if(/^rd-nai-(steps|scale|rescale|seed)(-r)?$/.test(t.id))refreshSettings();
  });
  document.addEventListener("change",ev=>{
    const t=ev.target;if(t&&t.id&&/^rd-nai-(model|ucpreset|size|steps|scale|sampler|seed|noise|rescale|inpaint-v5|stream|variety|decrisp)(-r)?$/.test(t.id)){
      saveOpts(readForm());refreshSettings();
      if(t.id==="rd-nai-model"){if(typeof paintTokenGauge==="function")paintTokenGauge();if(typeof paintWeightWarn==="function")paintWeightWarn();window.rdV3372SyncSubSuggest?.();window.rdMb401Codex?.syncActiveTray?.();}}
  });
  document.addEventListener("click",ev=>{
    const eb=ev.target instanceof Element?ev.target.closest(".mb336-effort-btn"):null;
    if(!eb)return;
    const isMed=eb.dataset.effort==="medium";
    const h=$("rd-nai-effort-high"),m=$("rd-nai-effort-medium");
    if(h)h.setAttribute("aria-pressed",String(!isMed));
    if(m)m.setAttribute("aria-pressed",String(isMed));
    saveOpts(readForm());refreshSettings();window.rdFlowSyncStudioBadges?.();window.rdV3372SyncSubSuggest?.();
  });
  window.addEventListener("storage",ev=>{if(ev.key===KEY_LS){clearKeyTestStatus();refreshSettings();}});

  /* ---------- HTML 저장 시 애드온 UI·키 입력값 제외 ---------- */
  function wrapSave(){
    const orig=window.downloadSelfHTML;
    if(typeof orig!=="function"||orig.__rdNai)return;
    const w=function(){
      if(typeof closeFullscreen==="function")closeFullscreen();
      const inp=$("rd-nai-key");if(inp)inp.value="";
      const stash=[...document.querySelectorAll("[data-nai-ephemeral]")].map(n=>[n,n.parentNode,n.nextSibling]);
      stash.forEach(([n])=>n.remove());
      try{return orig.apply(this,arguments);}
      finally{for(let i=stash.length-1;i>=0;i--){const[n,p,s]=stash[i];if(p)p.insertBefore(n,s&&s.parentNode===p?s:null);}}
    };
    w.__rdNai=true;window.downloadSelfHTML=w;
  }

  /* ---------- 갤러리 UI ---------- */
  let galItems=[],galSel=null,galIdx=-1,galObs=null,viewUrl=null,viewRequest=0;
  const GAL_ALBUMS_KEY="mb_gal_albums_v1";
  let activeGalAlbum="",galAlbumSeq=0;
  const nextAlbumId=()=>"alb_"+Date.now().toString(36)+"_"+(++galAlbumSeq).toString(36);
  function readGalAlbums(){
    try{
      const raw=JSON.parse(localStorage.getItem(GAL_ALBUMS_KEY)||"[]");
      if(!Array.isArray(raw))return [];
      return raw.filter(a=>a&&typeof a.id==="string"&&typeof a.name==="string").map(a=>({id:a.id,name:a.name.trim()||"폴더",ids:Array.isArray(a.ids)?a.ids.map(Number).filter(Number.isFinite):[]}));
    }catch(_){return [];}
  }
  function saveGalAlbums(list){
    try{localStorage.setItem(GAL_ALBUMS_KEY,JSON.stringify(list));return true;}catch(_){toast("폴더 정보를 저장하지 못했어요","warn");return false;}
  }
  function openAlbumNameDialog({title,initialValue="",placeholder="예: 베스트, 화풍 참고",confirmText="확인"}){
    return new Promise(resolve=>{
      const old=$("mb518-album-name-dlg");if(old){old._finish?.(null);if(old.isConnected)old.remove();}
      const dlg=document.createElement("dialog");dlg.id="mb518-album-name-dlg";dlg.className="mb518-album-dlg";
      let done=false;
      const finish=val=>{if(done)return;done=true;try{dlg.close();}catch(_){}if(dlg.isConnected)dlg.remove();resolve(val);};
      dlg._finish=finish;
      const head=document.createElement("div");head.className="mb518-album-head";
      const hTitle=document.createElement("b");hTitle.textContent=title;
      const hClose=document.createElement("button");hClose.type="button";hClose.className="rd-nai-x";hClose.textContent="✕";hClose.setAttribute("aria-label","닫기");hClose.addEventListener("click",()=>finish(null));
      head.append(hTitle,hClose);
      const row=document.createElement("div");row.className="mb518-album-addrow";
      const inp=document.createElement("input");inp.type="text";inp.maxLength=24;inp.value=initialValue;inp.placeholder=placeholder;inp.setAttribute("aria-label",title);
      const okBtn=document.createElement("button");okBtn.type="button";okBtn.className="rd-nai-btn";okBtn.textContent=confirmText;
      const submit=()=>{const nm=(inp.value||"").trim();if(!nm){toast("폴더 이름을 입력해 주세요","warn");inp.focus();return;}finish(nm.slice(0,24));};
      okBtn.addEventListener("click",submit);
      inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();submit();}});
      row.append(inp,okBtn);
      dlg.append(head,row);
      dlg.addEventListener("click",e=>{if(e.target===dlg)finish(null);});
      dlg.addEventListener("cancel",e=>{e.preventDefault();finish(null);});
      dlg.addEventListener("close",()=>{if(!done)finish(null);});
      document.body.append(dlg);
      try{dlg.showModal();}catch(_){dlg.setAttribute("open","");}
      setTimeout(()=>{try{inp.focus();inp.select();}catch(_){}},20);
    });
  }
  function paintGalAlbums(allRows){
    const bar=$("mb518-gal-folders");if(!bar)return;
    const albums=readGalAlbums();
    const validIds=new Set((allRows||[]).map(r=>r.id));
    if(activeGalAlbum&&!albums.some(a=>a.id===activeGalAlbum))activeGalAlbum="";
    bar.replaceChildren();
    const mkChip=(id,label,count)=>{
      const b=document.createElement("button");b.type="button";b.className="mb518-folder-chip"+(activeGalAlbum===id?" active":"");
      b.setAttribute("role","tab");
      b.setAttribute("aria-selected",String(activeGalAlbum===id));
      b.setAttribute("aria-pressed",String(activeGalAlbum===id));
      b.dataset.albumId=id;
      b.textContent=count!=null?label+" ("+count+")":label;
      b.addEventListener("click",()=>{activeGalAlbum=id;galPaint();});
      return b;
    };
    bar.append(mkChip("","전체 폴더",null));
    for(const a of albums){
      const cnt=a.ids.filter(id=>validIds.has(id)).length;
      bar.append(mkChip(a.id,a.name,cnt));
    }
    if(activeGalAlbum){
      const curAlb=albums.find(a=>a.id===activeGalAlbum);
      if(curAlb){
        const editBtn=document.createElement("button");editBtn.type="button";editBtn.className="mb518-folder-act";editBtn.textContent="✎";editBtn.title="폴더 이름 변경";editBtn.setAttribute("aria-label","폴더 이름 변경");
        editBtn.addEventListener("click",async()=>{
          const nextName=await openAlbumNameDialog({title:"폴더 이름 변경",initialValue:curAlb.name,confirmText:"변경"});
          if(!nextName)return;
          const next=readGalAlbums().map(x=>x.id===curAlb.id?{...x,name:nextName}:x);
          if(saveGalAlbums(next)){galPaint();toast("폴더 이름을 변경했어요","ok");}
        });
        const delBtn=document.createElement("button");delBtn.type="button";delBtn.className="mb518-folder-act danger";delBtn.textContent="삭제";delBtn.title="폴더만 삭제 (원본 유지)";delBtn.setAttribute("aria-label","폴더 삭제");
        delBtn.addEventListener("click",async()=>{
          const ok=typeof rdConfirm==="function"
            ?await rdConfirm({title:"폴더 삭제",body:"‘"+curAlb.name+"’ 폴더만 삭제할까요? 원본 이미지는 보관함에 그대로 유지돼요.",confirmText:"삭제",danger:true})
            :true;
          if(!ok)return;
          if(saveGalAlbums(readGalAlbums().filter(x=>x.id!==curAlb.id))){activeGalAlbum="";galPaint();toast("폴더를 삭제했어요 (원본 유지)","ok");}
        });
        bar.append(editBtn,delBtn);
      }
    }
    const addBtn=document.createElement("button");addBtn.type="button";addBtn.className="mb518-folder-add";addBtn.textContent="+ 폴더";addBtn.setAttribute("aria-label","새 보관함 폴더 추가");
    addBtn.addEventListener("click",async()=>{
      const nm=await openAlbumNameDialog({title:"새 폴더 만들기",confirmText:"만들기"});
      if(!nm)return;
      const albumsNow=readGalAlbums();
      const id=nextAlbumId();
      albumsNow.push({id,name:nm,ids:[]});
      if(saveGalAlbums(albumsNow)){activeGalAlbum=id;galPaint();toast("‘"+nm+"’ 폴더를 만들었어요","ok");}
    });
    bar.append(addBtn);
  }
  function openGalAlbumPicker(targetIds){
    const ids=[...new Set((targetIds||[]).map(Number).filter(Number.isFinite))];
    if(!ids.length){toast("폴더에 담을 이미지를 먼저 선택해 주세요","warn");return;}
    const old=$("mb518-album-dlg");if(old)old.remove();
    const dlg=document.createElement("dialog");dlg.id="mb518-album-dlg";dlg.className="mb518-album-dlg";
    const head=document.createElement("div");head.className="mb518-album-head";
    const hTitle=document.createElement("b");hTitle.textContent="폴더에 담기 ("+ids.length+"장)";
    const hClose=document.createElement("button");hClose.type="button";hClose.className="rd-nai-x";hClose.textContent="✕";hClose.setAttribute("aria-label","닫기");hClose.addEventListener("click",()=>dlg.close());
    head.append(hTitle,hClose);
    const list=document.createElement("div");list.className="mb518-album-list";
    const paintList=()=>{
      list.replaceChildren();
      const albums=readGalAlbums();
      if(!albums.length){
        const em=document.createElement("p");em.className="mb518-album-empty";em.textContent="아직 만든 폴더가 없어요. 아래에서 새 폴더를 만들어 보세요.";
        list.append(em);
      }
      for(const a of albums){
        const allIn=ids.every(id=>a.ids.includes(id));
        const row=document.createElement("button");row.type="button";row.className="mb518-album-opt"+(allIn?" active":"");
        row.textContent=(allIn?"✓ ":"")+a.name+" ("+a.ids.length+")";
        row.addEventListener("click",()=>{
          const next=readGalAlbums().map(x=>{
            if(x.id!==a.id)return x;
            const set=new Set(x.ids);
            if(allIn)ids.forEach(id=>set.delete(id));
            else ids.forEach(id=>set.add(id));
            return {...x,ids:[...set]};
          });
          if(saveGalAlbums(next)){paintList();galPaint();toast(allIn?"‘"+a.name+"’ 폴더에서 뺐어요":"‘"+a.name+"’ 폴더에 담았어요","ok");}
        });
        list.append(row);
      }
    };
    const addRow=document.createElement("div");addRow.className="mb518-album-addrow";
    const inp=document.createElement("input");inp.type="text";inp.placeholder="새 폴더 이름 입력";inp.maxLength=24;inp.setAttribute("aria-label","새 폴더 이름");
    const mkBtn=document.createElement("button");mkBtn.type="button";mkBtn.className="rd-nai-btn";mkBtn.textContent="만들고 담기";
    const createAndAdd=()=>{
      const nm=(inp.value||"").trim();if(!nm)return;
      const albumsNow=readGalAlbums();
      const id=nextAlbumId();
      albumsNow.push({id,name:nm.slice(0,24),ids:[...ids]});
      if(saveGalAlbums(albumsNow)){inp.value="";paintList();galPaint();toast("‘"+nm.slice(0,24)+"’ 폴더를 만들고 담았어요","ok");}
    };
    mkBtn.addEventListener("click",createAndAdd);
    inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();createAndAdd();}});
    addRow.append(inp,mkBtn);
    dlg.append(head,list,addRow);
    dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close();});
    dlg.addEventListener("close",()=>dlg.remove());
    document.body.append(dlg);paintList();try{dlg.showModal();}catch(_){dlg.setAttribute("open","");}
  }
  const GAL_COLS_KEY="rd_gal_cols_v1";
  function readGalCols(){
    try{const v=Number(localStorage.getItem(GAL_COLS_KEY));if(v>=2&&v<=4)return v;}catch(_){}
    return (window.innerWidth||360)>=720?3:2;
  }
  function saveGalCols(n){try{localStorage.setItem(GAL_COLS_KEY,String(n));}catch(_){}}
  function downloadFilename(rec){
    const m=rec?.meta||{};
    const rawChar=String(m.charName||m.builderState?.charName||"").trim();
    const safeChar=rawChar.replace(/[^0-9A-Za-z가-힣_-]+/g,"_").replace(/^_+|_+$/g,"").slice(0,28);
    const seed=m.seed!=null&&m.seed!==""?String(m.seed):"noseed";
    const size=m.width&&m.height?(m.width+"x"+m.height):"img";
    return "mybuilder_"+(safeChar||size)+"_"+seed+".png";
  }
  function saveBlobAs(url,rec){
    const fname=downloadFilename(rec);
    if(window.AndroidBridge&&typeof window.AndroidBridge.saveBase64==="function"&&typeof window.rdSaveBlobFile==="function"){
      const blobP=(rec===cur&&curBlob)?Promise.resolve(curBlob):fetch(url).then(r=>r.blob()).catch(()=>null);
      blobP.then(b=>{if(b)window.rdSaveBlobFile(b,fname,"image/png").then(ok=>{if(!ok)toast("이미지 저장에 실패했어요","warn");});else toast("이미지 데이터를 불러오지 못했어요","warn");});
      return;
    }
    const a=document.createElement("a");a.href=url;a.download=fname;document.body.appendChild(a);a.click();a.remove();
  }
  function dateBucketLabel(ts){
    const d=new Date(ts||0),now=new Date();
    const startToday=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
    const startYesterday=startToday-86400000;
    const t=d.getTime();
    if(t>=startToday)return "오늘";
    if(t>=startYesterday)return "어제";
    return "이전";
  }
  const CRC_TBL=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[i]=c>>>0;}return t;})();
  function crc32(u8){let c=0xffffffff;for(let i=0;i<u8.length;i++)c=CRC_TBL[(c^u8[i])&0xff]^(c>>>8);return (c^0xffffffff)>>>0;}
  function buildZipBlob(entries){
    const enc=new TextEncoder();
    const locals=[],centrals=[];let offset=0;
    for(const e of entries){
      const nameBytes=enc.encode(e.name);
      const data=e.data;
      const crc=crc32(data);
      const lh=new Uint8Array(30+nameBytes.length);
      const lv=new DataView(lh.buffer);
      lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);
      lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);
      lv.setUint16(26,nameBytes.length,true);lh.set(nameBytes,30);
      locals.push(lh,data);
      const ch=new Uint8Array(46+nameBytes.length);
      const cv=new DataView(ch.buffer);
      cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);
      cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);
      cv.setUint16(28,nameBytes.length,true);cv.setUint32(42,offset,true);ch.set(nameBytes,46);
      centrals.push(ch);
      offset+=lh.length+data.length;
    }
    const cdSize=centrals.reduce((s,x)=>s+x.length,0);
    const eocd=new Uint8Array(22);
    const ev=new DataView(eocd.buffer);
    ev.setUint32(0,0x06054b50,true);ev.setUint16(8,entries.length,true);ev.setUint16(10,entries.length,true);
    ev.setUint32(12,cdSize,true);ev.setUint32(16,offset,true);
    return new Blob([...locals,...centrals,eocd],{type:"application/zip"});
  }
  // Phone backups are independent STORE ZIPs. Limit each Base64 bridge call;
  // verify the complete set before opening a write transaction.
  const phoneBackup=(()=>{
    const MiB=1024*1024, partSize=12*MiB;
    const encoder=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true});
    const json=value=>encoder.encode(JSON.stringify(value));
    const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
    const check=(ok,message="손상됐거나 지원하지 않는 ZIP 백업이에요.")=>{if(!ok)throw new Error(message);};
    const native=()=>typeof window.AndroidBridge?.saveBase64==="function";
    function ready(){
      check(!busy&&!dataPatchGenerationBusy()&&!rd210ThumbWriting&&!cardThumbs.writing()&&!rd210Importing,"작업이 끝난 뒤 다시 시도하세요.");
      check(window.crypto?.subtle,"보안 연결에서 백업을 열어 주세요.");
    }
    function safeJSON(data){
      const value=JSON.stringify(data,(k,v)=>{
        check(!/^(?:__proto__|prototype|constructor|authorization|api[_-]?key|rd_nai_key_v1|mb_ai_search_cfg_v1|access_token|secret)$/i.test(k),"백업할 수 없는 인증 정보 또는 필드가 있어요.");
        return v;
      });
      const secret=localStorage.getItem(KEY_LS);
      check(!secret||secret.length<8||!value.includes(secret),"백업 데이터에 API 키가 포함돼 있어요.");
      let aiSecret="";
      try{const aiCfg=JSON.parse(localStorage.getItem("mb_ai_search_cfg_v1")||"null");if(typeof aiCfg?.key==="string")aiSecret=aiCfg.key.trim();}catch(_){}
      check(!aiSecret||aiSecret.length<8||!value.includes(aiSecret),"백업 데이터에 AI 검색 API 키가 포함돼 있어요.");
      return new Blob([value],{type:"application/json"});
    }
    async function records(){
      const db=await gdb();
      check(db,"원본 저장소에 연결할 수 없어요. 임시 기록은 개별 저장해 주세요.");
      return new Promise((resolve,reject)=>{
        const tx=db.transaction("meta"),q=tx.objectStore("meta").getAll();
        tx.oncomplete=()=>resolve(q.result);
        tx.onabort=()=>reject(new Error("기록을 읽지 못했어요."));
      });
    }
    function imageType(bytes){
      if([137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b))return "png";
      if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return "jpeg";
      if(String.fromCharCode(...bytes.slice(0,4),...bytes.slice(8,12))==="RIFFWEBP")return "webp";
      throw new Error("지원하지 않는 이미지 원본이에요.");
    }
    async function imageInfo(blob){
      check(blob instanceof Blob&&blob.size>0&&blob.size<=64*MiB,"원본이 없거나 한 장이 64MB를 초과해요. 썸네일로 대체하지 않았어요.");
      const bytes=new Uint8Array(await blob.arrayBuffer());
      return {ext:imageType(bytes),hash:await digest(bytes)};
    }
    async function build(settings,scope,progress){
      ready();
      const files=[],history=[];
      if(settings){
        const data=await collectBackupSettings();
        restoreBackup(data,true);
        files.push({name:"settings.json",blob:safeJSON(data)});
      }
      if(scope!=="none"){
        const rows=(await records()).filter(r=>scope==="all"||r.pinned);
        for(const {id,ts,meta,pinned,note} of rows){
          progress("원본 확인 "+(history.length+1)+" / "+rows.length);
          const blob=await galFull(id);
          check(blob,"원본 이미지를 찾지 못했어요 (기록 #"+id+").");
          const {ext,hash}=await imageInfo(blob);
          const name="images/"+id+"."+ext;
          history.push({id,ts,pinned:!!pinned,note:typeof note==="string"?note:"",meta:meta||{},name,hash});
          files.push({name,blob});
        }
        if(rows.length)files.unshift({name:"history.json",blob:safeJSON(history)});
      }
      check(files.length,"선택한 범위에 백업할 데이터가 없어요.");
      const parts=[[]],limit=native()?partSize:48*MiB;
      let size=0,total=0;
      for(const {name,blob} of files){
        check(blob.size<=128*MiB,"설정 또는 기록 파일이 128MB를 초과해요. 항목별로 나눠 저장하세요.");
        for(let offset=0;offset<blob.size;offset+=limit){
          const chunk=blob.slice(offset,offset+limit);
          if(size+chunk.size>limit){parts.push([]);size=0;}
          const path=blob.size>limit?name+".part"+(offset/limit+1):name;
          parts.at(-1).push({name:path,blob:chunk});
          total+=chunk.size;size+=chunk.size;
        }
      }
      const stamp=new Date().toISOString().replace(/\D/g,"").slice(0,14);
      const set=stamp+"_"+crypto.getRandomValues(new Uint32Array(1))[0].toString(16);
      return {count:parts.length,total,images:history.length,async save(i){
        const entries=[],items=[];
        for(const {name,blob} of parts[i]){
          const data=new Uint8Array(await blob.arrayBuffer());
          items.push({name,hash:await digest(data)});entries.push({name,data});
        }
        const header={format:"MyBuilder/1",set,index:i,count:parts.length,items};
        entries.unshift({name:"manifest.json",data:json({...header,checksum:await digest(json(header))})});
        const filename="MyBuilder_"+set+"_"+(i+1)+"-of-"+parts.length+".zip";
        const ok=await window.rdSaveBlobFile(buildZipBlob(entries),filename,"application/zip");
        check(ok,"파일 저장 실패. 저장 공간을 확인하고 다시 시도하세요.");
      }};
    }

    // Only accept our exact ZIP layout. Rebuilding checks CRCs, offsets, flags,
    // local and central headers and trailing bytes without extracting paths.
    async function readPart(file){
      check(file.size>22&&file.size<=50*MiB);
      const buf=await file.arrayBuffer(),bytes=new Uint8Array(buf),view=new DataView(buf);
      let pos=0;
      const entries=[];
      while(pos+30<=bytes.length&&view.getUint32(pos,true)===0x04034b50){
        const length=view.getUint32(pos+18,true),n=view.getUint16(pos+26,true);
        const start=pos+30+n,end=start+length;
        check(n>0&&n<100&&length&&end<=bytes.length&&entries.length<HIST_CAP+3);
        const name=decoder.decode(bytes.subarray(pos+30,start));
        entries.push({name,data:bytes.subarray(start,end),blob:file.slice(start,end)});
        pos=end;
      }
      check(entries.length>1&&entries[0].name==="manifest.json"&&entries[0].data.length<150000);
      const canonical=buildZipBlob(entries);
      check(canonical.size===bytes.length&&await digest(await canonical.arrayBuffer())===await digest(bytes));
      const {checksum,...h}=JSON.parse(decoder.decode(entries.shift().data));
      check(h.format==="MyBuilder/1"&&/^\d{14}_[a-f0-9]{1,8}$/.test(h.set)&&
        Number.isInteger(h.index)&&h.index>=0&&Number.isInteger(h.count)&&h.index<h.count&&
        Array.isArray(h.items)&&h.items.length===entries.length&&checksum===await digest(json(h)));
      const pieces=[];
      for(const [i,{name,data,blob}] of entries.entries()){
        check(h.items[i].name===name&&h.items[i].hash===await digest(data));
        pieces.push({name,blob});
      }
      return {set:h.set,index:h.index,count:h.count,pieces};
    }
    async function unpack(files,progress){
      check(files.length&&files.length<=4096);
      const parts=new Map();
      let set;
      for(const file of files){
        progress("ZIP 검증 "+(parts.size+1)+" / "+files.length);
        const part=await readPart(file);
        set??=part.set;
        check(part.set===set&&part.count===files.length&&!parts.has(part.index),"같은 백업의 ZIP 파일을 모두 한 번씩 선택하세요.");
        parts.set(part.index,part.pieces);
      }
      const groups=new Map(),packed=new Map();
      for(let i=0;i<parts.size;i++)for(const {name,blob} of parts.get(i)){
        const m=/^((?:settings|history)\.json|images\/\d+\.(?:png|jpeg|webp))(?:\.part([1-9]\d*))?$/.exec(name);
        check(m);
        const chunks=groups.get(m[1])||[];
        check(m[2]?Number(m[2])===chunks.length+1&&!packed.has(m[1]):!chunks.length);
        if(!m[2])packed.set(m[1],blob);
        check(chunks.length<11&&groups.size<=HIST_CAP+2);
        chunks.push(blob);groups.set(m[1],chunks);
      }
      for(const [name,chunks] of groups){
        const blob=new Blob(chunks);
        check(blob.size<=128*MiB);
        packed.set(name,blob);
      }
      async function takeJson(name){
        const blob=packed.get(name);
        if(!blob)return null;
        packed.delete(name);
        const data=JSON.parse(decoder.decode(await blob.arrayBuffer()));
        check(data);safeJSON(data);
        return data;
      }
      const settings=await takeJson("settings.json");
      const history=(await takeJson("history.json"))||[];
      check(Array.isArray(history)&&history.length<=HIST_CAP&&(settings||history.length));
      const ids=new Set();
      for(const r of history){
        check(isBackupRecord(r)&&Number.isSafeInteger(r.id)&&r.id>0&&!ids.has(r.id)&&Number.isSafeInteger(r.ts)&&
          r.ts>=0&&r.ts<=8640000000000000&&typeof r.pinned==="boolean"&&(r.note==null||typeof r.note==="string")&&isBackupRecord(r.meta));
        for(const k of ["prompt","uc","model","sampler"]){
          check(r.meta[k]==null||typeof r.meta[k]==="string","생성 기록 형식이 올바르지 않아요.");
        }
        ids.add(r.id);
        const blob=packed.get(r.name),{ext,hash}=await imageInfo(blob);
        check(r.name==="images/"+r.id+"."+ext&&r.hash===hash);
        r.blob=blob.slice(0,blob.size,"image/"+ext);
        packed.delete(r.name);
      }
      check(!packed.size);
      return {settings,history};
    }
    async function plan(files,settings,scope,progress){
      ready();
      const archive=await unpack(files,progress);
      const selected=archive.history.filter(r=>scope==="all"||(scope==="pinned"&&r.pinned));
      const applySettings=settings&&archive.settings?await prepareZipSettings(archive.settings):null;
      check(applySettings||selected.length,"선택한 항목이 이 백업에 없어요.");
      const existing=selected.length?await records():[];
      const ids=new Map(),hashes=new Set(),add=[];
      // Duplicate pixels may represent separate generations (distinct seeds,
      // prompts or pins). Keep those histories while making re-import idempotent.
      const signature=async(hash,meta,pinned,note)=>hash+":"+await digest(json([meta||{},!!pinned,typeof note==="string"?note:""]));
      for(const r of existing){
        progress("기존 원본 비교 "+(ids.size+1)+" / "+existing.length);
        const full=await galFull(r.id);
        check(full,"원본 이미지를 찾지 못했어요 (기록 #"+r.id+").");
        const {hash}=await imageInfo(full);
        ids.set(r.id,hash);hashes.add(await signature(hash,r.meta,r.pinned,r.note));
      }
      for(const r of selected){
        const key=await signature(r.hash,r.meta,r.pinned,r.note);
        if(ids.has(r.id)){
          check(ids.get(r.id)===r.hash,"같은 기록 번호에 다른 원본이 있어 복원을 중단했어요.");
          continue;
        }
        if(hashes.has(key))continue;
        progress("미리보기 준비 "+(add.length+1)+" / "+selected.length);
        const thumb=await makeThumb(r.blob);
        if(thumb===r.blob){
          const bitmap=await createImageBitmap(r.blob);
          bitmap.close();
        }
        add.push({id:r.id,ts:r.ts,pinned:r.pinned,note:typeof r.note==="string"?r.note:"",meta:r.meta,thumb,bytes:r.blob.size+thumb.size,blob:r.blob});
        hashes.add(key);
      }
      check(existing.length+add.length<=HIST_CAP,"복원하면 보관함 500장을 초과해요. 기존 원본을 지우지 않고 중단했어요.");
      async function commitGallery(){
        if(!add.length)return;
        const db=await gdb();
        const tx=db.transaction(["meta","full"],"readwrite");
        const outcome=new Promise((resolve,reject)=>{
          tx.oncomplete=resolve;
          tx.onabort=()=>reject(new Error("보관함 복원 실패. 저장 공간과 기존 기록을 확인하세요."));
        });
        const meta=tx.objectStore("meta"),full=tx.objectStore("full");
        const keys=meta.getAllKeys();
        keys.onsuccess=()=>{
          try{
            if(keys.result.length!==ids.size||keys.result.some(id=>!ids.has(id))){tx.abort();return;}
            for(const {blob,...record} of add){
              meta.add(record);full.add({id:record.id,blob});
            }
          }catch(_){tx.abort();}
        };
        return outcome;
      }
      return {settings:!!applySettings,count:add.length,duplicates:selected.length-add.length,
        async commit(){
          ready();
          rd210Importing=true;
          try{
            if(applySettings)await applySettings(commitGallery);
            else await commitGallery();
          }finally{rd210Importing=false;}
        }};
    }
    return {build,plan,native};
  })();

  async function copyText(txt,label){
    let ok=false;
    try{if(window.AndroidBridge&&typeof window.AndroidBridge.copyText==="function"){ok=window.AndroidBridge.copyText(String(txt||""))!==false;}}catch(e){}
    if(!ok){try{if(navigator.clipboard&&window.isSecureContext!==false){await navigator.clipboard.writeText(txt);ok=true;}}catch(e){}}
    if(!ok){try{const ta=document.createElement("textarea");ta.value=txt;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;left:-9999px;top:0";document.body.appendChild(ta);ta.select();ok=document.execCommand("copy");ta.remove();}catch(e){}}
    toast(ok?label+" 복사 완료":label+" 복사에 실패했어요",ok?"ok":"warn");return ok;
  }
  function syncPinBtn(){
    const b=$("rd-nai-pin");if(!b)return;
    const on=!!(cur&&cur.saved&&cur.pinned);
    b.disabled=!(cur&&cur.saved);b.setAttribute("aria-pressed",String(on));
    b.setAttribute("aria-label",on?"갤러리 핀 해제":"갤러리에 핀");b.title=on?"핀 해제":"핀";
  }
  let libMode="hist";
  function buildGallery(){
    const nav=$("step-nav");
    if(nav&&!$("rd-library-tab")){
      const b=studioNode("button");b.type="button";b.id="rd-library-tab";b.className="rd-gal-tab";b.setAttribute("data-nai-ephemeral","");b.setAttribute("data-lib-open","hist");b.setAttribute("aria-label","보관함");
      const pill=studioNode("span","▣","nav-pill");pill.setAttribute("aria-hidden","true");
      b.append(pill,studioNode("span","보관함","rd-tab-label"));nav.append(b);
    }
    const host=$("rd-shell")||document.body;
    const el=(tag,attrs,...children)=>{
      const elem=studioNode(tag);
      for(const [name,value] of Object.entries(attrs))elem.setAttribute(name,value);
      elem.append(...children);
      return elem;
    };
    const btn=(text,attrs)=>el("button",{type:"button",...attrs},text);
    const action=(id,text,variant="",attrs={})=>btn(text,{id,class:"rd-nai-btn"+variant,...attrs});
    const panel=(id,label)=>el("div",{id,hidden:"",role:"dialog","aria-modal":"true","aria-label":label,"data-nai-ephemeral":""});
    if(!$("rd-gal")){
      const g=panel("rd-gal","갤러리");
      g.append(
        el("div",{class:"rd-gal-head"},
          el("div",{class:"rd-gal-title"},el("b",{id:"rd-gal-heading"},"보관함"),el("span",{id:"rd-gal-info",class:"rd-gal-info"})),
          el("div",{class:"rd-gal-tools"},
            action("rd-gal-selmode",""," ghost mb5205-gal-icon",{"aria-label":"선택",title:"선택"}),
            action("rd-gal-prune","미핀 정리"," ghost"),
            action("rd-gal-clear",""," ghost danger mb5205-gal-icon",{"aria-label":"기록 비우기",title:"기록 비우기"}),
            btn("✕",{class:"rd-nai-x","data-gal-close":"","aria-label":"닫기"}))),
        el("div",{class:"mb315-gal-bar"},
          el("div",{class:"rd-lib-modes",role:"tablist","aria-label":"보관함 필터"},
            btn("전체",{id:"rd-lib-hist",role:"tab","aria-pressed":"true","data-lib-mode":"hist"}),
            btn("핀 고정만",{id:"rd-lib-gal",role:"tab","aria-pressed":"false","data-lib-mode":"gal"})),
          el("div",{class:"mb315-gal-cols",role:"group","aria-label":"그리드 열 수 순환"},
            btn(readGalCols()+"열",{id:"rd-gal-col-cycle","data-gal-col-cycle":"1","aria-label":"그리드 열 수 전환 (2·3·4열 순환)"}))),
        el("div",{id:"mb518-gal-folders",class:"mb518-gal-folders",role:"tablist","aria-label":"보관함 폴더"}),
        el("div",{class:"mb322-gal-search"},
          el("input",{id:"rd-gal-search",type:"search",placeholder:"캐릭터 · 체위 · 시드 · 메모 검색","aria-label":"보관함 검색",autocomplete:"off"}),
          btn("✕",{id:"rd-gal-search-clear",class:"mb322-gal-search-clr","aria-label":"검색어 지우기",hidden:""}),
          btn("",{id:"mb343-filter",class:"mb5205-gal-icon","aria-haspopup":"dialog","aria-label":"필터",title:"필터"})),
        el("div",{id:"rd-gal-selbar",class:"rd-gal-selbar mb52011-selbar",hidden:""},
          el("span",{id:"rd-gal-selcount",class:"mb52011-selcount"},"0개 선택"),
          el("div",{class:"mb52011-selbar-acts"},
            action("rd-gal-selall","전체"," ghost mb52011-seltop-btn"),
            action("rd-gal-selcancel","취소"," ghost mb52011-seltop-btn"))),
        el("div",{id:"rd-gal-grid",class:"rd-gal-grid",role:"list"}),
        el("div",{id:"rd-gal-seldock",class:"mb52011-seldock",hidden:"",role:"toolbar","aria-label":"선택 이미지 작업"},
          el("button",{type:"button",id:"rd-gal-selalbum",class:"mb52011-dock-btn",disabled:""}),
          el("button",{type:"button",id:"rd-gal-selzip",class:"mb52011-dock-btn is-primary",disabled:""}),
          el("button",{type:"button",id:"rd-gal-seldel",class:"mb52011-dock-btn is-danger",disabled:""})));
      host.append(g);
      const mkGalSvg=(paths)=>{
        const NS="http://www.w3.org/2000/svg";
        const s=document.createElementNS(NS,"svg");
        s.setAttribute("width","18");s.setAttribute("height","18");s.setAttribute("viewBox","0 0 24 24");
        s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","2");
        s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");
        for(const d of paths){const p=document.createElementNS(NS,"path");p.setAttribute("d",d);s.append(p);}
        return s;
      };
      $("rd-gal-selmode")?.replaceChildren(mkGalSvg(["M9 11l3 3L22 4","M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"]));
      $("rd-gal-clear")?.replaceChildren(mkGalSvg(["M3 6h18","M8 6V4h8v2","M19 6l-1 14H6L5 6","M10 11v6","M14 11v6"]));
      $("mb343-filter")?.replaceChildren(mkGalSvg(["M4 6h16","M7 12h10","M10 18h4"]));
      const setDockBtn=(id,paths,label)=>{
        const b=$(id);if(!b)return;
        const lbl=el("span",{class:"mb52011-dock-lbl"},label);
        b.replaceChildren(mkGalSvg(paths),lbl);
      };
      setDockBtn("rd-gal-selalbum",["M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"],"폴더");
      setDockBtn("rd-gal-selzip",["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"],"ZIP 저장");
      setDockBtn("rd-gal-seldel",["M3 6h18","M8 6V4h8v2","M19 6l-1 14H6L5 6","M10 11v6","M14 11v6"],"삭제");
      $("mb343-filter").addEventListener("click",openGalleryFilters);
      const sInp=$("rd-gal-search"),sClr=$("rd-gal-search-clear");
      if(sInp){
        const runGalSearch=()=>{
          galQuery=sInp.value||"";
          if(sClr)sClr.hidden=!galQuery.trim();
          clearTimeout(galSearchTimer);
          galSearchTimer=setTimeout(()=>{galPaint();},80);
        };
        sInp.addEventListener("input",e=>{if(!e.isComposing)runGalSearch();});
        sInp.addEventListener("compositionend",runGalSearch);
      }
      if(sClr){
        sClr.addEventListener("click",()=>{
          galQuery="";
          if(sInp){sInp.value="";sInp.focus();}
          sClr.hidden=true;
          galPaint();
        });
      }
    }
    if(!$("rd-gal-viewer")){
      const gvSvg=(paths,sz=18)=>{
        const NS="http://www.w3.org/2000/svg";
        const s=document.createElementNS(NS,"svg");
        s.setAttribute("width",String(sz));s.setAttribute("height",String(sz));s.setAttribute("viewBox","0 0 24 24");
        s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","1.9");
        s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");
        for(const d of paths){const p=document.createElementNS(NS,"path");p.setAttribute("d",d);s.append(p);}
        return s;
      };
      const mkActBtn=(id,paths,label,extraClass="")=>{
        const b=el("button",{type:"button",id,class:("mb52011-gv-act "+extraClass).trim()});
        b.append(gvSvg(paths,18),el("span",{},label));
        return b;
      };
      const mkSheetItem=(id,paths,label,sub="",extraClass="")=>{
        const b=el("button",{type:"button",id,class:("mb52011-ms-item "+extraClass).trim(),role:"menuitem"});
        const iconWrap=el("span",{class:"mb52011-ms-ic"});iconWrap.append(gvSvg(paths,18));
        const txt=el("span",{class:"mb52011-ms-txt"},el("span",{class:"mb52011-ms-lbl"},label));
        if(sub)txt.append(el("span",{class:"mb52011-ms-sub"},sub));
        b.append(iconWrap,txt);
        return b;
      };
      const pinBtn=el("button",{type:"button",id:"rd-gv-pin",class:"mb52011-gv-ic","aria-label":"핀 고정","aria-pressed":"false",title:"핀 고정"});
      pinBtn.append(gvSvg(["M12 17v5","M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"],18));
      const closeBtn=el("button",{type:"button",class:"mb52011-gv-ic","data-gv-close":"","aria-label":"보기 닫기",title:"닫기"});

      const reusePop=el("div",{id:"rd-gv-reuse-pop",class:"mb52011-reuse-pop",hidden:"",role:"menu","aria-label":"불러오기 옵션"},
        el("button",{type:"button",id:"rd-gv-reuse",class:"mb52011-reuse-opt",role:"menuitem"},
          gvSvg(["M4 6h16","M4 12h16","M4 18h10"],16),
          el("span",{},"장면만 불러오기")),
        el("button",{type:"button",id:"rd-gv-reuse-seed",class:"mb52011-reuse-opt",role:"menuitem"},
          gvSvg(["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"],16),
          el("span",{},"시드 포함 불러오기")));

      const msCloseBtn=el("button",{type:"button",id:"rd-gv-ms-close",class:"mb52011-ms-x","aria-label":"닫기"});
      msCloseBtn.append(gvSvg(["M18 6L6 18","M6 6l12 12"],18));

      const moreSheet=el("div",{id:"rd-gv-more-sheet",class:"mb52011-ms-wrap",hidden:"",role:"dialog","aria-modal":"true","aria-label":"이미지 더보기 메뉴"},
        el("div",{class:"mb52011-ms-backdrop","data-gv-ms-close":""}),
        el("div",{class:"mb52011-ms-sheet"},
          el("div",{class:"mb52011-ms-handle","aria-hidden":"true"}),
          el("div",{class:"mb52011-ms-head"},
            el("b",{},"이미지 작업"),
            msCloseBtn),
          el("div",{class:"mb52011-ms-body"},
            el("div",{class:"mb52011-ms-group"},
              el("div",{class:"mb52011-ms-gtitle"},"편집 · 전송"),
              el("div",{class:"mb52011-ms-list"},
                mkSheetItem("rd-gv-inpaint",["M12 19l7-7 3 3-7 7-3-3z","M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z","M2 2l7.586 7.586"],"인페인트"),
                mkSheetItem("rd-gv-to-vibe",["M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"],"화풍 전이"),
                mkSheetItem("rd-gv-to-ref",["M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z","M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z","M21 15l-5-5L5 21"],"레퍼런스","+5 Anlas"),
                mkSheetItem("rd-gv-director",["M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8-4.9-3.6h6.1z"],"보정","Director"),
                mkSheetItem("rd-gv-enhance",["M13 2L3 14h9l-1 8 10-12h-9l1-8z"],"향상","Img2Img"))),
            el("div",{class:"mb52011-ms-group"},
              el("div",{class:"mb52011-ms-gtitle"},"시드 · 비교"),
              el("div",{class:"mb52011-ms-list"},
                mkSheetItem("rd-gv-cseed",["M8 4v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.24a2 2 0 0 0-.59-1.41L16.17 2.59A2 2 0 0 0 14.76 2H10a2 2 0 0 0-2 2z","M16 18v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2"],"시드 복사"),
                mkSheetItem("rd-gv-lock-seed",["M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z","M7 11V7a5 5 0 0 1 10 0v4"],"시드 고정"),
                mkSheetItem("rd-gv-diff",["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z","M21 21l-4.35-4.35"],"프롬프트 비교"))),
            el("div",{class:"mb52011-ms-group"},
              el("div",{class:"mb52011-ms-gtitle"},"정리"),
              el("div",{class:"mb52011-ms-list"},
                mkSheetItem("rd-gv-album",["M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"],"폴더"),
                mkSheetItem("rd-gv-cover",["M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z","M4 15l4-4 3 3 5-5 4 4"],"썸네일 지정"),
                mkSheetItem("rd-gv-del",["M3 6h18","M8 6V4h8v2","M19 6l-1 14H6L5 6","M10 11v6","M14 11v6"],"삭제","","is-danger"))))));

      const v=panel("rd-gal-viewer","이미지 보기");
      v.append(
        el("div",{class:"rd-gv-top mb52011-gv-top"},
          el("span",{id:"rd-gv-pos",class:"rd-gv-pos"}),
          el("div",{class:"mb52011-gv-top-acts"},pinBtn,closeBtn)),
        el("div",{id:"rd-gv-stage",class:"rd-gv-stage"},
          btn("‹",{id:"rd-gv-prev",class:"rd-gv-nav prev","aria-label":"이전 이미지"}),
          el("img",{id:"rd-gv-img",alt:"갤러리 이미지"}),
          btn("›",{id:"rd-gv-next",class:"rd-gv-nav next","aria-label":"다음 이미지"})),
        el("div",{class:"rd-gv-panel mb52011-gv-panel"},
          el("div",{class:"rd-gv-actions mb52011-gv-actions"},
            mkActBtn("rd-gv-dl",["M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4","M7 10l5 5 5-5","M12 15V3"],"저장","is-primary"),
            mkActBtn("rd-gv-reuse-btn",["M3 12a9 9 0 1 0 3-6.7L3 8","M3 3v5h5"],"불러오기"),
            mkActBtn("rd-gv-cprompt",["M8 4v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.24a2 2 0 0 0-.59-1.41L16.17 2.59A2 2 0 0 0 14.76 2H10a2 2 0 0 0-2 2z","M16 18v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2"],"복사"),
            mkActBtn("rd-gv-more-btn",["M5 12h.01","M12 12h.01","M19 12h.01"],"더보기")),
          reusePop,
          el("section",{class:"rd-gv-prompt"},el("div",{id:"rd-gv-ptext",class:"rd-gv-ptext"})),
          el("div",{id:"rd-gv-meta",class:"rd-gv-meta"})),
        moreSheet);
      host.append(v);
    }
  }
  let galQuery="",galSearchTimer=null;
  const galSearchCache=new WeakMap();
  let galChipLabelCache=null,galChipCacheTs=0;
  function getGalChipLabels(){
    const now=Date.now();
    if(galChipLabelCache&&now-galChipCacheTs<10000)return galChipLabelCache;
    const map={char:new Map(),pose:new Map(),shot:new Map()};
    try{
      for(const el of document.querySelectorAll('#group-char .chip[data-val]'))map.char.set(el.dataset.val,el.textContent||"");
      for(const el of document.querySelectorAll('#group-pose-preset .chip[data-val]'))map.pose.set(el.dataset.val,el.textContent||"");
      for(const el of document.querySelectorAll('#group-shot .chip[data-val]'))map.shot.set(el.dataset.val,el.textContent||"");
    }catch(_){}
    galChipLabelCache=map;galChipCacheTs=now;
    return map;
  }
  function resolveGalSearchEntry(r){
    const noteSig=String(r?.note||"");
    const cached=r?galSearchCache.get(r):null;
    if(cached&&cached.noteSig===noteSig)return cached;
    const m=r?.meta||{};
    const bs=m.builderState||{};
    const parts=[noteSig,m.charName,m.char,m.character,m.pose,m.poseLabel,m.shot,m.shotLabel,m.seed,m.model,m.prompt,bs.char,bs.pose,bs.shot,bs.count,bs.phase];
    if(Array.isArray(m.chars)){for(const c of m.chars){if(c?.prompt)parts.push(c.prompt);}}
    try{
      const lbls=getGalChipLabels();
      if(bs.char&&lbls.char.has(bs.char))parts.push(lbls.char.get(bs.char));
      if(bs.pose){
        let poseObj=null;
        for(const src of [typeof POSE_BY_COUNT!=="undefined"?POSE_BY_COUNT:null,typeof POSE_AFTER_BY_COUNT!=="undefined"?POSE_AFTER_BY_COUNT:null]){
          if(!src||poseObj)continue;
          for(const arr of Object.values(src)){
            const hit=(arr||[]).find(p=>p&&p.id===bs.pose);
            if(hit){poseObj=hit;parts.push(hit.name||"",hit.ko||"",hit.label||"");break;}
          }
        }
        if(!poseObj&&lbls.pose.has(bs.pose))parts.push(lbls.pose.get(bs.pose));
        if(bs.shot){
          let shotLbl="";
          if(poseObj&&typeof getShotsForPose==="function"){
            const sArr=getShotsForPose(poseObj,bs.count||"1:1")||[];
            const sh=sArr.find(s=>s&&s.shotId===bs.shot);
            if(sh)shotLbl=[sh.label,sh.angleTag,sh.distTag].filter(Boolean).join(" ");
          }
          if(!shotLbl&&lbls.shot.has(bs.shot))shotLbl=lbls.shot.get(bs.shot);
          if(shotLbl)parts.push(shotLbl);
        }
      }
    }catch(_){}
    const hay=parts.filter(v=>v!==undefined&&v!==null&&v!=="").join(" ").toLowerCase().replace(/_/g," ");
    const cho=typeof window.rdMb401Codex?.toKoChosung==="function"?window.rdMb401Codex.toKoChosung(hay):"";
    const entry={noteSig,hay,cho};
    if(r)galSearchCache.set(r,entry);
    return entry;
  }
  function matchGalleryQuery(r,q){
    if(!q)return true;
    const {hay,cho}=resolveGalSearchEntry(r);
    const expand=window.rdMb401Codex?.expandKoQuery;
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(tok=>{
      if(hay.includes(tok))return true;
      if(/^[ㄱ-ㅎ]+$/.test(tok)&&cho&&cho.includes(tok))return true;
      if(typeof expand==="function"){
        const alts=expand(tok);
        if(alts.some(a=>a&&hay.includes(a)))return true;
      }
      return false;
    });
  }
  // Session-only gallery view. Never change gallery records or history order.
  let galleryFilters={};
  function galleryFields(r){
    const m=r.meta||{},s=m.builderState||{};
    return {model:m.model,style:s.artId||s.style,char:s.char||m.charName,pose:s.pose||m.poseLabel,shot:s.shot||m.shotId||m.shotLabel};
  }
  function galleryMatches(r,f,start,project){
    if(f.project&&(!project||(r.meta?.projectId!==project.id&&!project.links.includes(r.id))))return false;
    const m=r.meta||{},fields=galleryFields(r);
    if(start!==null&&!(r.ts>=start))return false;
    if(f.memo&&!String(r.note||"").trim())return false;
    if(f.origin==="child"&&!Number.isSafeInteger(m.lineage?.parentId))return false;
    if(f.origin==="root"&&m.lineage?.kind!=="root")return false;
    if(f.origin==="paint"&&!m.isInpaint)return false;
    if(f.origin==="locked"&&!m.seedLocked&&!m.refineSeedLock)return false;
    if(f.ratio){
      const w=Number(m.width),h=Number(m.height);
      if(!(w>0&&h>0)||f.ratio!==(w>h?"wide":w<h?"tall":"square"))return false;
    }
    return Object.keys(fields).every(k=>!f[k]||fields[k]===f[k]);
  }
  function applyGalleryFilters(rows,f){
    const day=new Date();
    day.setHours(0,0,0,0);
    const start=f.days?day.setDate(day.getDate()+1-Number(f.days)):null;
    const project=f.project?window.rdProjects?.().find(p=>p.id===f.project):null;
    const out=rows.filter(r=>galleryMatches(r,f,start,project));
    return f.order==="old"?out.reverse():out;
  }
  function limitedGallery(){
    return !!activeGalAlbum||!!galQuery.trim()||Object.keys(galleryFilters).some(k=>k!=="order");
  }
  function changeGalleryFilters(f,clearQuery=false,repaint=true){
    clearTimeout(galSearchTimer);
    galleryFilters=f;
    if(clearQuery){
      galQuery="";$("rd-gal-search").value="";$("rd-gal-search-clear").hidden=true;
    }
    const trigger=$("mb343-filter"),n=Object.keys(f).length;
    if(trigger){
      const NS="http://www.w3.org/2000/svg";
      const s=document.createElementNS(NS,"svg");
      s.setAttribute("width","18");s.setAttribute("height","18");s.setAttribute("viewBox","0 0 24 24");
      s.setAttribute("fill","none");s.setAttribute("stroke","currentColor");s.setAttribute("stroke-width","2");
      s.setAttribute("stroke-linecap","round");s.setAttribute("stroke-linejoin","round");s.setAttribute("aria-hidden","true");
      for(const d of ["M4 6h16","M7 12h10","M10 18h4"]){const p=document.createElementNS(NS,"path");p.setAttribute("d",d);s.append(p);}
      if(n){const b=studioNode("span");b.className="mb5205-filter-cnt";b.textContent=String(n);trigger.replaceChildren(s,b);}
      else trigger.replaceChildren(s);
      const flbl=n?("필터 "+n+"개 적용"):"필터";
      trigger.setAttribute("aria-label",flbl);trigger.title=flbl;
    }
    trigger.classList.toggle("mb343-on",!!n);
    $("rd-gal-grid").scrollTop=0;
    if(repaint)galPaint();
  }
  async function openGalleryFilters(){
    const rows=await galList();
    if($("rd-gal").hidden||document.body.classList.contains("rd-gv-open"))return;
    const styles=new Map(readArtStyles().map(s=>[s.id,s.name]));
    const options={project:new Map(window.rdProjects?.().map(p=>[p.id,p.name])),model:new Map(),style:new Map(),char:new Map(),pose:new Map(),shot:new Map()};
    for(const r of rows){
      const m=r.meta||{},s=m.builderState||{},fields=galleryFields(r);
      let pose=m.poseLabel;
      if(!pose&&s.pose){
        try{pose=findPoseById(s.pose,s.count,s.phase)?.label;}catch(_){}
      }
      const charName=m.charName||(s.char&&typeof getEffectiveCharacters==="function"?getEffectiveCharacters()[s.char]?.name:"");
      const names={model:MODELS.find(x=>x[0]===m.model)?.[1],style:styles.get(fields.style),char:charName,pose,shot:m.shotLabel};
      for(const [k,v] of Object.entries(fields)){
        if(typeof v==="string"&&v&&!options[k].has(v))options[k].set(v,String(names[k]||v));
      }
    }
    for(const [k,map] of Object.entries(options)){
      if(galleryFilters[k]&&!map.has(galleryFilters[k]))map.set(galleryFilters[k],"기록 없음");
    }
    const scope=filteredGallery(rows,{});
    window.rdGalleryFilterDialog($("mb343-filter"),options,galleryFilters,
      draft=>applyGalleryFilters(scope,draft).length,changeGalleryFilters);
  }
  function filteredGallery(rows,f=galleryFilters){
    let out=rows;
    if(libMode==="gal")out=out.filter(r=>r.pinned);
    else if(libMode==="lab")out=out.filter(r=>r.meta?.source==="lab_compare");
    else if(libMode==="builder")out=out.filter(r=>["builder","manual","preview"].includes(r.meta?.source));
    if(activeGalAlbum){
      const alb=readGalAlbums().find(a=>a.id===activeGalAlbum);
      if(alb){const set=new Set(alb.ids);out=out.filter(r=>set.has(r.id));}
    }
    const q=String(galQuery||"").trim().toLowerCase();
    if(q)out=out.filter(r=>matchGalleryQuery(r,q));
    return Object.keys(f).length?applyGalleryFilters(out,f):out;
  }
  async function galRefreshCount(){
    const all=await galList();const pinned=all.filter(r=>r.pinned);
    const shown=filteredGallery(all);
    const bytes=shown.reduce((s,r)=>s+(r.bytes||(r.thumb?.size||0)),0);
    document.querySelectorAll(".rd-hist-count").forEach(e=>e.textContent=all.length?"("+all.length+")":"");
    document.querySelectorAll(".rd-gal-count").forEach(e=>e.textContent=pinned.length?"("+pinned.length+")":"");
    const ht=$("rd-hist-tab");if(ht)ht.dataset.count=all.length?String(all.length):"";
    const t=$("rd-gal-tab");if(t)t.dataset.count=pinned.length?String(pinned.length):"";
    const info=$("rd-gal-info");if(info)info.textContent=shown.length?shown.length+"장 · "+fmtBytes(bytes):"비어 있음";
    const head=$("rd-gal-heading");if(head)head.textContent="보관함";
    const clr=$("rd-gal-clear");if(clr){const clbl=limitedGallery()?(libMode==="gal"?"결과 핀 해제":"결과 비우기"):libMode==="gal"?"핀 모두 해제":libMode==="hist"?"기록 비우기":"이 분류 비우기";clr.setAttribute("aria-label",clbl);clr.title=clbl;}
    for(const b of document.querySelectorAll("[data-lib-mode]"))b.setAttribute("aria-pressed",String(b.dataset.libMode===libMode));
    window.rdV30RefreshHome?.();return all;
  }
  async function galOpen(focusId,mode,projectId){
    closeModal(true);
    if(["gal","hist","lab","builder"].includes(mode))libMode=mode;
    buildGallery();const restoreTop=$("rd-gal-grid").scrollTop;const g=$("rd-gal");if(window.rdV30Route){window.rdV30Route("gallery");}else{g.hidden=false;window.rdV28GalleryMotion?.(true);document.body.classList.add("rd-gal-open");window.rdV27Menu?.(false);window.rdV27ClosePip?.();window.rdV27SyncNav?.();}
    if(projectId)changeGalleryFilters({project:projectId},true,false);
    if(focusId!=null&&limitedGallery())changeGalleryFilters({},true,false);
    await galPaint();
    if(!window.rdV30Route)window.rdV28RestoreGallery?.(restoreTop);
    if(focusId!=null&&(window.rdV30Current?.()==="gallery"||document.body.classList.contains("rd-gal-open"))){const i=galItems.findIndex(r=>r.id===focusId);if(i>=0)viewOpen(i);}
  }
  function galClose(){if(window.rdV30Route){if(window.rdV30Current()==="gallery"){if(window.rdV30BackFromGallery)window.rdV30BackFromGallery();else window.rdV30Route("home");}return;}const g=$("rd-gal");window.rdV28RememberGallery?.();if(g){if(window.rdV28GalleryMotion)window.rdV28GalleryMotion(false);else g.hidden=true;}document.body.classList.remove("rd-gal-open");window.rdV27SyncNav?.();selMode(false);if(galObs){galObs.disconnect();galObs=null;}clearViewCache();thumbUrls.forEach(u=>URL.revokeObjectURL(u));thumbUrls.clear();}
  async function galPaint(){
    const project=galleryFilters.project?window.rdProjects?.().find(p=>p.id===galleryFilters.project):null;
    if(galleryFilters.project&&!project){
      const next={...galleryFilters};delete next.project;changeGalleryFilters(next,false,false);
    }
    const all=await galRefreshCount();if(window.rdV30Current&&window.rdV30Current()!=="gallery")return;galItems=filteredGallery(all);const grid=$("rd-gal-grid");if(!grid)return;
    if(galSel){galSel=new Set(selectedGalleryItems().map(r=>r.id));selPaint();}
    const oldTop=grid.scrollTop;
    if(galObs)galObs.disconnect();
    const byId=new Map(galItems.map(r=>[String(r.id),r]));
    galObs=("IntersectionObserver" in window)?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const card=e.target;const img=card.querySelector("img");const r=byId.get(card.dataset.id);if(r&&img&&!img.getAttribute("src"))img.src=thumbUrl(r);galObs.unobserve(card);}),{root:grid,rootMargin:"300px 0px"}):null;
    paintGalAlbums(all);
    const cols=readGalCols();
    grid.dataset.cols=String(cols);
    const cycBtn=$("rd-gal-col-cycle");if(cycBtn)cycBtn.textContent=cols+"열";
    const nodes=[];let lastBucket="";
    if(project){
      const banner=studioNode("button","프로젝트 · "+project.name+"   ×","mb400-scope");
      banner.type="button";banner.setAttribute("aria-label",project.name+" 프로젝트 필터 해제");
      banner.addEventListener("click",()=>{
        const next={...galleryFilters};delete next.project;changeGalleryFilters(next);
      });
      nodes.push(banner);
    }
    galItems.forEach((r,i)=>{
      const bucket=dateBucketLabel(r.ts);
      if(bucket!==lastBucket){
        lastBucket=bucket;
        const hdr=studioNode("div",bucket,"mb315-gal-date");hdr.setAttribute("role","heading");hdr.setAttribute("aria-level","3");
        nodes.push(hdr);
      }
      const b=document.createElement("button");b.type="button";b.className="rd-gal-item";b.setAttribute("role","listitem");b.dataset.id=r.id;b.dataset.idx=i;
      if(galSel){b.classList.toggle("sel",galSel.has(r.id));b.setAttribute("aria-pressed",String(galSel.has(r.id)));}
      const d=new Date(r.ts);b.setAttribute("aria-label",(i+1)+"번째 이미지 · "+d.toLocaleString("ko-KR")+" · 시드 "+(r.meta.seed??"기록 없음"));
      const img=document.createElement("img");img.alt="";img.loading="lazy";img.decoding="async";img.dataset.id=r.id;b.append(img);
      if(r.pinned){const pin=document.createElement("span");pin.className="rd-pin-badge";pin.textContent="📌";pin.setAttribute("aria-hidden","true");b.append(pin);}
      if(r.note){const nt=document.createElement("span");nt.className="mb316-note-dot";nt.textContent="메모";nt.title=r.note;b.append(nt);}
      const variant=poseShotABLabel(r.meta);
      if(variant){b.append(studioNode("span",variant,"pose-ab-badge"));b.setAttribute("aria-label",b.getAttribute("aria-label")+" · "+variant);}
      const ck=document.createElement("span");ck.className="rd-gal-check";ck.setAttribute("aria-hidden","true");b.append(ck);
      let lpT=0,lpSx=0,lpSy=0;
      const cancelLp=()=>{if(lpT){clearTimeout(lpT);lpT=0;}};
      b.addEventListener("pointerdown",ev=>{
        if(ev.button&&ev.button!==0)return;
        if(galSel)return;
        delete b.dataset.lpFired;
        lpSx=ev.clientX;lpSy=ev.clientY;
        lpT=setTimeout(()=>{
          lpT=0;
          b.dataset.lpFired="1";
          selMode(true);
          galSel.add(r.id);
          b.classList.add("sel");b.setAttribute("aria-pressed","true");
          selPaint();
          try{window.rdHaptic?.("step");window.AndroidBridge?.hapticKind?.("step","normal");}catch(_){}
        },380);
      });
      b.addEventListener("pointermove",ev=>{if(lpT&&(Math.abs(ev.clientX-lpSx)>10||Math.abs(ev.clientY-lpSy)>10))cancelLp();});
      b.addEventListener("pointerup",()=>{cancelLp();if(b.dataset.lpFired)setTimeout(()=>{delete b.dataset.lpFired;},250);});
      b.addEventListener("pointercancel",()=>{cancelLp();if(b.dataset.lpFired)setTimeout(()=>{delete b.dataset.lpFired;},250);});
      b.addEventListener("contextmenu",ev=>{ev.preventDefault();});
      window.rdV28WatchImage?.(img);if(galObs)galObs.observe(b);else img.src=thumbUrl(r);
      nodes.push(b);
    });
    grid.replaceChildren(...nodes);
    pruneThumbUrls();
    if(!galItems.length){const hasQ=limitedGallery();const p=document.createElement("p");p.className="rd-gal-empty";p.textContent=hasQ?"조건에 맞는 컷이 없어요.":libMode==="gal"?"핀 찍은 그림이 없어요. 기록에서 📌을 누르면 여기에 모여요.":"아직 생성한 그림이 없어요. 스튜디오에서 만든 그림이 여기에 자동으로 쌓여요.";grid.append(p);const go=studioNode("button",hasQ?"검색·필터 초기화":libMode==="gal"?"전체 기록 보기":"스튜디오 열기","m3-btn m3-btn-tonal mb335-gal-cta");go.type="button";go.addEventListener("click",()=>{if(hasQ)changeGalleryFilters({},true);else if(libMode==="gal")$("rd-lib-hist").click();else{galClose();openModal();}});p.append(document.createElement("br"),go);}
    grid.scrollTop=oldTop;
    $("rd-gal-clear").disabled=!galItems.length;$("rd-gal-selmode").disabled=!galItems.length;const pr=$("rd-gal-prune");if(pr)pr.disabled=!all.some(r=>!r.pinned);
  }
  function selMode(on){galSel=on?new Set():null;const g=$("rd-gal");if(!g)return;g.classList.toggle("selecting",!!on);$("rd-gal-selbar").hidden=!on;const dock=$("rd-gal-seldock");if(dock)dock.hidden=!on;$("rd-gal-selmode").hidden=!!on;
    document.querySelectorAll(".rd-gal-item.sel").forEach(e=>{e.classList.remove("sel");e.removeAttribute("aria-pressed");});if(on)document.querySelectorAll(".rd-gal-item").forEach(e=>e.setAttribute("aria-pressed","false"));selPaint();}
  function selectedGalleryItems(){return galSel?galItems.filter(r=>galSel.has(r.id)):[];}
  function selPaint(){const n=selectedGalleryItems().length;const c=$("rd-gal-selcount");if(c)c.textContent=n+"개 선택";
    const setLbl=(id,base)=>{const b=$(id);if(!b)return;b.disabled=!n;const lbl=b.querySelector(".mb52011-dock-lbl");if(lbl)lbl.textContent=base;};
    setLbl("rd-gal-selalbum","폴더");setLbl("rd-gal-selzip","ZIP 저장");setLbl("rd-gal-seldel","삭제");}
  function prefetchNeighbors(i,request,keepIds){
    const v=$("rd-gal-viewer");
    for(const ni of [i+1,i-1]){
      if(ni<0||ni>=galItems.length)continue;
      const nr=galItems[ni];if(!nr||viewCache.has(nr.id))continue;
      galFull(nr.id).then(nb=>{
        if(!nb||request!==viewRequest||!v||v.hidden||!keepIds.has(nr.id)||viewCache.has(nr.id))return;
        viewCache.set(nr.id,URL.createObjectURL(nb));
      }).catch(()=>{});
    }
  }
  async function viewOpen(i){
    if(i<0||i>=galItems.length)return;galIdx=i;const r=galItems[i];const v=$("rd-gal-viewer");v.hidden=false;document.body.classList.add("rd-gv-open");
    const request=++viewRequest;const img=$("rd-gv-img");
    let url=viewCache.get(r.id)||null;
    if(!url){
      viewUrl=null;img.removeAttribute("src");window.rdV28ImagePending?.(img);
      let blob=null;try{blob=await galFull(r.id);}catch(_){}
      if(request!==viewRequest||galIdx!==i||v.hidden)return;
      if(blob){url=URL.createObjectURL(blob);viewCache.set(r.id,url);}
      else url=thumbUrl(r);
    }
    viewUrl=url;
    img.src=viewUrl;window.rdV28WatchImage?.(img);
    const keepIds=new Set([r.id]);
    if(i>0)keepIds.add(galItems[i-1].id);
    if(i+1<galItems.length)keepIds.add(galItems[i+1].id);
    pruneViewCache(keepIds);
    prefetchNeighbors(i,request,keepIds);
    const m=r.meta;$("rd-gv-cseed").disabled=m.seed==null||m.seed==="";$("rd-gv-pos").textContent=(i+1)+" / "+galItems.length;
    const rows=[["날짜",new Date(r.ts).toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})],["모델",(MODELS.find(x=>x[0]===m.model)||[0,m.model||"-"])[1]],["크기",m.width&&m.height?m.width+"×"+m.height:"기록 없음"],["스텝",m.steps],["CFG",m.scale],["샘플러",(SAMPLERS.find(x=>x[0]===m.sampler)||[0,m.sampler||"-"])[1]],["시드",m.seed]];
    const variant=poseShotABLabel(m);if(variant)rows.unshift(["비교",variant]);
    const info=$("rd-gv-meta");info.replaceChildren();
    for(const [label,value] of rows){const row=studioNode("div");row.append(studioNode("span",label),studioNode("b",String(value??"기록 없음")));info.append(row);}
    paintGalleryPrompt(m);$("rd-gv-prev").disabled=i===0;$("rd-gv-next").disabled=i===galItems.length-1;
    const pb=$("rd-gv-pin");if(pb){pb.setAttribute("aria-pressed",String(!!r.pinned));pb.setAttribute("aria-label",r.pinned?"핀 해제":"핀 고정");pb.title=r.pinned?"핀 해제":"핀 고정";}
    let noteRow=$("mb316-gv-note-row");
    if(!noteRow){
      noteRow=studioNode("div",undefined,"mb316-gv-note-row");noteRow.id="mb316-gv-note-row";
      const inp=document.createElement("input");inp.type="text";inp.id="mb316-gv-note-input";inp.className="mb316-gv-note-input";
      inp.maxLength=120;inp.placeholder="한 줄 메모 · 태그 (예: 베스트 조명, 표정 굿)";inp.setAttribute("aria-label","이미지 한 줄 메모");
      const saveBtn=studioNode("button","메모 저장","rd-nai-btn ghost mb316-gv-note-save");saveBtn.type="button";saveBtn.id="mb316-gv-note-save";
      const commitNote=async()=>{
        const curItem=galItems[galIdx];if(!curItem)return;
        const saved=await galSetNote(curItem.id,inp.value);
        if(!saved)return;
        curItem.note=saved.note;
        await galPaint();
        if(!$("rd-gal-viewer").hidden&&galItems[galIdx]?.id!==curItem.id)viewClose();
        toast(saved.note?"메모를 저장했어요":"메모를 지웠어요","ok");
      };
      saveBtn.addEventListener("click",commitNote);
      inp.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&!ev.isComposing&&ev.keyCode!==229){ev.preventDefault();commitNote();}});
      noteRow.append(inp,saveBtn);
      const actBox=v.querySelector(".rd-gv-actions");
      if(actBox)actBox.after(noteRow);
    }
    const noteInp=$("mb316-gv-note-input");if(noteInp)noteInp.value=r.note||"";
  }
  function viewClose(){const ms=$("rd-gv-more-sheet");if(ms)ms.hidden=true;const rp=$("rd-gv-reuse-pop");if(rp)rp.hidden=true;if(document.body.classList.contains("rd-fs-open")&&fsMode==="gallery")closeFullscreen();viewRequest++;const v=$("rd-gal-viewer");if(v)v.hidden=true;document.body.classList.remove("rd-gv-open");clearViewCache();viewUrl=null;const img=$("rd-gv-img");if(img)img.removeAttribute("src");galIdx=-1;}

  /* ---------- v3.15.3 전체화면 이미지 뷰어 (핀치 줌·더블탭 2×·아래로 스와이프 닫기) ---------- */
  let fsMode=null, fsItems=[], fsIdx=0, fsReq=0, fsTempUrl=null, fsSwiped=false;
  let fsScale=1, fsTx=0, fsTy=0, fsTapTimer=0;
  function clearFsTempUrl(){if(fsTempUrl){URL.revokeObjectURL(fsTempUrl);fsTempUrl=null;}}
  function clampFsPan(scale,tx,ty){
    if(scale<=1.01)return [0,0];
    const img=$("rd-fs-img"),stage=$("rd-fs-stage");
    const sw=stage?.clientWidth||window.innerWidth||360;
    const sh=stage?.clientHeight||window.innerHeight||640;
    const iw=img?.clientWidth||sw;
    const ih=img?.clientHeight||sh;
    const maxX=Math.max(0,(iw*scale-sw)/2+36);
    const maxY=Math.max(0,(ih*scale-sh)/2+36);
    return [Math.max(-maxX,Math.min(maxX,tx)),Math.max(-maxY,Math.min(maxY,ty))];
  }
  function applyFsTransform(animate=false){
    const img=$("rd-fs-img"),root=$("rd-fs-viewer"),zb=$("rd-fs-zoom");
    if(!img||!root)return;
    fsScale=Math.max(1,Math.min(4,fsScale));
    if(fsScale<=1.01){fsScale=1;fsTx=0;fsTy=0;}
    else {[fsTx,fsTy]=clampFsPan(fsScale,fsTx,fsTy);}
    img.style.transition=animate?"transform .18s ease":"none";
    img.style.transform=fsScale>1?("translate3d("+fsTx.toFixed(1)+"px,"+fsTy.toFixed(1)+"px,0) scale("+fsScale.toFixed(3)+")"):"";
    root.dataset.zoomed=fsScale>1?"true":"false";
    if(zb){
      zb.hidden=fsScale<=1.01;
      zb.textContent=fsScale.toFixed(1)+"×";
    }
    paintFsMiniMap();
  }
  function paintFsMiniMap(){
    const navMap=$("rd-fs-navmap"),navBox=$("rd-fs-navbox"),navImg=$("rd-fs-navimg");
    const img=$("rd-fs-img"),stage=$("rd-fs-stage"),root=$("rd-fs-viewer");
    if(!navMap||!navBox||!navImg||!img||!stage||!root)return;
    const nw=img.naturalWidth,nh=img.naturalHeight,iw=img.clientWidth,ih=img.clientHeight;
    navMap.hidden=root.hidden||fsScale<=1.02||!nw||!nh||!iw||!ih;
    if(navMap.hidden)return;
    // Use the painted image and the clipped stage, not the aspect ratios of their boxes.
    const fit=Math.min(iw/nw,ih/nh),imageW=nw*fit*fsScale,imageH=nh*fit*fsScale;
    const x=img.offsetLeft-stage.scrollLeft+(iw-imageW)/2+fsTx;
    const y=img.offsetTop-stage.scrollTop+(ih-imageH)/2+fsTy;
    const clamp=(v,max)=>Math.max(0,Math.min(max,v));
    const x0=clamp(-x,imageW),x1=clamp(stage.clientWidth-x,imageW);
    const y0=clamp(-y,imageH),y1=clamp(stage.clientHeight-y,imageH);
    const mw=navImg.clientWidth,mh=navImg.clientHeight,miniFit=Math.min(mw/nw,mh/nh);
    const miniW=nw*miniFit,miniH=nh*miniFit;
    navBox.style.left=((mw-miniW)/2+x0/imageW*miniW).toFixed(2)+"px";
    navBox.style.top=((mh-miniH)/2+y0/imageH*miniH).toFixed(2)+"px";
    navBox.style.width=((x1-x0)/imageW*miniW).toFixed(2)+"px";
    navBox.style.height=((y1-y0)/imageH*miniH).toFixed(2)+"px";
  }
  function resetFsZoom(animate=false){
    clearTimeout(fsTapTimer);fsTapTimer=0;
    fsScale=1;fsTx=0;fsTy=0;
    const root=$("rd-fs-viewer"),img=$("rd-fs-img");
    if(root)root.style.background="";
    if(img){img.style.opacity="";}
    applyFsTransform(animate);
  }
  function buildFullscreenViewer(){
    if($("rd-fs-viewer"))return $("rd-fs-viewer");
    const root=studioNode("div",undefined,"rd-fs-viewer");
    root.id="rd-fs-viewer";root.hidden=true;root.setAttribute("role","dialog");
    root.setAttribute("aria-modal","true");root.setAttribute("aria-label","전체화면 이미지 보기");
    root.setAttribute("data-nai-ephemeral","");root.dataset.hudHidden="false";root.dataset.zoomed="false";

    const top=studioNode("div",undefined,"rd-fs-top");
    const pos=studioNode("span","1 / 1","rd-fs-pos");pos.id="rd-fs-pos";
    const info=studioNode("span","","rd-fs-info");info.id="rd-fs-info";
    const zoomBtn=studioNode("button","2.0×","rd-fs-zoom");zoomBtn.type="button";zoomBtn.id="rd-fs-zoom";
    zoomBtn.hidden=true;zoomBtn.setAttribute("aria-label","확대 초기화");zoomBtn.title="탭해 1×로 원복";
    const closeBtn=studioNode("button","✕","rd-fs-ic");closeBtn.type="button";closeBtn.id="rd-fs-close";
    closeBtn.setAttribute("aria-label","전체화면 닫기");
    top.append(pos,info,zoomBtn,closeBtn);

    const stage=studioNode("div",undefined,"rd-fs-stage");stage.id="rd-fs-stage";
    const prev=studioNode("button","‹","rd-fs-nav prev");prev.type="button";prev.id="rd-fs-prev";prev.setAttribute("aria-label","이전 이미지");
    const img=studioNode("img",undefined,"rd-fs-img");img.id="rd-fs-img";img.alt="전체화면 이미지";img.draggable=false;
    const next=studioNode("button","›","rd-fs-nav next");next.type="button";next.id="rd-fs-next";next.setAttribute("aria-label","다음 이미지");
    const navMap=studioNode("div",undefined,"mb316-fs-navmap");navMap.id="rd-fs-navmap";navMap.hidden=true;navMap.setAttribute("aria-hidden","true");
    const navImg=document.createElement("img");navImg.id="rd-fs-navimg";navImg.alt="";navImg.draggable=false;
    const navBox=studioNode("div",undefined,"mb316-fs-navbox");navBox.id="rd-fs-navbox";
    navMap.append(navImg,navBox);
    stage.append(prev,img,next,navMap);
    img.addEventListener("load",paintFsMiniMap);
    if(typeof ResizeObserver==="function")new ResizeObserver(paintFsMiniMap).observe(stage);

    const bottom=studioNode("div",undefined,"rd-fs-bottom");
    const dl=studioNode("button","⬇ 저장","rd-fs-act");dl.type="button";dl.id="rd-fs-dl";
    const pin=studioNode("button","📌 핀","rd-fs-act");pin.type="button";pin.id="rd-fs-pin";pin.setAttribute("aria-pressed","false");
    const inp=studioNode("button","🖌 인페인트","rd-fs-act");inp.type="button";inp.id="rd-fs-inpaint";
    const cov=studioNode("button","🖼 썸네일","rd-fs-act");cov.type="button";cov.id="rd-fs-cover";
    const cp=studioNode("button","📋 복사","rd-fs-act");cp.type="button";cp.id="rd-fs-copy";
    bottom.append(dl,pin,inp,cov,cp);

    root.append(top,stage,bottom);
    document.body.append(root);

    const pts=new Map();
    let pX=null,pY=null,pId=null,startTx=0,startTy=0,dragMode=null;
    let pinchDist=0,pinchScale=1,pinchMidX=0,pinchMidY=0,pinchTx=0,pinchTy=0;
    let lastTapAt=0,lastTapX=0,lastTapY=0;
    const pairMetrics=()=>{
      const arr=[...pts.values()];
      const dx=arr[1].x-arr[0].x,dy=arr[1].y-arr[0].y;
      return {dist:Math.max(10,Math.hypot(dx,dy)),mx:(arr[0].x+arr[1].x)/2,my:(arr[0].y+arr[1].y)/2};
    };
    const clearFsPointers=()=>{clearTimeout(fsTapTimer);fsTapTimer=0;pts.clear();pX=null;pY=0;pId=null;dragMode=null;fsSwiped=false;root.style.background="";};
    stage._rdClearFsPointers=clearFsPointers;
    stage.addEventListener("pointerdown",ev=>{
      if(ev.target.closest?.(".rd-fs-nav"))return;
      pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
      if(pts.size===2){
        clearTimeout(fsTapTimer);fsTapTimer=0;
        const m=pairMetrics();
        pinchDist=m.dist;pinchScale=fsScale;pinchMidX=m.mx;pinchMidY=m.my;pinchTx=fsTx;pinchTy=fsTy;
        dragMode="pinch";fsSwiped=true;pX=null;pId=null;
        return;
      }
      if(pts.size===1){
        pX=ev.clientX;pY=ev.clientY;pId=ev.pointerId;startTx=fsTx;startTy=fsTy;
        dragMode=fsScale>1.02?"pan":"idle";fsSwiped=false;
      }
    },{passive:true});
    stage.addEventListener("pointermove",ev=>{
      if(!pts.has(ev.pointerId))return;
      pts.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
      if(pts.size===2&&dragMode==="pinch"){
        const m=pairMetrics();
        fsScale=Math.max(1,Math.min(4,pinchScale*(m.dist/pinchDist)));
        fsTx=pinchTx+(m.mx-pinchMidX);
        fsTy=pinchTy+(m.my-pinchMidY);
        applyFsTransform(false);
        return;
      }
      if(pts.size!==1||pX==null||pId!==ev.pointerId)return;
      const dx=ev.clientX-pX,dy=ev.clientY-pY;
      if(dragMode==="pan"){
        if(Math.hypot(dx,dy)>5)fsSwiped=true;
        fsTx=startTx+dx;fsTy=startTy+dy;
        applyFsTransform(false);
      }else if(fsScale<=1.02&&dy>12&&dy>Math.abs(dx)*1.2){
        dragMode="dismiss";fsSwiped=true;
        const sc=Math.max(0.84,1-dy/900);
        const alpha=Math.max(0.25,1-dy/360);
        img.style.transition="none";
        img.style.transform="translate3d(0,"+dy.toFixed(1)+"px,0) scale("+sc.toFixed(3)+")";
        root.style.background="rgba(8,9,11,"+alpha.toFixed(3)+")";
      }
    },{passive:true});
    const finishPointer=ev=>{
      if(!pts.has(ev.pointerId))return;
      pts.delete(ev.pointerId);
      if(dragMode==="pinch"){
        if(pts.size<2){
          applyFsTransform(true);
          dragMode=null;pX=null;pId=null;
        }
        return;
      }
      if(pX==null||pId!==ev.pointerId)return;
      const dx=ev.clientX-pX,dy=ev.clientY-pY;pX=null;pId=null;
      if(dragMode==="dismiss"){
        dragMode=null;
        if(dy>80){closeFullscreen();return;}
        root.style.background="";
        applyFsTransform(true);
        return;
      }
      if(dragMode==="pan"){
        dragMode=null;
        applyFsTransform(true);
        return;
      }
      dragMode=null;
      if(fsScale<=1.02){
        if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.25){fsSwiped=true;fsStep(dx<0?1:-1);}
        else if(dy>85&&dy>Math.abs(dx)*1.25){fsSwiped=true;closeFullscreen();}
      }
    };
    window.addEventListener("pointerup",finishPointer,{passive:true});
    window.addEventListener("pointercancel",ev=>{
      if(!pts.has(ev.pointerId))return;
      pts.delete(ev.pointerId);
      if(dragMode==="pinch"){
        if(pts.size<2){dragMode=null;pX=null;pId=null;applyFsTransform(true);}
        return;
      }
      if(pId===ev.pointerId){pX=null;pId=null;dragMode=null;root.style.background="";applyFsTransform(true);}
    },{passive:true});
    const syncTrueFsState=on=>{
      root.classList.toggle("is-true-fs",!!on);
      root.dataset.trueFs=on?"true":"false";
      root.dataset.hudHidden=on?"true":"false";
      try{if(window.AndroidBridge?.setFullscreen)window.AndroidBridge.setFullscreen(!!on);else window.AndroidApp?.setFullscreen?.(!!on);}catch(_){}
    };
    const enterTrueFs=()=>{
      syncTrueFsState(true);
      try{
        const target=root;
        if(document.fullscreenElement!==target&&target.requestFullscreen){
          target.requestFullscreen({navigationUI:"hide"}).catch(()=>{
            try{target.requestFullscreen().catch(()=>{});}catch(_){}
          });
        }else if(document.fullscreenElement!==target&&target.webkitRequestFullscreen){
          target.webkitRequestFullscreen();
        }
      }catch(_){}
    };
    const exitTrueFs=(skipApi)=>{
      syncTrueFsState(false);
      if(!skipApi){
        try{
          if(document.fullscreenElement===root&&document.exitFullscreen){
            document.exitFullscreen().catch(()=>{});
          }else if(document.webkitFullscreenElement===root&&document.webkitExitFullscreen){
            document.webkitExitFullscreen();
          }
        }catch(_){}
      }
    };
    root._rdExitTrueFs=exitTrueFs;
    window.rdOnExitNativeFullscreen=()=>{
      if(root.classList.contains("is-true-fs"))exitTrueFs(false);
    };
    document.addEventListener("fullscreenchange",()=>{
      const isFs=document.fullscreenElement===root||document.webkitFullscreenElement===root;
      if(!isFs&&root.classList.contains("is-true-fs"))exitTrueFs(true);
    });
    document.addEventListener("keydown",ev=>{
      if(ev.key==="Escape"&&root.classList.contains("is-true-fs")){
        exitTrueFs(false);
      }
    });
    zoomBtn.addEventListener("click",()=>resetFsZoom(true));
    img.addEventListener("click",ev=>{
      if(fsSwiped){fsSwiped=false;return;}
      const now=Date.now();
      if(now-lastTapAt<300&&Math.hypot(ev.clientX-lastTapX,ev.clientY-lastTapY)<42){
        clearTimeout(fsTapTimer);fsTapTimer=0;lastTapAt=0;
        if(root.classList.contains("is-true-fs")){exitTrueFs(false);}
        else{enterTrueFs();}
        return;
      }
      lastTapAt=now;lastTapX=ev.clientX;lastTapY=ev.clientY;
      clearTimeout(fsTapTimer);
      fsTapTimer=setTimeout(()=>{
        fsTapTimer=0;
        root.dataset.hudHidden=root.dataset.hudHidden==="true"?"false":"true";
      },260);
    });
    closeBtn.addEventListener("click",()=>closeFullscreen());
    prev.addEventListener("click",()=>fsStep(-1));
    next.addEventListener("click",()=>fsStep(1));
    dl.addEventListener("click",()=>{
      const rec=fsCurrentRec();if(!rec)return;
      const src=$("rd-fs-img")?.getAttribute("src");
      if(src)saveBlobAs(src,rec);
    });
    pin.addEventListener("click",async()=>{
      const rec=fsCurrentRec();if(!rec||rec.saved===false)return;
      const updated=await galSetPinned(rec.id,!rec.pinned);
      if(!updated){toast("기록 또는 저장 상태를 확인해 주세요.","warn");return;}
      rec.pinned=updated.pinned;
      if(cur&&cur.id===rec.id){cur.pinned=rec.pinned;syncPinBtn();}
      const gi=galItems.findIndex(x=>x.id===rec.id);if(gi>=0)galItems[gi].pinned=rec.pinned;
      if(fsMode==="gallery"){
        await galPaint();
        if(libMode==="gal"&&!rec.pinned){
          fsItems=galItems.slice();
          if(!fsItems.length){
            closeFullscreen();viewClose();
            toast("갤러리에서 뺐어요","ok");
            return;
          }
          fsIdx=Math.min(fsIdx,fsItems.length-1);
          await viewOpen(fsIdx);
          await paintFsItem();
          toast("갤러리에서 뺐어요","ok");
          return;
        }
      }else{
        galRefreshCount();
      }
      paintFsHud();
      toast(rec.pinned?"갤러리에 핀 했어요":"갤러리에서 뺐어요","ok");
    });
    inp.addEventListener("click",async()=>{
      const rec=fsCurrentRec();if(!rec)return;
      const fromGal=fsMode==="gallery";
      closeFullscreen();
      if(fromGal){viewClose();window.rdV30Route?.("studio");}
      if(!cur||cur.id!==rec.id){try{await showFromGallery(rec.id);}catch(_){return;}}
      setTimeout(()=>{$("mb334-inpaint-btn")?.click();},40);
    });
    cov.addEventListener("click",async()=>{
      const rec=fsCurrentRec();if(!rec)return;
      if(!cur||cur.id!==rec.id){try{await showFromGallery(rec.id);}catch(_){return;}}
      $("mb3372-cover-btn")?.click();
    });
    cp.addEventListener("click",()=>{
      const rec=fsCurrentRec();if(rec?.meta)copyGalleryPrompt(rec.meta);
    });
    return root;
  }
  function fsCurrentRec(){return fsItems[fsIdx]||null;}
  function paintFsHud(){
    const rec=fsCurrentRec();if(!rec)return;
    const m=rec.meta||{};
    const pos=$("rd-fs-pos");if(pos)pos.textContent=(fsIdx+1)+" / "+fsItems.length;
    const info=$("rd-fs-info");
    if(info){
      const parts=[];
      if(m.width&&m.height)parts.push(m.width+"×"+m.height);
      if(m.seed!=null&&m.seed!=="")parts.push("시드 "+m.seed);
      info.textContent=parts.join(" · ");
    }
    const prev=$("rd-fs-prev"),next=$("rd-fs-next");
    if(prev){prev.disabled=fsIdx<=0;prev.hidden=fsItems.length<=1;}
    if(next){next.disabled=fsIdx>=fsItems.length-1;next.hidden=fsItems.length<=1;}
    const pin=$("rd-fs-pin");
    if(pin){
      pin.disabled=rec.saved===false;
      pin.setAttribute("aria-pressed",String(!!rec.pinned));
      pin.textContent=rec.pinned?"📌 핀 해제":"📌 핀";
    }
    const inpBtn=$("rd-fs-inpaint"),covBtn=$("rd-fs-cover");
    if(inpBtn)inpBtn.disabled=!rec;
    if(covBtn)covBtn.disabled=!rec;
  }
  async function paintFsItem(){
    const rec=fsCurrentRec();const img=$("rd-fs-img");if(!rec||!img)return;
    const req=++fsReq;
    paintFsHud();
    if(fsMode==="studio"&&cur&&rec.id===cur.id&&curUrl){
      clearFsTempUrl();img.src=curUrl;const ni=$("rd-fs-navimg");if(ni)ni.src=curUrl;return;
    }
    if(fsMode==="gallery"&&galItems[galIdx]?.id===rec.id&&viewUrl){
      clearFsTempUrl();img.src=viewUrl;const ni=$("rd-fs-navimg");if(ni)ni.src=viewUrl;return;
    }
    let url=viewCache.get(rec.id)||null;
    if(!url){
      let blob=null;try{blob=await galFull(rec.id);}catch(_){}
      if(req!==fsReq||!document.body.classList.contains("rd-fs-open"))return;
      clearFsTempUrl();
      if(blob){fsTempUrl=URL.createObjectURL(blob);url=fsTempUrl;}
      else url=thumbUrl(rec);
    }else{clearFsTempUrl();}
    if(url){img.src=url;const ni=$("rd-fs-navimg");if(ni)ni.src=url;}
  }
  async function openFullscreen(mode){
    const root=buildFullscreenViewer();
    fsMode=mode==="gallery"?"gallery":"studio";
    if(fsMode==="gallery"){
      if(galIdx<0||!galItems[galIdx])return false;
      fsItems=galItems.slice();fsIdx=galIdx;
    }else{
      if(!cur||!curUrl)return false;
      fsItems=[cur];fsIdx=0;
      try{
        const list=await galList();
        const gid=cur.meta?.refineGroupId||"";
        const group=gid?list.filter(r=>r.meta?.refineGroupId===gid).slice(0,20):[];
        const sourceList=group.length>=2?group:list.slice(0,30);
        if(sourceList.length>=2){
          fsItems=sourceList.map(r=>Object.assign({saved:true},r));
          const found=fsItems.findIndex(r=>r.id===cur.id);
          fsIdx=found>=0?found:0;
        }
      }catch(_){}
    }
    resetFsZoom(false);
    root.dataset.hudHidden="false";
    root.hidden=false;
    document.body.classList.add("rd-fs-open");
    await paintFsItem();
    $("rd-fs-close")?.focus({preventScroll:true});
    return true;
  }
  function closeFullscreen(){
    const root=$("rd-fs-viewer");
    if(!root||root.hidden)return false;
    $("rd-fs-stage")?._rdClearFsPointers?.();
    if(root._rdExitTrueFs)root._rdExitTrueFs(false);
    resetFsZoom(false);
    fsReq++;root.hidden=true;document.body.classList.remove("rd-fs-open");
    clearFsTempUrl();
    const img=$("rd-fs-img");if(img)img.removeAttribute("src");
    const navImg=$("rd-fs-navimg");if(navImg)navImg.removeAttribute("src");
    fsMode=null;fsItems=[];fsIdx=0;
    return true;
  }
  async function fsStep(delta){
    const next=fsIdx+delta;
    if(next<0||next>=fsItems.length)return;
    resetFsZoom(false);
    fsIdx=next;
    if(fsMode==="gallery"){
      await viewOpen(fsIdx);
      await paintFsItem();
    }else{
      await paintFsItem();
    }
  }

  function reuseSettings(m,withSeed=false,recordId=null){
    const size=Number.isInteger(m.width)&&m.width>0&&Number.isInteger(m.height)&&m.height>0?m.width+"x"+m.height:null;
    buildModal();
    const restoredBuilder=applyHistoryBuilderState(m);
    if(restoredBuilder===null)return;
    const curOpts=readForm();
    const rawM=String(m.model||"").trim();
    const baseM=rawM.replace(/-inpainting$/i,"");
    const isV5MHist=/^nai-diffusion-5-full-medium$/i.test(baseM);
    const normModel=isV5MHist?"nai-diffusion-5-full":baseM;
    const msel=$("rd-nai-model");if(msel&&normModel&&![...msel.options].some(x=>x.value===normModel)){const op=document.createElement("option");op.value=normModel;op.textContent=normModel;msel.append(op);}
    if(size){$("rd-nai-size").value=size;const ab=$("rd-nai-autosize");if(ab)ab.setAttribute("aria-pressed","false");paintSizes();}
    if(msel&&normModel)msel.value=normModel;
    const eh=$("rd-nai-effort-high"),em=$("rd-nai-effort-medium");
    if(eh)eh.setAttribute("aria-pressed",String(!isV5MHist));
    if(em)em.setAttribute("aria-pressed",String(isV5MHist));
    const sd=$("rd-nai-seed");
    const validSeed=m.seed!=null&&m.seed!==""&&Number.isInteger(Number(m.seed))&&Number(m.seed)>=0&&Number(m.seed)<=4294967295;
    if(withSeed&&validSeed){
      if(sd)sd.value=String(m.seed);
    }else if(!withSeed){
      if(sd)sd.value="";
    }
    const lockSeed=Boolean(withSeed&&validSeed);
    const sl=$("rd-nai-seedlock");if(sl)sl.setAttribute("aria-pressed",String(lockSeed));
    for(const [field,val] of Object.entries({steps:m.steps,scale:m.scale,sampler:m.sampler,noise:m.noise,rescale:m.rescale})){
      if(field==="steps"&&curOpts.stepsLock)continue;
      if(field==="scale"&&curOpts.scaleLock)continue;
      const el=$("rd-nai-"+field);if(el&&val!=null){el.value=String(val);if($(el.id+"-r"))$(el.id+"-r").value=String(val);if($(el.id+"-v"))$(el.id+"-v").textContent=String(val);}
    }
    refineSeedLock=lockSeed;
    saveOpts(Object.assign({},readForm(),{seed:lockSeed?String(m.seed):"",seedLock:lockSeed}));refreshSettings();window.rdFlowSyncStudioBadges?.();window.rdFlowSyncRefine?.(cur);window.rdV3372SyncSubSuggest?.();
    viewClose();galClose();
    setOrigin(restoredBuilder?recordId:null,"reuse");
    window.rdV30Route?.("studio");
    if(!restoredBuilder&&m.prompt){selectStudioMode("manual");if(studioFields?.main){studioFields.main.value=String(m.prompt);if(studioFields.neg)studioFields.neg.value=String(m.uc||"");}}
    toast(lockSeed?"장면과 시드("+m.seed+")까지 고정해서 불러왔어요":restoredBuilder?"장면과 설정만 불러왔어요 (새 시드)":"생성 설정과 프롬프트를 불러왔어요","ok");
  }
  document.addEventListener("click",async ev=>{
    const t=ev.target;if(!(t instanceof Element))return;
    const lib=t.closest("[data-lib-open]");if(lib){ev.preventDefault();closeModal(true);galOpen(null,lib.getAttribute("data-lib-open"));return;}
    if(t.closest("[data-gal-open]")){ev.preventDefault();closeModal(true);galOpen(null,"gal");return;}
    const lm=t.closest("[data-lib-mode]");if(lm){
      const next=lm.getAttribute("data-lib-mode");
      if(libMode!==next){libMode=next;selMode(false);}
      await galPaint();return;
    }
    if(t.closest("#rd-nai-pin")){if(cur&&cur.saved){const target=cur;const rec=await galSetPinned(target.id,!target.pinned);if(rec){target.pinned=rec.pinned;syncPinBtn();galRefreshCount();toast(rec.pinned?"갤러리에 핀 했어요":"갤러리에서 뺐어요","ok");}else toast("기록 또는 저장 상태를 확인해 주세요.","warn");}return;}
    if(t.closest("[data-gal-close]")){galClose();return;}
    if(t.closest("[data-gv-close]")){viewClose();return;}
    const it=t.closest(".rd-gal-item");
    if(it){if(it.dataset.lpFired==="1"){delete it.dataset.lpFired;return;}const i=Number(it.dataset.idx);if(galSel){const id=Number(it.dataset.id);if(galSel.has(id))galSel.delete(id);else galSel.add(id);it.classList.toggle("sel",galSel.has(id));it.setAttribute("aria-pressed",String(galSel.has(id)));selPaint();}else viewOpen(i);return;}
    if(t.closest("#rd-gal-selmode")){selMode(true);return;}
    if(t.closest("#rd-gal-selcancel")){selMode(false);return;}
    if(t.closest("#rd-gal-selall")){if(!galSel)return;galItems.forEach(r=>galSel.add(r.id));document.querySelectorAll(".rd-gal-item").forEach(e=>{e.classList.add("sel");e.setAttribute("aria-pressed","true");});selPaint();return;}
    if(t.closest("#rd-gal-selalbum")){openGalAlbumPicker(selectedGalleryItems().map(r=>r.id));return;}
    if(t.closest("#rd-gv-album")){const r=galItems[galIdx];if(r)openGalAlbumPicker([r.id]);return;}
    if(t.closest("#rd-gal-col-cycle")){
      const cur=readGalCols();
      const next=cur===2?3:(cur===3?4:2);
      saveGalCols(next);
      const g=$("rd-gal-grid");if(g)g.dataset.cols=String(next);
      const btn=$("rd-gal-col-cycle");if(btn)btn.textContent=next+"열";
      try{window.rdHaptic?.("step");window.AndroidBridge?.hapticKind?.("step","normal");}catch(_){}
      return;
    }
    if(t.closest("#rd-gal-prune")){
      const displayed=new Set(galItems.map(r=>r.id));
      const allRows=await galList();
      const cutoff=Date.now()-GAL_PRUNE_AGE_MS;
      const visible=new Set(filteredGallery(allRows).map(r=>r.id));
      const targets=oldUnpinned(allRows,cutoff).filter(r=>displayed.has(r.id)&&visible.has(r.id));
      if(!targets.length){toast("정리할 오래된 미핀 기록이 없어요 (최근 10장·핀 보관)");return;}
      const bytes=targets.reduce((s,r)=>s+(r.bytes||(r.thumb?.size||0)),0);
      if(!await rdConfirm({title:"미핀 기록 정리",body:"현재 목록에서 핀하지 않은 오래된 기록 "+targets.length+"장("+fmtBytes(bytes)+")을 정리할까요? 핀한 그림과 최근 기록은 유지돼요.",confirmText:"정리",danger:true}))return;
      let deleted;
      try{deleted=await galDelete(targets.map(r=>r.id),{pruneBefore:cutoff});}catch(error){toast(error.message,"warn");return;}
      await galPaint();
      if(deleted.length)toast("미핀 오래된 기록 "+deleted.length+"장을 정리했어요","ok");
      else toast("정리할 오래된 미핀 기록이 없어요 (최근 10장·핀 보관)");
      return;
    }
    if(t.closest("#rd-gal-selzip")){
      const picked=selectedGalleryItems();
      if(!picked.length)return;
      const zBtn=$("rd-gal-selzip");if(zBtn){zBtn.disabled=true;const zLbl=zBtn.querySelector(".mb52011-dock-lbl");if(zLbl)zLbl.textContent="ZIP 준비 중…";else zBtn.textContent="ZIP 준비 중…";}
      try{
        const used=new Map();
        const isAndroidSave=Boolean(window.AndroidBridge&&typeof window.AndroidBridge.saveBase64==="function"&&typeof window.rdSaveBlobFile==="function");
        if(isAndroidSave){
          let savedCnt=0,loadedCnt=0;
          for(const rec of picked){
            const blob=await galFull(rec.id)||rec.thumb;if(!blob)continue;
            loadedCnt++;
            let name=downloadFilename(rec);
            const cnt=used.get(name)||0;used.set(name,cnt+1);
            if(cnt>0)name=name.replace(/\.png$/i,"_"+(cnt+1)+".png");
            const ok=await window.rdSaveBlobFile(blob,name,"image/png");
            if(ok)savedCnt++;
          }
          if(!loadedCnt){toast("저장할 이미지를 불러오지 못했어요","warn");return;}
          toast(savedCnt>0?(savedCnt+"장 갤러리에 저장했어요"):"이미지 저장에 실패했어요",savedCnt>0?"ok":"warn");
        }else{
          const entries=[];
          for(const rec of picked){
            const blob=await galFull(rec.id)||rec.thumb;if(!blob)continue;
            const u8=new Uint8Array(await blob.arrayBuffer());
            let name=downloadFilename(rec);
            const cnt=used.get(name)||0;used.set(name,cnt+1);
            if(cnt>0)name=name.replace(/\.png$/i,"_"+(cnt+1)+".png");
            entries.push({name,data:u8});
          }
          if(!entries.length){toast("압축할 이미지를 불러오지 못했어요","warn");return;}
          const zipBlob=buildZipBlob(entries);
          const url=URL.createObjectURL(zipBlob);
          const a=document.createElement("a");a.href=url;
          const d=new Date();const stamp=d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0");
          a.download="mybuilder_gallery_"+stamp+".zip";document.body.appendChild(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(url),30000);
          toast(entries.length+"장 ZIP 다운로드 요청","ok");
        }
        selMode(false);
      }catch(e){toast("ZIP 생성에 실패했어요","warn");}
      finally{selPaint();}
      return;
    }
    if(t.closest("#rd-gal-seldel")){
      const ids=selectedGalleryItems().map(r=>r.id),n=ids.length;
      if(!n||!await rdConfirm({title:"삭제 확인",body:"선택한 "+n+"장을 삭제할까요? 되돌릴 수 없어요.",confirmText:"삭제",danger:true}))return;
      try{await galDelete(ids);}catch(error){toast(error.message,"warn");return;}
      selMode(false);await galPaint();toast(n+"장 삭제했어요","ok");return;
    }
    if(t.closest("#rd-gal-clear")){
      const mode=libMode;
      const displayed=new Set(galItems.filter(r=>mode==="gal"?r.pinned:!r.pinned).map(r=>r.id));
      const visible=filteredGallery(await galList()).filter(r=>displayed.has(r.id));
      if(mode!==libMode)return;
      if(libMode==="gal"){const pins=visible.filter(r=>r.pinned);if(!pins.length)return;if(!await rdConfirm({title:"해제 확인",body:"갤러리 핀 "+pins.length+"개를 모두 해제할까요? 그림은 기록에 남아요.",confirmText:"해제",danger:true}))return;for(const r of pins){if(!await galSetPinned(r.id,false)){await galPaint();toast("일부 핀을 해제하지 못했어요.","warn");return;}}if(cur&&pins.some(r=>r.id===cur.id))cur.pinned=false;syncPinBtn();await galPaint();toast("갤러리 핀을 해제했어요","ok");return;}
      const drop=visible.filter(r=>!r.pinned);if(!drop.length){toast("핀이 아닌 기록이 없어요","warn");return;}
      if(!await rdConfirm({title:"삭제 확인",body:"현재 목록에서 핀하지 않은 기록 "+drop.length+"장을 삭제할까요? 되돌릴 수 없어요. 핀한 그림은 남아요.",confirmText:"삭제",danger:true}))return;
      let removed;
      try{removed=await galDelete(drop.map(r=>r.id),{keepPinned:true});}catch(error){toast(error.message,"warn");return;}
      await galPaint();toast(removed.length+"장을 삭제했어요","ok");return;
    }
    if(t.closest("#rd-gv-reuse-btn")){const rp=$("rd-gv-reuse-pop");if(rp)rp.hidden=!rp.hidden;return;}
    if(t.closest("#rd-gv-more-btn")){const rp=$("rd-gv-reuse-pop");if(rp)rp.hidden=true;const ms=$("rd-gv-more-sheet");if(ms)ms.hidden=false;return;}
    if(t.closest("[data-gv-ms-close]")||t.closest("#rd-gv-ms-close")){const ms=$("rd-gv-more-sheet");if(ms)ms.hidden=true;return;}
    if(t.closest("#rd-gv-prev")){viewOpen(galIdx-1);return;}
    if(t.closest("#rd-gv-next")){viewOpen(galIdx+1);return;}
    const r=galItems[galIdx];if(!r)return;
    if(t.closest("#rd-gv-dl")){if(viewUrl)saveBlobAs(viewUrl,r);return;}
    if(t.closest("#rd-gv-cprompt")){copyGalleryPrompt(r.meta);return;}
    if(t.closest("#rd-gv-cseed")){copyText(String(r.meta.seed),"시드");return;}
    if(t.closest("#rd-gv-lock-seed")){
      buildModal();
      const res=setUnifiedSeedLock(true,r.meta?.seed);
      if(res.error){toast(res.error,"warn");return;}
      viewClose();galClose();
      window.rdV30Route?.("studio");
      toast("🔒 시드 "+res.seed+" 고정했어요 (해제 전까지 유지)","ok");
      return;
    }
    if(t.closest("#rd-gv-inpaint")){
      const blob=await galFull(r.id)||r.thumb;if(!blob){toast("이미지를 불러올 수 없어요.","warn");return;}
      const targetId=r.id;
      viewClose();galClose();
      window.rdV30Route?.("studio");
      await showFromGallery(targetId,true,{scrollStage:false});
      if(cur?.id===targetId&&$("rd-nai-img")&&!busy)$("mb334-inpaint-btn")?.click();
      return;
    }
    if(t.closest("#rd-gv-to-vibe")){
      const blob=await galFull(r.id)||r.thumb;if(!blob){toast("이미지를 불러올 수 없어요.","warn");return;}
      const ok=await addVibeRefFromBlob(blob);
      if(ok){
        viewClose();galClose();window.rdV30Route?.("studio");
        const isV5=/^nai-diffusion-5/i.test(String(getOpts().model||""));
        toast(isV5?"화풍 전이(Vibe) 이미지로 등록했어요 (V5 모델은 미지원 · V4.5에서 적용돼요)":"화풍 전이(Vibe) 이미지로 등록했어요",isV5?"warn":"ok");
      }
      return;
    }
    if(t.closest("#rd-gv-to-ref")){
      const blob=await galFull(r.id)||r.thumb;if(!blob){toast("이미지를 불러올 수 없어요.","warn");return;}
      const ok=await addPreciseRefFromBlob(blob,"character");
      if(ok){viewClose();galClose();window.rdV30Route?.("studio");toast("정밀 레퍼런스 이미지로 등록했어요","ok");}
      return;
    }
    if(t.closest("#rd-gv-director")){openDirectorToolsModal(r);return;}
    if(t.closest("#rd-gv-enhance")){openEnhanceModal(r);return;}
    if(t.closest("#rd-gv-diff")){openPromptDiffModal(r);return;}
    if(t.closest("#rd-gv-reuse")){const rp=$("rd-gv-reuse-pop");if(rp)rp.hidden=true;reuseSettings(r.meta,false,r.id);return;}
    if(t.closest("#rd-gv-reuse-seed")){const rp=$("rd-gv-reuse-pop");if(rp)rp.hidden=true;reuseSettings(r.meta,true,r.id);return;}
    if(t.closest("#rd-gv-cover")){const ms=$("rd-gv-more-sheet");if(ms)ms.hidden=true;if(!cur||cur.id!==r.id){try{await showFromGallery(r.id);}catch(_){return;}}viewClose();window.rdV30Route?.("studio");setTimeout(()=>{$("mb3372-cover-btn")?.click();},40);return;}
    if(t.closest("#rd-gv-pin")){const rec=await galSetPinned(r.id,!r.pinned);if(!rec){toast("기록 또는 저장 상태를 확인해 주세요.","warn");return;}r.pinned=rec.pinned;if(cur&&cur.id===r.id){cur.pinned=r.pinned;syncPinBtn();}await galPaint();if(libMode==="gal"&&!r.pinned){if(!galItems.length){viewClose();return;}viewOpen(Math.min(galIdx,galItems.length-1));}else viewOpen(galItems.findIndex(x=>x.id===r.id));toast(r.pinned?"갤러리에 핀 했어요":"갤러리에서 뺐어요","ok");return;}
    if(t.closest("#rd-gv-del")){if(!await rdConfirm({title:"삭제 확인",body:"이 그림을 삭제할까요? 되돌릴 수 없어요.",confirmText:"삭제",danger:true}))return;const i=galIdx;try{await galDelete([r.id]);}catch(error){toast(error.message,"warn");return;}await galPaint();toast("삭제했어요","ok");if(!galItems.length){viewClose();return;}viewOpen(Math.min(i,galItems.length-1));return;}
  });
  document.addEventListener("keydown",ev=>{
    if(document.body.classList.contains("rd-gv-open")){
      const inField=ev.target&&ev.target.matches&&ev.target.matches("input,textarea,[contenteditable]");
      if(ev.key==="Escape"){
        const ms=$("rd-gv-more-sheet");if(ms&&!ms.hidden){ms.hidden=true;return;}
        const rp=$("rd-gv-reuse-pop");if(rp&&!rp.hidden){rp.hidden=true;return;}
        viewClose();
      }
      else if(!inField&&ev.key==="ArrowLeft")viewOpen(galIdx-1);
      else if(!inField&&ev.key==="ArrowRight")viewOpen(galIdx+1);
      return;
    }
    if(document.body.classList.contains("rd-gal-open")&&ev.key==="Escape"){
      if(galSel){selMode(false);return;}
      galClose();
    }
  });
  let swX=null,swY=null,swId=null;
  document.addEventListener("pointerdown",ev=>{if(ev.target.closest&&ev.target.closest("#rd-gv-stage")&&!ev.target.closest(".rd-gv-nav")){swX=ev.clientX;swY=ev.clientY;swId=ev.pointerId;}},{passive:true});
  document.addEventListener("pointerup",ev=>{if(swX==null||swId!==ev.pointerId)return;const dx=ev.clientX-swX,dy=ev.clientY-swY;swX=null;swId=null;if(Math.abs(dx)>50&&Math.abs(dy)<90&&Math.abs(dx)>Math.abs(dy)*1.3)viewOpen(galIdx+(dx<0?1:-1));},{passive:true});

  document.addEventListener("pointercancel",ev=>{if(swId===ev.pointerId){swX=null;swId=null;}},{passive:true});

  /* ---------- 미리보기 생성 (칩 탭 시 자동 생성 없음, 429 재시도 없음) ---------- */
  const PREV_SIZE="512x768", PREV_STEPS=23;
  let prevRec=null, prevUrl=null;
  function hasActive(sel){return !!document.querySelector(sel);}
  function prevMissing(){
    const miss=[];
    if(!hasActive("#group-style .chip.active[data-art-id], #group-style .chip.active[data-val]:not([data-add])"))miss.push("그림체");
    if(!hasActive("#group-char .chip.active[data-char-id], #group-char .chip.active[data-val]"))miss.push("캐릭터");
    if(!hasActive("#group-shot .chip.active[data-val], #group-shot .chip.active[data-shot-id]"))miss.push("샷");
    return miss;
  }
  function syncPrev(){
    const btn=$("rd-prev-btn"),hint=$("rd-prev-hint");if(!btn)return;
    const miss=prevMissing();
    const on=!miss.length&&!busy;
    btn.disabled=!on;btn.setAttribute("aria-disabled",String(!on));
    if(hint){
      if(busy)hint.textContent="미리보기 만드는 중…";
      else if(miss.length)hint.textContent="다음을 고르면 켜져요: "+miss.join(" · ");
      else hint.textContent="작은 그림 한 장 · Opus 무료";
    }
  }
  function previewButton(id,text,fn,cls="m3-btn m3-btn-tonal"){
    const b=studioNode("button",text,cls);b.id=id;b.type="button";if(fn)b.addEventListener("click",fn);return b;
  }
  function buildPrevBar(){
    if($("rd-prev-bar"))return;
    const right=$("rd-right");if(!right)return;
    const bar=studioNode("div",undefined,"rd-prev-bar");bar.id="rd-prev-bar";bar.setAttribute("data-nai-ephemeral","");
    const title=studioNode("div","미리보기");title.id="rd-v27-preview-title";
    const stage=studioNode("div");stage.id="rd-v27-preview-stage";
    const idle=studioNode("div","미리보기 대기");idle.id="rd-v27-preview-idle";
    const card=studioNode("div",undefined,"rd-prev-card");card.id="rd-prev-card";card.hidden=true;
    const expand=previewButton("rd-v27-preview-expand","확대",null,"m3-btn m3-btn-outlined");expand.setAttribute("aria-expanded","false");expand.setAttribute("aria-label","미리보기 확대 또는 닫기");
    stage.append(idle,card,expand);
    const go=previewButton("rd-prev-btn","미리보기 생성",null,"rd-prev-btn");go.disabled=true;
    const hint=studioNode("span",undefined,"rd-prev-hint");hint.id="rd-prev-hint";hint.setAttribute("aria-live","polite");
    const actions=studioNode("div");actions.id="rd-v27-preview-actions";
    const full=previewButton("rd-prev-go","이 시드로 본 생성",null);full.disabled=true;
    const pin=previewButton("rd-v27-prev-pin","핀",async()=>{
      if(!prevRec?.saved)return;
      const current=prevRec;pin.disabled=true;try{const rec=await galSetPinned(current.id,!current.pinned);if(rec){current.pinned=rec.pinned;toast(rec.pinned?"핀 완료":"핀 해제 완료","ok");galRefreshCount();if(!$("rd-gal")?.hidden)galPaint();}else toast("기록 또는 저장 상태를 확인해 주세요.","warn");}finally{syncPreviewActions();}
    });pin.disabled=true;pin.setAttribute("aria-pressed","false");
    const studio=previewButton("rd-v27-studio-open","스튜디오 열기",()=>{window.rdV27ClosePip?.();openModal();},"m3-btn m3-btn-outlined");
    actions.append(full,pin,studio);bar.append(title,stage,go,hint,actions);right.append(bar);
    syncPrev();syncPreviewActions();
    const mo=new MutationObserver(syncPrev);
    ["group-style","group-char","group-shot"].forEach(id=>{const e=$(id);if(e)mo.observe(e,{attributes:true,childList:true,subtree:true,attributeFilter:["class"]});});
  }
  function syncPreviewActions(){
    const p=$("rd-v27-prev-pin"),full=$("rd-prev-go");if(full)full.disabled=!prevRec||busy;
    if(p){p.disabled=!prevRec?.saved||busy;p.setAttribute("aria-pressed",String(!!prevRec?.pinned));p.textContent=prevRec?.pinned?"핀 해제":"핀";}
  }
  function hidePrevCard(){
    const c=$("rd-prev-card");if(c){c.hidden=true;c.replaceChildren();}
    if(prevUrl){URL.revokeObjectURL(prevUrl);prevUrl=null;}prevRec=null;syncPreviewActions();
  }
  function paintPrevCard(rec,blob,err){
    const c=$("rd-prev-card");if(!c)return;c.hidden=false;c.replaceChildren();
    if(err){const p=studioNode("p",err,"rd-prev-err");p.id="rd-prev-err";p.setAttribute("role","alert");c.append(p);prevRec=null;if(prevUrl)URL.revokeObjectURL(prevUrl);prevUrl=null;syncPreviewActions();return;}
    if(prevUrl)URL.revokeObjectURL(prevUrl);
    prevRec=rec;prevUrl=URL.createObjectURL(blob);
    const img=studioNode("img");img.id="rd-prev-img";img.alt="미리보기 이미지";img.src=prevUrl;c.append(img);syncPreviewActions();
  }
  async function previewGen(){
    if(busy||window.rd210PoseBusy?.()){toast("생성 중이에요. 끝날 때까지 기다려 주세요.","warn");return;}
    if(Date.now()<studioRateLimitUntil){const left=Math.ceil((studioRateLimitUntil-Date.now())/1000);toast("요청 한도 대기 중이에요. "+left+"초 뒤 다시 시도해 주세요.","warn");return;}
    if(navigator.onLine===false){toast("오프라인 상태예요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.","warn");return;}
    const miss=prevMissing();
    if(miss.length){toast("다음을 고르면 미리보기를 켤 수 있어요: "+miss.join(" · "),"warn");syncPrev();return;}
    const key=getKey();
    if(!key){openModal();const d=$("rd-nai-settings");if(d)d.open=true;toast("먼저 API 키를 저장해 주세요.","warn");return;}
    const p=readPrompt();
    if(!p||!p.pos.trim()){toast("먼저 프롬프트를 만들어 주세요.","warn");return;}
    const pWithShot={...p,studio:true,_shotObj:typeof window.getCurrentShot==="function"?window.getCurrentShot():null};
    const base=getOpts();
    const o=Object.assign({},base,{size:PREV_SIZE,steps:base.stepsLock?base.steps:PREV_STEPS,seedLock:false,seed:"",_noRefs:true,_noCustomCoords:true,_noTransparent:true});
    const seed=randU32();
    const body=buildBody(pWithShot,o,seed);
    const frozen=freezeGenerationMeta(body,captureState(),"preview");
    setBusy(true);cancelled=false;
    const hint=$("rd-prev-hint");if(hint)hint.textContent="미리보기 만드는 중…";
    const card=$("rd-prev-card");if(card){card.hidden=false;card.classList.add("rd-v28-generating");card.replaceChildren(studioNode("p","미리보기 만드는 중…","rd-prev-hint"));}
    const ac=new AbortController();curAC=ac;const to=setTimeout(()=>ac.abort(),120000);
    try{
      let res;
      try{res=await fetch(ENDPOINT,{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:ac.signal,credentials:"omit",referrerPolicy:"no-referrer"});}
      catch(e){if(cancelled)throw new Error("__cancel");throw new Error(e&&e.name==="AbortError"?"응답이 너무 늦어요 (120초 초과). 잠시 뒤 다시 시도해 주세요.":"네트워크/CORS 오류: NovelAI 서버에 연결하지 못했어요.");}
      if(!res.ok){if(res.status===429)noteStudioRateLimit(res.headers.get("Retry-After"));let tx="";try{tx=await res.text();}catch(e){}throw new Error(errMsg(res.status,tx));}
      let buf;
      try{buf=await res.arrayBuffer();}catch(e){if(cancelled)throw new Error("__cancel");throw new Error(e&&e.name==="AbortError"?"응답이 너무 늦어요 (120초 초과). 잠시 뒤 다시 시도해 주세요.":"네트워크 연결이 끊겨 미리보기를 받지 못했어요.");}
      if(cancelled)throw new Error("__cancel");
      const img=await unzipFirstImage(buf);
      const blob=new Blob([img.data],{type:mimeOf(img.name)});
      const meta={...frozen,...sentPromptMeta(frozen.body),model:body.model,width:body.parameters.width,height:body.parameters.height,steps:body.parameters.steps,scale:body.parameters.scale,sampler:body.parameters.sampler,noise:body.parameters.noise_schedule,rescale:body.parameters.cfg_rescale,seed,kind:"preview"};
      let rec;try{rec=await galAdd(blob,meta);rec.saved=true;}catch(e){rec={id:Date.now(),ts:Date.now(),meta,saved:false};toast(e.message,"warn");}
      paintPrevCard(rec,blob);galRefreshCount();window.rdV28Complete?.("preview");toast(rec.temporary?"미리보기 완료 · 이번 세션에만 보관":rec.saved?"미리보기 완료 · 기록에 저장":"미리보기 완료 · 기록 저장 실패",rec.saved&&!rec.temporary?"ok":"warn");
    }catch(e){
      if(e&&e.message==="__cancel"){hidePrevCard();toast("미리보기를 취소했어요","ok");}
      else {paintPrevCard(null,null,e.message||String(e));window.rdV28GenerationError?.(e.message||String(e),"preview");}
    }finally{clearTimeout(to);curAC=null;$("rd-prev-card")?.classList.remove("rd-v28-generating");setBusy(false);}
  }
  function openFullFromPreview(){
    if(!prevRec||!prevRec.meta){toast("먼저 미리보기를 만들어 주세요.","warn");return;}
    const o=getOpts();
    const curSize=o.size||DEF.size;
    const full=curSize===PREV_SIZE?DEF.size:curSize;
    buildModal();
    const m=prevRec.meta;
    const sz=$("rd-nai-size");if(sz)sz.value=full;paintSizes();
    const sd=$("rd-nai-seed");if(sd)sd.value=String(m.seed);
    const lk=$("rd-nai-seedlock");if(lk)lk.setAttribute("aria-pressed","true");
    saveOpts(Object.assign({},o,readForm(),{size:full,seed:String(m.seed),seedLock:true}));
    refreshSettings();window.rdV27ClosePip?.();openModal();selectStudioMode("builder");
    toast("시드 "+m.seed+digitJosa(m.seed,"을","를")+" 고정해 두었어요. 생성을 누르면 큰 그림이 나와요.","ok");
  }

  function init(){ensureAutoSizeDefault();ensureScale7Default();buildSettings();buildGenButton();buildPrevBar();buildModal();syncAutoSize();buildGallery();
    /* v3.35.0: 보관함 필터 단순화 (전체 · 핀 고정만 유지) */
    wrapSave();migrateOld().then(galRefreshCount);}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  let compareOwned=false;

  /* ---------- v3.34.0 인페인트(NAI V4.5 Inpainting) ---------- */
  async function runInpaint({imageBase64,maskBase64,width,height,strength=1,extraPrompt=""}={}){
    if(busy||window.rd210PoseBusy?.()){toast("이미 생성 중이에요","warn");return false;}
    if(Date.now()<studioRateLimitUntil){const left=Math.ceil((studioRateLimitUntil-Date.now())/1000);toast("요청 한도 대기 중이에요. "+left+"초 뒤 다시 시도해 주세요.","warn");return false;}
    if(navigator.onLine===false){toast("오프라인 상태예요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.","warn");return false;}
    const key=getKey();
    if(!key){toast("먼저 API 키를 입력해 주세요.","warn");window.rd313OpenInputSetup?.({keyOnly:true});return false;}
    if(!imageBase64||!maskBase64){toast("인페인트할 영역을 먼저 칠해 주세요.","warn");return false;}
    const o=readForm();
    const projectId=window.rdProjectId?.();
    const lineage=cur?.saved?{parentId:cur.id,kind:"inpaint"}:{kind:"unavailable"};
    const prevUseCoords=Boolean(cur?.meta?.body?.parameters?.v4_prompt?.use_coords);
    const useV5Inpaint=o.inpaintV5!==false;
    const isV5MediumInpaint=useV5Inpaint&&/^nai-diffusion-5-full/i.test(String(o.model||""))&&o.effort==="medium";
    const prevNeg=cur?.meta?.body?.parameters?.negative_prompt||"";
    const fallbackPrompt=readPrompt(false,false)||{pos:"",neg:"",chars:[],studio:false};
    const fallbackNeg=(!prevNeg&&!isV5MediumInpaint)?(fallbackPrompt.neg||""):prevNeg;
    const basePrompt=cur?.meta?.body?.input
      ? {pos:cur.meta.body.input,neg:fallbackNeg,chars:(cur.meta.body.parameters?.characterPrompts||[]).map(c=>({text:c.prompt,uc:c.uc,cell:prevUseCoords?c.center:null})),studio:false}
      : fallbackPrompt;
    const extra=String(extraPrompt||"").trim();
    const pos=extra?(basePrompt.pos?(basePrompt.pos+", "+extra):extra):(basePrompt.pos||"");
    const p={...basePrompt,pos};
    const normW=Math.max(64,Math.round((Number(width)||832)/64)*64);
    const normH=Math.max(64,Math.round((Number(height)||1216)/64)*64);
    const seed=randU32();
    const INPAINT_MODEL_MAP={
      "nai-diffusion-5-full":useV5Inpaint?(isV5MediumInpaint?"nai-diffusion-5-full-medium-inpainting":"nai-diffusion-5-full-inpainting"):"nai-diffusion-4-5-full-inpainting",
      "nai-diffusion-4-5-full":"nai-diffusion-4-5-full-inpainting",
      "nai-diffusion-5-curated":"nai-diffusion-4-5-curated-inpainting",
      "nai-diffusion-4-5-curated":"nai-diffusion-4-5-curated-inpainting"
    };
    const baseModelKey=String(o.model||"").replace(/-inpainting$/i,"");
    const inpaintModel=INPAINT_MODEL_MAP[baseModelKey]||"nai-diffusion-4-5-full-inpainting";
    const body=buildBody(p,{...o,model:inpaintModel,effort:isV5MediumInpaint?"medium":"high",size:normW+"x"+normH,qualityPreset:"default",customQuality:"",customUc:"",_noRefs:true,_noCustomCoords:true,_noFramingUc:true,_noTransparent:true},seed);
    const stVal=Math.max(0.05,Math.min(1,Number(strength)||1));
    body.model=inpaintModel;
    body.action="infill";
    body.parameters.image=imageBase64;
    body.parameters.mask=maskBase64;
    delete body.parameters.strength;
    body.parameters.inpaintImg2ImgStrength=stVal;
    body.parameters.noise=0;
    body.parameters.add_original_image=true;
    if(stVal<1)body.parameters.img2img={strength:stVal,color_correct:true};
    else delete body.parameters.img2img;
    setBusy(true);cancelled=false;
    let tmr=0;
    const ac=new AbortController();curAC=ac;
    try{
      if($("rd-nai-dl"))$("rd-nai-dl").disabled=true;if($("rd-nai-togal"))$("rd-nai-togal").disabled=true;
      if($("rd-nai-fs"))$("rd-nai-fs").disabled=true;
      if($("rd-nai-copy"))$("rd-nai-copy").disabled=true;
      if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=true;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=true;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=true;
      const stage=$("rd-nai-stage");
      if(stage){
        stage.className="rd-nai-stage load";
        const spin=studioNode("div",undefined,"rd-nai-spin");spin.setAttribute("aria-hidden","true");
        const elapsedEl=studioNode("p","인페인트 생성 중… 0초");elapsedEl.id="rd-nai-elapsed";
        const bar=studioNode("div",undefined,"rd-nai-bar");bar.append(studioNode("i"));
        stage.replaceChildren(spin,elapsedEl,bar);
      }
      jobs.start("인페인트",1);
      const startedAt=Date.now();
      tmr=setInterval(()=>{
        const sec=Math.max(1,Math.floor((Date.now()-startedAt)/1000));
        const el=$("rd-nai-elapsed");if(el)el.textContent="인페인트 생성 중 · "+sec+"초";
      },1000);
      const to=setTimeout(()=>ac.abort(),120000);
      let blob;
      try{
        let res;
        try{res=await fetch(ENDPOINT,{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:ac.signal,credentials:"omit",referrerPolicy:"no-referrer"});}catch(fe){
          if(cancelled)throw new Error("__cancel");
          if(fe&&fe.name==="AbortError")throw new Error("응답이 너무 늦어요 (120초 초과). 잠시 뒤 다시 시도해 주세요.");
          throw new Error("네트워크 연결을 확인해 주세요.");
        }
        if(!res.ok){
          if(res.status===429)noteStudioRateLimit(res.headers.get("Retry-After"));
          let t="";try{t=await res.text();}catch(e){}
          const err=new Error(errMsg(res.status,t));err.status=res.status;throw err;
        }
        let buf;
        try{buf=await res.arrayBuffer();}catch(fe){if(cancelled)throw new Error("__cancel");throw new Error(fe&&fe.name==="AbortError"?"응답이 너무 늦어요 (120초 초과). 잠시 뒤 다시 시도해 주세요.":"네트워크 연결이 끊겨 인페인트 결과를 받지 못했어요.");}
        if(cancelled)throw new Error("__cancel");
        const img=await unzipFirstImage(buf);
        if(cancelled)throw new Error("__cancel");
        blob=new Blob([img.data],{type:mimeOf(img.name)});
      }finally{clearTimeout(to);}
      const meta={
        body:{...body,parameters:{...body.parameters,image:"[inpaint]",mask:"[inpaint]"}},
        builderState:cur?.meta?.builderState||captureState(),
        ...(projectId?{projectId}:{}),source:"inpaint",
        ...sentPromptMeta(body),
        model:inpaintModel,width:normW,height:normH,steps:body.parameters.steps,scale:body.parameters.scale,sampler:body.parameters.sampler,noise:body.parameters.noise_schedule,rescale:body.parameters.cfg_rescale,seed,
        lineage,refineGroupId:refineGroupId||newRefineGroup(),seedLocked:false,isRefine:true,isInpaint:true,
        charName:cur?.meta?.charName||"",shotId:cur?.meta?.shotId||"",shotLabel:cur?.meta?.shotLabel||""
      };
      let rec;try{rec=await galAdd(blob,meta);rec.saved=true;}catch(e){rec={id:Date.now(),ts:Date.now(),meta,saved:false};toast(e.message,"warn");}
      jobs.complete(rec);
      if(rec.saved)setOrigin(null);
      showRec(rec,blob,{reveal:true});galRefreshCount();syncPinBtn();window.rdV28Complete?.("studio");window.rdV3372RefreshSub?.(false,{afterGen:true});
      toast("인페인트 완료 · 기록에 저장했어요","ok");
      return true;
    }catch(e){
      if(e&&e.message==="__cancel"){if(cur&&curBlob)showRec(cur,curBlob);toast("인페인트를 취소했어요");}
      else{
        if(cur&&curBlob)showRec(cur,curBlob);
        toast(e?.message||"인페인트 생성에 실패했어요","warn");
      }
      return false;
    }finally{
      clearInterval(tmr);curAC=null;setBusy(false);jobs.finish();
      if(cur){
        $("rd-nai-dl").disabled=false;$("rd-nai-togal").disabled=!cur.saved;
        if($("rd-nai-fs"))$("rd-nai-fs").disabled=false;
        if($("rd-nai-copy"))$("rd-nai-copy").disabled=false;
        if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=false;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=false;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=false;
        syncPinBtn();
      }
    }
  }


  /* ---------- v5.7.2: Vibe Transfer UI + Director Tools + Enhance/Img2Img + Prompt Diff + Recent Thumbs ---------- */
  function paintVibeRefs(){
    const list=$("mb570-vibe-list"),clr=$("mb570-vibe-clear");
    if(!list)return;
    if(clr)clr.hidden=!vibeRefs.length;
    list.replaceChildren();
    const curModel=String(getOpts().model||"");
    if(vibeRefs.length&&/^nai-diffusion-5/i.test(curModel)){
      const warn=document.createElement("p");
      warn.className="rd-nai-note";
      warn.style.color="#fbbf24";
      warn.textContent="V5 모델에서는 화풍 전이(Vibe Transfer)가 적용되지 않아요. V4.5 모델에서 사용해 주세요.";
      list.append(warn);
    }
    vibeRefs.forEach((v,idx)=>{
      const row=document.createElement("div");row.className="mb338-ref-item";
      const img=document.createElement("img");
      img.src=v.preview;img.alt="화풍 전이 이미지";
      img.style.cssText="width:40px;height:40px;object-fit:cover;border-radius:8px;flex:none";
      const ctrl=document.createElement("div");
      ctrl.style.cssText="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px";
      const mkSlider=(lblTxt,attr,val)=>{
        const lb=document.createElement("label");
        lb.style.cssText="font-size:13px;display:flex;align-items:center;gap:6px";
        lb.append(document.createTextNode(lblTxt+" "));
        const inp=document.createElement("input");
        inp.type="range";inp.min="0.1";inp.max="1";inp.step="0.05";inp.value=String(val);
        inp.dataset[attr]=String(idx);inp.style.flex="1";
        const sp=document.createElement("span");sp.textContent=String(val);
        lb.append(inp,sp);return lb;
      };
      ctrl.append(mkSlider("강도","vibeStr",v.strength),mkSlider("정보량","vibeInfo",v.info));
      const delBtn=document.createElement("button");
      delBtn.type="button";delBtn.className="rd-nai-btn ghost";
      delBtn.dataset.vibeDel=String(idx);delBtn.setAttribute("aria-label","삭제");delBtn.textContent="×";
      row.append(img,ctrl,delBtn);
      list.append(row);
    });
  }
  async function addVibeRefFromBlob(blob){
    if(!blob)return false;
    if(vibeRefs.length>=2){toast("화풍 전이(Vibe Transfer) 이미지는 최대 2장까지 추가할 수 있어요.","warn");return false;}
    if(blob.size>25*1024*1024){toast("25MB 이하 이미지를 선택해 주세요.","warn");return false;}
    return new Promise(res=>{
      const fr=new FileReader();
      fr.onerror=()=>{toast("이미지 파일을 읽지 못했어요.","warn");res(false);};
      fr.onload=()=>{
        const url=String(fr.result||"");const b64=url.split(",")[1]||"";
        if(!b64){toast("올바른 이미지 데이터가 아니에요.","warn");res(false);return;}
        const im=new Image();
        im.onload=()=>{vibeRefs.push({b64,preview:url,strength:0.6,info:1});paintVibeRefs();refreshSettings();res(true);};
        im.onerror=()=>{toast("손상됐거나 지원하지 않는 이미지 형식이에요.","warn");res(false);};
        im.src=url;
      };
      fr.readAsDataURL(blob);
    });
  }
  async function addPreciseRefFromBlob(blob,type="character",label="보관함 이미지"){
    if(!blob)return false;
    if(preciseRefs.length>=3){toast("레퍼런스는 최대 3장까지 추가할 수 있어요","warn");return false;}
    try{
      const enc=await encodeRefImageTo1MP(blob);
      const ok=addPreciseRefItem({b64:enc.b64,thumbUrl:enc.thumbUrl,type,strength:1.0,label});
      if(!ok){
        if(enc.thumbUrl&&enc.thumbUrl.startsWith("blob:")){try{URL.revokeObjectURL(enc.thumbUrl);}catch(_){}}
        return false;
      }
      refreshSettings();
      return true;
    }catch(e){toast(e?.message||"레퍼런스 추가에 실패했어요.","warn");return false;}
  }
  document.addEventListener("click",ev=>{
    const t=ev.target;if(!t||!t.closest)return;
    if(t.closest("#mb570-vibe-add")){const fi=$("mb570-vibe-file");if(fi)fi.click();return;}
    if(t.closest("#mb570-vibe-clear")){vibeRefs=[];paintVibeRefs();refreshSettings();return;}
    const del=t.closest("[data-vibe-del]");if(del){vibeRefs.splice(Number(del.dataset.vibeDel),1);paintVibeRefs();refreshSettings();return;}
  });
  document.addEventListener("input",ev=>{
    const t=ev.target;if(!t||!t.dataset)return;
    if(t.dataset.vibeStr!=null){const v=vibeRefs[Number(t.dataset.vibeStr)];if(v){v.strength=Number(t.value);if(t.nextElementSibling)t.nextElementSibling.textContent=t.value;}}
    if(t.dataset.vibeInfo!=null){const v=vibeRefs[Number(t.dataset.vibeInfo)];if(v){v.info=Number(t.value);if(t.nextElementSibling)t.nextElementSibling.textContent=t.value;}}
  });
  document.addEventListener("change",ev=>{
    const t=ev.target;if(!t||t.id!=="mb570-vibe-file")return;
    const f=t.files&&t.files[0];t.value="";if(!f)return;
    addVibeRefFromBlob(f);
  });

  async function blobToBase64Pure(blob){
    return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result||"").split(",")[1]||"");fr.onerror=rej;fr.readAsDataURL(blob);});
  }
  async function getImageDims(blob){
    return new Promise(res=>{const u=URL.createObjectURL(blob);const im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res({w:im.naturalWidth||832,h:im.naturalHeight||1216});};im.onerror=()=>{URL.revokeObjectURL(u);res({w:832,h:1216});};im.src=u;});
  }

  async function openDirectorToolsModal(rec){
    if(busy||window.rd210PoseBusy?.()){toast("현재 다른 생성 작업이 진행 중이에요.","warn");return;}
    const srcBlob=rec?.blob||(rec?.id!=null?await galFull(rec.id):null);
    if(!rec||!srcBlob){toast("원본 이미지를 불러올 수 없어요.","warn");return;}
    const k=getKey();if(!k){toast("먼저 설정에서 NovelAI API 키를 입력해 주세요.","warn");return;}
    const old=$("mb570-director-dlg");if(old)old.remove();
    const d=document.createElement("dialog");d.id="mb570-director-dlg";d.className="mb570-tool-dlg";d.tabIndex=-1;d.setAttribute("data-nai-ephemeral","");
    d.innerHTML='<div class="mb570-dlg-hd"><strong>NAI 공식 보정 (Director Tools)</strong><button type="button" class="rd-nai-x" data-close aria-label="닫기">✕</button></div>'+
      '<p class="rd-nai-note">배경 제거 외 기능은 Opus 구독자 1024×1024 이하 무료예요.</p>'+
      '<label class="rd-nai-f"><span>도구 선택</span><select id="mb570-dir-type">'+
      '<option value="bg-removal">배경 제거 (Anlas)</option>'+
      '<option value="emotion">표정 변경</option>'+
      '<option value="declutter">텍스트·잡물 제거</option>'+
      '<option value="colorize">선화 채색</option>'+
      '<option value="lineart">선화 추출</option>'+
      '<option value="sketch">스케치 변환</option></select></label>'+
      '<label class="rd-nai-f" id="mb570-dir-prompt-wrap" hidden><span>추가 프롬프트 (표정/채색용)</span><input id="mb570-dir-prompt" type="text" placeholder="예: happy;; 또는 blue eyes, red hair"></label>'+
      '<label class="rd-nai-f" id="mb570-dir-defry-wrap" hidden><span>변형 강도 (0 강함 ~ 5 약함)</span><input id="mb570-dir-defry" type="number" min="0" max="5" step="1" value="0"></label>'+
      '<div class="mb570-dlg-ft"><button type="button" class="rd-nai-btn ghost" data-close>취소</button><button type="button" id="mb570-dir-run" class="rd-nai-btn">실행</button></div>';
    document.body.append(d);d.showModal();d.focus();
    let dirAC=null;
    const sel=d.querySelector("#mb570-dir-type"),pw=d.querySelector("#mb570-dir-prompt-wrap"),dw=d.querySelector("#mb570-dir-defry-wrap");
    const syncDir=()=>{const v=sel.value;pw.hidden=!(v==="emotion"||v==="colorize");dw.hidden=!(v==="emotion"||v==="colorize");};
    sel.addEventListener("change",syncDir);syncDir();
    d.addEventListener("close",()=>{try{dirAC?.abort();}catch(_){}d.remove();},{once:true});
    d.addEventListener("click",ev=>{if(ev.target.closest("[data-close]")||ev.target===d){d.close();}});
    d.querySelector("#mb570-dir-run").addEventListener("click",async()=>{
      if(busy||window.rd210PoseBusy?.()){toast("현재 다른 생성 작업이 진행 중이에요.","warn");return;}
      if(Date.now()<studioRateLimitUntil){const left=Math.ceil((studioRateLimitUntil-Date.now())/1000);toast("요청 한도 대기 중이에요. "+left+"초 뒤 다시 시도해 주세요.","warn");return;}
      if(navigator.onLine===false){toast("오프라인 상태예요. 네트워크 연결을 확인해 주세요.","warn");return;}
      const btn=d.querySelector("#mb570-dir-run");btn.disabled=true;btn.textContent="처리 중…";
      setBusy(true);dirAC=new AbortController();
      const to=setTimeout(()=>dirAC?.abort(),120000);
      try{
        const b64=await blobToBase64Pure(srcBlob);const {w,h}=await getImageDims(srcBlob);
        const reqType=sel.value;const payload={req_type:reqType,width:w,height:h,image:b64};
        if(reqType==="emotion"||reqType==="colorize"){
          const pr=(d.querySelector("#mb570-dir-prompt").value||"").trim();
          if(pr)payload.prompt=pr;
          payload.defry=Math.max(0,Math.min(5,parseInt(d.querySelector("#mb570-dir-defry").value,10)||0));
        }
        const resp=await fetch("https://image.novelai.net/ai/augment-image",{method:"POST",headers:{"Authorization":"Bearer "+k,"Content-Type":"application/json","Accept":"*/*"},body:JSON.stringify(payload),signal:dirAC.signal,credentials:"omit",referrerPolicy:"no-referrer"});
        if(!resp.ok){
          if(resp.status===429)noteStudioRateLimit(resp.headers.get("Retry-After"));
          let tx="";try{tx=await resp.text();}catch(_){}
          throw new Error(errMsg(resp.status,tx));
        }
        const ab=await resp.arrayBuffer();const raw=await unzipDirectorImage(ab,reqType);
        const outBlob=raw instanceof Blob?raw:new Blob([raw.data],{type:mimeOf(raw.name||"image.png")});
        const meta={...(rec.meta||{}),width:w,height:h,size:w+"x"+h,directorTool:reqType,lineage:{parentId:rec.id,kind:"director"},createdAt:Date.now()};
        const saved=await galAdd(outBlob,meta);
        galRefreshCount();
        window.AndroidBridge?.hapticKind?.("success","normal");
        toast("NAI 공식 보정("+reqType+") 완료 · 보관함에 저장됐어요.","ok");
        d.close();
        if(saved){
          await galPaint();
          let idx=galItems.findIndex(x=>x.id===saved.id);
          if(idx<0&&libMode!=="hist"){libMode="hist";await galPaint();idx=galItems.findIndex(x=>x.id===saved.id);}
          if(idx>=0)viewOpen(idx);
        }
      }catch(err){
        if(err?.name==="AbortError"){if(d.open)toast("응답이 너무 늦거나 취소됐어요.","warn");}
        else toast("보정 실패: "+(err?.message||err),"warn");
        btn.disabled=false;btn.textContent="실행";
      }finally{clearTimeout(to);dirAC=null;setBusy(false);}
    });
  }

  async function openEnhanceModal(rec){
    if(busy||window.rd210PoseBusy?.()){toast("현재 다른 생성 작업이 진행 중이에요.","warn");return;}
    const srcBlob=rec?.blob||(rec?.id!=null?await galFull(rec.id):null);
    if(!rec||!srcBlob){toast("원본 이미지를 불러올 수 없어요.","warn");return;}
    const k=getKey();if(!k){toast("먼저 설정에서 NovelAI API 키를 입력해 주세요.","warn");return;}
    const old=$("mb570-enh-dlg");if(old)old.remove();
    const d=document.createElement("dialog");d.id="mb570-enh-dlg";d.className="mb570-tool-dlg";d.tabIndex=-1;d.setAttribute("data-nai-ephemeral","");
    d.innerHTML='<div class="mb570-dlg-hd"><strong>화질 보강 (Enhance · Img2Img)</strong><button type="button" class="rd-nai-x" data-close aria-label="닫기">✕</button></div>'+
      '<div class="mb570-preset-row"><button type="button" class="rd-nai-btn ghost" data-enh-p="0.35,0">가볍게 다듬기</button><button type="button" class="rd-nai-btn ghost" data-enh-p="0.5,0.05">디테일 보강</button><button type="button" class="rd-nai-btn ghost" data-enh-p="0.65,0.1">재구성</button></div>'+
      '<label class="rd-nai-f"><span>변화 강도 <b id="mb570-enh-sv">0.45</b></span><input id="mb570-enh-s" type="range" min="0.1" max="0.95" step="0.05" value="0.45"></label>'+
      '<label class="rd-nai-f"><span>노이즈 <b id="mb570-enh-nv">0</b></span><input id="mb570-enh-n" type="range" min="0" max="0.5" step="0.05" value="0"></label>'+
      '<label class="rd-nai-f mb338-chk-row"><input id="mb570-enh-up" type="checkbox"><span>1.5배 고해상도 업스케일 (Anlas 소모)</span></label>'+
      '<div class="mb570-dlg-ft"><button type="button" class="rd-nai-btn ghost" data-close>취소</button><button type="button" id="mb570-enh-run" class="rd-nai-btn">실행</button></div>';
    document.body.append(d);d.showModal();d.focus();
    let enhAC=null;
    const sEl=d.querySelector("#mb570-enh-s"),nEl=d.querySelector("#mb570-enh-n");
    sEl.addEventListener("input",()=>{d.querySelector("#mb570-enh-sv").textContent=sEl.value;});
    nEl.addEventListener("input",()=>{d.querySelector("#mb570-enh-nv").textContent=nEl.value;});
    d.addEventListener("close",()=>{try{enhAC?.abort();}catch(_){}d.remove();},{once:true});
    d.addEventListener("click",ev=>{
      const p=ev.target.closest("[data-enh-p]");
      if(p){const [sv,nv]=p.dataset.enhP.split(",");sEl.value=sv;nEl.value=nv;d.querySelector("#mb570-enh-sv").textContent=sv;d.querySelector("#mb570-enh-nv").textContent=nv;return;}
      if(ev.target.closest("[data-close]")||ev.target===d){d.close();}
    });
    d.querySelector("#mb570-enh-run").addEventListener("click",async()=>{
      if(busy||window.rd210PoseBusy?.()){toast("현재 다른 생성 작업이 진행 중이에요.","warn");return;}
      if(Date.now()<studioRateLimitUntil){const left=Math.ceil((studioRateLimitUntil-Date.now())/1000);toast("요청 한도 대기 중이에요. "+left+"초 뒤 다시 시도해 주세요.","warn");return;}
      if(navigator.onLine===false){toast("오프라인 상태예요. 네트워크 연결을 확인해 주세요.","warn");return;}
      const btn=d.querySelector("#mb570-enh-run");btn.disabled=true;btn.textContent="생성 중…";
      setBusy(true);enhAC=new AbortController();
      const to=setTimeout(()=>enhAC?.abort(),120000);
      try{
        const b64=await blobToBase64Pure(srcBlob);const {w,h}=await getImageDims(srcBlob);
        const up=d.querySelector("#mb570-enh-up").checked;
        const scaleUp=up?Math.min(1.5,1536/Math.max(w||1,h||1)):1;
        const tw=Math.max(64,Math.round((w*scaleUp)/64)*64),th=Math.max(64,Math.round((h*scaleUp)/64)*64);
        const o=getOpts();const seed=randU32();
        const prevChars=Array.isArray(rec.meta?.chars)?rec.meta.chars.map(c=>({text:c.prompt||"",uc:c.uc||"",cell:c.cell||null})):[];
        const body=buildBody({pos:rec.meta?.prompt||"",neg:rec.meta?.uc||"",chars:prevChars},{...o,size:tw+"x"+th,_noRefs:true,_noCustomCoords:true,_noTransparent:true},seed);
        body.action="img2img";body.parameters.image=b64;body.parameters.strength=Number(sEl.value);body.parameters.noise=Number(nEl.value);
        const frozenBody={...body,parameters:{...body.parameters,image:"[img2img]"}};
        const resp=await fetch(ENDPOINT,{method:"POST",headers:{"Authorization":"Bearer "+k,"Content-Type":"application/json","Accept":"*/*"},body:JSON.stringify(body),signal:enhAC.signal,credentials:"omit",referrerPolicy:"no-referrer"});
        if(!resp.ok){
          if(resp.status===429)noteStudioRateLimit(resp.headers.get("Retry-After"));
          let tx="";try{tx=await resp.text();}catch(_){}
          throw new Error(errMsg(resp.status,tx));
        }
        const ab=await resp.arrayBuffer();const raw=await unzipFirstImage(ab);
        const outBlob=raw instanceof Blob?raw:new Blob([raw.data],{type:mimeOf(raw.name||"image.png")});
        const frozen=freezeGenerationMeta(frozenBody,rec.meta?.builderState||captureState(),"enhance");
        const saved=await galAdd(outBlob,{...(rec.meta||{}),...frozen,...sentPromptMeta(frozen.body),model:body.model,width:tw,height:th,size:tw+"x"+th,steps:body.parameters.steps,scale:body.parameters.scale,sampler:body.parameters.sampler,noise:body.parameters.noise_schedule,rescale:body.parameters.cfg_rescale,seed,enhanced:true,lineage:{parentId:rec.id,kind:"enhance"},createdAt:Date.now()});
        galRefreshCount();
        window.AndroidBridge?.hapticKind?.("success","normal");
        toast("화질 보강 완료 · 보관함에 저장됐어요.","ok");
        d.close();
        if(saved){
          await galPaint();
          let idx=galItems.findIndex(x=>x.id===saved.id);
          if(idx<0&&libMode!=="hist"){libMode="hist";await galPaint();idx=galItems.findIndex(x=>x.id===saved.id);}
          if(idx>=0)viewOpen(idx);
        }
      }catch(err){
        if(err?.name==="AbortError"){if(d.open)toast("응답이 너무 늦거나 취소됐어요.","warn");}
        else toast("화질 보강 실패: "+(err?.message||err),"warn");
        btn.disabled=false;btn.textContent="실행";
      }finally{clearTimeout(to);enhAC=null;setBusy(false);}
    });
  }

  function openPromptDiffModal(rec){
    if(!rec){return;}
    const others=galItems.filter(x=>x.id!==rec.id);
    if(!others.length){toast("비교할 다른 이미지가 보관함에 1장 이상 필요해요.","warn");return;}
    const old=$("mb570-diff-dlg");if(old)old.remove();
    const d=document.createElement("dialog");d.id="mb570-diff-dlg";d.className="mb570-tool-dlg";d.tabIndex=-1;d.setAttribute("data-nai-ephemeral","");
    d.innerHTML='<div class="mb570-dlg-hd"><strong>프롬프트 · 설정 차이 비교</strong><button type="button" class="rd-nai-x" data-close aria-label="닫기">✕</button></div>'+
      '<label class="rd-nai-f"><span>비교 대상 이미지</span><select id="mb570-diff-sel"></select></label>'+
      '<div id="mb570-diff-body" class="mb570-diff-body"></div>';
    document.body.append(d);
    const sel=d.querySelector("#mb570-diff-sel"),out=d.querySelector("#mb570-diff-body");
    others.slice(0,30).forEach((x,i)=>{
      const lbl='#'+(i+1)+' · 시드 '+(x.meta?.seed??"?")+' · '+String(x.meta?.model||"").replace("nai-diffusion-","");
      sel.append(new Option(lbl,String(x.id)));
    });
    d.showModal();d.focus();
    const splitTags=s=>String(s||"").split(",").map(x=>x.trim()).filter(Boolean);
    const fmtSize=m=>(m?.width&&m?.height)?(m.width+"×"+m.height):(m?.size||"-");
    const renderDiff=()=>{
      const other=others.find(x=>String(x.id)===sel.value)||others[0];
      const aSet=new Set(splitTags(rec.meta?.prompt)),bSet=new Set(splitTags(other.meta?.prompt));
      const added=[...aSet].filter(x=>!bSet.has(x)),removed=[...bSet].filter(x=>!aSet.has(x));
      const metaDiff=[];
      for(const [lbl,ka] of [["모델","model"],["크기","__size"],["스텝","steps"],["CFG","scale"],["시드","seed"]]){
        const va=ka==="__size"?fmtSize(rec.meta):(rec.meta?.[ka]??"-");
        const vb=ka==="__size"?fmtSize(other.meta):(other.meta?.[ka]??"-");
        if(String(va)!==String(vb))metaDiff.push(lbl+": "+vb+" → "+va);
      }
      out.innerHTML='<div class="mb570-diff-sec"><strong>설정 변화</strong><p>'+(metaDiff.length?esc(metaDiff.join(" · ")):"동일함")+'</p></div>'+
        '<div class="mb570-diff-sec"><strong style="color:#4ade80">+ 현재 이미지에 추가된 태그 ('+added.length+')</strong><div class="mb570-diff-chips">'+(added.length?added.map(x=>'<span class="mb570-dc add">+ '+esc(x)+'</span>').join(""):'<span class="rd-nai-note">없음</span>')+'</div></div>'+
        '<div class="mb570-diff-sec"><strong style="color:#f87171">- 이전 이미지에서 빠진 태그 ('+removed.length+')</strong><div class="mb570-diff-chips">'+(removed.length?removed.map(x=>'<span class="mb570-dc rem">- '+esc(x)+'</span>').join(""):'<span class="rd-nai-note">없음</span>')+'</div></div>';
    };
    sel.addEventListener("change",renderDiff);renderDiff();
    d.addEventListener("close",()=>{d.remove();},{once:true});
    d.addEventListener("click",ev=>{if(ev.target.closest("[data-close]")||ev.target===d){d.close();}});
  }

  async function listRecentThumbs(limit=4){
    try{
      const all=await galList();
      return (all||[]).slice(0,limit).map(r=>({id:r.id,thumb:r.thumb||r.blob,meta:r.meta||{}}));
    }catch(_){return [];}
  }
  function openGalleryItem(id){try{galOpen(id,"hist");}catch(_){}}

  window.rdNai={updateCost,listRecentThumbs,openGalleryItem,addVibeRefFromBlob,addPreciseRefFromBlob,jobs,cutSettings,phoneBackup,leaveGalleryView,reuseSettings,toggleABCompare,decodeMsgpack,getPreciseRefs:()=>preciseRefs.map(r=>({id:r.id,type:r.type,strength:r.strength,fidelity:r.fidelity,label:r.label,b64Len:r.b64.length})),addPreciseRef:addPreciseRefItem,clearPreciseRefs,getCustomCoords:()=>Object.fromEntries([...customCoords.entries()].map(([k,v])=>[k,{...v}])),setCustomCoord,clearCustomCoords,paintCoordPad,stopHoldCompare:()=>stopHoldCompare(),runInpaint,getOpts,setQualityUcOpts:patch=>{const next=Object.assign({},getOpts(),patch||{});saveOpts(next);refreshSettings();return next;},getCurBlob:()=>curBlob,getCurUrl:()=>curUrl,recommendSizeForScene,researchInput:()=>studioMode==="manual"&&studioFields?{mode:"manual",prompt:readStudioPrompt()}:{mode:"builder",prompt:readPrompt()},galAdd,galFull,sentPromptMeta,compareOptions:getOpts,previewCurrentPrompt:()=>studioMode==="manual"?readStudioPrompt():readPrompt(true,true),defaultOptions:()=>({...DEF}),generateSingle:(count=1)=>generate(null,null,count),compareKey:getKey,isBusy:()=>busy,claimCompare:()=>{if(busy||window.rd210PoseBusy?.())return false;compareOwned=true;setBusy(true);return true;},releaseCompare:()=>{if(compareOwned){compareOwned=false;setBusy(false);}},readPrompt,buildBody,unzipFirstImage,isFree,galList,galOpen,galSetPinned,openModal,closeGallery:galClose,prevMissing,syncPrev,_KEY_LS:KEY_LS,_ENDPOINT:"https://image.novelai.net/ai/generate-image",_PREV:{size:PREV_SIZE,steps:PREV_STEPS},refineGenerate:()=>generate(null,{refine:true}),getLockedSeed:()=>getLockedSeedState().seed,getRefineSeedLock:()=>getLockedSeedState().locked,setRefineSeedLock:(v,explicitSeed)=>setUnifiedSeedLock(Boolean(v),explicitSeed).locked,setUnifiedSeedLock,resetRefineSession:()=>{setOrigin(null);stopHoldCompare();prepareHold(false);if(typeof exitABCompare==="function")exitABCompare(true,true);clearPreciseRefs();vibeRefs=[];paintVibeRefs();clearCustomCoords();newRefineGroup();refineSeedLock=false;if(curUrl){try{URL.revokeObjectURL(curUrl);}catch(_){}curUrl=null;}cur=null;curBlob=null;const sb=$("rd-nai-seedlock");if(sb)sb.setAttribute("aria-pressed","false");const si=$("rd-nai-seed");if(si)si.value="";if($("mb334-inpaint-btn"))$("mb334-inpaint-btn").disabled=true;if($("mb3372-cover-btn"))$("mb3372-cover-btn").disabled=true;if($("mb518-pure-fs-btn"))$("mb518-pure-fs-btn").disabled=true;const ab=$("rd-nai-autosize");if(ab)ab.setAttribute("aria-pressed","true");const recSz=recommendSizeForScene().size;const szi=$("rd-nai-size");if(szi){szi.value=recSz;paintSizes();}saveOpts(Object.assign({},readForm(),{seed:"",seedLock:false,autoSize:true,size:recSz}));refreshSettings();if(typeof showState==="function")showState("idle",'<div class="rd-nai-ph" aria-hidden="true"></div><p>화풍 · 캐릭터 · 포즈 · 샷을 고르고 생성해 보세요.</p>');const meta=$("rd-nai-meta");if(meta)meta.textContent="";if($("rd-nai-dl"))$("rd-nai-dl").disabled=true;if($("rd-nai-togal"))$("rd-nai-togal").disabled=true;if($("rd-nai-fs"))$("rd-nai-fs").disabled=true;if($("rd-nai-copy"))$("rd-nai-copy").disabled=true;syncPinBtn();syncAutoSize();window.rdFlowSyncRefine?.(null);},getCurRec:()=>cur,showRecById:showFromGallery,openFullscreen,closeFullscreen,syncAutoSize,getAutoSizeInfo,recommendSizeForScene,
    resetToDefaults:()=>{
      const rec=recommendSizeForScene();
      const next=Object.assign({},DEF,{size:rec.size,autoSize:true,seed:"",seedLock:false});
      refineSeedLock=false;
      saveOpts(next);
      const setV=(id,v)=>{const el=$(id);if(el){el.value=String(v);}};
      setV("rd-nai-model",next.model);setV("rd-nai-sampler",next.sampler);
      setV("rd-nai-steps",next.steps);setV("rd-nai-steps-r",next.steps);
      setV("rd-nai-scale",next.scale);setV("rd-nai-scale-r",next.scale);
      setV("rd-nai-size",next.size);
      setV("rd-nai-seed",next.seed);setV("rd-nai-noise",next.noise);
      setV("rd-nai-rescale",next.rescale);
      const sd=$("rd-nai-seedlock");if(sd)sd.setAttribute("aria-pressed",String(next.seedLock));
      const ab=$("rd-nai-autosize");if(ab)ab.setAttribute("aria-pressed","true");
      const sl=$("rd-nai-stepslock");if(sl)sl.setAttribute("aria-pressed","false");
      const cl=$("rd-nai-scalelock");if(cl)cl.setAttribute("aria-pressed","false");
      const eh=$("rd-nai-effort-high");if(eh)eh.setAttribute("aria-pressed","true");
      const em=$("rd-nai-effort-medium");if(em)em.setAttribute("aria-pressed","false");
      const iv=$("rd-nai-inpaint-v5");if(iv)iv.value="v5";
      const st=$("rd-nai-stream");if(st)st.checked=true;
      const vr=$("rd-nai-variety");if(vr)vr.checked=false;
      const dc=$("rd-nai-decrisp");if(dc)dc.checked=false;
      clearPreciseRefs();vibeRefs=[];paintVibeRefs();clearCustomCoords();
      paintSizes();refreshSettings();if(cur?.meta)paintStageMeta(cur.meta,poseShotABLabel(cur.meta));if(typeof paintTokenGauge==="function")paintTokenGauge();if(typeof paintWeightWarn==="function")paintWeightWarn();window.rdFlowSyncStudioBadges?.();window.rdFlowSyncRefine?.(cur);window.rdV3372SyncSubSuggest?.();
      return next;
    },
    applyInspectParams:(patch)=>{
      if(!patch||typeof patch!=="object")return {applied:[],skipped:[],opts:getOpts()};
      const o=getOpts(),next=Object.assign({},o),applied=[],skipped=[];
      const numberValue=(v)=>(typeof v==="number"||(typeof v==="string"&&v.trim()!==""))?Number(v):NaN;
      const steps=numberValue(patch.steps),scale=numberValue(patch.scale),rescale=numberValue(patch.rescale);
      const validModels=new Set(MODELS.map(x=>x[0]));
      const validSamplers=new Set(SAMPLERS.map(x=>x[0]));
      const validNoises=new Set(NOISE.map(x=>x[0]));
      const normalizeSampler=(raw)=>{
        const rawLow=String(raw||"").trim().toLowerCase();
        if(!rawLow)return "";
        if(validSamplers.has(rawLow))return rawLow;
        const s=rawLow.replace(/_/g," ");
        if(/euler\s*a|euler\s*ancestral/.test(s))return "k_euler_ancestral";
        if(/^euler$/.test(s))return "k_euler";
        if(/(?:dpm\+\+|dpmpp)\s*2s\s*a/.test(s))return "k_dpmpp_2s_ancestral";
        if(/(?:dpm\+\+|dpmpp)\s*2m\s*sde/.test(s))return "k_dpmpp_2m_sde";
        if(/(?:dpm\+\+|dpmpp)\s*2m/.test(s))return "k_dpmpp_2m";
        if(/(?:dpm\+\+|dpmpp)\s*sde/.test(s))return "k_dpmpp_sde";
        if(/ddim/.test(s))return "ddim_v3";
        return "";
      };
      const rawModel=typeof patch.model==="string"?patch.model.trim().toLowerCase():"";
      const baseModel=rawModel.replace(/-inpainting$/,"");
      let requestedV5M=false;
      let targetModel=baseModel;
      if(baseModel==="nai-diffusion-5-full-medium"){
        targetModel="nai-diffusion-5-full";
        requestedV5M=true;
      }
      if(targetModel&&validModels.has(targetModel)&&next.model!==targetModel){
        next.model=targetModel;applied.push("모델 "+(MODELS.find(x=>x[0]===targetModel)||[0,targetModel])[1]);
      }
      const normSampler=normalizeSampler(patch.sampler);
      if(requestedV5M){
        if(next.effort!=="medium"){next.effort="medium";applied.push("V5M 모드");}
      }else if(next.effort==="medium"&&next.model==="nai-diffusion-5-full"){
        const wantsHigh=(targetModel==="nai-diffusion-5-full")||(Number.isFinite(steps)&&Math.round(steps)!==14)||(normSampler&&normSampler!=="k_euler_ancestral")||(Number.isFinite(rescale)&&rescale>0);
        if(wantsHigh){next.effort="high";applied.push("V5 High 모드");}
      }else if(next.model!=="nai-diffusion-5-full"&&next.effort==="medium"){
        next.effort="high";
      }
      if(normSampler&&validSamplers.has(normSampler)){
        next.sampler=normSampler;applied.push("샘플러 "+(SAMPLERS.find(x=>x[0]===normSampler)||[0,normSampler])[1]);
      }
      if(Number.isFinite(steps)&&steps>=1&&steps<=50){
        if(o.stepsLock){skipped.push("Steps(잠금)");}
        else{next.steps=Math.round(steps);applied.push("Steps "+next.steps);}
      }
      if(Number.isFinite(scale)&&scale>=0&&scale<=10){
        if(o.scaleLock){skipped.push("CFG(잠금)");}
        else{next.scale=Math.round(scale*10)/10;applied.push("CFG "+next.scale);}
      }
      if(Number.isFinite(rescale)&&rescale>=0&&rescale<=1){
        next.rescale=Math.round(rescale*100)/100;applied.push("Rescale "+next.rescale);
      }
      if(typeof patch.noise==="string"&&validNoises.has(patch.noise.trim().toLowerCase())){
        next.noise=patch.noise.trim().toLowerCase();applied.push("노이즈 "+next.noise);
      }
      const pw=numberValue(patch.width),ph=numberValue(patch.height);
      if(Number.isInteger(pw)&&pw>=64&&pw<=2048&&Number.isInteger(ph)&&ph>=64&&ph<=2048){
        next.size=pw+"x"+ph;next.autoSize=false;applied.push("크기 "+next.size);
      }
      const pseed=numberValue(patch.seed);
      if(Number.isInteger(pseed)&&pseed>=0&&pseed<=4294967295){
        next.seed=String(pseed);next.seedLock=true;applied.push("시드 "+pseed);
      }
      if(!applied.length)return {applied,skipped,opts:o};
      saveOpts(next);
      const setV=(id,v)=>{const el=$(id);if(el)el.value=String(v);};
      setV("rd-nai-model",next.model);setV("rd-nai-sampler",next.sampler);
      const eh=$("rd-nai-effort-high"),em=$("rd-nai-effort-medium");
      if(eh)eh.setAttribute("aria-pressed",String(next.effort!=="medium"));
      if(em)em.setAttribute("aria-pressed",String(next.effort==="medium"));
      setV("rd-nai-steps",next.steps);setV("rd-nai-steps-r",next.steps);
      setV("rd-nai-scale",next.scale);setV("rd-nai-scale-r",next.scale);
      setV("rd-nai-noise",next.noise);
      setV("rd-nai-rescale",next.rescale);
      if(next.size){setV("rd-nai-size",next.size);const ab=$("rd-nai-autosize");if(ab)ab.setAttribute("aria-pressed",String(Boolean(next.autoSize)));paintSizes();}
      if(next.seed){setV("rd-nai-seed",next.seed);const sl=$("rd-nai-seedlock");if(sl)sl.setAttribute("aria-pressed",String(Boolean(next.seedLock)));}
      refreshSettings();window.rdFlowSyncStudioBadges?.();window.rdV3372SyncSubSuggest?.();
      return {applied,skipped,opts:next};
    },
    equipNamedRef,unequipNamedRef,hasNamedRef,encodePreciseRefBlob:encodeRefImageTo1MP,
    getStudioSummaryLine:()=>{
      const o=getOpts();
      const ml=(MODELS.find(x=>x[0]===o.model)||[0,o.model])[1];
      const sl=(SAMPLERS.find(x=>x[0]===o.sampler)||[0,o.sampler])[1];
      return ml+" · "+o.steps+"스텝 · CFG "+o.scale+" · "+sl;
    }};
})();
