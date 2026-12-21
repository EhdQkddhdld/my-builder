/* Redesign mockup: cosmetic-only helpers. Reads existing DOM, never changes app state except via the app's own #vault-filter control. */
(function(){
  const LABEL2CAT={"클린":"clean","루미너스":"luminous","파스텔":"pastel","글로시":"glossy","무드":"mood","스페셜":"special",
    "clean":"clean","luminous":"luminous","pastel":"pastel","glossy":"glossy","mood":"mood","special":"special",
    "애니":"clean","반실사":"semi","도트":"special","기타":"etc","일반":"gen"};
  function tagVault(){
    const list=document.getElementById("vault-list"); if(!list)return;
    list.querySelectorAll(".vault-chip").forEach(chip=>{
      const pin=chip.querySelector(".vault-pin"); if(!pin)return;
      const cat=LABEL2CAT[(pin.title||"").split(" · ")[0].trim()]||"etc";
      if(chip.dataset.cat!==cat)chip.dataset.cat=cat;
    });
  }
  function tagMixer(){
    const host=document.getElementById("artist-mixer-slots"); if(!host)return;
    host.querySelectorAll(":scope>.gacha-bar").forEach(row=>{
      const sel=row.querySelector("select"); if(!sel)return;
      const opt=sel.selectedOptions[0]; let cat="";
      if(opt&&opt.value){const parts=opt.textContent.split(" · ");cat=LABEL2CAT[(parts[parts.length-1]||"").trim()]||"etc";}
      if(row.dataset.cat!==cat)row.dataset.cat=cat;
    });
  }
  function buildLegend(){
    const filter=document.getElementById("vault-filter");
    if(!filter||document.getElementById("rd-cat-legend"))return;
    const bar=document.createElement("div");bar.id="rd-cat-legend";bar.className="rd-cat-legend";
    bar.setAttribute("data-rd-ephemeral","");
    bar.setAttribute("role","group");bar.setAttribute("aria-label","카테고리 빠른 필터");
    const items=[["","전체",""],["일반","일반","#6aa8ff"],["반실사","반실사","#ff9a62"],["__mine","내 작가","#4fd6a8"]];
    for(const [val,label,color] of items){
      if(val&&![...filter.options].some(o=>o.value===val))continue;
      const b=document.createElement("button");b.type="button";b.className="rd-cat";b.dataset.cat=val;b.textContent=label;if(color)b.style.setProperty("--c",color);
      b.addEventListener("click",()=>{filter.value=val;filter.dispatchEvent(new Event("change",{bubbles:true}));syncLegend();});
      bar.appendChild(b);
    }
    const anchor=filter.closest(".gacha-bar")||filter;
    anchor.parentNode.insertBefore(bar,anchor);
    filter.addEventListener("change",syncLegend);
    syncLegend();
  }
  function syncLegend(){
    const filter=document.getElementById("vault-filter");const bar=document.getElementById("rd-cat-legend");
    if(!filter||!bar)return;
    bar.querySelectorAll(".rd-cat").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.cat===filter.value)));
  }
  function run(){tagVault();tagMixer();buildLegend();syncLegend();}
  function start(){
    run();
    let q=false;
    const ob=new MutationObserver(()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;run();});});
    const targets=["vault-list","artist-mixer-slots","artist-vault-fold","artist-mixer-fold"].map(id=>document.getElementById(id)).filter(Boolean);
    if(targets.length){
      const roots=targets.filter(t=>!targets.some(other=>other!==t&&other.contains(t)));
      for(const t of roots)ob.observe(t,{childList:true,subtree:true});
    }else{
      const main=document.getElementById("rd-main");
      if(main)ob.observe(main,{childList:true,subtree:true});
    }
    document.addEventListener("change",e=>{if(e.target&&e.target.closest&&e.target.closest("#artist-mixer-slots"))tagMixer();},true);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
