/* v3.35.0: Android WebView 백그라운드 복귀 시 검은 화면(GPU 프레임 미갱신) 자동 리페인트 복구 */
(function installWebViewResumeRepaint(){
 let timer=0;
 const wake=()=>{
  if(document.hidden)return;
  clearTimeout(timer);
  timer=setTimeout(()=>{
   requestAnimationFrame(()=>{
    const root=document.documentElement;
    if(!root)return;
    root.style.opacity='0.9999';
    void root.offsetHeight;
    requestAnimationFrame(()=>{root.style.opacity='';});
   });
  },60);
 };
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});
 window.addEventListener('pageshow',wake);
 window.addEventListener('focus',wake);
})();

/* v5.16.0: 새 버전 업데이트 감지 알림 바 (startup + visibilitychange + focus + 5m visible poll + manual trigger) */
(()=>{
 const MB_APP_WEB_VER=(document.querySelector('meta[name=rd-version]')?.content||'').trim()||(document.title.match(/v(\d+\.\d+\.\d+)/)?.[1]||'0.0.0');
 const _homeVerEl=document.getElementById('rd-v30-home');if(_homeVerEl&&!_homeVerEl.dataset.mbHomeVer)_homeVerEl.dataset.mbHomeVer='NAI Builder v'+MB_APP_WEB_VER+' · NAI V5 Core';
 const parseVer=v=>String(v||'').trim().replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0);
 const isNewer=(remote,cur)=>{
  const a=parseVer(remote),b=parseVer(cur),len=Math.max(a.length,b.length,3);
  for(let i=0;i<len;i++){
   const x=a[i]||0,y=b[i]||0;
   if(x!==y)return x>y;
  }
  return false;
 };
 let dismissedVer='',lastCheckAt=0,barEl=null;
 const ensureBar=()=>{
  if(barEl&&document.body.contains(barEl))return barEl;
  barEl=document.createElement('div');
  barEl.id='mb515-update-bar';
  barEl.setAttribute('data-rd-ephemeral','');
  barEl.hidden=true;
  barEl.setAttribute('role','status');
  barEl.setAttribute('aria-live','polite');
  const txt=document.createElement('span');
  txt.className='mb515-upd-txt';
  const go=document.createElement('button');
  go.type='button';
  go.className='mb515-upd-go';
  go.textContent='업데이트';
  go.addEventListener('click',()=>{
   const fallbackReload=()=>{
    const v=barEl.dataset.targetVer||MB_APP_WEB_VER;
    try{
     const u=new URL(location.href);
     u.searchParams.set('v',v);
     u.searchParams.set('t',String(Date.now()));
     location.replace(u.toString());
    }catch(_){
     location.reload();
    }
   };
   if(typeof window.AndroidBridge?.forceWebRefresh==='function'){
    go.disabled=true;go.textContent='적용 중…';
    let unloading=false;
    const onUnload=()=>{unloading=true;clearTimeout(fbTimer);};
    window.addEventListener('pagehide',onUnload,{once:true});
    const fbTimer=setTimeout(()=>{
     window.removeEventListener('pagehide',onUnload);
     if(!unloading)fallbackReload();
    },4500);
    setTimeout(()=>{if(go){go.disabled=false;go.textContent='업데이트';}},6000);
    try{window.AndroidBridge.forceWebRefresh();return;}catch(_){clearTimeout(fbTimer);window.removeEventListener('pagehide',onUnload);}
   }
   fallbackReload();
  });
  const cls=document.createElement('button');
  cls.type='button';
  cls.className='mb515-upd-close';
  cls.textContent='닫기';
  cls.setAttribute('aria-label','업데이트 알림 닫기');
  cls.addEventListener('click',()=>{
   dismissedVer=barEl.dataset.targetVer||'';
   barEl.hidden=true;
  });
  barEl.append(txt,go,cls);
  document.body.appendChild(barEl);
  return barEl;
 };
 const checkForUpdate=(force=false,opts={})=>{
  const notifyLatest=Boolean(opts&&opts.notifyLatest);
  const now=Date.now();
  if(!force&&!notifyLatest&&now-lastCheckAt<60000)return Promise.resolve({ok:true,throttled:true});
  lastCheckAt=now;
  if(notifyLatest)dismissedVer='';
  return fetch('./version.json?t='+now,{cache:'no-store'})
   .then(r=>r.ok?r.json():null)
   .then(data=>{
    if(!data||typeof data!=='object'){
     if(notifyLatest)window.rdToast?.('버전 정보를 확인하지 못했어요 (오프라인 또는 로컬 파일)','warn');
     return {ok:false,hasUpdate:false};
    }
    const remote=String(data.web||data.web_version||'').trim();
    if(!remote||!isNewer(remote,MB_APP_WEB_VER)){
     if(notifyLatest)window.rdToast?.('이미 최신 버전 (v'+MB_APP_WEB_VER+')이에요','ok');
     return {ok:true,hasUpdate:false,remote,cur:MB_APP_WEB_VER};
    }
    if(remote===dismissedVer&&!notifyLatest)return {ok:true,hasUpdate:true,dismissed:true,remote,cur:MB_APP_WEB_VER};
    const bar=ensureBar();
    bar.dataset.targetVer=remote;
    const txt=bar.querySelector('.mb515-upd-txt');
    if(txt)txt.textContent='새 버전 v'+remote.replace(/^v/i,'')+' 업데이트';
    bar.hidden=false;
    if(notifyLatest)window.rdToast?.('새 버전 v'+remote.replace(/^v/i,'')+'이 있어요. 상단 업데이트를 눌러 주세요','ok');
    return {ok:true,hasUpdate:true,remote,cur:MB_APP_WEB_VER};
   })
   .catch(()=>{
    if(notifyLatest)window.rdToast?.('업데이트를 확인하지 못했어요. 네트워크를 확인해 주세요','warn');
    return {ok:false,hasUpdate:false};
   });
 };
 window.mb515CheckForUpdate=checkForUpdate;
 const boot=()=>setTimeout(()=>checkForUpdate(true),1200);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
 else boot();
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkForUpdate(false);});
 window.addEventListener('focus',()=>{if(document.visibilityState==='visible')checkForUpdate(false);});
 setInterval(()=>{if(document.visibilityState==='visible')checkForUpdate(false);},300000);
})();
