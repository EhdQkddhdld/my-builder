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
  const groups={
    G1_MULTI_CONFLICT:"다인원 공간 충돌",G2_SIDE_GAZE:"측면 시선",
    G2_SIDE_GAZE_AND_ANCHOR:"측면 시선·위치",G2_FOOTJOB_DIST:"발 프레이밍",
    G3_ANCHOR:"위치 앵커",G4_AFTER_SEX:"여운 자세"
  };
  let enabled=false,frame=0;
  const panels=[];
  function node(tag,text,cls){
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function button(label,action){
    const el=node("button",label,"rd-nai-btn ghost");
    el.type="button";el.addEventListener("click",action);
    return el;
  }
  function parts({pos,neg,chars},includeCoords=false){
    const rows=[["메인",pos]];
    chars.forEach(({text,uc,cell},i)=>{
      const key=i===0?"여":"남"+i;
      rows.push([key,text],[key+" UC",uc]);
      if(includeCoords){
        const label=cell?"ABCDE"[Math.round((cell.x*10-1)/2)]+Math.round((cell.y*10+1)/2):"AI's choice";
        rows.push([key+" 좌표",label]);
      }
    });
    rows.push(["UC",neg]);
    return new Map(rows);
  }
  function copy(which){
    const pair=currentPair();
    if(!pair)return;
    const data=parts(pair[which.toLowerCase()]);
    const text=[...data].filter(([,value])=>value).map(([key,value])=>"["+key+"]\n"+value).join("\n\n");
    void writeClipboard(text).then(ok=>window.rdToast?.(ok?which+" 복사 완료":"클립보드 복사에 실패했어요.",ok?"ok":"warn"));
  }
  function currentPair(){
    const patch=enabled&&readPoseShotABPatch();
    if(!patch)return null;
    const pair=readPoseShotABPair(patch);
    return pair&&JSON.stringify(pair.a)!==JSON.stringify(pair.b)?pair:null;
  }
  function paint(){
    frame=0;
    const go=document.getElementById("rd-nai-go");
    const manual=document.querySelector('#r25-source button[data-source="manual"][aria-pressed="true"]');
    if(go&&!go.disabled){const label=enabled&&!manual?"A/B 비교 생성":"🎨 생성";if(go.textContent!==label)go.textContent=label;}
    const dock=document.querySelector("#rd-atelier-dock .atelier-run");
    if(dock){const label=enabled?"A/B 비교 생성":"이미지 생성";if(dock.textContent!==label)dock.textContent=label;dock.setAttribute("aria-label",label);}
    for(const {choices} of panels)for(const choice of choices){choice.setAttribute("aria-pressed",String(enabled));const label="A/B 비교 · A 기존 + B 개선 · "+(enabled?"ON":"OFF");if(choice.textContent!==label)choice.textContent=label;}
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function mount(host){
    const root=node("section",undefined,"pose-ab");
    root.id="pose-ab-settings";root.dataset.rdEphemeral="";
    const row=node("div",undefined,"mb-ab-choices");
    row.setAttribute("role","group");row.setAttribute("aria-label","서로 다른 랜덤 시드 A/B 비교 모드");
    const pick=button("A/B 비교 · A 기존 + B 개선 · "+(enabled?"ON":"OFF"),()=>{
      if(window.rdNai?.isBusy?.()||window.rd210PoseBusy?.())return;
      enabled=!enabled;paint();
    });
    pick.setAttribute("aria-pressed",String(enabled));
    pick.setAttribute("aria-label","A 기존과 B 개선 비교 모드 · 서로 다른 랜덤 시드");
    pick.title="A와 B는 서로 다른 랜덤 시드를 사용합니다. 일반 생성의 시드 고정 설정은 유지됩니다.";
    const choices=[pick];
    row.append(...choices);root.append(row);
    const title=host.querySelector(":scope > .section-title");
    if(title)title.after(root);else host.prepend(root);
    panels.push({root,choices});
    schedule();return root;
  }
  function install(){
    const output=document.getElementById("output-blocks");
    const observer=new MutationObserver(schedule);
    observer.observe(output,{childList:true,characterData:true,subtree:true});
    observer.observe(document.body,{attributes:true,attributeFilter:["data-rd-step","data-rd-workspace","data-studio-tab"]});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);
  else install();
  return {mount,titles,currentPair,isEnabled:()=>enabled,refresh:schedule};
})();
