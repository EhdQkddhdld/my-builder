/* v2.5: 샷/앵글 SVG 아이콘 + 체위 「썸네일 만들기」(Opus 무료 크기, 고정 시드/캐릭터, IDB, 429 재시도 없음) */
(function(){
"use strict";
if(window.__rdThumbs25)return;window.__rdThumbs25=true;
const $=id=>document.getElementById(id);
const SEED=42424242, SIZE="512x768", STEPS=28, TDB="rd-pose-thumbs";
const KEY_LS="rd_nai_key_v1";
const toast=(m,k)=>{try{window.rdToast&&window.rdToast(m,k);}catch(e){}};
const svg=(body)=>'<svg class="rd-shot-ico" viewBox="0 0 96 72" width="48" height="36" aria-hidden="true"><g transform="translate(24 12) scale(1.3333)">'+body+"</g></svg>";
const person=(x,y,s)=>'<g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">'+
  '<circle cx="'+(x)+'" cy="'+(y-8*s)+'" r="'+(3.2*s)+'"/>'+
  '<path d="M'+(x-5*s)+' '+(y+8*s)+' C'+(x-5*s)+' '+(y-1*s)+' '+(x+5*s)+' '+(y-1*s)+' '+(x+5*s)+' '+(y+8*s)+'"/>'+
  '<path d="M'+(x)+' '+(y-4.5*s)+' L'+(x)+' '+(y+1*s)+'"/>'+
  '</g>';
function iconFor(shot){
  const a=String(shot.angleTag||"").toLowerCase();
  const d=String(shot.distTag||"").toLowerCase();
  const crop=!!shot.isCrop||/crotch|breast|face|ass|thigh/.test(d);
  let cam='<path d="M26 8h3l2 3h3v12H22V11h3z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><circle cx="28.5" cy="16.5" r="2.4" fill="none" stroke="currentColor" stroke-width="1.35"/>';
  let fig=person(14,20,1);
  if(/from behind|from back/.test(a)) fig=person(14,20,1)+'<path d="M8 8 l4 3 -4 3" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>';
  else if(/from side/.test(a)) fig=person(14,20,1)+'<path d="M6 18 h6" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>';
  else if(/from above|directly above|bird/.test(a)) fig='<ellipse cx="14" cy="22" rx="7" ry="4" fill="none" stroke="currentColor" stroke-width="1.35"/>'+'<circle cx="14" cy="20" r="2.4" fill="none" stroke="currentColor" stroke-width="1.35"/>'+'<path d="M14 6 v8" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>';
  else if(/from below|directly below|worm/.test(a)) fig=person(14,16,1.05)+'<path d="M14 30 v-5" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>';
  else if(/\bpov\b/.test(a)) fig='<rect x="6" y="10" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.35"/>'+'<circle cx="14" cy="16" r="3" fill="none" stroke="currentColor" stroke-width="1.35"/>';
  if(crop) fig+='<rect x="8" y="12" width="12" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="1.35" stroke-dasharray="2 2"/>';
  else if(/full body|wide shot/.test(d)) fig=person(14,22,0.85);
  else if(/cowboy|medium shot|medium close-up/.test(d)) fig=person(14,18,1)+'<path d="M8 28 h12" fill="none" stroke="currentColor" stroke-width="1.35"/>';
  else if(/upper body/.test(d)) fig=person(14,16,1)+'<path d="M8 26 h12" fill="none" stroke="currentColor" stroke-width="1.35"/>';
  return svg(fig+cam);
}
function decorateShots(){
  const list=(typeof currentShots!=="undefined"&&Array.isArray(currentShots))?currentShots:[];
  document.querySelectorAll("#group-shot .chip[data-val]").forEach(ch=>{
    if(ch.querySelector(".rd-shot-ico"))return;
    const shot=list.find(s=>s.shotId===ch.dataset.val);if(!shot)return;
    const w=document.createElement("span");w.className="rd-shot-ico";w.setAttribute("data-rd-ephemeral","");w.innerHTML=iconFor(shot);
    ch.prepend(w);
  });
}

/* ---- 체위 썸네일 IDB ---- */
let tdbp=null;const mem=new Map();
function tdb(){if(tdbp)return tdbp;tdbp=new Promise(res=>{try{const r=indexedDB.open(TDB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("thumbs"))r.result.createObjectStore("thumbs",{keyPath:"poseId"});};r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);}catch(e){res(null);}});return tdbp;}
async function thumbGet(id){
  if(mem.has(id))return mem.get(id);
  const d=await tdb();if(!d)return null;
  return new Promise(res=>{try{const q=d.transaction("thumbs").objectStore("thumbs").get(id);q.onsuccess=()=>{const v=q.result||null;if(v)mem.set(id,v);res(v);};q.onerror=()=>res(null);}catch(e){res(null);}});
}
async function thumbPut(rec){mem.set(rec.poseId,rec);if(urls.has(rec.poseId)){try{URL.revokeObjectURL(urls.get(rec.poseId));}catch(_){}urls.delete(rec.poseId);}const d=await tdb();if(!d)return;return new Promise(res=>{const t=d.transaction("thumbs","readwrite");t.objectStore("thumbs").put(rec);t.oncomplete=()=>res(true);t.onerror=()=>res(false);});}
async function thumbAll(){
  const d=await tdb();if(!d)return [...mem.values()];
  return new Promise(res=>{try{const q=d.transaction("thumbs").objectStore("thumbs").getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([]);}catch(e){res([]);}});
}
const urls=new Map();
function releaseThumbUrls(){for(const u of urls.values()){try{URL.revokeObjectURL(u);}catch(_){}}urls.clear();}
window.addEventListener("pagehide",releaseThumbUrls);
function thumbSrc(rec){if(!rec||!rec.blob)return "";if(urls.has(rec.poseId))return urls.get(rec.poseId);const u=URL.createObjectURL(rec.blob);urls.set(rec.poseId,u);return u;}
async function decoratePoses(){
  const chips=[...document.querySelectorAll("#group-pose-preset .chip[data-val]")];
  if(!chips.length)return;
  for(const ch of chips){
    if(ch.querySelector(".rd-pose-th"))continue;
    const rec=await thumbGet(ch.dataset.val);if(!rec)continue;
    const img=document.createElement("img");img.className="rd-pose-th";img.alt="";img.setAttribute("data-rd-ephemeral","");img.src=thumbSrc(rec);
    ch.prepend(img);
  }
}
function ensureBtn(){
  const wrap=$("wrap-pose");if(!wrap||$("rd-thumbs-make"))return;
  const bar=document.createElement("div");bar.className="rd-thumbs-bar";bar.setAttribute("data-rd-ephemeral","");
  const b=document.createElement("button");b.type="button";b.id="rd-thumbs-make";b.className="btn-action";b.textContent="🖼 썸네일 만들기";
  const st=document.createElement("span");st.id="rd-thumbs-status";st.className="rd-thumbs-prog";
  bar.append(b,st);
  const search=wrap.querySelector(".search-row")||wrap.querySelector("#group-pose-preset");
  (search||wrap).after(bar);
  b.addEventListener("click",()=>runBatch());
}

let busy=false,ac=null;
window.rd210PoseBusy=()=>busy;
function getKey(){try{return localStorage.getItem(KEY_LS)||"";}catch(e){return "";}}
function visiblePoses(){return [...document.querySelectorAll("#group-pose-preset .chip[data-val]")].filter(c=>c.offsetParent&&!c.matches(".locked,.dimmed,.hidden,.filtered"));}
function withThumbBatchState(fn){
  // Temporary clicks must not write into the current sequence cut.
  return window.withUndoSuppressed(()=>{
    const previous=isRestoringState;isRestoringState=true;
    try{return fn();}finally{isRestoringState=previous;}
  });
}
async function runBatch(){
  if(busy){ac?.abort();return;}
  if(window.rdNai?.isBusy?.()){toast("다른 그림을 만드는 중이에요","warn");return;}
  const key=getKey();
  if(!key){
    toast("먼저 API 키를 저장해 주세요","warn");
    if(window.rdNai&&typeof rdNai.openModal==="function")rdNai.openModal();
    return;
  }
  if(!window.rdNai||typeof rdNai.buildBody!=="function"){toast("생성 모듈을 찾지 못했어요","warn");return;}
  const chips=visiblePoses();
  if(!chips.length){toast("먼저 체위 목록을 열어 주세요","warn");return;}
  const snap=captureState(),edits=exportManualEdits(),copied=exportCopiedKeys();
  const sequenceSnap=cloneSequenceState(),jumpSnap=sequenceJump,copyKeep=copySlotKeep;
  const prevChar=getActiveSingle("group-char");
  const st=$("rd-thumbs-status"),btn=$("rd-thumbs-make");
  busy=true;ac=new AbortController();const signal=ac.signal;
  if(btn){btn.disabled=false;btn.textContent="만들기 중지";}
  let done=0,skip=0,fail=0,saved=0,fetchedCount=0,limited=false,timedOut=false;
  try{
    if(!prevChar){
      const first=document.querySelector("#group-char .chip[data-char-id]");
      if(first)withThumbBatchState(()=>{if(first.closest("details"))first.closest("details").open=true;first.click();});
    }
    for(const ch of chips){
      if(signal.aborted)break;
      const id=ch.dataset.val,have=await thumbGet(id);
      if(signal.aborted)break;
      if(have){skip++;done++;if(st)st.textContent=done+" / "+chips.length+" (이미 있음)";continue;}
      withThumbBatchState(()=>{
        // Clicking an already selected chip deselects it; keep that pose selected.
        const live=document.querySelectorAll("#group-pose-preset .chip[data-val]");
        const target=[...live].find(c=>c.dataset.val===id);
        if(!target||target.matches(".locked,.dimmed,.hidden,.filtered"))return;
        if(!target.classList.contains("active"))target.click();
        if(typeof generate==="function")generate();
      });
      if(getActiveSingle("group-pose-preset")!==id){fail++;done++;continue;}
      const p=rdNai.readPrompt();
      if(!p?.pos?.trim()){fail++;done++;continue;}
      const o={model:"nai-diffusion-5-full",size:SIZE,steps:STEPS,scale:5,sampler:"k_euler_ancestral",noise:"karras",rescale:0,seed:String(SEED),seedLock:true,_noRefs:true,_noCustomCoords:true};
      const body=rdNai.buildBody(p,o,SEED);
      if(fetchedCount>0){await waitCooldown(1500,signal);if(signal.aborted)break;}
      fetchedCount++;
      if(st)st.textContent=done+" / "+chips.length+" · "+(ch.querySelector(".ko")?.textContent||id);
      let timer;
      try{
        timer=setTimeout(()=>{timedOut=true;ac?.abort();},120000);
        const res=await fetch(rdNai._ENDPOINT||"https://image.novelai.net/ai/generate-image",{
          method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
          body:JSON.stringify(body),signal,credentials:"omit",referrerPolicy:"no-referrer"
        });
        if(res.status===429){limited=true;fail++;done++;toast("요청이 너무 많아요. 자동으로 다시 시도하지 않고 멈췄어요.","warn");break;}
        if(!res.ok){fail++;done++;continue;}
        const buf=await res.arrayBuffer(),img=await rdNai.unzipFirstImage(buf);
        if(signal.aborted)break;
        const blob=new Blob([img.data],{type:"image/png"});
        await thumbPut({poseId:id,blob,seed:SEED,charId:getActiveSingle("group-char"),ts:Date.now()});
        saved++;
      }catch(e){
        if(signal.aborted){if(timedOut){fail++;done++;toast("그림 응답 시간이 지나 중단했어요.","warn");}break;}
        fail++;
      }finally{clearTimeout(timer);}
      done++;
    }
  }finally{
    try{
      withThumbBatchState(()=>{
        sequenceState=cloneSequenceState(sequenceSnap);sequenceJump=jumpSnap;copySlotKeep=copyKeep;
        applyState(snap,{manualEdits:edits,copiedKeys:copied,fromSequenceSwitch:true});
        // applyState may recalculate cut metadata; restore the exact original session.
        sequenceState=sequenceSnap;sequenceJump=jumpSnap;paintSequenceUI();
      });
      await decoratePoses();
    }finally{
      busy=false;ac=null;if(btn){btn.disabled=false;btn.textContent="🖼 썸네일 만들기";}
      if(st)st.textContent=(limited?"요청 제한 · ":timedOut?"시간 초과 · ":signal.aborted?"중지 · ":"완료 ")+saved+"장"+(skip?" · 이미 있음 "+skip:"")+(fail?" · 실패 "+fail:"");
      if(!limited&&!timedOut)toast("체위 썸네일 "+saved+"장 저장",fail?"warn":"ok");
    }
  }
}

function wrapSave(){
  const o=window.downloadSelfHTML;if(typeof o!=="function"||o.__rdThumbs)return;
  const w=function(){
    window.rdV28CancelDialog?.();window.rdV28BeforeSave?.();
    const moved=[];
    document.querySelectorAll("[data-rd-ephemeral]").forEach(n=>{const ph=document.createComment("rd-th");n.parentNode.insertBefore(ph,n);moved.push([n,ph]);n.remove();});
    try{return o.apply(this,arguments);}finally{moved.forEach(([n,ph])=>{if(ph.parentNode)ph.parentNode.insertBefore(n,ph);ph.remove();});}
  };
  w.__rdThumbs=true;for(const k in o)w[k]=o[k];window.downloadSelfHTML=w;
}
function decorate(){decorateShots();decoratePoses();}
(window.__rdDecorators=window.__rdDecorators||[]).push(decorate);
function init(){wrapSave();decorate();
  window.rdThumbs={decorate,runBatch,iconFor,_SEED:SEED,_SIZE:SIZE};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(init,0));else setTimeout(init,0);
})();
