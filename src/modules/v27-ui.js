/* v2.7 shell additions. Builder actions are delegated to existing handlers. */
(function(){
"use strict";
if(window.__rdV27)return;window.__rdV27=true;
const $=id=>document.getElementById(id);
const body=document.body;
const node=(tag,id,cls,txt)=>{const n=document.createElement(tag);if(id)n.id=id;if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const btn=(id,txt,cls,fn)=>{const n=node("button",id,cls,txt);n.type="button";n.addEventListener("click",fn);return n;};
const ephemeral=n=>{n.setAttribute("data-nai-ephemeral","");return n;};
const show=()=>body.classList.contains("rd-menu-open");
function menu(on){body.classList.toggle("rd-menu-open",!!on);$("rd-v27-menu")?.setAttribute("aria-expanded",String(!!on));}
function pip(on){const changed=body.classList.contains("rd-v27-pip-open")!==!!on;body.classList.toggle("rd-v27-pip-open",!!on);if(changed)window.rdV28PipMotion?.(!!on);const b=$("rd-v27-preview-expand");if(b){b.textContent=on?"닫기":"확대";b.setAttribute("aria-expanded",String(!!on));}}
window.rdV27ClosePip=()=>{if(!body.classList.contains("rd-v27-pip-open"))return false;pip(false);return true;};
window.rdV27Menu=menu;
function summary(){
 const names=["group-style","group-count","group-char","group-pose-preset","group-shot"].map(id=>{const c=document.querySelector("#"+id+" .chip.active");return c?(c.querySelector(".ko")?.textContent||c.dataset.val||c.textContent||"").trim():"";}).filter(Boolean);
 const ws=window.rdV30Current?.();const value=ws&&ws!=="builder"?({home:"NAI Builder",lab:"NAI 인스펙터",studio:"스튜디오",gallery:"보관함"}[ws]||"NAI Builder"):(ws==="builder"?"빌더":(names.join(" · ")||"선택 없음"));const t=$("rd-v27-summary");if(t&&t.textContent!==value){t.textContent=value;t.title=value;}
 const u=$("rd-v27-undo"),orig=$("btn-undo");if(u&&orig)u.disabled=orig.disabled;
 const cp=$("rd-v27-copy");if(cp)cp.disabled=!copySlots.some(s=>s.name==="메인"&&s.text);
 window.rdNai?.syncPrev();
}
window.rdV30BuilderSummary=summary;
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;summary();});}
function init(){
 body.classList.add("rd-v27");body.classList.remove("rd-menu-open","rd-v27-pip-open","rd-cb-open");
 const bar=ephemeral(node("div","rd-v27-appbar","top-bar"));const label=node("div","rd-v27-summary",null,"선택 없음");label.setAttribute("aria-live","polite");
 const undo=btn("rd-v27-undo","되돌리기","icon-btn",()=>$("btn-undo").click());undo.setAttribute("aria-label","되돌리기");
 const reset=btn("rd-v30-reset","초기화","icon-btn",()=>{if(window.rdV30NewScene)return window.rdV30NewScene();window.resetAllSelections?.();summary();});
 reset.setAttribute("aria-label","장면 초기화");
 const chaos=btn("rd-v27-chaos","카오스","icon-btn",()=>{if(window.rd210PoseBusy?.())return;window.rdV30Route?.("builder");$("btn-chaos").click();});
 const mb=btn("rd-v27-menu","☰","icon-btn",()=>{if(window.rdOpenUnifiedSettings)return window.rdOpenUnifiedSettings(mb);menu(!show());});mb.setAttribute("aria-label","설정");mb.setAttribute("aria-expanded","false");
 bar.append(label,undo,reset,chaos,mb);body.append(bar);
 const scr=ephemeral(node("div","rd-v27-menu-scrim"));scr.addEventListener("click",()=>menu(false));body.append(scr);
 const ps=ephemeral(node("div","rd-v27-pip-scrim"));ps.addEventListener("click",()=>pip(false));body.append(ps);
 const header=document.querySelector("#rd-left header");const extras=ephemeral(node("div","rd-v27-menu-extra"));extras.append(node("b",null,null,"NAI Builder v@@MB_VERSION@@"),node("small",null,null,"코어 v3.67.0"));
 extras.append(btn(null,"완성 프롬프트 보기","m3-btn m3-btn-tonal",()=>{menu(false);if(window.rdShowStudioPrompt)return window.rdShowStudioPrompt();window.rdV30Route?.("builder");window.jumpToStep("step-4");}),btn(null,"새 장면 시작","m3-btn m3-btn-danger",async ()=>{if(window.rdV30NewScene){menu(false);return window.rdV30NewScene();}if(!await rdConfirm({title:"초기화 확인",body:"모든 선택을 초기화할까요? 되돌리기로 복구할 수 있습니다.",confirmText:"초기화",danger:true}))return;menu(false);window.resetAllSelections();summary();}));
 extras.append(btn(null,"도움말 · 패치 노트","m3-btn m3-btn-outlined",()=>{menu(false);const d=document.querySelector(".corner-dock>details");if(d){window.rdSheet?.open("도움말 · 패치 노트",{nodes:[d]});}}));
 header.prepend(extras);
 // Preserve original reset entry and functions but hide duplicate from menu.
 const oldReset=header.querySelector('[onclick="resetAllSelections()"]');if(oldReset)oldReset.classList.add("hidden");
 const right=$("rd-right");const copy=ephemeral(btn("rd-v27-copy","복사","m3-btn m3-btn-filled",async()=>{const text=window.rdNai?.previewCurrentPrompt?.()?.pos;if(!text)return;const ok=await copyTracked(text,[["메인",text]]);if(ok)window.rdToast?.("메인 프롬프트 복사 완료");}));right.append(copy);
 const exp=$("rd-v27-preview-expand");exp.addEventListener("click",e=>{e.stopPropagation();pip(!body.classList.contains("rd-v27-pip-open"));});
 $("rd-v27-preview-stage").addEventListener("click",()=>{if(matchMedia("(max-width:839px)").matches)pip(true);});
 matchMedia("(min-width:840px)").addEventListener("change",()=>window.rdV28Resize?.());
 const main=$("rd-main");new MutationObserver(schedule).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:["class","disabled","aria-pressed"]});
 new MutationObserver(schedule).observe($("btn-undo"),{attributes:true,attributeFilter:["disabled"]});
 new MutationObserver(schedule).observe($("copybar-slots"),{childList:true});
 document.addEventListener("click",schedule);document.addEventListener("change",schedule);document.addEventListener("input",e=>{if(e?.isComposing||e.target?.id==="mb314-hotfix-note")return;schedule();});
 // Phase 2: CSS press feedback replaces the legacy layout-measured ripple.
 // The handle is delegated because the existing sheet is lazily constructed.
 let shDrag=null;document.addEventListener("pointerdown",e=>{if(e.button)return;const handle=e.target.closest?.("#rd-sheet .rd-sh-grip, #rd-sheet .rd-sh-head");if(!handle||e.target.closest?.("button,input,select,textarea,a"))return;const panel=handle.closest(".rd-sh-panel");const back=panel?.parentElement?.querySelector?.(".rd-sh-back");if(!panel)return;shDrag={id:e.pointerId,y:e.clientY,t:performance.now(),panel,back,dy:0};handle.setPointerCapture?.(e.pointerId);panel.style.transition="none";if(back)back.style.transition="none";},{passive:true});
 document.addEventListener("pointermove",e=>{if(!shDrag||e.pointerId!==shDrag.id)return;const d=shDrag;d.dy=Math.max(0,e.clientY-d.y);d.panel.style.translate="0 "+d.dy+"px";if(d.back)d.back.style.opacity=String(Math.max(0.15,1-d.dy/320));},{passive:true});
 function endDrag(e){if(!shDrag||e.pointerId!==shDrag.id)return;const d=shDrag;shDrag=null;const dt=Math.max(1,performance.now()-d.t);const vel=d.dy/dt;const dismiss=e.type!=="pointercancel"&&(d.dy>90||(d.dy>36&&vel>0.45));d.panel.style.transition="";if(d.back)d.back.style.transition="";if(dismiss){if(d.back)d.back.style.opacity="0";window.rdSheet?.close();}else{d.panel.style.translate="";if(d.back)d.back.style.opacity="";}}
 document.addEventListener("pointerup",endDrag);document.addEventListener("pointercancel",endDrag);
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&(show()||body.classList.contains("rd-v27-pip-open"))&&window.rdHandleBack?.())e.preventDefault();});
 summary();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
