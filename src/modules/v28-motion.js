/* v2.8 generic UI utilities; no prompt, storage, API or random changes */
(function(){
"use strict";
if(window.__rdV28)return;window.__rdV28=true;
const $=id=>document.getElementById(id),body=document.body;
const reduce=()=>window.rdObReduced();
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
const button=(text,cls,fn)=>{const n=make("button",cls,text);n.type="button";n.addEventListener("click",fn);return n;};
const hapticKey="rd_android_haptic_v1";
function readHapticPrefs(){
 let p={};try{const parsed=JSON.parse(localStorage.getItem(hapticKey)||"{}");if(parsed&&typeof parsed==="object"&&!Array.isArray(parsed))p=parsed;}catch(_){}
 let webComp=true;try{webComp=localStorage.getItem("rd_haptic_v1")!=="0";}catch(_){}
 return {touch:p.touch!==false,strength:["weak","normal","strong"].includes(p.strength)?p.strength:"normal",complete:p.complete!==false&&webComp,warn:p.warn!==false};
}
window.rdAndroidHapticPrefs=readHapticPrefs;
window.rdAndroidSaveHapticPrefs=function(p){try{localStorage.setItem(hapticKey,JSON.stringify(p));localStorage.setItem("rd_haptic_v1",p.complete===false?"0":"1");return true}catch(_){return false}};
window.rdHaptic=function(kind){
 try{
  const bridge=window.AndroidBridge,p=readHapticPrefs();
  if(!["tap","step","heavy","copy","success","warn"].includes(kind))return;
  if(kind==="success"?!p.complete:kind==="warn"?!p.warn:!p.touch)return;
  if(bridge){
   if(typeof bridge.hapticKind==="function")bridge.hapticKind(kind,p.strength);
   else if(typeof bridge.haptic==="function")bridge.haptic();
  }else if(kind==="success"){
   navigator.vibrate?.(18);
  }
 }catch(_){}
};
let dialog=null;
function finishDialog(value,immediate=false){
 if(!dialog)return false;const d=dialog;if(d.finished){if(immediate){clearTimeout(d.timer);if(d.cleanup)d.cleanup();else{if(d.root.open)try{d.root.close();}catch(_){}d.root.remove();}}return true;}d.finished=true;
 d.root.querySelectorAll("button").forEach(b=>b.disabled=true);
 const cleanup=()=>{if(dialog===d)dialog=null;if(d.root.open)try{d.root.close();}catch(_){}d.root.remove();for(const [n,inert] of d.inert)n.inert=inert;if(d.focus?.isConnected)d.focus.focus({preventScroll:true});d.resolve(value);};
 // Resolve only after restoring background; this prevents a second action during exit.
 if(immediate||reduce()){cleanup();}else{d.root.classList.add("rd-v28-closing");d.timer=setTimeout(cleanup,125);d.cleanup=cleanup;}
 return true;
}
window.rdV28DialogOpen=()=>!!dialog;
window.rdV28CancelDialog=function(){if(!dialog)return false;if(dialog.finished){clearTimeout(dialog.timer);dialog.cleanup?.();}else finishDialog(false,true);return true;};
window.rdV28AfterDialog=function(fn){setTimeout(()=>{const d=dialog;if(d)d.promise.then(()=>setTimeout(fn,0));else fn();},0);};
function ask(options={},alertOnly=false){
 if(dialog)return Promise.resolve(false);
 const {title=alertOnly?"안내":"확인",body:message="",confirmText="확인",cancelText="취소",okText="확인",danger=false}=options;
 const useNative=typeof HTMLDialogElement==="function"&&typeof HTMLDialogElement.prototype.showModal==="function";
 const root=make(useNative?"dialog":"div");root.id="rd-v28-dialog";root.setAttribute("data-rd-ephemeral","");if(alertOnly)root.setAttribute("role","alertdialog");else if(!useNative)root.setAttribute("role","dialog");if(!useNative)root.setAttribute("aria-modal","true");root.setAttribute("aria-labelledby","rd-v28-dialog-title");root.setAttribute("aria-describedby","rd-v28-dialog-body");
 const panel=make("section","rd-v28-panel"),h=make("h2",null,title),p=make("p",null,message),row=make("div","rd-v28-dialog-actions");h.id="rd-v28-dialog-title";p.id="rd-v28-dialog-body";
 const ok=button(alertOnly?okText:confirmText,"m3-btn "+(danger?"m3-btn-danger":"m3-btn-filled"),()=>finishDialog(true));ok.id="rd-v28-dialog-ok";
 const cancel=alertOnly?null:button(cancelText,"m3-btn m3-btn-outlined",()=>finishDialog(false));if(cancel){cancel.id="rd-v28-dialog-cancel";row.append(cancel);}row.append(ok);panel.append(h,p,row);root.append(panel);
 const focus=document.activeElement;
 let inert=[];
 body.append(root);
 if(useNative){
  try{root.showModal();}catch(_){inert=[...body.children].filter(n=>n!==root&&!['SCRIPT','STYLE'].includes(n.tagName)).map(n=>[n,!!n.inert]);inert.forEach(([n])=>n.inert=true);}
  root.addEventListener("cancel",e=>{e.preventDefault();finishDialog(false,true);});
 }else{
  inert=[...body.children].filter(n=>n!==root&&!['SCRIPT','STYLE'].includes(n.tagName)).map(n=>[n,!!n.inert]);
  inert.forEach(([n])=>n.inert=true);
 }
 let resolve;const promise=new Promise(r=>resolve=r);dialog={root,resolve,promise,inert,focus,finished:false};
 root.addEventListener("click",e=>{if(e.target===root)finishDialog(false);});
 (cancel||ok).focus({preventScroll:true});window.rdHaptic("heavy");return promise;
}
window.rdConfirm=(options)=>ask(options,false);window.rdAlert=(options)=>ask(options,true);
// Capture before older sheet, studio and gallery key listeners.
document.addEventListener("keydown",e=>{if(!dialog)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();finishDialog(false,true);}else if(e.key==="Tab"){e.preventDefault();const items=[...dialog.root.querySelectorAll("button:not(:disabled)")];if(items.length){const i=items.indexOf(document.activeElement);items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus();}}else if(e.key!=="Enter"&&e.key!==" "){e.stopImmediatePropagation();}},true);
// All undo actions expire when a different snapshot is pushed or popped.
let undoAction=null;
window.rdV28UndoChanged=function(){if(undoAction){undoAction.disabled=true;undoAction=null;}};
window.rdV28OfferUndo=function(){};
function promoteToastLayer(host){
 if(!host||typeof host.showPopover!=="function")return;
 try{
  if(host.getAttribute("popover")!=="manual")host.setAttribute("popover","manual");
  if(host.matches(":popover-open"))host.hidePopover();
  host.showPopover();
 }catch(_){}
}
function releaseToastLayer(host){
 if(!host||typeof host.hidePopover!=="function"||host.children.length)return;
 try{if(host.matches(":popover-open"))host.hidePopover();}catch(_){}
}
function showToast(msg,kind,option){
 const host=$("rd-toasts");if(!host)return;
 if(kind==="warn")window.rdHaptic("warn");
 if(!option&&/API 키를 저장|API 키를 다시/.test(String(msg)))option={label:"API 키 설정 열기",action:openKey};
 const transient=kind==="warn"?"":option?(option.undo?"undo":""):"plain";
 if(transient){for(const old of host.querySelectorAll("[data-mb-toast-kind]"))if(old.dataset.mbToastKind==="plain"||transient==="undo")old.remove();}
 const t=make("div","rd-toast"+(kind?" "+kind:""));t.setAttribute("data-rd-ephemeral","");if(transient)t.dataset.mbToastKind=transient;const text=make("span",null,msg);t.append(text);
 let timer;const close=()=>{clearTimeout(timer);t.classList.add("out");setTimeout(()=>{t.remove();releaseToastLayer(host);},reduce()?0:260);};
 if(option?.action){const b=button(option.label||"확인","rd-v28-toast-action",()=>{if(b.disabled)return;b.disabled=true;close();option.action();});if(option.undo){window.rdV28UndoChanged();undoAction=b;}t.append(b);}
 host.append(t);while(host.children.length>3)(host.querySelector('[data-mb-toast-kind="plain"]')||host.querySelector('[data-mb-toast-kind="undo"]')||host.firstElementChild).remove();promoteToastLayer(host);timer=setTimeout(close,transient==="plain"?1000:transient==="undo"?2000:option?6500:2200);
}
function openKey(){window.rdV27ClosePip?.();window.rdV27Menu?.(false);window.rdNai?.openModal();const d=$("rd-nai-settings");if(d){d.open=true;d.scrollIntoView({block:"nearest",behavior:"auto"});}$("rd-nai-key")?.focus({preventScroll:true});}
window.rdV28GenerationError=function(msg,kind){
 const host=$(kind==="preview"?"rd-prev-card":"rd-nai-stage");if(!host)return;
 const key=/401|API 키/.test(msg),rate=/429/.test(msg);if(!key&&!rate){window.rdHaptic("warn");return;}
 const action=key?openKey:()=>{window.rdAlert({title:"요청 제한 (429)",body:"이전 생성이 끝났는지 확인하고 잠시 기다린 뒤 직접 생성 버튼을 눌러 주세요. 자동 재시도는 하지 않습니다."});};
 const b=button(key?"API 키 설정 열기":"제한 안내","m3-btn m3-btn-tonal rd-v28-recovery",e=>{e.stopPropagation();action();});host.append(b);
 window.rdToast?.(key?"API 키를 확인해 주세요.":"요청 제한에 걸렸어요. 자동 재시도하지 않아요.","warn",{label:key?"키 설정":"제한 안내",action});
};
const obPulseTimers=new WeakMap();
function pulse(n){if(!n)return;clearTimeout(obPulseTimers.get(n));n.classList.remove("rd-v28-pulse");if(reduce())return;n.classList.add("rd-v28-pulse");obPulseTimers.set(n,setTimeout(()=>n.classList.remove("rd-v28-pulse"),300));}
let obSuccessTimer=0;
window.rdV28Complete=function(kind){window.rdHaptic("success");pulse($("rd-v27-preview-stage"));if(kind==="studio"){pulse($("rd-nai-stage"));const b=$("rd-nai-go");if(b){clearTimeout(obSuccessTimer);b.setAttribute("data-ob-success","");obSuccessTimer=setTimeout(()=>b.removeAttribute("data-ob-success"),300);}}};
// scroll memory is UI-only, neither exported nor persisted.
const positions=new Map();let exitStep=null,exitTimer=0,stepTimer=0,galTimer=0,pipTimer=0;
window.rdV28RememberStep=(id,top)=>{if(id)positions.set(id,top);};window.rdV28StepPosition=id=>positions.get(id)||0;
function clearExit(){clearTimeout(exitTimer);if(exitStep){exitStep.classList.remove("rd-v28-exit");exitStep.inert=false;for(const k of ["top","left","width","height"])exitStep.style.removeProperty("--rd-v28-exit-"+k);exitStep=null;}}
window.rdV28CaptureStep=function(id){/* No exit snapshot: avoid forced geometry reads. */};
const transitionClasses=["rd-v28-enter-left","rd-v28-enter-right","rd-v28-enter-up","rd-v28-return","rd-v28-dragging"];
window.rdV28Transition=function(from,to){
 clearExit();clearTimeout(stepTimer);document.querySelectorAll("#rd-main>.section").forEach(e=>{e.classList.remove(...transitionClasses);e.style.removeProperty("--rd-v28-dx");});
 const n=$(to);if(!n||from===to||!from||reduce())return;
 const dir=from==="step-4"||to==="step-4"?"rd-v28-enter-up":Number(to.slice(-1))>Number(from.slice(-1))?"rd-v28-enter-left":"rd-v28-enter-right";
 n.classList.add(dir);stepTimer=setTimeout(()=>n.classList.remove(dir),230);
};
window.rdV28RememberGallery=()=>{const g=$("rd-gal-grid");if(g)positions.set("rd-gal-grid",g.scrollTop);};window.rdV28GalleryPosition=()=>positions.get("rd-gal-grid")||0;window.rdV28RestoreGallery=(top=window.rdV28GalleryPosition())=>{const g=$("rd-gal-grid");if(g)g.scrollTop=top;};
window.rdV28GalleryMotion=function(on){const g=$("rd-gal");if(!g)return;clearTimeout(galTimer);g.classList.remove("rd-v28-enter-up","rd-v28-exit");g.inert=!on;if(on){g.hidden=false;if(!reduce()){g.classList.add("rd-v28-enter-up");galTimer=setTimeout(()=>g.classList.remove("rd-v28-enter-up"),230);}}else if(reduce()){g.hidden=true;}else{g.classList.add("rd-v28-exit");galTimer=setTimeout(()=>{g.hidden=true;g.classList.remove("rd-v28-exit");},230);}};
window.rdV28PipMotion=function(on){const n=$("rd-right");if(!n)return;clearTimeout(pipTimer);n.classList.remove("rd-v28-pip-in","rd-v28-pip-out");if(!reduce()&&matchMedia("(max-width:839px)").matches){n.classList.add(on?"rd-v28-pip-in":"rd-v28-pip-out");pipTimer=setTimeout(()=>n.classList.remove("rd-v28-pip-in","rd-v28-pip-out"),270);}};
let drag=null,frame=0,returnTimer=0;
function overlay(){return !!window.rdV302DetailOpen?.()||!!dialog||["rd-gv-open","rd-gal-open","rd-nai-open","rd-sheet-open","rd-menu-open"].some(c=>body.classList.contains(c))||(matchMedia("(max-width:839px)").matches&&body.classList.contains("rd-v27-pip-open"));}
function clearDrag(spring){cancelAnimationFrame(frame);frame=0;if(!drag)return;const n=drag.el;drag=null;clearTimeout(returnTimer);n.classList.remove("rd-v28-dragging");if(spring&&!reduce()){n.classList.add("rd-v28-return");returnTimer=setTimeout(()=>n.classList.remove("rd-v28-return"),230);}n.style.removeProperty("--rd-v28-dx");}
function bindSwipe(main){
 main.addEventListener("touchstart",e=>{clearDrag(false);if(e.touches.length!==1||overlay())return;const t=e.target;if(t.closest("input,textarea,select,button,.chip,summary,a,[contenteditable],[role=button]"))return;for(let n=t;n&&n!==main;n=n.parentElement){if(n.scrollWidth>n.clientWidth+1)return;}const i=["step-1","step-2","step-3"].indexOf(body.dataset.rdStep);if(i<0)return;const p=e.touches[0],el=$("step-"+(i+1));if(!el)return;clearTimeout(returnTimer);el.classList.remove("rd-v28-return");drag={x:p.clientX,y:p.clientY,i,el,locked:false,dx:0};},{passive:true});
 main.addEventListener("touchmove",e=>{if(!drag)return;if(e.touches.length!==1||overlay()){clearDrag(true);return;}const p=e.touches[0],dx=p.clientX-drag.x,dy=p.clientY-drag.y;if(!drag.locked){if(Math.abs(dy)>12&&Math.abs(dx)<=Math.abs(dy)*1.8){clearDrag(false);return;}if(Math.abs(dx)<8||Math.abs(dx)<=Math.abs(dy)*1.8)return;drag.locked=true;drag.el.classList.remove(...transitionClasses);drag.el.classList.add("rd-v28-dragging");}if(e.cancelable)e.preventDefault();const edge=(drag.i===0&&dx>0)||(drag.i===2&&dx<0);drag.dx=edge?Math.sign(dx)*Math.min(48,Math.abs(dx)*.28):dx;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(drag)drag.el.style.setProperty("--rd-v28-dx",drag.dx+"px");});},{passive:false});
 main.addEventListener("touchend",e=>{if(!drag)return;const d=drag,p=e.changedTouches[0];if(!p||overlay()){clearDrag(true);return;}const dx=p.clientX-d.x,dy=p.clientY-d.y,i=d.i+(dx<0?1:-1);const go=Math.abs(dx)>=56&&Math.abs(dx)>Math.abs(dy)*1.8&&i>=0&&i<3;clearDrag(!go);if(go)window.jumpToStep("step-"+(i+1));},{passive:true});main.addEventListener("touchcancel",()=>clearDrag(true),{passive:true});
}
let resizeFrame=0;
window.rdV28Resize=()=>{
 clearDrag(false);clearExit();cancelAnimationFrame(resizeFrame);
 const id=body.dataset.rdStep,main=$("rd-main"),grid=$("rd-gal-grid");
 const stepTop=positions.has(id)?positions.get(id):main?.scrollTop||0;
 const galTop=positions.has("rd-gal-grid")?positions.get("rd-gal-grid"):grid?.scrollTop||0;
 resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(main&&body.dataset.rdStep===id)main.scrollTop=stepTop;if(grid&&body.classList.contains("rd-gal-open"))grid.scrollTop=galTop;});
};
// Image lifecycle including cached data/blob URLs and failure states.
const watched=new WeakSet();
function parentFor(img){return img.closest(".rd-gal-item,#rd-gv-stage,.rd-nai-stage,#rd-prev-card");}
function mark(img,state){img.classList.remove("rd-v28-image-loading","rd-v28-image-ready","rd-v28-image-error");img.classList.add("rd-v28-image-"+state);parentFor(img)?.classList.toggle("rd-v28-skeleton",state==="loading");}
window.rdV28ImagePending=img=>mark(img,"loading");
window.rdV28WatchImage=function(img){if(!img)return;if(!watched.has(img)){watched.add(img);img.addEventListener("load",()=>mark(img,"ready"));img.addEventListener("error",()=>mark(img,"error"));}if(img.getAttribute("src")&&img.complete)mark(img,img.naturalWidth>0?"ready":"error");else mark(img,"loading");};
function observeImages(){const sel=".rd-gal-item img,#rd-gv-img,#rd-nai-stage img,#rd-prev-card img";const scan=n=>{if(n.nodeType!==1)return;if(n.tagName==="IMG"){if(n.matches(sel))window.rdV28WatchImage(n);return;}if(n.childElementCount)n.querySelectorAll(sel).forEach(window.rdV28WatchImage);};scan(body);const ob=new MutationObserver(records=>{for(const r of records){if(r.type==="attributes"){if(r.target.tagName==="IMG"&&r.target.matches(sel))window.rdV28WatchImage(r.target);}else if(r.addedNodes.length){r.addedNodes.forEach(scan);}}});ob.observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]});}
/* v3.29.0 60~120Hz VRR delta-time spring engine & tactile micro-press (ephemeral, zero innerHTML/Math.random) */
const v29Trackers=new WeakMap(),v29ActiveBoxes=new Set();
let v29SyncRaf=0,v29PressedEl=null,v29Ob=null;
function v29PillTarget(box){
 if(!box||!box.isConnected||box.hidden)return null;
 return box.querySelector('button[aria-pressed="true"],button[aria-current="page"]');
}
function v29EnsurePill(box){
 let st=v29Trackers.get(box);
 if(st&&st.pill&&st.pill.isConnected)return st;
 const pill=make("span","rd-v29-pill");
 pill.setAttribute("data-rd-ephemeral","");
 pill.setAttribute("aria-hidden","true");
 if(box.matches(".mb313-stage-nav"))pill.classList.add("rd-v29-pill-line");
 box.classList.add("rd-v29-has-pill");
 box.prepend(pill);
 st={pill,x:0,w:0,vx:0,vw:0,tx:0,tw:0,raf:0,last:0,ready:false};
 v29Trackers.set(box,st);
 v29ActiveBoxes.add(box);
 return st;
}
function v29StopBox(box){
 const st=v29Trackers.get(box);
 if(!st)return;
 if(st.raf){cancelAnimationFrame(st.raf);st.raf=0;}
}
function v29ApplyPill(st,x,w){
 st.pill.style.transform="translate3d("+x.toFixed(2)+"px,0,0)";
 st.pill.style.width=Math.max(0,w).toFixed(2)+"px";
 st.pill.style.opacity=w>0?"1":"0";
}
function v29SyncBox(box,snap){
 if(!box||!box.isConnected){v29ActiveBoxes.delete(box);return;}
 const st=v29EnsurePill(box);
 const btn=v29PillTarget(box);
 const bRect=box.getBoundingClientRect();
 if(!btn||bRect.width<=0||bRect.height<=0){
  v29StopBox(box);st.ready=false;st.pill.style.opacity="0";return;
 }
 const r=btn.getBoundingClientRect();
 if(r.width<=0){v29StopBox(box);st.ready=false;st.pill.style.opacity="0";return;}
 const isLine=st.pill.classList.contains("rd-v29-pill-line");
 const pad=isLine?Math.round(r.width*0.18):0;
 const tx=(r.left-bRect.left-(box.clientLeft||0))+pad;
 const tw=Math.max(8,r.width-pad*2);
 st.tx=tx;st.tw=tw;
 if(snap||reduce()||!st.ready){
  v29StopBox(box);
  st.x=tx;st.w=tw;st.vx=0;st.vw=0;st.ready=true;
  v29ApplyPill(st,tx,tw);
  return;
 }
 if(st.raf)return;
 st.last=performance.now();
 const step=now=>{
  if(!box.isConnected||!st.pill.isConnected){st.raf=0;return;}
  const dt=Math.min(Math.max((now-st.last)/1000,0.001),0.032);
  st.last=now;
  const k=540,c=40;
  const ax=k*(st.tx-st.x)-c*st.vx;
  const aw=k*(st.tw-st.w)-c*st.vw;
  st.vx+=ax*dt;st.x+=st.vx*dt;
  st.vw+=aw*dt;st.w+=st.vw*dt;
  v29ApplyPill(st,st.x,st.w);
  if(Math.abs(st.tx-st.x)<0.25&&Math.abs(st.vx)<0.5&&Math.abs(st.tw-st.w)<0.25&&Math.abs(st.vw)<0.5){
   st.x=st.tx;st.w=st.tw;st.vx=0;st.vw=0;st.raf=0;
   v29ApplyPill(st,st.x,st.w);
   return;
  }
  st.raf=requestAnimationFrame(step);
 };
 st.raf=requestAnimationFrame(step);
}
function v29SyncAllPills(snap){
 const sel="#rd-v27-appbar #r25-tabs,.mb313-stage-nav";
 for(const box of document.querySelectorAll(sel))v29SyncBox(box,!!snap);
 for(const box of [...v29ActiveBoxes]){if(!box.isConnected){v29StopBox(box);v29ActiveBoxes.delete(box);}}
}
let v29PendingSnap=false;
function v29ScheduleSync(snap){
 if(snap)v29PendingSnap=true;
 if(v29SyncRaf)return;
 v29SyncRaf=requestAnimationFrame(()=>{const s=v29PendingSnap;v29SyncRaf=0;v29PendingSnap=false;v29SyncAllPills(s);});
}
window.rdV29SyncPills=()=>v29ScheduleSync(false);
function v29ClearPressed(){
 if(v29PressedEl){v29PressedEl.classList.remove("rd-v29-pressed");v29PressedEl=null;}
}
function v29Teardown(){
 if(v29SyncRaf){cancelAnimationFrame(v29SyncRaf);v29SyncRaf=0;v29PendingSnap=false;}
 v29ClearPressed();
 for(const box of [...v29ActiveBoxes]){
  v29StopBox(box);
  const st=v29Trackers.get(box);
  if(st?.pill?.isConnected)st.pill.remove();
  box.classList.remove("rd-v29-has-pill");
  v29Trackers.delete(box);
 }
 v29ActiveBoxes.clear();
 for(const p of document.querySelectorAll(".rd-v29-pill"))p.remove();
}
function initV29Motion(){
 v29SyncAllPills(true);
 const pressSel=".chip:not(.locked):not(.dimmed),.d32-facet,.flow-refine-cat,.d3-foot button,#r25-tabs button,.mb314-glass-btn,.rd-v30-launch button,.mb313-design-cta,.mb314-side-go,#mb315-batch-go,.mb332-dock-btn,.mb332-qpill,.mb563-chip,.mb510-codex-item,.mb551-next,.mb520-back-btn,#mb332-home-hero,.mb530-cast-slot,.mb572-tab-pill,.mb572-thumb-nav button";
 document.addEventListener("pointerdown",e=>{
  if(reduce()||e.button>0||dialog)return;
  const t=e.target?.closest?.(pressSel);
  if(!t||t.disabled||t.closest("input,textarea,select,[contenteditable]"))return;
  v29ClearPressed();
  v29PressedEl=t;
  t.classList.add("rd-v29-pressed");
 },{passive:true});
 window.addEventListener("pointerup",v29ClearPressed,{passive:true});
 window.addEventListener("pointercancel",v29ClearPressed,{passive:true});
 window.addEventListener("blur",v29ClearPressed,{passive:true});
 window.addEventListener("resize",()=>v29ScheduleSync(true),{passive:true});
 document.addEventListener("click",e=>{
  if(e.target?.closest?.("#r25-tabs,.mb313-stage-nav,.rd-v30-launch,.mb312-poses,.mb312-shot-cards"))v29ScheduleSync(false);
 },{passive:true});
 v29Ob=new MutationObserver(records=>{
  if(v29SyncRaf||reduce())return;
  for(const r of records){
   const t=r.target;
   if(t.classList?.contains("rd-v29-pill"))continue;
   if(r.type==="attributes"){
    if(t===body){v29ScheduleSync(true);return;}
    if((r.attributeName==="aria-pressed"||r.attributeName==="aria-current"||r.attributeName==="hidden")&&(t.parentElement?.id==="r25-tabs"||t.parentElement?.classList?.contains("mb313-stage-nav")||t.id==="r25-tabs"||t.classList?.contains("mb313-stage-nav"))){
     v29ScheduleSync(false);return;
    }
   }else if(r.addedNodes.length){
    for(const n of r.addedNodes){
     if(n.nodeType===1&&!n.classList?.contains("rd-v29-pill")&&(n.id==="r25-tabs"||n.classList?.contains("mb313-stage-nav")||(n.childElementCount>0&&n.querySelector?.(".mb313-stage-nav")))){
      v29ScheduleSync(true);return;
     }
    }
   }
  }
 });
 v29Ob.observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:["aria-pressed","aria-current","hidden","data-rd-workspace","data-studio-tab"]});
}
window.rdV28BeforeSave=function(){clearDrag(false);clearExit();v29Teardown();};
function init(){
 window.rdToast=showToast;
 const main=$("rd-main");if(main){bindSwipe(main);main.addEventListener("scroll",()=>{if(!resizeFrame&&body.dataset.rdStep)positions.set(body.dataset.rdStep,main.scrollTop);},{passive:true});}
 const grid=$("rd-gal-grid");if(grid)grid.addEventListener("scroll",()=>{if(!resizeFrame&&body.classList.contains("rd-gal-open"))positions.set("rd-gal-grid",grid.scrollTop);},{passive:true});
 observeImages();
 initV29Motion();
 document.addEventListener("click",e=>{
 if(!e.isTrusted||dialog||window.rd210PoseBusy?.())return;
 const c=e.target.closest?.(".chip:not(.locked):not(.dimmed):not(.hidden),#rd-v30-nav button,#rd-v30-home .rd-v30-launch button,#step-nav button,#rd-v27-undo,#rd-v30-back,#rd-v30-preview-handle,.rd302-index-card,#rd302-detail-bar button,#rd304-detail-done,.mb332-dock-btn,.mb332-qpill,.mb563-chip,.mb510-codex-item,.mb551-next,.mb520-back-btn,#mb332-home-hero,.mb530-cast-slot,.mb572-tab-pill,.mb572-thumb-nav button");
 if(!c||c.disabled||c.closest("[inert],[hidden],#rd-v28-dialog")||c.getAttribute("aria-disabled")==="true")return;
 if(c.matches("[aria-current=page],[aria-current=step]"))return;
 window.rdHaptic("tap");
},true);
 document.addEventListener("change",e=>{if(e.isTrusted&&!dialog&&!window.rd210PoseBusy?.()&&e.target.matches?.('input[type="range"]:not(:disabled)')&&!e.target.closest('[hidden],[inert]'))window.rdHaptic("step");},true);
 for(const [name,msg] of [["applyChaos","카오스 적용 완료"],["resetAllSelections","전체 초기화 완료"],["clearSectionChips","선택 초기화 완료"],["clearReactionSection","선택 초기화 완료"]]){const old=window[name];if(typeof old!=="function")continue;window[name]=function(){const before=undoStack[undoStack.length-1];const out=old.apply(this,arguments);window.rdV28OfferUndo(msg,before);return out;};}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(init,0));else setTimeout(init,0);
})();
