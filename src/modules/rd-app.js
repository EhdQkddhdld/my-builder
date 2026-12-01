/* v2.6 앱 대응 레이어 (rd-app-js)
   - window.rdHandleBack(): 안드로이드 뒤로가기. 열린 창을 하나 닫거나 이전 스텝으로. 닫을 게 없으면 false(앱 종료).
     우선순위: 갤러리 뷰어 > 갤러리/기록 > NAI 생성 창 > 하단 시트 > ☰ 메뉴 > 펼친 복사바 > 이전 스텝.
   - 앱(WebView) 안에서만(window.AndroidBridge 있을 때): <a download> 저장을 휴대폰 사진첩/다운로드 폴더 저장으로 바꿈,
     클립보드 복사·진동을 네이티브로 보조. 브라우저/file:// 에서는 아무것도 바꾸지 않음.
   - Math.random, innerHTML 사용 안 함. 외부 요청 없음. 멱등(HTML 저장본을 다시 열어도 한 번만 동작). */
(function(){
"use strict";
if(window.__rdApp)return;window.__rdApp=true;
const $=id=>document.getElementById(id);
const STEPS=["step-1","step-2","step-3","step-4"];
const has=c=>document.body.classList.contains(c);
function clickIn(sel){const el=document.querySelector(sel);if(el){el.click();return true;}return false;}

window.rdHandleBack=function(){
  try{
    if(window.rdV28CancelDialog?.())return true;
    if(has("rd-gv-open")){if(!clickIn("#rd-gal-viewer [data-gv-close]")){const v=$("rd-gal-viewer");if(v)v.hidden=true;document.body.classList.remove("rd-gv-open");}return true;}
    if(matchMedia("(max-width:839px)").matches&&window.rdV27ClosePip?.())return true;
    if(has("rd-nai-open")){if(!clickIn("#rd-nai-modal [data-nai-close]")){const m=$("rd-nai-modal");if(m)m.hidden=true;document.body.classList.remove("rd-nai-open");}return true;}
    if(window.rdSheet&&typeof rdSheet.isOpen==="function"&&rdSheet.isOpen()){rdSheet.close();return true;}
    if(has("rd-menu-open")){window.rdV27Menu?.(false);document.body.classList.remove("rd-menu-open");return true;}
    if(has("rd-cb-open")){const c=$("copybar");document.body.classList.remove("rd-cb-open");if(c&&getComputedStyle(c).display!=="none")return true;}
    if(has("rd-gal-open")){if(!clickIn("#rd-gal [data-gal-close]")){const g=$("rd-gal");if(g)g.hidden=true;document.body.classList.remove("rd-gal-open");window.rdV27SyncNav?.();}return true;}
    const i=STEPS.indexOf(document.body.dataset.rdStep||"");
    if(i>0){window.jumpToStep(STEPS[i-1]);return true;}
  }catch(e){try{console.warn("rdHandleBack",e);}catch(_){}}
  return false;
};

const B=window.AndroidBridge;
if(!B||typeof B.saveBase64!=="function")return;

/* blob: URL → Blob 기억 (원본은 1초 뒤 revoke 하므로 클릭 순간 Blob을 확보) */
const blobs=new Map();
const oCreate=URL.createObjectURL.bind(URL),oRevoke=URL.revokeObjectURL.bind(URL);
URL.createObjectURL=function(o){const u=oCreate(o);if(o instanceof Blob)blobs.set(u,o);return u;};
URL.revokeObjectURL=function(u){blobs.delete(u);return oRevoke(u);};

function toast(msg,kind){try{if(window.rdToast)window.rdToast(msg,kind);}catch(_){}}
function mimeOf(name,fallback){
  const n=String(name||"").toLowerCase();
  if(/\.png$/.test(n))return "image/png";if(/\.jpe?g$/.test(n))return "image/jpeg";if(/\.webp$/.test(n))return "image/webp";
  if(/\.json$/.test(n))return "application/json";if(/\.html?$/.test(n))return "text/html";
  return fallback||"application/octet-stream";
}
function blobToB64(blob){
  return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const s=String(r.result||"");res(s.slice(s.indexOf(",")+1));};r.onerror=()=>rej(r.error);r.readAsDataURL(blob);});
}
async function saveViaBridge(href,name,blobHint){
  try{
    let blob=blobHint||null;
    if(!blob&&/^data:/.test(href)){const r=await fetch(href);blob=await r.blob();}
    if(!blob&&/^blob:/.test(href)){const r=await fetch(href);blob=await r.blob();}
    if(!blob)return false;
    const mime=(blob.type&&blob.type.split(";")[0])||mimeOf(name);
    const b64=await blobToB64(blob);
    const ok=B.saveBase64(b64,name||"download",mimeOf(name,mime));
    if(ok===false||ok==="false"){toast("저장하지 못했어요","warn");return true;}
    toast(/^image\//.test(mimeOf(name,mime))?"사진첩(Pictures/MyBuilder)에 저장했어요":"다운로드(Download/MyBuilder)에 저장했어요","ok");
    return true;
  }catch(e){toast("저장하지 못했어요","warn");return true;}
}
function intercept(a){
  if(!a||!a.hasAttribute||!a.hasAttribute("download"))return false;
  const href=a.href||a.getAttribute("href")||"";
  if(!/^(blob|data):/.test(href))return false;
  saveViaBridge(href,a.getAttribute("download")||"download",blobs.get(href));
  return true;
}
const oClick=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){if(intercept(this))return;return oClick.apply(this,arguments);};
document.addEventListener("click",e=>{const a=e.target&&e.target.closest&&e.target.closest("a[download]");if(a&&intercept(a))e.preventDefault();},true);

/* 클립보드: WebView에서 navigator.clipboard가 막히는 경우 네이티브로 */
if(typeof B.copyText==="function"){
  const nav=navigator.clipboard;
  const w=t=>{try{B.copyText(String(t));return Promise.resolve();}catch(e){return Promise.reject(e);}};
  try{if(nav){nav.writeText=w;}else{Object.defineProperty(navigator,"clipboard",{value:{writeText:w},configurable:true});}}catch(_){}
}
/* 진동: 길게 누르기(ux 레이어의 navigator.vibrate) → 네이티브 햅틱 */
if(typeof B.haptic==="function"){try{navigator.vibrate=function(){try{B.haptic();}catch(_){}return true;};}catch(_){}}
/* 공유: 다른 레이어/AI가 쓸 수 있게 노출 */
window.rdShare={
  text:t=>{try{if(typeof B.shareText==="function"){B.shareText(String(t));return true;}}catch(_){}return false;},
  blob:async(blob,name)=>{try{if(typeof B.shareBase64!=="function")return false;const b64=await blobToB64(blob);B.shareBase64(b64,name||"image.png",mimeOf(name,blob.type));return true;}catch(_){return false;}}
};
})();

