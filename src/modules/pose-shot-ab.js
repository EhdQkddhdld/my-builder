function waitCooldown(ms,signal){
  return new Promise(resolve=>{
    if(signal?.aborted){resolve();return;}
    const done=()=>{clearTimeout(timer);signal?.removeEventListener("abort",done);resolve();};
    const timer=setTimeout(done,ms);
    signal?.addEventListener("abort",done,{once:true});
  });
}
const poseShotAB=(()=>{
  const titles=["A · 기존","B · 개선"];
  let frame=0;
  function paint(){
    frame=0;
    const go=document.getElementById("rd-nai-go");
    if(go&&!go.disabled){const label="생성";if(go.textContent!==label&&go.textContent==="A/B 비교 생성")go.textContent=label;}
    const dock=document.querySelector("#rd-atelier-dock .atelier-run");
    if(dock){const label="이미지 생성";if(dock.textContent!==label)dock.textContent=label;dock.setAttribute("aria-label",label);}
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function mount(){
    const el=document.createElement("div");
    el.hidden=true;el.dataset.rdEphemeral="";
    return el;
  }
  return {mount,titles,currentPair:()=>null,isEnabled:()=>false,refresh:schedule};
})();
