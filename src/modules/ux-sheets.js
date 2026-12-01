/* v2.5 UX layer (v2.4 + 캐릭터 ＋ 칩): 하단 시트(추가/수정/삭제 통일), 길게 누르기 · ⋯ 버튼, ⓘ 설명 토글.
   원본 로직은 건드리지 않고 기존 DOM(폼/버튼)을 시트로 잠시 옮겨 쓴다 → 닫으면 원위치. */
(function(){
"use strict";
if(window.__rdUx24)return;window.__rdUx24=true;
const $=id=>document.getElementById(id);
const mk=(tag,cls,txt,attrs)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);return e;};
const btn=(txt,cls,fn,attrs)=>{const b=mk("button",cls||"mini",txt,attrs);b.type="button";b.addEventListener("click",fn);return b;};

/* ---------- 시트 ---------- */
let cur=null,closeTimer=null,pendingClose=null;
function flushClose(){
  if(closeTimer){clearTimeout(closeTimer);closeTimer=null;}
  if(pendingClose){const fn=pendingClose;pendingClose=null;fn();}
}
function ensure(){
  if($("rd-sheet"))return;
  const d=mk("div","",null,{id:"rd-sheet","data-nai-ephemeral":""});d.hidden=true;
  d.innerHTML='<div class="rd-sh-back" data-sh-close></div><div class="rd-sh-panel" role="dialog" aria-modal="true" aria-labelledby="rd-sh-title"><div class="rd-sh-grip" aria-hidden="true"></div><div class="rd-sh-head"><b id="rd-sh-title"></b><button type="button" class="rd-sh-x" data-sh-close aria-label="닫기">✕</button></div><div id="rd-sh-top" class="rd-sh-top"></div><div id="rd-sh-body" class="rd-sh-body"></div><div id="rd-sh-acts" class="rd-sh-acts"></div></div>';
  d.addEventListener("click",e=>{if(e.target.closest("[data-sh-close]"))close();});
  document.body.append(d);
}
function open(title,{nodes=[],top=[],acts=[],primary=acts.find(action=>action.classList.contains("btn-action")),focus=null,onClose=null}={}){
  close(true);ensure();
  $("rd-sh-title").textContent=title;
  $("rd-sh-top").replaceChildren(...top);$("rd-sh-acts").replaceChildren(...acts);
  $("rd-sh-acts").hidden=!acts.length;$("rd-sh-top").hidden=!top.length;
  const body=$("rd-sh-body"),moved=[];
  for(const n of nodes){if(!n)continue;const ph=document.createComment("rd-sheet");n.before(ph);moved.push([n,ph,n.tagName==="DETAILS"?n.open:null,n.hidden]);n.classList.add("rd-in-sheet");n.hidden=false;if(n.tagName==="DETAILS")n.open=true;body.append(n);}
  if(primary){
    if(!acts.includes(primary)){
      const marker=document.createComment("rd-sheet primary");
      primary.before(marker);
      moved.push([primary,marker,null,primary.hidden]);
      $("rd-sh-acts").append(primary);
      $("rd-sh-acts").hidden=false;
    }
    primary.classList.add("rd304-sheet-primary");
  }
  cur={moved,onClose,primary};
  window.rdHaptic?.("heavy");
  const sh=$("rd-sheet");sh.classList.remove("closing");sh.hidden=false;document.body.classList.add("rd-sheet-open");
  requestAnimationFrame(()=>{if(cur)sh.classList.add("in");});
  const f=focus&&body.querySelector(focus);if(f)setTimeout(()=>{if(cur&&f.isConnected)f.focus({preventScroll:true});},60);
}
function close(immediate){
  const sync=immediate===true||!!(immediate&&immediate.immediate===true)||!!window.rdObReduced?.();
  if(!cur){if(sync)flushClose();return;}
  flushClose();
  const c=cur;cur=null;
  const sh=$("rd-sheet");
  document.body.classList.remove("rd-sheet-open");
  const finalize=()=>{
    c.primary?.classList.remove("rd304-sheet-primary");
    for(const [n,ph,wasOpen,wasHidden] of c.moved){n.classList.remove("rd-in-sheet");if(ph.parentNode)ph.replaceWith(n);if(wasOpen!==null)n.open=false;n.hidden=wasHidden;}
    if(sh){
      const panel=sh.querySelector(".rd-sh-panel"),back=sh.querySelector(".rd-sh-back");
      if(panel){panel.style.transition="";panel.style.translate="";}
      if(back){back.style.transition="";back.style.opacity="";}
      sh.hidden=true;sh.classList.remove("in","closing");$("rd-sh-top").replaceChildren();$("rd-sh-acts").replaceChildren();
    }
    if(c.onClose)try{c.onClose();}catch(e){}
  };
  if(sync||!sh){finalize();return;}
  sh.classList.remove("in");sh.classList.add("closing");
  pendingClose=finalize;
  closeTimer=setTimeout(()=>{closeTimer=null;if(pendingClose){const fn=pendingClose;pendingClose=null;fn();}},180);
}
function setTitle(t){const h=$("rd-sh-title");if(h)h.textContent=t;}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&cur&&!window.rdV28DialogOpen?.()){e.stopPropagation();close();}},true);
window.rdSheet={open,close,isOpen:()=>!!cur};

/* ---------- 항목별 시트 ---------- */
const chipName=c=>(c.querySelector(".ko")?.textContent||c.textContent||"").replace(/⋯/g,"").trim();
function styleCoverControls(id){
  const key="style/"+id,host=document.createElement("section");host.className="mb-style-cover-controls";
  const title=document.createElement("strong");title.textContent="카드 썸네일";
  const status=document.createElement("p");status.setAttribute("role","status");status.textContent="표지 확인 중";
  const input=document.createElement("input");input.type="file";input.accept="image/*";input.hidden=true;input.setAttribute("aria-label","썸네일 이미지 선택");
  let pending=false,hasCover=false,ready=false;
  const valid=()=>readArtStyles().some(style=>String(style.id)===id);
  const locked=()=>window.rd210PoseBusy?.()||window.rdNai?.isBusy?.()||rd210Importing||cardThumbs.writing();
  const pick=rd210Button("썸네일 등록 / 변경",()=>{if(!pending&&ready&&valid()&&!locked())input.click()});
  const del=rd210Button("썸네일 해제",async()=>{if(pending||!ready||!hasCover||!valid()||locked())return;
    if(!await rdConfirm({title:"썸네일 해제",body:"이 그림체의 대표 이미지만 해제할까요?",confirmText:"해제",danger:true}))return;
    if(host.isConnected)await apply(null);
  });
  function paint(){pick.disabled=!ready||pending;del.disabled=!ready||pending||!hasCover;}
  async function refresh(){
    const rows=await cardThumbs.list();hasCover=rows.some(row=>row.key===key);ready=true;
    status.textContent=hasCover?"대표 이미지 등록됨":"등록된 대표 이미지 없음";paint();
  }
  async function apply(blob){
    if(!host.isConnected||pending||!ready||!valid()||locked())return;
    pending=true;paint();
    try{await cardThumbs.write(key,blob);await refresh();window.rdToast?.(blob?"썸네일 저장 완료":"썸네일 해제 완료","ok");}
    catch(error){window.rdToast?.(error.message,"warn");status.textContent=error.message;}
    finally{pending=false;paint();}
  }
  input.addEventListener("change",async()=>{const f=input.files?.[0];input.value="";if(f)await apply(f);});
  host.append(title,status,input,pick,del);paint();
  refresh().catch(error=>{status.textContent=error.message;paint();});
  return host;
}
function editArt(chip){
  if(chip&&!chip.classList.contains("active"))chip.click();
  const a=document.querySelector("#group-style .chip.active[data-art-id]");
  open(a?"그림체 편집 · "+chipName(a):"그림체 편집",{nodes:[$("art-fold")],acts:artActs(),top:a?[styleCoverControls(a.dataset.artId)]:[],focus:null});
}
function newArt(){open("새 그림체",{nodes:[$("art-fold")],acts:artActs(),focus:"#art-name"});}
/* 폼 안의 저장/삭제/복원 버튼을 시트 하단 액션으로 대리 (원본 버튼 click → 원본 로직·확인창 그대로) */
function proxy(id,label,cls){const o=$(id);if(!o)return null;const b=btn(label,cls,()=>{o.click();window.rdV28AfterDialog?.(syncProxies);});b.dataset.proxy=id;b.disabled=o.disabled;return b;}
function syncProxies(){setTimeout(()=>document.querySelectorAll("#rd-sh-acts [data-proxy]").forEach(b=>{const o=$(b.dataset.proxy);if(o)b.disabled=o.disabled;}),0);}
function artActs(){return [proxy("art-save","💾 저장","btn-action"),proxy("art-delete","🗑 삭제","mini rd-danger"),proxy("art-restore","기본 그림체 복원","mini")].filter(Boolean);}
function charActs(){return [proxy("char-save","💾 저장","btn-action"),proxy("char-delete","🗑 삭제","mini rd-danger"),proxy("char-restore","기본 캐릭터 복원","mini")].filter(Boolean);}
function editChar(chip){
  if(chip&&!chip.classList.contains("active"))chip.click();
  const a=document.querySelector("#group-char .chip.active[data-char-id]");
  open(a?"캐릭터 편집 · "+chipName(a):"새 캐릭터",{nodes:[$("char-fold")],acts:charActs(),top:[btn("＋ 새 캐릭터","mini rd-sh-new",()=>{if(typeof startNewCharacter==="function")startNewCharacter();setTitle("새 캐릭터");syncProxies();const n=$("char-edit-name");if(n)n.focus();})],focus:a?null:"#char-edit-name"});
}
function newChar(){
  if(typeof startNewCharacter==="function")startNewCharacter();
  open("새 캐릭터",{nodes:[$("char-fold")],acts:charActs(),top:[btn("＋ 새 캐릭터","mini rd-sh-new",()=>{if(typeof startNewCharacter==="function")startNewCharacter();setTitle("새 캐릭터");syncProxies();const n=$("char-edit-name");if(n)n.focus();})],focus:"#char-edit-name"});
  syncProxies();
}
function vaultAdd(){const bar=$("vault-input")?.closest(".gacha-bar");open("작가 추가",{nodes:[bar],primary:$("vault-add"),focus:"#vault-input"});}
function editVault(card){
  const tag=card.dataset.val||"";const pin=card.querySelector(".vault-pin"),add=card.querySelector(".rd-addslot"),del=card.querySelector(".vault-del");
  const pinned=card.classList.contains("pinned");
  const no=card.dataset.no;
  const info=mk("p","rd-sh-note",(no?"#"+no+" · ":"")+(card.querySelector(".rd-catname")?.textContent||"")+" · "+tag);
  const im=mk("img","rd-sh-artist hidden",null,{alt:tag+" 등록 사진",decoding:"async"});rd210PaintThumb(im,tag);const top=[im,info,rd210PhotoControls(tag)];
  if(/^\d+$/.test(no||"")&&ARCA_ARTISTS_V29.some(([id,name])=>id===Number(no)&&normArtistKey(name)===normArtistKey(tag.replace(/^artist:/,"")))){
    const sample=document.createElement("details"),label=document.createElement("summary");
    label.textContent="내장 작가 샘플 보기";sample.append(label);
    sample.addEventListener("toggle",()=>{if(!sample.open||sample.querySelector("img"))return;
      const image=document.createElement("img");image.loading="lazy";image.alt=tag+" · 내장 샘플";
      image.style.maxWidth="100%";image.src="artists/l/"+String(no).padStart(3,"0")+".webp";
      image.addEventListener("error",()=>{image.remove();label.textContent="이 파일에서 샘플을 찾지 못했어요"});sample.append(image);
    });top.push(sample);
  }
  open(tag||"작가",{top,acts:[
    add&&btn("＋ 연구에 담기","btn-action",()=>{if(window.rdPaletteWorkflow?.addArtist(tag))close();}),
    pin&&btn(pinned?"★ 즐겨찾기 해제":"☆ 즐겨찾기","mini",()=>{pin.click();close();}),
    del&&btn("🗑 삭제","mini rd-danger",async ()=>{if(!await rdConfirm({title:"삭제 확인",body:"'"+tag+"' 작가를 저장소에서 삭제할까요?",confirmText:"삭제",danger:true}))return;del.dataset.rdOk="1";del.click();close();})
  ].filter(Boolean)});
}
function editPreset(slot){
  if(slot&&!slot.classList.contains("on"))slot.click();
  const on=document.querySelector("#preset-slots .slot-btn.on");
  open("장면 슬롯 · "+(on?on.textContent:""),{nodes:[$("preset-name")],acts:[
    btn("💾 지금 장면 저장","btn-action",async ()=>{await window.saveNamed();setTitle("장면 슬롯 · "+(document.querySelector("#preset-slots .slot-btn.on")?.textContent||""));}),
    btn("🗑 슬롯 삭제","mini rd-danger",async ()=>{const n=document.querySelectorAll("#preset-slots .slot-btn").length;await window.deletePresetSlot();if(document.querySelectorAll("#preset-slots .slot-btn").length<n)close();})
  ],focus:"#preset-name"});
}
function editCut(tab){
  if(tab&&tab.getAttribute("aria-selected")!=="true"&&!tab.classList.contains("on"))tab.click();
  const on=document.querySelector('#sequence-tabs [aria-selected="true"]')||document.querySelector("#sequence-tabs .on");
  open("컷 편집 · "+((on&&on.textContent.trim())||""),{nodes:[$("sequence-actions")],onClose:()=>{}});
}
/* 삭제 확인 (원본에 확인창이 없던 것) */
document.addEventListener("click",e=>{
  const d=e.target.closest("#vault-list .vault-del, #seq-del-cut");if(!d)return;
  if(d.dataset.rdOk){delete d.dataset.rdOk;return;}
  const msg=d.id==="seq-del-cut"?"현재 컷을 삭제할까요?":"'"+(d.closest(".vault-chip")?.dataset.val||"")+"' 작가를 저장소에서 삭제할까요?";
  e.preventDefault();e.stopImmediatePropagation();
  void rdConfirm({title:"삭제 확인",body:msg,confirmText:"삭제",danger:true}).then(ok=>{
    if(!ok||!d.isConnected)return;
    d.dataset.rdOk="1";d.click();delete d.dataset.rdOk;
    if(d.id==="seq-del-cut")setTimeout(()=>{if(!document.querySelector("#sequence-tabs button"))close();},0);
  });
},true);
/* 시퀀스가 끝나면(컷 0개) 컷 시트 닫기 */
document.addEventListener("click",e=>{if(e.target.closest("#seq-clear"))setTimeout(()=>{if(!document.querySelector("#sequence-tabs button"))close();},0);});
/* 그림체 삭제 후 시트 닫기 */
document.addEventListener("click",e=>{const a=!!e.target.closest("#art-delete"),c=!!e.target.closest("#char-delete");if(a||c)window.rdV28AfterDialog?.(()=>{if(a&&!document.querySelector("#group-style .chip.active[data-art-id]"))close();if(c&&!document.querySelector("#group-char .chip.active[data-char-id]"))close();syncProxies();});},true);

/* ---------- 길게 누르기 ---------- */
const LP=[
  ["#group-style .chip[data-art-id]",editArt],
  ["#group-char .chip[data-char-id]",editChar],
  ["#vault-list .vault-chip",editVault],
  ["#preset-slots .slot-btn",editPreset],
  ["#sequence-tabs button",editCut]
];
const match=t=>{for(const [s,f] of LP){const el=t.closest&&t.closest(s);if(el)return [el,f];}return null;};
let lp=null,suppress=0;
document.addEventListener("pointerdown",e=>{
  if(e.button)return;const m=match(e.target);if(!m)return;
  if(e.target.closest("input,textarea,.rd-more,.rd-addslot,.vault-del,.rd-info,.rd210-photo-controls,.rd-av"))return;
  lp={x:e.clientX,y:e.clientY,t:setTimeout(()=>{const [el,f]=m;lp=null;f(el);suppress=Date.now();},500)};
},{passive:true});
const cancel=()=>{if(lp){clearTimeout(lp.t);lp=null;}};
document.addEventListener("pointermove",e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10)cancel();},{passive:true});
document.addEventListener("pointerup",cancel,{passive:true});document.addEventListener("pointercancel",cancel,{passive:true});
document.addEventListener("click",e=>{if(e.isTrusted&&suppress&&Date.now()-suppress<900&&match(e.target)){suppress=0;e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener("contextmenu",e=>{const m=match(e.target);if(!m)return;e.preventDefault();m[1](m[0]);});

/* ---------- ⋯ 버튼 / + 칩 / ⓘ (관찰자에서 호출, 변화 없으면 DOM 건드리지 않음) ---------- */
function moreBtn(label,fn){const b=mk("span","rd-more",label==="그림체 편집·삭제"?"화풍 관리 · 편집/삭제":"⋯",{role:"button",tabindex:"0","aria-label":label});b.addEventListener("click",e=>{e.stopPropagation();fn();});b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();}});return b;}
function placeMore(box,activeSel,label,fn){
  if(!box)return;const a=box.querySelector(activeSel);const ex=box.querySelectorAll(".rd-more");
  if(a&&ex.length===1&&a.nextElementSibling===ex[0])return;
  ex.forEach(n=>n.remove());if(a)a.after(moreBtn(label,()=>fn(a)));
}
function ensureTail(box,cls,txt,label,fn,beforeSel){
  if(!box)return;let t=box.querySelector(":scope>."+cls);
  if(!t){t=mk("span",cls+" rd-plus",txt,{role:"button",tabindex:"0","aria-label":label});t.addEventListener("click",fn);t.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();}});}
  if(box.lastElementChild!==t)box.append(t);
}
let tipN=0; /* Math.random 은 쓰지 않음 (카오스 난수열 동일 유지) */
function infoize(){
  document.querySelectorAll(".rd-hint:not([data-rdi]), label .sub-label:not([data-rdi]), summary .sub-label:not([data-rdi])").forEach(h=>{
    const txt=(h.textContent||"").trim();
    if(h.classList.contains("sub-label")&&!/^\(.*\)$/.test(txt))return;
    h.dataset.rdi="1";h.classList.add("rd-hint","rd-tip");h.id=h.id||("rd-tip-"+(++tipN));
    const i=mk("button","rd-info","ⓘ",{type:"button","aria-label":"설명 보기","aria-expanded":"false","aria-controls":h.id});
    h.before(i);
  });
}
document.addEventListener("click",e=>{const i=e.target.closest(".rd-info");if(!i)return;e.preventDefault();e.stopPropagation();const h=$(i.getAttribute("aria-controls"));if(!h)return;const o=!h.classList.contains("open");h.classList.toggle("open",o);i.setAttribute("aria-expanded",String(o));},true);
function decorate(){
  $("group-style")?.querySelectorAll(":scope>.rd-more").forEach(n=>n.remove());
  $("group-char")?.querySelectorAll(":scope>.rd-more").forEach(n=>n.remove());
  ensureTail($("group-char"),"rd-char-add","＋ 캐릭터","새 캐릭터 만들기",newChar);
  placeMore($("preset-slots"),".slot-btn.on","장면 슬롯 편집·삭제",editPreset);
  placeMore($("sequence-tabs"),'button[aria-selected="true"]',"컷 편집·삭제",editCut);
  const vf=$("artist-vault-fold");if(!vf||vf.open){ensureTail($("vault-list"),"rd-vault-add","＋ 작가","작가 추가",vaultAdd);
  document.querySelectorAll("#vault-list .vault-chip").forEach(c=>{const r=c.querySelector(".rd-row2");if(r&&!r.querySelector(".rd-more")){r.append(moreBtn((c.dataset.val||"")+" 편집·삭제",()=>editVault(c)));}});}
  const tabs=$("sequence-tabs");if(tabs&&tabs.querySelector("button"))ensureTail(tabs,"rd-seq-add","＋","지금 장면을 컷으로 추가",()=>$("seq-add-cut").click());
  infoize();
}
(window.__rdDecorators=window.__rdDecorators||[]).push(decorate);

/* + 그림체 칩 → 시트 (원본 핸들러가 새 그림체 모드를 만든 뒤) */
document.addEventListener("click",e=>{const c=e.target.closest("#group-style .chip[data-add='1']");if(c)setTimeout(newArt,0);},true); /* 캡처: 원본이 칩을 다시 그리기 전에 감지 */

/* 장면 슬롯 '+' 를 슬롯 줄 끝 칩 모양으로 */
function presetPlus(){const p=document.querySelector('.preset-row button[onclick^="addPresetSlot"]');if(p&&!p.classList.contains("rd-plus")){p.classList.add("rd-plus");p.setAttribute("aria-label","장면 슬롯 추가");}}

/* HTML 저장 전에 시트 닫기 */
function wrapSave(){
  const o=window.downloadSelfHTML;if(typeof o!=="function"||o.__rdSheet)return;
  const w=function(){close(true);return o.apply(this,arguments);};w.__rdSheet=true;for(const k in o)w[k]=o[k];window.downloadSelfHTML=w;
}

function stripFoldArrows(){
  ["history-count","helpless-fold-count"].forEach(id=>{const e=$(id);if(!e)return;const t=e.textContent;if(t&&/▾/.test(t))e.textContent=t.replace(/\s*▾\s*$/,"");});
}
["history-count","helpless-fold-count"].forEach(id=>{const e=$(id);if(!e||e.__rdStrip)return;e.__rdStrip=true;new MutationObserver(stripFoldArrows).observe(e,{characterData:true,childList:true,subtree:true});});
stripFoldArrows();
function init(){
  document.body.classList.add("rd-v24","rd-v25");
  presetPlus();wrapSave();decorate();
  /* 캐릭터 영역에 새 캐릭터 진입점이 없을 때(선택 없음) 대비: 첫 폴더 위에 아무것도 추가하지 않음 — 시트의 [＋ 새 캐릭터] 사용 */
  window.rdUx={editArt,newArt,editChar,newChar,editVault,vaultAdd,editPreset,editCut,decorate};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(init,0));else setTimeout(init,0);
})();
