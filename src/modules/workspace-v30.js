(function(){
'use strict';
const $=id=>document.getElementById(id), B=document.body, spaces=['home','builder','lab','studio','gallery'];
const labels={home:'홈',builder:'빌더',lab:'NAI 인스펙터',studio:'스튜디오',gallery:'갤러리'}, glyph={home:'⌂',builder:'☷',lab:'🔍',studio:'▣',gallery:'▧'};
const SHOW_ARCHIVED_SEQUENCE=false;
window.rd313SequenceArchived=()=>!SHOW_ARCHIVED_SEQUENCE;
const HOTFIXED_SHOTS=window.RD_HOTFIXED_SHOTS=new Set([
 'v312-1v1-mating-press-fh','v312-1v1-mating-press-rh','v312-1v1-mating-press-lh',
 'v312-1v1-standing-sex-rh','v312-1v1-standing-sex-rcaction','v312-1v1-standing-sex-lh',
 'v312-1v1-rev-cowgirl-rh','v312-1v1-rev-cowgirl-fh','v312-1v1-rev-cowgirl-lh',
 'v312-1v1-cowgirl-lh',
 'v312-1v1-missionary-rh','v312-1v1-missionary-lh',
 'v312-1v2-dp-cowgirl-sh','v312-1v1-irrumatio-ph','v312-1v1-wall-fw',
 'v312-1v1-lotus-rh','v312-1v1-lotus-fcface',
 'v312-1v1-spooning-rh','v312-1v1-spooning-scface',
 'v312-1v1-doggy-sh','v312-1v1-anal-rh'
]);
const PREF='rd_v30_prefs_v1', DRAFT='rd_v30_draft_v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const prior=read(PREF)||{};let prefs={startMode:prior.startMode==='last'?'last':'home',restoreDraft:prior.restoreDraft!==false,last:spaces.includes(prior.last)?prior.last:'home'};
if(typeof prior.previewHidden==='boolean')prefs.previewHidden=prior.previewHidden;
if(Number.isFinite(prior.previewY))prefs.previewY=Math.max(0,Math.min(1,prior.previewY));
let current='',ready=false,saving=false,labVisited=false,lastDraft='',draftStatus='';const positions=new Map(),anchors=[];
const busy=()=>!!(window.rdNai?.isBusy?.()||window.rd210PoseBusy?.());
const batch=()=>!!window.rd210PoseBusy?.();
function node(tag,id,cls,text){const n=document.createElement(tag);if(id)n.id=id;if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
function ep(n){n.setAttribute('data-rd-ephemeral','');return n}
function button(text,fn){const n=node('button',null,null,text);n.type='button';n.addEventListener('click',fn);return n}
function hide(n,on){if(!n)return;n.hidden=!!on;n.inert=!!on;}
function move(n,p){if(!n||!p)return;if(!anchors.some(a=>a.n===n))anchors.push({n,p:n.parentNode,next:n.nextSibling,destination:p});p.append(n)}
function restoreNodes(){for(const a of [...anchors].reverse()){a.p.insertBefore(a.n,a.next?.parentNode===a.p?a.next:null);}}
function remount(){for(const {n,destination} of anchors)destination.append(n)}
function pos(){return current==='builder'?$('rd-main'):current==='gallery'?$('rd-gal-grid'):current==='studio'?document.querySelector('.rd-st-body'):$('rd-v30-pane')}
function posKey(){return current==='builder'?'builder:'+B.dataset.rdStep:current}function storePos(){const p=pos();if(current&&p)positions.set(posKey(),p.scrollTop);if(current==='studio')positions.set('studio-form',document.querySelector('.rd-st-form')?.scrollTop||0)}
/* v3.0.2: view-only index/detail and discrete range proxies. */
const detailDefs=[
 ['style',1,'기본 (화풍·인원)',['wrap-style','wrap-count'],['group-style','group-count']],
 ['char',1,'캐릭터',['wrap-char','wrap-skin'],['group-char','group-skin']],
 ['cloth',1,'복장 변경',['wrap-cloth-state','wrap-common-outfit','wrap-outfit-addon'],['group-cloth-state','group-common-outfit']],
 ['appearance',1,'외형',['wrap-body','helpless-fold','male-custom-fold'],['group-body','group-male-quick','group-male-build','group-male-size']],
 ['pose',2,'구도·포즈',()=>[...document.querySelectorAll('#step2-panes > [data-pane=pose] > *,#step2-panes > [data-pane=cam] > *')],['group-scene-phase','group-pose-preset','group-shot','group-overlay','group-lens','group-cine-frame']],
 ['expr',2,'표정·시선',['wrap-react','helpless-fold'],['group-expr-mode','group-gaze']],
 ['action',2,'동작·접촉',['wrap-female-hand','female-hand-limit-notice','wrap-touch-all','wrap-extremity','extremity-limit-notice','wrap-bind','helpless-fold'],['group-tough','group-female-hand','group-extremity','group-bind']],
 ['env',3,'장소',['wrap-env'],['group-place']],
 ['light',3,'조명',()=>[$('group-light').parentElement],['group-light']],
 ['intensity',2,'강도',['wrap-mood-intensity','wrap-fluids','custom-tags-fold'],[]],
 ['advanced',3,'분위기',()=>[$('wrap-mood-recipe'),$('wrap-bg-enrich')],[]]
];
let finalRefresh=null,atelier=null;
const detailMap=new Map(),sourceNodes=new Set(),rangeRows=[];
let detail=null,detailExit=null,previewExit=null,previewDone=false,uiFrame=0;
const reduced=()=>window.rdObReduced();
const motionEase='cubic-bezier(.2,.8,.2,1)';
const ownAnimations=new Set(),motionByNode=new WeakMap();
function animateUI(n,frames,duration=220,easing=motionEase){
 if(!n)return null;motionByNode.get(n)?.cancel();
 if(reduced()||typeof n.animate!=='function')return null;
 const a=n.animate(frames,{duration,easing});motionByNode.set(n,a);ownAnimations.add(a);const clean=()=>{ownAnimations.delete(a);if(motionByNode.get(n)===a)motionByNode.delete(n)};a.finished.then(clean,clean);return a;
}
function animateIn(n,axis='y',amount=12){return animateUI(n,[{transform:`translate${axis.toUpperCase()}(${amount}px)`,opacity:.55},{transform:'none',opacity:1}])}
function setSource(n){if(n){sourceNodes.add(n);n.setAttribute('data-rd302-source','')}}
function detailNodes(def){return typeof def[3]==='function'?def[3]():def[3].map($)}
function markSources(){
 for(const def of detailDefs){const ns=detailNodes(def).filter(Boolean);detailMap.set(def[0],{def,ns});ns.forEach(setSource)}
 const {def,ns}=detailMap.get('pose');
 detailMap.set('shot',{def:['shot',def[1],'샷',def[3],def[4]],ns});
}
function reactionViewOwner(chip){
 const block=chip.closest('.cat-block'),parts=[...$('group-helpless').children];
 if(block===parts[2])return 'appearance';
 return block===parts[0]||FACE_ONLY_TAGS.has(chip.dataset.val)?'expr':'action';
}
function reactionViewLabels(key){return [...$('group-helpless').querySelectorAll('.chip.active')].filter(c=>isShown(c)&&reactionViewOwner(c)===key).map(c=>(c.querySelector('.ko')?.textContent||c.textContent).trim());}
function appliedShotSummary(){const shot=getCurrentShot();
 if(!shot)return '샷 미선택';
 if(shot.cameraCard)return shot.label;
 const badge=$('cam-effective-badge')?.textContent;
 const lens=getActiveSingle('group-lens');
 return [badge||shot.label,lens&&lens!=='none'?chipKo('group-lens'):''].filter(Boolean).join(' · ');
}
function currentSummary(def){
 const [key,,title,,groups]=def;
 if(key==='advanced')return '분위기 레시피 · 배경 보강 '+(bgEnrich?'켜짐':'꺼짐');
 if(key==='intensity')return ['tone','tier','sweat','motion','fluid'].map(k=>($('val-'+k)?.textContent||'').split(' (')[0]).filter(Boolean).join(' · ');
 if(key==='pose'||key==='shot')return [chipKo('group-pose-preset'),appliedShotSummary()].filter(Boolean).join(' · ')||'미선택';
 if(key==='expr'||key==='action')return [...(key==='expr'?[($('val-expr')?.textContent||'').split(' (')[0]]:[]),...groups.flatMap(id=>[...document.querySelectorAll('#'+id+' .chip.active')].filter(isShown).map(c=>(c.querySelector('.ko')?.textContent||c.textContent).trim())),...reactionViewLabels(key)].filter(Boolean).join(' · ')||'미선택';
 if(key==='cloth'){
  const quick=$('cloth-quick-bar')?.querySelector('button[aria-pressed=true]');
  const clothing=quick&&isShown(quick)?quick.textContent.trim():[...$('group-cloth-state').querySelectorAll('.chip.active')].filter(isShown).map(c=>(c.querySelector('.ko')?.textContent||c.textContent).trim()).join(' · ');
  const outfit=chipKo('group-common-outfit');
  return [clothing,outfit].filter(Boolean).join(' · ')||'미선택';
 }
 const names=groups.flatMap(id=>{const all=[...document.querySelectorAll('#'+id+' .chip.active')].filter(isShown);const text=all.slice(0,2).map(c=>(c.querySelector('.ko')?.textContent||c.dataset.val||c.textContent).trim());if(all.length>2)text.push('외 '+(all.length-2)+'개');return text});return [...names,...reactionViewLabels(key)].join(' · ')||'미선택';
}
function refreshIndex(){
 detail?.paint?.();finalRefresh?.();
 for(const row of rangeRows){row.sync();for(const b of row.buttons){const on=b.dataset.val===row.input.value;if(b.classList.contains('active')!==on)b.classList.toggle('active',on);if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));if(b.disabled!==row.input.disabled)b.disabled=row.input.disabled}}
 atelier?.paint();
 const effective=$('rd302-effective');if(effective){const badge=$('cam-effective-badge');const text=badge?.textContent?.trim()||'현재 적용 구도: 미선택';if(effective.textContent!==text)effective.textContent=text;effective.classList.toggle('hidden',!!badge&&!badge.classList.contains('hidden')&&!!badge.textContent.trim());}
}
function queueIndex(){if(!uiFrame)uiFrame=requestAnimationFrame(()=>{uiFrame=0;refreshIndex()})}
function setDetailChrome(on){
 B.classList.toggle('rd302-detail-open',on);hide($('rd-v27-appbar'),current==='home');hide($('rd-v30-nav'),on||current==='home');hide($('step-nav'),on||current!=='builder');
 if(on){window.rdV27ClosePip?.();hide($('rd-v30-preview-handle'),true);hide($('rd-right'),true);hide($('rd-v27-copy'),true)}else syncPreviewPanel();
 atelier?.layout();
}
const AUTO_ADV_KEY='rd_auto_advance_v1';
let savedDesignScroll=0,savedStudioScroll=0,lastAutoSkinChar='';
function isAutoAdvanceOn(){try{return localStorage.getItem(AUTO_ADV_KEY)!=='0';}catch(_){return true;}}
function setAutoAdvanceOn(on){try{localStorage.setItem(AUTO_ADV_KEY,on?'1':'0');}catch(_){}}
const CHOSUNG=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
function toChosung(s){
 let out='';
 for(const ch of String(s||'')){
  const code=ch.charCodeAt(0);
  if(code>=0xAC00&&code<=0xD7A3)out+=CHOSUNG[Math.floor((code-0xAC00)/588)];
  else out+=ch;
 }
 return out;
}
function findMissingDesignStep(){
 if(!getActiveSingle('group-count'))return {key:'style',msg:'먼저 01 기본에서 등장 인원을 선택해 주세요'};
 if(!getActiveSingle('group-char'))return {key:'char',msg:'02 캐릭터에서 캐릭터를 선택해 주세요'};
 return null;
}
function buildSceneSearch(host,page,shotHost){
 host.dataset.mb321Scene=page;
 if(!shotHost)return ()=>{delete host.dataset.mb321Scene;};
 const group=$('wrap-shot');
 if(!group)return ()=>{delete host.dataset.mb321Scene;};
 const p=group.parentNode,next=group.nextSibling;
 shotHost.append(group);
 return ()=>{p.insertBefore(group,next?.parentNode===p?next:null);delete host.dataset.mb321Scene;};
}

function mountSelects(root){
 const entries=new Map();
 function sync(){
  for(const select of root.querySelectorAll('select:not([multiple])')){
   if(!entries.has(select)&&(select.hidden||!select.options.length||!select.getClientRects().length))continue;
   let trigger=entries.get(select);
   if(!trigger){
    trigger=button('',()=>{
     const dialog=node('dialog',null,'d3-picker'),search=node('input'),list=node('div');
     search.type='search';search.placeholder='검색';search.setAttribute('aria-label','선택 항목 검색');
     const caption=select.getAttribute('aria-label')||select.labels?.[0]?.firstChild?.textContent?.trim()||'항목 선택';
     const close=button('취소',()=>dialog.close());
     function paint(){
      list.replaceChildren();
      Array.from(select.options).forEach((option,index)=>{
       if(option.hidden||!option.text.toLowerCase().includes(search.value.trim().toLowerCase()))return;
       const pick=button(option.text,()=>{
        dialog.close();
        if(select.disabled||select.selectedIndex===index)return;
        select.selectedIndex=index;select.dispatchEvent(new Event('change',{bubbles:true}));queueIndex();
       });
       pick.disabled=option.disabled||!!option.closest('optgroup:disabled');pick.setAttribute('aria-pressed',String(option.selected));list.append(pick);
      });
     }
     dialog.append(node('h3',null,null,caption),search,list,close);search.oninput=paint;
     dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true})},{once:true});
     B.append(ep(dialog));paint();dialog.showModal();search.focus();
    });
    trigger.className='d3-select';select.after(ep(trigger));select.classList.add('d3-adapted');entries.set(select,trigger);
   }
   const label=select.selectedOptions[0]?.text||'선택';
   if(trigger.textContent!==label)trigger.textContent=label;
   const disabled=select.disabled||!select.options.length;if(trigger.disabled!==disabled)trigger.disabled=disabled;const hidden=select.hidden||select.classList.contains('hidden');if(trigger.hidden!==hidden)trigger.hidden=hidden;
  }
 }
 let frame=null;
 function queueSync(){
  if(frame!==null)return;
  frame=requestAnimationFrame(()=>{frame=null;sync()});
 }
 sync();
 const observer=new MutationObserver(queueSync);
 observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','selected','class','open','data-d3-inactive']});
 root.addEventListener('change',queueSync);
 return ()=>{
  observer.disconnect();
  if(frame!==null)cancelAnimationFrame(frame);
  root.removeEventListener('change',queueSync);
  document.querySelector('dialog.d3-picker')?.close();
  for(const [select,trigger] of entries){select.classList.remove('d3-adapted');trigger.remove()}
 };
}
function mountMood(d){
 const host=$('wrap-mood-recipe'),choices=$('group-mood-recipe');
 const hero=ep(node('article',null,'d3-mood')),art=node('div',null,'d3-mood-art'),palette=node('div',null,'d3-palette');
 const title=node('h3'),description=node('p'),actions=node('div',null,'d3-mood-actions');
 const apply=button('적용',()=>{if(pending&&pending!==getMatchedMoodRecipeId()){applyMoodRecipe(pending);pending='';paint()}});
 const cancel=button('취소',()=>{pending='';paint()});
 let pending='';
 const thumbs=new Map();
 for(const option of choices.children){
  const recipe=MOOD_RECIPES.find(item=>item.id===option.dataset.val);if(!recipe)continue;
  const thumb=ep(node('span',null,'d3-recipe-thumb'));option.prepend(thumb);thumbs.set(recipe,thumb);
 }
 function paint(){
  for(const [item,thumb] of thumbs){const place=resolveMoodPlace(item).chosenPlace||'';if(thumb.dataset.d3MoodPlace!==place)thumb.dataset.d3MoodPlace=place;}
  const selected=pending||getMatchedMoodRecipeId(),recipe=MOOD_RECIPES.find(item=>item.id===selected);
  const text=recipe?.ko||'분위기 레시피 선택';
  if(title.textContent!==text)title.textContent=text;
  const place=recipe?resolveMoodPlace(recipe).chosenPlace:getActiveSingle('group-place');
  const light=recipe?.lights.find(value=>isLightCompatibleWithPlace(value,place));
  const label=(id,val)=>chipByVal('#'+id+' .chip',val)?.querySelector('.ko')?.textContent||val||'미선택';
  const values=recipe?[
   ['장소', 'group-place',place],['조명','group-light',light],['렌즈','group-lens',recipe.lens],['표정','group-expr-mode',recipe.exprMode]
  ].map(([name,id,to])=>{const from=getActiveSingle(id);return name+' '+(from===(to||'')?label(id,from)+' 유지':label(id,from)+' → '+label(id,to))}):[];
  if(recipe){const current=$('rng-expr').value;values.push('표정 강도 '+current+(current===recipe.exprIdx?'단계 유지':' → '+recipe.exprIdx+'단계'))}
  const desc=recipe?values.join(' · '):'장소 · 조명 · 렌즈 · 표정의 적용 예정 값을 확인해요.';
  if(description.textContent!==desc)description.textContent=desc;
  if(art.dataset.d3MoodPlace!==(place||'')){
   art.dataset.d3MoodPlace=place||'';
   palette.replaceChildren();const bg=getComputedStyle(art).getPropertyValue('--r25-diagram');
   const colors=[...new Set(decodeURIComponent(bg).match(/#[0-9a-fA-F]{6}\b/g)||[])].slice(0,5);
   for(const color of colors){const swatch=node('span');swatch.style.backgroundColor=color;palette.append(swatch)}
  }
  apply.disabled=!pending||pending===getMatchedMoodRecipeId();cancel.disabled=!pending;
  for(const chip of choices.children)chip.classList.toggle('d3-pending',chip.dataset.val===pending);
 }
 function preview(e){const chip=e.target.closest('button[data-val]');if(!chip)return;e.stopImmediatePropagation();pending=chip.dataset.val;paint()}
 choices.addEventListener('click',preview,true);actions.append(cancel,apply);hero.append(art,palette,node('small',null,null,'분위기 레시피'),title,description,actions);choices.before(hero);paint();
 d.paintMood=paint;d.dropMood=()=>{choices.removeEventListener('click',preview,true);for(const thumb of thumbs.values())thumb.remove();for(const chip of choices.children)chip.classList.remove('d3-pending');hero.remove()};
}
function mountPlace(d){
 const chips=[...$('group-place').querySelectorAll('.chip')],filters=node('div',null,'d3-visual');
 const labels={'indoor-win':'창문 있는 실내','indoor':'실내','indoor-nowin':'창문 없는 실내','night-out':'야외 · 야간',outdoor:'야외'};
 const keys=['',...new Set(chips.map(chip=>chip.dataset.env).filter(Boolean))];
 for(const key of keys){
  const pick=button(labels[key]||key||'전체',()=>{
   for(const chip of chips)chip.toggleAttribute('data-d3-place-hide',!!key&&chip.dataset.env!==key);
   for(const b of filters.children)b.setAttribute('aria-pressed',String(b===pick));
  });pick.setAttribute('aria-pressed',String(!key));filters.append(pick);
 }
 d.host.prepend(filters);d.dropPlace=()=>{for(const chip of chips)chip.removeAttribute('data-d3-place-hide')};
}
function mountReactionView(d){
 const fold=$('helpless-fold');
 if(!fold||!d.host.contains(fold))return;
 const heading=fold.querySelector('summary > span:first-child'),count=$('helpless-fold-count'),oldHeading=heading.textContent,oldOpen=fold.open;
 const parts=[...$('group-helpless').querySelectorAll(':scope > .cat-block')];
 const titles={appearance:'피부 상태 · 흔적',expr:'세부 표정 · 시선',action:'세부 신체 반응'};
 const chips=parts.flatMap(block=>[...block.querySelectorAll('.chip')]);
 const badge=ep(node('span',null,'mb-reaction-stage-count'));count.after(badge);
 heading.textContent=titles[d.key];count.setAttribute('data-d3-inactive','');fold.open=false;
 function paint(){
  const mode=d.key;
  for(const chip of chips)chip.toggleAttribute('data-d3-inactive',reactionViewOwner(chip)!==mode);
  for(const block of parts)block.toggleAttribute('data-d3-inactive',![...block.querySelectorAll('.chip')].some(c=>reactionViewOwner(c)===mode&&!c.classList.contains('hidden')));
  const n=chips.filter(c=>reactionViewOwner(c)===mode&&c.classList.contains('active')&&isShown(c)).length;
  const label='세부 '+n+'개';if(badge.textContent!==label)badge.textContent=label;
 }
 d.paintReactionView=paint;paint();
 d.dropReactionView=()=>{badge.remove();for(const n of [...chips,...parts,count])n.removeAttribute('data-d3-inactive');heading.textContent=oldHeading;fold.open=oldOpen;};
}
const detailGroups=[
 ['style','01 기본',['style']],
 ['person','02 인물',['char','cloth','appearance']],
 ['composition','03 장면·연출',['pose','expr','action','intensity','env','light','advanced']]
];
const detailChain=detailGroups.flatMap(g=>g[2]);
const detailCategories=Object.fromEntries(detailGroups.flatMap(([group,,keys])=>keys.map(key=>[key,group])));
const detailItemLabels={style:'기본',char:'캐릭터',cloth:'복장',appearance:'외형',pose:'포즈',shot:'샷',expr:'표정·시선',action:'동작·접촉',intensity:'강도',env:'장소',light:'조명',advanced:'분위기'};
const detailStageMemory=new Map();
const FLOW_CORE_LABELS={style:'01 기본',char:'02 캐릭터',pose:'03 포즈',shot:'04 샷'};
const FLOW_CORE=Object.keys(FLOW_CORE_LABELS);
let lastCoreTab='style',jumpBuilderStep;
function useBuilderSource(){
 const source=$('r25-source')?.querySelector('button[data-source="builder"]');
 if(source&&source.getAttribute('aria-pressed')!=='true')source.click();
 return Boolean(source);
}
function runBuilderGeneration(){
 if(busy())return;
 const miss=findMissingDesignStep();
 if(miss){
  window.rdToast?.(miss.msg,'warn');
  if(current==='builder'&&detail?.unified)jumpDetail(miss.key);
  return;
 }
 go('studio');
 if(useBuilderSource())$('rd-nai-go')?.click();
}
function jumpDetail(key){
 if(!detail||batch()||!detailMap.has(key))return;
 if(detail.unified){
  const stage=detail.stages.get(key);if(!stage)return;
  detail.lockSpy?.(700);
  detail.key=key;lastCoreTab=key;
  for(const [k,b] of detail.links){if(k===key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  stage.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
  return;
 }
 if(detail.key===key)return;
 const {returnIndex,returnLab,returnResult}=detail;
 if(openDetail(key,false,{returnResult})){Object.assign(detail,{returnIndex,returnLab});detail.jump.querySelector('[aria-current=page]')?.focus({preventScroll:true});}
}
function mountCharacterInline(d){
 const list=d.host.querySelector('#group-char'),skin=d.host.querySelector('#wrap-skin');
 if(!list||!skin||!d.host.contains(list)||!d.host.contains(skin))return;
 const selected=node('div',null,'mb-char-selected'),name=node('strong');
 selected.append(node('small',null,null,'현재 선택된 캐릭터'),name);
 let expanded=!getCurrentChar();
 const toggle=button('',()=>{expanded=!expanded;paint()});toggle.className='mb-char-toggle';
 toggle.setAttribute('aria-controls','group-char');
 const hint=ep(node('p',null,'mb-char-hint','칩을 길게 눌러 수정·삭제'));
 list.before(selected,skin,toggle,hint);
 function paint(){
  const char=getCurrentChar();
  if(!char)expanded=true;
  const label=char?.name||chipKo('group-char')||'미선택';
  if(name.textContent!==label)name.textContent=label;
  list.toggleAttribute('data-mb-char-collapsed',!expanded);
  toggle.setAttribute('aria-expanded',String(expanded));
  const text=expanded?'캐릭터 목록 접기':'다른 캐릭터 선택 ▾';
  if(toggle.textContent!==text)toggle.textContent=text;
  toggle.hidden=!char;hint.hidden=!expanded;
 }
 const RECENT_KEY='rd_recent_chars_v1';
 const readRecent=()=>{try{const a=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,5):[];}catch(_){return [];}};
 const pushRecent=id=>{if(!id)return;const next=[id,...readRecent().filter(x=>x!==id)].slice(0,5);try{localStorage.setItem(RECENT_KEY,JSON.stringify(next));}catch(_){}};
 const tools=ep(node('div',null,'flow-char-tools'));
 const recentRow=node('div',null,'flow-recent-row');recentRow.setAttribute('aria-label','최근 선택 캐릭터');
 const charSearchBox=node('div',null,'mb315-search-box');
 const search=node('input',null,'flow-char-search');search.type='search';search.placeholder='캐릭터 이름·초성·영문 검색...';search.setAttribute('aria-label','캐릭터 검색');
 const charClear=button('×',()=>{search.value='';charClear.hidden=true;applySearch();search.focus();});
 charClear.className='mb315-search-clear';charClear.hidden=true;charClear.setAttribute('aria-label','캐릭터 검색어 지우기');
 charSearchBox.append(search,charClear);
 const countNote=node('p','mb315-count-char-note','mb315-count-char-note');countNote.hidden=true;
 tools.append(recentRow,charSearchBox,countNote);
 selected.after(tools);
 let lastRecentSig='';
 function paintRecent(){
  const curId=getActiveSingle('group-char')||'';
  const ids=readRecent();
  const rows=[];
  for(const id of ids){
   const chip=list.querySelector('.chip[data-char-id="'+CSS.escape(id)+'"]:not(.filtered)');
   if(!chip)continue;
   const lbl=(chip.querySelector('.ko')?.textContent||chip.textContent).trim();
   rows.push({id,chip,lbl});
  }
  const sig=JSON.stringify([curId,rows.map(r=>[r.id,r.lbl])]);
  if(sig===lastRecentSig)return;
  lastRecentSig=sig;
  recentRow.replaceChildren();
  for(const r of rows){
   const rb=button(r.lbl,()=>{
    if(batch())return;
    const fresh=list.querySelector('.chip[data-char-id="'+CSS.escape(r.id)+'"]:not(.filtered)')||r.chip;
    fresh.click();
    queueMicrotask(()=>{paintRecent();paint();});
   });
   rb.dataset.recentCharId=r.id;
   rb.setAttribute('aria-pressed',String(curId===r.id));
   recentRow.append(rb);
  }
  recentRow.hidden=!recentRow.childElementCount;
 }
 function applySearch(){
  const q=search.value.trim().toLowerCase();
  const qNoSpace=q.replace(/\s+/g,'');
  charClear.hidden=!q;
  if(q)expanded=true;
  for(const c of list.querySelectorAll('.chip[data-char-id]')){
   const ko=(c.querySelector('.ko')?.textContent||'').trim();
   const en=(c.querySelector('.en')?.textContent||'').trim();
   const raw=(c.textContent+' '+(c.dataset.val||'')+' '+(c.dataset.charId||'')+' '+(c.dataset.alias||'')+' '+en).toLowerCase();
   const cho=toChosung(ko).toLowerCase();
   const hit=!q||raw.includes(q)||raw.replace(/\s+/g,'').includes(qNoSpace)||cho.includes(qNoSpace);
   c.toggleAttribute('data-flow-search-hide',!hit);
  }
  paint();
 }
 search.addEventListener('input',()=>applySearch());
 search.addEventListener('compositionend',applySearch);
 function chosen(e){
  const ch=e.target.closest?.('.chip[data-char-id]:not(.filtered)');
  if(batch()||!ch||e.target.closest?.('.rd-more'))return;
  if(ch.dataset.charId)pushRecent(ch.dataset.charId);
  const syncAfter=()=>{expanded=!getCurrentChar();paintRecent();paint();if(!expanded){if(d.unified){const curCharId=ch.dataset.charId||'';const hasSkins=document.querySelectorAll('#group-skin .chip:not(.hidden)').length>1;if(!hasSkins){if(lastAutoSkinChar!==curCharId){lastAutoSkinChar=curCharId;window.rdToast?.('기본 코스튬 1종으로 자동 확정했어요');}if(isAutoAdvanceOn()){setTimeout(()=>{if(detail===d)jumpDetail('pose');},200);}}else{lastAutoSkinChar='';const st=d.stages?.get('char')||$('mb313-char');if(st)st.scrollIntoView({block:'start',behavior:'smooth'});}}else $('rd-main').scrollTop=0;}};
  syncAfter();
  queueMicrotask(syncAfter);
 }
 list.addEventListener('click',chosen);
 d.paintChar=()=>{paintRecent();paint();};d.openCharList=()=>{expanded=true;paint()};
 d.dropChar=()=>{list.removeEventListener('click',chosen);search.removeEventListener('input',applySearch);for(const c of list.querySelectorAll('[data-flow-search-hide]'))c.removeAttribute('data-flow-search-hide');list.removeAttribute('data-mb-char-collapsed');tools.remove();selected.remove();toggle.remove();hint.remove()};
 paintRecent();paint();
}
function mountStages(d){
 const male=d.key==='appearance'?$('male-custom-fold'):null,oldMaleOpen=male?.open;
 if(male)male.open=false;
 if(['appearance','expr','action'].includes(d.key))mountReactionView(d);
 const scene=d.key==='pose'||d.key==='shot';
 const foot=ep(node('footer',null,scene?'d3-foot mb312-shot-footer':'d3-foot'));
 const coreIdx=FLOW_CORE.indexOf(d.key);
 const inCore=coreIdx>=0;
 const chainIndex=detailChain.indexOf(d.key);
 const prevKey=inCore?FLOW_CORE[coreIdx-1]:detailChain[chainIndex-1];
 const nextKey=scene?null:inCore?FLOW_CORE[coreIdx+1]:detailChain[chainIndex+1];
 const main=$('rd-main');
 const isFirstCore=d.key==='style';
 const previous=button(isFirstCore?'홈':'이전',()=>{
  if(batch())return;
  if(isFirstCore){closeDetail(false,false);setSpace('home');return;}
  if(prevKey)jumpDetail(prevKey);
 });
 const hasKey=()=>{try{return Boolean(localStorage.getItem('rd_nai_key_v1'));}catch(_){return false;}};
 const poseCtaText=()=>{
  if(!hasKey())return 'API 키 등록 후 생성';
  const info=window.rdNai?.getAutoSizeInfo?.();
  return info?.label?('이미지 생성 · '+info.label):'이미지 생성';
 };
 const nextLabel=nextKey?'다음 · '+detailItemLabels[nextKey]:poseCtaText();
 const next=button(nextLabel,()=>{
  if(batch())return;
  if(nextKey){jumpDetail(nextKey);return;}
  if(hasKey()){
   if(busy())return;
   document.querySelectorAll('#rd-toasts .rd-toast:not(.warn)').forEach(t=>t.remove());
   runBuilderGeneration();
  }else{
   go('studio');
   useBuilderSource();
  }
 });
 previous.disabled=!isFirstCore&&!prevKey;previous.className='mb-flow-prev';next.className='d3-primary mb-flow-next';
 if(!nextKey){const tip=hasKey()?'현재 선택으로 바로 이미지 생성':'API 키 등록 화면 열기';next.setAttribute('aria-label',tip);next.title=tip;}
 if(d.returnResult){
  const retBtn=button('결과로',()=>{if(!batch()){const fn=d.returnResult;closeDetail(false,false);fn();}});retBtn.className='flow-return-result';
  foot.append(retBtn,previous,next,d.done);
 }else{
  foot.append(previous,next,d.done);
 }
 d.done.hidden=true;B.append(foot);
 d.rememberStage=()=>detailStageMemory.set(d.key,main.scrollTop);
 d.restoreStageScroll=()=>{main.scrollTop=d.key==='char'?0:(detailStageMemory.get(d.key)||0)};
 const structured=d.key==='cloth';
 const summary=node(structured?'div':'p',null,structured?'d3-summary mb321-summary':'d3-summary');
 let summaryValue=summary;
 if(structured){
  const mark=node('span',null,'mb321-summary-mark','✓');mark.setAttribute('aria-hidden','true');
  const copy=node('div',null,'mb321-summary-copy');summaryValue=node('small');
  copy.append(node('strong',null,null,'현재 선택'),summaryValue);summary.append(mark,copy);
 }
 if(scene){summary.className='mb312-applied-shot';summary.setAttribute('aria-live','polite');foot.prepend(summary);}
 else d.host.append(summary);
 function paint(){
  if(male)male.toggleAttribute('data-d3-inactive',!hasMalePartner(getActiveSingle('group-count')));
  if(!nextKey){const lbl=poseCtaText();if(next.textContent!==lbl)next.textContent=lbl;}
  const value=scene&&!getActiveSingle('group-pose-preset')&&!getActiveSingle('group-shot')?'미선택':currentSummary(detailMap.get(d.key).def);
  const label=structured||scene?value:'현재 선택 · '+value;
  if(label!==summaryValue.textContent)summaryValue.textContent=label;
 }
 d.paint=()=>{d.paintChar?.();d.paintReactionView?.();paint();d.paintMood?.()};
 d.showTarget=target=>{
  if(d.key==='char'&&(target===$('group-char')||$('group-char').contains(target)))d.openCharList?.();
  const fold=target?.closest('details');if(fold&&d.host.contains(fold)&&!fold.hasAttribute('data-d3-inactive'))fold.open=true;
  if(d.key==='shot'&&target?.closest('.mb321-extra')){const extra=target.closest('.mb321-extra');extra.removeAttribute('data-mb321-deferred');extra.open=true}
 };
 d.dropStages=()=>{if(male){male.removeAttribute('data-d3-inactive');male.open=oldMaleOpen}d.dropReactionView?.();d.dropChar?.();foot.remove()};
 paint();
}
function openMore(d){
 if(batch()||d.more)return;
 const dialog=ep(node('dialog',null,'d3-picker mb-more-picker'));
 dialog.setAttribute('aria-label','장면 세부 설정');
 const list=node('div');
 const add=(label,action)=>list.append(button(label,()=>{
  if(batch())return;
  dialog.close();
  action();
 }));
 for(const key of detailChain.filter(key=>!FLOW_CORE.includes(key))){
  add(detailItemLabels[key],()=>{
   if(openDetail(key))detail.returnIndex=d.returnIndex||d.returnLab||(()=>openDetail(lastCoreTab));
  });
 }
 add('최종 확인 · 프롬프트',()=>openReview());
 if(SHOW_ARCHIVED_SEQUENCE)add('연속 컷 · 스토리 · 멀티 앵글',()=>openReview('sequence-fold'));
 const close=button('닫기',()=>dialog.close());close.autofocus=true;
 dialog.append(node('h3',null,null,'장면 세부 설정'),list,close);
 dialog.addEventListener('close',()=>{dialog.remove();if(d.more===dialog)d.more=null},{once:true});
 d.more=dialog;B.append(dialog);dialog.tabIndex=-1;dialog.showModal();dialog.focus({preventScroll:true});
}
function finishDetail(){
 if(detail?.returnIndex||detail?.returnLab)closeDetail(true);
 else openDetail(lastCoreTab);
}
function openUnifiedDesign(first='style'){
 if(batch()||current!=='builder')return false;
 if(detail?.unified){jumpDetail(first);return true;}
 if(detail)closeDetail(false,false);
 const main=$('rd-main'),host=ep(node('div','rd-v30-detail','rd302-detail mb313-design')),nav=ep(node('nav',null,'mb-detail-jump mb313-stage-nav'));
 const bar=ep(node('div',null,'rd302-detail-bar')),done=ep(node('button'));
 bar.hidden=true;done.hidden=true;nav.setAttribute('aria-label','설계 단계');
 const stages=new Map(),links=new Map(),moved=[],seen=new Set();
 const take=(n,s)=>{if(!n?.isConnected||seen.has(n))return;seen.add(n);moved.push({n,p:n.parentNode,next:n.nextSibling});s.append(n);};
 const navChecks=new Map(),navSubs=new Map();
 for(const [key,label] of Object.entries({style:'01 기본',char:'02 캐릭터',pose:'03 포즈',shot:'04 샷'})){
  const stage=node('section','mb313-'+key,'mb313-stage');stage.tabIndex=-1;
  if(key!=='style'){
   const h=node('h2',null,null,label),hint=node('span',null,null,' ⓘ');hint.setAttribute('aria-hidden','true');h.append(hint);stage.append(h);
  }
  host.append(stage);
  stages.set(key,stage);
  const b=button('',()=>jumpDetail(key));b.setAttribute('aria-controls',stage.id);b.dataset.stageKey=key;
  const topRow=node('span',null,'mb315-nav-top');
  const lblEl=node('span',null,'mb315-nav-lbl',label);
  const chkEl=node('span',null,'mb315-nav-chk','•');chkEl.setAttribute('aria-hidden','true');chkEl.dataset.state='todo';
  topRow.append(lblEl,chkEl);
  const subEl=node('span',null,'mb315-nav-sub','');
  b.append(topRow,subEl);
  nav.append(b);links.set(key,b);navChecks.set(key,chkEl);navSubs.set(key,subEl);
  if(key!=='shot')for(const n of detailMap.get(key).ns)take(n,stage);
 }
 const coverBar=ep(node('div','mb331-cover-bar','mb331-cover-bar'));
 coverBar.setAttribute('role','group');coverBar.setAttribute('aria-label','현재 선택 요약');
 (stages.get('style')||host).prepend(coverBar);
 const trigger=document.activeElement;
 const d={unified:true,key:'style',top:main.scrollTop,trigger,host,bar,jump:nav,done,moved,step:B.dataset.rdStep,stages,links};detail=d;
 const quickJump=node('div','mb315-quick-jump','mb315-quick-jump');
 const jumpTop=button('↑ 맨 위로',()=>jumpDetail('style'));
 quickJump.append(jumpTop);
 const shotCtaBar=node('div','mb315-shot-cta','mb315-shot-cta');
 const shotCtaInfo=node('span','mb315-shot-cta-info','mb315-shot-cta-info','남은 단계: 인원·캐릭터');
 const cta=button('이 구도로 이미지 생성 →',()=>{if(!busy()&&!batch())runBuilderGeneration();});
 cta.className='mb313-design-cta';
 shotCtaBar.append(shotCtaInfo,cta);
 if(SHOW_ARCHIVED_SEQUENCE)host.append(button('연속 컷 · 스토리 · 멀티 앵글',()=>openReview('sequence-fold')));
 host.append(quickJump,shotCtaBar);main.append(host);B.append(bar,nav,done);
 setDetailChrome(true);d.cleanup=buildSceneSearch(host,'both',stages.get('shot'));
 mountCharacterInline(d);d.releaseSelects=mountSelects(host);
 let spyLockUntil=0,spyRaf=0;
 d.lockSpy=(ms=700)=>{spyLockUntil=Math.max(spyLockUntil,Date.now()+ms);};
 const setActiveNav=(activeKey)=>{
  d.key=activeKey;lastCoreTab=activeKey;
  for(const [k,btn] of links){
   if(k===activeKey)btn.setAttribute('aria-current','page');
   else btn.removeAttribute('aria-current');
  }
 };
 const onScrollSpy=()=>{
  if(Date.now()<spyLockUntil||spyRaf)return;
  spyRaf=requestAnimationFrame(()=>{
   spyRaf=0;
   if(detail!==d||Date.now()<spyLockUntil)return;
   const mainRect=main.getBoundingClientRect();
   const nearBottom=main.scrollTop+main.clientHeight>=main.scrollHeight-24;
   let cur='style';
   if(nearBottom){cur='shot';}
   else{
    for(const k of ['style','char','pose','shot']){
     const st=stages.get(k);
     if(st&&st.getBoundingClientRect().top<=mainRect.top+64)cur=k;
    }
   }
   setActiveNav(cur);
  });
 };
 main.addEventListener('scroll',onScrollSpy,{passive:true});
 const onSkinConfirmCapture=(e)=>{
  if(detail!==d||batch()||busy())return;
  const skinChip=e.target.closest?.('#group-skin .chip.active:not(.locked):not(.dimmed)');
  if(!skinChip)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(isAutoAdvanceOn()){d.lockSpy(700);setTimeout(()=>{if(detail===d)jumpDetail('pose');},140);}
 };
 const onAutoNext=(e)=>{
  if(detail!==d||batch()||busy())return;
  const countChip=e.target.closest?.('#group-count .chip:not(.locked):not(.dimmed)');
  if(countChip){
   const prevChar=getCurrentChar()?.name||chipKo('group-char')||'';
   queueMicrotask(()=>{
    const cntLbl=selection('group-count');
    const keptChar=getCurrentChar()?.name||chipKo('group-char')||'';
    const noteEl=$('mb315-count-char-note');
    if(noteEl&&cntLbl){
     const msg=keptChar?(cntLbl+' 전환 · 기존 캐릭터('+keptChar+') 유지됨'):(cntLbl+' 선택됨 · 캐릭터를 골라 주세요');
     noteEl.textContent=msg;noteEl.hidden=false;
     if(prevChar&&keptChar)window.rdToast?.(msg);
    }
   });
   if(isAutoAdvanceOn()){d.lockSpy(750);setTimeout(()=>{if(detail===d)jumpDetail('char');},240);}
   return;
  }
  const skinChip=e.target.closest?.('#group-skin .chip:not(.locked):not(.dimmed)');
  if(skinChip){if(isAutoAdvanceOn()){d.lockSpy(700);setTimeout(()=>{if(detail===d)jumpDetail('pose');},180);}return;}
 };
 host.addEventListener('click',onSkinConfirmCapture,true);
 host.addEventListener('click',onAutoNext);
 nav.addEventListener('click',()=>{d.lockSpy(700);});
 d.dropStages=()=>{main.removeEventListener('scroll',onScrollSpy);host.removeEventListener('click',onSkinConfirmCapture,true);host.removeEventListener('click',onAutoNext);if(spyRaf)cancelAnimationFrame(spyRaf);d.dropChar?.();};d.paint=()=>d.paintChar?.();
 const side=ep(node('aside','mb314-design-side','mb314-design-side'));
 side.append(node('h2',null,null,'장면 구성'));
 const live=node('p','mb314-scene-live','mb314-scene-live','선택 없음');
 const sideChips=node('div','mb331-side-chips','mb331-side-chips');
 const sideGo=button('바로 이미지 생성',()=>{if(!busy()&&!batch())runBuilderGeneration();});
 sideGo.className='mb314-side-go';
 const promptHead=node('h3',null,'mb331-prompt-head','최종 프롬프트 미리보기');
 const promptPre=node('p','mb331-prompt-preview','mb331-prompt-preview','항목을 고르면 프롬프트가 표시돼요');
 side.append(live,sideChips,sideGo,promptHead,promptPre);host.append(side);
 const paintSummaryChips=(container,items)=>{
  container.replaceChildren();
  for(const it of items){
   const b=button((it.done?'✓ ':'• ')+it.label+': '+(it.val||'미선택'),()=>{d.lockSpy(700);jumpDetail(it.key);});
   b.className='mb331-sum-chip';b.dataset.done=it.done?'true':'false';b.dataset.stageKey=it.key;
   container.append(b);
  }
 };
 const paintLive=()=>{
  const stVal=selection('group-style'), cntVal=selection('group-count'), chVal=selection('group-char'), psVal=chipKo('group-pose-preset'), hasShot=Boolean(getActiveSingle('group-shot')), shVal=hasShot?appliedShotSummary():'';
  const text=[stVal||'그림체 미선택',cntVal||'인원 미선택',chVal||'캐릭터 미선택',psVal||'포즈 미선택',shVal||'샷 미선택'].join(' · ');
  if(live.textContent!==text)live.textContent=text;
  const poseShort=psVal?psVal.split(' (')[0]:'';
  const tabMeta={
   style:{done:Boolean(stVal&&cntVal),sub:cntVal||stVal||''},
   char:{done:Boolean(chVal),sub:chVal||''},
   pose:{done:Boolean(psVal),sub:poseShort},
   shot:{done:hasShot,sub:shVal}
  };
  for(const [k,info] of Object.entries(tabMeta)){
   const btn=links.get(k), chk=navChecks.get(k), sub=navSubs.get(k);
   if(btn)btn.dataset.done=info.done?'true':'false';
   if(chk){chk.hidden=false;chk.textContent=info.done?'✓':'•';chk.dataset.state=info.done?'done':'todo';}
   if(sub)sub.textContent=info.sub;
  }
  const summaryItems=[
   {key:'style',label:'기본',done:Boolean(stVal&&cntVal),val:[stVal,cntVal].filter(Boolean).join(' · ')},
   {key:'char',label:'캐릭터',done:Boolean(chVal),val:chVal},
   {key:'pose',label:'포즈',done:Boolean(psVal),val:poseShort},
   {key:'shot',label:'샷',done:hasShot,val:shVal}
  ];
  paintSummaryChips(sideChips,summaryItems);
  paintSummaryChips(coverBar,summaryItems);
  const preview=window.rdNai?.previewCurrentPrompt?.();
  const mainPrompt=preview?.pos?studioPromptText(preview):'';
  const previewTxt=mainPrompt||'항목을 고르면 프롬프트가 표시돼요';
  if(promptPre.textContent!==previewTxt)promptPre.textContent=previewTxt;
  const readyAll=Boolean(cntVal&&chVal);
  const missing=[!cntVal?'인원':'',!chVal?'캐릭터':''].filter(Boolean);
  shotCtaBar.dataset.ready=readyAll?'true':'false';
  shotCtaInfo.textContent=readyAll?([poseShort,shVal].filter(Boolean).join(' · ')||'바로 생성 가능'):('남은 단계: '+missing.join('·'));
 };
 const basePaint=d.paint;d.paint=()=>{basePaint?.();paintLive();};paintLive();
 refreshIndex();
 if(first==='__restore__'){
  const mappedCore=({undress:'cloth',action:'pose',light:'env',mood:'env',fx:'uc'})[lastCoreTab]||lastCoreTab;
  const restoredKey=detailMap.has(mappedCore)?mappedCore:'style';
  setActiveNav(restoredKey);
 }else{
  try{localStorage.setItem('rd_builder_last_tab_v1',first);}catch(_){}
  jumpDetail(first);
 }
 return true;
}
function openDetail(key,focus=true,opts=null){
 if(key==='count')key='style';
 if(!opts&&FLOW_CORE.includes(key))return openUnifiedDesign(key);
 if(batch()||current!=='builder'||!detailMap.has(key))return false;
 if(detail)closeDetail(false,false);
 const {def,ns}=detailMap.get(key);const step='step-'+def[1];if(B.dataset.rdStep!==step)jumpBuilderStep(step);
 const main=$('rd-main'),trigger=document.activeElement,top=main.scrollTop;
 const host=ep(node('div','rd-v30-detail','rd302-detail'));const bar=ep(node('div','rd302-detail-bar','rd302-detail-bar'));
 const jump=ep(node('nav',null,'mb-detail-jump'));jump.setAttribute('aria-label','현재 분류 세부 항목');
 const isCoreFlow=FLOW_CORE.includes(key);
 if(isCoreFlow){lastCoreTab=key;try{localStorage.setItem('rd_builder_last_tab_v1',key);}catch(_){}}
 const group=detailGroups.find(g=>g[0]===detailCategories[key]);
 if(isCoreFlow){
  jump.classList.add('mb-detail-core');
  for(const k of FLOW_CORE){const b=button(FLOW_CORE_LABELS[k],()=>jumpDetail(k));if(k===key)b.setAttribute('aria-current','page');jump.append(b)}
 }else{
  for(const k of group?.[2]||[key]){const b=button(detailItemLabels[k]||detailMap.get(k).def[2],()=>jumpDetail(k));if(k===key)b.setAttribute('aria-current','page');jump.append(b)}
 }
 const backBtn=button('목록',finishDetail);backBtn.className='mb-flow-back';backBtn.setAttribute('aria-label','편집 화면으로 돌아가기');const title=node('h2',null,null,(group?group[1].slice(3)+' · ':'')+def[2]);const done=button('완료',finishDetail);bar.append(backBtn,title);
 done.id='rd304-detail-done';
 ep(done);
 const moved=ns.filter(n=>n?.isConnected).map(n=>({n,p:n.parentNode,next:n.nextSibling}));
 detail={key,top,trigger,host,bar,jump,done,moved,step,returnResult:opts?.returnResult||null};
 for(const a of moved)host.append(a.n);
 // The advanced controls are inside the intensity wrapper. Keep their own index visibility independent.
 main.append(host);B.append(bar,jump);
 if(key==='char')mountCharacterInline(detail);
 B.append(done);
 if(key==="pose"||key==="shot")detail.cleanup=buildSceneSearch(host,key);
 if(key==="style"||key==="char"){cardThumbs.paint(host).catch(e=>window.rdToast?.(e.message,"warn"));detail.cleanup=cardThumbs.release;}
 setDetailChrome(true);if(key==='env')mountPlace(detail);mountStages(detail);if(key==="advanced")mountMood(detail);
 detail.releaseSelects=mountSelects(host);refreshIndex();detail.restoreStageScroll?.();
 jump.querySelector('[aria-current=page]')?.scrollIntoView({inline:'center',block:'nearest'});
 if(focus){animateIn(host,'x',28);animateIn(bar,'x',16);$('rd-v30-back')?.focus({preventScroll:true});}return true;
}
function closeDetail(animate=false,restoreFocus=true){
 if(!detail)return false;const d=detail;d.rememberStage?.();
 if(detailExit){if(animate)return true;detailExit.cancel();detailExit=null}
 const finish=()=>{
  if(detail!==d)return;
  detailExit=null;
  d.more?.remove();
  for(const hook of ['dropPlace','dropMood','dropStages','releaseSelects','restoreAB','cleanup']){
   try{d[hook]?.()}catch(error){console.error(error)}
  }
  for(const a of [...d.moved].reverse())a.p.insertBefore(a.n,a.next?.parentNode===a.p?a.next:null);
  d.host.remove();d.done.remove();d.bar.remove();d.jump.remove();
  detail=null;setDetailChrome(false);refreshIndex();
  $('rd-main').scrollTop=d.top;window.rdV28RememberStep?.(d.step,d.top);
  if(restoreFocus&&d.returnIndex){d.returnIndex();return}
  if(restoreFocus&&d.returnLab){d.returnLab();return}
  if(restoreFocus&&d.trigger?.isConnected)d.trigger.focus({preventScroll:true});
 };
 finish();return true;
}
window.rdV302DetailOpen=()=>!!detail;
function openReview(id){
 go('builder');window.jumpToStep('step-4');
 if(!id)return;
 const target=$(id);
 if(target.tagName==='DETAILS')target.open=true;
 if(target.classList.contains('hidden')){window.rdToast?.('현재 설정에 표시할 내용이 없습니다.');return}
 requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
function makeIndex(){
 markSources();B.classList.add('rd302');
 for(const chip of $('group-count').querySelectorAll('.chip')){
  const count=chip.dataset.val;chip.setAttribute('role','button');chip.tabIndex=0;
  if(count==='solo'||/^1:[1-5]$/.test(count))chip.dataset.people='●'+'○'.repeat(count==='solo'?0:Number(count.slice(2)));
 }
 const scope=$('closeup-scope-bar');if(scope){const label=ep(node('div',null,'rd302-scope-label','촬영 범위'));scope.prepend(label);const eff=ep(node('p','rd302-effective','rd302-effective'));$('group-shot').after(eff)}
 const fluid=$('group-fluids');if(fluid)fluid.before(ep(node('h3',null,'rd302-field-label','체액 종류 · 부위 (다중 선택)')));
 const fluidLabel=$('rng-fluid')?.parentElement?.querySelector('.slider-header>span:first-child');if(fluidLabel)fluidLabel.textContent='체액 분출량 (3분할)';
 const final=node('section',null,'d3-final'),finalValues=[];
 final.append(node('small',null,null,'BUILDER / 04'),node('h2',null,null,'최종 확인'));
 for(const def of detailDefs){
  const row=button('',()=>{
   const trigger=document.activeElement,top=$('rd-main').scrollTop;
   if(openDetail(def[0]))detail.returnIndex=()=>{
    window.jumpToStep('step-4');$('rd-main').scrollTop=top;trigger?.focus({preventScroll:true});
   };
  });
  const value=node('small');finalValues.push([def,value]);row.append(node('b',null,null,def[2]),value);final.append(row);
 }
 function updateFinal(){for(const [def,value] of finalValues){const text=currentSummary(def);if(value.textContent!==text)value.textContent=text}}
 $('step-4').querySelector('.section-title').after(ep(final));
 const reviewLinks=ep(node('div',null,'d3-links'));
 for(const [text,id] of [['프롬프트 · UC','output-blocks'],['장면 브리핑','out-briefing']])reviewLinks.append(button(text,()=>openReview(id)));
 final.after(reviewLinks);
 const history=ep(button('최근 복사 기록',()=>{window.rdV27Menu?.(false);openReview('history-fold')}));$('rd-v27-menu-extra').append(history);
 const indexFoot=ep(node('footer',null,'d3-index-foot d3-foot'));
 const goStep=delta=>{const i=Number(B.dataset.rdStep.slice(-1));if(i===4&&delta===1)go('studio');else window.jumpToStep('step-'+(i+delta))};
 const prevStep=button('이전',()=>goStep(-1)),nextStep=button('다음 단계',()=>goStep(1));nextStep.className='d3-primary';indexFoot.append(prevStep,nextStep);B.append(indexFoot);
 finalRefresh=()=>{updateFinal();prevStep.disabled=B.dataset.rdStep==='step-1';const label=B.dataset.rdStep==='step-4'?'스튜디오':'다음 단계';if(nextStep.textContent!==label)nextStep.textContent=label};
 const studioLink=ep(button('스튜디오 열기 →',()=>go('studio')));studioLink.className='rd302-index-card';$('step-4').append(studioLink);
 const labels={expr:['꺼짐','1.0','1.0','1.25','1.25','1.5'],tone:['노멀','노멀','노멀','하드 1.25','극하드 1.5'],tier:['1.25','1.25','1.25','1.25'],sweat:['꺼짐','1.0','1.25','1.25','1.25'],motion:['꺼짐','1.0','1.0','1.25'],fluid:['꺼짐','1.0','1.25','1.35','1.5']};
 const sliderStops={
  expr:{vals:[0,1,3,5],ticks:['꺼짐','1.0','1.25','1.5']},
  tone:{vals:[2,3,4],ticks:['노멀','하드 1.25','극하드 1.5']},
  tier:{vals:[5],ticks:['1.25']},
  sweat:{vals:[0,2],ticks:['꺼짐','1.25']},
  motion:{vals:[0,2,3],ticks:['꺼짐','1.0','1.25']},
  fluid:{vals:[0,1,2,4],ticks:['꺼짐','1.0','1.25','1.5']}
 };
 function ratioForValue(val,vals){
  if(val<=vals[0])return 0;
  const last=vals.length-1;
  if(val>=vals[last])return 1;
  for(let i=0;i<last;i++){
   if(val>=vals[i]&&val<=vals[i+1]){
    return (i+(val-vals[i])/(vals[i+1]-vals[i]))/last;
   }
  }
  return 0;
 }
 function stopForRatio(t,vals){
  const idx=Math.round(Math.max(0,Math.min(1,t))*(vals.length-1));
  return vals[idx];
 }
 for(const [key,names] of Object.entries(labels)){
  const input=$('rng-'+key);if(!input)continue;input.tabIndex=-1;input.setAttribute('aria-hidden','true');
  const min=Number(input.min),max=Number(input.max);
  const stopSpec=sliderStops[key]||{vals:[min,Math.round((min+max)/2),max],ticks:['약','보통','강']};
  const stopVals=stopSpec.vals;
  const ticks=ep(node('div',null,'d3-slider-ticks'));
  const tickEls=[];
  for(let i=0;i<stopVals.length;i++){
   const stopVal=stopVals[i];
   const tb=button(stopSpec.ticks[i]||String(stopVal),()=>applyValue(stopVal));
   tb.className='d3-slider-tick';
   tb.dataset.val=String(stopVal);
   tb.setAttribute('aria-pressed','false');
   ticks.append(tb);tickEls.push(tb);
  }
  function applyValue(v){
   const next=String(Math.min(max,Math.max(min,v)));
   if(batch()||input.disabled||input.value===next)return;
   pushUndo();input.value=next;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));paintCopybar();refreshIndex();
  }
  const surface=node('div',null,'d3-slider'),track=node('div',null,'d3-track');
  track.append(node('div',null,'d3-fill'),node('div',null,'d3-thumb'));surface.append(track);
  surface.tabIndex=0;surface.setAttribute('role','slider');surface.setAttribute('aria-label',input.getAttribute('aria-label')||key);
  surface.setAttribute('aria-valuemin',input.min);surface.setAttribute('aria-valuemax',input.max);
  let pointer=null,level=Number(input.value),dragRatio=0;
  function show(value,previewRatio=null){
   level=value;
   const rounded=Math.round(value);
   const ratio=previewRatio!==null?previewRatio:ratioForValue(value,stopVals);
   surface.style.setProperty('--level',(ratio*100)+'%');
   surface.setAttribute('aria-valuenow',String(rounded));
   surface.setAttribute('aria-valuetext',names[rounded-min]||String(rounded));
   const activeStop=stopVals.reduce((best,cur)=>Math.abs(cur-rounded)<Math.abs(best-rounded)?cur:best,stopVals[0]);
   for(const tb of tickEls){
    const on=tb.dataset.val===String(activeStop);
    tb.setAttribute('data-active',String(on));
    tb.setAttribute('aria-pressed',String(on));
   }
  }
  function sync(){
   if(pointer===null)show(Number(input.value));
   surface.setAttribute('aria-disabled',String(input.disabled));
   surface.tabIndex=input.disabled?-1:0;
   for(const tb of tickEls)tb.disabled=input.disabled;
  }
  function drag(e){
   const rect=track.getBoundingClientRect();
   dragRatio=rect.width?Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)):0;
   show(stopForRatio(dragRatio,stopVals),dragRatio);
  }
  surface.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||input.disabled||batch())return;
   pointer=e.pointerId;surface.setPointerCapture(pointer);surface.classList.add('drag');drag(e);
  });
  surface.addEventListener('pointermove',e=>{if(e.pointerId===pointer)drag(e)});
  function end(e){
   if(e.pointerId!==pointer)return;
   pointer=null;surface.classList.remove('drag');
   if(e.type==='pointerup'){drag(e);applyValue(stopForRatio(dragRatio,stopVals))}sync();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,end);
  surface.addEventListener('keydown',e=>{
   if(input.disabled)return;
   const cur=Number(input.value);let v;
   if(e.key==='Home')v=stopVals[0];
   else if(e.key==='End')v=stopVals[stopVals.length-1];
   else if(e.key==='ArrowLeft'||e.key==='ArrowDown'){const prev=stopVals.filter(x=>x<cur);v=prev.length?prev[prev.length-1]:stopVals[0];}
   else if(e.key==='ArrowRight'||e.key==='ArrowUp'){const next=stopVals.filter(x=>x>cur);v=next.length?next[0]:stopVals[stopVals.length-1];}
   if(v===undefined)return;e.preventDefault();applyValue(v);
  });
  input.after(ep(surface),ticks);rangeRows.push({input,buttons:[],sync,labelOf:val=>names[Number(val)-min]||String(val)});
 }
 // Preserve existing jump handler contract via view-only routing before its reveal call.
 const reveal=window.revealSelection;if(typeof reveal==='function')window.revealSelection=function(id,block){const target=$(id),shared=target?.closest('#group-helpless')||target===$('helpless-fold');const rawOwner=shared?(target?.matches('.chip')?reactionViewOwner(target):['expr','action','appearance'].includes(detail?.key)?detail.key:'expr'):null;const owner=rawOwner;const hits=[...detailMap].filter(([k,v])=>owner?k===owner:v.ns.some(n=>n===target||n?.contains(target)));const hit=hits.find(([k])=>k==='appearance'&&target&&$('male-custom-fold')?.contains(target))||hits[0];const key=hit?.[0]==='pose'&&target?.closest('#wrap-shot,#wrap-cam-fx,#wrap-cine-frame')?'shot':hit?.[0];if(key&&current==='builder'&&detail?.key!==key)openDetail(key,false);detail?.showTarget?.(target);return reveal.apply(this,arguments)};
 jumpBuilderStep=window.jumpToStep;
 window.jumpToStep=function(id){
  const key={'step-1':'style','step-2':'pose','step-3':'pose'}[id];
  if(current==='builder'&&key&&detail?.step!==id)return openDetail(key,false);
  if(detail&&id!==detail.step)closeDetail(false,false);
  return jumpBuilderStep.apply(this,arguments);
 };
 const oldComplete=window.rdV28Complete;window.rdV28Complete=function(kind){oldComplete?.apply(this,arguments);if(kind==='preview'&&(previewHidden()||detail||current!=='builder')){previewDone=true;paintPreviewDone(true)}};
 const observer=new MutationObserver(queueIndex);observer.observe($('rd-main'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-pressed','disabled']});document.addEventListener('input',e=>{if(!e?.isComposing&&!isMemoInput(e.target))queueIndex();});for(const ev of ['change','click'])document.addEventListener(ev,queueIndex);refreshIndex();
}

function installSelectionSummary(){
 const defs=detailGroups.map(([key,label,keys])=>[key,label.slice(3),keys]);
 let expanded=false,lastView='';
 function readSelection(){
  // Count each actual, logically available selected option once, even if source roots overlap.
  const owners=new Map();
  for(const d of defs)for(const k of d[2])for(const root of detailMap.get(k)?.ns||[]){
   if(!root?.isConnected)continue;
   for(const chip of root.querySelectorAll('.chip.active[data-val]:not(.rd302-stage)')){
    if(!isShown(chip)||chip.closest('#group-helpless'))continue;
    let depth=0,n=chip;while(n&&n!==root){depth++;n=n.parentElement}
    const prev=owners.get(chip);if(!prev||depth<prev.depth)owners.set(chip,{key:d[0],detailKey:k,depth});
   }
  }
  for(const chip of $('group-helpless').querySelectorAll('.chip.active[data-val]')){if(!isShown(chip))continue;const detailKey=reactionViewOwner(chip),owner=defs.find(d=>d[2].includes(detailKey));if(owner)owners.set(chip,{key:owner[0],detailKey,depth:0});}
  const items=[];
  for(const [chip,owner] of owners){
    if(chip.dataset.val==='active'&&chip.closest('#group-scene-phase')&&!getActiveSingle('group-pose-preset')&&!getActiveSingle('group-shot'))continue;
   const label=(chip.querySelector('.ko')?.textContent||chip.textContent||chip.dataset.val||'').replace(/\s+/g,' ').trim();
   if(label)items.push({...owner,label});
  }
  const settings=[];
  for(const row of rangeRows){
   if(!row.input.isConnected||row.input.disabled||!isShown(row.input))continue;
   const found=defs.flatMap(d=>d[2].map(k=>({key:d[0],detailKey:k,roots:detailMap.get(k)?.ns||[]}))).filter(d=>d.roots.some(r=>r===row.input||r?.contains(row.input)));
   if(!found.length)continue;
   const owner=found.reduce((a,b)=>a.roots.some(r=>b.roots.some(q=>r!==q&&r?.contains(q)))?b:a);
   const id=row.input.id.replace(/^rng-/,'');
   const title=({expr:'표현',tone:'분위기',tier:'강도',sweat:'세부 강도',motion:'움직임',fluid:'세부 설정'})[id]||row.input.getAttribute('aria-label')||id;
   const value=row.labelOf?row.labelOf(row.input.value):(row.buttons.find(b=>b.dataset.val===row.input.value)?.textContent?.trim()||row.input.value);
   settings.push({key:owner.key,detailKey:owner.detailKey,label:title+': '+value});
  }
  const addSetting=(key,detailKey,label)=>settings.push({key,detailKey,label});
  addSetting('style','style','도트 모드: '+(effectiveIsDot()?'켜짐':'꺼짐'));
  addSetting('composition','advanced','배경 보강: '+(bgEnrich?'켜짐':'꺼짐'));
  const customCount=Object.values(readCustomTags()).filter(value=>value.trim()).length;
  if(customCount)addSetting('composition','intensity','직접 입력: '+customCount+'개 슬롯');
  return {items,settings};
 }
 const summary=ep(node('aside','rd-atelier-summary')),toggle=button('',()=>{if(!wide.matches)setExpanded(!expanded)});
 toggle.className='atelier-summary-toggle';
 const total=node('span',null,'atelier-summary-total','0개'),toggleLabel=node('span',null,'atelier-summary-toggle-label','전체 보기');
 toggle.append(node('b',null,null,'현재 선택'),total,toggleLabel);
 toggle.setAttribute('aria-controls','rd-atelier-selection-list');
 const compact=node('div',null,'atelier-compact'),full=node('div','rd-atelier-selection-list','atelier-full');
 summary.append(toggle,compact,full);summary.setAttribute('aria-label','현재 선택 요약');
 const dock=ep(node('footer','rd-atelier-dock'));
 const prompts=button('프롬프트',()=>{if(batch())return;setExpanded(false);window.jumpToStep('step-4')});
 prompts.className='atelier-prompts';
 const run=button('이미지 생성',()=>{
  if(busy())return;
  setExpanded(false);
  runBuilderGeneration();
 });
 run.className='atelier-run';run.setAttribute('aria-label','현재 장면 이미지 생성');
 const actions=node('div',null,'atelier-dock-actions');actions.append(prompts,run);
 dock.append(actions);$('rd-shell').append(summary,dock);
 function paintGenerationInfo(){
  const locked=busy();if(run.disabled!==locked)run.disabled=locked;
 }
 function setExpanded(on){expanded=!!on;summary.dataset.expanded=String(expanded);toggle.setAttribute('aria-expanded',String(wide.matches||expanded));toggleLabel.textContent=expanded?'접기':'전체 보기'}
 function layout(){toggle.disabled=wide.matches;setExpanded(expanded)}
 wide.addEventListener('change',layout);layout();
 function openFromSummary(key){
  if(batch()||current!=='builder'||detail)return;
  setExpanded(false);
  if(openDetail(key))detail.returnIndex=()=>openReview();
 }
 function paint(){
  if(current!=='builder'||B.dataset.rdStep!=='step-4')return;
  paintGenerationInfo();
  const {items,settings}=readSelection(),counts=new Map();
  for(const item of items)counts.set(item.key,(counts.get(item.key)||0)+1);
  const view=JSON.stringify({items,settings});
  if(lastView!==view){
   lastView=view;total.textContent=items.length+'개';compact.replaceChildren();full.replaceChildren();
   if(!items.length)compact.append(node('span',null,'atelier-muted','선택 없음'));
   for(const item of items.slice(0,3)){const tag=node('span',null,'atelier-tag',item.label);tag.title=item.label;compact.append(tag)}
   if(items.length>3)compact.append(node('span',null,'atelier-tag atelier-more','+'+(items.length-3)));
   for(const [key,label,keys] of defs){
    if(!keys.length)continue;
    const section=node('section',null,'atelier-group'),head=button('',()=>openFromSummary(keys[0]));
    head.className='atelier-group-button';head.append(node('b',null,null,label),node('span',null,'atelier-summary-total',(counts.get(key)||0)+'개 ›'));section.append(head);
    for(const k of keys){
     const values=items.filter(item=>item.detailKey===k),extra=settings.filter(item=>item.detailKey===k);
     const link=button('',()=>openFromSummary(k));link.className='atelier-detail-link';
     const content=node('span',null,'atelier-detail-text');content.append(node('span',null,'atelier-detail-title',detailMap.get(k).def[2]));
     const tags=node('span',null,'atelier-tags');
     for(const item of values)tags.append(node('span',null,'atelier-tag',item.label));
     if(!values.length)tags.append(node('span',null,'atelier-muted','미선택'));
     content.append(tags);
     if(extra.length)content.append(node('span',null,'atelier-muted',extra.map(item=>item.label).join(' · ')));
     link.append(content,node('span',null,'atelier-detail-arrow','›'));section.append(link);
    }
    full.append(section);
   }
  }
 }
 atelier={paint,layout,collapse:()=>{if(!expanded||wide.matches)return false;setExpanded(false);return true}};
 paint();
}

function paintPreviewDone(pulse=false){const h=$('rd-v30-preview-handle');if(!h)return;h.classList.toggle('rd302-complete',previewDone);if(previewDone&&pulse)animateUI(h,[{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],220)}
function motionSpace(next){const target=next==='builder'?$('rd-main'):next==='home'?$('rd-v30-home'):$('rd-v30-pane');animateIn(target)}
function installGalleryDrag(){
 let drag=null;let anim=null;const viewer=$('rd-gal-viewer');if(!viewer)return;const image=$('rd-gv-img');if(image)image.draggable=false;
 const reset=()=>{if(drag){drag.img.style.removeProperty('transform');drag.img.style.removeProperty('opacity');drag=null}if(anim){anim.cancel();anim=null}};
 new MutationObserver(()=>{if(B.classList.contains('rd-gv-open')&&!viewer.hidden){animateUI($('rd-gv-img'),[{transform:'scale(.94)',opacity:.45},{transform:'none',opacity:1}]);}else reset()}).observe(viewer,{attributes:true,attributeFilter:['hidden']});
 viewer.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.id!=='rd-gv-img')return;reset();drag={id:e.pointerId,x:e.clientX,y:e.clientY,axis:'',img:e.target,dy:0};e.target.setPointerCapture?.(e.pointerId);});
 viewer.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>12)drag.axis=dy>0&&dy>Math.abs(dx)*1.3?'y':'x';if(drag.axis!=='y')return;drag.dy=Math.max(0,dy);if(!reduced()){drag.img.style.transform=`translateY(${drag.dy}px) scale(${1-Math.min(.12,drag.dy/1800)})`;drag.img.style.opacity=String(1-Math.min(.35,drag.dy/500))}});
 const end=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;const dy=e.clientY-d.y;const down=d.axis==='y';const from={transform:d.img.style.transform||'none',opacity:d.img.style.opacity||1};d.img.style.removeProperty('transform');d.img.style.removeProperty('opacity');if(!down)return;if(e.type!=='pointercancel'&&dy>=90){viewer.querySelector('[data-gv-close]')?.click()}else anim=animateUI(d.img,[from,{transform:'none',opacity:1}],220);};
 viewer.addEventListener('pointerup',end);viewer.addEventListener('pointercancel',end);window.addEventListener('ob-motion-change',()=>{if(reduced())reset()});
}

let galleryReturnSpace='home',labReturnSpace='home',hotfixNoteComposing=false;
const isMemoInput=el=>Boolean(el&&(el.id==='mb314-hotfix-note'));
let cancelDropperWork;
function setSpace(next,restoreView=false){
 if(!spaces.includes(next)||saving)return;
 if(current===next){if(next==='home')refreshHome();return}
 const previousSpace=current;
 if(previousSpace==='lab'&&next!=='lab')cancelDropperWork?.();
 if(next==='lab'&&previousSpace&&previousSpace!=='lab'){labReturnSpace=previousSpace;}
 if(next==='gallery'&&previousSpace&&previousSpace!=='gallery'){
  galleryReturnSpace=previousSpace;
  if(previousSpace==='builder'){savedDesignScroll=$('rd-main')?.scrollTop||0;if(detail?.unified&&detail.key)lastCoreTab=detail.key;}
  if(previousSpace==='studio')savedStudioScroll=document.querySelector('.rd-st-body')?.scrollTop||0;
 }
 for(const a of ownAnimations)a.cancel();
 if(current==='builder'&&next==='studio'){savedDesignScroll=$('rd-main')?.scrollTop||0;if(detail?.unified&&detail.key)lastCoreTab=detail.key;}
 if(current==='studio'&&next==='builder'){savedStudioScroll=document.querySelector('.rd-st-body')?.scrollTop||0;}
 window.rdCloseCanvasQuickSheet?.();window.rdFlowCloseRefineDrawer?.();$('mb513-move-pop')?._closeMove?.();$('mb570-wt-snap')?._closeSnap?.();$('mb513-tag-ed-dlg')?.close?.();window.rdMb401Codex?.collapseActiveTray?.();if(detail)closeDetail(false,false);if(current==='lab'&&next!=='lab')window.rdReleaseResearchViews?.();if(previewExit){previewExit.cancel();previewExit=null;}storePos();if(current==='gallery'||current==='studio')window.rdNai.leaveGalleryView(current);if(B.classList.contains('rd-gv-open'))$('rd-gal-viewer').querySelector('[data-gv-close]').click();window.rdV27ClosePip?.();window.rdV27Menu?.(false);window.rdSheet?.close();B.classList.remove('rd-cb-open');
 current=next;B.dataset.rdWorkspace=next;if(next==='studio'){B.dataset.studioTab='image';window.rdV3372RefreshSub?.(false);}else delete B.dataset.studioTab;window.rdDesignTabs?.();const bar=$('rd-v27-summary');if(bar)bar.textContent=next==='home'?'NAI 빌더':next==='lab'?'NAI 인스펙터':next==='studio'?'스튜디오':labels[next];
 const builder=next==='builder';hide($('rd-main'),!builder);hide($('rd-right'),!builder);hide($('step-nav'),!builder);hide($('rd-v30-pane'),builder);
 const pane=$('rd-v30-pane');pane.dataset.space=next;hide($('rd-v30-home'),next!=='home');hide($('rd-v30-lab'),next!=='lab');hide($('rd-nai-modal'),next!=='studio');hide($('rd-gal'),next!=='gallery');
 B.classList.remove('rd-nai-open','rd-gal-open');
 $('rd-v30-nav').querySelectorAll('button').forEach(b=>{if(b.dataset.space===(next==='studio'?'builder':next))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(next!=='lab')cardThumbs.release();
 if(next==='lab'&&$('rd210-compare')?.open&&!$('rd210-compare').hidden)window.rdShowResearchViews?.().catch(e=>window.rdToast?.(e.message,'warn'));
 if(next==='lab'&&!labVisited){labVisited=true;}
 hide($('rd-v27-appbar'),next==='home');hide($('rd-v30-nav'),next==='home');hide($('rd-v30-back'),next==='home');hide($('rd-v27-undo'),!builder);hide($('rd-v30-reset'),!builder&&next!=='studio');syncPreviewPanel();
 if(next==='home')refreshHome();
 if(next==='builder'){window.rdV27SyncNav?.();window.rdV30BuilderSummary?.();atelier?.paint();}
 const p=pos();if(p)p.scrollTop=positions.get(posKey())??(next==='builder'?window.rdV28StepPosition?.(B.dataset.rdStep)||0:0);
 if(next==='studio'){
  window.rdNai?.updateCost?.();
  const sb=document.querySelector('.rd-st-body');if(sb&&(previousSpace==='builder'||previousSpace==='gallery'))sb.scrollTop=savedStudioScroll;
  const f=document.querySelector('.rd-st-form');if(f)f.scrollTop=positions.get('studio-form')||0;
 }
 if(builder&&!restoreView){
  const restoringDesign=previousSpace==='studio'||previousSpace==='gallery';
  if(restoringDesign&&savedDesignScroll>0){
   openUnifiedDesign('__restore__');
   detail?.lockSpy?.(300);
   requestAnimationFrame(()=>{const m=$('rd-main');if(m)m.scrollTop=savedDesignScroll;});
  }else{
   openUnifiedDesign(restoringDesign?lastCoreTab:'style');
  }
 }
 if(ready){prefs.last=next;write(PREF,prefs);motionSpace(next)}
}
function go(next){if(next===current)return;if(next==='studio')return window.rdNai.openModal();if(next==='gallery')return window.rdNai.galOpen(null);setSpace(next)}
window.rdV30Route=setSpace;window.rdV30Current=()=>current;window.rdV30NewScene=newScene;
window.rdV30BackFromGallery=()=>{const target=(galleryReturnSpace&&galleryReturnSpace!=='gallery')?galleryReturnSpace:'home';go(target);};
function selection(id){const c=document.querySelector('#'+id+' .chip.active');return c?(c.querySelector('.ko')?.textContent||c.dataset.val||c.textContent).trim():''}
function homeSceneSummary(){
 const parts=[selection('group-style'),selection('group-count'),selection('group-char'),chipKo('group-pose-preset')].filter(Boolean);
 return parts.length?parts.join(' · '):'선택 없음 · 새 장면 준비됨';
}
function status(){
 if(!ready||saving)return;
 const text=(id,value)=>{const n=$(id);if(n&&n.textContent!==value)n.textContent=value};
 text('rd-v30-home-summary',homeSceneSummary());
 text('rd-v30-draft-status',prefs.restoreDraft?(draftStatus||'자동 저장 준비 중'):'자동 복원 꺼짐 · 기존 임시 저장 유지');
 let registered=false;try{registered=!!(localStorage.getItem('rd_nai_key_v1')||'').trim()}catch(_){}
 const ks=$('mb315-key-status'),ksState=ks?.dataset?.state||'';
 const authSummary=window.__mb5153ApiAuthSummary||'';
 let keyStatusTxt='API 키 미등록';
 if(registered){
  if(authSummary)keyStatusTxt='API 키 인증됨 ('+authSummary+')';
  else if(ksState==='ok'&&ks?.textContent)keyStatusTxt=ks.textContent.replace(/^상태:\s*정상 연결됨/,'API 키 인증됨');
  else if(ksState==='err')keyStatusTxt='API 키 인증 실패 (키 확인 필요)';
  else keyStatusTxt='API 키 등록됨 (인증 여부 미확인)';
 }
 text('rd-v30-key-status',keyStatusTxt);
 const styles=read('nai_art_styles_v2');
 const presetCnt=typeof window.rdMb401Codex?.getScenePresetCount==='function'?window.rdMb401Codex.getScenePresetCount():(Array.isArray(read('mb513_scene_presets_v1'))?read('mb513_scene_presets_v1').length:0);
 text('rd-v30-counts','내 화풍 '+(Array.isArray(styles)?styles.filter(x=>x?.id!=='ba').length:0)+'개 · 프리셋 '+presetCnt+'개');
 window.dispatchEvent(new Event('rd:status-updated'));
}
function refreshHome(){status();projectBadge()}
window.rdV30RefreshHome=()=>status();
const wide=matchMedia('(min-width:840px)');
function previewHidden(){return typeof prefs.previewHidden==='boolean'?prefs.previewHidden:!wide.matches}
function syncPreviewPanel(){
 B.classList.toggle('rd-v30-preview-hidden',current==='builder');
 hide($('rd-right'),true);
}
// Active destination is per tab. Stored scenes change only on explicit saves.
let workingId='';
function projects(){
 try{return projectRows();}catch(_){return [];}
}
function workingProject(){return projects().find(p=>p.id===workingId);}
window.rdProjectId=()=>workingProject()?.id||'';
window.rdSetProjectId=id=>{workingId=(id&&projects().some(p=>p.id===id))?id:'';projectBadge();};
function projectBadge(){
 const p=workingProject(),home=$('mb400-home'),job=$('mb346-open');
 if(home)home.textContent=p?'프로젝트 · '+p.name:'프로젝트 관리';
 if(job){
  job.classList.toggle('mb400-active',!!p);
  job.setAttribute('aria-label',p?'작업 · 프로젝트 '+p.name:'생성 비용·작업');
 }
}
window.rdOnProjectsRestored=()=>{if(workingId&&!workingProject())workingId='';projectBadge();};
window.addEventListener('storage',e=>{if(e.key===PROJECT_KEY)window.rdOnProjectsRestored();});
function openProjects(trigger){
 if(busy()){window.rdToast?.('생성이 끝난 뒤 프로젝트를 열어 주세요.');return;}
 const ui=mb313Dialog('프로젝트',trigger);if(!ui)return;
 ui.d.classList.add('mb346-dialog','mb400-dialog');
 const box=ui.content,info=text=>node('p',null,null,text);
 const fail=message=>{notice.textContent=message;notice.scrollIntoView({block:'nearest'});};
 const notice=info('');notice.setAttribute('role','status');
 let rows,records=[],loaded=false;
 const urls=[];
 const release=()=>{for(const u of urls)URL.revokeObjectURL(u);urls.length=0;};
 ui.onCleanup(release);
 function reset(){
  release();box.replaceChildren();box.scrollTop=0;notice.textContent='';
 }
 function currentList(){
  if(busy()){fail('생성이 끝난 뒤 다시 시도해 주세요.');return false;}
  try{if(JSON.stringify(projectRows())===JSON.stringify(rows))return true;}catch(_){}
  fail('저장 내용이 바뀌었어요. 창을 닫고 다시 열어 주세요.');return false;
 }
 function save(next,active){
  if(!currentList())return;
  if(!validProjects(next)){fail('프로젝트는 100개까지 저장할 수 있어요. 이름과 메모에 API 키가 들어갔는지 확인하세요.');return;}
  if(JSON.stringify(next)!==JSON.stringify(rows)&&!writeStorageWithUndo(PROJECT_KEY,next,{viewOnly:true})){
   fail('저장 공간을 확인해 주세요.');return;
  }
  rows=next;workingId=active;projectBadge();list();
 }
 function replace(p){save([p,...rows.filter(x=>x.id!==p.id)],workingId);}
 function edit(p){
  reset();
  const name=node('input','mb400-name'),memo=node('textarea','mb400-note');
  name.placeholder='프로젝트 이름';name.maxLength=48;name.value=p?.name||'';
  memo.placeholder='메모 (선택)';memo.maxLength=300;memo.value=p?.note||'';
  name.setAttribute('aria-label','프로젝트 이름');memo.setAttribute('aria-label','프로젝트 메모');
  const accept=button(p?'이름·메모 저장':'현재 장면으로 만들기',()=>{
   const label=name.value.trim();
   if(!label){fail('이름을 입력해 주세요.');return;}
   if(rows.some(x=>x.id!==p?.id&&x.name===label)){fail('이미 쓰는 이름이에요.');return;}
   const updated=Date.now(),note=memo.value.trim();
   if(p){
    if(label===p.name&&note===p.note){list();return;}
    replace({...p,name:label,note,updated});return;
   }
   const id='pr_'+Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
   save([{id,name:label,note,updated,state:captureState(),links:[]},...rows],id);
  });
  accept.id='mb400-save';
  box.append(info(p?'저장된 장면은 유지돼요.':'현재 빌더 설정을 저장하고 이 탭에서 새로 만드는 컷을 연결해요.'),name,memo,notice,accept,button('취소',list));
  name.focus();
 }
 function confirmAction(p,text,label,fn){
  reset();box.append(node('strong',null,null,p.name),info(text),notice,button(label,()=>{if(currentList())fn();}),button('취소',list));
 }
 function resume(p){
  if(!currentList())return;
  const s=structuredClone(p.state||{});
  const missing=[];
  if(s.artId&&!readArtStyles().some(a=>a.id===s.artId)){s.artId='';s.style='';missing.push('화풍');}
  if(s.char&&!Object.hasOwn(getEffectiveCharacters(),s.char)){s.char='';missing.push('캐릭터');}
  const changed=JSON.stringify(s)!==JSON.stringify(captureState());
  if(changed||workingId!==p.id){pushUndo();if(changed)applyState(s);}
  window.rdNai.cutSettings.setOrigin(null);
  workingId=p.id;projectBadge();ui.d.close();
  window.rdCloseCanvasQuickSheet?.();window.rdCloseCanvasRefine?.();
  go('studio');window.rdSyncCanvasDock?.();window.rdFlowSyncStudioBadges?.();schedule();
  window.rdToast?.(missing.length?(p.name+' · 삭제된 '+missing.join('/')+'을(를) 비우고 장면을 열었어요.'):(p.name+' · 저장한 장면을 열었어요.'),missing.length?'warn':'ok');
 }
 function list(){
  reset();
  const active=rows.find(p=>p.id===workingId);
  const add=button('+ 새 프로젝트',()=>edit());add.id='mb400-new';
  box.append(add,info('빌더 장면은 직접 저장할 때 갱신돼요. 작업 중 생성한 컷은 자동 연결돼요. 생성 옵션과 화면의 이미지는 유지돼요.'),notice);
  if(active)box.append(button('프로젝트 연결 해제',()=>{workingId='';projectBadge();list();}));
  for(const p of rows){
   const card=node('section',null,'mb400-card');
   const cuts=records.filter(r=>r.meta?.projectId===p.id||p.links.includes(r.id));
   const hero=node('div',null,'mb400-head'),meta=node('div');
   if(cuts[0]?.thumb instanceof Blob){
    const img=node('img');img.alt='';img.src=URL.createObjectURL(cuts[0].thumb);urls.push(img.src);hero.append(img);
   }
   meta.append(node('strong',null,null,(active===p?'작업 중 · ':'')+p.name),
    info(new Date(p.updated).toLocaleDateString('ko-KR')+' · '+(loaded?cuts.length+'장':'불러오는 중')));
   hero.append(meta);card.append(hero);
   if(p.note)card.append(info(p.note));
   const controls=node('div',null,'mb400-controls');
   const view=button('컷 모아보기',()=>{
    if(!currentList())return;
    ui.d.close();window.rdNai.galOpen(null,'hist',p.id);
   });
   view.disabled=!cuts.length;
   controls.append(button('장면 열기',()=>resume(p)),view,
    button('현재 장면 저장',()=>confirmAction(p,'저장한 장면을 지금 빌더 설정으로 바꿀까요? 연결된 이미지는 유지돼요.','장면 덮어쓰기',()=>{
     const state=captureState();
     if(JSON.stringify(p.state)===JSON.stringify(state)){list();return;}
     replace({...p,state,updated:Date.now()});
    })),button('이름·메모',()=>edit(p)));
   const cur=window.rdNai.getCurRec();
   if(cur?.saved&&loaded&&records.some(r=>r.id===cur.id)&&cur.meta?.projectId!==p.id){
    const linked=p.links.includes(cur.id);
    controls.append(button(linked?'현재 컷 빼기':'현재 컷 담기',()=>{
     const links=p.links.filter(id=>id!==cur.id&&records.some(r=>r.id===id));
     if(!linked)links.push(cur.id);
     replace({...p,links,updated:Date.now()});
    }));
   }
   controls.append(button('삭제',()=>confirmAction(p,'프로젝트와 저장한 장면만 삭제해요. 보관함의 이미지는 남아요.','프로젝트 삭제',()=>save(rows.filter(x=>x.id!==p.id),active===p?'':workingId))));
   card.append(controls);box.append(card);
  }
 }
 ui.show();
 try{rows=projectRows();}catch(_){box.append(info('저장된 프로젝트를 읽을 수 없어 변경하지 않았어요.'));return;}
 list();
 window.rdNai.galList().then(all=>{
  loaded=true;records=all;
  if(ui.d.open&&box.querySelector('#mb400-new'))list();
 }).catch(()=>{
  loaded=true;
  if(ui.d.open&&box.querySelector('#mb400-new')){
   list();
   notice.textContent='보관함 기록을 불러오지 못했어요.';
  }
 });
}
window.rdProjects=projects;
function snapshot(){return {version:1,state:captureState(),manualEdits:exportManualEdits(),copiedKeys:exportCopiedKeys(),cutId:activeSequenceCut()?.id||null,step:B.dataset.rdStep||'step-1'}}
function saveDraft(){if(!ready||saving||!prefs.restoreDraft||batch()||isRestoringState)return;try{const data=JSON.stringify(snapshot());if(data===lastDraft)return;if(write(DRAFT,JSON.parse(data))){lastDraft=data;draftStatus='임시 저장됨'}else draftStatus='임시 저장 실패'}catch(_){draftStatus='임시 저장 실패'}}
let draftTimer;function schedule(){clearTimeout(draftTimer);draftTimer=setTimeout(()=>{saveDraft();status()},350)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveDraft();});
function ensureDefaultCount1v1(){
 const gc=$('group-count');if(!gc)return;
 const cur=getActiveSingle('group-count');
 if(cur&&cur!=='2:0'&&cur!=='2:1')return;
 const c11=gc.querySelector('.chip[data-val="1:1"]');if(!c11)return;
 gc.querySelectorAll('.chip.active').forEach(x=>x.classList.remove('active'));
 c11.classList.add('active');
 try{updateOptionsByCount();}catch(_){}
 try{generate();}catch(_){}
}
function restoreDraft(){if(!prefs.restoreDraft)return;const d=read(DRAFT);if(!d||d.version!==1||!validateSavedState(d.state))return;if(d.state.artId&&!readArtStyles().some(x=>x.id===d.state.artId)){d.state.artId='';d.state.style='';}if(d.state.count==='2:0'||d.state.count==='2:1'){d.state.count='1:1';}if(d.state.count&&!d.state.phase){d.state.phase='active';}const edits=d.manualEdits,keys=d.copiedKeys;if(!isBackupRecord(edits)||!isBackupRecord(keys)||!Object.entries(edits).every(([k,v])=>SEQUENCE_COPY_KEYS.has(k)&&isBackupRecord(v)&&typeof v.baseText==='string'&&typeof v.editedText==='string')||!Object.entries(keys).every(([k,v])=>SEQUENCE_COPY_KEYS.has(k)&&typeof v==='string'))return;try{const idx=sequenceState.cuts.findIndex(c=>c.id===d.cutId&&JSON.stringify(c.state)===JSON.stringify(d.state));sequenceState.activeIndex=SHOW_ARCHIVED_SEQUENCE?idx:-1;applyState(d.state,{manualEdits:edits,copiedKeys:keys,fromSequenceSwitch:true});paintSequenceUI();if(/^step-[1-4]$/.test(d.step))window.jumpToStep(d.step);draftStatus='이전 작업 복원됨'}catch(e){console.warn('draft restore',e)}}
function card(parent,title){const n=node('section',null,'rd-v30-card');n.append(node('h2',null,null,title));parent.append(n);return n}
async function newScene(opts){
 if(busy())return window.rdToast?.('생성 작업 중에는 초기화할 수 없어요','warn');
 if(!await rdConfirm({title:'새 장면 시작',body:'현재 선택(화풍·캐릭터·포즈·샷·다듬기)과 스테이지를 모두 비울까요? 되돌리기로 복구할 수 있어요.',confirmText:'초기화',danger:true}))return;
 if(busy())return;
 window.rdCloseCanvasQuickSheet?.();
 window.rdCloseCanvasRefine?.();
 window.rdFlowCloseRefineDrawer?.();
 if(detail)closeDetail(false,false);
 try{localStorage.setItem('rd_builder_last_tab_v1','style');}catch(_){}
 workingId='';projectBadge();
 const undoBefore=typeof captureUndoSnapshot==='function'?captureUndoSnapshot(['mb_tab_tags_v1','mb_cast_slots_v1','mb_custom_chips_active_v1']):null;
 window.withUndoSuppressed?.(()=>{
  window.resetAllSelections();
  window.rdMb401Codex?.clearActiveCustom?.();
  window.rdMb401Codex?.clearTabTags?.();
  window.rdMb401Codex?.resetCastSlots?.();
 });
 if(undoBefore)pushUndoSnapshot(undoBefore);
 B.classList.remove('mb513-dock-folded','mb513-tray-expanded');
 const modSt=$('rd-nai-modal')?.style;
 if(modSt){modSt.removeProperty('--mb513-unfold-slot-h');modSt.removeProperty('--mb513-folded-offset');}
 window.rdMb401Codex?.collapseActiveTray?.();
 ensureDefaultCount1v1();
 window.rdNai?.resetRefineSession?.();
 window.rdSyncCanvasDock?.();
 window.rdFlowSyncStudioBadges?.();
 if(opts&&opts.stayHome){schedule();refreshHome();window.rdToast?.('장면을 빈 상태로 초기화했어요','ok');return;}
 if(current!=='studio')go('studio');
 schedule();
 window.rdToast?.('장면을 빈 상태로 초기화했어요','ok');
}
async function mb335ConfirmReset(trigger,options){
 const settingsDialog=trigger.closest('dialog.mb334-set-dialog[open]');
 if(settingsDialog){
  await new Promise(resolve=>{
   settingsDialog.addEventListener('close',resolve,{once:true});
   settingsDialog.close();
  });
 }
 return window.rdConfirm(options);
}
function mb313Dialog(title,trigger){
 const prior=document.querySelector('dialog.mb313-picker[open]');if(prior)return null;
 const scroller=pos();const savedScroll=scroller?scroller.scrollTop:0;
 const d=ep(node('dialog',null,'d3-picker mb313-picker'));d.setAttribute('aria-label',title);
 const header=node('div',null,'mb313-picker-head');
 const close=button('닫기',()=>d.close());close.className='mb313-close';close.autofocus=true;
 const content=node('div',null,'mb313-picker-body');
 header.append(node('h2',null,null,title),close);d.append(header,content);
 const moved=[],cleanups=[];
 let cleaned=false;
 const cleanupNow=()=>{
  if(cleaned)return;
  cleaned=true;
  for(const fn of cleanups.slice().reverse())try{fn();}catch(_){}
  for(const {n,p,next} of moved.slice().reverse())if(p)p.insertBefore(n,next?.parentNode===p?next:null);
  d.remove();
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
  if(scroller&&scroller.isConnected){scroller.scrollTop=savedScroll;requestAnimationFrame(()=>{if(scroller.isConnected)scroller.scrollTop=savedScroll;});}
  mb313MenuDot();window.rdFlowSyncStudioBadges?.();
 };
 d._mb313Cleanup=cleanupNow;
 d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();});
 d.addEventListener('close',cleanupNow,{once:true});
 B.append(d);
 d.tabIndex=-1;return {d,content,onCleanup(fn){cleanups.push(fn);},take(n){if(n?.parentNode){moved.push({n,p:n.parentNode,next:n.nextSibling});content.append(n);}},show(){d.showModal();d.focus({preventScroll:true});}};
}
window.rdGalleryFilterDialog=(trigger,options,currentFilters,count,apply)=>{
 const ui=mb313Dialog('보관함 필터',trigger);if(!ui)return;
 ui.d.classList.add('mb343-dialog');
 const grid=node('div',null,'mb343-fields'),controls=new Map();
 const reset=button('필터 초기화',()=>{for(const el of controls.values())el.value='';refresh();});
 const accept=button('',()=>{const f=values();ui.d.addEventListener('close',()=>apply(f),{once:true});ui.d.close();});
 accept.setAttribute('aria-live','polite');
 function values(){
  const f={};
  for(const [k,el] of controls)if(el.value)f[k]=el.value;
  return f;
 }
 function refresh(){accept.textContent=count(values())+'장 보기';}
 function field(k,title,entries,first='전체'){
  const label=node('label',null,null,title),select=node('select','mb343-'+k);
  select.append(new Option(first,''));
  for(const [value,text] of entries)select.append(new Option(text,value));
  select.value=currentFilters[k]||'';
  select.addEventListener('change',refresh);
  controls.set(k,select);label.append(select);grid.append(label);
 }
 field('days','기간',[['1','오늘'],['7','최근 7일'],['30','최근 30일']]);
 field('order','정렬',[['old','오래된순']],'최신순');
 for(const [k,name] of [['style','화풍'],['char','캐릭터'],['pose','포즈'],['shot','샷']]){
  field(k,name,[...options[k]].sort((a,b)=>a[1].localeCompare(b[1],'ko')));
 }
 field('origin','생성 기록',[['child','파생 컷'],['root','새로 시작한 컷'],['paint','인페인트'],['locked','시드 고정']]);
 field('ratio','화면 비율',[['tall','세로'],['wide','가로'],['square','정사각형']]);
 field('memo','메모',[['yes','메모 있는 컷']]);
 field('model','모델',[...options.model]);
 if(options.project.size)field('project','프로젝트',[...options.project]);
 const actions=node('div',null,'mb343-actions');actions.append(reset,accept);
 ui.content.append(grid);ui.d.append(actions);refresh();ui.show();
};
// Report snapshots stay in this browser and never enter app settings backups.
const POSE_REPORTS_KEY='mybuilder_pose_reports_v1', POSE_REPORTS_LIMIT=100;
function readPoseReports(){
 const raw=localStorage.getItem(POSE_REPORTS_KEY);
 if(raw===null)return [];
 const rows=JSON.parse(raw);
 if(!Array.isArray(rows)||rows.some(r=>!r||typeof r.id!=='string'||typeof r.pose!=='string'||typeof r.label!=='string'||typeof r.shot!=='string'||typeof r.text!=='string'||!Number.isFinite(r.time)))throw new Error('리포트 저장소를 읽을 수 없어요.');
 return rows;
}
function addPoseReport(report){
 const rows=readPoseReports();
 const filtered=rows.filter(r=>!(r.pose===report.pose&&r.shot===report.shot));
 if(filtered.length>=POSE_REPORTS_LIMIT)throw new Error('리포트가 100개 찼어요. 내보낸 뒤 필요 없는 항목을 지워 주세요.');
 const time=Date.now();
 let seq=0,id;
 do{id=time+'-'+seq++;}while(filtered.some(r=>r.id===id));
 try{localStorage.setItem(POSE_REPORTS_KEY,JSON.stringify([{...report,id,time},...filtered]));return true;}catch(_){window.rdToast?.("저장 공간이 부족해요","warn");return false;}
}
function removePoseReportFor(poseId,shotLbl){
 try{const rows=readPoseReports();const next=rows.filter(r=>!(r.pose===poseId&&r.shot===shotLbl));if(next.length!==rows.length)localStorage.setItem(POSE_REPORTS_KEY,JSON.stringify(next));}catch(_){}
}
function poseReportsText(rows){
 const grp=new Map();
 for(const r of rows){if(!grp.has(r.pose))grp.set(r.pose,[]);grp.get(r.pose).push(r);}
 const ordered=[...grp.values()].sort((a,b)=>a[0].label.localeCompare(b[0].label,'ko'));
 const sections=ordered.map(group=>group.map(r=>'저장 일시: '+new Date(r.time).toLocaleString('ko-KR')+'\n'+r.text).join('\n\n'));
 return '[NAI 빌더 체위 프롬프트 리포트 모음]\n총 '+rows.length+'건 · 체위 '+grp.size+'종\n\n'+sections.join('\n\n────────────\n\n');
}
async function copyPoseReports(text,host){
 try{
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true;}
 }catch(_){}
 const field=node('textarea');field.value=text;field.readOnly=true;
 field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none';
 const prev=document.activeElement;host.append(field);
 try{field.select();return document.execCommand('copy');}
 catch(_){return false;}
 finally{field.remove();if(prev?.isConnected)prev.focus({preventScroll:true});}
}
function exportPoseReports(text){
 const name='MyBuilder_PoseReports_'+new Date().toISOString().slice(0,10)+'.txt';
 const plain='\uFEFF'+text,mime='text/plain;charset=utf-8';
 if(window.AndroidBridge?.saveBase64){
  try{
   const bytes=new TextEncoder().encode(plain);
   let binary='';
   for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
   if(window.AndroidBridge.saveBase64(btoa(binary),name,'text/plain')){
    window.rdToast?.('리포트 TXT를 저장했어요','ok');return;
   }
  }catch(_){}
 }
 const url=URL.createObjectURL(new Blob([plain],{type:mime}));
 const a=node('a');a.href=url;a.download=name;B.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
 window.rdToast?.('리포트 TXT 다운로드를 요청했어요','ok');
}
function openPoseReports(trigger,onChange){
 const ui=mb313Dialog('체위 프롬프트 리포트 보관함',trigger);
 if(!ui)return;
 const status=node('p',null,'mb324-report-status');
 status.setAttribute('role','status');
 const controls=node('div',null,'mb324-report-actions');
 const list=node('div',null,'mb324-report-list');
 let rows=[];
 const copyAll=button('전체 복사',async()=>{
  if(!rows.length)return;
  const ok=await copyPoseReports(poseReportsText(rows),ui.d);
  status.textContent=ok?'리포트 '+rows.length+'건을 복사했어요.':'복사하지 못했어요. TXT 저장을 이용해 주세요.';
 });
 const exportAll=button('TXT 저장',()=>{
  if(!rows.length)return;
  try{exportPoseReports(poseReportsText(rows));}
  catch(_){status.textContent='TXT를 내보내지 못했어요. 전체 복사를 이용해 주세요.';}
 });
 const clearAll=button('전체 비우기',()=>{
  if(clearAll.dataset.confirm!=='true'){clearAll.dataset.confirm='true';clearAll.textContent='정말 비우기';clearCancel.hidden=false;return;}
  try{localStorage.removeItem(POSE_REPORTS_KEY);delete clearAll.dataset.confirm;clearAll.textContent='전체 비우기';clearCancel.hidden=true;render();onChange?.();}catch(_){status.textContent='비우지 못했어요.';}
 });
 const clearCancel=button('취소',()=>{delete clearAll.dataset.confirm;clearAll.textContent='전체 비우기';clearCancel.hidden=true;});clearCancel.hidden=true;
 copyAll.id='mb324-reports-copy';exportAll.id='mb324-reports-export';clearAll.id='mb324-reports-clear';
 controls.append(copyAll,exportAll,clearAll,clearCancel);ui.content.append(status,controls,list);
 function render(){
  list.replaceChildren();
  controls.hidden=false;
  try{rows=readPoseReports();status.textContent=rows.length+'건 · 이 브라우저에만 저장돼요.';}
  catch(_){rows=[];status.textContent='리포트 저장소가 손상되어 읽지 못했어요.';controls.hidden=true;const fixBtn=button('손상된 저장소 초기화',()=>{try{localStorage.removeItem(POSE_REPORTS_KEY);render();onChange?.();}catch(__){}});list.append(fixBtn);return;}
  copyAll.disabled=exportAll.disabled=clearAll.disabled=!rows.length;
  if(!rows.length){list.append(node('p',null,null,'저장된 리포트가 없어요. 체위와 샷을 고른 뒤 리포트를 담아 주세요.'));return;}
  const groupBy=new Map();
  for(const r of rows){if(!groupBy.has(r.pose))groupBy.set(r.pose,[]);groupBy.get(r.pose).push(r);}
  for(const items of [...groupBy.values()].sort((a,b)=>a[0].label.localeCompare(b[0].label,'ko'))){
   const group=node('section',null,'mb324-report-group');
   group.append(node('h3',null,null,items[0].label+' · '+items.length+'건'));
   for(const r of items){
    const detail=node('details',null,'mb324-report-entry');
    detail.append(node('summary',null,null,r.shot+' · '+new Date(r.time).toLocaleString('ko-KR')));
    const actions=node('div',null,'mb324-report-actions');
    const copy=button('이 리포트 복사',async()=>{
     status.textContent=await copyPoseReports(r.text,ui.d)?'리포트 한 건을 복사했어요.':'복사하지 못했어요. TXT 저장을 이용해 주세요.';
    });
    const del=button('삭제',()=>{
     if(del.dataset.confirm!=='true'){del.dataset.confirm='true';del.textContent='삭제 확인';cancel.hidden=false;return;}
     try{
      localStorage.setItem(POSE_REPORTS_KEY,JSON.stringify(readPoseReports().filter(entry=>entry.id!==r.id)));
      render();onChange?.();status.focus({preventScroll:true});
     }catch(_){status.textContent='삭제하지 못했어요. 기존 리포트는 그대로예요.';}
    });
    const cancel=button('취소',()=>{delete del.dataset.confirm;del.textContent='삭제';cancel.hidden=true;del.focus();});cancel.hidden=true;
    actions.append(copy,del,cancel);
    detail.append(node('pre',null,'mb324-report-text',r.text),actions);group.append(detail);
   }
   list.append(group);
  }
 }
 status.tabIndex=-1;render();ui.show();
}
const QUICK_SYMPTOMS=['인원 꼬임','구도/앵글 불일치','샷끼리 차이 없음','표정·시선 어긋남','복장 미반영','신체·손 깨짐','남캐 잘림/과다','배경·비율 어색'];
function getPoseHotfixSymptoms(cntVal,poseId,phaseVal){
 const pid=String(poseId||'');
 if(phaseVal==='after'||phaseVal==='aftersex'||pid.includes('-after-'))return ['사후 여운·흐트러짐 부족','체액 과다/부족','자세가 정자세로 굳음','시트·배경 어색'];
 if(cntVal==='tentacles'||pid.startsWith('tentacle-'))return ['촉수 수량·배치 어색','촉수 관통·꼬임','구속감 부족','여캐 얼굴 가려짐'];
 if(['1:2','1:3','1:4','1:5'].includes(cntVal))return ['인원 수 불일치','DP·동시동작 누락','중앙 여캐 가려짐','주변 인물 겹침'];
 if(/standing|wall|suspend|bent-over|glass-press|mirror|piledriver|full-nelson|carry-behind|stairs-rail|sofa-armrest|behind-curtain|hotspring-rock|back-hug-kiss/.test(pid))return ['서기·기대기 자세 미반영','다리·발 위치 어색','벽/거울 반사 어긋남','키 차이·거리 부자연'];
 if(/fellatio|irrumatio|cunnilingus|paizuri|handjob|footjob|69|oral-pov|under-desk/.test(pid))return ['입/손/발 접촉 어긋남','얼굴·시선 가려짐','구강/가슴 묘사 약함','여캐 너무 멀음'];
 if(/cowgirl|lotus|sitting-lap|facesitting|car-backseat|bed-edge|chair-|bathtub-lap|counter-sit|female-pin|deep-kiss|blindfold-chin/.test(pid))return ['상하 위치·중력 어긋남','앞/뒤 방향 반전','착석·밀착감 부족','하체 결합부 뭉개짐'];
 return ['체위 자세 미반영','결합부 위치 어긋남','남캐 크기·배치 어색','여캐 너무 멀음'];
}
function shortShotLabel(label){
 return String(label||'').replace(/\s*\([^)]*\)\s*/g,'').trim()||String(label||'');
}
function mb313MenuDot(){
 const b=$('mb313-menu'),actual=window.rdNai?.compareOptions?.(),defaults=window.rdNai?.defaultOptions?.();
 if(b&&actual&&defaults){
  const curOpts=window.rdNai?.getOpts?.()||{};
  const studioQualChanged=Boolean(String(curOpts.customUc||'').trim());
  b.toggleAttribute('data-non-default',['model','sampler','steps','scale','effort'].some(k=>actual[k]!==defaults[k])||actual.autoSize===false||studioQualChanged);
 }
}
window.rd313OpenInputSetup=({keyOnly=false}={})=>{
 if(keyOnly){
  const fold=$('rd-nai-settings');
  if(!fold)return false;
  const ui=mb313Dialog('API 키 관리',document.activeElement);if(!ui)return false;
  ui.d.classList.add('mb313-input-setup','mb5153-key-only-dialog');
  const prevOpen=fold.open;
  fold.open=true;
  ui.take(fold);
  ui.onCleanup(()=>{fold.open=prevOpen;status();});
  ui.show();
  $('rd-nai-key')?.focus();
  return true;
 }
 const form=$('rd-nai-form');
 if(!form)return false;
 const ui=mb313Dialog('생성 입력·API 설정',document.activeElement);if(!ui)return false;
 ui.d.classList.add('mb313-input-setup');ui.take(form);ui.show();
 return true;
};
function openPhoneBackup(){
 const ui=mb313Dialog('휴대폰 ZIP 백업',null);if(!ui)return;
 const api=window.rdNai.phoneBackup;
 const close=ui.d.querySelector('.mb313-close');
 function preventDismiss(e){
  if(ui.d.hasAttribute('aria-busy')&&e.target===ui.d)e.stopImmediatePropagation();
 }
 ui.d.addEventListener('click',preventDismiss,true);
 ui.d.classList.add('mb334-set-dialog','mb390-zip');
 const body=ui.content;
 const card=node('section',null,'mb334-set-card');
 const setup=node('div',null,'mb390-setup');
 const settings=node('input','mb390-settings');settings.type='checkbox';settings.checked=true;
 const label=node('label');label.append(settings,' 설정 · 프로젝트 · 화풍 · 캐릭터 · 프리셋');
 const scope=node('select','mb390-scope');
 for(const [value,text] of [['all','원본 전체 + 생성 기록'],['pinned','핀 고정 원본 + 생성 기록'],['none','이미지 제외']]){
  scope.add(new Option(text,value));
 }
 const title=node('label',null,null,'보관함');title.htmlFor=scope.id;
 const note=node('p',null,null,'저장과 복원에 같은 선택이 적용돼요. 설정에는 작가 사진과 카드 표지가 포함돼요. API 키는 제외해요.');
 const privacy=node('p',null,null,'ZIP은 암호화되지 않아요. 원본과 프롬프트가 담기므로 개인 폴더에 보관하세요.');
 const info=node('p',null,'mb390-status','큰 백업은 여러 ZIP으로 나뉘어요. 복원할 때 같은 백업의 파일을 한꺼번에 선택하세요.');
 info.setAttribute('role','status');
 const actions=node('div',null,'mb335-btn-grid-2');
 const picker=node('input');picker.type='file';picker.accept='.zip,application/zip,application/x-zip-compressed,application/octet-stream';picker.multiple=true;picker.hidden=true;
 const start=button('ZIP 저장',()=>run(async()=>{
  const plan=await api.build(settings.checked,scope.value,progress);
  let i=0;
  const save=async()=>{
   do{
    progress('저장 중 '+(i+1)+' / '+plan.count);
    await plan.save(i++);
   }while(api.native()&&i<plan.count);
   if(i<plan.count){
    ask(i+'번째 다운로드를 요청했어요. 파일을 확인하고 다음 ZIP을 저장하세요.','다음 ZIP 저장',save);
   }else{
    finish((api.native()?'다운로드/MyBuilder에 저장했어요.':'다운로드를 요청했어요. 파일을 확인하세요.')+' ZIP '+i+'개 · 원본 '+plan.images+'장');
   }
  };
  ask('원본 '+plan.images+'장 · '+(plan.total/1048576).toFixed(2)+' MB · ZIP '+plan.count+'개'+(settings.checked?' · 설정 포함':'')+'\n모든 파일을 함께 보관하세요.','저장 시작',save);
 }));
 const load=button('ZIP 복원',()=>picker.click());
 const confirm=button('',()=>run(next)),cancel=button('취소',()=>finish('취소했어요. 이미 저장된 파일은 유지돼요.'));
 let next=null,running=false;
 function progress(text){
  if(!ui.d.open)throw new Error('닫힘');
  info.textContent=text;
 }
 function display(mode){
  setup.hidden=mode!=='setup';
  start.hidden=load.hidden=mode!=='setup';
  confirm.hidden=cancel.hidden=mode!=='ask';
  actions.hidden=mode==='busy';
 }
 function ask(text,caption,fn){
  progress(text);next=fn;confirm.textContent=caption;display('ask');confirm.focus();
 }
 function finish(text){
  next=null;info.textContent=text;display('setup');
 }
 async function run(fn){
  if(running||!fn)return;
  if(!settings.checked&&scope.value==='none'){finish('설정이나 보관함 원본을 선택하세요.');return;}
  running=true;ui.d.setAttribute('aria-busy','true');close.disabled=true;display('busy');
  try{progress('확인 중…');await fn();}
  catch(e){finish('작업 중단 · '+(e?.message||'파일을 확인하세요.'));}
  finally{running=false;ui.d.removeAttribute('aria-busy');close.disabled=false;}
 }
 picker.addEventListener('change',()=>{
  const files=Array.from(picker.files);picker.value='';
  if(!files.length)return;
  run(async()=>{
   const plan=await api.plan(files,settings.checked,scope.value,progress);
   const summary='검증 완료 · 원본 '+plan.count+'장 추가 · 중복 '+plan.duplicates+'장 건너뜀';
   if(!plan.settings&&!plan.count){finish(summary+' · 변경할 내용이 없어요.');return;}
   ask(summary+'\n'+(plan.settings?'현재 설정·프로젝트·화풍·프리셋·사진을 백업 값으로 덮어씁니다.':'현재 설정은 유지합니다.')+' 기존 보관함은 유지해요. 신뢰하는 파일만 복원하세요.',
     plan.settings?'덮어쓰기 확인':'원본 추가',async()=>{
      progress('복원 중… 앱을 닫지 마세요.');
      await plan.commit();
      next=null;info.textContent='복원 완료 · 원본 '+plan.count+'장 추가. 앱을 다시 엽니다.';
      setTimeout(()=>location.reload(),1000);
     });
  });
 });
 ui.d.addEventListener('cancel',e=>{if(running)e.preventDefault();});
 setup.append(label,title,scope,note,privacy);
 actions.append(start,load,confirm,cancel);
 card.append(setup,info,actions,picker);body.append(card);
 display('setup');ui.show();
}
function mb313Menu(trigger, initialTab='basic'){
 if(busy()||batch())return;const ui=mb313Dialog('설정',trigger);if(!ui)return;
 ui.d.classList.add('mb322-studio-settings','mb334-set-dialog','mb313-settings-dialog');
 const closeBtn=ui.d.querySelector('.mb313-close');
 if(closeBtn){closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','설정 닫기');}

 const setTabs=node('div','mb334-set-tabs','mb334-set-tabs mb335-set-tabs-2');setTabs.setAttribute('role','tablist');
 const tabBasicBtn=button('생성 설정',()=>switchSetTab('basic'));tabBasicBtn.setAttribute('role','tab');tabBasicBtn.dataset.setTab='basic';
 const tabAppBtn=button('앱 · API',()=>switchSetTab('app'));tabAppBtn.setAttribute('role','tab');tabAppBtn.dataset.setTab='app';
 setTabs.append(tabBasicBtn,tabAppBtn);
 ui.content.append(setTabs);

 const basicPane=node('div','mb334-pane-basic','mb334-set-pane');
 const appPane=node('div','mb335-pane-app','mb334-set-pane');
 window.rdMb401Codex?.appendRestore(appPane);
 appPane.hidden=true;
 ui.content.append(basicPane,appPane);

 const switchSetTab=tab=>{
  const curTab=tab==='app'?'app':'basic';
  basicPane.hidden=curTab!=='basic';
  appPane.hidden=curTab!=='app';
  tabBasicBtn.setAttribute('aria-selected',String(curTab==='basic'));
  tabAppBtn.setAttribute('aria-selected',String(curTab==='app'));
 };
 switchSetTab(initialTab);

 /* === Tab 1: 생성 설정 (v5.7.0: 완성 프롬프트 보기 + Opus 비용 배지 1줄 통합) === */
 const costBar=node('div',null,'mb315-cost-bar mb570-set-top-row');
 const costPill=node('span',null,'mb315-cost-pill');
 costBar.append(costPill);
 if(current==='studio'&&window.rdShowStudioPrompt){
  const show=button('완성 프롬프트 보기',()=>{
   ui.d.addEventListener('close',()=>window.rdShowStudioPrompt(),{once:true});
   ui.d.close();
  });
  show.className='mb510-mini-btn mb570-prompt-btn';costBar.append(show);
 }
 basicPane.append(costBar);

 const modelCard=node('section',null,'mb334-set-card');
 modelCard.append(node('h3',null,'mb334-set-card-title','생성 모델 · 샘플러'));
 basicPane.append(modelCard);
 for(const id of ['rd-nai-model','mb336-effort-row','rd-nai-sampler','rd-nai-noise','rd-nai-strip-outfit','rd-nai-inpaint-v5','mb570-vibe-sec']){
  const fld=$(id)?.closest('.rd-nai-f');
  if(fld){const origParent=fld.parentNode,origNext=fld.nextSibling;modelCard.append(fld);ui.onCleanup(()=>{if(origParent)origParent.insertBefore(fld,origNext?.parentNode===origParent?origNext:null);});}
 }

 const paramCard=node('section',null,'mb334-set-card');
 paramCard.append(node('h3',null,'mb334-set-card-title','세부 파라미터'));
 basicPane.append(paramCard);
 const stepperControls=[];
 for(const [id,stepVal,minV,maxV] of [['rd-nai-steps',1,1,50],['rd-nai-scale',0.5,0,10]]){
  const field=$(id)?.closest('.rd-nai-f'),rng=$(id+'-r'),num=$(id);
  if(!field||!rng||!num)continue;
  const origParent=field.parentNode,origNext=field.nextSibling;
  field.classList.add('mb334-param-field');
  paramCard.append(field);
  const row=node('div',null,'mb315-stepper-row mb334-stepper-inline');
  const nudge=delta=>{
   if(rng.disabled)return;
   const curV=parseFloat(num.value||rng.value)||0;
   const nextV=Math.max(minV,Math.min(maxV,Math.round((curV+delta)*10)/10));
   num.value=String(nextV);rng.value=String(nextV);
   rng.dispatchEvent(new Event('input',{bubbles:true}));
   rng.dispatchEvent(new Event('change',{bubbles:true}));
   queueMicrotask(syncStudioSize);
  };
  const minus=button('−',()=>nudge(-stepVal));minus.className='mb315-step-btn';minus.setAttribute('aria-label',(id==='rd-nai-steps'?'스텝':'CFG')+' 감소');
  const plus=button('+',()=>nudge(stepVal));plus.className='mb315-step-btn';plus.setAttribute('aria-label',(id==='rd-nai-steps'?'스텝':'CFG')+' 증가');
  const numOrigParent=num.parentNode,numOrigNext=num.nextSibling;
  row.append(minus,num,plus);
  field.append(row);
  stepperControls.push({minus,plus,rng});
  ui.onCleanup(()=>{
   if(numOrigParent)numOrigParent.insertBefore(num,numOrigNext?.parentNode===numOrigParent?numOrigNext:null);
   row.remove();
   field.classList.remove('mb334-param-field');
   if(origParent)origParent.insertBefore(field,origNext?.parentNode===origParent?origNext:null);
  });
 }
 const seedField=$('rd-nai-seed')?.closest('.rd-nai-f');
 if(seedField){
  const seedOrigParent=seedField.parentNode,seedOrigNext=seedField.nextSibling;
  seedField.classList.add('mb5153-seed-field');
  paramCard.append(seedField);
  ui.onCleanup(()=>{
   seedField.classList.remove('mb5153-seed-field');
   if(seedOrigParent)seedOrigParent.insertBefore(seedField,seedOrigNext?.parentNode===seedOrigParent?seedOrigNext:null);
  });
 }

 const studioOptCard=node('section',null,'mb334-set-card');
 studioOptCard.append(node('h3',null,'mb334-set-card-title','스튜디오 옵션'));
 const makeOptRow=(title,desc,cb)=>{
  const row=node('label',null,'rd-v30-setting mb334-toggle-row mb579-opt-row');
  const copy=node('span',null,'mb579-opt-copy');
  copy.append(node('strong',null,'',title),node('small',null,'',desc));
  row.append(copy,cb);
  return row;
 };
 const autoAdvCb=node('input','mb334-auto-advance');autoAdvCb.type='checkbox';autoAdvCb.checked=isAutoAdvanceOn();
 autoAdvCb.addEventListener('change',()=>{setAutoAdvanceOn(autoAdvCb.checked);const orig=$('mb315-auto-advance');if(orig)orig.checked=autoAdvCb.checked;window.rdToast?.(autoAdvCb.checked?'자동 단계 이동을 켰어요':'자동 단계 이동을 껐어요');});
 studioOptCard.append(makeOptRow('자동 단계 이동','화풍·캐릭터 선택 시 다음 탭으로 자동 이동',autoAdvCb));
 const origV5=$('mb324-pose-prose');
 if(origV5){
  const v5Cb=node('input','mb334-v5-toggle');v5Cb.type='checkbox';v5Cb.checked=origV5.getAttribute('aria-pressed')==='true';
  v5Cb.addEventListener('change',()=>{const curOn=origV5.getAttribute('aria-pressed')==='true';if(curOn!==v5Cb.checked)origV5.click();});
  studioOptCard.append(makeOptRow('체위 자연어 보강','V5 모델에 체위 상황 문장을 자동 보강',v5Cb));
 }
 const proxyToggles=[];
 for(const [origId,proxyId,title,desc] of [
  ['rd-nai-stream','mb579-opt-stream','실시간 스트리밍 프리뷰','생성 중 완성 과정을 단계별로 미리보기'],
  ['rd-nai-variety','mb579-opt-variety','Variety+','구도·얼굴 다양성 강화 (V5는 자동 적용)'],
  ['rd-nai-decrisp','mb579-opt-decrisp','Decrisp','고CFG 색 번짐·과포화 완화 (V4/V4.5용)']
 ]){
  const origCb=$(origId);
  if(!origCb)continue;
  const cb=node('input',proxyId);cb.type='checkbox';cb.checked=Boolean(origCb.checked);cb.disabled=Boolean(origCb.disabled);
  cb.addEventListener('change',()=>{
   if(origCb.checked!==cb.checked){origCb.checked=cb.checked;origCb.dispatchEvent(new Event('change',{bubbles:true}));}
  });
  proxyToggles.push([origCb,cb]);
  studioOptCard.append(makeOptRow(title,desc,cb));
 }
 const transCb=node('input','mb580-opt-transparent');transCb.type='checkbox';
 try{transCb.checked=localStorage.getItem('rd_v5_transparent_v1')==='1';}catch(_){transCb.checked=false;}
 transCb.addEventListener('change',()=>{
  try{localStorage.setItem('rd_v5_transparent_v1',transCb.checked?'1':'0');}catch(_){}
  const curModel=String(window.rdNai?.getOpts?.()?.model||'');
  if(transCb.checked&&!/^nai-diffusion-5/i.test(curModel)){
   window.rdToast?.('V5 모델에서 적용돼요','info');
  }else{
   window.rdToast?.(transCb.checked?'V5 투명 배경을 켰어요':'V5 투명 배경을 껐어요','ok');
  }
  window.rdNai?.updateCost?.();
 });
 studioOptCard.append(makeOptRow('투명 배경 (V5 알파)','V5 모델 생성 시 투명 배경 자동 적용 · V4.5는 안내만',transCb));
 if(proxyToggles.length){
  const syncProxyToggles=()=>{for(const [o,c] of proxyToggles){c.checked=Boolean(o.checked);c.disabled=Boolean(o.disabled);}};
  const modelSel=$('rd-nai-model');
  if(modelSel){
   const onM=()=>queueMicrotask(syncProxyToggles);
   modelSel.addEventListener('change',onM);
   ui.onCleanup(()=>modelSel.removeEventListener('change',onM));
  }
 }
 basicPane.append(studioOptCard);
 const v338Card=node('section',null,'mb334-set-card mb338-set-card');
 v338Card.append(node('h3',null,'mb334-set-card-title','V5 정밀 레퍼런스 · 2D 좌표'));
 for(const id of ['mb338-ref-sec','mb338-coord-sec']){
  const el=$(id);
  if(el){
   const op=el.parentNode,on=el.nextSibling;
   v338Card.append(el);
   ui.onCleanup(()=>{if(op)op.insertBefore(el,on?.parentNode===op?on:null);});
  }
 }
 const onRefChange=()=>queueMicrotask(syncStudioSize);
 window.addEventListener('rd-nai-ref-change',onRefChange);
 ui.onCleanup(()=>window.removeEventListener('rd-nai-ref-change',onRefChange));
 v338Card.addEventListener('click',onRefChange);
 v338Card.addEventListener('change',onRefChange);
 basicPane.append(v338Card);

 const sizeBlock=node('div',null,'mb314-studio-size-block');
 const sizeHead=node('div',null,'mb314-studio-size-head');
 const autoToggle=button('자동 해상도',()=>{$('rd-nai-autosize')?.click();queueMicrotask(syncStudioSize);});
 autoToggle.className='mb314-auto-btn';
 const sizeCurrent=node('span',null,'mb314-size-current');
 sizeHead.append(autoToggle,sizeCurrent);
 const autoReason=node('p',null,'mb314-auto-reason');
 const ratioRow=node('div',null,'mb314-ratio-row');
 const ratioBtns=[['세로','832×1216'],['가로','1216×832'],['정사각','1024×1024']].map(([lbl,dim])=>{
  const b=button('',()=>{
   const orig=[...document.querySelectorAll('#rd-nai-sizes button,.rd-nai-sizes button')].find(x=>x.textContent.includes(lbl)||x.textContent.includes(dim));
   if(orig)orig.click();
   queueMicrotask(syncStudioSize);
  });
  b.className='mb314-ratio-btn';b.dataset.ratioLbl=lbl;b.dataset.ratioDim=dim;
  b.append(node('b',null,null,lbl),node('small',null,null,dim));
  ratioRow.append(b);
  return b;
 });
 const syncStudioSize=()=>{
  const opts=window.rdNai?.getOpts?.();
  const auto=Boolean(opts?.autoSize);
  autoToggle.setAttribute('aria-pressed',String(auto));
  const curSize=(opts?.size||'832x1216').replace('x','×');
  sizeCurrent.textContent=curSize;
  const origReason=$('rd-nai-autoreason')?.textContent?.trim();
  autoReason.textContent=auto?(origReason||'구도에 맞춰 세로·가로 비율을 자동으로 골라요'):'수동 비율 선택 중 · 아래에서 직접 바꿀 수 있어요';
  const free=opts?window.rdNai?.isFree?.(opts):true;
  const refCnt=window.rdNai?.getPreciseRefs?.()?.length||0;
  const [cw,ch]=String(opts?.size||'832x1216').split('x').map(Number);
  const reasons=[];
  if(refCnt)reasons.push('레퍼런스 '+refCnt+'장 +'+(refCnt*5));
  if(cw*ch>1048576)reasons.push('대형 해상도');
  const effSteps=(!refCnt&&/^nai-diffusion-5-full/i.test(String(opts?.model||''))&&opts?.effort==='medium')?14:Number(opts?.steps||28);
  if(effSteps>28)reasons.push('28스텝 초과 ('+effSteps+'스텝)');
  costPill.className='mb315-cost-pill '+(free?'free':'paid');
  costPill.textContent=reasons.length?('Anlas 소모 ('+reasons.join(' · ')+')'):(free?'Opus 무료 조건 범위':'Anlas 소모 범위');
  for(const sc of stepperControls){sc.minus.disabled=sc.rng.disabled;sc.plus.disabled=sc.rng.disabled;}
  for(const b of ratioBtns){
   const orig=[...document.querySelectorAll('#rd-nai-sizes button,.rd-nai-sizes button')].find(x=>x.textContent.includes(b.dataset.ratioLbl)||x.textContent.includes(b.dataset.ratioDim));
   const active=!!(orig&&(orig.classList.contains('on')||orig.classList.contains('active')||orig.getAttribute('aria-pressed')==='true'));
   b.setAttribute('aria-pressed',String(active));
  }
  mb313MenuDot();window.rdFlowSyncStudioBadges?.();
 };
 ui.content.addEventListener('input',()=>queueMicrotask(syncStudioSize));
 ui.content.addEventListener('change',()=>queueMicrotask(syncStudioSize));
 ui.content.addEventListener('click',()=>queueMicrotask(syncStudioSize));
 sizeBlock.append(sizeHead,autoReason,ratioRow);
 basicPane.append(sizeBlock);

 /* v3.36.1: 연구소 퀄리티·UC 탭 및 가중치 안정화 폐기 · 선택 공통 추가 UC만 생성 설정에 유지 */
 const setUnifiedQU=patch=>{
  window.rdNai?.setQualityUcOpts?.({...patch,qualityToggle:false,ucPreset:'none'});
 };
 const customUcCard=node('section',null,'mb334-set-card');
 customUcCard.append(
  node('h3',null,'mb334-set-card-title','공통 추가 네거티브 (선택)'),
  node('span',null,'mb334-sub-lbl','화풍별 전용 UC 뒤에 항상 덧붙일 개인 태그가 있을 때만 입력하세요')
 );
 const customUcInp=node('input');
 customUcInp.type='text';customUcInp.id='mb334-custom-uc';customUcInp.className='mb334-inp-prompt';
 customUcInp.placeholder='예: watermark, text, signature';
 const saveCustomUc=()=>setUnifiedQU({customUc:customUcInp.value});
 customUcInp.addEventListener('input',saveCustomUc);
 customUcInp.addEventListener('change',saveCustomUc);
 customUcCard.append(customUcInp);
 basicPane.append(customUcCard);
 const loadScopeToUI=()=>{
  customUcInp.value=String(window.rdNai?.getOpts?.()?.customUc??'');
 };
 loadScopeToUI();
 syncStudioSize();

 const resetDef=button('기본값 복원',()=>{
  window.rdNai?.resetToDefaults?.();
  window.rdNai?.setQualityUcOpts?.({qualityToggle:false,qualityPreset:'default',customQuality:'',ucPreset:'none',customUc:''});
  loadScopeToUI();
  queueMicrotask(syncStudioSize);
  window.rdToast?.('생성 설정을 기본값으로 복원했어요','ok');
 });
 const basicActions=node('div',null,'mb313-settings-actions mb335-basic-acts');
 const resetSceneBtn=button('장면 초기화',()=>{
  ui.d.addEventListener('close',()=>newScene(),{once:true});ui.d.close();
 });
 resetSceneBtn.classList.add('mb5153-danger-btn');
 basicActions.append(resetDef,resetSceneBtn);
 basicPane.append(basicActions);

 /* === Tab 3: 앱 · API (#19 통합) === */
 status();
 const statusCard=node('section',null,'mb334-set-card mb335-app-status-card');
 const statKeyLine=node('p',null,'mb335-stat-line',$('rd-v30-key-status')?.textContent||'API 키 확인 중');
 const statDraftLine=node('p',null,'mb335-stat-line',$('rd-v30-draft-status')?.textContent||'임시 저장 상태 확인 중');
 const statCountLine=node('p',null,'mb335-stat-line',$('rd-v30-counts')?.textContent||'');
 const syncAppStatusLines=()=>{
  statKeyLine.textContent=$('rd-v30-key-status')?.textContent||'API 키 확인 중';
  statDraftLine.textContent=$('rd-v30-draft-status')?.textContent||'임시 저장 상태 확인 중';
  statCountLine.textContent=$('rd-v30-counts')?.textContent||'';
 };
 window.addEventListener('rd:status-updated',syncAppStatusLines);
 ui.onCleanup(()=>window.removeEventListener('rd:status-updated',syncAppStatusLines));
 statusCard.append(
  node('h3',null,'mb334-set-card-title','현재 상태'),
  statKeyLine,
  statDraftLine,
  statCountLine
 );
 appPane.append(statusCard);

 const apiCard=node('section',null,'mb334-set-card');
 apiCard.append(node('h3',null,'mb334-set-card-title','연결 · API'));
 const apiRow=node('div',null,'mb335-btn-grid-2');
 apiRow.append(button('API 키 관리',()=>{ui.d.addEventListener('close',()=>{window.rd313OpenInputSetup?.({keyOnly:true});},{once:true});ui.d.close();}));
 const apiTest=$('mb315-key-test'),apiTestStatus=$('mb315-key-status');
 if(apiTest){ui.take(apiTest);apiRow.append(apiTest);}
 apiCard.append(apiRow);
 if(apiTestStatus){ui.take(apiTestStatus);apiCard.append(apiTestStatus);}
 const aiSet=document.querySelector('#rd-v30-settings .mb560-ai-settings');
 if(aiSet){ui.take(aiSet);apiCard.append(aiSet);}
 const prefReset=document.querySelector('#rd-v30-settings .mb560-reset-preference');
 if(prefReset){ui.take(prefReset);apiCard.append(prefReset);}
 appPane.append(apiCard);

 const behaviorCard=node('section',null,'mb334-set-card');
 behaviorCard.append(node('h3',null,'mb334-set-card-title','화면 · 동작'));
 const startRow=node('label',null,'rd-v30-setting mb334-toggle-row','시작 화면');
 const startSel=node('select','mb335-start-mode');
 for(const [v,t] of [['home','홈 화면'],['last','마지막 작업 공간']]){const o=node('option',null,null,t);o.value=v;startSel.append(o);}
 startSel.value=prefs.startMode||'home';
 startSel.addEventListener('change',()=>{prefs.startMode=startSel.value;write(PREF,prefs);const orig=$('rd-v30-start-mode');if(orig)orig.value=prefs.startMode;});
 startRow.append(startSel);

 const hapticRow=node('label',null,'rd-v30-setting mb334-toggle-row','생성 완료 햅틱 진동');
 const hapticCb=node('input','mb335-haptic-toggle');hapticCb.type='checkbox';
 hapticCb.checked=Boolean($('mb315-haptic-toggle')?$('mb315-haptic-toggle').checked:localStorage.getItem('rd_haptic_v1')!=='0');
 hapticCb.addEventListener('change',()=>{
  const orig=$('mb315-haptic-toggle');
  if(orig){orig.checked=hapticCb.checked;orig.dispatchEvent(new Event('change',{bubbles:true}));}
  else{try{localStorage.setItem('rd_haptic_v1',hapticCb.checked?'1':'0');}catch(_){}}
 });
 hapticRow.append(hapticCb);

 const restoreRow=node('label',null,'rd-v30-setting mb334-toggle-row','이전 작업 자동 복원');
 const restoreCb=node('input','mb335-restore-draft');restoreCb.type='checkbox';restoreCb.checked=Boolean(prefs.restoreDraft);
 restoreCb.addEventListener('change',()=>{
  prefs.restoreDraft=restoreCb.checked;write(PREF,prefs);
  const orig=$('rd-v30-restore-draft');if(orig)orig.checked=prefs.restoreDraft;
  if(prefs.restoreDraft){lastDraft='';saveDraft();}
  status();
 });
 restoreRow.append(restoreCb);

 const motionRow=node('label',null,'rd-v30-setting mb334-toggle-row','모션 줄이기');
 const motionCb=node('input','mb335-reduced-motion');motionCb.type='checkbox';motionCb.checked=Boolean(window.rdObMotionPreference?.());
 motionCb.addEventListener('change',()=>{window.rdObSetMotionPreference?.(motionCb.checked);const orig=$('rd-ob-reduced-motion');if(orig)orig.checked=motionCb.checked;});
 motionRow.append(motionCb);

 behaviorCard.append(startRow,hapticRow,restoreRow,motionRow);
 appPane.append(behaviorCard);

 const dataCard=node('section',null,'mb334-set-card');
 dataCard.append(node('h3',null,'mb334-set-card-title','백업 · 데이터'));
 const dataGrid=node('div',null,'mb335-btn-grid-2');
 dataGrid.append(
  button('설정 백업 저장',()=>window.exportSettings?.()),
  button('백업 불러오기',()=>{ui.d.close();$('import-file')?.click();}),
  button('앱 HTML 저장',()=>{ui.d.close();ui.d._mb313Cleanup?.();window.downloadSelfHTML?.();}),
  button('임시 저장 비우기',()=>{ui.d.addEventListener('close',()=>$('rd-v30-clear-draft')?.click(),{once:true});ui.d.close();})
 );
 const cacheBtn=$('mb315-cache-reload');
 if(cacheBtn){ui.take(cacheBtn);cacheBtn.classList.add('mb335-full-btn');dataGrid.append(cacheBtn);}
 const zipBtn=button('휴대폰 ZIP 백업 · 복원',()=>{
  ui.d.addEventListener('close',openPhoneBackup,{once:true});ui.d.close();
 });
 zipBtn.className='mb335-full-btn mb390-open';
 dataGrid.prepend(zipBtn);
 dataCard.append(dataGrid);
 appPane.append(dataCard);

 const nativeSet=$('rd-v301-native-settings');
 if(nativeSet){
  const nativeCard=node('section',null,'mb334-set-card mb335-native-card');
  ui.take(nativeSet);
  nativeCard.append(nativeSet);
  appPane.append(nativeCard);
 }

 const advSet=document.querySelector('#rd-v30-settings details.r25-settings-adv');
 if(advSet){
  const advCard=node('section',null,'mb334-set-card mb335-adv-card');
  ui.take(advSet);
  advCard.append(advSet);
  appPane.append(advCard);
 }

 const verFooter=node('p',null,'mb335-set-ver','NAI 빌더 v'+(document.querySelector('meta[name=rd-version]')?.content||'4.0.9'));
 appPane.append(verFooter);

 ui.show();
}
function studioPromptText(prompt){
 const coord=v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)
  ?'ABCDE'[Math.max(0,Math.min(4,Math.round((v.x-.1)/.2)))]+(Math.max(0,Math.min(4,Math.round((v.y-.1)/.2)))+1):'AI 선택';
 const sections=[['메인',prompt.pos],['메인 UC',prompt.neg]];
 for(const [i,c] of (prompt.chars||[]).entries()){
  sections.push(['캐릭터 '+(i+1)+' · '+coord(c.cell),c.text],['캐릭터 '+(i+1)+' UC',c.uc]);
 }
 return sections.filter(([,value])=>value).map(([label,value])=>'['+label+']\n'+value).join('\n\n');
}
function paintStudioPromptPreview(){
 const preview=$('mb313-prompt-preview'),open=$('mb313-open-prompt');
 if(!preview||!open)return;
 try{
  const prompt=window.rdNai?.previewCurrentPrompt?.();
  preview.textContent=prompt?.pos?studioPromptText(prompt):'설계에서 장면을 선택하면 볼 수 있어요.';
  open.disabled=!prompt?.pos;
 }catch(e){preview.textContent=e.message;open.disabled=true;}
}
function mb313ImageTools(){
 const modal=$('rd-nai-modal'),view=modal?.querySelector('.rd-st-view'),stage=$('rd-nai-stage');
 if(!view||!stage||view.dataset.mb313Mounted)return;
 view.dataset.mb313Mounted='1';
 const media=node('section',null,'mb313-media');
 view.prepend(media);
 media.append($('pose-ab-results'),stage,$('rd-nai-meta'),$('rd-nai-hist'));
 let imgTapDownX=0,imgTapDownY=0,imgTapMoved=false,imgTapActive=false,lastImgTapAt=0,lastImgTapX=0,lastImgTapY=0;
 stage.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#rd-nai-img')||busy()){imgTapActive=false;return;}
  if(e.button&&e.button!==0){imgTapActive=false;return;}
  imgTapActive=true;imgTapMoved=false;imgTapDownX=e.clientX;imgTapDownY=e.clientY;
 },true);
 stage.addEventListener('pointermove',e=>{
  if(!imgTapActive||imgTapMoved)return;
  if(Math.hypot(e.clientX-imgTapDownX,e.clientY-imgTapDownY)>14)imgTapMoved=true;
 },true);
 stage.addEventListener('pointerup',e=>{
  if(!imgTapActive)return;
  imgTapActive=false;
  if(imgTapMoved||!e.target.closest('#rd-nai-img')||busy())return;
  const now=Date.now();
  if(now-lastImgTapAt<=320&&Math.hypot(e.clientX-lastImgTapX,e.clientY-lastImgTapY)<=36){
   lastImgTapAt=0;
   if($('rd-nai-img')&&!busy()){window.rdHaptic?.('tap');window.rdNai?.openFullscreen?.('studio');}
  }else{
   lastImgTapAt=now;lastImgTapX=e.clientX;lastImgTapY=e.clientY;
  }
 },true);
 stage.addEventListener('pointercancel',()=>{imgTapActive=false;imgTapMoved=false;},true);
 stage.addEventListener('contextmenu',e=>{if(e.target.closest('#rd-nai-img'))e.preventDefault();});
 stage.addEventListener('keydown',e=>{
  if(e.target.id==='rd-nai-img'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!busy())window.rdNai?.openFullscreen?.('studio');}
 });
 const pane=modal.querySelector('.rd-st-foot');if(!pane)return;
 const fresh=button('새 시드',()=>{$('rd-nai-seedrand')?.click();});fresh.className='mb313-idle-action';
 const ratio=button('비율',()=>{const ui=mb313Dialog('이미지 비율',ratio);if(!ui)return;
  ui.take($('rd-nai-sizes'));
  ui.d.addEventListener('close',sync,{once:true});
  ui.content.addEventListener('click',e=>{if(e.target.closest('.rd-sz'))queueMicrotask(()=>{sync();if(ui.d.open)ui.d.close();});});
  ui.show();
 });ratio.className='mb313-idle-action';
 pane.prepend(fresh,ratio);
 const sync=()=>{
  const size=$('rd-nai-size')?.value;
  if(size){ratio.textContent=size.replace('x','×');ratio.setAttribute('aria-label','이미지 비율 · '+ratio.textContent);}
  mb313MenuDot();
 };
 new MutationObserver(sync).observe(stage,{childList:true});
 modal.addEventListener('change',sync);modal.addEventListener('click',sync);
 for(const type of ['input','change','click'])$('rd-nai-form')?.addEventListener(type,()=>queueMicrotask(paintStudioPromptPreview));
 sync();
}
function installStudioTools(){
 mb313ImageTools();
 const head=$('rd-nai-modal')?.querySelector('.rd-st-head');
 if(!head||head.classList.contains('mb-studio-tools'))return;
 const actions=[
  ['#rd-nai-togal','현재 결과 기록 보기',true],
  ['[data-gal-open]','갤러리 열기',false],
  ['[data-nai-close]','스튜디오 닫기',false]
 ].map(([selector,label,resultOnly])=>({control:head.querySelector(selector),label,resultOnly})).filter(item=>item.control);
 const more=button('⋯',()=>{
  if(head.querySelector('dialog[open]'))return;
  const dialog=node('dialog',null,'d3-picker mb-more-picker');
  dialog.setAttribute('aria-label','스튜디오 더 보기');
  const list=node('div');
  for(const {control,label,resultOnly} of actions){
   if(resultOnly&&B.dataset.studioTab!=='result')continue;
   const action=button(label,()=>{dialog.close();control.click()});
   action.disabled=control.disabled;
   const pressed=control.getAttribute('aria-pressed');
   if(pressed!==null)action.setAttribute('aria-pressed',pressed);
   list.append(action);
  }
  const close=button('닫기',()=>dialog.close());close.autofocus=true;
  dialog.append(node('h3',null,null,'스튜디오 더 보기'),list,close);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  head.append(dialog);dialog.tabIndex=-1;dialog.showModal();dialog.focus({preventScroll:true});
 });
 more.className='rd-st-ic mb-studio-more';
 more.setAttribute('aria-label','스튜디오 더 보기');
 more.setAttribute('aria-haspopup','dialog');
 for(const {control} of actions)control.hidden=true;
 head.classList.add('mb-studio-tools');head.append(more);
 const media=document.querySelector('.mb313-media');
 if(media&&!media.querySelector('.mb314-glass')){
  const glass=node('div',null,'mb314-glass');
  const svgNS='http://www.w3.org/2000/svg';
  const againOrig=$('rd-nai-again');if(againOrig)againOrig.hidden=true;
  let lastFailedInpaint=null;
  const openInpaintEditor=()=>{
   const imgEl=$('rd-nai-img');
   const srcUrl=window.rdNai?.getCurUrl?.()||imgEl?.src;
   const curRecId=window.rdNai?.getCurRec?.()?.id||null;
   const curBlob=window.rdNai?.getCurBlob?.()||null;
   if(!srcUrl||busy()){window.rdToast?.('먼저 이미지를 생성해 주세요','warn');return;}
   const ui=mb313Dialog('인페인트 (영역 수정)',$('mb334-inpaint-btn'));if(!ui)return;
   ui.d.id='mb334-inpaint-dlg';
   ui.d.classList.add('mb334-inpaint-dialog','mb334-set-dialog');
   const closeBtn=ui.d.querySelector('.mb313-close');
   if(closeBtn){closeBtn.textContent='✕';closeBtn.setAttribute('aria-label','인페인트 닫기');}
   const wrap=node('div',null,'mb334-inp-wrap');
   const canvasBox=node('div',null,'mb334-inp-canvas-box');
   const stageWrap=node('div',null,'mb334-inp-stage');
   const bgCvs=document.createElement('canvas');bgCvs.className='mb334-inp-bg';
   const maskCvs=document.createElement('canvas');maskCvs.className='mb334-inp-mask';
   stageWrap.append(bgCvs,maskCvs);
   canvasBox.append(stageWrap);
   const imgObj=new Image();
   let natW=832,natH=1216,brushSize=36,eraseMode=false,strengthVal=1,imgReady=false;
   const vectorStrokes=[];
   const MAX_VECTOR_STROKES=60;
   let baselineMask=null;
   const bgCtx=bgCvs.getContext('2d'),mCtx=maskCvs.getContext('2d');
   let goBtn=null;
   imgObj.onload=()=>{
    if(!ui.d.open)return;
    natW=Math.max(64,Math.round((imgObj.naturalWidth||832)/64)*64);
    natH=Math.max(64,Math.round((imgObj.naturalHeight||1216)/64)*64);
    bgCvs.width=natW;bgCvs.height=natH;
    maskCvs.width=natW;maskCvs.height=natH;
    bgCtx.drawImage(imgObj,0,0,natW,natH);
    imgReady=true;
    const sameFailed=!!(lastFailedInpaint&&lastFailedInpaint.natW===natW&&lastFailedInpaint.natH===natH&&((curRecId&&lastFailedInpaint.recId===curRecId)||(curBlob&&lastFailedInpaint.blob===curBlob)||(!curRecId&&!curBlob&&lastFailedInpaint.url===srcUrl)));
    if(lastFailedInpaint&&!sameFailed)lastFailedInpaint=null;
    if(sameFailed){
     if(lastFailedInpaint.baseline){
      baselineMask=document.createElement('canvas');
      baselineMask.width=natW;baselineMask.height=natH;
      baselineMask.getContext('2d').drawImage(lastFailedInpaint.baseline,0,0);
     }
     vectorStrokes.push(...structuredClone(lastFailedInpaint.strokes||[]));
     if(typeof lastFailedInpaint.strength==='number')strengthVal=lastFailedInpaint.strength;
     if(promptInp&&typeof lastFailedInpaint.extra==='string')promptInp.value=lastFailedInpaint.extra;
     replayMask();
     syncTools();
     window.rdToast?.('직전 실패한 인페인트 마스크를 복원했어요');
    }
    if(goBtn)goBtn.disabled=false;
   };
   imgObj.onerror=()=>{
    if(!ui.d.open)return;
    window.rdToast?.('이미지를 불러오지 못해 인페인트를 열 수 없어요','warn');
    ui.d.close();
   };
   let drawing=false,activePointerId=null,lastPt=null,curStroke=null;
   const getPt=ev=>{
    const r=maskCvs.getBoundingClientRect();
    return {x:Math.round((ev.clientX-r.left)*(natW/Math.max(1,r.width))*10)/10,y:Math.round((ev.clientY-r.top)*(natH/Math.max(1,r.height))*10)/10};
   };
   const drawSegment=(p1,p2,width,erase,ctx=mCtx)=>{
    ctx.save();
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.lineWidth=width;
    ctx.globalCompositeOperation=erase?'destination-out':'source-over';
    ctx.strokeStyle=erase?'rgba(0,0,0,1)':'rgba(123,136,255,0.75)';
    ctx.beginPath();
    if(p1.x===p2.x&&p1.y===p2.y){
     ctx.arc(p1.x,p1.y,width/2,0,Math.PI*2);
     ctx.fillStyle=ctx.strokeStyle;ctx.fill();
    }else{
     ctx.moveTo(p1.x,p1.y);ctx.lineTo(p2.x,p2.y);ctx.stroke();
    }
    ctx.restore();
   };
   const replayStroke=(ctx,st)=>{
    if(st.type==='clear'){ctx.clearRect(0,0,natW,natH);return;}
    let prev={x:st.pts[0][0],y:st.pts[0][1]};
    drawSegment(prev,prev,st.width,st.erase,ctx);
    for(let i=1;i<st.pts.length;i++){
     const pt={x:st.pts[i][0],y:st.pts[i][1]};
     drawSegment(prev,pt,st.width,st.erase,ctx);prev=pt;
    }
   };
   const recordMaskEdit=(edit)=>{
    redoStack.length=0;
    if(vectorStrokes.length>=MAX_VECTOR_STROKES){
     // Keep edits older than the Undo window in one bitmap, not 60 snapshots.
     if(!baselineMask){
      baselineMask=document.createElement('canvas');
      baselineMask.width=natW;baselineMask.height=natH;
     }
     replayStroke(baselineMask.getContext('2d'),vectorStrokes.shift());
    }
    vectorStrokes.push(edit);
   };
   const replayMask=()=>{
    mCtx.clearRect(0,0,natW,natH);
    if(baselineMask)mCtx.drawImage(baselineMask,0,0);
    for(const st of vectorStrokes)replayStroke(mCtx,st);
   };
   // Transform the display only. getPt maps the transformed bounds back to image pixels.
   const pointers=new Map(),redoStack=[];
   let zoom=1,dx=0,dy=0,panMode=false,gesture=null,previewing=false;
   const preview=document.createElement('canvas');
   preview.className='mb345-preview';preview.hidden=true;
   stageWrap.append(preview);
   const viewRow=node('div',null,'mb345-view');
   const minus=button('−',()=>setView(zoom/1.5,dx/1.5,dy/1.5));
   const fit=button('100%',()=>setView(1,0,0));
   const plus=button('+',()=>setView(Math.min(6,zoom*1.5),dx*Math.min(1.5,6/zoom),dy*Math.min(1.5,6/zoom)));
   minus.setAttribute('aria-label','축소');plus.setAttribute('aria-label','확대');fit.setAttribute('aria-label','화면에 맞추기');
   const pan=button('이동',()=>{panMode=!panMode;syncTools();});
   const inspect=button('전송 영역',()=>{
    if(!imgReady||pointers.size)return;
    if(!previewing){
     const {smallCvs,paintedCells}=buildMask();
     preview.width=smallCvs.width;preview.height=smallCvs.height;
     preview.getContext('2d').drawImage(smallCvs,0,0);
     const pct=100*paintedCells/(preview.width*preview.height);
     hint.textContent='흰색이 수정 영역 · '+(pct>0&&pct<0.1?'0.1% 미만':pct.toFixed(1)+'%');
    }
    previewing=!previewing;
    preview.hidden=!previewing;
    syncTools();
   });
   const hint=node('span',null,'mb345-hint');hint.setAttribute('role','status');
   ui.d.querySelector('.mb313-picker-head h2').append(hint);viewRow.append(minus,fit,plus,pan,inspect);
   function setView(z,x,y){
    zoom=Math.min(6,Math.max(1,z));
    const limit=(value,span)=>Math.max(-span,Math.min(span,value));
    dx=limit(x,Math.max(0,(stageWrap.offsetWidth*zoom-canvasBox.clientWidth)/2));
    dy=limit(y,Math.max(0,(stageWrap.offsetHeight*zoom-canvasBox.clientHeight)/2));
    stageWrap.style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
    fit.textContent=Math.round(100*zoom)+'%';
    minus.disabled=zoom<=1;plus.disabled=zoom>=6;
   }
   const resize=new ResizeObserver(()=>setView(zoom,dx,dy));
   resize.observe(stageWrap);resize.observe(canvasBox);
   ui.onCleanup(()=>resize.disconnect());
   const measure=()=>{
    const [a,b=a]=pointers.values(),r=canvasBox.getBoundingClientRect();
    return {x:(a.x+b.x-r.left-r.right)/2,y:(a.y+b.y-r.top-r.bottom)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
   };
   canvasBox.addEventListener('pointerdown',ev=>{
    if(!imgReady||ev.button!==0||pointers.size>=2)return;
    ev.preventDefault();
    pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    try{canvasBox.setPointerCapture(ev.pointerId);}catch(_){}
    if(pointers.size===2||panMode||previewing||ev.target!==maskCvs){
     cancelDraw();
     gesture=measure();return;
    }
    activePointerId=ev.pointerId;
    const pt=getPt(ev),w=Math.max(12,Math.round(brushSize*(Math.max(natW,natH)/512)*10)/10);
    curStroke={type:'stroke',erase:eraseMode,width:w,pts:[[pt.x,pt.y]]};
    drawing=true;lastPt=pt;drawSegment(pt,pt,w,eraseMode);
   });
   canvasBox.addEventListener('pointermove',ev=>{
    if(!pointers.has(ev.pointerId))return;
    ev.preventDefault();
    pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(gesture){
     const now=measure(),z=Math.min(6,Math.max(1,zoom*now.d/gesture.d));
     setView(z,now.x+(dx-gesture.x)*z/zoom,now.y+(dy-gesture.y)*z/zoom);
     gesture=now;return;
    }
    if(!curStroke||ev.pointerId!==activePointerId)return;
    const pt=getPt(ev);
    curStroke.pts.push([pt.x,pt.y]);
    drawSegment(lastPt,pt,curStroke.width,curStroke.erase);
    lastPt=pt;
   });
   function cancelDraw(){
    if(!drawing)return;
    drawing=false;activePointerId=null;lastPt=null;curStroke=null;
    replayMask();
   }
   const finishPointer=ev=>{
    if(!pointers.delete(ev.pointerId))return;
    if(gesture){gesture=pointers.size?measure():null;return;}
    if(ev.type!=='pointerup')cancelDraw();
    if(curStroke)recordMaskEdit(curStroke);
    drawing=false;activePointerId=null;lastPt=null;curStroke=null;
    syncTools();
   };
   for(const event of ['pointerup','pointercancel','lostpointercapture'])canvasBox.addEventListener(event,finishPointer);
   const toolRow=node('div',null,'mb334-inp-tools');
   const sizeBtns=[['세밀',7],['소',20],['중',36],['대',60]].map(([lbl,sz])=>{
    const b=button(lbl,()=>{brushSize=sz;eraseMode=false;panMode=false;syncTools();});
    b.dataset.sz=String(sz);return b;
   });
   const eraseBtn=button('지우개',()=>{eraseMode=panMode||!eraseMode;panMode=false;syncTools();});
   toolRow.append(...sizeBtns,eraseBtn);
   const editRow=node('div',null,'mb345-edit');
   const undoBtn=button('되돌리기',()=>{
    if(pointers.size||!vectorStrokes.length)return;
    redoStack.push(vectorStrokes.pop());replayMask();syncTools();
   });
   const redoBtn=button('다시 실행',()=>{
    if(pointers.size||!redoStack.length)return;
    const edit=redoStack.pop();vectorStrokes.push(edit);replayStroke(mCtx,edit);syncTools();
   });
   const clearBtn=button('전체 지우기',()=>{
    if(pointers.size||!imgReady)return;
    recordMaskEdit({type:'clear'});mCtx.clearRect(0,0,natW,natH);syncTools();
   });
   editRow.append(undoBtn,redoBtn,clearBtn);
   const strRow=node('div',null,'mb334-inp-strength');
   strRow.append(node('span',null,'mb334-inp-lbl','강도'));
   const strBtns=[['약하게',0.55],['보통',0.7],['강하게',0.85],['완전',1]].map(([lbl,v])=>{
    const b=button(lbl,()=>{strengthVal=v;syncTools();});
    b.dataset.str=String(v);return b;
   });
   strRow.append(...strBtns);

   const promptInp=document.createElement('input');
   promptInp.type='text';promptInp.className='mb334-inp-prompt';
   promptInp.placeholder='수정할 내용 추가 (선택 · 예: smile, blush)';
   promptInp.setAttribute('aria-label','인페인트 추가 프롬프트');

   const syncTools=()=>{
    const moving=panMode||previewing;
    if(!previewing)hint.textContent=panMode?'드래그로 이동':'두 손가락으로 확대·이동';
    inspect.textContent=previewing?'편집 복귀':'전송 영역';
    inspect.setAttribute('aria-pressed',String(previewing));
    pan.setAttribute('aria-pressed',String(moving));
    pan.disabled=previewing;
    maskCvs.style.cursor=moving?'grab':'crosshair';
    for(const b of [...sizeBtns,eraseBtn])b.disabled=previewing;
    undoBtn.disabled=previewing||!vectorStrokes.length;
    redoBtn.disabled=previewing||!redoStack.length;
    clearBtn.disabled=previewing||(!vectorStrokes.length&&!baselineMask)||vectorStrokes.at(-1)?.type==='clear';
    for(const b of sizeBtns)b.setAttribute('aria-pressed',String(!moving&&!eraseMode&&Number(b.dataset.sz)===brushSize));
    eraseBtn.setAttribute('aria-pressed',String(!moving&&eraseMode));
    for(const b of strBtns)b.setAttribute('aria-pressed',String(Number(b.dataset.str)===strengthVal));
   };
   syncTools();

   function buildMask(){
    // v4.0.3: NovelAI infill expects strict 8x8 latent-grid binary (#000/#FFF) mask.
    // Scan each 8x8 block for max alpha > 64 so fine strokes are never dropped by 1px nearest-neighbor sampling.
    const gridW=Math.max(1,Math.floor(natW/8)),gridH=Math.max(1,Math.floor(natH/8));
    const fullData=mCtx.getImageData(0,0,natW,natH).data;
    const smallCvs=document.createElement('canvas');smallCvs.width=gridW;smallCvs.height=gridH;
    const smallCtx=smallCvs.getContext('2d');
    const sd=smallCtx.createImageData(gridW,gridH);
    let paintedCells=0;
    for(let gy=0;gy<gridH;gy++){
     const y0=gy*8,y1=Math.min(natH,y0+8);
     for(let gx=0;gx<gridW;gx++){
      const x0=gx*8,x1=Math.min(natW,x0+8);
      let on=false;
      for(let y=y0;y<y1&&!on;y++){
       const rowOff=y*natW;
       for(let x=x0;x<x1;x++){
        if(fullData[(rowOff+x)*4+3]>64){on=true;break;}
       }
      }
      if(on)paintedCells++;
      const v=on?255:0;
      const out=(gy*gridW+gx)*4;
      sd.data[out]=v;sd.data[out+1]=v;sd.data[out+2]=v;sd.data[out+3]=255;
     }
    }
    smallCtx.putImageData(sd,0,0);
    return {smallCvs,paintedCells};
   }
   goBtn=button('인페인트 생성',async()=>{
    if(!imgReady||pointers.size||busy())return;
    if(window.rdNai?.getCurUrl?.()!==srcUrl){window.rdToast?.('원본이 바뀌었어요. 편집기를 다시 열어 주세요.','warn');return;}
    const {smallCvs,paintedCells}=buildMask();
    if(paintedCells<1){window.rdToast?.('수정할 영역을 브러시로 먼저 칠해 주세요','warn');return;}
    const binCvs=document.createElement('canvas');binCvs.width=natW;binCvs.height=natH;
    const binCtx=binCvs.getContext('2d');
    binCtx.imageSmoothingEnabled=false;
    binCtx.drawImage(smallCvs,0,0,natW,natH);
    const imgB64=bgCvs.toDataURL('image/png').split(',')[1];
    const maskB64=binCvs.toDataURL('image/png').split(',')[1];
    const extra=promptInp.value.trim();
    let baseSnap=null;
    if(baselineMask){
     baseSnap=document.createElement('canvas');baseSnap.width=natW;baseSnap.height=natH;
     baseSnap.getContext('2d').drawImage(baselineMask,0,0);
    }
    lastFailedInpaint={recId:curRecId,blob:curBlob,url:srcUrl,natW,natH,strokes:structuredClone(vectorStrokes),baseline:baseSnap,extra,strength:strengthVal};
    ui.d.close();
    const ok=await window.rdNai?.runInpaint?.({imageBase64:imgB64,maskBase64:maskB64,width:natW,height:natH,strength:strengthVal,extraPrompt:extra});
    if(ok)lastFailedInpaint=null;
   });
   goBtn.className='rd-st-go mb334-inp-go';
   goBtn.disabled=!imgReady;

   wrap.append(canvasBox,viewRow,toolRow,editRow,strRow,promptInp,goBtn);
   ui.content.append(wrap);
   ui.show();
   imgObj.src=srcUrl;
  };
  let inpBtn=$('mb334-inpaint-btn');
  if(!inpBtn){
   inpBtn=button('',openInpaintEditor);
   inpBtn.id='mb334-inpaint-btn';
   inpBtn.className='rd-st-ic rd-st-res-act mb314-glass-btn';
   inpBtn.disabled=!$('rd-nai-img');
   inpBtn.setAttribute('aria-label','인페인트');inpBtn.title='인페인트 (영역 수정)';
  }
  let coverBtn=$('mb3372-cover-btn');
  if(!coverBtn){
   coverBtn=button('',async()=>{
    const blob=window.rdNai?.getCurBlob?.();
    if(!blob){window.rdToast?.('먼저 이미지를 생성하거나 기록에서 선택해 주세요','warn');return;}
    const allStyles=typeof readArtStyles==='function'?readArtStyles():[];
    const curRecArtId=window.rdNai?.getCurRec?.()?.meta?.builderState?.artId||'';
    const matchedStyle=allStyles.find(s=>s.id===curRecArtId)||allStyles.find(s=>s.id===selectedArtId)||null;
    if(!matchedStyle||typeof cardThumbs?.write!=='function'){window.rdToast?.('먼저 화풍을 선택해 주세요','warn');return;}
    coverBtn.disabled=true;
    try{
     await cardThumbs.write('style/'+matchedStyle.id,blob);
     if(current!=='lab')cardThumbs.release();
     window.rdToast?.(matchedStyle.name+' 3:4 표지로 지정했어요','ok');
    }catch(e){window.rdToast?.('표지 저장 실패: '+(e?.message||''),'warn');}
    finally{coverBtn.disabled=!window.rdNai?.getCurBlob?.()||Boolean(window.rdNai?.isBusy?.());}
   });
   coverBtn.id='mb3372-cover-btn';
   coverBtn.className='rd-st-ic rd-st-res-act mb314-glass-btn';
   coverBtn.disabled=!$('rd-nai-img');
   coverBtn.setAttribute('aria-label','현재 화풍 표지로 지정');coverBtn.title='현재 화풍 3:4 표지로 지정';
  }
  const paths={
   'rd-nai-dl':'M12 4v10m0 0 4-4m-4 4-4-4M5 18h14',
   'rd-nai-pin':'M12 21s7-4.4 7-10a7 7 0 1 0-14 0c0 5.6 7 10 7 10zM12 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
   'mb334-inpaint-btn':'M18.37 2.63a2.12 2.12 0 0 1 3 3L14 13l-4 1 1-4 7.37-7.37zM9 14c-1.5 0-3 1-3 3 0 1.2-1 2-2 2 1.5 1.5 4 2 6 1 1.5-.75 2-2.2 2-3.5',
   'mb3372-cover-btn':'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm4 10 3-3 2 2 4-4 3 3'
  };
  for(const id of ['rd-nai-dl','rd-nai-pin','mb334-inpaint-btn','mb3372-cover-btn']){
   const b=id==='mb334-inpaint-btn'?inpBtn:id==='mb3372-cover-btn'?coverBtn:$(id);if(!b)continue;
   b.hidden=false;b.classList.add('mb314-glass-btn');
   if(!b.querySelector('svg')){
    b.textContent='';
    const svg=document.createElementNS(svgNS,'svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svgNS,'path');path.setAttribute('d',paths[id]);svg.append(path);b.append(svg);
   }
   glass.append(b);
  }
  media.append(glass);
  if(!$('mb3372-sub-bar')){
   const subBar=ep(node('div','mb3372-sub-bar','mb3372-sub-bar'));
   subBar.hidden=true;
   const subChip=button('',()=>{window.rdV3372RefreshSub?.(true);});
   subChip.id='mb3372-sub-chip';subChip.className='mb3372-sub-chip';
   subChip.setAttribute('aria-label','NovelAI 구독 및 V5 배터리 잔량 새로고침');
   const subV5mBtn=button('⚡ V5M 절약 전환',()=>{
    const res=window.rdNai?.applyInspectParams?.({model:'nai-diffusion-5-full-medium'});
    if(res?.applied?.length)window.rdToast?.('V5M 절약 모드(14스텝·배터리 42% 절감)로 전환했어요','ok');
    subV5mBtn.hidden=true;
   });
   subV5mBtn.id='mb3372-sub-v5m';subV5mBtn.className='mb3372-sub-v5m';subV5mBtn.hidden=true;
   subBar.append(subChip,subV5mBtn);
   const topAppbar=$('rd-v27-appbar'),menuAnchor=$('mb313-menu');
   if(topAppbar&&menuAnchor)topAppbar.insertBefore(subBar,menuAnchor);
   else if(topAppbar)topAppbar.append(subBar);
   else media.prepend(subBar);
  }
 }
}
function build(){
 B.classList.add('rd-v30');B.classList.remove('mb-booting');const nav=ep(node('nav','rd-v30-nav'));nav.setAttribute('aria-label','작업 공간');for(const s of spaces.filter(s=>s!=='studio')){const b=button('',()=>go(s));b.dataset.space=s;b.append(node('span',null,'rd-v30-icon',glyph[s]),node('span',null,null,labels[s]));nav.append(b)}B.append(nav);
 const pane=ep(node('main','rd-v30-pane'));$('rd-shell').append(pane);const home=node('div','rd-v30-home'),lab=node('div','rd-v30-lab');pane.append(home,lab);
 const launch=node('div',null,'rd-v30-launch');const homeHead=node('div',null,'r25-home-head');const brand=node('div',null,'hf015-brand');
 const logo=node('img');logo.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDggMTA4Ij48cmVjdCB3aWR0aD0iMTA4IiBoZWlnaHQ9IjEwOCIgcng9IjI2IiBmaWxsPSIjMTAxMTEzIi8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNTQgNTQpIiBmaWxsPSIjRjNFREUyIj48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgwKSIgZD0iTS00IC0zMCBBMzAgMzAgMCAwIDEgMjQgLTE4IEw3IDEyIEwtNCAtN1oiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg2MCkiIGQ9Ik0tNCAtMzAgQTMwIDMwIDAgMCAxIDI0IC0xOCBMNyAxMiBMLTQgLTdaIi8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTIwKSIgZD0iTS00IC0zMCBBMzAgMzAgMCAwIDEgMjQgLTE4IEw3IDEyIEwtNCAtN1oiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxODApIiBkPSJNLTQgLTMwIEEzMCAzMCAwIDAgMSAyNCAtMTggTDcgMTIgTC00IC03WiIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI0MCkiIGQ9Ik0tNCAtMzAgQTMwIDMwIDAgMCAxIDI0IC0xOCBMNyAxMiBMLTQgLTdaIi8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzAwKSIgZD0iTS00IC0zMCBBMzAgMzAgMCAwIDEgMjQgLTE4IEw3IDEyIEwtNCAtN1oiLz48Y2lyY2xlIHI9IjkuNyIgZmlsbD0iIzEwMTExMyIvPjwvZz48L3N2Zz4=';logo.alt='';logo.width=320;logo.height=320;
 const brandText=node('div');brandText.append(node('h1',null,null,'NAI 빌더'),node('small',null,null,'Imagine. Compose. Create.'));brand.append(logo,brandText);
 const homeActions=node('div',null,'r25-home-actions');
 const homeReset=button('초기화',()=>newScene({stayHome:true}));homeReset.id='rd-v30-home-reset';homeReset.setAttribute('aria-label','현재 장면 초기화');
 const homeSettingsBtn=button('설정',()=>mb313Menu(homeSettingsBtn,'app'));homeActions.append(homeReset,homeSettingsBtn);
 homeHead.append(brand,homeActions);const mb332Hero=button('',()=>{window.rdOpenDesignTab?.('image');});mb332Hero.id='mb332-home-hero';mb332Hero.className='mb332-home-hero';const mb333HeroSum=node('span','rd-v30-home-summary','r25-home-scene-summary mb333-hero-sum','선택 없음 · 새 장면 준비됨');mb332Hero.append(node('span',null,'mb332-hero-eyebrow','캔버스 스튜디오'),node('strong',null,'mb332-hero-title','스튜디오 열기'),node('small',null,'mb332-hero-sub','이미지 보며 화풍 · 캐릭터 · 포즈 · 샷 바로 조절'),mb333HeroSum);const projectHome=button('프로젝트 관리',()=>openProjects(projectHome));
 projectHome.id='mb400-home';
 home.append(homeHead,mb332Hero,projectHome,launch);
 for(const [s,t,sub,icon] of [['builder','빌더','장면 설계 · 이미지 생성','☷'],['lab','NAI 인스펙터','PNG·WebP 메타 분석 · 화풍 스포이드','🔍'],['gallery','보관함','보관 작품 · 전체 기록','▧'],['codex','태그 도감','4.1만 태그 · 스튜디오 칩 편집 · 추가','▤']]){
  if(s==='codex'){
   const b=button('',()=>window.rdMb401Codex?.openCodex?.(b,'browse'));b.id='mb401-home-codex';b.dataset.space='codex';
   const symbol=node('span',null,'rd-v30-launch-icon',icon);symbol.setAttribute('aria-hidden','true');
   b.append(symbol,node('b',null,null,t),node('small',null,null,sub));
   const arrow=node('span',null,'rd-v30-launch-arrow','↗');arrow.setAttribute('aria-hidden','true');
   b.append(arrow);launch.append(b);continue;
  }
  const b=button('',()=>go(s));b.dataset.space=s;
  const symbol=node('span',null,'rd-v30-launch-icon',icon);symbol.setAttribute('aria-hidden','true');
  b.append(symbol,node('b',null,null,t),node('small',null,null,sub));
  const arrow=node('span',null,'rd-v30-launch-arrow','↗');arrow.setAttribute('aria-hidden','true');
  b.append(arrow);launch.append(b);
 }
 const header=document.querySelector('#rd-left header');const settings=ep(node('section','rd-v30-settings','rd-v30-card'));const setHead=node('div',null,'mb332-set-head');const setClose=button('✕',()=>window.rdV27Menu?.(false));setClose.className='mb332-set-close';setClose.setAttribute('aria-label','설정 닫기');setHead.append(node('h2',null,null,'앱 설정'),setClose);settings.append(setHead,node('p','rd-v30-key-status'),node('p','rd-v30-draft-status'),node('p','rd-v30-counts'));
 const l=node('label',null,'rd-v30-setting','시작 화면'),sel=node('select');sel.id='rd-v30-start-mode';for(const [v,t] of [['home','홈 화면'],['last','마지막 작업 공간']]){const o=node('option',null,null,t);o.value=v;sel.append(o)}sel.value=prefs.startMode;sel.addEventListener('change',()=>{prefs.startMode=sel.value;write(PREF,prefs)});l.append(sel);
 const l2=node('label',null,'rd-v30-setting','이전 작업 자동 복원'),cb=node('input','rd-v30-restore-draft');cb.type='checkbox';cb.checked=prefs.restoreDraft;cb.addEventListener('change',()=>{prefs.restoreDraft=cb.checked;write(PREF,prefs);if(cb.checked){lastDraft='';saveDraft()}status()});l2.append(cb);
 const key=button('API 키 관리',()=>{window.rdV27Menu?.(false);go('studio');const block=$('rd-nai-settings');if(block){block.open=true;block.scrollIntoView({block:'nearest'})}});
 const clear=button('임시 저장 비우기',async()=>{if(batch())return;if(!await rdConfirm({title:'임시 저장 비우기',body:'다음 실행 때 복원할 임시 작업만 비웁니다. 현재 작업과 저장한 설정은 유지합니다.',confirmText:'비우기',danger:true}))return;if(batch())return;try{localStorage.removeItem(DRAFT);lastDraft=JSON.stringify(snapshot());draftStatus='임시 저장 비움';status()}catch(_){window.rdToast?.('임시 저장을 비우지 못했어요','warn')}});clear.id='rd-v30-clear-draft';
 const motionLabel=node('label',null,'rd-v30-setting','모션 줄이기'),motionToggle=node('input','rd-ob-reduced-motion');motionToggle.type='checkbox';motionToggle.checked=window.rdObMotionPreference();motionToggle.addEventListener('change',()=>window.rdObSetMotionPreference(motionToggle.checked));motionLabel.append(motionToggle);
 settings.append(node('h3',null,null,'연결 · API'),key,node('h3',null,null,'화면 · 동작'),l,l2,motionLabel,
  node('h3',null,null,'백업 · 데이터'),clear,button('보관 작품 및 기록 관리',()=>go('gallery')),
  node('p',null,null,'설정 백업에는 작가 사진과 카드 표지가 포함됩니다. 보관함 원본은 설정의 휴대폰 ZIP 백업에서 함께 저장하세요.'),
  button('설정 백업 저장',()=>window.exportSettings()),button('백업 파일 불러오기',()=>$('import-file').click()),
  button('앱 HTML 저장',()=>window.downloadSelfHTML()),
  node('h3',null,null,'데이터 패치 JSON'),
  (()=>{
   const wrap=node('div','mb-data-patch-wrap');wrap.style.cssText='display:grid;gap:8px;min-width:0;overflow-wrap:anywhere';
   const stat=node('p','mb-data-patch-status');stat.setAttribute('aria-live','polite');
   const inp=node('input','mb-data-patch-input');inp.type='file';inp.accept='.json,application/json';inp.hidden=true;
   const report=e=>window.rdToast?.('데이터 패치 오류: '+(e?.message||'형식 불일치'),'warn');
   const sync=()=>{const patch=readDataPatch();stat.textContent=patch?'적용 중: '+(patch.name||'이름 없음')+' ('+(patch.updatedAt||'날짜 없음')+')':'기본값 사용 중';reset.disabled=!patch;};
   const refresh=()=>{sync();window.generate?.();};
   const load=button('패치 JSON 불러오기',()=>{try{assertDataPatchIdle();inp.click();}catch(e){report(e);}});load.id='mb-data-patch-load';
   const reset=button('패치 초기화',async()=>{try{assertDataPatchIdle();if(!await mb335ConfirmReset(reset,{title:'데이터 패치 초기화',body:'데이터 패치만 지우고 기본값으로 되돌릴까요?',confirmText:'초기화',danger:true}))return;assertDataPatchIdle();clearDataPatch();refresh();window.rdToast?.('데이터 패치를 초기화했어요');}catch(e){report(e);}});reset.id='mb-data-patch-reset';
   inp.addEventListener('change',async()=>{const f=inp.files?.[0];inp.value='';if(!f)return;try{assertDataPatchIdle();if(f.size>DATA_PATCH_LIMIT)throw new Error('256KB 이하의 JSON 파일만 사용할 수 있습니다.');saveDataPatch(await f.text());refresh();window.rdToast?.('데이터 패치 적용 완료');}catch(e){report(e);}});
   wrap.append(stat,inp,load,reset);sync();return wrap;
  })(),
  node('h3',null,null,'프롬프트 보정 (JSON)'),
  (()=>{
   const wrap=node('div','rd-v355-ov-wrap');
   const stat=node('p','rd-v355-ov-stat');
   const syncOv=()=>{const n=Object.keys(window.rdReadPromptOverrides?.().poses||{}).length;stat.textContent='적용 중: '+n+'개 체위 (미설정 시 기본 출력과 동일)';};
   syncOv();
   const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.style.display='none';
   inp.addEventListener('change',async()=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;try{const parsed=JSON.parse(await f.text());const n=window.rdSavePromptOverrides(parsed);syncOv();window.generate?.();window.rdToast?.('프롬프트 보정 '+n+'개 체위 적용됨');}catch(e){window.rdToast?.('보정 JSON 오류: '+(e?.message||'형식 불일치'),'warn');}});
   const btnImp=button('보정 JSON 불러오기',()=>inp.click());
   const btnExp=button('보정 JSON 내보내기',()=>window.exportPromptOverrides?.());
   const btnClr=button('보정 초기화',async()=>{if(!await mb335ConfirmReset(btnClr,{title:'프롬프트 보정 초기화',body:'적용 중인 JSON 보정 데이터를 모두 지우고 기본 출력으로 되돌릴까요?',confirmText:'초기화',danger:true}))return;window.rdClearPromptOverrides?.();syncOv();window.generate?.();window.rdToast?.('프롬프트 보정을 초기화했어요');});
   wrap.append(stat,inp,btnImp,btnExp,btnClr);
   return wrap;
  })());
 if(window.AndroidBridge){
  const native=node('div','rd-v301-native-settings');native.append(node('h2',null,null,'Android 앱 설정'));
  let version='확인 불가';try{version=String(window.AndroidBridge.appVersion())}catch(_){}
  native.append(node('p',null,null,'Android '+version+' · 웹 @@MB_VERSION@@'));
  const hp=window.rdAndroidHapticPrefs();
  function toggle(label,field){const row=node('label',null,'rd-v30-setting',label),input=node('input');input.type='checkbox';input.checked=hp[field];input.dataset.rdHapticField=field;input.addEventListener('change',()=>{const cur=window.rdAndroidHapticPrefs();cur[field]=input.checked;window.rdAndroidSaveHapticPrefs(cur);if(field==='complete'){try{localStorage.setItem('rd_haptic_v1',input.checked?'1':'0');}catch(_){}}});row.append(input);native.append(row)}
  toggle('터치 진동','touch');
  const strength=node('label',null,'rd-v30-setting','터치 진동 느낌'),choice=node('select');
  for(const [v,t] of [['weak','약하게'],['normal','보통'],['strong','강하게']]){const o=node('option',null,null,t);o.value=v;choice.append(o)}choice.value=hp.strength;choice.addEventListener('change',()=>{const cur=window.rdAndroidHapticPrefs();cur.strength=choice.value;window.rdAndroidSaveHapticPrefs(cur)});strength.append(choice);native.append(strength);
  toggle('생성 완료 진동','complete');toggle('오류 경고 진동','warn');
  native.append(button('터치 진동 시험',()=>window.rdHaptic('tap')));
  native.append(node('p',null,null,'기기와 시스템 진동 설정에 따라 느낌이 달라질 수 있습니다.'));
  const release=node('a',null,null,'APK 최신 버전 확인');release.href='https://github.com/EhdQkddhdld/my-builder/releases/latest';native.append(release);
  settings.append(native);
 }
 // R2 design finish: group existing settings nodes; retain all handlers and IDs.
 const statusGroup=node('div',null,'r25-settings-status');
 for(const id of ['rd-v30-key-status','rd-v30-draft-status','rd-v30-counts']){const n=settings.querySelector('#'+id);if(n)statusGroup.append(n)}
 setHead.after(statusGroup);
 let group=null;
 for(const n of Array.from(settings.children)){
  if(n.tagName==='H3'){group=node('section',null,'r25-settings-group');n.before(group);group.append(n);}
  else if(group)group.append(n);
 }
 // Keep prompt and data controls inside the advanced settings disclosure.
 const advTargets=[...settings.querySelectorAll(':scope > .r25-settings-group')].filter(s=>{
  const t=s.querySelector(':scope > h3')?.textContent||'';
  return t==='백업 · 데이터'||t==='데이터 패치 JSON'||t==='프롬프트 보정 (JSON)';
 });
 if(advTargets.length){
  const adv=node('details',null,'r25-settings-adv');
  const advSum=node('summary',null,null,'고급 · 백업 및 패치');
  adv.append(advSum);

  advTargets[0].before(adv);
  for(const s of advTargets)adv.append(s);
 }
 const rail=node('nav','mb314-set-rail','mb314-set-rail');
 rail.setAttribute('aria-label','설정 분류');
 for(const g of settings.querySelectorAll(':scope > .r25-settings-group')){
  const title=g.querySelector(':scope > h3')?.textContent;if(!title)continue;
  rail.append(button(title,()=>g.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'})));
 }
 if(rail.childElementCount)settings.prepend(rail);
 (function mb314Defaults(){
  const APP_VER='v'+(document.querySelector('meta[name=rd-version]')?.content||'4.0.9'),APP_DATE='2026-12-21';
  const group=node('section',null,'r25-settings-group');
  group.id='mb314-gen-defaults';
  group.append(node('h3',null,null,'빠른 설정'));
  const autoAdvLabel=node('label',null,'rd-v30-setting','자동 단계 이동');
  const autoAdv=node('input','mb315-auto-advance');autoAdv.type='checkbox';autoAdv.checked=isAutoAdvanceOn();
  autoAdv.addEventListener('change',()=>{setAutoAdvanceOn(autoAdv.checked);window.rdToast?.(autoAdv.checked?'자동 단계 이동을 켰어요':'자동 단계 이동을 껐어요');});
  autoAdvLabel.append(autoAdv);
  const hapticLabel=node('label',null,'rd-v30-setting','생성 완료 햅틱 진동');
  const haptic=node('input','mb315-haptic-toggle');haptic.type='checkbox';
  try{haptic.checked=window.rdAndroidHapticPrefs?window.rdAndroidHapticPrefs().complete:localStorage.getItem('rd_haptic_v1')!=='0';}catch(_){haptic.checked=true;}
  haptic.addEventListener('change',()=>{try{const on=haptic.checked;localStorage.setItem('rd_haptic_v1',on?'1':'0');if(window.rdAndroidHapticPrefs&&window.rdAndroidSaveHapticPrefs){const hp=window.rdAndroidHapticPrefs();hp.complete=on;window.rdAndroidSaveHapticPrefs(hp);}}catch(_){}window.rdToast?.(haptic.checked?'햅틱 진동을 켰어요':'햅틱 진동을 껐어요');});
  hapticLabel.append(haptic);
  const keyRow=node('p','mb314-key-mask',null,'저장된 키 없음');
  const keyStatus=node('p','mb315-key-status','mb315-key-status','');keyStatus.hidden=true;
  let keyTestGeneration=0;
  keyStatus.addEventListener('rd:key-test-reset',()=>{++keyTestGeneration;});
  const currentKey=()=>{try{return (localStorage.getItem('rd_nai_key_v1')||'').trim();}catch(_){return '';}};
  const parseSubJson=(j)=>{
   const tierTxt=j?.tier>=3?'Opus':j?.tier===2?'Scroll':j?.tier===1?'Tablet':'무료';
   const ts=j?.trainingStepsLeft;
   const fixed=typeof ts==='object'&&ts?Number(ts.fixedTrainingStepsLeft||0):Number(ts||0);
   const purchased=typeof ts==='object'&&ts?Number(ts.purchasedTrainingSteps||0):0;
   const totalAnlas=Math.max(0,Math.round(fixed+purchased));
   const pctRaw=j?.usage?.percent;
   const hasBasePct=pctRaw!==null&&pctRaw!==undefined&&pctRaw!==''&&Number.isFinite(Number(pctRaw));
   const basePct=hasBasePct?Math.max(0,Math.round(Number(pctRaw))):null;
   const purchRaw=j?.usage?.purchasedPercent;
   const purchasedPct=(purchRaw!==null&&purchRaw!==undefined&&purchRaw!==''&&Number.isFinite(Number(purchRaw)))?Math.max(0,Math.round(Number(purchRaw))):0;
   const batteryPct=basePct!==null?(basePct+purchasedPct):null;
   return {tierTxt,fixed,purchased,totalAnlas,basePct,purchasedPct,batteryPct,isNegative:Boolean(j?.usage?.isNegative),nextSec:Number(j?.usage?.timeUntilNextPercent||0)};
  };
  const fetchNaiSub=async(key,signal)=>{
   const init={method:'GET',headers:{Authorization:'Bearer '+key},credentials:'omit',referrerPolicy:'no-referrer',signal};
   return await fetch('https://image.novelai.net/user/subscription',init);
  };
  let lastSubFetchAt=0,subFetchKey="",subController=null,lastSubInfo=null;
  const paintSubBar=(info)=>{
   lastSubInfo=info||null;
   window.__mb5153ApiAuthSummary=info?(info.tierTxt+(info.batteryPct!==null?' · 배터리 '+info.batteryPct+'%':'')+' · '+info.totalAnlas.toLocaleString()+' Anlas'):'';
   status();
   const bar=$('mb3372-sub-bar'),chip=$('mb3372-sub-chip'),v5mBtn=$('mb3372-sub-v5m');
   if(!bar||!chip)return;
   if(!info){bar.hidden=true;chip.textContent="";chip.removeAttribute("title");delete chip.dataset.low;if(v5mBtn)v5mBtn.hidden=true;return;}
   chip.replaceChildren();
   chip.append(node('span',null,'mb3386-sub-tier',info.tierTxt));
   if(info.batteryPct!==null){
    const clamped=Math.max(0,Math.min(100,info.batteryPct));
    const tone=info.batteryPct<=20?'low':info.batteryPct<=50?'mid':'high';
    const track=node('span',null,'mb3386-sub-gauge');track.setAttribute('aria-hidden','true');
    const fill=document.createElement('i');fill.style.width=clamped+'%';fill.dataset.tone=tone;
    track.append(fill);
    chip.append(track,node('span',null,'mb3386-sub-pct',info.batteryPct+'%'));
   }
   chip.append(node('span',null,'mb3386-sub-anlas',info.totalAnlas.toLocaleString()+' Anlas'));
   const boostNote=info.purchasedPct>0?(' · 배터리 기본 '+info.basePct+'% + 추가 '+info.purchasedPct+'%'):'';
   chip.title='구독 '+info.fixed.toLocaleString()+' + 구매 '+info.purchased.toLocaleString()+' Anlas'+boostNote+' (탭하여 새로고침)';
   chip.dataset.low=String(info.batteryPct!==null&&info.batteryPct<=20);
   if(v5mBtn){
    const opts=window.rdNai?.getOpts?.()||{};
    const showSuggest=info.batteryPct!==null&&info.batteryPct<=20&&opts.model==='nai-diffusion-5-full'&&opts.effort!=='medium';
    v5mBtn.hidden=!showSuggest;
   }
   bar.hidden=false;
  };
  window.rdV3372SyncSubSuggest=()=>{if(lastSubInfo)paintSubBar(lastSubInfo);};
  const resetSubBar=()=>{
   subController?.abort();subController=null;
   subFetchKey="";lastSubFetchAt=0;
   paintSubBar(null);
  };
  keyStatus.addEventListener('rd:key-test-reset',resetSubBar);
  window.addEventListener('storage',e=>{if(e.key===null||e.key==='rd_nai_key_v1')resetSubBar();});
  window.rdV3372RefreshSub=async(force=false,opts={})=>{
   const key=currentKey();
   if(!key){resetSubBar();return null;}
   if(subFetchKey!==key){resetSubBar();subFetchKey=key;}
   const now=Date.now(),cooldown=opts?.afterGen?5000:60000;
   if(!force&&(subController||now-lastSubFetchAt<cooldown))return null;
   subController?.abort();
   const ac=new AbortController();subController=ac;
   const isCurrent=()=>subController===ac&&!ac.signal.aborted&&currentKey()===key;
   const tm=setTimeout(()=>ac.abort(),8000);
   try{
    const res=await fetchNaiSub(key,ac.signal);
    if(!isCurrent())return null;
    if(!res.ok){
     if(res.status===401||res.status===403)paintSubBar(null);
     if(force)window.rdToast?.('구독 상태 갱신 실패 ('+res.status+')','warn');
     return null;
    }
    const payload=await res.json();
    if(!isCurrent())return null;
    const info=parseSubJson(payload);
    lastSubFetchAt=Date.now();
    paintSubBar(info);
    if(force)window.rdToast?.('구독 상태 갱신: '+info.tierTxt+(info.batteryPct!==null?' · 배터리 '+info.batteryPct+'%':'')+' · '+info.totalAnlas.toLocaleString()+' Anlas','ok');
    return info;
   }catch(_){if(force)window.rdToast?.('구독 상태를 불러오지 못했어요. 네트워크를 확인해 주세요','warn');return null;}
   finally{clearTimeout(tm);if(subController===ac)subController=null;}
  };
  const test=button('연결 테스트',async()=>{
   const key=currentKey(),generation=++keyTestGeneration;
   const isCurrent=()=>generation===keyTestGeneration&&currentKey()===key;
   if(!key){
    keyStatus.textContent='상태: 저장된 키 없음';keyStatus.dataset.state='warn';keyStatus.hidden=false;
    window.rdToast?.('저장된 키가 없어요. API 키 관리에서 넣어 주세요','warn');return;
   }
   test.disabled=true;test.textContent='연결 확인 중…';
   const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),10000);
   try{
    const res=await fetchNaiSub(key,ac.signal);
    if(!isCurrent())return;
    if(res.ok){
     let summary='정상';
     try{
      const info=parseSubJson(await res.json());
      subFetchKey=key;lastSubFetchAt=Date.now();
      paintSubBar(info);
      summary=info.tierTxt+(info.batteryPct!==null?' · 배터리 '+info.batteryPct+'%':'')+' · '+info.totalAnlas.toLocaleString()+' Anlas';
     }catch(_){}
     if(!isCurrent())return;
     if(!window.__mb5153ApiAuthSummary&&summary)window.__mb5153ApiAuthSummary=summary;
     keyStatus.textContent='상태: 정상 연결됨 ('+summary+')';keyStatus.dataset.state='ok';keyStatus.hidden=false;
     status();
     window.rdToast?.('API 연결 정상 ('+summary+')','ok');
    }else if(res.status===401||res.status===403){
     window.__mb5153ApiAuthSummary='';
     keyStatus.textContent='상태: 키 만료 또는 권한 오류 ('+res.status+')';keyStatus.dataset.state='err';keyStatus.hidden=false;
     status();
     window.rdToast?.('API 키가 만료됐거나 올바르지 않아요','warn');
    }else if(res.status===429){
     keyStatus.textContent='상태: 요청 제한 (429) — 잠시 뒤 다시 확인';keyStatus.dataset.state='warn';keyStatus.hidden=false;
     window.rdToast?.('요청 제한(429) 상태예요. 잠시 뒤 다시 확인해 주세요','warn');
    }else{
     keyStatus.textContent='상태: 서버 응답 오류 ('+res.status+')';keyStatus.dataset.state='err';keyStatus.hidden=false;
     window.rdToast?.('API 연결 오류 ('+res.status+')','warn');
    }
   }catch(e){
    if(!isCurrent())return;
    const msg=e?.name==='AbortError'?'응답 시간 초과 (10초)':'네트워크/CORS 연결 오류';
    keyStatus.textContent='상태: '+msg;keyStatus.dataset.state='err';keyStatus.hidden=false;
    window.rdToast?.(msg,'warn');
   }finally{clearTimeout(tm);test.disabled=false;test.textContent='연결 테스트';}
  });
  test.id='mb315-key-test';
  autoAdvLabel.hidden=true;
  group.append(autoAdvLabel,hapticLabel);
  const setHeadEl=settings.querySelector('.mb332-set-head');
  if(setHeadEl){settings.prepend(setHeadEl);setHeadEl.after(group);}else{rail.after(group);}
  const api=[...settings.querySelectorAll(':scope > .r25-settings-group')].find(s=>(s.querySelector(':scope > h3')?.textContent||'')==='연결 · API');
  if(api){api.append(keyRow,test,keyStatus);}
  const railBtn=button('빠른 설정',()=>group.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'}));
  rail.prepend(railBtn);

  const backupGroup=[...settings.querySelectorAll(':scope > .r25-settings-group, :scope > .r25-settings-adv > .r25-settings-group')].find(s=>(s.querySelector(':scope > h3')?.textContent||'')==='백업 · 데이터');
  const cacheBtn=button('캐시 새로고침',()=>{
   cacheBtn.disabled=true;cacheBtn.textContent='새로고침 중…';
   if(typeof window.AndroidBridge?.forceWebRefresh==='function'){
    setTimeout(()=>{if(cacheBtn){cacheBtn.disabled=false;cacheBtn.textContent='캐시 새로고침';}},6000);
    try{window.AndroidBridge.forceWebRefresh();return;}catch(_){}
   }
   const u=new URL(location.href);u.searchParams.set('v',APP_VER);u.searchParams.set('_r',String(Date.now()));
   location.replace(u.toString());
  });
  cacheBtn.id='mb315-cache-reload';
  const verLine=node('p','mb315-app-version','mb315-app-version','웹 @@MB_VERSION@@ · 코어 3.67.0 · 업데이트 '+APP_DATE);
  if(backupGroup){backupGroup.append(cacheBtn);}settings.append(verLine);

  function syncDefaults(){
   autoAdv.checked=isAutoAdvanceOn();
   try{const hOn=window.rdAndroidHapticPrefs?window.rdAndroidHapticPrefs().complete:localStorage.getItem('rd_haptic_v1')!=='0';haptic.checked=hOn;const nc=document.querySelector('input[data-rd-haptic-field="complete"]');if(nc)nc.checked=hOn;}catch(_){haptic.checked=true;}
   keyRow.textContent=$('rd-nai-keyinfo')?.textContent||'저장된 키 없음';
  }
  settings.addEventListener('change',()=>queueMicrotask(syncDefaults));
  window.addEventListener('rd:settings-open',()=>queueMicrotask(syncDefaults));
  syncDefaults();
 })();
 header.append(settings);
 window.rdMb401Codex?.installAiSearchSettings?.();
 window.rdV5Prompt?.mountInAppSettings?.();
 const bar=$('rd-v27-appbar');const backBtn=ep(button('‹',()=>window.rdHandleBack?.()));backBtn.id='rd-v30-back';backBtn.setAttribute('aria-label','뒤로가기');bar.prepend(backBtn);$('rd-v27-menu').textContent='⋮';$('rd-v27-menu').setAttribute('aria-label','더보기 및 앱 설정');

 move($('step-nav'),B);const fourth=ep(button('최종 확인',()=>window.jumpToStep('step-4')));fourth.id='rd-v30-step4';$('step-nav').insertBefore(fourth,$('rd-library-tab'));hide($('rd-library-tab'),true);['1. 기본','2. 장면','3. 환경'].forEach((t,i)=>{const b=$('step-nav').children[i];const label=b.querySelector('.rd-tab-label');if(label)label.textContent=t;b.setAttribute('aria-label',t)});
 move($('artist-vault-fold'),lab);move($('artist-mixer-fold'),lab);move($('rd-nai-modal'),pane);move($('rd-gal'),pane);$('rd-nai-modal').querySelector('.rd-st')?.removeAttribute('aria-modal');$('rd-gal').removeAttribute('aria-modal');
 const labTools=node('nav',null,'r25-lab-tools');labTools.hidden=true;lab.prepend(labTools);
 const collection=node('section',null,'r25-panel');collection.hidden=true;lab.append(collection);
 const vault=$('artist-vault-fold'),mixer=$('artist-mixer-fold'),compare=$('rd210-compare');
 if(compare){move(compare,lab);compare.addEventListener("toggle",()=>{if(compare.open)window.rdShowResearchViews?.().catch(e=>window.rdToast?.(e.message,"warn"));else window.rdReleaseResearchViews?.()})}
 /* v3.30.0: One-Button Art Style Gacha (zero innerHTML, zero Math.random, fixed solo nude spread-legs) */
 const gacha=ep(node('section','mb330-gacha','mb330-gacha'));
 gacha.setAttribute('aria-label','원버튼 화풍 가챠');
 let gachaCountMode='auto',gachaPinnedOnly=false,gachaBusy=false,gachaCurrent=null,gachaWeightDirty=false;
 let gachaSlots=[]; // [{tag,label,weight,locked}]
 const gachaHistory=[]; // [{url,blob,slots,mixText,seed,charName}]
 const gachaRand=()=>{
  const u=new Uint32Array(1);
  if(typeof crypto!=='undefined'&&crypto.getRandomValues)crypto.getRandomValues(u);
  else u[0]=(Date.now()^0x5a5a5a5a)>>>0;
  return u[0]/4294967296;
 };
 const gachaRandInt=(min,max)=>min+Math.floor(gachaRand()*(max-min+1));
 const gachaSnap=v=>Number(Math.max(0.10,Math.min(4.00,Math.round(v*20)/20)).toFixed(2));
 const gachaRandStep=(min,max)=>gachaSnap(min+gachaRandInt(0,Math.max(0,Math.round((max-min)*20)))*0.05);
 const GACHA_CAPS={2:3.50,3:4.80,4:6.00,5:7.20,6:8.50,7:9.50,8:10.50};
 const GACHA_PATTERNS=['계단형','원탑형','다층형'];
 let gachaPatternIdx=0;
 const gachaCap=n=>GACHA_CAPS[n]??Math.min(12.00,Number((n*1.35).toFixed(2)));
 function gachaPatternRanges(n,pat){
  const out=[];
  for(let i=0;i<n;i++){
   const t=n>1?i/(n-1):0;
   if(pat===1){
    if(i===0)out.push([2.20,3.00]);
    else if(i===1)out.push([0.90,1.40]);
    else if(i<Math.ceil(n*0.6))out.push([0.55,1.00]);
    else out.push([0.15,0.50]);
   }else if(pat===2){
    const hi=gachaSnap(1.15-t*0.55);
    const lo=gachaSnap(Math.max(0.25,hi-0.25));
    out.push([lo,hi]);
   }else{
    const hi=gachaSnap(2.15-t*1.65);
    const lo=gachaSnap(Math.max(0.15,hi-0.45));
    out.push([lo,hi]);
   }
  }
  return out;
 }
 function assignGachaWeights(slots,rerollAll=false,cyclePattern=false){
  const n=slots.length;if(!n)return false;
  const pat=cyclePattern?(gachaPatternIdx=(gachaPatternIdx+1)%3):(gachaPatternIdx=gachaRandInt(0,2));
  const ranges=gachaPatternRanges(n,pat);
  const targetIdx=[];let lockedTicks=0;
  // Work in 0.05 steps so an exact cap never depends on float rounding.
  for(let i=0;i<n;i++){
   if(!rerollAll&&slots[i].locked)lockedTicks+=Math.round(slots[i].weight*20);
   else targetIdx.push(i);
  }
  const budget=Math.round(gachaCap(n)*20)-lockedTicks;
  if(budget<targetIdx.length*2){
   window.rdToast?.('잠긴 가중치로는 '+n+'명 상한 '+gachaCap(n).toFixed(2)+'을 맞출 수 없어요. 작가 잠금을 풀거나 가중치를 낮춰 주세요.','warn');
   return false;
  }
  if(!targetIdx.length)return true;
  const copy=ranges.slice(n-targetIdx.length);
  for(let i=copy.length-1;i>0;i--){const j=gachaRandInt(0,i);[copy[i],copy[j]]=[copy[j],copy[i]];}
  const raw=targetIdx.map((_,k)=>Math.round(gachaRandStep(copy[k][0],copy[k][1])*20));
  const sum=raw.reduce((a,b)=>a+b,0);
  if(sum>budget){
   const min=budget>=raw.length*4?4:2;
   const ratio=budget/sum;
   for(let k=0;k<raw.length;k++)raw[k]=Math.max(min,Math.round(raw[k]*ratio));
   let extra=raw.reduce((a,b)=>a+b,0)-budget;
   while(extra>0){
    let maxK=0;for(let k=1;k<raw.length;k++)if(raw[k]>raw[maxK])maxK=k;
    raw[maxK]--;extra--;
   }
  }
  targetIdx.forEach((idx,k)=>{slots[idx].weight=raw[k]/20;});
  return true;
 }
 const syncGachaGoLabel=()=>{
  if(gachaBusy){gachaGoBtn.textContent='생성 중...';return;}
  if(gachaWeightDirty&&gachaSlots.length){gachaGoBtn.textContent='▶ 이 조합으로 생성';return;}
  const allLocked=gachaSlots.length>0&&gachaSlots.every(s=>s.locked);
  gachaGoBtn.textContent=allLocked?'🎲 가중치 리롤 · 생성':'🎲 랜덤 뽑기 · 생성';
 };
 const gachaFormatArtistTag=raw=>{
  const t=String(raw||'').trim();
  if(!t)return '';
  return (/^artist:/i.test(t)||/\s+style$/i.test(t))?t:'artist:'+t;
 };
 const gachaShortArtist=tag=>String(tag||'').replace(/^artist:/i,'');
 const gachaMixText=slots=>slots.map(s=>`${s.weight.toFixed(2).replace(/0$/,'').replace(/\.$/,'')}::${gachaFormatArtistTag(s.tag)}::`).join(', ');
 const gachaStage=node('div',null,'mb330-gacha-stage');
 const gachaEmpty=node('p',null,'mb330-gacha-empty','버튼 한 번으로 랜덤 작가 4~8명 · V5 다층 계단 가중치 조합을 전라 솔로 구도로 바로 뽑아봐요');
 const gachaImg=document.createElement('img');gachaImg.alt='화풍 가챠 결과';gachaImg.hidden=true;
 const gachaStatus=node('span',null,'mb330-gacha-status');gachaStatus.hidden=true;
 gachaStage.append(gachaEmpty,gachaImg,gachaStatus);
 const gachaChips=node('div',null,'mb330-gacha-chips');
 gachaChips.setAttribute('role','group');gachaChips.setAttribute('aria-label','뽑힌 작가 목록 (탭해서 잠금)');
 const gachaGoBtn=button('🎲 랜덤 뽑기 · 생성',()=>runGacha(!(gachaWeightDirty&&gachaSlots.length)));
 gachaGoBtn.id='mb330-gacha-go';gachaGoBtn.className='mb330-gacha-cta';
 const gachaOpts=node('div',null,'mb330-gacha-opts');
 const gachaCountBtns=[];
 for(const [mode,lbl] of [['auto','4~8명'],['4','4명'],['5','5명'],['6','6명'],['7','7명'],['8','8명']]){
  const cb=button(lbl,()=>{if(gachaBusy)return;gachaCountMode=mode;gachaWeightDirty=false;paintGachaOpts();});
  cb.dataset.gachaCount=mode;gachaCountBtns.push(cb);gachaOpts.append(cb);
 }
 let gachaLockAll=false;
 const restoreGachaSlots=(slots,armed=false)=>{
  gachaSlots=slots.map(s=>({...s}));
  gachaLockAll=gachaSlots.length?gachaSlots.every(s=>s.locked):armed;
  gachaWeightDirty=false;
  paintGachaChips();paintGachaOpts();
 };
 const gachaPinBtn=button('★ 핀만',()=>{if(gachaBusy)return;gachaPinnedOnly=!gachaPinnedOnly;gachaWeightDirty=false;paintGachaOpts();});
 gachaPinBtn.dataset.gachaPin='true';
 const gachaLockBtn=button('작가 고정',()=>{
  if(gachaBusy)return;
  const allLocked=gachaSlots.length>0?gachaSlots.every(s=>s.locked):gachaLockAll;
  const next=!allLocked;
  gachaLockAll=next;
  for(const s of gachaSlots)s.locked=next;
  paintGachaChips();paintGachaOpts();window.rdHaptic?.('tap');
 });
 gachaLockBtn.id='mb335-gacha-lock-all';
 gachaLockBtn.dataset.gachaLock='true';
 const gachaPreviewBtn=button('태그만 뽑기',()=>{if(!gachaBusy&&rollGachaSlots()){paintGachaChips();window.rdHaptic?.('tap');}});
 let gachaCharId='__studio__';
 const gachaCharSel=document.createElement('select');
 gachaCharSel.id='mb33515-gacha-char';
 gachaCharSel.className='mb33515-gacha-char-sel';
 gachaCharSel.setAttribute('aria-label','가챠 캐릭터 선택');
 function refreshGachaCharSelect(){
  const prev=gachaCharId;
  gachaCharSel.replaceChildren();
  const studioChar=typeof getCurrentChar==='function'?getCurrentChar():null;
  const optStudio=document.createElement('option');
  optStudio.value='__studio__';
  optStudio.textContent=studioChar?.name?('👤 스튜디오: '+studioChar.name):'👤 스튜디오 선택 (기본 여캐)';
  gachaCharSel.append(optStudio);
  const optDef=document.createElement('option');
  optDef.value='__default__';
  optDef.textContent='👤 기본 여캐 (랜덤 외형)';
  gachaCharSel.append(optDef);
  const chars=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
  for(const [cid,cobj] of Object.entries(chars)){
   if(!cobj||!cobj.name)continue;
   const opt=document.createElement('option');
   opt.value=cid;
   opt.textContent='👤 '+cobj.name;
   gachaCharSel.append(opt);
  }
  gachaCharSel.value=(prev==='__studio__'||prev==='__default__'||Object.prototype.hasOwnProperty.call(chars,prev))?prev:'__studio__';
  gachaCharId=gachaCharSel.value;
 }
 gachaCharSel.addEventListener('change',()=>{gachaCharId=gachaCharSel.value;window.rdHaptic?.('tap');});
 refreshGachaCharSelect();
 gachaOpts.append(gachaPinBtn,gachaLockBtn,gachaCharSel);
 const gachaActions=node('div',null,'mb330-gacha-actions');
 const gachaSaveStyleBtn=button('★ 저장',saveGachaStyle);
 const gachaCopyBtn=button('📋 태그 복사',copyGachaTags);
 const gachaSaveGalBtn=button('',()=>{});gachaSaveGalBtn.hidden=true;
 gachaSaveStyleBtn.id='mb330-gacha-save-style';
 gachaSaveStyleBtn.className='mb335-gacha-save-btn';
 gachaCopyBtn.id='mb330-gacha-copy';
 const gachaCtaRow=node('div',null,'mb335-gacha-cta-row');
 gachaCtaRow.append(gachaGoBtn,gachaSaveStyleBtn);
 const gachaHistBar=node('div','mb334-gacha-hist-bar','mb315-hist-bar');
 gachaHistBar.hidden=true;
 const gachaHistPos=node('span','mb334-gacha-hist-pos','mb315-hist-pos','');
 const gachaHistActs=node('div',null,'mb315-hist-acts');
 const gachaHistDel=button('',()=>{});
 gachaHistDel.id='mb334-gacha-hist-del';gachaHistDel.className='mb315-hist-del';
 gachaHistDel.setAttribute('aria-label','현재 가챠 컷 삭제 (길게 눌러 전체 삭제)');
 gachaHistDel.title='탭: 1개 삭제 · 꾹 누르기: 전체 삭제';
 const gSvgNS='http://www.w3.org/2000/svg';
 const gSvg=document.createElementNS(gSvgNS,'svg');
 gSvg.setAttribute('viewBox','0 0 24 24');gSvg.setAttribute('width','16');gSvg.setAttribute('height','16');
 gSvg.setAttribute('fill','none');gSvg.setAttribute('stroke','currentColor');gSvg.setAttribute('stroke-width','1.8');
 gSvg.setAttribute('stroke-linecap','round');gSvg.setAttribute('stroke-linejoin','round');gSvg.setAttribute('aria-hidden','true');
 const gPath=document.createElementNS(gSvgNS,'path');
 gPath.setAttribute('d','M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7');
 gSvg.append(gPath);gachaHistDel.append(gSvg);
 const deleteOneGacha=()=>{
  if(gachaBusy||!gachaHistory.length)return;
  const idx=gachaCurrent?gachaHistory.indexOf(gachaCurrent):0;
  const targetIdx=idx>=0?idx:0;
  const [removed]=gachaHistory.splice(targetIdx,1);
  if(removed?.url){try{URL.revokeObjectURL(removed.url);}catch(_){}}
  if(gachaHistory.length){
   const nextRec=gachaHistory[Math.min(targetIdx,gachaHistory.length-1)];
   gachaCurrent=nextRec;
   gachaImg.src=nextRec.url;gachaImg.hidden=false;gachaEmpty.hidden=true;
   restoreGachaSlots(nextRec.slots);
  }else{
   gachaCurrent=null;gachaImg.hidden=true;gachaImg.removeAttribute('src');gachaEmpty.hidden=false;
  }
  paintGachaHistory();
  window.rdToast?.('가챠 기록 1개를 삭제했어요','ok');
 };
 const clearAllGacha=async()=>{
  if(gachaBusy||!gachaHistory.length)return;
  const cnt=gachaHistory.length;
  if(!await rdConfirm({title:'가챠 히스토리 전체 삭제',body:'이번 세션 가챠 기록 '+cnt+'장을 모두 삭제할까요?',confirmText:'전체 삭제',danger:true}))return;
  while(gachaHistory.length){const r=gachaHistory.pop();if(r?.url){try{URL.revokeObjectURL(r.url);}catch(_){}}}
  gachaCurrent=null;gachaImg.hidden=true;gachaImg.removeAttribute('src');gachaEmpty.hidden=false;
  paintGachaHistory();
  window.rdToast?.('가챠 히스토리 '+cnt+'장을 모두 삭제했어요','ok');
 };
 let gLpTimer=0,gLpFired=false;
 const clearGLp=()=>{if(gLpTimer){clearTimeout(gLpTimer);gLpTimer=0;}};
 gachaHistDel.addEventListener('pointerdown',ev=>{
  if(ev.button&&ev.button!==0)return;
  gLpFired=false;clearGLp();
  gLpTimer=setTimeout(()=>{gLpTimer=0;gLpFired=true;window.rdHaptic?.('tap');clearAllGacha();},550);
 });
 gachaHistDel.addEventListener('pointerup',clearGLp);
 gachaHistDel.addEventListener('pointercancel',clearGLp);
 gachaHistDel.addEventListener('pointerleave',clearGLp);
 gachaHistDel.addEventListener('contextmenu',ev=>ev.preventDefault());
 gachaHistDel.addEventListener('click',ev=>{
  if(gLpFired){ev.preventDefault();gLpFired=false;return;}
  deleteOneGacha();
 });
 const gachaHistSave=button('💾 보관함',saveGachaToGallery);
 gachaHistSave.id='mb3312-gacha-hist-save';gachaHistSave.className='mb3312-hist-save';
 gachaHistSave.setAttribute('aria-label','현재 가챠 이미지 보관함에 저장');
 gachaHistActs.append(gachaHistSave,gachaHistDel);
 gachaHistBar.append(gachaHistPos,gachaHistActs);
 const gachaHistRow=node('div',null,'mb330-gacha-hist');
 gachaHistRow.setAttribute('aria-label','이번 세션 가챠 기록');
 gachaHistRow.hidden=true;
 gacha.append(gachaStage,gachaHistBar,gachaHistRow,gachaChips,gachaOpts,gachaCtaRow);
 lab.append(gacha);
 function paintGachaOpts(){
  for(const cb of gachaCountBtns)cb.setAttribute('aria-pressed',String(cb.dataset.gachaCount===gachaCountMode));
  gachaPinBtn.setAttribute('aria-pressed',String(gachaPinnedOnly));
  const isAllLocked=gachaSlots.length>0?gachaSlots.every(s=>s.locked):gachaLockAll;
  gachaLockBtn.setAttribute('aria-pressed',String(isAllLocked));
  gachaLockBtn.textContent=isAllLocked?'🔒 작가 고정':'작가 고정';
  syncGachaGoLabel();
 }
 function paintGachaChips(){
  gachaChips.replaceChildren();
  if(!gachaSlots.length){
   gachaChips.append(node('span',null,'mb330-gacha-hint','잠그고 싶은 작가는 뽑힌 뒤 칩을 눌러 고정하고 ±로 가중치를 조절할 수 있어요'));
  }else{
   const totalW=gachaSlots.reduce((a,x)=>a+(Number(x.weight)||0),0);
   const meta=node('div',null,'mb3311-gacha-meta');
   const cap=gachaCap(gachaSlots.length);
   const isHigh=Math.round(totalW*20)>Math.round(cap*20);
   const sumEl=node('span',null,'mb3311-gacha-sum'+(isHigh?' warn':''),'총 가중치 '+totalW.toFixed(2)+(isHigh?' · 자동 상한 '+cap.toFixed(2)+' 초과':' · 적정'));
   const metaActs=node('div',null,'mb3312-gacha-meta-acts');
   const copyMetaBtn=button('📋 복사',copyGachaTags);
   copyMetaBtn.id='mb3312-gacha-copy';copyMetaBtn.className='mb3311-gacha-reroll mb3312-gacha-copy';copyMetaBtn.disabled=gachaBusy;
   const rerollWBtn=button('⚖️ 가중치 리롤',()=>{
    if(gachaBusy||!gachaSlots.length)return;
    const allLocked=gachaSlots.every(x=>x.locked);
    if(!assignGachaWeights(gachaSlots,allLocked,true))return;
    gachaWeightDirty=true;
    paintGachaChips();window.rdHaptic?.('tap');
    window.rdToast?.('가중치 리롤 · '+GACHA_PATTERNS[gachaPatternIdx]);
   });
   rerollWBtn.id='mb3311-gacha-reroll-w';rerollWBtn.className='mb3311-gacha-reroll';rerollWBtn.disabled=gachaBusy;
   metaActs.append(copyMetaBtn,rerollWBtn);
   meta.append(sumEl,metaActs);
   gachaChips.append(meta);
   for(let i=0;i<gachaSlots.length;i++){
    const s=gachaSlots[i];
    const row=node('div',null,'mb3311-gacha-row');
    const b=button((s.locked?'🔒 ':'')+gachaShortArtist(s.tag),()=>{
     if(gachaBusy)return;
     s.locked=!s.locked;gachaLockAll=gachaSlots.length>0&&gachaSlots.every(x=>x.locked);paintGachaChips();paintGachaOpts();window.rdHaptic?.('tap');
    });
    b.className='mb330-gacha-chip';b.setAttribute('aria-pressed',String(!!s.locked));
    const step=node('div',null,'mb3311-gacha-step');
    const minus=button('−',()=>{
     if(gachaBusy)return;
     s.weight=gachaSnap((Number(s.weight)||1)-0.05);
     gachaWeightDirty=true;
     paintGachaChips();window.rdHaptic?.('tap');
    });
    minus.setAttribute('aria-label',gachaShortArtist(s.tag)+' 가중치 감소');
    minus.disabled=gachaBusy||s.weight<=0.10;
    const wVal=node('span',null,'mb3311-gacha-w',Number(s.weight).toFixed(2));
    const plus=button('+',()=>{
     if(gachaBusy)return;
     s.weight=gachaSnap((Number(s.weight)||1)+0.05);
     gachaWeightDirty=true;
     paintGachaChips();window.rdHaptic?.('tap');
    });
    plus.setAttribute('aria-label',gachaShortArtist(s.tag)+' 가중치 증가');
    plus.disabled=gachaBusy||s.weight>=4.00;
    step.append(minus,wVal,plus);
    row.append(b,step);
    gachaChips.append(row);
   }
  }
  const hasSlots=gachaSlots.length>0;
  gachaSaveStyleBtn.disabled=!hasSlots||gachaBusy;
  gachaCopyBtn.disabled=!hasSlots;
  gachaSaveGalBtn.disabled=!gachaCurrent?.blob||gachaBusy;
  gachaGoBtn.disabled=gachaBusy;
  syncGachaGoLabel();
 }
 function rollGachaSlots(){
  if(gachaSlots.length&&gachaSlots.every(s=>s.locked)){
   if(!assignGachaWeights(gachaSlots,true))return false;
   paintGachaOpts();
   return true;
  }
  const rawVault=typeof readArtistVault==='function'?readArtistVault():[];
  let pool=rawVault.filter(a=>a&&a.tag&&(!gachaPinnedOnly||a.pinned));
  if(pool.length<4){if(gachaPinnedOnly)window.rdToast?.('핀한 작가가 4명 미만이라 전체 도감에서 뽑았어요');pool=rawVault.filter(a=>a&&a.tag);}
  if(!pool.length){window.rdToast?.('작가 도감이 비어 있어요','warn');return false;}
  const locked=gachaSlots.filter(s=>s.locked);
  let desired;
  if(gachaCountMode==='auto'){
   if(locked.length>0){
    const lockedTicks=locked.reduce((a,s)=>a+Math.round((Number(s.weight)||1)*20),0);
    const valid=[4,5,6,7,8].filter(cnt=>cnt>=locked.length&&cnt<=pool.length&&(Math.round(gachaCap(cnt)*20)-lockedTicks)>=(cnt-locked.length)*2);
    desired=valid.length?valid[gachaRandInt(0,valid.length-1)]:gachaRandInt(4,8);
   }else{
    desired=gachaRandInt(4,8);
   }
  }else{
   desired=Number(gachaCountMode)||4;
  }
  const targetCount=Math.max(locked.length,Math.min(pool.length,desired));
  const used=new Set(locked.map(s=>gachaFormatArtistTag(s.tag).toLowerCase()));
  const avail=pool.filter(a=>!used.has(gachaFormatArtistTag(a.tag).toLowerCase()));
  const picked=[...locked];
  while(picked.length<targetCount&&avail.length){
   const idx=gachaRandInt(0,avail.length-1);
   const [item]=avail.splice(idx,1);
   picked.push({tag:gachaFormatArtistTag(item.tag),weight:1.0,locked:false});
  }
  if(!assignGachaWeights(picked,false))return false;
  if(gachaLockAll)for(const p of picked)p.locked=true;
  gachaSlots=picked;
  gachaWeightDirty=false;
  paintGachaOpts();
  return gachaSlots.length>0;
 }
 function buildGachaPrompt(slots){
  const mix=gachaMixText(slots);
  const allChars=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
  let charObj=null;
  if(gachaCharId==='__studio__'){
   charObj=typeof getCurrentChar==='function'?getCurrentChar():null;
  }else if(gachaCharId&&gachaCharId!=='__default__'){
   charObj=allChars[gachaCharId]||null;
  }
  const charBody=String(charObj?.baseTags||charObj?.body||'').trim();
  const qTail=typeof MIXER_QUALITY_TAIL==='string'?MIXER_QUALITY_TAIL:'best quality, very aesthetic, masterpiece, absurdres, highres, high complexity, best illustration, novel illustration, intricate details, detailed face, detailed eyes, detailed hair, detailed lighting, clean lineart, year 2025, year 2026, newest, no text, -6::artist collaboration::';
  const baseNeg=typeof MIXER_LAB_UC==='string'?MIXER_LAB_UC:'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, bad hands, bad anatomy, sepia, white haze, unfinished, bar censor, mosaic censoring';
  const pos=[
   '1girl, solo, nude, completely nude, sitting, spread legs, straight-on, facing viewer, looking at viewer',
   '1.3::from front, straight-on::, 1.2::medium shot, cowboy shot, thighs up::',
   '1.25::nsfw, rating:explicit, uncensored::',
   mix,qTail,'-2.0::censored::'
  ].filter(Boolean).join(', ');
  const charText=[
   'girl',charBody||'long hair, medium breasts',
   'nude, completely nude, sitting, spread legs, straight-on, facing viewer, looking at viewer'
  ].filter(Boolean).join(', ');
  const charUc='clothes, dress, shirt, skirt, coat, jacket, underwear, panties, bra, thighhighs, socks, shoes, boots, muscular male, beard, 1boy';
  const neg=baseNeg+', clothes, dressed, clothed, underwear, panties, bra, 1boy, male';
  return {pos,neg,chars:[{text:charText,uc:charUc,cell:null}],charName:charObj?.name||'기본 여캐'};
 }
 function paintGachaHistory(){
  gachaHistRow.replaceChildren();
  const total=gachaHistory.length;
  gachaHistRow.hidden=!total;
  gachaHistBar.hidden=!total;
  if(total){
   const idx=gachaCurrent?gachaHistory.indexOf(gachaCurrent):-1;
   gachaHistPos.textContent=idx>=0?('#'+(total-idx)+' / '+total):('총 '+total+'장');
   gachaHistSave.disabled=gachaBusy||gachaSavingGal||!gachaCurrent?.blob||Boolean(gachaCurrent._saved);
   gachaHistSave.textContent=gachaCurrent?._saved?'✓ 저장됨':'💾 보관함';
   gachaHistDel.disabled=gachaBusy;
  }
  for(const rec of gachaHistory){
   const th=document.createElement('button');th.type='button';th.className='mb330-gacha-th';
   if(gachaCurrent===rec)th.classList.add('on');
   th.setAttribute('aria-label',rec.slots.map(s=>gachaShortArtist(s.tag)).join(' + '));
   const im=document.createElement('img');im.src=rec.url;im.alt='가챠 썸네일';
   th.append(im);
   th.addEventListener('click',()=>{
    if(gachaBusy)return;
    gachaCurrent=rec;
    restoreGachaSlots(rec.slots);
    gachaImg.src=rec.url;gachaImg.hidden=false;gachaEmpty.hidden=true;
    paintGachaHistory();
   });
   gachaHistRow.append(th);
  }
 }
 async function runGacha(doRoll){
  if(gachaBusy||busy())return;
  const nai=window.rdNai;
  const key=nai?.compareKey?.();
  if(!key){window.rdToast?.('스튜디오 설정에서 NAI API 키를 먼저 저장해 주세요','warn');return;}
  if(!nai.claimCompare?.()){window.rdToast?.('다른 이미지 생성이 진행 중이에요','warn');return;}
  const prevSlots=gachaSlots.map(s=>({...s})),prevLockAll=gachaLockAll,prevWeightDirty=gachaWeightDirty;
  if(doRoll||!gachaSlots.length){
   if(!rollGachaSlots()){nai.releaseCompare?.();return;}
  }
  gachaBusy=true;
  gachaGoBtn.textContent='생성 중...';
  gachaStatus.textContent='랜덤 화풍 생성 중...';gachaStatus.hidden=false;
  paintGachaChips();paintGachaHistory();
  const ac=new AbortController();
  const timer=setTimeout(()=>ac.abort(),120000);
  try{
   const built=buildGachaPrompt(gachaSlots);
   const rawOpts=nai.compareOptions?.()||{size:'832x1216',steps:28,scale:7,sampler:'k_euler_ancestral',model:'nai-diffusion-5-full',noise:'karras',rescale:0};
   let labQU={qualityToggle:false,ucPreset:'none',customUc:''};
   try{const r=JSON.parse(localStorage.getItem('mb335_lab_qual_uc_v1')||'null');if(r&&typeof r==='object')labQU={qualityToggle:false,ucPreset:'none',customUc:String(r.customUc||'')};}catch(_){}
   const opts={...rawOpts,qualityToggle:false,ucPreset:'none',customUc:labQU.customUc,size:'832x1216',steps:Math.min(28,Number(rawOpts.steps)||28),_noRefs:true,_noCustomCoords:true};
   const seed=gachaRandInt(1,2147483647);
   const body=nai.buildBody(built,opts,seed);
   const res=await fetch(nai._ENDPOINT,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:ac.signal,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)});
   if(!res.ok){
    const msg=res.status===401?'API 키가 올바르지 않아요 (401)':res.status===429?'요청 제한(429): 잠시 후 직접 다시 눌러 주세요':'생성 실패 ('+res.status+')';
    throw new Error(msg);
   }
   const buf=await res.arrayBuffer();
   const img=await nai.unzipFirstImage(buf);
   const mime=/\.webp$/i.test(img.name)?'image/webp':/\.jpe?g$/i.test(img.name)?'image/jpeg':'image/png';
   const blob=new Blob([img.data],{type:mime});
   const url=URL.createObjectURL(blob);
   const rec={url,blob,slots:gachaSlots.map(s=>({...s})),mixText:gachaMixText(gachaSlots),seed,charName:built.charName,prompt:built,body};
   gachaHistory.unshift(rec);
   if(gachaHistory.length>16){const old=gachaHistory.pop();if(old?.url)URL.revokeObjectURL(old.url);}
   gachaCurrent=rec;
   gachaImg.src=url;gachaImg.hidden=false;gachaEmpty.hidden=true;
   gachaWeightDirty=false;
   window.rdHaptic?.('success');
   paintGachaHistory();
  }catch(err){
   restoreGachaSlots(prevSlots,prevLockAll);
   gachaWeightDirty=prevWeightDirty;
   const msg=err?.name==='AbortError'?'응답 시간이 초과됐어요 (120초)':(err?.message||'화풍 가챠 생성에 실패했어요');
   window.rdToast?.(msg,'warn');
  }finally{
   clearTimeout(timer);
   gachaBusy=false;
   syncGachaGoLabel();
   gachaStatus.hidden=true;
   nai.releaseCompare?.();
   paintGachaChips();
   paintGachaHistory();
  }
 }
 function saveGachaStyle(){
  if(!gachaSlots.length)return;
  const mix=gachaMixText(gachaSlots);
  const autoName='가챠 · '+gachaSlots.slice(0,2).map(s=>gachaShortArtist(s.tag)).join(' + ')+(gachaSlots.length>2?' 외'+(gachaSlots.length-2):'');
  const qTail=typeof MIXER_QUALITY_TAIL==='string'?MIXER_QUALITY_TAIL:'best quality, very aesthetic, masterpiece, absurdres, highres, high complexity, best illustration, novel illustration, intricate details, detailed face, detailed eyes, detailed hair, detailed lighting, clean lineart, year 2025, year 2026, newest, no text, -6::artist collaboration::';
  const baseNeg=typeof MIXER_LAB_UC==='string'?MIXER_LAB_UC:'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, bad hands, bad anatomy, sepia, white haze, unfinished, bar censor, mosaic censoring';
  const row={id:'gacha_'+Date.now().toString(36),name:autoName,dotMode:false,pos:mix+', '+qTail,skin:'',neg:baseNeg};
  if(typeof writeStorageWithUndo==='function'&&typeof ART_STYLES_KEY==='string'){
   if(!writeStorageWithUndo(ART_STYLES_KEY,[...readArtStyles(),row],{viewOnly:true}))return;
   if(typeof paintArtStyles==='function')paintArtStyles();
   window.rdHaptic?.('success');
   window.rdToast?.(`"${autoName}" 그림체에 저장했어요`);
  }
 }
 async function copyGachaTags(){
  if(!gachaSlots.length)return;
  const txt=gachaMixText(gachaSlots);
  try{
   if(window.AndroidBridge?.copyText)window.AndroidBridge.copyText(txt);
   else if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(txt);
   window.rdHaptic?.('copy');
   window.rdToast?.('뽑힌 작가 조합을 복사했어요');
  }catch(_){window.rdToast?.('복사에 실패했어요','warn');}
 }
 let gachaSavingGal=false;
 async function saveGachaToGallery(){
  const savingRec=gachaCurrent;
  if(gachaSavingGal||!savingRec?.blob||!window.rdNai?.galAdd)return;
  if(savingRec._saved){window.rdToast?.('이미 보관함에 저장된 이미지예요');return;}
  gachaSavingGal=true;
  gachaHistSave.disabled=true;
  try{
   const sent=savingRec.body&&window.rdNai.sentPromptMeta?window.rdNai.sentPromptMeta(savingRec.body):null;
   const meta=sent?{...sent,seed:savingRec.seed,label:'화풍 가챠 · '+savingRec.slots.map(s=>gachaShortArtist(s.tag)).join('+')}:{
    prompt:savingRec.prompt?.pos||'',uc:savingRec.prompt?.neg||'',
    chars:(savingRec.prompt?.chars||[]).map(c=>({prompt:c.text||'',uc:c.uc||'',cell:c.cell||null})),
    seed:savingRec.seed,label:'화풍 가챠 · '+savingRec.slots.map(s=>gachaShortArtist(s.tag)).join('+')
   };
   await window.rdNai.galAdd(savingRec.blob,meta);
   savingRec._saved=true;
   window.rdHaptic?.('success');
   window.rdToast?.('보관함에 저장했어요');
  }catch(_){window.rdToast?.('보관함 저장에 실패했어요','warn');}
  finally{gachaSavingGal=false;paintGachaHistory();}
 }
 window.addEventListener('pagehide',()=>{for(const rec of gachaHistory)if(rec?.url)URL.revokeObjectURL(rec.url);});
 paintGachaOpts();paintGachaChips();
 /* v3.36.1: Unified Style Vault (14 Verified NAI V5 Dedicated-UC + Custom Styles) + PNG Style Dropper */
 const stylePackSec=ep(node('section','mb336-pack','mb336-pack'));
 stylePackSec.setAttribute('aria-label','화풍 보관함');
 let packQuery='';
 const watchStyleSheetClose=()=>{
  let sawOpen=B.classList.contains('rd-sheet-open');
  const obs=new MutationObserver(()=>{
   if(B.classList.contains('rd-sheet-open')){sawOpen=true;return;}
   if(sawOpen){obs.disconnect();if(current==='lab')paintStylePack();}
  });
  obs.observe(B,{attributes:true,attributeFilter:['class']});
 };
 const packSearchWrap=node('div',null,'mb336-pack-search-row');
 const packSearch=node('input','mb336-pack-search','mb336-pack-search');
 packSearch.type='search';packSearch.placeholder='화풍 이름·작가·특징 검색…';packSearch.setAttribute('aria-label','화풍 보관함 검색');
 const packNewBtn=button('＋ 새 그림체',()=>{
  const addChip=document.querySelector('#group-style .chip[data-add="1"]');
  if(addChip){watchStyleSheetClose();addChip.click();}
  else if(window.rdUx?.newArt){watchStyleSheetClose();window.rdUx.newArt();}
 });
 packNewBtn.className='mb336-pack-new';
 const packCount=node('span','mb336-pack-count','mb336-pack-count');
 packSearchWrap.append(packSearch,packNewBtn,packCount);
 const packGrid=node('div','mb336-pack-grid','mb336-pack-grid');
 stylePackSec.append(packSearchWrap,packGrid);
 const syncPackSearch=()=>{packQuery=packSearch.value.trim().toLowerCase();paintStylePack();};
 packSearch.addEventListener('input',()=>syncPackSearch());
 packSearch.addEventListener('compositionend',syncPackSearch);
 lab.append(stylePackSec);

 function paintStylePack(){
  const builtinSet=new Set(typeof BUILTIN_STYLE_IDS!=='undefined'?BUILTIN_STYLE_IDS:['ba']);
  const defMap=new Map((typeof DEFAULT_ART_STYLES!=='undefined'?DEFAULT_ART_STYLES:[]).map(s=>[s.id,s]));
  const allStyles=readArtStyles().map(s=>defMap.has(s.id)?{...defMap.get(s.id),...s}:s);
  const activeId=typeof selectedArtId!=='undefined'?selectedArtId:'';
  const baseNegRef=typeof NEGATIVE_BASE_PROMPT==='string'?NEGATIVE_BASE_PROMPT.trim():'';
  const filtered=allStyles.filter(st=>{
   if(packQuery){
    const hay=(String(st.name||'')+' '+String(st.desc||'')+' '+String(st.pos||'')+' '+String(st.neg||'')).toLowerCase();
    if(!hay.includes(packQuery))return false;
   }
   return true;
  });
  packCount.textContent=filtered.length+' / '+allStyles.length+'종';
  packGrid.replaceChildren();
  if(!filtered.length){
   cardThumbs.release();
   packGrid.append(node('p',null,'mb336-pack-empty','조건에 맞는 화풍이 없어요.'));
   return;
  }
  const frag=document.createDocumentFragment();
  for(const st of filtered){
   const isCustom=!builtinSet.has(st.id);
   const hasDedicatedUc=Boolean(st.neg&&String(st.neg).trim()&&String(st.neg).trim()!==baseNegRef);
   const card=node('article',null,'mb336-pack-card'+(activeId===st.id?' active':''));
   const topRow=node('div',null,'mb3372-look-row');
   const coverSlot=node('div',null,'mb3372-look-thumb');
   coverSlot.dataset.coverKey='style/'+st.id;
   coverSlot.append(node('span',null,'mb3372-look-ph',String(st.name||'V5').slice(0,2)));
    coverSlot.title='탭하여 대표 썸네일 지정';coverSlot.style.cursor='pointer';
    coverSlot.addEventListener('click',()=>{
     const fi=document.createElement('input');fi.type='file';fi.accept='image/*';
     fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;const fr=new FileReader();fr.onerror=()=>window.rdToast?.('이미지를 읽지 못했어요','warn');fr.onload=()=>{const im=new Image();im.onerror=()=>window.rdToast?.('지원하지 않는 이미지 형식이에요','warn');im.onload=()=>{const c=document.createElement('canvas');const s=192;c.width=s;c.height=s;const ctx=c.getContext('2d');const r=Math.min(im.width,im.height);ctx.drawImage(im,(im.width-r)/2,(im.height-r)/2,r,r,0,0,s,s);c.toBlob(async blob=>{if(!blob){window.rdToast?.('썸네일 생성에 실패했어요','warn');return;}try{if(typeof cardThumbs?.write==='function'){await cardThumbs.write('style/'+st.id,blob);paintStylePack();window.rdToast?.('화풍 대표 썸네일을 저장했어요','ok');}else{window.rdToast?.('썸네일 저장소를 사용할 수 없어요','warn');}}catch(_){window.rdToast?.('저장 공간이 부족해 썸네일을 저장하지 못했어요','warn');}},'image/webp',0.82);};im.src=String(fr.result||'');};fr.readAsDataURL(f);};
     fi.click();
    });
   const infoCol=node('div',null,'mb3372-look-info');
   const head=node('div',null,'mb336-pack-head');
   const title=node('h3',null,'mb336-pack-title',st.name);
   const badges=node('div',null,'mb336-pack-badges');
   badges.append(node('span',null,'mb336-badge '+(isCustom?'custom':'v5'),isCustom?'내 커스텀':'V5 검증'));
   if(hasDedicatedUc)badges.append(node('span',null,'mb336-badge uc','전용 UC'));
   if(st.semi)badges.append(node('span',null,'mb336-badge semi','2.5D 피부'));
   if(Array.isArray(st.ucStrip)&&st.ucStrip.length)badges.append(node('span',null,'mb336-badge guard','UC 자동보호'));
   head.append(title,badges);
   const desc=node('p',null,'mb336-pack-desc',st.desc||(isCustom?'직접 추가하거나 스포이드로 추출한 커스텀 화풍':'실전 검증된 NAI V5 화풍 레시피'));
   infoCol.append(head,desc);
   topRow.append(coverSlot,infoCol);
   const det=node('details',null,'mb336-pack-det');
   const detSum=node('summary',null,null,'태그 · UC 레시피 보기');
   const posLbl=node('div',null,'mb336-pack-uc-lbl','화풍 태그 (긍정)');
   const posPre=node('pre',null,'mb336-pack-code',st.pos||'');
   const negLbl=node('div',null,'mb336-pack-uc-lbl',hasDedicatedUc?'전용 네거티브 (UC)':'기본 네거티브 (UC)');
   const negPre=node('pre',null,'mb336-pack-code',st.neg||baseNegRef);
   det.append(detSum,posLbl,posPre,negLbl,negPre);
   const acts=node('div',null,'mb336-pack-acts');
   const editBtn=button('편집',()=>{
    const chip=chipByVal('#group-style .chip',st.id);
    if(window.rdUx?.editArt){watchStyleSheetClose();window.rdUx.editArt(chip);}
   });
   editBtn.className='mb336-pack-clone';
   const cloneBtn=button('복제',()=>{
    const styles=readArtStyles();
    let nid='custom_'+Date.now().toString(36);
    while(styles.some(s=>s.id===nid))nid+='_';
    const copy={...st,id:nid,cat:'custom',name:(st.name+' (복사)').slice(0,32)};
    styles.push(copy);
    if(typeof writeStorageWithUndo==='function')writeStorageWithUndo(ART_STYLES_KEY,styles,{viewOnly:true});
    if(typeof paintArtStyles==='function')paintArtStyles();
    paintStylePack();
    window.rdToast?.('커스텀 화풍으로 복제했어요','ok');
   });
   cloneBtn.className='mb336-pack-clone';
   const applyBtn=button(activeId===st.id?'적용 해제':'스튜디오 적용',()=>{
    const chip=chipByVal('#group-style .chip',st.id);
    if(activeId===st.id){
     if(chip&&chip.classList.contains('active'))chip.click();
     paintStylePack();
     window.rdToast?.(st.name+' 화풍 적용을 해제했어요','ok');
     return;
    }
    if(chip&&!chip.classList.contains('active'))chip.click();
    window.rdOpenDesignTab?.('image');
    window.rdToast?.(st.name+' 화풍을 스튜디오에 적용했어요','ok');
   });
   applyBtn.className='mb336-pack-apply'+(activeId===st.id?' on':'');
   acts.append(editBtn,cloneBtn,applyBtn);
   card.append(topRow,det,acts);
   frag.append(card);
  }
  packGrid.append(frag);
  if(typeof cardThumbs?.paint==='function')cardThumbs.paint(packGrid).catch(()=>{});
 }
 window.rdV3373PaintLabCovers=()=>{if(packGrid.isConnected&&!packGrid.closest('[hidden]')&&typeof cardThumbs?.paint==='function')cardThumbs.paint(packGrid).catch(()=>{});};

 const dropperSec=ep(node('section','mb336-dropper','mb336-dropper'));
 dropperSec.setAttribute('aria-label','NAI 인스펙터');
 const dropHead=node('div',null,'mb336-drop-head');
 dropHead.append(
  node('h3',null,null,'NAI 인스펙터'),
  node('p',null,'mb336-drop-sub','NAI 원본 PNG·WebP(tEXt · Stealth Alpha/RGB · EXIF)의 프롬프트·UC·캐릭터·생성 설정을 그대로 확인하고, 칩을 톡톡 눌러 외부 작가·화풍만 저장해요.')
 );
 const dropInput=node('input','mb336-drop-file');dropInput.type='file';dropInput.accept='image/*';dropInput.hidden=true;
 const dropBtnRow=node('div',null,'mb336-drop-btn-row');
 const dropZone=button('🖼️ 사진첩 · 파일에서 선택',()=>dropInput.click());
 dropZone.id='mb336-drop-zone';dropZone.className='mb336-drop-zone';
 const dropHistBtn=button('📂 앱 히스토리에서 선택',()=>toggleDropperHistory());
 dropHistBtn.id='mb336-drop-hist-btn';dropHistBtn.className='mb336-drop-zone secondary';
 dropBtnRow.append(dropZone,dropHistBtn);
 const dropHistBox=node('div','mb336-drop-hist-box','mb336-drop-hist-box');dropHistBox.hidden=true;
 const dropStatus=node('p','mb336-drop-status','mb336-drop-status','사진첩이나 앱 히스토리에서 이미지를 선택해 주세요.');

 // NAI Inspect summary + raw details card
 const inspectBox=node('div','mb337-inspect-box','mb337-inspect-box');inspectBox.hidden=true;
 const inspectTop=node('div',null,'mb337-inspect-top');
 const inspectThumb=document.createElement('img');inspectThumb.id='mb337-inspect-thumb';inspectThumb.className='mb337-inspect-thumb';inspectThumb.alt='선택한 이미지 미리보기';
 const inspectMetaWrap=node('div',null,'mb337-inspect-meta-wrap');
 const inspectSourceBadge=node('p','mb337-inspect-src','mb337-inspect-src','');
 const inspectPills=node('div','mb337-inspect-pills','mb337-inspect-pills');
 inspectMetaWrap.append(inspectSourceBadge,inspectPills);
 inspectTop.append(inspectThumb,inspectMetaWrap);
 const inspectParamBtn=button('⚙️ 이 이미지 생성 설정 스튜디오에 적용',()=>{
  if(!lastInspectData?.params){window.rdToast?.('적용할 생성 설정이 없어요','warn');return;}
  const res=window.rdNai?.applyInspectParams?.(lastInspectData.params);
  if(res?.applied?.length)window.rdToast?.('생성 설정 적용 완료: '+res.applied.join(' · ')+(res.skipped?.length?' (유지: '+res.skipped.join(', ')+')':''),'ok');else if(res?.skipped?.length)window.rdToast?.('잠긴 설정('+res.skipped.join(', ')+')은 유지했어요','warn');
  else window.rdToast?.('적용할 수 있는 생성 설정 항목이 없어요','warn');
 });
 inspectParamBtn.id='mb337-apply-params';inspectParamBtn.className='mb337-param-btn';inspectParamBtn.hidden=true;
 const inspectRawDetails=document.createElement('details');inspectRawDetails.className='mb337-raw-details';
 const inspectRawSummary=document.createElement('summary');inspectRawSummary.textContent='📋 NAI 인스펙트 원문 보기 (메인 · UC · 캐릭터)';
 const inspectRawBody=node('div','mb337-raw-body','mb337-raw-body');
 inspectRawDetails.append(inspectRawSummary,inspectRawBody);
 inspectBox.append(inspectTop,inspectParamBtn,inspectRawDetails);

 // Chip selector + editable save form
 const dropForm=node('div','mb336-drop-form','mb336-drop-form');dropForm.hidden=true;
 const chipTools=node('div',null,'mb337-chip-tools');
 const chipCountLbl=node('span','mb337-chip-count','mb337-chip-count','');
 const chipToolBtns=node('div',null,'mb337-chip-tool-btns');
 const btnAutoChip=button('화풍 자동 선별',()=>{applySmartChipSelection();});
 btnAutoChip.className='mb337-mini-btn';
 const btnAllChip=button('전체 선택',()=>{setAllDropChips(true);});
 btnAllChip.className='mb337-mini-btn';
 const btnNoneChip=button('전체 해제',()=>{setAllDropChips(false);});
 btnNoneChip.className='mb337-mini-btn';
 chipToolBtns.append(btnAutoChip,btnAllChip,btnNoneChip);
 chipTools.append(chipCountLbl,chipToolBtns);
 const chipCloud=node('div','mb337-chip-cloud','mb337-chip-cloud');

 const dropName=node('input','mb336-drop-name','mb336-drop-input');dropName.type='text';dropName.maxLength=32;dropName.placeholder='저장할 화풍 이름 (예: 추출 화풍)';
 const dropPos=node('textarea','mb336-drop-pos','mb336-drop-ta');dropPos.rows=4;dropPos.placeholder='선택된 화풍·작가 태그 (직접 편집 가능)';
 const dropNeg=node('textarea','mb336-drop-neg','mb336-drop-ta');dropNeg.rows=2;dropNeg.placeholder='추출된 네거티브(UC) 태그 (비우면 기본 UC 사용)';
 const dropSaveBtn=button('내 그림체로 저장 & 스튜디오 적용',()=>{
  const posVal=dropPos.value.trim();
  if(!posVal){window.rdToast?.('저장할 화풍 태그가 비어 있어요','warn');return;}
  const nameVal=(dropName.value.trim()||'PNG 추출 화풍').slice(0,32);
  const negVal=dropNeg.value.trim()||(typeof NEGATIVE_BASE_PROMPT!=='undefined'?NEGATIVE_BASE_PROMPT:'');
  const styles=readArtStyles();
  let nid='png_'+Date.now().toString(36);
  while(styles.some(s=>s.id===nid))nid+='_';
  styles.push({id:nid,name:nameVal,cat:'custom',desc:'NAI 인스펙트 스포이드로 추출한 커스텀 화풍',dotMode:false,skin:'',pos:posVal,neg:negVal});
  if(typeof writeStorageWithUndo==='function'&&!writeStorageWithUndo(ART_STYLES_KEY,styles,{viewOnly:true}))return;
  if(typeof paintArtStyles==='function')paintArtStyles();
  const chip=chipByVal('#group-style .chip',nid);
  if(chip&&!chip.classList.contains('active'))chip.click();
  window.rdOpenDesignTab?.('image');
  window.rdToast?.(nameVal+' 화풍을 저장하고 스튜디오에 적용했어요','ok');
 });
 dropSaveBtn.className='mb336-drop-save';
 dropForm.append(
  node('label',null,'mb336-drop-lbl','화풍 태그 칩 선택 (외부 작가 보존 · 뺄 태그만 톡 눌러 해제)'),
  chipTools,chipCloud,
  node('label',null,'mb336-drop-lbl','화풍 이름'),dropName,
  node('label',null,'mb336-drop-lbl','저장될 화풍·작가 태그 (직접 편집 가능)'),dropPos,
  node('label',null,'mb336-drop-lbl','추출된 UC (선택)'),dropNeg,
  dropSaveBtn
 );
 dropperSec.append(dropHead,dropInput,dropBtnRow,dropHistBox,dropStatus,inspectBox,dropForm);
 lab.append(dropperSec);

 const dropperNorm=tag=>tag.replace(/^[\[\{]+|[\]\}]+$/g,'').trim().replace(/_/g,' ').replace(/\s+/g,' ').toLowerCase();
 // Smart blacklist: drop only obvious character/body/pose/clothing/NSFW/scene tags; keep ALL external artist/style/quality/lighting tags!
 const DROPPER_SCENE_DROP_RE=/^(?:\d+\+?(?:girls?|boys?|others?)|solo|duo|trio|couple|multiple (?:girls|boys|others)|hetero|yuri|yaoi|futanari|girl|boy|woman|man|male focus|female focus|solo focus|nsfw|rating:\s*\w+|uncensored|censored|explicit|sensitive|general|questionable|sex|vaginal|anal|oral|fellatio|cunnilingus|paizuri|handjob|footjob|penetration|deep penetration|cum|cum in pussy|cum on body|cum on face|creampie|after sex|pussy|vagina|penis|erection|testicles|anus|nipples|areolae|nude|completely nude|topless|bottomless|no panties|no bra|panties aside|clothes lift|skirt lift|shirt lift|undressing|sweat|sweatdrop|steaming body|wet|saliva|drooling|tears|crying|ahegao|torogao|open mouth|closed mouth|parted lips|tongue|tongue out|smile|grin|frown|blush|full-face blush|embarrassed|angry|sad|scared|surprised|expressionless|closed eyes|half-closed eyes|looking at viewer|looking away|looking back|looking up|looking down|looking to the side|eye contact|standing|sitting|lying|on back|on stomach|on side|kneeling|all fours|squatting|leaning forward|leaning back|bent over|arched back|spread legs|legs up|crossed legs|arms up|arms behind back|hands up|hands on hips|holding|grabbing|hugging|kissing|bound|tied up|shibari|handcuffs|blindfold|gag|collar|leash|full body|upper body|lower body|cowboy shot|portrait|close-up|extreme close-up|wide shot|full shot|medium shot|from above|from below|from behind|from side|dutch angle|pov|first-person view|front view|side view|back view|profile|cropped|head out of frame|face out of frame|out of frame|(?:long|short|medium|very long|shoulder-length|braided|messy|wavy|curly|straight|spiky|floating|wet)\s+hair|(?:blonde|black|brown|white|silver|grey|gray|red|pink|blue|light blue|dark blue|green|purple|orange|yellow|multicolored|two-tone|gradient)\s+(?:hair|eyes)|(?:blue|red|green|yellow|purple|pink|brown|black|grey|gray|amber|golden|orange|aqua|heterochromia)\s+eyes|ponytail|twintails|side ponytail|twin braids|bun|hair bun|double bun|ahoge|bangs|blunt bangs|sidelocks|hime cut|bob cut|pixie cut|hair ornament|hair ribbon|hair bow|hairpin|hairclip|hairband|headband|hat|beret|cap|hood|halo|wings|angel wings|demon wings|horns|demon horns|tail|cat ears|fox ears|rabbit ears|animal ears|pointy ears|elf|glasses|sunglasses|eyepatch|choker|necklace|earrings|(?:flat|small|medium|large|huge|gigantic)\s+breasts|cleavage|navel|midriff|thighs|thick thighs|wide hips|ass|buttocks|feet|barefoot|toes|school uniform|serafuku|sailor collar|blazer|shirt|white shirt|t-shirt|blouse|sweater|cardigan|hoodie|jacket|coat|dress|wedding dress|sundress|skirt|miniskirt|pleated skirt|shorts|jeans|pants|leggings|pantyhose|stockings|thighhighs|kneehighs|socks|shoes|boots|loafers|sneakers|high heels|swimsuit|bikini|one-piece swimsuit|lingerie|bra|panties|underwear|leotard|bodysuit|maid|maid headdress|apron|kimono|yukata|qipao|china dress|bunny girl|playboy bunny|nurse|police|armor|gloves|fingerless gloves|indoors|outdoors|bedroom|bed|on bed|bed sheet|pillow|classroom|desk|school|hallway|bathroom|shower|bathtub|onsen|beach|ocean|sea|sky|clouds|night|night sky|sunset|sunrise|city|street|park|forest|trees|window|curtains|chair|couch|sofa|floor|wall|mirror|table|cafe|kitchen|office|hospital|church|dungeon|simple background|white background|black background|grey background|gradient background|transparent background|detailed background|scenery|source#.*|target#.*|mutual#.*|detailed skin|shiny skin|soft skin|skindentation)$/i;

 const DROPPER_CLOTH_DETAIL_RE=/^(?:(?:black|white|red|blue|green|yellow|pink|purple|brown|orange|grey|gray|short|long|sleeveless|floral|striped|tight|open|torn|frilled|pleated) )+(?:dress|shirt|skirt|pants|shorts|coat|jacket|uniform|bikini|swimsuit|stockings|gloves|shoes)$/i;
 function parseDropperChips(rawPrompt){
  const items=[];
  const pushTag=(text,group)=>{
   const cleaned=String(text||'').replace(/\s+/g,' ').trim();
   if(!cleaned)return;
   const norm=dropperNorm(cleaned.replace(/^-?\d+(?:\.\d+)?::|::$/g,''));
   const keep=/^(?:artist|style):\s*\S/i.test(norm)||(!DROPPER_SCENE_DROP_RE.test(norm)&&!DROPPER_CLOTH_DETAIL_RE.test(norm));
   items.push({text:cleaned,group,keepDefault:keep,checked:keep});
  };
  const src=String(rawPrompt||'').replace(/\r?\n+/g,', ');
  const addTags=(raw,group)=>raw.split(',').forEach(tag=>pushTag(tag,group));
  const addMalformed=(raw)=>{
   // Recover nested groups here without altering the core prompt scanner.
   const marks=/([+-]?(?:\d+(?:\.\d+)?|\.\d+))?::/g,stack=[];
   let cursor=0,mark;
   const first=items.length;
   while((mark=marks.exec(raw))){
    const before=raw.slice(cursor,mark.index),i=items.length;
    const opener=mark[1]!==undefined&&(!before.trim()||before.trimEnd().endsWith(','))&&
     (!stack.length||!/^\s*(?:,|$)/.test(raw.slice(marks.lastIndex)));
    addTags(opener||mark[1]===undefined?before:before+mark[1],stack.at(-1)||null);
    if(opener){
     if(stack.length>=32){items.length=first;addTags(raw.replace(marks,' '),null);return;}
     stack.push({start:mark.index,weight:mark[1],first:items.length,parent:stack.at(-1)||null});
    }else if(stack.length){
     const g=stack.pop();
     g.raw=raw.slice(g.start,marks.lastIndex);
     g.total=items.length-g.first;
     g.comma=/,\s*$/.test(before);
    }
    cursor=marks.lastIndex;
   }
   addTags(raw.slice(cursor),stack.at(-1)||null);
   // A truly unclosed group must never put stray syntax into the saved style.
   for(let i=first;i<items.length;i++){
    const g=items[i].group;
    if(g&&!g.raw)items[i].group=null;
   }
   // Completed children of an unfinished parent can still retain their own weights.
   for(let i=first;i<items.length;i++){
    for(let g=items[i].group;g;g=g.parent){
     while(g.parent&&!g.parent.raw)g.parent=g.parent.parent;
    }
   }
  };
  for(const token of scanFlatGroups(src)){
   if(token.type==='plain'){addTags(token.raw,null);}
   else if(token.type==='group'){
    const tags=token.body.split(',').map(t=>t.trim()).filter(Boolean);
    const group={raw:token.raw.trim(),weight:token.weight,total:tags.length,comma:/,\s*$/.test(token.body)};
    for(const text of tags)pushTag(text,group);
   }else if(token.type==='malformed'&&token.raw)addMalformed(token.raw);
  }
  return items;
 }
 function serializeDropperChips(selected){
  const parents=selected.map(it=>{
   const chain=[];
   for(let g=it.group;g;g=g.parent)chain.unshift(g);
   return chain;
  });
  const render=(from,to,depth)=>{
   const out=[];
   for(let i=from;i<to;){
    const g=parents[i][depth];
    if(!g){out.push(selected[i++].text);continue;}
    let end=i+1;
    while(end<to&&parents[end][depth]===g)end++;
    out.push(end-i===g.total?g.raw:g.weight+'::'+render(i,end,depth+1)+(g.comma?', ':'')+'::');
    i=end;
   }
   return out.join(', ');
  };
  return render(0,selected.length,0);
 }

 let dropChipsState=[],lastInspectData=null,dropPreviewUrl='';
 function revokeDropPreviewUrl(){if(dropPreviewUrl){try{URL.revokeObjectURL(dropPreviewUrl);}catch(_){}dropPreviewUrl='';}}
 function syncDropPosFromChips(){
  const selected=dropChipsState.filter(it=>it.checked);
  dropPos.value=serializeDropperChips(selected);
  chipCountLbl.textContent='선택 '+selected.length+' / '+dropChipsState.length+'개';
 }
 function paintDropChips(){
  chipCloud.replaceChildren();
  for(let i=0;i<dropChipsState.length;i++){
   const it=dropChipsState[i];
   const b=document.createElement('button');b.type='button';
   b.className='mb337-chip'+(it.checked?' on':'');
   b.setAttribute('aria-pressed',String(it.checked));
   b.textContent=it.group?it.group.weight+'::'+it.text+'::':it.text;
   b.addEventListener('click',()=>{
    it.checked=!it.checked;
    b.classList.toggle('on',it.checked);
    b.setAttribute('aria-pressed',String(it.checked));
    syncDropPosFromChips();
   });
   chipCloud.append(b);
  }
  syncDropPosFromChips();
 }
 function applySmartChipSelection(){
  for(const it of dropChipsState)it.checked=it.keepDefault;
  paintDropChips();
 }
 function setAllDropChips(val){
  for(const it of dropChipsState)it.checked=Boolean(val);
  paintDropChips();
 }

 function copyInspectText(text,label){
  const t=String(text||'').trim();
  if(!t){window.rdToast?.(label+' 내용이 비어 있어요','warn');return;}
  if(window.AndroidBridge&&typeof window.AndroidBridge.copyText==='function'){
   try{const ok=window.AndroidBridge.copyText(t);if(ok!==false){window.rdToast?.(label+' 복사 완료','ok');return;}}catch(_){}
  }
  const fallbackCopy=()=>{
   try{
    const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0;pointer-events:none';
    document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();
    window.rdToast?.(ok?(label+' 복사 완료'):'복사에 실패했어요',ok?'ok':'warn');
   }catch(_){window.rdToast?.('복사에 실패했어요','warn');}
  };
  if(navigator.clipboard?.writeText){
   navigator.clipboard.writeText(t).then(()=>window.rdToast?.(label+' 복사 완료','ok')).catch(fallbackCopy);
  }else fallbackCopy();
 }
 function mapSourceToModelId(src){
  const s=String(src||'').toLowerCase();
  if(!s)return '';
  if(s.includes('v5m')||((s.includes('v5')||s.includes('diffusion 5')||s.includes('diffusion-5'))&&s.includes('medium'))){
   return 'nai-diffusion-5-full-medium';
  }
  if(s.includes('v5')||s.includes('diffusion 5')||s.includes('diffusion-5')){
   return s.includes('curated')?'nai-diffusion-5-curated':'nai-diffusion-5-full';
  }
  if(s.includes('4.5')||s.includes('4-5')){
   return s.includes('curated')?'nai-diffusion-4-5-curated':'nai-diffusion-4-5-full';
  }
  return '';
 }
 function paintInspectView(info,previewBlobOrFile){
  lastInspectData=info;
  revokeDropPreviewUrl();
  if(previewBlobOrFile){
   dropPreviewUrl=URL.createObjectURL(previewBlobOrFile);
   inspectThumb.src=dropPreviewUrl;inspectThumb.hidden=false;
  }else{inspectThumb.hidden=true;inspectThumb.removeAttribute('src');}
  const srcLine=[info.sourceKind,info.source||info.software].filter(Boolean).join(' · ');
  inspectSourceBadge.textContent=srcLine||'NAI 메타데이터';
  inspectPills.replaceChildren();
  const p=info.params||{};
  const pillItems=[];
  if(p.width&&p.height)pillItems.push(p.width+'×'+p.height);
  if(p.steps)pillItems.push('Steps '+p.steps);
  if(p.scale!==undefined&&p.scale!==null&&p.scale!=='')pillItems.push('CFG '+p.scale);
  if(p.sampler)pillItems.push(String(p.sampler));
  if(p.rescale!==undefined&&p.rescale!==null&&p.rescale!=='')pillItems.push('Rescale '+p.rescale);
  if(p.noise)pillItems.push('Noise '+p.noise);
  if(p.seed!==undefined&&p.seed!==null&&p.seed!=='')pillItems.push('Seed '+p.seed);
  if(info.chars?.length)pillItems.push('캐릭터 '+info.chars.length+'명');
  for(const text of pillItems)inspectPills.append(node('span',null,'mb337-pill',text));
  const hasApplicable=Boolean(p.sampler||p.steps||p.scale!==undefined||p.rescale!==undefined||p.noise||p.model);
  inspectParamBtn.hidden=!hasApplicable;

  inspectRawBody.replaceChildren();
  const addRawBlock=(title,text)=>{
   if(!String(text||'').trim())return;
   const row=node('div',null,'mb337-raw-block');
   const head=node('div',null,'mb337-raw-head');
   const cpBtn=button('복사',()=>copyInspectText(text,title));
   cpBtn.className='mb337-mini-btn';
   head.append(node('span',null,'mb337-raw-title',title),cpBtn);
   const pre=node('pre',null,'mb337-raw-pre',String(text).trim());
   row.append(head,pre);
   inspectRawBody.append(row);
  };
  addRawBlock('메인 프롬프트 원문',info.prompt);
  addRawBlock('네거티브 (UC) 원문',info.uc);
  (info.chars||[]).forEach((c,idx)=>{
   addRawBlock('Character '+(idx+1)+(c.center?' ('+c.center+')':''),c.prompt);
   if(c.uc)addRawBlock('Character '+(idx+1)+' UC',c.uc);
  });
  inspectRawDetails.open=false;
  inspectBox.hidden=false;
 }

 async function extractPngTextChunks(buf){
  const u8=new Uint8Array(buf),dv=new DataView(buf);
  if(u8.length<8||u8[0]!==0x89||u8[1]!==0x50||u8[2]!==0x4E||u8[3]!==0x47)return null;
  let off=8;const out={};const td=new TextDecoder('latin1');const u8dec=new TextDecoder('utf-8',{fatal:false});
  const inflateZlib=async bytes=>{
   if(typeof DecompressionStream!=='function')return '';
   const ds=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
   return await new Response(ds).text();
  };
  while(off+12<=u8.length){
   const len=dv.getUint32(off,false);
   const type=td.decode(u8.subarray(off+4,off+8));
   if(off+8+len<=u8.length){
    const chunk=u8.subarray(off+8,off+8+len);
    if(type==='tEXt'){
     const nul=chunk.indexOf(0);
     if(nul>0)out[td.decode(chunk.subarray(0,nul))]=u8dec.decode(chunk.subarray(nul+1));
    }else if(type==='zTXt'){
     const nul=chunk.indexOf(0);
     if(nul>0&&nul+2<chunk.length&&chunk[nul+1]===0){
      try{out[td.decode(chunk.subarray(0,nul))]=await inflateZlib(chunk.subarray(nul+2));}catch(_){}
     }
    }else if(type==='iTXt'){
     const nul=chunk.indexOf(0);
     if(nul>0&&nul+3<chunk.length){
      const k=td.decode(chunk.subarray(0,nul));
      const compFlag=chunk[nul+1],compMethod=chunk[nul+2];
      const langEnd=chunk.indexOf(0,nul+3);
      const transEnd=langEnd>=0?chunk.indexOf(0,langEnd+1):-1;
      if(transEnd>=0){
       const payload=chunk.subarray(transEnd+1);
       if(compFlag===1&&compMethod===0){try{out[k]=await inflateZlib(payload);}catch(_){}}
       else out[k]=u8dec.decode(payload);
      }
     }
    }
   }
   off+=12+len;
   if(type==='IEND')break;
  }
  return Object.keys(out).length?out:null;
 }

 function extractBalancedJson(text){
  if(!text)return '';
  const keyRe=/"(?:prompt|v4_prompt|steps|sampler)"/g;
  let km,budget=Math.min(4*1024*1024,Math.max(4096,text.length*8));
  while((km=keyRe.exec(text))!==null){
   let start=text.lastIndexOf('{',km.index);
   while(start>=0){
    let depth=0,inStr=false,esc=false,end=-1;
    for(let i=start;i<text.length;i++){
     if(--budget<0)return '';
     const ch=text[i];
     if(inStr){
      if(esc)esc=false;
      else if(ch==='\\')esc=true;
      else if(ch==='"')inStr=false;
     }else{
      if(ch==='"')inStr=true;
      else if(ch==='{')depth++;
      else if(ch==='}'){depth--;if(depth===0){end=i;break;}}
     }
    }
    if(end>km.index){
     const cand=text.slice(start,end+1);
     try{const parsed=JSON.parse(cand);if(parsed&&typeof parsed==='object')return cand;}catch(_){}
    }
    if(start===0)break;
    start=text.lastIndexOf('{',start-1);
   }
  }
  return '';
 }
 function extractWebpMeta(buf){
  const u8=new Uint8Array(buf),dv=new DataView(buf);
  if(u8.length<12||u8[0]!==0x52||u8[1]!==0x49||u8[2]!==0x46||u8[3]!==0x46||u8[8]!==0x57||u8[9]!==0x45||u8[10]!==0x42||u8[11]!==0x50)return null;
  const td=new TextDecoder('latin1'),u8dec=new TextDecoder('utf-8',{fatal:false});
  const unescXml=s=>s.replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  const decodeUtf16Candidates=(bytes)=>{
   const res=[];
   const marker=[0x55,0x4E,0x49,0x43,0x4F,0x44,0x45,0x00];
   for(let i=0;i+marker.length+4<=bytes.length;i++){
    let ok=true;for(let j=0;j<marker.length;j++){if(bytes[i+j]!==marker[j]){ok=false;break;}}
    if(!ok)continue;
    const sub=bytes.subarray(i+marker.length);
    for(const enc of ['utf-16be','utf-16le']){
     try{res.push(new TextDecoder(enc,{fatal:false}).decode(sub));}catch(_){}
    }
    break;
   }
   return res;
  };
  let off=12,comment='',source='',software='';
  while(off+8<=u8.length){
   const type=td.decode(u8.subarray(off,off+4));
   const len=dv.getUint32(off+4,true);
   if((type==='EXIF'||type==='XMP ')&&off+8+len<=u8.length){
    const rawBytes=u8.subarray(off+8,off+8+len);
    const rawText=u8dec.decode(rawBytes);
    const candidates=[rawText];
    if(type==='XMP ')candidates.push(unescXml(rawText));
    if(type==='EXIF')candidates.push(...decodeUtf16Candidates(rawBytes));
    for(const cText of candidates){
     if(!source){const sm=cText.match(/NovelAI Diffusion [A-Za-z0-9. -]+/i);if(sm)source=sm[0].trim();}
     if(!software&&/NovelAI/i.test(cText))software='NovelAI';
     if(!comment){
      const js=extractBalancedJson(cText);
      if(js)comment=js;
     }
    }
   }
   off+=8+len+(len%2);
  }
  if(!comment)return null;
  const out={Comment:comment};
  if(source)out.Source=source;
  if(software)out.Software=software;
  return out;
 }

 async function extractStealthPngMeta(file,buf){
  const u8=new Uint8Array(buf||await file.slice(0,16).arrayBuffer());
  const isPng=u8.length>=8&&u8[0]===0x89&&u8[1]===0x50&&u8[2]===0x4E&&u8[3]===0x47;
  const isWebp=u8.length>=12&&u8[0]===0x52&&u8[1]===0x49&&u8[2]===0x46&&u8[3]===0x46&&u8[8]===0x57&&u8[9]===0x45&&u8[10]===0x42&&u8[11]===0x50;
  if(!isPng&&!isWebp)return null;
  let bmp;
  try{bmp=await createImageBitmap(file,{colorSpaceConversion:'none',premultiplyAlpha:'none',imageOrientation:'none'});}
  catch(_){bmp=await createImageBitmap(file);}
  try{
   const w=bmp.width,h=bmp.height;
   if(!w||!h)return null;
   const MAX_STRIP_PIXELS=16*1024*1024;
   const readStrip=(cols)=>{
    if(cols*h>MAX_STRIP_PIXELS)return null;
    const c=document.createElement('canvas');c.width=cols;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    if(!ctx)return null;
    ctx.drawImage(bmp,0,0,cols,h,0,0,cols,h);
    return ctx.getImageData(0,0,cols,h).data;
   };
   const gunzipOrText=async(bytes,compressed)=>{
    if(compressed){
     if(typeof DecompressionStream!=='function')throw new Error('이 브라우저는 gzip 해제를 지원하지 않아요.');
     const ds=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
     return await new Response(ds).text();
    }
    return new TextDecoder('utf-8',{fatal:false}).decode(bytes);
   };
   // 1) Alpha LSB (stealth_pngcomp / stealth_pnginfo)
   const readAlphaBits=(stripData,stripW,startBit,numBits)=>{
    const bytes=new Uint8Array(Math.ceil(numBits/8));
    let bi=0;
    for(let k=0;k<numBits;k++){
     const bitIdx=startBit+k,x=Math.floor(bitIdx/h),y=bitIdx%h;
     if(x>=stripW)break;
     bytes[bi>>3]=(bytes[bi>>3]<<1)|(stripData[(y*stripW+x)*4+3]&1);
     bi++;
    }
    return bytes;
   };
   const headCols=Math.min(w,Math.max(1,Math.ceil(152/h)));
   const headData=readStrip(headCols);
   if(!headData)return null;
   const sigA=new TextDecoder('ascii').decode(readAlphaBits(headData,headCols,0,15*8));
   if(sigA==='stealth_pngcomp'||sigA==='stealth_pnginfo'){
    const lenB=readAlphaBits(headData,headCols,15*8,32);
    const pBits=((lenB[0]<<24)|(lenB[1]<<16)|(lenB[2]<<8)|lenB[3])>>>0;
    if(pBits&&152+pBits<=w*h&&pBits<=8*1024*1024){
     const needCols=Math.min(w,Math.max(headCols,Math.ceil((152+pBits)/h)));
     const strip=needCols<=headCols?headData:readStrip(needCols);
     if(!strip)return null;
     const payload=readAlphaBits(strip,needCols,152,pBits);
     return {text:await gunzipOrText(payload,sigA==='stealth_pngcomp'),mode:'Stealth Alpha (NAI)'};
    }
   }
   // 2) RGB LSB (stealth_rgbcomp / stealth_rgbinfo)
   const readRgbBits=(stripData,stripW,startBit,numBits)=>{
    const bytes=new Uint8Array(Math.ceil(numBits/8));
    let bi=0;
    for(let k=0;k<numBits;k++){
     const bitIdx=startBit+k,pixIdx=Math.floor(bitIdx/3),ch=bitIdx%3;
     const x=Math.floor(pixIdx/h),y=pixIdx%h;
     if(x>=stripW)break;
     bytes[bi>>3]=(bytes[bi>>3]<<1)|(stripData[(y*stripW+x)*4+ch]&1);
     bi++;
    }
    return bytes;
   };
   const sigR=new TextDecoder('ascii').decode(readRgbBits(headData,headCols,0,15*8));
   if(sigR==='stealth_rgbcomp'||sigR==='stealth_rgbinfo'){
    const lenB=readRgbBits(headData,headCols,15*8,32);
    const pBits=((lenB[0]<<24)|(lenB[1]<<16)|(lenB[2]<<8)|lenB[3])>>>0;
    if(pBits&&152+pBits<=w*h*3&&pBits<=8*1024*1024){
     const needCols=Math.min(w,Math.max(headCols,Math.ceil((Math.ceil((152+pBits)/3))/h)));
     const strip=needCols<=headCols?headData:readStrip(needCols);
     if(!strip)return null;
     const payload=readRgbBits(strip,needCols,152,pBits);
     return {text:await gunzipOrText(payload,sigR==='stealth_rgbcomp'),mode:'Stealth RGB (NAI)'};
    }
   }
   return null;
  }finally{bmp.close();}
 }

 function buildInspectFromComment(inner,outer,sourceKind){
  const j=inner||{};
  const v4p=j.v4_prompt?.caption;
  const v4n=j.v4_negative_prompt?.caption;
  const prompt=String(v4p?.base_caption||j.prompt||outer?.Description||'').trim();
  const uc=String(v4n?.base_caption||j.uc||'').trim();
  const chars=[];
  if(Array.isArray(v4p?.char_captions)){
   v4p.char_captions.forEach((cc,idx)=>{
    const cPrompt=String(cc?.char_caption||'').trim();
    const cUc=String(v4n?.char_captions?.[idx]?.char_caption||'').trim();
    const pt=j.v4_prompt?.use_coords===true?cc?.centers?.[0]:null;
    const center=(pt&&Number.isFinite(pt.x)&&Number.isFinite(pt.y))?(pt.x.toFixed(2)+','+pt.y.toFixed(2)):'';
    if(cPrompt||cUc)chars.push({prompt:cPrompt,uc:cUc,center});
   });
  }
  const source=String(outer?.Source||j.source||'').trim();
  const software=String(outer?.Software||'').trim();
  const params={
   width:j.width||null,
   height:j.height||null,
   steps:j.steps??null,
   scale:j.scale??null,
   sampler:j.sampler||'',
   rescale:j.cfg_rescale??null,
   noise:j.noise_schedule||'',
   seed:j.seed??'',
   model:mapSourceToModelId(source)||''
  };
  return {sourceKind,title:String(outer?.Title||'').trim(),software,source,prompt,uc,chars,params};
 }

 let dropSelection=0,dropHistoryLoad=0;
 const dropIdle='사진첩이나 앱 히스토리에서 이미지를 선택해 주세요.';
 function startDropSelection(message){
  dropForm.hidden=true;inspectBox.hidden=true;dropStatus.textContent=message;
  revokeDropPreviewUrl();
  return ++dropSelection;
 }
 async function handleDropperFile(file,selection){
  if(!file)return;
  if(selection===undefined)selection=startDropSelection('NAI 메타데이터 분석 중…');
  if(selection!==dropSelection)return;
  dropStatus.textContent='NAI 메타데이터 분석 중…';
  try{
   const buf=await file.arrayBuffer();
   let info=null;
   if(selection!==dropSelection)return;
   const chunks=await extractPngTextChunks(buf)||extractWebpMeta(buf);
   if(selection!==dropSelection)return;
   if(chunks){
    if(chunks.Comment){
     try{
      const j=JSON.parse(chunks.Comment);
      info=buildInspectFromComment(j,chunks,chunks.Software||chunks.Source?'PNG tEXt (NAI)':'메타데이터 (Comment)');
     }catch(_){
      info={sourceKind:'PNG tEXt',title:chunks.Title||'',software:chunks.Software||'',source:chunks.Source||'',prompt:String(chunks.Description||chunks.Comment||'').trim(),uc:'',chars:[],params:{}};
     }
    }else if(chunks.Description){
     info={sourceKind:'PNG Description',title:chunks.Title||'',software:chunks.Software||'',source:chunks.Source||'',prompt:String(chunks.Description).trim(),uc:'',chars:[],params:{}};
    }else if(chunks.parameters){
     const parts=String(chunks.parameters).split('Negative prompt:');
     const rawP=(parts[0]||'').trim();
     let rawU='',steps=null,scale=null,sampler='',seed='';
     if(parts[1]){
      const rest=parts[1].split(/\nSteps:/i);
      rawU=(rest[0]||'').trim();
      if(rest[1]){
       const meta='Steps:'+rest[1];
       const ms=meta.match(/Steps:\s*(\d+)/i);if(ms)steps=+ms[1];
       const mc=meta.match(/CFG scale:\s*([\d.]+)/i);if(mc)scale=+mc[1];
       const msa=meta.match(/Sampler:\s*([^,\n]+)/i);if(msa)sampler=msa[1].trim();
       const mse=meta.match(/Seed:\s*(\d+)/i);if(mse)seed=mse[1];
      }
     }
     info={sourceKind:'PNG parameters (A1111)',title:'',software:'',source:'',prompt:rawP,uc:rawU,chars:[],params:{steps,scale,sampler,seed}};
    }
   }
   if(!info||(!info.prompt&&!(info.chars&&info.chars.length))){
    const stealth=await extractStealthPngMeta(file,buf);
    if(selection!==dropSelection)return;
    if(stealth?.text){
     try{
      const outer=JSON.parse(stealth.text);
      const inner=typeof outer.Comment==='string'?JSON.parse(outer.Comment):outer;
      info=buildInspectFromComment(inner,outer,stealth.mode);
     }catch(_){
      info={sourceKind:stealth.mode,title:'',software:'',source:'',prompt:String(stealth.text).trim(),uc:'',chars:[],params:{}};
     }
    }
   }
   if(!info||(!info.prompt&&!(info.chars&&info.chars.length))){
    dropStatus.textContent='이 이미지에서 NAI 메타데이터(tEXt / Stealth Alpha·RGB / WebP)를 찾지 못했어요. JPEG·재저장 이미지는 메타가 지워지므로 원본 PNG나 [📂 앱 히스토리에서 선택]을 이용해 주세요.';
    return;
   }
   paintInspectView(info,file);
   dropChipsState=parseDropperChips(info.prompt);
   paintDropChips();
   const baseName=String(file.name||'추출 화풍').replace(/\.(?:png|webp|jpg|jpeg)$/i,'').slice(0,24);
   dropName.value=baseName+' 화풍';
   dropNeg.value=String(info.uc||'').trim();
   dropStatus.textContent='인스펙트 완료 ('+info.sourceKind+') · '+(dropChipsState.some(it=>it.checked)?'작가·화풍을 유지하고 장면 태그는 자동 해제했어요.':'자동 선택할 화풍 태그가 없어요. 필요한 칩만 직접 선택해 주세요.');
   dropForm.hidden=false;
  }catch(e){
   if(selection===dropSelection)dropStatus.textContent='이미지 분석 실패: '+(e?.message||'알 수 없는 오류');
  }
 }
 let dropHistUrls=[];
 function clearDropHistUrls(){for(const u of dropHistUrls){try{URL.revokeObjectURL(u);}catch(_){}}dropHistUrls=[];}
 function closeDropHistory(){++dropHistoryLoad;dropHistBox.hidden=true;clearDropHistUrls();}
 cancelDropperWork=()=>{
  ++dropSelection;closeDropHistory();
  if(inspectBox.hidden)revokeDropPreviewUrl();
  if(dropForm.hidden&&inspectBox.hidden)dropStatus.textContent=dropIdle;
 };
 window.addEventListener('pagehide',()=>{clearDropHistUrls();revokeDropPreviewUrl();});
 async function toggleDropperHistory(){
  if(!dropHistBox.hidden){closeDropHistory();return;}
  const load=++dropHistoryLoad;
  dropHistBox.hidden=false;
  dropHistBox.replaceChildren(node('p',null,'mb336-pack-empty','앱 히스토리를 불러오는 중…'));
  try{
   const list=await (window.rdNai?.galList?.()||Promise.resolve([]));
   if(load!==dropHistoryLoad)return;
   clearDropHistUrls();
   if(!list||!list.length){
    dropHistBox.replaceChildren(node('p',null,'mb336-pack-empty','저장된 앱 히스토리 이미지가 아직 없어요.'));
    return;
   }
   const grid=node('div',null,'mb336-drop-hist-grid');
   for(const rec of list.slice(0,30)){
    const b=document.createElement('button');b.type='button';b.className='mb336-drop-hist-item';
    const img=document.createElement('img');img.alt='';img.loading='lazy';
    const blob=rec.thumb||rec.blob;
    if(blob){const u=URL.createObjectURL(blob);dropHistUrls.push(u);img.src=u;}
    const cap=node('span',null,null,rec.meta?.seed?('시드 '+rec.meta.seed):'히스토리');
    b.append(img,cap);
    b.addEventListener('click',async()=>{
     closeDropHistory();
     const selection=startDropSelection('히스토리 인스펙트 불러오는 중…');
     const m=rec.meta||{};
     const artId=m.builderState?.artId;
     const matchedStyle=artId?readArtStyles().find(s=>s.id===artId):null;
     const metaPos=String(m.prompt||'').trim();
     const metaUc=String(m.uc||m.negative||matchedStyle?.neg||'').trim();
     const chars=Array.isArray(m.chars)?m.chars.map(c=>({prompt:String(c.prompt||'').trim(),uc:String(c.uc||'').trim(),center:c.cell?(c.cell.x?.toFixed?.(2)+','+c.cell.y?.toFixed?.(2)):''})).filter(c=>c.prompt||c.uc):[];
     const info={
      sourceKind:'앱 히스토리',
      title:'',software:'My Builder',source:m.model||'',
      prompt:metaPos||(matchedStyle?String(matchedStyle.pos||'').trim():''),
      uc:metaUc,chars,
      params:{width:m.width,height:m.height,steps:m.steps,scale:m.scale,sampler:m.sampler,rescale:m.rescale,noise:m.noise,seed:m.seed,model:m.model||''}
     };
     if(info.prompt){
      paintInspectView(info,rec.thumb||rec.blob||null);
      if(matchedStyle&&String(matchedStyle.pos||'').trim()){
       dropChipsState=parseDropperChips(String(matchedStyle.pos).trim());
       setAllDropChips(true);
       dropName.value=(matchedStyle.name||'히스토리 화풍').slice(0,24)+' 복제';
       dropStatus.textContent='앱 히스토리 인스펙트 완료 · 사용했던 화풍('+matchedStyle.name+')을 불러왔어요.';
      }else{
       dropChipsState=parseDropperChips(info.prompt);
       paintDropChips();
       dropName.value='히스토리 추출 화풍';
       dropStatus.textContent='앱 히스토리 인스펙트 완료 · 칩을 눌러 화풍 태그를 다듬어 저장해 주세요.';
      }
      dropNeg.value=metaUc;
      dropForm.hidden=false;
      return;
     }
     try{
      const full=await window.rdNai?.galFull?.(rec.id);
      if(selection!==dropSelection)return;
      if(full){await handleDropperFile(new File([full],'history_'+(m.seed||'img')+'.png',{type:full.type||'image/png'}),selection);}
      else dropStatus.textContent='원본 이미지 데이터를 불러오지 못했어요.';
     }catch(_){if(selection===dropSelection)dropStatus.textContent='원본 이미지 데이터를 불러오지 못했어요.';}
    });
    grid.append(b);
   }
   dropHistBox.replaceChildren(grid);
  }catch(e){
   if(load===dropHistoryLoad)dropHistBox.replaceChildren(node('p',null,'mb336-pack-empty','히스토리 불러오기 실패: '+(e?.message||'')));
  }
 }
 dropInput.addEventListener('change',()=>{const file=dropInput.files?.[0];dropInput.value='';handleDropperFile(file);});
 dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.classList.add('over');});
 dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('over'));
 dropZone.addEventListener('drop',e=>{e.preventDefault();dropZone.classList.remove('over');handleDropperFile(e.dataTransfer?.files?.[0]);});

 function labTab(){
  for(const [name,element] of [['pack',stylePackSec],['dropper',dropperSec],['gacha',gacha],['vault',vault],['mixer',mixer],['compare',compare],['collection',collection]])if(element){element.hidden=name!=='dropper';}
  window.rdReleaseResearchViews?.();
  if(typeof cardThumbs?.release==='function'){cardThumbs.release();}
 }
 window.rdOpenNaiInspector=()=>{if(current!=='lab')go('lab');labTab('dropper');};
 window.rdOpenPaletteResearch=window.rdOpenNaiInspector;
 labTab('dropper');
 const appbar=$('rd-v27-appbar'),tabs=ep(node('nav','r25-tabs','r25-tabs'));
 tabs.setAttribute('aria-label','스튜디오');
 const switchTab=(requested)=>{if(batch())return;
  if(current!=='studio')go('studio');
  B.dataset.studioTab='image';paintTabs();
  window.rdFlowSyncGenTop?.();window.rdFlowSyncRefine?.(window.rdNai?.getCurRec?.());
 };
 /* v3.35.0: 스튜디오 타이틀은 좌측 #rd-v27-summary로 통일 */
 tabs.hidden=true;
 function paintTabs(){if(current==='studio')installStudioTools();}
 window.rdDesignTabs=paintTabs;window.rdOpenDesignTab=switchTab;
 const homeLink=ep(button('홈',()=>{if(batch())return;go('home');}));homeLink.id='mb313-title-home';homeLink.setAttribute('aria-label','홈');
 window.rdOpenUnifiedSettings=anchor=>mb313Menu(anchor||$('mb313-menu')||$('rd-v27-menu'));
const studioMenu=ep(button('⋯',()=>mb313Menu(studioMenu)));studioMenu.id='mb313-menu';studioMenu.setAttribute('aria-label','스튜디오 설정');studioMenu.setAttribute('aria-haspopup','dialog');
 appbar.insertBefore(homeLink,$('rd-v27-menu'));appbar.insertBefore(tabs,$('rd-v27-menu'));appbar.insertBefore(studioMenu,$('rd-v27-menu'));

 const jobButton=ep(button('작업',openJobs));
 jobButton.id='mb346-open';jobButton.setAttribute('aria-haspopup','dialog');
 appbar.insertBefore(jobButton,studioMenu);
 window.addEventListener('mb346-change',()=>{
  const task=window.rdNai?.jobs.read().active;
  jobButton.textContent=task?task.done+'/'+task.total:'작업';
 });
 function openJobs(){
  const api=window.rdNai,ui=mb313Dialog('생성 비용·작업',jobButton);if(!ui)return;
  ui.d.classList.add('mb346-dialog');
  const box=ui.content;
  const note=text=>node('p',null,null,text);
  let count=1,timer;
  function render(){
   clearInterval(timer);box.replaceChildren();
   const {active,recent,stopping,stopAfterCurrent,cancelled,until}=api.jobs.read();
   const line=node('strong'),clock=note('');
   if(active){
    const remaining=active.total-active.done;
    line.textContent=active.label+' · '+active.done+'/'+active.total+'장 완료';
    box.append(line,clock);
    const tick=()=>{clock.textContent=(cancelled?'취소 요청 중':stopAfterCurrent?'현재 장 완료 후 중단 예정':'남은 '+remaining+'장')+' · '+Math.floor((Date.now()-active.start)/1000)+'초 경과';};
    tick();timer=setInterval(tick,1000);
    if(!cancelled&&remaining>0){
     if(!stopAfterCurrent&&remaining>1)box.append(button('현재 장까지만 생성',()=>$('mb315-stop-rest').click()));
     box.append(button('지금 취소',()=>$('rd-nai-cancel').click()),note('요청을 보낸 뒤 취소하면 비용이 발생할 수 있어요.'));
    }
   }else{
    const q=api.jobs.quote(),choices=node('div',null,'mb346-count');
    const action=button('',()=>{
     if(busy()||Date.now()<until)return;
     ui.d.close();api.generateSingle(count);
    });
    action.id='mb346-start';
    const cost=note(''),detail=note('');
    function update(){
     for(const b of choices.children)b.setAttribute('aria-pressed',String(Number(b.value)===count));
     const wait=Math.ceil((until-Date.now())/1000);
     action.disabled=busy()||wait>0;
     action.textContent=wait>0?wait+'초 후 직접 생성 가능':busy()?'다른 작업 진행 중':count+'장 생성';
     const reasons=[q.large?'해상도 초과':'',q.high?'28스텝 초과':'',q.refs?'정밀 레퍼런스 '+q.refs+'장':''].filter(Boolean);
     cost.textContent=q.free?'Opus 무료 조건 범위 · 한 번에 1장씩':'Anlas 소모 가능 · '+reasons.join(' · ');
     detail.textContent=(q.refs?'레퍼런스 추가분 +'+(5*q.refs*count)+' Anlas 예상 · ':'')+'기본 요금은 구독과 실제 요청에 따라 달라져요.';
    }
    for(let i=1;i<=4;i++){
     const b=button(i+'장',()=>{count=i;update();});b.value=String(i);choices.append(b);
    }
    line.textContent='일반 생성 · '+q.size.replace('x','×')+(q.auto?' 자동':'')+' · '+q.steps+'스텝';
    box.append(line,choices,cost,detail,action);update();
    if(until>Date.now())timer=setInterval(update,500);
   }
   if(!active){
    const p=workingProject();
    const manage=button(p?'프로젝트 · '+p.name:'프로젝트 관리',()=>{
     ui.d.addEventListener('close',()=>openProjects(jobButton),{once:true});ui.d.close();
    });
    manage.id='mb400-studio';box.append(manage);
   }
   box.append(node('h3',null,null,'이번 세션 · 최근 20건'));
   if(!recent.length)box.append(note('일반 생성과 인페인트 작업이 끝나면 여기에 표시돼요.'));
   for(const j of recent){
    const row=node('div',null,'mb346-record');
    row.append(node('strong',null,null,j.label+' · '+j.status+' · '+j.done+'/'+j.total+'장'),
     note(new Date(j.start).toLocaleTimeString('ko-KR')+' · '+Math.ceil((j.end-j.start)/1000)+'초 · 기기 저장 '+j.saved+'장'));
    box.append(row);
   }
  }
  const refresh=()=>{if(ui.d.open)render();};
  window.addEventListener('mb346-change',refresh);
  ui.onCleanup(()=>{clearInterval(timer);window.removeEventListener('mb346-change',refresh);});
  render();ui.show();
 }
 let menuDotTimer=0;
 const scheduleMenuDot=()=>{clearTimeout(menuDotTimer);menuDotTimer=setTimeout(mb313MenuDot,120);};
 document.addEventListener('change',mb313MenuDot);document.addEventListener('input',e=>{if(e.isComposing||e.target?.id==='mb314-hotfix-note')return;scheduleMenuDot();});mb313MenuDot();
 const keyboardLayout=()=>{
  const ae=document.activeElement;
  const editing=Boolean(ae?.matches('input:not([type=range]):not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]'));
  const inQuickSearch=Boolean(ae?.closest?.('#mb332-quick-sheet')&&ae?.matches?.('input[type=search],.mb510-search-inp,#mb336-qsearch,.mb336-qsearch'));
  const vvH=window.visualViewport?window.visualViewport.height:innerHeight;
  const shrunk=(!!window.visualViewport&&innerHeight-vvH>120)||Boolean(window.__rdAndroidIme);
  const kbdCompact=(vvH<=500)||(Boolean(window.visualViewport)&&vvH<innerHeight*0.78)||Boolean(window.__rdAndroidIme);
  /* v5.14.2: Do not collapse/jump quick-sheet layout when focusing search input with soft keyboard */
  B.classList.toggle('mb313-keyboard',editing&&shrunk&&!inQuickSearch);
  B.classList.toggle('mb5103-kbd-compact',kbdCompact&&!inQuickSearch);
  if(kbdCompact&&!inQuickSearch)B.setAttribute('data-kbd-compact','1');else B.removeAttribute('data-kbd-compact');
  const qSheet=document.getElementById('mb332-quick-sheet');
  if(qSheet){
   qSheet.classList.remove('mb5103-kbd-compact');
   qSheet.removeAttribute('data-kbd-compact');
  }
  for(const dlg of document.querySelectorAll('dialog.mb401-ed-dialog')){
   dlg.classList.toggle('mb5103-kbd-compact',kbdCompact);
   if(kbdCompact)dlg.setAttribute('data-kbd-compact','1');else dlg.removeAttribute('data-kbd-compact');
  }
 };
 window.__rdSyncKeyboard=keyboardLayout;
 window.visualViewport?.addEventListener('resize',keyboardLayout);
 window.visualViewport?.addEventListener('scroll',keyboardLayout,{passive:true});
 document.addEventListener('focusin',e=>{
  const t=e.target;
  if(t?.closest?.('#mb332-quick-sheet')&&t?.matches?.('input[type=search],.mb510-search-inp,#mb336-qsearch,.mb336-qsearch')){
   const stBody=document.querySelector('#rd-nai-modal .rd-st-body');
   const qBody=document.querySelector('#mb332-quick-sheet .mb332-qbody');
   const savedWinY=window.scrollY||0;
   const savedStY=stBody?stBody.scrollTop:0;
   const savedQbY=qBody?qBody.scrollTop:0;
   const keepSteady=()=>{
    if((window.scrollY||0)!==savedWinY)window.scrollTo(0,savedWinY);
    if(stBody&&Math.abs(stBody.scrollTop-savedStY)>2)stBody.scrollTop=savedStY;
    if(qBody&&Math.abs(qBody.scrollTop-savedQbY)>2)qBody.scrollTop=savedQbY;
   };
   requestAnimationFrame(keepSteady);
   setTimeout(keepSteady,120);
   setTimeout(keepSteady,280);
  }
  keyboardLayout();
 });document.addEventListener('focusout',()=>requestAnimationFrame(keyboardLayout));
 let foldResizeTimer=0;
 const captureScrollAnchors=()=>{
  const anchors=[];
  for(const sel of ['.mb332-qbody','.mb510-codex-grid','dialog.mb401-ed-dialog .mb313-picker-body','.mb401-res-list']){
   for(const el of document.querySelectorAll(sel)){
    if(el.scrollTop>0)anchors.push([el,el.scrollTop]);
   }
  }
  return anchors;
 };
 const restoreScrollAnchors=anchors=>{
  if(!anchors.length)return;
  requestAnimationFrame(()=>{
   for(const [el,top] of anchors){
    if(el.isConnected&&Math.abs(el.scrollTop-top)>4)el.scrollTop=top;
   }
  });
 };
 const onViewportReflow=()=>{
  clearTimeout(foldResizeTimer);
  const anchors=captureScrollAnchors();
  foldResizeTimer=setTimeout(()=>{
   keyboardLayout();
   const editing=Boolean(document.activeElement?.matches('input:not([type=range]):not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]'));
   if(!editing){
    syncPreviewPanel();
    window.rdFlowSyncGenTop?.();
   }
   restoreScrollAnchors(anchors);
  },60);
 };
 window.addEventListener('resize',onViewportReflow,{passive:true});
 window.addEventListener('orientationchange',onViewportReflow,{passive:true});
 let backTrapActive=false,ignoreNextPop=false,lastOverlaySig='';
 const hasOpenOverlay=()=>Boolean(
  window.rdV28DialogOpen?.()||
  document.querySelector('dialog.mb313-picker[open],dialog.d3-picker[open],dialog.mb570-tool-dlg[open],dialog#mb513-tag-ed-dlg[open]')||
  $('mb513-move-pop')||$('mb570-wt-snap')||
  B.classList.contains('mb513-tray-expanded')||
  B.classList.contains('rd-fs-open')||B.classList.contains('rd-gv-open')||
  B.classList.contains('rd-menu-open')||B.classList.contains('rd-cb-open')||B.classList.contains('rd-v27-pip-open')||
  document.querySelector('.flow-refine-drawer:not([hidden])')||
  document.querySelector('#mb332-quick-sheet:not([hidden])')||
  document.querySelector('.flow-refine-options:not(.mb332-refine-collapsed)')||
  window.rdSheet?.isOpen?.()
 );
 const canTrapWebBack=()=>window.AndroidBridge?false:Boolean(hasOpenOverlay()||(current&&current!=='home'));
 const disarmBackTrap=()=>{
  if(!backTrapActive||canTrapWebBack())return;
  backTrapActive=false;
  try{
   if(history.state&&history.state.mb315Overlay){
    ignoreNextPop=true;
    history.back();
   }
  }catch(_){ignoreNextPop=false;}
 };
 const syncBackTrap=()=>{
  const open=canTrapWebBack();
  const sig=String(open);
  if(sig===lastOverlaySig)return;
  lastOverlaySig=sig;
  if(open){
   if(!backTrapActive){
    try{history.pushState({mb315Overlay:true},'');backTrapActive=true;}catch(_){}
   }
  }else{
   disarmBackTrap();
  }
 };
 document.addEventListener('click',()=>setTimeout(syncBackTrap,0),true);
 document.addEventListener('close',()=>setTimeout(syncBackTrap,0),true);
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape')setTimeout(syncBackTrap,0);},true);
 new MutationObserver(()=>setTimeout(syncBackTrap,0)).observe(B,{attributes:true,attributeFilter:['class','data-rd-workspace'],childList:true});
 window.addEventListener('popstate',()=>{
  if(ignoreNextPop){ignoreNextPop=false;return;}
  if(canTrapWebBack()){
   backTrapActive=false;
   lastOverlaySig='';
   back();
   syncBackTrap();
  }else{
   backTrapActive=false;
   lastOverlaySig='';
  }
 });


 /* v3.8.0 FLOW & REFINE: 4x2 8-drawer Refine panel (zero folds, unified headers, shot variation bar). */
 (function installFlowRefine(){
  const REFINE_CATS=[
   ['appearance','인물'],['cloth','의상'],['expr','표정'],['action','동작'],
   ['camFx','카메라'],['light','조명'],['env','장소'],['fx','효과']
  ];
  let activeDrawer=null;
  function closeRefineDrawer(){
   if(!activeDrawer)return false;
   const d=activeDrawer;activeDrawer=null;
   for(const hook of ['dropPlace','dropMood','releaseSelects','cleanup']){try{d[hook]?.()}catch(_){}}
   for(const a of [...d.moved].reverse())if(a.p)a.p.insertBefore(a.n,a.next?.parentNode===a.p?a.next:null);
   d.drawer.replaceChildren();d.drawer.hidden=true;d.drawer.removeAttribute('data-refine-drawer');
   d.grid.querySelectorAll('.flow-refine-cat').forEach(b=>b.setAttribute('aria-pressed','false'));
   refreshIndex();
   return true;
  }
  window.rdFlowCloseRefineDrawer=closeRefineDrawer;

  function buildSceneSummaryText(){
   const parts=[
    selection('group-style')||'기본 화풍',
    selection('group-count')||'인원 미선택',
    selection('group-char')||'캐릭터 미선택',
    chipKo('group-pose-preset')||'포즈 미선택',
    appliedShotSummary(),
    selection('group-place')||'장소 미지정'
   ];
   return parts.join(' · ');
  }

  function ensureGenTop(){
   const form=document.querySelector('#rd-nai-modal .rd-st-form');
   if(!form)return;
   let top=form.querySelector('.flow-gen-top');
   if(!top){
    top=ep(node('div',null,'flow-gen-top'));
    const sum=node('div',null,'flow-gen-summary');
    top.append(sum);form.prepend(top);
   }
   top.querySelector('.flow-gen-summary').textContent=buildSceneSummaryText();
  }
  window.rdFlowSyncGenTop=ensureGenTop;

  function hasActiveSetting(key){
   const activeVals=id=>[...document.querySelectorAll('#'+id+' .chip.active')].map(c=>c.dataset.val||'');
   if(key==='appearance'){
    const bodyOn=activeVals('group-body').some(v=>v&&v!=='medium');
    const maleOn=activeVals('group-male-quick').some(v=>v&&v!=='default_muscular')||
     activeVals('group-male-build').some(v=>v&&v!=='muscular')||activeVals('group-male-size').some(v=>v&&v!=='large');
    const h2=document.querySelector('#group-helpless > .cat-block:nth-child(3) .chip.active');
    return Boolean(bodyOn||maleOn||h2);
   }
   if(key==='cloth'){
    const realCloth=activeVals('group-cloth-state').filter(v=>v&&v!=='__default__');
    return Boolean(realCloth.length||activeVals('group-common-outfit').length||activeVals('group-outfit-addon').length);
   }
   if(key==='expr'||key==='action'||key==='camFx'||key==='light'||key==='env'||key==='fx'){
    if(window.rdMb401Codex?.hasAnyRefineTagActive?.(key))return true;
    const rngOn=id=>{const el=$(id);return Boolean(el&&el.value!==el.defaultValue);};
    if(key==='expr')return Boolean(activeVals('group-expr-mode').length||rngOn('rng-expr')||activeVals('group-gaze').length||document.querySelector('#group-helpless > .cat-block:nth-child(2) .chip.active'));
    if(key==='action')return Boolean(activeVals('group-female-hand').length||activeVals('group-touch-all').length||activeVals('group-tough').length||activeVals('group-extremity').length||activeVals('group-bind').length||document.querySelector('#group-helpless > .cat-block:nth-child(1) .chip.active'));
    if(key==='camFx')return Boolean(activeVals('group-overlay').length||activeVals('group-lens').length||activeVals('group-cine-frame').length);
    if(key==='light')return Boolean(activeVals('group-light').length||activeVals('group-mood-recipe').length);
    if(key==='env'){const bge=$('bg-enrich-toggle');return Boolean(activeVals('group-place').length||(bge&&!bge.checked));}
    if(key==='fx')return Boolean(activeVals('group-fluids').length||activeVals('group-skin-balance').length||rngOn('rng-tone')||rngOn('rng-sweat')||rngOn('rng-motion')||rngOn('rng-fluid')||rngOn('rng-tier'));
   }
   return false;
  }

  function makeFlowSecLabel(title, tipId, tipText){
   const lbl=ep(node('label',null,'flow-sec-label'));
   lbl.append(document.createTextNode(title+' '));
   if(tipText){
    const tip=node('span',tipId,'sub-label rd-hint rd-tip',tipText);
    tip.dataset.rdi='1';
    const infoBtn=node('button',null,'rd-info','ⓘ');
    infoBtn.type='button';infoBtn.setAttribute('aria-label','설명 보기');
    infoBtn.setAttribute('aria-expanded','false');infoBtn.setAttribute('aria-controls',tipId);
    lbl.append(infoBtn,tip);
   }
   return lbl;
  }

  function mountHelplessBlock(blockIndex){
   const fold=$('helpless-fold'), gh=$('group-helpless');
   if(!fold||!gh)return null;
   const oldOpen=fold.open;
   const blocks=[...gh.querySelectorAll(':scope > .cat-block')];
   blocks.forEach((blk,i)=>blk.toggleAttribute('data-d3-inactive',i!==blockIndex));
   fold.open=true;
   return ()=>{blocks.forEach(blk=>blk.removeAttribute('data-d3-inactive'));fold.open=oldOpen;};
  }

  function ensureRefineUI(rec){
   const view=document.querySelector('#rd-nai-modal .rd-st-view');
   if(!view)return;
   view.classList.add('flow-refine-layout');
   let wrap=view.querySelector('.flow-refine-wrap');
   if(!wrap){
    wrap=ep(node('section',null,'flow-refine-wrap'));wrap.setAttribute('aria-label','결과 다듬기');
    const bar=node('div',null,'flow-refine-bar');
    const sumBtn=button('',()=>{sheet.hidden=!sheet.hidden;});sumBtn.className='flow-refine-summary-btn';
    bar.append(sumBtn);

    const sheet=node('div',null,'flow-refine-summary-sheet');sheet.hidden=true;
    for(const [k,lbl] of Object.entries(FLOW_CORE_LABELS)){
     const jb=button('',()=>{
      sheet.hidden=true;closeRefineDrawer();go('builder');openDetail(k,false,{returnResult:()=>{go('studio');B.dataset.studioTab='image';window.rdDesignTabs?.();ensureRefineUI(window.rdNai?.getCurRec?.());}});
     });
     jb.dataset.flowJump=k;jb.append(node('strong',null,null,lbl),node('span',null,'muted',''));
     sheet.append(jb);
    }

    const grid=node('div',null,'flow-refine-grid');
    const drawer=node('div',null,'flow-refine-drawer');window.rdWatchChipSheet?.(drawer);drawer.hidden=true;
    for(const [key,label] of REFINE_CATS){
     const b=button('',()=>{
      if(batch())return;
      const wasOpen=Boolean(activeDrawer);
      if(activeDrawer&&activeDrawer.key===key){closeRefineDrawer();return;}
      closeRefineDrawer();
      if(detail)closeDetail(false,false);
      const moved=[];
      const cleanups=[];
      const record=n=>{if(n&&n.isConnected){moved.push({n,p:n.parentNode,next:n.nextSibling});return true;}return false;};
      const take=n=>{if(record(n))drawer.append(n);};
      drawer.replaceChildren();
      drawer.dataset.refineDrawer=key;

      if(key==='appearance'){
       take($('wrap-body'));
       const hf=$('helpless-fold');
       if(hf){
        const rc=mountHelplessBlock(2);if(rc)cleanups.push(rc);
        hf.open=false;
        const hfSum=hf.querySelector(':scope > summary > span:first-child');
        const oldHfSum=hfSum?hfSum.textContent:'';
        if(hfSum){hfSum.textContent='여캐 피부 흔적 · 자국 (6종)';cleanups.push(()=>{hfSum.textContent=oldHfSum;});}
        take(hf);
       }
       const mcf=$('male-custom-fold');
       if(mcf){
        const oldMcfOpen=mcf.open;
        mcf.open=true;
        cleanups.push(()=>{mcf.open=oldMcfOpen;});
        const mdf=$('male-detail-fold');
        if(mdf){const oldMdf=mdf.open;mdf.open=false;cleanups.push(()=>{mdf.open=oldMdf;});}
        const maleLbl=makeFlowSecLabel('상대 남캐 종류','flow-male-custom-tip','(인간 · 고블린 · 체격/크기는 아래 접힘에서 선택)');
        const mNotice=$('male-custom-notice');
        if(mNotice)mcf.insertBefore(maleLbl,mNotice);else mcf.append(maleLbl);
        cleanups.push(()=>maleLbl.remove());
        take(mcf);
       }
      }else if(key==='cloth'){
       const cdf=$('cloth-detail-fold'), oldCdfOpen=cdf?.open;
       if(cdf){cdf.open=true;cleanups.push(()=>{cdf.open=oldCdfOpen;});}
       const cof=$('common-outfit-fold'), oldCofOpen=cof?.open;
       if(cof){
        cof.open=false;cleanups.push(()=>{cof.open=oldCofOpen;});
        const cofSub=cof.querySelector(':scope > p.sub-label');
        if(cofSub){cofSub.setAttribute('data-d3-inactive','');cleanups.push(()=>cofSub.removeAttribute('data-d3-inactive'));}
       }
       const oaf=$('outfit-addon-fold');
       if(oaf){const oldOaf=oaf.open;oaf.open=false;cleanups.push(()=>{oaf.open=oldOaf;});}
       take($('wrap-cloth-state'));
       take($('wrap-common-outfit'));
       take($('wrap-outfit-addon'));
       }
       if(key==='appearance'||key==='cloth'||key==='expr'||key==='action'||key==='camFx'||key==='light'||key==='env'||key==='fx'){
        const api401=window.rdMb401Codex;
        if(api401){
         const tagWrap=node('div',null,'mb409-tag-drawer');
         const renderTagDrawer=()=>{
          const presets=api401.getRefineTagCatalog?.(key)||[];
          const customs=api401.listCustomChips().filter(c=>c.cat===key);
          tagWrap.replaceChildren();
          const groups=[];
          const byGroup=new Map();
          for(const item of presets){
           const gk=item.g||'기본';
           if(!byGroup.has(gk)){const arr=[];byGroup.set(gk,arr);groups.push([gk,arr]);}
           byGroup.get(gk).push(item);
          }
          for(const [gk,arr] of groups){
           const sec=node('section',null,'mb412-facet-sec');
           if(groups.length>1||gk!=='기본'){
            sec.append(node('div',null,'mb412-facet-lbl',gk));
           }
           const gGrid=node('div',null,'mb409-refine-custom-grid');
           for(const item of arr){
            const eff=api401.getEffectiveRefineTag?.(item.id)||item;
            const on=api401.isRefineTagActive(item.id);
            const p=button('',()=>{
             if(batch()||busy())return;
             api401.toggleRefineTag(item.id);
             renderTagDrawer();
             syncRefineMeta();
            });
            p.append(node('span',null,'mb333-qpill-txt',eff.label||item.label));
            p.className='mb332-qpill mb409-preset-pill'+(on?' active':'')+(api401.isRefineTagModified(item.id)?' mb401-edited':'');
            p.setAttribute('aria-pressed',String(on));
            api401.bindSpecLongPress?.(p,()=>api401.buildRefineTagSpec(item.id));
            gGrid.append(p);
           }
           sec.append(gGrid);
           tagWrap.append(sec);
          }
          const customSec=node('section',null,'mb412-facet-sec mb412-facet-custom');
          if(customs.length)customSec.append(node('div',null,'mb412-facet-lbl','내 프리셋 · 커스텀 칩'));
          const cGrid=node('div',null,'mb409-refine-custom-grid');
          for(const ch of customs){
           const on=api401.isCustomChipActive(ch.id);
           const p=button('',()=>{
            if(batch()||busy())return;
            api401.toggleCustomChip(ch.id);
            renderTagDrawer();
            syncRefineMeta();
           });
           p.append(node('span',null,'mb333-qpill-txt',ch.name));
           p.className='mb332-qpill mb401-custom-pill'+(on?' active':'');
           p.setAttribute('aria-pressed',String(on));
           api401.bindSpecLongPress?.(p,()=>api401.buildCustomChipSpec(ch.id));
           cGrid.append(p);
          }
          if(key==='light'||key==='env'){
           const gBtn=button(key==='light'?'+ 조명 가이드':'+ 배경 가이드',()=>{
            api401.openPromptGuideModal?.(key,gBtn,()=>{renderTagDrawer();syncRefineMeta();});
           });
           gBtn.className='mb332-qpill mb409-refine-add-chip';
           gBtn.setAttribute('data-mb409-add-cat',key);
           cGrid.append(gBtn);
          }
          {
           const addChip=button('+ 칩 추가',()=>{
            api401.openNewChipModal(addChip,{cat:key},()=>{renderTagDrawer();syncRefineMeta();});
           });
           addChip.className='mb332-qpill mb409-refine-add-chip';
           addChip.setAttribute('data-mb409-add-cat',key);
           cGrid.append(addChip);
          }
          customSec.append(cGrid);
          tagWrap.append(customSec);
         };
         renderTagDrawer();
         drawer.append(tagWrap);
        window._mb409RefreshRefineCustom=()=>{renderTagDrawer();syncRefineMeta();paintStudioPromptPreview();};
        cleanups.push(()=>{
         if(window._mb409RefreshRefineCustom)window._mb409RefreshRefineCustom=null;
         tagWrap.remove();
        });
       }
      }

      const isTagDrawer=(key==='expr'||key==='action'||key==='camFx'||key==='light'||key==='env'||key==='fx');
      if(!moved.length&&!isTagDrawer){drawer.replaceChildren();drawer.hidden=true;return;}
      const conflictHint=node('div',null,'mb315-conflict-hint');conflictHint.hidden=true;
      const CONFLICT_PAIRS=[
       [['long sleeves','long_sleeves'],['sleeveless','bare shoulders','bare_shoulders'],'긴 소매 ↔ 민소매/어깨노출'],
       [['indoors','bedroom','classroom','interior'],['outdoors','sky','beach','forest','street'],'실내 ↔ 야외 배경'],
       [['day','sunlight','blue sky'],['night','moonlight','starry sky','night sky'],'낮 ↔ 밤 조명'],
       [['short hair','very short hair','bob cut'],['very long hair','absurdly long hair'],'단발 ↔ 초장발'],
       [['solo'],['2girls','3girls','multiple girls','2boys','1girl, 1boy'],'솔로 ↔ 다인원'],
       [['open eyes','looking at viewer'],['closed eyes','eyes closed'],'눈 뜸 ↔ 눈 감음'],
       [['standing'],['sitting','lying','on back','on stomach'],'서기 ↔ 앉기/눕기']
      ];
      const syncConflict=()=>{
       const pr=window.rdNai?.previewCurrentPrompt?.();
       const parts=[pr?.pos||'',...(pr?.chars||[]).map(c=>c?.text||'')].filter(Boolean);
       const full=parts.join(', ').toLowerCase();
       if(!full){conflictHint.hidden=true;return;}
       const tags=new Set();
       if(window.rdSceneEngine?.filterNaiAst){
        window.rdSceneEngine.filterNaiAst(full,nd=>{
         const v=String(nd?.norm||nd?.core||nd?.raw||'').trim().replace(/_/g,' ').toLowerCase();
         if(v)tags.add(v);
         return true;
        });
       }else{
        for(const x of full.split(',')){
         const v=x.replace(/^-?\d+(?:\.\d+)?::|::$/g,'').trim().replace(/_/g,' ');
         if(v)tags.add(v);
        }
       }
       const hits=[];
       for(const [a,b,label] of CONFLICT_PAIRS){
        if(a.some(t=>tags.has(t.replace(/_/g,' ')))&&b.some(t=>tags.has(t.replace(/_/g,' ')))){hits.push(label);}
       }
       if(hits.length){conflictHint.textContent='상충 태그 감지: '+hits.join(' · ');conflictHint.hidden=false;}
       else{conflictHint.hidden=true;}
      };
      drawer.prepend(conflictHint);
      const onDrawerMut=()=>queueMicrotask(syncConflict);
      drawer.addEventListener('click',onDrawerMut);drawer.addEventListener('change',onDrawerMut);
      cleanups.push(()=>{drawer.removeEventListener('click',onDrawerMut);drawer.removeEventListener('change',onDrawerMut);conflictHint.remove();});
      drawer.hidden=false;
      syncConflict();
      const d={key,moved,drawer,grid,host:drawer,cleanup:()=>{for(const fn of cleanups)try{fn();}catch(_){}}};
      d.releaseSelects=mountSelects(drawer);
      activeDrawer=d;
      b.setAttribute('aria-pressed','true');
      requestAnimationFrame(()=>{
       if(activeDrawer!==d)return;
       if(refinements.scrollHeight>refinements.clientHeight&&getComputedStyle(refinements).overflowY==='auto'){
        const offset=drawer.getBoundingClientRect().top-refHead.getBoundingClientRect().bottom;
        scrollRefine(refinements,refinements.scrollTop+offset-6);
       }else drawer.scrollIntoView({block:'nearest',behavior:reduced()?'auto':'smooth'});
      });
     });
     b.className='flow-refine-cat';b.dataset.refineKey=key;b.setAttribute('aria-pressed','false');
     const dot=node('span',null,'flow-dot');dot.hidden=!hasActiveSetting(key);
     const catTop=node('span',null,'mb315-cat-top');catTop.append(mb332Svg(key,16),document.createTextNode(label),dot);
     const catSub=node('small',null,'mb315-cat-sub');catSub.hidden=true;
     b.append(catTop,catSub);
     grid.append(b);
    }

    const actions=node('div',null,'flow-refine-actions');

    const markRefineDirty=()=>{};

    const syncRefineMeta=()=>{
     let changed=0;
     for(const b of grid.querySelectorAll('.flow-refine-cat')){
      const k=b.dataset.refineKey;
      const on=hasActiveSetting(k);
      if(on)changed++;
      const dot=b.querySelector('.flow-dot');if(dot)dot.hidden=!on;
      const sub=b.querySelector('.mb315-cat-sub');
      if(sub){sub.textContent='';sub.hidden=true;}
     }
     const cntEl=wrap.querySelector('#mb315-refine-cnt');
     if(cntEl){cntEl.textContent='변경 '+changed+'개';cntEl.hidden=changed===0;}
     const rstEl=wrap.querySelector('#mb315-refine-reset');
     if(rstEl)rstEl.disabled=changed===0;
    };

    const resetRefinementsOnly=()=>{
     if(batch()||busy()||!REFINE_CATS.some(([key])=>hasActiveSetting(key)))return;
     closeRefineDrawer();
     pushUndo();
     window.withUndoSuppressed(()=>{
      const clearGroups=['group-cloth-state','group-common-outfit','group-outfit-addon','group-skin-balance','group-expr-mode','group-gaze','group-female-hand','group-touch-all','group-tough','group-extremity','group-bind','group-helpless','group-place','group-light','group-mood-recipe','group-fluids','group-overlay','group-lens','group-cine-frame'];
      for(const gid of clearGroups){
       const g=$(gid);if(!g)continue;
       for(const c of g.querySelectorAll('.chip.active,button.active')){
        c.click();
        if(c.classList.contains('active')){c.classList.remove('active');c.setAttribute('aria-pressed','false');}
       }
      }
      window.rdMb401Codex?.clearAllRefineTags?.({silent:true});
      const bge=$('bg-enrich-toggle');
      if(bge&&!bge.checked){bge.checked=true;bge.dispatchEvent(new Event('change',{bubbles:true}));}
      const bodyMed=document.querySelector('#group-body .chip[data-val="medium"]');
      if(bodyMed&&!bodyMed.classList.contains('active'))bodyMed.click();
      const maleQuick=getActiveSingle('group-male-quick'),maleBuild=getActiveSingle('group-male-build'),maleSize=getActiveSingle('group-male-size');
      if((maleQuick&&maleQuick!=='default_muscular')||(maleBuild&&maleBuild!=='muscular')){
       const male=hasMalePartner(getActiveSingle('group-count'));
       for(const c of document.querySelectorAll('#group-male-quick .chip'))c.classList.toggle('active',male&&c.dataset.val==='default_muscular');
       for(const c of document.querySelectorAll('#group-male-build .chip'))c.classList.toggle('active',male&&c.dataset.val==='muscular');
      }
      if(maleSize&&maleSize!=='large')clearChips('#group-male-size .chip');
      for(const sid of ['rng-expr','rng-tone','rng-tier','rng-sweat','rng-motion','rng-fluid']){
       const el=$(sid);if(!el)continue;
       const defaultValue=sid==='rng-motion'&&getActiveSingle('group-scene-phase')==='aftersex'?'0':el.defaultValue;
       if(el.value===defaultValue)continue;
       el.value=defaultValue;
       el.dispatchEvent(new Event('input',{bubbles:true}));
       el.dispatchEvent(new Event('change',{bubbles:true}));
      }
      updateAllDynamicFilters();generate();
     });
     queueMicrotask(()=>{syncRefineMeta();paintStudioPromptPreview();markRefineDirty();window.rdToast?.('다듬기 옵션만 초기화했어요','ok');});
    };

    const refinements=node('section',null,'flow-refine-options');
    for(const type of ['input','change','click'])refinements.addEventListener(type,e=>{
     if(e.target.closest?.('#mb314-hotfix-fold')||e.isComposing)return;
     if(e.target.closest?.('.flow-refine-drawer')){markRefineDirty();}
     queueMicrotask(()=>{paintStudioPromptPreview();syncRefineMeta();});
    });

    // The control stays within the panel header, so the closed canvas loses no space.
    const panelSizes=['감상','편집','집중'];
    let panelSize=1;
    function panelControl(){
     let origin=null,swiped=false;
     function setSize(index){
      const panel=control.closest('.flow-refine-options')||mb332Sheet.querySelector('.mb332-qbody');
      const top=panel?.scrollTop||0;
      panelSize=Math.max(0,Math.min(panelSizes.length-1,index));
      view.dataset.panelSize=String(panelSize);
      for(const el of view.querySelectorAll('.mb340-size')){
       el.textContent=panelSizes[panelSize];
       el.setAttribute('aria-label','패널 높이 · '+panelSizes[panelSize]+' 모드. 누르거나 위아래로 끌어 조절');
      }
      if(panel)panel.scrollTop=top;
     }
     const control=button(panelSizes[panelSize],e=>{
      if(!swiped||e.detail===0)setSize((panelSize+1)%panelSizes.length);
      swiped=false;
     });
     control.className='mb340-size';
     control.title='패널 높이 조절 · 감상, 편집, 집중';
     control.setAttribute('aria-label','패널 높이 · '+panelSizes[panelSize]+' 모드. 누르거나 위아래로 끌어 조절');
     control.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      swiped=false;origin=e.clientY;control.setPointerCapture(e.pointerId);
     });
     control.addEventListener('pointerup',e=>{
      if(origin===null||!e.isPrimary)return;
      const dy=origin-e.clientY;origin=null;
      if(Math.abs(dy)>=22){swiped=true;setSize(panelSize+Math.sign(dy));}
     });
     control.addEventListener('pointercancel',()=>{origin=null;swiped=false;});
     return control;
    }
    const refHead=node('div',null,'mb315-refine-head');
    const refHeadLeft=node('div',null,'mb315-refine-head-l');
    const refCnt=node('span','mb315-refine-cnt','mb315-refine-cnt');refCnt.hidden=true;
    const refTitle=node('h2',null,'mb333-ref-title');refTitle.append(mb332Svg('refine',16),document.createTextNode(' 다듬기'));
    refHeadLeft.append(refTitle,refCnt);
    const refReset=button('',resetRefinementsOnly);refReset.id='mb315-refine-reset';refReset.className='mb315-refine-reset';refReset.disabled=true;refReset.append(mb332Svg('reset',14),document.createTextNode('초기화'));
    const refClose=button('✕',()=>{window.rdCloseCanvasRefine?.();});refClose.className='mb332-qclose';refClose.setAttribute('aria-label','다듬기 닫기');
    const refHeadRight=node('div',null,'mb332-qhead-btns');refHeadRight.append(refReset,refClose);
    refHead.append(refHeadLeft,refHeadRight);

    const preview=node('div',null,'mb313-preview-row');
    const previewTitle=node('div');
    previewTitle.append(node('strong',null,null,'프롬프트 미리보기'),node('small','mb313-prompt-preview'));
    const openPrompt=button('전체 보기',()=>{
     const prompt=window.rdNai?.previewCurrentPrompt?.();
     if(!prompt?.pos){window.rdToast?.('먼저 장면을 선택해 주세요');return;}
     const ui=mb313Dialog('프롬프트 미리보기',$('mb313-menu')||openPrompt);if(!ui)return;
     const refineGroups=['group-cloth-state','group-common-outfit','group-outfit-addon','group-expr-mode','group-gaze','group-female-hand','group-tough','group-extremity','group-bind','group-helpless','group-place','group-light','group-fluids','group-overlay','group-lens','group-cine-frame'];
     const hlTokens=new Set();
     for(const gid of refineGroups){
      for(const c of document.querySelectorAll('#'+gid+' .chip.active')){
       const v=(c.dataset.val||'').trim();
       if(v)for(const part of v.split(',')){const tok=part.trim().toLowerCase();if(tok.length>=3)hlTokens.add(tok);}
      }
     }
     const pre=node('pre',null,'mb313-prompt-detail');
     const fullTxt=studioPromptText(prompt);
     if(hlTokens.size){
      const lines=fullTxt.split('\n');
      for(let li=0;li<lines.length;li++){
       if(li>0)pre.append(document.createTextNode('\n'));
       const line=lines[li];
       if(line.startsWith('[')){pre.append(document.createTextNode(line));continue;}
       const segs=line.split(',');
       segs.forEach((seg,si)=>{
        if(si>0)pre.append(document.createTextNode(','));
        const clean=seg.trim().toLowerCase();
        if(hlTokens.has(clean)){const mk=node('mark',null,'mb315-hl',seg);pre.append(mk);}
        else pre.append(document.createTextNode(seg));
       });
      }
      const legend=node('div',null,'mb315-hl-legend','노란 강조 = 다듬기에서 추가된 태그');
      ui.content.append(legend);
     }else{pre.textContent=fullTxt;}
     const copy=button('전체 프롬프트 복사',()=>copyTracked(fullTxt,[]));
     copy.className='mb510-mini-btn';
     ui.content.append(pre,copy);ui.show();
    });
    openPrompt.id='mb313-open-prompt';openPrompt.setAttribute('aria-haspopup','dialog');
    preview.append(previewTitle,openPrompt);
    window.rdShowStudioPrompt=()=>openPrompt.click();

    const hotfixFold=node('details','mb314-hotfix-fold','mb314-hotfix-fold');
    hotfixFold.append(node('summary',null,null,'프롬프트 핫픽스 리포트 작성 · 복사'));
    const hotfixBody=node('div',null,'mb314-hotfix-body');
    const hotfixMeta=node('div','mb314-hotfix-meta','mb314-hotfix-meta');
    const qChipsRow=node('div',null,'mb315-hf-chips');
    const poseChipsWrap=node('div','mb3192-hf-pose-wrap','mb3192-hf-pose-wrap');
    const poseChipsLbl=node('div','mb3192-hf-pose-lbl','mb3192-hf-pose-lbl','체위 맞춤 문제항목');
    const poseChipsRow=node('div','mb3192-hf-pose-chips','mb315-hf-chips');
    poseChipsWrap.append(poseChipsLbl,poseChipsRow);
    const hotfixNote=node('textarea','mb314-hotfix-note','mb314-hotfix-note');
    hotfixNote.rows=2;
    hotfixNote.addEventListener('compositionstart',()=>{hotfixNoteComposing=true;});
    hotfixNote.addEventListener('compositionend',()=>{hotfixNoteComposing=false;syncSymptomChipStates();});
    hotfixNote.addEventListener('blur',()=>{hotfixNoteComposing=false;});
    hotfixNote.placeholder='안 되는 점·증상 메모 (예: 3번째 인물이 남, 여캐가 너무 멀음, 각도가 수평으로 나옴)';
    const selectedSymptoms=new Set();
    let symptomSuffix='';
    const syncSymptomChipStates=()=>{
     // A manually changed suffix becomes user text; never remove or normalize it.
     if(symptomSuffix&&!hotfixNote.value.endsWith(symptomSuffix)){
      symptomSuffix='';selectedSymptoms.clear();
     }
     for(const el of [...qChipsRow.querySelectorAll('.mb315-hf-chip'),...poseChipsRow.querySelectorAll('.mb315-hf-chip')]){
      const on=selectedSymptoms.has(el.dataset.sym||'');
      el.dataset.active=on?'true':'false';
      el.setAttribute('aria-pressed',on?'true':'false');
     }
    };
    const toggleSymptomChip=(sym)=>{
     syncSymptomChipStates();
     const note=hotfixNote.value;
     const freeText=symptomSuffix?note.slice(0,-symptomSuffix.length):note;
     if(selectedSymptoms.has(sym))selectedSymptoms.delete(sym);else selectedSymptoms.add(sym);
     const separator=!freeText||/[,]\s+$/.test(freeText)?'':freeText.endsWith(',')?' ':', ';
     symptomSuffix=selectedSymptoms.size?separator+[...selectedSymptoms].join(', '):'';
     hotfixNote.value=freeText+symptomSuffix;
     syncSymptomChipStates();
     hotfixNote.focus();
    };
    const makeSymptomChip=(sym)=>{
     const qb=button(sym,()=>toggleSymptomChip(sym));
     qb.className='mb315-hf-chip';
     qb.dataset.sym=sym;
     qb.setAttribute('aria-pressed','false');
     return qb;
    };
    hotfixNote.addEventListener('input',ev=>{if(!ev.isComposing&&!hotfixNoteComposing)syncSymptomChipStates();});
    for(const sym of QUICK_SYMPTOMS)qChipsRow.append(makeSymptomChip(sym));
    const renderPoseHotfixChips=()=>{
     const cntVal=getActiveSingle('group-count')||'1:1';
     const poseId=getActiveSingle('group-pose-preset')||'';
     const phaseVal=getActiveSingle('group-scene-phase')||'active';
     const poseLbl=chipKo('group-pose-preset')||'';
     const items=getPoseHotfixSymptoms(cntVal,poseId,phaseVal);
     poseChipsLbl.textContent=poseLbl?('체위 맞춤 문제항목 · '+poseLbl):'체위 맞춤 문제항목';
     poseChipsRow.replaceChildren(...items.map(makeSymptomChip));
     syncSymptomChipStates();
    };
    const ucRow=node('div',null,'mb315-hf-opts');
    const ucToggle=button('UC 포함 OFF',()=>{
     const on=ucToggle.getAttribute('aria-pressed')!=='true';
     ucToggle.setAttribute('aria-pressed',String(on));
     ucToggle.textContent=on?'UC 포함 ON':'UC 포함 OFF';
    });
    ucToggle.id='mb315-hf-uc';ucToggle.className='mb315-hf-uc';ucToggle.setAttribute('aria-pressed','false');
    const clearNoteBtn=button('메모 비우기',()=>{hotfixNote.value='';syncSymptomChipStates();hotfixNote.focus();});
    clearNoteBtn.id='mb315-hf-clear';clearNoteBtn.className='mb315-hf-clear';
    ucRow.append(ucToggle,clearNoteBtn);

    const recentHfRow=node('div','mb315-hf-recent','mb315-hf-recent');recentHfRow.hidden=true;
    const recentHfList=[];
    const copyPayload=(txt,btnEl,defaultLbl)=>{
     const doneCopy=()=>{
      if(btnEl){btnEl.textContent='복사 완료!';setTimeout(()=>{btnEl.textContent=defaultLbl;},1500);}
      window.rdToast?.('핫픽스 리포트가 복사됐어요','ok');
     };
     const fallbackCopy=()=>{const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){}ta.remove();if(ok)doneCopy();else window.rdToast?.('복사에 실패했어요','warn');};
     if(window.AndroidBridge?.copyText){try{window.AndroidBridge.copyText(txt);doneCopy();}catch(_){fallbackCopy();}}
     else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(txt).then(doneCopy,fallbackCopy);}
     else{fallbackCopy();}
     window.__LAST_HOTFIX_COPY=txt;
    };
    const renderRecentHf=()=>{
     recentHfRow.replaceChildren();
     if(!recentHfList.length){recentHfRow.hidden=true;return;}
     recentHfRow.hidden=false;
     recentHfRow.append(node('span',null,'mb315-hf-rec-lbl','최근 복사:'));
     recentHfList.forEach((item,idx)=>{
      const rb=button('#'+(idx+1)+' '+item.tag,()=>copyPayload(item.payload,rb,'#'+(idx+1)+' '+item.tag));
      rb.className='mb315-hf-rec-btn';
      recentHfRow.append(rb);
     });
    };

    const buildHotfixMeta=()=>{
     const cnt=selection('group-count')||'미선택';
     const poseId=getActiveSingle('group-pose-preset')||'미선택';
     const poseLbl=chipKo('group-pose-preset')||'미선택';
     const shotId=getActiveSingle('group-shot')||'미선택';
     const shotLbl=appliedShotSummary()||'미선택';
     const szInfo=window.rdNai?.getAutoSizeInfo?.();
     const sizeTxt=szInfo?((szInfo.auto?'자동':'수동')+' · '+szInfo.label+' ('+szInfo.size+')'):'미확인';
     const curRec=window.rdNai?.getCurRec?.();
     const seedVal=curRec?.meta?.seed??($('rd-nai-seed')?.value||'랜덤');
     const paramLine=window.rdNai?.getStudioSummaryLine?.()||'';
     const refParts=[];
     for(const [rk,rl] of REFINE_CATS){
      if(!grid.querySelector('.flow-refine-cat[data-refine-key="'+rk+'"] .flow-dot')?.hidden){
       const tagSum=window.rdMb401Codex?.getRefineTagSummary?.(rk)||'';
       const def=detailMap.get(rk)?.def;
       refParts.push(rl+': '+(tagSum||(def?currentSummary(def):'변경됨')));
      }
     }
     const refTxt=refParts.length?refParts.join(' / '):'기본값(변경 없음)';
     return {cnt,poseId,poseLbl,shotId,shotLbl,sizeTxt,seedVal,paramLine,refTxt};
    };
    const buildHotfixDiagnostics=(pr)=>{
     const hints=[];
     try{
      const cntVal=getActiveSingle('group-count')||'';
      const poseObj=getCurrentPoseObj(),shotObj=getCurrentShot();
      const sp=resolveSpatialCoords(cntVal,poseObj,shotObj,getActiveSingle('group-cine-frame'));
      hints.push('좌표: '+(sp.mode==='grid'?('5×5 그리드 ['+sp.coords.join(',')+']'):'AI 선택'));
      if(pr?.pos){
       const bud=computeWeightBudget(pr.pos);
       hints.push('메인 ~'+bud.estTokens+'토큰 · 가중치 '+bud.boostedBlocks+'개(초과 +'+bud.excessWeight+')');
       const lim=typeof getModelTokenLimit==='function'?getModelTokenLimit().limit:1024;
       if(bud.estTokens>=Math.round(lim*0.85))hints.push('주의: 메인 토큰 과다(체위 태그 희석 가능)');
      }
      if(pr?.chars?.length)hints.push('캐릭터 슬롯 '+pr.chars.length+'개');
     }catch(_){}
     return hints.join(' / ');
    };
    const paintHotfixMeta=()=>{
     const m=buildHotfixMeta();
     hotfixMeta.textContent=`체위: [${m.cnt}] ${m.poseLbl} (${m.poseId}) · 샷: ${m.shotLbl} (${m.shotId}) · 크기: ${m.sizeTxt} · 시드: ${m.seedVal} · 다듬기: ${m.refTxt}`;
     renderPoseHotfixChips();
    };
    const buildHotfixPayload=(m,stored=false,opts=null)=>{
     const rawNote=opts&&typeof opts.note==='string'?opts.note:hotfixNote.value;
     const note=rawNote.trim()||'(메모 미입력)';
     const pr=stored?window.rdNai?.readPrompt?.(true,true):window.rdNai?.previewCurrentPrompt?.();
     const includeUc=opts&&typeof opts.includeUc==='boolean'?opts.includeUc:(ucToggle.getAttribute('aria-pressed')==='true');
     if(stored&&!pr?.pos?.trim())return '';
     const diagLine=buildHotfixDiagnostics(pr);
     const passLine=opts?.passContrast?`- 같은 체위 통과 샷(대조): ${opts.passContrast}`:'';
     const checkQuestions='원하는 구도(정면사선/측면/후방사선/위사선/아래사선)? · 인원 수/위치 맞았는지? · 의상/표정 의도대로 나왔는지?';
     return [
      '[NAI 빌더 프롬프트 핫픽스 리포트]',
      `- 인원/체위: [${m.cnt}] ${m.poseLbl} (${m.poseId})`,
      `- 샷: ${m.shotLbl} (${m.shotId})`,
      passLine,
      stored?`- 참고 크기: ${m.sizeTxt}`:`- 크기/시드: ${m.sizeTxt} · 시드 ${m.seedVal}`,
      m.paramLine?`- 설정: ${m.paramLine}`:'',
      `- 다듬기: ${m.refTxt}`,
      diagLine?`- 자동 진단(예상 원인): ${diagLine}`:'',
      `- 증상/안 되는 점: ${note}`,
      `- 확인 질문(체크용): ${checkQuestions}`,
      pr?.pos?`- 현재 프롬프트: ${pr.pos}`:'',
      ...(pr?.chars||[]).flatMap((ch,i)=>[
       ch.text?`- 캐릭터 ${i+1}: ${ch.text}`:'',
       includeUc&&ch.uc?`- 캐릭터 ${i+1} UC: ${ch.uc}`:''
      ]),
      (includeUc&&pr?.neg)?`- 네거티브(UC): ${pr.neg}`:''
     ].filter(Boolean).join('\n');
    };
    const hotfixCopy=button('핫픽스 리포트 한 번에 복사',()=>{
     const m=buildHotfixMeta(),payload=buildHotfixPayload(m);
     copyPayload(payload,hotfixCopy,'핫픽스 리포트 한 번에 복사');
     recentHfList.unshift({tag:(m.poseLbl||'장면').slice(0,8),payload});
     if(recentHfList.length>3)recentHfList.pop();
     renderRecentHf();
    });
    hotfixCopy.className='mb314-hotfix-copy';hotfixCopy.id='mb314-hotfix-copy';
    const reportActions=node('div',null,'mb324-report-actions');
    const saveReport=button('보관함에 담기',()=>{
     const m=buildHotfixMeta();
     if(m.poseId==='미선택'||m.shotId==='미선택'){window.rdToast?.('체위와 샷을 먼저 선택해 주세요','warn');return;}
     try{
      const text=buildHotfixPayload(m,true);
      if(!text){window.rdToast?.('저장할 빌더 프롬프트가 없어요','warn');return;}
      const added=addPoseReport({pose:m.poseId,label:m.poseLbl,shot:m.shotLbl,text});
      paintReportCount();
      window.rdToast?.(added?'체위 프롬프트 리포트를 저장했어요':'이미 보관한 리포트예요','ok');
     }catch(err){window.rdToast?.(err.message||'리포트를 저장하지 못했어요','warn');}
    });
    const showReports=button('리포트 보관함',()=>openPoseReports(showReports,paintReportCount));
    saveReport.id='mb324-report-save';showReports.id='mb324-report-open';
    function paintReportCount(){
     try{showReports.textContent='리포트 보관함 ('+readPoseReports().length+')';}
     catch(_){showReports.textContent='리포트 보관함';}
    }
    paintReportCount();
    reportActions.append(saveReport,showReports);
    hotfixBody.append(hotfixMeta,qChipsRow,poseChipsWrap,hotfixNote,ucRow,hotfixCopy,reportActions,recentHfRow);renderPoseHotfixChips();
    hotfixFold.append(hotfixBody);
    hotfixFold.addEventListener('toggle',()=>{if(hotfixFold.open){paintHotfixMeta();paintReportCount();}});

    // v3.32.1: Canvas-First 5-Tool Dock (Monochrome SVG) + Smart Quick Sheet + Empty Viewfinder
    const mb332DockWrap=ep(node('div','mb332-dock-wrap','mb332-dock-wrap'));
    const mb332Dock=node('div','mb332-canvas-dock','mb332-canvas-dock');
    mb332Dock.setAttribute('role','toolbar');
    mb332Dock.setAttribute('aria-label','캔버스 빠른 조절 도구');
    const mb332Sheet=node('section','mb332-quick-sheet','mb332-quick-sheet');window.rdWatchChipSheet?.(mb332Sheet);
    {
     let swX=0,swY=0,swT=0,swOk=false,swLock='',swDx=0,swArmed=false,swAnim=false;
     const SWIPE_SKIP='.mb551-subcat-bar,.mb550-recent-row,.mb332-qrecent,.mb530-cast-bar,.mb565-recent-rail,.mb540-target-bar,.mb572-tab-strip,input,textarea,select,[contenteditable]';
     const ensurePeek=()=>{
      let p=document.getElementById('mb571-swipe-peek');
      if(!p){p=ep(node('div','mb571-swipe-peek','mb571-swipe-peek'));p.hidden=true;document.body.append(p);}
      return p;
     };
     const hidePeek=()=>{const p=document.getElementById('mb571-swipe-peek');if(p){p.hidden=true;p.classList.remove('armed','left','right');}};
     const resetSheetTransform=(animate)=>{
      mb332Sheet.style.transition=animate?'transform 220ms cubic-bezier(0.22,1.04,0.36,1), opacity 180ms ease-out':'';
      mb332Sheet.style.transform='';
      mb332Sheet.style.opacity='';
      if(animate)setTimeout(()=>{if(!swOk&&!swAnim){mb332Sheet.style.transition='';mb332Sheet.style.willChange='';}},240);
      else mb332Sheet.style.willChange='';
     };
     const animateCommit=(nextIdx,dirLeft)=>{
      swAnim=true;hidePeek();
      try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
      mb332Sheet.style.transition='';mb332Sheet.style.transform='';mb332Sheet.style.opacity='';mb332Sheet.style.willChange='';
      mb332ActiveTool=mb332Tools[nextIdx].id;
      mb332RenderQuickSheet({keepScroll:false,slideDir:dirLeft?'left':'right'});
      mb332SyncDockLabels();
      setTimeout(()=>{swAnim=false;},210);
     };
     const hasHorizontalScrollParent=el=>{
      let cur=el;
      while(cur&&cur!==mb332Sheet&&cur!==document.body){
       if(cur.scrollWidth>cur.clientWidth+4){
        const ox=getComputedStyle(cur).overflowX;
        if(ox==='auto'||ox==='scroll')return true;
       }
       cur=cur.parentElement;
      }
      return false;
     };
     const swipeThreshold=()=>Math.max(64,Math.round((mb332Sheet.clientWidth||360)*0.18));
     mb332Sheet.addEventListener('touchstart',e=>{
      swOk=false;swLock='';swDx=0;swArmed=false;
      if(swAnim||!mb332ActiveTool||e.touches.length!==1)return;
      if(mb332ActiveTool==='char'&&(window.rdMb401Codex?.getCastSlots?.().length||0)>=2&&e.target?.closest?.('.mb332-qbody'))return;
      const t=e.touches[0];
      if(t.clientX<32||t.clientX>(window.innerWidth-32))return;
      if(e.target&&e.target.closest&&e.target.closest(SWIPE_SKIP))return;
      if(hasHorizontalScrollParent(e.target))return;
      swX=t.clientX;swY=t.clientY;swT=Date.now();swOk=true;
     },{passive:true});
     mb332Sheet.addEventListener('touchmove',e=>{
      if(!swOk||!mb332ActiveTool||e.touches.length!==1)return;
      const t=e.touches[0],dx=t.clientX-swX,dy=t.clientY-swY;
      if(!swLock){
       if(Math.hypot(dx,dy)<14)return;
       if(Math.abs(dx)>Math.abs(dy)*1.8){swLock='x';mb332Sheet.style.willChange='transform, opacity';mb332Sheet.style.transition='none';}
       else{swLock='y';swOk=false;return;}
      }
      if(swLock!=='x')return;
      if(e.cancelable)e.preventDefault();
      if(Math.abs(dy)>55&&Math.abs(dx)<Math.abs(dy)*1.6){
       swOk=false;swLock='y';swDx=0;swArmed=false;hidePeek();resetSheetTransform(true);return;
      }
      const curIdx=mb332Tools.findIndex(x=>x.id===mb332ActiveTool);
      if(curIdx<0)return;
      const targetIdx=dx<0?curIdx+1:curIdx-1;
      const hasTarget=targetIdx>=0&&targetIdx<mb332Tools.length;
      const effDx=hasTarget?Math.max(-160,Math.min(160,dx)):Math.max(-44,Math.min(44,dx*0.22));
      swDx=dx;
      const sc=(1-Math.min(Math.abs(effDx)/2800,0.022)).toFixed(4);mb332Sheet.style.transform='translate3d('+effDx.toFixed(1)+'px,0,0) scale('+sc+')';
      mb332Sheet.style.opacity=String(Math.max(0.80,1-Math.abs(effDx)/600));
      const thr=swipeThreshold();
      const peek=ensurePeek();
      if(hasTarget&&Math.abs(dx)>=28){
       const tgt=mb332Tools[targetIdx];
       const nowArmed=Math.abs(dx)>=thr;
       peek.textContent=dx<0?(tgt.label+' →'):('← '+tgt.label);
       peek.className='mb571-swipe-peek '+(dx<0?'right':'left')+(nowArmed?' armed':'');
       peek.hidden=false;
       if(nowArmed&&!swArmed){try{window.rdHaptic?.('tap');window.AndroidBridge?.hapticKind?.('tap','weak');}catch(_){}}
       swArmed=nowArmed;
      }else{
       peek.hidden=true;swArmed=false;
      }
     },{passive:false});
     mb332Sheet.addEventListener('touchcancel',()=>{
      if(swLock==='x'){resetSheetTransform(true);}
      swOk=false;swLock='';swDx=0;swArmed=false;hidePeek();
     },{passive:true});
     mb332Sheet.addEventListener('touchend',e=>{
      const wasX=swLock==='x';
      if(!swOk||!mb332ActiveTool||!e.changedTouches.length||!wasX){
       if(wasX)resetSheetTransform(true);
       swOk=false;swLock='';swDx=0;swArmed=false;hidePeek();return;
      }
      swOk=false;swLock='';
      const t=e.changedTouches[0],dx=t.clientX-swX,dy=t.clientY-swY,dt=Math.max(1,Date.now()-swT);
      const curIdx=mb332Tools.findIndex(x=>x.id===mb332ActiveTool);
      const nextIdx=dx<0?curIdx+1:curIdx-1;
      const canSwitch=curIdx>=0&&nextIdx>=0&&nextIdx<mb332Tools.length;
      const thr=swipeThreshold();
      const vx=Math.abs(dx)/dt;
      const shouldCommit=canSwitch&&Math.abs(dy)<=55&&Math.abs(dx)>Math.abs(dy)*1.7&&(Math.abs(dx)>=thr||(Math.abs(dx)>=40&&vx>=0.45));
      if(shouldCommit){animateCommit(nextIdx,dx<0);}
      else{hidePeek();resetSheetTransform(true);}
      swDx=0;swArmed=false;
     },{passive:true});
    }
    mb332Sheet.hidden=true;
    mb332Sheet.setAttribute('aria-label','빠른 선택 시트');
    let mb332ActiveTool='',mb563ManagingChars=false;
     let mb332CharGame='all',mb332CharQuery='',charAlphabetical=false,charWatcher=null;
    const MB332_RECENT_CHARS_KEY='mb332_recent_chars_v1';
    const MB332_CHO=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
    function mb332Chosung(str){
     let out='';
     for(const ch of String(str||'')){
      const code=ch.charCodeAt(0);
      if(code>=0xAC00&&code<=0xD7A3)out+=MB332_CHO[Math.floor((code-0xAC00)/588)];
      else out+=ch.toLowerCase();
     }
     return out;
    }
    function mb332ReadRecentChars(){
     try{const a=JSON.parse(localStorage.getItem(MB332_RECENT_CHARS_KEY)||'[]');return Array.isArray(a)?a.slice(0,5):[];}catch(_){return [];}
    }
    function mb332PushRecentChar(val){
     if(!val)return;
     const next=[val,...mb332ReadRecentChars().filter(x=>x!==val)].slice(0,5);
     try{localStorage.setItem(MB332_RECENT_CHARS_KEY,JSON.stringify(next));}catch(_){}
    }
    function mb332Svg(id,sz=18){
     const NS='http://www.w3.org/2000/svg';
     const svg=document.createElementNS(NS,'svg');
     svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width',String(sz));svg.setAttribute('height',String(sz));
     svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');
     svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
     const add=(tag,attrs)=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));svg.append(el);};
     if(id==='style'){
      add('path',{d:'M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a1.5 1.5 0 0 1 0-3h3.5A4.5 4.5 0 0 0 12 3Z'});
      add('circle',{cx:7.5,cy:10.5,r:.9,fill:'currentColor',stroke:'none'});
      add('circle',{cx:10.5,cy:7.5,r:.9,fill:'currentColor',stroke:'none'});
      add('circle',{cx:14.5,cy:8,r:.9,fill:'currentColor',stroke:'none'});
     }else if(id==='char'){
      add('circle',{cx:12,cy:8,r:3.8});
      add('path',{d:'M5 20v-1.5a7 7 0 0 1 14 0V20'});
     }else if(id==='pose'){
      add('circle',{cx:12,cy:5,r:2});
      add('path',{d:'M6 10l6 2 6-2M12 12v4l-4 5M12 16l4 5'});
     }else if(id==='shot'){
      add('path',{d:'M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3'});
      add('circle',{cx:12,cy:12,r:3.2});
     }else if(id==='appearance'){
      add('circle',{cx:12,cy:8,r:3.8});
      add('path',{d:'M5 20v-1.5a7 7 0 0 1 14 0V20'});
     }else if(id==='cloth'){
      add('path',{d:'M8 4l4 2.5L16 4l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3z'});
     }else if(id==='undress'){
      add('path',{d:'M8 4l4 2.5L16 4l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3z'});
      add('path',{d:'M4 20L20 4'});
     }else if(id==='uc'){
      add('circle',{cx:12,cy:12,r:9});
      add('path',{d:'M5.6 5.6l12.8 12.8'});
     }else if(id==='expr'){
      add('circle',{cx:12,cy:12,r:9});
      add('path',{d:'M9 10h.01M15 10h.01'});
      add('path',{d:'M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2'});
     }else if(id==='action'){
      add('circle',{cx:13,cy:4,r:1.6});
      add('path',{d:'M13 6v5l4 2M6 15l4-3 3 3-3 5'});
     }else if(id==='camFx'){
      add('path',{d:'M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z'});
      add('circle',{cx:12,cy:12.5,r:3.2});
     }else if(id==='light'){
      add('circle',{cx:12,cy:12,r:4});
      add('path',{d:'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'});
     }else if(id==='env'){
      add('path',{d:'M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z'});
      add('circle',{cx:12,cy:11,r:2.2});
     }else if(id==='fx'){
      add('path',{d:'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z'});
      add('path',{d:'M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z'});
     }else if(id==='hand'){
      add('path',{d:'M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10V5a2 2 0 0 0-4 0v9a6 6 0 0 0 12 0v-3'});
     }else if(id==='leg'){
      add('path',{d:'M9 3v7l-2 11M15 3v7l2 11M9 10h6'});
     }else if(id==='all'){
      add('circle',{cx:11,cy:11,r:7});
      add('path',{d:'M21 21l-4.35-4.35'});
     }else if(id==='preset'){
      add('path',{d:'M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z'});
      add('path',{d:'M9 9h6M9 12.5h4'});
     }else if(id==='reset'){
      add('path',{d:'M3 12a9 9 0 1 0 3-6.7L3 8'});
      add('path',{d:'M3 3v5h5'});
     }else{
      add('path',{d:'M4 7h16M4 12h16M4 17h16'});
      add('circle',{cx:9,cy:7,r:2,fill:'var(--mb332-chip,#181A22)'});
      add('circle',{cx:15,cy:12,r:2,fill:'var(--mb332-chip,#181A22)'});
      add('circle',{cx:10,cy:17,r:2,fill:'var(--mb332-chip,#181A22)'});
     }
     return svg;
    }
    const MB590_LEGACY_TAB_MAP={mood:'light',undress:'cloth'};
    let mb590PendingSubTab='';
    const MB515_CLOTH_SUB_KEY='mb515_cloth_sub_v1';
    let mb513ClothSubMode=(()=>{try{const v=localStorage.getItem(MB515_CLOTH_SUB_KEY);return ['all','cloth','undress'].includes(v)?v:'all';}catch(_){return 'all';}})();
    const mb515TabScroll=new Map();
    const mb332Tools=[
     {id:'style',label:'화풍',detailKey:''},
     {id:'char',label:'캐릭터',detailKey:''},
     {id:'cloth',label:'의상·노출',detailKey:''},
     {id:'pose',label:'체위',detailKey:''},
     {id:'action',label:'동작',detailKey:''},
     {id:'expr',label:'표정·시선',detailKey:''},
     {id:'shot',label:'샷·구도',detailKey:''},
     {id:'env',label:'배경',detailKey:''},
     {id:'light',label:'조명·분위기',detailKey:''},
     {id:'fx',label:'체액·효과',detailKey:''},
     {id:'uc',label:'제외 (UC)',detailKey:''},
     {id:'preset',label:'프리셋',detailKey:''}
    ];
    const mb332ToolBtns=new Map();
    const MB332_POSE_SHORT={'1v1-missionary':'정상위','1v1-doggy':'후배위','1v1-cowgirl':'기승위','1v1-standing-sex':'서서 뒤로','1v1-lotus':'연꽃 자세'};
    function mb332ActiveChipLabel(gid,fallback){
     const c=document.querySelector('#'+gid+' .chip.active:not(.hidden):not([hidden])');
     if(!c)return fallback;
     const ko=c.querySelector('.ko')?.textContent?.trim();
     const raw=(ko||c.textContent||'').trim().split('\n')[0].trim();
     return raw.length>7?raw.slice(0,7)+'…':(raw||fallback);
    }
    function mb332StateSummary(){
     const api401=window.rdMb401Codex;
     const tabTagCnt=id=>api401?.tabCount?.(id)||0;
     const castSlotsNow=api401?.getCastSlots?.()||[];
     const slotPresetIds=new Set(castSlotsNow.flatMap(s=>s.presetIds||[]));
     const activePresets=(api401?.listCustomChips?.()||[]).filter(c=>slotPresetIds.has(c.id)||api401.isCustomChipActive?.(c.id));
     const tabCustomCnt=id=>activePresets.filter(c=>(c.sourceTab||c.cat)===id).length;
     const styleHas=Boolean(document.querySelector('#group-style .chip.active:not(.hidden):not([hidden])'));
     const styleSub=mb332ActiveChipLabel('group-style','기본');
     const isDefaultPartnerSlot=s=>{
      if(!s||s.role!=='partner')return false;
      if((s.partnerKind||'male')!=='male')return false;
      if(s.charId||(s.presetIds&&s.presetIds.length)||(s.targets?.char?.length))return false;
      const tags=Array.isArray(s.tags)?s.tags:[];
      if(tags.length===0)return true;
      return tags.length===2&&tags.every(t=>(t.tag==='boy'||t.tag==='faceless male')&&Number(t.weight??1)===1&&!t.rolePrefix);
     };
     const isEmptyFemaleSlot=s=>Boolean(s&&s.role==='female'&&!s.charId&&!(s.presetIds&&s.presetIds.length)&&!(s.targets?.char?.length)&&!(s.tags&&s.tags.length));
     const isDefaultCastLayout=(castSlotsNow.length===1&&isEmptyFemaleSlot(castSlotsNow[0]))||(castSlotsNow.length===2&&isEmptyFemaleSlot(castSlotsNow[0])&&isDefaultPartnerSlot(castSlotsNow[1]));
     const slotHasUserEdit=s=>Boolean(s.charId||(s.presetIds&&s.presetIds.length)||(s.targets?.char?.length)||(!isDefaultPartnerSlot(s)&&s.tags&&s.tags.length));
     const charHas=castSlotsNow.some(slotHasUserEdit)||(castSlotsNow.length>0&&!isDefaultCastLayout)||tabTagCnt('char')>0||tabCustomCnt('char')>0||Boolean(document.querySelector('#group-char .chip.active:not(.hidden):not([hidden])'));
     const charRaw=api401?.getCastSummary?.()||mb332ActiveChipLabel('group-char','선택');
     const charSub=tabTagCnt('char')?charRaw+' · '+tabTagCnt('char'):charRaw.length>8?charRaw.slice(0,8)+'…':charRaw;
     const poseObj=getCurrentPoseObj();
     const poseLive=tabTagCnt('pose')+tabCustomCnt('pose');
     const poseHas=Boolean(poseObj)||poseLive>0;
     const poseOvLbl=poseObj&&!poseObj.customPose&&typeof window.rdReadPromptOverrides==='function'?(window.rdReadPromptOverrides()?.poses?.[poseObj.id]?.label||'').trim():'';
     const poseRaw=poseObj?(poseOvLbl||MB332_POSE_SHORT[poseObj.id]||poseObj.label.split(' (')[0].trim()):(poseLive?('태그 '+poseLive):'선택');
     const poseSub=poseRaw.length>7?poseRaw.slice(0,7)+'…':poseRaw;
     const shotObj=getCurrentShot();
     const shotLive=tabTagCnt('shot')+tabCustomCnt('shot');
     const shotHas=Boolean(shotObj)||shotLive>0;
     const shotChipLbl=mb332ActiveChipLabel('group-shot','');
     const shotRaw=shotChipLbl||(shotObj?shortShotLabel(shotObj.label):(shotLive?('태그 '+shotLive):'선택'));
     const shotSub=shotRaw.length>7?shotRaw.slice(0,7)+'…':shotRaw;
     const sumTab=(id,fallback)=>{
      const n=tabTagCnt(id)+tabCustomCnt(id);
      return {has:n>0,sub:n>0?(n+'개'):fallback};
     };
     const sumTabs=(ids,fallback)=>{
      const n=ids.reduce((a,id)=>a+tabTagCnt(id)+tabCustomCnt(id),0);
      return {has:n>0,sub:n>0?(n+'개'):fallback};
     };
     const clothS=sumTabs(['cloth','undress'],'검색');
     const exprS=sumTab('expr','검색');
     const actionS=sumTab('action','검색');
     const fxS=sumTab('fx','검색');
     const envS=sumTab('env','검색');
     const lightS=sumTab('light','검색');
     const ucS=sumTab('uc','검색');
     const presetCnt=api401?.getScenePresetCount?.()||0;
     const presetS={has:presetCnt>0,sub:presetCnt>0?(presetCnt+'개'):'저장'};
     return {
      labels:{style:styleSub,char:charSub,pose:poseSub,shot:shotSub,cloth:clothS.sub,expr:exprS.sub,action:actionS.sub,fx:fxS.sub,env:envS.sub,light:lightS.sub,uc:ucS.sub,preset:presetS.sub},
      filled:{style:styleHas,char:charHas,pose:poseHas,shot:shotHas,cloth:clothS.has,expr:exprS.has,action:actionS.has,fx:fxS.has,env:envS.has,light:lightS.has,uc:ucS.has,preset:presetS.has}
     };
    }
    function mb332PaintEmptyStage(){
     const st=$('rd-nai-stage');
     if(!st)return;
     let emp=$('mb332-stage-empty');
     if(!emp){
      emp=ep(node('div','mb332-stage-empty','mb332-stage-empty'));
      const vf=node('div',null,'mb332-vf');
      vf.append(node('span','mb332-vf-ratio','mb332-vf-ratio','자동 · 정사각'),node('p','mb333-vf-summary','mb333-vf-summary',''),node('small',null,'mb332-vf-hint','도구에서 바로 조절 후 생성하세요'));
      emp.append(vf);
      st.append(emp);
     }
     const ratioEl=$('mb332-vf-ratio');
     const szTxt=($('mb315-size-badge')?.textContent||'').trim();
     if(ratioEl&&szTxt)ratioEl.textContent=szTxt;
     const sumEl=$('mb333-vf-summary');
     if(sumEl){
      const s=mb332StateSummary();
      const parts=[s.filled.style?s.labels.style:'',s.filled.char?s.labels.char:'',s.filled.pose?s.labels.pose:'',s.filled.shot?s.labels.shot:''].filter(Boolean);
      sumEl.textContent=parts.length?parts.join(' · '):'새 장면 준비됨';
     }
    }
    function mb332SyncDockLabels(){
     const sum=mb332StateSummary();
     for(const [id,btn] of mb332ToolBtns.entries()){
      const subEl=btn.querySelector('.mb332-dock-sub');
      if(subEl)subEl.textContent=sum.labels[id]||'';
      const active=id==='refine'?!refinements.classList.contains('mb332-refine-collapsed'):mb332ActiveTool===id;
      btn.classList.toggle('active',active);
      btn.setAttribute('aria-pressed',String(active));
      btn.dataset.active=active?'true':'false';
      btn.dataset.filled=sum.filled[id]?'true':'false';
     }
     for(const pill of mb332Sheet.querySelectorAll('.mb572-tab-pill[data-tool]'))pill.classList.toggle('has-val',Boolean(sum.filled[pill.dataset.tool]));
     mb332PaintEmptyStage();
    }
    function mb332CollectChips(gid){
     return [...document.querySelectorAll('#'+gid+' .chip')].filter(c=>
      !c.hidden&&!c.classList.contains('hidden')&&!c.classList.contains('dimmed')&&
      !c.classList.contains('filtered')&&!c.classList.contains('locked')&&
      c.dataset.archived!=='true'&&c.dataset.add!=='1'
     );
    }
    let refineReturnTop=0;
    function scrollRefine(body,top){
     body.scrollTo({top,behavior:(window.rdObReduced?.()||matchMedia('(prefers-reduced-motion: reduce)').matches)?'instant':'smooth'});
    }
    function mb332CloseRefine(){
     if(refinements.classList.contains('mb332-refine-collapsed'))return false;
     window.rdFlowCloseRefineDrawer?.();
     refinements.classList.add('mb332-refine-collapsed');
     const body=refinements.closest('.rd-st-body');
     if(body)scrollRefine(body,refineReturnTop);
     mb332SyncDockLabels();
     return true;
    }
    let mb332FitRaf=0;
    function mb332FitSheetNow(){
     mb332FitRaf=0;
     if(!mb332Sheet.isConnected)return;
     const qbody=mb332Sheet.querySelector('.mb332-qbody');
     if(!qbody)return;
     qbody.style.maxHeight='';
    }
    function mb332FitSheet(){
     if(mb332FitRaf)return;
     mb332FitRaf=requestAnimationFrame(mb332FitSheetNow);
    }
    window.addEventListener('resize',mb332FitSheet,{passive:true});
    window.visualViewport?.addEventListener('resize',mb332FitSheet,{passive:true});
    function mb332AfterSelect(){
     window.rdNai?.updateCost?.();
     window.rdSyncCanvasDock?.();
     window.rdFlowSyncStudioBadges?.();
     window.rdFlowSyncGenTop?.();
     paintStudioPromptPreview();
     window.rdNai?.paintCoordPad?.();
     syncRefineMeta();
     mb332SyncDockLabels();
    }
    function mb332RenderQuickSheet(opts={}){
     charWatcher?.disconnect();charWatcher=null;
     const prevBody=mb332Sheet.querySelector('.mb332-qbody');
     const prevSlotDetail=prevBody?.querySelector('.mb563-slot-detail');
     if(prevBody&&prevBody.dataset.tool)mb515TabScroll.set(prevBody.dataset.tool,prevBody.scrollTop);
     if(mb332ActiveTool!=='char')mb563ManagingChars=false;
     const keepScroll=opts.keepScroll&&prevBody?prevBody.scrollTop:(mb515TabScroll.get(mb332ActiveTool)||0);
     if(MB590_LEGACY_TAB_MAP[mb332ActiveTool]){
      mb590PendingSubTab=mb332ActiveTool==='mood'?'light':mb332ActiveTool;
      mb332ActiveTool=MB590_LEGACY_TAB_MAP[mb332ActiveTool];
     }
     if(!mb332ActiveTool||mb332ActiveTool==='refine'){
      mb332Dock.hidden=false;mb332Dock.style.removeProperty('display');mb332Sheet.hidden=true;mb332Sheet.replaceChildren();
      mb332SyncDockLabels();
      if(opts.highlightTool){
       const tile=mb332Dock.querySelector('[data-tool="'+CSS.escape(String(opts.highlightTool))+'"]');
       if(tile){tile.classList.add('mb572-recent-focus');setTimeout(()=>tile.classList.remove('mb572-recent-focus'),460);}
      }
      return;
     }
     const prevStripScroll=mb332Sheet.querySelector('.mb572-tab-strip')?.scrollLeft||0;
     mb332Dock.hidden=true;
     mb332Dock.style.setProperty('display','none','important');
     mb332Sheet.hidden=false;
     mb332Sheet.replaceChildren();
     const meta=mb332Tools.find(x=>x.id===mb332ActiveTool);
     const curIdx=mb332Tools.indexOf(meta);
     const prev=curIdx>0?mb332Tools[curIdx-1]:null;
     const next=mb332Tools[curIdx+1];
     const switchToTool=(toolId,dir)=>{
      if(!toolId){
       const lastId=mb332ActiveTool;
       mb332ActiveTool='';
       mb332RenderQuickSheet({highlightTool:lastId});
       return;
      }
      try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
      mb332ActiveTool=toolId;
      mb332RenderQuickSheet({keepScroll:false,slideDir:dir});
      mb332SyncDockLabels();
     };
     const head=node('div',null,'mb332-qhead');
     const backBtn=button('←',()=>switchToTool('',null));
     backBtn.className='mb520-back-btn mb332-qback';
     backBtn.setAttribute('aria-label','전체 도구로 돌아가기');
     const title=null;
     const tabStrip=node('div',null,'mb572-tab-strip');
     tabStrip.setAttribute('role','tablist');
     tabStrip.setAttribute('aria-label','빠른 탭 이동');
     const curFilled=mb332StateSummary().filled;
     mb332Tools.forEach((t,idx)=>{
      const isAct=t.id===mb332ActiveTool;
      const hasSel=Boolean(curFilled[t.id]);
      const pill=button(t.label,()=>{
       if(isAct)return;
       switchToTool(t.id,idx>curIdx?'left':'right');
      });
      pill.className='mb572-tab-pill'+(isAct?' active':'')+(hasSel?' has-val':'');
      pill.dataset.tool=t.id;
      pill.setAttribute('role','tab');
      pill.setAttribute('aria-selected',String(isAct));
      tabStrip.append(pill);
     });
     const headBtns=node('div',null,'mb332-qhead-btns');
     head.append(backBtn,tabStrip,headBtns);
     mb332Sheet.append(head);
     tabStrip.scrollLeft=prevStripScroll;
     const actPillSync=tabStrip.querySelector('.mb572-tab-pill.active');
     if(actPillSync){
      const centered=Math.max(0,Math.round(actPillSync.offsetLeft-(tabStrip.clientWidth-actPillSync.offsetWidth)/2));
      if(actPillSync.offsetLeft<tabStrip.scrollLeft||actPillSync.offsetLeft+actPillSync.offsetWidth>tabStrip.scrollLeft+tabStrip.clientWidth){
       tabStrip.scrollLeft=centered;
      }
     }


     const body=node('div',null,'mb332-qbody');
     if(opts.slideDir&&!reduced()){
      body.classList.add(opts.slideDir==='left'?'mb570-slide-l':'mb570-slide-r');
     }
     body.dataset.tool=mb332ActiveTool;
     if(mb332ActiveTool==='char')body.classList.add('mb563-char-body');
     const openChipPromptModal=(info,anchor)=>{
      if(!info)return;
      if(info.editable&&window.rdMb401Codex?.openChipEditor){
       window.rdMb401Codex.openChipEditor(info,anchor,()=>mb332RenderQuickSheet({keepScroll:true}));
       return;
      }
      if(!info.sections||!info.sections.length)return;
      const ui=mb313Dialog(info.title||'칩 프롬프트',anchor);if(!ui)return;
      if(info.sub)ui.content.append(node('p',null,'mb337-chip-sub',info.sub));
      for(const sec of info.sections){
       const card=node('section',null,'mb334-set-card mb337-chip-sec');
       const headRow=node('div',null,'mb337-chip-sec-head');
       headRow.append(node('h3',null,'mb334-set-card-title',sec.label));
       if(sec.text){
        const cp=button('복사',()=>{
         if(!navigator.clipboard?.writeText){window.rdToast?.('이 환경에서는 클립보드 복사가 지원되지 않아요','warn');return;}
         navigator.clipboard.writeText(sec.text).then(()=>window.rdToast?.('프롬프트를 복사했어요','ok')).catch(()=>window.rdToast?.('복사에 실패했어요','warn'));
        });
        cp.className='mb337-chip-copy';
        headRow.append(cp);
       }
       const pre=node('pre',null,'mb337-chip-pre',sec.text||'등록된 태그가 없어요');
       card.append(headRow,pre);
       ui.content.append(card);
      }
      ui.show();
     };
     const bindChipLongPress=(el,getInfo,{delay=420,pencil=false,enabled=()=>true,scrollHost=null}={})=>{
      el._editChip=()=>openChipPromptModal(getInfo(),el);
      let timer=0,resetTimer=0,sx=0,sy=0,startScroll=0,gridScroll=0,holdReady=false;
      const clearHold=()=>{
       if(timer){clearTimeout(timer);timer=0;}
       holdReady=false;
       el.classList.remove('mb-hold-arming','mb-hold-ready');
      };
      const armReset=(ms)=>{if(resetTimer)clearTimeout(resetTimer);resetTimer=setTimeout(()=>{resetTimer=0;el._mb337LpFired=false;},ms);};
      const scrolled=()=>((scrollHost?.scrollTop||0)!==startScroll||(el.closest('.wave-char-grid')?.scrollTop||0)!==gridScroll);
      el.addEventListener('pointerdown',e=>{
       if(e.button&&e.button!==0)return;
       if(!enabled())return;
       if(resetTimer){clearTimeout(resetTimer);resetTimer=0;}
       el._mb337LpFired=false;sx=e.clientX;sy=e.clientY;
       startScroll=scrollHost?.scrollTop||0;gridScroll=el.closest('.wave-char-grid')?.scrollTop||0;
       clearHold();
       el.style.setProperty('--mb-hold-ms',delay+'ms');
       el.classList.add('mb-hold-arming');
       timer=setTimeout(()=>{
        timer=0;
        if(!el.isConnected||!enabled()||scrolled()){clearHold();return;}
        holdReady=true;
        el.classList.remove('mb-hold-arming');
        el.classList.add('mb-hold-ready');
        try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(18);}catch(_){}
       },delay);
      });
      el.addEventListener('pointermove',e=>{
       if((timer||holdReady)&&(Math.abs(e.clientX-sx)>14||Math.abs(e.clientY-sy)>14||scrolled()))clearHold();
      });
      el.addEventListener('pointerup',()=>{
       const fire=holdReady&&el.isConnected&&enabled()&&!scrolled();
       clearHold();
       if(fire){
        el._mb337LpFired=true;
        armReset(400);
        openChipPromptModal(getInfo(),el);
       }else if(el._mb337LpFired)armReset(350);
      });
      el.addEventListener('pointercancel',clearHold);
      el.addEventListener('pointerleave',clearHold);
      el.addEventListener('click',e=>{
       if(el._mb337LpFired){el._mb337LpFired=false;e.preventDefault();e.stopImmediatePropagation();return;}
      },true);
      el.addEventListener('contextmenu',e=>{
       if(timer||holdReady){e.preventDefault();return;}
       e.preventDefault();clearHold();
       if(el._mb337LpFired||!enabled())return;
       el._mb337LpFired=true;armReset(350);
       openChipPromptModal(getInfo(),el);
      });
     };
     const getChipPromptInfo=(gid,src,lbl)=>{
      if(gid==='group-style'){
       const id=src.dataset.artId||src.dataset.val||'';
       return window.rdMb401Codex?.buildStyleSpec?.(id,lbl)||{title:lbl,sub:'화풍 칩',sections:[{label:'태그',text:id}]};
      }
      if(gid==='group-pose-preset'){
       const pid=src.dataset.val||'';
       return window.rdMb401Codex?.buildPoseSpec?.(pid,lbl)||{title:lbl,sub:'포즈 칩',sections:[{label:'포즈 태그',text:pid}]};
      }
      if(gid==='group-shot')return window.rdMb401Codex?.buildCustomChipSpec?.(src.dataset.val);
      return {title:lbl,sub:'칩 태그 미리보기',sections:[{label:'태그',text:src.dataset.val||lbl}]};
     };
     const addChipGrid=(gid,emptyMsg,noToggleOff=false)=>{
      const chips=mb332CollectChips(gid);
      if(!chips.length){
       body.append(node('p',null,'mb332-qempty',emptyMsg||'선택 가능한 항목이 없어요'));
       if(gid==='group-pose-preset'){
        const pSearch=$('pose-search'),pFav=$('pose-fav-only');
        const hasPoseFilter=Boolean((pSearch&&pSearch.value.trim())||(pFav&&pFav.getAttribute('aria-pressed')==='true'));
        if(hasPoseFilter){
         window.rdMb401Codex?.appendFilterResetCta?.(body,'필터·검색 모두 해제',()=>{
          if(pSearch&&pSearch.value){pSearch.value='';pSearch.dispatchEvent(new Event('input',{bubbles:true}));}
          if(pFav&&pFav.getAttribute('aria-pressed')==='true')pFav.click();
          queueMicrotask(()=>mb332RenderQuickSheet({keepScroll:false}));
         });
        }
       }
       return;
      }
      const g=node('div',null,'mb332-qgrid');
      for(const src of chips){
       const ko=src.querySelector('.ko')?.textContent?.trim();
       const lbl=(ko||src.textContent||'').trim().split('\n')[0].trim();
       if(!lbl)continue;
       const pill=button('',()=>{
        if(batch()||busy())return;
        if(noToggleOff&&src.classList.contains('active'))return;
        src.click();
        queueMicrotask(()=>{
         mb332AfterSelect();
         const nowActive=src.classList.contains('active');
         const nextTool=(isAutoAdvanceOn()&&nowActive)?(gid==='group-style'?'char':''):'';
         if(nextTool)mb332ActiveTool=nextTool;
         mb332RenderQuickSheet({keepScroll:!nextTool});
        });
       });
       const srcSvg=gid==='group-pose-preset'?src.querySelector('svg'):null;
       if(srcSvg){const ic=srcSvg.cloneNode(true);ic.classList.add('mb333-qpill-svg');pill.append(ic);}
       pill.append(node('span',null,'mb333-qpill-txt',lbl));
       const isOn=src.classList.contains('active');
       pill.className='mb332-qpill'+(isOn?' active':'');
       pill.setAttribute('aria-pressed',String(isOn));
       if((gid==='group-style'&&window.rdMb401Codex?.isStyleModified?.(src.dataset.artId||src.dataset.val||''))||(gid==='group-pose-preset'&&window.rdMb401Codex?.isPoseModified?.(src.dataset.val||'')))pill.classList.add('mb401-edited');
       bindChipLongPress(pill,()=>getChipPromptInfo(gid,src,lbl));
       g.append(pill);
      }
      body.append(g);
     };

     const appendCustomChipBar=()=>{
      const api401=window.rdMb401Codex;
      if(!api401)return;
      const tool=mb332ActiveTool;
      const legacyOthers=api401.listCustomChips().filter(c=>!c.cat||c.cat==='other');
      const wrap=node('div',null,'mb401-studio-bar');
      const head=node('div',null,'mb401-studio-bar-head');
      const titleMap={style:'화풍 추가 · 분석',pose:'체위 만들기',shot:'샷 만들기'};
      head.append(node('span',null,'mb401-studio-bar-title',titleMap[tool]||'칩 추가'));
      const acts=node('div',null,'mb408-bar-acts');
      if(tool==='style'){
       const newStyleBtn=button('＋ 새 화풍',()=>{
        const addChip=document.querySelector('#group-style .chip[data-add="1"]');
        if(!addChip&&!window.rdUx?.newArt)return;
        let sawOpen=B.classList.contains('rd-sheet-open');
        const obs=new MutationObserver(()=>{
         if(B.classList.contains('rd-sheet-open')){sawOpen=true;return;}
         if(sawOpen){obs.disconnect();if(mb332ActiveTool==='style')mb332RenderQuickSheet({keepScroll:true});}
        });
        obs.observe(B,{attributes:true,attributeFilter:['class']});
        if(addChip)addChip.click();
        else window.rdUx.newArt();
       });
       newStyleBtn.className='mb401-add-pill';
       const inspBtn=button('NAI 인스펙터',()=>{
        mb332ActiveTool='';mb332RenderQuickSheet();
        window.rdOpenNaiInspector?.();
       });
       inspBtn.className='mb401-add-pill';
       acts.append(newStyleBtn,inspBtn);
      }
      head.append(acts);
      wrap.append(head);
      if(legacyOthers.length&&tool==='style'){
       const row=node('div',null,'mb332-qgrid mb401-custom-grid');
       for(const ch of legacyOthers){
        const on=api401.isCustomChipActive(ch.id);
        const p=button('',()=>{
         if(batch()||busy())return;
         api401.toggleCustomChip(ch.id);
         mb332AfterSelect();
         mb332RenderQuickSheet({keepScroll:true});
        });
        p.append(node('span',null,'mb333-qpill-txt',ch.name));
        p.className='mb332-qpill mb401-custom-pill'+(on?' active':'');
        p.setAttribute('aria-pressed',String(on));
        bindChipLongPress(p,()=>api401.buildCustomChipSpec(ch.id));
        row.append(p);
       }
       wrap.append(row);
      }
      body.append(wrap);
     };
     if(mb332ActiveTool==='style'){
      addChipGrid('group-style','화풍 항목을 불러올 수 없어요',true);
      appendCustomChipBar();
     }else if(mb332ActiveTool==='char'){
      const api401=window.rdMb401Codex;
      const slots=api401?.getCastSlots?.()||[{id:'cs_0',role:'female',charId:'',tags:[],presetIds:[]}];
      const activeIdx=Math.max(0,Math.min(slots.length-1,api401?.getActiveCastIdx?.()||0));
      const activeSlot=slots[activeIdx]||slots[0];

      const castBar=node('div',null,'mb530-cast-bar');
      castBar.setAttribute('role','group');castBar.setAttribute('aria-label','등장인물 슬롯');
      const slotBtnMap=[];
      const refreshSlotLabels=()=>{
       const curSlots=api401?.getCastSlots?.()||slots;
       for(const item of slotBtnMap){
        const sl=curSlots[item.idx];
        if(sl)item.btn.textContent=api401?.getCastSlotLabel?.(sl,item.idx)||(item.idx===0?'캐릭':'캐릭'+(item.idx+1));
       }
      };
      for(let i=0;i<slots.length;i++){
       const sl=slots[i];
       const sw=node('div',null,'mb530-cast-slot-wrap');
       const lbl=api401?.getCastSlotLabel?.(sl,i)||(i===0?'캐릭':'캐릭'+(i+1));
       const sb=button(lbl,()=>{
        if(batch()||busy())return;
        api401?.setActiveCastIdx?.(i);
        mb332RenderQuickSheet({keepScroll:false});
       });
       sb.className='mb530-cast-slot'+(i===activeIdx?' active':'');
       sb.setAttribute('aria-pressed',String(i===activeIdx));
       slotBtnMap.push({idx:i,btn:sb});
       sw.append(sb);
       if(slots.length>1){
        const db=button('×',()=>{
         if(batch()||busy())return;
         if(api401?.removeCastSlot?.(i)){mb332AfterSelect();mb332RenderQuickSheet({keepScroll:false});}
        });
        db.className='mb530-cast-del';
        db.setAttribute('aria-label',lbl+' 슬롯 삭제');
        sw.append(db);
       }
       castBar.append(sw);
      }
      body.append(castBar);
      if(slots.length>=2){
       let sx=0,sy=0,swiping=false;
       const onSlotSwipe=(dir)=>{
        const nextIdx=(activeIdx+dir+slots.length)%slots.length;
        if(api401?.setActiveCastIdx?.(nextIdx)){
         try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
         mb332AfterSelect();
         mb332RenderQuickSheet({keepScroll:false,slideDir:dir>0?'left':'right'});
        }
       };
       body.addEventListener('touchstart',e=>{
        if(e.touches.length!==1||e.target?.closest?.('.mb332-qtabs,.mb551-subcat-bar,input,textarea'))return;
        sx=e.touches[0].clientX;sy=e.touches[0].clientY;swiping=true;
       },{passive:true});
       body.addEventListener('touchend',e=>{
        if(!swiping||!e.changedTouches.length)return;
        swiping=false;
        const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
        if(Math.abs(dx)>=58&&Math.abs(dx)>Math.abs(dy)*1.6)onSlotSwipe(dx<0?1:-1);
       },{passive:true});
      }
      if(slots.length<6){
       const addF=button('+ 캐릭',()=>{
        if(batch()||busy())return;
        if(api401?.addCastSlot?.('female')){mb332AfterSelect();mb332RenderQuickSheet({keepScroll:false});}
       });
       addF.className='mb530-cast-add mb513-cast-add-inline';
       const addP=button('+ 자유',()=>{
        if(batch()||busy())return;
        if(api401?.addCastSlot?.('partner')){mb332AfterSelect();mb332RenderQuickSheet({keepScroll:false});}
       });
       addP.className='mb530-cast-add mb513-cast-add-inline';
       castBar.append(addF,addP);
      }
      const kindHost=node('div',null,'mb563-kind-host');
      body.append(kindHost);
      if(activeSlot.role==='partner'){
       if(title?.lastChild)title.lastChild.textContent=' '+(api401?.getCastSlotLabel?.(activeSlot,activeIdx)||(activeIdx===0?'캐릭':'캐릭'+(activeIdx+1)))+' · 태그';
      }else{
       mb563ManagingChars=false;
       body.classList.remove('mb563-managing');
       document.body.classList.remove('mb563-managing');
       const allChars=mb332CollectChips('group-char');
       const catalog=getEffectiveCharacters();
       const activeBar=node('div',null,'mb513-char-active-bar');
       const syncActiveBar=()=>{
        activeBar.replaceChildren();
        const cid=activeSlot.charId||'';
        const ch=cid?catalog[cid]:null;
        const cName=ch?.name||(cid?allChars.find(c=>c.dataset.val===cid)?.textContent?.trim()?.split('\n')[0]:'');
        const badge=node('span',null,'mb513-char-active-name',cName?('선택: '+cName):'캐릭터를 골라주세요');
        activeBar.classList.toggle('has-char',!!cName);
        activeBar.append(badge);
        const acts=node('div',null,'mb513-char-active-acts');
        const detN=api401?.getCastDetailCount?.(activeIdx)||0;
        const detJump=button(detN?'외형·태그 '+detN:'외형·태그',()=>{
         const d=body.querySelector('.mb563-slot-detail');
         if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'nearest'});}
        });
        detJump.className='mb513-char-mini-btn';
        acts.append(detJump);
        if(cName){
         const clr=button('해제',()=>{
          if(batch()||busy())return;
          api401?.setCastSlotChar?.(activeIdx,'');
          queueMicrotask(()=>{mb332AfterSelect();refreshSlotLabels();syncActiveBar();paintCharGrid();});
         });
         clr.className='mb513-char-mini-btn is-clear';
         acts.append(clr);
        }
        activeBar.append(acts);
       };
       syncActiveBar();
       body.append(activeBar);
       const cacheKey=allChars.length+':'+Object.keys(catalog).length+':'+allChars.map(c=>{const ch=catalog[c.dataset.val];return (ch?.name||'')+':'+Object.values(ch?.skins||{}).map(v=>v?.name||'').join(',');}).join('|');
       if(!window._mb513CharIdx||window._mb513CharIdx.key!==cacheKey){
        const factions=new Map(CHAR_FACTION_GROUPS.flatMap(g=>g.options));
        const idxMap=new Map();
        for(const c of allChars){
         const id=c.dataset.val,ch=catalog[id],folder=c.closest('.char-folder');
         const name=ch?.name||c.textContent.trim();
         const faction=factions.get(c.dataset.faction)||'';
         const skins=Object.values(ch?.skins||{}).map(v=>v?.name);
         const terms=[name,id,mb332Chosung(name),faction,mb332Chosung(faction),folder?.querySelector('.char-folder-title')?.dataset.baseLabel,...skins,...skins.map(s=>mb332Chosung(s||''))];
         idxMap.set(id,terms.filter(Boolean).join(' ').toLowerCase());
        }
        window._mb513CharIdx={key:cacheKey,map:idxMap};
       }
       const searchIndex=window._mb513CharIdx.map;
       const charFolderLabels=new Map((typeof CHAR_FOLDERS!=='undefined'?CHAR_FOLDERS:[]).map(f=>[f.key,f.label]));
       const charSecLimits=window._mb514CharSecLimits||(window._mb514CharSecLimits=new Map());
       const CHAR_VSEC_INIT=9,CHAR_VSEC_STEP=18;
       const searchWrap=node('div',null,'mb336-qsearch-wrap');
       const searchInput=node('input','mb336-qsearch','mb336-qsearch');
       searchInput.type='search';
       searchInput.placeholder='이름 · 작품 · 초성 · 소속';
       searchInput.setAttribute('aria-label','캐릭터 검색');
       searchInput.value=mb332CharQuery;
       searchWrap.classList.add('mb344-tools');
       const sort=button('가나다',()=>{charAlphabetical=!charAlphabetical;paintCharGrid();});
       sort.id='mb344-sort';sort.setAttribute('aria-label','캐릭터 이름순 정렬');
       searchWrap.append(searchInput,sort);
       const recentWrap=node('div',null,'mb332-qrecent');
       const gridWrap=node('div',null,'mb514-char-vsec-host');
       body.prepend(searchWrap);body.append(recentWrap,gridWrap);

       const makeCharPill=(src)=>{
        const ko=src.querySelector('.ko')?.textContent?.trim();
        const lbl=(ko||src.textContent||'').trim().split('\n')[0].trim();
        const cid=src.dataset.val||'';
        const isOn=activeSlot.charId===cid;
        const editInfo=()=>api401?.buildCharSpec?.(cid,lbl);
        const p=button('',()=>{
         if(batch()||busy())return;
         if(mb563ManagingChars){openChipPromptModal(editInfo(),p);return;}
         const wasOn=activeSlot.charId===cid;
         api401?.setCastSlotChar?.(activeIdx,cid);
         if(!wasOn)mb332PushRecentChar(cid||lbl);
         queueMicrotask(()=>{
          mb332AfterSelect();
          refreshSlotLabels();
          syncActiveBar();
          paintCharGrid();
         });
        });
        p.className='mb332-qpill mb563-chip'+(isOn?' active':'')+(window.rdMb401Codex?.isCharModified?.(cid)?' mb401-edited':'');
        p.dataset.charId=cid;
        p.title=lbl;
        p.append(node('span',null,'mb563-chip-face',lbl));
        if(mb563ManagingChars)p.setAttribute('aria-label',lbl+' 수정 · 삭제');
        else p.setAttribute('aria-pressed',String(isOn));
        bindChipLongPress(p,editInfo,{delay:450,pencil:false,enabled:()=>!batch()&&!busy(),scrollHost:body});
        return p;
       };
       const paintCharGrid=()=>{
        const tokens=mb332CharQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const searching=tokens.length>0;
        sort.setAttribute('aria-pressed',String(charAlphabetical));
        recentWrap.replaceChildren();
        const recent=searching?[]:mb332ReadRecentChars().map(id=>allChars.find(c=>c.dataset.val===id)).filter(Boolean);
        recentWrap.hidden=!recent.length;
        if(recent.length){
         const charRecentRail=node('div',null,'mb565-recent-rail');
         charRecentRail.append(node('span',null,'mb332-qrecent-lbl','최근'));
         for(const rc of recent)charRecentRail.append(makeCharPill(rc));
         recentWrap.append(charRecentRail);
         const clrChar=button('비우기',()=>{
          try{localStorage.removeItem(MB332_RECENT_CHARS_KEY);}catch(_){}
          paintCharGrid();
          window.rdToast?.('최근 캐릭터 기록을 비웠어요','ok');
         });
         clrChar.className='mb564-recent-clear';
         clrChar.setAttribute('aria-label','최근 캐릭터 기록 비우기');
         recentWrap.append(clrChar);
        }
        const matched=searching?allChars.filter(c=>tokens.every(tok=>(searchIndex.get(c.dataset.val)||'').includes(tok))):allChars.slice();
        if(title?.lastChild)title.lastChild.textContent=' 캐릭터('+(activeIdx+1)+'번) · '+matched.length;
        gridWrap.replaceChildren();
        if(!matched.length){
         const empty=node('div',null,'mb344-empty','검색 결과가 없어요');
         gridWrap.append(empty);
         return;
        }
        if(searching){
         matched.sort((a,b)=>charAlphabetical?a.textContent.trim().localeCompare(b.textContent.trim(),'ko'):
          Number(b.dataset.val===activeSlot.charId)-Number(a.dataset.val===activeSlot.charId));
         const flatGrid=node('div',null,'mb332-qgrid wave-char-grid');
         for(const src of matched){
          const row=node('div',null,'mb344-char');
          row.append(makeCharPill(src));flatGrid.append(row);
         }
         gridWrap.append(flatGrid);
         return;
        }
        const byGame=new Map();
        for(const c of matched){
         const gm=c.closest('.char-folder')?.dataset.game||'custom';
         if(!byGame.has(gm))byGame.set(gm,[]);
         byGame.get(gm).push(c);
        }
        const frag=document.createDocumentFragment();
        for(const [gm,items] of byGame){
         items.sort((a,b)=>charAlphabetical?a.textContent.trim().localeCompare(b.textContent.trim(),'ko'):
          Number(b.dataset.val===activeSlot.charId)-Number(a.dataset.val===activeSlot.charId));
         const sLabel=charFolderLabels.get(gm)||gm.toUpperCase();
         const lim=charSecLimits.get(gm)||CHAR_VSEC_INIT;
         const sec=node('div',null,'mb513-vsec');
         sec.dataset.game=gm;
         const hd=node('div',null,'mb513-vsec-hd');
         const stitle=node('div',null,'mb513-vsec-title');
         stitle.append(node('span',null,'mb513-vsec-dot'),node('span',null,null,sLabel),node('span',null,'mb513-vsec-cnt',items.length+'명'));
         hd.append(stitle);
         const acts=node('div',null,'mb513-vsec-acts');
         if(lim>CHAR_VSEC_INIT){
          const foldBtn=button('접기',()=>{charSecLimits.delete(gm);paintCharGrid();});
          foldBtn.className='mb513-vsec-fold';
          acts.append(foldBtn);
         }
         if(items.length>lim){
          const rem=items.length-lim;
          const expBtn=button('더 보기 +'+rem,()=>{charSecLimits.set(gm,lim+CHAR_VSEC_STEP);paintCharGrid();});
          expBtn.className='mb513-vsec-more';
          acts.append(expBtn);
         }
         if(acts.childElementCount)hd.append(acts);
         const g=node('div',null,'mb332-qgrid wave-char-grid');
         for(const src of items.slice(0,lim)){
          const row=node('div',null,'mb344-char');
          row.append(makeCharPill(src));g.append(row);
         }
         sec.append(hd,g);
         frag.append(sec);
        }
        gridWrap.append(frag);
       };
       const syncCharSearch=()=>{mb332CharQuery=searchInput.value;paintCharGrid();};
       searchInput.addEventListener('input',()=>syncCharSearch());
       searchInput.addEventListener('compositionend',syncCharSearch);
       charWatcher=new MutationObserver(()=>{
        if(mb332ActiveTool==='char'&&body.isConnected)mb332RenderQuickSheet({keepScroll:true});
       });
       charWatcher.observe($('group-char'),{childList:true});
       paintCharGrid();
      }
      const detail=node('details',null,'mb563-slot-detail');
      const summary=node('summary',null,'mb563-slot-summary');
      const detailBody=node('div',null,'mb563-slot-content');
      detail.dataset.slot=activeSlot.id;
      detail.open=activeSlot.role==='partner'||(prevSlotDetail?.dataset.slot===activeSlot.id&&prevSlotDetail.open);
      const refreshDetail=()=>{
       const n=api401?.getCastDetailCount?.(activeIdx)||0;
       summary.textContent=n?'세부 태그 · '+n+'개':'세부 태그 · 외형 추가';
      };
      detail.append(summary,detailBody);body.append(detail);refreshDetail();
      api401?.renderCastSlotTagEditor?.(detailBody,activeIdx,{
       kindHost,
       topHost:activeSlot.role==='partner'?body:null,
       onSearchStart:()=>{detail.open=true;},
       onChange:()=>{mb332AfterSelect();refreshSlotLabels();refreshDetail();}
      });
     }else if(mb332ActiveTool==='pose'){
      if(document.querySelectorAll('#group-pose-preset .chip:not(.hidden):not(.wave-hidden)').length){
       body.append(node('h3',null,'mb510-sec-title','내 체위'));
       addChipGrid('group-pose-preset','');
      }
      const poseSub=mb590PendingSubTab;mb590PendingSubTab='';
      window.rdMb401Codex?.renderUnifiedTabSearch?.(body,'pose',{
       initialSubTab:poseSub,
       onChange:saved=>{
        mb332AfterSelect();
        if(saved)mb332RenderQuickSheet({keepScroll:false});
       }
      });
     }else if(mb332ActiveTool==='shot'){
      if(document.querySelectorAll('#group-shot .chip:not(.hidden):not(.wave-hidden)').length){
       body.append(node('h3',null,'mb510-sec-title','내 샷'));
       addChipGrid('group-shot','');
      }
      window.rdMb401Codex?.renderUnifiedTabSearch?.(body,'shot',{
       onChange:saved=>{
        mb332AfterSelect();
        if(saved)mb332RenderQuickSheet({keepScroll:false});
       }
      });
     }else if(mb332ActiveTool==='preset'){
      const api401=window.rdMb401Codex;
      api401?.renderUnifiedPresetTab?.(body,{
       onChange:()=>{
        mb332AfterSelect();
        mb332SyncDockLabels();
       }
      });
     }else if(mb332ActiveTool==='cloth'){
      const api401=window.rdMb401Codex;
      const initSub=mb590PendingSubTab;mb590PendingSubTab='';
      if(['all','undress','cloth'].includes(initSub)){
       mb513ClothSubMode=initSub;
       try{localStorage.setItem(MB515_CLOTH_SUB_KEY,mb513ClothSubMode);}catch(_){}
      }
      const seg=node('div',null,'mb513-cloth-seg mb515-cloth-seg-3');
      seg.setAttribute('role','tablist');
      seg.setAttribute('aria-label','의상 및 탈의·노출 전환');
      const subHost=node('div',null,'mb513-cloth-host');
      const paintClothSub=()=>{
       seg.replaceChildren();
       const modes=[
        ['all','전체'],
        ['cloth','옷'],
        ['undress','탈의']
       ];
       for(const [mId,mLbl] of modes){
        const active=mb513ClothSubMode===mId;
        const sb=button(mLbl,()=>{
         if(mb513ClothSubMode===mId)return;
         mb513ClothSubMode=mId;
         try{localStorage.setItem(MB515_CLOTH_SUB_KEY,mb513ClothSubMode);}catch(_){}
         paintClothSub();
        });
        sb.className='mb513-cloth-seg-btn'+(active?' active':'');
        sb.setAttribute('role','tab');
        sb.setAttribute('aria-selected',String(active));
        seg.append(sb);
       }
       subHost.replaceChildren();
       const targetTabId=mb513ClothSubMode==='all'?'cloth_all':mb513ClothSubMode;
       api401?.renderUnifiedTabSearch?.(subHost,targetTabId,{
        scrollContainer:body,
        restoreScroll:keepScroll,
        onChange:saved=>{
         mb332AfterSelect();
         if(saved)paintClothSub();
        }
       });
      };
      body.append(seg,subHost);
      paintClothSub();
     }else if(['undress','expr','action','fx','env','light','uc','all','char'].includes(mb332ActiveTool)){
      const api401=window.rdMb401Codex;
      const tabId=mb332ActiveTool;
      const initSub=mb590PendingSubTab;mb590PendingSubTab='';
      api401?.renderUnifiedTabSearch?.(body,tabId,{
       initialSubTab:initSub,
       scrollContainer:body,
       restoreScroll:keepScroll,
       onChange:saved=>{
        mb332AfterSelect();
        if(saved)mb332RenderQuickSheet({keepScroll:false});
       }
      });
     }
     mb332Sheet.append(body);
     if(keepScroll>0){
      body.scrollTop=keepScroll;
      requestAnimationFrame(()=>{if(body.isConnected)body.scrollTop=keepScroll;});
     }
     mb332SyncDockLabels();
     mb332FitSheetNow();
     mb332FitSheet();
    }
    for(const t of mb332Tools){
     const btn=button('',()=>{
      if(t.id==='refine'){
       const willOpen=refinements.classList.contains('mb332-refine-collapsed');
       if(willOpen){
        const body=refinements.closest('.rd-st-body');
        refineReturnTop=body?.scrollTop||0;
        refinements.classList.remove('mb332-refine-collapsed');
        refinements.scrollTop=0;
        requestAnimationFrame(()=>{
         if(!body||!refinements.offsetHeight)return;
         const viewport=body.getBoundingClientRect(),panel=refinements.getBoundingClientRect();
         if(panel.bottom>viewport.bottom||panel.top<viewport.top)
          scrollRefine(body,body.scrollTop+panel.top-viewport.top);
        });
        mb332ActiveTool='';mb332RenderQuickSheet();
       }else{
        mb332CloseRefine();
       }
       return;
      }
      mb332CloseRefine();
      mb332ActiveTool=(mb332ActiveTool===t.id)?'':t.id;
      mb332RenderQuickSheet();
     });
     btn.className='mb332-dock-btn';
     btn.dataset.tool=t.id;
     const icoWrap=node('span',null,'mb332-dock-ico');icoWrap.append(mb332Svg(t.id,18));
     btn.append(icoWrap,node('span',null,'mb332-dock-lbl',t.label),node('span',null,'mb332-dock-sub',''));
     mb332ToolBtns.set(t.id,btn);
     mb332Dock.append(btn);
    }
    mb332DockWrap.append(mb332Dock,mb332Sheet);
    queueMicrotask(()=>window.rdMb401Codex?.mountGlobalSearch(mb332Dock,mb332AfterSelect));
    refinements.classList.add('mb332-refine-collapsed');
    window.rdCloseCanvasQuickSheet=()=>{if(!mb332ActiveTool)return false;mb332ActiveTool='';mb332RenderQuickSheet();return true;};
    window.rdRefreshCanvasQuickSheet=()=>{if(mb332ActiveTool)mb332RenderQuickSheet({keepScroll:true});};
    window.rdCloseCanvasRefine=mb332CloseRefine;
    window.rdSyncCanvasDock=mb332SyncDockLabels;
    refinements.append(refHead,grid,drawer);
    queueMicrotask(mb332SyncDockLabels);

    wrap.append(refinements,actions);
    view.append(wrap);

    // #03 & #25: Studio stage size badge + seed-lock badge
    const stage=$('rd-nai-stage');
    if(stage&&!$('mb315-stage-badges')){
     const badgeBar=ep(node('div','mb315-stage-badges','mb315-stage-badges'));
     const szBadge=button('',()=>mb313Menu(szBadge));szBadge.id='mb315-size-badge';szBadge.className='mb315-size-badge';
     const sdBadge=node('span','mb315-seed-badge','mb315-seed-badge','시드 고정');sdBadge.hidden=true;
     badgeBar.append(szBadge);
     const mountSeedInHistBar=()=>{};
     window.rdMountSeedInHistBar=mountSeedInHistBar;
     const mediaHost=stage.closest('.mb313-media');
     const topBarHost=$('rd-v27-appbar');
     const menuAnchor=$('mb313-menu');
     if(topBarHost&&menuAnchor)topBarHost.insertBefore(badgeBar,menuAnchor);
     else if(topBarHost)topBarHost.append(badgeBar);
     else if(mediaHost)mediaHost.prepend(badgeBar); else stage.before(badgeBar);
     (mediaHost||stage).after(mb332DockWrap);
    }
    const resolveRecShotLabel=(rec)=>{
     const m=rec?.meta;if(!m)return '';
     if(m.shotLabel)return shortShotLabel(m.shotLabel);
     const bs=m.builderState;
     const sid=m.shotId||bs?.shot||'';
     if(!sid)return '';
     try{
      const cnt=bs?.count||getActiveSingle('group-count')||'1:1';
      const ph=bs?.phase||'active';
      const table=ph==='aftersex'?POSE_AFTER_BY_COUNT:POSE_BY_COUNT;
      const list=table[sequencePoseGroup(cnt,ph)]||[];
      const rawPose=list.find(p=>p&&p.id===bs?.pose);
      if(rawPose){
       const poseObj=typeof resolveRetunedPose==='function'?resolveRetunedPose(rawPose,cnt):rawPose;
       const sh=getShotsForPose(poseObj,cnt).find(s=>s&&s.shotId===sid);
       if(sh?.label)return shortShotLabel(sh.label);
      }
     }catch(_){}
     return '';
    };
    window.rdFlowSyncStudioBadges=()=>{
     const szB=$('mb315-size-badge'),sdB=$('mb315-seed-badge');
     const info=window.rdNai?.getAutoSizeInfo?.();
     const curRec=window.rdNai?.getCurRec?.();
     if(szB&&info){
      let orientLbl=info.label;
      let shotLbl=appliedShotSummary();
      if(curRec?.meta){
       const w=Number(curRec.meta.width)||0,h=Number(curRec.meta.height)||0;
       if(w&&h)orientLbl=w>h?'가로':w<h?'세로':'정사각';
       const recShot=resolveRecShotLabel(curRec);
       const curShotLbl=appliedShotSummary();
       if(curShotLbl&&curShotLbl!=='미선택'&&curShotLbl!=='샷 미선택')shotLbl=curShotLbl;
       else if(recShot)shotLbl=recShot;
      }
      const shotPart=(shotLbl&&shotLbl!=='미선택'&&shotLbl!=='샷 미선택')?(' · '+shotLbl):'';
      szB.textContent=(info.auto?'자동':'수동')+' · '+orientLbl+shotPart;
      szB.setAttribute('data-auto',String(info.auto));
     }
     if(sdB){
      const locked=Boolean(window.rdNai?.getRefineSeedLock?.()||$('rd-nai-seedlock')?.getAttribute('aria-pressed')==='true');
      sdB.hidden=!locked;sdB.style.display=locked?'':'none';
     }
     window.rdMountSeedInHistBar?.();
     window.rdSyncCanvasDock?.();
    };
   }
   paintStudioPromptPreview();
   window.rdFlowSyncStudioBadges?.();
   const hf=$('mb314-hotfix-fold');if(hf&&hf.open)hf.dispatchEvent(new Event('toggle'));
   const sumBtn=wrap.querySelector('.flow-refine-summary-btn');if(sumBtn)sumBtn.textContent=buildSceneSummaryText();
   for(const jb of wrap.querySelectorAll('[data-flow-jump]')){
    const k=jb.dataset.flowJump;
    jb.lastElementChild.textContent=currentSummary(detailMap.get(k).def);
   }
   {
    let changed=0;
    for(const b of wrap.querySelectorAll('.flow-refine-cat')){
     const k=b.dataset.refineKey,on=hasActiveSetting(k);
     if(on)changed++;
     const dot=b.querySelector('.flow-dot');if(dot)dot.hidden=!on;
     const sub=b.querySelector('.mb315-cat-sub');
     if(sub){sub.textContent='';sub.hidden=true;}
    }
    const cntEl=wrap.querySelector('#mb315-refine-cnt');
    if(cntEl){cntEl.textContent='변경 '+changed+'개';cntEl.hidden=changed===0;}
    const rstEl=wrap.querySelector('#mb315-refine-reset');
    if(rstEl)rstEl.disabled=changed===0;
   }
  }
  function decorateInsertBar(){
   const bar=$('insert-state-bar');if(!bar)return;
   const svgNS='http://www.w3.org/2000/svg';
   const specs={
    inserted:'M3 12h11m-3-4 4 4-4 4M17 6a6 6 0 1 1 0 12',
    pulled_out:'M13 12H3m4-4-4 4 4 4M15.5 6a5.5 5.5 0 1 1 0 12M21.5 17.2c0 1.3-1.1 2.3-2.3 2.3s-2.2-1-2.2-2.3c0-1.4 2.2-3.7 2.2-3.7s2.3 2.3 2.3 3.7Z'
   };
   for(const btn of bar.querySelectorAll('button[data-insert-state]')){
    if(btn.querySelector('.d32-icon'))continue;
    const d=specs[btn.dataset.insertState];if(!d)continue;
    const svg=document.createElementNS(svgNS,'svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');
    svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');
    svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('class','d32-icon');
    svg.setAttribute('data-rd-ephemeral','');
    const path=document.createElementNS(svgNS,'path');path.setAttribute('d',d);
    svg.append(path);btn.prepend(svg);
   }
  }
  decorateInsertBar();
  window.rdFlowSyncRefine=ensureRefineUI;
 })();

 makeIndex();installSelectionSummary();installGalleryDrag();window.addEventListener('ob-motion-change',()=>{if(reduced()){if(detailExit)detailExit.finish();if(previewExit)previewExit.finish();for(const a of ownAnimations)a.cancel()}});for(const width of [600,840])matchMedia('(min-width:'+width+'px)').addEventListener('change',()=>{for(const a of ownAnimations)a.cancel();});window.rdV30ObserveLab?.(lab);restoreDraft();ensureDefaultCount1v1();ready=true;go(prefs.startMode==='last'?prefs.last:'home');saveDraft();status();
}
function back(){window.rdNai?.stopHoldCompare?.();if(batch())return true;if(window.rdV28CancelDialog?.())return true;const tagDlg=document.querySelector("dialog#mb513-tag-ed-dlg[open]");if(tagDlg){tagDlg.close();return true}const movePop=$('mb513-move-pop');if(movePop){movePop._closeMove?.();movePop.remove();return true}const wtPop=$('mb570-wt-snap');if(wtPop){wtPop._closeSnap?.();wtPop.remove();return true}const mbDlg=document.querySelector("dialog.mb313-picker[open]");if(mbDlg){if(!mbDlg.matches('.mb390-zip[aria-busy]'))mbDlg.close();return true}const picker=document.querySelector("dialog.d3-picker[open]");if(picker){picker.close();return true}const toolDlg=document.querySelector("dialog.mb570-tool-dlg[open]");if(toolDlg){toolDlg.close();return true}if(window.rdNai?.closeFullscreen?.())return true;if(B.classList.contains('rd-gv-open')){$('rd-gal-viewer')?.querySelector('[data-gv-close]')?.click();return true}if(window.rdV27ClosePip?.())return true;if(window.rdSheet?.isOpen?.()){window.rdSheet.close();return true}if(B.classList.contains('rd-menu-open')){window.rdV27Menu?.(false);return true}if(window.rdCloseCanvasQuickSheet?.())return true;if(window.rdFlowCloseRefineDrawer?.())return true;if(window.rdCloseCanvasRefine?.())return true;if(window.rdMb401Codex?.collapseActiveTray?.())return true;if(B.classList.contains('rd-cb-open')){B.classList.remove('rd-cb-open');return true}if(detail){if(detail.returnResult){const ret=detail.returnResult;closeDetail(false,false);ret();return true}if(detail.returnLab||detail.returnIndex){closeDetail(true);return true}if(detail.key==='style'){closeDetail(false,false);setSpace('home');return true}if(detail.key==='char'){jumpDetail('style');return true}if(detail.key==='pose'){jumpDetail('char');return true}if(detail.key==='shot'){jumpDetail('pose');return true}finishDetail();return true}if(current==='builder'&&atelier?.collapse())return true;if(current==='builder'&&B.dataset.rdStep==='step-4'){openDetail(lastCoreTab,false);return true}if(current==='builder'&&!atelier&&B.dataset.rdStep!=='step-1'){window.jumpToStep('step-1');return true}if(current==='studio'){setSpace('home');return true}if(current==='gallery'){window.rdV30BackFromGallery?.();return true}if(current==='lab'){const tgt=(labReturnSpace&&labReturnSpace!=='lab')?labReturnSpace:'home';labReturnSpace='home';go(tgt);return true}if(current!=='home'){setSpace('home');return true}return false}
function wrapSave(){const old=window.downloadSelfHTML;window.downloadSelfHTML=function(){if(busy()){window.rdToast?.('생성 작업이 끝난 뒤 HTML을 저장해 주세요','warn');return}const reopen=detail?.key||null,returnLab=detail?.returnLab,returnIndex=detail?.returnIndex;$('mb513-move-pop')?._closeMove?.();$('mb570-wt-snap')?._closeSnap?.();document.querySelectorAll('dialog#mb513-tag-ed-dlg[open]').forEach(d=>d.close());document.querySelectorAll('dialog.mb313-picker[open]').forEach(d=>{d.close();d._mb313Cleanup?.();});document.querySelectorAll('dialog.mb570-tool-dlg[open]').forEach(d=>d.close());window.rdCloseCanvasQuickSheet?.();window.rdFlowCloseRefineDrawer?.();window.rdCloseCanvasRefine?.();window.rdMb401Codex?.collapseActiveTray?.();if(detail)closeDetail(false,false);if(previewExit){previewExit.cancel();previewExit=null;syncPreviewPanel()}saveDraft();storePos();const prior=current,studioTab=B.dataset.studioTab;const pane=$('rd-v30-pane'),nav=$('rd-v30-nav'),fourth=$('rd-v30-step4');const places=[pane,nav,fourth,$('rd-v30-lab-link')].filter(Boolean).map(n=>({n,p:n.parentNode,next:n.nextSibling}));saving=true;window.rdV28CancelDialog?.();window.rdSheet?.close(true);try{B.classList.remove('rd302','rd302-detail-open');for(const n of sourceNodes)n.removeAttribute('data-rd302-source');for(const row of rangeRows){row.input.removeAttribute('tabindex');row.input.removeAttribute('aria-hidden')}restoreNodes();for(const a of places)a.n.remove();B.classList.remove('rd-v30','rd-v30-preview-hidden');delete B.dataset.rdWorkspace;delete B.dataset.studioTab;[$('rd-main'),$('rd-right'),$('step-nav')].forEach(n=>hide(n,false));return old.apply(this,arguments)}finally{for(const a of places)a.p.insertBefore(a.n,a.next?.parentNode===a.p?a.next:null);remount();B.classList.add('rd-v30');saving=false;current='';setSpace(prior,true);if(prior==='studio'&&studioTab)window.rdOpenDesignTab?.(studioTab);B.classList.add('rd302');for(const n of sourceNodes)setSource(n);for(const row of rangeRows){row.input.tabIndex=-1;row.input.setAttribute('aria-hidden','true')}if(reopen&&openDetail(reopen,false)){Object.assign(detail,{returnLab,returnIndex})}refreshHome()}}}
/* HF-015: Presentation-only icons. Keep the original control, label text and handlers. */
function installIcons() {
 const approvedIcons = {
  "home":[["g",{"class":"ob-outline"},[["path",{"d":"M3 10L12 3L21 10V21H15V14H9V21H3Z"}]]],["g",{"class":"ob-solid","fill":"currentColor","stroke":"none"},[["path",{"d":"M2 10L12 2L22 10V22H15V14H9V22H2Z","fill-rule":"evenodd"}]]]],
  "builder":[["g",{"class":"ob-outline"},[["path",{"d":"M4 4H20V20H4Z M4 10H20 M10 10V20 M13 14H17 M13 17H17"}]]],["g",{"class":"ob-solid","fill":"currentColor","stroke":"none"},[["path",{"d":"M3 3H21V21H3Z M5 5V9H19V5Z M5 11V19H9V11Z M11 11V19H19V11Z","fill-rule":"evenodd"}]]]],
  "studio":[["use",{"href":"#mb-studio"}]],
  "lab":[["g",{"class":"ob-outline"},[["path",{"d":"M9 3H15 M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3 M7 15H17"}]]],["g",{"class":"ob-solid","fill":"currentColor","stroke":"none"},[["path",{"d":"M8 2H16V4H14V10L21 19Q23 22 19 22H5Q1 22 3 19L10 10V4H8Z M11 11L7 16H17L13 11Z","fill-rule":"evenodd"}]]]],
  "gallery":[["g",{"class":"ob-outline"},[["path",{"d":"M7 3H21V17 M3 7H17V21H3Z M3 17L7 13L10 16L13 11L17 15"}]]],["g",{"class":"ob-solid","fill":"currentColor","stroke":"none"},[["path",{"d":"M7 2H22V17H20V4H7Z M2 6H18V22H2Z M4 19L8 13L11 16L14 11L16 14V19Z","fill-rule":"evenodd"}]]]],
  "settings":[["path",{"d":"M4 6h16M4 12h16M4 18h16"}],["rect",{"x":"8","y":"4","width":"3","height":"4","rx":"1","fill":"currentColor"}],["rect",{"x":"14","y":"10","width":"3","height":"4","rx":"1","fill":"currentColor"}],["rect",{"x":"6","y":"16","width":"3","height":"4","rx":"1","fill":"currentColor"}]],
  "basic":[["circle",{"cx":"12","cy":"8","r":"4"}],["path",{"d":"M4 21v-2a8 8 0 0 1 16 0v2"}]],
  "scene":[["path",{"d":"M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4"}],["circle",{"cx":"12","cy":"12","r":"4"}]],
  "environment":[["circle",{"cx":"12","cy":"12","r":"4"}],["path",{"d":"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"}]],
  "back":[["path",{"d":"m15 5-7 7 7 7"}]],
  "forward":[["path",{"d":"m9 5 7 7-7 7"}]],
  "close":[["path",{"d":"m6 6 12 12M18 6 6 18"}]],
  "more":[["circle",{"cx":"5","cy":"12","r":"1","fill":"currentColor"}],["circle",{"cx":"12","cy":"12","r":"1","fill":"currentColor"}],["circle",{"cx":"19","cy":"12","r":"1","fill":"currentColor"}]],
  "check":[["path",{"d":"m5 12 4 4L19 6"}]],
  "copy":[["rect",{"x":"8","y":"8","width":"12","height":"13","rx":"2"}],["path",{"d":"M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"}]],
  "save":[["path",{"d":"M4 3h13l4 4v14H3V3h1Zm3 0v7h10V3M7 21v-7h10v7"}]],
  "download":[["path",{"d":"M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"}]],
  "undo":[["path",{"d":"m9 5-6 6 6 6M3 11h11a6 6 0 0 1 6 6v2"}]],
  "reset":[["path",{"d":"M3 10a9 9 0 1 1 2 8M3 4v6h6"}]],
  "lock":[["rect",{"x":"5","y":"10","width":"14","height":"11","rx":"2"}],["path",{"d":"M8 10V7a4 4 0 0 1 8 0v3M12 14v3"}]],
  "unlock":[["rect",{"x":"5","y":"10","width":"14","height":"11","rx":"2"}],["path",{"d":"M8 10V7a4 4 0 0 1 7.5-2M12 14v3"}]],
  "random":[["rect",{"x":"3","y":"3","width":"18","height":"18","rx":"4"}],["g",{"fill":"currentColor","stroke":"none"},[["circle",{"cx":"8","cy":"8","r":"1.3"}],["circle",{"cx":"16","cy":"8","r":"1.3"}],["circle",{"cx":"12","cy":"12","r":"1.3"}],["circle",{"cx":"8","cy":"16","r":"1.3"}],["circle",{"cx":"16","cy":"16","r":"1.3"}]]]],
  "pin":[["path",{"d":"m15 3 6 6-4 1-3 5v3l-8-8h3l5-3 1-4ZM10 14l-7 7"}]],
  "search":[["circle",{"cx":"10.5","cy":"10.5","r":"6.5"}],["path",{"d":"m16 16 5 5"}]],
  "delete":[["path",{"d":"M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"}]],
  "generate":[["use",{"href":"#mb-studio"}]],
  "image":[["rect",{"x":"3","y":"3","width":"18","height":"18","rx":"2"}],["circle",{"cx":"15.5","cy":"8","r":"2"}],["path",{"d":"m3 17 6-6 5 5 3-3 4 4"}]],
  "history":[["path",{"d":"M3 11a9 9 0 1 1 2.5 7M3 4v7h7M12 7v5l4 2"}]],
  "edit":[["path",{"d":"m14 5 5 5M4 20l5-1L21 7l-5-5L4 14l-1 7Z"}]],
  "plus":[["path",{"d":"M12 5v14M5 12h14"}]],
  "info":[["circle",{"cx":"12","cy":"12","r":"9"}],["path",{"d":"M12 11v6M12 7h.01"}]],
  "key":[["circle",{"cx":"8","cy":"8","r":"5"}],["path",{"d":"m12 12 9 9m-4-4 3-3m-6 0 3-3"}]],
  "film":[["rect",{"x":"3","y":"4","width":"18","height":"16","rx":"2"}],["path",{"d":"M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"}]],
  "expand":[["path",{"d":"M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"}]],
  "chevron-down":[["path",{"d":"m6 9 6 6 6-6"}]],
  "link":[["path",{"d":"m10 7 2-2a5 5 0 0 1 7 7l-2 2M14 17l-2 2a5 5 0 0 1-7-7l2-2m1 6 8-8"}]],
  "warning":[["path",{"d":"M12 3 2 21h20L12 3Zm0 6v5m0 3h.01"}]],
  "stop":[["rect",{"x":"6","y":"6","width":"12","height":"12","rx":"2"}]],
  "up":[["path",{"d":"m6 15 6-6 6 6"}]],
  "arrow-left":[["path",{"d":"M20 12H4m7-7-7 7 7 7"}]],
  "arrow-right":[["path",{"d":"M4 12h16m-7-7 7 7-7 7"}]],
  "trash":[["path",{"d":"M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"}]],
  "file":[["path",{"d":"M5 3h9l5 5v13H5V3Zm9 0v6h5M8 13h8m-8 4h8"}]],
  "user":[["circle",{"cx":"12","cy":"8","r":"4"}],["path",{"d":"M4 21v-2a8 8 0 0 1 16 0v2"}]],
  "tools":[["rect",{"x":"3","y":"3","width":"7","height":"7","rx":"1.5"}],["rect",{"x":"14","y":"3","width":"7","height":"7","rx":"1.5"}],["rect",{"x":"3","y":"14","width":"7","height":"7","rx":"1.5"}],["rect",{"x":"14","y":"14","width":"7","height":"7","rx":"1.5"}]],
  "menu":[["path",{"d":"M4 6h16M4 12h16M4 18h16"}]],
  "star":[["path",{"d":"M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.2 5.9-.9Z","fill":"currentColor"}]],
  "star-outline":[["path",{"d":"M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.2 5.9-.9Z"}]],
  "bolt":[["path",{"d":"M13 2L4 14h7l-1 8 9-12h-7l1-8Z"}]],
  "balance":[["path",{"d":"M12 4v16M5 8h14M6 8l-3 6h6l-3-6Zm12 0-3 6h6l-3-6ZM8 20h8"}]],
  "codex":[["path",{"d":"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13Z"}],["path",{"d":"M4 18.5A2.5 2.5 0 0 1 6.5 16H20M9 7h7M9 11h5"}]],
 };
 const svgNS = 'http://www.w3.org/2000/svg';
 const workspaceIcons = {home:'home',builder:'builder',studio:'studio',lab:'search',gallery:'gallery',codex:'codex'};
 const glyphIcons = new Map([
  ['🎲','random'],['🔒','lock'],['🔓','unlock'],['📌','pin'],['⬇','download'],['💾','save'],['🗑','trash'],['🎨','generate'],
  ['🔑','key'],['🕒','history'],['🔍','search'],['📋','copy'],['＋','plus'],['⚙','settings'],['🖼','image'],['↩','undo'],['↺','reset'],['↻','reset'],['‹','back'],['›','forward'],['↗','arrow-right'],['⋮','more'],['⋯','more'],['✕','close'],['×','close'],['🕰','history'],['←','arrow-left'],['→','arrow-right'],['ⓘ','info'],['⚠','warning'],['✓','check'],['✔','check'],['⛶','expand'],['☰','menu'],['★','star'],['☆','star-outline'],['⚡','bolt'],['⚖','balance'],['☷','builder'],['♧','lab'],['▧','gallery'],['▤','codex']
 ]);
 const labelIcons = [
  [/^(?:완료|확인|선택 완료|.* 적용|적용)$/,'check'],
  [/^(?:복사|개별UC|메모용 전체)$/,'copy'],
  [/^(?:저장|화풍 저장|앱 HTML 저장|설정 백업 저장)$/,'save'],
  [/^(?:되돌리기|Undo)$/,'undo'],[/^(?:초기화|전체 초기화)$/,'reset'],
  [/^(?:핀|핀 해제)$/,'pin'],[/^(?:삭제|선택 삭제|비우기)$/,'trash'],
  [/^(?:생성|생성 중…|다시 생성|썸네일 만들기)$/,'generate'],
  [/^(?:다운로드|원본 저장)$/,'download'],[/^(?:설정)$/,'settings'],[/^편집$/,'edit'],[/^확대$/,'expand'],[/^중지$/,'stop']
 ];
 const controls = '.chip[data-val],#group-cloth-state,.d32-facet,.d3-tile,input[type=search],input.pose-search,button,.rd-more,.rd-v30-icon,.rd-v30-launch-icon,.rd-v30-launch-arrow,.rd302-arrow,.rd-pin-badge,#rd-left .icon-btn,.rd-st-head > b,#rd-nai-settings summary > span:first-child,#rd-gal-heading';
 function addShape(parent,[tag,attributes,children=[]]) {
  const element = document.createElementNS(svgNS,tag);
  for (const [attr,value] of Object.entries(attributes)) element.setAttribute(attr,value);
  for (const child of children) addShape(element,child);
  parent.append(element);
 }
 function icon(name) {
  const svg = document.createElementNS(svgNS,'svg');
  for (const [attr,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'hf015-icon','data-icon':name,'data-rd-ephemeral':''})) svg.setAttribute(attr,value);
  if(name==='studio'||name==='generate')svg.setAttribute('stroke','none');
  for (const shape of approvedIcons[name]) addShape(svg,shape);
  return svg;
 }
 const sprite = document.createElementNS(svgNS,'svg');
 sprite.setAttribute('viewBox','0 0 24 24');
 sprite.setAttribute('width','0');
 sprite.setAttribute('height','0');
 sprite.style.position='absolute';
 sprite.setAttribute('aria-hidden','true');
 addShape(sprite,["symbol",{"id":"mb-studio","viewBox":"0 0 24 24"},[["defs",{},[["mask",{"id":"mb-aperture-cut","maskUnits":"userSpaceOnUse","x":"0","y":"0","width":"24","height":"24"},[["rect",{"width":"24","height":"24","fill":"white"}],["circle",{"cx":"12","cy":"12","r":"3.233333333333333","fill":"black"}]]]]],["g",{"mask":"url(#mb-aperture-cut)","fill":"currentColor","stroke":"none"},[["g",{"transform":"translate(12 12) scale(.3333333333)"},[["path",{"transform":"rotate(0)","d":"M-4 -30 A30 30 0 0 1 24 -18 L7 12 L-4 -7Z"}],["path",{"transform":"rotate(60)","d":"M-4 -30 A30 30 0 0 1 24 -18 L7 12 L-4 -7Z"}],["path",{"transform":"rotate(120)","d":"M-4 -30 A30 30 0 0 1 24 -18 L7 12 L-4 -7Z"}],["path",{"transform":"rotate(180)","d":"M-4 -30 A30 30 0 0 1 24 -18 L7 12 L-4 -7Z"}],["path",{"transform":"rotate(240)","d":"M-4 -30 A30 30 0 0 1 24 -18 L7 12 L-4 -7Z"}],["path",{"transform":"rotate(300)","d":"M-4 -30 A30 30 0 0 1 24 -18 L7 12 L-4 -7Z"}]]]]]]]);
 B.prepend(ep(sprite));
 const optionPictures={"count":{"solo":["-10 0 100 70",[["g",{"transform":"translate(32.5 9)"},[["g",{"transform":"translate(0 0)","data-figure":"female"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"}],["path",{"d":"M4.8 17 L0.6 32 M10.2 17 L14.4 32","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M4.6 39 V53.4 M10.4 39 V53.4","fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round"}]]]]]]],"1:1":["-10 0 100 70",[["g",{"transform":"translate(24.5 9)"},[["g",{"transform":"translate(0 0)","data-figure":"female"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"}],["path",{"d":"M4.8 17 L0.6 32 M10.2 17 L14.4 32","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M4.6 39 V53.4 M10.4 39 V53.4","fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round"}]]],["g",{"transform":"translate(16 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]]]]]],"1:2":["-10 0 100 70",[["g",{"transform":"translate(16.5 9)"},[["g",{"transform":"translate(0 0)","data-figure":"female"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"}],["path",{"d":"M4.8 17 L0.6 32 M10.2 17 L14.4 32","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M4.6 39 V53.4 M10.4 39 V53.4","fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round"}]]],["g",{"transform":"translate(16 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(32 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]]]]]],"1:3":["-10 0 100 70",[["g",{"transform":"translate(8.5 9)"},[["g",{"transform":"translate(0 0)","data-figure":"female"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"}],["path",{"d":"M4.8 17 L0.6 32 M10.2 17 L14.4 32","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M4.6 39 V53.4 M10.4 39 V53.4","fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round"}]]],["g",{"transform":"translate(16 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(32 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(48 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]]]]]],"1:4":["-10 0 100 70",[["g",{"transform":"translate(0.5 9)"},[["g",{"transform":"translate(0 0)","data-figure":"female"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"}],["path",{"d":"M4.8 17 L0.6 32 M10.2 17 L14.4 32","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M4.6 39 V53.4 M10.4 39 V53.4","fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round"}]]],["g",{"transform":"translate(16 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(32 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(48 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(64 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]]]]]],"1:5":["-10 0 100 70",[["g",{"transform":"translate(-7.5 9)"},[["g",{"transform":"translate(0 0)","data-figure":"female"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"}],["path",{"d":"M4.8 17 L0.6 32 M10.2 17 L14.4 32","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M4.6 39 V53.4 M10.4 39 V53.4","fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round"}]]],["g",{"transform":"translate(16 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(32 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(48 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(64 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]],["g",{"transform":"translate(80 0)","data-figure":"male"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"}],["path",{"d":"M3 15 H12 L15 20 L13 34 H10.8 L10.8 24 H10 L11.7 39 L11 55 H8 L7.5 38 L7 55 H4 L3.3 39 L5 24 H4.2 V34 H2 L0 20Z","fill":"currentColor"}]]]]]]]},"lens":{"none":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"14","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M22 34 42 14"}]]],"fish-eye lens":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"15","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["ellipse",{"cx":"32","cy":"24","rx":"7","ry":"15","fill":"none","stroke":"currentColor","stroke-width":"1.8"}],["ellipse",{"cx":"32","cy":"24","rx":"15","ry":"7","fill":"none","stroke":"currentColor","stroke-width":"1.8"}]]],"wide angle":["0 0 64 48",[["rect",{"x":"10","y":"12","width":"44","height":"24","rx":"4","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","d":"M16 18l5 6-5 6M48 18l-5 6 5 6"}]]],"dutch angle":["0 0 64 48",[["g",{"transform":"rotate(-14 32 24)"},[["rect",{"x":"14","y":"12","width":"36","height":"24","rx":"3","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["circle",{"cx":"32","cy":"24","r":"5","fill":"currentColor"}]]]]],"depth of field, blurry background":["0 0 64 48",[["circle",{"cx":"26","cy":"24","r":"9","fill":"currentColor"}],["circle",{"cx":"44","cy":"16","r":"5","fill":"currentColor","opacity":".4"}],["circle",{"cx":"46","cy":"31","r":"6","fill":"currentColor","opacity":".25"}]]]},"gaze":{"looking at viewer":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","d":"M12 24s8-10 20-10 20 10 20 10-8 10-20 10-20-10-20-10Z"}],["circle",{"cx":"32","cy":"24","r":"5","fill":"currentColor"}]]],"looking away":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","d":"M12 24s8-10 20-10 20 10 20 10-8 10-20 10-20-10-20-10Z"}],["circle",{"cx":"41","cy":"24","r":"4.5","fill":"currentColor"}]]],"looking at another":["0 0 64 48",[["circle",{"cx":"21","cy":"20","r":"6","fill":"currentColor"}],["circle",{"cx":"44","cy":"20","r":"6","fill":"currentColor","opacity":".45"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M29 20h8m-3-3 3 3-3 3"}]]],"looking up":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","d":"M12 27s8-10 20-10 20 10 20 10-8 10-20 10-20-10-20-10Z"}],["circle",{"cx":"32","cy":"23","r":"4.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","d":"M32 7v6m-3-3 3-3 3 3"}]]],"looking back":["0 0 64 48",[["circle",{"cx":"28","cy":"16","r":"6","fill":"currentColor"}],["path",{"fill":"currentColor","d":"M18 38c0-7 4-12 10-12h4c6 0 10 5 10 12H18Z"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M40 16h10m-4-4 4 4-4 4"}]]]},"cloth-state":{"default_clothed":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 10 14 14 10 24l6 3 4-7v20h24V20l4 7 6-3-4-10-8-4-4 4h-12l-4-4Z"}],["path",{"fill":"none","stroke":"#171126","stroke-width":"1.8","d":"M32 14v26"}]]],"open jacket":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 9 13 13l-3 11 6 2 3-7v21h10V15l-7-6Zm20 0 9 4 3 11-6 2-3-7v21H35V15l7-6Z"}]]],"open clothes":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 9 13 13l-3 10 6 2 3-6v21h11l2-24-10-7Zm20 0 9 4 3 10-6 2-3-6v21H34l-2-24 10-7Z"}]]],"disheveled clothes":["0 0 64 48",[["path",{"fill":"currentColor","d":"M21 10 12 15l-2 9 6 2 4-6v19l11-3 3 4 10-2V20l5 5 5-4-4-10-8-3-6 7-4-4-3 5-8-6Z"}]]],"torn clothes":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 9 14 13l-4 10 6 3 4-6v19h24V20l4 6 6-3-4-10-8-4-4 4h-12l-4-4Z"}],["path",{"fill":"none","stroke":"#171126","stroke-width":"2.2","stroke-linejoin":"round","d":"M26 18l5 5-4 5 6 6"}]]],"scarf pull":["0 0 64 48",[["path",{"fill":"currentColor","d":"M18 14c0-3 6-5 14-5s14 2 14 5v7c0 3-6 5-14 5s-14-2-14-5v-7Zm22 10h7v16l-7-4V24Z"}]]]},"outfit-addon":{"choker":["0 0 64 48",[["path",{"fill":"currentColor","d":"M16 18c0-3 7-5 16-5s16 2 16 5v6c0 3-7 5-16 5s-16-2-16-5v-6Z"}],["circle",{"cx":"32","cy":"31","r":"4","fill":"none","stroke":"currentColor","stroke-width":"2.4"}]]],"glasses":["0 0 64 48",[["rect",{"x":"10","y":"17","width":"18","height":"13","rx":"4","fill":"none","stroke":"currentColor","stroke-width":"2.6"}],["rect",{"x":"36","y":"17","width":"18","height":"13","rx":"4","fill":"none","stroke":"currentColor","stroke-width":"2.6"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","d":"M28 23h8"}]]],"sunglasses":["0 0 64 48",[["rect",{"x":"10","y":"17","width":"18","height":"13","rx":"4","fill":"currentColor"}],["rect",{"x":"36","y":"17","width":"18","height":"13","rx":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","d":"M28 22h8"}]]]},"pose-preset":{"solo-masturbation":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"10","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 15v11l-12 6-3 7M32 26l12 6 3 7"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M25 18l7 9"}],["circle",{"cx":"32","cy":"28","r":"2.6","fill":"currentColor"}]]],"solo-dildo":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"10","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 15v10l-12 5-3 9M32 25l12 5 3 9"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M32 28v10"}],["circle",{"cx":"29.5","cy":"39","r":"2","fill":"currentColor"}],["circle",{"cx":"34.5","cy":"39","r":"2","fill":"currentColor"}]]],"solo-leg-lift":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"15","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 20v12M28 32l-13-13-4 11M36 32l13-13 4 11"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M26 22l-8 2M38 22l8 2"}]]],"solo-allfours":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M6 39h52"}],["circle",{"cx":"22","cy":"17","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 22l-3 15M22 24q10 3 21-2l2 15"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","d":"M27 14l4-3m-4 3 4 2"}]]],"solo-kneel-present":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M10 40h44"}],["circle",{"cx":"32","cy":"11","r":"4.2","fill":"currentColor"}],["path",{"fill":"currentColor","d":"M24 17h16l-2 12H26l-2-12Z"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M26 29l-8 9M38 29l8 9"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M24 19l-4 7M40 19l4 7"}]]],"solo-sit":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"11","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 16v12l-15 4-4 8M32 28l15 4 4 8"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M28 19l-10 15M36 19l10 15"}]]],"solo-squat":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M10 40h44"}],["circle",{"cx":"32","cy":"12","r":"4.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v10l-12-3-3 14M32 27l12-3 3 14"}]]],"solo-wall":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","opacity":".45","d":"M18 7v35"}],["circle",{"cx":"27","cy":"11","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M27 16v12l-2 13M27 28l14-4 4 10"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M27 18l-7 3"}]]],"solo-wand":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"10","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 15v10l-12 5-3 9M32 25l12 5 3 9"}],["circle",{"cx":"32","cy":"29","r":"4.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M35 32l10 8"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","stroke-linecap":"round","d":"M24 26l-2-3M40 26l2-3"}]]],"solo-machine":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M6 39h52"}],["circle",{"cx":"13","cy":"27","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 31h12l8-9 6 11"}],["rect",{"x":"46","y":"21","width":"12","height":"14","rx":"2.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M46 28H33"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","d":"M36 22l-3 2 3 2"}]]],"solo-plug":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M6 39h52"}],["circle",{"cx":"14","cy":"29","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 33l13-2 7-4 13 8"}],["path",{"fill":"currentColor","d":"M42 20l4-6 3 4-7 2Z"}],["circle",{"cx":"48","cy":"14","r":"2.2","fill":"currentColor"}]]],"solo-beads":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M10 39h44"}],["circle",{"cx":"24","cy":"14","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 19l4 11 10 6M28 30l-7 7"}],["circle",{"cx":"37","cy":"26","r":"2","fill":"currentColor"}],["circle",{"cx":"42","cy":"23","r":"2","fill":"currentColor"}],["circle",{"cx":"47","cy":"20","r":"2","fill":"currentColor"}],["circle",{"cx":"52","cy":"17","r":"2.6","fill":"none","stroke":"currentColor","stroke-width":"1.8"}]]],"1v1-missionary":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"14","cy":"32","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 36h15l7-14 6 6"}]]],["g",{"opacity":".45"},[["circle",{"cx":"29","cy":"18","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 23l9 9 12 4M28 24l-5 10"}]]]]],"1v1-mating-press":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"14","cy":"33","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 36h13l-9-18 8-4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M38 19l-4 14 14 3M36 22l-10-2"}]]]]],"1v1-cowgirl":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"15","cy":"33","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","d":"M20 36h31"}]]],["g",{},[["circle",{"cx":"32","cy":"12","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v11l7 8M32 28l-8 7M31 20l-8 8"}]]]]],"1v1-rev-cowgirl":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"15","cy":"33","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","d":"M20 36h31"}]]],["g",{},[["circle",{"cx":"36","cy":"12","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M35 17l-3 11-7 8M32 28l9 7M35 20l8 8"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","d":"M42 10l4 2-4 2"}]]]]],"1v1-doggy":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"18","cy":"20","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 25l-2 13M19 26h15l1 12"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 19l-6 10 9 9M41 21l-9 4"}]]]]],"1v1-prone":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"13","cy":"34","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","d":"M18 36h34"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M28 27l12 4 12 2M26 28l-4 7"}]]]]],"1v1-spooning":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"16","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M20 27h16l10 5"}]]],["g",{},[["circle",{"cx":"21","cy":"30","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 33h15l9-5 5 8"}]]]]],"1v1-anal":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"17","cy":"24","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 29l-2 9M19 30l14-6 1 14"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 19l-6 9 9 10M41 21l-9 3"}]]],["circle",{"cx":"34","cy":"23","r":"2.2","fill":"currentColor"}]]],"1v2-dp-cowgirl":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"34","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M18 37h28"}]]],["g",{"opacity":".45"},[["circle",{"cx":"49","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M48 19l-7 11 9 8M46 21l-9 3"}]]],["g",{},[["circle",{"cx":"31","cy":"12","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 17v12l8 8M31 29l-8 8M30 21l-8 6"}]]]]],"1v2-spitroast":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"12","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M11 17v22M12 21l9 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M51 19l-6 10 8 10M49 21l-9 4"}]]],["g",{},[["circle",{"cx":"24","cy":"22","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 27l-2 12M25 27h15l1 12"}]]]]],"1v2-mating-dp":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"35","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M17 37h34"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"11","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 16l-6 11 14 4M41 18l-11 1"}]]],["g",{},[["circle",{"cx":"17","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 28h14l-7-13 8-3"}]]]]],"1v2-wall-dp":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","opacity":".32","d":"M9 5v37"}],["g",{"opacity":".45"},[["circle",{"cx":"19","cy":"11","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M19 16v24M20 22l9 4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"47","cy":"11","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M47 16l-4 12 4 12M45 20l-9 4"}]]],["g",{},[["circle",{"cx":"33","cy":"13","r":"3.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M33 18v10l-9 3M33 28l9 2 2 7"}]]]]],"1v2-vibrator-sex":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M42 19l-6 11 13 6"}]]],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"14","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M12 19v19M14 23l13 5"}]]],["g",{},[["circle",{"cx":"20","cy":"32","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 36h13l6-12 6 6"}]]],["circle",{"cx":"29","cy":"29","r":"2.5","fill":"currentColor"}]]],"1v2-bed-side":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M11 19v19M13 24l8 5"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"15","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M44 20l-6 10 13 6"}]]],["g",{},[["circle",{"cx":"23","cy":"31","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M27 35h12l6-12 6 6"}]]]]],"1v2-cowgirl-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"34","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M17 37h26"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"11","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M52 16v23M50 20l-9 2"}]]],["g",{},[["circle",{"cx":"38","cy":"19","r":"3.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M35 23l-6 8-7 6M29 31l9 6M39 21h7"}]]]]],"1v2-double-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M13 16v23"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M51 16v23"}]]],["g",{},[["circle",{"cx":"32","cy":"19","r":"3.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 24v12l-7 3M32 36l7 3M32 26l-14-3M32 26l14-3"}]]]]],"1v2-doggy":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"18","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M13 23l-2 15h8M15 25l10 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M50 19l-6 10 8 9M48 21l-9 4"}]]],["g",{},[["circle",{"cx":"25","cy":"21","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 26l-1 13M26 27h14l1 12"}]]]]],"multi-dp-surround":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"38","cy":"10","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M38 14v18"}]]],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"13","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M11 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"53","cy":"13","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M53 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"22","cy":"36","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M26 38h16"}]]],["g",{},[["circle",{"cx":"32","cy":"15","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 20v12l-7 6M32 32l7 6M32 23l-15 2M32 23l15 2"}]]]]],"multi-spitroast":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"54","cy":"12","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M54 16v22"}],["circle",{"cx":"60","cy":"14","r":"2.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","d":"M60 18v20"}]]],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"12","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M10 17v22M11 21l8 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"45","cy":"14","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","stroke-linejoin":"round","d":"M44 19l-5 10 7 9"}]]],["g",{},[["circle",{"cx":"22","cy":"22","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 27l-2 12M23 27h13l1 12"}]]]]],"multi-mating-surround":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"24","cy":"10","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M24 14l-3 12"}],["circle",{"cx":"55","cy":"14","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M55 18v20"}]]],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"15","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M10 20v19M12 24l8 5"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"13","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 18l-5 13 12 4"}]]],["g",{},[["circle",{"cx":"22","cy":"32","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M26 36h11l-7-15 7-3"}]]]]],"multi-wall-surround":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","opacity":".32","d":"M9 5v37"}],["g",{"opacity":".26"},[["circle",{"cx":"47","cy":"12","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M47 16v23"}],["circle",{"cx":"56","cy":"13","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M56 17v22"}]]],["g",{"opacity":".45"},[["circle",{"cx":"34","cy":"11","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M34 16l-4 12 4 12M32 20l-9 3"}]]],["g",{},[["circle",{"cx":"18","cy":"13","r":"3.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 18v11l-1 11M18 29l10-3 2 9"}]]]]],"1v5-full-service":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"23","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M23 13l5 7"}],["circle",{"cx":"41","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M41 13l-5 7"}]]],["g",{"opacity":".45"},[["circle",{"cx":"9","cy":"14","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M9 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"55","cy":"14","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M55 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"20","cy":"36","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M24 38h18"}]]],["g",{},[["circle",{"cx":"32","cy":"17","r":"3.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 22v10l-7 6M32 32l7 6M32 24l-16 1M32 24l16 1"}]]]]],"1v5-air-lift":["0 0 64 48",[["g",{"opacity":".26"},[["circle",{"cx":"10","cy":"18","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M10 22v19"}],["circle",{"cx":"54","cy":"18","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M54 22v19"}]]],["g",{"opacity":".45"},[["circle",{"cx":"21","cy":"22","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M21 26v15M21 27l-3-8"}],["circle",{"cx":"32","cy":"23","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M32 27v14"}],["circle",{"cx":"43","cy":"22","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M43 26v15M43 27l3-8"}]]],["g",{},[["circle",{"cx":"17","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 14q10 5 20 0l8-5M36 16l9 5"}]]]]],"1v5-human-restraint":["0 0 64 48",[["rect",{"x":"6","y":"6","width":"52","height":"36","rx":"5","fill":"none","stroke":"currentColor","stroke-width":"1.4","opacity":".22"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"12","r":"2.9","fill":"currentColor"}],["circle",{"cx":"51","cy":"12","r":"2.9","fill":"currentColor"}],["circle",{"cx":"13","cy":"36","r":"2.9","fill":"currentColor"}],["circle",{"cx":"51","cy":"36","r":"2.9","fill":"currentColor"}]]],["g",{"opacity":".26"},[["circle",{"cx":"32","cy":"34","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M32 37v5"}]]],["g",{},[["circle",{"cx":"32","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v11M32 20l-14-5M32 20l14-5M32 28l-14 7M32 28l14 7"}]]]]],"1v5-filming-mix":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"10","cy":"15","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M10 19v20"}]]],["g",{"opacity":".45"},[["circle",{"cx":"20","cy":"14","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M20 19l4 11-4 9"}],["circle",{"cx":"38","cy":"14","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M38 19l-4 11 5 9"}]]],["g",{},[["circle",{"cx":"29","cy":"18","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M29 23v10l-6 5M29 33l6 5"}]]],["g",{"opacity":".45"},[["circle",{"cx":"54","cy":"14","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M54 19v20"}]]],["rect",{"x":"44","y":"19","width":"8","height":"6","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"1.8"}],["circle",{"cx":"48","cy":"22","r":"1.3","fill":"currentColor"}]]],"1v5-sandwich-stack":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"56","cy":"14","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M56 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"9","cy":"15","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M9 20v19M11 24l8 3"}]]],["g",{"opacity":".45"},[["circle",{"cx":"18","cy":"36","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","d":"M22 38h25"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"11","r":"3.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","stroke-linejoin":"round","d":"M42 16l-5 10 12 4"}]]],["g",{},[["circle",{"cx":"20","cy":"24","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 27h15l-5-11 7-2"}]]]]]},"category":{"standing":["0 0 80 70",[["circle",{"cx":"40","cy":"10","r":"7","fill":"currentColor"}],["path",{"d":"M34 21 H46 L51 44 H29Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M33 25 L23 42 M47 25 L57 42 M35 44 L34 64 M45 44 L46 64","fill":"none","stroke":"currentColor","stroke-width":"6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"sitting":["0 0 80 70",[["circle",{"cx":"31","cy":"12","r":"7","fill":"currentColor"}],["path",{"d":"M25 23 H37 L42 44 H25Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M31 29 L41 41 L54 41 M32 43 L54 45 L54 64","fill":"none","stroke":"currentColor","stroke-width":"6","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M19 26 V48 H61 V66 M19 48 V66","fill":"none","stroke":"currentColor","stroke-width":"1.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"lying":["0 0 80 70",[["circle",{"cx":"12","cy":"48","r":"7","fill":"currentColor"}],["path",{"d":"M23 43 H46 L52 57 H23Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M25 47 L37 58 L52 58 M48 47 L72 55 M48 55 L73 62","fill":"none","stroke":"currentColor","stroke-width":"6","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M5 65 H75","fill":"none","stroke":"currentColor","stroke-width":"1.5","stroke-linecap":"round","stroke-linejoin":"round"}]]]},"distance":{"얼굴 초근접":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"25 0 30 27","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"상반신":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"14 0 52 47","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"반신":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"9 0 62 56","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"전신":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"0 0 80 72","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"와이드 샷":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"-20 -16 120 108","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"와이드 전신":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"-20 -16 120 108","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]]},"angle":{"정면":["0 0 80 70",[["circle",{"cx":"40","cy":"23","r":"15","fill":"currentColor"}],["path",{"d":"M34 39 H46 Q64 43 68 65 H12 Q16 43 34 39Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}],["circle",{"cx":"34","cy":"23","r":"2","fill":"var(--chip-cut,#20202b)"}],["circle",{"cx":"46","cy":"23","r":"2","fill":"var(--chip-cut,#20202b)"}]]],"측면":["0 0 80 70",[["path",{"d":"M25 28 Q25 8 43 8 Q60 10 58 31 L66 39 L58 43 L56 52 H42 L40 58 H32 L35 46 Q25 40 25 28Z M32 57 H48 Q62 60 66 67 H14 Q18 60 32 57Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}]]],"뒤에서":["0 0 80 70",[["circle",{"cx":"40","cy":"23","r":"15","fill":"currentColor"}],["path",{"d":"M34 39 H46 Q64 43 68 65 H12 Q16 43 34 39Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}]]],"위에서":["0 0 80 70",[["ellipse",{"cx":"40","cy":"36","rx":"26","ry":"14","fill":"currentColor"}],["circle",{"cx":"40","cy":"36","r":"10","fill":"var(--chip-cut,#20202b)"}],["path",{"d":"M11 13 V5 H19 M61 5 H69 V13 M69 57 V65 H61 M19 65 H11 V57","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}]]],"아래에서":["0 0 80 70",[["circle",{"cx":"40","cy":"23","r":"15","fill":"currentColor"}],["path",{"d":"M34 39 H46 Q64 43 68 65 H12 Q16 43 34 39Z","fill":"currentColor","stroke":"none","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}],["rect",{"x":"4","y":"48","width":"16","height":"12","rx":"2","fill":"none"}],["path",{"d":"M5 47 H19 V59 H5Z M20 49 L30 35","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round"}]]]}};
 // Production pictogram pack: 38 approved shapes, exact group/value mappings.
 const productionPictures={"light":{"bright lighting":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"9","fill":"currentColor"}],["path",{"d":"M32 7 V11 M32 37 V41 M15 24 H19 M45 24 H49 M20 12 L23 15 M41 33 L44 36 M44 12 L41 15 M23 33 L20 36","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"dark, dim lighting, dark background":["0 0 64 48",[["path",{"d":"M22 10 H42 L46 21 H18 Z","fill":"currentColor"}],["path",{"d":"M32 21 V39 M24 39 H40","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M18 21 L9 41 H55 L46 21 Z","fill":"currentColor","opacity":".2"}]]],"window light":["0 0 64 48",[["rect",{"x":"14","y":"8","width":"36","height":"30","rx":"3","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M32 8 V38 M14 23 H50","stroke":"currentColor","stroke-width":"2"}],["path",{"d":"M18 14 L8 38 M34 14 L22 42 M48 18 L36 42","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","opacity":".32"}]]],"sunset":["0 0 64 48",[["path",{"d":"M10 31 H54","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M21 31 A11 11 0 0 1 43 31 Z","fill":"currentColor"}],["path",{"d":"M32 10 V15 M17 16 L20 19 M47 16 L44 19","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M16 36 H48 M22 41 H42","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","opacity":".42"}]]]},"gaze":{"looking at another":["0 0 64 48",[["path",{"d":"M8 24 Q20 14 32 24 Q20 34 8 24 Z","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linejoin":"round"}],["circle",{"cx":"24","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"d":"M35 24 H42 M39 21 L42 24 L39 27","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","opacity":".7"}],["circle",{"cx":"51","cy":"18","r":"4.5","fill":"currentColor","opacity":".45"}],["path",{"d":"M44 35 C45 28 48 26 51 26 C54 26 57 28 58 35 Z","fill":"currentColor","opacity":".45"}]]],"looking back":["0 0 64 48",[["circle",{"cx":"28","cy":"17","r":"6.5","fill":"currentColor"}],["path",{"d":"M16 39 C18 29 22 26 28 26 C34 26 38 29 40 39 Z","fill":"currentColor","opacity":".48"}],["path",{"d":"M39 14 C50 16 51 27 40 29 M44 25 L40 29 L44 33","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}]]]},"expr-mode":{"pleasure":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"16","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M21 20 Q24.5 16.5 28 20 M36 20 Q39.5 16.5 43 20","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M19 25 L22 27 M23 25 L26 27 M38 25 L41 27 M42 25 L45 27","stroke":"currentColor","stroke-width":"1.6","stroke-linecap":"round","opacity":".5"}],["ellipse",{"cx":"32","cy":"31","rx":"4.2","ry":"3.2","fill":"currentColor"}]]],"resist":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"16","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M21 17 L27 20 L21 23 M43 17 L37 20 L43 23","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M26 32 Q29 29.5 32 32 Q35 34.5 38 32","fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round"}],["path",{"d":"M44 25 C46 28 46 30 44 31.5 C42 30 42 28 44 25 Z","fill":"currentColor","opacity":".75"}]]],"tease":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"16","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["circle",{"cx":"24.5","cy":"20","r":"2.2","fill":"currentColor"}],["path",{"d":"M36 20 Q39.5 17 43 20","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M24 29 Q32 34 40 29","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M31 32 C31 36.5 36 36.5 36 31.5","fill":"currentColor","opacity":".75"}]]]},"bind":{"bound wrists":["0 0 64 48",[["path",{"d":"M18 10 L25 22 V38 M46 10 L39 22 V38","fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","opacity":".38"}],["path",{"d":"M21 22 H43 M21 26.5 H43 M21 31 H43","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["circle",{"cx":"32","cy":"26.5","r":"3","fill":"currentColor"}]]],"bound arms, arms behind back":["0 0 64 48",[["circle",{"cx":"32","cy":"11","r":"4.5","fill":"currentColor","opacity":".45"}],["path",{"d":"M23 19 L17 28 L27 33 M41 19 L47 28 L37 33","fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","stroke-linejoin":"round","opacity":".5"}],["path",{"d":"M25 31 H39 M25 35 H39","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round"}]]],"bound ankles":["0 0 64 48",[["path",{"d":"M23 10 V31 L16 38 M41 10 V31 L48 38","fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","opacity":".38"}],["path",{"d":"M19 24 H45 M19 28.5 H45","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round"}],["circle",{"cx":"32","cy":"26.2","r":"2.8","fill":"currentColor"}]]],"rope":["0 0 64 48",[["ellipse",{"cx":"32","cy":"24","rx":"16","ry":"11","fill":"none","stroke":"currentColor","stroke-width":"3.2"}],["ellipse",{"cx":"32","cy":"24","rx":"11","ry":"6.5","fill":"none","stroke":"currentColor","stroke-width":"2.4","opacity":".55"}],["path",{"d":"M44 31 L52 38 M20 17 L13 11","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]],"shibari":["0 0 64 48",[["path",{"d":"M20 9 H44 L47 39 H17 Z","fill":"currentColor","opacity":".18"}],["path",{"d":"M20 14 H44 M19 24 H45 M18 34 H46 M32 10 L21 24 L32 38 L43 24 Z","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linejoin":"round"}]]],"handcuffs":["0 0 64 48",[["circle",{"cx":"19","cy":"26","r":"9","fill":"none","stroke":"currentColor","stroke-width":"3"}],["circle",{"cx":"45","cy":"26","r":"9","fill":"none","stroke":"currentColor","stroke-width":"3"}],["path",{"d":"M28 24 H36 M29 21 L35 21","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["circle",{"cx":"19","cy":"26","r":"2","fill":"currentColor","opacity":".5"}],["circle",{"cx":"45","cy":"26","r":"2","fill":"currentColor","opacity":".5"}]]],"ball gag":["0 0 64 48",[["path",{"d":"M9 24 H55","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","opacity":".5"}],["circle",{"cx":"32","cy":"24","r":"9.5","fill":"currentColor"}],["rect",{"x":"13","y":"20","width":"5","height":"8","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2"}],["rect",{"x":"46","y":"20","width":"5","height":"8","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2"}]]],"blindfold":["0 0 64 48",[["path",{"d":"M8 23 H56","stroke":"currentColor","stroke-width":"2.2","opacity":".45"}],["path",{"d":"M14 18 H50 C51 26 46 31 39 31 C35 31 33 28 32 26 C31 28 29 31 25 31 C18 31 13 26 14 18 Z","fill":"currentColor"}]]],"leash":["0 0 64 48",[["ellipse",{"cx":"32","cy":"17","rx":"15","ry":"6","fill":"none","stroke":"currentColor","stroke-width":"3"}],["circle",{"cx":"32","cy":"25","r":"3.5","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M32 28.5 C32 35 39 38 49 38","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]],"spreader bar":["0 0 64 48",[["path",{"d":"M14 24 H50","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"}],["circle",{"cx":"14","cy":"24","r":"6","fill":"none","stroke":"currentColor","stroke-width":"2.8"}],["circle",{"cx":"50","cy":"24","r":"6","fill":"none","stroke":"currentColor","stroke-width":"2.8"}],["path",{"d":"M26 20 V28 M38 20 V28","stroke":"currentColor","stroke-width":"2","opacity":".45"}]]],"crotch rope":["0 0 64 48",[["path",{"d":"M18 11 H46 L50 28 L44 39 H35 L32 29 L29 39 H20 L14 28 Z","fill":"currentColor","opacity":".2"}],["path",{"d":"M17 16 H47 M32 16 V36","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["circle",{"cx":"32","cy":"23","r":"2.6","fill":"currentColor"}],["circle",{"cx":"32","cy":"30","r":"2.6","fill":"currentColor"}]]],"breast bondage":["0 0 64 48",[["circle",{"cx":"25","cy":"24","r":"8","fill":"currentColor","opacity":".28"}],["circle",{"cx":"39","cy":"24","r":"8","fill":"currentColor","opacity":".28"}],["path",{"d":"M15 15 H49 M15 33 H49 M32 12 V36","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]]},"place":{"bedroom, bed sheet":["0 0 64 48",[["path",{"d":"M10 15 V38 M54 25 V38 M10 31 H54","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["rect",{"x":"14","y":"23","width":"11","height":"5","rx":"2.5","fill":"currentColor"}],["path",{"d":"M27 25 H52 V31 H27 Z","fill":"currentColor","opacity":".45"}]]],"hotel room, bed sheet":["0 0 64 48",[["rect",{"x":"12","y":"8","width":"40","height":"14","rx":"2","fill":"currentColor","opacity":".22"}],["path",{"d":"M16 18 V12 H22 V18 M28 18 V10 H36 V18 M42 18 V13 H48 V18","fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".6"}],["path",{"d":"M10 26 V39 M54 28 V39 M10 34 H54","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["rect",{"x":"14","y":"28","width":"12","height":"4","rx":"2","fill":"currentColor"}],["rect",{"x":"28","y":"29","width":"24","height":"5","rx":"1.5","fill":"currentColor","opacity":".5"}]]],"bathroom, steam":["0 0 64 48",[["path",{"d":"M10 25 H54 V31 C54 35 50 38 45 38 H19 C14 38 10 35 10 31 Z","fill":"currentColor","opacity":".7"}],["path",{"d":"M16 25 V12 C16 10 18 9 20 9 H25 L28 13","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M36 19 C35 16 38 14 37 11 M44 19 C43 16 46 14 45 11","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","opacity":".5"}]]],"onsen, steam":["0 0 64 48",[["ellipse",{"cx":"32","cy":"34","rx":"21","ry":"6.5","fill":"currentColor","opacity":".32"}],["path",{"d":"M11 34 C11 38 20 41 32 41 C44 41 53 38 53 34","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M22 26 C20 21 24 18 22 13 M32 24 C30 19 34 16 32 10 M42 26 C40 21 44 18 42 13","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"office, office chair":["0 0 64 48",[["rect",{"x":"13","y":"10","width":"22","height":"14","rx":"2","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M24 24 V28 M10 28 H40 M14 28 V39 M36 28 V39","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M46 17 V30 H54 M50 30 V39 M45 39 H55","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","opacity":".65"}]]],"classroom, school desk":["0 0 64 48",[["rect",{"x":"10","y":"8","width":"44","height":"16","rx":"2","fill":"currentColor","opacity":".24","stroke":"currentColor","stroke-width":"2"}],["path",{"d":"M17 15 H31 M17 19 H26","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","opacity":".7"}],["path",{"d":"M18 30 H46 M22 30 V40 M42 30 V40","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"alley, night":["0 0 64 48",[["path",{"d":"M8 8 L24 16 V36 L8 42 Z M56 8 L40 16 V36 L56 42 Z","fill":"currentColor","opacity":".28"}],["path",{"d":"M24 36 H40 M24 16 V36 M40 16 V36","stroke":"currentColor","stroke-width":"2"}],["circle",{"cx":"32","cy":"14","r":"3","fill":"currentColor"}],["path",{"d":"M32 17 L25 36 H39 Z","fill":"currentColor","opacity":".18"}]]],"living room, couch":["0 0 64 48",[["path",{"d":"M15 24 V16 C15 14 17 13 19 13 H45 C47 13 49 14 49 16 V24","fill":"currentColor","opacity":".32"}],["rect",{"x":"11","y":"23","width":"42","height":"12","rx":"3.5","fill":"currentColor","opacity":".82"}],["path",{"d":"M15 35 V39 M49 35 V39","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]],"kitchen, counter":["0 0 64 48",[["path",{"d":"M22 8 H42 L46 16 H18 Z","fill":"currentColor","opacity":".3"}],["path",{"d":"M10 26 H54 V39 H10 Z","fill":"currentColor","opacity":".22"}],["path",{"d":"M10 26 H54 M26 26 V39 M38 26 V39","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M18 26 V20 C18 18 21 18 22 20","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}]]],"locker room, steam":["0 0 64 48",[["rect",{"x":"11","y":"9","width":"13","height":"29","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2.1"}],["rect",{"x":"25.5","y":"9","width":"13","height":"29","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2.1"}],["rect",{"x":"40","y":"9","width":"13","height":"29","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2.1"}],["path",{"d":"M14.5 14 H20.5 M29 14 H35 M43.5 14 H49.5 M14.5 18 H20.5 M29 18 H35 M43.5 18 H49.5","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","opacity":".55"}],["circle",{"cx":"21","cy":"25","r":"1.3","fill":"currentColor"}],["circle",{"cx":"35.5","cy":"25","r":"1.3","fill":"currentColor"}],["circle",{"cx":"50","cy":"25","r":"1.3","fill":"currentColor"}]]],"car interior":["0 0 64 48",[["path",{"d":"M12 22 L17 11 H47 L52 22 Z","fill":"currentColor","opacity":".2","stroke":"currentColor","stroke-width":"2.2","stroke-linejoin":"round"}],["path",{"d":"M10 24 H54 V38 H10 Z","fill":"currentColor","opacity":".18"}],["circle",{"cx":"23","cy":"30","r":"7","fill":"none","stroke":"currentColor","stroke-width":"2.5"}],["path",{"d":"M17 30 H29 M23 30 V37","stroke":"currentColor","stroke-width":"2"}],["rect",{"x":"37","y":"25","width":"12","height":"12","rx":"3","fill":"currentColor","opacity":".55"}]]],"rooftop, night":["0 0 64 48",[["path",{"d":"M10 22 H54 M10 38 H54 M16 22 V38 M26 22 V38 M38 22 V38 M48 22 V38","stroke":"currentColor","stroke-width":"2","opacity":".65"}],["path",{"d":"M10 28 L20 38 M22 22 L38 38 M38 22 L54 38 M20 22 L10 32 M38 22 L22 38 M54 22 L38 38","stroke":"currentColor","stroke-width":"1.4","opacity":".28"}],["path",{"d":"M44 8 A6.5 6.5 0 1 0 50 16 A5 5 0 1 1 44 8 Z","fill":"currentColor"}],["circle",{"cx":"20","cy":"12","r":"1.8","fill":"currentColor","opacity":".75"}]]]}};
 for(const [group,pictures] of Object.entries(productionPictures))Object.assign(optionPictures[group]??={},pictures);
 // Scene R3: approved camera distance and angle pictograms, UI only.
 const scenePictures={"distance":{"원근 밀착":["0 0 80 70",[["path",{"d":"M10 17 V9 H18 M62 9 H70 V17 M70 53 V61 H62 M18 61 H10 V53","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","stroke-linejoin":"round","opacity":".55"}],["path",{"d":"M15 62 L32 22 M65 62 L48 22","fill":"none","stroke":"currentColor","stroke-width":"1.3","stroke-dasharray":"2.5 3","opacity":".22"}],["circle",{"cx":"40","cy":"16.5","r":"5.2","fill":"currentColor","opacity":".42"}],["path",{"d":"M30 28 C32 24 36 23 40 23 C44 23 48 24 50 28 L53 38 H27 Z","fill":"currentColor","opacity":".36"}],["circle",{"cx":"34.5","cy":"33.5","r":"5","fill":"currentColor","opacity":".68"}],["circle",{"cx":"45.5","cy":"33.5","r":"5","fill":"currentColor","opacity":".68"}],["path",{"d":"M16 62 L24 44 C29 49 34 51 40 51 C46 51 51 49 56 44 L64 62 H50 L44 53 H36 L30 62 Z","fill":"currentColor","opacity":".95"}],["circle",{"cx":"40","cy":"50.5","r":"3.6","fill":"none","stroke":"currentColor","stroke-width":"2.2"}]]],"가슴 초근접":["0 0 80 70",[["path",{"d":"M12 17 V8 H21 M59 8 H68 V17 M68 53 V62 H59 M21 62 H12 V53","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M35 11 H45 V16 C53 17 59 22 61 30 L57 56 H23 L19 30 C21 22 27 17 35 16 Z","fill":"currentColor","opacity":".28"}],["circle",{"cx":"31.5","cy":"36.5","r":"9.5","fill":"currentColor"}],["circle",{"cx":"48.5","cy":"36.5","r":"9.5","fill":"currentColor"}],["path",{"d":"M22.5 39 C25 47 36 47 40 41 C44 47 55 47 57.5 39","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"결합부 초근접":["0 0 80 70",[["path",{"d":"M12 17 V8 H21 M59 8 H68 V17 M68 53 V62 H59 M21 62 H12 V53","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M27 13 H53 C57 21 61 29 61 38 L57 57 H47 L40 42 L33 57 H23 L19 38 C19 29 23 21 27 13 Z","fill":"currentColor","opacity":".32"}],["path",{"d":"M25 27 L40 44 L55 27","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","stroke-linejoin":"round"}],["circle",{"cx":"40","cy":"36","r":"4.2","fill":"currentColor"}],["path",{"d":"M40 42 V50","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"엉덩이 초근접":["0 0 80 70",[["path",{"d":"M12 17 V8 H21 M59 8 H68 V17 M68 53 V62 H59 M21 62 H12 V53","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M30 13 H50 L54 24 C61 32 62 47 52 54 C46 57 42 54 40 50 C38 54 34 57 28 54 C18 47 19 32 26 24 Z","fill":"currentColor","opacity":".88"}],["path",{"d":"M40 22 V48","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","opacity":".3"}]]],"허벅지 초근접":["0 0 80 70",[["path",{"d":"M12 17 V8 H21 M59 8 H68 V17 M68 53 V62 H59 M21 62 H12 V53","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M21 14 H59 C60 28 57 44 54 57 H44 C43 44 42 33 40 26 C38 33 37 44 36 57 H26 C23 44 20 28 21 14 Z","fill":"currentColor","opacity":".9"}]]],"와이드 전신":["0 0 80 70",[["path",{"d":"M7 18 V10 H16 M64 10 H73 V18 M73 52 V60 H64 M16 60 H7 V52","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M13 52 H67","fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","opacity":".3"}],["circle",{"cx":"40","cy":"21","r":"4.5","fill":"currentColor"}],["path",{"d":"M36 27 H44 L47 41 H43 L42.5 52 H37.5 L37 41 H33 Z","fill":"currentColor"}],["path",{"d":"M18 35 H26 M54 35 H62","fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","opacity":".35"}]]]},"angle":{"1인칭 POV":["0 0 80 70",[["path",{"d":"M12 24 Q40 7 68 24 Q40 41 12 24 Z","fill":"none","stroke":"currentColor","stroke-width":"2.5","stroke-linejoin":"round"}],["circle",{"cx":"40","cy":"24","r":"6.5","fill":"currentColor"}],["path",{"d":"M24 60 C27 48 33 44 40 44 C47 44 53 48 56 60 Z","fill":"currentColor","opacity":".38"}]]],"1인칭 뒤에서":["0 0 80 70",[["path",{"d":"M10 15 Q19 8.5 28 15 Q19 21.5 10 15 Z","fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linejoin":"round"}],["circle",{"cx":"19","cy":"15","r":"2.7","fill":"currentColor"}],["circle",{"cx":"48","cy":"26","r":"9.5","fill":"currentColor","opacity":".88"}],["path",{"d":"M31 60 C34 44 40 39 48 39 C56 39 62 44 65 60 Z","fill":"currentColor","opacity":".48"}],["path",{"d":"M14 48 L29 41 M23 38 L29 41 L26 47","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]],"1인칭 아래에서":["0 0 80 70",[["path",{"d":"M10 15 Q19 8.5 28 15 Q19 21.5 10 15 Z","fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linejoin":"round"}],["circle",{"cx":"19","cy":"15","r":"2.7","fill":"currentColor"}],["circle",{"cx":"49","cy":"19","r":"8.5","fill":"currentColor"}],["path",{"d":"M35 41 C37 32 42 29 49 29 C56 29 61 32 63 41 Z","fill":"currentColor","opacity":".6"}],["path",{"d":"M26 60 L41 45 M34 45 H41 V52","fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round"}]]],"1인칭 위에서":["0 0 80 70",[["path",{"d":"M10 15 Q19 8.5 28 15 Q19 21.5 10 15 Z","fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linejoin":"round"}],["circle",{"cx":"19","cy":"15","r":"2.7","fill":"currentColor"}],["path",{"d":"M26 24 L41 38 M41 31 V38 H34","fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round"}],["circle",{"cx":"51","cy":"43","r":"8","fill":"currentColor"}],["path",{"d":"M38 62 C40 54 45 51 51 51 C57 51 62 54 64 62 Z","fill":"currentColor","opacity":".6"}]]],"뒤에서(뒤돌아봄)":["0 0 80 70",[["circle",{"cx":"38","cy":"24","r":"11","fill":"currentColor","opacity":".9"}],["path",{"d":"M18 62 C21 44 29 38 38 38 C47 38 55 44 58 62 Z","fill":"currentColor","opacity":".42"}],["path",{"d":"M54 17 C65 21 65 34 51 36 M56 31 L51 36 L56 41","fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round"}]]],"뒤에서(약부감)":["0 0 80 70",[["path",{"d":"M12 13 L28 26 M28 19 V26 H21","fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round"}],["circle",{"cx":"47","cy":"27","r":"10.5","fill":"currentColor","opacity":".9"}],["path",{"d":"M27 62 C30 46 38 41 47 41 C56 41 64 46 67 62 Z","fill":"currentColor","opacity":".42"}]]],"정면":["0 0 80 70",[["circle",{"cx":"40","cy":"22","r":"12","fill":"currentColor"}],["path",{"d":"M20 62 C23 44 31 38 40 38 C49 38 57 44 60 62 Z","fill":"currentColor","opacity":".88"}],["path",{"d":"M13 22 H19 M61 22 H67","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","opacity":".4"}]]],"아래에서":["0 0 80 70",[["circle",{"cx":"40","cy":"18","r":"10","fill":"currentColor"}],["path",{"d":"M23 43 C26 33 32 30 40 30 C48 30 54 33 57 43 Z","fill":"currentColor","opacity":".78"}],["path",{"d":"M40 62 V47 M33 53 L40 46 L47 53","fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round"}]]],"위에서":["0 0 80 70",[["path",{"d":"M40 8 V23 M33 17 L40 24 L47 17","fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","stroke-linejoin":"round"}],["ellipse",{"cx":"40","cy":"46","rx":"22","ry":"11","fill":"currentColor","opacity":".42"}],["circle",{"cx":"40","cy":"44","r":"10.5","fill":"currentColor"}]]]}};
 for(const [group,pictures] of Object.entries(scenePictures))Object.assign(optionPictures[group]??={},pictures);
 const tentaclePictures={"count":{"tentacles":["-10 0 100 70",[["g",{"opacity":".48"},[["path",{"d":"M5 62 C12 46 22 44 26 36 C28 31 23 26 16 28 C12 29 11 34 15 35","fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round"},[]],["path",{"d":"M75 62 C68 46 58 44 54 36 C52 31 57 26 64 28 C68 29 69 34 65 35","fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round"},[]],["path",{"d":"M14 64 C20 55 26 54 31 48 M66 64 C60 55 54 54 49 48","fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round"},[]]]],["g",{},[["g",{"transform":"translate(32.5 9)"},[["circle",{"cx":"7.5","cy":"7","r":"4.7","fill":"currentColor"},[]],["path",{"d":"M5 15 H10 L14.8 39 H0.2Z","fill":"currentColor"},[]],["path",{"d":"M4.2 38 V50 M10.8 38 V50","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"},[]]]]]]]]},"pose-preset":{"tentacle-suspend":["0 0 64 48",[["g",{"opacity":".48"},[["path",{"d":"M8 6 C14 14 20 15 24 18 M56 6 C50 14 44 15 40 18 M10 42 C18 35 22 33 26 31 M54 42 C46 35 42 33 38 31 M32 45 C32 39 32 35 32 31","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"},[]]]],["g",{},[["circle",{"cx":"32","cy":"12","r":"3.8","fill":"currentColor"},[]],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v11M32 20l-9-3M32 20l9-3M32 28l-8 8M32 28l8 8"},[]]]]]],"tentacle-wrap":["0 0 64 48",[["g",{},[["circle",{"cx":"32","cy":"10","r":"3.8","fill":"currentColor"},[]],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","d":"M32 15v15M32 30l-5 12M32 30l5 12"},[]]]],["g",{"opacity":".48"},[["path",{"d":"M12 18 C22 15 42 15 52 20 C44 25 20 23 14 28 C22 33 44 31 50 37","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"},[]]]]]],"tentacle-dp":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"},[]],["g",{"opacity":".48"},[["path",{"d":"M8 14 C16 14 21 16 26 17 M10 38 C20 38 26 34 30 30 M54 20 C46 22 42 26 37 29 M54 38 C46 36 41 33 36 30","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"},[]]]],["g",{},[["circle",{"cx":"30","cy":"14","r":"3.8","fill":"currentColor"},[]],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M30 19l2 10-8 9M32 29l9 8M30 22l-8 4"},[]]]]]],"tentacle-wall":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","opacity":".32","d":"M11 5v37"},[]],["g",{"opacity":".48"},[["path",{"d":"M54 12 C42 15 34 17 24 18 M54 28 C44 28 36 28 28 29 M54 40 C44 37 36 35 28 34","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"},[]]]],["g",{},[["circle",{"cx":"21","cy":"12","r":"3.8","fill":"currentColor"},[]],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M21 17v12l-1 12M21 29l11-4 2 10"},[]]]]]],"tentacle-pit":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"},[]],["g",{"opacity":".48"},[["path",{"d":"M6 39 C10 32 16 32 20 35 M14 24 C18 28 24 30 28 32 M44 24 C40 28 36 30 34 32 M58 39 C54 32 48 32 44 35 M32 41 V32","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round"},[]]]],["g",{},[["circle",{"cx":"15","cy":"30","r":"3.6","fill":"currentColor"},[]],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M20 34h14l7-11 7 11"},[]]]]]]}};
 for(const [group,pictures] of Object.entries(tentaclePictures))Object.assign(optionPictures[group]??={},pictures);
 const posePicturesR2={
  "solo-masturbation":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"10","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 15v11l-12 6-3 7M32 26l12 6 3 7"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M25 18l7 9"}],["circle",{"cx":"32","cy":"28","r":"2.6","fill":"currentColor"}]]],
  "solo-dildo":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"10","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 15v10l-12 5-3 9M32 25l12 5 3 9"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M32 28v10"}],["circle",{"cx":"29.5","cy":"39","r":"2","fill":"currentColor"}],["circle",{"cx":"34.5","cy":"39","r":"2","fill":"currentColor"}]]],
  "solo-leg-lift":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"15","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 20v12M28 32l-13-13-4 11M36 32l13-13 4 11"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M26 22l-8 2M38 22l8 2"}]]],
  "solo-allfours":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M6 39h52"}],["circle",{"cx":"22","cy":"17","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 22l-3 15M22 24q10 3 21-2l2 15"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","d":"M27 14l4-3m-4 3 4 2"}]]],
  "solo-kneel-present":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M10 40h44"}],["circle",{"cx":"32","cy":"11","r":"4.2","fill":"currentColor"}],["path",{"fill":"currentColor","d":"M24 17h16l-2 12H26l-2-12Z"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M26 29l-8 9M38 29l8 9"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M24 19l-4 7M40 19l4 7"}]]],
  "solo-sit":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"11","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 16v12l-15 4-4 8M32 28l15 4 4 8"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M28 19l-10 15M36 19l10 15"}]]],
  "solo-squat":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M10 40h44"}],["circle",{"cx":"32","cy":"12","r":"4.2","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v10l-12-3-3 14M32 27l12-3 3 14"}]]],
  "solo-wall":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","opacity":".45","d":"M18 7v35"}],["circle",{"cx":"27","cy":"11","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M27 16v12l-2 13M27 28l14-4 4 10"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M27 18l-7 3"}]]],
  "solo-wand":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M8 40h48"}],["circle",{"cx":"32","cy":"10","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 15v10l-12 5-3 9M32 25l12 5 3 9"}],["circle",{"cx":"32","cy":"29","r":"4.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M35 32l10 8"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","stroke-linecap":"round","d":"M24 26l-2-3M40 26l2-3"}]]],
  "solo-machine":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M6 39h52"}],["circle",{"cx":"13","cy":"27","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 31h12l8-9 6 11"}],["rect",{"x":"46","y":"21","width":"12","height":"14","rx":"2.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round","d":"M46 28H33"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","d":"M36 22l-3 2 3 2"}]]],
  "solo-plug":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M6 39h52"}],["circle",{"cx":"14","cy":"29","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 33l13-2 7-4 13 8"}],["path",{"fill":"currentColor","d":"M42 20l4-6 3 4-7 2Z"}],["circle",{"cx":"48","cy":"14","r":"2.2","fill":"currentColor"}]]],
  "solo-beads":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".35","d":"M10 39h44"}],["circle",{"cx":"24","cy":"14","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 19l4 11 10 6M28 30l-7 7"}],["circle",{"cx":"37","cy":"26","r":"2","fill":"currentColor"}],["circle",{"cx":"42","cy":"23","r":"2","fill":"currentColor"}],["circle",{"cx":"47","cy":"20","r":"2","fill":"currentColor"}],["circle",{"cx":"52","cy":"17","r":"2.6","fill":"none","stroke":"currentColor","stroke-width":"1.8"}]]],
  "1v1-missionary":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"14","cy":"32","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 36h15l7-14 6 6"}]]],["g",{"opacity":".45"},[["circle",{"cx":"29","cy":"18","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 23l9 9 12 4M28 24l-5 10"}]]]]],
  "1v1-mating-press":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"14","cy":"33","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 36h13l-9-18 8-4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M38 19l-4 14 14 3M36 22l-10-2"}]]]]],
  "1v1-doggy":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"18","cy":"20","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 25l-2 13M19 26h15l1 12"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 19l-6 10 9 9M41 21l-9 4"}]]]]],
  "1v1-anal":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"17","cy":"24","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M18 29l-2 9M19 30l14-6 1 14"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 19l-6 9 9 10M41 21l-9 3"}]]],["circle",{"cx":"34","cy":"23","r":"2.2","fill":"currentColor"}]]],
  "1v1-prone":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"13","cy":"34","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","d":"M18 36h34"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M28 27l12 4 12 2M26 28l-4 7"}]]]]],
  "1v1-spooning":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"16","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M20 27h16l10 5"}]]],["g",{},[["circle",{"cx":"21","cy":"30","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 33h15l9-5 5 8"}]]]]],
  "1v1-cowgirl":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"15","cy":"33","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","d":"M20 36h31"}]]],["g",{},[["circle",{"cx":"32","cy":"12","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v11l7 8M32 28l-8 7M31 20l-8 8"}]]]]],
  "1v1-rev-cowgirl":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"15","cy":"33","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","d":"M20 36h31"}]]],["g",{},[["circle",{"cx":"36","cy":"12","r":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M35 17l-3 11-7 8M32 28l9 7M35 20l8 8"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","d":"M42 10l4 2-4 2"}]]]]],
  "1v1-lotus":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"14","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 19v13l-9 6M24 32l11 6M24 23l10 2"}]]],["g",{},[["circle",{"cx":"38","cy":"15","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M38 20l-4 11-11 2M34 31l9 7M36 23l-9-3"}]]]]],
  "1v1-desk":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".28","d":"M8 29h28M12 29v12M32 29v12"}],["g",{},[["circle",{"cx":"17","cy":"16","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 20l5 8 10-2 3 9M21 24l-5 4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M44 17l-4 11 4 12M42 20l-11 5"}]]]]],
  "1v1-standing-sex":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"19","cy":"16","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M21 20l11 4-1 15M24 21l-5 8"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 17l-4 10 4 12M41 20l-9 4"}]]]]],
  "1v1-wall":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".28","d":"M12 7v34M8 41h48"}],["g",{},[["circle",{"cx":"19","cy":"13","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 18v11l-1 11M19 29l11-4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M38 16l-2 12 4 12M36 18l-15-2"}]]]]],
  "1v1-glass-press":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".32","d":"M14 7v34M10 14l4-4M10 24l4-4M8 41h48"}],["g",{},[["circle",{"cx":"20","cy":"14","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M20 19l4 10-3 11M21 20l-5-3"}]]],["g",{"opacity":".45"},[["circle",{"cx":"41","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M41 17l-5 11 4 12M39 20l-12 2"}]]]]],
  "1v1-suspend":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"39","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M39 16v12l3 11M39 28l-4 11M38 20l-12 4"}]]],["g",{},[["circle",{"cx":"23","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 17l3 10 11-2M26 19l11-4"}]]]]],
  "1v1-fellatio":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"26","cy":"22","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 26l-5 9 9 3M24 27l8-2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"41","cy":"10","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M41 15v12l2 12M41 27l-3 12M40 19l-8 3"}]]]]],
  "1v1-irrumatio":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"28","cy":"23","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 27l-6 9 10 2M24 29l-6 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"41","cy":"10","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M41 15l-2 12 3 12M39 27l-2 12M39 18l-10 3"}]]]]],
  "1v1-paizuri":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"24","cy":"20","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 25l-4 10 9 3M25 27l8-2"}],["circle",{"cx":"29","cy":"27","r":"2.6","fill":"currentColor"}]]],["g",{"opacity":".45"},[["circle",{"cx":"42","cy":"10","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M42 15l-2 12 2 12M40 27l-3 12M40 20l-7 4"}]]]]],
  "1v1-cunnilingus":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"15","cy":"31","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M19 34l13 2 6-11 6 10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"26","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M48 29l5 8-9 1M45 29l-9 4"}]]]]],
  "1v1-footjob":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"15","cy":"21","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M16 26l4 10 18-10M16 28l-6 9"}]]],["g",{"opacity":".45"},[["circle",{"cx":"45","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M45 16v12l2 11M45 28l-4 11M44 20l-6 5"}]]]]],
  "1v1-mirror-standing":["0 0 64 48",[["rect",{"x":"7","y":"7","width":"9","height":"33","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".32"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".35"},[["circle",{"cx":"11.5","cy":"15","r":"2.2","fill":"currentColor"}]]],["g",{},[["circle",{"cx":"24","cy":"15","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 20l9 5-2 14M25 21l-8-1"}]]],["g",{"opacity":".45"},[["circle",{"cx":"46","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M46 17l-4 10 4 12M44 20l-9 4"}]]]]],
  "1v1-handjob":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"22","cy":"19","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 24l-3 11 9 3M24 25l12 1"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"10","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M43 15v12l2 12M43 27l-3 12"}]]]]],
  "1v1-69":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"48","cy":"32","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M44 35H20l-6-7"}]]],["g",{},[["circle",{"cx":"17","cy":"24","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M22 23l21-2 6 7"}]]]]],
  "1v1-bent-over":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".28","d":"M6 27h16v13M6 40h52"}],["g",{},[["circle",{"cx":"18","cy":"18","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M21 22l12 3-1 14M20 23l-5 4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"45","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M45 17l-4 10 4 12M43 20l-9 4"}]]]]],
  "1v1-fingering":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"17","cy":"30","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M21 33l13 2 9-9 4 11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"14","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M39 19l2 11 9 8M38 22l-5 11"}]]]]],
  "1v1-sitting-lap":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".28","d":"M16 14v18h20M18 32v9M34 32v9"}],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"13","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 18v12h12l2 10"}]]],["g",{},[["circle",{"cx":"38","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M37 17l-4 12-9 2M35 20l-8-2"}]]]]],
  "1v1-standing-front":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{},[["circle",{"cx":"23","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 16v12l-1 11M23 28l11-4M24 19l11-2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"41","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M41 16v12l2 11M41 28l-3 11M39 20l-9 4"}]]]]],
  "1v2-spitroast":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"12","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M11 17v22M12 21l9 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M51 19l-6 10 8 10M49 21l-9 4"}]]],["g",{},[["circle",{"cx":"24","cy":"22","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 27l-2 12M25 27h15l1 12"}]]]]],
  "1v2-dp-cowgirl":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"34","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M18 37h28"}]]],["g",{"opacity":".45"},[["circle",{"cx":"49","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M48 19l-7 11 9 8M46 21l-9 3"}]]],["g",{},[["circle",{"cx":"31","cy":"12","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 17v12l8 8M31 29l-8 8M30 21l-8 6"}]]]]],
  "1v2-bed-side":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M11 19v19M13 24l8 5"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"15","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M44 20l-6 10 13 6"}]]],["g",{},[["circle",{"cx":"23","cy":"31","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M27 35h12l6-12 6 6"}]]]]],
  "1v2-cowgirl-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"34","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M17 37h26"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"11","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M52 16v23M50 20l-9 2"}]]],["g",{},[["circle",{"cx":"38","cy":"19","r":"3.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M35 23l-6 8-7 6M29 31l9 6M39 21h7"}]]]]],
  "1v2-doggy":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"18","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M13 23l-2 15h8M15 25l10 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"14","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M50 19l-6 10 8 9M48 21l-9 4"}]]],["g",{},[["circle",{"cx":"25","cy":"21","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 26l-1 13M26 27h14l1 12"}]]]]],
  "1v2-double-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M13 16v23"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"11","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","d":"M51 16v23"}]]],["g",{},[["circle",{"cx":"32","cy":"19","r":"3.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 24v12l-7 3M32 36l7 3M32 26l-14-3M32 26l14-3"}]]]]],
  "1v2-kiss-vaginal":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"15","cy":"20","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M14 25l-4 13M16 25l6 6"}]]],["g",{},[["circle",{"cx":"23","cy":"30","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M26 33l13 2 6-10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"48","cy":"16","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M48 21l-4 12 7 5M46 24l-9 7"}]]]]],
  "1v2-paizuri-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"14","cy":"11","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M14 16v12l-2 11M14 28l3 11"}]]],["g",{},[["circle",{"cx":"31","cy":"21","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 26v10l-6 3M31 27l10-2M29 25l-9-1"}]]],["g",{"opacity":".45"},[["circle",{"cx":"50","cy":"11","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M50 16v12l2 11M50 28l-3 11"}]]]]],
  "1v2-cunnilingus-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"12","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M13 17v12l-2 10M14 21l7 6"}]]],["g",{},[["circle",{"cx":"24","cy":"29","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M28 32l12 2 6-9"}]]],["g",{"opacity":".45"},[["circle",{"cx":"49","cy":"25","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M52 29l4 9-8 1M49 28l-8 4"}]]]]],
  "1v2-standing-spitroast":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"11","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M13 16v12l-2 11M13 28l3 11M15 20l7 2"}]]],["g",{},[["circle",{"cx":"25","cy":"20","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M28 23l11 3-1 13"}]]],["g",{"opacity":".45"},[["circle",{"cx":"50","cy":"11","r":"3.3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.4","stroke-linecap":"round","stroke-linejoin":"round","d":"M50 16l-3 11 4 12M48 20l-9 5"}]]]]],
  "multi-3p-dp-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"12","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M12 16v12l-1 11M14 20l8 2"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"36","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M28 37h14"}]]],["g",{},[["circle",{"cx":"29","cy":"19","r":"3.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M30 24l4 9-7 5M34 33l7 5"}]]],["g",{"opacity":".45"},[["circle",{"cx":"50","cy":"15","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M50 20l-5 11 6 8M48 23l-10 4"}]]]]],
  "multi-allfours-dp-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"13","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M11 17v12l-1 10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"26","cy":"36","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M30 37h13"}]]],["g",{},[["circle",{"cx":"22","cy":"23","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 26l14-2 2 13M24 27l-2 10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"15","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M51 20l-5 10 5 9"}]]]]],
  "multi-spitroast-hands":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"12","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M11 16v12l-1 11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"31","cy":"10","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M31 14v10"}]]],["g",{},[["circle",{"cx":"22","cy":"23","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 26l14-2 1 14M28 25l4-5"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"15","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M51 20l-5 10 5 9"}]]]]],
  "multi-missionary-oral-hands":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"16","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M12 20l-2 18"}]]],["g",{"opacity":".45"},[["circle",{"cx":"32","cy":"11","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M32 15v11"}]]],["g",{},[["circle",{"cx":"21","cy":"31","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 34l14 1 5-10M29 32l4-8"}]]],["g",{"opacity":".45"},[["circle",{"cx":"50","cy":"17","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M50 22l-5 12 6 5"}]]]]],
  "multi-prone-oral-hands":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"17","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M11 21l-1 17"}]]],["g",{"opacity":".45"},[["circle",{"cx":"31","cy":"11","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M31 15l1 12"}]]],["g",{},[["circle",{"cx":"21","cy":"33","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 35h22"}]]],["g",{"opacity":".45"},[["circle",{"cx":"48","cy":"22","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M46 26l-10 7 15 5"}]]]]],
  "multi-standing-bent-oral":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"11","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M11 15v13l-1 11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"31","cy":"9","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M31 13v11"}]]],["g",{},[["circle",{"cx":"22","cy":"20","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M25 23l13 2-1 14M27 23l4-4"}]]],["g",{"opacity":".45"},[["circle",{"cx":"51","cy":"11","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M51 15l-4 12 4 12"}]]]]],
  "multi-dp-surround":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".26"},[["circle",{"cx":"38","cy":"10","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M38 14v18"}]]],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"13","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M11 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"53","cy":"13","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M53 18v21"}]]],["g",{"opacity":".45"},[["circle",{"cx":"22","cy":"36","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","d":"M26 38h16"}]]],["g",{},[["circle",{"cx":"32","cy":"15","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 20v12l-7 6M32 32l7 6M32 23l-15 2M32 23l15 2"}]]]]],
  "multi-bukkake":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"12","cy":"12","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M12 16v12l-2 11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"23","cy":"9","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M23 13v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"41","cy":"9","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M41 13v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"12","r":"3","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M52 16v12l2 11"}]]],["g",{},[["circle",{"cx":"32","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 29v9l-7 1M32 38l7 1"}]]]]],
  "1v4-spitroast-double-hand":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"12","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 16v23"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"9","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M24 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"9","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M38 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"14","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M52 18l-5 11 5 10"}]]],["g",{},[["circle",{"cx":"21","cy":"23","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 26l16-2 1 14M26 25l-2-6M33 25l4-6"}]]]]],
  "1v4-missionary-double-hand":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"11","cy":"16","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M11 20l-2 18"}]]],["g",{"opacity":".45"},[["circle",{"cx":"25","cy":"10","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M25 14v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"10","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M38 14v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"17","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M52 21l-5 13 5 5"}]]],["g",{},[["circle",{"cx":"20","cy":"31","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 34l16 1 5-10M27 32l-2-8M34 32l3-8"}]]]]],
  "1v4-allfours-double-hand":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"13","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 17v22"}]]],["g",{"opacity":".45"},[["circle",{"cx":"29","cy":"9","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M29 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"27","cy":"36","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M31 37h12"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"14","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M52 18l-5 11 5 10"}]]],["g",{},[["circle",{"cx":"20","cy":"23","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 26l16-2 2 13M28 25l1-6"}]]]]],
  "1v4-standing-quad":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"11","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 15v24"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"9","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M24 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"38","cy":"9","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M38 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"52","cy":"11","r":"2.9","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M52 15l-4 12 4 12"}]]],["g",{},[["circle",{"cx":"21","cy":"20","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M24 23l14 2-1 14M26 23l-2-5M33 24l4-5"}]]]]],
  "1v5-human-restraint":["0 0 64 48",[["rect",{"x":"6","y":"6","width":"52","height":"36","rx":"5","fill":"none","stroke":"currentColor","stroke-width":"1.4","opacity":".22"}],["g",{"opacity":".45"},[["circle",{"cx":"13","cy":"12","r":"2.9","fill":"currentColor"}],["circle",{"cx":"51","cy":"12","r":"2.9","fill":"currentColor"}],["circle",{"cx":"13","cy":"36","r":"2.9","fill":"currentColor"}],["circle",{"cx":"51","cy":"36","r":"2.9","fill":"currentColor"}]]],["g",{"opacity":".26"},[["circle",{"cx":"32","cy":"34","r":"3.1","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round","d":"M32 37v5"}]]],["g",{},[["circle",{"cx":"32","cy":"12","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v11M32 20l-14-5M32 20l14-5M32 28l-14 7M32 28l14 7"}]]]]],
  "1v5-full-service":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"13","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 17v22"}]]],["g",{"opacity":".45"},[["circle",{"cx":"22","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M22 13v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"42","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M42 13v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"36","r":"2.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M28 37h14"}]]],["g",{"opacity":".45"},[["circle",{"cx":"53","cy":"15","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M53 19l-5 11 5 9"}]]],["g",{},[["circle",{"cx":"31","cy":"18","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 23l2 10-7 5M33 33l8 5M31 25l-9-3M31 25l10-3"}]]]]],
  "1v5-filming-mix":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"13","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 17v22"}]]],["g",{"opacity":".45"},[["circle",{"cx":"21","cy":"9","r":"2.8","fill":"currentColor"}],["rect",{"x":"19","y":"14","width":"4","height":"6","rx":".8","fill":"currentColor"}]]],["g",{"opacity":".45"},[["circle",{"cx":"43","cy":"9","r":"2.8","fill":"currentColor"}],["rect",{"x":"40","y":"14","width":"6","height":"4.5","rx":".8","fill":"currentColor"}]]],["g",{"opacity":".45"},[["circle",{"cx":"24","cy":"36","r":"2.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M28 37h14"}]]],["g",{"opacity":".45"},[["circle",{"cx":"53","cy":"15","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M53 19l-5 11 5 9"}]]],["g",{},[["circle",{"cx":"31","cy":"18","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M31 23l2 10-7 5M33 33l8 5"}]]]]],
  "1v5-bed-all-hands":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"16","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 20l-1 18"}]]],["g",{"opacity":".45"},[["circle",{"cx":"22","cy":"10","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M22 14v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"34","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M34 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"12","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M44 16v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"54","cy":"18","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M54 22l-5 12 5 5"}]]],["g",{},[["circle",{"cx":"19","cy":"31","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 34l16 1 6-10M27 32l-4-8M31 32l4-8"}]]]]],
  "1v5-allfours-full":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"13","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 17v22"}]]],["g",{"opacity":".45"},[["circle",{"cx":"23","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M23 13v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"36","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M36 13v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"29","cy":"36","r":"2.7","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M32 37h11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"53","cy":"14","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M53 18l-5 11 5 10"}]]],["g",{},[["circle",{"cx":"20","cy":"23","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 26l16-2 2 13M26 25l-2-6M32 25l3-6"}]]]]],
  "1v5-standing-bent-full":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M6 40h52"}],["g",{"opacity":".45"},[["circle",{"cx":"10","cy":"11","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M10 15v24"}]]],["g",{"opacity":".45"},[["circle",{"cx":"22","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M22 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"35","cy":"9","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M35 13v11"}]]],["g",{"opacity":".45"},[["circle",{"cx":"44","cy":"11","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M44 15v10"}]]],["g",{"opacity":".45"},[["circle",{"cx":"54","cy":"12","r":"2.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","d":"M54 16l-4 12 4 11"}]]],["g",{},[["circle",{"cx":"20","cy":"20","r":"3.4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"3.8","stroke-linecap":"round","stroke-linejoin":"round","d":"M23 23l15 2-1 14M26 23l-3-5M32 24l3-5"}]]]]],
  "tentacle-suspend":["0 0 64 48",[["g",{"opacity":".48"},[["path",{"d":"M8 6 C14 14 20 15 24 18 M56 6 C50 14 44 15 40 18 M10 42 C18 35 22 33 26 31 M54 42 C46 35 42 33 38 31 M32 45 C32 39 32 35 32 31","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"}]]],["g",{},[["circle",{"cx":"32","cy":"12","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M32 17v11M32 20l-9-3M32 20l9-3M32 28l-8 8M32 28l8 8"}]]]]],
  "tentacle-wrap":["0 0 64 48",[["g",{},[["circle",{"cx":"32","cy":"10","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","d":"M32 15v15M32 30l-5 12M32 30l5 12"}]]],["g",{"opacity":".48"},[["path",{"d":"M12 18 C22 15 42 15 52 20 C44 25 20 23 14 28 C22 33 44 31 50 37","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"}]]]]],
  "tentacle-dp":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".48"},[["path",{"d":"M8 14 C16 14 21 16 26 17 M10 38 C20 38 26 34 30 30 M54 20 C46 22 42 26 37 29 M54 38 C46 36 41 33 36 30","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"}]]],["g",{},[["circle",{"cx":"30","cy":"14","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M30 19l2 10-8 9M32 29l9 8M30 22l-8 4"}]]]]],
  "tentacle-wall":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","opacity":".32","d":"M11 5v37"}],["g",{"opacity":".48"},[["path",{"d":"M54 12 C42 15 34 17 24 18 M54 28 C44 28 36 28 28 29 M54 40 C44 37 36 35 28 34","fill":"none","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"}]]],["g",{},[["circle",{"cx":"21","cy":"12","r":"3.8","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M21 17v12l-1 12M21 29l11-4 2 10"}]]]]],
  "tentacle-pit":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"1.6","opacity":".28","d":"M5 41h54"}],["g",{"opacity":".48"},[["path",{"d":"M6 39 C10 32 16 32 20 35 M14 24 C18 28 24 30 28 32 M44 24 C40 28 36 30 34 32 M58 39 C54 32 48 32 44 35 M32 41 V32","fill":"none","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round"}]]],["g",{},[["circle",{"cx":"15","cy":"30","r":"3.6","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","stroke-linejoin":"round","d":"M20 34h14l7-11 7 11"}]]]]]
 };
 Object.assign(optionPictures["pose-preset"],posePicturesR2);
 const v372RefinePictures={"body":{"small":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 11c2 4 2 8 1 12l-2 15h26l-2-15c-1-4-1-8 1-12","opacity":".45"}],["path",{"d":"M24 22c2 3 5 3 7 0M33 22c2 3 5 3 7 0","stroke-width":"2.3"}]]]]],"medium":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 11c2 4 2 8 1 12l-2 15h26l-2-15c-1-4-1-8 1-12","opacity":".45"}],["path",{"d":"M22 21c1 6 7 6 9 1M33 22c2 5 8 5 9-1","stroke-width":"2.3"}]]]]],"voluptuous":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 11c2 4 2 8 1 12l-2 15h26l-2-15c-1-4-1-8 1-12","opacity":".45"}],["path",{"d":"M19 20c0 9 10 9 12 2M33 22c2 7 12 7 12-2","stroke-width":"2.4"}],["path",{"d":"M23 26c1.5 1.5 4 1.5 5 0M36 26c1.5 1.5 4 1.5 5 0","opacity":".45"}]]]]]},"skin-balance":{"":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"13"}],["path",{"d":"M32 7v4M32 37v4M15 24h4M45 24h4","opacity":".45"}],["path",{"d":"M27 24l3 3 7-7"}]]]]],"flat_cel":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"14","y":"10","width":"36","height":"28","rx":"6"}],["path",{"d":"M14 24h36","opacity":".35"}],["circle",{"cx":"24","cy":"17","r":"2.2","fill":"currentColor","stroke":"none"}],["path",{"d":"M22 31h20","opacity":".55"}]]]]],"glossy_anime":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"13","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M25 18c2-2 5-3 7-3","stroke-width":"2.5"}],["path",{"d":"M46 11l1.5 3.5L51 16l-3.5 1.5L46 21l-1.5-3.5L41 16l3.5-1.5Z","fill":"currentColor","stroke":"none"}]]]]],"glossy_body_anime_face":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"23","cy":"20","r":"8"}],["path",{"d":"M20 19h.5M26 19h.5M21 23c1.2 1 2.8 1 4 0"}],["path",{"d":"M38 14c4 3 6 8 5 16-1 5-4 8-7 9","stroke-width":"2.3"}],["path",{"d":"M48 12l1.2 2.8L52 16l-2.8 1.2L48 20l-1.2-2.8L44 16l2.8-1.2Z","fill":"currentColor","stroke":"none"}]]]]]},"helpless":{"bite mark":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 18c4-5 20-5 24 0","stroke-dasharray":"2.5 4.2","stroke-width":"2.8"}],["path",{"d":"M20 30c4 5 20 5 24 0","stroke-dasharray":"2.5 4.2","stroke-width":"2.8"}]]]]],"hickey":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"24","rx":"13","ry":"9","fill":"currentColor","fill-opacity":".18","stroke-dasharray":"3 3"}],["path",{"d":"M24 24c2-2 5-2 8 0 3-2 6-2 8 0M25 26c4 3 10 3 14 0"}]]]]],"handprint":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 38v-9l-3-7M27 26V13M32 25V11M37 26V13M41 29l3-8M24 30c3-2 13-2 17 0v6c0 3-3 5-8 5h-4c-3 0-5-2-5-5Z","fill":"currentColor","fill-opacity":".16"}]]]]],"slap mark":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 33c3-8 10-14 19-16l6 8c-7 5-14 10-20 13Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M44 12l6-3M47 18l7-1M46 25l6 3","opacity":".7"}]]]]],"scratches":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11c5 8 10 17 12 27M28 9c5 9 9 18 11 29M38 11c4 8 8 16 10 25","stroke-width":"2.3"}]]]]],"messy hair":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 32c1-13 7-20 16-20s15 7 16 20"}],["path",{"d":"M22 14c-4-2-7 1-9 5M42 14c5-2 8 1 9 6M28 12c2-4 6-4 8-1M19 25c-4 1-6 4-5 8M45 25c4 1 6 4 5 8"}]]]]],"ahegao":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M24 20c1.5-2 3.5-2 5 0M35 20c1.5-2 3.5-2 5 0"}],["circle",{"cx":"26.5","cy":"18.5","r":"1.3","fill":"currentColor"}],["circle",{"cx":"37.5","cy":"18.5","r":"1.3","fill":"currentColor"}],["path",{"d":"M27 29c2 6 8 6 10 0Z","fill":"currentColor","fill-opacity":".25"}],["path",{"d":"M32 30v5"}]]]]],"torogao":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 21c2 2 5 2 7 0M34 21c2 2 5 2 7 0"}],["path",{"d":"M23 19h7M34 19h7","opacity":".45"}],["path",{"d":"M28 30c2 2.5 6 2.5 8 0"}]]]]],"fucked silly":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 19l5 4M28 19l-5 4M36 19l5 4M41 19l-5 4"}],["path",{"d":"M27 30c2 4 8 4 10 0"}],["path",{"d":"M46 11c2 1 3 3 2 5","opacity":".6"}]]]]],"rolling eyes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["circle",{"cx":"26","cy":"21","r":"3.5"}],["circle",{"cx":"38","cy":"21","r":"3.5"}],["circle",{"cx":"26","cy":"19","r":"1.3","fill":"currentColor"}],["circle",{"cx":"38","cy":"19","r":"1.3","fill":"currentColor"}],["path",{"d":"M28 31c2 1.5 6 1.5 8 0"}]]]]],"heart-shaped pupils":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M26 23l-3-3a2 2 0 0 1 3-2.5A2 2 0 0 1 29 20Z","fill":"currentColor"}],["path",{"d":"M38 23l-3-3a2 2 0 0 1 3-2.5A2 2 0 0 1 41 20Z","fill":"currentColor"}],["path",{"d":"M28 31c2 2 6 2 8 0"}]]]]],"crying":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 21h6M35 21h6"}],["path",{"d":"M26 24c0 0-2 3-2 4.5a2 2 0 0 0 4 0c0-1.5-2-4.5-2-4.5ZM38 24c0 0-2 3-2 4.5a2 2 0 0 0 4 0c0-1.5-2-4.5-2-4.5Z","fill":"currentColor"}],["path",{"d":"M28 33c2-2 6-2 8 0"}]]]]],"streaming tears":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 20h6M35 20h6"}],["path",{"d":"M25 22v12M39 22v12","stroke-width":"2.4","opacity":".75"}],["path",{"d":"M29 32c1.5-1.5 4.5-1.5 6 0"}]]]]],"embarrassed":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 19l5 2M41 19l-5 2M24 23h4M36 23h4"}],["path",{"d":"M21 27l3-2M24 28l3-2M37 27l3-2M40 28l3-2","opacity":".65"}],["path",{"d":"M29 32h6"}]]]]],"nose blush":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M24 20h4M36 20h4"}],["ellipse",{"cx":"32","cy":"26","rx":"6","ry":"3.2","fill":"currentColor","fill-opacity":".28"}],["path",{"d":"M29 32c2 1 4 1 6 0"}]]]]],"blush":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["circle",{"cx":"26","cy":"20","r":"1.4","fill":"currentColor"}],["circle",{"cx":"38","cy":"20","r":"1.4","fill":"currentColor"}],["ellipse",{"cx":"23","cy":"26","rx":"4","ry":"2.5","fill":"currentColor","fill-opacity":".25"}],["ellipse",{"cx":"41","cy":"26","rx":"4","ry":"2.5","fill":"currentColor","fill-opacity":".25"}],["path",{"d":"M29 31c1.5 1.5 4.5 1.5 6 0"}]]]]],"glaring":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M22 18l7 3M42 18l-7 3"}],["circle",{"cx":"26","cy":"22","r":"1.4","fill":"currentColor"}],["circle",{"cx":"38","cy":"22","r":"1.4","fill":"currentColor"}],["path",{"d":"M28 32h8"}]]]]],"half-closed eyes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M22 20h8M34 20h8"}],["path",{"d":"M23 20a3.5 3.5 0 0 0 6 0M35 20a3.5 3.5 0 0 0 6 0","fill":"currentColor","fill-opacity":".35"}],["path",{"d":"M29 31c1.5 1 4.5 1 6 0"}]]]]],"closed eyes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M22 20l6 2-6 2M42 20l-6 2 6 2"}],["path",{"d":"M28 31c2-1.5 6-1.5 8 0"}]]]]],"clenched teeth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"16","y":"17","width":"32","height":"14","rx":"6","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M16 24h32M24 17v14M32 17v14M40 17v14"}]]]]],"biting own lip":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 22c6-6 26-6 32 0-6 6-26 6-32 0Z"}],["path",{"d":"M25 22v5h6v-5","fill":"currentColor","fill-opacity":".28"}]]]]],"wavy mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 25c4-5 8 5 12 0s8 5 12 0 6 4 8 0","stroke-width":"2.5"}]]]]],"covering own mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 18c4-3 20-3 24 0","opacity":".45"}],["rect",{"x":"20","y":"21","width":"24","height":"14","rx":"5","fill":"currentColor","fill-opacity":".2"}],["path",{"d":"M26 21v14M32 21v14M38 21v14"}]]]]],"sheet grab":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M12 34c8-6 14-12 20-12s12 6 20 12","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M24 24l4-6 4 5 4-5 4 6"}]]]]],"open mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"24","rx":"12","ry":"9","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M24 22h16","opacity":".5"}]]]]],"tongue out":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 20c5-4 23-4 28 0"}],["path",{"d":"M25 21v11a7 7 0 0 0 14 0V21","fill":"currentColor","fill-opacity":".24"}],["path",{"d":"M32 22v11"}]]]]],"drooling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 19c5 4 23 4 28 0"}],["path",{"d":"M36 22v12a3 3 0 0 1-6 0v-4","fill":"currentColor","fill-opacity":".24"}]]]]],"saliva":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c6 3 22 3 28 0M18 32c6-3 22-3 28 0"}],["path",{"d":"M27 18v12M37 18v12","opacity":".75"}]]]]],"trembling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 14c-3 5 3 10 0 15s3 7 0 10M48 14c3 5-3 10 0 15s-3 7 0 10","opacity":".6"}],["circle",{"cx":"32","cy":"24","r":"9"}]]]]],"twitching":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M14 24l7-9 5 14 6-16 6 15 5-10 7 6","stroke-width":"2.3"}]]]]],"female orgasm":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M32 8l3 9 9-3-6 8 9 3-9 3 6 8-9-3-3 9-3-9-9 3 6-8-9-3 9-3-6-8 9 3Z","fill":"currentColor","fill-opacity":".2"}]]]]]},"male-quick":{"default_muscular":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4.5"}],["path",{"d":"M18 22l5-5h18l5 5-3 7-4-2v12H25V27l-4 2Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M26 23h12M32 23v8","opacity":".45"}]]]]],"goblin":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"10"}],["path",{"d":"M22 22l-9-5 5 9M42 22l9-5-5 9"}],["path",{"d":"M28 23l2 1M36 23l-2 1M28 29c2.5 1.5 5.5 1.5 8 0"}]]]]],"giant_diff":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"23","cy":"10","r":"4.5"}],["path",{"d":"M13 20l4-4h12l4 4-2 20H15Z","fill":"currentColor","fill-opacity":".18"}],["circle",{"cx":"46","cy":"24","r":"3.2"}],["path",{"d":"M41 30h10l-1 10h-8Z","opacity":".6"}]]]]],"tall_muscular":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"8.5","r":"4"}],["path",{"d":"M19 17l4-4h18l4 4-3 24H22Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M26 21h12M32 21v9","opacity":".45"}]]]]],"tall_athletic":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"9","r":"4"}],["path",{"d":"M21 17l3-3h16l3 3-3 24H24Z"}],["path",{"d":"M27 23h10","opacity":".45"}]]]]],"tall_slender":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"9","r":"3.8"}],["path",{"d":"M25 16h14l-2 25H27Z"}],["path",{"d":"M32 16v25","opacity":".25"}]]]]],"heavy_bulky":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"10","r":"4.5"}],["path",{"d":"M14 21c2-5 6-6 18-6s16 1 18 6c2 8-1 15-4 19H18c-3-4-6-11-4-19Z","fill":"currentColor","fill-opacity":".18"}]]]]]},"male-build":{"slim":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4"}],["path",{"d":"M26 18h12l-1.5 22h-9Z"}]]]]],"average":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4.2"}],["path",{"d":"M22 18h20l-2 22H24Z","fill":"currentColor","fill-opacity":".1"}]]]]],"muscular":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"10.5","r":"4.2"}],["path",{"d":"M17 19l5-4h20l5 4-4 21H21Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M25 22h14M32 22v8","opacity":".45"}]]]]],"bara":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"9.5","r":"4.2"}],["path",{"d":"M12 20l6-6h28l6 6-5 20H17Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M23 22h18M32 22v10","opacity":".5"}]]]]]},"male-size":{"small":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M26 36V22a6 6 0 0 1 12 0v14","opacity":".6"}],["path",{"d":"M22 36h20","opacity":".35"}],["path",{"d":"M46 22v10M43 25l3-3 3 3","opacity":".6"}]]]]],"large":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M23 38V17a9 9 0 0 1 18 0v21","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M19 38h26","opacity":".35"}]]]]],"huge":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 40V14a12 12 0 0 1 24 0v26","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M16 40h32","opacity":".35"}],["path",{"d":"M49 12v14M46 15l3-3 3 3"}]]]]],"veiny":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 39V16a10 10 0 0 1 20 0v23","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M28 34l3-6-2-5 4-5M36 33l-2-5 3-6","stroke-width":"1.8"}]]]]]},"cloth-state":{"nude":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4.5"}],["path",{"d":"M26 19c-2 6-2 12-1 19h14c1-7 1-13-1-19"}],["path",{"d":"M26 19h12","stroke-dasharray":"2 3","opacity":".4"}]]]]],"topless":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10v13M42 10v13","stroke-dasharray":"2 3","opacity":".4"}],["path",{"d":"M20 26h24l2 14H18Z","fill":"currentColor","fill-opacity":".22"}]]]]],"bottomless":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11l6-2h16l6 2-3 14H21Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M22 29v10M42 29v10","stroke-dasharray":"2 3","opacity":".4"}]]]]],"shirt lift":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 10h28l-2 11c-6 3-18 3-24 0Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 34V24M27 28l5-5 5 5"}]]]]],"tube top pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"18","y":"20","width":"28","height":"12","rx":"3","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 10v8M28 15l4 4 4-4"}]]]]],"open jacket":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 10l8-2 4 30h-10Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M48 10l-8-2-4 30h10Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M28 24h8","opacity":".45"}]]]]],"jacket pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 11l10-2 2 29H17Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M48 11l-10-2-2 29h11Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M20 24h-7M15 21l-3 3 3 3M44 24h7M49 21l3 3-3 3"}]]]]],"open clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 10h11l-3 28H18Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M46 10H35l3 28h8Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M29 18l3 4 3-4"}]]]]],"off shoulder":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M14 20c5-4 31-4 36 0l-4 18H18Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M20 12c3 2 5 4 5 6M44 12c-3 2-5 4-5 6","opacity":".5"}]]]]],"detached sleeves":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"22","y":"13","width":"20","height":"24","rx":"4","opacity":".4"}],["path",{"d":"M12 20l6-2-2 18-6 2Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M52 20l-6-2 2 18 6 2Z","fill":"currentColor","fill-opacity":".22"}]]]]],"skirt lift":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 12h24l6 20c-8-4-28-4-36 0Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 40V30M27 34l5-5 5 5"}]]]]],"dress lift":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 9h16l2 10 8 15c-10-4-26-4-36 0l8-15Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M32 41V32M28 35l4-4 4 4"}]]]]],"dress aside":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 9h20l4 29H32l-4-14-10 14Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M22 28h10M29 25l3 3-3 3"}]]]]],"shorts aside":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 13h28l2 18H36l-4-6-4 6H16Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M26 24h12M35 21l3 3-3 3"}]]]]],"pants pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 20h24l2 18H35l-3-9-3 9H18Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 9v8M28 14l4 4 4-4"}]]]]],"panties aside":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 15h32l-10 18-10 0Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M30 24h14M40 20l4 4-4 4"}]]]]],"no panties":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 15h28l-14 19Z","stroke-dasharray":"3 3","opacity":".5"}],["path",{"d":"M20 34L44 12","stroke-width":"2.2"}]]]]],"swimsuit pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M21 10l4 12-5 14h24l-5-14 4-12","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M28 28h12M37 25l3 3-3 3"}]]]]],"thighhighs pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10h8v28h-8Z","opacity":".4"}],["path",{"d":"M35 18h8v20h-8Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M39 9v7M36 13l3 3 3-3"}]]]]],"clothes pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 12h28v24H18Z","opacity":".35"}],["path",{"d":"M26 24h16M38 20l4 4-4 4"}]]]]],"disheveled clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M17 13l14-4 16 5-3 24-26-2Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M23 20l8 5M39 17l-5 8M25 31l12-3"}]]]]],"torn clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M17 11h30v26H17Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M25 11l4 7-5 6 6 6-3 7","stroke-width":"2.3"}]]]]],"taut clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10c4 5 4 9 0 14 4 5 4 9 0 14h20c-4-5-4-9 0-14-4-5-4-9 0-14Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M14 24h5M45 24h5"}]]]]]},"common-outfit":{"bunny":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M25 22c-2-9-1-14 2-14s4 5 3 14M39 22c2-9 1-14-2-14s-4 5-3 14"}],["path",{"d":"M22 24h20l-3 15H25Z","fill":"currentColor","fill-opacity":".18"}],["circle",{"cx":"32","cy":"30","r":"2.2","fill":"currentColor","stroke":"none"}]]]]],"maid":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 14c4-4 20-4 24 0"}],["path",{"d":"M22 18h20l6 20H16Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M26 22h12v14H26Z","fill":"currentColor","fill-opacity":".22"}]]]]],"sailor":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11h28l-4 14H22Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M18 11l14 11 14-11M32 22v7M29 29l3-3 3 3"}],["path",{"d":"M20 27h24l4 12H16Z"}]]]]],"ol":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M19 10h26l2 28H17Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M26 10l6 10 6-10M32 20v12M29 10l3 6 3-6"}]]]]],"lingerie":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 13v8c2 4 8 4 12 0 4 4 10 4 12 0v-8","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M20 29h24l-12 10Z","fill":"currentColor","fill-opacity":".2"}]]]]],"microbikini":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M23 12l-4 10h10l-3-10M41 12l4 10H35l3-10","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M25 31h14l-7 8Z","fill":"currentColor","fill-opacity":".22"}]]]]],"sukusui":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 10v6l-4 12 12 11 12-11-4-12v-6","fill":"currentColor","fill-opacity":".2"}],["rect",{"x":"27","y":"18","width":"10","height":"4","rx":"1"}]]]]],"qipao":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 10h16l3 29H35v-9l-3 9H21Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M26 14h12M34 14l4 6M28 19h5"}]]]]],"miko":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 14l10-4h12l10 4-3 10H19Z"}],["path",{"d":"M21 24h22l5 15H16Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M25 10l7 10 7-10"}]]]]],"gym":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10h20l-2 13H24Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M22 27h20l2 12H35l-3-5-3 5H20Z","fill":"currentColor","fill-opacity":".16"}]]]]],"goth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 11h16l10 27H14Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M14 38c3-3 6-3 9 0s6 3 9 0 6-3 9 0 6 3 9 0"}],["path",{"d":"M32 14v8M29 18h6"}]]]]],"boyfriend":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11l6-2h16l6 2 4 12-6 3-2-6v19H22V20l-2 6-6-3Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M32 14v24","stroke-dasharray":"1.5 4.5"}]]]]]},"outfit-addon":{"wet_sheer":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 12h24l2 26H18Z","stroke-dasharray":"3 2.5","opacity":".6"}],["path",{"d":"M26 16c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6ZM38 22c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z","fill":"currentColor","fill-opacity":".28"}]]]]],"see_through":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"16","y":"10","width":"32","height":"28","rx":"6","stroke-dasharray":"3 3"}],["circle",{"cx":"32","cy":"24","r":"7","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M22 24c3-5 17-5 20 0-3 5-17 5-20 0Z"}]]]]],"torn_pantyhose":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 9h8l-2 30h-8Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M34 9h8l2 30h-8Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M24 20l4 4-3 4 4 3M36 16l4 4-3 5"}]]]]],"garter_belt":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11h28v5H18Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M24 16v14M40 16v14"}],["rect",{"x":"19","y":"30","width":"10","height":"9","rx":"2","fill":"currentColor","fill-opacity":".16"}],["rect",{"x":"35","y":"30","width":"10","height":"9","rx":"2","fill":"currentColor","fill-opacity":".16"}]]]]],"thigh_strap":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M23 9c-1 10-1 20 0 30M41 9c1 10 1 20 0 30","opacity":".45"}],["rect",{"x":"20","y":"20","width":"24","height":"7","rx":"2","fill":"currentColor","fill-opacity":".24"}],["circle",{"cx":"32","cy":"23.5","r":"2"}]]]]]},"female-hand":{"lift_breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 20c2 6 8 6 11 1M33 21c3 5 9 5 11-1"}],["path",{"d":"M23 35v-8M20 30l3-3 3 3M41 35v-8M38 30l3-3 3 3"}]]]]],"bite_clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 14c4 4 20 4 24 0"}],["path",{"d":"M27 16v6l5 3 5-3v-6","fill":"currentColor","fill-opacity":".2"}],["path",{"d":"M18 36l9-14h10l9 14","opacity":".6"}]]]]],"double_peace":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 36v-8l-3-12M22 28l3-12M15 28h10v8H15Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M42 36v-8l-3-12M46 28l3-12M39 28h10v8H39Z","fill":"currentColor","fill-opacity":".14"}]]]]],"arms_around_neck":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"14","r":"6"}],["path",{"d":"M16 36c0-10 6-14 16-14s16 4 16 14"}],["path",{"d":"M22 22c4 4 16 4 20 0","stroke-width":"2.5"}]]]]],"hands_on_chest":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 12h32v24H16Z","opacity":".3"}],["path",{"d":"M24 30v-9M27 30v-10M30 30v-8M34 30v-8M37 30v-10M40 30v-9"}]]]]],"spread_pussy":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M26 14c-4 6-4 14 0 20M38 14c4 6 4 14 0 20"}],["path",{"d":"M22 24h-9M16 20l-4 4 4 4M42 24h9M48 20l4 4-4 4"}]]]]],"cover_breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 22l28 6M46 22l-28 6","stroke-width":"2.6"}],["path",{"d":"M22 14c4-3 16-3 20 0","opacity":".4"}]]]]],"finger_to_mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 18c4-3 16-3 20 0M24 22c4 3 12 3 16 0"}],["path",{"d":"M32 39V21","stroke-width":"3"}]]]]]},"tough":{"kissing":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"24","cy":"24","r":"9"}],["circle",{"cx":"40","cy":"24","r":"9"}],["path",{"d":"M32 15l-2-2a1.6 1.6 0 0 1 2-2.2A1.6 1.6 0 0 1 34 13Z","fill":"currentColor"}]]]]],"grabbing another's hair":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"36","cy":"26","r":"10"}],["path",{"d":"M27 20c-4-4-8-5-13-4M14 21l6-2-2 6"}]]]]],"hair pulling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"38","cy":"26","r":"9"}],["path",{"d":"M29 22c-6-2-11-2-16 0M17 18l-5 4 5 4"}]]]]],"ear biting":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M28 12c8 0 13 5 13 12s-5 12-11 12c-3 0-5-2-5-5"}],["path",{"d":"M32 18c3 0 5 2 5 6M15 24h9M21 21l3 3-3 3"}]]]]],"breast squeezing":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 22c2 7 9 7 12 1M32 23c3 6 10 6 12-1","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M16 26l6-2M48 26l-6-2"}]]]]],"spanking":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c6-3 12-1 14 4 2-5 8-7 14-4 4 4 4 14-4 19-6 3-14 3-20 0-8-5-8-15-4-19Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M44 12l5-4M48 18l6-1M46 24l5 3"}]]]]],"mouth covering":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["rect",{"x":"21","y":"25","width":"22","height":"9","rx":"3","fill":"currentColor","fill-opacity":".24"}],["path",{"d":"M26 25v9M32 25v9M38 25v9"}]]]]],"back of head support":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"34","cy":"24","r":"11"}],["path",{"d":"M16 16c4 4 4 12 0 16","stroke-width":"2.8"}],["path",{"d":"M12 24h6"}]]]]],"breast sucking":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 24c4-8 14-8 18 0-4 8-14 8-18 0Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M38 24h10M42 20l-4 4 4 4"}]]]]],"nipple tweak":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 28c6-10 22-10 28 0","opacity":".5"}],["circle",{"cx":"32","cy":"20","r":"2.5","fill":"currentColor"}],["path",{"d":"M25 12l5 6M39 12l-5 6"}]]]]],"groping breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M19 23c2 6 8 6 11 1M34 24c3 5 9 5 11-1"}],["path",{"d":"M22 32c2-3 4-4 7-4M42 32c-2-3-4-4-7-4"}]]]]],"torso grab":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 10c2 8 2 16 0 28h16c-2-12-2-20 0-28","opacity":".5"}],["path",{"d":"M14 22h36M14 28h36","stroke-width":"2.4"}]]]]],"grabbing another's ass":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M17 18c5-4 13-2 15 4 2-6 10-8 15-4 4 5 3 14-5 18-7 3-13 3-20 0-8-4-9-13-5-18Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M13 26l6-2M51 26l-6-2"}]]]]],"holding hips":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10c-2 8-5 14-4 28M42 10c2 8 5 14 4 28","opacity":".55"}],["path",{"d":"M12 24h8M17 20l4 4-4 4M52 24h-8M47 20l-4 4 4 4"}]]]]],"fingering":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 14c-4 6-4 14 0 20M42 14c4 6 4 14 0 20","opacity":".45"}],["path",{"d":"M30 39V22a2 2 0 0 1 4 0v17","fill":"currentColor","fill-opacity":".2"}]]]]],"thigh grab":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 9l-3 30M40 9l3 30","opacity":".5"}],["path",{"d":"M15 24h10M49 24H39","stroke-width":"2.5"}]]]]],"spreading legs":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M32 14L17 38M32 14l15 24","stroke-width":"2.5"}],["path",{"d":"M21 28h-8M16 25l-3 3 3 3M43 28h8M48 25l3 3-3 3"}]]]]],"ankle grip":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M27 10v22l-5 6h14l-3-6V10","opacity":".55"}],["path",{"d":"M20 26h24","stroke-width":"2.6"}]]]]]},"extremity":{"curled toes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 32c6 4 18 4 26 0 4-2 6-6 4-9-2-2-5-1-6 1-1-3-4-4-6-2-2-3-5-3-7-1-2-2-6-1-7 2-3 2-5 6-4 9Z","fill":"currentColor","fill-opacity":".16"}]]]]],"arched back":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M12 36c6-16 24-22 40-10","stroke-width":"2.6"}],["path",{"d":"M32 12v7M29 15l3-3 3 3","opacity":".7"}]]]]],"clenched hands":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"18","y":"15","width":"28","height":"20","rx":"7","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M25 15v10M32 15v10M39 15v10M18 26h28"}]]]]],"body blush":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4"}],["path",{"d":"M23 18h18l-2 21H25Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M26 24l4-2M34 24l4-2M26 30l4-2M34 30l4-2","opacity":".6"}]]]]],"stomach bulge":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11c0 8 0 12 4 17 5 5 15 5 20 0 4-5 4-9 4-17","opacity":".45"}],["path",{"d":"M24 26c3-7 13-7 16 0","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M32 37v-7M29 33l3-3 3 3"}]]]]]},"overlay":{"cut-in":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"9","width":"44","height":"30","rx":"4","opacity":".45"}],["rect",{"x":"30","y":"13","width":"20","height":"16","rx":"3","fill":"currentColor","fill-opacity":".22"}],["circle",{"cx":"40","cy":"21","r":"4"}]]]]],"xray":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"12","y":"9","width":"40","height":"30","rx":"5","stroke-dasharray":"3 2.5"}],["path",{"d":"M32 13v22M24 19c4 3 12 3 16 0M24 27c4 3 12 3 16 0"}]]]]]},"cine-frame":{"full_room":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"9","width":"44","height":"30","rx":"3"}],["path",{"d":"M10 39l12-10h20l12 10M22 9v20M42 9v20","opacity":".45"}]]]]],"top_down":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M10 15V9h6M48 9h6v6M54 33v6h-6M16 39h-6v-6","opacity":".55"}],["circle",{"cx":"32","cy":"24","r":"9"}],["path",{"d":"M32 10v8M29 15l3 3 3-3"}]]]]],"floor_low":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M10 15V9h6M48 9h6v6M54 33v6h-6M16 39h-6v-6","opacity":".55"}],["path",{"d":"M14 35h36"}],["path",{"d":"M32 33V16M28 20l4-4 4 4"}]]]]],"cctv":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M14 16l24-6 6 12-24 6Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M44 22l6 4M18 27v11M12 38h12"}],["circle",{"cx":"44","cy":"14","r":"2","fill":"currentColor"}]]]]],"ots":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M12 39c0-9 6-14 14-14v14Z","fill":"currentColor","fill-opacity":".28"}],["circle",{"cx":"42","cy":"18","r":"5"}],["path",{"d":"M35 37c1-7 4-11 7-11s6 4 7 11"}]]]]],"extreme_wide":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"24","rx":"22","ry":"14"}],["path",{"d":"M14 18c10 4 26 4 36 0M14 30c10-4 26-4 36 0","opacity":".55"}]]]]],"phone_rec":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"18","y":"7","width":"28","height":"34","rx":"4"}],["circle",{"cx":"25","cy":"14","r":"2.2","fill":"currentColor"}],["path",{"d":"M30 14h10M28 36h8","opacity":".55"}]]]]],"peeping":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"9","width":"14","height":"30","fill":"currentColor","fill-opacity":".25"}],["rect",{"x":"40","y":"9","width":"14","height":"30","fill":"currentColor","fill-opacity":".25"}],["circle",{"cx":"32","cy":"24","r":"4"}]]]]],"split_2":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"10","width":"44","height":"28","rx":"4"}],["path",{"d":"M32 10v28","stroke-width":"2.4"}],["circle",{"cx":"21","cy":"24","r":"4","opacity":".5"}],["circle",{"cx":"43","cy":"24","r":"4","opacity":".5"}]]]]]},"fluids":{"cum in pussy":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 14c-4 7-4 15 0 22M42 14c4 7 4 15 0 22","opacity":".5"}],["path",{"d":"M32 16c0 0-5 7-5 11a5 5 0 0 0 10 0c0-4-5-11-5-11Z","fill":"currentColor","fill-opacity":".28"}]]]]],"pussy juice stain, pussy juice trail":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"34","rx":"16","ry":"5","fill":"currentColor","fill-opacity":".2"}],["path",{"d":"M26 14v14M32 11v19M38 15v13"}]]]]],"cumdrip, cum string":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 14h32","opacity":".45"}],["path",{"d":"M24 14v16a3 3 0 0 0 6 0v-9M38 14v21a3 3 0 0 0 6 0v-12","fill":"currentColor","fill-opacity":".22"}]]]]],"cum in ass":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c5-4 12-2 14 4 2-6 9-8 14-4 4 5 3 13-4 17","opacity":".5"}],["path",{"d":"M32 23c0 0-4 6-4 9a4 4 0 0 0 8 0c0-3-4-9-4-9Z","fill":"currentColor","fill-opacity":".28"}]]]]],"cum in mouth, facial":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M24 27c2 4 14 4 16 0","fill":"currentColor","fill-opacity":".2"}],["circle",{"cx":"24","cy":"21","r":"2","fill":"currentColor"}],["circle",{"cx":"39","cy":"24","r":"2.2","fill":"currentColor"}]]]]],"cum on body, cum on breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 12h24l-2 26H22Z","opacity":".4"}],["path",{"d":"M27 18c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6ZM37 23c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z","fill":"currentColor","fill-opacity":".28"}]]]]],"female ejaculation":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M32 36V14M32 36L19 18M32 36l13-18","stroke-width":"2.2"}],["circle",{"cx":"17","cy":"14","r":"2","fill":"currentColor"}],["circle",{"cx":"32","cy":"10","r":"2","fill":"currentColor"}],["circle",{"cx":"47","cy":"14","r":"2","fill":"currentColor"}]]]]],"saliva trail, drooling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c6 4 22 4 28 0"}],["path",{"d":"M26 20v14M34 21v16a2.5 2.5 0 0 0 5 0v-8","fill":"currentColor","fill-opacity":".22"}]]]]]}};
 for(const [g,m] of Object.entries(v372RefinePictures))Object.assign(optionPictures[g]??={},m);
 if(window.rdSilhouettesV311)for(const [g,m] of Object.entries(window.rdSilhouettesV311))Object.assign(optionPictures[g]??={},m);
 const quickPictures={"default":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 10 14 14 10 24l6 3 4-7v20h24V20l4 7 6-3-4-10-8-4-4 4h-12l-4-4Z"}],["path",{"fill":"none","stroke":"#171126","stroke-width":"1.8","d":"M32 14v26"}]]],"disheveled":["0 0 64 48",[["path",{"fill":"currentColor","d":"M21 10 12 15l-2 9 6 2 4-6v19l11-3 3 4 10-2V20l5 5 5-4-4-10-8-3-6 7-4-4-3 5-8-6Z"}]]],"aside":["0 0 64 48",[["path",{"fill":"currentColor","d":"M16 14h32v5c-7 2-11 10-13 19h-6c-2-9-6-17-13-19v-5Z"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","d":"M34 33h14m-4-3 4 3-4 3"}]]],"topless":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-dasharray":"3 3","d":"M22 9h20l3 13H19l3-13Z"}],["path",{"fill":"currentColor","d":"M20 26h24l4 15H16l4-15Z"}]]],"bottomless":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 8 15 12l-3 9 5 2 3-5v9h24v-9l3 5 5-2-3-9-7-4-4 3h-12l-4-3Z"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-dasharray":"3 3","d":"M21 31h22l2 10H19l2-10Z"}]]],"nude":["0 0 64 48",[["circle",{"cx":"32","cy":"10","r":"5","fill":"currentColor"}],["path",{"fill":"currentColor","d":"M25 17c-2 4-2 9 1 12l-2 13h6l2-10 2 10h6l-2-13c3-3 3-8 1-12H25Z"}]]]};
 function decorateOption(control){
  const group=control.closest('[id^="group-"]')?.id.slice(6);
  const empty=control.id==='group-cloth-state',pose=control.matches('.d32-facet');
  const pictureGroup=pose?(control.dataset.dimension==='pose'?'pose-preset':control.dataset.dimension):group;
  const pictureKey=empty?'default_clothed':pose?(control.dataset.picture??control.dataset.option):control.dataset.val;
  const picture=control.dataset.clothPreset?quickPictures[control.dataset.clothPreset]:optionPictures[pictureGroup]?.[pictureKey];
  if(!picture||control.querySelector(':scope>.d32-icon'))return;
  if(!control.querySelector('.hf015-legacy')){
   const txtHost=control.querySelector('.ko')||control;
   const tn=[...txtHost.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.data.trim());
   const m=tn&&tn.data.match(/^(\s*(?:🔥|💦|🕯️?|🌇|🌃|♨️?|🌑|🌅|🎲|🔓|🔒|⚡|⚖️?|🎨)\s*)/u);
   if(m){const h=document.createElement('span');h.className='hf015-legacy';h.setAttribute('aria-hidden','true');const g=tn.splitText(0);g.splitText(m[1].length);g.before(h);h.append(g);}
  }
  const svg=document.createElementNS(svgNS,'svg');
  svg.setAttribute('viewBox','0 0 96 72');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','d32-icon');
  const rawVb=String(picture[0]||'0 0 96 72').trim();
  let hostEl=svg;
  if(rawVb==='0 0 64 48'){hostEl=document.createElementNS(svgNS,'g');hostEl.setAttribute('transform','scale(1.5)');svg.append(hostEl);}
  else if(rawVb==='0 0 80 70'||rawVb==='0 0 80 72'){hostEl=document.createElementNS(svgNS,'g');hostEl.setAttribute('transform','translate(8 1)');svg.append(hostEl);}
  else if(rawVb==='-10 0 100 70'){hostEl=document.createElementNS(svgNS,'g');hostEl.setAttribute('transform','translate(8 1) scale(0.96 0.96)');svg.append(hostEl);}
  for(const shape of picture[1])addShape(hostEl,shape);
  control.prepend(ep(svg));
 }
 const search = icon('search');
 search.setAttribute('stroke','#a5aab2');
 const searchImage = 'url("data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(search)) + '")';
 function decorate(control) {
  if(control.matches('.chip[data-val],#group-cloth-state,.d32-facet,[data-cloth-preset],#group-mood-recipe>button[data-val]')){decorateOption(control);return}
  if (control.matches('input[type=search],input.pose-search')) {
   if (!control.style.getPropertyValue('--hf015-search')) control.style.setProperty('--hf015-search',searchImage);
   return;
  }
  if (!control.isConnected || control.querySelector(':scope > .hf015-icon')) return;
  if (control.matches('.chip,.rd-v30-launch button,#rd-v30-nav button,.rd302-index-card')) return;
  let legacy, prefix, name;
  if(control.matches('.d3-select,.mb340-size,#mb315-refine-reset'))return;
  if(control.matches('.d3-tile')){name=control.dataset.symbol;} else if (control.matches('.rd-v30-icon,.rd-v30-launch-icon')) {
   name = workspaceIcons[control.closest('[data-space]')?.dataset.space];
   legacy = control.firstChild;
  } else if (control.matches('#step-nav > button')) {
   name = ['basic','scene','environment','check'][[...control.parentElement.children].indexOf(control)];
  } else if (control.matches('#r25-tabs > button')) {
   name = {design:'builder',generate:'studio',result:'image'}[control.dataset.mode];
  } else {
   legacy = [...control.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.data.trim());
   const text = legacy?.data.trim() || '';
   prefix = [...glyphIcons.keys()].find(glyph => text.startsWith(glyph));
   if (prefix && /[‹›⋮⋯×]/u.test(prefix) && text !== prefix) prefix = undefined;
   name = glyphIcons.get(prefix) || labelIcons.find(([pattern]) => pattern.test(text))?.[1];
   if (control.matches('#rd-nai-go')) name = 'generate';
   if (control.matches('.rd-st-head > b')) name = 'studio';
   if (control.matches('#rd-v30-preview-handle')) name = 'image';
   if (control.matches('#rd-v27-menu')) name = 'more';
   if (control.matches('.copy-btn,#rd-v27-copy') && name !== 'check') name = 'copy';
   if (control.matches('[data-nai-close],[data-gal-close],[data-gv-close],.rd-sh-x')) name = 'close';
  }
  if (!name) return;
  if (legacy?.nodeType === Node.TEXT_NODE && (prefix || control.matches('.rd-v30-icon,.rd-v30-launch-icon'))) {
   const hidden = document.createElement('span');
   hidden.className = 'hf015-legacy';
   const start = legacy.data.search(/\S/);
   const length = prefix ? (prefix.length + (legacy.data[start + prefix.length] === '\uFE0F' ? 1 : 0)) : legacy.length;
   const glyph = legacy.splitText(start < 0 ? 0 : start);
   glyph.splitText(length);
   hidden.setAttribute('aria-hidden','true');
   glyph.before(hidden);
   hidden.append(glyph);
  }
  const svg = icon(name);
  if (!control.textContent.trim() || control.textContent.trim() === prefix || control.textContent.trim() === prefix + '\uFE0F') {
   svg.classList.add('hf015-icon-only');
   if (control.matches('button,[role=button]') && !control.hasAttribute('aria-label') && !control.hasAttribute('aria-labelledby')) {
    control.setAttribute('aria-label', ({random:'랜덤',image:'갤러리',search:'검색',close:'닫기',more:'더보기',plus:'추가'})[name] || control.title || control.textContent.trim());
   }
  }
  if (control.matches('.rd-v30-icon,.rd-v30-launch-icon,#r25-tabs > button,.r25-home-head button')) svg.classList.add('hf015-space');
  control.prepend(svg);
 }
 const isInsertedIcon = node => node.nodeType === Node.ELEMENT_NODE && node.matches('.hf015-icon,.hf015-legacy,.d32-icon');
 const queued = new Set();
 let iconRaf = 0;
 const flushIcons = () => {
  iconRaf = 0;
  const batch = [...queued];
  queued.clear();
  for (const el of batch) {
   if (el.isConnected) decorate(el);
  }
 };
 const observer = new MutationObserver(records => {
  for (const record of records) {
   if (record.addedNodes.length && !record.removedNodes.length && [...record.addedNodes].every(isInsertedIcon)) continue;
   const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
   const owner = target?.closest(controls);
   if (owner) queued.add(owner);
   for (const node of record.addedNodes) {
    if (node.nodeType !== Node.ELEMENT_NODE || isInsertedIcon(node)) continue;
    if (node.matches(controls)) queued.add(node);
    node.querySelectorAll(controls).forEach(control => queued.add(control));
   }
  }
  if (queued.size && !iconRaf) iconRaf = requestAnimationFrame(flushIcons);
 });
 document.querySelectorAll(controls).forEach(decorate);
 observer.observe(B,{childList:true,subtree:true,characterData:true});
}
function init(){const originalCopy=window.copyTracked;if(typeof originalCopy==='function'){window.copyTracked=async function(){const ok=await originalCopy.apply(this,arguments);if(ok)window.rdHaptic?.('copy');return ok}}build();installIcons();setTimeout(wrapSave,0);window.rdHandleBack=back;window.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229||hotfixNoteComposing)return;if(batch()&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.stopImmediatePropagation();return}if(e.key==='Escape'&&back()){e.preventDefault();e.stopImmediatePropagation()}},true);for(const evType of ['pointerdown','click'])document.addEventListener(evType,e=>{if(batch()&&e.isTrusted&&e.target.closest?.('#rd-main,#rd-v30-lab,#rd-left header,#rd-v27-undo,#rd-v27-chaos')&&!e.target.closest('#rd-thumbs-make,#rd-v30-nav')){e.preventDefault();e.stopImmediatePropagation();window.rdToast?.('썸네일 작업 중에는 설정을 변경할 수 없어요','warn')}},true);for(const type of ['beforeinput','input','change','keydown'])document.addEventListener(type,e=>{if(batch()&&e.isTrusted&&e.target.closest?.('#rd-main,#rd-v30-lab,#rd-left header')){e.preventDefault();e.stopImmediatePropagation()}},true);document.addEventListener('click',e=>{if(!batch()&&e.isTrusted&&e.target.closest?.('#btn-chaos')&&current!=='builder')setSpace('builder')},true);for(const type of ['click','change'])document.addEventListener(type,schedule);for(const type of ['input','keyup'])document.addEventListener(type,e=>{if(!e?.isComposing&&!hotfixNoteComposing&&!isMemoInput(e.target))schedule();});window.addEventListener('pagehide',saveDraft);window.addEventListener('pageshow',()=>{if(current==='home')refreshHome()});setInterval(()=>{if(document.visibilityState==='visible'){saveDraft();status()}},10000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

 // V5: optional scene prose only. Read just its setting from legacy saves.
 (function installV5PoseProse(){
  const STORE_KEY='rd_v5_prompt_v1';
  let poseProse=false;
  try{poseProse=JSON.parse(localStorage.getItem(STORE_KEY)||'{}')?.poseProse===true;}catch(_){}
  /* #P07: Curated 1-sentence V5 natural-language framing cues for complex / multi-person poses */
  const POSE_PROSE_V5={
   '1v1-mating-press':'a man pressing down closely over a woman lying on her back with her legs folded high toward her shoulders',
   'tentacle-chair':"a woman seated and bound to a chair by coiling tentacles wrapping around her wrists, ankles, and waist",
   'tentacle-prone':"a woman lying prone on the floor with glossy tentacles coiling over her back and legs as she glances back over her shoulder",
   'tentacle-bed-limbs':"a woman lying on her back on messy bedsheets with tentacles restraining both wrists and ankles wide apart",
   'tentacle-water':"a woman immersed in clear steaming water with glistening translucent tentacles coiling gently around her wet skin",
   'tentacle-under-clothes':"a clothed woman standing tense as slender tentacles slip beneath the gaps of her disheveled outfit",
   '1v2-standing-hug':"a woman standing closely sandwiched between two men embracing her from the front and behind in a tight intimate trio",
   '1v2-sofa-between':"a woman seated in the middle of a sofa closely flanked on both sides by two attentive men leaning in toward her",
   '1v2-arms-held':"a woman in the center with her left and right arms symmetrically held by two men on either side of her",
   '1v2-bed-kiss-caress':"a woman lying on a bed sharing a deep kiss with one man beside her while a second man caresses her side and hips",
   'multi-3p-chair-flanked':"a woman seated prominently in a central chair flanked cleanly on the left and right by standing men with one kneeling before her",
   'multi-3p-table-surrounded':"a woman lying on a long table surrounded cleanly by three standing men positioned at her feet, side, and head",
   '1v1-after-embrace':"a couple lying wrapped in a warm afterglow embrace amid tangled bedsheets catching their breath together",
   '1v1-after-sheet-wrap':"a flushed woman clutching a rumpled bedsheet to her chest and turning her gaze shyly aside while the man rests beside her",
   '1v1-after-sofa-slump':"a disheveled flushed woman slumped languidly against soft sofa cushions beside a man in quiet post-intimacy calm",
   '1v1-after-shower':"a couple catching their breath beneath warm falling shower water surrounded by soft rising steam and glistening wet hair",
   '1v1-after-overhead-sheets':"a serene overhead view of a woman resting on rumpled tangled bedsheets with her hair fanned out beside a man in quiet afterglow",
   '1v1-bed-edge':"a woman sitting on the edge of a bed leaning back on her hands while a man stands between her open legs holding her thighs",
   '1v1-chair-cowgirl':"a woman straddling a seated man on a chair with her arms around his neck in close intimate contact",
   '1v1-carry-behind':"a man standing and lifting a woman off the ground from behind by supporting her thighs while she arches her back",
   '1v1-deep-kiss':"a couple locked in a passionate deep kiss with their fingers intertwined and faces pressed closely together",
   '1v1-side-face':"a couple lying face to face on their sides on a bed with the woman draping one leg over the man hip",
   '1v1-window-standing':"a woman pressing her hands against a tall window while a man holds her waist from behind with soft backlighting from outside",
   '1v1-bathtub-lap':"a couple sitting face to face inside a steamy bathtub with the woman seated in his lap and glistening wet skin",
   '1v1-counter-sit':"a woman perched on a high counter with her legs wrapped around a standing man waist as he leans in close",
   '1v1-stairs-rail':"a woman leaning forward over a staircase railing while a man stands a step behind her holding her hips",
   '1v1-wrists-pinned':"a man leaning closely over a supine woman on a bed while pinning both of her wrists above her head",
   '1v1-cowgirl-pov':"a woman leaning closely forward while straddling a supine man from above with direct eye contact",
   '1v1-oral-pov':"a kneeling woman gazing upward with upturned eyes and clear eye contact during oral",
   '1v1-standing-leg-up':"a man standing behind a woman holding one of her legs lifted high while she balances and looks back over her shoulder",
   '1v1-bed-head-hang':"a woman lying on her back with her head tilted over the edge of the bed and her hair cascading downward",
   '1v1-sofa-armrest':"a woman bent forward over the armrest of a sofa glancing back over her shoulder while a man holds her hips from behind",
   '1v1-chair-femdom':"a woman taking the lead straddling a man seated in a chair, leaning close to his face with a confident teasing expression",
   '1v1-female-pin':"a woman straddling a supine man on a bed while pinning both of his wrists down into the mattress and gazing down at him",
   '1v1-under-desk':"a woman kneeling secretly in the shadowed space beneath a desk looking upward while a man sits in the chair above",
   '1v1-behind-curtain':"a couple pressed closely together in the narrow space behind a drawn curtain with fabric folds framing the scene",
   '1v1-hotspring-rock':"a woman leaning against a smooth wet rock in a steaming outdoor hot spring at night while a man holds her waist from behind",
   '1v1-ribbon-bound':"a woman lying on a bed with her wrists softly tied together by a silk ribbon while a man leans closely over her",
   '1v1-blindfold-chin':"a blindfolded woman with her chin gently lifted by a man fingers, her lips slightly parted in anticipation",
   '1v1-back-hug-kiss':"a man embracing a woman closely from behind and gently kissing the side of her neck while she tilts her head",
   '1v1-wall-leg-up':"a woman with her back pressed against a wall and one leg lifted high over a standing man arm as they face each other closely",
   '1v1-lotus':'a woman seated facing a man in his lap with her legs wrapped around his waist in a close embrace',
   '1v1-spooning':'a couple lying closely on their sides with the man holding the woman from behind',
   '1v1-piledriver':'a woman inverted with her hips lifted high while the man supports her legs from above',
   '1v1-full-nelson':'a man lifting a woman from behind with his arms locked under her knees and behind her neck',
   '1v1-amazon':'a woman leaning over a supine man with his legs raised while she rides from above',
   '1v1-69':'a couple lying head-to-toe in a mutual oral position with clear limb alignment',
   '1v1-rev-cowgirl':'a woman straddling a man while facing away from him toward his feet with clear back posture',
   '1v1-prone':'a woman lying flat on her stomach while a man leans closely over her back',
   '1v2-dp-cowgirl':'a woman straddling one man while a second man leans in closely from behind in a balanced three-person composition',
   '1v2-spitroast':'a woman on hands and knees between two men positioned cleanly at her front and back',
   '1v2-mating-dp':'a woman lying on her back between two men with clear separation of limbs and faces',
   '1v2-wall-dp':'a woman braced against a wall supported by two men from front and behind',
   '1v2-standing-spitroast':'a woman standing bent forward between two men positioned cleanly in front and behind her',
   '1v2-cowgirl-oral':'a woman riding one man while leaning toward a second man positioned beside her',
   '1v2-double-oral':'a woman kneeling between two standing men with clear hand and head placement',
   'multi-3p-dp-oral':'a woman surrounded by three men with distinct spacing around her front and back',
   'multi-allfours-dp-oral':'a woman on all fours surrounded closely by multiple men with clean body alignment',
   'multi-spitroast-hands':'a woman on all fours between men at her front and back while her hands reach to the sides',
   'multi-dp-surround':'a woman centered among multiple men with clear depth separation',
   'multi-spitroast':'a woman positioned between men in front and behind with balanced multi-character framing',
   'multi-mating-surround':'a woman lying on her back surrounded closely by multiple men in a layered composition',
   '1v4-spitroast-double-hand':'a woman on all fours surrounded by four men with clear front-back and side-hand placement',
   '1v4-missionary-double-hand':'a woman lying on her back surrounded by four men with distinct left-right spacing',
   '1v4-allfours-double-hand':'a woman on hands and knees flanked cleanly by four men on all sides',
   '1v4-standing-quad':'a woman standing surrounded by four men with distinct foreground and background depth',
   '1v5-full-service':'a woman centered among five men arranged cleanly across foreground and background',
   '1v5-air-lift':'a woman lifted off the ground supported steadily by multiple men around her',
   '1v5-human-restraint':'a woman held securely in place by multiple men with clear arm and torso placement',
   '1v5-sandwich-stack':'a woman pressed closely between men above and below with clear facial visibility',
   '1v1-missionary':'a woman lying back on the bed with her legs parted while a man leans over her body',
   '1v1-missionary-flat':'a woman lying flat on her back with legs open beneath a man pressing gently down',
   '1v1-doggy':'a woman kneeling on all fours with her back arched as a man holds her hips firmly',
   '1v1-cowgirl':'a woman straddling a supine man with her hands braced steadily on his chest',
   '1v1-standing-sex':'a woman standing braced forward while a man holds her waist closely',
   '1v1-standing-front':'a woman and man standing face to face in a close upright embrace with legs entwined',
   '1v1-wall':'a woman pressed against a wall with one leg lifted while a man supports her hips',
   '1v1-bent-over':'a woman leaning her torso forward over a surface while a man grips her waist steadily',
   '1v1-anal':'a woman kneeling forward with her hips raised as a man holds her waist closely',
   '1v1-fellatio':'a woman kneeling attentively before a standing man with her hands resting on his thighs',
   '1v1-paizuri':'a woman kneeling and pressing her breasts together around a man while maintaining clear expression',
   '1v1-handjob':'a woman beside a man guiding him with attentive hand placement and relaxed posture',
   '1v1-cunnilingus':'a woman reclining with her thighs parted while a man kneels closely between her legs',
   '1v1-sitting-lap':'a woman seated intimately on a seated man lap facing him with arms around his shoulders',
   '1v2-doggy':'a woman on all fours between two men, one holding her hips and the other kneeling in front of her',
   '1v2-bed-side':'a woman lying on the bed flanked closely by two men with balanced arm and torso placement',
   '1v2-kiss-vaginal':'a woman reclining between two men, kissing one closely while the other holds her hips',
   '1v2-cunnilingus-oral':'a woman reclining with one man kneeling at her lower body and another man beside her face',
   'tentacle-suspend':'a woman suspended aloft with multiple glistening tentacles coiling securely around her limbs and waist',
   'tentacle-wrap':'a woman entwined closely by flexible tentacles wrapping smoothly around her torso and thighs'
  };

  /* #P13/#P14/#P15: Expression & gaze token sets */
  /* #P07: Resolve pose natural-language sentence */
  function buildPoseProse(ctx){
   if(!poseProse||effectiveIsDot()||!ctx.pose)return '';
   if(POSE_PROSE_V5[ctx.pose.id]){const base=POSE_PROSE_V5[ctx.pose.id];const isPovShot=ctx.shot&&(ctx.shot.cameraDirection==='P'||/\bpov\b/i.test(ctx.shot.angleTag||''));if((ctx.pose.id==='1v1-cowgirl-pov'||ctx.pose.id==='1v1-oral-pov')&&isPovShot)return 'first-person view of '+base;return base;}
   if(ctx.after)return '';
   if(ctx.count&&ctx.count!=='solo'&&ctx.count!=='1:1'){
    return 'a clear well-balanced multi-character composition with natural limb placement and distinct depth';
   }
   return '';
  }


  const originalRenderBlock=window.renderBlock;
  window.renderBlock=function(title,text,raw,keepSlot,blockOpts){
   const slotKey=blockOpts?.slotKey;
   if(text&&!blockOpts?.isDot){
    const pose=getCurrentPoseObj(), shot=getCurrentShot();
    const after=getActiveSingle('group-scene-phase')==='aftersex';
    if(slotKey==='메인'&&poseProse){
     const clause=buildPoseProse({pose,shot,after,count:getActiveSingle('group-count')});
     if(clause&&!text.includes(clause)){
      const atoms=scanFlatGroups(text);
      if(!atoms.some(t=>t.type==='malformed')){
       let pos=0,at=-1;
       for(const token of atoms){
        if(token.type==='plain'){
         const m=/(?:^|,)\s*(?=(?:very aesthetic|masterpiece|amazing quality)\s*(?:,|$))/.exec(token.raw);
         if(m){at=pos+m.index+m[0].length;break;}
        }
        pos+=token.raw.length;
       }
       text=at>=0?text.slice(0,at)+clause+', '+text.slice(at):text+', '+clause;
      }
     }
    }else if(!raw&&!after&&!shot?.hideHip&&pose?.id==='1v1-dildo-use'){
     // Existing partner-link repair is not a V5 setting.
     if(slotKey==='여'&&!/target#/i.test(text))text+=', target#object insertion';
     if(slotKey==='남1'&&!/source#/i.test(text))text+=', source#object insertion';
    }
   }
   return originalRenderBlock.call(this,title,text,raw,keepSlot,blockOpts);
  };

  function mountInAppSettings(){
   const settings=$('rd-v30-settings');
   if(!settings||$('mb323-v5-settings'))return;
   const sec=node('section','mb323-v5-settings','r25-settings-group');
   const toggle=button('체위 자연어 보강',()=>{
    poseProse=!poseProse;
    try{localStorage.setItem(STORE_KEY,JSON.stringify({poseProse}));}catch(_){}
    toggle.setAttribute('aria-pressed',String(poseProse));
    generate();
    window.rdFlowSyncRefine?.();
   });
   toggle.id='mb324-pose-prose';
   toggle.setAttribute('aria-pressed',String(poseProse));
   sec.append(node('h3',null,null,'V5 엔진'),toggle);
   const anchor=$('mb314-gen-defaults');
   if(anchor)anchor.after(sec);else settings.append(sec);
  }
  window.rdV5Prompt={mountInAppSettings};
  mountInAppSettings();
 })();

 /* #B14: 03 포즈 최근 사용한 체위 5개 퀵 바 (v3.22.0, zero innerHTML, >=44px) */
 (function initRecentPosesBarV322(){
  const STORE='mb322_recent_poses_v1';
  const MAX=5;
  if(!document.getElementById('mb322-ux-css')){
   const st=ep(document.createElement('style'));
   st.id='mb322-ux-css';
   st.textContent=
    '.mb322-recent{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 10px;padding:8px 10px;border:1px solid rgba(255,255,255,.1);border-radius:12px;background:#14161F}'+
    '.mb322-recent[hidden]{display:none}'+
    '.mb322-recent-lbl{font-size:13px;font-weight:700;color:#A2A8BA;margin-right:2px;white-space:nowrap}'+
    '.mb322-recent-btn{min-height:44px;min-width:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#1C1F2B;color:#F3F4F7;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.mb322-recent-btn:active{transform:scale(.97)}'+
    '.mb322-recent-btn.on{border-color:#6E7BF2;background:rgba(110,123,242,.18);color:#D4DAFF}'+
    '.mb322-recent-tag{font-size:12px;color:#A2A8BA;font-weight:600}'+
    '.mb322-seed-pill{min-height:44px;min-width:44px;margin-left:6px;padding:0 11px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:#1C1F2B;color:#F3F4F7;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;vertical-align:middle}'+
    '.mb322-seed-pill.on{border-color:#6E7BF2;background:rgba(110,123,242,.20);color:#D4DAFF}'+
    '.mb322-gal-search{display:flex;align-items:center;gap:6px;padding:0 14px 8px;width:100%;box-sizing:border-box}'+
    '.mb322-gal-search input{flex:1;min-width:0;min-height:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#14161F;color:#F3F4F7;font-size:13px;outline:none}'+
    '.mb322-gal-search input:focus{border-color:#6E7BF2;box-shadow:0 0 0 2px rgba(110,123,242,.22)}'+
    '.mb322-gal-search-clr{min-width:44px;min-height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#1C1F2B;color:#F3F4F7;font-size:14px;cursor:pointer;flex:none}'+
    '.mb322-gal-search-clr[hidden]{display:none}'+
    '#rd-v30-detail[data-mb321-scene="shot"] #mb322-recent-poses{display:none!important}'+
    'body:has(.mb313-stage-nav [data-stage-key="shot"][aria-current="page"]) #rd-v30-detail[data-mb321-scene="both"] #mb322-recent-poses{display:none!important}'+
    'body.rd-v30 #rd-v27-appbar #rd-v27-undo{font-size:0!important;gap:0!important;overflow:hidden;width:44px;min-width:44px;padding:0!important}'+
    'body.rd-v30 #rd-v27-appbar #rd-v27-undo .hf015-icon{margin:0!important;flex:none}'+
    'body.rd-v30[data-rd-workspace=studio][data-studio-tab=image] .rd-st-foot:has(#mb315-batch-row:not([hidden])),body.rd-v30[data-rd-workspace=studio][data-studio-tab=image] .rd-st-foot:has(#rd-nai-cancel:not([hidden])){height:auto!important;min-height:calc(60px + env(safe-area-inset-bottom,0px))!important;padding:7px 12px calc(7px + env(safe-area-inset-bottom,0px))!important;align-items:center!important;background:rgba(16,17,22,.96)!important;border-top:1px solid rgba(255,255,255,.1)!important}'+
    '.mb315-batch-row{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;gap:8px!important;width:100%!important;max-width:760px;margin-inline:auto;min-width:0}'+
    '.mb315-batch-seg{display:inline-flex!important;align-items:center!important;gap:2px!important;padding:2px!important;flex:0 0 auto!important;width:auto!important;box-sizing:border-box}'+
    '.mb315-batch-btn{flex:0 0 auto!important;width:auto!important;min-width:44px!important;min-height:44px!important;padding:0 7px!important;font-size:13px!important;white-space:nowrap!important;text-align:center;justify-content:center}'+
    '.mb315-batch-row #mb315-batch-go{flex:1 1 0!important;width:auto!important;min-width:110px!important;min-height:44px!important;height:46px!important;padding:0 12px!important;font-size:14px!important;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis}'+
    '.rd-nai-stage:not(.img) .rd-nai-ph{margin-top:38px;height:50%}'+
    'body.rd-v30 #rd-gal .rd-gal-head{padding:8px 14px!important}'+
    'body.rd-v30 #rd-gal .rd-gal-title b#rd-gal-heading{display:none!important}'+
    'body.rd-v30 #rd-gal .rd-gal-head .rd-nai-x[data-gal-close]{display:none!important}'+
    'body.rd-v30 #rd-gal .mb315-gal-bar{padding:8px 14px!important;gap:8px!important}'+
    'body.rd-v30 #rd-gal .mb315-gal-bar .rd-lib-modes{width:100%;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:0}'+
    'body.rd-v30 #rd-gal .mb315-gal-bar .rd-lib-modes button{width:100%;padding:0 6px!important;text-align:center;justify-content:center;font-size:13px!important}'+
    'body.rd-v30 #rd-gal .mb315-gal-cols{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;gap:6px}'+
    'body.rd-v30 #rd-gal .mb315-gal-cols button{width:100%}'+
    '.mb322-gal-search{padding:8px 14px!important}'+
    '.mb322-gal-search input{padding:0 12px!important;text-indent:0!important}'+
    'div:not(.mb334-stepper-inline):has(> .mb315-step-btn){display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;width:100%}'+
    '.mb315-step-btn{width:100%!important;min-height:44px!important;margin:0!important}'+
    '.mb322-studio-settings input[type="range"]{accent-color:#6E7BF2!important}'+
    '#mb314-design-side{padding:16px!important;border-radius:16px!important;border:1px solid rgba(255,255,255,.1)!important;background:#14161F!important;align-self:start}'+
    '#mb314-design-side h2{margin:0 0 10px!important;font-size:15px!important;color:#A2A8BA!important}'+
    '#mb314-design-side .mb314-scene-live{margin:0 0 14px!important;font-size:14px!important;line-height:1.55!important;color:#F3F4F7!important}'+
    '#mb314-design-side .mb314-side-go{width:100%!important;min-height:46px!important;border-radius:12px!important;border:1px solid rgba(255,255,255,.16)!important;background:#5A67E0!important;color:#FFFFFF!important;font-size:14.5px!important;font-weight:800!important;cursor:pointer}'+
    '.mb315-drawer-bar ~ .flow-refine-drawer-head,.mb315-drawer-bar ~ .flow-drawer-head,.mb315-drawer-bar ~ .mb313-drawer-head{display:none!important}'+
    '.mb314-ratio button{text-align:center!important;justify-content:center!important}'+
    '#rd-v27-menu-extra button{border-radius:12px!important;min-height:44px!important;width:100%!important;border:1px solid rgba(255,255,255,.08)!important;background:#181A22!important;font-size:13px!important;font-weight:700!important}'+
    'input[type="search"]:not(#rd-gal-search),input.pose-search,#vault-search{padding-left:14px!important;text-indent:0!important}'+
    '.mb315-search-box input[type="search"],.mb315-search-box input.pose-search{padding-right:48px!important}'+
    'body[data-studio-tab=image] .flow-refine-grid{background:var(--ob-base,#0C0D12)!important;padding-top:4px!important;padding-bottom:6px!important}'+
    '#rd-v301-native-settings{margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)}';
   document.head.append(st);
  }
  let memList=[];
  function readRecent(){
   try{
    const arr=JSON.parse(localStorage.getItem(STORE)||'[]');
    if(Array.isArray(arr)){memList=arr.filter(x=>x&&x.id&&x.label).slice(0,MAX);return memList;}
   }catch(_){}
   return memList.slice(0,MAX);
  }
  function saveRecent(arr){
   memList=arr.slice(0,MAX);
   try{localStorage.setItem(STORE,JSON.stringify(memList));}catch(_){}
  }
  function recordCurrentPose(){
   const pid=getActiveSingle('group-pose-preset');
   if(!pid)return;
   const lbl=chipKo('group-pose-preset')||pid;
   const cnt=getActiveSingle('group-count')||'1:1';
   const ph=getActiveSingle('group-scene-phase')||'active';
   const prev=readRecent().filter(x=>!(x.id===pid&&x.cnt===cnt&&x.ph===ph));
   prev.unshift({id:pid,label:lbl,cnt,ph});
   saveRecent(prev);
   paintRecent();
  }
  function selectRecent(item){
   const curCnt=getActiveSingle('group-count');
   if(item.cnt&&curCnt!==item.cnt){
    const cc=document.querySelector('#group-count .chip[data-val="'+item.cnt+'"]');
    if(cc)cc.click();
   }
   const curPh=getActiveSingle('group-scene-phase');
   if(item.ph&&curPh!==item.ph){
    const pc=document.querySelector('#group-scene-phase .chip[data-val="'+item.ph+'"]');
    if(pc)pc.click();
   }
   const target=document.querySelector('#group-pose-preset .chip[data-val="'+item.id+'"]');
   if(target&&!target.classList.contains('active')){
    target.click();
    if(typeof window.rdToast==='function')window.rdToast('최근 체위 적용: '+item.label);
   }
  }
  function ensureHost(){
   const poseStage=$('mb313-pose');
   const searchWrap=poseStage?.querySelector('.mb321-search-wrap');
   const grp=$('group-pose-preset');
   if(!searchWrap&&(!grp||!grp.parentNode))return null;
   let bar=$('mb322-recent-poses');
   if(!bar){
    bar=ep(node('div','mb322-recent-poses','mb322-recent'));
    bar.setAttribute('role','region');
    bar.setAttribute('aria-label','최근 사용한 체위');
   }
   if(searchWrap&&searchWrap.parentNode){
    if(bar.previousElementSibling!==searchWrap)searchWrap.after(bar);
   }else if(grp&&grp.parentNode&&bar.parentNode!==grp.parentNode){
    grp.parentNode.insertBefore(bar,grp);
   }
   return bar;
  }
  function paintRecent(){
   const bar=ensureHost();
   if(!bar)return;
   const ids=new Set(readFirstClassCustomChipsRaw().filter(chip=>chip?.cat==='pose').map(chip=>chip.id));
   const items=readRecent().filter(x=>ids.has(x.id));
   const curPid=getActiveSingle('group-pose-preset');
   const curCnt=getActiveSingle('group-count');
   const curPh=getActiveSingle('group-scene-phase');
   bar.replaceChildren();
   if(!items.length){bar.hidden=true;return;}
   bar.hidden=false;
   bar.append(node('span',null,'mb322-recent-lbl','최근 체위'));
   for(const item of items){
    const b=document.createElement('button');
    b.type='button';
    const isOn=item.id===curPid&&item.cnt===curCnt&&item.ph===curPh;
    b.className='mb322-recent-btn'+(isOn?' on':'');
    b.dataset.recentPose=item.id;
    b.setAttribute('aria-pressed',String(isOn));
    b.append(document.createTextNode(item.label));
    const sub=(item.ph==='aftersex'?'사후·':'')+(item.cnt||'');
    if(sub){const tg=document.createElement('span');tg.className='mb322-recent-tag';tg.textContent=sub;b.append(tg);}
    b.addEventListener('click',()=>selectRecent(item));
    bar.append(b);
   }
  }
  const grp=$('group-pose-preset');
  if(grp){
   new MutationObserver(()=>{recordCurrentPose();}).observe(grp,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
  }
  setTimeout(()=>{const u=$('rd-v27-undo');if(u&&!u.getAttribute('aria-label'))u.setAttribute('aria-label','되돌리기');paintRecent();recordCurrentPose();},0);
  window.rdRecentPoses={list:readRecent,paint:paintRecent,record:recordCurrentPose};
 })();


/* v4.0.1: 태그 도감 (4.1만 일반·메타·NAI V5) + 스튜디오 칩 내부 편집·가중치·칩 추가 */
(function installMb401Codex(){
 const CODEX_URL='./codex/core_general_meta.json';
 const KO_OVERRIDE_URL='./codex/ko-override-v1.json';
 const KO_OVERRIDE_CACHE_KEY='mb_ko_override_v1';
 let koOverrideMap=new Map();
 let koOverridePromise=null;
 function applyKoOverridePayload(payload){
  const src=(payload&&typeof payload==='object'&&payload.entries&&typeof payload.entries==='object')?payload.entries:payload;
  if(!src||typeof src!=='object')return 0;
  const next=new Map();
  for(const [rawKey,val] of Object.entries(src)){
   if(!val||typeof val!=='object')continue;
   const ko=String(val.curatedKo||'').trim();
   if(!ko)continue;
   const aliases=Array.isArray(val.aliases)?val.aliases.map(x=>String(x||'').trim()).filter(Boolean):[];
   const rec={ko,aliases};
   const kSpace=String(rawKey||'').trim().toLowerCase().replace(/_/g,' ');
   const kUnder=kSpace.replace(/\s+/g,'_');
   if(kSpace)next.set(kSpace,rec);
   if(kUnder&&kUnder!==kSpace)next.set(kUnder,rec);
  }
  if(next.size){koOverrideMap=next;}
  return next.size;
 }
 try{
  const cachedOv=localStorage.getItem(KO_OVERRIDE_CACHE_KEY);
  if(cachedOv)applyKoOverridePayload(JSON.parse(cachedOv));
 }catch(_){}
 function loadKoOverride(){
  if(koOverridePromise)return koOverridePromise;
  koOverridePromise=(async()=>{
   try{
    const res=await fetch(KO_OVERRIDE_URL,{cache:'default'});
    if(!res.ok)return koOverrideMap.size;
    const data=await res.json();
    const n=applyKoOverridePayload(data);
    try{localStorage.setItem(KO_OVERRIDE_CACHE_KEY,JSON.stringify(data));}catch(_){}
    return n;
   }catch(_){return koOverrideMap.size;}
  })();
  return koOverridePromise;
 }
 const CODEX_DB='mb_codex_v1';
 const CODEX_STORE='meta';
 const CODEX_KEY='core_general_meta_v1';
 const CUSTOM_CHIPS_KEY='mb_custom_chips_v1';
 const CUSTOM_ACTIVE_KEY='mb_custom_chips_active_v1';
 const REFINE_TAGS_ACTIVE_KEY='mb_refine_tags_active_v1';
 const REFINE_TAGS_OV_KEY='mb_refine_tag_overrides_v1';
 // UI-only visibility. Never mutate the shared pose/shot tables.
 const HIDDEN_KEY='mb_hidden_builtins_v1';
 const emptyHidden=()=>({poses:[],shots:[],refine:[]});
 function parseHidden(raw){
  const data=JSON.parse(raw),result=emptyHidden();
  for(const k of Object.keys(result)){
   if(!Array.isArray(data?.[k])||data[k].some(x=>typeof x!=='string'||!x.trim()))throw Error('삭제한 기본 칩 목록 형식 오류');
   result[k]=[...new Set(data[k])].filter(x=>!/(^|::)(__default__|none)$/.test(x));
  }
  return result;
 }
 function readHidden(){
  try{return parseHidden(localStorage.getItem(HIDDEN_KEY));}catch(_){return emptyHidden();}
 }
 let hidden=readHidden();
 const isReset=chip=>chip.dataset.defaultChip==="1"||['','none','__default__'].includes(chip.dataset.mb406OrigVal||chip.dataset.val||'');
 const isHiddenRef=chip=>chip?.matches?.('.chip[data-val]')&&!isReset(chip)&&hidden.refine.includes(getRefineChipKey(chip));
 function enableTentacles(){
  const source=chipByVal('#group-count .chip','tentacles');
  if(source){source.hidden=false;source.classList.remove('hidden');}
 }
 enableTentacles();
 const priorShown=isShown;
 if(typeof resolveEffectiveFraming==='function'){
  const priorResolveFraming=resolveEffectiveFraming;
  resolveEffectiveFraming=function(...args){
   const res=priorResolveFraming(...args);
   if(res&&res.baseShot?.cameraCard&&typeof res.effectiveDist==='string'&&typeof unwrapWeightTagsV502==='function'){
    res.effectiveDist=unwrapWeightTagsV502(res.effectiveDist);
   }
   return res;
  };
 }
 isShown=function(el){return priorShown(el)&&(!hidden.refine.length||!isHiddenRef(el));};
 function syncHidden(){
  let changed=false;
  for(const id of hidden.refine)if(state.activeRefineTags.delete(id))changed=true;
  if(changed)saveActiveRefineTags();
  for(const chip of document.querySelectorAll('.chip[data-val]')){
   const hide=isHiddenRef(chip);
   if(hide&&chip.classList.contains('active')){
    chip.classList.remove('active');
    if(chip.closest('#group-cloth-state')&&!document.querySelector('#group-cloth-state .chip.active')){
     chipByVal('#group-cloth-state .chip','__default__')?.classList.add('active');
     updateClothVisibility();
    }
   }
   chip.classList.toggle('wave-hidden',hide);
  }
  for(const b of document.querySelectorAll('[data-recent-pose]'))b.hidden=hidden.poses.includes(b.dataset.recentPose);
 }
 function refreshBuiltins(){
  syncHidden();
  const pid=getActiveSingle('group-pose-preset'),sid=getActiveSingle('group-shot');
  updateOptionsByCount(pid,sid);
  updateAllDynamicFilters();window.generate?.();
  window.rdRefreshCanvasQuickSheet?.();window._mb409RefreshRefineCustom?.();window.rdSyncCanvasDock?.();
  for(const btn of document.querySelectorAll('.wave-restore'))setRestoreLabel(btn);
 }
 function setRestoreLabel(b){
  const n=hidden.refine.length;
  b.textContent='삭제한 기본 칩 복원 ('+n+'개)';b.disabled=!n;
 }
 function appendRestore(){return;}
 function hideBuiltin(kind,id,ids=[id]){
  if(hidden[kind].includes(id))return false;
  const next={...hidden,[kind]:[...new Set([...hidden[kind],...ids])]};
  if(!writeStorageWithUndo(HIDDEN_KEY,next))return false;
  hidden=next;
  const snap=undoStack.at(-1);
  refreshBuiltins();
  document.querySelector('.wave-undo')?.remove();
  const toast=node('div',null,'wave-undo','기본 칩을 숨겼어요');
  toast.setAttribute('role','status');
  toast.setAttribute('data-rd-ephemeral','1');
  let hideT=0;
  const armHide=(ms=6000)=>{clearTimeout(hideT);hideT=setTimeout(()=>toast.remove(),ms);};
  const pauseHide=()=>{clearTimeout(hideT);};
  toast.addEventListener('pointerenter',pauseHide);
  toast.addEventListener('pointerleave',()=>armHide(3000));
  toast.addEventListener('focusin',pauseHide);
  toast.addEventListener('focusout',()=>armHide(3000));
  const undo=button('되돌리기',()=>{
   clearTimeout(hideT);toast.remove();
   if(snap&&undoStack.at(-1)===snap)window.undoLast();
   else if(hidden[kind].includes(id)){
    const restored={...hidden,[kind]:hidden[kind].filter(x=>!ids.includes(x))};
    if(writeStorageWithUndo(HIDDEN_KEY,restored)){hidden=restored;refreshBuiltins();}
   }
  });
  toast.append(undo);
  setTimeout(()=>{(document.querySelector('dialog[open]')||document.body).append(toast);armHide(6000);},0);
  return true;
 }
 const priorUndo=window.undoLast;
 window.undoLast=async function(...args){
  const snap=undoStack.at(-1);
  const st=snap?.storage;
  const keys=(st&&!Array.isArray(st)&&st.multi&&Array.isArray(st.entries))?st.entries.map(([k])=>k):(Array.isArray(st)&&st[0]?[st[0]]:[]);
  if(keys.includes(HIDDEN_KEY)&&keys.length===1){
   const before=hidden;
   try{hidden=snap.storage[1]?parseHidden(snap.storage[1]):emptyHidden();}catch(_){hidden=emptyHidden();}
   try{await priorUndo(...args);}finally{
    hidden=undoStack.at(-1)===snap?before:readHidden();
    syncActiveRefineTagsFromStorage();refreshBuiltins();document.querySelector('.wave-undo')?.remove();
   }
   return;
  }
  await priorUndo(...args);
  if(undoStack.at(-1)===snap)return;
  if(keys.includes(CUSTOM_ACTIVE_KEY)){
   window.withUndoSuppressed(syncCustomChipsAfterUndo);
  }
  const syncKeys=keys.filter(k=>k===CAST_SLOTS_KEY||k===TAB_TAGS_KEY||k===HIDDEN_KEY||k==='mb513_scene_presets_v1'||k===MB513_TAG_OV_KEY);
  if(syncKeys.length){
   window.withUndoSuppressed(()=>syncRestoredSettings(new Map(syncKeys.map(k=>[k,true]))));
  }
 };
 // Include the key in ZIP rollback snapshots and plain JSON, leaving old imports untouched.
 const collectOriginal=collectBackupSettings,restoreOriginal=restoreBackup;
 collectBackupSettings=async function(...args){
  const data=await collectOriginal(...args);
  data.appExtras[CAST_SLOTS_KEY]=JSON.stringify(castSlots);
  data.appExtras[TAB_TAGS_KEY]=JSON.stringify(state.tabTags);
  data.appExtras[HIDDEN_KEY]=JSON.stringify(hidden);
  const tagOv=localStorage.getItem(MB513_TAG_OV_KEY);
  if(tagOv)data.appExtras[MB513_TAG_OV_KEY]=tagOv;
  if(typeof computeBackupChecksum==='function')data.checksum=computeBackupChecksum(data);return data;
 };
 restoreBackup=function(data,validateOnly=false){
  const pending=new Map(),extras=data?.appExtras||{};
  for(const key of [CAST_SLOTS_KEY,TAB_TAGS_KEY,HIDDEN_KEY]){
   if(!Object.hasOwn(extras,key))continue;
   const value=extras[key];
   if(typeof value!=='string'||value.length>2000000)throw new Error('설정 백업 형식 오류');
   const parsed=key===HIDDEN_KEY?parseHidden(value):JSON.parse(value);
   if(key===CAST_SLOTS_KEY?(!Array.isArray(parsed)||!parsed.length||parsed.length>6):(!parsed||typeof parsed!=='object'||Array.isArray(parsed)))throw new Error('설정 백업 형식 오류');
   pending.set(key,key===HIDDEN_KEY?JSON.stringify(parsed):value);
  }
  if(validateOnly)return [...restoreOriginal(data,true),...pending.keys()];
  const old=new Map([...pending.keys()].map(k=>[k,localStorage.getItem(k)]));
  try{
   for(const [k,v] of pending)localStorage.setItem(k,v);
   restoreOriginal(data);
  }catch(e){
   for(const [k,v] of old){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(_){}}
   throw e;
  }
  if(Object.hasOwn(extras,MB513_TAG_OV_KEY))pending.set(MB513_TAG_OV_KEY,true);
  if(!zipWriting)syncRestoredSettings(pending);
 };
 function syncRestoredSettings(pending){
  window._mb513CharIdx=null;
  if(pending.has(MB513_TAG_OV_KEY))mb513TagOvCache=null;
  if(pending.has(TAB_TAGS_KEY))state.tabTags=loadTabTags();
  if(pending.has(CAST_SLOTS_KEY)){
   castSlots=loadCastSlots();
   activeCastIdx=Math.min(activeCastIdx,castSlots.length-1);
   sharedTargetId='';
   targetIds.clear();
   syncLegacyCountFromCast();
   syncFirstFemale();
  }
  if(pending.has(HIDDEN_KEY))acceptHiddenBackup(readHidden());
  if(pending.has(CAST_SLOTS_KEY)||pending.has(TAB_TAGS_KEY)||pending.has('mb513_scene_presets_v1')||pending.has(MB513_TAG_OV_KEY)){
   window.generate?.();
   window.rdSyncCanvasDock?.();
   window.rdRefreshCanvasQuickSheet?.();
   window.rdMb401Codex?.syncGlobalSearch?.();
  }
 }

 function acceptHiddenBackup(next){
  hidden=next;
  syncActiveRefineTagsFromStorage();
  syncHidden();
 }
 let zipWriting=false;
 const prepareOriginal=prepareZipSettings;
 prepareZipSettings=async function(data){
  const commit=await prepareOriginal(data);
  const keys=new Set(Object.keys(data.appExtras));
  if(![CAST_SLOTS_KEY,TAB_TAGS_KEY,HIDDEN_KEY,'mb513_scene_presets_v1',MB513_TAG_OV_KEY].some(k=>keys.has(k)))return commit;
  return async gallery=>{
   zipWriting=true;
   try{await commit(gallery);}finally{zipWriting=false;}
   syncRestoredSettings(keys);
  };
 };

 const REFINE_TAG_CATS=new Set(['appearance','cloth','expr','action','camFx','light','env','fx']);
 const REFINE_TAG_CATALOG={
  expr:[
   {id:'rt_expr_viewer',g:'시선',label:'시선 마주침',tags:'looking at viewer'},
   {id:'rt_expr_away',g:'시선',label:'시선 회피',tags:'looking away'},
   {id:'rt_expr_up',g:'시선',label:'올려다보기',tags:'looking up'},
   {id:'rt_expr_back',g:'시선',label:'뒤돌아보기',tags:'looking back'},
   {id:'rt_expr_lust',g:'눈',label:'반쯤 감은 눈',tags:'half-closed eyes'},
   {id:'rt_expr_closed',g:'눈',label:'감은 눈',tags:'closed eyes'},
   {id:'rt_expr_tears',g:'눈',label:'눈물 · 글썽임',tags:'tears, watery eyes'},
   {id:'rt_expr_heart',g:'눈',label:'하트 눈',tags:'heart-shaped pupils'},
   {id:'rt_expr_parted',g:'입',label:'살짝 벌린 입',tags:'parted lips'},
   {id:'rt_expr_bite',g:'입',label:'입술 깨물기',tags:'biting lip'},
   {id:'rt_expr_tongue',g:'입',label:'혀 내밀기',tags:'tongue out'},
   {id:'rt_expr_smile',g:'입',label:'부드러운 미소',tags:'smile'},
   {id:'rt_expr_smirk',g:'입',label:'도발 · 여유',tags:'smirk'},
   {id:'rt_expr_shy',g:'볼 · 감정',label:'홍조',tags:'blush'},
   {id:'rt_expr_emb',g:'볼 · 감정',label:'부끄러움',tags:'embarrassed'},
   {id:'rt_expr_ecstasy',g:'볼 · 감정',label:'황홀 · 아헤가오',tags:'ahegao'},
   {id:'rt_expr_fluster',g:'볼 · 감정',label:'당황 · 놀람',tags:'flustered, surprised'},
   {id:'rt_expr_neutral',g:'볼 · 감정',label:'무표정 · 시크',tags:'expressionless'}
  ],
  action:[
   {id:'rt_act_sheets',g:'손 · 팔',label:'시트 움켜쥐기',tags:'grabbing sheets'},
   {id:'rt_act_hands',g:'손 · 팔',label:'손깍지 · 맞잡기',tags:'holding hands, interlocked fingers'},
   {id:'rt_act_armsup',g:'손 · 팔',label:'양손 머리 위',tags:'arms up'},
   {id:'rt_act_cover',g:'손 · 팔',label:'가슴 가리기',tags:'covering breasts'},
   {id:'rt_act_finger',g:'손 · 팔',label:'입술에 손가락',tags:'finger to mouth'},
   {id:'rt_act_clothes',g:'손 · 팔',label:'옷자락 잡기',tags:'grabbing own clothes'},
   {id:'rt_act_arch',g:'몸 · 밀착',label:'허리 젖히기',tags:'arched back'},
   {id:'rt_act_press',g:'몸 · 밀착',label:'가슴 밀착',tags:'breast press'},
   {id:'rt_act_hugback',g:'몸 · 밀착',label:'뒤에서 안기',tags:'hug from behind'},
   {id:'rt_act_wall',g:'몸 · 밀착',label:'벽 밀착',tags:'against wall'},
   {id:'rt_act_ribbon',g:'구속',label:'손목 결박',tags:'bound wrists'},
   {id:'rt_act_shibari',g:'구속',label:'로프 결박',tags:'shibari, tied up'}
  ],
  camFx:[
   {id:'rt_cam_dof',g:'초점 · 심도',label:'얕은 심도 (보케)',tags:'depth of field, bokeh'},
   {id:'rt_cam_soft',g:'초점 · 심도',label:'소프트 포커스',tags:'soft focus'},
   {id:'rt_cam_motion',g:'초점 · 심도',label:'모션블러',tags:'motion blur'},
   {id:'rt_cam_dutch',g:'렌즈 · 질감',label:'더치 앵글 (기울임)',tags:'dutch angle'},
   {id:'rt_cam_wide',g:'렌즈 · 질감',label:'광각 렌즈',tags:'wide-angle lens'},
   {id:'rt_cam_tele',g:'렌즈 · 질감',label:'망원 압축감',tags:'telephoto lens'},
   {id:'rt_cam_fish',g:'렌즈 · 질감',label:'어안 렌즈',tags:'fisheye'},
   {id:'rt_cam_flare',g:'렌즈 · 질감',label:'렌즈 플레어',tags:'lens flare'},
   {id:'rt_cam_grain',g:'렌즈 · 질감',label:'필름 그레인',tags:'film grain'}
  ],
  light:[
   {id:'rt_lt_bright',g:'광량',label:'밝은 자연광',tags:'sunlight, natural light'},
   {id:'rt_lt_dim',g:'광량',label:'어두운 저조도',tags:'dim lighting, dark'},
   {id:'rt_lt_window',g:'방향',label:'창가 빛',tags:'window lighting'},
   {id:'rt_lt_rim',g:'방향',label:'역광 · 림 라이트',tags:'backlighting, rim lighting'},
   {id:'rt_lt_vol',g:'방향',label:'빛줄기 (갓레이)',tags:'volumetric lighting, light rays'},
   {id:'rt_lt_spot',g:'방향',label:'스포트라이트',tags:'spotlight, dramatic shadows'},
   {id:'rt_lt_sunset',g:'광원 · 색감',label:'노을 · 골든아워',tags:'sunset, golden hour'},
   {id:'rt_lt_moon',g:'광원 · 색감',label:'달빛 · 푸른 밤',tags:'moonlight, blue hour'},
   {id:'rt_lt_candle',g:'광원 · 색감',label:'촛불 · 따뜻한 빛',tags:'candlelight, warm lighting'},
   {id:'rt_lt_neon',g:'광원 · 색감',label:'네온 광원',tags:'neon lights'}
  ],
  env:[
   {id:'rt_env_bed',g:'실내 · 휴식',label:'침실 · 침대',tags:'bedroom, bed'},
   {id:'rt_env_hotel',g:'실내 · 휴식',label:'호텔 룸',tags:'hotel room, luxury bedroom'},
   {id:'rt_env_sofa',g:'실내 · 휴식',label:'소파 · 거실',tags:'living room, couch'},
   {id:'rt_env_curtain',g:'실내 · 휴식',label:'창가 · 커튼',tags:'window, curtains'},
   {id:'rt_env_bath',g:'물가 · 일상',label:'욕실 · 샤워실',tags:'bathroom, tiled wall'},
   {id:'rt_env_onsen',g:'물가 · 일상',label:'온천 · 노천탕',tags:'onsen, hot spring'},
   {id:'rt_env_class',g:'물가 · 일상',label:'교실',tags:'classroom, school desk'},
   {id:'rt_env_office',g:'물가 · 일상',label:'사무실 · 책상',tags:'office, desk'},
   {id:'rt_env_car',g:'야외 · 심플',label:'차량 뒷좌석',tags:'car interior, backseat'},
   {id:'rt_env_alley',g:'야외 · 심플',label:'밤거리 · 골목',tags:'night, alley'},
   {id:'rt_env_beach',g:'야외 · 심플',label:'해변 · 바닷가',tags:'beach, ocean'},
   {id:'rt_env_simple',g:'야외 · 심플',label:'심플 단색 배경',tags:'simple background'}
  ],
  fx:[
   {id:'rt_fx_sweat',g:'피부 · 반응',label:'땀방울',tags:'sweat'},
   {id:'rt_fx_drenched',g:'피부 · 반응',label:'젖은 · 윤기 피부',tags:'wet skin, shiny skin'},
   {id:'rt_fx_tremble',g:'피부 · 반응',label:'전율 · 떨림',tags:'trembling'},
   {id:'rt_fx_breath',g:'피부 · 반응',label:'하얀 입김 · 거친 숨',tags:'heavy breathing, visible breath'},
   {id:'rt_fx_cum',g:'체액',label:'체액 · 정액',tags:'cum'},
   {id:'rt_fx_drip',g:'체액',label:'흘러내림',tags:'cumdrip, cum string'},
   {id:'rt_fx_creampie',g:'체액',label:'질내 사정 · 넘침',tags:'cum in pussy, cum overflow'},
   {id:'rt_fx_xray',g:'체액',label:'단면도',tags:'cross-section'},
   {id:'rt_fx_steam',g:'대기 · 입자',label:'수증기 · 김 서림',tags:'steam'},
   {id:'rt_fx_wet',g:'대기 · 입자',label:'물방울 · 젖은 머리',tags:'water drop, wet hair'},
   {id:'rt_fx_petals',g:'대기 · 입자',label:'꽃잎 흩날림',tags:'petals'},
   {id:'rt_fx_sparkle',g:'대기 · 입자',label:'반짝임 입자',tags:'sparkle, light particles'}
  ]
 };
 const REFINE_TAG_BY_ID=new Map(Object.entries(REFINE_TAG_CATALOG).flatMap(([cat,arr])=>arr.map(x=>[x.id,{...x,cat}])));
 const SHOT_OV_KEY='mb_shot_overrides_v1';
 const REFINE_OV_KEY='mb_refine_overrides_v1';
 const SYMBOLIC_REFINE_MAP={
  'group-body::small':{slot:'char',base:'small breasts'},
  'group-body::medium':{slot:'char',base:'medium breasts'},
  'group-body::voluptuous':{slot:'char',base:'large breasts'},
  'group-overlay::cut-in':{slot:'main',base:'inset, cut-in'},
  'group-overlay::xray':{slot:'main',base:'x-ray, cross-section'}
 };
 const RECENT_SEARCH_KEY='mb_codex_recent_v1';
 const NAI_OFFICIAL_RENAMES={
  '\\||/':'open \\m/',
  ';|':'neutral face',
  '<|>_<|>':'neco-arc eyes'
 };
 const CHO_LIST='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
 const KO_PARTICLE_RE=/^(?:에서|부터|까지|[이가은는을를의로와과도만서])?$/;
 const PHRASE_SYNONYMS={
  '검은방':['dark_room','dark_background','dim_lighting','black_background','darkness','shadow','dark','indoors'],
  '어두운방':['dark_room','dim_lighting','dark_background','darkness','shadow','indoors','dark'],
  '불꺼진방':['dark_room','dim_lighting','darkness','indoors','shadow'],
  '비오는':['rain','raining','umbrella','wet','raindrops','puddle','holding_umbrella','storm'],
  '비맞':['wet','rain','raining','wet_clothes','wet_hair','raindrops'],
  '눈오는':['snow','snowing','snowflake','winter','snowflakes'],
  '우는얼굴':['crying','tears','tearing_up','streaming_tears','crying_with_eyes_open','sobbing'],
  '웃는얼굴':['smile','open_mouth','happy','laughing','grin','light_smile','closed_eyes'],
  '창가빛':['window_light','window','sunlight','light_rays','sunbeam','dappled_sunlight','sitting_in_window'],
  '긴머리':['long_hair','very_long_hair','absurdly_long_hair'],
  '짧은머리':['short_hair','bob_cut','pixie_cut'],
  '붉은눈':['red_eyes','crimson_eyes'],
  '파란눈':['blue_eyes','aqua_eyes'],
  '금발':['blonde_hair'],
  '은발':['silver_hair','white_hair','grey_hair'],
  '흑발':['black_hair'],
  '해질녘':['sunset','dusk','evening','twilight','orange_sky','golden_hour'],
  '밤하늘':['night_sky','starry_sky','moon','night','milky_way'],
  '사이버펑크':['cyberpunk','neon_lights','neon','sci-fi','futuristic']
 };
 const KO_SYNONYMS={
  '어두운':['dark','dim_lighting','dark_room','dark_background','shadow','darkness','gloomy'],
  '어둡':['dark','dim_lighting','dark_room','dark_background','shadow','darkness'],
  '어둠':['darkness','dark','shadow','dark_room','dark_background'],
  '검은':['black','dark','black_background','dark_background'],
  '까만':['black','dark','black_background'],
  '방':['room','dark_room','bedroom','indoors','living_room'],
  '비':['rain','raining','raindrops','wet','umbrella'],
  '우는':['crying','tears','tearing_up','streaming_tears','sobbing','crying_with_eyes_open'],
  '울음':['crying','tears','sobbing','tearing_up'],
  '눈물':['tears','crying','tearing_up','streaming_tears'],
  '웃는':['smile','light_smile','grin','laughing','happy','smiling'],
  '웃음':['smile','laughing','grin','happy'],
  '미소':['smile','light_smile','gentle_smile','seductive_smile'],
  '창가':['window','window_light','sitting_in_window','looking_out_window','against_window','window_frame'],
  '창문':['window','window_light','open_window','window_frame'],
  '역광':['backlighting','rim_lighting','silhouette','lens_flare','sunlight'],
  '조명':['lighting','dim_lighting','cinematic_lighting','dramatic_lighting','backlighting','rim_lighting','neon_lights'],
  '빛':['light','sunlight','light_rays','glowing','lens_flare','light_particles','window_light'],
  '그림자':['shadow','shaded_face','dark','cast_shadow'],
  '실루엣':['silhouette','backlighting','shadow'],
  '노을':['sunset','evening','dusk','orange_sky'],
  '밤':['night','night_sky','starry_sky','moonlight','midnight'],
  '달빛':['moonlight','moon','full_moon','night'],
  '별빛':['starry_sky','stars','night_sky','sparkles'],
  '안개':['fog','mist','steam','haze'],
  '벚꽃':['cherry_blossoms','sakura','petals','falling_petals'],
  '화난':['angry','annoyed','frown','glaring','furrowed_brow'],
  '부끄':['blush','embarrassed','shy','full-face_blush'],
  '홍조':['blush','nose_blush','ear_blush','full-face_blush'],
  '놀란':['surprised','shocked','wide-eyed','open_mouth'],
  '졸린':['sleepy','tired','yawning','half-closed_eyes'],
  '무표정':['expressionless','neutral_face','blank_stare','poker_face'],
  '윙크':['one_eye_closed','wink'],
  '교실':['classroom','school_desk','blackboard','chalkboard'],
  '침대':['bed','on_bed','bed_sheet','bedroom','pillow'],
  '옥상':['rooftop','chain-link_fence','sky'],
  '카페':['cafe','coffee','coffee_cup','table'],
  '해변':['beach','ocean','shore','sand','waves'],
  '온천':['onsen','hot_spring','steam','towel'],
  '욕실':['bathroom','bathtub','shower','steam'],
  '폐허':['ruins','abandoned','crumbling'],
  '골목':['alley','street','back_alley'],
  '네온':['neon_lights','neon','cyberpunk','glowing'],
  '고양이귀':['cat_ears','animal_ears'],
  '여우귀':['fox_ears','animal_ears'],
  '토끼귀':['rabbit_ears','bunny_ears','animal_ears'],
  '안경':['glasses','round_eyewear','semi-rimless_eyewear'],
  '우산':['umbrella','holding_umbrella','transparent_umbrella','rain'],
  '교복':['school_uniform','serafuku','blazer'],
  '메이드':['maid','maid_headdress','maid_apron'],
  '수영복':['swimsuit','bikini','one-piece_swimsuit','school_swimsuit'],
  '드레스':['dress','white_dress','black_dress','evening_gown']
 };
 const toChoseong=s=>{
  let out='';
  for(const ch of String(s||'')){
   const c=ch.charCodeAt(0);
   if(c>=0xAC00&&c<=0xD7A3)out+=CHO_LIST[Math.floor((c-0xAC00)/588)];
   else if(c>=0x3131&&c<=0x314E)out+=ch;
   else if(ch===' '||ch===',')out+=' ';
  }
  return out.replace(/\s+/g,' ').trim();
 };
 const isHangulCh=ch=>{
  if(!ch)return false;
  const c=ch.charCodeAt(0);
  return c>=0xAC00&&c<=0xD7A3;
 };
 const hasWordMatch=(hay,tok)=>{
  if(!hay||!tok)return false;
  let pos=hay.indexOf(tok);
  while(pos!==-1){
   const prev=pos>0?hay[pos-1]:'';
   const next=pos+tok.length<hay.length?hay[pos+tok.length]:'';
   const prevOk=!prev||!/[a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]/.test(prev);
   const nextOk=!next||!/[a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]/.test(next);
   if(prevOk&&nextOk)return true;
   pos=hay.indexOf(tok,pos+1);
  }
  return false;
 };
 const hasKoWordMatch=(hay,tok)=>{
  if(!hay||!tok)return false;
  let pos=hay.indexOf(tok);
  while(pos!==-1){
   const prev=pos>0?hay[pos-1]:'';
   const next=pos+tok.length<hay.length?hay[pos+tok.length]:'';
   const next2=pos+tok.length+1<hay.length?hay[pos+tok.length+1]:'';
   const next3=pos+tok.length+2<hay.length?hay[pos+tok.length+2]:'';
   const next12=hay.slice(pos+tok.length,pos+tok.length+2);
   if(!isHangulCh(prev)){
    if(tok.length>=2)return true;
    if(!isHangulCh(next))return true;
    if(KO_PARTICLE_RE.test(next)&&!isHangulCh(next2))return true;
    if(next12.length===2&&KO_PARTICLE_RE.test(next12)&&!isHangulCh(next3))return true;
   }
   pos=hay.indexOf(tok,pos+1);
  }
  return false;
 };
 function readRecentSearches(){
  try{
   const arr=JSON.parse(localStorage.getItem(RECENT_SEARCH_KEY)||'[]');
   return Array.isArray(arr)?arr.filter(x=>typeof x==='string'&&x.trim()).slice(0,6):[];
  }catch(_){return [];}
 }
 function pushRecentSearch(q){
  const v=String(q||'').trim();
  if(v.length<1||v.length>40)return;
  const next=[v,...readRecentSearches().filter(x=>x.toLowerCase()!==v.toLowerCase())].slice(0,6);
  try{localStorage.setItem(RECENT_SEARCH_KEY,JSON.stringify(next));}catch(_){}
 }
 const CAT_META=[
  ['all','전체'],
  ['appearance','외형'],
  ['clothing','의상'],
  ['pose','포즈'],
  ['scenery','배경'],
  ['equipment','소품'],
  ['creature','크리처'],
  ['nai_v5','NAI V5'],
  ['other','기타']
 ];
 const CAT_LABEL=Object.fromEntries(CAT_META);
 const CUSTOM_CATS=[
  ['mood','분위기·조명'],
  ['outfit','의상·소품'],
  ['pose','포즈·동작'],
  ['bg','배경·장소'],
  ['other','기타']
 ];

 const state={
  loaded:false,
  indexStage:0,
  loading:null,
  rows:[],
  byTag:new Map(),
  byAlias:new Map(),
  idx:[],
  coreExactKo:new Map(),
  coreQuickLabels:new Map(),
  error:'',
  activeCustom:new Set(),
  activeRefineTags:new Set(),
  tabTags:{pose:[],shot:[],cloth:[],expr:[],action:[],undress:[],uc:[],char:[],fx:[],env:[],light:[],all:[]}
 };
 const TAB_TAGS_KEY='mb_tab_tags_v1';
 const TAB_TAG_IDS=['pose','shot','cloth','undress','expr','action','fx','env','light','uc','all','char'];
 function loadTabTags(){
  const empty={pose:[],shot:[],cloth:[],expr:[],action:[],undress:[],uc:[],char:[],fx:[],env:[],light:[],all:[]};
  try{
   const raw=JSON.parse(localStorage.getItem(TAB_TAGS_KEY)||'{}');
   if(!raw||typeof raw!=='object')return empty;
   for(const k of TAB_TAG_IDS){
    if(k==='action')raw.action=['action','hand','leg'].flatMap(id=>Array.isArray(raw[id])?raw[id]:[]);
    if(Array.isArray(raw[k])){
     empty[k]=raw[k].filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(x=>{const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};if(x.disabled===true)t.disabled=true;return t;});
    }
   }
  }catch(_){}
  return empty;
 }
 function saveTabTags(){
  saveCastSlots();
  try{localStorage.setItem(TAB_TAGS_KEY,JSON.stringify(state.tabTags));}catch(_){}
   window.rdMb401Codex?.syncActiveTray?.();
 }
 state.tabTags=loadTabTags();
 try{
  const legacy=JSON.parse(localStorage.getItem(TAB_TAGS_KEY));
  if(legacy&&(Array.isArray(legacy.hand)||Array.isArray(legacy.leg))){
   const next={...legacy,action:state.tabTags.action};
   delete next.hand;delete next.leg;
   localStorage.setItem(TAB_TAGS_KEY,JSON.stringify(next));
  }
  const chips=JSON.parse(localStorage.getItem(CUSTOM_CHIPS_KEY));
  if(Array.isArray(chips)&&chips.some(c=>['hand','leg'].includes(c?.cat))){
   for(const c of chips)if(['hand','leg'].includes(c?.cat))c.cat='action';
   localStorage.setItem(CUSTOM_CHIPS_KEY,JSON.stringify(chips));
  }
 }catch(_){}

 let lastCodexChipKind='pose';
 let lastCodexPoseCount='1:1';
 let lastCodexRefineSub='expr';

 const normKey=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,'_');
 const dispTag=s=>String(s||'').trim().replace(/_/g,' ');
 const fmtCount=n=>{
  const v=Number(n)||0;
  if(v>=1e6)return (v/1e6).toFixed(1)+'M';
  if(v>=1e3)return (v/1e3).toFixed(1)+'K';
  return v>0?String(v):'V5';
 };

 function parseWeightedTags(text){
  const raw=String(text||'').trim();
  if(!raw)return [];
  const parts=[];
  let start=0,depth=0,inCol=false;
  function add(end){
   const chunk=raw.slice(start,end),item=chunk.trim();
   if(!item)return;
   const offset=start+chunk.indexOf(item);
   const m=item.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))::([\s\S]+?)::$/);
   const weighted=m&&Number.isFinite(Number(m[1]));
   const weight=weighted?Number(m[1]):1;
   const rawInner=weighted?m[2]:item;
   const dotClose=Boolean(weighted&&/,\s*$/.test(rawInner));
   const cleanTag=dotClose?rawInner.replace(/,\s*$/,'').trim():rawInner;
   // Keep the original token and its exact bounds for untouched weights and separators.
   parts.push({tag:cleanTag,dotClose,weight,originalWeight:weight,original:item,source:raw,offset});
  }
  for(let i=0;i<raw.length;i++){
   const ch=raw[i];
   if(ch==='\\'){i++;continue;}
   if(ch===':'&&raw[i+1]===':'){
    if(!inCol){
     if(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw.slice(start,i).trim())){inCol=true;i++;continue;}
    }else{
     inCol=false;i++;continue;
    }
   }
   if(ch==='('||ch==='['||ch==='{')depth++;
   else if(ch===')'||ch===']'||ch==='}')depth=Math.max(0,depth-1);
   if(ch===','&&depth===0&&!inCol){add(i);start=i+1;}
  }
  add(raw.length);
  return parts;
 }

 function formatWeightedTag(item){
  if(item.original&&item.weight===item.originalWeight)return item.original;
  const raw=String(item?.tag||'').replace(/,\s*$/,'').trim();
  if(!raw)return '';
  const role=item.rolePrefix||'';
  const t=role?role+raw.replace(/^(?:source|target|mutual)#/i,''):raw;
  const w=Number(item?.weight);
  if(!Number.isFinite(w)||w===1)return t;
  return item?.dotClose?(String(w)+'::'+t+', ::'):((item.rolePrefix?w.toFixed(2):String(w))+'::'+t+'::');
 }

 function stepWeight(item,step){
  // Allow existing out-of-range values to move towards the usual range without jumping.
  const low=Math.min(0.5,item.originalWeight??1),high=Math.max(2,item.originalWeight??1);
  let next=Number((item.weight+step).toFixed(10));
  if(Math.abs(next)<0.0001)next=step>0?0.05:-0.05;
  return Math.min(high,Math.max(low,next));
 }

 function serializeWeightedTags(items){
  let out='',prev=null;
  for(const item of items){
   if(item?.disabled)continue;
   const text=formatWeightedTag(item);
   if(!text)continue;
   if(prev){
    const gap=prev.source&&prev.source===item.source?prev.source.slice(prev.offset+prev.original.length,item.offset):'';
    out+=/^\s*,\s*$/.test(gap)?gap:', ';
   }
   out+=text;prev=item;
  }
  return out;
 }

 function hasDuplicateTag(items,cand){
  const candFmt=formatWeightedTag(cand).toLowerCase();
  const candNorm=normKey(cand?.tag||'');
  return items.some(x=>formatWeightedTag(x).toLowerCase()===candFmt||(candNorm&&normKey(x.tag)===candNorm));
 }

 function openCodexDb(){
  return new Promise((resolve,reject)=>{
   if(!window.indexedDB){reject(new Error('IndexedDB 미지원'));return;}
   const req=indexedDB.open(CODEX_DB,1);
   req.onupgradeneeded=()=>{
    const db=req.result;
    if(!db.objectStoreNames.contains(CODEX_STORE))db.createObjectStore(CODEX_STORE);
   };
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error||new Error('IDB 오류'));
  });
 }

 async function readCodexCache(){
  let db;
  try{
   db=await openCodexDb();
   return await new Promise(resolve=>{
    const tx=db.transaction(CODEX_STORE,'readonly');
    const req=tx.objectStore(CODEX_STORE).get(CODEX_KEY);
    req.onsuccess=()=>resolve(req.result||null);
    req.onerror=()=>resolve(null);
   });
  }catch(_){return null;}finally{db?.close();}
 }

 async function writeCodexCache(data){
  let db;
  try{
   db=await openCodexDb();
   return await new Promise(resolve=>{
    const tx=db.transaction(CODEX_STORE,'readwrite');
    tx.oncomplete=()=>resolve(true);
    tx.onerror=()=>resolve(false);
    tx.onabort=()=>resolve(false);
    tx.objectStore(CODEX_STORE).put(data,CODEX_KEY);
   });
  }catch(_){return false;}finally{db?.close();}
 }

 let codexBuildSeq=0;
 const yieldIdleChunk=()=>new Promise(resolve=>{
  if(window.scheduler?.yield){window.scheduler.yield().then(resolve,()=>setTimeout(resolve,0));return;}
  if(typeof window.requestIdleCallback==='function'){window.requestIdleCallback(()=>resolve(),{timeout:45});return;}
  setTimeout(resolve,0);
 });
 const emitCodexStage=stage=>{
  try{window.dispatchEvent(new CustomEvent('mb5103-codex-stage',{detail:{stage,count:state.rows.length}}));}catch(_){}
 };
 const isCodexIndexing=()=>Boolean(state.loaded&&state.indexStage===1);
 function appendCodexStatusHint(el){
  if(!el||!isCodexIndexing())return;
  const old=el.querySelector?.('.mb5103-idx-hint');
  if(old)return;
  const hint=node('span',null,'mb5103-idx-hint','정확 검색 준비됨 · 확장 인덱스 준비 중');
  el.append(hint);
 }
 function renderCodexOfflineBox(container,onRetry,opts={}){
  if(!container)return;
  const box=node('div',null,'mb5103-offline-box'+(opts.compact?' is-compact':''));
  const msg=node('p',null,'mb5103-offline-msg',state.error||'오프라인 또는 서버 오류로 도감을 불러오지 못했어요.');
  const row=node('div',null,'mb5103-offline-actions');
  const directBadge=node('span',null,'mb5103-direct-badge','직접 입력 가능');
  const retryBtn=button('도감 재시도',()=>{
   retryBtn.disabled=true;
   retryBtn.textContent='재시도 중…';
   state.error='';
   loadCodex({force:true}).then(()=>{
    if(onRetry)onRetry();
   }).catch(()=>{
    if(onRetry)onRetry();
   });
  });
  retryBtn.className='mb401-btn mb5103-retry-btn';
  row.append(directBadge,retryBtn);
  box.append(msg,row);
  container.append(box);
  return box;
 }

 async function indexCodex(payload){
  if(!payload||!Array.isArray(payload.rows))throw new Error('도감 JSON 형식이 올바르지 않아요');
  const buildId=++codexBuildSeq;
  // Stage 1: Build core exact lookup (exact ID, Korean representative name, verified aliases, small keyword map)
  const rows=payload.rows,byTag=new Map(),byAlias=new Map(),exactKo=new Map(),coreRecords=new Map();
  const quickLabels=new Map();
  for(const pair of [...CAST_QUICK_FEMALE,...CAST_QUICK_PARTNER,...CAST_QUICK_OTHER,...Object.values(TAB_SEARCH_META).flatMap(m=>m.quick)]){
   if(!Array.isArray(pair)||!pair[1])continue;
   const key=normKey(pair[0]);
   quickLabels.set(key,[...(quickLabels.get(key)||[]),pair[1].toLowerCase()]);
  }
  const addExactKo=(kw,r)=>{
   const k=String(kw||'').trim().toLowerCase().replace(/\s+/g,'');
   if(!k||k.length>24)return;
   let arr=exactKo.get(k);
   if(!arr){arr=[r];exactKo.set(k,arr);}
   else if(arr.length<12)arr.push(r);
  };
  for(let i=0;i<rows.length;i++){
   const r=rows[i],k=normKey(r[0]);
   if(!r[10]&&Object.hasOwn(NAI_OFFICIAL_RENAMES,k))r[10]=NAI_OFFICIAL_RENAMES[k];
   if(k&&!byTag.has(k))byTag.set(k,r);
   const ks=k.replace(/_/g,' ');
   const nai=dispTag(r[10]).toLowerCase();
   if(nai&&!byAlias.has(normKey(r[10])))byAlias.set(normKey(r[10]),r);
   const ov1=koOverrideMap.get(ks)||koOverrideMap.get(k);
   if(ov1){
    if(ov1.ko)addExactKo(ov1.ko,r);
    for(const oal of ov1.aliases)addExactKo(oal,r);
   }
   if(r[6]){
    const firstComma=String(r[6]).indexOf(',');
    const primaryKw=(firstComma>=0?String(r[6]).slice(0,firstComma):String(r[6])).trim();
    if(primaryKw)addExactKo(primaryKw,r);
   }
   if(quickLabels.has(k)){for(const ql of quickLabels.get(k))addExactKo(ql,r);}
   const slimRec={r,k,ks,nai,cnt:Number(r[4])||0,cat:r[2],sub:r[3],tag:ks,vtab:classifyTag(k,r[2],r[3]).vtab};
   if(ks&&!coreRecords.has(ks))coreRecords.set(ks,slimRec);
   if(nai&&!coreRecords.has(nai))coreRecords.set(nai,slimRec);
  }
  if(buildId!==codexBuildSeq)return rows.length;
  smartByTag=coreRecords;
  Object.assign(state,{rows,byTag,byAlias,coreExactKo:exactKo,coreQuickLabels:quickLabels,loaded:true,indexStage:state.indexStage===2?2:1,error:''});
  emitCodexStage(1);
  queueMicrotask(()=>refreshProPanels());

  // Stage 2: Build full search records & inverted index in idle/chunked slices
  await yieldIdleChunk();
  if(buildId!==codexBuildSeq)return rows.length;
  const idx=new Array(rows.length),records=new Map();
  let slice=performance.now();
  for(let i=0;i<rows.length;i++){
   const r=rows[i],k=normKey(r[0]);
   if(!r[10]&&Object.hasOwn(NAI_OFFICIAL_RENAMES,k))r[10]=NAI_OFFICIAL_RENAMES[k];
   if(r[7]){
    for(const rawAl of String(r[7]).match(/[^,]+/g)||[]){
     const ak=normKey(rawAl);
     if(ak&&!byAlias.has(ak))byAlias.set(ak,r);
    }
   }
   const ks=k.replace(/_/g,' ');
   const kc=k.replace(/[_\s-]+/g,'');
   const ov2=koOverrideMap.get(ks)||koOverrideMap.get(k);
   const kwRaw=String(r[6]||'').toLowerCase();
   const kws=kwRaw?(kwRaw.match(/[^,]+/g)||[]).map(x=>x.trim()).filter(Boolean):[];
   if(ov2){
    const ovKo=ov2.ko.toLowerCase();
    if(ovKo){const idxOld=kws.indexOf(ovKo);if(idxOld>=0)kws.splice(idxOld,1);kws.unshift(ovKo);}
    for(const oal of ov2.aliases){const lo=oal.toLowerCase();if(lo&&!kws.includes(lo))kws.push(lo);}
   }
   for(const label of quickLabels.get(k)||quickLabels.get(normKey(r[10]))||[])if(!kws.includes(label))kws.push(label);
   const kwc=kws.map(x=>x.replace(/\s+/g,'')).join(' ');
   const choSrc=ov2?[ov2.ko,...ov2.aliases,String(r[6]||'')].filter(Boolean).join(', '):(r[6]||'');
   const cho=toChoseong(choSrc);
   const desc=String(r[5]||'').toLowerCase();
   const al=String(r[7]||'').toLowerCase().replace(/_/g,' ');
   const rel=String(r[8]||'').toLowerCase().replace(/_/g,' ');
   const nai=dispTag(r[10]).toLowerCase(),cnt=Number(r[4])||0,cat=r[2],sub=r[3];
   const kwsNS=kws.map(w=>w.replace(/\s+/g,''));
   const rec=idx[i]={r,k,ks,kc,kws,kwc,cho,desc,al,rel,nai,cnt,cat,sub,
    tag:ks,tagNS:kc,tagWords:ks.split(/[\s-]+/),kwsNS,kwsCho:kws.map(toKoChosung),
    kwsJamo:kwsNS.map(w=>toCompatJamo(w)),descNS:desc.replace(/\s+/g,''),
    aliases:al.match(/[^,\s][^,]*/g)?.map(x=>x.trim())||[],related:rel.match(/[^,\s][^,]*/g)?.map(x=>x.trim())||[],
    pop:mb560Query.popBucket(cnt,cat==='nai_v5'||quickLabels.has(k),ks),...classifyTag(k,cat,sub)};
   records.set(ks,rec);
   if(nai)records.set(nai,rec);
   if((i&511)===511&&performance.now()-slice>=8){
    await yieldIdleChunk();
    if(buildId!==codexBuildSeq)return rows.length;
    slice=performance.now();
   }
  }
  const builtSearchIndex=await mb560Query.buildSearchInvertedIndex(idx,yieldIdleChunk);
  if(buildId!==codexBuildSeq)return rows.length;
  searchIndex=builtSearchIndex;
  orderPopular(idx);
  smartByTag=records;
  Object.assign(state,{rows,byTag,byAlias,idx,loaded:true,indexStage:2,error:''});
  emitCodexStage(2);
  queueMicrotask(()=>refreshProPanels());
  if(window.rdSceneEngine?.buildCodexIndex&&window.rdSceneEngine?.setCodexIndex){
   window.rdSceneEngine.setCodexIndex(window.rdSceneEngine.buildCodexIndex(rows));
   queueMicrotask(()=>{
    if(typeof window.generate==='function')window.generate();
    else window._mb411SyncRefineStrip?.();
   });
  }
  return rows.length;
 }

 function loadCodex(opts={}){
  if(state.loaded&&!opts.force)return Promise.resolve(state.rows.length);
  if(state.loading&&!opts.force)return state.loading;
  if(opts.force)state.error='';
  state.loading=(async()=>{
   const [cached]=await Promise.all([readCodexCache(),loadKoOverride().catch(()=>0)]);
   if(cached&&cached.v===1&&Array.isArray(cached.rows)&&cached.rows.length>1000){
    try{
     const n=await indexCodex(cached);
     if(navigator.onLine&&location.protocol!=='file:'){
      (async()=>{
       try{
        const hr=await fetch(CODEX_URL,{method:'HEAD',cache:'no-cache'});
        if(!hr.ok)return;
        const sig=(hr.headers.get('etag')||hr.headers.get('last-modified')||'').trim();
        let prevSig='';
        try{prevSig=localStorage.getItem('mb_codex_etag_v1')||'';}catch(_){}
        if(sig&&sig!==prevSig){
         const fr=await fetch(CODEX_URL,{cache:'no-cache'});
         if(!fr.ok)return;
         const fresh=await fr.json();
         if(fresh&&fresh.v===1&&Array.isArray(fresh.rows)&&fresh.rows.length>1000){
          await indexCodex(fresh);
          writeCodexCache(fresh);
          try{localStorage.setItem('mb_codex_etag_v1',sig);}catch(_){}
         }
        }else if(sig&&!prevSig){
         try{localStorage.setItem('mb_codex_etag_v1',sig);}catch(_){}
        }
       }catch(_){}
      })();
     }
     return n;
    }catch(_){}
   }
   try{
    const res=await fetch(CODEX_URL,{cache:'default'});
    if(!res.ok)throw new Error('HTTP '+res.status);
    const sig=(res.headers.get('etag')||res.headers.get('last-modified')||'').trim();
    const data=await res.json();
    const n=await indexCodex(data);
    writeCodexCache(data);
    if(sig){try{localStorage.setItem('mb_codex_etag_v1',sig);}catch(_){}}
    return n;
   }catch(e){
    state.error='오프라인 또는 로컬 파일 환경에서는 도감 JSON을 불러올 수 없어요. 아래에서 도감 파일(core_general_meta.json)을 한 번 선택하면 브라우저에 영구 캐시돼요.';
    return 0;
   }
  })().finally(()=>{state.loading=null;});
  return state.loading;
 }

 const STUDIO_TAG_KO={"anal_penetration":"애널 삽입 묘사","complementary_colors":"보색 대비 컬러 배색","cool_colors":"차가운 한색 계열 색감","game_asset":"게임 리소스·에셋 스타일","holding_penis":"손으로 성기를 쥐고 있는 동작","missing_limb":"팔다리 누락(오류 방지용)","muted_color":"채도를 낮춘 차분한 색감","muted_colors":"채도를 낮춘 차분한 색감","pale_colors":"연하고 옅은 파스텔 톤 색감","warm_colors":"따뜻한 난색 계열 색감","masterpiece":"걸작·최상급 퀄리티(NAI 품질 태그)","best_quality":"최고 품질(NAI 품질 태그)","amazing_quality":"매우 뛰어난 품질(NAI V4/V5 품질 태그)","very_aesthetic":"매우 미적이고 세련된 작화(NAI 미학 태그)","newest":"최신 작화 스타일(NAI V4/V5 연도 태그)","no_text":"이미지 내 텍스트·글자 제거","worst_quality":"최악의 저품질(네거티브용)","bad_quality":"낮은 품질(네거티브용)","low_quality":"저품질(네거티브용)","normal_quality":"평범한 품질(네거티브용)","displeasing":"불쾌하거나 어색한 작화(네거티브용)","very_displeasing":"매우 어색하고 거친 작화(네거티브용)","amateur":"아마추어·미숙한 그림체(네거티브용)","bad_illustration":"완성도가 떨어지는 일러스트(네거티브용)","best_illustration":"완성도 높은 일러스트","bad_eyes":"어색하거나 뭉개진 눈(네거티브용)","bad_fingers":"어색하거나 뒤틀린 손가락(네거티브용)","bad_hand_structure":"손 구조 오류(네거티브용)","bad_hands":"어색한 손 묘사(네거티브용)","bad_legs":"어색한 다리 묘사(네거티브용)","bad_limb":"어색한 팔다리(네거티브용)","bad_limbs":"어색한 팔다리(네거티브용)","bad_portrait":"어색한 인물화 구도(네거티브용)","bad_posture":"어색한 자세(네거티브용)","anatomical_structure_error":"인체 해부학 구조 오류(네거티브용)","animation_error":"작화 붕괴·애니메이션 오류(네거티브용)","asymmetrical_face":"좌우 비대칭 얼굴(네거티브용)","cloned_face":"복제된 듯 똑같은 얼굴(네거티브용)","deformed_feet":"기형적인 발 묘사(네거티브용)","malformed_feet":"뒤틀린 발 묘사(네거티브용)","distorted":"왜곡된 형태(네거티브용)","distorted_anatomy":"왜곡된 인체 비율(네거티브용)","distorted_body":"왜곡된 신체(네거티브용)","distorted_composition":"무너진 화면 구도(네거티브용)","distorted_face":"왜곡된 얼굴(네거티브용)","extra_feet":"발 개수가 많음(네거티브용)","extra_leg":"다리 개수가 많음(네거티브용)","extra_limbs":"팔다리 개수가 많음(네거티브용)","extra_toes":"발가락 개수가 많음(네거티브용)","fused_toes":"붙어버린 발가락(네거티브용)","missing_limbs":"팔다리 누락(네거티브용)","missing_toes":"발가락 누락(네거티브용)","imperfect_fingers":"불완전한 손가락(네거티브용)","mutated":"기형·변형(네거티브용)","poorly_drawn_face":"어설프게 그려진 얼굴(네거티브용)","wrong_body_proportions":"어색한 신체 비율(네거티브용)","wrong_head_size":"어색한 머리 크기(네거티브용)","ugly":"추하거나 망가진 외형(네거티브용)","deficient":"완성도 부족(네거티브용)","inadequate":"품질 미달(네거티브용)","incomplete":"미완성 작화(네거티브용)","subpar":"수준 미달(네거티브용)","unsatisfactory":"만족스럽지 못한 품질(네거티브용)","cheesy":"촌스럽거나 유치한 연출(네거티브용)","blotches":"얼룩·번짐 노이즈(네거티브용)","captions":"자막·캡션 텍스트(네거티브용)","disorganized_colors":"정리되지 않은 산만한 색감(네거티브용)","dull_colors":"칙칙하고 탁한 색감(네거티브용)","uneven_coloring":"고르지 못한 채색(네거티브용)","unnatural_hair":"부자연스러운 머리카락(네거티브용)","unrealistic_colors":"부자연스러운 색감(네거티브용)","unrealistic_proportions":"부자연스러운 인체 비율(네거티브용)","overexposed":"노출 과다·하얗게 날아간 화면(네거티브용)","washed_out":"색이 바래고 흐릿한 화면(네거티브용)","white_blank_page":"빈 흰 종이·여백(네거티브용)","white_haze":"하얀 안개·뿌연 막(네거티브용)","yellow_tint":"누런 색감 끼임(네거티브용)","yellow_tone":"누런 톤 치우침(네거티브용)","vertical_banding":"세로 줄무늬 노이즈(네거티브용)","vertical_lines":"세로선 노이즈(네거티브용)","fewer_details":"디테일 부족(네거티브용)","low_detail":"낮은 디테일(네거티브용)","messy_details":"지저분하고 뭉개진 디테일(네거티브용)","sketchy":"거친 스케치 느낌","screentone":"만화 스크린톤 질감","western_comics":"서양 코믹스 화풍","simple_illustration":"단순한 일러스트 스타일","simple_shading":"단순한 명암 채색","semi-realistic":"반실사 화풍","clean_lineart":"깔끔하고 정돈된 선화","bright_color":"밝고 화사한 색감","vibrant_colors":"선명하고 생동감 있는 색감","cool_tone":"차가운 톤 색감","hot_coloring":"강렬하고 따뜻한 채색","color_shadow":"컬러가 감도는 그림자 명암","dim_shadow":"은은하고 어두운 그림자","deep_shadows":"깊고 진한 그림자","depthness":"명암과 입체감 깊이 강화(NAI V5 전용)","soft_lighting":"부드럽고 은은한 조명","volumetric_lighting":"공기 중 빛줄기가 느껴지는 볼류메트릭 조명","night_window_backlighting":"밤 창가에서 들어오는 역광 조명","enhanced_body_contours_through_light_and_shadow":"빛과 그림자로 신체 윤곽 강조","realistic_skin_textures":"사실적인 피부 질감 묘사","high_detail":"높은 디테일 묘사","highly_detailed":"매우 세밀한 묘사","ultra_detailed":"초고밀도 디테일 묘사","detailed_eyes":"세밀하게 묘사된 눈동자","detailed_face":"세밀한 얼굴 묘사","detailed_hair":"세밀한 머리카락 묘사","detailed_nose":"세밀한 코 묘사","detailed_pupils":"세밀한 동공 묘사","shiny_hair":"윤기 흐르는 머리카락","colored_lips":"혈색·색조가 들어간 입술","reddish_lips":"붉은빛이 감도는 입술","flushed_cheeks":"붉게 달아오른 뺨","rosy_cheeks":"장밋빛 뺨","soft_blush":"은은한 홍조","cheek_blush_lines":"뺨 위 홍조 사선","striped_blush":"줄무늬 홍조 표현","red_ears":"붉어진 귀","cloudy_eyes":"초점 없이 흐려진 눈빛","cel_rendering":"셀 애니메이션식 채색","thick_outlines":"굵고 또렷한 외곽선","pastel_colors":"부드러운 파스텔 톤 색감","no_lineart":"외곽선 없는 무테 채색","blue_archive":"블루 아카이브 스타일","blue_archive_style":"블루 아카이브 공식 화풍","official_art":"공식 일러스트 느낌","official_style":"공식 원화 스타일","reference":"레퍼런스 시트·설정화(네거티브용)","sequence":"연속 컷·시퀀스(네거티브용)","ych_(character)":"YCH 템플릿 캐릭터(네거티브용)","high_angle":"위에서 내려다보는 하이 앵글","extreme_close-up":"극도로 가까이 당긴 익스트림 클로즈업","close_perspective":"가까운 원근감·밀착 시점","close-up_expression":"표정을 가까이 담은 클로즈업","close-up_intimacy":"밀착된 친밀한 클로즈업 구도","face_focus":"얼굴에 초점을 맞춘 구도","upper_body_focus":"상반신에 초점을 맞춘 구도","from_front":"정면에서 바라본 구도","dramatic_foreshortening":"강렬한 원근 단축법 구도","dynamic_silhouette":"역동적인 실루엣 강조","widescreen":"와이드스크린 시네마 비율","looking_back_over_shoulder":"어깨 너머로 뒤돌아보는 시선","looking_down_at_viewer":"보는 이를 내려다보는 시선","looking_up_at_viewer":"보는 이를 올려다보는 시선","peeking_upward":"위로 슬쩍 올려다보는 시선","teasing_gaze":"장난스럽고 도발적인 시선","upside-down_face":"거꾸로 뒤집힌 얼굴 구도","looming":"위에서 덮치듯 다가오는 압박감","mirror_reflection":"거울에 비친 반사 모습","facing_mirror":"거울을 마주 보고 있는 구도","in_front_of_mirror":"거울 앞 배치","sexual_intercourse":"성교·결합 장면 묘사","anal_intercourse":"애널 성교 묘사","deep_insertion":"깊은 삽입 묘사","penetration":"삽입 묘사","oral":"구강 애무 묘사","hug":"포옹 동작","about_to_penetrate":"삽입 직전의 긴장감 있는 순간","penis_in_pussy":"질 내 결합·삽입 묘사","penis_in_ass":"애널 결합·삽입 묘사","penis_in_mouth":"구강 내 삽입·펠라치오 묘사","penis_between_thighs":"허벅지 사이에 끼운 대퇴 성교 묘사","piledriver_position":"파일드라이버(다리 접어 올린) 체위","sitting_sex":"앉은 자세로 결합하는 체위","standing_sex_from_behind":"서서 뒤에서 결합하는 후배위","woman_on_top":"여성이 위에 올라탄 기승위 계열","on_top":"상대 위에 올라탄 자세","straddling_on_top":"상대 위에 걸터앉은 자세","weight_on_female":"여성 쪽에 무게 중심이 실린 자세","dominant":"주도적이고 압도하는 분위기","dominant_female":"여성이 주도권을 쥔 구도","confident_posture":"자신감 넘치는 당당한 자세","deep_kiss":"깊고 진한 키스","intimate":"친밀하고 밀착된 분위기","close_embrace":"몸을 바짝 밀착한 포옹","intimate_embrace":"친밀하게 껴안은 자세","intimate_foreplay":"친밀한 애무·전희 장면","romantic_mood":"로맨틱하고 감성적인 분위기","romantic_tension":"설레고 긴장감 감도는 로맨틱 무드","heightened_tension":"고조된 긴장감","hushed_tension":"숨 죽인 듯 조용한 긴장감","muffled_tension":"억눌린 숨결과 긴장감","secret":"은밀하고 비밀스러운 분위기","sensitive_reaction":"민감하게 반응하는 표정·몸짓","back_against_wall":"등을 벽에 기댄 자세","backseat":"차량 뒷좌석 공간","behind_curtain":"커튼 뒤 은밀한 공간","cramped_space":"좁고 밀착된 공간감","cornered":"구석에 몰린 구도","bent_over_sofa_armrest":"소파 팔걸이에 상체를 숙인 자세","closed_legs":"두 다리를 모은 자세","folded_legs":"다리를 접어 올린 자세","knees_apart":"양 무릎을 벌린 자세","raised_legs":"다리를 위로 들어 올린 자세","one_leg_held_up":"한쪽 다리를 들고 있는 자세","one_leg_lifted_high":"한쪽 다리를 높이 들어 올린 자세","one_leg_lifted_high_over_his_arm":"한쪽 다리를 상대 팔 위로 높이 올린 자세","other_leg_lifted_high":"반대쪽 다리를 높이 들어 올린 자세","leg_over_his_hip":"다리를 상대 허리에 걸친 자세","legs_wrapped_around_waist":"두 다리로 허리를 감싼 자세","legs_wrapped_around_his_waist":"두 다리로 상대 허리를 감싼 자세","holding_thigh":"허벅지를 붙잡은 손동작","gripping_curtain_fabric":"커튼 천을 꽉 쥔 손","gripping_cushion":"쿠션을 꽉 쥔 손","gripping_handrail":"난간을 꽉 쥔 손","hair_cascading_down":"머리카락이 아래로 흘러내리는 묘사","hair_falling_forward":"머리카락이 앞으로 쏟아져 내리는 묘사","hand_on_his_chin":"상대 턱에 손을 올린 동작","hands_guiding":"손으로 이끌어주는 동작","hands_on_counter":"카운터·선반에 양손을 짚은 자세","hands_on_mirror":"거울 표면에 손을 짚은 자세","hands_pinning_wrists":"손으로 상대 손목을 제압해 누른 동작","hands_resting_on_his_arms":"상대 팔 위에 손을 얹은 자세","palms_on_glass":"유리창에 손바닥을 댄 자세","head_hanging_off_bed_edge":"침대 끝으로 머리가 젖혀져 늘어진 자세","head_hanging_off_edge_of_bed":"침대 끝으로 머리가 늘어진 자세","head_tilted_to_side":"고개를 옆으로 기울인 자세","head_tilted_up":"고개를 위로 젖힌 자세","held_from_behind":"뒤에서 안겨 붙잡힌 자세","lifted":"몸이 번쩍 들어 올려진 자세","lifted_up":"위로 들어 올려진 자세","pinned_against_wall":"벽에 밀착되어 제압된 자세","pinned_down":"아래로 눌려 제압된 자세","pinned_male":"남성이 눌려 제압된 구도","pinning":"상대를 눌러 제압하는 동작","pinning_his_wrists_down":"상대의 양 손목을 눌러 제압한 동작","female_pinning_male_wrists_down_on_bed":"여성이 침대 위에서 남성의 손목을 누른 구도","pressed_against_glass":"유리벽에 몸이 밀착된 자세","pressed_against_wall":"벽에 몸이 밀착된 자세","pressed_against_wall_behind_curtain":"커튼 뒤 벽에 밀착된 자세","wrists_held_above_head":"양 손목이 머리 위로 붙잡힌 자세","wrists_pinned":"손목이 제압된 자세","ribbon_bound_wrists":"리본으로 손목이 묶인 연출","wrists_tied_with_silk_ribbon":"실크 리본으로 손목이 묶인 연출","silk_ribbon":"부드러운 실크 리본","soft_bondage":"부드러운 결박 연출","wearing_blindfold":"안대를 착용한 상태","kneeling_under_desk":"책상 아래 무릎 꿇은 자세","kneeling_under_table":"테이블 아래 무릎 꿇은 자세","leaning_against_window":"창가에 기댄 자세","leaning_close":"얼굴·몸을 가까이 숙인 자세","leaning_close_to_his_face":"상대 얼굴 가까이 다가간 자세","leaning_forward_on_railing":"난간에 상체를 기대어 숙인 자세","leaning_forward_on_wet_rock":"젖은 바위에 상체를 기대어 숙인 자세","leaning_into_him":"상대 품에 기대어 밀착한 자세","leaning_on_railing":"난간에 기댄 자세","leaning_on_wet_rock":"젖은 바위에 기댄 자세","sitting_close":"바짝 붙어 앉은 자세","sitting_on_bed_edge":"침대 가장자리에 걸터앉은 자세","sitting_on_edge_of_bed":"침대 가장자리에 걸터앉은 자세","sitting_on_chair":"의자에 앉은 자세","sitting_on_counter":"카운터·식탁 위에 올라앉은 자세","standing_close":"바짝 붙어 서 있는 자세","standing_male":"서 있는 남성","standing_on_stairs":"계단 위에 서 있는 자세","in_hot_spring_water":"온천수 안에 몸을 담근 장면","outdoor_onsen":"야외 노천 온천 배경","rising_steam":"피어오르는 수증기·김","water_ripples":"수면에 번지는 물결 파문","1girl_embraced_from_behind_by_a_man_sliding_his_hand_under_her_clothes":"뒤에서 남성이 여성을 안고 옷 안으로 손을 넣는 장면","1girl_facing_away":"여성이 뒤돌아 등지고 있는 구도","1girl_kneeling_and_performing_fellatio_on_a_standing_man":"무릎 꿇은 여성이 서 있는 남성에게 구강 애무하는 구도","1girl_kneeling_and_stroking_a_standing_man":"무릎 꿇은 여성이 서 있는 남성을 손으로 애무하는 구도","1girl_kneeling_in_front_of_a_standing_man":"서 있는 남성 앞에 여성이 무릎 꿇은 구도","1girl_leaning_over_and_pinning_down_a_lying_man_on_bed":"여성이 침대에 누운 남성 위로 올라타 제압하는 구도","1girl_lifted_facing_a_man":"여성이 남성과 마주 본 채 들어 올려진 구도(대면좌위)","1girl_lying_on_back_with_a_man_on_top":"여성이 등을 대고 눕고 남성이 위에 있는 정상위 구도","1girl_lying_on_back_with_a_man_thrusting_between_her_closed_thighs":"누운 여성의 모은 허벅지 사이로 남성이 밀착하는 구도","1girl_lying_on_side_with_a_man_lying_behind_her":"옆으로 누운 여성의 뒤에서 남성이 밀착해 누운 측위 구도","1girl_lying_prone_with_a_man_on_top":"엎드린 여성 위에 남성이 올라탄 엎드린 후배위 구도","1girl_on_all_fours_with_a_man_kneeling_behind":"네 발로 엎드린 여성 뒤에 남성이 무릎 꿇은 후배위 구도","1girl_on_back_with_a_butt_plug_and_a_man_between_her_legs":"누운 여성 다리 사이에 남성이 자리한 토이 연출 구도","1girl_on_back_with_a_man_kneeling_between_her_legs":"누운 여성의 다리 사이에 남성이 무릎 꿇고 마주한 구도","1girl_on_back_with_a_man_kneeling_between_her_legs_using_a_dildo":"누운 여성 다리 사이에서 남성이 토이를 사용하는 구도","1girl_on_back_with_a_man_on_top":"여성이 등을 대고 눕고 남성이 위에 올라탄 정상위 구도","1girl_on_back_with_legs_folded_to_chest_and_a_man_pressing_down_on_top":"누운 여성의 다리를 가슴 쪽으로 접고 남성이 위에서 누른 구도","1girl_on_back_with_legs_pushed_back":"등을 대고 누운 여성의 다리가 뒤로 밀려 올라간 구도","1girl_pressed_against_wall_by_a_man":"남성에 의해 벽에 밀착된 여성 구도","1girl_pressed_against_wall_by_a_standing_man":"서 있는 남성에 의해 벽에 밀착된 여성 구도","1girl_pressed_front-first_against_a_glass_wall_by_a_man_behind_her":"뒤의 남성에 의해 여성 앞면이 유리벽에 밀착된 구도","1girl_sitting_and_using_her_feet_on_a_standing_man":"앉은 여성이 발로 서 있는 남성을 애무하는 구도","1girl_sitting_on_desk_leaning_back_with_a_man_standing_between_legs":"책상 위에 앉아 뒤로 기댄 여성 다리 사이에 남성이 선 구도","1girl_sitting_while_a_man_kneels_between_her_legs_holding_a_vibrator":"앉은 여성 다리 사이에 남성이 무릎 꿇고 바이브레이터를 든 구도","1girl_standing_bent_over_with_a_man_standing_behind_her":"서서 상체를 숙인 여성 뒤에 남성이 선 입위 후배위 구도","1girl_standing_pressed_facing_a_large_mirror_with_a_man_penetrating_her_from_behind":"큰 거울을 마주 보고 선 여성 뒤에서 남성이 결합하는 구도","1girl_standing_with_a_man_behind_her":"서 있는 여성 뒤에 남성이 밀착해 선 구도","1girl_straddling_a_man":"남성 위에 여성이 걸터앉은 기승위 구도","1girl_straddling_a_man_facing_away":"남성 위에 여성이 뒤돌아 걸터앉은 배면 기승위 구도","1girl_straddling_a_man_in_the_cramped_backseat_of_a_car":"좁은 차 뒷좌석에서 여성이 남성 위에 걸터앉은 구도","1girl_straddling_a_man_on_bed":"침대 위에서 여성이 남성 위에 걸터앉은 기승위 구도","1girl_straddling_a_sitting_man_without_penetration":"앉은 남성 위에 삽입 없이 밀착해 걸터앉은 구도","1girl_straddling_and_sitting_on_a_lying_man's_face":"누운 남성의 얼굴 위에 여성이 걸터앉은 구도","from_above":"위에서 내려다보는 부감 구도","from_below":"아래에서 올려다보는 로우 앵글","from_behind":"등 뒤에서 바라본 백뷰 구도","from_side":"측면에서 바라본 사이드 뷰","dutch_angle":"기울어진 사선 더치 앵글","wide_shot":"배경까지 넓게 담은 와이드 샷","cowboy_shot":"무릎 위 허벅지까지 담은 카우보이 샷","full_body":"머리부터 발끝까지 전신 구도","upper_body":"허리 위 상반신 구도","portrait":"얼굴·어깨 중심 인물 포트레이트","rim_lighting":"윤곽선을 따라 빛나는 림 라이트","backlighting":"뒤에서 비추는 역광 조명","dramatic_shadows":"명암 대비가 강한 드라마틱 그림자","bokeh":"배경이 몽환적으로 흐려지는 보케 효과","depth_of_field":"피사계 심도·원근 아웃포커싱","motion_blur":"역동적인 움직임 모션 블러","lens_flare":"렌즈에 번지는 빛 반사 플레어","sweat":"피부 위 땀방울 묘사","tears":"눈가에 맺힌 눈물 묘사","steam":"따뜻하게 피어오르는 김·수증기","medium_close-up":"허벅지·상반신 중심 미디엄 클로즈업","thighs_up":"허벅지 위부터 담는 반신 구도","tight_close-up":"아주 가까이 밀착한 타이트 클로즈업","tight_framing":"피사체에 꽉 차게 잡은 타이트 프레이밍","eye-level":"눈높이에서 수평으로 보는 아이레벨","top-down":"정수리 위에서 수직으로 내려다보는 탑다운","overhead_shot":"머리 위에서 내려다보는 오버헤드 샷","low_angle":"아래에서 올려다보는 로우 앵글","diagonal_angle":"사선으로 기울어진 다이애거널 앵글","dynamic_angle":"역동적인 원근의 다이내믹 앵글","side_view":"측면에서 바라본 사이드 뷰","side_profile_view_from_a_low_angle":"로우 앵글 측면 프로필 뷰","three-quarter_view":"약간 비스듬한 45도 사선 뷰","three-quarter_rear_view":"뒤쪽 45도 사선에서 바라본 후면 뷰","standing_rear_view":"서 있는 뒷모습 후면 뷰","lotus_female_rear_view":"연꽃 자세 여성 뒷모습 뷰","over-the-shoulder":"어깨 너머로 바라보는 숄더 샷","from_behind_male":"남성 등 뒤 너머로 보는 시점","behind_male":"남성 뒤쪽에서 바라본 구도","male_back_in_foreground":"전경에 남성의 등을 배치한 구도","viewed_from_behind_the_woman":"여성 뒤쪽에서 바라본 구도","far_away":"멀리서 넓게 잡은 원거리 샷","feet_focus":"발·다리 끝에 초점을 맞춘 구도","face_to_face":"서로 마주 보는 대면 구도","lying_on_back":"등을 대고 누운 자세","hands_on_her_hips":"여성의 허리·골반을 잡은 손","erect_penis":"발기한 남성 성기 묘사","two_men":"남성 2명 구도","three_men":"남성 3명 구도","two_penises":"성기 2개 동시 구도","extra_people":"배경·추가 인원 제외용(네거티브)","beside_her":"여성 옆에 자리한 배치","in_front_of_her_face":"여성 얼굴 바로 앞 배치","one_man_beside_another":"남성 둘이 나란히 선 배치","spit_roast":"앞뒤 동시 결합(스핏로스트)","simultaneous_vaginal_and_anal_penetration":"질·애널 동시 삽입(DP)","medium_shot":"허리~허벅지 기준 미디엄 샷","close-up":"얼굴·상체 중심 클로즈업","bird's-eye_view":"높은 곳에서 내려다보는 버즈아이 뷰","worm's-eye_view":"바닥 가까이서 올려다보는 로우 앵글","shallow_depth_of_field":"배경 흐림이 강한 얕은 심도","soft_focus":"부드럽게 번지는 소프트 포커스","fisheye":"강한 왜곡의 어안 렌즈 구도","telephoto_lens":"압축감이 느껴지는 망원 렌즈","wide-angle_lens":"시원한 원근감의 광각 렌즈","doggystyle":"네 발로 엎드린 후배위 체위","cowgirl_position":"여성이 위에 올라탄 기승위 체위","reverse_cowgirl_position":"등을 돌리고 올라탄 배면 기승위","mating_press":"다리를 접어 누른 프레스 체위","standing_sex":"서서 결합하는 입위 체위","spooning":"옆으로 누워 뒤에서 밀착한 측위","lotus_position":"마주 보고 안겨 앉은 대면 좌위","suspended_congress":"안아 들어 올린 대면 좌위","reverse_suspended_congress":"뒤에서 들어 올린 배면 대면 좌위","missionary":"등을 대고 누운 정상위 체위","pov_hands":"1인칭 시점의 손이 보이는 구도","pov_crotch":"1인칭 시점 하체 밀착 구도","vaginal":"질 내 결합·삽입 묘사","anal":"애널 결합·삽입 묘사","paizuri":"가슴 사이로 애무하는 파이즈리","handjob":"손으로 애무하는 핸드잡","fellatio":"구강 애무(펠라치오)","footjob":"발로 애무하는 풋잡","cunnilingus":"여성기 구강 애무","fingering":"손가락 애무","thigh_sex":"허벅지 사이 대퇴 애무","facesitting":"얼굴 위에 앉은 페이스시팅","on_back":"등을 대고 누운 자세","on_stomach":"배를 대고 엎드린 자세","on_side":"옆으로 누운 자세","all_fours":"네 발로 엎드린 자세","bent_over":"상체를 앞으로 숙인 자세","straddling":"상대 위에 걸터앉은 자세","kneeling":"무릎을 꿇은 자세","squatting":"쪼그려 앉은 자세","spread_legs":"양 다리를 벌린 자세","leg_up":"한쪽 다리를 들어 올린 자세","legs_up":"양 다리를 위로 들어 올린 자세","leg_lock":"다리로 상대 허리를 감싸 잠근 자세","arched_back":"허리를 활처럼 휘게 젖힌 자세","arm_grab":"팔을 붙잡은 동작","wrist_grab":"손목을 붙잡은 동작","hip_grab":"골반·허리를 붙잡은 동작","hands_on_bed":"침대 시트에 손을 짚은 자세","hand_on_hip":"허리에 손을 얹은 동작","arms_up":"양팔을 위로 들어 올린 자세","grabbing_sheets":"침대 시트를 꽉 움켜쥔 손","holding_hands":"서로 손을 맞잡은 동작","interlocked_fingers":"손가락을 깍지 껴 맞잡은 동작","hug_from_behind":"뒤에서 꼭 껴안은 자세","butt_focus":"엉덩이에 초점을 맞춘 구도","hip_focus":"골반·허리 라인에 초점을 맞춘 구도","breast_focus":"가슴에 초점을 맞춘 구도","pussy_focus":"하체 결합부에 초점을 맞춘 구도","crotch_focus":"하체 중심에 초점을 맞춘 구도","back_focus":"등·뒷모습에 초점을 맞춘 구도","cross-section":"내부 단면도 연출","internal_cumshot":"질내 사정 단면·연출","cum_in_pussy":"질내 사정 묘사","cum_drip":"흘러내리는 체액 묘사","heavy_breathing":"거친 숨결·헐떡임 묘사","trembling":"몸이 떨리는 전율 묘사","blush":"뺨이 붉게 달아오른 홍조","cinematic_composition":"시네마틱 구도","rim_light":"윤곽선을 따라 빛나는 림 라이트","warm_lighting":"따뜻한 조명","dimly_lit":"어두운 조명","glossy_skin":"윤기 나는 피부","asymmetric_eyes":"비대칭 눈(네거티브용)","stiff_pose":"어색하고 굳은 자세(네거티브용)","missing_fingers":"손가락 누락(네거티브용)","fused_fingers":"붙은 손가락(네거티브용)","underexposed":"노출 부족·어두운 화면(네거티브용)","harsh_shadows":"강한 그림자(네거티브용)","flat_lighting":"평면 조명(네거티브용)","cluttered_background":"복잡한 배경(네거티브용)","three_quarter_view":"45도 반측면 뷰","pale_color":"연한 파스텔 색감"};
 function lookupSingleDesc(cleaned){
  const k=normKey(cleaned);
  if(!k)return null;
  const r=state.byTag.get(k)||state.byAlias.get(k);
  if(r&&r[5])return {tag:r[0],dcat:r[1],cat:r[2],subcat:r[3],count:r[4],desc:r[5],kw:r[6],aliases:r[7],rel:r[8],req:Array.isArray(r[9])?r[9]:[],nai:r[10]||''};
  if(Object.hasOwn(STUDIO_TAG_KO,k))return {tag:cleaned,desc:STUDIO_TAG_KO[k],req:[]};
  const kU=k.replace(/-/g,"_"),kH=k.replace(/_/g,"-");
  if(Object.hasOwn(STUDIO_TAG_KO,kU))return {tag:cleaned,desc:STUDIO_TAG_KO[kU],req:[]};
  if(Object.hasOwn(STUDIO_TAG_KO,kH))return {tag:cleaned,desc:STUDIO_TAG_KO[kH],req:[]};
  const mArt=cleaned.match(/^artist\s*:\s*(.+)$/i);
  if(mArt)return {tag:cleaned,desc:'작가 화풍 태그 ('+mArt[1].trim()+')',req:[]};
  const mYear=cleaned.match(/^year\s+(\d{4})$/i);
  if(mYear)return {tag:cleaned,desc:'NAI 연도별 화풍 기준 ('+mYear[1]+'년)',req:[]};
  const mAct=cleaned.match(/^(source|target)#(.+)$/i);
  if(mAct){
   const role=mAct[1].toLowerCase()==='source'?'행위 주체':'행위 대상';
   const inner=lookupSingleDesc(mAct[2].trim());
   return {tag:cleaned,desc:'['+role+'] '+(inner?.desc||mAct[2].trim()),req:[]};
  }
  const mDraw=cleaned.match(/^draw\s+(eyes|face)(?:\s+like)?\s+artist\s*:\s*(.+)$/i);
  if(mDraw)return {tag:cleaned,desc:(mDraw[1].toLowerCase()==='eyes'?'눈':'얼굴')+' 작화 참고 ('+mDraw[2].trim()+')',req:[]};
  if(r&&r[6])return {tag:r[0],dcat:r[1],cat:r[2],subcat:r[3],count:r[4],desc:r[6],kw:r[6],aliases:r[7],rel:r[8],req:Array.isArray(r[9])?r[9]:[],nai:r[10]||''};
  return null;
 }

 function lookupMeta(rawTag){
  const cleaned=String(rawTag||'').replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/, '').replace(/,?\s*::$/,'').replace(/,\s*$/,'').trim();
  if(!cleaned)return null;
  const direct=lookupSingleDesc(cleaned);
  if(direct)return direct;
  if(cleaned.includes(',')){
   const subs=cleaned.split(',').map(x=>x.trim()).filter(Boolean);
   const descs=[];
   for(const s of subs){
    const m=lookupSingleDesc(s);
    if(m?.desc&&!descs.includes(m.desc))descs.push(m.desc);
   }
   if(descs.length)return {tag:cleaned,desc:descs.slice(0,4).join(' · '),req:[]};
  }
  return null;
 }

 // Ranked offline search: exact > keyword > prefix/word-boundary > Korean 초성/synonyms > related/desc + -exclude.
 function searchCodex(query,cat='all',limit=Infinity,opts={}){
  if(!state.loaded)return [];
  const sortMode=opts.sort==='popular'?'popular':'relevance';
  const onlyNai=Boolean(opts.onlyNai);
  const onlyReq=Boolean(opts.onlyReq);
  const rawQ=String(query||'').trim().toLowerCase();
  const rawTokens=rawQ?rawQ.split(/\s+/).filter(Boolean):[];
  const pos=[],neg=[];
  for(const tk of rawTokens){
   if(tk.length>=2&&tk[0]==='-')neg.push(tk.slice(1));
   else pos.push(tk);
  }
  if(!pos.length&&!neg.length&&cat==='all'&&!onlyNai&&!onlyReq){
   return limit===Infinity?state.rows:state.rows.slice(0,limit);
  }
  const posJoined=pos.join(' ');
  const posCompact=pos.join('').replace(/[_\s-]+/g,'');
  const phraseSyns=[posCompact,posJoined].map(key=>Object.hasOwn(PHRASE_SYNONYMS,key)?PHRASE_SYNONYMS[key]:null).find(Array.isArray);
  const phraseSynNorm=phraseSyns?phraseSyns.map(s=>s.replace(/_/g,' ')):null;
  const tokSpecs=pos.map(tk=>{
   const isCho=/^[ㄱ-ㅎ]+$/.test(tk);
   const hasKo=/[가-힣]/.test(tk);
   const syns=hasKo?(KO_SYNONYMS[tk]||null):null;
   return {
    tk,
    tkSpace:tk.replace(/_/g,' '),
    tkCompact:tk.replace(/[_\s-]+/g,''),
    isCho,
    hasKo,
    syns:syns?syns.map(s=>({k:s,ks:s.replace(/_/g,' ')})):null
   };
  });

  const scored=[];
  const plain=[];
  scan:for(let i=0;i<state.rows.length;i++){
   const r=state.rows[i];
   if(cat!=='all'&&(cat==='nai_v5'?r[1]!==9:r[2]!==cat))continue;
   if(onlyNai&&!r[10]&&r[1]!==9)continue;
   if(onlyReq&&(!Array.isArray(r[9])||!r[9].length))continue;
   const it=state.idx[i];
   if(it.isJunk&&!(pos.length===1&&normKey(pos[0])===it.k))continue;
   for(const nt of neg){
    const nts=nt.replace(/_/g,' ');
    if(it.k.includes(nt)||it.ks.includes(nts)||it.desc.includes(nt)||it.kwc.includes(nt)||it.nai.includes(nts))continue scan;
   }
   if(!pos.length){
    plain.push(r);
    if(plain.length===limit&&sortMode==='popular')break;
    continue;
   }

   let totalScore=0;
   let phraseBoost=0;
   if(phraseSyns){
    for(let p=0;p<phraseSyns.length;p++){
     const pk=phraseSyns[p],pks=phraseSynNorm[p];
     if(it.k===pk||it.ks===pks||it.nai===pks){phraseBoost=Math.max(phraseBoost,145-p*6);break;}
     if(hasWordMatch(it.ks,pks)){phraseBoost=Math.max(phraseBoost,75-p*3);}
     else if(it.rel&&hasWordMatch(it.rel,pks)){phraseBoost=Math.max(phraseBoost,42-p*2);}
    }
   }

   let allMatched=true;
   for(const sp of tokSpecs){
    let s=0;
    const {tk,tkSpace,tkCompact,isCho,hasKo,syns}=sp;
    if(isCho){
     if(it.cho){
      if(it.cho===tk)s=120;
      else if(hasWordMatch(it.cho,tk))s=105;
      else if(it.cho.split(' ').some(w=>w.startsWith(tk)))s=82;
      else if(it.cho.replace(/\s+/g,'').includes(tk))s=55;
     }
    }else if(hasKo){
     for(const kw of it.kws){
      if(kw===tk){s=Math.max(s,135);break;}
      if(kw.replace(/\s+/g,'')===tkCompact){s=Math.max(s,125);}
      else if(hasKoWordMatch(kw,tk)){s=Math.max(s,98);}
      else if(tk.length>=3&&kw.includes(tk)){s=Math.max(s,70);}
     }
     if(s<90&&it.desc){
      if(hasKoWordMatch(it.desc,tk))s=Math.max(s,62);
      else if(tk.length>=3&&it.desc.includes(tk))s=Math.max(s,34);
     }
     if(syns){
      for(let j=0;j<syns.length;j++){
       const sy=syns[j];
       if(it.k===sy.k||it.ks===sy.ks||it.nai===sy.ks){s=Math.max(s,138-j*5);break;}
       if(it.ks.startsWith(sy.ks+' ')||it.ks.endsWith(' '+sy.ks)){s=Math.max(s,88-j*3);}
       else if(hasWordMatch(it.ks,sy.ks)){s=Math.max(s,78-j*3);}
       else if(it.rel&&hasWordMatch(it.rel,sy.ks)){s=Math.max(s,40-j*2);}
      }
     }
    }else{
     if(it.k===tk||it.ks===tkSpace||it.nai===tkSpace){s=155;}
     else if(it.kc===tkCompact){s=140;}
     else if(it.ks.startsWith(tkSpace+' ')||it.k.startsWith(tk+'_')){s=112;}
     else if(hasWordMatch(it.ks,tkSpace)||hasWordMatch(it.nai,tkSpace)){s=95;}
     else if(it.ks.startsWith(tkSpace)||it.k.startsWith(tk)){s=84;}
     else if(it.al&&hasWordMatch(it.al,tkSpace)){s=76;}
     else if(it.ks.includes(tkSpace)||it.k.includes(tk)){s=58;}
     else if(it.rel&&hasWordMatch(it.rel,tkSpace)){s=42;}
     else if(it.al&&it.al.includes(tkSpace)){s=36;}
     else if(it.desc&&hasWordMatch(it.desc,tkSpace)){s=24;}
    }
    if(!s){allMatched=false;break;}
    totalScore+=s;
   }

   if(!allMatched){
    if(phraseBoost>=60){
     totalScore=phraseBoost+it.pop;
    }else{
     continue scan;
    }
   }else{
    if(it.ks===posJoined||it.k===posJoined.replace(/\s+/g,'_')||it.kc===posCompact||it.nai===posJoined)totalScore+=95;
    else if(it.kws.includes(posJoined)||it.kwc===posCompact)totalScore+=85;
    totalScore+=phraseBoost+it.pop;
   }
   scored.push([totalScore,r[4]||0,r]);
  }

  if(!pos.length){
   return limit===Infinity?plain:plain.slice(0,limit);
  }
  if(sortMode==='popular'){
   scored.sort((a,b)=>(b[1]-a[1])||(b[0]-a[0]));
  }else{
   scored.sort((a,b)=>(b[0]-a[0])||(b[1]-a[1]));
  }
  const out=limit===Infinity?scored.map(x=>x[2]):scored.slice(0,limit).map(x=>x[2]);
  return out;
 }

 function updateWeight(item,value,info,control){
  if(item.weight===value)return;
  item.weight=value;
  info.querySelector('.mb401-tag-en').textContent=formatWeightedTag(item);
  control.textContent=value.toFixed(2);
  control.classList.toggle('is-weighted',Math.abs(value-1)>=0.005);
 }

 /* ---- Custom Chips & Shot Overrides storage ---- */
 function listCustomChips(){
  try{
   const arr=JSON.parse(localStorage.getItem(CUSTOM_CHIPS_KEY)||'[]');
   return Array.isArray(arr)?arr.filter(x=>x&&x.id&&x.name):[];
  }catch(_){return [];}
 }
 function syncCustomChipsAfterUndo(){
  loadActiveCustom();
  saveActiveCustom();
  syncActiveRefineTagsFromStorage();
  saveActiveRefineTags();
  if(typeof updateOptionsByCount==='function')updateOptionsByCount(getActiveSingle('group-pose-preset'));
  window._mb409RefreshRefineCustom?.();
  window.rdRefreshCanvasQuickSheet?.();
  window.generate?.();
 }
 function loadActiveCustom(){
  try{
   const raw=JSON.parse(localStorage.getItem(CUSTOM_ACTIVE_KEY)||'[]');
   const valid=new Set(listCustomChips().map(c=>c.id));
   state.activeCustom=new Set((Array.isArray(raw)?raw:[]).filter(id=>typeof id==='string'&&valid.has(id)));
  }catch(_){state.activeCustom=new Set();}
 }
 function saveActiveCustom(){
  window.rdMb401Codex?.syncActiveTray?.();
  try{
   const arr=[...state.activeCustom];
   if(!arr.length)localStorage.removeItem(CUSTOM_ACTIVE_KEY);
   else localStorage.setItem(CUSTOM_ACTIVE_KEY,JSON.stringify(arr));
  }catch(_){}
 }
 function readRefineTagOverrides(){
  try{const o=JSON.parse(localStorage.getItem(REFINE_TAGS_OV_KEY)||'{}');return (o&&typeof o==='object'&&!Array.isArray(o))?o:{};}catch(_){return {};}
 }
 function saveRefineTagOverrides(o){
  return writeStorageWithUndo(REFINE_TAGS_OV_KEY,o,{remove:!Object.keys(o).length});
 }
 function syncActiveRefineTagsFromStorage(){
  try{
   const raw=JSON.parse(localStorage.getItem(REFINE_TAGS_ACTIVE_KEY)||'[]');
   state.activeRefineTags=new Set((Array.isArray(raw)?raw:[]).filter(id=>typeof id==='string'&&REFINE_TAG_BY_ID.has(id)&&!hidden.refine.includes(id)));
  }catch(_){state.activeRefineTags=new Set();}
 }
 function saveActiveRefineTags(){
  const arr=[...state.activeRefineTags];
  try{if(arr.length)localStorage.setItem(REFINE_TAGS_ACTIVE_KEY,JSON.stringify(arr));else localStorage.removeItem(REFINE_TAGS_ACTIVE_KEY);}catch(_){}
 }
 syncActiveRefineTagsFromStorage();
 function getEffectiveRefineTag(id){
  if(hidden.refine.includes(id))return null;
  const def=REFINE_TAG_BY_ID.get(id);if(!def)return null;
  const ovAll=readRefineTagOverrides();
  const ov=Object.hasOwn(ovAll,id)?ovAll[id]:null;
  const lbl=(ov&&typeof ov.label==='string'&&ov.label.trim())||def.label;
  return {id:def.id,cat:def.cat,label:lbl,tags:ov&&typeof ov.tags==='string'?ov.tags:def.tags,neg:ov&&typeof ov.neg==='string'?ov.neg:(def.neg||''),modified:Boolean(ov)};
 }
 function buildRefineTagSpec(id){
  const eff=getEffectiveRefineTag(id);
  const def=REFINE_TAG_BY_ID.get(id);
  if(!eff||!def)return null;
  return {
   editable:true,
   kind:'refineTag',
   id:eff.id,
   name:eff.label,
   isDefault:true,
   modified:eff.modified,
   title:eff.label+' · 다듬기 태그 칩 편집',
   sub:'칩 이름 · 내부 NAI V5 태그 · 가중치 · UC를 자유롭게 수정하세요',
   sections:[
    {key:'tags',label:'적용 태그 목록',text:eff.tags||''},
    {key:'neg',label:'UC · 네거티브 태그 (선택)',text:eff.neg||''}
   ],
   onSave(nextMap,nextName){
    const ovAll=readRefineTagOverrides();
    const nt=(nextMap.tags||'').trim(), nn=(nextMap.neg||'').trim();
    const nl=(typeof nextName==='string'?nextName.trim():'')||eff.label;
    if(nt===def.tags.trim()&&nn===(def.neg||'')&&nl===def.label)delete ovAll[id];
    else ovAll[id]={tags:nt,neg:nn,...(nl!==def.label?{label:nl}:{})};
    if(!saveRefineTagOverrides(ovAll))return false;
    window.generate?.();
    window._mb409RefreshRefineCustom?.();
    window.rdToast?.('다듬기 태그 칩을 저장했어요','ok');
   },
   onReset(){
    const ovAll=readRefineTagOverrides();
    delete ovAll[id];
    if(!saveRefineTagOverrides(ovAll))return false;
    window.generate?.();
    window._mb409RefreshRefineCustom?.();
    window.rdToast?.('기본 이름과 태그로 복원했어요','ok');
   }
  };
 }
 loadActiveCustom();

 function readShotOverrides(){
  try{
   const obj=JSON.parse(localStorage.getItem(SHOT_OV_KEY)||'{}');
   return (obj&&typeof obj==='object'&&!Array.isArray(obj))?obj:{};
  }catch(_){return {};}
 }
 function saveShotOverrides(obj){
  return writeStorageWithUndo(SHOT_OV_KEY,obj,{remove:!Object.keys(obj).length});
 }
 function isStyleModified(id){
  if(!id||typeof readArtStyles!=='function'||typeof DEFAULT_ART_STYLES==='undefined')return false;
  const cur=readArtStyles().find(x=>x.id===id);
  const def=DEFAULT_ART_STYLES.find(x=>x.id===id);
  if(!cur)return false;
  if(!def)return false;
  return (cur.name||'').trim()!==(def.name||'').trim()||(cur.pos||'').trim()!==(def.pos||'').trim()||(cur.neg||'').trim()!==(def.neg||'').trim();
 }
 function isPoseModified(pid){
  if(!pid||typeof window.rdReadPromptOverrides!=='function')return false;
  const ov=window.rdReadPromptOverrides();
  return Boolean(ov&&ov.poses&&Object.hasOwn(ov.poses,pid));
 }
 function isShotModified(sid){
  if(!sid)return false;
  return Object.hasOwn(readShotOverrides(),sid);
 }
 function syncStyleUiAfterEdit(){
  if(typeof paintArtStyles==='function')paintArtStyles();
  if(typeof syncArtEditorFromSelection==='function')syncArtEditorFromSelection();
  if(typeof paintArtResult==='function')paintArtResult();
  if(typeof updateAllDynamicFilters==='function')updateAllDynamicFilters();
  window.generate?.();
 }

 /* ---- Pure main-prompt overlay helper called by engine renderBlock & A/B compare (0-byte no-op when inactive) ---- */
 function applyCodexMainOverlay(txt,overrideShotId,suspendedIds){
  const base=String(txt||'');
  const skip=suspendedIds instanceof Set?suspendedIds:(window.rdSceneEngine?.getSuspendedChipIds?.()||new Set());
  const shotOvAll=readShotOverrides();
  const activeShotId=overrideShotId!==undefined?String(overrideShotId||''):(typeof getActiveSingle==='function'?(getActiveSingle('group-shot')||''):'');
  const shotOv=activeShotId&&Object.hasOwn(shotOvAll,activeShotId)?shotOvAll[activeShotId]:null;
  const inlineFemale=['solo','tentacles',''].includes(getActiveSingle('group-count')||'');
  const activeChips=listCustomChips().filter(c=>c.cat!=='uc'&&(inlineFemale||c.cat!=='expr')&&c.cat!=='pose'&&c.cat!=='shot'&&state.activeCustom.has(c.id)&&!skip.has(c.id)&&c.tags&&c.tags.trim());
  const activeRefTags=[...state.activeRefineTags].filter(id=>!skip.has(id)).map(getEffectiveRefineTag).filter(x=>x&&(inlineFemale||x.cat!=='expr')&&x.tags&&x.tags.trim());
  const liveTabStrs=[];
  for(const tk of TAB_TAG_IDS){
   if(tk==='uc')continue;
   const arr=state.tabTags?.[tk];
   if(Array.isArray(arr)&&arr.length){
    const s=serializeWeightedTags(arr);
    if(s)liveTabStrs.push(s);
   }
  }
  if(!shotOv&&!activeChips.length&&!activeRefTags.length&&!liveTabStrs.length)return base;
  let out=base;
  if(shotOv){
   const drop=new Set((shotOv.removeTags||[]).map(t=>t.toLowerCase()));
   if(drop.size){
    const kept=parseWeightedTags(out).filter(x=>!drop.has(formatWeightedTag(x).toLowerCase())&&!drop.has(x.tag.toLowerCase()));
    out=serializeWeightedTags(kept);
   }
   if(Array.isArray(shotOv.addTags)&&shotOv.addTags.length){
    out=[out,...shotOv.addTags].filter(Boolean).join(', ');
   }
  }
  if(activeRefTags.length){
   const rExtras=activeRefTags.map(c=>c.tags.trim()).filter(Boolean);
   if(rExtras.length)out=[out,...rExtras].filter(Boolean).join(', ');
  }
  if(activeChips.length){
   const extras=activeChips.map(c=>c.slotRoles?stripSlotRoles(c.tags.trim()):c.tags.trim()).filter(Boolean);
   if(extras.length)out=[out,...extras].filter(Boolean).join(', ');
  }
  if(liveTabStrs.length){
   out=[out,...liveTabStrs].filter(Boolean).join(', ');
  }
  return out;
 }
 function readRefineOverrides(){
  try{
   const obj=JSON.parse(localStorage.getItem(REFINE_OV_KEY)||'{}');
   return (obj&&typeof obj==='object'&&!Array.isArray(obj))?obj:{};
  }catch(_){return {};}
 }
 function saveRefineOverrides(obj){
  return writeStorageWithUndo(REFINE_OV_KEY,obj,{remove:!Object.keys(obj).length});
 }
 function getRefineChipKey(chip){
  const grp=chip?.closest?.('[id^="group-"]')?.id||'refine';
  const orig=chip?.dataset?.mb406OrigVal??chip?.dataset?.val??'';
  return orig?(grp+'::'+orig):'';
 }
 function isRefineChipModified(chip){
  const key=getRefineChipKey(chip);
  if(!key)return false;
  return Object.hasOwn(readRefineOverrides(),key);
 }
 function applyAllRefineOverrides(){
  const all=readRefineOverrides();
  document.querySelectorAll('.flow-refine-drawer .chip[data-val], #rd-main .chip[data-val]').forEach(chip=>{
   if(!chip.dataset.mb406OrigVal)chip.dataset.mb406OrigVal=chip.dataset.val||'';
   const key=getRefineChipKey(chip);
   const ov=key&&Object.hasOwn(all,key)?all[key]:null;
   if(ov){
    chip.classList.add('mb401-edited');
    if(!key.startsWith('group-cloth-state::')&&!Object.hasOwn(SYMBOLIC_REFINE_MAP,key)&&typeof ov.val==='string'){
     chip.dataset.val=ov.val;
    }
   }else{
    chip.classList.remove('mb401-edited');
    if(!Object.hasOwn(SYMBOLIC_REFINE_MAP,key)&&chip.dataset.mb406OrigVal){
     chip.dataset.val=chip.dataset.mb406OrigVal;
    }
   }
  });
 }
 function applySymbolicRefineOverrides(txt,targetSlot){
  const all=readRefineOverrides();
  if(!Object.keys(all).length)return String(txt||'');
  let out=String(txt||'');
  for(const [key,meta] of Object.entries(SYMBOLIC_REFINE_MAP)){
   if(meta.slot!==targetSlot)continue;
   const ov=all[key];
   if(!ov)continue;
   const [gid,val]=key.split('::');
   const els=document.querySelectorAll('#'+gid+' .chip.active');
   let matched=false;
   for(const el of els){if((el.dataset.mb406OrigVal||el.dataset.val)===val){matched=true;break;}}
   if(!matched)continue;
   out=applyDiffTags(out,ov.addTags,ov.removeTags);
  }
  return out;
 }
 let _mb411CompareSuspendedIds=null;
 function applyClothEdits(out){
  const overrides=readRefineOverrides();
  for(const chip of document.querySelectorAll('#group-cloth-state .chip.active')){
   const ov=overrides[getRefineChipKey(chip)];
   if(!isShown(chip)||typeof ov?.val!=='string')continue;
   const v=chip.dataset.val;
   const base=v==='topless'?'breasts outside':v==='disheveled clothes'?'disheveled':v;
   const diff=computeTagDiff(base,ov.val);
   out=applyDiffTags(out,diff.addTags,diff.removeTags);
  }
  return out;
 }
 function applyCodexCharOverlay(txt,isComparePass){
  const skip=isComparePass&&_mb411CompareSuspendedIds?_mb411CompareSuspendedIds:(window.rdSceneEngine?.getSuspendedChipIds?.()||new Set());
  let out=applySymbolicRefineOverrides(txt,'char');
  out=applyClothEdits(out);
  const exprRef=[...state.activeRefineTags].filter(id=>!skip.has(id)).map(getEffectiveRefineTag).filter(x=>x&&x.cat==='expr'&&x.tags&&x.tags.trim()).map(x=>x.tags.trim());
  const exprCustom=listCustomChips().filter(c=>c.cat==='expr'&&state.activeCustom.has(c.id)&&!skip.has(c.id)&&c.tags&&c.tags.trim()).map(c=>c.slotRoles?stripSlotRoles(c.tags.trim()):c.tags.trim());
  const extras=[...exprRef,...exprCustom];
  if(extras.length)out=[out,...extras].filter(Boolean).join(', ');
  return out;
 }
 function applyCodexUcOverlay(txt){
  const base=String(txt||'');
  const skip=window.rdSceneEngine?.getSuspendedChipIds?.()||new Set();
  const allCustom=listCustomChips();
  const curPid=typeof getActiveSingle==='function'?(getActiveSingle('group-pose-preset')||''):'';
  const curSid=typeof getActiveSingle==='function'?(getActiveSingle('group-shot')||''):'';
  const fcUc=[];
  for(const c of allCustom){
   if(!c||!c.neg||!c.neg.trim())continue;
   if((c.cat==='pose'&&c.id===curPid)||(c.cat==='shot'&&c.id===curSid))fcUc.push(c.neg.trim());
  }
  const refUc=[...state.activeRefineTags].filter(id=>!skip.has(id)).map(getEffectiveRefineTag).filter(x=>x&&x.neg&&x.neg.trim()).map(x=>x.neg.trim());
  const activeUc=[...fcUc,...refUc,...allCustom.filter(c=>c.cat!=='pose'&&c.cat!=='shot'&&state.activeCustom.has(c.id)&&!skip.has(c.id)&&c.neg&&c.neg.trim()).map(c=>c.neg.trim())];
  if(!activeUc.length)return base;
  return [base,...activeUc].filter(Boolean).join(', ');
 }
 function collectActiveRefineChipsForOverlay(){
  const out=[];
  for(const id of state.activeRefineTags){
   const eff=getEffectiveRefineTag(id);
   if(eff)out.push({id,label:eff.label||id,cat:eff.cat||'',tags:eff.tags||'',isCustom:false});
  }
  const customs=listCustomChips();
  for(const c of customs){
   if(!c||!state.activeCustom.has(c.id))continue;
   if(c.cat==='pose'||c.cat==='shot'||c.cat==='uc')continue;
   out.push({id:c.id,label:c.name||c.id,cat:c.cat||'',tags:c.tags||'',isCustom:true});
  }
  return out;
 }
 function paintRefineReasonBar(bar,item){
  const msg=node('span',null,null,item.label+': '+item.suspendReason);
  const acts=node('div',null,'mb418-reason-acts');
  const forceBtn=button('강제 적용',()=>{
   bar.hidden=true;
   window.rdSceneEngine?.toggleForceOverride(item.id);
   window.generate?.();
  });
  forceBtn.className='mb418-reason-force';
  const delBtn=button('제거',()=>{
   bar.hidden=true;
   if(item.isCustom){state.activeCustom.delete(item.id);saveActiveCustom();}
   else{state.activeRefineTags.delete(item.id);saveActiveRefineTags();}
   window._mb409RefreshRefineCustom?.();
   window.generate?.();
  });
  delBtn.className='mb418-reason-remove';
  acts.append(forceBtn,delBtn);
  bar.replaceChildren(msg,acts);
  bar.hidden=false;
 }
 function paintRefineStatusStrip(){
  const host=document.querySelector('#rd-nai-modal .flow-refine-options')||document.querySelector('.flow-refine-options');
  if(!host||!window.rdSceneEngine?.getLastEvaluated)return;
  const items=window.rdSceneEngine.getLastEvaluated();
  let strip=host.querySelector('#mb418-refine-status-strip');
  let reasonBar=host.querySelector('#mb418-refine-reason-bar');
  if(!strip){
   strip=node('div','mb418-refine-status-strip');
   strip.setAttribute('data-nai-ephemeral','');
   strip.setAttribute('role','group');
   strip.setAttribute('aria-label','활성 및 보류 다듬기 상태');
   reasonBar=node('div','mb418-refine-reason-bar');
   reasonBar.setAttribute('data-nai-ephemeral','');
   reasonBar.setAttribute('role','status');
   reasonBar.setAttribute('aria-live','polite');
   reasonBar.hidden=true;
   host.prepend(strip,reasonBar);
  }
  const frag=document.createDocumentFragment();
  for(const it of items){
   const kind=it.suspended?'suspended':(it.forced?'forced':'active');
   const btn=button('',()=>{
    if(kind==='suspended'){
     const closing=!reasonBar.hidden&&reasonBar.dataset.curId===it.id;
     strip.querySelectorAll('.mb418-st-pill[data-kind="suspended"]').forEach(b=>b.setAttribute('aria-expanded','false'));
     if(closing){reasonBar.hidden=true;reasonBar.dataset.curId='';return;}
     reasonBar.dataset.curId=it.id;
     btn.setAttribute('aria-expanded','true');
     paintRefineReasonBar(reasonBar,it);
    }else if(kind==='forced'){
     window.rdSceneEngine?.toggleForceOverride(it.id);
     window.generate?.();
    }else{
     if(it.isCustom){state.activeCustom.delete(it.id);saveActiveCustom();}
     else{state.activeRefineTags.delete(it.id);saveActiveRefineTags();}
     window._mb409RefreshRefineCustom?.();
     window.generate?.();
    }
   });
   btn.className='mb418-st-pill';
   btn.dataset.kind=kind;
   if(kind==='suspended'){
    btn.append(node('span',null,'mb418-st-badge','보류'),node('span',null,null,it.label));
    btn.setAttribute('aria-label',it.label+' 보류됨: '+it.suspendReason);
    btn.setAttribute('aria-controls','mb418-refine-reason-bar');
    btn.setAttribute('aria-expanded',String(!reasonBar.hidden&&reasonBar.dataset.curId===it.id));
   }else if(kind==='forced'){
    btn.append(node('span',null,'mb418-st-badge','강제'),node('span',null,null,it.label+' ×'));
    btn.setAttribute('aria-label',it.label+' 강제 적용 해제');
   }else{
    btn.append(node('span',null,null,it.label+' ×'));
    btn.setAttribute('aria-label',it.label+' 끄기');
   }
   frag.append(btn);
  }
  strip.hidden=items.length===0;
  strip.replaceChildren(frag);
  if(!items.some(x=>x.suspended)){reasonBar.hidden=true;reasonBar.dataset.curId='';}
 }
 function readCurrentClothMode(){
  const clothEls=document.querySelectorAll('#group-cloth-state .chip.active, #cloth-quick-bar > button[aria-pressed="true"]');
  let blob='';
  clothEls.forEach(el=>{blob+=' '+(el.dataset?.val||'')+' '+(el.textContent||'');});
  const clothVal=blob.toLowerCase();
  return /nude|전라/.test(clothVal)?'nude':(/partial|반탈/.test(clothVal)?'partial':'full');
 }
 function syncRefineOverlaySuspensions(opts){
  if(!window.rdSceneEngine?.evaluateRefineSuspensions)return new Set();
  const activeList=collectActiveRefineChipsForOverlay();
  const curShot=typeof window.getCurrentShot==='function'?window.getCurrentShot():null;
  const curPose=typeof window.getCurrentPoseObj==='function'?window.getCurrentPoseObj():null;
  const clothMode=readCurrentClothMode();
  const evaluated=window.rdSceneEngine.evaluateRefineSuspensions(activeList,{shot:curShot,pose:curPose,clothMode},{dryRun:Boolean(opts?.dryRun)});
  if(!opts?.dryRun)queueMicrotask(paintRefineStatusStrip);
  return window.rdSceneEngine.getSuspendedChipIds?window.rdSceneEngine.getSuspendedChipIds(evaluated):new Set();
 }
 window._mb411SyncRefineStrip=syncRefineOverlaySuspensions;
 window.rdApplyCodexCharOverlay=applyCodexCharOverlay;
 window.rdApplyCodexUcOverlay=applyCodexUcOverlay;
 window.rdApplyCodexMainOverlay=function(txt,overrideShotId,isComparePass){
  const skip=syncRefineOverlaySuspensions({dryRun:Boolean(isComparePass)});
  if(isComparePass)_mb411CompareSuspendedIds=skip;
  else _mb411CompareSuspendedIds=null;
  const base=applyCodexMainOverlay(txt,overrideShotId,skip);
  const out=applySymbolicRefineOverrides(base,'main');
  const count=getActiveSingle('group-count');
  return !count||count==='solo'||count==='tentacles'?applyClothEdits(out):out;
 };
 function isCharModified(cid){
  if(!cid||typeof readCharCustom!=='function')return false;
  if(typeof CHARACTERS==='undefined'||!CHARACTERS||!Object.hasOwn(CHARACTERS,cid))return false;
  const ov=readCharCustom()?.overrides;
  return Boolean(ov&&Object.hasOwn(ov,cid));
 }
 function buildCharSpec(cid,lbl){
  const catalog=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
  const ch=catalog[cid];
  const baseBuiltin=(typeof CHARACTERS!=='undefined'&&CHARACTERS)?CHARACTERS[cid]:null;
  const defSkin=ch?.skins?.default||(ch?.skins?Object.values(ch.skins)[0]:null);
  const name=ch?.name||lbl||cid;
  return {
   editable:true,
   kind:'char',
   id:cid,
   name,
   isDefault:Boolean(baseBuiltin),
   modified:isCharModified(cid),
   title:name+' · 캐릭터 칩 편집',
   sub:'캐릭터 기본 태그 · 기본 의상 태그 및 가중치 조절',
   sections:[
    {key:'baseTags',label:'캐릭터 기본 태그',text:String(ch?.baseTags||'').trim()},
    {key:'skinTags',label:'기본 의상 태그',text:String(defSkin?.tags||'').trim()}
   ],
   onSave(nextMap){
    if(typeof readCharCustom!=='function'||typeof writeStorageWithUndo!=='function')return false;
    const data=readCharCustom();
    if(!ch||(!baseBuiltin&&!Object.hasOwn(data.overrides,cid)))return false;
    const next={...data.overrides[cid],baseTags:nextMap.baseTags??ch.baseTags??'',skinTags:nextMap.skinTags??defSkin?.tags??''};
    delete next.defaultSkinTags;
    data.overrides[cid]=next;
    if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return false;
    window._mb513CharIdx=null;
    paintCharacters();
    syncCharEditorFromSelection();
    window.generate?.();
    window.rdToast?.('캐릭터 칩 변경사항을 저장했어요','ok');
   },
   onDelete:ch?()=>{
    const data=readCharCustom();
    const selected=getActiveSingle('group-char');
    delete data.overrides[cid];
    if(baseBuiltin&&!data.deletedBuiltins.includes(cid))data.deletedBuiltins.push(cid);
    if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return false;
    window._mb513CharIdx=null;
    refreshCharacters(selected===cid?'':selected);
    syncCharEditorFromSelection();
    window.rdMb401Codex?.syncCharEditorChange?.(cid,true);
   }:null,
   onReset:(baseBuiltin&&isCharModified(cid))?()=>{
    if(typeof readCharCustom!=='function'||typeof writeStorageWithUndo!=='function')return false;
    const data=readCharCustom();
    if(data.overrides&&Object.hasOwn(data.overrides,cid))delete data.overrides[cid];
    if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return false;
    window._mb513CharIdx=null;
    paintCharacters();
    syncCharEditorFromSelection();
    window.generate?.();
    window.rdToast?.('캐릭터 칩을 기본값으로 복원했어요','ok');
   }:null
  };
 }
 function buildRefineChipSpec(chip){
  if(!chip||isReset(chip))return null;
  if(!chip.dataset.mb406OrigVal)chip.dataset.mb406OrigVal=chip.dataset.val||'';
  const key=getRefineChipKey(chip);
  const origVal=chip.dataset.mb406OrigVal||'';
  const lbl=(chip.querySelector('.ko')?.textContent||chip.textContent||origVal).trim().split('\n')[0].trim();
  const isSym=Object.hasOwn(SYMBOLIC_REFINE_MAP,key);
  const clothTag=origVal==='topless'?'breasts outside':origVal==='disheveled clothes'?'disheveled':origVal;
  const baseText=isSym?SYMBOLIC_REFINE_MAP[key].base:key.startsWith('group-cloth-state::')?clothTag:origVal;
  const all=readRefineOverrides();
  const ov=all[key];
  const effText=ov?(isSym?applyDiffTags(baseText,ov.addTags,ov.removeTags):(ov.val??baseText)):baseText;
  return {
   editable:true,
   kind:'refine',
   id:key,
   name:lbl,
   isDefault:true,
   modified:Boolean(ov),
   title:lbl+' · 다듬기 칩 편집',
   sub:'태그 추가·삭제 및 NAI V5 가중치 조절 (기본값 복원 가능)',
   sections:[{key:'tags',label:'적용 태그',text:effText}],
   onSave(nextMap){
    const cur=readRefineOverrides();
    const nextVal=String(nextMap.tags||'').trim();
    if(isSym){
     const diff=computeTagDiff(baseText,nextVal);
     if(diff.addTags.length||diff.removeTags.length)cur[key]=diff;
     else delete cur[key];
    }else{
     if(nextVal!==baseText)cur[key]={val:nextVal};
     else delete cur[key];
    }
    if(!saveRefineOverrides(cur))return false;
    applyAllRefineOverrides();
    window.generate?.();
    window.rdToast?.('다듬기 칩 변경사항을 저장했어요','ok');
   },
   onReset:ov?()=>{
    const cur=readRefineOverrides();
    delete cur[key];
    if(!saveRefineOverrides(cur))return false;
    applyAllRefineOverrides();
    window.generate?.();
    window.rdToast?.('다듬기 칩을 기본값으로 복원했어요','ok');
   }:null
  };
 }
 (function installRefineChipLongPress(){
  const SKIP_GROUPS=new Set(['group-style','group-char','group-pose-preset','group-shot','group-count','group-scene-phase','group-skin','group-skin-balance','group-common-outfit','group-outfit-addon','group-tough','group-male-quick','group-male-build','group-male-size','group-expr-mode','group-female-hand','group-mood-recipe','group-extremity','group-gaze','group-helpless']);
  const findEditableChip=target=>{
   const chip=target?.closest?.('.flow-refine-drawer .chip[data-val], #rd-main .chip[data-val]');
   if(!chip)return null;
   const grp=chip.closest('[id^="group-"]')?.id||'';
   if(SKIP_GROUPS.has(grp))return null;
   if(isReset(chip))return null;
   return chip;
  };
  function syncPencils(root){
   for(const wrap of root.querySelectorAll('.wave-split')){
    const body=wrap.firstElementChild;
    if(body)wrap.replaceWith(body);else wrap.remove();
   }
  }
  const watch=root=>{
   if(!root||root._waveWatch)return;
   root._waveWatch=true;
   const sync=()=>{
    for(const c of root.querySelectorAll('.chip[data-val]'))c.classList.toggle('wave-hidden',isHiddenRef(c));
    syncPencils(root);
   };
   new MutationObserver(sync).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
   sync();
  };
  window.rdWaveSyncCloth=()=>{syncHidden();applyAllRefineOverrides();};
  window.rdWatchChipSheet=watch;
  const start=()=>{
   document.querySelectorAll('.flow-refine-drawer,#mb332-quick-sheet').forEach(watch);
   if(Object.values(hidden).some(ids=>ids.length)||getActiveSingle('group-count')==='tentacles')refreshBuiltins();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();

  let timer=0,activeChip=null,sx=0,sy=0;
  const clear=()=>{if(timer){clearTimeout(timer);timer=0;}};
  const armReset=(chip,ms=350)=>{if(!chip)return;if(chip._mb406LpTimer)clearTimeout(chip._mb406LpTimer);chip._mb406LpTimer=setTimeout(()=>{chip._mb406LpTimer=0;chip._mb406LpFired=false;},ms);};
  document.addEventListener('pointerdown',e=>{
   if(e.isPrimary===false||(e.button&&e.button!==0))return;
   const chip=findEditableChip(e.target);
   if(!chip)return;
   activeChip=chip;chip._mb406LpFired=false;sx=e.clientX;sy=e.clientY;clear();
   timer=setTimeout(()=>{
    timer=0;chip._mb406LpFired=true;
    armReset(chip,2500);
    try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(15);}catch(_){}
    const spec=buildRefineChipSpec(chip);
    if(spec)openChipEditor(spec,chip,()=>applyAllRefineOverrides());
   },420);
  });
  document.addEventListener('pointermove',e=>{
   if(timer&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))clear();
  });
  const end=()=>{clear();if(activeChip&&activeChip._mb406LpFired)armReset(activeChip);activeChip=null;};
  document.addEventListener('pointerup',end);
  document.addEventListener('pointercancel',end);
  document.addEventListener('pointerleave',end);
  document.addEventListener('click',e=>{
   const chip=findEditableChip(e.target);
   if(!chip)return;
   if(chip._mb406LpFired){chip._mb406LpFired=false;e.preventDefault();e.stopImmediatePropagation();return;}
  },true);
  document.addEventListener('contextmenu',e=>{
   const chip=findEditableChip(e.target);
   if(!chip)return;
   e.preventDefault();clear();
   const spec=buildRefineChipSpec(chip);
   if(spec)openChipEditor(spec,chip,()=>applyAllRefineOverrides());
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(applyAllRefineOverrides,80));
  else setTimeout(applyAllRefineOverrides,80);
 })();

 /* ---- Spec builders for Style / Pose / Shot / Custom ---- */
  function buildStyleSpec(id,lbl){
   const list=typeof readArtStyles==='function'?readArtStyles():[];
   const item=list.find(x=>x.id===id);
   const def=(typeof DEFAULT_ART_STYLES!=='undefined')?DEFAULT_ART_STYLES.find(x=>x.id===id):null;
   return {
    editable:true,
    kind:'style',
    id,
    name:item?.name||lbl||id,
    isDefault:Boolean(def),
    modified:isStyleModified(id),
    title:(item?.name||lbl||'화풍')+' · 화풍 칩 편집',
    sub:'화풍 이름 · 태그 추가·삭제 및 NAI V5 가중치 조절 (기본 1.00)',
    sections:[
     {key:'pos',label:'화풍 · 퀄리티 태그',text:item?.pos||''},
     {key:'neg',label:'화풍 전용 네거티브 (UC)',text:item?.neg||''}
    ],
    onSave(nextMap,nextName){
     const nn=(typeof nextName==='string'?nextName.trim():'')||(item?.name||lbl||id);
     const arr=readArtStyles().map(s=>s.id===id?{...s,name:nn,pos:nextMap.pos||'',neg:nextMap.neg||''}:s);
     if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return false;
     syncStyleUiAfterEdit();
     window.rdToast?.('화풍 칩 변경사항을 저장했어요','ok');
    },
    onReset:def?()=>{
     const arr=readArtStyles().map(s=>s.id===id?{...def}:s);
     if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return false;
     syncStyleUiAfterEdit();
     window.rdToast?.('화풍 칩을 기본값으로 복원했어요','ok');
    }:null,
    onDelete:!def?()=>{
     const arr=readArtStyles().filter(s=>s.id!==id);
     if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return false;
     if(typeof selectedArtId!=='undefined'&&selectedArtId===id)selectedArtId='';
     syncStyleUiAfterEdit();
     window.rdToast?.('커스텀 화풍 칩을 삭제했어요','ok');
    }:null
   };
  }

  function applyDiffTags(baseText,addTags,removeTags){
   let items=parseWeightedTags(baseText);
   if(Array.isArray(removeTags)&&removeTags.length){
    const drop=new Set(removeTags.map(t=>t.toLowerCase()));
    items=items.filter(x=>!drop.has(formatWeightedTag(x).toLowerCase())&&!drop.has(x.tag.toLowerCase()));
   }
   if(Array.isArray(addTags)&&addTags.length){
    items=items.concat(parseWeightedTags(addTags.join(', ')));
   }
   return serializeWeightedTags(items);
  }

  function computeTagDiff(baseText,editedText){
   const baseArr=parseWeightedTags(baseText).map(formatWeightedTag);
   const editArr=parseWeightedTags(editedText).map(formatWeightedTag);
   const baseSet=new Set(baseArr.map(x=>x.toLowerCase()));
   const editSet=new Set(editArr.map(x=>x.toLowerCase()));
   const removeTags=baseArr.filter(x=>!editSet.has(x.toLowerCase()));
   const addTags=editArr.filter(x=>!baseSet.has(x.toLowerCase()));
   return {removeTags,addTags};
  }

  function buildPoseSpec(pid,lbl,countHint){
   return buildCustomChipSpec(pid);
  }

  function buildShotSpec(sh){
   return buildCustomChipSpec(sh?.shotId);
  }

 function buildCustomChipSpec(id){
  const ch=listCustomChips().find(x=>x.id===id);
  if(!ch)return null;
  if(ch.cat==='pose'){
   const cnt=String(ch.count||'1:1');
   const mCnt=cnt==='solo'?0:cnt==='1:2'?2:cnt==='1:3'?3:cnt==='1:4'?4:cnt==='1:5'?5:1;
   const mt=Array.isArray(ch.maleTags)?ch.maleTags:[];
   const secs=[
    {key:'tags',label:'장면(메인) 체위 태그',text:ch.tags||''},
    {key:'girlTags',label:'여캐 포즈 태그 (선택)',text:ch.girlTags||''}
   ];
   for(let i=0;i<mCnt;i++){
    const roleHint=i===0?' (주도)':i===1?' (보조)':'';
    secs.push({key:'m'+(i+1),label:'남자 '+(i+1)+roleHint+' 태그 (선택)',text:mt[i]||''});
   }
   secs.push({key:'neg',label:'UC · 네거티브 태그 (선택)',text:ch.neg||''});
   return {
    editable:true,
    kind:'pose',
    id:ch.id,
    name:ch.name,
    isDefault:false,
    modified:false,
    title:ch.name+' ('+cnt+') · 체위 편집',
    sub:cnt+' 인원 전용 1급 체위 · 남캐 슬롯 자동 배분',
    sections:secs,
    onSave(nextMap,nextName){
     const nextMales=[];
     for(let i=0;i<mCnt;i++)nextMales.push((nextMap['m'+(i+1)]||'').trim());
     const arr=listCustomChips().map(x=>{if(x.id!==id)return x;const next={...x,name:(nextName||x.name).trim()||x.name,tags:nextMap.tags||'',girlTags:nextMap.girlTags||'',maleTags:nextMales,neg:nextMap.neg||''};return next;});
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return false;
     if(typeof updateOptionsByCount==='function')updateOptionsByCount(getActiveSingle('group-pose-preset'));
     window.generate?.();
     window.rdToast?.('체위 칩을 저장했어요','ok');
    },
    onDelete:()=>{
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,listCustomChips().filter(x=>x.id!==id)))return false;
     state.activeCustom.delete(id);
     saveActiveCustom();
     if(typeof updateOptionsByCount==='function')updateOptionsByCount(getActiveSingle('group-pose-preset')===id?'':getActiveSingle('group-pose-preset'));
     window.generate?.();
     window.rdToast?.('체위 칩을 삭제했어요','ok');
    }
   };
  }
  if(ch.cat==='shot'){
   return {
    editable:true,
    kind:'shot',
    id:ch.id,
    name:ch.name,
    isDefault:false,
    modified:false,
    title:ch.name+' (공통) · 샷 편집',
    sub:'전 인원 공통 1급 샷 · 카메라 태그 및 UC 조절',
    sections:[
     {key:'tags',label:'카메라 · 샷 태그',text:ch.tags||''},
     {key:'neg',label:'UC · 네거티브 태그 (선택)',text:ch.neg||''}
    ],
    onSave(nextMap,nextName){
     const arr=listCustomChips().map(x=>x.id===id?{...x,name:(nextName||x.name).trim()||x.name,tags:nextMap.tags||'',neg:nextMap.neg||''}:x);
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return false;
     if(typeof renderShots==='function')renderShots(getActiveSingle('group-shot'));
     window.generate?.();
     window.rdToast?.('샷 칩을 저장했어요','ok');
    },
    onDelete:()=>{
     if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,listCustomChips().filter(x=>x.id!==id)))return false;
     state.activeCustom.delete(id);
     saveActiveCustom();
     if(typeof renderShots==='function')renderShots(getActiveSingle('group-shot')===id?'':getActiveSingle('group-shot'));
     window.generate?.();
     window.rdToast?.('샷 칩을 삭제했어요','ok');
    }
   };
  }
  return {
   editable:true,
   kind:'custom',
   id:ch.id,
   name:ch.name,
   isDefault:false,
   modified:false,
   title:ch.name+' · 내 칩 편집',
   sub:'다듬기 탭 1탭 켜기/끄기 · 꾹탭으로 바로 수정',
   sections:[
    {key:'tags',label:'적용 태그 목록',text:ch.tags||''},
    {key:'neg',label:'UC · 네거티브 태그 (선택)',text:ch.neg||''}
   ],
   onSave(nextMap,nextName){
    const arr=listCustomChips().map(x=>x.id===id?{...x,name:(nextName||x.name).trim()||x.name,tags:nextMap.tags||'',neg:nextMap.neg||''}:x);
    if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return false;
    window._mb409RefreshRefineCustom?.();
    window.generate?.();
    window.rdToast?.('내 칩을 저장했어요','ok');
   },
   onDelete:()=>{
    if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,listCustomChips().filter(x=>x.id!==id)))return false;
    state.activeCustom.delete(id);
    saveActiveCustom();
    window._mb409RefreshRefineCustom?.();
    window.generate?.();
    window.rdToast?.('내 칩을 삭제했어요','ok');
   }
  };
 }

 /* ---- Interactive Chip Editor Modal (Tags + Weights + Inline Codex Search) ---- */
 function openChipEditor(spec,anchor,onDone,onBack){
  const existingCodex=document.querySelector('dialog.mb401-codex-dialog[open]');
  if(existingCodex)existingCodex.close();
  const ui=mb313Dialog(spec.title||'칩 편집',anchor);
  if(!ui)return;
  ui.d.classList.add('mb401-ed-dialog');
  if(spec.sub)ui.content.append(node('p',null,'mb401-sub',spec.sub));

  let nameInput=null;
  if(spec.kind!=='char'){
   const nw=node('label',null,'mb401-field');
   nw.append(node('span',null,null,'칩 이름'));
   nameInput=node('input',null,'mb401-input');
   nameInput.type='text';nameInput.value=spec.name||'';nameInput.maxLength=28;
   nw.append(nameInput);ui.content.append(nw);
  }

  const sectionModels=spec.sections.map(s=>({
   key:s.key,
   label:s.label,
   original:s.text||'',items:parseWeightedTags(s.text||'')
  }));

  const bodyHost=node('div',null,'mb401-ed-sections');
  ui.content.append(bodyHost);

  const paintSections=()=>{
   bodyHost.replaceChildren();
   for(const sec of sectionModels){
    const card=node('section',null,'mb401-ed-card');
    const head=node('div',null,'mb401-ed-head');
    const titleEl=node('h3',null,'mb401-ed-title',sec.label+' ('+sec.items.length+')');
    head.append(titleEl);
    const cpBtn=button('복사',()=>{
     const str=serializeWeightedTags(sec.items);
     if(!str){window.rdToast?.('복사할 태그가 없어요','warn');return;}
     navigator.clipboard?.writeText(str).then(()=>window.rdToast?.('태그를 복사했어요','ok')).catch(()=>window.rdToast?.('복사에 실패했어요','warn'));
    });
    cpBtn.className='mb401-mini-btn';
    head.append(cpBtn);
    card.append(head);

    const listEl=node('div',null,'mb401-tag-list');
    const paintList=()=>{
     titleEl.textContent=sec.label+' ('+sec.items.length+')';
     listEl.replaceChildren();
     if(!sec.items.length){
      listEl.append(node('p',null,'mb401-empty','등록된 태그가 없어요. 아래에서 도감 검색으로 추가해 보세요.'));
      return;
     }
     sec.items.forEach((item,idx)=>{
      const row=node('div',null,'mb401-tag-row');
      const info=node('div',null,'mb401-tag-info');
      const meta=lookupMeta(item.tag);
      const formatted=formatWeightedTag(item);
      info.append(node('strong',null,'mb401-tag-en',formatted));
      if(meta?.desc)info.append(node('small',null,'mb401-tag-ko',meta.desc));
      else if(!state.loaded){
       const hint=node('small',null,'mb401-tag-ko','도감 뜻 불러오는 중…');
       info.append(hint);
       loadCodex().then(()=>{
        if(!hint.isConnected)return;
        const desc=lookupMeta(item.tag)?.desc;
        if(desc)hint.textContent=desc;
        else hint.remove();
       });
      }

      const ctrl=node('div',null,'mb401-wt-ctrl');
      const dec=button('−',()=>{
       updateWeight(item,stepWeight(item,-0.05),info,val);
      });
      dec.className='mb401-wt-btn';dec.setAttribute('aria-label',item.tag+' 가중치 줄이기');
      const val=button(item.weight.toFixed(2),()=>{
       updateWeight(item,1,info,val);
      });
      val.className='mb401-wt-val'+(Math.abs(item.weight-1)>=0.005?' is-weighted':'');
      val.setAttribute('aria-label',item.tag+' 가중치 초기화');
      const inc=button('+',()=>{
       updateWeight(item,stepWeight(item,0.05),info,val);
      });
      inc.className='mb401-wt-btn';inc.setAttribute('aria-label',item.tag+' 가중치 올리기');
      const del=button('×',()=>{
       sec.items.splice(idx,1);paintList();
      });
      del.className='mb401-wt-del';del.setAttribute('aria-label',item.tag+' 삭제');
      ctrl.append(dec,val,inc,del);
      row.append(info,ctrl);
      listEl.append(row);
     });
    };
    paintList();
    card.append(listEl);

    /* Inline Codex search + manual tag add */
    const addBox=node('div',null,'mb401-add-box');
    const searchRow=node('div',null,'mb401-add-row');
    const inp=node('input',null,'mb401-input');
    inp.type='search';inp.placeholder='도감 검색(한글/영문) 또는 태그 직접 입력';
    inp.setAttribute('aria-label',sec.label+' 태그 검색 및 추가');
    const directBtn=button('+ 추가',()=>{
     const raw=inp.value.trim();
     if(!raw)return;
     let added=0,skipped=0;
     for(const p of parseWeightedTags(raw)){
      if(hasDuplicateTag(sec.items,p)){skipped++;continue;}
      sec.items.push(p);added++;
     }
     inp.value='';sug.replaceChildren();
     if(added)paintList();
     if(skipped&&!added)window.rdToast?.('이미 포함된 태그예요','warn');
    });
    directBtn.className='mb401-mini-btn mb401-primary';
    searchRow.append(inp,directBtn);
    const sug=node('div',null,'mb401-sug-list');
    addBox.append(searchRow,sug);

    let waiting=false;
    const addSuggested=(tag,row=null)=>{
     const cand={tag,weight:1};
     if(hasDuplicateTag(sec.items,cand))return;
     sec.items.push(cand);
     inp.value='';sug.replaceChildren();
     paintList();
     if(Array.isArray(row?.[9])&&row[9].length)window.rdToast?.('추천 선행 의상: '+row[9].map(dispTag).join(', '));
    };
    let chipSearchCtrl=null;
    const renderSug=(ep=chipSearchCtrl?.getEpoch?.()||0)=>{
     sug.replaceChildren();
     const q=inp.value.trim();
     if(!q){chipSearchCtrl?.markFresh?.();return;}
     if(!state.loaded){
      if(state.error){
       renderCodexOfflineBox(sug,()=>{if(inp.isConnected&&ui.d.open)renderSug();},{compact:true});
       return;
      }
      sug.append(node('p',null,'mb401-empty','도감 로딩 중… (직접 추가는 바로 가능해요)'));
      if(!waiting){
       waiting=true;
       loadCodex().then(()=>{
        waiting=false;
        if(!inp.isConnected||!ui.d.open||!inp.value.trim())return;
        renderSug();
       });
      }
      return;
     }
     if(isCodexIndexing()){
      const idxNote=node('p',null,'mb5103-idx-hint','정확 검색 준비됨 · 확장 인덱스 준비 중');
      sug.append(idxNote);
     }
     const res=searchCodexSmart(q);
     appendQueryCompletions(sug,inp,res);
     const rows=new Map();
     for(const row of res.rows){
      const tag=row[10]||dispTag(row[0]),key=normKey(tag);
      if(!rows.has(key))rows.set(key,{tag,row});
      if(rows.size>=8)break;
     }
     const activeTags=sec.items.map(x=>x.tag);
     const related=res.relatedSeeds.length?getRelatedTagsFor(res.relatedSeeds.map(tag=>({tag})),5,{tabId:'all',fromSearch:true,activeTags,excludeTags:[...rows.values()].map(x=>x.tag)}):[];
     if(related.length){
      const rail=node('div',null,'mb560-recommend mb596-editor-rel');
      rail.append(node('strong',null,'','연관 태그'));
      for(const item of related){
       if(hasDuplicateTag(sec.items,{tag:item.tag,weight:1}))continue;
       const rb=button('',()=>{if(rb.closest('[data-stale="1"]')||(chipSearchCtrl&&!chipSearchCtrl.isFresh(rb.dataset.qEpoch,rb.dataset.qStr)))return;addSuggested(item.tag);});
       rb.dataset.qEpoch=String(ep);rb.dataset.qStr=q;
       rail.append(paintSearchPill(rb,searchChipName(item.tag,item.ko),item.tag));
      }
      if(rail.childElementCount>1)sug.append(rail);
     }
     if(!rows.size){
      for(const tag of res.synth||res.extracted){
       const row=smartByTag.get(mb560Query.fold(tag))?.r;
       if(row)rows.set(normKey(tag),{tag,row});
      }
     }
     if(!rows.size){
      if(!sug.childElementCount)sug.append(node('p',null,'mb401-empty','도감에 일치하는 태그가 없어요. [+ 추가]로 직접 넣을 수 있어요.'));
      return;
     }
     for(const {tag,row} of rows.values()){
      const sb=button('',()=>{if(sb.closest('[data-stale="1"]')||(chipSearchCtrl&&!chipSearchCtrl.isFresh(sb.dataset.qEpoch,sb.dataset.qStr)))return;addSuggested(tag,row);});
      sb.className='mb401-sug-item';sb.dataset.tag=tag;sb.dataset.qEpoch=String(ep);sb.dataset.qStr=q;
      const added=hasDuplicateTag(sec.items,{tag,weight:1});
      sb.disabled=added;
      const top=node('span',null,'mb401-sug-top');
      const ko=getKoForTag(tag,row[6])||cleanKoTokens(row[6],tag)[0];
      top.append(node('strong',null,null,searchChipName(tag,ko)));
      if(added)top.append(node('em',null,'mb401-badge','이미 포함'));
      else if(row[10])top.append(node('em',null,'mb401-badge','V5 치환'));
      else if(row[1]===9)top.append(node('em',null,'mb401-badge','V5 전용'));
      sb.append(top,node('small',null,'mb401-sug-desc',tag));
      sug.append(sb);
     }
    };
    chipSearchCtrl=bindLiveTagSearch(inp,renderSug,(_ep,q)=>{
     handleSearchEnter(sug,q,t=>smartByTag.get(mb560Query.fold(t))?.r);
    },()=>{if(!inp.value.trim())sug.replaceChildren();},75,{staleTargets:[sug],listEl:sug});
    card.append(addBox);
    bodyHost.append(card);
   }
  };

  paintSections();
  const onStageUpdate=()=>{
   if(!ui.d.open)return;
   for(const inpEl of ui.d.querySelectorAll('input[type="search"]')){
    if(inpEl.value.trim())inpEl.dispatchEvent(new Event('input',{bubbles:true}));
   }
  };
  window.addEventListener('mb5103-codex-stage',onStageUpdate);
  ui.onCleanup?.(()=>window.removeEventListener('mb5103-codex-stage',onStageUpdate));
  requestAnimationFrame(()=>window.__rdSyncKeyboard?.());
  if(!state.loaded)loadCodex();

  let backHandled=false;
  const finishBack=()=>{
   if(backHandled||!onBack)return;
   backHandled=true;
   queueMicrotask(()=>onBack());
  };
  if(onBack)ui.d.addEventListener('close',()=>{finishBack();},{once:true});

  const foot=node('div',null,'mb401-ed-foot');
  const saveBtn=button('저장 및 적용',()=>{
   const nextMap={};
   let changed=Boolean(nameInput&&nameInput.value.trim()!==spec.name);
   for(const s of sectionModels){
    const value=serializeWeightedTags(s.items);
    if(value===s.original.trim())nextMap[s.key]=s.original;
    else{nextMap[s.key]=value;changed=true;}
   }
   if(changed&&spec.onSave?.(nextMap,nameInput?nameInput.value:'')===false)return;
   ui.d.close();
   onDone?.();
   finishBack();
  });
  saveBtn.className='mb401-btn mb401-primary';
  foot.append(saveBtn);

  if(spec.onReset){
   const resetBtn=button('기본값 복원',()=>{
    if(spec.onReset()===false)return;
    ui.d.close();
    onDone?.();
    finishBack();
   });
   resetBtn.className='mb401-btn';
   foot.append(resetBtn);
  }
  const bucket=spec.isDefault&&({pose:'poses',shot:'shots',refine:'refine',refineTag:'refine'})[spec.kind];
  if(bucket&&spec.id&&!spec.onDelete)spec.onDelete=()=>hideBuiltin(bucket,spec.id,spec.hiddenIds);
  if(spec.onDelete){
   const delBtn=button('칩 삭제',async()=>{
    if(!ui.d.open)return;
    if(!await rdConfirm({title:'칩 삭제',body:'"'+spec.name+'" 칩을 삭제할까요?',confirmText:'삭제',danger:true}))return;
    if(spec.onDelete()===false)return;
    ui.d.close();
    onDone?.();
    finishBack();
   });
   delBtn.className='mb401-btn mb401-danger';
   foot.append(delBtn);
  }
  if(onBack){
   const backBtn=button('도감으로',()=>{ui.d.close();finishBack();});
   backBtn.className='mb401-btn';
   foot.append(backBtn);
  }
  ui.content.append(foot);
  ui.show();
 }

 /* ---- New Chip Creator Modal (Custom Chip or New Style Chip) ---- */

 const PROMPT_GUIDE_DEF={
  light:{
   title:'조명 만들기 가이드',
   sub:'광량 · 방향 · 색온도 · 대비를 패싯별로 조합해 나만의 조명 칩을 만들어요.',
   steps:[
    {k:'1. 광량 · 시간대',multi:false,items:[
     {l:'밝은 자연광',t:'sunlight, natural light'},
     {l:'노을 · 골든아워',t:'sunset, golden hour'},
     {l:'어두운 저조도',t:'dim lighting, dark'},
     {l:'밤 · 어둠',t:'night, dark'},
     {l:'강한 역광 실루엣',t:'backlighting, silhouette'}
    ]},
    {k:'2. 빛 방향 · 형태',multi:true,items:[
     {l:'창가 빛',t:'window lighting'},
     {l:'림 라이트 (윤곽광)',t:'rim lighting'},
     {l:'빛줄기 (갓레이)',t:'volumetric lighting, light rays'},
     {l:'스포트라이트',t:'spotlight'},
     {l:'위에서 내리는 빛',t:'top-down lighting'},
     {l:'측면광',t:'side lighting'}
    ]},
    {k:'3. 색온도 · 광원',multi:true,items:[
     {l:'따뜻한 빛',t:'warm lighting'},
     {l:'차가운 푸른 빛',t:'cool lighting, blue hour'},
     {l:'달빛',t:'moonlight'},
     {l:'촛불 · 간접등',t:'candlelight'},
     {l:'네온 광원',t:'neon lights'},
     {l:'형광등',t:'fluorescent lighting'}
    ]},
    {k:'4. 그림자 · 분위기',multi:true,items:[
     {l:'부드러운 빛',t:'soft lighting'},
     {l:'강한 명암 대비',t:'dramatic shadows, chiaroscuro'},
     {l:'렌즈 플레어',t:'lens flare'},
     {l:'은은한 글로우',t:'glowing'}
    ]}
   ]
  },
  env:{
   title:'배경 만들기 가이드',
   sub:'공간 · 가구 · 날씨 · 배경 밀도를 순서대로 골라 나만의 장소 칩을 만들어요.',
   steps:[
    {k:'1. 공간 종류',multi:false,items:[
     {l:'침실',t:'bedroom'},
     {l:'호텔 룸',t:'hotel room'},
     {l:'욕실 · 샤워실',t:'bathroom'},
     {l:'온천 · 노천탕',t:'onsen, hot spring'},
     {l:'교실',t:'classroom'},
     {l:'거실',t:'living room'},
     {l:'사무실',t:'office'},
     {l:'차량 내부',t:'car interior'},
     {l:'밤거리 · 골목',t:'alley, street'},
     {l:'해변 · 바닷가',t:'beach, ocean'},
     {l:'숲 · 공원',t:'forest'},
     {l:'심플 단색 배경',t:'simple background'}
    ]},
    {k:'2. 핵심 가구 · 소품',multi:true,items:[
     {l:'침대 · 시트',t:'bed, bed sheet, pillow'},
     {l:'소파',t:'couch'},
     {l:'책상 · 테이블',t:'desk'},
     {l:'창가 · 커튼',t:'window, curtains'},
     {l:'거울',t:'mirror'},
     {l:'타일 벽',t:'tiled wall'},
     {l:'욕조 · 물',t:'bathtub, water'},
     {l:'벽 · 문',t:'against wall, door'}
    ]},
    {k:'3. 시간 · 날씨',multi:false,items:[
     {l:'낮',t:'day'},
     {l:'석양',t:'sunset'},
     {l:'밤',t:'night'},
     {l:'비 오는 날',t:'rain, wet'},
     {l:'눈 오는 날',t:'snow'},
     {l:'안개 · 수증기',t:'steam, mist'}
    ]},
    {k:'4. 실내외 · 배경 밀도',multi:true,items:[
     {l:'실내',t:'indoors'},
     {l:'실외',t:'outdoors'},
     {l:'정교한 배경',t:'detailed background'},
     {l:'흐린 배경',t:'blurry background'},
     {l:'어두운 배경',t:'dark background'},
     {l:'단색 배경',t:'solid background'}
    ]}
   ]
  }
 };
  /* v5.0 Step 2-4: Zero-result 1-tap filter reset CTA */
  function appendFilterResetCta(host, label, onReset) {
   if (!host || typeof onReset !== 'function') return null;
   const wrap = node('div', null, 'mb500-empty-wrap');
   wrap.setAttribute('data-nai-ephemeral', '');
   const btn = button(label || '필터·검색 모두 해제', () => {
    onReset();
    window.rdToast?.('필터와 검색어를 초기화했어요', 'ok');
   });
   btn.className = 'mb401-btn mb401-primary mb500-empty-reset';
   wrap.append(btn);
   host.append(wrap);
   return btn;
  }
 function openPromptGuideModal(mode,anchor,onDone,onBack){
  if(mode!=='light'&&mode!=='env')return;
  const existingCodex=document.querySelector('dialog.mb401-codex-dialog[open]');
  if(existingCodex)existingCodex.close();
  const catMode=mode;
  const def=PROMPT_GUIDE_DEF[catMode];
  const ui=mb313Dialog(def.title,anchor);if(!ui)return;
  ui.d.classList.add('mb401-ed-dialog','mb408-guide-dialog');
  let backHandled=false,skipCloseBack=false;
  const finishBack=()=>{
   if(backHandled||!onBack)return;
   backHandled=true;
   queueMicrotask(()=>onBack());
  };
  if(onBack)ui.d.addEventListener('close',()=>{if(!skipCloseBack)finishBack();},{once:true});

  const sub=node('p',null,'mb401-ed-sub',def.sub);

  const picks=def.steps.map(()=>[]),weightMap=new Map(),removedBaseTags=new Set();
  let extraTags=[];
  const nameWrap=node('label',null,'mb401-field');
  nameWrap.append(node('span',null,null,'칩 이름'));
  const nameInp=node('input',null,'mb401-input');
  nameInp.type='text';nameInp.maxLength=28;
  nameInp.placeholder=catMode==='light'?'예: 노을 창가 역광':'예: 비 오는 호텔 창가';
  nameWrap.append(nameInp);
  let manualName=false;
  nameInp.addEventListener('input',()=>{manualName=Boolean(nameInp.value.trim());});

  const stepsHost=node('div',null,'mb408-steps');
  const inlineCard=node('section',null,'mb401-ed-card');
  const inlineTitle=node('h3',null,'mb401-ed-title','조합된 NAI V5 태그 (0)');
  const inlineList=node('div',null,'mb401-tag-list mb417-inline-tags');
  const addRow=node('div',null,'mb401-add-row');
  const addInp=node('input',null,'mb401-input');
  addInp.type='search';addInp.placeholder='태그 직접 추가 (예: skin indentation)';
  const addBtn=button('+ 추가',()=>{
   const raw=addInp.value.trim();if(!raw)return;
   for(const p of parseWeightedTags(raw)){
    const k=p.tag.toLowerCase();
    removedBaseTags.delete(k);
    if(!extraTags.some(x=>x.tag.toLowerCase()===k))extraTags.push(p);
    if(Math.abs(p.weight-1)>=0.005)weightMap.set(k,p.weight);
   }
   addInp.value='';
   syncPreview();
  });
  addBtn.className='mb401-mini-btn mb401-primary';
  addInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();addBtn.click();}});
  addRow.append(addInp,addBtn);
  inlineCard.append(inlineTitle,inlineList,addRow);

  const getWeightedItems=()=>{
   const rawStr=picks.flat().map(it=>it.t).join(', ');
   const seen=new Set(),out=[];
   for(const p of parseWeightedTags(rawStr)){
    const k=p.tag.toLowerCase();
    if(removedBaseTags.has(k)||seen.has(k))continue;
    seen.add(k);
    const w=weightMap.has(k)?weightMap.get(k):p.weight;
    out.push({tag:p.tag,weight:w,originalWeight:p.originalWeight??p.weight,dotClose:Boolean(p.dotClose),isExtra:false});
   }
   for(const p of extraTags){
    const k=p.tag.toLowerCase();
    if(seen.has(k))continue;
    seen.add(k);
    const w=weightMap.has(k)?weightMap.get(k):p.weight;
    out.push({tag:p.tag,weight:w,originalWeight:p.originalWeight??p.weight,dotClose:Boolean(p.dotClose),isExtra:true});
   }
   return out;
  };

  const syncPreview=()=>{
   const items=getWeightedItems();
   inlineTitle.textContent='조합된 NAI V5 태그 ('+items.length+')';
   inlineList.replaceChildren();
   if(!items.length){
    inlineList.append(node('p',null,'mb401-empty','위 단계에서 칩을 누르면 태그가 여기 모여 가중치를 바로 조절할 수 있어요.'));
   }else{
    for(const it of items){
     const k=it.tag.toLowerCase();
     const row=node('div',null,'mb401-tag-row');
     const info=node('div',null,'mb401-tag-info');
     info.append(node('strong',null,'mb401-tag-en',formatWeightedTag(it)));
     const m=lookupMeta(it.tag);
     if(m?.desc)info.append(node('small',null,'mb401-tag-ko',m.desc));
     const ctrl=node('div',null,'mb401-wt-ctrl');
     const dec=button('−',()=>{const nw=stepWeight(it,-0.05);weightMap.set(k,nw);updateWeight(it,nw,info,val);});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{weightMap.set(k,1);updateWeight(it,1,info,val);});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{const nw=stepWeight(it,0.05);weightMap.set(k,nw);updateWeight(it,nw,info,val);});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{
      if(it.isExtra)extraTags=extraTags.filter(x=>x.tag.toLowerCase()!==k);
      else removedBaseTags.add(k);
      syncPreview();
     });
     del.className='mb401-wt-del';
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     inlineList.append(row);
    }
   }
   const autoName=picks.flat().map(x=>x.l).slice(0,2).join(' · ');
   if(!manualName)nameInp.value=autoName.slice(0,28);
  };

   def.steps.forEach((step,si)=>{
    const sec=node('section',null,'mb408-step');
    const head=node('div',null,'mb408-step-head');
    head.append(node('strong',null,null,step.k),node('span',null,'mb408-step-hint',step.multi?'복수 선택':'1개 선택'));
    const grid=node('div',null,'mb408-chip-grid');
    for(const item of step.items){
     const b=button('',()=>{
      const arr=picks[si];
      const idx=arr.indexOf(item);
      if(step.multi){if(idx>=0)arr.splice(idx,1);else arr.push(item);}
      else{if(idx>=0)arr.length=0;else{arr.length=0;arr.push(item);}}
      for(const ch of grid.children){const act=arr.includes(ch._item);ch.classList.toggle('active',act);ch.setAttribute('aria-pressed',String(act));}
      removedBaseTags.clear();
      syncPreview();
     });
     b._item=item;
     b.className='mb408-gchip';
     b.setAttribute('aria-pressed','false');
     b.append(node('span',null,'mb408-glbl',item.l),node('span',null,'mb408-gtag',item.t));
     grid.append(b);
    }
    sec.append(head,grid);
    stepsHost.append(sec);
   });
   syncPreview();

  const foot=node('div',null,'mb401-ed-foot');
  const saveLbl=catMode==='light'?'조명 칩으로 저장·켜기':'배경 칩으로 저장·켜기';
  const saveBtn=button(saveLbl,()=>{
   const items=getWeightedItems();
   const tagStr=serializeWeightedTags(items);
   if(!tagStr){window.rdToast?.('최소 1개 이상 선택하거나 태그를 추가해 주세요','warn');return;}
   const autoName=picks.flat().map(x=>x.l).slice(0,2).join(' · ');
   const defName=catMode==='light'?'내 조명':'내 배경';
   const name=(nameInp.value.trim()||autoName||defName).slice(0,28);
   const list=listCustomChips();
   const idGen=window.rdSceneEngine?.createDeterministicIdGen?.(list.length);
   let id=idGen?idGen('mb420_'+catMode,name+':1:1'):('mb420_'+catMode+'_'+Date.now().toString(36));
   while(list.some(x=>x.id===id))id+='_';
    list.push({id,name,cat:catMode,tags:tagStr,neg:''});
    if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,list))return;
    state.activeCustom.add(id);
    saveActiveCustom();
    window._mb409RefreshRefineCustom?.();
    window.generate?.();
    window.rdToast?.('"'+name+'" '+(catMode==='light'?'조명':'배경')+' 칩을 저장하고 켰어요','ok');
   skipCloseBack=Boolean(onDone);
   ui.d.close();
   if(onDone)onDone();
   else finishBack();
  });
  saveBtn.className='mb401-btn mb401-primary';
  foot.append(saveBtn);
  if(onBack){
   const b=button('도감으로',()=>{ui.d.close();finishBack();});
   b.className='mb401-btn';foot.append(b);
  }
  ui.content.append(sub,stepsHost,nameWrap,inlineCard,foot);
  ui.show();
 }
 const REFINE_BROWSE={
  appearance:{cats:['appearance','creature'],subs:[]},
  cloth:{cats:['clothing','equipment'],subs:[]},
  expr:{cats:['appearance'],subs:['expression','eyes','physiological']},
  action:{cats:['pose'],subs:['gesture','interaction','kinetic','combat']},
  camFx:{cats:['nai_v5'],subs:['layout','camera','style']},
  light:{cats:['scenery'],subs:['shading','atmosphere']},
  env:{cats:['scenery'],subs:['setting','props','era']},
  fx:{cats:['other','nai_v5'],subs:['physiological','atmosphere','kinetic']}
 };
 const REFINE_CODEX_CAT={appearance:'appearance',cloth:'clothing',expr:'appearance',action:'pose',camFx:'all',light:'scenery',env:'scenery',fx:'other'};
 const REFINE_QUICK_TAGS={
  appearance:['long hair','short hair','blue eyes'],cloth:['jacket','dress','white shirt','skirt'],
  expr:['blush','ahegao','half-closed eyes','tears','open mouth','looking at viewer','saliva','heavy breathing','flustered','smile','smug','biting own lip'],
  action:['hands up','reaching towards viewer','arched back','grabbing own breast','holding hands','covering face','kneeling','sitting','leaning forward','legs up'],
  camFx:['depth of field','blurry background','bokeh','dutch angle','cinematic composition','foreshortening','film grain','lens flare','chromatic aberration','motion lines'],
  light:['backlighting','rim light','sunlight','volumetric lighting','dramatic shadows','neon lights','warm lighting','moonlight','dimly lit','soft lighting'],
  env:['indoors','bedroom','hotel room','bathroom','classroom','night sky','cityscape','rain','window','bed','dark background'],
  fx:['sweat','sweatdrop','steam','water droplets','glowing','sparkles','petals','raindrops','wet','glossy skin','heart','cum']
 };
 const REFINE_UC_COMMON=['lowres','bad anatomy','bad hands','blurry','extra digits','text','watermark','3d','worst quality','jpeg artifacts'];
 const REFINE_UC_BY_CAT={
  expr:['closed eyes','expressionless','blank eyes','asymmetric eyes'],
  action:['stiff pose','extra arms','missing fingers','fused fingers'],
  camFx:['motion blur','chromatic aberration','lens flare','cropped'],
  light:['overexposed','underexposed','harsh shadows','flat lighting'],
  env:['simple background','white background','cluttered background','crowd'],
  fx:['sweat','cum','tears','saliva','blood','censored']
 };

 function openNewChipModal(anchor,preset={},onDone,onBack){
  const existingCodex=document.querySelector('dialog.mb401-codex-dialog[open]');
  if(existingCodex)existingCodex.close();
  const ui=mb313Dialog('새 다듬기 칩 추가',anchor);
  if(!ui)return;
  ui.d.classList.add('mb401-ed-dialog');
  let backHandled=false,skipCloseBack=false;
  const finishBack=()=>{
   if(backHandled||!onBack)return;
   backHandled=true;
   queueMicrotask(()=>onBack());
  };
  if(onBack)ui.d.addEventListener('close',()=>{if(!skipCloseBack)finishBack();},{once:true});

  const REFINE_SUBS=[['appearance','인물'],['cloth','의상'],['expr','표정'],['action','동작'],['camFx','카메라'],['light','조명'],['env','장소'],['fx','효과']];
  let selRefineCat=REFINE_TAG_CATS.has(preset.cat)?preset.cat:(REFINE_TAG_CATS.has(lastCodexRefineSub)?lastCodexRefineSub:'expr');

  const refSubRow=node('div',null,'mb401-cats');
  refSubRow.setAttribute('role','group');refSubRow.setAttribute('aria-label','다듬기 탭 선택');
  for(const [rk,rl] of REFINE_SUBS){
   const rb=button(rl,()=>{
    selRefineCat=rk;
    for(const ch of refSubRow.children)ch.setAttribute('aria-pressed',String(ch.dataset.rc===selRefineCat));
    paintRecTags();
    resetBrowse();
    paintUcRecs();
    if(inp.value.trim())renderSug();
   });
   rb.dataset.rc=rk;rb.className='mb401-cat-chip';
   rb.setAttribute('aria-pressed',String(rk===selRefineCat));
   refSubRow.append(rb);
  }
  ui.content.append(refSubRow);

  const nameField=node('label',null,'mb401-field');
  nameField.append(node('span',null,null,'칩 이름'));
  const nameInput=node('input',null,'mb401-input');
  nameInput.type='text';nameInput.placeholder='예: 몽환 홍조, 땀 맺힌 피부, 필름 그레인';nameInput.maxLength=28;
  nameInput.value=preset.name||'';
  nameField.append(nameInput);
  ui.content.append(nameField);

  const items=parseWeightedTags(preset.tags||'');
  const tagCard=node('section',null,'mb401-ed-card');
  const tagTitle=node('h3',null,'mb401-ed-title','포함할 태그');
  const listEl=node('div',null,'mb401-tag-list');
  const recWrap=node('div',null,'mb417-rec-wrap');

  const paintRecTags=()=>{
   recWrap.replaceChildren();
   const catName=(REFINE_SUBS.find(([k])=>k===selRefineCat)||['','다듬기'])[1];
   recWrap.append(node('div',null,'mb417-rec-title',catName+' 추천 태그 · 탭하여 추가/해제'));
   const row=node('div',null,'mb417-rec-row');
   const seen=new Set();
   const pool=[];
   const pushTag=t=>{
    const clean=String(t||'').trim();
    const nk=normKey(clean);
    if(!clean||seen.has(nk))return;
    seen.add(nk);pool.push(clean);
   };
   for(const t of (REFINE_QUICK_TAGS[selRefineCat]||[]))pushTag(t);
   for(const it of (REFINE_TAG_CATALOG[selRefineCat]||[]).slice(0,8)){
    for(const p of parseWeightedTags(it.tags||''))pushTag(p.tag);
   }
   for(const tag of pool.slice(0,18)){
    const active=hasDuplicateTag(items,{tag,weight:1});
    const m=lookupMeta(tag);
    const koName=getKoForTag(tag)||(m?.desc?String(m.desc).split(/[,.(]/)[0].trim():'');
    const lbl=/[가-힣]/.test(koName)?(koName+' · '+tag):tag;
    const cb=button(lbl,()=>{
     const idx=items.findIndex(x=>normKey(x.tag)===normKey(tag));
     if(idx>=0)items.splice(idx,1);
     else items.push({tag,weight:1});
     paintItems();
    });
    cb.className='mb417-rec-chip';
    cb.setAttribute('aria-pressed',String(active));
    row.append(cb);
   }
   recWrap.append(row);
  };

  const paintItems=()=>{
   tagTitle.textContent='포함할 태그 ('+items.length+')';
   listEl.replaceChildren();
   if(!items.length){
    listEl.append(node('p',null,'mb401-empty','아래 추천 태그를 탭하거나 도감 검색으로 추가해 보세요.'));
   }else{
    items.forEach((it,idx)=>{
     const row=node('div',null,'mb401-tag-row');
     const info=node('div',null,'mb401-tag-info');
     info.append(node('strong',null,'mb401-tag-en',formatWeightedTag(it)));
     const m=lookupMeta(it.tag);
     if(m?.desc)info.append(node('small',null,'mb401-tag-ko',m.desc));
     const ctrl=node('div',null,'mb401-wt-ctrl');
     const dec=button('−',()=>{updateWeight(it,stepWeight(it,-0.05),info,val);});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{updateWeight(it,1,info,val);});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{updateWeight(it,stepWeight(it,0.05),info,val);});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{items.splice(idx,1);paintItems();});
     del.className='mb401-wt-del';
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     listEl.append(row);
    });
   }
   paintRecTags();
   for(const b of ui.content.querySelectorAll('.wave-results button[data-wave-tag]')){b.setAttribute('aria-pressed',String(hasDuplicateTag(items,{tag:b.dataset.waveTag,weight:1})));}
  };

  const addRow=node('div',null,'mb401-add-row');
  const inp=node('input',null,'mb401-input');
  inp.type='search';inp.placeholder='도감 검색(한글/영문) 또는 태그 직접 입력';
  const addBtn=button('+ 추가',()=>{
   const raw=inp.value.trim();if(!raw)return;
   let added=0,skipped=0;
   for(const p of parseWeightedTags(raw)){
    if(hasDuplicateTag(items,p)){skipped++;continue;}
    items.push(p);added++;
   }
   inp.value='';sug.replaceChildren();
   if(added)paintItems();
   if(skipped&&!added)window.rdToast?.('이미 포함된 태그예요','warn');
  });
  addBtn.className='mb401-mini-btn mb401-primary';
  addRow.append(inp,addBtn);
  const sug=node('div',null,'mb401-sug-list');
  let st=0;
  const renderSug=()=>{
   sug.replaceChildren();
   const q=inp.value.trim();if(!q)return;
   if(!state.loaded){
    sug.append(node('p',null,'mb401-empty','도감 로딩 중…'));
    loadCodex().then(()=>{if(inp.isConnected&&inp.value.trim()){if(state.loaded)renderSug();else sug.textContent='도감 연결 실패 · 직접 추가할 수 있어요.';}});
    return;
   }
   const prefCat=REFINE_CODEX_CAT[selRefineCat]||'all';
   const picked=[];
   const seenTag=new Set();
   if(prefCat!=='all'){
    for(const r of searchCodex(q,prefCat,5)){seenTag.add(r[0]);picked.push(r);}
   }
   for(const r of searchCodex(q,'all',8)){
    if(picked.length>=8)break;
    if(seenTag.has(r[0]))continue;
    seenTag.add(r[0]);picked.push(r);
   }
   for(const r of picked){
    const ft=r[10]?r[10]:dispTag(r[0]);
    const sb=button('',()=>{
     const cand={tag:ft,weight:1};
     if(hasDuplicateTag(items,cand)){window.rdToast?.('이미 포함된 태그예요','warn');return;}
     items.push(cand);inp.value='';sug.replaceChildren();paintItems();
    });
    sb.className='mb401-sug-item';
    sb.append(node('strong',null,null,ft));
    if(r[5])sb.append(node('small',null,'mb401-sug-desc',r[5]));
    sug.append(sb);
   }
  };
  inp.addEventListener('input',e=>{if(e.isComposing)return;clearTimeout(st);st=setTimeout(()=>{if(inp.isConnected)renderSug();},60);});
  inp.addEventListener('compositionend',()=>{clearTimeout(st);st=setTimeout(()=>{if(inp.isConnected)renderSug();},40);});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();addBtn.click();}});
  tagCard.append(tagTitle,listEl,addRow,sug,recWrap);
  ui.content.append(tagCard);
  const browse=node('section',null,'wave-browse');
  const total=node('strong',null,'wave-total','도감 불러오는 중…');
  const query=node('input',null,'mb401-input');
  query.type='search';query.placeholder='분류 내 한글·영문 검색';query.setAttribute('aria-label',query.placeholder);
  const results=node('div',null,'wave-results');
  const more=button('더 보기',()=>appendPage());
  more.className='mb401-btn wave-more';
  browse.append(total,query,results,more);ui.content.append(browse);
  let pool=[],matches=[],cursor=0,timer=0,composing=false;
  function appendPage(){
   const frag=document.createDocumentFragment();
   const end=Math.min(cursor+60,matches.length);
   while(cursor<end){
    const row=matches[cursor++];
    const tag=row[10]||dispTag(row[0]);
    const pick=button('',()=>{
     const item={tag,weight:1};
     if(hasDuplicateTag(items,item)){window.rdToast?.('이미 포함된 태그예요','warn');return;}
     items.push(item);paintItems();pick.setAttribute('aria-pressed','true');
    });
    pick.className='mb401-sug-item';
    pick.dataset.waveTag=tag;
    pick.append(node('strong',null,null,tag),node('small',null,'mb401-sug-desc',row[5]||row[6]||''));
    pick.setAttribute('aria-pressed',String(hasDuplicateTag(items,{tag,weight:1})));
    frag.append(pick);
   }
   results.append(frag);more.hidden=cursor>=matches.length;
  }
  function filterBrowse(){
   const tokens=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
   matches=tokens.length?pool.filter(r=>{
    const text=[r[0],r[5],r[6],r[7],r[10]].join(' ').toLowerCase().replaceAll('_',' ');
    return tokens.every(t=>text.includes(t.replaceAll('_',' ')));
   }):pool;
   total.textContent='이 분류 전체 '+pool.length.toLocaleString()+'개'+(tokens.length?' · 검색 '+matches.length.toLocaleString()+'개':'');
   cursor=0;results.replaceChildren();appendPage();
  }
  function resetBrowse(){
   clearTimeout(timer);query.value='';results.replaceChildren();more.hidden=true;
   if(!state.loaded){total.textContent=state.error||'도감 불러오는 중…';return;}
   const {cats,subs}=REFINE_BROWSE[selRefineCat];
   pool=state.rows.filter(r=>subs.length?subs.includes(r[3]):cats.includes(r[2])).sort((a,b)=>Number(b[4])-Number(a[4]));
   filterBrowse();
  }
  query.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer);});
  query.addEventListener('compositionend',()=>{composing=false;filterBrowse();});
  query.addEventListener('input',e=>{
   clearTimeout(timer);
   if(!composing&&!e.isComposing)timer=setTimeout(filterBrowse,75);
  });
  resetBrowse();
  if(!state.loaded)loadCodex().then(()=>{if(browse.isConnected)resetBrowse();});


  const negWrap=node('div',null,'mb401-field');
  negWrap.append(node('span',null,null,'UC · 네거티브 태그 (선택)'));
  const negInput=node('input',null,'mb401-input');
  negInput.type='text';negInput.placeholder='예: lowres, bad anatomy, 3d, blurry';
  negInput.value=preset.neg||'';
  negInput.setAttribute('aria-label','UC 네거티브 태그');
  const ucRecWrap=node('div',null,'mb417-rec-wrap');
  const parseUcList=()=>String(negInput.value||'').split(',').map(x=>x.trim()).filter(Boolean);
  const paintUcRecs=()=>{
   ucRecWrap.replaceChildren();
   ucRecWrap.append(node('div',null,'mb417-rec-title','추천 UC 태그 · 탭하여 추가/제거'));
   const row=node('div',null,'mb417-rec-row');
   const cur=parseUcList();
   const curSet=new Set(cur.map(normKey));
   const ucPool=[...(REFINE_UC_BY_CAT[selRefineCat]||[]),...REFINE_UC_COMMON];
   const seen=new Set();
   for(const u of ucPool){
    const nk=normKey(u);
    if(seen.has(nk))continue;
    seen.add(nk);
    const active=curSet.has(nk);
    const ub=button(u,()=>{
     const list=parseUcList();
     const idx=list.findIndex(x=>normKey(x)===nk);
     if(idx>=0)list.splice(idx,1);
     else list.push(u);
     negInput.value=list.join(', ');
     paintUcRecs();
    });
    ub.className='mb417-rec-chip';
    ub.setAttribute('aria-pressed',String(active));
    row.append(ub);
   }
   ucRecWrap.append(row);
  };
  negInput.addEventListener('input',()=>paintUcRecs());
  negWrap.append(negInput,ucRecWrap);
  ui.content.append(negWrap);

  paintItems();
  paintUcRecs();
  if(!state.loaded)loadCodex().then(()=>{if(ui.d.open)paintItems();});

  const foot=node('div',null,'mb401-ed-foot');
  const save=button('칩 만들기',()=>{
   const name=nameInput.value.trim();
   const tagStr=serializeWeightedTags(items);
   const negStr=negInput.value.trim();
   if(!ui.d.open)return;
   if(!name){window.rdToast?.('칩 이름을 입력해 주세요','warn');nameInput.focus();return;}
   if(!tagStr&&!negStr){window.rdToast?.('태그 또는 UC를 1개 이상 입력해 주세요','warn');inp.focus();return;}
   const arr=listCustomChips();
   let id='mb401_chip_'+Date.now().toString(36);
   while(arr.some(x=>x.id===id))id+='_';
   arr.push({id,name,cat:selRefineCat,tags:tagStr,neg:negStr});
   if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,arr))return;
   state.activeCustom.add(id);
   saveActiveCustom();
   lastCodexChipKind='refine';
   lastCodexRefineSub=selRefineCat;
   window._mb409RefreshRefineCustom?.();
   window.generate?.();
   window.rdToast?.('새 다듬기 칩 "'+name+'"을 추가하고 켰어요','ok');
   skipCloseBack=Boolean(onDone);
   ui.d.close();
   if(onDone)onDone();
   else finishBack();
  });
  save.className='mb401-btn mb401-primary';
  foot.append(save);
  if(onBack){
   const b=button('도감으로',()=>{ui.d.close();finishBack();});
   b.className='mb401-btn';foot.append(b);
  }
  ui.content.append(foot);
  ui.show();
 }

 /* ---- Main Home Codex Dialog (Browse 41K Tags + Studio Chips Inspector) ---- */
 function openCodex(anchor,initialTab='browse'){
  const ui=mb313Dialog('태그 도감 · 스튜디오 칩',anchor);
  if(!ui)return;
  ui.d.classList.add('mb401-codex-dialog');

  let tab=initialTab==='chips'?'chips':'browse';
  let cat='all',query='',limit=60,chipKind=lastCodexChipKind,chipQuery='';
  let sortMode='relevance',onlyNai=false,onlyReq=false;

  const tabBar=node('div',null,'mb401-seg');
  tabBar.setAttribute('role','group');tabBar.setAttribute('aria-label','도감 보기 전환');
  const tBrowse=button('태그 도감 (4.1만)',()=>{tab='browse';paint();});
  const tChips=button('스튜디오 칩 구성',()=>{tab='chips';paint();});
  tabBar.append(tBrowse,tChips);

  const stage=node('div',null,'mb401-stage');
  ui.content.append(tabBar,stage);

  const paintBrowse=()=>{
   stage.replaceChildren();
   const sRow=node('div',null,'mb401-add-row');
   const inp=node('input',null,'mb401-input');
   inp.type='search';inp.value=query;
   inp.placeholder='한글·초성·영문·제외(-skin) 검색 (예: 검은방, 비 오는, ㅁㅅ)';
   inp.setAttribute('aria-label','태그 도감 검색');
   const clrBtn=button('×',()=>{
    query='';inp.value='';limit=60;syncClr();renderResults();inp.focus();
   });
   clrBtn.className='mb401-clr-btn';clrBtn.setAttribute('aria-label','검색어 지우기');
   const syncClr=()=>{clrBtn.hidden=!inp.value;};
   sRow.append(inp,clrBtn);
   syncClr();

   const recentRow=node('div',null,'mb401-recent-row');
   const paintRecent=()=>{
    recentRow.replaceChildren();
    const recents=readRecentSearches();
    if(!recents.length){recentRow.hidden=true;return;}
    recentRow.hidden=false;
    recentRow.append(node('span',null,'mb401-req-lbl','최근:'));
    for(const rq of recents){
     const rb=button(rq,()=>{
      query=rq;inp.value=rq;limit=60;syncClr();renderResults();
     });
     rb.className='mb401-recent-chip';
     recentRow.append(rb);
    }
   };

   const catRow=node('div',null,'mb401-cats');
   catRow.setAttribute('role','group');catRow.setAttribute('aria-label','태그 분류 필터');
   for(const [cid,clbl] of CAT_META){
    const cb=button(clbl,()=>{cat=cid;limit=60;renderResults();syncCats();});
    cb.dataset.cat=cid;cb.className='mb401-cat-chip';
    catRow.append(cb);
   }
   const syncCats=()=>{
    for(const b of catRow.children)b.setAttribute('aria-pressed',String(b.dataset.cat===cat));
   };

   const toolRow=node('div',null,'mb401-tool-row');
   toolRow.setAttribute('role','group');toolRow.setAttribute('aria-label','정렬 및 빠른 필터');
   const sortBtn=button('',()=>{
    sortMode=sortMode==='relevance'?'popular':'relevance';
    limit=60;syncTools();renderResults();
   });
   sortBtn.className='mb401-tool-chip';
   const naiBtn=button('NAI 치환만',()=>{
    onlyNai=!onlyNai;limit=60;syncTools();renderResults();
   });
   naiBtn.className='mb401-tool-chip';
   const reqBtn=button('선행 의상 있음',()=>{
    onlyReq=!onlyReq;limit=60;syncTools();renderResults();
   });
   reqBtn.className='mb401-tool-chip';
   const syncTools=()=>{
    sortBtn.textContent=sortMode==='relevance'?'정렬: 정확도순':'정렬: 인기순';
    sortBtn.setAttribute('aria-pressed',String(sortMode==='popular'));
    naiBtn.setAttribute('aria-pressed',String(onlyNai));
    reqBtn.setAttribute('aria-pressed',String(onlyReq));
   };
   toolRow.append(sortBtn,naiBtn,reqBtn);

   const stat=node('p',null,'mb401-stat');
   stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
   const resBox=node('div',null,'mb401-res-list');
   const credit=node('p',null,'mb401-credit');
   const mkLink=(href,label)=>{const a=node('a',null,'mb401-credit-link',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;};
   credit.append('데이터 출처: ',mkLink('https://huggingface.co/datasets/Mexes/danbooru-tag-taxonomy','Mexes'),' (',mkLink('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'),') · ',mkLink('https://huggingface.co/datasets/mengod-hf/danbooru-tags-kr','mengod-hf'),' · ',mkLink('https://huggingface.co/datasets/Jio7/danbooru-tags-classified','Jio7'),' (MIT) · ',mkLink('https://danbooru.donmai.us/wiki_pages/help:tags','Danbooru'),' · 작가/캐릭터 제외');
   stage.append(sRow,recentRow,catRow,toolRow,stat,resBox,credit);
   syncCats();syncTools();paintRecent();

   let dt=0,waiting=false,composing=false;
   const runTagJump=nextQ=>{
    query=nextQ;inp.value=nextQ;limit=60;
    if(state.loaded&&(cat!=='all'||onlyNai||onlyReq)){
     const hit=searchCodex(nextQ,cat,1,{sort:sortMode,onlyNai,onlyReq});
     if(!hit.length){cat='all';onlyNai=false;onlyReq=false;syncCats();syncTools();window.rdToast?.('필터를 해제하고 전체 도감에서 찾았어요');}
    }
    pushRecentSearch(nextQ);paintRecent();syncClr();renderResults();
    ui.content.scrollTop=0;
   };
   mb513ActiveCodexRefresh=()=>{if(ui.d.open&&resBox.isConnected)renderResults();};
   ui.onCleanup(()=>{mb513ActiveCodexRefresh=null;});
   const renderResults=()=>{
    clearTimeout(dt);
    resBox.replaceChildren();
    if(!state.loaded){
     if(state.error){
      stat.textContent=state.error;
      const finp=node('input');finp.type='file';finp.accept='.json,application/json';finp.hidden=true;
      finp.addEventListener('change',async()=>{
       const f=finp.files?.[0];finp.value='';if(!f)return;
       try{
        const data=JSON.parse(await f.text());
        const n=await indexCodex(data);
        const cachedOk=await writeCodexCache(data);
        window.rdToast?.(cachedOk?('도감 '+n.toLocaleString()+'건 캐시 완료'):('도감 '+n.toLocaleString()+'건 불러옴 (영구 캐시 저장 실패)'),cachedOk?'ok':'warn');
        renderResults();
       }catch(e){window.rdToast?.('JSON 오류: '+(e?.message||'형식 확인'),'warn');}
      });
      const loadBtn=button('core_general_meta.json 파일 불러오기',()=>finp.click());
      loadBtn.className='mb401-btn mb401-primary';
      renderCodexOfflineBox(resBox,()=>renderResults());
      resBox.append(finp,loadBtn);
     }else{
      stat.textContent='태그 도감(41,165건) 불러오는 중…';
      if(!waiting){
       waiting=true;
       loadCodex().then(()=>{waiting=false;if(ui.d.open&&resBox.isConnected)renderResults();});
      }
     }
     return;
    }
    let matches;
    if(query.trim()&&cat==='all'&&!onlyNai&&!onlyReq&&sortMode==='relevance'&&searchIndex){
     const sr=searchCodexSmart(query,{tabId:'all'});
     matches=sr.rows.concat(sr.fallbackRows).slice(0,600);
    }else{
     matches=searchCodex(query,cat,query.trim()?600:1200,{sort:sortMode,onlyNai,onlyReq});
    }
    const total=matches.length;
    stat.textContent='전체 '+state.rows.length.toLocaleString()+'건 중 '+total.toLocaleString()+'건 표시'+(query.trim()?(sortMode==='relevance'?' (정확도순)':' (인기순)'):'');
    if(!total){
     resBox.append(node('p',null,'mb401-empty','검색 결과가 없어요. 한글 단어·초성(ㅁㅅ)·영문 태그 또는 -제외어로 다시 찾아보세요.'));
     if(query.trim()||cat!=='all'||onlyNai||onlyReq){
      appendFilterResetCta(resBox,'필터·검색 초기화',()=>{
       query='';inp.value='';cat='all';onlyNai=false;onlyReq=false;limit=60;
       syncClr();syncCats();syncTools();renderResults();
      });
     }
     return;
    }
    const appendPage=(start,focusFirstNew=false)=>{
     const fragment=document.createDocumentFragment();
     const end=Math.min(limit,total);
     let firstNewCard=null;
     for(let i=start;i<end;i++){
      const r=matches[i];
      const card=node('article',null,'mb401-tag-card');
      const finalTag=r[10]?r[10]:dispTag(r[0]);
      const uOv=getUserTagOverride(finalTag);
      const codexTabMap={pose:'pose',clothing:'cloth',undress:'undress',expression:'expr',action:'action',scenery:'env',lighting:'light',fx:'fx',camera:'shot',character:'char'};
      const guessTabId=uOv?.subTab||codexTabMap[r[2]]||'all';
      const top=node('div',null,'mb401-tag-card-top');
      const titleWrap=node('div',null,'mb401-tag-card-title');
      titleWrap.append(node('strong',null,null,finalTag));
      if(uOv?.ko)titleWrap.append(node('span',null,'mb401-badge','표시명 · '+uOv.ko));
      if(uOv?.hidden)titleWrap.append(node('span',null,'mb401-badge','숨김'));
      if(r[10])titleWrap.append(node('span',null,'mb401-badge','NAI 치환 ← '+dispTag(r[0])));
      else if(r[1]===9)titleWrap.append(node('span',null,'mb401-badge','V5 전용'));
      const acts=node('div',null,'mb401-card-acts');
      const ed=button('편집',()=>{openTagOverrideModal(finalTag,guessTabId,()=>renderResults());});
      ed.className='mb401-mini-btn';
      const cp=button('복사',()=>{
       if(query.trim()){pushRecentSearch(query.trim());paintRecent();}
       navigator.clipboard?.writeText(finalTag).then(()=>window.rdToast?.('"'+finalTag+'" 복사했어요','ok')).catch(()=>window.rdToast?.('복사 실패','warn'));
      });
      cp.className='mb401-mini-btn';
      const mk=button('+칩',()=>{
       if(query.trim()){pushRecentSearch(query.trim());paintRecent();}
       const guessCat=r[2]==='scenery'?'env':(r[2]==='pose'?'action':(r[2]==='appearance'?'expr':'fx'));
       lastCodexChipKind='refine';
       lastCodexRefineSub=guessCat;
       openNewChipModal(anchor,{cat:guessCat,name:(uOv?.ko||r[6]||r[5]||finalTag).split(',')[0].trim().slice(0,16),tags:finalTag},null,()=>openCodex(anchor,'chips'));
      });
      mk.className='mb401-mini-btn mb401-primary';
      acts.append(ed,cp,mk);
      top.append(titleWrap,acts);
      bindTagLongPress(card,finalTag,guessTabId,()=>renderResults());
      const metaLine=node('span',null,'mb401-meta',(CAT_LABEL[r[2]]||r[2])+(r[3]&&r[3]!=='unclassified'?' · '+r[3]:'')+' · '+fmtCount(r[4]));
      card.append(top);
      if(r[5])card.append(node('p',null,'mb401-desc',r[5]));
      card.append(metaLine);
      if(r[8]){
       const relTags=String(r[8]).split(',').map(x=>x.trim()).filter(Boolean).slice(0,4);
       if(relTags.length){
        const relRow=node('div',null,'mb401-rel-row');
        relRow.append(node('span',null,'mb401-req-lbl','연관'));
        for(const relTag of relTags){
         const lb=dispTag(relTag);
         const rb=button(lb,()=>runTagJump(lb));
         rb.className='mb401-rel-chip';
         relRow.append(rb);
        }
        card.append(relRow);
       }
      }
      if(Array.isArray(r[9])&&r[9].length){
       const reqRow=node('div',null,'mb401-req-row');
       reqRow.append(node('span',null,'mb401-req-lbl','선행 의상'));
       for(const reqTag of r[9].slice(0,5)){
        const rb=button('+ '+dispTag(reqTag),()=>{
         navigator.clipboard?.writeText(dispTag(reqTag)).then(()=>window.rdToast?.('선행 의상 "'+dispTag(reqTag)+'" 복사됨','ok')).catch(()=>{});
        });
        rb.className='mb401-req-chip';
        reqRow.append(rb);
       }
       card.append(reqRow);
      }
      if(!firstNewCard)firstNewCard=card;
      fragment.append(card);
     }
     if(total>end){
      const more=button('더 보기 ('+(total-end).toLocaleString()+'건 남음)',()=>{
       more.remove();limit=end+60;appendPage(end,true);
      });
      more.className='mb401-btn';
      fragment.append(more);
     }
     resBox.append(fragment);
     if(focusFirstNew&&firstNewCard){
      const target=firstNewCard.querySelector('button')||firstNewCard;
      if(target===firstNewCard)firstNewCard.tabIndex=-1;
      target.focus({preventScroll:true});
     }
    };
    appendPage(0);
   };

   const scheduleSearch=()=>{
    query=inp.value;limit=60;syncClr();clearTimeout(dt);
    dt=setTimeout(()=>{if(resBox.isConnected){limit=60;renderResults();}},70);
   };
   inp.addEventListener('compositionstart',()=>{composing=true;});
   inp.addEventListener('compositionend',()=>{composing=false;scheduleSearch();});
   inp.addEventListener('input',()=>{syncClr();if(!composing)scheduleSearch();});
   inp.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!composing&&!e.isComposing&&e.keyCode!==229){
     if(inp.value.trim()){pushRecentSearch(inp.value.trim());paintRecent();}
     query=inp.value;limit=60;renderResults();
    }
   });
   renderResults();
  };

  const paintChips=()=>{
   stage.replaceChildren();
   if(!['pose','shot','refine'].includes(chipKind))chipKind='pose';
   const COUNT_OPTS=[['1:1','1:1'],['1:2','1:2'],['1:3','1:3'],['1:4','1:4'],['1:5','1:5'],['solo','단독'],['tentacles','촉수']];
   const REFINE_SUBS=[['appearance','인물'],['cloth','의상'],['expr','표정'],['action','동작'],['camFx','카메라'],['light','조명'],['env','장소'],['fx','효과']];
   let poseCountFilter=COUNT_OPTS.some(([v])=>v===lastCodexPoseCount)?lastCodexPoseCount:((typeof getActiveSingle==='function'?getActiveSingle('group-count'):'')||'1:1');
   if(!COUNT_OPTS.some(([v])=>v===poseCountFilter))poseCountFilter='1:1';
   let refineSubFilter=REFINE_SUBS.some(([v])=>v===lastCodexRefineSub)?lastCodexRefineSub:'expr';

   const topBar=node('div',null,'mb401-chips-top');
   const kindRow=node('div',null,'mb401-cats');
   kindRow.setAttribute('role','group');kindRow.setAttribute('aria-label','스튜디오 칩 종류');
   const kindBtns=[];
   for(const [k,l] of [['pose','포즈'],['shot','샷'],['refine','다듬기']]){
    const kb=button(l,()=>{chipKind=k;lastCodexChipKind=k;syncKinds();renderChipList();});
    kb.dataset.kind=k;kb.className='mb401-cat-chip';
    kindBtns.push(kb);kindRow.append(kb);
   }

   const poseCntRow=node('div',null,'mb401-cats');
   poseCntRow.setAttribute('role','group');poseCntRow.setAttribute('aria-label','포즈 인원 필터');
   for(const [cv,cl] of COUNT_OPTS){
    const cb=button(cl,()=>{
     poseCountFilter=cv;lastCodexPoseCount=cv;
     for(const ch of poseCntRow.children)ch.setAttribute('aria-pressed',String(ch.dataset.cnt===poseCountFilter));
     renderChipList();
    });
    cb.dataset.cnt=cv;cb.className='mb401-cat-chip';
    cb.setAttribute('aria-pressed',String(cv===poseCountFilter));
    poseCntRow.append(cb);
   }

   const refSubRow=node('div',null,'mb401-cats');
   refSubRow.setAttribute('role','group');refSubRow.setAttribute('aria-label','다듬기 탭 필터');
   for(const [rk,rl] of REFINE_SUBS){
    const rb=button(rl,()=>{
     refineSubFilter=rk;lastCodexRefineSub=rk;
     for(const ch of refSubRow.children)ch.setAttribute('aria-pressed',String(ch.dataset.rc===refineSubFilter));
     paintActs();
     renderChipList();
    });
    rb.dataset.rc=rk;rb.className='mb401-cat-chip';
    rb.setAttribute('aria-pressed',String(rk===refineSubFilter));
    refSubRow.append(rb);
   }

   const sRow=node('div',null,'mb401-add-row');
   const cinp=node('input',null,'mb401-input');
   cinp.type='search';cinp.value=chipQuery;
   cinp.placeholder='칩 이름 · 초성 · 포함 태그 검색 (예: 로우앵글, 역광, low angle)';
   cinp.setAttribute('aria-label','스튜디오 칩 검색');
   const cClr=button('×',()=>{
    chipQuery='';cinp.value='';syncCClr();renderChipList();cinp.focus();
   });
   cClr.className='mb401-clr-btn';cClr.setAttribute('aria-label','칩 검색어 지우기');
   const syncCClr=()=>{cClr.hidden=!cinp.value;};
   sRow.append(cinp,cClr);
   syncCClr();

   const actRow=node('div',null,'mb408-codex-acts');
   const paintActs=()=>{
    actRow.replaceChildren();
    if(chipKind==='refine'){
     if(refineSubFilter==='light'||refineSubFilter==='env'){
      const gLbl=refineSubFilter==='light'?'조명 가이드':'배경 가이드';
      const g=button(gLbl,()=>openPromptGuideModal(refineSubFilter,anchor,()=>{lastCodexChipKind='refine';lastCodexRefineSub=refineSubFilter;openCodex(anchor,'chips');},()=>openCodex(anchor,'chips')));
      g.className='mb401-btn mb401-primary';actRow.append(g);
     }else{
      const b=button('+ 새 다듬기 칩',()=>openNewChipModal(anchor,{cat:refineSubFilter},null,()=>openCodex(anchor,'chips')));
      b.className='mb401-btn mb401-primary';actRow.append(b);
     }
    }
   };
   const syncKinds=()=>{
    for(const kb of kindBtns)kb.setAttribute('aria-pressed',String(kb.dataset.kind===chipKind));
    poseCntRow.hidden=chipKind!=='pose';
    refSubRow.hidden=chipKind!=='refine';
    paintActs();
   };
   topBar.append(kindRow,poseCntRow,refSubRow,sRow,actRow);
   stage.append(topBar);

   const stat=node('p',null,'mb401-stat');
   stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');
   const list=node('div',null,'mb401-res-list');
   stage.append(stat,list);

   const matchesChipQuery=(title,preview,id)=>{
    const q=chipQuery.trim().toLowerCase();
    if(!q)return true;
    const hay=(String(title||'')+' '+String(preview||'')+' '+String(id||'')).toLowerCase();
    const cho=toChoseong(title||'');
    return q.split(/\s+/).filter(Boolean).every(tk=>{
     if(/^[ㄱ-ㅎ]+$/.test(tk))return cho.includes(tk);
     return hay.includes(tk)||hay.includes(tk.replace(/_/g,' '));
    });
   };

   const makeChipCard=(title,preview,badgeText,onOpen)=>{
    const card=button('',onOpen);
    card.className='mb401-chip-card';
    const top=node('div',null,'mb401-chip-card-top');
    top.append(node('strong',null,null,title));
    if(badgeText)top.append(node('span',null,'mb401-badge',badgeText));
    card.append(top,node('small',null,'mb401-chip-prev',preview||'태그 없음'));
    list.append(card);
   };

   const renderChipList=()=>{
    list.replaceChildren();
    let total=0,shown=0;
    if(chipKind==='pose'){
     const poses=listCustomChips().filter(c=>c?.cat==='pose'&&String(c.count||'1:1')===poseCountFilter);
     total=poses.length;
     for(const p of poses){
      const preview=[p.tags,p.girlTags].filter(Boolean).join(' · ');
      if(!matchesChipQuery(p.name,preview,p.id))continue;
      shown++;
      makeChipCard(p.name,preview,'내 체위',()=>{
       openChipEditor(buildCustomChipSpec(p.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
    }else if(chipKind==='shot'){
     const shots=listCustomChips().filter(c=>c?.cat==='shot');
     total=shots.length;
     for(const sh of shots){
      if(!matchesChipQuery(sh.name,sh.tags,sh.id))continue;
      shown++;
      makeChipCard(sh.name,sh.tags,'내 샷',()=>{
       openChipEditor(buildCustomChipSpec(sh.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
    }else{
     const baseList=(REFINE_TAG_CATALOG[refineSubFilter]||[]).filter(x=>!hidden.refine.includes(x.id));
     const customList=listCustomChips().filter(c=>c&&c.cat===refineSubFilter);
     total=baseList.length+customList.length;
     for(const ch of customList){
      if(!matchesChipQuery(ch.name,ch.tags,ch.id))continue;
      shown++;
      makeChipCard(ch.name,ch.tags,state.activeCustom.has(ch.id)?'적용 중':'내 칩',()=>{
       openChipEditor(buildCustomChipSpec(ch.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
     for(const it of baseList){
      const eff=getEffectiveRefineTag(it.id)||it;
      const lbl=(it.g?('['+it.g+'] '):'')+(eff.label||it.label);
      if(!matchesChipQuery(lbl,eff.tags,it.id))continue;
      shown++;
      const badge=state.activeRefineTags.has(it.id)?'적용 중':(eff.modified?'수정됨':'');
      makeChipCard(lbl,eff.tags,badge,()=>{
       openChipEditor(buildRefineTagSpec(it.id),anchor,null,()=>openCodex(anchor,'chips'));
      });
     }
    }
    stat.textContent='총 '+total.toLocaleString()+'건 중 '+shown.toLocaleString()+'건 표시';
    if(!shown){
     list.append(node('p',null,'mb401-empty',chipKind==='pose'&&!total?'이 인원에 저장된 체위가 없어요. 스튜디오에서 태그를 담아 칩으로 저장할 수 있어요.':'일치하는 칩이 없어요. 다른 검색어나 카테고리를 선택해 보세요.'));
    }
   };

   let cComposing=false,ct=0;
   const scheduleChipSearch=()=>{
    chipQuery=cinp.value;syncCClr();clearTimeout(ct);
    ct=setTimeout(()=>{if(list.isConnected)renderChipList();},50);
   };
   cinp.addEventListener('compositionstart',()=>{cComposing=true;});
   cinp.addEventListener('compositionend',()=>{cComposing=false;scheduleChipSearch();});
   cinp.addEventListener('input',()=>{syncCClr();scheduleChipSearch();});
   syncKinds();
   renderChipList();
  };

  const paint=()=>{
   tBrowse.setAttribute('aria-pressed',String(tab==='browse'));
   tChips.setAttribute('aria-pressed',String(tab==='chips'));
   if(tab==='browse')paintBrowse();
   else paintChips();
  };
  paint();
  ui.show();
 }

  /* v5.0 Step 2-4: Attach zero-result filter reset CTA to #pose-filter-empty */
  const syncPoseFilterEmptyCta=()=>{
   const emptyEl=document.getElementById('pose-filter-empty');
   if(!emptyEl)return;
   const pSearch=document.getElementById('pose-search');
   const pFav=document.getElementById('pose-fav-only');
   const hasFilter=Boolean((pSearch&&pSearch.value.trim())||(pFav&&pFav.getAttribute('aria-pressed')==='true'));
   if(emptyEl.classList.contains('hidden')||!hasFilter){
    emptyEl.querySelector('.mb500-empty-wrap')?.remove();
    return;
   }
   if(!emptyEl.querySelector('.mb500-empty-wrap')){
    appendFilterResetCta(emptyEl,'필터·검색 모두 해제',()=>{
     if(pSearch&&pSearch.value){pSearch.value='';pSearch.dispatchEvent(new Event('input',{bubbles:true}));}
     if(pFav&&pFav.getAttribute('aria-pressed')==='true')pFav.click();
     queueMicrotask(()=>window.rdRefreshCanvasQuickSheet?.());
    });
   }
  };
  const poseEmptyNode=document.getElementById('pose-filter-empty');
  if(poseEmptyNode&&typeof MutationObserver==='function'){
   new MutationObserver(()=>syncPoseFilterEmptyCta()).observe(poseEmptyNode,{attributes:true,attributeFilter:['class'],childList:true});
   syncPoseFilterEmptyCta();
  }

  let tabChipSeq=0;
  const TAB_SEARCH_META={
   pose:{
    label:'체위',
    placeholder:'체위 검색',
    quick:[['sex','성행위'],['vaginal','질내 결합'],['anal','애널'],['double penetration','이중 삽입'],['missionary','정상위'],['doggystyle','후배위'],['cowgirl position','기승위'],['standing sex','입위'],['fellatio','펠라치오'],['sitting on face','안면기승'],['mating press','교배 프레스'],['spitroast','스핏로스트']],
    cats:['pose'],subs:['interaction','combat']
   },
   shot:{
    label:'샷',
    placeholder:'카메라 · 구도 검색',
    quick:[['cowboy shot','반신 샷'],['upper body','상반신'],['full body','전신'],['close-up','클로즈업'],['wide shot','와이드 샷'],['straight-on','정면'],['from side','측면'],['from behind','후방'],['from above','부감 (위에서)'],['from below','로우앵글'],['pov','1인칭 POV'],['dutch angle','기울임 구도']],
    cats:['pose','other'],subs:['camera','layout']
   },
   cloth:{
    label:'의상',
    placeholder:'의상 · 속옷 검색',
    quick:[['school uniform','교복'],['lingerie','란제리'],['thighhighs','니삭스'],['kimono','기모노'],['apron','앞치마'],['swimsuit','수영복']],
    cats:['clothing'],subs:[]
   },
   expr:{
    label:'표정',
    placeholder:'표정 · 시선 검색',
    quick:[['blush','홍조'],['ahegao','아헤가오'],['half-closed eyes','반쯤 감은 눈'],['tears','눈물'],['open mouth','벌린 입'],['looking at viewer','정면 시선'],['looking back','뒤돌아봄'],['flustered','당황'],['smile','미소'],['biting own lip','입술 깨물기']],
    cats:['pose','appearance'],subs:['expression','eyes']
   },
   undress:{
    label:'탈의·노출',placeholder:'탈의·노출 검색',cats:['clothing'],subs:[],
    quick:[['nude','알몸'],['completely nude','완전 나체'],['topless','상의 탈의'],['bottomless','하의 탈의'],['skirt lift','치마 들침'],['clothes lift','옷 올림'],['panty pull','팬티 내림'],['panties aside','팬티 젖힘'],['partially undressed','반탈의'],['open clothes','열린 옷'],['torn clothes','찢어진 옷'],['no panties','노팬티']]
   },
   action:{
    label:'동작·자세',placeholder:'동작·자세 검색',cats:['pose'],subs:[],
    quick:[['arms up','양팔 들기'],['hands up','두 손 들기'],['arms behind back','뒷짐·결박'],['sheet grab','시트 움켜쥠'],['covering breasts','가슴 가리기'],['spread legs','다리 벌림'],['legs up','다리 들기'],['leg lock','다리 감싸기'],['all fours','네발 자세'],['kneeling','무릎 꿇기'],['squatting','쪼그려 앉기'],['arched back','허리 아치']]
   },
   uc:{
    label:'제외(UC)',placeholder:'제외할 태그 검색',cats:['other'],subs:[],
    quick:[['censored','검열'],['mosaic censoring','모자이크'],['bar censor','검은 막대'],['watermark','워터마크'],['speech bubble','말풍선'],['lowres','저해상도'],['bad anatomy','인체 오류'],['bad hands','손 오류'],['simple background','단순 배경'],['monochrome','흑백'],['comic','만화'],['blurry','흐림']]
   },
   fx:{
    label:'체액·효과',
    placeholder:'체액 · 효과 검색',
    quick:[['sweat','땀'],['cum','정액'],['pussy juice','애액'],['saliva','타액 · 침'],['heavy breathing','거친 숨'],['steam','수증기 · 김'],['wet','젖음'],['motion lines','모션 라인'],['depth of field','피사계 심도'],['lens flare','렌즈 플레어']],
    cats:['pose','appearance'],subs:['physiological','kinetic','anatomy']
   },
   env:{
    label:'배경·소품',
    placeholder:'장소 · 배경 검색',
    quick:[['bedroom','침실'],['on bed','침대 위'],['hotel room','호텔 룸'],['bathroom','욕실'],['classroom','교실'],['onsen','온천'],['couch','소파'],['desk','책상'],['window','창문'],['mirror','거울']],
    cats:['scenery','equipment','creature'],subs:['setting','props','handheld','weapon','animal']
   },
   light:{
    label:'조명·분위기',
    placeholder:'조명 · 분위기 검색',
    quick:[['backlighting','역광'],['shadow','그림자'],['sunlight','햇빛'],['sunset','노을 · 석양'],['night','밤'],['dim lighting','어두운 조명'],['moonlight','달빛'],['rain','비'],['glowing','빛남'],['scenery','풍경·배경']],
    cats:['scenery','nai_v5'],subs:['atmosphere','shading','style','complexity']
   },
   cloth_all:{
    label:'의상·노출',
    placeholder:'의상 · 속옷 · 탈의 검색',
    quick:[['school uniform','교복'],['lingerie','란제리'],['thighhighs','니삭스'],['swimsuit','수영복'],['nude','알몸'],['topless','상의 탈의'],['skirt lift','치마 들침'],['open clothes','열린 옷']],
    cats:['clothing'],subs:[]
   },
   all:{
    label:'전체 검색',
    placeholder:'4.1만 전체 도감 검색',
    quick:[['highres','고해상도'],['absurdres','초고해상도'],['scenery','풍경·배경'],['solo','단독'],['1girl','여캐 1명'],['hetero','남녀 결합'],['yuri','백합'],['tentacles','촉수']],
    cats:[],subs:[]
   }
  };
  const personTabs=['cloth','undress','cloth_all','pose','expr','action','fx'];
  let sharedTargetId='';
  const targetIds=new Map();
  function targetSlot(tab){
   if(!personTabs.includes(tab)||castSlots.length<2)return null;
   const chosen=targetIds.has(tab)?targetIds.get(tab):sharedTargetId;
   if(chosen==='__all__')return null;
   return castSlots.find(s=>s.id===chosen)||castSlots[0]||null;
  }
  function resolveCanonicalTabId(tabId,tagStr){
   if(tabId==='uc')return 'uc';
   const rec=smartByTag.get(mb560Query.fold(tagStr))||smartByTag.get(dispTag(tagStr).toLowerCase());
   if(rec&&rec.vtab&&TAB_TAG_IDS.includes(rec.vtab)&&rec.vtab!=='all'&&rec.vtab!=='uc')return rec.vtab;
   if(tabId==='cloth_all')return 'cloth';
   return TAB_TAG_IDS.includes(tabId)?tabId:'all';
  }
  function getRawTabArr(tid,forceMain=false){
   if(!TAB_TAG_IDS.includes(tid))return [];
   if(forceMain)return Array.isArray(state.tabTags?.[tid])?state.tabTags[tid]:(state.tabTags[tid]=[]);
   const slot=targetSlot(tid);
   if(slot)return (slot.targets??={})[tid]??=[];
   return Array.isArray(state.tabTags?.[tid])?state.tabTags[tid]:(state.tabTags[tid]=[]);
  }
  function getTabTags(tabId){
   if(tabId==='cloth_all'){
    const seen=new Set(),out=[];
    for(const tid of ['cloth','undress']){
     for(const item of getRawTabArr(tid)){
      const nk=normKey(item.tag);
      if(!seen.has(nk)){seen.add(nk);out.push(item);}
     }
    }
    return out;
   }
   const slot=targetSlot(tabId);
   if(slot)return (slot.targets??={})[tabId]??=[];

   return Array.isArray(state.tabTags?.[tabId])?state.tabTags[tabId]:[];
  }
  function findScopeConflict(tagStr,scopeSlot){
   const fk=mb560Query.fold(dispTag(tagStr));
   const opps=proConflicts.get(fk);
   if(!opps||!opps.length)return '';
   const activeSet=new Set();
   if(scopeSlot){
    for(const x of scopeSlot.tags||[]){if(!x.disabled)activeSet.add(mb560Query.fold(dispTag(x.tag)));}
   }
   for(const tid of TAB_TAG_IDS){
    if(tid==='uc')continue;
    const list=scopeSlot?(scopeSlot.targets?.[tid]||[]):(state.tabTags?.[tid]||[]);
    for(const x of list){if(!x.disabled)activeSet.add(mb560Query.fold(dispTag(x.tag)));}
   }
   for(const opp of opps){if(activeSet.has(opp))return opp;}
   return '';
  }
  function toggleTabTag(tabId,tagStr,weight=1,forceMain=false,defer=false){
   if(tabId!=='cloth_all'&&!TAB_TAG_IDS.includes(tabId))return false;
   const raw=String(tagStr||'').trim();
   const t=smartByTag.get(dispTag(raw).toLowerCase())?.nai||raw;if(!t)return false;
   if(tabId==='uc'&&normKey(t)==='uncensored')return false;
   const dstTab=resolveCanonicalTabId(tabId,t);
   const checkTabs=new Set([dstTab]);
   if(TAB_TAG_IDS.includes(tabId))checkTabs.add(tabId);
   if(tabId==='cloth'||tabId==='undress'||tabId==='cloth_all'||dstTab==='cloth'||dstTab==='undress'){
    checkTabs.add('cloth');checkTabs.add('undress');
   }
   let removed=false;
   for(const cid of checkTabs){
    const a=getRawTabArr(cid,forceMain);
    const i=a.findIndex(x=>normKey(x.tag)===normKey(t)||normKey(x.tag)===normKey(raw));
    if(i>=0){a.splice(i,1);removed=true;}
    if(forceMain||!targetSlot(cid))state.tabTags[cid]=a;
   }
   if(!removed){
    const scopeSlot=forceMain?null:targetSlot(dstTab);
    const conflictOpp=dstTab!=='uc'?findScopeConflict(t,scopeSlot):'';
    const arr=getRawTabArr(dstTab,forceMain);
    arr.push({tag:t,weight:Number.isFinite(Number(weight))?Number(weight):1});
    rememberTag(t);
    if(forceMain||!targetSlot(dstTab))state.tabTags[dstTab]=arr;
    if(conflictOpp){
     const koNew=getKoForTag(t)||t,koOpp=getKoForTag(conflictOpp)||conflictOpp;
     window.rdToast?.('충돌 주의: '+koNew+' ↔ '+koOpp,'warn');
    }else if(dstTab!==tabId&&tabId!=='cloth_all'&&tabId!=='all'&&TAB_SEARCH_META[dstTab]){
     window.rdToast?.(TAB_SEARCH_META[dstTab].label+' 분류로 자동 저장했어요','ok');
    }
   }
   if(!defer){saveTabTags();window.generate?.();}
   return !removed;
  }
  function setTabTagWeight(tabId,tagStr,nextWeight){
   if(tabId!=='cloth_all'&&!TAB_TAG_IDS.includes(tabId))return;
   const k=normKey(tagStr);
   const searchTabs=tabId==='cloth_all'?['cloth','undress']:[tabId,resolveCanonicalTabId(tabId,tagStr)];
   let item=null;
   for(const tid of new Set(searchTabs)){
    const arr=getRawTabArr(tid);
    item=arr.find(x=>normKey(x.tag)===k);
    if(item)break;
   }
   if(!item)return;
   item.weight=Math.max(-3,Math.min(3,Math.round(Number(nextWeight)*20)/20));
   saveTabTags();
   window.generate?.();
  }
  function clearTabTags(tabId){
   let changed=false;
   if(tabId==='cloth_all'){
    for(const tid of ['cloth','undress']){
     const a=getRawTabArr(tid);if(a.length){a.length=0;changed=true;}
    }
   }else if(tabId&&TAB_TAG_IDS.includes(tabId)){
    const a=getTabTags(tabId);if(a.length){a.length=0;changed=true;}
   }else{
    for(const slot of castSlots)if(slot.targets){slot.targets={};changed=true;}
    for(const k of TAB_TAG_IDS){
     if(state.tabTags[k]?.length){state.tabTags[k]=[];changed=true;}
    }
   }
   if(changed){saveTabTags();window.generate?.();}
   window.rdMb401Codex?.syncGlobalSearch?.();
  }
  function saveTabTagsAsChip(tabId,rawName,countVal){
   if(!TAB_TAG_IDS.includes(tabId))return null;
   const items=getTabTags(tabId);
   if(!items.length)return null;
   const tags=serializeWeightedTags(items);
   const slot=targetSlot(tabId);
   const tagStr=slot?tags:stripSlotRoles(tags);
   if(!tagStr)return null;
   const name=String(rawName||'').trim().slice(0,28)||(items[0].tag.slice(0,20)+' 프리셋');
   const list=listCustomChips();
   tabChipSeq+=1;
   const id='c_'+Date.now().toString(36)+'_'+tabChipSeq;
   const cat=tabId==='pose'&&slot?(slot.role==='partner'?'cast_partner':'cast_female'):tabId;
   const chip={id,cat,name,tags:tagStr,neg:'',createdAt:Date.now()};
   if(cat!==tabId)chip.sourceTab=tabId;
   if(slot&&tagStr!==stripSlotRoles(tagStr))chip.slotRoles=true;
   if(tabId==='pose'&&!slot){
    const cnt=(countVal&&countVal!=='2:0'&&countVal!=='2:1')?countVal:((typeof getActiveSingle==='function'?getActiveSingle('group-count'):'')||'1:1');
    const floorBase=cnt==='1:1'?'hetero':cnt==='1:2'?'hetero, threesome, group sex':/^1:[3-5]$/.test(cnt)?'hetero, group sex':cnt==='tentacles'?'tentacles':'';
    const fullMain=floorBase?[floorBase,tagStr].join(', '):tagStr;
    chip.count=cnt;
    chip.tags=window.rdSceneEngine?.dedupeNaiAst?window.rdSceneEngine.dedupeNaiAst(fullMain):fullMain;
    const mNum=/^1:(\d+)$/.test(cnt)?Math.min(5,Math.max(1,parseInt(cnt.split(':')[1],10))):0;
    chip.maleTags=mNum>0?Array.from({length:mNum},()=>'1boy'):[];
   }
   list.push(chip);
   if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,list)){window.rdToast?.('프리셋을 저장하지 못했어요','warn');return null;}
   rememberPresetTags(tagStr);
   items.length=0;
   saveTabTags();
   if(slot){
    toggleCastSlotPreset(castSlots.indexOf(slot),id);
   }else if(tabId==='pose'){
    updateOptionsByCount(id);
    updateAllDynamicFilters();
    window.generate?.();
   }else if(tabId==='shot'){
    renderShots(id);
    updateAllDynamicFilters();
    window.generate?.();
   }else{
    state.activeCustom.add(id);
    saveActiveCustom();
    window.generate?.();
   }
   window.rdToast?.('내 프리셋으로 저장했어요: '+name,'ok');
   return chip;
  }
  const tabSearchQueries={pose:'',shot:'',cloth:'',expr:'',action:'',undress:'',uc:'',char:'',fx:'',env:'',light:'',all:''};
  const KO_CHO_LIST=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  function toKoChosung(str){
   let out='';
   for(const ch of String(str||'')){
    const code=ch.charCodeAt(0);
    if(code>=0xAC00&&code<=0xD7A3)out+=KO_CHO_LIST[Math.floor((code-0xAC00)/588)];
    else if(code>=0x3131&&code<=0x314E)out+=ch;
   }
   return out;
  }
  const KO_JUNG_LIST=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const KO_JONG_LIST=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  function toCompatJamo(str){
   let out='';
   for(const c of String(str||'')){
    const n=c.charCodeAt(0);
    if(n>=0xac00&&n<=0xd7a3){
     const d=n-0xac00;
     out+=KO_CHO_LIST[Math.floor(d/588)]+KO_JUNG_LIST[Math.floor(d/28)%21]+KO_JONG_LIST[d%28];
    }else{
     out+=(KO_CHO_LIST[n-0x1100]||KO_JUNG_LIST[n-0x1161]||KO_JONG_LIST[n-0x11a7]||c);
    }
   }
   return out;
  }
  const IS_CHO_ONLY_RE=/^[ㄱ-ㅎ\s]+$/;
  const KO_SYNONYM_MAP = {
   '도기':['doggystyle','standing doggystyle'],'도기스타일':['doggystyle','standing doggystyle'],
   '카우걸':['cowgirl position'],'미셔너리':['missionary'],'핸드잡':['handjob'],
   '페니스':['penis'],'자지':['penis'],'보지':['pussy'],'클리':['clitoris'],'클리토리스':['clitoris'],
   '유두':['nipples'],'젖꼭지':['nipples'],'사정':['ejaculation','cum'],'트윈테일':['twintails'],'포니테일':['ponytail'],
  // 1) 체위 · 성행위
  '섹스':['sex','vaginal'], '성행위':['sex','vaginal'], '삽입':['vaginal','penetration','penis in pussy'],
  '질내':['vaginal','penis in pussy'], '질내삽입':['vaginal','penis in pussy'], '질내결합':['vaginal','penis in pussy'],
  '애널':['anal','penis in ass'], '항문':['anal','penis in ass'], '이중삽입':['double penetration'], '양면삽입':['spitroast'],
  '정상위':['missionary'], '후배위':['doggystyle','sex from behind'], '뒤치기':['doggystyle','sex from behind'],
  '뒷치기':['doggystyle','sex from behind'], '기승위':['cowgirl position'], '역기승위':['reverse cowgirl position'],
  '입위':['standing sex'], '서서':['standing sex','standing'], '벽치기':['against wall','standing sex'],
  '프레스':['mating press'], '교배프레스':['mating press'], '측위':['spooning'], '엎드려':['prone bone','on stomach'],
  '대면좌위':['girl on top','sitting on lap'], '연꽃':['lotus position'],
  '펠라':['fellatio'], '펠라치오':['fellatio'], '구강':['fellatio','oral'], '립서비스':['fellatio'], '딥스로트':['deepthroat','irrumatio'],
  '안면기승':['sitting on face'], '얼굴앉기':['sitting on face'], '커닐':['cunnilingus'], '쿤닐':['cunnilingus'],
  '파이즈리':['paizuri'], '가슴치기':['paizuri'], '수음':['handjob'], '손장난':['handjob'], '풋잡':['footjob'],
  '핑거링':['fingering'], '자위':['masturbation'], '난교':['group sex','gangbang'], '쓰리섬':['threesome','mmf threesome'],
  '촉수':['tentacles','tentacle sex'], '촉수플':['tentacle sex','tentacles'], '결박':['bound','shibari','bondage'],
  '본디지':['bondage','shibari'], '구속':['bound','restraint','bondage'], '스팽킹':['spanking'],
  '키스':['kiss','french kiss'], '딥키스':['french kiss','kiss'], '백허그':['hug from behind'], '뒤에서안기':['hug from behind'], '포옹':['hug'],
  '애무':['groping','fondling'], '가슴만지기':["grabbing another's breast"], '사후':['after sex','afterglow'],
  '질싸':['cum in pussy'], '콘돔':['condom'], '딜도':['dildo'], '바이브':['vibrator'], '분수':['female ejaculation'],

  // 2) 샷 · 카메라 · 구도
  '반신':['cowboy shot','upper body'], '카우보이':['cowboy shot'], '상반신':['upper body','cowboy shot'],
  '하반신':['lower body'], '전신':['full body'], '풀샷':['full body'], '얼굴':['portrait','close-up','face'],
  '클로즈업':['close-up'], '초근접':['extreme close-up','close-up'], '와이드':['wide shot'], '원경':['wide shot'],
  '1인칭':['pov','pov hands'], '시점':['pov'], '정면':['straight-on','from front'],
  '측면':['from side','profile'], '옆에서':['from side'], '옆모습':['from side','profile'], '옆얼굴':['profile'],
  '후방':['from behind'], '뒤에서':['from behind'], '뒷모습':['from behind'],
  '부감':['from above','high angle'], '위에서':['from above','high angle'], '하이앵글':['from above','high angle'],
  '로우앵글':['from below','low angle'], '아래서':['from below','low angle'], '아래에서':['from below','low angle'],
  '기울임':['dutch angle'], '더치앵글':['dutch angle'], '아웃포커싱':['depth of field','blurry background'],
  '보케':['bokeh','depth of field'], '어안':['fisheye'],

  // 3) 의상 · 속옷 · 소품
  '교복':['school uniform','serafuku'], '세라복':['serafuku'], '메이드':['maid','maid headdress'],
  '바니걸':['playboy bunny','bunny girl'], '수영복':['swimsuit','bikini'], '비키니':['bikini'],
  '스쿠미즈':['school swimsuit'], '레오타드':['leotard'], '기모노':['kimono','japanese clothes'],
  '유카타':['yukata'], '치파오':['china dress'], '드레스':['dress'], '원피스':['dress'],
  '치마':['skirt','pleated skirt','miniskirt'], '셔츠':['shirt','white shirt'], '반바지':['shorts'],
  '정장':['suit','business suit'], '오피스':['office lady','pencil skirt'], '간호사':['nurse'],
  '수녀':['nun'], '무녀':['miko'], '앞치마':['apron'], '갑옷':['armor'],
  '속옷':['underwear','lingerie','panties','bra'], '란제리':['lingerie'], '팬티':['panties'], '브라':['bra'],
  '스타킹':['pantyhose','thighhighs','stockings'], '검스':['black pantyhose','black thighhighs'], '흰스':['white pantyhose','white thighhighs'],
  '니삭스':['thighhighs','kneehighs'], '망사':['fishnets','fishnet pantyhose'], '가터':['garter straps','garter belt'],
  '초커':['choker'], '안경':['glasses'], '선글라스':['sunglasses'], '안대':['eyepatch','blindfold'], '마스크':['mouth mask','mask'],

  // 4) 탈의 · 노출
  '알몸':['nude','completely nude'], '전라':['completely nude','nude'], '누드':['nude'],
  '상탈':['topless'], '상의탈의':['topless'], '하탈':['bottomless'], '하의탈의':['bottomless'],
  '반탈의':['partially undressed','clothes pull'], '탈의':['undressing','partially undressed'],
  '치마들침':['skirt lift'], '옷올림':['clothes lift','shirt lift'], '팬티젖힘':['panties aside'],
  '팬티내림':['panty pull','panties down'], '노브라':['no bra'], '노팬티':['no panties'],
  '찢어진옷':['torn clothes'], '시스루':['see-through clothes','see-through'], '젖은옷':['wet clothes'],
  '흐트러짐':['disheveled','messy hair'], '유두노출':['nipples','nipple slip'], '가슴골':['cleavage'],
  '옆가슴':['sideboob'], '밑가슴':['underboob'], '유륜':['areolae'], '음모':['pubic hair'], '살눌림':['skindentation'],

  // 5) 표정 · 시선 · 입
  '홍조':['blush'], '부끄':['blush','embarrassed'], '당황':['flustered','embarrassed'],
  '아헤가오':['ahegao'], '떡실신':['ahegao','mind break','rolling eyes'], '절정':['orgasm','ahegao'],
  '눈물':['tears','crying'], '울음':['crying','tears'], '미소':['smile'], '웃음':['smile','grin'],
  '무표정':['expressionless'], '경멸':['disgust','looking down at viewer'], '혐오':['disgust'],
  '반감은눈':['half-closed eyes'], '감은눈':['closed eyes'], '윙크':['one eye closed'],
  '하트눈':['heart-shaped pupils'], '풀린눈':['empty eyes','rolling eyes'],
  '혀내밀기':['tongue out'], '벌린입':['open mouth'], '입술깨물기':['biting own lip'],
  '시선':['looking at viewer','looking back'], '뒤돌아보기':['looking back'], '정면시선':['looking at viewer'],

  // 6) 동작 · 자세 · 팔다리
  '다리벌림':['spread legs'], 'm자':['m legs','spread legs'], '네발':['all fours'],
  '무릎꿇기':['kneeling'], '쪼그려':['squatting'], '눕기':['lying','on back'], '앉기':['sitting'],
  '허리아치':['arched back'], '숙이기':['leaning forward','bent over'],
  '양팔들기':['arms up','hands up'], '뒷짐':['arms behind back'], '팔짱':['crossed arms'],
  '시트잡기':['sheet grab'], '가슴가리기':['covering breasts'], '브이':['peace sign','v'], '깍지':['interlocked fingers'],

  // 7) 캐릭터 특성 · 종족 · 상대
  '후타':['futanari'], '후타나리':['futanari'], '백합':['yuri'], '거유':['large breasts','huge breasts'],
  '폭유':['huge breasts','gigantic breasts'], '빈유':['small breasts','flat chest'],
  '가슴':['breasts','large breasts'], '엉덩이':['ass'], '허벅지':['thighs'], '발':['feet','barefoot'],
  '임신':['pregnant'], '고양이귀':['cat ears','cat girl'], '여우귀':['fox ears','fox girl'],
  '엘프':['elf','pointy ears'], '악마':['demon girl','demon horns'], '헤일로':['halo'],
  '오크':['orc'], '고블린':['goblin'], '근육남':['muscular male'], '아저씨':['old man','ugly bastard'],
  '거구':['giant','size difference'], '몬스터':['monster'], '슬라임':['slime (substance)'], '수인':['furry','furry male'],
  '얼굴가림':['faceless male'], '금발':['blonde hair'], '은발':['grey hair','white hair'], '흑발':['black hair'],

  // 8) 체액 · 효과 · 배경 · 조명 · UC
  '땀':['sweat'], '정액':['cum'], '질내사정':['cum in pussy'], '얼굴사정':['facial','cum on face'],
  '애액':['pussy juice'], '침':['saliva','drooling'], '타액':['saliva','saliva trail'], '김':['steam'],
  '침대':['on bed','bed','bedroom'], '침실':['bedroom'], '호텔':['hotel room','love hotel'],
  '욕실':['bathroom'], '화장실':['bathroom','toilet'], '교실':['classroom'], '온천':['onsen'],
  '소파':['couch'], '책상':['desk'], '거울':['mirror'], '창문':['window'],
  '역광':['backlighting'], '노을':['sunset'], '석양':['sunset'], '밤':['night'], '달빛':['moonlight'],
  '비':['rain','wet'], '어두운조명':['dim lighting','dark'], '그림자':['shadow'],
  '투명배경':['transparent background'], '단색배경':['simple background','white background'],
  '모자이크':['mosaic censoring','censored'], '검열':['censored','bar censor'], '워터마크':['watermark']
  };
  const HARD_JUNK=/(?:^|_)(?:commentary|translation_request|translated|check_translation|partially_translated|bad_(?:id|pixiv_id|twitter_id|link|source)|source_request|non-web_source|commission|variant_set|image_sample|md5_mismatch|revision|rescan|upscaled|check_commentary|missing_commentary|untranslatable_commentary|photoshop_\(medium\)|clip_studio_paint|ibispaint|procreate|paid_reward|patreon_reward|fanbox_reward|gumroad_reward|skeb_commission|username|twitter_logo|weibo_logo|patreon_logo|web_address|credits|credits_page|creator_connection|artist_self-reference|check_character|tagme|third-party_edit|artist_request|copyright_request|absurd_filesize)(?:$|_)/;
  const VIRTUAL_RULES=[
   ['uc',/^(?:censored|bar_censor|mosaic_censoring|convenient_censoring|watermark|signature|artist_name|artist_logo|character_signature|dated|multiple_views|lowres|worst_quality|bad_quality|bad_anatomy|bad_hands|extra_digits|fewer_digits|extra_limbs|jpeg_artifacts|scan_artifacts)$/],
   ['shot',/^(?:full_body|upper_body|lower_body|cowboy_shot|close-up|portrait|wide_shot|medium_shot|dutch_angle|from_(?:front|side|behind|above|below)|pov(?:_.*)?|.*_out_of_frame|cropped_.*|.*_focus|tachi-e|profile|straight-on|depth_of_field|blurry_background|fisheye)$/],
   ['pose',/(?:^|_)(?:sex|vaginal|anal|oral|fellatio|cunnilingus|paizuri|handjob|footjob|fingering|fisting|spitroast|cowgirl|missionary|doggystyle|facesitting|penetration|threesome|foursome|gangbang|group_sex|irrumatio|frottage|grinding|masturbation|bondage|shibari|bound(?:_.*)?|restraint|tentacle_sex|after_sex|69|mating_press|piledriver|spooning|prone_bone|straddling)(?:$|_)/],
   ['action',/(?:^|_)(?:grab|grabbing|groping|touching|choking|strangling|spanking|slapping|hitting|kissing|kiss|hug|hugging|embrace|holding_hands|hand_on|hair_pull|pulling_another's)(?:_|$)/],
   ['undress',/(?:^|_)(?:nude|naked|topless|bottomless|undress(?:ed|ing)?|clothes_lift|skirt_lift|dress_lift|shirt_lift|panty_pull|pants_pull|shorts_pull|bra_pull|bra_lift|panties_aside|panties_down|open_clothes|open_shirt|open_jacket|unbuttoned|disheveled|torn_clothes|ripped_.*|no_bra|no_panties|underwear_only|areola_slip|nipple_slip|wardrobe_malfunction|crotchless|exposed_.*|bare_shoulders|off_shoulder|see-through)(?:$|_)/],
   ['expr',/^(?:looking_(?:at_viewer|at_another|back|down|up|away|to_the_side|ahead)|eye_contact|averting_eyes|ahegao|upper_teeth_only|lower_teeth_only|biting_own_lip|heavy_breathing)$/],
   ['action',/^(?:hands_up|hands_behind_back|arm_up|arms_up|arms_behind_back|head_rest|leg_lock|grabbing_own_.*|grabbing_sheets|holding_(?!hands$).*|reaching_.*|hugging_object)$/],
   ['fx',/^(?:blurry|blurry_foreground|motion_blur|motion_lines|speed_lines|chromatic_aberration|lens_flare|bokeh|wet|wet_clothes|wet_skin|steam|sweat|cum(?:_.*)?|pussy_juice(?:_.*)?|saliva(?:_.*)?|drooling|stomach_bulge|body_blush|hickey|bite_mark)$/],
   ['cloth',/^(?:kimono|apron|armor|maid|fur_trim|buttons|detached_collar|dougi|school_uniform|lingerie|swimsuit|bikini)$/],
   ['char',/^(?:halo|futanari|horse_girl|cat_girl|fox_girl|demon_girl|yuri|makeup|piercing|tattoo|.*_ears|.*_tail|.*_horns|.*_wings|erune|viera|zora|squirrel_girl)$/],
   ['env',/^(?:transparent_background|on_bed|on_couch|on_floor|on_table|on_chair|on_grass|on_bench|in_bed|in_water|in_pool|in_bathtub)$/],['light',/^(?:highres|absurdres|official_art)$/]
  ];
  const SUB_TAB={atmosphere:'light',style:'light',complexity:'light',era:'light',shading:'light',
   interaction:'action',camera:'shot',expression:'expr',eyes:'expr',gesture:'action',posture:'action',
   kinetic:'action',combat:'action',physiological:'fx',layout:'uc',unclassified:'other',
   anatomy:'char',hair:'char',demographics:'char',animal:'char',appearance:'char'};
  function classifyTag(k,cat,sub){
   if(k==='uncensored')return {vtab:'other',isJunk:false};
   const hit=VIRTUAL_RULES.find(([,re])=>re.test(k))?.[0];
   const hard=HARD_JUNK.test(k)||cat==='other'&&(sub==='copyright'||sub==='character'&&/^(?:character_name|borrowed_character|name_connection|historical_name_connection|object_namesake|character_request)$/.test(k));
   const base=cat==='clothing'?'cloth':k==='fur_dataset'?'char':SUB_TAB[sub]||'env';
   const vtab=hit||(cat==='other'&&!SUB_TAB[sub]?'other':base);
   const isJunk=hard?!['uc','env','light','char','cloth'].includes(hit):!hit&&cat==='other'&&['meta','character','artist','copyright'].includes(sub);
   return {vtab,isJunk};
  }
  let smartByTag=new Map();
  const ensureSmartIndex=()=>state.loaded?state.idx:[];
  const recentKey='mb_search_recent_v1';
  let recent=[];
  try{const a=JSON.parse(localStorage.getItem(recentKey));if(Array.isArray(a))recent=a.filter(v=>typeof v==='string'&&v.trim()).slice(0,50);}catch(_){}
  function rememberTag(tag){
   const key=dispTag(tag).toLowerCase();
   learnTag(key);
   recent=[key,...recent.filter(t=>t!==key)].slice(0,50);
   try{localStorage.setItem(recentKey,JSON.stringify(recent));}catch(_){}
  }
  const EXTRA_W2_KO_SYN={
   '수영복':['swimsuit','bikini','school swimsuit','one-piece swimsuit'],
   '비키니':['bikini','string bikini','side-tie bikini bottom'],
   '교복':['school uniform','serafuku','sailor collar','blazer'],
   '메이드':['maid','maid headdress','maid apron'],
   '안경':['glasses','round eyewear','semi-rimless eyewear'],
   '트윈테일':['twintails','low twintails'],
   '포니테일':['ponytail','high ponytail','side ponytail'],
   '침대':['bed','on bed','pillow','bed sheet'],
   '해변':['beach','ocean','sand','wave'],
   '바다':['ocean','beach','water','horizon'],
   '카페':['cafe','coffee','cup'],
   '잠옷':['pajamas','nightgown','negligee'],
   '스타킹':['thighhighs','pantyhose','stockings'],
   '가터벨트':['garter belt','garter straps'],
   '고양이귀':['cat ears','animal ears','cat girl'],
   '여우귀':['fox ears','animal ears','fox girl'],
   '천사':['angel','angel wings','halo'],
   '악마':['demon','demon horns','demon wings','demon tail'],
   '클로즈업':['close-up','portrait','face focus'],
   '전신':['full body','standing'],
   '반신':['upper body','cowboy shot'],
   '로우앵글':['from below','low angle'],
   '하이앵글':['from above','high angle'],
   '뒤태':['from behind','looking back','back'],
   '옆모습':['from side','profile'],
   '땀':['sweat','sweatdrop','wet skin'],
   '네온':['neon lights','cyberpunk','glowing'],
   '옥상':['rooftop','fence','sky'],
   '도서관':['library','bookshelf','book'],
   '신사':['shrine','torii']
  };
  const VERIFIED_SEARCH_ALIASES=(typeof mb5101SearchAliases!=='undefined'&&mb5101SearchAliases)?mb5101SearchAliases:{};
  const UNIFIED_KO_SYN={__proto__:null};
  const mergeSynMap=(src,front=false)=>{
   for(const [k,vals] of Object.entries(src||{})){
    const nk=String(k||'').trim().toLowerCase();
    if(!nk)continue;
    const normVals=(Array.isArray(vals)?vals:[vals]).map(v=>String(v||'').trim().toLowerCase().replace(/_/g,' ')).filter(Boolean);
    if(!UNIFIED_KO_SYN[nk])UNIFIED_KO_SYN[nk]=[];
    if(front){
     for(let i=normVals.length-1;i>=0;i--){
      const v=normVals[i];
      const idx=UNIFIED_KO_SYN[nk].indexOf(v);
      if(idx>=0)UNIFIED_KO_SYN[nk].splice(idx,1);
      UNIFIED_KO_SYN[nk].unshift(v);
     }
    }else{
     for(const v of normVals)if(!UNIFIED_KO_SYN[nk].includes(v))UNIFIED_KO_SYN[nk].push(v);
    }
   }
  };
  mergeSynMap(VERIFIED_SEARCH_ALIASES,true);
  mergeSynMap(KO_SYNONYM_MAP);
  mergeSynMap(KO_SYNONYMS);
  mergeSynMap(PHRASE_SYNONYMS);
  mergeSynMap(EXTRA_W2_KO_SYN);
  mergeSynMap(VERIFIED_SEARCH_ALIASES,true);
  const choTargets=new Map();
  const addChoEntries=(obj,front=false)=>{
   for(const [key,tags] of Object.entries(obj||{})){
    const c=IS_CHO_ONLY_RE.test(key)?key:toKoChosung(key);
    if(c.length>=2){
     const prev=choTargets.get(c)||[];
     const list=Array.isArray(tags)?tags:[tags];
     if(front){
      for(let i=list.length-1;i>=0;i--){
       const t=list[i],idx=prev.indexOf(t);
       if(idx>=0)prev.splice(idx,1);
       prev.unshift(t);
      }
     }else{
      for(const t of list)if(!prev.includes(t))prev.push(t);
     }
     choTargets.set(c,prev);
    }
   }
  };
  addChoEntries(UNIFIED_KO_SYN,false);
  addChoEntries(VERIFIED_SEARCH_ALIASES,true);

  function editDistLe2(a,b){
   const la=a.length,lb=b.length;
   if(Math.abs(la-lb)>2)return 3;
   let prev=new Array(lb+1);
   let cur=new Array(lb+1);
   let pprev=new Array(lb+1);
   for(let j=0;j<=lb;j++)prev[j]=j;
   for(let i=1;i<=la;i++){
    cur[0]=i;
    let rowMin=i;
    for(let j=1;j<=lb;j++){
     const cost=a[i-1]===b[j-1]?0:1;
     let v=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+cost);
     if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]){
      v=Math.min(v,pprev[j-2]+1);
     }
     cur[j]=v;
     if(v<rowMin)rowMin=v;
    }
    if(rowMin>2)return 3;
    const tmp=pprev;pprev=prev;prev=cur;cur=tmp;
   }
   return prev[lb];
  }
  const proSyn={__proto__:null,...UNIFIED_KO_SYN,'누빔':['quilted jacket','quilted coat','padded coat'],'서서':['standing','standing doggystyle'],'서':['standing','standing doggystyle'],
   'ㅅㅅ':['standing','standing doggystyle',...(choTargets.get('ㅅㅅ')||[])],
   'ㄷㄱ':['doggystyle','standing doggystyle',...(choTargets.get('ㄷㄱ')||[])],
   '도기':['doggystyle','sex from behind','standing doggystyle'],'도기자세':['doggystyle']};
  const KNOWN_TYPO={__proto__:null,dogistyle:'doggystyle',mishenary:'missionary'};
  function proVariants(word){
   const exact=proSyn[word]||choTargets.get(word)||[];
   const reverse=mb560Query.keyboard(word);
   const fromKey=proSyn[reverse]||[];
   const vals=new Set([word,...exact]);
   if(reverse&&reverse!==word)vals.add(reverse);
   for(const t of fromKey)vals.add(t);
   let i=0;
   if(/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(word)&&word.length>=2&&!/^[ㄱ-ㅎ]+$/.test(word)){
    const j=toCompatJamo(word);
    const variants=proSynEntries.filter(([k,jamo])=>k.startsWith(word)||jamo.startsWith(j));
    for(const [, , list] of variants)for(const v of list){vals.add(v);if(++i>=48)return vals;}
   }
   return vals;
  }
  const proSynEntries=Object.entries(proSyn).map(([key,values])=>[key,toCompatJamo(key),values]);
  let searchIndex=null;
  const FOCUS_CONFLICTS=[
   ['standing','lying'],['standing','sitting'],['standing','kneeling'],['standing','squatting'],['standing','all fours'],['lying','sitting'],
   ['lying','kneeling'],['lying','all fours'],['sitting','all fours'],['nude','fully clothed'],['nude','school uniform'],
   ['nude','armor'],['topless','fully clothed'],['indoors','outdoors'],['day','night'],['sunlight','night'],
   ['pov','third-person'],['from above','from below'],['doggystyle','missionary'],['doggystyle','cowgirl position'],['missionary','cowgirl position'],
   ['monochrome','colorful'],['open mouth','closed mouth'],['open eyes','closed eyes'],
   ['short hair','long hair'],['wet','dry'],['solo','multiple girls'],['solo','multiple boys'],
   ['close-up','wide shot'],['full body','portrait']
  ];
  const proConflicts=new Map();
  const addConflictPair=(a,b)=>{for(const [x,y] of [[a,b],[b,a]]){const list=proConflicts.get(x)||[];if(!list.includes(y))list.push(y);proConflicts.set(x,list);}};
  for(const [a,b] of FOCUS_CONFLICTS)addConflictPair(a,b);
  if(typeof mb560Antonyms!=='undefined'){for(const [a,b] of mb560Antonyms)addConflictPair(a,b);}
  function sourceUsage(){
   try{
    const raw=JSON.parse(localStorage.getItem('mb_tag_usage_v1')||'{}');
    return new Map(Object.entries(raw||{}).filter(([,v])=>Number.isFinite(v?.count)&&v.count>0&&Number.isFinite(v.lastUsedAt))
     .sort((a,b)=>b[1].lastUsedAt-a[1].lastUsedAt).slice(0,500));
   }catch(_){return new Map();}
  }
  const tagUsage=sourceUsage();
  function learnTag(tag){
   const key=mb560Query.fold(tag);
   if(!key||key.length>220)return;
   const count=Math.min(100000,(tagUsage.get(key)?.count||0)+1);
   tagUsage.delete(key);tagUsage.set(key,{count,lastUsedAt:Date.now()});
   if(tagUsage.size>500){
    const oldest=[...tagUsage].reduce((a,b)=>a[1].lastUsedAt<=b[1].lastUsedAt?a:b)[0];tagUsage.delete(oldest);
   }
   try{localStorage.setItem('mb_tag_usage_v1',JSON.stringify(Object.fromEntries(tagUsage)));}catch(_){}
  }
  function rememberPresetTags(text){
   window.rdSceneEngine.filterNaiAst(text,n=>{learnTag(n.norm);return true;});
  }
  function castSearchContext(){
   const f=castSlots.filter(isFemaleCastSlot).length;
   const m=castSlots.filter(s=>!isFemaleCastSlot(s)&&(inferPartnerKind(s)==='male'||slotHasTag(s,HUMAN_MALE_TAG))).length;
   return f>=2&&!m?'female':m>=2&&!f?'male':f===1&&m===1?'pair':castSlots.length===1?'solo':'';
  }
  const CAST_BOOST={
   female:/^(?:yuri|multiple girls|\d+girls|girl on girl)\b/,
   male:/^(?:yaoi|multiple boys|\d+boys|boy on boy)\b/,
   pair:/^(?:hetero|couple|male female|man and woman)\b/,
   solo:/^(?:solo|standing|sitting|portrait|looking at viewer)\b/
  };
  function searchCodexSmart(rawQuery,opts={}){
   const tab=opts.tabId||opts.vtab||'all',raw=mb560Query.fold(rawQuery);
   const result={rows:[],fallbackRows:[],crossTabTags:new Set(),fuzzy:false,extracted:[],synth:null,uc:null,corrections:[],popular:[],completions:[],relatedSeeds:[],tabId:tab,indexingStage:state.indexStage};
   if(state.indexStage===1&&!searchIndex&&raw){
    const hits=[],seen=new Set();
    const pushRow=r=>{if(!r)return;const k=normKey(r[10]||r[0]);if(!k||seen.has(k))return;seen.add(k);hits.push(r);};
    const norm=mb560Query.compact(raw);
    const verified=VERIFIED_SEARCH_ALIASES[raw]||VERIFIED_SEARCH_ALIASES[norm]||null;
    if(verified){for(const vt of verified){const rec=smartByTag.get(vt);if(rec)pushRow(rec.r);}}
    const exactRec=smartByTag.get(raw)||smartByTag.get(norm);
    if(exactRec)pushRow(exactRec.r);
    const byTagRow=state.byTag.get(normKey(raw));
    if(byTagRow)pushRow(byTagRow);
    const byAliasRow=state.byAlias.get(normKey(raw));
    if(byAliasRow)pushRow(byAliasRow);
    const koHits=state.coreExactKo?.get(norm)||[];
    for(const r of koHits)pushRow(r);
    const synTargets=proSyn[raw]||proSyn[norm]||[];
    for(const st of synTargets){const rec=smartByTag.get(st);if(rec)pushRow(rec.r);}
    result.rows=hits;
    return result;
   }
   const idx=ensureSmartIndex();if(!idx.length||!searchIndex)return result;
   const local=r=>tab==='all'||r.vtab===tab||(tab==='cloth_all'&&(r.vtab==='cloth'||r.vtab==='undress'))||tab==='char'&&(r.cat==='creature'||r.sub==='eyes');
   const ok=r=>!(tab==='uc'&&r.tag==='uncensored')&&(!r.isJunk||tab==='all'&&r.tag===raw);
   const popular=()=>mb560Top.get(tab)||[];
   if(!raw){result.rows=popular().map(r=>r.r);return result;}
   const p=mb560Query.parse(raw,proSyn,state.coreExactKo);
   const contexts=CAST_BOOST[castSearchContext()],now=Date.now();
   // 4-tier ranking hierarchy: personal usage & current-tab boost only adjust score within the same tier
   const rank=(rec,tier,intent=0)=>{
    const use=tagUsage.get(rec.nai||rec.tag)||tagUsage.get(rec.tag);
    const personal=use?Math.min(40,Math.log2(use.count+1)*11+9*Math.exp(-Math.max(0,now-use.lastUsedAt)/1209600000)):0;
    const tabBoost=tab!=='all'&&local(rec)?22:0;
    return {rec,tier,score:intent+tabBoost+rec.pop*5+(contexts?.test(rec.tag)?12:0)+personal-(rec.vtab==='other'?10:0)};
   };
   const order=(a,b)=>a.tier-b.tier||b.score-a.score||b.rec.cnt-a.rec.cnt||a.rec.k.localeCompare(b.rec.k);
   function recordsFor(word){
    const targets=proVariants(word),ids=new Set(),exact=new Set();
    for(const alt of targets){
     const match=smartByTag.get(alt);
     if(match)exact.add(match);
     if(match&&alt!==word)continue;
     const k=mb560Query.compact(alt);
     for(const i of mb560Query.posting(k,searchIndex,toCompatJamo))ids.add(i);
    }
    const norm=mb560Query.compact(word);
    const verified=VERIFIED_SEARCH_ALIASES[word]||VERIFIED_SEARCH_ALIASES[norm]||null;
    const preferred=verified||proSyn[word]||proSyn[norm]||choTargets.get(word)||proSyn[mb560Query.keyboard(word)]||[];
    const strongest=preferred.find(key=>smartByTag.has(key));
    const verifiedTop=verified?verified.find(key=>smartByTag.has(key)):null;
    return {targets,ids,exact,strongest,verifiedTop,norm,word,jamo:toCompatJamo(norm)};
   }
   // Returns {tier: 1..4, intent: number} or null
   function scoreTerm(r,t){
    if(r.tag===t.word||r.nai===t.word)return {tier:1,intent:140};
    if(t.verifiedTop&&(r.tag===t.verifiedTop||r.nai===t.verifiedTop))return {tier:1,intent:135};
    const isKo=/[가-힣]/.test(t.word);
    const isCho=IS_CHO_ONLY_RE.test(t.word);
    if((isKo||isCho)&&t.strongest&&(r.tag===t.strongest||r.nai===t.strongest))return {tier:1,intent:115};
    if(isKo&&r.kwsNS.includes(t.norm))return {tier:1,intent:90};
    if(t.exact.has(r))return {tier:2,intent:80};
    if(isCho){
     if(r.kwsCho.some(k=>k===t.norm))return {tier:2,intent:70};
     if(r.kwsCho.some(k=>k.startsWith(t.norm)))return {tier:3,intent:40};
     if(r.kwsCho.some(k=>k.includes(t.norm)))return {tier:4,intent:15};
     return null;
    }
    if(r.tagWords.includes(t.word)||r.aliases.includes(t.word))return {tier:2,intent:65};
    if(r.tagNS.startsWith(t.norm)||r.nai.startsWith(t.word)||r.kwsNS.some(k=>k.startsWith(t.norm)))return {tier:3,intent:50};
    if(isKo&&r.kwsNS.some(k=>k.includes(t.norm)))return {tier:4,intent:35};
    if(r.tagNS.includes(t.norm)||r.nai.includes(t.word)||r.kwsJamo.some(k=>k.includes(t.jamo))||r.aliases.some(x=>x.includes(t.word)))return {tier:4,intent:20};
    if(t.word.length>=3&&r.descNS.includes(t.norm))return {tier:4,intent:8};
    return null;
   }
   const exclusions=p.exclusions.map(recordsFor),terms=p.terms.map(recordsFor);
   const allow=r=>ok(r)&&!exclusions.some(x=>scoreTerm(r,x));
   function match(ts,cap=800){
    if(!ts.length)return [];
    const phrase=ts.map(t=>t.word).join(' ');
    const phraseNorm=mb560Query.compact(phrase);
    const phraseVerified=VERIFIED_SEARCH_ALIASES[phrase]||VERIFIED_SEARCH_ALIASES[phraseNorm]||null;
    const phraseVerifiedRec=phraseVerified?smartByTag.get(phraseVerified[0]):null;
    const phraseDirectRec=smartByTag.get(phrase)||null;
    const phraseSynTags=proSyn[phrase]||proSyn[phraseNorm]||null;
    const phraseSynRec=phraseSynTags?smartByTag.get(phraseSynTags[0]):null;
    const lists=ts.map(t=>t.ids).sort((a,b)=>a.size-b.size);
    let ids=lists[0];
    if(lists.length>1)ids=new Set([...ids].filter(i=>lists.every(l=>l.has(i))));
    const exact=new Set(ts.flatMap(t=>[...t.exact]));
    if(phraseVerifiedRec)exact.add(phraseVerifiedRec);
    if(phraseDirectRec)exact.add(phraseDirectRec);
    if(phraseSynRec)exact.add(phraseSynRec);
    const candidates=new Set([...exact,...(ids.size<=cap?[...ids].map(i=>idx[i]):
     [...ids].slice(0,cap).map(i=>idx[i]))]);
    const hits=[];
    const score=r=>{
     if(!allow(r))return;
     const direct=r.tag===phrase||r.nai===phrase;
     if(direct){hits.push(rank(r,1,180));return;}
     if(phraseVerifiedRec&&r===phraseVerifiedRec){hits.push(rank(r,1,165));return;}
     if(phraseSynRec&&r===phraseSynRec){hits.push(rank(r,1,155));return;}
     if(ts.length>1&&/[가-힣]/.test(phrase)&&r.kwsNS.includes(phraseNorm)){hits.push(rank(r,1,145));return;}
     const all=ts.map(t=>scoreTerm(r,t));
     if(all.every(Boolean)){
      let tier;
      if(ts.length===1){
       tier=all[0].tier;
      }else{
       const lastTier=all[all.length-1].tier;
       const initMax=Math.max(...all.slice(0,-1).map(x=>x.tier));
       tier=initMax<=2&&lastTier<=2?2:initMax<=2&&lastTier===3?3:4;
      }
      const intentSum=Math.round(all.reduce((acc,x)=>acc+x.intent,0)/all.length);
      hits.push(rank(r,tier,intentSum));
     }
    };
    for(const r of candidates)score(r);
    if(!hits.length&&!ids.size&&ts.length===1&&ts[0].norm.length>=3&&/[가-힣]/.test(ts[0].word)){
     const fallback=popular();
     for(let i=0;i<Math.min(fallback.length,800);i++)if(!candidates.has(fallback[i]))score(fallback[i]);
    }
    return hits.sort(order);
   }
   let ucMatched=[];
   if(p.uc.length){
    ucMatched=match(p.uc.map(recordsFor));
    const rec=ucMatched[0]?.rec;
    result.uc=rec?.nai||rec?.tag||(/^[a-z0-9][a-z0-9 _-]{0,79}$/i.test(p.uc.join(' '))?p.uc.join(' '):null);
    if(result.uc==='uncensored')result.uc=null;
   }
   const compoundInput=(!p.uc.length&&!p.exclusions.length)?raw:p.terms.join(' ');
   const synthesized=mb560Query.compound(compoundInput,smartByTag);
   let matches=terms.length?match(terms):ucMatched.length?ucMatched:exclusions.length?popular().slice(0,800).filter(allow).map(r=>rank(r,4)):[];
   if(synthesized?.record&&allow(synthesized.record)){
    matches=[rank(synthesized.record,1,195),...matches.filter(h=>h.rec!==synthesized.record)];
   }else if(synthesized?.tags){
    const hasDirectPhrase=matches.length>0&&matches[0].tier===1&&matches[0].score>=140;
    result.synth=synthesized.tags;
    const synthRecs=(synthesized.records||synthesized.tags.map(t=>smartByTag.get(t))).filter(r=>r&&allow(r));
    if(synthRecs.length){
     if(hasDirectPhrase){
      const existing=new Set(matches.map(h=>h.rec));
      matches=[...matches,...synthRecs.filter(r=>!existing.has(r)).map((r,i)=>rank(r,2,120-i*5))];
     }else{
      const synthSet=new Set(synthRecs);
      matches=[...synthRecs.map((r,i)=>rank(r,1,190-i*5)),...matches.filter(h=>!synthSet.has(h.rec))];
     }
    }
   }
   if(!matches.length&&!result.synth&&terms.length>=2){
    result.extracted=[...new Set(terms.slice(0,6).map(t=>{
     const h=match([t])[0];
     return (h&&h.tier<=2)?h.rec:null;
    }).filter(Boolean).map(r=>r.nai||r.tag))];
   }
   if(matches.length<3&&terms.length===1&&!p.uc.length){
    const t=terms[0],s=t.norm,isKo=/[가-힣]/.test(s);
    const probe=isKo?t.jamo:s;
    const limit=probe.length>=7?2:1;
    if(probe.length>=4&&s.length<=40){
     const candidates=new Set(),known=smartByTag.get(KNOWN_TYPO[s]);
     if(known)candidates.add(known);
     if(!known){
      if(isKo){
       for(let i=0;i<probe.length-1;i++){
        const rows=searchIndex.jamo2?.get(probe.slice(i,i+2))||[];
        if(rows.length>2500)continue;
        for(const j of rows)if(candidates.size<1200)candidates.add(idx[j]);
       }
      }else{
       for(let i=0;i<s.length-1;i++){
        const rows=mb560Query.posting(s.slice(i,i+2),searchIndex,toCompatJamo);
        if(rows.size>2500)continue;
        for(const j of rows)if(candidates.size<1200)candidates.add(idx[j]);
       }
      }
     }
     const fuzzy=[];
     for(const r of candidates){
      if(!allow(r)||matches.some(h=>h.rec===r))continue;
      const near=(isKo?r.kwsJamo:[r.tagNS,...r.tagWords]).some(v=>v&&Math.abs(v.length-probe.length)<=limit&&editDistLe2(probe,v)<=limit);
      if(r===known||near)fuzzy.push(rank(r,4,r===known?75:0));
     }
     fuzzy.sort(order);result.fuzzy=!!fuzzy.length;
     if(!matches.length)result.corrections=fuzzy.slice(0,3).map(x=>x.rec.nai||x.rec.tag);
     matches.push(...fuzzy.slice(0,10));
    }
   }
   const inTab=matches.filter(h=>local(h.rec));
   const outside=matches.filter(h=>!local(h.rec));
   // Never hide cross-tab exact/verified answers (tier 1, or chosung tier <= 2 when no better inTab exact exists)
   const promoteOutside=outside.filter(h=>h.tier===1||(IS_CHO_ONLY_RE.test(raw)&&h.tier<=2&&(!inTab.length||h.tier<=inTab[0].tier))).slice(0,3);
   if(promoteOutside.length){
    const promSet=new Set(promoteOutside);
    for(const h of promoteOutside)result.crossTabTags.add(mb560Query.fold(dispTag(h.rec.r[10]||h.rec.r[0])));
    const merged=promoteOutside.concat(inTab).sort(order);
    result.rows=merged.map(h=>h.rec.r);
    result.fallbackRows=outside.filter(h=>!promSet.has(h)).slice(0,60).map(h=>h.rec.r);
   }else{
    result.rows=inTab.map(h=>h.rec.r);
    result.fallbackRows=inTab.length<3?outside.slice(0,60).map(h=>h.rec.r):[];
   }
   const first=matches[0];
   // Verified short-query completions (<= 3 chips, including 2-char Korean queries like '포니' -> '포니테일')
   if(/^[가-힣]{1,2}$/.test(raw)){
    const names=new Map();
    const addName=name=>{
     const clean=String(name||'').trim();
     const key=mb560Query.compact(clean);
     if(!clean||clean===raw||!clean.startsWith(raw)||names.has(key))return;
     names.set(key,clean);
    };
    const byPopularity=(a,b)=>b.rec.cnt-a.rec.cnt||b.rec.pop-a.rec.pop||a.key.localeCompare(b.key,'ko');
    const curated=[];
    for(const [key,,values] of proSynEntries){
     if(key===raw||!key.startsWith(raw))continue;
     const rec=values.map(v=>smartByTag.get(v)).find(r=>r&&allow(r));
     if(rec)curated.push({key,rec});
    }
    curated.sort(byPopularity);
    const localCur=curated.filter(x=>local(x.rec));
    const otherCur=curated.filter(x=>!local(x.rec));
    for(const x of [...localCur,...otherCur]){
     addName(x.key);
     if(names.size>=3)break;
    }
    if(names.size<3){
     const orderedRows=[...result.rows.slice(0,12),...result.fallbackRows.slice(0,8)];
     for(const row of orderedRows){
      for(const name of cleanKoTokens(row[6],dispTag(row[0]))){
       if(name.startsWith(raw)&&name!==raw)addName(name);
       if(names.size>=3)break;
      }
      if(names.size>=3)break;
     }
    }
    result.completions=[...names.values()].slice(0,3);
   }
   const short=/^[가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]$/i.test(raw);
   if(first&&!p.uc.length&&(!short||first.tier<=1)){
    const seeds=matches.filter(h=>h.tier<=Math.min(3,first.tier+1));
    result.relatedSeeds=[...new Set(seeds.slice(0,first.tier<=2?2:1).map(h=>h.rec.nai||h.rec.tag))];
   }
   result.popular=popular().filter(allow).slice(0,4).map(r=>r.nai||r.tag);
   return result;
  }
  const mb560Top=new Map();
  function orderPopular(index){
   const byPop=(a,b)=>b.pop-a.pop||b.cnt-a.cnt;
   for(const id of [...TAB_TAG_IDS,'all']){
    const list=id==='all'?index.filter(r=>!r.isJunk):(searchIndex.byTab.get(id)||[]).map(i=>index[i]);
    mb560Top.set(id,list.filter(r=>id!=='uc'||r.tag!=='uncensored').sort(byPop));
   }
   mb560Top.set('cloth_all',[...(mb560Top.get('cloth')||[]),...(mb560Top.get('undress')||[])].sort(byPop));
  }

  const GENERIC_RECENT_KO=new Set(['성행위','소매','손자세','팔자세','다리자세','앉기','서기','눕기','체위','망토','테두리']);
  const GENERIC_DISPLAY_KO=new Set(['소매','장갑','원피스','포니테일','성행위','손자세','팔자세','다리자세','앉기','서기','눕기','체위','망토','테두리','신발','모자','치마','바지','셔츠','드레스','머리','눈','표정']);
  const META_KW_NOISE=new Set(['개념그룹','사물그룹','신체특징','일반태그','기타태그','카테고리','메타태그','의상그룹','패션그룹','신체그룹','상황그룹','행위그룹','신체부위','의상상태','신체강조']);
  const META_KW_SOFT=new Set(['의상','포즈','행위','교복','모자','액세서리','리본','배경','소품','표정','동작','신체','의복','액션','텍스트','격투기술','강조','노출','상태','자세','장소','장식','학교 교복','별자리 기호','눈 특징','머리 장식','머리장식','헤어스타일']);
  function cleanKoTokens(raw,tag){
   const foldTag=mb560Query.fold(tag||'');
   const seen=new Set(),out=[],soft=[];
   for(const part of String(raw||'').split(',')){
    const t=part.trim();
    if(!t||META_KW_NOISE.has(t)||!/[가-힣]/.test(t))continue;
    const fk=mb560Query.fold(t);
    if(!fk||(foldTag&&fk===foldTag)||seen.has(fk))continue;
    seen.add(fk);
    if(META_KW_SOFT.has(t))soft.push(t);
    else out.push(t);
   }
   return out.length?out:soft;
  }
  function pickDisplayKo(toks){
   if(!toks||!toks.length)return '';
   return toks.find(t=>!GENERIC_DISPLAY_KO.has(t))||toks[0];
  }

  /* v5.13.2 User Long-Press Tag Override Store (Korean label, sub-category move, hide) */
  const MB513_TAG_OV_KEY='mb513_user_tag_overrides_v1';
  let mb513TagOvCache=null;
  function readUserTagOverrides(){
   if(mb513TagOvCache)return mb513TagOvCache;
   try{
    const raw=JSON.parse(localStorage.getItem(MB513_TAG_OV_KEY)||'{}');
    mb513TagOvCache=(raw&&typeof raw==='object'&&!Array.isArray(raw))?raw:{};
   }catch(_){mb513TagOvCache={};}
   return mb513TagOvCache;
  }
  function saveUserTagOverrides(map){
   const next=map||{};
   try{
    localStorage.setItem(MB513_TAG_OV_KEY,JSON.stringify(next));
    mb513TagOvCache=next;
    return true;
   }catch(_){return false;}
  }
  function getUserTagOverride(tag){
   const k=normKey(tag);
   return k?(readUserTagOverrides()[k]||null):null;
  }
  let mb513ActiveCodexRefresh=null;
  function bindTagLongPress(el,tag,tabId,onSaved){
   if(!el||!tag)return;
   let tId=0,sx=0,sy=0,armed=false,suppressClick=false;
   const clearT=()=>{if(tId){clearTimeout(tId);tId=0;}};
   const disarm=()=>{clearT();armed=false;el.classList.remove('mb513-lp-arming');};
   el.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    if(e.target!==el&&e.target?.closest?.('.mb401-mini-btn,.mb401-rel-chip'))return;
    suppressClick=false;sx=e.clientX;sy=e.clientY;
    disarm();
    tId=setTimeout(()=>{
     tId=0;armed=true;
     el.classList.add('mb513-lp-arming');
     try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
    },420);
   });
   el.addEventListener('pointermove',e=>{
    if(!tId&&!armed)return;
    if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)disarm();
   });
   el.addEventListener('pointerup',()=>{
    const wasArmed=armed;
    disarm();
    if(wasArmed){
     suppressClick=true;
     openTagOverrideModal(tag,tabId,onSaved);
     setTimeout(()=>{suppressClick=false;},120);
    }
   });
   el.addEventListener('pointercancel',disarm);
   el.addEventListener('contextmenu',e=>{e.preventDefault();});
   el.addEventListener('click',e=>{
    if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}
   },true);
  }
  function openTagOverrideModal(tag,tabId,onSaved){
   const old=$('mb513-tag-ed-dlg');if(old)old.remove();
   const k=normKey(tag);
   if(!k)return;
   const cur=getUserTagOverride(tag)||{};
   const dlg=ep(node('dialog','mb513-tag-ed-dlg','mb513-tag-ed-dlg'));
   dlg.setAttribute('aria-label','태그 편집');
   const closeDlg=()=>{try{dlg.close();}catch(_){} dlg.remove();};
   dlg.addEventListener('close',()=>{if(dlg.isConnected)dlg.remove();},{once:true});
   const head=node('div',null,'mb513-tag-ed-hd');
   const titleWrap=node('div',null,'mb513-tag-ed-tw');
   titleWrap.append(
    node('strong',null,'mb513-tag-ed-title','태그 직접 수정'),
    node('span',null,'mb513-tag-ed-en',dispTag(tag))
   );
   const xBtn=button('×',closeDlg);
   xBtn.className='mb513-tag-ed-x';
   xBtn.setAttribute('aria-label','닫기');
   head.append(titleWrap,xBtn);

   const body=node('div',null,'mb513-tag-ed-body');
   const koLbl=node('label',null,'mb513-tag-ed-lbl','한글 표시 이름');
   const koInp=node('input',null,'mb401-input mb513-tag-ed-inp');
   koInp.type='text';koInp.maxLength=36;
   koInp.placeholder='비우면 기본 한글명 사용';
   koInp.value=cur.ko||getKoForTag(tag)||'';
   body.append(koLbl,koInp);

   const subList=tabId==='cloth_all'
    ?[...(SUB_FILTERS.undress||[]).map(([lbl])=>[lbl,'undress']),...(SUB_FILTERS.cloth||[]).map(([lbl])=>[lbl,'cloth'])]
    :(SUB_FILTERS[tabId]||[]).map(([lbl])=>[lbl,tabId]);
   let selSub=(cur.sub&&(cur.subTab===tabId||(tabId==='cloth_all'&&(cur.subTab==='cloth'||cur.subTab==='undress'))))?cur.sub:'';
   let selSubTab=selSub?(cur.subTab||tabId):'';
   if(subList.length){
    body.append(node('label',null,'mb513-tag-ed-lbl','세부 분류 이동'));
    const subWrap=node('div',null,'mb513-tag-ed-subs');
    const opts=[['','자동 (기본)',''],...subList.map(([lbl,st])=>[lbl,lbl,st])];
    const paintSubs=()=>{
     subWrap.replaceChildren();
     for(const [val,lbl,st] of opts){
      const sb=button(lbl,()=>{selSub=val;selSubTab=st;paintSubs();});
      sb.className='mb513-tag-ed-sub'+(selSub===val?' active':'');
      sb.setAttribute('aria-pressed',String(selSub===val));
      subWrap.append(sb);
     }
    };
    paintSubs();
    body.append(subWrap);
   }

   const hideRow=node('label',null,'mb513-tag-ed-chk');
   const hideChk=document.createElement('input');
   hideChk.type='checkbox';
   hideChk.checked=Boolean(cur.hidden);
   hideRow.append(hideChk,node('span',null,null,'이 태그 도감 목록에서 숨기기'));
   body.append(hideRow);

   const foot=node('div',null,'mb513-tag-ed-foot');
   const resetBtn=button('기본값 복원',()=>{
    const map={...readUserTagOverrides()};
    delete map[k];
    if(!saveUserTagOverrides(map)){window.rdToast?.('설정을 저장하지 못했어요','warn');return;}
    closeDlg();
    if(typeof onSaved==='function')onSaved();
    try{mb513ActiveCodexRefresh?.();}catch(_){}
    window.rdRefreshCanvasQuickSheet?.();
    window.rdSyncCanvasDock?.();
    window.rdMb401Codex?.syncGlobalSearch?.();
    window.rdToast?.('기본 태그 설정으로 복원했어요','ok');
   });
   resetBtn.className='mb513-preset-act-btn';
   const saveBtn=button('저장',()=>{
    const map={...readUserTagOverrides()};
    const nextKo=(koInp.value||'').trim().slice(0,36);
    const entry={};
    if(nextKo)entry.ko=nextKo;
    if(subList.length){
     if(selSub){entry.sub=selSub;entry.subTab=selSubTab||tabId;}
    }else if(cur.sub&&cur.subTab){
     entry.sub=cur.sub;entry.subTab=cur.subTab;
    }
    if(hideChk.checked)entry.hidden=true;
    if(Object.keys(entry).length)map[k]=entry;
    else delete map[k];
    if(!saveUserTagOverrides(map)){window.rdToast?.('설정을 저장하지 못했어요','warn');return;}
    closeDlg();
    if(typeof onSaved==='function')onSaved();
    try{mb513ActiveCodexRefresh?.();}catch(_){}
    window.rdRefreshCanvasQuickSheet?.();
    window.rdSyncCanvasDock?.();
    window.rdMb401Codex?.syncGlobalSearch?.();
    window.rdToast?.('태그 설정을 저장했어요','ok');
   });
   saveBtn.className='mb513-preset-act-btn is-primary';
   koInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();saveBtn.click();}});
   foot.append(resetBtn,saveBtn);

   dlg.append(head,body,foot);
   dlg.addEventListener('click',e=>{if(e.target===dlg)closeDlg();});
   document.body.append(dlg);
   try{dlg.showModal();}catch(_){dlg.setAttribute('open','');}
   koInp.focus();
  }

  function getKoForTag(tag,fallbackKo){
   const uOv=getUserTagOverride(tag);
   if(uOv?.ko)return uOv.ko;
   const k=String(tag||'').trim().toLowerCase().replace(/_/g,' ');
   const ov=koOverrideMap.get(k)||koOverrideMap.get(k.replace(/\s+/g,'_'));
   if(ov?.ko)return ov.ko;
   if(fallbackKo){
    const cleaned=cleanKoTokens(fallbackKo,tag);
    if(cleaned.length)return pickDisplayKo(cleaned);
    if(/[가-힣]/.test(fallbackKo))return fallbackKo;
   }
   const rec=smartByTag.get(k);
   if(rec){
    const toks=cleanKoTokens(rec.r[6],tag);
    if(toks.length)return pickDisplayKo(toks);
    const d=String(rec.r[5]||'').trim();
    if(d&&/[가-힣]/.test(d))return d.split(/[,.(]/)[0].trim().slice(0,24);
   }
   const m=lookupMeta(tag);
   if(m?.desc&&/[가-힣]/.test(m.desc))return String(m.desc).split(/[,.(]/)[0].trim().slice(0,24);
   return '';
  }
  function searchChipName(tag,ko){
   return /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ko||'')&&mb560Query.fold(ko)!==mb560Query.fold(tag)?ko:tag;
  }
  function disambiguateChipLabels(items){
   const counts=new Map();
   for(const it of items){
    const base=searchChipName(it.tag,it.ko);
    counts.set(base,(counts.get(base)||0)+1);
   }
   return items.map(it=>{
    const base=searchChipName(it.tag,it.ko);
    const dup=(counts.get(base)||0)>1&&mb560Query.fold(base)!==mb560Query.fold(it.tag);
    return {...it,label:dup?(base+' · '+it.tag):base};
   });
  }
  function paintSearchPill(b,label,title=label){
   b.title=title;
   b.classList.add('mb563-chip');
   b.append(node('span',null,'mb563-chip-face',label));
   return b;
  }
  function appendSearchTagLabel(b,tag,ko,{card=false,prefix='',detail='',displayTag=tag}={}){
   const translated=/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(ko||'')&&mb560Query.fold(ko)!==mb560Query.fold(tag);
   b.append(node(card?'strong':'span',null,'mb562-tag-primary'+(card?' mb510-ci-ko':''),prefix+(translated?ko:displayTag)));
   const secondary=translated?displayTag+(detail?' · '+detail:''):detail;
   if(secondary)b.append(node('small',null,'mb562-tag-secondary'+(card?' mb510-ci-en':''),secondary));
  }
  const COOCCUR_KEY='mb_tag_cooccur_v1';
  const tagCooccur=(()=>{
   try{
    const raw=JSON.parse(localStorage.getItem(COOCCUR_KEY)||'{}');
    const m=new Map();
    for(const [k,obj] of Object.entries(raw||{})){
     if(obj&&typeof obj==='object')m.set(k,obj);
    }
    return m;
   }catch(_){return new Map();}
  })();
  function learnCooccurrence(tagList){
   const keys=[...new Set((tagList||[]).map(t=>mb560Query.fold(typeof t==='string'?t:t?.tag)).filter(k=>k&&k.length<=60))].slice(0,12);
   if(keys.length<2)return;
   for(let i=0;i<keys.length;i++){
    for(let j=i+1;j<keys.length;j++){
     const a=keys[i],b=keys[j];
     if((proConflicts.get(a)||[]).includes(b))continue;
     for(const [u,v] of [[a,b],[b,a]]){
      const map=tagCooccur.get(u)||{};
      map[v]=Math.min(99,(map[v]||0)+1);
      tagCooccur.set(u,map);
     }
    }
   }
   if(tagCooccur.size>250){
    const firstKey=tagCooccur.keys().next().value;
    if(firstKey)tagCooccur.delete(firstKey);
   }
   try{localStorage.setItem(COOCCUR_KEY,JSON.stringify(Object.fromEntries(tagCooccur)));}catch(_){}
  }
  const REL_MODE_KEY='mb_rel_mode_v1';
  const relRefreshers=new Set();
  function getRelMode(){
   try{return localStorage.getItem(REL_MODE_KEY)==='tab'?'tab':'mix';}catch(_){return 'mix';}
  }
  function setRelMode(next){
   const mode=next==='tab'?'tab':'mix';
   try{localStorage.setItem(REL_MODE_KEY,mode);}catch(_){}
   for(const entry of [...relRefreshers]){
    if(!entry?.host?.isConnected){relRefreshers.delete(entry);continue;}
    try{entry.refresh();}catch(_){}
   }
   return mode;
  }
  const GENERIC_REL_PENALTY=new Set(['1girl','solo','looking at viewer','smile','long hair','short hair','simple background','white background','highres','absurdres','masterpiece','best quality','blush','open mouth','closed mouth','upper body','outdoors','indoors','sky','clouds','blue sky','sunlight','window','night','cute','casual']);
  const REL_STEM_STOP=new Set(['in','on','of','to','at','by','from','with','and','or','the','a','an','up','down','out','off','over','under','own','one','two','girl','girls','boy','boys','position','view','focus','shot','style','clothes','dress','shirt','skirt','hair','eyes','legs','arms','hands']);
  function relStemOf(tag){
   const words=mb560Query.fold(tag).split(/[\s_-]+/).filter(w=>w.length>=3&&!REL_STEM_STOP.has(w));
   return words[0]||mb560Query.fold(tag);
  }
  function isRelLocalTab(r,curTab){
   if(!curTab||curTab==='all')return true;
   if(!r)return false;
   if(r.vtab===curTab)return true;
   if(curTab==='char'&&(r.cat==='creature'||r.sub==='eyes'))return true;
   return false;
  }
  function getRelatedTagsFor(items,limit=8,opts={}){
   const curTab=opts.tabId||'';
   const rawMode=opts.mode||getRelMode();
   const mode=curTab==='uc'?'tab':(!curTab||curTab==='all')?'mix':rawMode;
   const rawList=(items||[]).filter(Boolean);
   if(!rawList.length)return [];
   const seeds=opts.fromSearch?rawList.slice(0,3):rawList.slice(-6).reverse();
   const RECENCY_W=[1.0,0.78,0.62,0.50,0.42,0.36];
   const activeKeys=new Set(rawList.map(x=>mb560Query.fold(x.tag)).filter(Boolean));
   if(opts.activeTags){
    for(const t of opts.activeTags){const k=mb560Query.fold(t);if(k)activeKeys.add(k);}
   }
   const blocked=new Set(activeKeys);
   if(opts.excludeTags){
    for(const t of opts.excludeTags){const k=mb560Query.fold(t);if(k)blocked.add(k);}
   }
   for(const k of activeKeys){
    for(const opp of (proConflicts.get(k)||[]))blocked.add(opp);
   }
   if(curTab==='uc')blocked.add('uncensored');
   const allowCross=mode==='mix'&&Boolean(curTab&&curTab!=='all'&&curTab!=='uc');
   const cand=new Map();
   const addScore=(r,delta,tier,direct=false)=>{
    if(!r||r.isJunk||!delta)return;
    const k=mb560Query.fold(r.tag),nk=mb560Query.fold(r.nai);
    if(blocked.has(k)||(nk&&blocked.has(nk)))return;
    let e=cand.get(r);
    if(!e){e={r,score:0,hits:0,direct:false,tier:3};cand.set(r,e);}
    e.score+=delta;
    e.hits+=1;
    if(direct)e.direct=true;
    if(tier<e.tier)e.tier=tier;
   };
   const resolveRec=tag=>{
    if(!tag)return null;
    const k=mb560Query.fold(tag);
    return smartByTag.get(dispTag(tag).toLowerCase())||smartByTag.get(k)||null;
   };
   for(let si=0;si<seeds.length;si++){
    const item=seeds[si];
    const w=RECENCY_W[si]||0.36;
    const sk=mb560Query.fold(item.tag);
    const sr=resolveRec(item.tag);
    // 1) Curated directed family & scene synergy
    const fam=familyMap.get(sk)||(sr?familyMap.get(sr.tag):null);
    if(fam){
     for(const tag of (fam.same||[]))addScore(resolveRec(tag),36*w,1,true);
     for(const tag of (fam.parent||[]))addScore(resolveRec(tag),20*w,1,true);
     if(allowCross||!curTab||curTab==='all'){
      for(const tag of (fam.cross||[]))addScore(resolveRec(tag),26*w,1,true);
     }
    }
    // 2) Codex bidirectional graph
    if(sr&&!sr.isJunk){
     const fwdSet=new Set((sr.related||[]).map(t=>mb560Query.fold(t)));
     const extra=sr.tag==='cowboy shot'?['full body']:sr.tag==='full body'?['cowboy shot']:[];
     const rev=(searchIndex?.revRelated?.get(sr.tag)||[]).slice(0,16);
     const seenGraph=new Set();
     for(const tag of [...(sr.related||[]),...extra,...rev]){
      const t=resolveRec(tag);
      if(!t||t.isJunk||t===sr||seenGraph.has(t))continue;
      seenGraph.add(t);
      const isFwd=fwdSet.has(t.tag);
      const isRev=(t.related||[]).some(x=>mb560Query.fold(x)===sr.tag);
      let base=(isFwd&&isRev)?22:isFwd?15:10;
      if(t.sub&&sr.sub&&t.sub===sr.sub)base+=6;
      if(t.vtab&&sr.vtab&&t.vtab===sr.vtab)base+=5;
      addScore(t,base*w,2,false);
     }
    }
    // 3) Personal co-occurrence
    const coMap=tagCooccur.get(sk)||(sr?tagCooccur.get(sr.tag):null);
    if(coMap){
     for(const [other,cnt] of Object.entries(coMap)){
      const t=resolveRec(other);
      if(t)addScore(t,Math.min(30,Math.log2(cnt+1)*12)*w,3,false);
     }
    }
   }
   const scored=[];
   for(const e of cand.values()){
    const r=e.r;
    const local=isRelLocalTab(r,curTab);
    if(mode==='tab'&&curTab&&curTab!=='all'&&!local)continue;
    let s=e.score+(r.pop*1.4);
    if(local)s+=10;
    if(e.hits>=2)s+=6*Math.min(3,e.hits-1);
    const deg=searchIndex?.revDeg?.get(r.tag)||0;
    if(deg>=60)s-=Math.min(26,Math.log2(deg/40)*10);
    if(GENERIC_REL_PENALTY.has(r.tag)&&!(r.tag==='blush'&&(curTab==='expr'||e.direct)))s-=28;
    scored.push({r,score:s,local,direct:e.direct,tier:e.tier});
   }
   scored.sort((a,b)=>(b.score-a.score)||(b.r.pop-a.r.pop)||a.r.tag.localeCompare(b.r.tag));
   // Root stem diversity cap (max 2 per stem before deferring)
   const stemCnt=new Map(),primary=[],deferred=[];
   for(const x of scored){
    const st=relStemOf(x.r.tag);
    const c=stemCnt.get(st)||0;
    if(c<2){stemCnt.set(st,c+1);primary.push(x);}
    else deferred.push(x);
   }
   const ordered=[...primary,...deferred];
   const seenOut=new Set();
   const chosen=[];
   const tryPush=x=>{
    const r=x.r;
    const k=mb560Query.fold(r.tag),nk=mb560Query.fold(r.nai);
    if(seenOut.has(k)||(nk&&seenOut.has(nk)))return false;
    seenOut.add(k);if(nk)seenOut.add(nk);
    const cross=Boolean(!x.local&&curTab&&curTab!=='all'&&r.vtab&&TAB_SEARCH_META[r.vtab]);
    chosen.push({tag:r.nai||r.tag,ko:getKoForTag(r.tag),vtab:r.vtab,crossLabel:cross?TAB_SEARCH_META[r.vtab].label:'',tier:x.tier});
    return true;
   };
   if(allowCross){
    const locals=ordered.filter(x=>x.local);
    const crosses=ordered.filter(x=>!x.local&&(x.direct||x.score>=22));
    const maxCross=Math.min(2,crosses.length,Math.max(1,Math.floor(limit/3)));
    const localTarget=Math.max(0,limit-maxCross);
    for(const x of locals){if(chosen.length>=localTarget)break;tryPush(x);}
    let cAdded=0;
    for(const x of crosses){if(chosen.length>=limit||cAdded>=maxCross)break;if(tryPush(x))cAdded++;}
    for(const x of locals){if(chosen.length>=limit)break;tryPush(x);}
    for(const x of crosses){if(chosen.length>=limit||cAdded>=2)break;if(tryPush(x))cAdded++;}
   }else{
    for(const x of ordered){if(chosen.length>=limit)break;tryPush(x);}
   }
   return chosen;
  }
  function appendQueryCompletions(host,input,result){
   if(!result?.completions?.length)return;
   const row=node('div',null,'mb560-recommend mb596-query-completions');
   row.append(node('strong',null,'','검색어 완성'));
   for(const value of result.completions){
    const b=button('',()=>{
     input.value=value;
     input.dispatchEvent(new Event('input',{bubbles:true}));
     input.focus({preventScroll:true});
    });
    b.addEventListener('mousedown',e=>e.preventDefault());
    row.append(paintSearchPill(b,value));
   }
   host.append(row);
  }
  function isExactTagQueryMatch(rawQ,tag,row){
   const q=mb560Query.fold(rawQ);
   if(!q)return false;
   const qNoSp=q.replace(/\s+/g,'');
   const tFold=mb560Query.fold(tag);
   if(tFold===q||tFold.replace(/\s+/g,'')===qNoSp)return true;
   const koList=row?cleanKoTokens(row[6],tag):[];
   const ko0=getKoForTag(tag);
   if(ko0)koList.push(ko0);
   for(const k of koList){
    const kf=mb560Query.fold(k);
    if(kf===q||kf.replace(/\s+/g,'')===qNoSp)return true;
   }
   const syns=[...(UNIFIED_KO_SYN[q]||[]),...(qNoSp!==q?(UNIFIED_KO_SYN[qNoSp]||[]):[])];
   if(syns.some(s=>mb560Query.fold(s)===tFold))return true;
   return false;
  }
  function handleSearchEnter(listEl,rawQ,rowForTag){
   if(!listEl||!rawQ)return false;
   const btns=Array.from(listEl.querySelectorAll('button[data-tag]')).filter(b=>!b.disabled&&!b.hidden);
   if(!btns.length)return false;
   const focused=btns.find(b=>b.classList.contains('mb510-kbd-focus'));
   if(focused){focused.click();return true;}
   const exact=btns.length===1?btns[0]:btns.find(b=>isExactTagQueryMatch(rawQ,b.dataset.tag,rowForTag?rowForTag(b.dataset.tag):null));
   if(exact){exact.click();return true;}
   for(const b of btns){b.classList.remove('mb510-kbd-focus');b.removeAttribute('aria-selected');}
   btns[0].classList.add('mb510-kbd-focus');
   btns[0].setAttribute('aria-selected','true');
   btns[0].scrollIntoView?.({block:'nearest'});
   return false;
  }
  function bindLiveTagSearch(input,paint,enter,immediate=()=>{},delay=120,opts={}){
   let composing=false,timer=0,lastPaintedQuery=null,pendingQuery=null,queryEpoch=0;
   const staleTargets=Array.isArray(opts?.staleTargets)?opts.staleTargets:[];
   const listEl=opts?.listEl||null;
   const setStale=on=>{
    for(const el of staleTargets){
     if(!el)continue;
     if(on){el.dataset.stale='1';el.setAttribute('aria-busy','true');}
     else{delete el.dataset.stale;el.removeAttribute('aria-busy');}
    }
   };
   const runPaint=()=>{
    clearTimeout(timer);timer=0;pendingQuery=null;
    if(!input.isConnected)return;
    lastPaintedQuery=input.value;
    paint(queryEpoch,input.value.trim());
    setStale(false);
   };
   const schedule=(fromCompEnd=false)=>{
    const cur=input.value;
    if(fromCompEnd&&(cur===lastPaintedQuery||(timer&&cur===pendingQuery)))return;
    queryEpoch++;
    setStale(true);
    immediate();
    clearTimeout(timer);
    pendingQuery=cur;
    timer=setTimeout(()=>{runPaint();},delay);
   };
   input.addEventListener('compositionstart',()=>{composing=true;});
   input.addEventListener('compositionend',()=>{composing=false;schedule(true);});
   input.addEventListener('input',()=>{schedule(false);});
   input.addEventListener('keydown',e=>{
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&listEl&&!composing&&!e.isComposing&&e.keyCode!==229){
     const btns=Array.from(listEl.querySelectorAll('button[data-tag]')).filter(b=>!b.disabled&&!b.hidden);
     if(!btns.length)return;
     e.preventDefault();
     const idx=btns.findIndex(b=>b.classList.contains('mb510-kbd-focus'));
     const next=e.key==='ArrowDown'?(idx+1)%btns.length:(idx<=0?btns.length-1:idx-1);
     btns.forEach((b,i)=>{b.classList.toggle('mb510-kbd-focus',i===next);if(i===next)b.setAttribute('aria-selected','true');else b.removeAttribute('aria-selected');});
     btns[next].scrollIntoView?.({block:'nearest'});
     return;
    }
    if(e.key!=='Enter'||composing||e.isComposing||e.keyCode===229)return;
    e.preventDefault();
    if(timer||input.value!==lastPaintedQuery)runPaint();
    enter(queryEpoch,input.value.trim());
   });
   const ctrl=()=>composing;
   ctrl.getEpoch=()=>queryEpoch;
   ctrl.isFresh=(ep,qStr)=>Number(ep)===queryEpoch&&String(qStr??'')===input.value.trim();
   ctrl.markFresh=()=>{setStale(false);lastPaintedQuery=input.value;};
   return ctrl;
  }
  function mountActiveTray(dock,wrap,changed){
   const tray=node('div',null,'mb550-active-tray');
   const list=node('div',null,'mb551-tray-list');
   const isReducedMotion=()=>{
    try{return document.documentElement.hasAttribute('data-ob-reduced')||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;}
    catch(_){return false;}
   };
   const pulseDockAnim=(el,cls)=>{
    if(!el||isReducedMotion())return;
    el.classList.remove('mb513-anim-up','mb513-anim-down');
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._mb513AnimT);
    el._mb513AnimT=setTimeout(()=>{el.classList.remove('mb513-anim-up','mb513-anim-down');},260);
   };
   const syncGrabberState=()=>{
    const g=dock.querySelector('.mb513-dock-grabber');
    if(!g)return;
    const hint=g.querySelector('.mb513-dock-hint');
    const expanded=document.body.classList.contains('mb513-tray-expanded');
    const folded=document.body.classList.contains('mb513-dock-folded');
    g.dataset.state=expanded?'expanded':(folded?'folded':'open');
    g.setAttribute('aria-expanded',String(!folded));
    if(hint){
     if(expanded)hint.textContent='▼ 아래로 내려서 12탭으로';
     else if(folded)hint.textContent='▲ 위로 올려서 12탭 펼치기';
     else hint.textContent=tray.hidden?'▼ 내려서 이미지창 크게':'▲ 전체 프롬프트 · ▼ 이미지창 크게';
    }
   };
   let inDragPreview=false,lastOpenStageH=0;
   const syncTrayExpandClass=()=>{
    if(inDragPreview)return;
    const expanded=!tray.hidden&&!list.hidden;
    document.body.classList.toggle('mb513-tray-expanded',expanded);
    if(expanded)document.body.classList.remove('mb513-dock-folded');
    syncGrabberState();
   };
   const setTrayOpen=(open,skipPulse)=>{
    if(tray.hidden)return;
    const prevOpen=!list.hidden;
    list.hidden=!open;
    syncTrayExpandClass();
    paintTray();
    if(!skipPulse&&prevOpen!==open)pulseDockAnim(open?list:dock,open?'mb513-anim-up':'mb513-anim-down');
    if(!list.hidden&&!state.loaded)loadCodex().then(()=>{if(dock.isConnected&&!list.hidden)paintTray();}).catch(()=>{});
   };
   dock._mb513CollapseTray=()=>{
    if(!document.body.classList.contains('mb513-tray-expanded')&&list.hidden)return false;
    dock._mb513AbortSwipe?.();
    setTrayOpen(false,true);
    return true;
   };
   let suppressGrabClick=false;
   const summary=button('',()=>{
    if(suppressGrabClick){suppressGrabClick=false;return;}
    setTrayOpen(list.hidden);
   });
   summary.className='mb551-tray-summary';
   list.hidden=true;tray.append(summary,list);
   if(wrap)wrap.after(tray);else dock.prepend(tray);
   if(!dock.querySelector('.mb513-dock-grabber')){
    let vy0=0,vx0=0,vLastY=0,vLastT=0,vVel=0,vTrack=false,vDragging=false,vFromList=false;
    let dState='open',startStageH=0,startDockH=0,lastOpenDockH=0,startListH=0,targetListH=0,previewOpened=false;
    let vRaf=0,vPending=null,settleEndFn=null;
    const getModal=()=>document.getElementById('rd-nai-modal')||document.documentElement;
    const getStage=()=>document.querySelector('#rd-nai-modal #rd-nai-stage');
    const getMedia=()=>document.querySelector('#rd-nai-modal .mb313-media');
    const isUnfold=()=>Boolean(window.matchMedia&&window.matchMedia('(min-width:840px)').matches);
    const clamp01=x=>x<0?0:(x>1?1:x);
    const smoothstep=t=>{const c=clamp01(t);return c*c*(3-2*c);};
    const rubber=(over,dim)=>{
     if(!over)return 0;
     const a=Math.abs(over),d=Math.max(48,dim);
     return Math.sign(over)*(1-1/(1+a*0.55/d))*d*0.32;
    };
    const getFoldedDockH=()=>{
     const cs=getComputedStyle(dock);
     const pad=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0)+(parseFloat(cs.borderTopWidth)||0)+(parseFloat(cs.borderBottomWidth)||0);
     const gh=grabber.getBoundingClientRect().height||34;
     return Math.max(46,Math.round(gh+pad));
    };
    const setShadeVars=(stageH,stageOp,listH,listOp,dockOp,dockY=0,dockScale=1,stageScale=1,sheetY=0,dockH=null,grabMb=null,pillW=null)=>{
     const st=getModal().style;
     st.setProperty('--mb513-stage-h',Math.max(0,stageH).toFixed(1)+'px');
     st.setProperty('--mb513-stage-op',clamp01(stageOp).toFixed(3));
     st.setProperty('--mb513-stage-scale',Math.max(0.94,Math.min(1.03,stageScale)).toFixed(4));
     st.setProperty('--mb513-list-h',Math.max(0,listH).toFixed(1)+'px');
     st.setProperty('--mb513-list-op',clamp01(listOp).toFixed(3));
     st.setProperty('--mb513-dock-op',clamp01(dockOp).toFixed(3));
     st.setProperty('--mb513-dock-y',dockY.toFixed(1)+'px');
     st.setProperty('--mb513-dock-scale',Math.max(0.88,Math.min(1.02,dockScale)).toFixed(4));
     st.setProperty('--mb513-sheet-y',sheetY.toFixed(1)+'px');
     if(dockH!==null&&dockH!==undefined)st.setProperty('--mb513-dock-h',Math.max(44,dockH).toFixed(1)+'px');
     else st.removeProperty('--mb513-dock-h');
     if(grabMb!==null&&grabMb!==undefined)st.setProperty('--mb513-grab-mb',Math.max(0,grabMb).toFixed(2)+'px');
     else st.removeProperty('--mb513-grab-mb');
     if(pillW!==null&&pillW!==undefined)st.setProperty('--mb513-pill-w',Math.max(36,pillW).toFixed(1)+'px');
     else st.removeProperty('--mb513-pill-w');
    };
    const cancelShadeRaf=()=>{
     if(vRaf){cancelAnimationFrame(vRaf);vRaf=0;}
     vPending=null;
    };
    const clearShadeVars=()=>{
     cancelShadeRaf();
     if(settleEndFn){dock.removeEventListener('transitionend',settleEndFn);settleEndFn=null;}
     const st=getModal().style;
     ['--mb513-stage-h','--mb513-stage-op','--mb513-stage-scale','--mb513-list-h','--mb513-list-op','--mb513-dock-op','--mb513-dock-y','--mb513-dock-scale','--mb513-sheet-y','--mb513-dock-h','--mb513-grab-mb','--mb513-pill-w','--mb513-settle-ms','--mb513-settle-op-ms'].forEach(k=>st.removeProperty(k));
     document.body.classList.remove('mb513-shade-live','mb513-shade-settle','mb513-is-dragging');
     grabber.classList.remove('is-dragging');
     dock.style.transition='';dock.style.transform='';
    };
    const settleShade=(stageH,stageOp,listH,listOp,dockOp,onDone,dockY=0,dockScale=1,stageScale=1,sheetY=0,durationMs=250,dockH=null,grabMb=null,pillW=null)=>{
     clearTimeout(dock._mb513ShadeT);
     cancelShadeRaf();
     if(settleEndFn){dock.removeEventListener('transitionend',settleEndFn);settleEndFn=null;}
     document.body.classList.remove('mb513-is-dragging');
     grabber.classList.remove('is-dragging');
     if(isReducedMotion()||!document.body.classList.contains('mb513-shade-live')){
      clearShadeVars();
      if(onDone)onDone();
      return;
     }
     const ms=Math.max(175,Math.min(310,Math.round(durationMs)));
     const st=getModal().style;
     st.setProperty('--mb513-settle-ms',ms+'ms');
     st.setProperty('--mb513-settle-op-ms',Math.max(140,ms-35)+'ms');
     document.body.classList.add('mb513-shade-settle');
     void dock.offsetWidth;
     let done=false;
     const finish=()=>{
      if(done)return;
      done=true;
      clearTimeout(dock._mb513ShadeT);
      clearShadeVars();
      if(onDone)onDone();
     };
     settleEndFn=ev=>{if(ev.target===dock&&(ev.propertyName==='transform'||ev.propertyName==='height'))finish();};
     dock.addEventListener('transitionend',settleEndFn);
     setShadeVars(stageH,stageOp,listH,listOp,dockOp,dockY,dockScale,stageScale,sheetY,dockH,grabMb,pillW);
     dock._mb513ShadeT=setTimeout(finish,ms+45);
    };
    const computeSettleMs=(remPx,velPxMs)=>{
     const base=195+Math.min(105,Math.abs(remPx)*0.42);
     const boost=Math.min(75,Math.abs(velPxMs)*95);
     return Math.max(180,Math.min(300,base-boost));
    };
    const grabber=button('',()=>{
     if(suppressGrabClick){suppressGrabClick=false;return;}
     try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const foldedStageRef=Math.min(520,Math.round(vh*0.62));
     const media=getMedia()||getStage();
     const curH=media?media.getBoundingClientRect().height:openStageRef;
     if(document.body.classList.contains('mb513-tray-expanded')){
      if(isReducedMotion()){setTrayOpen(false);return;}
      const curListH=list.getBoundingClientRect().height||Math.round(vh*0.55);
      inDragPreview=true;
      setShadeVars(0,0,curListH,1,0,28,0.95,0.97,0);
      document.body.classList.add('mb513-shade-live');
      void dock.offsetWidth;
      settleShade(openStageRef,1,0,0,1,()=>{inDragPreview=false;setTrayOpen(false,true);},0,1,1,0,260);
      return;
     }
     const willFold=!document.body.classList.contains('mb513-dock-folded');
     if(isReducedMotion()){
      document.body.classList.toggle('mb513-dock-folded',willFold);
      syncGrabberState();
      return;
     }
     const curDockH=dock.getBoundingClientRect().height||0;
     const foldDockRef=getFoldedDockH();
     const unfold=isUnfold();
     const mst=getModal().style;
     if(willFold){
      if(curH>60)lastOpenStageH=curH;
      if(curDockH>80)lastOpenDockH=curDockH;
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      if(unfold){
       mst.setProperty('--mb513-unfold-slot-h',openDockRef.toFixed(1)+'px');
       mst.setProperty('--mb513-folded-offset',foldDelta.toFixed(1)+'px');
      }
      const targetStageH=(curH||openStageRef)+foldDelta;
      setShadeVars(curH||openStageRef,1,0,0,1,0,1,1,0,curDockH||openDockRef,3,52);
      document.body.classList.add('mb513-shade-live');
      void dock.offsetWidth;
      settleShade(targetStageH,1,0,0,0,()=>{
       document.body.classList.add('mb513-dock-folded');
       syncGrabberState();
      },18,0.96,1,unfold?foldDelta:0,255,foldDockRef,0,52);
     }else{
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      const targetStageH=Math.max(openStageRef,(curH||foldedStageRef)-foldDelta);
      setShadeVars(curH||foldedStageRef,1,0,0,0,18,0.96,1,unfold?foldDelta:0,curDockH||foldDockRef,0,52);
      document.body.classList.add('mb513-shade-live');
      void dock.offsetWidth;
      settleShade(targetStageH,1,0,0,1,()=>{
       document.body.classList.remove('mb513-dock-folded');
       mst.removeProperty('--mb513-unfold-slot-h');
       mst.removeProperty('--mb513-folded-offset');
       syncGrabberState();
      },0,1,1,0,255,openDockRef,3,52);
     }
    });
    grabber.className='mb513-dock-grabber';
    grabber.setAttribute('aria-label','전체 프롬프트 · 12탭 스와이프 손잡이');
    grabber.append(
     node('span',null,'mb513-dock-pill',''),
     node('span',null,'mb513-dock-hint','▼ 내려서 이미지창 크게')
    );
    dock.prepend(grabber);
    const abortShadeSwipe=()=>{
     const wasPreview=previewOpened;
     vTrack=false;vDragging=false;suppressGrabClick=false;
     cancelShadeRaf();
     if(wasPreview){previewOpened=false;list.hidden=true;}
     if(!document.body.classList.contains('mb513-dock-folded')){
      const mst=getModal().style;
      mst.removeProperty('--mb513-unfold-slot-h');
      mst.removeProperty('--mb513-folded-offset');
     }
     if(inDragPreview||document.body.classList.contains('mb513-shade-live')||document.body.classList.contains('mb513-is-dragging')){
      clearShadeVars();inDragPreview=false;syncTrayExpandClass();
     }
    };
    dock._mb513AbortSwipe=abortShadeSwipe;
    const applyDragFrame=()=>{
     vRaf=0;
     if(!vPending||!vDragging)return;
     const dy=vPending.dy;
     vPending=null;
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const foldedStageRef=Math.min(520,Math.round(vh*0.62));
     if(dState==='open'){
      if(dy<0&&!tray.hidden){
       if(!previewOpened){
        inDragPreview=true;
        previewOpened=true;
        list.hidden=false;
        paintTray();
        targetListH=Math.min(Math.round(vh*0.68),Math.max(160,list.scrollHeight||260));
       }
       const maxPull=Math.max(startStageH,targetListH,180);
       const raw=-dy;
       const pull=Math.min(maxPull,raw);
       const over=raw>maxPull?rubber(raw-maxPull,110):0;
       const p=clamp01(pull/Math.max(150,startStageH||220));
       const fade=smoothstep((p-0.08)/0.82);
       document.body.classList.add('mb513-shade-live');
       const curStageH=Math.max(0,startStageH-pull);
       const curListH=Math.min(targetListH,pull);
       setShadeVars(curStageH,1-fade,curListH,0.2+fade*0.8,1-fade,p*26,1-p*0.05,1-p*0.03,-over);
      }else if(dy<0&&tray.hidden){
       document.body.classList.add('mb513-shade-live');
       setShadeVars(startStageH,1,0,0,1,0,1,1,rubber(dy,100));
      }else if(dy>0){
       if(previewOpened){
        previewOpened=false;
        list.hidden=true;
       }
       const foldDockRef=getFoldedDockH();
       const openDockRef=startDockH>80?startDockH:(lastOpenDockH>80?lastOpenDockH:212);
       const maxPull=Math.max(120,openDockRef-foldDockRef);
       const pull=Math.min(maxPull,dy);
       const over=dy>maxPull?rubber(dy-maxPull,110):0;
       const p=clamp01(pull/Math.max(120,maxPull));
       const unfold=isUnfold();
       if(unfold){
        const mst=getModal().style;
        mst.setProperty('--mb513-unfold-slot-h',openDockRef.toFixed(1)+'px');
        mst.setProperty('--mb513-folded-offset',maxPull.toFixed(1)+'px');
       }
       const fade=smoothstep((p-0.08)/0.78);
       const pillW=52+Math.sin(p*Math.PI)*12;
       document.body.classList.add('mb513-shade-live');
       setShadeVars(startStageH+pull,1,0,0,1-fade,p*18,1-p*0.04,1,(unfold?pull:0)+over,openDockRef-pull,3*(1-p),pillW);
      }
     }else if(dState==='expanded'){
      if(dy>0){
       inDragPreview=true;
       const maxPull=Math.max(openStageRef,startListH,180);
       const pull=Math.min(maxPull,dy);
       const over=dy>maxPull?rubber(dy-maxPull,110):0;
       const p=clamp01(pull/Math.max(150,openStageRef));
       const fade=smoothstep((p-0.05)/0.85);
       document.body.classList.add('mb513-shade-live');
       const curStageH=Math.min(openStageRef,pull);
       const curListH=Math.max(0,startListH-pull);
       setShadeVars(curStageH,fade,curListH,1-fade*0.92,fade,(1-p)*28,0.95+p*0.05,0.97+p*0.03,over);
      }else if(dy<0){
       document.body.classList.add('mb513-shade-live');
       setShadeVars(0,0,startListH,1,0,26,0.95,0.97,rubber(dy,96));
      }
     }else if(dState==='folded'){
      const foldDockRef=getFoldedDockH();
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      if(dy<0){
       const maxPull=Math.max(120,openDockRef-foldDockRef);
       const raw=-dy;
       const pull=Math.min(maxPull,raw);
       const over=raw>maxPull?rubber(raw-maxPull,110):0;
       const p=clamp01(pull/Math.max(120,maxPull));
       const unfold=isUnfold();
       const fade=smoothstep((p-0.08)/0.82);
       const pillW=52+Math.sin(p*Math.PI)*12;
       document.body.classList.add('mb513-shade-live');
       setShadeVars(Math.max(openStageRef,startStageH-pull),1,0,0,fade,(1-p)*18,0.96+p*0.04,1,(unfold?Math.max(0,maxPull-pull):0)-over,foldDockRef+pull,3*p,pillW);
      }else if(dy>0){
       const unfold=isUnfold();
       const maxPull=Math.max(120,openDockRef-foldDockRef);
       document.body.classList.add('mb513-shade-live');
       setShadeVars(startStageH,1,0,0,0,18,0.96,1,(unfold?maxPull:0)+rubber(dy,96),foldDockRef,0,52);
      }
     }
    };
    const onSwipeStart=e=>{
     if(e.touches.length!==1||document.body.classList.contains('mb513-tag-dragging'))return;
     vFromList=e.currentTarget===list;
     const expanded=document.body.classList.contains('mb513-tray-expanded');
     const folded=document.body.classList.contains('mb513-dock-folded');
     if(vFromList&&(!expanded||list.scrollTop>1))return;
     clearTimeout(dock._mb513ShadeT);
     cancelShadeRaf();
     if(document.body.classList.contains('mb513-shade-settle')){
      clearShadeVars();
      if(inDragPreview){inDragPreview=false;syncTrayExpandClass();}
     }
     vx0=e.touches[0].clientX;
     vy0=vLastY=e.touches[0].clientY;
     vLastT=performance.now();vVel=0;
     vTrack=true;vDragging=false;previewOpened=false;targetListH=0;
     dState=expanded?'expanded':(folded?'folded':'open');
     const media=getMedia()||getStage();
     startStageH=media?media.getBoundingClientRect().height:0;
     startDockH=dock.getBoundingClientRect().height||0;
     if(dState==='open'&&startStageH>60)lastOpenStageH=startStageH;
     if(dState==='open'&&startDockH>80)lastOpenDockH=startDockH;
     startListH=!list.hidden?list.getBoundingClientRect().height:0;
    };
    const onSwipeMove=e=>{
     if(document.body.classList.contains('mb513-tag-dragging')){abortShadeSwipe();return;}
     if(!vTrack||!e.touches.length)return;
     const cy=e.touches[0].clientY,cx=e.touches[0].clientX;
     const dx=cx-vx0,dy=cy-vy0;
     const now=performance.now(),dt=now-vLastT;
     if(dt>0&&dt<80){
      const inst=(cy-vLastY)/dt;
      vVel=vVel*0.35+inst*0.65;
     }else if(dt>=80){
      vVel=0;
     }
     vLastY=cy;vLastT=now;
     if(!vDragging){
      if(Math.abs(dy)<6)return;
      if(vFromList&&dy<=0){vTrack=false;return;}
      if(Math.abs(dy)<=Math.abs(dx)*1.05){vTrack=false;return;}
      vDragging=true;
      suppressGrabClick=true;
      document.body.classList.add('mb513-is-dragging');
      grabber.classList.add('is-dragging');
     }
     if(isReducedMotion())return;
     vPending={dy};
     if(!vRaf)vRaf=requestAnimationFrame(applyDragFrame);
    };
    const finishCancel=()=>{
     cancelShadeRaf();
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const ms=computeSettleMs(Math.abs(vLastY-vy0),vVel);
     const foldDockRef=getFoldedDockH();
     const openDockRef=startDockH>80?startDockH:(lastOpenDockH>80?lastOpenDockH:212);
     if(dState==='open'){
      settleShade(startStageH||openStageRef,1,0,0,1,()=>{
       inDragPreview=false;
       if(previewOpened){previewOpened=false;list.hidden=true;}
       const mst=getModal().style;
       mst.removeProperty('--mb513-unfold-slot-h');
       mst.removeProperty('--mb513-folded-offset');
       syncTrayExpandClass();
      },0,1,1,0,ms,previewOpened?null:openDockRef,3,52);
     }else if(dState==='expanded'){
      settleShade(0,0,startListH||Math.round(vh*0.55),1,0,()=>{
       inDragPreview=false;
       syncTrayExpandClass();
      },26,0.95,0.97,0,ms);
     }else{
      const unfold=isUnfold();
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      settleShade(startStageH||Math.min(520,Math.round(vh*0.62)),1,0,0,0,()=>{
       inDragPreview=false;
       syncGrabberState();
      },18,0.96,1,unfold?foldDelta:0,ms,foldDockRef,0,52);
     }
     setTimeout(()=>{suppressGrabClick=false;},60);
    };
    const onSwipeCancel=()=>{
     if(!vTrack)return;
     vTrack=false;vDragging=false;
     finishCancel();
    };
    const onSwipeEnd=e=>{
     if(document.body.classList.contains('mb513-tag-dragging')){abortShadeSwipe();return;}
     if(!vTrack||!e.changedTouches.length)return;
     vTrack=false;
     cancelShadeRaf();
     const wasDrag=vDragging;vDragging=false;
     const dx=e.changedTouches[0].clientX-vx0,dy=e.changedTouches[0].clientY-vy0;
     const freshVel=(performance.now()-vLastT)<90?vVel:0;
     const flickDown=freshVel>=0.35&&dy>=18;
     const flickUp=freshVel<=-0.35&&dy<=-18;
     const isAlignedFlick=(dy>0&&flickDown)||(dy<0&&flickUp);
     const reversedFlick=(dy>0&&freshVel<=-0.45)||(dy<0&&freshVel>=0.45);
     const passed=(Math.abs(dy)>=42||isAlignedFlick)&&!reversedFlick&&Math.abs(dy)>Math.abs(dx)*1.15;
     if(!wasDrag||!passed){
      if(wasDrag)finishCancel();
      return;
     }
     const vh=window.innerHeight||660;
     const openStageRef=lastOpenStageH>60?lastOpenStageH:Math.round(vh*0.36);
     const foldedStageRef=Math.min(520,Math.round(vh*0.62));
     const haptic=()=>{try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}};
     if(dState==='expanded'&&dy>0){
      haptic();
      settleShade(openStageRef,1,0,0,1,()=>{
       inDragPreview=false;
       setTrayOpen(false,true);
      },0,1,1,0,computeSettleMs(Math.max(0,openStageRef-dy),freshVel));
     }else if(dState==='open'&&dy<0&&!tray.hidden){
      haptic();
      const finalListH=targetListH||Math.min(Math.round(vh*0.68),Math.max(180,list.scrollHeight||280));
      settleShade(0,0,finalListH,1,0,()=>{
       inDragPreview=false;
       previewOpened=false;
       setTrayOpen(true,true);
      },26,0.95,0.97,0,computeSettleMs(Math.max(0,finalListH+dy),freshVel));
     }else if(dState==='open'&&dy>0){
      haptic();
      const unfold=isUnfold();
      const foldDockRef=getFoldedDockH();
      const openDockRef=startDockH>80?startDockH:(lastOpenDockH>80?lastOpenDockH:212);
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      if(unfold){
       const mst=getModal().style;
       mst.setProperty('--mb513-unfold-slot-h',openDockRef.toFixed(1)+'px');
       mst.setProperty('--mb513-folded-offset',foldDelta.toFixed(1)+'px');
      }
      const targetStageH=startStageH+foldDelta;
      const rem=Math.max(0,foldDelta-dy);
      settleShade(targetStageH,1,0,0,0,()=>{
       inDragPreview=false;
       previewOpened=false;
       document.body.classList.add('mb513-dock-folded');
       syncGrabberState();
      },18,0.96,1,unfold?foldDelta:0,computeSettleMs(rem,freshVel),foldDockRef,0,52);
     }else if(dState==='folded'&&dy<0){
      haptic();
      const foldDockRef=getFoldedDockH();
      const openDockRef=lastOpenDockH>80?lastOpenDockH:212;
      const foldDelta=Math.max(120,openDockRef-foldDockRef);
      const targetStageH=Math.max(openStageRef,startStageH-foldDelta);
      const rem=Math.max(0,foldDelta+dy);
      settleShade(targetStageH,1,0,0,1,()=>{
       inDragPreview=false;
       document.body.classList.remove('mb513-dock-folded');
       const mst=getModal().style;
       mst.removeProperty('--mb513-unfold-slot-h');
       mst.removeProperty('--mb513-folded-offset');
       syncGrabberState();
      },0,1,1,0,computeSettleMs(rem,freshVel),openDockRef,3,52);
     }else{
      finishCancel();
      return;
     }
     setTimeout(()=>{suppressGrabClick=false;},60);
    };
    [grabber,summary,list].forEach(el=>{
     el.addEventListener('touchstart',onSwipeStart,{passive:true});
     el.addEventListener('touchmove',onSwipeMove,{passive:true});
     el.addEventListener('touchcancel',onSwipeCancel,{passive:true});
     el.addEventListener('touchend',onSwipeEnd,{passive:true});
    });
    syncGrabberState();
   }
   function paintTray(){
    if(!dock.isConnected)return;
    const items=TAB_TAG_IDS.flatMap(id=>(state.tabTags[id]||[]).map(item=>({item,id,arr:state.tabTags[id]})));
    const presets=new Map(listCustomChips().map(c=>[c.id,c]));
    function collect(ids,slotNo){
     for(const key of ids){
      const chip=presets.get(key);
      if(chip)items.push({chip,id:chip.cat,slotNo});
     }
    }
    collect(state.activeCustom);
    castSlots.forEach((slot,i)=>{
     for(const id of personTabs){
      const arr=slot.targets?.[id]||[];
      for(const item of arr)items.push({item,id,arr,slotNo:i+1});
     }
     collect(slot.presetIds,i+1);
    });
    tray.hidden=!items.length;
    if(tray.hidden)list.hidden=true;
    syncTrayExpandClass();
    const scroll=list.scrollTop;
    list.replaceChildren();
    const labels=[];
    const trayGroups=[];
    const trayGroupMap=new Map();
    const getGroupMeta=(slotNo,id)=>{
     if(id==='uc'&&!slotNo)return {key:'uc',scope:'uc',title:'제외 (UC)',order:999};
     if(slotNo){
      const sl=castSlots[slotNo-1];
      const lbl=typeof getCastSlotLabel==='function'?getCastSlotLabel(sl,slotNo-1):('캐릭 '+slotNo);
      const scope=slotNo===1?'c1':(slotNo===2?'c2':'c3');
      return {key:'slot-'+slotNo,scope,title:lbl,order:10+slotNo};
     }
     return {key:'common',scope:'common',title:'공용 (전체)',order:0};
    };
    for(const entry of items){
     const {item,id,slotNo,chip}=entry;
     const badge=[slotNo||'',id==='uc'?'제외':'',chip?'프리셋':''].filter(Boolean).join('·');
     const prefix=badge?'['+badge+'] ':'';
     labels.push(prefix+(chip?chip.name:formatWeightedTag(item)));
     if(list.hidden)continue;
     const gm=getGroupMeta(slotNo,id);
     let grp=trayGroupMap.get(gm.key);
     if(!grp){grp={...gm,entries:[]};trayGroupMap.set(gm.key,grp);trayGroups.push(grp);}
     grp.entries.push(entry);
    }
    trayGroups.sort((a,b)=>a.order-b.order);
    for(const grp of trayGroups){
     const sec=node('div',null,'mb512-tray-grp');
     sec.dataset.scope=grp.scope;
     sec.dataset.scopeKey=grp.key==='common'?'common':(grp.key==='uc'?'uc':'slot-'+(parseInt(grp.key.slice(5),10)-1));
     sec.dataset.scopeLabel=grp.title;
     const head=node('div',null,'mb512-tray-grp-head');
     head.append(
      node('span',null,'mb512-tray-grp-pill',grp.title),
      node('span',null,'mb512-tray-grp-cnt',grp.entries.length+'개')
     );
     sec.append(head);
     for(const {item,id,arr,slotNo,chip} of grp.entries){
      const badge=[chip?'프리셋':''].filter(Boolean).join('·');
      const prefix=badge?'['+badge+'] ':'';
      const row=node('div',null,'mb551-tray-row');
      row.dataset.tab=id;
      row.dataset.scope=grp.scope;
      if(id==='uc')row.classList.add('mb550-tray-uc');
      if(!chip&&item?.disabled)row.classList.add('is-disabled');
     const nameEl=node('div',null,'mb551-tray-name');
     if(chip){
      nameEl.append(node('span',null,'mb562-tag-primary',prefix+chip.name));
      const sub=chip.tags||chip.neg||'';
      if(sub)nameEl.append(node('small',null,'mb562-tag-secondary',sub));
     }else{
      appendSearchTagLabel(nameEl,item.tag,getKoForTag(item.tag),{prefix,displayTag:formatWeightedTag(item)});
     }
     if(!chip&&item&&arr){
      nameEl.classList.add('mb513-lp-target');
      const curScopeKey=(id==='uc'&&!slotNo)?'uc':(slotNo?'slot-'+(slotNo-1):'common');
      const moveItemTo=(targetKey,targetLabel)=>{
       if(!row.isConnected||!arr.includes(item))return;
       const srcIdx=arr.indexOf(item);
       if(srcIdx<0)return;
       let destArr=null;
       if(targetKey==='common'){
        const destTab=(id==='uc'||!TAB_TAG_IDS.includes(id))?'action':id;
        if(!Array.isArray(state.tabTags[destTab]))state.tabTags[destTab]=[];
        destArr=state.tabTags[destTab];
       }else if(targetKey==='uc'){
        if(!Array.isArray(state.tabTags.uc))state.tabTags.uc=[];
        destArr=state.tabTags.uc;
       }else if(targetKey.startsWith('slot-')){
        const sIdx=parseInt(targetKey.slice(5),10);
        const sl=castSlots[sIdx];
        if(!sl)return;
        if(!sl.targets)sl.targets={};
        const destTab=personTabs.includes(id)?id:'action';
        if(!Array.isArray(sl.targets[destTab]))sl.targets[destTab]=[];
        destArr=sl.targets[destTab];
       }
       if(!destArr||destArr===arr)return;
       pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
       const [moved]=arr.splice(srcIdx,1);
       if(targetKey==='common'||targetKey==='uc')delete moved.role;
       const exists=destArr.some(x=>normKey(x.tag)===normKey(moved.tag));
       if(!exists)destArr.push(moved);
       saveTabTags();
       window.generate?.();
       paintTray();
       changed();
       window.rdRefreshCanvasQuickSheet?.();
       window.rdToast?.(exists?targetLabel+'에 이미 있어 정리했어요':targetLabel+'(으)로 옮겼어요','ok');
      };
      const showMovePop=()=>{
       const old=$('mb513-move-pop');if(old){old._closeMove?.();old.remove();}
       const pop=ep(node('div','mb513-move-pop','mb513-move-pop'));
       pop.setAttribute('role','menu');
       pop.setAttribute('aria-label','태그 분류 이동');
       let armT=0,off=null;
       const closePop=()=>{
        if(armT){clearTimeout(armT);armT=0;}
        if(off){document.removeEventListener('pointerdown',off,true);off=null;}
        row.classList.remove('mb513-lp-arming');
        pop.remove();
       };
       pop._closeMove=closePop;
       pop.append(node('span',null,'mb513-move-lbl','분류 이동'));
       const opts=[{key:'common',label:'공용 (전체)',scope:'common'}];
       castSlots.forEach((sl,si)=>{
        const lbl=typeof getCastSlotLabel==='function'?getCastSlotLabel(sl,si):('캐릭 '+(si+1));
        opts.push({key:'slot-'+si,label:lbl,scope:si===0?'c1':(si===1?'c2':'c3')});
       });
       opts.push({key:'uc',label:'제외 (UC)',scope:'uc'});
       for(const opt of opts){
        const isCur=opt.key===curScopeKey;
        const mb=button(opt.label,()=>{
         closePop();
         if(!isCur)moveItemTo(opt.key,opt.label);
        });
        mb.className='mb513-move-btn';
        mb.dataset.scope=opt.scope;
        mb.disabled=isCur;
        if(isCur)mb.setAttribute('aria-current','true');
        pop.append(mb);
       }
       const cancelBtn=button('닫기',closePop);
       cancelBtn.className='mb513-move-cancel';
       pop.append(cancelBtn);
       row.append(pop);
       armT=setTimeout(()=>{armT=0;if(!pop.isConnected)return;off=e=>{if(!pop.contains(e.target))closePop();};document.addEventListener('pointerdown',off,true);},20);
      };
      let lpTimer=0,lpX=0,lpY=0,dragActive=false,dragMoved=false;
      let ghostEl=null,dropBarEl=null,hoverKey='',hoverLabel='';
      const cleanupDrag=()=>{
       dragActive=false;dragMoved=false;hoverKey='';hoverLabel='';
       row.classList.remove('mb513-lp-arming','mb513-drag-source');
       document.body.classList.remove('mb513-tag-dragging');
       if(ghostEl){ghostEl.remove();ghostEl=null;}
       if(dropBarEl){dropBarEl.remove();dropBarEl=null;}
       for(const el of document.querySelectorAll('.mb513-drop-over'))el.classList.remove('mb513-drop-over');
      };
      const startTagDrag=(cx,cy)=>{
       tray.closest('#mb332-canvas-dock')?._mb513AbortSwipe?.();
       dragActive=true;dragMoved=false;hoverKey='';hoverLabel='';
       row.classList.remove('mb513-lp-arming');
       row.classList.add('mb513-drag-source');
       document.body.classList.add('mb513-tag-dragging');
       const oldBar=$('mb513-drop-bar');if(oldBar)oldBar.remove();
       const oldGhost=$('mb513-drag-ghost');if(oldGhost)oldGhost.remove();
       dropBarEl=ep(node('div','mb513-drop-bar','mb513-drop-bar'));
       const opts=[{key:'common',label:'공용',full:'공용 (전체)',scope:'common'}];
       castSlots.forEach((sl,si)=>{
        const lbl=typeof getCastSlotLabel==='function'?getCastSlotLabel(sl,si):('캐릭 '+(si+1));
        opts.push({key:'slot-'+si,label:lbl,full:lbl,scope:si===0?'c1':(si===1?'c2':'c3')});
       });
       opts.push({key:'uc',label:'제외',full:'제외 (UC)',scope:'uc'});
       for(const opt of opts){
        const pill=node('div',null,'mb513-drop-pill'+(opt.key===curScopeKey?' is-current':''),opt.label);
        pill.dataset.scope=opt.scope;
        pill.dataset.scopeKey=opt.key;
        pill.dataset.scopeLabel=opt.full;
        dropBarEl.append(pill);
       }
       tray.prepend(dropBarEl);
       ghostEl=ep(node('div','mb513-drag-ghost','mb513-drag-ghost'));
       const koLbl=getKoForTag(item.tag);
       ghostEl.append(
        node('span',null,'mb513-ghost-ko',koLbl||item.tag),
        node('small',null,'mb513-ghost-en',formatWeightedTag(item))
       );
       document.body.append(ghostEl);
       ghostEl.style.transform='translate3d('+Math.round(cx-60)+'px,'+Math.round(cy-28)+'px,0) scale(1.04)';
      };
      const updateTagDrag=(cx,cy)=>{
       if(!dragActive||!ghostEl)return;
       if(Math.abs(cx-lpX)>10||Math.abs(cy-lpY)>10)dragMoved=true;
       ghostEl.style.transform='translate3d('+Math.round(cx-60)+'px,'+Math.round(cy-28)+'px,0) scale(1.04)';
       for(const el of document.querySelectorAll('.mb513-drop-over'))el.classList.remove('mb513-drop-over');
       hoverKey='';hoverLabel='';
       const hit=(el)=>{
        const r=el.getBoundingClientRect();
        return cx>=r.left&&cx<=r.right&&cy>=r.top&&cy<=r.bottom;
       };
       let matched=null;
       if(dropBarEl){
        for(const pill of dropBarEl.querySelectorAll('.mb513-drop-pill')){
         if(hit(pill)){matched=pill;break;}
        }
       }
       if(!matched){
        for(const gEl of list.querySelectorAll('.mb512-tray-grp[data-scope-key]')){
         if(hit(gEl)){matched=gEl;break;}
        }
       }
       if(matched){
        const k=matched.dataset.scopeKey||'';
        if(k&&k!==curScopeKey){
         matched.classList.add('mb513-drop-over');
         hoverKey=k;
         hoverLabel=matched.dataset.scopeLabel||matched.textContent.trim();
        }
       }
      };
      const clearLp=()=>{if(lpTimer){clearTimeout(lpTimer);lpTimer=0;}row.classList.remove('mb513-lp-arming');};
      const onDocMove=e=>{
       if(!dragActive)return;
       const pt=e.touches?e.touches[0]:e;
       if(!pt)return;
       if(e.cancelable)e.preventDefault();
       e.stopPropagation();
       updateTagDrag(pt.clientX,pt.clientY);
      };
      const onDocEnd=()=>{
       document.removeEventListener('pointermove',onDocMove,true);
       document.removeEventListener('pointerup',onDocEnd,true);
       document.removeEventListener('pointercancel',onDocEnd,true);
       document.removeEventListener('touchmove',onDocMove,true);
       document.removeEventListener('touchend',onDocEnd,true);
       document.removeEventListener('touchcancel',onDocEnd,true);
       if(!dragActive)return;
       const k=hoverKey,lbl=hoverLabel,moved=dragMoved;
       cleanupDrag();
       if(k&&k!==curScopeKey){
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        moveItemTo(k,lbl);
       }else if(!moved){
        showMovePop();
       }
      };
      nameEl.addEventListener('pointerdown',e=>{
       if(e.button&&e.button!==0)return;
       lpX=e.clientX;lpY=e.clientY;
       row.classList.add('mb513-lp-arming');
       lpTimer=setTimeout(()=>{
        lpTimer=0;
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        startTagDrag(lpX,lpY);
        document.addEventListener('pointermove',onDocMove,true);
        document.addEventListener('pointerup',onDocEnd,true);
        document.addEventListener('pointercancel',onDocEnd,true);
        document.addEventListener('touchmove',onDocMove,{capture:true,passive:false});
        document.addEventListener('touchend',onDocEnd,true);
        document.addEventListener('touchcancel',onDocEnd,true);
       },300);
      });
      nameEl.addEventListener('pointermove',e=>{
       if(lpTimer&&(Math.abs(e.clientX-lpX)>10||Math.abs(e.clientY-lpY)>10))clearLp();
      });
      nameEl.addEventListener('pointerup',clearLp);
      nameEl.addEventListener('pointercancel',clearLp);
      nameEl.addEventListener('contextmenu',e=>{
       e.preventDefault();
       clearLp();
       if(!dragActive){
        try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
        showMovePop();
       }
      });
     }
     row.append(nameEl);
     if(slotNo&&!chip&&typeof roleStepButton==='function'){
      row.append(roleStepButton(item,paintTray,changed));
     }
     if(!chip&&item){
      const isOff=!!item.disabled;
      const tgl=button(isOff?'OFF':'ON',()=>{
       if(!row.isConnected||(arr&&!arr.includes(item)))return;
       pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
       if(item.disabled)delete item.disabled;
       else item.disabled=true;
       try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
       saveTabTags();
       window.generate?.();
       paintTray();
       changed();
       window.rdRefreshCanvasQuickSheet?.();
      });
      tgl.className='mb513-toggle-btn'+(isOff?' is-off':'');
      tgl.setAttribute('aria-pressed',String(!isOff));
      tgl.setAttribute('aria-label',(isOff?'태그 활성화: ':'태그 비활성화: ')+item.tag);
      tgl.title=isOff?'비활성화됨 (눌러서 다시 적용)':'활성화됨 (눌러서 임시 끄기)';
      row.append(tgl);
     }
     const act=fn=>()=>{
      if(!row.isConnected||arr&&!arr.includes(item))return;
      pushUndo(slotNo?CAST_SLOTS_KEY:chip?CUSTOM_ACTIVE_KEY:TAB_TAGS_KEY,true);
      if(chip){
       if(slotNo)toggleCastSlotPreset(slotNo-1,chip.id);
       else window.rdMb401Codex.toggleCustomChip(chip.id);
      }else{fn();saveTabTags();window.generate?.();}
      changed();window.rdRefreshCanvasQuickSheet?.();
     };
     const weighted=!chip&&Math.abs(item.weight-1)>=0.005;
     const controls=chip?[]:[
      ['−','가중치 내리기',()=>{item.weight=setLiveWeight(stepWeight(item,-0.05));},'mb564-tray-wt-btn'],
      [item.weight.toFixed(2),'기본 가중치로 되돌리기',()=>{item.weight=1;},'mb564-tray-wt-val'+(weighted?' is-weighted':'')],
      ['+','가중치 올리기',()=>{item.weight=setLiveWeight(stepWeight(item,0.05));},'mb564-tray-wt-btn']
     ];
     controls.push(['×',chip?'프리셋 해제':'태그 삭제',()=>arr.splice(arr.indexOf(item),1),'mb564-tray-del']);
     for(const [txt,aria,fn,cls] of controls){
      const ctl=button(txt,act(fn));ctl.setAttribute('aria-label',aria);
      if(cls)ctl.className=cls;
      if(txt!=='×')ctl.disabled=item.weight===(txt==='−'?stepWeight(item,-0.05):txt==='+'?stepWeight(item,0.05):1);
       if(cls&&cls.includes('mb564-tray-wt-val')){
        let lpT=0;
        const showSnap=()=>{
         const old=$('mb570-wt-snap');if(old){old._closeSnap?.();old.remove();}
         const pop=ep(node('div','mb570-wt-snap','mb570-wt-snap'));
         let armT=0,off=null;
         const closePop=()=>{
          if(armT){clearTimeout(armT);armT=0;}
          if(off){document.removeEventListener('pointerdown',off,true);off=null;}
          pop.remove();
         };
         pop._closeSnap=closePop;
         for(const v of [0.85,1.00,1.15,1.30,1.50]){
          const sb=button(v.toFixed(2),()=>{
           if(!row.isConnected||(arr&&!arr.includes(item))){closePop();return;}
           pushUndo(slotNo?CAST_SLOTS_KEY:TAB_TAGS_KEY,true);
           item.weight=setLiveWeight(v);
           closePop();
           saveTabTags();
           window.generate?.();
           paintTray();
           changed();
           window.rdRefreshCanvasQuickSheet?.();
          });
          if(Math.abs(item.weight-v)<0.01)sb.setAttribute('aria-pressed','true');
          pop.append(sb);
         }
         row.append(pop);
         armT=setTimeout(()=>{armT=0;if(!pop.isConnected)return;off=e=>{if(!pop.contains(e.target))closePop();};document.addEventListener('pointerdown',off,true);},20);
        };
        ctl.addEventListener('pointerdown',()=>{lpT=setTimeout(()=>{lpT=0;window.AndroidBridge?.hapticKind?.('step','normal');showSnap();},380);});
        ctl.addEventListener('pointerup',()=>{if(lpT){clearTimeout(lpT);lpT=0;}});
        ctl.addEventListener('pointercancel',()=>{if(lpT){clearTimeout(lpT);lpT=0;}});
        ctl.addEventListener('contextmenu',e=>{e.preventDefault();showSnap();});
       }
       row.append(ctl);
      }
      sec.append(row);
     }
     list.append(sec);
    }
    const tokLimit=typeof getModelTokenLimit==='function'?getModelTokenLimit().limit:1471;
    const activeItems=items.filter(it=>it.chip||!it.item?.disabled);
    const posItems=activeItems.filter(it=>it.id!=='uc');
    const tokSrc=(posItems.length?posItems:activeItems).map(it=>it.chip?(it.chip.tags||it.chip.name||''):(it.item?.tag||it.tag||it.text||'')).filter(Boolean).join(', ');
    const estTok=tokSrc?(typeof estimateT5Tokens==='function'?estimateT5Tokens(tokSrc):Math.ceil(tokSrc.trim().split(/[\s_,]+/).filter(Boolean).length*1.35)):0;
    const nearAt=Math.round(tokLimit*0.8);
    const cntLbl=activeItems.length===items.length?(items.length+'개'):(activeItems.length+'/'+items.length+'개');
    summary.textContent='전체 프롬프트 ('+cntLbl+') · '+estTok+'/'+tokLimit+' tok'+(list.hidden?' ▾':' ▴');
    summary.dataset.tokWarn=estTok>tokLimit?'over':(estTok>nearAt?'near':'ok');
    summary.setAttribute('aria-label','전체 프롬프트 ('+items.length+'개 태그 '+(list.hidden?'펼치기':'접기')+')');
    summary.setAttribute('aria-expanded',String(!list.hidden));
    /* v5.15.0: Actual NAI Transmission Prompt Preview */
    let rawDet=list.querySelector('.mb515-raw-preview');
    const wasRawOpen=rawDet?rawDet.open:Boolean(list._mb515RawOpen);
    const outBoxes=[...document.querySelectorAll('#output-blocks .output-box')];
    const boxText=b=>String(b?.querySelector('.output-text,textarea,pre')?.value??b?.querySelector('.output-text,textarea,pre')?.textContent??'').trim();
    const mainBox=outBoxes.find(b=>!/^\[Character\s+\d/i.test(b.querySelector('.output-title')?.textContent||'')&&!/UC|부정|Undesired/i.test(b.querySelector('.output-title')?.textContent||''))||outBoxes[0];
    let rawPayload={pos:boxText(mainBox),neg:(typeof window.getEffectiveMainUC==='function'?String(window.getEffectiveMainUC()||''):'').trim(),chars:[]};
    if(!rawPayload.pos&&items.length){
     rawPayload.pos=items.filter(it=>it.id!=='uc'&&(it.chip||!it.item?.disabled)).map(it=>it.chip?(it.chip.tags||it.chip.name||''):formatWeightedTag(it.item||{tag:it.tag||it.text,weight:1})).filter(Boolean).join(', ');
    }
    try{
     if(typeof applyCastOverlay==='function')rawPayload=applyCastOverlay(rawPayload,{includeBuilderGrid:false});
    }catch(_){}
    const mainPos=String(rawPayload.pos||'').trim();
    const mainUc=String(rawPayload.neg||'').trim();
    const charList=Array.isArray(rawPayload.chars)?rawPayload.chars.filter(c=>String(c?.text||'').trim()):[];
    if(mainPos||mainUc||charList.length){
     const det=node('details',null,'mb515-raw-preview');
     det.open=wasRawOpen;
     det.addEventListener('toggle',()=>{list._mb515RawOpen=det.open;});
     const sum=node('summary',null,'mb515-raw-summary','실제 전송 프롬프트 미리보기 (NAI 전송본)');
     const bodyBox=node('div',null,'mb515-raw-body');
     const posHead=node('div',null,'mb515-raw-head');
     posHead.append(node('span',null,'mb515-raw-lbl','Base Positive (전송본)'));
     const copyBtn=button('복사',()=>{
      if(navigator.clipboard?.writeText){navigator.clipboard.writeText(mainPos).then(()=>window.rdToast?.('전송 프롬프트를 복사했어요','ok'),()=>{});}
     });
     copyBtn.className='mb515-raw-copy';
     posHead.append(copyBtn);
     bodyBox.append(posHead,node('pre',null,'mb515-raw-pre',mainPos||'(비어 있음)'));
     charList.forEach((ch,ci)=>{
      bodyBox.append(node('span',null,'mb515-raw-lbl','Character '+(ci+1)),node('pre',null,'mb515-raw-pre',String(ch.text||'').trim()));
     });
     if(mainUc){
      bodyBox.append(node('span',null,'mb515-raw-lbl','Undesired Content (UC)'),node('pre',null,'mb515-raw-pre is-uc',mainUc));
     }
     det.append(sum,bodyBox);
     list.append(det);
    }
    list.scrollTop=scroll;
   }
   return paintTray;
  }
  function setLiveWeight(n){return Math.max(-3,Math.min(3,Math.round(n*20)/20));}
  const AI_SEARCH_CFG_KEY='mb_ai_search_cfg_v1';
  let aiConfigGeneration=0;
  const proPanels=new Set();
  function refreshProPanels(){
   for(const p of proPanels){if(p.panel.isConnected)p.refresh();else proPanels.delete(p);}
  }
  function validAiConfig(raw){
   if(!raw||typeof raw.endpoint!=='string'||typeof raw.model!=='string'||!raw.model.trim()||raw.model.length>120)throw new Error('주소와 모델명을 확인해 주세요');
   if(raw.endpoint.length>500)throw new Error('주소가 너무 길어요');
   let u;try{u=new URL(raw.endpoint.trim());}catch(_){throw new Error('올바른 전체 URL을 입력해 주세요');}
   const loop=['127.0.0.1','localhost','[::1]'].includes(u.hostname);
   if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||loop&&u.protocol==='http:'))throw new Error('외부 서버에는 HTTPS 주소만 사용할 수 있어요');
   const key=typeof raw.key==='string'?raw.key.trim():'';
   if(key.length>2048||/[\r\n]/.test(key))throw new Error('키 형식을 확인해 주세요');
   return {endpoint:u.href,model:raw.model.trim(),key,loop};
  }
  function loadAiConfig(){
   try{return validAiConfig(JSON.parse(localStorage.getItem(AI_SEARCH_CFG_KEY)||'null'));}catch(_){return null;}
  }
  async function aiQuery(cfg,query,signal){
   const abort=new AbortController();
   const forward=()=>abort.abort();
   if(signal?.aborted)forward();else signal?.addEventListener('abort',forward,{once:true});
   let timeout=false;
   const timer=setTimeout(()=>{timeout=true;abort.abort();},15000);
   try{
    let res;
    try{
     const headers={'Content-Type':'application/json'};
     if(cfg.key)headers.Authorization='Bearer '+cfg.key;
     res=await fetch(cfg.endpoint,{method:'POST',headers,signal:abort.signal,credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
      body:JSON.stringify({model:cfg.model,stream:false,messages:[
       {role:'system',content:'Return only a JSON array of at most 8 short English illustration tags. Each element is either a tag string or an object {tag, slot, role}. Optional slot is 1–6 and optional role is source, target, or mutual. No explanations.'},
       {role:'user',content:String(query).slice(0,500)}
      ],temperature:0.2})});
    }catch(e){
     if(timeout)throw new Error('AI 응답 시간 초과 (15초)');
     if(signal?.aborted)throw new Error('요청 취소');
     throw new Error(cfg.loop?'로컬 서버 실행·CORS·HTTPS의 로컬 HTTP 접근 권한을 확인해 주세요':'AI 서버 연결 또는 CORS 설정을 확인해 주세요');
    }
    if(!res.ok)throw new Error('AI 서버 응답 오류 ('+res.status+')');
    const reader=res.body?.getReader();
    if(!reader)throw new Error('AI 응답이 비어 있어요');
    const decoder=new TextDecoder();let txt='',size=0;
    while(true){
     let packet;try{packet=await reader.read();}catch(_){throw new Error('AI 응답을 받는 중 연결이 끊겼어요');}
     const {done,value}=packet;
     if(done)break;
     if((size+=value.byteLength)>65536){abort.abort();throw new Error('AI 응답이 너무 커요');}
     txt+=decoder.decode(value,{stream:true});
    }
    txt+=decoder.decode();
    let list;
    try{
     const o=JSON.parse(txt),content=o?.choices?.[0]?.message?.content;
     if(typeof content!=='string')throw new Error();
     const cleaned=content.replace(/<think>[\s\S]*?<\/think>/gi,'').trim().replace(/^```(?:json)?\s*|\s*```$/gi,'');
     try{list=JSON.parse(cleaned);}catch(_){
      const m=cleaned.match(/\[[\s\S]*\]/);
      if(!m)throw new Error();
      list=JSON.parse(m[0]);
     }
     if(!Array.isArray(list))throw new Error();
    }catch(_){throw new Error('AI가 태그 배열을 보내지 않았어요');}
    const suggestions=new Map();
    for(const item of list.slice(0,8)){
     const val=typeof item==='string'?item:item?.tag;
     if(typeof val!=='string'||!/^[a-z\d][a-z\d _'().-]{0,75}$/i.test(val.trim()))continue;
     const tag=dispTag(val).toLowerCase(),r=smartByTag.get(tag),label=r?.nai||r?.tag||tag;
     if(suggestions.has(label))continue;
     const si=item?.slot;
     const slot=Number.isInteger(si)&&si>=1&&si<=6?si:null;
     const role=['source','target','mutual'].includes(item?.role)?item.role:null;
     suggestions.set(label,{tag:label,known:!!r,slot,role});
    }
    if(!suggestions.size)throw new Error('담을 수 있는 AI 태그가 없어요');
    return [...suggestions.values()];
   }catch(e){if(timeout)throw new Error('AI 응답 시간 초과 (15초)');throw e;}
   finally{clearTimeout(timer);signal?.removeEventListener('abort',forward);}
  }
  function installAiSearchSettings(){
   const settings=$('rd-v30-settings');
   if(!settings||settings.querySelector('.mb560-ai-settings'))return;
   const api=[...settings.querySelectorAll('.r25-settings-group')].find(el=>el.querySelector('h3')?.textContent==='연결 · API')||settings;
   const box=node('details',null,'mb560-ai-settings');
   box.append(node('summary',null,'','로컬 AI 검색 연결 (선택)'),
    node('p',null,'','Ollama · Gemma · llama.cpp · OpenAI 호환. 버튼을 눌렀을 때만 검색어와 입력한 키를 지정한 서버에 보내요. 연결 설정은 설정 백업에 넣지 않아요.'));
   const fields={};
   for(const [name,title,type,example] of [
    ['endpoint','엔드포인트 URL','url','http://127.0.0.1:11434/v1/chat/completions'],
    ['model','모델명','text','gemma4:e4b'],['key','API 키 (선택)','password','로컬 서버는 보통 필요 없음']
   ]){
    const label=node('label',null,'mb560-ai-field'),input=node('input',null,'mb401-input');
    input.type=type;input.placeholder=example;input.autocomplete='off';input.spellcheck=false;
    label.append(node('span',null,'',title),input);box.append(label);fields[name]=input;
   }
   const fill=()=>{const cfg=loadAiConfig();for(const name in fields)fields[name].value=cfg?.[name]||'';};
   const draft=()=>Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
   const status=node('p',null,'mb560-ai-status');status.setAttribute('role','status');
   let testController=null;
   const test=button('연결 테스트',async()=>{
    testController?.abort();
    const req=new AbortController();testController=req;
    status.textContent='연결 테스트 중…';test.disabled=true;
    try{
     await aiQuery(validAiConfig(draft()),'blue sky',req.signal);
     if(!req.signal.aborted)status.textContent='연결 정상';
    }catch(e){if(!req.signal.aborted)status.textContent=e.message;}
    finally{if(testController===req){testController=null;test.disabled=false;}}
   });
   function resetConnection(){
    try{localStorage.removeItem(AI_SEARCH_CFG_KEY);}
    catch(_){status.textContent='브라우저에서 연결을 지우지 못했어요';return;}
    testController?.abort();aiConfigGeneration++;fill();refreshProPanels();status.textContent='AI 연결을 껐어요';
   }
   const save=button('저장',()=>{
    try{
     const val=draft();
     if(!val.endpoint.trim()){resetConnection();return;}
     const cfg=validAiConfig(val);
     localStorage.setItem(AI_SEARCH_CFG_KEY,JSON.stringify({endpoint:cfg.endpoint,model:cfg.model,key:cfg.key}));
     aiConfigGeneration++;refreshProPanels();status.textContent='이 브라우저에 저장했어요';
    }catch(e){status.textContent=e.message;}
   });
   const reset=button('초기화',resetConnection);
   const bar=node('div',null,'mb560-ai-actions');bar.append(test,save,reset);
   box.append(bar,status);api.append(box);fill();
   const preferenceReset=button('검색 취향 기록 초기화',()=>{
    try{localStorage.removeItem('mb_tag_usage_v1');tagUsage.clear();refreshProPanels();window.rdToast?.('검색 취향 기록을 지웠어요','ok');}
    catch(_){window.rdToast?.('검색 취향 기록을 지우지 못했어요','warn');}
   });preferenceReset.className='mb560-reset-preference';api.append(preferenceReset);
  }
  const AMBIENT_SEED_STOP=new Set(['sunlight','window','night','smile','cute','casual','indoors','outdoors','wind','water','long hair','short hair','blue sky','clouds','sky','warm lighting','dim lighting','blush','wet','sitting','standing','looking at viewer','couple','dress','black dress','red dress','white dress','sweater','glasses','book','desk','chair','bed','pillow','rain','sunset','moonlight','city','park','forest','school uniform','kimono','glowing','dark','cool','morning','evening']);
  const familyMap=new Map();
  const ensureFam=k=>{
   let f=familyMap.get(k);
   if(!f){f={same:[],cross:[],parent:[]};familyMap.set(k,f);}
   return f;
  };
  const pushUniq=(arr,val,front=false,cap=8)=>{
   if(!val||arr.includes(val))return;
   if(front)arr.unshift(val);else arr.push(val);
   if(arr.length>cap)arr.length=cap;
  };
  for(const group of [...mb560FamilySeed,...(typeof mb572ExtraFamilies!=='undefined'?mb572ExtraFamilies:[])]){
   const parent=mb560Query.fold(group[0]);
   if(!parent)continue;
   const close=group.slice(1,4).map(mb560Query.fold).filter(Boolean);
   const tail=group.slice(4).map(mb560Query.fold).filter(Boolean);
   const pf=ensureFam(parent);
   for(const c of close)if(c!==parent)pushUniq(pf.same,c,false,8);
   for(const t of tail)if(t!==parent&&!AMBIENT_SEED_STOP.has(t))pushUniq(pf.cross,t,false,8);
   for(const c of close){
    if(c===parent||AMBIENT_SEED_STOP.has(c))continue;
    const cf=ensureFam(c);
    if(!AMBIENT_SEED_STOP.has(parent))pushUniq(cf.parent,parent,false,4);
    for(const s of close)if(s!==c&&!AMBIENT_SEED_STOP.has(s))pushUniq(cf.same,s,false,8);
   }
  }
  if(typeof mb577SceneFamilies!=='undefined'){
   for(const [rawAnchor,rawSame,rawCross] of mb577SceneFamilies){
    const anchor=mb560Query.fold(rawAnchor);
    if(!anchor)continue;
    const sameList=(rawSame||[]).map(mb560Query.fold).filter(t=>t&&t!==anchor);
    const crossList=(rawCross||[]).map(mb560Query.fold).filter(t=>t&&t!==anchor);
    const af=ensureFam(anchor);
    for(let i=sameList.length-1;i>=0;i--)pushUniq(af.same,sameList[i],true,10);
    for(let i=crossList.length-1;i>=0;i--)pushUniq(af.cross,crossList[i],true,10);
    for(const sib of sameList.slice(0,2)){
     if(AMBIENT_SEED_STOP.has(sib))continue;
     const sf=ensureFam(sib);
     if(!AMBIENT_SEED_STOP.has(anchor))pushUniq(sf.parent,anchor,true,4);
     for(const o of sameList.slice(0,3))if(o!==sib&&!AMBIENT_SEED_STOP.has(o))pushUniq(sf.same,o,true,8);
    }
   }
  }
  function activeSearchTags(pending,slotScope=null){
   const tags=new Set(pending.map(mb560Query.fold));
   const isMainOnly=slotScope==='__main__';
   const isSlotOnly=Number.isInteger(slotScope)||(typeof slotScope==='string'&&slotScope&&!isMainOnly);
   const activeIds=new Set(isSlotOnly?[]:state.activeCustom);
   const positive=isSlotOnly?[]:Object.entries(state.tabTags).filter(([k])=>k!=='uc').flatMap(([,xs])=>xs.filter(x=>!x.disabled).map(x=>x.tag));
   const scopedSlots=isMainOnly?[]:(Number.isInteger(slotScope)?(castSlots[slotScope]?[castSlots[slotScope]]:[]):
    (isSlotOnly?castSlots.filter(s=>s&&s.id===slotScope):castSlots));
   for(const s of scopedSlots){
    for(const x of s.tags||[])if(!x.disabled)positive.push(x.tag);
    for(const [tk,arr] of Object.entries(s.targets||{})){if(tk==='uc')continue;for(const x of arr)if(!x.disabled)positive.push(x.tag);}
    for(const id of s.presetIds||[])activeIds.add(id);
   }
   for(const c of listCustomChips())if(c.cat!=='uc'&&activeIds.has(c.id))positive.push(c.tags);
   window.rdSceneEngine.filterNaiAst(positive.filter(Boolean).join(', '),n=>{tags.add(n.norm);return true;});
   return tags;
  }
  function proConflict(tag,active){
   const key=mb560Query.fold(tag);
   return (proConflicts.get(key)||[]).find(opposite=>active.has(opposite));
  }
  function paintProConflict(b,tag,active,onReplace){
   const old=b.querySelector('.mb560-conflict-badge');
   const entry=b.closest('.mb560-result');
   entry?.querySelector('.mb5100-replace-btn')?.remove();
   const conflict=proConflict(tag,active);
   const isOn=b.classList.contains('active');
   if(!conflict||isOn){old?.remove();delete b.dataset.conflictOpp;return;}
   const confKo=getKoForTag(conflict)||conflict;
   const badge=old||node('small',null,'mb560-conflict-badge');
   badge.textContent='충돌 · '+confKo;if(!old)b.append(badge);
   b.dataset.conflictOpp=conflict;
  }
  function proResultRow(buttonNode,tag,active,onReplace){
   const entry=node('div',null,'mb560-result');
   entry.append(buttonNode);
   buttonNode.title=tag;
   paintProConflict(buttonNode,tag,active,onReplace);
   return entry;
  }
  function makeProPanel(cart,input,onChange,getTargetInfo){
   const panel=node('div',null,'mb560-pro-panel mb515-pro-top');panel.hidden=true;
   const suggestions=node('div',null,'mb560-suggestions mb561-chip-rail');
   const bottomPanel=node('div',null,'mb560-pro-panel mb515-pro-bottom');bottomPanel.hidden=true;
   const bottomSuggestions=node('div',null,'mb560-suggestions mb561-chip-rail');
   const ai=node('div',null,'mb560-ai-panel mb561-chip-rail');ai.hidden=true;
   let query='',model=null,request=null,lastVersion=-1,aiResults=[];
   const refresh=()=>paint(query,model);
   for(const p of proPanels)if(!p.panel.isConnected)proPanels.delete(p);
   proPanels.add({panel,refresh});
   function pickChips(title,items,extraClass='',reason='',targetBox=suggestions){
    if(!items.length)return;
    const sec=node('div',null,'mb560-recommend '+extraClass);
    sec.append(node('strong',null,'',title));
    if(reason)sec.append(node('p',null,'mb5101-zero-reason',reason));
    const labeled=disambiguateChipLabels(items.map(tag=>({tag,ko:getKoForTag(tag)})));
    for(const it of labeled){
     const b=cart.result(it.tag,cart.hasCurrent(it.tag));sec.append(paintSearchPill(b,it.label,it.tag));
    }
    targetBox.append(sec);
   }
   const aiCartTag=x=>x.role&&!/^(?:source|target|mutual)#/i.test(x.tag)?x.role+'#'+x.tag:x.tag;
   function renderAi(){
    ai.replaceChildren();ai.hidden=!aiResults.length;
    for(const x of aiResults){
     const tag=aiCartTag(x);
     const b=cart.result(tag,cart.hasCurrent(tag));
     const info=(x.known?'도감 확인':'직접 태그')+(x.slot?' · 슬롯 '+x.slot:'')+(x.role?' · '+x.role:'');
     const label=searchChipName(x.tag,getKoForTag(x.tag));
     b.setAttribute('aria-label',label+' · '+x.tag+' · '+info);
     ai.append(paintSearchPill(b,label+' · '+info,x.tag+' · '+info));
    }
   }
   let activeGoBtn=null;
   function syncGoBtn(){
    if(!activeGoBtn)return;
    activeGoBtn.disabled=!!request;
    if(activeGoBtn.firstElementChild)activeGoBtn.firstElementChild.textContent=request?'AI 응답 기다리는 중…':'AI 문장 분해';
   }
   function clearAi(){
    request?.abort();request=null;aiResults=[];ai.replaceChildren();ai.hidden=true;syncGoBtn();
   }
   function paint(next,res){
    const config=loadAiConfig();
    if(query!==next||lastVersion!==aiConfigGeneration){clearAi();lastVersion=aiConfigGeneration;}
    query=next;model=res;
    suggestions.replaceChildren();
    bottomSuggestions.replaceChildren();
    const queryValid=!!next;
    const noResults=!res?.rows.length&&!res?.fallbackRows.length;
    if(queryValid&&res?.uc){
     const tag=res.uc;
     const tInfo=typeof getTargetInfo==='function'?getTargetInfo():null;
     const ucLbl=tInfo?.slotLabel?('공용 제외(UC) · '+tag+' ('+tInfo.slotLabel+' 아닌 공용 제외)'):('공용 제외(UC) 바로 담기 · '+tag);
     const shortcut=button(ucLbl,()=>{
      if(state.tabTags.uc.some(x=>normKey(x.tag)===normKey(tag)))return;
      const snap=captureUndoSnapshot(TAB_TAGS_KEY,true);
      if(toggleTabTag('uc',tag,1,true)){pushUndoSnapshot(snap);onChange();window.rdToast?.('제외(UC)에 담았어요','ok');}
      shortcut.disabled=true;
     });
     shortcut.disabled=state.tabTags.uc.some(x=>normKey(x.tag)===normKey(tag));
     const label=shortcut.textContent;shortcut.textContent='';
     suggestions.append(paintSearchPill(shortcut,label));
    }
    if(res?.synth?.length){
     const combined=button('조합 추천 · '+res.synth.join(', '),()=>{
      const on=res.synth.some(t=>!cart.picked(t)&&!cart.hasCurrent(t));for(const t of res.synth)cart.setPicked(t,on);
      combined.setAttribute('aria-pressed',String(on));
     });
     combined.className='mb560-compound';combined.setAttribute('aria-pressed',String(res.synth.every(t=>cart.picked(t)||cart.hasCurrent(t))));
     const label=combined.textContent;combined.textContent='';
     suggestions.append(paintSearchPill(combined,label));
    }
    pickChips('문장 분해 추천',res?.extracted||[]);
    if(queryValid)appendQueryCompletions(suggestions,input,res);
    if(queryValid&&res?.relatedSeeds?.length){
     const seedItems=res.relatedSeeds.map(tag=>({tag}));
     const relTabId=res.tabId||'';
     const relMode=getRelMode();
     const excl=new Set(res.rows.slice(0,12).map(r=>mb560Query.fold(dispTag(r[10]||r[0]))));
     const actSet=activeSearchTags(cart.pending(),cart.getScope?.()??null);
     // Collect alternative/antonym candidates for '다른 선택' and exclude them from '함께 쓰기'
     const altTags=[];
     const altSeen=new Set();
     const seedKeys=[...new Set([...res.relatedSeeds,...res.rows.slice(0,2).map(r=>dispTag(r[10]||r[0]))].map(mb560Query.fold))];
     for(const sk of seedKeys){
      for(const opp of (proConflicts.get(sk)||[])){
       if(altSeen.has(opp)||seedKeys.includes(opp))continue;
       const rec=smartByTag.get(opp);
       if(rec&&!rec.isJunk){
        altSeen.add(opp);
        excl.add(opp);
        altTags.push(rec.nai||rec.tag);
        if(altTags.length>=4)break;
       }
      }
      if(altTags.length>=4)break;
     }
     const inSearchRel=getRelatedTagsFor(seedItems,6,{tabId:relTabId,mode:relMode,activeTags:actSet,excludeTags:excl,fromSearch:true});
     const hasMixFallback=!inSearchRel.length&&relMode==='tab'&&relTabId&&relTabId!=='all'&&relTabId!=='uc'&&getRelatedTagsFor(seedItems,2,{tabId:relTabId,mode:'mix',activeTags:actSet,excludeTags:excl,fromSearch:true}).length>0;
     if(inSearchRel.length||hasMixFallback){
      const sec=node('div',null,'mb560-recommend mb572-insearch-rel');
      const rHead=node('div',null,'mb577-rel-head');
      rHead.append(node('strong',null,'','함께 쓰기'));
      if(relTabId&&relTabId!=='all'&&relTabId!=='uc'){
       const modeBtn=button(relMode==='tab'?'이 탭만':'혼합',()=>{
        setRelMode(getRelMode()==='tab'?'mix':'tab');
        paint(query,res);
       });
       modeBtn.className='mb577-rel-mode-btn'+(relMode==='tab'?' is-tab':'');
       modeBtn.setAttribute('aria-pressed',String(relMode==='tab'));
       modeBtn.setAttribute('aria-label','연관 추천 범위 전환');
       rHead.append(modeBtn);
      }
      sec.append(rHead);
      if(inSearchRel.length){
       const labeledRel=disambiguateChipLabels(inSearchRel);
       for(const item of labeledRel){
        const b=cart.result(item.tag,cart.hasCurrent(item.tag));
        const lbl=item.label+(item.crossLabel?' · '+item.crossLabel:'');
        sec.append(paintSearchPill(b,lbl,item.tag));
       }
      }else{
       sec.append(node('p',null,'mb577-rel-empty','이 탭 함께 쓰기 태그가 없어요 · 혼합으로 전환하면 다른 탭 시너지 태그를 볼 수 있어요'));
      }
      bottomSuggestions.append(sec);
     }
     if(altTags.length){
      pickChips('다른 선택',altTags,'mb5101-alt-rel','',bottomSuggestions);
     }
    }
    if(queryValid&&(noResults||res?.corrections.length)){
     if(res?.corrections.length){
      pickChips('혹시 이 태그를 찾으셨나요?',res.corrections,'mb560-zero-rescue','입력하신 검색어와 철자가 비슷한 도감 후보를 찾았어요.');
     }else if(noResults){
      const zeroBox=node('div',null,'mb560-recommend mb560-zero-rescue mb5101-zero-box');
      zeroBox.append(node('strong',null,'','일치하는 도감 태그가 없어요'));
      zeroBox.append(node('p',null,'mb5101-zero-reason','오타를 확인하거나 상단 [+ 직접담기]로 입력한 문구를 바로 담을 수 있어요.'));
      suggestions.append(zeroBox);
     }
     pickChips('이 탭 인기 추천',res?.popular||[],'mb560-zero-rescue');
    }
    const showAi=config&&next&&(next.length>=10||next.split(/\s+/).length>=3||noResults);
    activeGoBtn=null;
    if(showAi){
     const go=button('',async()=>{
      clearAi();
      const active=new AbortController();request=active;
      const captured=query,version=aiConfigGeneration;
      syncGoBtn();
      try{
       const res=await aiQuery(config,captured,active.signal);
       if(active.signal.aborted||version!==aiConfigGeneration||captured!==input.value.trim()||!panel.isConnected)return;
       aiResults=res;
       for(const x of res)cart.setPicked(aiCartTag(x),true);
       renderAi();
      }catch(e){
       if(!active.signal.aborted&&panel.isConnected)window.rdToast?.(e.message,'warn');
      }finally{if(request===active){request=null;syncGoBtn();}}
     });
     go.className='mb560-ai-go';
     paintSearchPill(go,'AI 문장 분해');
     activeGoBtn=go;
     syncGoBtn();
     suggestions.append(go);
    }else if(aiResults.length)clearAi();
    panel.hidden=!suggestions.childElementCount&&ai.hidden;
    bottomPanel.hidden=!bottomSuggestions.childElementCount;
   }
   panel.append(suggestions,ai);
   bottomPanel.append(bottomSuggestions);
   return {panel,bottomPanel,paint,hasRescue:()=>!!suggestions.querySelector('.mb560-zero-rescue'),invalidate:()=>{if(query!==input.value.trim())clearAi();}};
  }

  function mountGlobalSearch(dock,changed){
   if(dock.querySelector('.mb550-active-tray'))return;
   const paintTray=mountActiveTray(dock,null,changed);
   window.rdMb401Codex.syncActiveTray=paintTray;
   window.rdMb401Codex.syncGlobalSearch=()=>{paintTray();};
   window.rdMb401Codex.applyKoOverride=applyKoOverridePayload;
   window.rdMb401Codex.getKoOverrideCount=()=>koOverrideMap.size;
   window.rdMb401Codex.getKoForTag=getKoForTag;
  window.rdMb401Codex.expandKoQuery=tok=>{const k=mb560Query.fold(tok);return [k,...(UNIFIED_KO_SYN[k]||[]),...(choTargets.get(k)||[])];};
  window.rdMb401Codex.toKoChosung=toKoChosung;
   paintTray();
  }
  function resultCount(filtered,fallback,fuzzy){
   if(fallback.length)return '이 탭 '+filtered.length.toLocaleString()+'개 · 전체 도감 '+fallback.length.toLocaleString()+'개';
   return (fuzzy?'오타 보정 포함 · ':'')+'정확도순 '+filtered.length.toLocaleString()+'개';
  }
  function bindKeyboardDismiss(input,targets){
   if(!input||input.dataset.mb512KbBound==='1')return;
   input.dataset.mb512KbBound='1';
   try{input.enterKeyHint='search';}catch(_){}
   input.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){
     e.preventDefault();
     input.blur();
    }
   });
   const dismiss=()=>{if(document.activeElement===input)input.blur();};
   for(const el of targets||[]){
    if(!el)continue;
    el.addEventListener('touchmove',dismiss,{passive:true});
    el.addEventListener('scroll',dismiss,{passive:true});
   }
  }
  function syncTagSearchLayout(host,input,resetScroll=false){
   const searching=Boolean(input.value.trim());
   host.classList.toggle('mb550-tab-searching',searching);
   if(resetScroll&&searching&&host.scrollTop!==0)host.scrollTop=0;
  }
  const SUB_FILTERS={
   char:[['연령·성별','@char:demo'],['체형·신체','@char:body'],['종족·귀·꼬리','@char:race'],['머리·헤어','@char:hair'],['눈·얼굴','@char:face']],
   cloth:[['속옷·수영복','@cloth:inner'],['원피스·세트',['outfit']],['상의',['top']],['하의',['bottom']],['스타킹·양말',['legwear']],['신발',['footwear']],['머리장식',['headwear']],['안경·장식',['eyewear','accents']]],
   undress:[['전신 노출·누드','@undress:nude'],['상의 탈의·젖힘','@undress:top'],['하의·속옷 탈의','@undress:bottom'],['옷 찢어짐·흐트러짐','@undress:torn'],['비침·밀착','@undress:sheer']],
   pose:[['정상위','@pose:missionary'],['후배위','@pose:doggy'],['기승위','@pose:cowgirl'],['오럴','@pose:oral'],['가슴·손·발','@pose:hand_foot'],['입위·좌위','@pose:stand_sit'],['애널','@pose:anal'],['단독·자위','@pose:solo'],['사후','@pose:after']],
   action:[['상체·전신','@action:body'],['팔·손','@action:arm'],['다리·발','@action:leg'],['머리·얼굴','@action:head'],['이동·전투','@action:move']],
   expr:[['감정·표정','@expr:mood'],['눈·시선','@expr:eyes'],['입·혀','@expr:mouth'],['홍조·눈물','@expr:blush']],
   shot:[['거리·프레이밍','@shot:dist'],['앵글·시점(POV)','@shot:angle'],['부위 포커스','@shot:focus'],['렌즈·심도','@shot:lens']],
   env:[['실내·방','@env:indoor'],['야외·자연','@env:outdoor'],['도시·시설','@env:urban'],['가구·소품',['props']],['소지품·무기',['handheld','weapon']]],
   light:[['조명·빛','@light:lighting'],['색감·채색','@light:color'],['연출·질감',['style']],['날씨·시간대','@light:weather'],['V5 전용',['nai_v5']]],
   fx:[['체액·사정','@fx:fluid'],['땀·김·젖음','@fx:sweat'],['신체 반응·자국','@fx:body'],['화면 효과','@fx:screen']],
   uc:[['검열·모자이크','@uc:censor'],['품질·작화 붕괴','@uc:quality'],['인체·손가락 오류','@uc:anatomy'],['텍스트·레이아웃','@uc:layout'],['색감·노이즈','@uc:color']]
  };
  const SUB_BUCKET_RE={
   'char:hair':/(?:hair|bangs|ponytail|twintails|braid|ahoge|bun|bob_cut|hime_cut|drill|sidelocks|bald)/,
   'char:face':/(?:eye|pupil|sclera|eyelash|eyebrow|freckle|mole|fang|makeup|lipstick|scar|face|cheek|earring)/,
   'char:body':/(?:breast|chest|cleavage|nipple|thigh|hip|ass|butt|waist|navel|abs|muscle|skin|tan|tall|petite|plump|curvy|slender|futanari|penis|pussy|armpit|collarbone|back|shoulder|foot|feet|toe|finger|nail|body)/,
   'char:race':/(?:ears|tail|horn|wing|halo|elf|demon|angel|kemonomimi|furry|cat_girl|fox_girl|wolf|bunny|dragon|vampire|orc|goblin|monster|mermaid|oni|kitsune|alien|android|cyborg|robot|animal)/,
   'char:demo':/(?:^(?:[1-9]\d*\+?)?(?:girls?|boys?)$|(?:^|_)(?:woman|man|male|female|solo|multiple_girls|multiple_boys|couple|loli|shota|milf|mature|older|young|age|child|adult|dark-skinned|pale_skin)(?:$|_))/,
   'cloth:inner':/(?:underwear|panties|bra|lingerie|swimsuit|bikini|leotard|bodysuit|babydoll|negligee|corset|garter|thong|fundoshi|bloomers|boxers|briefs)/,
   'undress:nude':/(?:nude|completely_nude|naked|no_clothes|no_panties|no_bra|bottomless|topless|nipples|areolae|pussy|penis|pubic_hair|uncensored)/,
   'undress:top':/(?:shirt_lift|clothes_lift|dress_lift|bra_lift|bra_pull|open_shirt|open_jacket|open_clothes|off_shoulder|cleavage|sideboob|underboob|breasts_out|one_breast_out|strap_slip|unbuttoned)/,
   'undress:bottom':/(?:panties_aside|panties_down|panties_around|pants_down|skirt_lift|skirt_hold|pantyshot|crotchless|zipper|unzipped|pulling_down|pulled_down)/,
   'undress:torn':/(?:^|_)(?:torn|ripped|damaged|disheveled|wardrobe_malfunction|strap_slip|nipple_slip|areola_slip|falling_off|untied|loose_clothes|loose_shirt|messy_clothes|undressing|removing)(?:$|_)/,
   'undress:sheer':/(?:see-through|sheer|transparent|wet_clothes|translucent|tight|skin-tight|latex|clingy|body_contour|nipple_poke)/,
   'pose:missionary':/(?:missionary|mating_press|piledriver|anvil|on_back.*sex|spread_legs.*sex|legs_up.*sex)/,
   'pose:doggy':/(?:doggystyle|from_behind|all_fours|bent_over|spit_roast|standing_sex_from_behind|prone)/,
   'pose:cowgirl':/(?:cowgirl|reverse_cowgirl|girl_on_top|woman_on_top|straddling|riding|amazon_position)/,
   'pose:oral':/(?:fellatio|blowjob|deepthroat|irrumatio|cunnilingus|69|sixty-nine|facesitting|oral|licking_penis|licking_pussy|testicle_sucking|double_fellatio|gangbang_oral|auto_fellatio)/,
   'pose:hand_foot':/(?:paizuri|titfuck|handjob|footjob|thigh_sex|intercrural|buttjob|grinding|fingering|fisting|frottage|tribadism|breast_press|double_handjob|double_paizuri)/,
   'pose:stand_sit':/(?:standing_sex|sitting_sex|lotus|suspended_congress|spooning|sideways|wall_sex|against_wall|desk_sex|chair_sex|carry|lifted)/,
   'pose:anal':/(?:anal|double_penetration|triple_penetration|pegging|butt_plug|prostate|enema|a2m)/,
   'pose:solo':/(?:masturbation|solo|dildo|vibrator|sex_toy|self_fondle|clitoral|object_insertion|tentacle|machine)/,
   'pose:after':/(?:after_sex|afterglow|cum_overflow|used_condom|exhausted|post-coital|resting|sleeping_together)/,
   'action:head':/(?:head|neck|chin|hair_pull|hair_flip|hair_tuck|headpat|kiss|french_kiss|cheek|forehead|whisper|bite|lick|suck|looking_back|turning_head|nodding|resting_head|face_to_face)/,
   'action:arm':/(?:arm|hand|finger|wrist|palm|fist|elbow|shoulder|v_sign|peace|pointing|waving|salute|clapping|snapping|holding|grabbing|groping|fondling|pinching|squeezing|caressing|covering|reaching|pushing|pulling|slapping|strangling|choking|scratching|interlocked)/,
   'action:leg':/(?:leg|knee|foot|feet|toe|thigh|ankle|heel|kick|stomp|squat|kneel|seiza|tiptoe|splits|cross-legged|wariza|lap_pillow|stepping|treading|leg_lock|spread_legs)/,
   'action:body':/(?:stand|sit|lie|lying|on_back|on_stomach|on_side|all_fours|bent_over|lean|arch|stretch|crouch|hug|embrace|cuddle|carry|lift|pin|pressed_against|kabedon|straddle|mount|tachi-e|bowing|curtsy|sleeping|resting|lounging)/,
   'action:move':/(?:^|_)(?:walk|walking|run|running|jog|sprint|jump|jumping|leap|fly|flying|float|floating|swim|swimming|wade|climb|climbing|fall|falling|drop|dive|dance|dancing|spin|dodge|dash|ride|riding|driving|fight|fighting|combat|battle|attack|punch|slash|shoot|aim|dual_wield|parry|block|guard|cast|spell|trigger_discipline)(?:$|_)/,
   'expr:mood':/(?:smile|grin|laugh|smirk|happy|sad|angry|annoyed|scowl|frown|pout|surprised|shocked|scared|fear|nervous|shy|embarrassed|smug|seductive|aroused|ahegao|ecstasy|orgasm|bored|serious|expressionless|blank|confident|evil|yandere|tsundere)/,
   'expr:eyes':/(?:eye|gaze|looking|stare|wink|blink|closed_eyes|half-closed|narrowed|wide-eyed|rolling_eyes|cross-eyed|upturned|downturned|sideways_glance|glare|empty_eyes|heart-shaped_pupils|glowing_eyes|sanpaku)/,
   'expr:mouth':/(?:mouth|lip|tongue|fang|teeth|bite|biting|open_mouth|closed_mouth|parted_lips|licking|drool|saliva|puckered|whistling|yawning|screaming|shouting|panting|heavy_breathing|gag|puffing)/,
   'expr:blush':/(?:blush|flushed|red_face|red_ears|tear|cry|crying|sob|sweatdrop|nosebleed|shy|embarrassed|steam_from)/,
   'shot:dist':/(?:close-up|portrait|upper_body|cowboy_shot|full_body|wide_shot|long_shot|medium_shot|extreme_close-up|thighs_up|cropped|far_away|tight_framing|establishing)/,
   'shot:angle':/(?:from_above|from_below|from_behind|from_side|from_front|high_angle|low_angle|dutch_angle|eye-level|top-down|overhead|bird's-eye|worm's-eye|pov|first-person|over-the-shoulder|profile|three-quarter|upside-down|dynamic_angle|foreshortening|vanishing_point)/,
   'shot:focus':/(?:_focus$|face_focus|breast_focus|ass_focus|butt_focus|hip_focus|foot_focus|feet_focus|hand_focus|eye_focus|back_focus|pussy_focus|crotch_focus|armpit_focus|thigh_focus|navel_focus|solo_focus|male_focus|female_focus)/,
   'shot:lens':/(?:bokeh|depth_of_field|blurry|fisheye|telephoto|wide-angle|lens_flare|vignette|motion_blur|chromatic_aberration|tilt-shift|panoramic|widescreen|split_screen|mirror|reflection|framing)/,
   'env:indoor':/(?:indoors|room|bedroom|bathroom|kitchen|living_room|classroom|library|office|hallway|corridor|stairs|elevator|locker|onsen|bathhouse|sauna|hotel|motel|love_hotel|bar|cafe|restaurant|shop|store|gym|hospital|clinic|prison|dungeon|church|shrine_interior|train_interior|car_interior|backseat|curtain|window)/,
   'env:outdoor':/(?:outdoors|sky|cloud|forest|woods|tree|park|garden|flower|field|meadow|grass|mountain|hill|beach|ocean|sea|water|river|lake|pool|waterfall|island|desert|snow|ice|cave|cliff|ruins|nature|landscape|horizon|moon|star|sun)/,
   'env:urban':/(?:city|street|alley|road|sidewalk|crosswalk|bridge|building|skyscraper|rooftop|balcony|station|train|subway|bus|airport|school|campus|shrine|temple|castle|town|village|market|festival|stadium|stage|amusement_park|parking|neon|cyberpunk)/,
   'light:lighting':/(?:light|lighting|backlight|rim_light|sunlight|moonlight|candlelight|neon|glow|shadow|chiaroscuro|volumetric|god_rays|sunbeam|lens_flare|spotlight|dimly_lit|dark|bright|contrast|silhouette|reflection|caustics)/,
   'light:weather':/(?:day|night|sunset|sunrise|twilight|dusk|dawn|evening|morning|noon|midnight|rain|snow|fog|mist|storm|thunder|lightning|wind|breeze|overcast|cloudy|clear_sky|starry_sky|autumn|spring|summer|winter)/,
   'light:color':/(?:color|colour|monochrome|greyscale|sepia|pastel|vibrant|muted|warm_color|cool_color|neon_color|gradient|palette|tone|saturated|desaturated|complementary|high_contrast|flat_color|cel_shading|painterly|watercolor|oil_painting|sketch|lineart|no_lineart)/,
   'fx:fluid':/(?:cum|semen|ejaculation|creampie|bukkake|facial|pussy_juice|squirt|saliva|drool|milk|lactation|urine|pee|lubricant|slime|drip|splatter|puddle|trail)/,
   'fx:sweat':/(?:sweat|perspiration|wet|soaked|drenched|steam|vapor|breath|condensation|water_drop|splash|ripple|bubble|foam)/,
   'fx:body':/(?:blush|flush|hickey|bite_mark|bruise|scratch|scar|vein|goosebump|trembl|shiver|twitch|heartbeat|stomach_bulge|x-ray|cross-section|internal|ahegao|panting|exhausted|glowing_body|tattoo_glow)/,
   'fx:screen':/(?:blur|motion_lines|speed_lines|emphasis_lines|sparkle|glitter|particle|petal|feather|smoke|fire|flame|ember|lightning|aura|magic|halo|lens_flare|chromatic|glitch|vignette|bokeh|hearts|music_note|sound_effects)/,
   'uc:censor':/(?:^|_)(?:censored|bar_censor|mosaic_censoring|convenient_censoring|out-of-frame_censoring|blank_censor|blur_censor|light_censor|heart_censor|novelty_censor|pointless_censoring|censor)(?:$|_)/,
   'uc:quality':/(?:^|_)(?:worst_quality|low_quality|bad_quality|normal_quality|displeasing|amateur|ugly|deficient|inadequate|incomplete|subpar|unsatisfactory|cheesy|poorly_drawn|sketchy|unfinished|messy|fewer_details|low_detail|lowres)(?:$|_)/,
   'uc:anatomy':/(?:^|_)(?:anatomy|bad_(?:anatomy|hands|feet|proportions|posture|face|eyes|neck|legs|arms)|extra_(?:digits|fingers|limbs|arms|legs|ears|eyes|heads|faces)|missing_(?:fingers|limbs|arms|legs|toes)|fewer_digits|fused_fingers|too_many_fingers|mutated|deformed|malformed|disfigured|distorted|polydactyly|asymmetric|cloned|stiff_pose|long_neck|long_body|poorly_drawn_(?:hands|face|feet))(?:$|_)/,
   'uc:layout':/(?:^|_)(?:text|watermark|signature|logo|username|artist_name|caption|subtitle|speech_bubble|comic|4koma|border|frame|letterboxed|pillarboxed|cropped|cut_off|out_of_frame|split_screen|collage|reference|sheet|sequence|grid|extra_people|crowd|cluttered)(?:$|_)/,
   'uc:color':/(?:^|_)(?:overexposed|underexposed|washed_out|dull_color|uneven_color|disorganized_color|unrealistic_color|yellow_tint|yellow_tone|white_haze|white_blank|blotch|artifact|jpeg|noise|grain|banding|vertical_lines|harsh_shadow|flat_lighting|chromatic)(?:$|_)/
  };
  function matchSubFilter(tabId,r,subs,subLabel){
   if(!subs)return true;
   const uOv=getUserTagOverride(r[10]||r[0]);
   if(uOv&&uOv.sub&&(uOv.subTab===tabId||(tabId==='cloth_all'&&(uOv.subTab==='cloth'||uOv.subTab==='undress')))){
    if(subLabel)return uOv.sub===subLabel;
   }
   if(typeof subs==='string'&&subs.startsWith('@')){
    const bKey=subs.slice(1);
    const re=SUB_BUCKET_RE[bKey];
    const k=normKey(r[0]);
    if(bKey==='char:hair'&&r[3]==='hair')return true;
    if(bKey==='char:face'&&r[3]==='eyes')return true;
    if(bKey==='char:race'&&r[2]==='creature')return true;
    if(bKey==='char:demo'&&r[3]==='demographics')return true;
    if(bKey==='cloth:inner'&&r[3]==='underwear')return true;
    if(bKey==='expr:eyes'&&r[3]==='eyes')return true;
    if(re&&re.test(k))return true;
    return false;
   }
   if(Array.isArray(subs)){
    return subs.includes(tabId==='light'&&r[2]==='nai_v5'?r[2]:r[3]);
   }
   return true;
  }
  const josa=(word,withBatchim,without)=>{
   const s=String(word||'').trim();
   if(!s)return withBatchim;
   const code=s.charCodeAt(s.length-1);
   if(code>=0xAC00&&code<=0xD7A3){
    const jong=(code-0xAC00)%28;
    if(withBatchim==='으로'&&jong===8)return without;
    return jong===0?without:withBatchim;
   }
   return without;
  };
  function makeCart(row,input,current,undoKey,insert,finish,remove,getScope=null){
   const top=node('div',null,'mb551-sticky-top');
   const resolveUndoKey=()=>typeof undoKey==='function'?undoKey():undoKey;
   const captureCartUndo=()=>captureUndoSnapshot(resolveUndoKey(),true);
   const isCastSlotCart=()=>typeof undoKey!=='function'&&undoKey===CAST_SLOTS_KEY;
   const add=button('+ 직접담기',()=>{
    if(!input.value.trim())return;
    if(/(?:^|\s)[!-][^\s\d.]/.test(input.value)){
     window.rdToast?.('검색 결과를 선택하거나 제외(UC) 바로 담기를 눌러 주세요','warn');return;
    }
    const tags=parseWeightedTags(input.value);
    const snap=captureCartUndo();
    let count=0;
    for(const p of tags){
     const tag=smartByTag.get(dispTag(p.tag).toLowerCase())?.nai||p.tag;
     if(!current().some(x=>normKey(x.tag)===normKey(tag)||normKey(x.tag)===normKey(p.tag))&&insert(tag,p.weight))count++;
    }
    if(count){pushUndoSnapshot(snap);learnCooccurrence([...current().map(x=>x.tag),...tags.map(x=>x.tag)]);}
    input.value='';clrBtn.hidden=true;paint();finish(count,false);
   });
   add.className='mb510-mini-btn';
   add.addEventListener('mousedown',e=>e.preventDefault());
   const clrBtn=button('×',()=>{
    input.value='';
    clrBtn.hidden=true;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus();
   });
   clrBtn.className='mb572-search-clr';
   clrBtn.setAttribute('aria-label','검색어 지우기');
   clrBtn.hidden=!input.value;
   clrBtn.addEventListener('mousedown',e=>e.preventDefault());
   input.addEventListener('input',()=>{clrBtn.hidden=!input.value;});
   row.append(input,clrBtn,add);top.append(row);
   const hasCurrent=tag=>{
    const nk=normKey(tag);
    if(current().some(x=>normKey(x.tag)===nk))return true;
    if(isCastSlotCart())return false;
    const dst=resolveCanonicalTabId('all',tag);
    return dst!=='all'&&getTabTags(dst).some(x=>normKey(x.tag)===nk);
   };
   function paint(){
    add.textContent='+ 직접담기';
   }
   let freshGuard=null;
   function setFreshGuard(fn){freshGuard=fn;}
   function syncButtonsAfterChange(changedTags){
    const active=activeSearchTags([],typeof getScope==='function'?getScope():null);
    const changedSet=new Set(changedTags.map(t=>normKey(t)));
    for(const b of top.parentElement?.querySelectorAll('.mb510-codex-item[data-tag]')||[]){
     if(changedSet.has(normKey(b.dataset.tag))){
      const on=hasCurrent(b.dataset.tag);
      b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
     }
     if(b.closest('.mb560-result'))paintProConflict(b,b.dataset.tag,active,replaceTagNow);
    }
   }
   function toggleTagNow(tag,btn){
    const isOn=hasCurrent(tag);
    if(!isOn){
     const scope=typeof getScope==='function'?getScope():null;
     const conflictOpp=proConflict(tag,activeSearchTags([],scope));
     if(conflictOpp&&hasCurrent(conflictOpp)){
      replaceTagNow(tag,conflictOpp);
      return;
     }
    }
    const snap=captureCartUndo();
    if(!isOn){
     if(insert(tag,1)){
      pushUndoSnapshot(snap);
      learnCooccurrence([...current().map(x=>x.tag),tag]);
     }
    }else{
     if(typeof remove==='function')remove(tag);
     else insert(tag,1);
     if(!hasCurrent(tag))pushUndoSnapshot(snap);
    }
    const nowOn=hasCurrent(tag);
    if(btn){
     btn.classList.toggle('active',nowOn);
     btn.setAttribute('aria-pressed',String(nowOn));
    }
    syncButtonsAfterChange([tag]);
    finish(1,true);
   }
   function replaceTagNow(newTag,oldTag){
    if(!hasCurrent(oldTag)&&hasCurrent(newTag))return false;
    const snap=captureCartUndo();
    let mutated=false;
    if(hasCurrent(oldTag)){
     if(typeof remove==='function')remove(oldTag);
     else insert(oldTag,1);
     if(!hasCurrent(oldTag))mutated=true;
    }
    if(!hasCurrent(newTag)){
     insert(newTag,1);
     if(hasCurrent(newTag))mutated=true;
    }
    if(!mutated)return false;
    pushUndoSnapshot(snap);
    learnCooccurrence([...current().map(x=>x.tag),newTag]);
    syncButtonsAfterChange([oldTag,newTag]);
    const koOld=getKoForTag(oldTag)||oldTag,koNew=getKoForTag(newTag)||newTag;
    window.rdToast?.(koOld+' → '+koNew+josa(koNew,'으로','로')+' 교체했어요','ok');
    finish(1,true);
    return true;
   }
   function setPicked(tag,on){
    if(Boolean(on)!==hasCurrent(tag))toggleTagNow(tag,null);
   }
   function result(tag,on,stamp){
    const b=button('',()=>{
     if(b.closest('[data-stale="1"]'))return;
     if(typeof freshGuard==='function'&&b.dataset.qEpoch&&!freshGuard(b.dataset.qEpoch,b.dataset.qStr))return;
     toggleTagNow(tag,b);
    });
    b.addEventListener('mousedown',e=>e.preventDefault());
    b.dataset.tag=tag;
    if(stamp){b.dataset.qEpoch=String(stamp.epoch);b.dataset.qStr=stamp.query;}
    b.className='mb510-codex-item'+(on?' active':'');
    b.setAttribute('aria-pressed',String(Boolean(on)));
    return b;
   }
   paint();
   return {top,add,result,paint,setPicked,hasCurrent,replaceTagNow,setFreshGuard,getScope:()=>typeof getScope==='function'?getScope():null,picked:tag=>hasCurrent(tag),pending:()=>[]};
  }
  const lastSubTabByRoot=new Map();
  const mb515VsecLimitsByTab=new Map();
  function renderUnifiedTabSearch(host,rootTabId,opts={}){
   if(!host||(rootTabId!=='cloth_all'&&!TAB_TAG_IDS.includes(rootTabId)))return;
   const MERGED_CHILD={};
   let tabId=(opts.initialSubTab&&(opts.initialSubTab==='cloth_all'||TAB_TAG_IDS.includes(opts.initialSubTab)))?opts.initialSubTab:(lastSubTabByRoot.get(rootTabId)||rootTabId);
   let meta=TAB_SEARCH_META[tabId]||TAB_SEARCH_META[rootTabId];
   const onChange=typeof opts.onChange==='function'?opts.onChange:()=>{};
   const wrap=node('div',null,'mb510-tab-search');
   wrap.dataset.tabId=tabId;
   let targetBar=null;
   const targetBarItems=[];
   const syncTargetBarLabels=()=>{
    if(targetBar)targetBar.hidden=!personTabs.includes(tabId);
    if(!targetBarItems.length)return;
    const activeSlot=targetSlot(tabId);
    const countTabs=tabId==='cloth_all'?['cloth','undress']:(MERGED_CHILD[rootTabId]?[rootTabId,MERGED_CHILD[rootTabId]]:[tabId]);
    for(const item of targetBarItems){
     const cnt=countTabs.reduce((s,tid)=>s+(item.slot?(item.slot.targets?.[tid]?.length||0):(state.tabTags?.[tid]?.length||0)),0);
     let baseLabel='전체';
     if(item.slot){
      const rawLbl=getCastSlotLabel(item.slot,item.idx);
      baseLabel=/^(캐릭|자유)\s+\d+$/.test(rawLbl)?(item.idx===0?'캐릭':'캐릭'+(item.idx+1)):rawLbl;
     }
     item.btn.textContent=cnt?baseLabel+' ('+cnt+')':baseLabel;
     item.btn.setAttribute('aria-pressed',String(item.slot?activeSlot?.id===item.slot.id:!activeSlot));
    }
   };
   const hasPersonSub=personTabs.includes(rootTabId)||(MERGED_CHILD[rootTabId]&&personTabs.includes(MERGED_CHILD[rootTabId]));
   if(hasPersonSub&&castSlots.length>=2){
    const bar=node('div',null,'mb540-target-bar');
    bar.setAttribute('aria-label','적용 대상 슬롯');
    [null,...castSlots].forEach((slot,i)=>{
     const b=button('',()=>{
      if(slot){sharedTargetId=slot.id;targetIds.clear();}
      else{targetIds.set(tabId,'__all__');}
      syncTargetBarLabels();
      paintAll();
      onChange(false);
     });
     targetBarItems.push({btn:b,slot,idx:i-1});
     bar.append(b);
    });
    targetBar=bar;
    syncTargetBarLabels();
   }

   /* 1) Selected Live Tags + Weight Controls (Per-tab preset UI removed in v5.13.2) */
   const liveSec=node('div',null,'mb510-live-sec');
   const liveHead=node('div',null,'mb510-sec-head');
   const liveTitle=node('span',null,'mb510-sec-title','담은 태그');
   const liveActs=node('div',null,'mb510-live-acts');
   const clearBtn=button('비우기',()=>{clearTabTags(tabId);paintAll();onChange();});
   clearBtn.className='mb510-mini-btn';
   liveActs.append(clearBtn);
   liveHead.append(liveTitle,liveActs);

   const liveList=node('div',null,'mb510-live-list');
   liveSec.append(liveHead,liveList);

   /* 2) Verified Same-Category Related Tag Recommendations */
   const relSec=node('div',null,'mb511-rel-sec');
   relSec.hidden=true;
   const relHead=node('div',null,'mb577-rel-head');
   const relLbl=node('span',null,'mb511-rel-lbl','연관 추천');
   const relModeBtn=button('',()=>{setRelMode(getRelMode()==='tab'?'mix':'tab');});
   relModeBtn.className='mb577-rel-mode-btn';
   relModeBtn.setAttribute('aria-label','연관 추천 범위 전환');
   relModeBtn.hidden=(tabId==='all'||tabId==='uc');
   relHead.append(relLbl,relModeBtn);
   const relGrid=node('div',null,'mb511-rel-grid');
   relSec.append(relHead,relGrid);

   /* 3) Search Bar (Promoted above Quick Chips for immediate search) */
   const searchBar=node('div',null,'mb510-search-row');
   const qInp=node('input',null,'mb401-input mb510-search-inp');
   qInp.type='search';qInp.placeholder=meta.placeholder+' · 초성/오타 지원';qInp.value=tabSearchQueries[tabId]||'';
   qInp.setAttribute('aria-label',meta.label+' 태그 검색');
   const cart=makeCart(searchBar,qInp,()=>getTabTags(tabId),()=>targetSlot(tabId)?CAST_SLOTS_KEY:TAB_TAGS_KEY,
    (tag,weight)=>toggleTabTag(tabId,tag,weight,false,true),(count,keepQuery)=>{
     if(!keepQuery)tabSearchQueries[tabId]='';
     if(!count){if(!keepQuery)paintAll(true);return;}
     saveTabTags();
     window.generate?.();
     if(keepQuery){paintLive();paintRecent();onChange(false);}
     else{paintAll(true);onChange();host.scrollTop=0;}
    },tag=>toggleTabTag(tabId,tag,1,false,true),()=>targetSlot(tabId)?.id||'__main__');
   const directAddBtn=cart.add;
   const getDestInfo=()=>{
    const sl=targetSlot(tabId);
    if(sl){
     const sIdx=castSlots.indexOf(sl);
     const raw=getCastSlotLabel(sl,sIdx);
     const lbl=/^(캐릭|자유)\s+\d+$/.test(raw)?(sIdx===0?'캐릭':'캐릭'+(sIdx+1)):raw;
     return {slotLabel:lbl,destLabel:lbl};
    }
    return {slotLabel:'',destLabel:tabId==='uc'?'공용 제외':meta.label};
   };
   const pro=makeProPanel(cart,qInp,()=>onChange(),getDestInfo);

   /* 5) 41K Smart Codex Search Results */
   const codexSec=node('div',null,'mb510-codex-sec');
   const codexHead=node('div',null,'mb579-codex-head');
   const statusLine=node('div',null,'mb510-codex-status','');
   const sortMode='pop';
   codexHead.append(statusLine);
   const resGrid=node('div',null,'mb510-codex-grid');
   const moreBtn=button('더 보기',()=>{shown+=60;paintCodex(false);});
   moreBtn.className='mb401-btn mb510-more-btn';moreBtn.hidden=true;
   codexSec.append(codexHead,pro.panel,resGrid,moreBtn,pro.bottomPanel);

   const recentRow=node('div',null,'mb550-recent-row');recentRow.hidden=true;
   wrap.append(cart.top);
   const hostKids=Array.from(host.children);
   const poseJump=hostKids.find(el=>el.classList?.contains('mb332-qtabs')&&el.querySelector('.mb503-count-jump'));
   if(targetBar)wrap.append(targetBar);
   else if(poseJump){wrap.append(poseJump);hostKids.splice(hostKids.indexOf(poseJump),1);}
   let subs=null,subLabel='';
   let vsecLimits=mb515VsecLimitsByTab.get(tabId);if(!vsecLimits){vsecLimits=new Map();mb515VsecLimitsByTab.set(tabId,vsecLimits);}
   wrap.append(recentRow);
   wrap.append(...hostKids,liveSec,relSec,codexSec);
   host.prepend(wrap);
   bindKeyboardDismiss(qInp,[host,codexSec,resGrid]);
   const layout=(resetScroll=false)=>syncTagSearchLayout(host,qInp,resetScroll);

   let filtered=[],fallback=[],shown=60,lastFuzzy=false,proModel=null;
   let initialQuick=true;
   const hasTag=tag=>{
    const k=normKey(tag);
    if(getTabTags(tabId).some(x=>normKey(x.tag)===k))return true;
    const dst=resolveCanonicalTabId(tabId,tag);
    return dst!==tabId?getTabTags(dst).some(x=>normKey(x.tag)===k):false;
   };
   const paintRelated=()=>{
    const items=getTabTags(tabId);
    const curMode=getRelMode();
    relModeBtn.hidden=(tabId==='all'||tabId==='uc');
    relModeBtn.textContent=curMode==='tab'?'이 탭만':'혼합';
    relModeBtn.classList.toggle('is-tab',curMode==='tab');
    relModeBtn.setAttribute('aria-pressed',String(curMode==='tab'));
    const actSet=activeSearchTags([],targetSlot(tabId)?.id||'__main__');
    const rels=getRelatedTagsFor(items,8,{tabId,mode:curMode,activeTags:actSet});
    const hasMixFallback=!rels.length&&items.length>0&&curMode==='tab'&&tabId!=='all'&&tabId!=='uc'&&getRelatedTagsFor(items,2,{tabId,mode:'mix',activeTags:actSet}).length>0;
    relSec.hidden=!rels.length&&!hasMixFallback;
    relGrid.replaceChildren();
    if(hasMixFallback){
     relGrid.append(node('p',null,'mb577-rel-empty','이 탭 연관 태그가 없어요 · 혼합으로 전환하면 다른 탭 시너지 태그를 볼 수 있어요'));
     return;
    }
    for(const item of rels){
     const b=button('',()=>{
      const dstTab=(item.crossLabel&&item.vtab&&TAB_TAG_IDS.includes(item.vtab))?item.vtab:tabId;
      if(dstTab===tabId&&!hasTag(item.tag)){
       const conflictOpp=proConflict(item.tag,activeSearchTags([],targetSlot(tabId)?.id||'__main__'));
       if(conflictOpp&&cart.hasCurrent(conflictOpp)){
        if(cart.replaceTagNow(item.tag,conflictOpp)){paintRecent();return;}
       }
      }
      toggleTabTag(dstTab,item.tag,1);
      learnCooccurrence([...items.map(x=>x.tag),item.tag]);
      if(dstTab!==tabId)window.rdToast?.(item.crossLabel+' 탭에 함께 담았어요','ok');
      paintAll();onChange();
     });
     b.className='mb511-rel-chip'+(item.crossLabel?' is-cross':'');
     b.addEventListener('mousedown',e=>e.preventDefault());
     const lbl=searchChipName(item.tag,item.ko)+(item.crossLabel?' · '+item.crossLabel:'');
     relGrid.append(paintSearchPill(b,lbl,item.tag));
    }
   };
   relRefreshers.add({host:relSec,refresh:paintRelated});
   const paintLive=()=>{
    syncTargetBarLabels();
    const items=getTabTags(tabId);
    liveSec.hidden=!items.length;
    liveTitle.textContent='담은 태그 ('+items.length+')';
    liveList.replaceChildren();
    for(const it of items){
     const row=node('div',null,'mb510-live-row');
     const info=node('div',null,'mb510-live-info');
     appendSearchTagLabel(info,it.tag,getKoForTag(it.tag),{displayTag:formatWeightedTag(it)});
     bindTagLongPress(info,it.tag,tabId,()=>{paintAll(true);onChange();});
     const ctrl=node('div',null,'mb510-live-ctrl');
     const dec=button('−',()=>{setTabTagWeight(tabId,it.tag,stepWeight(it,-0.05));paintLive();onChange();});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{setTabTagWeight(tabId,it.tag,1);paintLive();onChange();});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{setTabTagWeight(tabId,it.tag,stepWeight(it,0.05));paintLive();onChange();});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{toggleTabTag(tabId,it.tag);paintAll();onChange();});
     del.className='mb401-wt-del';
     if(targetSlot(tabId))ctrl.append(roleStepButton(it,paintLive,onChange));
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     liveList.append(row);
    }
    paintRelated();
   };
   const paintRecent=()=>{
    const isQuick=r=>meta.quick.some(e=>normKey(Array.isArray(e)?e[0]:e)===normKey(r.tag));
    const records=[...new Set(recent.map(tag=>smartByTag.get(tag)).filter(r=>r&&!r.isJunk&&
     (tabId==='all'||r.vtab===tabId||isQuick(r))&&!(tabId==='uc'&&r.tag==='uncensored')))].slice(0,8);
    recentRow.replaceChildren();recentRow.hidden=!records.length;
    if(!records.length)return;
    const recentRail=node('div',null,'mb565-recent-rail');
    recentRail.append(node('span',null,'mb550-recent-title','최근'));
    const firstCounts=new Map();
    const tokLists=records.map(r=>{
     const tag=r.nai||r.tag;
     const toks=cleanKoTokens(r.r[6],tag);
     const f=toks[0]||getKoForTag(tag);
     if(f)firstCounts.set(f,(firstCounts.get(f)||0)+1);
     return {r,tag,toks,first:f};
    });
    for(const {tag,toks,first} of tokLists){
     let ko=first;
     if(ko&&(GENERIC_RECENT_KO.has(ko)||(firstCounts.get(ko)||0)>1)){
      if(toks[1])ko=toks[1];
      else if((firstCounts.get(ko)||0)>1)ko=ko+' ('+tag+')';
     }
     const b=button('',()=>{
      if(!hasTag(tag)){
       const conflictOpp=proConflict(tag,activeSearchTags([],targetSlot(tabId)?.id||'__main__'));
       if(conflictOpp&&cart.hasCurrent(conflictOpp)){
        if(cart.replaceTagNow(tag,conflictOpp)){paintRecent();return;}
       }
      }
      const added=toggleTabTag(tabId,tag);
      if(added){const cur=getTabTags(tabId);if(cur.length>=2)learnCooccurrence(cur.map(x=>x.tag));}
      paintAll();onChange();
     });
     b.setAttribute('aria-pressed',String(hasTag(tag)));
     bindTagLongPress(b,tag,tabId,()=>{paintAll(true);onChange();});
     recentRail.append(paintSearchPill(b,searchChipName(tag,ko),tag));
    }
    recentRow.append(recentRail);
    const clrRecent=button('비우기',()=>{
     const snapshot=recent.slice();
     recent.length=0;
     try{localStorage.removeItem('mb_search_recent_v1');}catch(_){}
     paintRecent();
     const oldU=$('mb570-undo-toast');if(oldU)oldU.remove();
     const ut=ep(node('div','mb570-undo-toast','mb570-undo-toast'));
     ut.append(node('span',null,null,'최근 태그 비움'));
     const ub=button('되돌리기',()=>{
      recent.splice(0,recent.length,...snapshot);
      try{localStorage.setItem('mb_search_recent_v1',JSON.stringify(recent));}catch(_){}
      paintRecent();ut.remove();window.rdToast?.('최근 기록을 복원했어요','ok');
     });
     ut.append(ub);document.body.append(ut);
     setTimeout(()=>{if(ut.isConnected)ut.remove();},5000);
    });
    clrRecent.className='mb564-recent-clear';
    clrRecent.setAttribute('aria-label','최근 태그 기록 비우기');
    recentRow.append(clrRecent);
   };
   const paintUcBundles=()=>{
     const bHost=quickGrid.parentElement;if(!bHost)return;let bRow=bHost.querySelector('.mb570-uc-bundles');
     if(tabId!=='uc'){if(bRow)bRow.remove();return;}
     if(!bRow){bRow=node('div',null,'mb570-uc-bundles');quickGrid.before(bRow);}
     bRow.replaceChildren(node('span',null,'mb570-uc-blbl','묶음 프리셋'));
     const bundles=[
      ['인체·손가락 보정',['bad anatomy','bad hands','extra digits','fewer digits','missing fingers','mutated hands']],
      ['텍스트·워터마크 제거',['text','watermark','signature','username','logo','speech bubble','bar censor','mosaic censoring']],
      ['저화질·흐림 제거',['lowres','worst quality','bad quality','blurry','jpeg artifacts','chromatic aberration']]
     ];
     for(const [lbl,tags] of bundles){
      const allOn=tags.every(t=>hasTag(t));
      const bb=button(lbl,()=>{
       for(const t of tags){if(allOn){if(hasTag(t))toggleTabTag(tabId,t);}else{if(!hasTag(t))toggleTabTag(tabId,t);}}
       paintAll();onChange();
      });
      bb.className='mb570-uc-bchip';bb.setAttribute('aria-pressed',String(allOn));
      bRow.append(bb);
     }
    };
    const paintQuick=()=>{paintUcBundles();
    quickGrid.replaceChildren();
    for(const entry of meta.quick){
     const qt=Array.isArray(entry)?entry[0]:entry;
     const ko=Array.isArray(entry)?entry[1]:getKoForTag(qt);
     const on=hasTag(qt);
     const b=button('',()=>{const added=toggleTabTag(tabId,qt,1);if(added){const cur=getTabTags(tabId);if(cur.length>=2)learnCooccurrence(cur.map(x=>x.tag));}paintAll();onChange();});
     b.className='mb510-qchip'+(on?' active':'');
     b.setAttribute('aria-pressed',String(on));
     quickGrid.append(paintSearchPill(b,searchChipName(qt,ko),qt));
    }
   };
   const paintCodex=(reset=true)=>{
    layout();cart.paint();
    if(reset)shown=60;
    if(!state.loaded){
     resGrid.replaceChildren();moreBtn.hidden=true;
     if(state.error){
      statusLine.textContent='도감 오프라인 · 직접 입력 가능';
      renderCodexOfflineBox(resGrid,()=>paintCodex(true));
     }else{
      statusLine.textContent='4.1만 도감 불러오는 중…';
     }
     return;
    }
    const rawQ=(qInp.value||'').trim();
    if(reset||!filtered.length){
     const res=proModel=searchCodexSmart(rawQ,{tabId});
     const baseRows=!rawQ&&subs?res.rows.filter(r=>matchSubFilter(tabId,r,subs,subLabel)):res.rows;
     filtered=rawQ?baseRows:baseRows.filter(r=>!getUserTagOverride(r[10]||r[0])?.hidden);
     fallback=res.fallbackRows;
     lastFuzzy=res.fuzzy;
    }
    const destInfo=getDestInfo();
    statusLine.classList.toggle('mb561-query-status',!!rawQ);
    statusLine.replaceChildren();
    if(rawQ){
     if(personTabs.includes(tabId)&&castSlots.length>=2){
      const curSl=targetSlot(tabId);
      const curLbl=destInfo.slotLabel||'전체';
      const cycBtn=button('적용: '+curLbl+' ↻',()=>{
       const order=[null,...castSlots];
       const curIdx=curSl?order.findIndex(s=>s&&s.id===curSl.id):0;
       const nextSlot=order[(curIdx+1)%order.length];
       if(nextSlot){sharedTargetId=nextSlot.id;targetIds.clear();}
       else{targetIds.set(tabId,'__all__');}
       try{window.rdHaptic?.('step');window.AndroidBridge?.hapticKind?.('step','normal');}catch(_){}
       syncTargetBarLabels();
       paintAll();
       onChange(false);
      });
      cycBtn.className='mb515-dest-cycle-btn';
      cycBtn.setAttribute('aria-label','검색 적용 대상 변경 (현재: '+curLbl+')');
      statusLine.append(cycBtn,document.createTextNode(' · '+resultCount(filtered,fallback,lastFuzzy)));
     }else{
      statusLine.textContent=(destInfo.slotLabel?'적용: '+destInfo.slotLabel+' · ':'')+resultCount(filtered,fallback,lastFuzzy);
     }
    }else{
     statusLine.textContent=isCodexIndexing()?'정확 검색 준비됨 · 확장 인덱스 준비 중':((meta.cats.length||meta.subs.length?meta.label:'전체')+' 도감 · '+filtered.length.toLocaleString()+'개');
    }
    if(rawQ&&isCodexIndexing())appendCodexStatusHint(statusLine);
    pro.paint(rawQ,rawQ?proModel:null);
    const active=activeSearchTags(cart.pending(),targetSlot(tabId)?.id||'__main__');
    resGrid.replaceChildren();
    if(!filtered.length&&!fallback.length){
     if(!pro.hasRescue())resGrid.append(node('p',null,'mb504-empty-inline','검색 결과가 없어요. 위 [+ 직접담기]로 영문 태그를 바로 넣을 수 있어요.'));
     moreBtn.hidden=true;
     return;
    }
    const sortRows=rows=>{
     if(sortMode==='pop'||rows.length<=1)return rows;
     const arr=rows.slice();
     if(sortMode==='recent'){
      const recRank=new Map();
      recent.forEach((t,i)=>{const k=normKey(t);if(k&&!recRank.has(k))recRank.set(k,i);});
      arr.sort((a,b)=>{
       const ra=recRank.get(normKey(dispTag(a[10]||a[0])))??999999;
       const rb=recRank.get(normKey(dispTag(b[10]||b[0])))??999999;
       return ra-rb;
      });
     }else if(sortMode==='ko'){
      const koKey=r=>{const t=dispTag(r[10]||r[0]);return (getKoForTag(t,r[6])||String(r[5]||'').trim()||t);};
      arr.sort((a,b)=>koKey(a).localeCompare(koKey(b),'ko'));
     }
     return arr;
    };
    const sortedMain=sortRows(filtered);
    const sortedFallback=sortRows(fallback);
    const stamp={epoch:tabSearchCtrl?.getEpoch?.()||0,query:rawQ};
    const fbSet=new Set(sortedFallback);
    const crossSet=proModel?.crossTabTags;
    const charSlotOwners=(tag)=>{
     if(!personTabs.includes(tabId)||castSlots.length<2||targetSlot(tabId))return [];
     const nk=normKey(tag);
     const out=[];
     castSlots.forEach((sl,idx)=>{
      if((sl.targets?.[tabId]||[]).some(x=>normKey(x.tag)===nk)){
       const raw=getCastSlotLabel(sl,idx);
       const lbl=/^(캐릭|자유)\s+\d+$/.test(raw)?('캐릭'+(idx+1)):raw;
       out.push({idx,lbl});
      }
     });
     return out;
    };
    const makeCard=r=>{
     const tag=dispTag(r[10]||r[0]);
     const ko=getKoForTag(tag,r[6])||String(r[5]||'').trim();
     const b=cart.result(tag,hasTag(tag),stamp);
     appendSearchTagLabel(b,tag,ko,{card:true});
     const owners=charSlotOwners(tag);
     if(owners.length){
      b.classList.add('mb513-has-char-pick');
      const wrapB=node('span',null,'mb513-slot-badges');
      for(const o of owners){
       const chip=node('span',null,'mb513-slot-pill mb513-slot-c'+(o.idx+1),o.lbl);
       wrapB.append(chip);
      }
      b.append(wrapB);
     }
     bindTagLongPress(b,tag,tabId,()=>{paintAll(true);onChange();});
     const isCross=fbSet.has(r)||(crossSet&&crossSet.has(mb560Query.fold(tag)));
     if(isCross){
      const rec=smartByTag.get(mb560Query.fold(tag));
      const srcLbl=TAB_SEARCH_META[rec?.vtab]?.label||'타 분류';
      b.append(node('small',null,'mb5100-dest-badge',srcLbl+' → '+destInfo.destLabel));
     }
     return proResultRow(b,tag,active,cart.replaceTagNow);
    };
    const subDefs=!rawQ?(tabId==='cloth_all'?[...SUB_FILTERS.undress,...SUB_FILTERS.cloth]:(SUB_FILTERS[tabId]||null)):null;
    if(subDefs){
     codexHead.hidden=true;
     resGrid.classList.add('is-vsec');
     moreBtn.hidden=true;
     const VSEC_INIT=9,VSEC_STEP=30;
     const used=new Set();
     const groups=[];
     for(const [sLabel,sKeys] of subDefs){
      const rows=sortedMain.filter(r=>matchSubFilter(tabId,r,sKeys,sLabel));
      for(const r of rows)used.add(r);
      if(rows.length)groups.push([sLabel,rows]);
     }
     const rest=sortedMain.filter(r=>!used.has(r));
     if(rest.length)groups.push(['기타',rest]);
     const frag=document.createDocumentFragment();
     for(const [sLabel,rows] of groups){
      const lim=vsecLimits.get(sLabel)||VSEC_INIT;
      const sec=node('div',null,'mb513-vsec');
      const hd=node('div',null,'mb513-vsec-hd');
      const title=node('div',null,'mb513-vsec-title');
      title.append(node('span',null,'mb513-vsec-dot'),node('span',null,null,sLabel),node('span',null,'mb513-vsec-cnt',rows.length.toLocaleString()+'개'));
      hd.append(title);
      const acts=node('div',null,'mb513-vsec-acts');
      if(lim>VSEC_INIT){
       const foldBtn=button('접기',()=>{vsecLimits.delete(sLabel);paintCodex(false);});
       foldBtn.className='mb513-vsec-fold';
       acts.append(foldBtn);
      }
      if(rows.length>lim){
       const rem=rows.length-lim;
       const expBtn=button('더 보기 +'+rem.toLocaleString(),()=>{vsecLimits.set(sLabel,lim+VSEC_STEP);paintCodex(false);});
       expBtn.className='mb513-vsec-more';
       acts.append(expBtn);
      }
      if(acts.childElementCount)hd.append(acts);
      const grid=node('div',null,'mb513-vsec-grid');
      for(const r of rows.slice(0,lim))grid.append(makeCard(r));
      sec.append(hd,grid);
      frag.append(sec);
     }
     resGrid.append(frag);
    }else{
     codexHead.hidden=false;
     resGrid.classList.remove('is-vsec');
     const frag=document.createDocumentFragment();
     const visibleRows=sortedMain.concat(sortedFallback).slice(0,shown);
     for(const r of visibleRows){
      if(r===sortedFallback[0])frag.append(node('strong',null,'mb540-fallback','전체 도감에서 찾은 결과 · '+destInfo.destLabel+'에 적용'));
      frag.append(makeCard(r));
     }
     resGrid.append(frag);
     moreBtn.hidden=sortedMain.length+sortedFallback.length<=shown;
     if(!moreBtn.hidden)moreBtn.textContent='더 보기 (+'+Math.min(60,sortedMain.length+sortedFallback.length-shown)+')';
    }
   };
   const paintAll=(reset=false)=>{paintLive();paintRecent();paintCodex(reset);};
   let tabSearchCtrl=null;
   tabSearchCtrl=bindLiveTagSearch(qInp,()=>paintCodex(true),(_ep,q)=>{
    handleSearchEnter(resGrid,q,t=>smartByTag.get(mb560Query.fold(t))?.r);
   },()=>{
    pro.invalidate();tabSearchQueries[tabId]=qInp.value;layout(true);
   },120,{staleTargets:[resGrid,pro.panel,pro.bottomPanel],listEl:resGrid});
   cart.setFreshGuard((ep,qStr)=>tabSearchCtrl.isFresh(ep,qStr));
   let pendingScrollRestore=Number(opts.restoreScroll)||0;
   const scrollEl=opts.scrollContainer||host;
   const ready=()=>{
    if(!wrap.isConnected)return;
    paintLive();paintRecent();
    paintCodex(true);
    if(pendingScrollRestore>0&&scrollEl&&scrollEl.isConnected){
     const targetY=pendingScrollRestore;
     pendingScrollRestore=0;
     scrollEl.scrollTop=targetY;
     requestAnimationFrame(()=>{if(scrollEl.isConnected)scrollEl.scrollTop=targetY;});
    }
   };
   if(state.indexStage<2){
    const onTabStage=()=>{if(!wrap.isConnected||state.indexStage>=2){window.removeEventListener('mb5103-codex-stage',onTabStage);if(!wrap.isConnected)return;}ready();};
    window.addEventListener('mb5103-codex-stage',onTabStage);
   }
   queueMicrotask(ready);
   if(!state.loaded)loadCodex().then(ready,ready);
  }

  /* ---- v5.3.0 Multi-Character Cast Slots (Female / Futanari / Partner / Species) ---- */
  const CAST_SLOTS_KEY='mb_cast_slots_v1';
  let castSlotSeq=0;
  let activeCastIdx=0;
  const SLOT_ROLE_RE=/^(?:source|target|mutual)#/i;
  const SLOT_ROLE_VALUES=['','source#','target#','mutual#'];
  const SLOT_ROLE_LABELS=['기본','주체','대상','상호'];
  function roleStepButton(item,paint,changed){
   const existing=String(item.tag).match(SLOT_ROLE_RE)?.[0].toLowerCase()||'';
   const idx=Math.max(0,SLOT_ROLE_VALUES.indexOf(item.rolePrefix||existing));
   const curVal=SLOT_ROLE_VALUES[idx];
   const roleHints=['기본 (역할 지정 없음)','주체 (source# · 하는 쪽)','대상 (target# · 당하는 쪽)','상호 (mutual# · 서로)'];
   const b=button(SLOT_ROLE_LABELS[idx],()=>{
    pushUndo(CAST_SLOTS_KEY,true);
    item.tag=item.tag.replace(SLOT_ROLE_RE,'');
    item.rolePrefix=SLOT_ROLE_VALUES[(idx+1)%SLOT_ROLE_VALUES.length];
    saveCastSlots();window.generate?.();paint();changed();
   });
   b.className='mb550-role-btn';
   b.dataset.role=curVal;
   b.title=roleHints[idx];
   b.setAttribute('aria-label','태그 역할: '+roleHints[idx]);
   return b;
  }
  function loadSlotTag(x){
   const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};
   if(SLOT_ROLE_VALUES.includes(x.rolePrefix)&&x.rolePrefix)t.rolePrefix=x.rolePrefix;
   if(x.disabled===true)t.disabled=true;
   return t;
  }
  function stripSlotRoles(text){
   if(!/(?:source|target|mutual)#/i.test(text))return text;
   const {parseNaiAst,serializeNaiAst}=window.rdSceneEngine;
   const strip=nodes=>nodes.map(n=>n.kind==='weight'?{...n,children:strip(n.children)}:
    SLOT_ROLE_RE.test(n.prefix)?{...n,raw:n.core}:n);
   return serializeNaiAst(strip(parseNaiAst(text)));
  }
  const SPECIES_TAG=/\b(?:orc|goblin|monster|tentacles?|slime|furry|giant|demon|alien)\b/i;
  const HUMAN_MALE_TAG=/^(?:[1-9]\d*\s?)?boys?$|^(?:male|(?:faceless|muscular|adult) male|(?:old|adult) man|man)$/i;
  function slotHasTag(slot,pattern){
   let result=false;
   window.rdSceneEngine.filterNaiAst(getSlotCombinedTags(slot).join(', '),n=>{
    if(pattern.test(n.norm))result=true;
    return true;
   });
   return result;
  }
  function inferPartnerKind(slot){
   if(['male','female','other'].includes(slot.partnerKind))return slot.partnerKind;
   if(slotHasTag(slot,/^(?:[1-9]\d*\s?)?girls?$|^(?:female|woman|faceless female)$/i))return 'female';
   return slotHasTag(slot,SPECIES_TAG)?'other':'male';
  }
  function isFemaleCastSlot(slot){return slot.role==='female'||inferPartnerKind(slot)==='female';}
  function partnerDefaults(kind){
   return (kind==='male'?['boy','faceless male']:kind==='female'?['girl']:[]).map(tag=>({tag,weight:1}));
  }
  function isUntouchedFreeSlot(slot,kind){
   const defaults=partnerDefaults(kind);
   return !slot.presetIds?.length&&slot.tags.length===defaults.length&&
    (defaults.length>0||slot.kindAuto===true)&&defaults.every(d=>slot.tags.some(t=>t.tag===d.tag&&t.weight===1&&!t.rolePrefix));
  }
  function changePartnerKind(slot,kind){
   const previous=inferPartnerKind(slot);
   if(previous===kind)return;
   pushUndo(CAST_SLOTS_KEY,true);
   const untouched=isUntouchedFreeSlot(slot,previous);
   if(untouched)slot.tags=partnerDefaults(kind);
   slot.partnerKind=kind;slot.kindAuto=untouched;
   saveCastSlots();window.withUndoSuppressed(syncLegacyCountFromCast);window.generate?.();
  }
  const CAST_QUICK_FEMALE=[
   ['futanari','후타나리'],['penis','페니스'],['large breasts','거유'],['small breasts','빈유'],
   ['cat ears','고양이귀'],['fox ears','여우귀'],['elf','엘프'],['pregnant','임신'],
   ['halo','헤일로'],['demon horns','악마 뿔']
  ];
  const CAST_QUICK_PARTNER=[
   ['1boy','남자'],['faceless male','얼굴 가림'],['orc','오크'],['goblin','고블린'],
   ['green skin','초록 피부'],['muscular male','근육남'],['old man','아저씨'],['giant','거구'],
   ['monster','몬스터'],['tentacles','촉수'],['slime (substance)','슬라임'],['furry male','수인(남)']
  ];
  const CAST_QUICK_OTHER=[
   ['orc','오크'],['goblin','고블린'],['monster','몬스터'],['tentacles','촉수'],['slime (substance)','슬라임'],
   ['furry male','수인(남)'],['giant','거구'],['demon','악마'],['alien','외계인']
  ];
  function defaultCastSlots(){
   const curChar=typeof getActiveSingle==='function'?(getActiveSingle('group-char')||''):'';
   return [
    {id:'cs_1',role:'female',charId:curChar,tags:[],presetIds:[]},
    {id:'cs_2',role:'partner',charId:'',partnerKind:'male',kindAuto:true,tags:partnerDefaults('male'),presetIds:[]}
   ];
  }
  function loadCastSlots(){
   try{
    const raw=JSON.parse(localStorage.getItem(CAST_SLOTS_KEY)||'null');
    if(Array.isArray(raw)&&raw.length){
     return raw.slice(0,6).map((s,i)=>{
      const slot={
      id:typeof s?.id==='string'&&s.id?s.id:'cs_'+(i+1),
      role:s?.role==='partner'?'partner':'female',
      charId:typeof s?.charId==='string'?s.charId:'',
      tags:Array.isArray(s?.tags)?s.tags.filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(loadSlotTag):[],
      targets:Object.fromEntries(personTabs.map(k=>[k,Array.isArray(s?.targets?.[k])?s.targets[k].filter(t=>typeof t?.tag==='string'&&t.tag.trim()).map(loadSlotTag):[]])),
      presetIds:Array.isArray(s?.presetIds)?s.presetIds.filter(x=>typeof x==='string'):[]
      };
      if(slot.role==='partner'){
       slot.partnerKind=s?.partnerKind;
       slot.partnerKind=inferPartnerKind(slot);
       if(s?.kindAuto===true)slot.kindAuto=true;
      }
      return slot;
     });
    }
   }catch(_){}
   return defaultCastSlots();
  }
  let castSlots=loadCastSlots();
  function saveCastSlots(){
   try{localStorage.setItem(CAST_SLOTS_KEY,JSON.stringify(castSlots));}catch(_){}
   window.rdMb401Codex?.syncActiveTray?.();
   queueMicrotask(()=>window.rdNai?.syncAutoSize?.());
  }
  function syncLegacyCountFromCast(){
   const fCnt=castSlots.filter(isFemaleCastSlot).length;
   const pCnt=castSlots.filter(s=>!isFemaleCastSlot(s)&&!isTentacleOnlySlot(s)&&(inferPartnerKind(s)==='male'||slotHasTag(s,HUMAN_MALE_TAG))).length;
   const hasTent=castSlots.some(isTentacleOnlySlot);
   let target='1:1';
   if(fCnt===1&&pCnt===0)target=hasTent?'tentacles':'solo';
   else if(fCnt>=2&&pCnt===0)target='2:0';
   else if(pCnt>=1&&pCnt<=5)target='1:'+pCnt;
   const cur=typeof getActiveSingle==='function'?(getActiveSingle('group-count')||''):'';
   if(cur!==target){
    const c=document.querySelector('#group-count .chip[data-val="'+target+'"]');
    if(c&&!c.hidden&&!c.classList.contains('hidden'))c.click();
   }
  }
  function getSlotCombinedTags(slot){
   if(!slot)return [];
   const parts=[];
   const customMap=new Map(listCustomChips().map(c=>[c.id,c]));
   for(const pid of (slot.presetIds||[])){
    const ch=customMap.get(pid);
    if(typeof ch?.tags==='string'&&ch.tags.trim())parts.push(ch.tags.trim());
   }
   if(Array.isArray(slot.tags)&&slot.tags.length){
    const s=serializeWeightedTags(slot.tags);
    if(s)parts.push(s);
   }
   for(const tab of personTabs){
    if(slot.targets?.[tab]?.length)parts.push(serializeWeightedTags(slot.targets[tab]));
   }
   return parts.filter(Boolean);
  }
  function isTentacleOnlySlot(slot){
   if(!slot||slot.role!=='partner'||isFemaleCastSlot(slot))return false;
   return slotHasTag(slot,/\btentacles?\b/)&&!slotHasTag(slot,/\b(boy|male|man|orc|goblin|monster|furry|slime)\b/);
  }
  function getCastSlotLabel(slot,idx){
   const defLbl=idx===0?'캐릭':'캐릭'+(idx+1);
   if(!slot)return defLbl;
   if(slot.role==='female'){
    const cat=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
    const rawName=(slot.charId&&cat[slot.charId]?.name)||defLbl;
    const baseName=rawName.replace(/\s*\([^)]*\)\s*$/,'').trim()||rawName;
    const blob=getSlotCombinedTags(slot).join(', ').toLowerCase();
    return /\bfutanari\b/.test(blob)?(baseName+'(후타)'):baseName;
   }
   return defLbl;
  }
  function getCastSummary(){
   const fSlots=castSlots.filter(s=>s.role==='female');
   const pSlots=castSlots.filter(s=>s.role==='partner'&&!isTentacleOnlySlot(s));
   const hasTent=castSlots.some(isTentacleOnlySlot);
   const hasFuta=fSlots.some(s=>/\bfutanari\b/i.test(getSlotCombinedTags(s).join(', ')));
   if(fSlots.length===1&&pSlots.length===0&&!hasTent){
    const cat=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
    const nm=fSlots[0].charId&&cat[fSlots[0].charId]?.name;
    return nm?(hasFuta?nm+'(후타)':nm):(hasFuta?'단독(후타)':'단독');
   }
   const parts=[];
   if(fSlots.length)parts.push('여'+fSlots.length+(hasFuta?'(후타)':''));
   if(pSlots.length)parts.push('자유'+pSlots.length);
   if(hasTent)parts.push('촉수');
   return parts.join('·')||'선택';
  }
  function addCastSlot(role){
   if(castSlots.length>=6){window.rdToast?.('등장인물은 최대 6명까지 추가할 수 있어요','warn');return false;}
   pushUndo(CAST_SLOTS_KEY,true);
   castSlotSeq+=1;
   const id='cs_'+Date.now().toString(36)+'_'+castSlotSeq;
   const slot=role==='partner'
    ?{id,role:'partner',charId:'',partnerKind:'male',kindAuto:true,tags:partnerDefaults('male'),presetIds:[]}
    :{id,role:'female',charId:'',tags:[],presetIds:[]};
   castSlots.push(slot);
   activeCastIdx=castSlots.length-1;
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
   return true;
  }
  function removeCastSlot(idx){
   if(castSlots.length<=1)return false;
   if(!castSlots[idx])return false;
   pushUndo(CAST_SLOTS_KEY,true);
   const first=castSlots.find(s=>s.role==='female');
   const [removed]=castSlots.splice(idx,1);
   if(sharedTargetId===removed.id||castSlots.length<2)sharedTargetId='';
   for(const [k,v] of targetIds)if(v===removed.id||castSlots.length<2)targetIds.delete(k);
   window.withUndoSuppressed?.(()=>{
    if(removed===first)syncFirstFemale();
   });
   if(activeCastIdx>idx)activeCastIdx--;
   if(activeCastIdx>=castSlots.length)activeCastIdx=castSlots.length-1;
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
   return true;
  }
  function syncFirstFemale(){
   const id=castSlots.find(s=>s.role==='female')?.charId||'';
   const chips=[...document.querySelectorAll('#group-char .chip')];
   const old=chips.find(c=>c.classList.contains('active')),next=chips.find(c=>id&&c.dataset.val===id);
   if(old!==next)(next||old)?.click();
   if((getActiveSingle('group-char')||'')!==(next?.dataset.val||'')){
    for(const c of chips)c.classList.toggle('active',c===next);
    updateAllDynamicFilters();
   }
  }
  function setCastSlotChar(idx,charId){
   const s=castSlots[idx];if(!s||s.role!=='female')return;
   const nextId=s.charId===charId?'':charId;
   if(nextId===s.charId)return;
   pushUndo(CAST_SLOTS_KEY,true);
   s.charId=nextId;
   saveCastSlots();
   window.withUndoSuppressed?.(()=>{
    if(s===castSlots.find(x=>x.role==='female'))syncFirstFemale();
   });
   window.generate?.();
  }
  function toggleCastSlotTag(idx,tagStr,weight=1,defer=false){
   const s=castSlots[idx];if(!s)return false;
   const raw=String(tagStr||'').trim();
   const t=smartByTag.get(dispTag(raw).toLowerCase())?.nai||raw;if(!t)return false;
   const k=t.toLowerCase();
   if(!defer)pushUndo(CAST_SLOTS_KEY,true);
   if(s.role==='partner'&&inferPartnerKind(s)==='male'&&['tentacles','monster','slime','slime (substance)'].includes(k)&&isUntouchedFreeSlot(s,'male')){s.tags=[];s.partnerKind='other';}
   s.kindAuto=false;
   const i=s.tags.findIndex(x=>normKey(x.tag)===normKey(t)||normKey(x.tag)===normKey(raw));
   if(i>=0)s.tags.splice(i,1);
   else {rememberTag(t);s.tags.push({tag:t,weight:Number.isFinite(Number(weight))?Number(weight):1});}
   if(!defer){saveCastSlots();window.withUndoSuppressed?.(syncLegacyCountFromCast);window.generate?.();}
   return i<0;
  }
  function setCastSlotTagWeight(idx,tagStr,nextWeight){
   const s=castSlots[idx];if(!s)return;
   const k=normKey(tagStr);
   const it=s.tags.find(x=>normKey(x.tag)===k);
   if(!it)return;
   pushUndo(CAST_SLOTS_KEY,true);
   it.weight=Math.max(-3,Math.min(3,Math.round(Number(nextWeight)*20)/20));
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
  }
  function clearCastSlotTags(idx){
   const s=castSlots[idx];if(!s)return;
   if(!s.tags.length&&!s.presetIds.length)return;
   pushUndo(CAST_SLOTS_KEY,true);
   s.tags=[];s.presetIds=[];s.kindAuto=false;
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
  }
  function toggleCastSlotPreset(idx,presetId){
   const s=castSlots[idx];if(!s)return;
   pushUndo(CAST_SLOTS_KEY,true);
   const i=s.presetIds.indexOf(presetId);
   if(i>=0)s.presetIds.splice(i,1);
   else s.presetIds.push(presetId);
   saveCastSlots();
   window.withUndoSuppressed?.(syncLegacyCountFromCast);
   window.generate?.();
  }
  function saveCastSlotAsPreset(idx,rawName){
   const s=castSlots[idx];if(!s||!s.tags.length)return null;
   const tagStr=serializeWeightedTags(s.tags);if(!tagStr)return null;
   const cat=s.role==='partner'?'cast_partner':'cast_female';
   const name=String(rawName||'').trim().slice(0,28)||((getKoForTag(s.tags[0].tag)||s.tags[0].tag).slice(0,20)+' 프리셋');
   const list=listCustomChips();
   tabChipSeq+=1;
   const id='c_'+Date.now().toString(36)+'_'+tabChipSeq;
   list.push({id,cat,name,tags:tagStr,neg:'',createdAt:Date.now()});
   if(!writeStorageWithUndo(CUSTOM_CHIPS_KEY,list)){window.rdToast?.('프리셋을 저장하지 못했어요','warn');return null;}
   rememberPresetTags(tagStr);
   s.tags=[];
   if(!s.presetIds.includes(id))s.presetIds.push(id);
   saveCastSlots();
   syncLegacyCountFromCast();
   window.generate?.();
   window.rdToast?.('슬롯 프리셋으로 저장했어요: '+name,'ok');
   return id;
  }
  function resetCastSlots(){
   sharedTargetId='';
   targetIds.clear();
   castSlots=defaultCastSlots();
   activeCastIdx=0;
   saveCastSlots();
  }
  function buildFemaleCharText(slot){
   const cat=typeof getEffectiveCharacters==='function'?getEffectiveCharacters():{};
   const ch=slot.charId&&cat[slot.charId]?cat[slot.charId]:null;
   const parts=['girl'];
   if(ch){
    if(ch.baseTags)parts.push(ch.baseTags);
    const defSkin=ch.skins?.default;
    if(defSkin&&defSkin.tags)parts.push(defSkin.tags);
   }
   for(const extra of getSlotCombinedTags(slot))parts.push(extra);
   const joined=parts.filter(Boolean).join(', ');
   return window.rdSceneEngine?.dedupeNaiAst?window.rdSceneEngine.dedupeNaiAst(joined):joined;
  }
  function buildPartnerSlotText(slot){
   const extras=getSlotCombinedTags(slot);
   const joined=extras.join(', ');
   return window.rdSceneEngine?.dedupeNaiAst?window.rdSceneEngine.dedupeNaiAst(joined):joined;
  }
  const LEGACY_COUNT_TOK_RE=/^(?:[1-9]\d*girls?|multiple\s+girls|[1-9]\d*boys?|multiple\s+boys|solo|tentacles)$/i;
  function applyCastOverlay(promptObj,opts={}){
   if(!promptObj||!Array.isArray(castSlots)||!castSlots.length)return promptObj;
   const fSlots=castSlots.filter(isFemaleCastSlot);
   const tentSlots=castSlots.filter(isTentacleOnlySlot);
   const actorSlots=castSlots.filter(s=>!isTentacleOnlySlot(s));
   const pActorSlots=actorSlots.filter(s=>!isFemaleCastSlot(s));
   const hasTent=tentSlots.length>0||castSlots.some(s=>/\btentacles?\b/i.test(getSlotCombinedTags(s).join(', ')));
   const hasFuta=fSlots.some(s=>/\bfutanari\b/i.test(getSlotCombinedTags(s).join(', ')));
   const boyCount=pActorSlots.filter(s=>inferPartnerKind(s)==='male'||slotHasTag(s,HUMAN_MALE_TAG)).length;
   const {dedupeNaiAst,filterNaiAst}=window.rdSceneEngine;
   const merge=(...parts)=>dedupeNaiAst(parts.filter(Boolean).join(', '));
   const ucChips=listCustomChips().filter(c=>c.cat==='uc'&&state.activeCustom.has(c.id));
   const tabUc=merge(serializeWeightedTags(state.tabTags.uc),...ucChips.map(c=>c.tags));
   const neg=tabUc?merge(promptObj.neg,tabUc):promptObj.neg;
   const headTags=[];
   if(fSlots.length===1)headTags.push('1girl');
   else if(fSlots.length>=2)headTags.push(fSlots.length+'girls','multiple girls');
   if(boyCount===1)headTags.push('1boy');
   else if(boyCount>=2)headTags.push(boyCount+'boys','multiple boys');
   if(actorSlots.length===1&&fSlots.length===1&&!hasTent)headTags.push('solo');
   if(hasFuta){
    headTags.push('futanari');
    if(fSlots.length>=2)headTags.push('futanari with female');
   }else if(fSlots.length>=2&&boyCount===0){
    headTags.push('yuri');
   }
   if(hasTent)headTags.push('tentacles');

   const cleanPos=filterNaiAst(String(promptObj.pos||''),nd=>{
    const t=nd.norm||nd.raw;
    return nd.prefix||(!LEGACY_COUNT_TOK_RE.test(t)&&(boyCount>0||!/^hetero$/i.test(t)));
   });
   const pos=merge(...headTags,cleanPos,...tentSlots.flatMap(getSlotCombinedTags).map(stripSlotRoles));
   const first=fSlots.find(s=>s.role==='female'),original=promptObj.chars?.[0];
   const origMales=Array.isArray(promptObj.chars)?promptObj.chars.slice(1):[];
   let origMaleIdx=0;
   const useCoords=opts?.includeBuilderGrid!==false;
   const model=window.rdNai?.getOpts?.()?.model||'nai-diffusion-5-full';
   const autoPts=useCoords&&actorSlots.length>1?window.rdSceneEngine.computeAutoCoords(actorSlots.length,model):[];
   if(actorSlots.length<=1&&!original?.text){
    return {...promptObj,neg,tabUc,pos:merge(pos,stripSlotRoles(actorSlots[0]?getSlotCombinedTags(actorSlots[0]).join(', '):'')),chars:[]};
   }
   const chars=[];
   for(let i=0;i<actorSlots.length;i++){
    const slot=actorSlots[i];
    const pt=autoPts[i];
    if(isFemaleCastSlot(slot)){
     const base=slot===first?original:null;
     const cell=useCoords?(pt?{x:pt.x,y:pt.y}:base?.cell||null):null;
     const joined=base?.text?merge(base.text,...getSlotCombinedTags(slot)):buildFemaleCharText(slot);
     const text=actorSlots.length<2?stripSlotRoles(joined):joined;
     const hasMaleParts=/\b(?:futanari|penis|shemale|hermaphrodite)\b/i.test(text);
     const uc=merge(base?.uc,'muscular male, beard, stubble, facial hair, bara',!hasMaleParts&&'penis');
     chars.push({...base,text,cell,uc:hasMaleParts?filterNaiAst(uc,n=>n.prefix||n.norm!=='penis'):uc});
    }else{
     const isMale=inferPartnerKind(slot)==='male'||slotHasTag(slot,HUMAN_MALE_TAG);
     const origMale=isMale?(origMales[origMaleIdx++]||null):null;
     const extra=buildPartnerSlotText(slot);
     const joined=origMale?.text?merge(origMale.text,extra):extra;
     const text=actorSlots.length<2?stripSlotRoles(joined):joined;
     if(!text)continue;
     const cell=useCoords?(pt?{x:pt.x,y:pt.y}:origMale?.cell||null):null;
     const uc=isMale?merge(origMale?.uc,'feminine face, lipstick, eyelashes, skirt, dress'):(origMale?.uc||'');
     chars.push({...origMale,text,uc,cell});
    }
   }
   return {...promptObj,pos,neg,tabUc,chars};
  }

  function renderCastSlotTagEditor(host,slotIdx,opts={}){
   const slot=castSlots[slotIdx];
   if(!host||!slot)return;
   const onChange=typeof opts.onChange==='function'?opts.onChange:()=>{};
   const isPartner=slot.role==='partner';
   const presetCat=isPartner?'cast_partner':'cast_female';
   const kind=isPartner?inferPartnerKind(slot):'female';
   const quickList=kind==='other'?CAST_QUICK_OTHER:kind==='male'?CAST_QUICK_PARTNER:CAST_QUICK_FEMALE;
   const wrap=node('div',null,'mb510-tab-search mb530-slot-editor');

   const repaint=()=>{
    host.classList.remove('mb550-tab-searching');
    if(opts.topHost)opts.topHost.querySelector(':scope > .mb551-sticky-top')?.remove();
    wrap.remove();
    renderCastSlotTagEditor(host,slotIdx,opts);
    onChange(true);
   };
   if(isPartner){
    const seg=node('div',null,'mb550-kind-seg');
    seg.setAttribute('role','group');seg.setAttribute('aria-label','자유 슬롯 종류');
    for(const [value,label] of [['male','남'],['female','여'],['other','이종']]){
     const b=button(label,()=>{if(value!==kind){changePartnerKind(slot,value);repaint();}});
     b.setAttribute('aria-pressed',String(kind===value));seg.append(b);
    }
    if(opts.kindHost)opts.kindHost.replaceChildren(seg);else wrap.append(seg);
   }
   const liveSec=node('div',null,'mb510-live-sec');
   const liveHead=node('div',null,'mb510-sec-head');
   const liveTitle=node('span',null,'mb510-sec-title','이 슬롯 태그');
   const liveActs=node('div',null,'mb510-live-acts');
   const clearBtn=button('비우기',()=>{clearCastSlotTags(slotIdx);repaint();});
   clearBtn.className='mb510-mini-btn';
   liveActs.append(clearBtn);
   liveHead.append(liveTitle,liveActs);

   const liveList=node('div',null,'mb510-live-list');
   liveSec.append(liveHead,liveList);

   const searchBar=node('div',null,'mb510-search-row');
   const qInp=node('input',null,'mb401-input mb510-search-inp');
   qInp.type='search';qInp.placeholder=isPartner?'종족 · 상대 태그 검색 (오크, 고블린, 수인…)':'이 캐릭터 전용 태그 검색 (후타나리, 귀, 체형…)';
   const cart=makeCart(searchBar,qInp,()=>slot.tags,CAST_SLOTS_KEY,
    (tag,weight)=>toggleCastSlotTag(slotIdx,tag,weight,true),(count,keepQuery)=>{
     if(!count){if(!keepQuery)paintAll(true);return;}
     saveCastSlots();window.withUndoSuppressed?.(syncLegacyCountFromCast);
     window.generate?.();
     if(keepQuery){paintLive();onChange(false);}
     else{paintAll(true);onChange();host.scrollTop=0;}
    },tag=>toggleCastSlotTag(slotIdx,tag,1,true),()=>slotIdx);
   const directAddBtn=cart.add;
   const pro=makeProPanel(cart,qInp,()=>onChange(),()=>({slotLabel:getCastSlotLabel(slot,slotIdx),destLabel:getCastSlotLabel(slot,slotIdx)}));

   const quickSec=node('div',null,'mb510-quick-sec');
   const quickGrid=node('div',null,'mb510-quick-grid');
   quickSec.append(node('span',null,'mb520-sec-lbl',isPartner?'빠른 종족 · 상대 태그':'빠른 캐릭터 특성 태그'),quickGrid);

   const codexSec=node('div',null,'mb510-codex-sec');
   const statusLine=node('div',null,'mb510-codex-status','');
   const resGrid=node('div',null,'mb510-codex-grid');
   const moreBtn=button('더 보기',()=>{shown+=60;paintCodex(false);});
   moreBtn.className='mb401-btn mb510-more-btn';moreBtn.hidden=true;
   codexSec.append(statusLine,pro.panel,resGrid,moreBtn);

   if(opts.topHost){
    opts.topHost.querySelector(':scope > .mb551-sticky-top')?.remove();
    opts.topHost.prepend(cart.top);
    if(typeof opts.onSearchStart==='function'){
     qInp.addEventListener('focus',()=>opts.onSearchStart());
     qInp.addEventListener('input',()=>opts.onSearchStart());
    }
   }else{
    wrap.prepend(cart.top);
   }
   wrap.append(liveSec,quickSec,codexSec);
   host.append(wrap);
   bindKeyboardDismiss(qInp,[host,codexSec,resGrid]);
   const layout=()=>syncTagSearchLayout(host,qInp);

   let filtered=[],fallback=[],shown=60,lastFuzzy=false,proModel=null;
   const hasTag=tag=>slot.tags.some(x=>x.tag.toLowerCase()===String(tag||'').trim().toLowerCase());
   const paintLive=()=>{
    liveSec.hidden=!slot.tags.length&&!slot.presetIds.length;
    liveTitle.textContent='이 슬롯 태그 ('+slot.tags.length+') · 프리셋 '+slot.presetIds.length;
    liveList.replaceChildren();
    for(const it of slot.tags){
     const row=node('div',null,'mb510-live-row');
     const info=node('div',null,'mb510-live-info');
     appendSearchTagLabel(info,it.tag,getKoForTag(it.tag),{displayTag:formatWeightedTag(it)});
     const ctrl=node('div',null,'mb510-live-ctrl');
     const dec=button('−',()=>{setCastSlotTagWeight(slotIdx,it.tag,stepWeight(it,-0.05));paintLive();onChange();});
     dec.className='mb401-wt-btn';
     const val=button(it.weight.toFixed(2),()=>{setCastSlotTagWeight(slotIdx,it.tag,1);paintLive();onChange();});
     val.className='mb401-wt-val'+(Math.abs(it.weight-1)>=0.005?' is-weighted':'');
     const inc=button('+',()=>{setCastSlotTagWeight(slotIdx,it.tag,stepWeight(it,0.05));paintLive();onChange();});
     inc.className='mb401-wt-btn';
     const del=button('×',()=>{toggleCastSlotTag(slotIdx,it.tag);paintAll();onChange();});
     del.className='mb401-wt-del';
     if(castSlots.length>=2)ctrl.append(roleStepButton(it,paintLive,onChange));
     ctrl.append(dec,val,inc,del);
     row.append(info,ctrl);
     liveList.append(row);
    }
   };
   const paintQuick=()=>{
    quickGrid.replaceChildren();
    for(const [qt,ko] of quickList){
     const on=hasTag(qt);
     const b=button('',()=>{toggleCastSlotTag(slotIdx,qt,1);paintAll();onChange();});
     b.className='mb510-qchip'+(on?' active':'');
     b.setAttribute('aria-pressed',String(on));
     quickGrid.append(paintSearchPill(b,searchChipName(qt,ko),qt));
    }
   };
   const paintCodex=(reset=true)=>{
    layout();cart.paint();
    if(reset)shown=60;
    if(!state.loaded){
     resGrid.replaceChildren();moreBtn.hidden=true;
     if(state.error){
      statusLine.textContent='도감 오프라인 · 직접 입력 가능';
      renderCodexOfflineBox(resGrid,()=>paintCodex(true));
     }else{
      statusLine.textContent='4.1만 도감 불러오는 중…';
     }
     return;
    }
    const rawQ=(qInp.value||'').trim();
    if(!rawQ){
     pro.paint('',null);
     statusLine.classList.remove('mb561-query-status');
     statusLine.textContent='검색어를 입력하면 4.1만 도감에서 종족·특성 태그를 찾아드려요';
     resGrid.replaceChildren();moreBtn.hidden=true;
     return;
    }
    if(reset||!filtered.length){
     const res=proModel=searchCodexSmart(rawQ,{tabId:'char'});
     filtered=res.rows;fallback=res.fallbackRows;lastFuzzy=res.fuzzy;
    }
    statusLine.classList.add('mb561-query-status');
    statusLine.textContent=resultCount(filtered,fallback,lastFuzzy);
    if(isCodexIndexing())appendCodexStatusHint(statusLine);
    pro.paint(rawQ,rawQ?proModel:null);
    const active=activeSearchTags(cart.pending(),slotIdx);
    resGrid.replaceChildren();
    if(!filtered.length&&!fallback.length){if(!pro.hasRescue())resGrid.append(node('p',null,'mb504-empty-inline','검색 결과가 없어요. 위 [+ 직접담기]로 바로 추가할 수 있어요.'));moreBtn.hidden=true;return;}
    const stamp={epoch:slotSearchCtrl?.getEpoch?.()||0,query:rawQ};
    const slotLbl=getCastSlotLabel(slot,slotIdx);
    const frag=document.createDocumentFragment();
    for(const r of filtered.concat(fallback).slice(0,shown)){
     if(r===fallback[0])frag.append(node('strong',null,'mb540-fallback','전체 도감에서 찾은 결과 · '+slotLbl+'에 적용'));
     const tag=dispTag(r[10]||r[0]);
     const ko=getKoForTag(tag,r[6])||String(r[5]||'').trim();
     const b=cart.result(tag,hasTag(tag),stamp);
     appendSearchTagLabel(b,tag,ko,{card:true});
     frag.append(proResultRow(b,tag,active,cart.replaceTagNow));
    }
    resGrid.append(frag);
    moreBtn.hidden=filtered.length+fallback.length<=shown;
    if(!moreBtn.hidden)moreBtn.textContent='더 보기 (+'+Math.min(60,filtered.length+fallback.length-shown)+')';
   };
   const paintAll=(reset=false)=>{paintLive();paintQuick();paintCodex(reset);};
   let slotSearchCtrl=null;
   slotSearchCtrl=bindLiveTagSearch(qInp,()=>paintCodex(true),(_ep,q)=>{
    handleSearchEnter(resGrid,q,t=>smartByTag.get(mb560Query.fold(t))?.r);
   },()=>{pro.invalidate();layout();},120,{staleTargets:[resGrid,pro.panel],listEl:resGrid});
   cart.setFreshGuard((ep,qStr)=>slotSearchCtrl.isFresh(ep,qStr));
   if(state.indexStage<2){
    const onSlotStage=()=>{if(!wrap.isConnected||state.indexStage>=2){window.removeEventListener('mb5103-codex-stage',onSlotStage);if(!wrap.isConnected)return;}paintLive();paintCodex(true);};
    window.addEventListener('mb5103-codex-stage',onSlotStage);
   }
   paintLive();paintQuick();
   if(state.loaded)paintCodex(true);
   else loadCodex().then(()=>{if(wrap.isConnected){paintLive();paintCodex(true);}}).catch(()=>{});
  }


  /* v5.13.2 Unified Scene Preset Tab (excludes Art Style & Character identity) */
  const MB513_SCENE_PRESETS_KEY='mb513_scene_presets_v1';
  let scenePresetSeq=0;
  const MB513_PRESET_TABS=['cloth','undress','pose','action','expr','shot','env','light','fx','uc','all'];
  const MB513_BUILDER_GROUPS=[
   ['scenePhase','group-scene-phase'],
   ['pose','group-pose-preset'],
   ['shot','group-shot'],
   ['lens','group-lens'],
   ['overlay','group-overlay'],
   ['cineFrame','group-cine-frame']
  ];
  function readScenePresets(){
   try{
    const arr=JSON.parse(localStorage.getItem(MB513_SCENE_PRESETS_KEY)||'[]');
    return Array.isArray(arr)?arr.filter(x=>x&&typeof x==='object'&&x.id):[];
   }catch(_){return [];}
  }
  function writeScenePresets(list){
   return writeStorageWithUndo(MB513_SCENE_PRESETS_KEY,list,{viewOnly:true});
  }
  function cloneTagList(arr){
   return (Array.isArray(arr)?arr:[])
    .filter(x=>x&&typeof x.tag==='string'&&x.tag.trim())
    .map(x=>{
     const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};
     if(SLOT_ROLE_VALUES.includes(x.rolePrefix)&&x.rolePrefix)t.rolePrefix=x.rolePrefix;
     if(x.disabled===true||x.enabled===false)t.disabled=true;
     return t;
    });
  }
  function captureCurrentScenePreset(){
   const tabTags={};
   let commonCount=0,ucCount=0,slotTagCount=0;
   for(const tid of MB513_PRESET_TABS){
    const items=cloneTagList(state.tabTags[tid]);
    if(items.length){
     tabTags[tid]=items;
     if(tid==='uc')ucCount+=items.length;
     else commonCount+=items.length;
    }
   }
   const slotTargets=[];
   castSlots.forEach((sl,idx)=>{
    const tMap={};
    let hasAny=false;
    for(const tid of ['cloth','undress','pose','expr','action','fx']){
     const items=cloneTagList(sl?.targets?.[tid]);
     if(items.length){tMap[tid]=items;slotTagCount+=items.length;hasAny=true;}
    }
    if(hasAny)slotTargets.push({idx,targets:tMap});
   });
   const builder={};
   let builderCount=0;
   if(typeof getActiveSingle==='function'){
    for(const [k,gid] of MB513_BUILDER_GROUPS){
     const v=getActiveSingle(gid);
     if(v){builder[k]=v;builderCount++;}
    }
   }
   return {
    tabTags,
    slotTargets,
    builder,
    counts:{common:commonCount,slot:slotTagCount,uc:ucCount,builder:builderCount,total:commonCount+slotTagCount+ucCount+builderCount}
   };
  }
  function collectPresetPreviewTags(p){
   const out=[];
   const seen=new Set();
   const pushTag=(t,isUc)=>{
    const k=normKey(t);
    if(!k||seen.has(k))return;
    seen.add(k);
    const ko=getKoForTag(t)||'';
    out.push({tag:t,ko,isUc:Boolean(isUc)});
   };
   for(const tid of MB513_PRESET_TABS){
    if(tid==='uc')continue;
    for(const it of (p.tabTags?.[tid]||[]))pushTag(it.tag,false);
   }
   for(const st of (p.slotTargets||[])){
    for(const tid of Object.keys(st.targets||{})){
     for(const it of (st.targets[tid]||[]))pushTag(it.tag,false);
    }
    for(const it of (st.tags||[]))pushTag(it.tag,false);
   }
   for(const it of (p.tabTags?.uc||[]))pushTag(it.tag,true);
   return out;
  }
  function applyBuilderGroupSingle(gid,val){
   const grp=document.getElementById(gid);
   if(!grp)return;
   const cur=grp.querySelector('.chip.active');
   if(!val){
    if(cur)cur.click();
    return;
   }
   if(cur&&cur.dataset.val===val)return;
   const target=grp.querySelector('.chip[data-val="'+CSS.escape(String(val))+'"]');
   if(target&&!target.classList.contains('active'))target.click();
  }
  function applyScenePreset(preset,mode){
   if(!preset)return;
   const isReplace=mode==='replace';
   const undoBefore=typeof captureUndoSnapshot==='function'?captureUndoSnapshot([TAB_TAGS_KEY,CAST_SLOTS_KEY]):null;
   let skippedSlots=0;
   window.withUndoSuppressed?.(()=>{
    if(isReplace){
     for(const tid of MB513_PRESET_TABS){
      state.tabTags[tid]=cloneTagList(preset.tabTags?.[tid]);
     }
     for(const sl of castSlots){
      if(!sl)continue;
      sl.targets={};
     }
     for(const st of (preset.slotTargets||[])){
      const sl=castSlots[st.idx];
      if(!sl){skippedSlots++;continue;}
      if(!sl.targets)sl.targets={};
      for(const [tid,items] of Object.entries(st.targets||{})){
       sl.targets[tid]=cloneTagList(items);
      }
      if(Array.isArray(st.tags)&&st.tags.length){
       const existing=new Set((sl.tags||[]).map(x=>normKey(x.tag)));
       for(const it of cloneTagList(st.tags)){
        if(!existing.has(normKey(it.tag))){sl.tags.push(it);existing.add(normKey(it.tag));}
       }
      }
     }
     for(const [k,gid] of MB513_BUILDER_GROUPS){
      applyBuilderGroupSingle(gid,preset.builder?.[k]||'');
     }
    }else{
     for(const tid of MB513_PRESET_TABS){
      if(!Array.isArray(state.tabTags[tid]))state.tabTags[tid]=[];
      const dst=state.tabTags[tid];
      const seen=new Set(dst.map(x=>normKey(x.tag)));
      for(const it of cloneTagList(preset.tabTags?.[tid])){
       if(!seen.has(normKey(it.tag))){dst.push(it);seen.add(normKey(it.tag));}
      }
     }
     for(const st of (preset.slotTargets||[])){
      const sl=castSlots[st.idx];
      if(!sl){skippedSlots++;continue;}
      if(!sl.targets)sl.targets={};
      for(const [tid,items] of Object.entries(st.targets||{})){
       if(!Array.isArray(sl.targets[tid]))sl.targets[tid]=[];
       const dst=sl.targets[tid];
       const seen=new Set(dst.map(x=>normKey(x.tag)));
       for(const it of cloneTagList(items)){
        if(!seen.has(normKey(it.tag))){dst.push(it);seen.add(normKey(it.tag));}
       }
      }
      if(Array.isArray(st.tags)&&st.tags.length){
       const seen=new Set((sl.tags||[]).map(x=>normKey(x.tag)));
       for(const it of cloneTagList(st.tags)){
        if(!seen.has(normKey(it.tag))){sl.tags.push(it);seen.add(normKey(it.tag));}
       }
      }
     }
     for(const [k,gid] of MB513_BUILDER_GROUPS){
      const v=preset.builder?.[k];
      if(v&&typeof getActiveSingle==='function'&&!getActiveSingle(gid))applyBuilderGroupSingle(gid,v);
     }
    }
   });
   if(undoBefore)pushUndoSnapshot(undoBefore);
   saveTabTags();
   saveCastSlots();
   window.generate?.();
   window.rdRefreshCanvasQuickSheet?.();
   const skipNote=skippedSlots?(' · 없는 캐릭터 슬롯 '+skippedSlots+'개 건너뜀'):'';
   window.rdToast?.('"'+preset.name+'" '+(isReplace?'교체 적용했어요':'덧붙였어요')+' (화풍·캐릭터 유지'+skipNote+')',skippedSlots?'warn':'ok');
  }
  function formatPresetDate(ts){
   if(!ts)return '';
   const d=new Date(ts);
   const mm=String(d.getMonth()+1).padStart(2,'0');
   const dd=String(d.getDate()).padStart(2,'0');
   const hh=String(d.getHours()).padStart(2,'0');
   const mi=String(d.getMinutes()).padStart(2,'0');
   return mm+'/'+dd+' '+hh+':'+mi;
  }
  function renderUnifiedPresetTab(host,opts={}){
   const onChange=typeof opts.onChange==='function'?opts.onChange:()=>{};
   const wrap=node('div',null,'mb513-preset-wrap');
   const saveCard=node('div',null,'mb513-preset-save-card');
   const saveMeta=node('div',null,'mb513-preset-save-meta');
   const saveRow=node('div',null,'mb513-preset-save-row');
   const nameInp=node('input',null,'mb401-input mb513-preset-inp');
   nameInp.type='text';nameInp.maxLength=32;nameInp.placeholder='프리셋 이름 입력 (비우면 자동 이름)';
   nameInp.setAttribute('aria-label','통합 프리셋 이름');
   const saveBtn=button('저장',()=>{
    const snap=captureCurrentScenePreset();
    if(!snap.counts.total){
     window.rdToast?.('화풍·캐릭터 외에 저장할 태그가 없어요','warn');
     return;
    }
    const preview=collectPresetPreviewTags(snap);
    const autoName=preview.slice(0,2).map(x=>x.ko||dispTag(x.tag)).filter(Boolean).join(' · ').slice(0,28)||('연출 프리셋 '+(readScenePresets().length+1));
    const name=(nameInp.value||'').trim().slice(0,32)||autoName;
    const list=readScenePresets();
    scenePresetSeq+=1;
    list.unshift({
     id:'sp_'+Date.now().toString(36)+'_'+scenePresetSeq.toString(36),
     name,
     createdAt:Date.now(),
     tabTags:snap.tabTags,
     slotTargets:snap.slotTargets,
     builder:snap.builder,
     counts:snap.counts
    });
    if(!writeScenePresets(list)){window.rdToast?.('프리셋을 저장하지 못했어요','warn');return;}
    nameInp.value='';
    window.rdToast?.('"'+name+'" 프리셋을 저장했어요 (화풍·캐릭터 제외)','ok');
    paintAll();
    onChange();
   });
   saveBtn.className='mb510-mini-btn mb510-accent mb513-preset-save-btn';
   nameInp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();saveBtn.click();}});
   saveRow.append(nameInp,saveBtn);
   saveCard.append(saveMeta,saveRow);

   const searchRow=node('div',null,'mb513-preset-search');
   const qInp=node('input',null,'mb401-input mb510-search-inp');
   qInp.type='search';qInp.placeholder='프리셋 이름 · 포함된 태그 검색';
   qInp.setAttribute('aria-label','프리셋 검색');
   searchRow.append(qInp);

   const listHost=node('div',null,'mb513-preset-list');
   wrap.append(saveCard,searchRow,listHost);
   host.append(wrap);

   const paintSaveMeta=()=>{
    const snap=captureCurrentScenePreset();
    const c=snap.counts;
    saveMeta.replaceChildren();
    saveMeta.append(node('span',null,'mb513-preset-badge','화풍·캐릭터 제외'));
    const txt=c.total
     ?('현재 연출 '+[c.common?('공용 '+c.common):'',c.slot?('슬롯 '+c.slot):'',c.uc?('제외 '+c.uc):'',c.builder?('구도 '+c.builder):''].filter(Boolean).join(' · '))
     :'화풍·캐릭터 외에 담은 태그가 아직 없어요';
    saveMeta.append(node('span',null,'mb513-preset-meta-txt',txt));
    saveBtn.disabled=!c.total;
   };

   const paintList=()=>{
    const q=(qInp.value||'').trim().toLowerCase();
    const all=readScenePresets();
    const filtered=q?all.filter(p=>{
     if((p.name||'').toLowerCase().includes(q))return true;
     const tags=collectPresetPreviewTags(p);
     return tags.some(t=>t.tag.toLowerCase().includes(q)||(t.ko||'').toLowerCase().includes(q));
    }):all;
    listHost.replaceChildren();
    if(!all.length){
     listHost.append(node('div',null,'mb513-preset-empty','저장된 프리셋이 아직 없어요. 의상·배경·조명 등을 맞추고 위에서 바로 저장해 보세요.'));
     return;
    }
    if(!filtered.length){
     listHost.append(node('div',null,'mb513-preset-empty','검색 결과와 일치하는 프리셋이 없어요.'));
     return;
    }
    for(const p of filtered){
     const card=node('div',null,'mb513-preset-card');
     const hd=node('div',null,'mb513-preset-card-hd');
     const titleWrap=node('div',null,'mb513-preset-title-wrap');
     const titleEl=node('strong',null,'mb513-preset-name',p.name);
     const cntTags=(p.counts?.common||0)+(p.counts?.slot||0)+(p.counts?.builder||0);
     const cntUc=p.counts?.uc||0;
     const subParts=[cntTags?('태그 '+cntTags):'',cntUc?('제외 '+cntUc):'',formatPresetDate(p.createdAt)].filter(Boolean).join(' · ');
     titleWrap.append(titleEl,node('span',null,'mb513-preset-sub',subParts));

     const tools=node('div',null,'mb513-preset-tools');
     const renameBtn=button('이름',async()=>{
      const next=window.prompt('프리셋 새 이름을 입력해 주세요',p.name);
      if(next===null)return;
      const clean=next.trim().slice(0,32);
      if(!clean||clean===p.name)return;
      const list=readScenePresets().map(x=>x.id===p.id?{...x,name:clean}:x);
      if(writeScenePresets(list)){paintList();window.rdToast?.('프리셋 이름을 바꿨어요','ok');}
     });
     renameBtn.className='mb513-preset-ico-btn';
     renameBtn.setAttribute('aria-label',p.name+' 이름 변경');
     const delBtn=button('×',async()=>{
      if(!await rdConfirm({title:'프리셋 삭제',body:'"'+p.name+'" 프리셋을 삭제할까요?',confirmText:'삭제',danger:true}))return;
      const list=readScenePresets().filter(x=>x.id!==p.id);
      if(writeScenePresets(list)){paintAll();onChange();window.rdToast?.('프리셋을 삭제했어요','ok');}
     });
     delBtn.className='mb513-preset-ico-btn is-del';
     delBtn.setAttribute('aria-label',p.name+' 삭제');
     tools.append(renameBtn,delBtn);
     hd.append(titleWrap,tools);

     const tags=collectPresetPreviewTags(p);
     const tagWrap=node('div',null,'mb513-preset-tags');
     const shown=tags.slice(0,6);
     for(const t of shown){
      const chip=node('span',null,'mb513-preset-tag'+(t.isUc?' is-uc':''),t.ko||dispTag(t.tag));
      chip.title=t.tag;
      tagWrap.append(chip);
     }
     if(tags.length>6)tagWrap.append(node('span',null,'mb513-preset-tag is-more','+'+(tags.length-6)));

     const acts=node('div',null,'mb513-preset-acts');
     const replaceBtn=button('교체 적용',()=>{
      applyScenePreset(p,'replace');
      paintSaveMeta();
      onChange();
     });
     replaceBtn.className='mb513-preset-act-btn is-primary';
     const mergeBtn=button('+ 덧붙이기',()=>{
      applyScenePreset(p,'merge');
      paintSaveMeta();
      onChange();
     });
     mergeBtn.className='mb513-preset-act-btn';
     acts.append(replaceBtn,mergeBtn);

     card.append(hd);
     if(tags.length)card.append(tagWrap);
     card.append(acts);
     listHost.append(card);
    }
   };

   const paintAll=()=>{paintSaveMeta();paintList();};
   qInp.addEventListener('input',paintList);
   if(!state.loaded)loadCodex().then(()=>{if(wrap.isConnected)paintList();}).catch(()=>{});
   paintAll();
  }

 queueMicrotask(installAiSearchSettings);
 function getAutoSizeSignal(){
  const tags=[];
  for(const [tid,arr] of Object.entries(state.tabTags||{})){
   if(tid==='uc'||tid==='style'||!Array.isArray(arr))continue;
   for(const item of arr){
    const raw=typeof item==='string'?item:item?.tag;
    if(raw)tags.push(String(raw));
   }
  }
  const customList=typeof listCustomChips==='function'?listCustomChips():[];
  for(const c of customList){
   if(c&&c.cat!=='uc'&&c.cat!=='style'&&state.activeCustom?.has?.(c.id)&&c.tags)tags.push(String(c.tags));
  }
  let actorCount=0;
  for(const sl of (Array.isArray(castSlots)?castSlots:[])){
   if(!sl)continue;
   if(!isTentacleOnlySlot(sl))actorCount++;
   for(const item of (Array.isArray(sl.tags)?sl.tags:[])){
    const raw=typeof item==='string'?item:item?.tag;
    if(raw)tags.push(String(raw));
   }
   for(const [tid,arr] of Object.entries(sl.targets||{})){
    if(tid==='uc'||tid==='style'||!Array.isArray(arr))continue;
    for(const item of arr){
     const raw=typeof item==='string'?item:item?.tag;
     if(raw)tags.push(String(raw));
    }
   }
  }
  return {tags,actorCount};
 }
 window.rdMb401Codex={
  getAutoSizeSignal,
  getScenePresetCount:()=>readScenePresets().length,
  renderUnifiedPresetTab,
  installAiSearchSettings,
  loadCodex,
  openCodex,
  openChipEditor,
  openNewChipModal,
  openPromptGuideModal,
  appendFilterResetCta,
  syncCustomChipsAfterUndo,
  getTabTags,
  isTargetPresetActive:(tab,id)=>targetSlot(tab)?targetSlot(tab).presetIds.includes(id):state.activeCustom.has(id),
  toggleTargetPreset:(tab,id)=>targetSlot(tab)?toggleCastSlotPreset(castSlots.indexOf(targetSlot(tab)),id):window.rdMb401Codex.toggleCustomChip(id),
  tabCount:id=>(state.tabTags[id]?.length||0)+castSlots.reduce((n,s)=>n+(s.targets?.[id]?.length||0),0),
  toggleTabTag,
  setTabTagWeight,
  clearTabTags,
  saveTabTagsAsChip,
  renderUnifiedTabSearch,
  searchCodexSmart,
  searchCodexSmart,getRelatedTagsFor,mountGlobalSearch,
  getCastSlots:()=>castSlots,
  getActiveCastIdx:()=>activeCastIdx,
  getCastDetailCount:idx=>{
   const sl=castSlots[idx];
   return sl&&!(sl.role==='partner'&&isUntouchedFreeSlot(sl,inferPartnerKind(sl)))?sl.tags.length:0;
  },
  setActiveCastIdx:i=>{const next=Math.max(0,Math.min(castSlots.length-1,Number(i)||0));const changed=next!==activeCastIdx;activeCastIdx=next;return changed;},
  getCastSlotLabel,
  getCastSummary,
  addCastSlot,
  removeCastSlot,
  setCastSlotChar,
  toggleCastSlotTag,
  resetCastSlots,
  applyCastOverlay,
  renderCastSlotTagEditor,
  buildStyleSpec,
  buildCharSpec,
  buildPoseSpec,
  buildRefineChipSpec,
  isCharModified,
  isRefineChipModified,
  applyAllRefineOverrides,
  buildShotSpec,
  buildCustomChipSpec,
  getRefineTagCatalog:cat=>(REFINE_TAG_CATALOG[cat]||[]).filter(x=>!hidden.refine.includes(x.id)),
  getEffectiveRefineTag,
  isRefineTagActive:id=>state.activeRefineTags.has(id),
  isRefineTagModified:id=>Object.hasOwn(readRefineTagOverrides(),id),
  toggleRefineTag:id=>{
   if(!REFINE_TAG_BY_ID.has(id)||hidden.refine.includes(id))return;
   if(state.activeRefineTags.has(id))state.activeRefineTags.delete(id);
   else state.activeRefineTags.add(id);
   saveActiveRefineTags();
   window.generate?.();
  },
  hasAnyRefineTagActive:cat=>{
   const list=REFINE_TAG_CATALOG[cat]||[];
   if(list.some(x=>state.activeRefineTags.has(x.id)))return true;
   return listCustomChips().some(c=>c.cat===cat&&state.activeCustom.has(c.id));
  },
  getRefineTagSummary:cat=>{
   const names=[];
   for(const item of (REFINE_TAG_CATALOG[cat]||[])){if(state.activeRefineTags.has(item.id))names.push(getEffectiveRefineTag(item.id)?.label||item.label||item.id);}
   for(const c of listCustomChips()){if(c.cat===cat&&state.activeCustom.has(c.id))names.push(c.name);}
   return names.join(', ');
  },
  getActiveRefineTagIds:()=>[...state.activeRefineTags],
  getActiveCustomIds:()=>[...state.activeCustom],
  restoreActiveSets:(refineIds,customIds)=>{
   if(Array.isArray(refineIds)){
    state.activeRefineTags=new Set(refineIds.filter(id=>typeof id==='string'&&REFINE_TAG_BY_ID.has(id)&&!hidden.refine.includes(id)));
    saveActiveRefineTags();
   }
   if(Array.isArray(customIds)){
    const valid=new Set(listCustomChips().map(c=>c.id));
    state.activeCustom=new Set(customIds.filter(id=>typeof id==='string'&&valid.has(id)));
    saveActiveCustom();
   }
   window._mb409RefreshRefineCustom?.();
   window.rdRefreshCanvasQuickSheet?.();
  },
  clearAllRefineTags:(opts={})=>{
   let changed=false;
   if(state.activeRefineTags.size){state.activeRefineTags.clear();saveActiveRefineTags();changed=true;}
   for(const c of listCustomChips()){
    if(REFINE_TAG_CATS.has(c.cat)&&state.activeCustom.has(c.id)){state.activeCustom.delete(c.id);changed=true;}
   }
   if(changed){saveActiveCustom();if(!opts.silent)window.generate?.();}
  },
  appendRestore,poseHidden:id=>hidden.poses.includes(id),
  buildRefineTagSpec,
  bindSpecLongPress:(el,getSpec)=>{
   el._editChip=()=>openChipEditor(getSpec(),el,()=>window._mb409RefreshRefineCustom?.());
   let timer=0,resetTimer=0,sx=0,sy=0;
   const clear=()=>{if(timer){clearTimeout(timer);timer=0;}};
   const armReset=(ms)=>{if(resetTimer)clearTimeout(resetTimer);resetTimer=setTimeout(()=>{resetTimer=0;el._mb409LpFired=false;},ms);};
   const fire=()=>{
    const spec=getSpec();
    if(!spec)return;
    el._mb409LpFired=true;
    if(navigator.userActivation?.hasBeenActive)try{navigator.vibrate?.(18);}catch(_){}
    openChipEditor(spec,el,()=>{window._mb409RefreshRefineCustom?.();});
    armReset(2500);
   };
   el.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false||(e.button&&e.button!==0))return;
    el._mb409LpFired=false;sx=e.clientX;sy=e.clientY;clear();
    timer=setTimeout(()=>{timer=0;fire();},480);
   });
   el.addEventListener('pointermove',e=>{if(timer&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))clear();});
   el.addEventListener('pointerup',()=>{clear();if(el._mb409LpFired)armReset(350);});
   el.addEventListener('pointercancel',()=>{clear();if(el._mb409LpFired)armReset(350);});
   el.addEventListener('pointerleave',()=>{clear();});
   el.addEventListener('contextmenu',e=>{e.preventDefault();clear();if(el._mb409LpFired)return;fire();});
   el.addEventListener('click',e=>{
    if(el._mb409LpFired){el._mb409LpFired=false;e.preventDefault();e.stopImmediatePropagation();return;}
   },true);
  },
  listCustomChips,
  isCustomChipActive:id=>state.activeCustom.has(id),
  toggleCustomChip(id){
   if(state.activeCustom.has(id))state.activeCustom.delete(id);
   else state.activeCustom.add(id);
   saveActiveCustom();
   window.generate?.();
  },
  clearActiveCustom(){
   if(!state.activeCustom.size)return;
   state.activeCustom.clear();
   saveActiveCustom();
  },
  exportCastSlots:()=>JSON.parse(JSON.stringify(castSlots)),
  restoreCastSlots:(slots)=>{
   if(!Array.isArray(slots)||!slots.length)return;
   castSlots=slots.slice(0,6).map((s,i)=>({
    id:typeof s?.id==='string'&&s.id?s.id:'cs_'+(i+1),
    role:s?.role==='partner'?'partner':'female',
    charId:typeof s?.charId==='string'?s.charId:'',
    partnerKind:s?.role==='partner'?(s?.partnerKind||'male'):undefined,
    kindAuto:s?.kindAuto===true?true:undefined,
    tags:Array.isArray(s?.tags)?s.tags.filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(loadSlotTag):[],
    targets:Object.fromEntries(personTabs.map(k=>[k,Array.isArray(s?.targets?.[k])?s.targets[k].filter(t=>typeof t?.tag==='string'&&t.tag.trim()).map(loadSlotTag):[]])),
    presetIds:Array.isArray(s?.presetIds)?s.presetIds.filter(x=>typeof x==='string'):[]
   }));
   saveCastSlots();
  },
  exportTabTags:()=>JSON.parse(JSON.stringify(state.tabTags)),
  restoreTabTags:(tt)=>{
   if(!tt||typeof tt!=='object')return;
   for(const id of TAB_TAG_IDS){
    state.tabTags[id]=Array.isArray(tt[id])?tt[id].filter(x=>x&&typeof x.tag==='string'&&x.tag.trim()).map(x=>{const t={tag:x.tag.trim(),weight:Number.isFinite(Number(x.weight))?Number(x.weight):1};if(x.disabled===true)t.disabled=true;return t;}):[];
   }
   saveTabTags();
  },
  syncCharEditorChange:(charId,deleted)=>{
   window._mb513CharIdx=null;
   if(!charId)return;
   let dirty=false;
   for(const slot of castSlots){
    if(slot.charId===charId&&deleted){slot.charId='';dirty=true;}
   }
   if(dirty)saveCastSlots();
   window.generate?.();
  },
  collapseActiveTray:()=>{
   const dock=$('mb332-canvas-dock');
   if(dock&&typeof dock._mb513CollapseTray==='function')return dock._mb513CollapseTray();
   if(document.body.classList.contains('mb513-tray-expanded')){
    document.body.classList.remove('mb513-tray-expanded');
    const list=dock?.querySelector('.mb551-tray-list');
    if(list)list.hidden=true;
    return true;
   }
   return false;
  },
  isStyleModified,
  isPoseModified,
  isShotModified
 };
 const restoreCast=()=>{
  try{
   const pr=JSON.parse(localStorage.getItem('rd_v30_prefs_v1')||'null');
   if(pr&&pr.restoreDraft===false){
    castSlots=defaultCastSlots();
    for(const k of TAB_TAG_IDS)state.tabTags[k]=[];
    window.rdMb401Codex?.syncActiveTray?.();
    window.generate?.();
    return;
   }
   if(!localStorage.getItem(CAST_SLOTS_KEY))return;
  }catch(_){return;}
  syncLegacyCountFromCast();
  syncFirstFemale();
  window.generate?.();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restoreCast,{once:true});
 else queueMicrotask(restoreCast);
})();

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
})();

/* v5.15.2: 새 버전 업데이트 감지 알림 바 (startup + visibilitychange, throttled) */
(()=>{
 const MB_APP_WEB_VER=(document.querySelector('meta[name=rd-version]')?.content||'').trim()||'5.15.6';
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
   if(typeof window.AndroidBridge?.forceWebRefresh==='function'){
    go.disabled=true;go.textContent='적용 중…';
    setTimeout(()=>{if(go){go.disabled=false;go.textContent='업데이트';}},6000);
    try{window.AndroidBridge.forceWebRefresh();return;}catch(_){}
   }
   const v=barEl.dataset.targetVer||MB_APP_WEB_VER;
   try{
    const u=new URL(location.href);
    u.searchParams.set('v',v);
    u.searchParams.set('t',String(Date.now()));
    location.replace(u.toString());
   }catch(_){
    location.reload();
   }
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
 const checkForUpdate=(force=false)=>{
  const now=Date.now();
  if(!force&&now-lastCheckAt<60000)return;
  lastCheckAt=now;
  fetch('./version.json?t='+now,{cache:'no-store'})
   .then(r=>r.ok?r.json():null)
   .then(data=>{
    if(!data||typeof data!=='object')return;
    const remote=String(data.web||data.web_version||'').trim();
    if(!remote||remote===dismissedVer||!isNewer(remote,MB_APP_WEB_VER))return;
    const bar=ensureBar();
    bar.dataset.targetVer=remote;
    const txt=bar.querySelector('.mb515-upd-txt');
    if(txt)txt.textContent='새 버전 v'+remote.replace(/^v/i,'')+' 업데이트가 있어요';
    bar.hidden=false;
   })
   .catch(()=>{});
 };
 window.mb515CheckForUpdate=checkForUpdate;
 const boot=()=>setTimeout(()=>checkForUpdate(true),1200);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
 else boot();
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkForUpdate(false);});
})();
