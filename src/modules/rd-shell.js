/* v2 app shell: moves existing nodes (IDs/handlers untouched) into a 3-column / tab-bar layout.
   Idempotent: safe when the app's own "HTML 저장" clone (which already contains the shell) is reopened. */
(function(){
  const $=id=>document.getElementById(id);
  const STEPS=["step-1","step-2","step-3","step-4"];
  function el(tag,id,cls,parent){let n=id&&$(id);if(!n){n=document.createElement(tag);if(id)n.id=id;if(cls)n.className=cls;(parent||document.body).appendChild(n);}return n;}
  function build(){
    document.body.classList.add("rd-on");
    const header=document.querySelector("body header")||document.querySelector("header");
    const nav=$("step-nav"), copybar=$("copybar"), hist=$("history-fold"), dock=document.querySelector(".corner-dock");
    let shell=$("rd-shell");
    if(!shell){shell=document.createElement("div");shell.id="rd-shell";(header||$("step-1")).before(shell);}
    const left=el("aside","rd-left","",shell), main=el("main","rd-main","",shell), right=el("aside","rd-right","",shell);
    if(left.nextElementSibling!==main)shell.append(left,main,right);
    if(header&&header.parentElement!==left)left.prepend(header);
    if(nav&&nav.parentElement!==left)(header?header.after(nav):left.append(nav));
    if(dock&&dock.parentElement!==left)left.append(dock);
    STEPS.forEach(id=>{const s=$(id);if(s&&s.parentElement!==main)main.append(s);});
    let head=$("rd-right-head");
    if(!head){head=document.createElement("div");head.id="rd-right-head";head.innerHTML="<b>실시간 프롬프트</b><span>LIVE</span>";right.prepend(head);}
    if(copybar&&copybar.parentElement!==right)head.after(copybar);
    if(hist&&hist.parentElement!==$("step-4"))$("step-4").append(hist);
    const row=header&&header.querySelector(".header-title-row");
    if(row&&!$("rd-menu-btn")){const b=document.createElement("button");b.type="button";b.id="rd-menu-btn";b.setAttribute("aria-label","메뉴 열기");b.setAttribute("aria-expanded","false");b.textContent="☰";row.append(b);}
    document.querySelectorAll("#rd-fab").forEach(n=>n.remove()); /* v2.3: floating 🎲 removed (chaos stays in ☰ menu) */
    if(copybar&&!$("rd-cb-toggle")){const t=document.createElement("button");t.type="button";t.id="rd-cb-toggle";t.setAttribute("aria-expanded","false");t.setAttribute("aria-controls","copybar-text");t.setAttribute("aria-label","프롬프트 미리보기 펼치기");t.innerHTML='<span aria-hidden="true">▴</span>';copybar.append(t);}
    el("div","rd-toasts","",shell).setAttribute("aria-live","polite");
    document.body.classList.remove("rd-menu-open","rd-gal-open","rd-gv-open","rd-nai-open","rd-sheet-open","rd-v27-pip-open","rd-cb-open");
  }
  let current=null;
  function setStep(id,opts){
    if(!STEPS.includes(id))return;
    if(document.body.classList.contains("rd-gal-open"))window.rdNai?.closeGallery();
    const main=$("rd-main"),previous=current;
    if(previous&&previous!==id&&main){window.rdV28RememberStep?.(previous,main.scrollTop);window.rdV28CaptureStep?.(previous);}
    current=id;
    STEPS.forEach(s=>{const n=$(s);if(n)n.classList.toggle("rd-active",s===id);});
    document.body.dataset.rdStep=id;
    syncNav();
    document.body.classList.remove("rd-menu-open");
    window.rdV27Menu?.(false);
    if(main&&previous!==id){main.scrollTop=window.rdV28StepPosition?.(id)||0;window.rdV28Transition?.(previous,id);}
  }
  function syncNav(){
    const lib=document.body.classList.contains("rd-gal-open");
    document.querySelectorAll("#step-nav button").forEach((b,i)=>{
      const on=lib?b.id==="rd-library-tab":i<4&&STEPS[i]===current;
      if(on)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");
    });
  }
  window.rdV27SyncNav=syncNav;
  function toast(msg,kind){
    if(window.rdToast&&window.rdToast!==toast)return window.rdToast(msg,kind);
    const host=$("rd-toasts");if(!host)return;
    if(kind!=="warn")host.querySelectorAll('[data-mb-toast-kind="plain"]').forEach(n=>n.remove());
    const t=document.createElement("div");t.className="rd-toast"+(kind?" "+kind:"");t.textContent=msg;t.setAttribute("data-rd-ephemeral","");if(kind!=="warn")t.dataset.mbToastKind="plain";host.append(t);
    while(host.children.length>3)(host.querySelector('[data-mb-toast-kind="plain"]')||host.firstElementChild).remove();
    setTimeout(()=>{t.classList.add("out");setTimeout(()=>t.remove(),260);},kind==="warn"?1800:1000);
  }
  window.rdToast=toast;
  /* ---- artist cards + mixer decoration ---- */
  const CAT_KO={clean:"클린",luminous:"루미너스",pastel:"파스텔",glossy:"글로시",mood:"무드",special:"스페셜",etc:"기타",gen:"일반",semi:"반실사"};
  function initials(tag){const s=String(tag||"").replace(/^artist:/i,"").replace(/[_()\s-]+/g," ").trim();const w=s.split(" ").filter(Boolean);return ((w[0]||"?")[0]+((w[1]||w[0]||"")[w[1]?0:1]||"")).toUpperCase();}
  function decorateVault(){
    /* v2.4: 저장소가 닫혀 있으면 꾸미지 않음 (초기 DOM ~600노드 절약). 열 때 toggle 이벤트로 처리 */
    const vf=document.getElementById("artist-vault-fold");if(vf&&!vf.open)return;
    document.querySelectorAll("#vault-list .vault-chip").forEach(chip=>{
      if(chip.querySelector(".rd-av"))return;
      const pin=chip.querySelector(".vault-pin"),del=chip.querySelector(".vault-del");if(!pin)return;
      const av=document.createElement("button");av.type="button";av.className="rd-av";av.setAttribute("aria-label",(chip.dataset.val||"")+" 사진 등록 또는 변경");av.addEventListener("click",e=>{e.stopPropagation();window.rdUx?.editVault?.(chip);});rd210PaintThumb(av,chip.dataset.val);
      const meta=document.createElement("span");meta.className="rd-meta";
      const cn=document.createElement("span");cn.className="rd-catname";cn.textContent=CAT_KO[chip.dataset.cat]||"";
      const row2=document.createElement("span");row2.className="rd-row2";
      chip.prepend(av);rd210PaintThumb(av,chip.dataset.val);pin.before(meta);meta.append(pin,row2);
      const add=document.createElement("button");add.type="button";add.className="rd-addslot";add.textContent="연구에 담기";add.setAttribute("aria-label",(chip.dataset.val||"")+" 연구에 담기");
      row2.append(cn,add);if(del)row2.append(del);meta.append(rd210PhotoControls(chip.dataset.val));
    });
    document.querySelectorAll("#vault-list .vault-chip .rd-catname").forEach(cn=>{const c=cn.closest(".vault-chip").dataset.cat;const t=CAT_KO[c]||"";if(cn.textContent!==t)cn.textContent=t;});
  }
  function decorateMixer(){/* Range controls are owned by refreshArtistMixerOptions. */}
  function quickAdd(chip){
    if(!window.rdPaletteWorkflow){toast("화풍 연구를 찾을 수 없어요","warn");return false;}
    return window.rdPaletteWorkflow.addArtist(chip.dataset.val);
  }
  /* v2.1: mobile tab labels as "number badge + label" with word-joiners so '화풍·캐릭터' never splits */
  function tabLabels(){
    const labels=["화풍","체위","환경"],icons=["◈","◇","☀"];
    document.querySelectorAll("#step-nav button").forEach((b,i)=>{
      if(i>=3)return;
      const pill=document.createElement("span");pill.className="nav-pill";pill.setAttribute("aria-hidden","true");pill.textContent=icons[i];
      const lab=document.createElement("span");lab.className="rd-tab-label";lab.textContent=labels[i];
      b.replaceChildren(pill,lab);b.setAttribute("aria-label",labels[i]);
    });
  }
  /* v2.3: trailing "(…)" hints inside headings → own block line (DOM wrap only, text unchanged) */
  function wrapHints(){
    document.querySelectorAll(".row-head>label, .cat-title>span:first-child, .cat-title, .art-fold>summary>span:first-child, .char-folder>summary>span:first-child, .section-title>span:first-child").forEach(h=>{
      for(const n of [...h.childNodes]){
        if(n.nodeType!==3)continue;const v=n.nodeValue;const m=v.match(/^([\s\S]*?\S)\s*(\([^()]{6,}\))\s*$/);if(!m)continue;
        const sp=document.createElement("span");sp.className="rd-hint";sp.textContent=m[2];
        n.nodeValue=m[1]+" ";n.after(sp);
      }
    });
  }
  function bind(){
    const origJump=window.jumpToStep;
    if(typeof origJump==="function"&&!origJump.__rd){
      const wrapped=function(id){if(STEPS.includes(id)){setStep(id);return;}return origJump.apply(this,arguments);};wrapped.__rd=true;window.jumpToStep=wrapped;
    }
    const origSIV=Element.prototype.scrollIntoView;
    if(!origSIV.__rd){
      const s=function(){const sec=this.closest&&this.closest("#rd-main>.section");if(sec&&sec.id!==current&&STEPS.includes(sec.id))setStep(sec.id);return origSIV.apply(this,arguments);};
      s.__rd=true;Element.prototype.scrollIntoView=s;
    }
    document.addEventListener("click",e=>{
      const t=e.target.closest?e.target:null;if(!t)return;
      if(t.closest("#rd-menu-btn")){const o=document.body.classList.toggle("rd-menu-open");$("rd-menu-btn").setAttribute("aria-expanded",String(o));return;}
      if(t.closest("#rd-cb-toggle")||t.closest("#copybar-text")&&!document.body.classList.contains("rd-cb-open")&&window.matchMedia("(max-width:839px)").matches){const o=document.body.classList.toggle("rd-cb-open");const b=$("rd-cb-toggle");if(b){b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"프롬프트 미리보기 접기":"프롬프트 미리보기 펼치기");}return;}
      const add=t.closest(".rd-addslot");if(add){quickAdd(add.closest(".vault-chip"));return;}
      const cp=t.closest(".copy-btn, #copybar-slots .slot-btn");
      if(cp){setTimeout(()=>{if(cp.classList.contains("copied")||cp.classList.contains("done")){const l=(cp.dataset.copyLabel||cp.textContent||"").replace(/[✓✔]/g,"").trim();toast(/복사$/.test(l)?l+" 완료":l+" 복사 완료");};},160);}
    });
    document.addEventListener("change",e=>{if(e.target.closest&&e.target.closest("#artist-mixer-slots"))decorateMixer();});
    let q=false;
    /* v2.4: 관찰 범위를 본문 단계(#rd-main)로 한정 — 복사바/히스토리 갱신은 무시. 추가 데코레이터는 window.__rdDecorators 로 등록 */
    const run=()=>{q=false;decorateVault();decorateMixer();wrapHints();(window.__rdDecorators||[]).forEach(f=>{try{f();}catch(e){console.error(e);}});};
    const mo=new MutationObserver(recs=>{if(q)return;for(const r of recs){const t=r.target;if(t.nodeType===1&&(t.closest&&t.closest("#rd-cb-text,#copybar,#history-list,.rd-toasts")))continue;q=true;requestAnimationFrame(run);return;}});
    mo.observe(document.getElementById("rd-main")||document.body,{childList:true,subtree:true});
    const hd=document.getElementById("rd-left");if(hd)mo.observe(hd,{childList:true,subtree:true});
    window.rdV30ObserveLab=n=>{mo.observe(n,{childList:true,subtree:true});run();};
  }
  build();tabLabels();wrapHints();bind();setStep("step-1");
  {const vf=document.getElementById("artist-vault-fold");if(vf)vf.addEventListener("toggle",()=>{if(vf.open){decorateVault();(window.__rdDecorators||[]).forEach(f=>{try{f();}catch(e){}});}});}
  const late=()=>{["rd-toasts","rd-cb-toggle"].forEach(id=>document.querySelectorAll("#"+id).forEach((n,i)=>{if(i)n.remove();}));document.querySelectorAll("#rd-fab").forEach(n=>n.remove());decorateVault();decorateMixer();wrapHints();};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(late,0));else setTimeout(late,0);
})();

