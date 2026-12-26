(function(){
'use strict';
const $=id=>document.getElementById(id), B=document.body, spaces=['home','builder','lab','studio','gallery'];
B.classList.remove('rd-theme-light','theme-light');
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
 if(!getActiveSingle('group-count'))return {key:'style',msg:'먼저 01 화풍·등장인물에서 인원을 선택해 주세요'};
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
 ['style','01 화풍',['style']],
 ['person','02 인물',['char','cloth','appearance']],
 ['composition','03 장면·연출',['pose','expr','action','intensity','env','light','advanced']]
];
const detailChain=detailGroups.flatMap(g=>g[2]);
const detailCategories=Object.fromEntries(detailGroups.flatMap(([group,,keys])=>keys.map(key=>[key,group])));
const detailItemLabels={style:'기본',char:'캐릭터',cloth:'복장',appearance:'외형',pose:'포즈',shot:'샷',expr:'표정·시선',action:'동작·접촉',intensity:'강도',env:'장소',light:'조명',advanced:'분위기'};
const detailStageMemory=new Map();
const FLOW_CORE_LABELS={style:'01 화풍',char:'02 캐릭터',pose:'03 체위',shot:'04 샷·구도'};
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
 for(const [key,label] of Object.entries({style:'01 화풍',char:'02 캐릭터',pose:'03 체위',shot:'04 샷·구도'})){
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
  const mainPrompt=hasPromptContent(preview)?studioPromptText(preview):'';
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
function setSpace(next,restoreView=false){document.querySelectorAll('.mb5207-cart-ov').forEach(ov=>{ov.hidden=true;ov.classList.remove('is-open','is-closing');});document.body.classList.remove('mb5207-cart-open');if(next!=='studio')document.body.classList.remove('mb52016-uc-mode');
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
 current=next;B.dataset.rdWorkspace=next;if(next==='studio'){B.dataset.studioTab='image';window.rdV3372RefreshSub?.(false);}else delete B.dataset.studioTab;window.rdDesignTabs?.();const bar=$('rd-v27-summary');if(bar)bar.textContent=next==='home'?'NAI Builder':next==='lab'?'NAI 인스펙터':next==='studio'?'스튜디오':labels[next];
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
 const slots=read('mb_cast_slots_v1');
 const styleSel=selection('group-style');
 const charSel=selection('group-char');
 const poseSel=chipKo('group-pose-preset');
 const tabTagsObj=read('mb_tab_tags_v1');
 const hasTabTags=tabTagsObj&&typeof tabTagsObj==='object'&&Object.values(tabTagsObj).some(a=>Array.isArray(a)&&a.length>0);
 const isDefaultPartner=(s)=>s&&s.role==='partner'&&!s.charId&&!(s.presetIds&&s.presetIds.length)&&(!s.targets||Object.values(s.targets).every(a=>!Array.isArray(a)||!a.length))&&Array.isArray(s.tags)&&s.tags.length<=2&&s.tags.every(t=>t&&(t.tag==='boy'||t.tag==='faceless male'));
 const isDefaultFemale=(s)=>s&&s.role==='female'&&!s.charId&&!(s.presetIds&&s.presetIds.length)&&(!s.tags||!s.tags.length)&&(!s.targets||Object.values(s.targets).every(a=>!Array.isArray(a)||!a.length));
 const isUntouchedCast=Array.isArray(slots)&&slots.length===2&&isDefaultFemale(slots[0])&&isDefaultPartner(slots[1]);
 let castTxt='';
 if(Array.isArray(slots)&&slots.length&&(!isUntouchedCast||styleSel||charSel||poseSel||hasTabTags)){
  const fCnt=slots.filter(s=>s&&(s.role==='female'||s.partnerKind==='female')).length;
  const pCnt=slots.filter(s=>s&&s.role!=='female'&&s.partnerKind!=='female').length;
  const cParts=[];
  if(fCnt)cParts.push('여'+fCnt);
  if(pCnt)cParts.push('자유'+pCnt);
  castTxt=cParts.join(' · ')||(slots.length+'명');
 }else if((!Array.isArray(slots)||!slots.length)&&(styleSel||charSel||poseSel||hasTabTags)){
  castTxt=selection('group-count');
 }
 const parts=[styleSel,castTxt,charSel,poseSel].filter(Boolean);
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
 const allStyles=typeof readArtStyles==='function'?readArtStyles():(Array.isArray(read('nai_art_styles_v2'))?read('nai_art_styles_v2'):[]);
 const defIds=new Set((typeof DEFAULT_ART_STYLES!=='undefined'&&Array.isArray(DEFAULT_ART_STYLES))?DEFAULT_ART_STYLES.map(x=>x.id):['ba']);
 const customCnt=allStyles.filter(x=>x&&!defIds.has(x.id)).length;
 const presetCnt=typeof window.rdMb401Codex?.getScenePresetCount==='function'?window.rdMb401Codex.getScenePresetCount():(Array.isArray(read('mb513_scene_presets_v1'))?read('mb513_scene_presets_v1').length:0);
 text('rd-v30-counts','화풍 '+allStyles.length+'종'+(customCnt?' (내 추가 '+customCnt+')':'')+' · 프리셋 '+presetCnt+'개');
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
let draftDirty=false;
function saveDraft(){if(!ready||saving||!prefs.restoreDraft||batch()||isRestoringState)return;try{const data=JSON.stringify(snapshot());draftDirty=false;if(data===lastDraft)return;if(write(DRAFT,JSON.parse(data))){lastDraft=data;draftStatus='임시 저장됨'}else draftStatus='임시 저장 실패'}catch(_){draftStatus='임시 저장 실패'}}
let draftTimer;function schedule(){draftDirty=true;clearTimeout(draftTimer);draftTimer=setTimeout(()=>{saveDraft();status()},350)}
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
 if(!await rdConfirm({title:'새 장면 시작',body:'현재 선택(화풍·캐릭터·체위·샷·세부 태그)과 스테이지를 모두 비울까요? 되돌리기로 복구할 수 있어요.',confirmText:'초기화',danger:true}))return;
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
 window.rdSyncCoordBadges?.();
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
 const note=node('p',null,null,'저장과 복원에 같은 선택이 적용돼요. 설정에는 작가 사진과 카드 썸네일이 포함돼요. API 키는 제외해요.');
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
   ask(summary+'\n'+(plan.settings?'현재 설정·프로젝트·화풍·프리셋·사진을 백업 값으로 덮어써요.':'현재 설정은 유지해요.')+' 기존 보관함은 유지해요. 신뢰하는 파일만 복원해 주세요.',
     plan.settings?'덮어쓰기 확인':'원본 추가',async()=>{
      progress('복원 중… 앱을 닫지 마세요.');
      await plan.commit();
      next=null;info.textContent='복원 완료 · 원본 '+plan.count+'장 추가. 앱을 다시 열어요.';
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
 const takeField=(id,target)=>{
  const fld=$(id)?.closest('.rd-nai-f')||$(id);
  if(!fld||!target)return null;
  const origParent=fld.parentNode,origNext=fld.nextSibling;
  target.append(fld);
  ui.onCleanup(()=>{if(origParent)origParent.insertBefore(fld,origNext?.parentNode===origParent?origNext:null);});
  return fld;
 };
 for(const id of ['rd-nai-model','mb336-effort-row','rd-nai-sampler','rd-nai-noise']){
  takeField(id,modelCard);
 }
 takeField('rd-nai-param-inline',modelCard);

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
 takeField('rd-nai-rescale',paramCard);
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
 const v45Details=node('details','mb52011-v45-sec','rd-st-sec mb52011-v45-sec');
 const v45Summary=node('summary',null,'mb52011-v45-sum');
 v45Summary.append(node('span',null,'mb52011-v45-title','고급 / V4.5 호환'),node('span',null,'rd-st-sum','인페인트 엔진 · Variety+ · Decrisp · Vibe Transfer'));
 const v45Body=node('div',null,'mb52011-v45-body');
 v45Details.append(v45Summary,v45Body);
 const initCurModel=String(window.rdNai?.getOpts?.()?.model||$('rd-nai-model')?.value||'');
 v45Details.open=!/^nai-diffusion-5/i.test(initCurModel);
 takeField('rd-nai-inpaint-v5',v45Body);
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
  const target=(origId==='rd-nai-stream')?studioOptCard:v45Body;
  target.append(makeOptRow(title,desc,cb));
 }
 takeField('mb570-vibe-sec',v45Body);
 const nsfwCb=node('input','mb518-opt-nsfw-base');nsfwCb.type='checkbox';
 try{nsfwCb.checked=localStorage.getItem('mb_nsfw_base_v1')!=='0';}catch(_){nsfwCb.checked=true;}
 nsfwCb.addEventListener('change',()=>{
  try{localStorage.setItem('mb_nsfw_base_v1',nsfwCb.checked?'1':'0');}catch(_){}
  window.generate?.();
  window.rdToast?.(nsfwCb.checked?'NSFW 기본 태그를 포함해요':'NSFW 기본 태그를 제외해요','ok');
 });
 studioOptCard.append(makeOptRow('NSFW 기본 태그 포함','끄면 기본 성인·무검열 태그를 자동 제외해요',nsfwCb));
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
   const onM=()=>queueMicrotask(()=>{syncProxyToggles();const mv=String(window.rdNai?.getOpts?.()?.model||modelSel.value||'');if(!/^nai-diffusion-5/i.test(mv))v45Details.open=true;});
   modelSel.addEventListener('change',onM);
   ui.onCleanup(()=>modelSel.removeEventListener('change',onM));
  }
 }
 basicPane.append(studioOptCard);
 const v45Card=node('section',null,'mb334-set-card mb52011-v45-card');
 v45Card.append(v45Details);
 basicPane.append(v45Card);
 /* v5.20.25: V5 정밀 레퍼런스(설정 제거)·2D 좌표 패드(스튜디오 캐릭터 탭 상단으로 이동) */
 const onRefChange=()=>queueMicrotask(syncStudioSize);
 window.addEventListener('rd-nai-ref-change',onRefChange);
 ui.onCleanup(()=>window.removeEventListener('rd-nai-ref-change',onRefChange));

 const autoRow=node('div',null,'mb52110-auto-res-row');
 const autoToggle=button('자동 해상도',()=>{$('rd-nai-autosize')?.click();queueMicrotask(syncStudioSize);});
 autoToggle.className='mb314-auto-btn';
 const autoRowHint=node('span',null,'mb52110-auto-res-hint','구도에 맞춰 비율 자동 선택');
 autoRow.append(autoToggle,autoRowHint);
 const sizeBlock=node('div',null,'mb314-studio-size-block');
 const sizeHead=node('div',null,'mb314-studio-size-head');
 const sizeTitle=node('span',null,'mb52110-size-lbl','해상도 · 비율');
 const sizeCurrent=node('span',null,'mb314-size-current');
 sizeHead.append(sizeTitle,sizeCurrent);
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
 basicPane.append(autoRow,sizeBlock);

 /* v3.36.1: 연구소 퀄리티·UC 탭 및 가중치 안정화 폐기 · 선택 공통 추가 UC만 생성 설정에 유지 */
 const setUnifiedQU=patch=>{
  window.rdNai?.setQualityUcOpts?.({...patch,qualityToggle:false,ucPreset:'none'});
 };
 /* v5.20.18: 공통 추가 네거티브 UI 제거 (기존 localStorage 값은 오류 없이 하위 호환 유지) */
 const dangerZone=node('div',null,'mb52011-danger-zone mb52018-danger-top');
 const resetSceneBtn=button('장면 초기화',()=>{
  ui.d.addEventListener('close',()=>newScene(),{once:true});ui.d.close();
 });
 resetSceneBtn.classList.add('mb5153-danger-btn','mb52011-danger-link');
 dangerZone.append(node('span',null,'mb52011-danger-note','현재 빌더·스튜디오 작업만 비워요'),resetSceneBtn);
 basicPane.prepend(dangerZone);
 syncStudioSize();

 const resetDef=button('기본값 복원',async()=>{
  if(!await rdConfirm({title:'생성 설정 기본값 복원',body:'모델·스텝·가이던스·해상도 등 생성 설정을 기본값으로 되돌릴까요?',confirmText:'기본값 복원',danger:true}))return;
  window.rdNai?.resetToDefaults?.();
  window.rdNai?.setQualityUcOpts?.({qualityToggle:false,qualityPreset:'default',customQuality:'',ucPreset:'none'});
  queueMicrotask(syncStudioSize);
  window.rdToast?.('생성 설정을 기본값으로 복원했어요','ok');
 });
 resetDef.className='mb52110-reset-ghost';
 const basicActions=node('div',null,'mb313-settings-actions mb335-basic-acts mb52011-basic-acts');
 basicActions.append(resetDef);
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

 behaviorCard.append(...(window.AndroidBridge?[startRow,restoreRow,motionRow]:[startRow,hapticRow,restoreRow,motionRow]));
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
  const dupLabels=new Set(['설정 백업 저장','백업 파일 불러오기','앱 HTML 저장','임시 저장 비우기']);
  for(const grp of advSet.querySelectorAll('.r25-settings-group')){
   if((grp.querySelector(':scope > h3')?.textContent||'')==='백업 · 데이터'){
    for(const btnEl of grp.querySelectorAll('button')){
     if(dupLabels.has((btnEl.textContent||'').trim()))btnEl.hidden=true;
    }
    for(const pEl of grp.querySelectorAll('p')){
     if((pEl.textContent||'').includes('휴대폰 ZIP 백업'))pEl.hidden=true;
    }
   }
  }
  const advCard=node('section',null,'mb334-set-card mb335-adv-card');
  ui.take(advSet);
  advCard.append(advSet);
  appPane.append(advCard);
 }

 const verRow=node('div',null,'mb516-ver-row');
 const _setWebVer=(document.querySelector('meta[name=rd-version]')?.content||'').trim()||(document.title.match(/v(\d+\.\d+\.\d+)/)?.[1]||'0.0.0');
 const verFooter=node('p',null,'mb335-set-ver','NAI Builder v'+_setWebVer);
 const updCheckBtn=button('업데이트 확인',async()=>{
  updCheckBtn.disabled=true;updCheckBtn.textContent='확인 중…';
  try{
   if(typeof window.mb515CheckForUpdate==='function'){
    const res=await window.mb515CheckForUpdate(true,{notifyLatest:true});
    if(res?.hasUpdate&&ui.d.open)ui.d.close();
   }else{
    window.rdToast?.('업데이트 확인 기능을 사용할 수 없어요','warn');
   }
  }finally{updCheckBtn.disabled=false;updCheckBtn.textContent='업데이트 확인';}
 });
 updCheckBtn.className='mb516-upd-check-btn';
 verRow.append(verFooter,updCheckBtn);
 appPane.append(verRow);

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
function hasPromptContent(p){
 if(!p)return false;
 if(String(p.pos||'').trim()||String(p.neg||'').trim())return true;
 return Array.isArray(p.chars)&&p.chars.some(c=>String(c?.text||'').trim()||String(c?.uc||'').trim());
}
function mkCoordIconSvg(size=14){
 const NS='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('width',String(size));
 svg.setAttribute('height',String(size));
 svg.setAttribute('fill','none');
 svg.setAttribute('stroke','currentColor');
 svg.setAttribute('stroke-width','1.8');
 svg.setAttribute('stroke-linecap','round');
 svg.setAttribute('stroke-linejoin','round');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','mb5217-coord-svg');
 const rect=document.createElementNS(NS,'rect');
 rect.setAttribute('x','3.5');rect.setAttribute('y','4.5');rect.setAttribute('width','17');rect.setAttribute('height','15');rect.setAttribute('rx','3');
 const lh=document.createElementNS(NS,'line');
 lh.setAttribute('x1','3.5');lh.setAttribute('y1','12');lh.setAttribute('x2','20.5');lh.setAttribute('y2','12');lh.setAttribute('stroke-opacity','0.35');lh.setAttribute('stroke-dasharray','2 2.5');
 const lv=document.createElementNS(NS,'line');
 lv.setAttribute('x1','12');lv.setAttribute('y1','4.5');lv.setAttribute('x2','12');lv.setAttribute('y2','19.5');lv.setAttribute('stroke-opacity','0.35');lv.setAttribute('stroke-dasharray','2 2.5');
 const dot=document.createElementNS(NS,'circle');
 dot.setAttribute('cx','15.5');dot.setAttribute('cy','9.5');dot.setAttribute('r','2.2');dot.setAttribute('fill','currentColor');dot.setAttribute('stroke','none');
 svg.append(rect,lh,lv,dot);
 return svg;
}
function syncCoordBadges(){
 const cc=Object.keys(window.rdNai?.getCustomCoords?.()||{}).length;
 const cChip=$('mb52028-main-coord-chip');
 if(cChip){
  let lbl=cChip.querySelector('.mb52025-coord-lbl');
  if(!lbl||!cChip.querySelector('.mb5217-coord-svg')){
   cChip.replaceChildren(mkCoordIconSvg(14),lbl=node('span',null,'mb52025-coord-lbl',cc?'좌표*':'좌표'));
  }else{
   lbl.textContent=cc?'좌표*':'좌표';
  }
  cChip.classList.toggle('has-custom',cc>0);
  cChip.setAttribute('aria-label',cc?('캐릭터 2D 좌표 패드 열기 (커스텀 '+cc+'명)'):'캐릭터 2D 좌표 패드 열기');
 }
 for(const btn of document.querySelectorAll('.mb52025-coord-btn')){
  btn.classList.toggle('has-custom',cc>0);
  btn.setAttribute('aria-label',cc?('캐릭터 2D 좌표 패드 열기 (커스텀 '+cc+'명)'):'캐릭터 2D 좌표 패드 열기');
  const lbl=btn.querySelector('.mb52025-coord-lbl');
  if(lbl)lbl.textContent=cc?'좌표*':'좌표';
 }
}
window.rdSyncCoordBadges=syncCoordBadges;
window.rdOpenCoordPadModal=(anchorEl)=>{
 const el=$('mb338-coord-sec');
 if(!el){window.rdToast?.('좌표 패드를 불러오지 못했어요','error');return;}
 const dlg=mb313Dialog('캐릭터 2D 좌표 패드',anchorEl||document.body);
 if(!dlg)return;
 dlg.d.classList.add('mb52025-coord-dlg');
 const prevOpen=el.open;
 el.open=true;
 el.classList.add('mb52025-coord-mounted');
 dlg.take(el);
 dlg.onCleanup(()=>{
  el.classList.remove('mb52025-coord-mounted');
  el.open=prevOpen;
  syncCoordBadges();
 });
 dlg.show();
 try{window.rdNai?.paintCoordPad?.();}catch(_){}
 queueMicrotask(()=>{try{window.rdNai?.paintCoordPad?.();}catch(_){}});
};
function paintStudioPromptPreview(){
 const preview=$('mb313-prompt-preview'),open=$('mb313-open-prompt');
 if(!preview||!open)return;
 try{
  const prompt=window.rdNai?.previewCurrentPrompt?.();
  const has=hasPromptContent(prompt);
  preview.textContent=has?studioPromptText(prompt):'설계에서 장면을 선택하면 볼 수 있어요.';
  open.disabled=!has;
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
 if(media&&!$('mb52112-stage-autores-wrap')){
  const wrap=ep(node('div',null,'mb52112-stage-autores-wrap'));
  wrap.id='mb52112-stage-autores-wrap';
  const pop=node('div',null,'mb52112-stage-autores-pop');
  pop.id='mb52112-stage-autores-pop';
  pop.setAttribute('role','menu');
  pop.setAttribute('aria-label','해상도 선택');
  pop.hidden=true;
  const closePop=()=>{
   if(!pop.hidden){pop.hidden=true;stageAutoBtn.setAttribute('aria-expanded','false');}
  };
  const stageAutoBtn=button('자동 · 세로',e=>{
   e.stopPropagation();
   const nextOpen=pop.hidden;
   pop.hidden=!nextOpen;
   stageAutoBtn.setAttribute('aria-expanded',String(nextOpen));
   if(nextOpen)window.rdFlowSyncStudioBadges?.();
  });
  stageAutoBtn.id='mb52112-stage-autores';
  stageAutoBtn.className='mb52112-stage-autores';
  stageAutoBtn.setAttribute('aria-label','자동·수동 해상도 메뉴');
  stageAutoBtn.setAttribute('aria-pressed','true');
  stageAutoBtn.setAttribute('aria-haspopup','menu');
  stageAutoBtn.setAttribute('aria-expanded','false');

  const applyMode=(mode,dim,lbl)=>{
   const autoOrig=$('rd-nai-autosize');
   const curInfo=window.rdNai?.getAutoSizeInfo?.();
   if(mode==='auto'){
    if(!curInfo?.auto){
     if(autoOrig)autoOrig.click();
     else{
      const o=window.rdNai?.getOpts?.();
      if(o&&window.rdNai?.saveOpts)window.rdNai.saveOpts(Object.assign({},o,{autoSize:true}));
     }
    }
   }else{
    if(curInfo?.auto&&autoOrig)autoOrig.click();
    const szBtn=document.querySelector('#rd-nai-sizes button[data-size="'+dim+'"],.rd-nai-sizes button[data-size="'+dim+'"]')
     ||[...document.querySelectorAll('#rd-nai-sizes button,.rd-nai-sizes button')].find(x=>x.dataset.size===dim||x.textContent.includes(lbl));
    if(szBtn){szBtn.click();}
    else{
     const o=window.rdNai?.getOpts?.();
     if(o&&window.rdNai?.saveOpts)window.rdNai.saveOpts(Object.assign({},o,{autoSize:false,size:dim}));
    }
   }
   closePop();
   queueMicrotask(()=>{
    window.rdFlowSyncStudioBadges?.();
    const info=window.rdNai?.getAutoSizeInfo?.();
    if(info)window.rdToast?.(info.auto?('자동 해상도 ON ('+info.label+')'):('수동 해상도 · '+info.label+' ('+String(info.size||'').replace('x','×')+')'),'ok');
   });
  };

  const popItems=[
   ['auto','','자동','구도 맞춤'],
   ['manual','832x1216','세로','832×1216'],
   ['manual','1216x832','가로','1216×832'],
   ['manual','1024x1024','정사각','1024×1024']
  ];
  for(const [mode,dim,lbl,sub] of popItems){
   const item=button('',e=>{e.stopPropagation();applyMode(mode,dim,lbl);});
   item.className='mb52112-pop-opt';
   item.setAttribute('role','menuitemradio');
   item.setAttribute('aria-checked','false');
   item.dataset.mode=mode;
   if(dim)item.dataset.size=dim;
   item.append(node('b',null,null,lbl),node('small',null,null,sub));
   pop.append(item);
  }
  document.addEventListener('click',e=>{
   if(!pop.hidden&&!wrap.contains(e.target))closePop();
  });
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!pop.hidden)closePop();
  });
  wrap.append(stageAutoBtn,pop);
  media.append(wrap);
 }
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
   ui.d.querySelector('.mb313-picker-head h2').append(hint);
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

   strengthVal=1;
   wrap.append(canvasBox,toolRow,editRow,promptInp,goBtn);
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
     window.rdToast?.(matchedStyle.name+' 3:4 썸네일로 지정했어요','ok');
    }catch(e){window.rdToast?.('썸네일 저장 실패: '+(e?.message||''),'warn');}
    finally{coverBtn.disabled=!window.rdNai?.getCurBlob?.()||Boolean(window.rdNai?.isBusy?.());}
   });
   coverBtn.id='mb3372-cover-btn';
   coverBtn.className='rd-st-ic rd-st-res-act mb314-glass-btn';
   coverBtn.disabled=!$('rd-nai-img');
   coverBtn.setAttribute('aria-label','현재 화풍 썸네일로 지정');coverBtn.title='현재 화풍 3:4 썸네일로 지정';
  }
  const closePureFullscreen=()=>{
   const ov=$('mb518-pure-fs');
   if(!ov||ov.hidden)return false;
   ov.hidden=true;
   B.classList.remove('mb518-pure-fs-open');
   try{window.AndroidApp?.setFullscreen?.(false);}catch(_){}
   try{window.AndroidBridge?.setFullscreen?.(false);}catch(_){}
   if(document.fullscreenElement===ov){try{document.exitFullscreen?.();}catch(_){}}
   return true;
  };
  const openPureFullscreen=(explicitSrc)=>{
   const src=explicitSrc||$('rd-nai-img')?.getAttribute('src')||window.rdNai?.getCurUrl?.();
   if(!src){window.rdToast?.('먼저 이미지를 생성하거나 선택해 주세요','warn');return;}
   let ov=$('mb518-pure-fs');
   if(!ov){
    ov=ep(node('div','mb518-pure-fs','mb518-pure-fs'));
    ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','감상용 전체화면');
    const im=node('img','mb518-pure-fs-img','mb518-pure-fs-img');im.alt='감상용 전체화면 이미지';im.draggable=false;
    ov.append(im);
    ov.addEventListener('click',()=>closePureFullscreen());
    document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement!==ov&&!ov.hidden)closePureFullscreen();});
    document.body.append(ov);
   }
   const im=$('mb518-pure-fs-img');
   if(im)im.src=src;
   ov.hidden=false;
   B.classList.add('mb518-pure-fs-open');
   try{window.AndroidApp?.setFullscreen?.(true);}catch(_){}
   try{window.AndroidBridge?.setFullscreen?.(true);}catch(_){}
   try{ov.requestFullscreen?.().catch?.(()=>{});}catch(_){}
  };
  window.rdOpenPureFullscreen=openPureFullscreen;
  window.rdClosePureFullscreen=closePureFullscreen;
  let pureFsBtn=$('mb518-pure-fs-btn');
  if(!pureFsBtn){
   pureFsBtn=button('',()=>openPureFullscreen());
   pureFsBtn.id='mb518-pure-fs-btn';
   pureFsBtn.className='rd-st-ic rd-st-res-act mb314-glass-btn';
   pureFsBtn.disabled=!$('rd-nai-img');
   pureFsBtn.setAttribute('aria-label','감상용 전체화면');pureFsBtn.title='감상용 전체화면';
  }
  const paths={
   'rd-nai-dl':'M12 4v10m0 0 4-4m-4 4-4-4M5 18h14',
   'rd-nai-pin':'M12 21s7-4.4 7-10a7 7 0 1 0-14 0c0 5.6 7 10 7 10zM12 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
   'mb334-inpaint-btn':'M18.37 2.63a2.12 2.12 0 0 1 3 3L14 13l-4 1 1-4 7.37-7.37zM9 14c-1.5 0-3 1-3 3 0 1.2-1 2-2 2 1.5 1.5 4 2 6 1 1.5-.75 2-2.2 2-3.5',
   'mb3372-cover-btn':'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm4 10 3-3 2 2 4-4 3 3',
   'mb518-pure-fs-btn':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'
  };
  for(const id of ['rd-nai-dl','rd-nai-pin','mb334-inpaint-btn','mb3372-cover-btn','mb518-pure-fs-btn']){
   const b=id==='mb334-inpaint-btn'?inpBtn:id==='mb3372-cover-btn'?coverBtn:id==='mb518-pure-fs-btn'?pureFsBtn:$(id);if(!b)continue;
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
 const _homeWebVer=(document.querySelector('meta[name=rd-version]')?.content||'').trim()||(document.title.match(/v(\d+\.\d+\.\d+)/)?.[1]||'');if(_homeWebVer)home.dataset.mbHomeVer='NAI Builder v'+_homeWebVer+' · NAI V5 Core';
 const launch=node('div',null,'rd-v30-launch');const homeHead=node('div',null,'r25-home-head');const brand=node('div',null,'hf015-brand');
 const logo=node('img');logo.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDggMTA4Ij48cmVjdCB3aWR0aD0iMTA4IiBoZWlnaHQ9IjEwOCIgcng9IjI2IiBmaWxsPSIjMTAxMTEzIi8+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNTQgNTQpIiBmaWxsPSIjRjNFREUyIj48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgwKSIgZD0iTS00IC0zMCBBMzAgMzAgMCAwIDEgMjQgLTE4IEw3IDEyIEwtNCAtN1oiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSg2MCkiIGQ9Ik0tNCAtMzAgQTMwIDMwIDAgMCAxIDI0IC0xOCBMNyAxMiBMLTQgLTdaIi8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMTIwKSIgZD0iTS00IC0zMCBBMzAgMzAgMCAwIDEgMjQgLTE4IEw3IDEyIEwtNCAtN1oiLz48cGF0aCB0cmFuc2Zvcm09InJvdGF0ZSgxODApIiBkPSJNLTQgLTMwIEEzMCAzMCAwIDAgMSAyNCAtMTggTDcgMTIgTC00IC03WiIvPjxwYXRoIHRyYW5zZm9ybT0icm90YXRlKDI0MCkiIGQ9Ik0tNCAtMzAgQTMwIDMwIDAgMCAxIDI0IC0xOCBMNyAxMiBMLTQgLTdaIi8+PHBhdGggdHJhbnNmb3JtPSJyb3RhdGUoMzAwKSIgZD0iTS00IC0zMCBBMzAgMzAgMCAwIDEgMjQgLTE4IEw3IDEyIEwtNCAtN1oiLz48Y2lyY2xlIHI9IjkuNyIgZmlsbD0iIzEwMTExMyIvPjwvZz48L3N2Zz4=';logo.alt='';logo.width=320;logo.height=320;
 const brandText=node('div');brandText.append(node('h1',null,null,'NAI Builder'));brand.append(logo,brandText);
 const homeActions=node('div',null,'r25-home-actions');
 const homeReset=button('초기화',()=>newScene({stayHome:true}));homeReset.id='rd-v30-home-reset';homeReset.setAttribute('aria-label','현재 장면 초기화');
 const homeSettingsBtn=button('설정',()=>mb313Menu(homeSettingsBtn,'app'));homeActions.append(homeReset,homeSettingsBtn);
 homeHead.append(brand,homeActions);const mb332Hero=button('',()=>{window.rdOpenDesignTab?.('image');});mb332Hero.id='mb332-home-hero';mb332Hero.className='mb332-home-hero';const mb333HeroSum=node('span','rd-v30-home-summary','r25-home-scene-summary mb333-hero-sum','선택 없음 · 새 장면 준비됨');mb332Hero.append(node('span',null,'mb332-hero-eyebrow','캔버스 스튜디오'),node('strong',null,'mb332-hero-title','스튜디오 열기'),node('small',null,'mb332-hero-sub','이미지 보며 화풍 · 캐릭터 · 체위 · 샷·구도 바로 조절'),mb333HeroSum);home.append(homeHead,mb332Hero,launch);
 for(const [s,t,sub,icon] of [['builder','빌더','장면 설계 · 이미지 생성','☷'],['lab','NAI 인스펙터','메타 분석 · 화풍 스포이드','🔍'],['gallery','보관함','보관 작품 · 전체 기록','▧'],['codex','태그 도감','4.1만 태그 검색 · 빠른 탐색','▤']]){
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
 const clear=button('임시 저장 비우기',async()=>{if(batch())return;if(!await rdConfirm({title:'임시 저장 비우기',body:'다음 실행 때 복원할 임시 작업만 비워요. 현재 작업과 저장한 설정은 유지해요.',confirmText:'비우기',danger:true}))return;if(batch())return;try{localStorage.removeItem(DRAFT);lastDraft=JSON.stringify(snapshot());draftStatus='임시 저장 비움';status()}catch(_){window.rdToast?.('임시 저장을 비우지 못했어요','warn')}});clear.id='rd-v30-clear-draft';
 const motionLabel=node('label',null,'rd-v30-setting','모션 줄이기'),motionToggle=node('input','rd-ob-reduced-motion');motionToggle.type='checkbox';motionToggle.checked=window.rdObMotionPreference();motionToggle.addEventListener('change',()=>window.rdObSetMotionPreference(motionToggle.checked));motionLabel.append(motionToggle);
 settings.append(node('h3',null,null,'연결 · API'),key,node('h3',null,null,'화면 · 동작'),l,l2,motionLabel,
  node('h3',null,null,'백업 · 데이터'),clear,button('보관 작품 및 기록 관리',()=>go('gallery')),
  node('p',null,null,'설정 백업에는 작가 사진과 카드 썸네일이 포함돼요. 보관함 원본은 설정의 휴대폰 ZIP 백업에서 함께 저장해 주세요.'),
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
  const release=node('a',null,null,'APK 최신 버전 확인');release.href='https://github.com/EhdQkddhdld/nai-builder/releases/latest';native.append(release);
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
  const APP_VER='v'+((document.querySelector('meta[name=rd-version]')?.content||'').trim()||(document.title.match(/v(\d+\.\d+\.\d+)/)?.[1]||'0.0.0'));
  const APP_DATE=(document.querySelector('.patch-box > strong')?.textContent||'').match(/\((\d{4}-\d{2}-\d{2})\)/)?.[1]||'';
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
  const test=button('NAI 연결 테스트',async()=>{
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
   }finally{clearTimeout(tm);test.disabled=false;test.textContent='NAI 연결 테스트';}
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
   const doCacheReload=()=>{
    try{
     const u=new URL(location.href);u.searchParams.set('v',APP_VER);u.searchParams.set('t',String(Date.now()));u.searchParams.set('_r',String(Date.now()));
     location.replace(u.toString());
    }catch(_){location.reload();}
   };
   if(typeof window.AndroidBridge?.forceWebRefresh==='function'){
    let unloading=false;
    const onUnload=()=>{unloading=true;clearTimeout(fbTimer);};
    window.addEventListener('pagehide',onUnload,{once:true});
    const fbTimer=setTimeout(()=>{
     window.removeEventListener('pagehide',onUnload);
     if(!unloading)doCacheReload();
    },1800);
    setTimeout(()=>{if(cacheBtn){cacheBtn.disabled=false;cacheBtn.textContent='캐시 새로고침';}},6000);
    try{window.AndroidBridge.forceWebRefresh();return;}catch(_){clearTimeout(fbTimer);window.removeEventListener('pagehide',onUnload);}
   }
   doCacheReload();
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
   const capStr=gachaCap(n).toFixed(2);
   const capJosa=/[013678]$/.test(capStr)?'을':'를';
   window.rdToast?.('잠긴 가중치로는 '+n+'명 상한 '+capStr+capJosa+' 맞출 수 없어요. 작가 잠금을 풀거나 가중치를 낮춰 주세요.','warn');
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
     fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f)return;const fr=new FileReader();fr.onerror=()=>window.rdToast?.('이미지를 읽지 못했어요','warn');fr.onload=()=>{const im=new Image();im.onerror=()=>window.rdToast?.('지원하지 않는 이미지 형식이에요','warn');im.onload=()=>{const c=document.createElement('canvas');const s=384;c.width=s;c.height=s;const ctx=c.getContext('2d');const r=Math.min(im.width,im.height);ctx.drawImage(im,(im.width-r)/2,(im.height-r)/2,r,r,0,0,s,s);c.toBlob(async blob=>{if(!blob){window.rdToast?.('썸네일 생성에 실패했어요','warn');return;}try{if(typeof cardThumbs?.write==='function'){await cardThumbs.write('style/'+st.id,blob);paintStylePack();window.rdToast?.('화풍 대표 썸네일을 저장했어요','ok');}else{window.rdToast?.('썸네일 저장소를 사용할 수 없어요','warn');}}catch(_){window.rdToast?.('저장 공간이 부족해 썸네일을 저장하지 못했어요','warn');}},'image/webp',0.84);};im.src=String(fr.result||'');};fr.readAsDataURL(f);};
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
  node('p',null,'mb336-drop-sub','NAI · A1111 · ComfyUI PNG·WebP(tEXt · Stealth · EXIF)의 프롬프트·UC·캐릭터·생성 설정을 확인하고, 칩을 톡톡 눌러 외부 작가·화풍만 저장해요.')
 );
 const dropInput=node('input','mb336-drop-file');dropInput.type='file';dropInput.accept='image/*';dropInput.hidden=true;
 const dropBtnRow=node('div',null,'mb336-drop-btn-row');
 const dropZone=button('🖼️ 사진첩 · 파일에서 선택',()=>dropInput.click());
 dropZone.id='mb336-drop-zone';dropZone.className='mb336-drop-zone';
 const dropHistBtn=button('📂 앱 히스토리에서 선택',()=>toggleDropperHistory());
 dropHistBtn.id='mb336-drop-hist-btn';dropHistBtn.className='mb336-drop-zone secondary';
 const dropPasteBtn=button('📋 클립보드 붙여넣기',()=>pasteDropperClipboard());
 dropPasteBtn.id='mb52011-drop-paste-btn';dropPasteBtn.className='mb336-drop-zone secondary mb52011-paste-btn';
 dropBtnRow.append(dropZone,dropPasteBtn,dropHistBtn);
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
 const dropSaveParamRow=node('label','mb52024-drop-param-row','mb52024-drop-param-row');
 dropSaveParamRow.hidden=true;
 const dropSaveParamChk=node('input','mb52024-drop-save-params');dropSaveParamChk.type='checkbox';dropSaveParamChk.checked=false;
 const dropSaveParamTxt=node('span','mb52024-drop-param-txt','mb52024-drop-param-txt','생성 설정 함께 저장 (수동 적용)');
 dropSaveParamRow.append(dropSaveParamChk,dropSaveParamTxt);
 const parseOptNum=(v)=>(v===null||v===undefined||String(v).trim()==='')?NaN:Number(v);
 const syncDropSaveParamUi=(params)=>{
  const p=params||{};
  const parts=[];
  const st=parseOptNum(p.steps),cf=parseOptNum(p.scale),rs=parseOptNum(p.rescale);
  if(Number.isFinite(st)&&st>=1&&st<=50)parts.push('S'+Math.round(st));
  if(Number.isFinite(cf)&&cf>=0&&cf<=10)parts.push('C'+(Math.round(cf*10)/10));
  if(Number.isFinite(rs)&&rs>=0&&rs<=1)parts.push('R'+(Math.round(rs*100)/100));
  dropSaveParamChk.checked=false;
  if(!parts.length){dropSaveParamRow.hidden=true;return;}
  dropSaveParamRow.hidden=false;
  const over28=(Number.isFinite(st)&&Math.round(st)>28)?' · 28 초과(자동 덮어쓰기 안 함)':'';
  dropSaveParamTxt.textContent='Steps/CFG/Rescale 함께 저장 ('+parts.join(' · ')+')'+over28;
 };
 const dropSaveBtn=button('내 그림체로 저장 & 스튜디오 적용',()=>{
  const posVal=dropPos.value.trim();
  if(!posVal){window.rdToast?.('저장할 화풍 태그가 비어 있어요','warn');return;}
  const nameVal=(dropName.value.trim()||'PNG 추출 화풍').slice(0,32);
  const negVal=dropNeg.value.trim();
  const styles=readArtStyles();
  let nid='png_'+Date.now().toString(36);
  while(styles.some(s=>s.id===nid))nid+='_';
  const entry={id:nid,name:nameVal,cat:'custom',desc:'NAI 인스펙트 스포이드로 추출한 커스텀 화풍',dotMode:false,skin:'',pos:posVal,neg:negVal};
  if(dropSaveParamChk.checked&&lastInspectData?.params){
   const gp={};
   const st=parseOptNum(lastInspectData.params.steps),cf=parseOptNum(lastInspectData.params.scale),rs=parseOptNum(lastInspectData.params.rescale);
   if(Number.isFinite(st)&&st>=1&&st<=50)gp.steps=Math.round(st);
   if(Number.isFinite(cf)&&cf>=0&&cf<=10)gp.cfg=Math.round(cf*10)/10;
   if(Number.isFinite(rs)&&rs>=0&&rs<=1)gp.rescale=Math.round(rs*100)/100;
   if(Object.keys(gp).length)entry.genParams=gp;
  }
  styles.push(entry);
  if(typeof writeStorageWithUndo==='function'&&!writeStorageWithUndo(ART_STYLES_KEY,styles,{viewOnly:true}))return;
  if(typeof paintArtStyles==='function')paintArtStyles();
  const chip=chipByVal('#group-style .chip',nid);
  if(chip&&!chip.classList.contains('active'))chip.click();
  window.rdOpenDesignTab?.('image');
  window.rdToast?.(nameVal+' 화풍을 저장하고 스튜디오에 적용했어요'+(entry.genParams?' (생성 설정은 배지를 눌러 직접 적용)':''),'ok');
 });
 dropSaveBtn.className='mb336-drop-save';
 dropForm.append(
  node('label',null,'mb336-drop-lbl','화풍 태그 칩 선택 (외부 작가 보존 · 뺄 태그만 톡 눌러 해제)'),
  chipTools,chipCloud,
  node('label',null,'mb336-drop-lbl','화풍 이름'),dropName,
  node('label',null,'mb336-drop-lbl','저장될 화풍·작가 태그 (직접 편집 가능)'),dropPos,
  node('label',null,'mb336-drop-lbl','추출된 UC (선택)'),dropNeg,
  dropSaveParamRow,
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
  const DROPPER_STYLE_KEEP_SET=new Set([
   'masterpiece','best quality','high quality','amazing quality','good quality',
   'very aesthetic','aesthetic','absurdres','highres','high res','high-res','incredibly absurdres',
   'ultra-detailed','ultra detailed','high detail','highly detailed','detailed',
   'intricate','professional quality','high resolution','8k','4k','crisp quality',
   'fine detail','rich detail','sharp focus','sharp lines','clean lines','bold lines',
   'newest','recent','mid','early','old','pixel art','photorealistic','realistic',
   'semi-realistic','cel shading','cel-shaded','cell shading','cel rendering','flat shading',
   'soft shading','hard shading','realistic shading','anime coloring','anime style','manga style',
   'digital art','sketch','rough sketch','colored sketch','lineart','monochrome','greyscale',
   'painterly','watercolor','oil painting','illustration style','anime screencap','screencap',
   'inked','ink','hatching','crosshatching','halftone','screentone','vector art','chibi style','retro style',
   'high complexity','low complexity','medium complexity','ultra complexity','normal complexity','very high complexity',
   'depthness','official art','official style','best illustration','novel illustration','game asset',
   'clean lineart','thin outline','thick outlines','no lineart',
   'pastel colors','soft colors','muted tones','muted colors','high contrast','flat colors','flat color',
   'limited palette','spot coloring','partially colored','dithering','aliasing',
   'cinematic lighting','volumetric lighting','dramatic lighting','soft lighting','rim lighting','backlighting','ambient lighting','dim lighting',
   'warm colors','cool colors','vibrant colors','pale colors','complementary colors',
   'impasto','traditional media','digital media','3d','3d rendering','render','cgi','unreal engine','octane render',
   'commission','illustration','retro artstyle'
  ]);
  const DROPPER_NON_STYLE_RE=/^(?:nsfw|sfw|explicit|questionable|sensitive|no text|text|english text|japanese text|korean text|speech bubble|thought bubble|dialogue|caption|subtitle|watermark|signature|logo|glossy skin|oily skin|wet skin|shiny skin|soft skin|detailed skin|split screen|vertical split screen|horizontal split screen|asymmetric split|comic|4koma|border|white border|black border|letterbox|dark room)$|\bpanel\b|\bsplit screen\b|\basymmetric split\b/i;
  const DROPPER_WEIGHTED_DROP_WORD_RE=/\b(?:room|bed|bedroom|bathroom|classroom|office|school|street|city|forest|beach|ocean|sky|cloud|clouds|park|window|chair|table|wall|floor|night|sunset|sunrise|background|scenery|position|pose|cowgirl|missionary|doggy|doggystyle|standing|sitting|lying|kneeling|squatting|leaning|bent|arched|holding|grabbing|hugging|kissing|looking|pov|shot|view|angle|side|front|behind|above|below|straight-on|profile|cropped|panel|screen|split|skin|hair|eyes|breast|breasts|nipple|nipples|pussy|vagina|penis|ass|buttocks|thigh|thighs|leg|legs|arm|arms|hand|hands|foot|feet|mouth|tongue|lip|lips|smile|grin|blush|crying|tears|sweat|cum|sex|oral|anal|vaginal|dress|shirt|skirt|pants|shorts|bikini|swimsuit|bra|panties|underwear|uniform|nude|topless|bottomless|text|bubble|watermark|signature|logo|nsfw)\b/i;
  const splitDropperComma=(raw)=>{
   const out=[];let buf='',brace=0,brack=0;
   const s=String(raw||'');
   for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(ch==='{')brace++;
    else if(ch==='}'&&brace>0)brace--;
    else if(ch==='[')brack++;
    else if(ch===']'&&brack>0)brack--;
    if(ch===','&&brace===0&&brack===0){out.push(buf);buf='';}
    else buf+=ch;
   }
   out.push(buf);
   return out;
  };
  const isDropperStyleKeep=(norm,group=null,rawCleaned='')=>{
   if(!norm)return false;
   if(/^artist:\s*\S/i.test(norm)&&!/collaboration|artist name|^artist unknown/i.test(norm))return true;
   if(/^style:\s*\S/i.test(norm))return true;
   // Handle grouped brace/bracket lists like {{year 2026, year 2025}}
   const trimmedRaw=String(rawCleaned||'').replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::+\s*/,'').replace(/,?\s*::+$/,'').trim();
   if((trimmedRaw.startsWith('{')&&trimmedRaw.endsWith('}'))||(trimmedRaw.startsWith('[')&&trimmedRaw.endsWith(']'))){
    const inner=trimmedRaw.replace(/^[\{\[]+|[\}\]]+$/g,'').trim();
    if(inner.includes(',')){
     const parts=inner.split(',').map(p=>dropperNorm(p)).filter(Boolean);
     if(parts.length&&parts.every(p=>isDropperStyleKeep(p,null,p)))return true;
    }
   }
   if(DROPPER_NON_STYLE_RE.test(norm))return false;
   if(typeof QUALITY_TAGS!=='undefined'&&QUALITY_TAGS[norm])return true;
   if(typeof STYLE_TAGS!=='undefined'&&STYLE_TAGS[norm])return true;
   if(DROPPER_STYLE_KEEP_SET.has(norm))return true;
   if(/^year \d{4}$/i.test(norm))return true;
   if(/^\d{4}s?\s*\(style\)$/i.test(norm))return true;
   if(/\((?:style|medium)\)$/i.test(norm))return true;
   // Weighted artist/style candidate without explicit artist: prefix (e.g. 1.3::D__elete::, 0.5::dera_self::)
   const hasWeight=Boolean((group&&group.weight!==undefined&&group.weight!=='')||/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/.test(String(rawCleaned||'')));
   if(hasWeight){
    if(DROPPER_SCENE_DROP_RE.test(norm)||DROPPER_CLOTH_DETAIL_RE.test(norm)||DROPPER_WEIGHTED_DROP_WORD_RE.test(norm))return false;
    const words=norm.split(/\s+/).filter(Boolean);
    if(words.length>=1&&words.length<=2&&norm.length>=2&&norm.length<=40&&/[a-z]/i.test(norm))return true;
   }
   return false;
  };
  const pushTag=(text,group)=>{
   const cleaned=String(text||'').replace(/\s+/g,' ').trim();
   if(!cleaned||/^[:,]+$/.test(cleaned))return;
   const norm=dropperNorm(cleaned.replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::|::$/g,''));
   if(!norm||/^[:,]+$/.test(norm))return;
   const keep=isDropperStyleKeep(norm,group,cleaned);
   items.push({text:cleaned,group,keepDefault:keep,checked:keep});
  };
  const src=String(rawPrompt||'').replace(/\r?\n+/g,', ');
  const addTags=(raw,group)=>splitDropperComma(raw).forEach(tag=>pushTag(tag,group));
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
    const tags=splitDropperComma(token.body).map(t=>t.trim()).filter(Boolean);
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
    const inner=render(i,end,depth+1).replace(/,\s*$/,'').trim();
    if(!inner){i=end;continue;}
    const safeInner=inner.replace(/::$/,':: ');
    out.push((end-i===g.total?g.raw.replace(/,\s*::$/,'::'):g.weight+'::'+safeInner+'::').replace(/::::+/g,':: ::'));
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
   b.textContent=serializeDropperChips([it]);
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

 function extractBalancedJsonFrom(text,startIdx,budgetRef){
  if(!text||startIdx<0||startIdx>=text.length||text[startIdx]!=='{')return '';
  let depth=0,inStr=false,esc=false;
  for(let i=startIdx;i<text.length;i++){
   if(budgetRef&&--budgetRef.left<0)return '';
   const ch=text[i];
   if(inStr){
    if(esc)esc=false;
    else if(ch==='\\')esc=true;
    else if(ch==='"')inStr=false;
   }else{
    if(ch==='"')inStr=true;
    else if(ch==='{')depth++;
    else if(ch==='}'){depth--;if(depth===0)return text.slice(startIdx,i+1);}
   }
  }
  return '';
 }
 function extractBalancedJson(text){
  if(!text)return '';
  const keyRe=/"(?:prompt|v4_prompt|steps|sampler)"/g;
  const budgetRef={left:Math.min(4*1024*1024,Math.max(4096,text.length*8))};
  let km;
  while((km=keyRe.exec(text))!==null){
   let start=text.lastIndexOf('{',km.index);
   while(start>=0){
    const cand=extractBalancedJsonFrom(text,start,budgetRef);
    if(budgetRef.left<0)return '';
    if(cand&&start+cand.length>km.index){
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
  let off=12,comment='',comfyPrompt='',source='',software='';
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
     if(!comfyPrompt){
      const pm=cText.match(/(?:^|[\x00\s])prompt\s*:\s*\{/i);
      if(pm){
       const braceIdx=cText.indexOf('{',pm.index);
       const js=extractBalancedJsonFrom(cText,braceIdx,{left:Math.min(4*1024*1024,Math.max(4096,cText.length*4))});
       if(js&&unwrapComfyGraph(js))comfyPrompt=js;
      }
      if(!comfyPrompt&&/"class_type"\s*:/.test(cText)){
       const idx=cText.indexOf('"class_type"');
       let start=cText.lastIndexOf('{',idx);
       const budgetRef={left:Math.min(4*1024*1024,Math.max(4096,cText.length*4))};
       while(start>=0&&budgetRef.left>0){
        const js=extractBalancedJsonFrom(cText,start,budgetRef);
        if(js&&start+js.length>idx&&unwrapComfyGraph(js)){comfyPrompt=js;break;}
        if(start===0)break;
        start=cText.lastIndexOf('{',start-1);
       }
      }
     }
     if(!comment&&!comfyPrompt){
      const js=extractBalancedJson(cText);
      if(js)comment=js;
     }
    }
   }
   off+=8+len+(len%2);
  }
  if(comfyPrompt)return {prompt:comfyPrompt,Software:'ComfyUI'};
  if(comment){
   const out={Comment:comment};
   if(source)out.Source=source;
   if(software)out.Software=software;
   return out;
  }
  return null;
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

 function isComfyGraphObj(obj){
  if(!obj||typeof obj!=='object'||Array.isArray(obj))return false;
  const vals=Object.values(obj);
  if(!vals.length)return false;
  let hits=0;
  for(const v of vals){
   if(v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.class_type==='string'&&v.inputs&&typeof v.inputs==='object'&&!Array.isArray(v.inputs)){
    hits++;
    if(hits>=1)return true;
   }
  }
  return false;
 }
 function unwrapComfyGraph(raw,depth=0){
  if(depth>2||raw==null)return null;
  if(typeof raw==='string'){
   const t=raw.trim();
   if(!t.startsWith('{')||!t.includes('"class_type"'))return null;
   try{
    const parsed=JSON.parse(t);
    if(isComfyGraphObj(parsed))return parsed;
    if(parsed&&typeof parsed==='object'&&parsed.prompt!==undefined&&!parsed.v4_prompt&&!parsed.v4_negative_prompt){
     return unwrapComfyGraph(parsed.prompt,depth+1);
    }
   }catch(_){}
   return null;
  }
  if(typeof raw==='object'&&!Array.isArray(raw)){
   if(isComfyGraphObj(raw))return raw;
   if(raw.prompt!==undefined&&!raw.v4_prompt&&!raw.v4_negative_prompt){
    return unwrapComfyGraph(raw.prompt,depth+1);
   }
  }
  return null;
 }
 function parseComfyGraph(graph,sourceKind){
  const entries=Object.entries(graph).filter(([,v])=>v&&typeof v==='object'&&typeof v.class_type==='string'&&v.inputs&&typeof v.inputs==='object');
  const getNode=ref=>Array.isArray(ref)&&ref.length>=1?graph[String(ref[0])]||null:null;
  const asNum=v=>{
   if(typeof v==='number'&&Number.isFinite(v))return v;
   if(typeof v==='string'&&/^-?\d+(?:\.\d+)?$/.test(v.trim())){const n=Number(v.trim());if(Number.isFinite(n))return n;}
   return null;
  };
  const resolveScalar=(val,keys,visited=new Set(),depth=0)=>{
   if(depth>12||val==null)return null;
   if(typeof val==='number'||typeof val==='string')return val;
   if(!Array.isArray(val)||!val.length)return null;
   const id=String(val[0]);
   if(visited.has(id))return null;
   visited.add(id);
   const nd=graph[id];
   if(!nd||!nd.inputs)return null;
   for(const k of keys){
    if(nd.inputs[k]!==undefined){
     const r=resolveScalar(nd.inputs[k],keys,visited,depth+1);
     if(r!==null&&r!==undefined&&r!=='')return r;
    }
   }
   return null;
  };
  const dedupParts=parts=>{
   const seen=new Set(),out=[];
   for(const p of parts){
    const t=String(p||'').trim();
    if(!t||unwrapComfyGraph(t))continue;
    const key=t.toLowerCase();
    if(seen.has(key))continue;
    seen.add(key);out.push(t);
   }
   return out;
  };
  const collectText=(ref,role,visited=new Set(),depth=0)=>{
   if(depth>24||ref==null)return [];
   if(typeof ref==='string'){
    const t=ref.trim();
    return (!t||unwrapComfyGraph(t))?[]:[t];
   }
   if(!Array.isArray(ref)||!ref.length)return [];
   const id=String(ref[0]),slot=Number(ref[1])||0;
   const vk=id+':'+role+':'+slot;
   if(visited.has(vk))return [];
   visited.add(vk);
   const nd=graph[id];
   if(!nd||!nd.inputs)return [];
   const ct=String(nd.class_type||''),inp=nd.inputs;
   if(/ConditioningZeroOut/i.test(ct))return [];
   const out=[];
   for(const ck of ['conditioning_to','conditioning_from','conditioning_1','conditioning_2','conditioning','cond','base_conditioning']){
    if(inp[ck]!==undefined)out.push(...collectText(inp[ck],role,visited,depth+1));
   }
   if(inp.positive!==undefined||inp.negative!==undefined){
    const target=role==='neg'?inp.negative:inp.positive;
    if(target!==undefined)out.push(...collectText(target,role,visited,depth+1));
   }
   const directKeys=['text_g','text_l','text','prompt','string','populated_text','wildcard_text','value','t5xxl','clip_l'];
   const direct=[];
   for(const tk of directKeys){
    if(inp[tk]!==undefined)direct.push(...collectText(inp[tk],role,visited,depth+1));
   }
   if(direct.length)out.push(...dedupParts(direct));
   const isCombiner=/concat|combine|join|merge|append/i.test(ct);
   if(!direct.length||isCombiner){
    for(const mk of ['prefix','string_a','text_a','string_1','text_1','string_b','text_b','string_2','text_2','suffix']){
     if(inp[mk]!==undefined)out.push(...collectText(inp[mk],role,visited,depth+1));
    }
   }
   return dedupParts(out);
  };
  const samplers=entries.filter(([,nd])=>{
   const ct=String(nd.class_type||''),inp=nd.inputs;
   if(/sampler|detailer/i.test(ct))return true;
   return Array.isArray(inp.positive)&&(inp.steps!==undefined||inp.cfg!==undefined||inp.sampler_name!==undefined);
  }).map(([id,nd])=>{
   const ct=String(nd.class_type||''),inp=nd.inputs;
   const dn=asNum(resolveScalar(inp.denoise,['denoise','value','float']));
   let score=0;
   if(dn===null||dn>=0.99)score+=100;
   else score+=Math.max(0,dn)*50;
   if(/detailer/i.test(ct))score-=20;
   else if(/^(?:KSampler|KSamplerAdvanced|SamplerCustom)/i.test(ct))score+=20;
   if(Array.isArray(inp.positive)&&Array.isArray(inp.negative))score+=10;
   return {id,nd,score};
  }).sort((a,b)=>b.score-a.score);

  let posParts=[],negParts=[];
  const primary=samplers[0]?.nd||null;
  for(const s of samplers){
   if(!posParts.length&&s.nd.inputs.positive!==undefined)posParts=collectText(s.nd.inputs.positive,'pos');
   if(!negParts.length&&s.nd.inputs.negative!==undefined)negParts=collectText(s.nd.inputs.negative,'neg');
   if(posParts.length&&negParts.length)break;
  }
  if(!posParts.length&&!negParts.length){
   const textNodes=entries.filter(([,nd])=>{
    const ct=String(nd.class_type||''),inp=nd.inputs;
    if(!/CLIPTextEncode|Prompt|String/i.test(ct))return false;
    return [inp.text,inp.text_g,inp.prompt].some(v=>typeof v==='string'&&v.trim()&&!unwrapComfyGraph(v));
   });
   const posTmp=[],negTmp=[];
   textNodes.forEach(([,nd],idx)=>{
    const title=String(nd._meta?.title||'');
    const txt=[nd.inputs.text,nd.inputs.text_g,nd.inputs.prompt].find(v=>typeof v==='string'&&v.trim())||'';
    const clean=txt.trim();
    if(!clean||unwrapComfyGraph(clean))return;
    if(/neg|부정|\buc\b/i.test(title))negTmp.push(clean);
    else if(textNodes.length===2&&idx===1&&!negTmp.length&&posTmp.length===1)negTmp.push(clean);
    else posTmp.push(clean);
   });
   posParts=dedupParts(posTmp);
   negParts=dedupParts(negTmp);
  }
  let width=null,height=null,steps=null,scale=null,sampler='',noise='',seed='',source='';
  if(primary){
   const inp=primary.inputs;
   const seedVal=resolveScalar(inp.seed??inp.noise_seed,['seed','noise_seed','value','int']);
   if(seedVal!==null&&seedVal!==undefined&&seedVal!=='')seed=seedVal;
   steps=asNum(resolveScalar(inp.steps,['steps','value','int']));
   scale=asNum(resolveScalar(inp.cfg,['cfg','value','float']));
   const smp=resolveScalar(inp.sampler_name,['sampler_name','value','string']);
   if(typeof smp==='string')sampler=smp.trim();
   else if(inp.sampler!==undefined){
    const sn=getNode(inp.sampler);
    if(sn?.inputs?.sampler_name)sampler=String(resolveScalar(sn.inputs.sampler_name,['sampler_name','value','string'])||'').trim();
   }
   const sch=resolveScalar(inp.scheduler,['scheduler','value','string']);
   if(typeof sch==='string')noise=sch.trim();
   const latNode=getNode(inp.latent_image);
   if(latNode?.inputs){
    const lw=asNum(resolveScalar(latNode.inputs.width,['width','value','int']));
    const lh=asNum(resolveScalar(latNode.inputs.height,['height','value','int']));
    if(lw&&lw>=64&&lw<=8192&&lh&&lh>=64&&lh<=8192){width=lw;height=lh;}
   }
  }
  if(!width||!height){
   for(const [,nd] of entries){
    const ct=String(nd.class_type||''),inp=nd.inputs;
    if(/EmptyLatentImage|EmptySD3LatentImage|Efficient Loader|SDXL Aspect Ratio/i.test(ct)){
     const lw=asNum(resolveScalar(inp.width??inp.empty_latent_width,['width','empty_latent_width','value','int']));
     const lh=asNum(resolveScalar(inp.height??inp.empty_latent_height,['height','empty_latent_height','value','int']));
     if(lw&&lw>=64&&lw<=8192&&lh&&lh>=64&&lh<=8192){width=lw;height=lh;break;}
    }
   }
  }
  for(const [,nd] of entries){
   const ct=String(nd.class_type||''),inp=nd.inputs;
   if(/CheckpointLoader|UNETLoader|Efficient Loader/i.test(ct)){
    const raw=resolveScalar(inp.ckpt_name??inp.unet_name??inp.model_name,['ckpt_name','unet_name','model_name','value','string']);
    if(typeof raw==='string'&&raw.trim()){
     source=raw.trim().split(/[\\/]/).pop().replace(/\.(?:safetensors|ckpt|pt|pth|gguf)$/i,'');
     break;
    }
   }
  }
  return {
   sourceKind:sourceKind||'PNG tEXt (ComfyUI)',
   title:'',
   software:'ComfyUI',
   source,
   prompt:posParts.join(', '),
   uc:negParts.join(', '),
   chars:[],
   params:{width,height,steps,scale,sampler,rescale:null,noise,seed,model:''},
   _isComfy:true
  };
 }
 function parseComfyWorkflowUi(raw,sourceKind){
  if(!raw)return null;
  let w=raw;
  if(typeof w==='string'){
   const t=w.trim();if(!t.startsWith('{'))return null;
   try{w=JSON.parse(t);}catch(_){return null;}
  }
  if(!w||typeof w!=='object'||!Array.isArray(w.nodes))return null;
  const textNodes=w.nodes.filter(n=>n&&typeof n.type==='string'&&/CLIPTextEncode/i.test(n.type)&&typeof n.widgets_values?.[0]==='string'&&n.widgets_values[0].trim());
  const pos=[],neg=[];
  textNodes.forEach((n,idx)=>{
   const txt=n.widgets_values[0].trim();
   if(unwrapComfyGraph(txt))return;
   const title=String(n.title||n.properties?.['Node name for S&R']||'');
   if(/neg|부정|\buc\b/i.test(title))neg.push(txt);
   else if(textNodes.length===2&&idx===1&&!neg.length&&pos.length===1)neg.push(txt);
   else pos.push(txt);
  });
  let seed='',steps=null,scale=null,sampler='',noise='';
  const ks=w.nodes.find(n=>n&&typeof n.type==='string'&&/^KSampler$/i.test(n.type)&&Array.isArray(n.widgets_values)&&n.widgets_values.length>=6);
  if(ks){
   const wv=ks.widgets_values;
   if(typeof wv[0]==='number')seed=wv[0];
   if(typeof wv[2]==='number')steps=wv[2];
   if(typeof wv[3]==='number')scale=wv[3];
   if(typeof wv[4]==='string')sampler=wv[4];
   if(typeof wv[5]==='string')noise=wv[5];
  }
  return {
   sourceKind:sourceKind||'PNG workflow (ComfyUI)',
   title:'',
   software:'ComfyUI',
   source:'',
   prompt:pos.join(', '),
   uc:neg.join(', '),
   chars:[],
   params:{width:null,height:null,steps,scale,sampler,rescale:null,noise,seed,model:''},
   _isComfy:true
  };
 }

 function buildInspectFromComment(inner,outer,sourceKind){
  const comfyGraph=unwrapComfyGraph(inner)||unwrapComfyGraph(inner?.prompt)||unwrapComfyGraph(outer?.prompt);
  if(comfyGraph)return parseComfyGraph(comfyGraph,sourceKind&&sourceKind.includes('ComfyUI')?sourceKind:(sourceKind+' · ComfyUI'));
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
     const parts=String(chunks.parameters).split(/Negative prompt:/i);
     let rawP=(parts[0]||'').trim();
     let rawU='',meta='',steps=null,scale=null,sampler='',seed='';
     if(parts.length>1){
      const rest=parts.slice(1).join('Negative prompt:').split(/\nSteps:/i);
      rawU=(rest[0]||'').trim();
      if(rest.length>1)meta='Steps:'+rest.slice(1).join('\nSteps:');
     }else{
      const pRest=rawP.split(/\nSteps:/i);
      rawP=(pRest[0]||'').trim();
      if(pRest.length>1)meta='Steps:'+pRest.slice(1).join('\nSteps:');
     }
     if(meta){
      const ms=meta.match(/Steps:\s*(\d+)/i);if(ms)steps=+ms[1];
      const mc=meta.match(/CFG scale:\s*([\d.]+)/i);if(mc)scale=+mc[1];
      const msa=meta.match(/Sampler:\s*([^,\n]+)/i);if(msa)sampler=msa[1].trim();
      const mse=meta.match(/Seed:\s*(\d+)/i);if(mse)seed=mse[1];
     }
     info={sourceKind:'PNG parameters (A1111)',title:'',software:'',source:'',prompt:rawP,uc:rawU,chars:[],params:{steps,scale,sampler,seed}};
    }else if(chunks.prompt){
     const cg=unwrapComfyGraph(chunks.prompt);
     if(cg)info=parseComfyGraph(cg,chunks.Software==='ComfyUI'?'WebP EXIF (ComfyUI)':'PNG tEXt (ComfyUI)');
    }else if(chunks.workflow){
     info=parseComfyWorkflowUi(chunks.workflow,'PNG workflow (ComfyUI)');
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
      const cg=unwrapComfyGraph(stealth.text);
      if(cg)info=parseComfyGraph(cg,stealth.mode+' · ComfyUI');
      else info={sourceKind:stealth.mode,title:'',software:'',source:'',prompt:String(stealth.text).trim(),uc:'',chars:[],params:{}};
     }
    }
   }
   if(info&&!info._isComfy&&info.prompt&&unwrapComfyGraph(info.prompt)){
    info=parseComfyGraph(unwrapComfyGraph(info.prompt),info.sourceKind&&info.sourceKind.includes('ComfyUI')?info.sourceKind:(String(info.sourceKind||'메타데이터')+' · ComfyUI'));
   }
   if(info&&info._isComfy&&!info.prompt&&!(info.chars&&info.chars.length)){
    dropStatus.textContent='ComfyUI 워크플로 메타는 감지했지만 텍스트 프롬프트 노드를 찾지 못했어요. (커스텀 노드 전용 워크플로일 수 있어요)';
    return;
   }
   if(!info||(!info.prompt&&!(info.chars&&info.chars.length))){
    dropStatus.textContent='원본 메타가 없는 이미지예요 (복사 과정에서 압축·제거되었거나 생성 정보가 없는 파일)';
    return;
   }
   paintInspectView(info,file);
   dropChipsState=parseDropperChips(info.prompt);
   paintDropChips();
   syncDropSaveParamUi(info.params);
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
 let dropPasteBusy=false;
 async function pasteDropperClipboard(){
  if(dropPasteBusy)return;
  dropPasteBusy=true;
  if(dropPasteBtn)dropPasteBtn.disabled=true;
  try{
   const nativeHost=(window.AndroidBridge&&typeof window.AndroidBridge.readClipboardImage==='function')
    ?window.AndroidBridge
    :(window.AndroidApp&&typeof window.AndroidApp.readClipboardImage==='function'?window.AndroidApp:null);
   if(nativeHost){
    let rawRes=null;
    try{rawRes=nativeHost.readClipboardImage();}catch(_){rawRes=null;}
    if(typeof rawRes==='string'&&rawRes){
     let res=null;
     try{res=JSON.parse(rawRes);}catch(_){res={ok:false,reason:'error'};}
     if(res&&res.ok&&res.base64){
      const bin=atob(String(res.base64).replace(/\s+/g,''));
      const bytes=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      const mime=String(res.mime||'image/png');
      const ext=mime.includes('webp')?'webp':((mime.includes('jpeg')||mime.includes('jpg'))?'jpg':(mime.includes('gif')?'gif':'png'));
      const file=new File([bytes],String(res.name||('clipboard.'+ext)),{type:mime});
      await handleDropperFile(file);
      return;
     }
     const reason=res?.reason||'error';
     if(reason==='empty'){
      dropStatus.textContent='클립보드가 비어 있어요. 이미지를 먼저 복사한 뒤 다시 눌러 주세요.';
      window.rdToast?.('클립보드가 비어 있어요','warn');
     }else if(reason==='no_image'){
      dropStatus.textContent='클립보드에 이미지가 없어요. 이미지를 먼저 복사한 뒤 다시 눌러 주세요.';
      window.rdToast?.('클립보드에 이미지가 없어요','warn');
     }else if(reason==='too_large'){
      dropStatus.textContent='이미지 크기가 너무 커요 (30MB 이하). [사진첩 · 파일에서 선택]을 이용해 주세요.';
      window.rdToast?.('이미지 크기가 너무 커요','warn');
     }else if(reason==='permission_denied'){
      dropStatus.textContent='클립보드 접근이 제한됐어요. 다시 시도하거나 [사진첩 · 파일에서 선택]을 이용해 주세요.';
      window.rdToast?.('클립보드 접근 제한','warn');
     }else{
      dropStatus.textContent='클립보드 이미지를 읽지 못했어요. 다시 시도하거나 [사진첩 · 파일에서 선택]을 이용해 주세요.';
      window.rdToast?.('붙여넣기 실패','warn');
     }
     return;
    }
   }
   if(!navigator.clipboard||typeof navigator.clipboard.read!=='function'){
    dropStatus.textContent='이 환경에서는 클립보드 직접 읽기를 지원하지 않아요. Ctrl+V(길게 눌러 붙여넣기)나 [사진첩 · 파일에서 선택]을 이용해 주세요.';
    window.rdToast?.('클립보드 버튼 미지원 환경이에요','warn');
    return;
   }
   const items=await navigator.clipboard.read();
   for(const item of items){
    const imgType=(item.types||[]).find(t=>t.startsWith('image/'));
    if(!imgType)continue;
    const blob=await item.getType(imgType);
    const ext=imgType.includes('png')?'png':imgType.includes('webp')?'webp':'jpg';
    const file=new File([blob],'clipboard.'+ext,{type:imgType});
    await handleDropperFile(file);
    return;
   }
   dropStatus.textContent='클립보드에 이미지가 없어요. 이미지를 먼저 복사한 뒤 다시 눌러 주세요.';
   window.rdToast?.('클립보드에 이미지가 없어요','warn');
  }catch(e){
   const denied=e?.name==='NotAllowedError'||e?.name==='SecurityError';
   dropStatus.textContent=denied
    ?'클립보드 접근 권한이 제한됐어요 (Android WebView·브라우저 설정). 화면을 길게 눌러 붙여넣거나 [사진첩 · 파일에서 선택]을 이용해 주세요.'
    :'클립보드 이미지를 읽지 못했어요: '+(e?.message||'권한 또는 브라우저 제한');
   window.rdToast?.(denied?'클립보드 권한이 필요해요':'붙여넣기 실패','warn');
  }finally{
   dropPasteBusy=false;
   if(dropPasteBtn)dropPasteBtn.disabled=false;
  }
 }
 document.addEventListener('paste',e=>{
  if(current!=='lab'||dropperSec.hidden)return;
  const t=e.target;
  if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  const cd=e.clipboardData;if(!cd)return;
  const imgItem=[...(cd.items||[])].find(it=>it.kind==='file'&&String(it.type||'').startsWith('image/'));
  const file=imgItem?.getAsFile()||[...(cd.files||[])].find(f=>String(f.type||'').startsWith('image/'));
  if(file){e.preventDefault();handleDropperFile(file);}
 });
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
      title:'',software:'NAI Builder',source:m.model||'',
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
      syncDropSaveParamUi(info.params);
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
 window.rdInspectSharedImage=(b64,mime,name)=>{
  try{
   if(!b64)return false;
   const clean=String(b64).replace(/^data:[^;]+;base64,/,'');
   const bin=atob(clean);
   const arr=new Uint8Array(bin.length);
   for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
   const type=(mime&&mime.startsWith('image/'))?mime:'image/png';
   const file=new File([arr],name||'shared_image.png',{type});
   window.rdClosePureFullscreen?.();
   window.rdNai?.closeFullscreen?.();
   go('lab');
   window.rdToast?.('공유받은 이미지를 분석하고 있어요','ok');
   setTimeout(()=>{handleDropperFile(file);},60);
   return true;
  }catch(_){
   window.rdToast?.('공유받은 이미지를 열지 못했어요','warn');
   return false;
  }
 };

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
  B.classList.contains('mb518-pure-fs-open')||B.classList.contains('rd-fs-open')||B.classList.contains('rd-gv-open')||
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
    wrap=ep(node('section',null,'flow-refine-wrap'));wrap.setAttribute('aria-label','세부 태그 보정');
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
     queueMicrotask(()=>{syncRefineMeta();paintStudioPromptPreview();markRefineDirty();window.rdToast?.('세부 태그만 초기화했어요','ok');});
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
    const refTitle=node('h2',null,'mb333-ref-title');refTitle.append(mb332Svg('refine',16),document.createTextNode(' 세부 태그'));
    refHeadLeft.append(refTitle,refCnt);
    const refReset=button('',resetRefinementsOnly);refReset.id='mb315-refine-reset';refReset.className='mb315-refine-reset';refReset.disabled=true;refReset.append(mb332Svg('reset',14),document.createTextNode('초기화'));
    const refClose=button('✕',()=>{window.rdCloseCanvasRefine?.();});refClose.className='mb332-qclose';refClose.setAttribute('aria-label','세부 태그 닫기');
    const refHeadRight=node('div',null,'mb332-qhead-btns');refHeadRight.append(refReset,refClose);
    refHead.append(refHeadLeft,refHeadRight);

    const preview=node('div',null,'mb313-preview-row');
    const previewTitle=node('div');
    previewTitle.append(node('strong',null,null,'프롬프트 미리보기'),node('small','mb313-prompt-preview'));
    const openPrompt=button('전체 보기',()=>{
     const prompt=window.rdNai?.previewCurrentPrompt?.();
     if(!hasPromptContent(prompt)){window.rdToast?.('먼저 장면을 선택해 주세요');return;}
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
      const legend=node('div',null,'mb315-hl-legend','노란 강조 = 세부 태그에서 추가된 태그');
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
     hotfixMeta.textContent=`체위: [${m.cnt}] ${m.poseLbl} (${m.poseId}) · 샷: ${m.shotLbl} (${m.shotId}) · 크기: ${m.sizeTxt} · 시드: ${m.seedVal} · 세부 태그: ${m.refTxt}`;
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
      `- 세부 태그: ${m.refTxt}`,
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
     const ensureSearchVisible=(inp)=>{
      if(!inp||!inp.isConnected)return;
      const hostBody=inp.closest('.mb332-qbody')||mb332Sheet;
      const headEl=mb332Sheet.querySelector('.mb332-qhead');
      const topLimit=(headEl?headEl.getBoundingClientRect().bottom:hostBody.getBoundingClientRect().top)+4;
      const r=inp.getBoundingClientRect();
      if(r.top<topLimit||r.bottom>hostBody.getBoundingClientRect().bottom){
       if(typeof inp.scrollIntoView==='function'){
        try{inp.scrollIntoView({block:'nearest',behavior:'auto'});}catch(_){}
       }
      }
     };
     mb332Sheet.addEventListener('pointerdown',e=>{
      const t=e.target;
      const inp=t?.closest?.('input[type=search],.mb510-search-inp,#mb336-qsearch,.mb336-qsearch');
      if(!inp)return;
      ensureSearchVisible(inp);
      requestAnimationFrame(()=>{
       if(inp.isConnected&&document.activeElement!==inp){
        try{inp.focus({preventScroll:true});}catch(_){try{inp.focus();}catch(__){}}
       }
      });
     },{passive:true});
     mb332Sheet.addEventListener('focusin',e=>{
      const inp=e.target?.closest?.('input[type=search],.mb510-search-inp,#mb336-qsearch,.mb336-qsearch');
      if(!inp)return;
      requestAnimationFrame(()=>ensureSearchVisible(inp));
     },{passive:true});
    }
    {
     let swX=0,swY=0,swT=0,swOk=false,swLock='',swDx=0,swArmed=false,swAnim=false;
     const SWIPE_SKIP='.mb551-subcat-bar,.mb550-recent-row,.mb332-qrecent,.mb530-cast-bar,.mb5207-cast-scroll,.mb5207-cast-add-pin,.mb513-char-active-bar,.mb5207-cart-sheet,.mb565-recent-rail,.mb540-target-bar,.mb572-tab-strip,.mb518-custom-box,.mb5209-dd-list,input,textarea,select,[contenteditable]';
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
       if(Math.abs(dx)>Math.abs(dy)*1.4){swLock='x';mb332Sheet.style.willChange='transform, opacity';mb332Sheet.style.transition='none';}
       else{swLock='y';swOk=false;return;}
      }
      if(swLock!=='x')return;
      if(e.cancelable)e.preventDefault();
      if(Math.abs(dy)>55&&Math.abs(dx)<Math.abs(dy)*1.4){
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
      const shouldCommit=canSwitch&&Math.abs(dy)<=55&&Math.abs(dx)>Math.abs(dy)*1.4&&(Math.abs(dx)>=thr||(Math.abs(dx)>=40&&vx>=0.45));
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
    const mb515TabScroll=new Map();
    const mb332Tools=[
     {id:'style',label:'화풍',detailKey:''},
     {id:'char',label:'캐릭터',detailKey:''},
     {id:'cloth',label:'의상·노출',detailKey:''},
     {id:'pose',label:'체위',detailKey:''},
     {id:'action',label:'동작',detailKey:''},
     {id:'expr',label:'표정·시선',detailKey:''},
     {id:'shot',label:'샷·구도',detailKey:''},
     {id:'fx',label:'효과',detailKey:''},
     {id:'env',label:'배경',detailKey:''},
     {id:'light',label:'조명·분위기',detailKey:''},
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
     const presetS={has:false,sub:presetCnt>0?(presetCnt+'개'):'저장'};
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
    function mb332RenderQuickSheet(opts={}){if(!opts?.keepCart){document.querySelectorAll('.mb5207-cart-ov:not([hidden])').forEach(ov=>{ov.hidden=true;ov.classList.remove('is-open','is-closing');});document.body.classList.remove('mb5207-cart-open');}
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
     const hasSlide=Boolean(opts.slideDir&&!reduced());
     if(actPillSync){
      const syncTabPill=()=>{
       if(!actPillSync.isConnected)return;
       if(typeof actPillSync.scrollIntoView==='function'){
        actPillSync.scrollIntoView({inline:'center',block:'nearest',behavior:reduced()?'auto':'smooth'});
       }else{
        const centered=Math.max(0,Math.round(actPillSync.offsetLeft-(tabStrip.clientWidth-actPillSync.offsetWidth)/2));
        tabStrip.scrollLeft=centered;
       }
      };
      if(hasSlide)setTimeout(syncTabPill,230);
      else requestAnimationFrame(syncTabPill);
     }


     const body=node('div',null,'mb332-qbody');
     if(hasSlide){
      const slideCls=opts.slideDir==='left'?'mb570-slide-l':'mb570-slide-r';
      body.style.willChange='transform, opacity';
      body.style.opacity='0.72';
      body.style.transform=opts.slideDir==='left'?'translate3d(24px,0,0)':'translate3d(-24px,0,0)';
      let cleaned=false;
      const cleanSlide=()=>{
       if(cleaned)return;cleaned=true;
       body.classList.remove(slideCls);
       body.style.willChange='';
       body.style.opacity='';
       body.style.transform='';
      };
      body.addEventListener('animationend',cleanSlide,{once:true});
      requestAnimationFrame(()=>{
       if(!body.isConnected){cleanSlide();return;}
       body.style.opacity='';
       body.style.transform='';
       body.classList.add(slideCls);
       setTimeout(cleanSlide,260);
      });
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
     const bindChipLongPress=(el,getInfo,{delay=380,pencil=false,enabled=()=>true,scrollHost=null}={})=>{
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
        try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(12);}catch(_){}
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
      const isStyleGrid=gid==='group-style';
      const HIDDEN_STYLES_KEY='mb_hidden_styles_v1';
      const loadHiddenStyles=()=>{
       try{
        const raw=JSON.parse(localStorage.getItem(HIDDEN_STYLES_KEY)||'[]');
        return new Set(Array.isArray(raw)?raw.filter(x=>typeof x==='string'&&x):[]);
       }catch(_){return new Set();}
      };
      const saveHiddenStyles=(set)=>{
       try{localStorage.setItem(HIDDEN_STYLES_KEY,JSON.stringify([...set]));}catch(_){}
      };
      const showStyleUndoToast=(styleId,styleLbl)=>{
       document.querySelectorAll('.mb52013-undo-toast').forEach(el=>el.remove());
       const toast=node('div',null,'mb52013-undo-toast');toast.setAttribute('data-rd-ephemeral','');
       toast.setAttribute('role','status');
       const msg=node('span',null,'mb52013-undo-msg',`'${styleLbl}' 화풍을 숨겼어요`);
       const undoBtn=button('되돌리기',()=>{
        const hs=loadHiddenStyles();
        hs.delete(styleId);
        saveHiddenStyles(hs);
        toast.remove();
        if(mb332ActiveTool==='style')mb332RenderQuickSheet({keepScroll:true});
       });
       undoBtn.className='mb52013-undo-btn';
       toast.append(msg,undoBtn);
       document.body.append(toast);
       setTimeout(()=>{if(toast.isConnected)toast.remove();},4500);
      };
      const DELETED_STYLES_KEY='mb_deleted_styles_v1';
      const loadDeletedStyles=()=>{
       try{
        const raw=JSON.parse(localStorage.getItem(DELETED_STYLES_KEY)||'[]');
        return new Set(Array.isArray(raw)?raw.filter(x=>typeof x==='string'&&x):[]);
       }catch(_){return new Set();}
      };
      const hiddenStyles=isStyleGrid?loadHiddenStyles():new Set();
      const deletedStyles=isStyleGrid?loadDeletedStyles():new Set();
      const visibleChips=isStyleGrid?chips.filter(src=>{
       const sid=src.dataset.artId||src.dataset.val||'';
       return !sid||(!hiddenStyles.has(sid)&&!deletedStyles.has(sid));
      }):chips;
      const g=node('div',null,'mb332-qgrid'+(isStyleGrid?' mb5209-style-grid':''));
      for(const src of visibleChips){
       const ko=src.querySelector('.ko')?.textContent?.trim();
       const lbl=(ko||src.textContent||'').trim().split('\n')[0].trim();
       if(!lbl)continue;
       const artId=isStyleGrid?(src.dataset.artId||src.dataset.val||''):'';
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
       if(isStyleGrid){
        if(artId)pill.dataset.artId=artId;
        pill.dataset.thumbMark=lbl.slice(0,2);
       }
       pill.append(node('span',null,'mb333-qpill-txt',lbl));
       const isOn=src.classList.contains('active');
       pill.className='mb332-qpill'+(isStyleGrid?' mb5209-style-card':'')+(isOn?' active':'');
       pill.setAttribute('aria-pressed',String(isOn));
       if((gid==='group-style'&&window.rdMb401Codex?.isStyleModified?.(artId))||(gid==='group-pose-preset'&&window.rdMb401Codex?.isPoseModified?.(src.dataset.val||'')))pill.classList.add('mb401-edited');
       bindChipLongPress(pill,()=>getChipPromptInfo(gid,src,lbl));
       if(isStyleGrid&&artId){
        const wrapItem=node('div',null,'mb52013-style-item');
        const hideBtn=button('×',(ev)=>{
         ev?.stopPropagation?.();
         ev?.preventDefault?.();
         if(batch()||busy())return;
         const hs=loadHiddenStyles();
         hs.add(artId);
         saveHiddenStyles(hs);
         if(src.classList.contains('active')||(typeof selectedArtId!=='undefined'&&selectedArtId===artId)){
          if(typeof selectedArtId!=='undefined'&&selectedArtId===artId){
           if(typeof pushUndo==='function')try{pushUndo();}catch(_){}
           selectedArtId='';
          }
          src.classList.remove('active');
          src.setAttribute('aria-pressed','false');
          try{if(typeof paintArtStyles==='function')paintArtStyles();if(typeof syncArtEditorFromSelection==='function')syncArtEditorFromSelection();if(typeof paintArtResult==='function')paintArtResult();if(typeof paintDotToggle==='function')paintDotToggle();if(typeof updateAllDynamicFilters==='function')updateAllDynamicFilters();window.generate?.();if(typeof mb332AfterSelect==='function')mb332AfterSelect();}catch(_){}
         }
         mb332RenderQuickSheet({keepScroll:true});
         showStyleUndoToast(artId,lbl);
        });
        hideBtn.className='mb52013-style-hide-btn';
        hideBtn.type='button';
        hideBtn.setAttribute('aria-label',lbl+' 숨기기');
        hideBtn.title='숨기기';
        wrapItem.append(pill,hideBtn);
        const stObj=(typeof readArtStyles==='function'?readArtStyles():[]).find(x=>x.id===artId);
        const gp=stObj?.genParams;
        if(gp&&typeof gp==='object'){
         const parts=[];
         const _opt=v=>(v===null||v===undefined||String(v).trim()==='')?NaN:Number(v);
         if(Number.isFinite(_opt(gp.steps))&&_opt(gp.steps)>=1)parts.push('S'+Math.round(_opt(gp.steps)));
         if(Number.isFinite(_opt(gp.cfg))&&_opt(gp.cfg)>=0)parts.push('C'+(Math.round(_opt(gp.cfg)*10)/10));
         if(!parts.length&&Number.isFinite(_opt(gp.rescale))&&_opt(gp.rescale)>=0)parts.push('R'+(Math.round(_opt(gp.rescale)*100)/100));
         if(parts.length){
          const pb=button(parts.join(' · '),(ev)=>{
           ev?.stopPropagation?.();
           ev?.preventDefault?.();
           const patch={};
           if(Number.isFinite(_opt(gp.steps))&&_opt(gp.steps)>=1&&_opt(gp.steps)<=50)patch.steps=Math.round(_opt(gp.steps));
           if(Number.isFinite(_opt(gp.cfg))&&_opt(gp.cfg)>=0&&_opt(gp.cfg)<=10)patch.scale=Math.round(_opt(gp.cfg)*10)/10;
           if(Number.isFinite(_opt(gp.rescale))&&_opt(gp.rescale)>=0&&_opt(gp.rescale)<=1)patch.rescale=Math.round(_opt(gp.rescale)*100)/100;
           const res=window.rdNai?.applyInspectParams?.(patch);
           if(patch.steps>28&&!res?.stepsLocked){
            window.rdToast?.('Opus 무료 한도(28스텝) 초과 설정(S'+patch.steps+')을 직접 적용했어요','warn');
           }else if(res?.applied?.length){
            window.rdToast?.(lbl+' 생성 설정 적용: '+res.applied.join(' · '),'ok');
           }else if(res?.skipped?.length){
            window.rdToast?.('잠긴 설정('+res.skipped.join(', ')+')은 유지했어요','warn');
           }
          });
          pb.type='button';
          pb.className='mb52024-style-param-badge'+(Number(gp.steps)>28?' is-over28':'');
          pb.title='탭하여 저장된 생성 설정 적용 (자동 덮어쓰기 안 함)';
          pb.setAttribute('aria-label',lbl+' 저장된 생성 설정 '+parts.join(' ')+' 적용');
          wrapItem.append(pb);
         }
        }
        g.append(wrapItem);
       }else{
        g.append(pill);
       }
      }
      body.append(g);
      if(isStyleGrid&&!visibleChips.length){
       body.append(node('p',null,'mb332-qempty','표시할 화풍이 없어요. 아래 버튼으로 숨긴 기본 화풍을 복원할 수 있어요.'));
      }
      if(isStyleGrid&&typeof cardThumbs?.paint==='function'){
       requestAnimationFrame(()=>{
        if(!g.isConnected)return;
        cardThumbs.paint(g).then(()=>{
         g.querySelectorAll('img.r25-cover').forEach(img=>{img.decoding='async';img.loading='lazy';});
        }).catch(()=>{});
       });
      }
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
       const inspBtn=button('인스펙터',()=>{
        mb332ActiveTool='';mb332RenderQuickSheet();
        window.rdOpenNaiInspector?.();
       });
       inspBtn.className='mb401-add-pill';
       acts.append(newStyleBtn,inspBtn);
       try{
        const hsRaw=(()=>{try{const a=JSON.parse(localStorage.getItem('mb_hidden_styles_v1')||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}})();
        const dsRaw=(()=>{try{const a=JSON.parse(localStorage.getItem('mb_deleted_styles_v1')||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}})();
        const hsSet=new Set(Array.isArray(hsRaw)?hsRaw.filter(x=>typeof x==='string'&&x):[]);
        const dsSet=new Set(Array.isArray(dsRaw)?dsRaw.filter(x=>typeof x==='string'&&x):[]);
        const restorableIds=[...hsSet].filter(id=>!dsSet.has(id));
        const saveSet=(k,s)=>{try{localStorage.setItem(k,JSON.stringify([...s]));}catch(_){}};
        const openHiddenStylesModal=(anchor)=>{
         const ui=mb313Dialog('숨긴 화풍 관리',anchor);
         if(!ui)return;
         ui.d.classList.add('mb52015-hidden-dlg');
         const listWrap=node('div',null,'mb52015-hidden-list');
         const topActs=node('div',null,'mb52015-hidden-top');
         const restoreAllBtn=button('전체 복원',()=>{
          const curH=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('mb_hidden_styles_v1')||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}})());
          const curD=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('mb_deleted_styles_v1')||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}})());
          for(const id of [...curH])if(!curD.has(id))curH.delete(id);
          saveSet('mb_hidden_styles_v1',curH);
          window.rdToast?.('숨긴 화풍을 모두 복원했어요');
          ui.d.close();
          mb332RenderQuickSheet({keepScroll:true});
         });
         restoreAllBtn.className='mb401-add-pill mb52015-restore-all-btn';
         topActs.append(restoreAllBtn);
         ui.content.append(topActs,listWrap);
         const paintList=()=>{
          listWrap.replaceChildren();
          const curH=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('mb_hidden_styles_v1')||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}})());
          const curD=new Set((()=>{try{const a=JSON.parse(localStorage.getItem('mb_deleted_styles_v1')||'[]');return Array.isArray(a)?a:[];}catch(_){return [];}})());
          const items=[...curH].filter(id=>!curD.has(id));
          restoreAllBtn.hidden=items.length===0;
          if(!items.length){
           listWrap.append(node('p',null,'mb332-qempty','복원할 수 있는 숨긴 화풍이 없어요.'));
           return;
          }
          const styleList=typeof readArtStyles==='function'?readArtStyles():[];
          for(const sid of items){
           const chipEl=[...document.querySelectorAll('#group-style .chip')].find(c=>(c.dataset.artId||c.dataset.val||'')===sid);
           const stObj=styleList.find(s=>s.id===sid);
           const defObj=(typeof DEFAULT_ART_STYLES!=='undefined')?DEFAULT_ART_STYLES.find(d=>d.id===sid):null;
           const sName=stObj?.name||chipEl?.querySelector('.ko')?.textContent?.trim()||chipEl?.textContent?.trim()||sid;
           const row=node('div',null,'mb52015-hidden-row');
           const meta=node('div',null,'mb52015-hidden-meta');
           meta.append(
            node('span',null,'mb52015-hidden-name',sName),
            node('span',null,'mb52015-hidden-badge',defObj?'기본':'사용자')
           );
           const btns=node('div',null,'mb52015-hidden-acts');
           const rBtn=button('복원',()=>{
            curH.delete(sid);
            saveSet('mb_hidden_styles_v1',curH);
            window.rdToast?.(`'${sName}' 화풍을 복원했어요`);
            paintList();
            mb332RenderQuickSheet({keepScroll:true});
           });
           rBtn.className='mb52015-hbtn mb52015-hbtn-restore';
           const dBtn=button('영구삭제',()=>{
            if(dBtn.dataset.armed!=='1'){
             dBtn.dataset.armed='1';
             dBtn.textContent='삭제 확인';
             dBtn.classList.add('is-armed');
             return;
            }
            curH.delete(sid);
            saveSet('mb_hidden_styles_v1',curH);
            if(defObj){
             curD.add(sid);
             saveSet('mb_deleted_styles_v1',curD);
            }else if(typeof readArtStyles==='function'){
             const nextArr=readArtStyles().filter(s=>s.id!==sid);
             if(typeof writeStorageWithUndo==='function'&&typeof ART_STYLES_KEY==='string'){
              writeStorageWithUndo(ART_STYLES_KEY,nextArr);
             }else{
              try{localStorage.setItem('nai_art_styles_v2',JSON.stringify(nextArr));}catch(_){}
             }
             if(typeof selectedArtId!=='undefined'&&selectedArtId===sid){
              if(typeof pushUndo==='function')try{pushUndo();}catch(_){}
              selectedArtId='';
             }
             try{if(typeof paintArtStyles==='function')paintArtStyles();if(typeof syncArtEditorFromSelection==='function')syncArtEditorFromSelection();if(typeof paintArtResult==='function')paintArtResult();if(typeof paintDotToggle==='function')paintDotToggle();if(typeof updateAllDynamicFilters==='function')updateAllDynamicFilters();}catch(_){}
            }
            if((chipEl&&chipEl.classList.contains('active'))||(typeof selectedArtId!=='undefined'&&selectedArtId===sid)){
             if(typeof selectedArtId!=='undefined'&&selectedArtId===sid){
              if(typeof pushUndo==='function')try{pushUndo();}catch(_){}
              selectedArtId='';
             }
             if(chipEl){chipEl.classList.remove('active');chipEl.setAttribute('aria-pressed','false');}
             try{if(typeof paintDotToggle==='function')paintDotToggle();if(typeof updateAllDynamicFilters==='function')updateAllDynamicFilters();}catch(_){}
            }
            try{window.generate?.();if(typeof mb332AfterSelect==='function')mb332AfterSelect();}catch(_){}
            window.rdToast?.(`'${sName}' 화풍을 영구 삭제했어요`);
            paintList();
            mb332RenderQuickSheet({keepScroll:true});
           });
           dBtn.className='mb52015-hbtn mb52015-hbtn-del';
           btns.append(rBtn,dBtn);
           row.append(meta,btns);
           listWrap.append(row);
          }
         };
         paintList();
         ui.show();
        };
        if(restorableIds.length>0){
         const restoreBtn=button('숨김 복원 ('+restorableIds.length+')',()=>openHiddenStylesModal(restoreBtn));
         restoreBtn.className='mb401-add-pill mb52013-restore-styles-btn';
         acts.append(restoreBtn);
        }
       }catch(_){}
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

      const castBar=node('div',null,'mb530-cast-bar mb5207-cast-shell');
      castBar.setAttribute('role','group');castBar.setAttribute('aria-label','등장인물 슬롯');
      const castScroll=node('div',null,'mb5207-cast-scroll');
      castBar.append(castScroll);
      const mkCastSvg=(paths,circles=[],sz=16)=>{
       const NS='http://www.w3.org/2000/svg';
       const s=document.createElementNS(NS,'svg');
       s.setAttribute('width',String(sz));s.setAttribute('height',String(sz));s.setAttribute('viewBox','0 0 24 24');
       s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','2.1');
       s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');
       s.setAttribute('aria-hidden','true');
       for(const [cx,cy,r] of circles){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',cx);c.setAttribute('cy',cy);c.setAttribute('r',r);s.append(c);}
       for(const d of paths){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);s.append(p);}
       return s;
      };
      const paintSlotBtn=(btnEl,sl,idx)=>{
       const disp=api401?.getCastSlotDisplay?.(sl,idx);
       const fullLbl=disp?disp.full:(api401?.getCastSlotLabel?.(sl,idx)||('캐릭'+(idx+1)));
       const shortLbl=disp?disp.short:(/^캐릭\d*$/.test(fullLbl)?String(idx+1):fullLbl);
       const txt=node('span',null,'mb5205-slot-lbl',shortLbl);
       btnEl.replaceChildren(mkCastSvg(['M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6'],[['12','8','4']],16),txt);
       btnEl.setAttribute('aria-label',fullLbl);
       btnEl.title=fullLbl;
      };
      const slotBtnMap=[];
      const refreshSlotLabels=()=>{
       const curSlots=api401?.getCastSlots?.()||slots;
       for(const item of slotBtnMap){
        const sl=curSlots[item.idx];
        if(sl)paintSlotBtn(item.btn,sl,item.idx);
       }
      };
      for(let i=0;i<slots.length;i++){
       const sl=slots[i];
       const sw=node('div',null,'mb530-cast-slot-wrap');
       const lbl=api401?.getCastSlotLabel?.(sl,i)||(i===0?'캐릭':'캐릭'+(i+1));
       const sb=button('',()=>{
        if(batch()||busy())return;
        api401?.setActiveCastIdx?.(i);
        mb332RenderQuickSheet({keepScroll:false});
       });
       sb.className='mb530-cast-slot mb5205-cast-slot-icon'+(i===activeIdx?' active':'');
       sb.setAttribute('aria-pressed',String(i===activeIdx));
       paintSlotBtn(sb,sl,i);
       slotBtnMap.push({idx:i,btn:sb});
       sw.append(sb);
       if(slots.length>1){
        const db=button('',()=>{
         if(batch()||busy())return;
         if(api401?.removeCastSlot?.(i)){mb332AfterSelect();mb332RenderQuickSheet({keepScroll:false});}
        });
        db.className='mb530-cast-del';
        db.append(mkCastSvg(['M18 6 6 18','M6 6l12 12'],[],12));
        db.setAttribute('aria-label',lbl+' 슬롯 삭제');
        sw.append(db);
       }
       castScroll.append(sw);
      }
      {
       let pDown=false,pStartX=0,pStartY=0,pStartScroll=0,pDragged=false,pMovedTime=0;
       const DRAG_PX=8;
       const markStart=(x,y)=>{pDown=true;pStartX=x;pStartY=y;pStartScroll=castScroll.scrollLeft;pDragged=false;};
       const markMove=(x,y)=>{
        if(!pDown)return;
        if(Math.abs(x-pStartX)>=DRAG_PX||Math.abs(y-pStartY)>=DRAG_PX||Math.abs(castScroll.scrollLeft-pStartScroll)>=2){
         pDragged=true;pMovedTime=Date.now();
        }
       };
       const markEnd=()=>{pDown=false;if(pDragged)pMovedTime=Date.now();};
       castScroll.addEventListener('pointerdown',e=>{e.stopPropagation();markStart(e.clientX,e.clientY);},{passive:true});
       castScroll.addEventListener('pointermove',e=>{e.stopPropagation();markMove(e.clientX,e.clientY);},{passive:true});
       castScroll.addEventListener('pointerup',e=>{e.stopPropagation();markEnd();},{passive:true});
       castScroll.addEventListener('pointercancel',e=>{e.stopPropagation();markEnd();},{passive:true});
       castScroll.addEventListener('touchstart',e=>{e.stopPropagation();if(e.touches.length===1)markStart(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
       castScroll.addEventListener('touchmove',e=>{e.stopPropagation();if(e.touches.length===1)markMove(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
       castScroll.addEventListener('touchend',e=>{e.stopPropagation();markEnd();},{passive:true});
       castScroll.addEventListener('scroll',()=>{window._mb5208CastScrollLeft=castScroll.scrollLeft;if(pDown&&Math.abs(castScroll.scrollLeft-pStartScroll)>=2){pDragged=true;pMovedTime=Date.now();}},{passive:true});
       castScroll.addEventListener('click',e=>{
        if(pDragged||(Date.now()-pMovedTime<260&&pMovedTime>0)){
         e.preventDefault();e.stopPropagation();
         pDragged=false;
        }
       },true);
      }
      body.append(castBar);
      if(typeof window._mb5208CastScrollLeft==='number'&&window._mb5208CastScrollLeft>0){
       const restoreSL=window._mb5208CastScrollLeft;
       requestAnimationFrame(()=>{if(castScroll.isConnected)castScroll.scrollLeft=restoreSL;});
      }
      // v5.20.9: removed body touch slot-swipe to stop unintended swipe inside character tab
      {
       const castAddPin=node('div',null,'mb5207-cast-add-pin mb52025-cast-pin');
       if(slots.length<6){
        const addF=button('',()=>{
         if(batch()||busy())return;
         if(api401?.addCastSlot?.('female')){mb332AfterSelect();mb332RenderQuickSheet({keepScroll:false});}
        });
        addF.className='mb530-cast-add mb513-cast-add-inline mb5205-cast-add-icon';
        addF.setAttribute('aria-label','캐릭 슬롯 추가');addF.title='캐릭 추가';
        addF.append(mkCastSvg(['M2 20c0-3.3 3.1-6 7-6s7 2.7 7 6','M19 8v6','M16 11h6'],[['9','8','4']],18));
        const addP=button('',()=>{
         if(batch()||busy())return;
         if(api401?.addCastSlot?.('partner')){mb332AfterSelect();mb332RenderQuickSheet({keepScroll:false});}
        });
        addP.className='mb530-cast-add mb513-cast-add-inline mb5205-cast-add-icon';
        addP.setAttribute('aria-label','자유 슬롯 추가');addP.title='자유 슬롯 추가';
        addP.append(mkCastSvg(['M2 20c0-3.3 3.1-6 7-6 1.2 0 2.3.2 3.3.7','M15 21l-1.5.5.5-1.5 5.2-5.2a1.4 1.4 0 0 1 2 2Z'],[['9','8','4']],18));
        castAddPin.append(addF,addP);
       }
       const coordBtn=button('',()=>window.rdOpenCoordPadModal?.(coordBtn));
       const customCoordCnt=Object.keys(window.rdNai?.getCustomCoords?.()||{}).length;
       coordBtn.className='mb52025-coord-btn'+(customCoordCnt?' has-custom':'');
       coordBtn.setAttribute('aria-label',customCoordCnt?('캐릭터 2D 좌표 패드 열기 (커스텀 '+customCoordCnt+'명)'):'캐릭터 2D 좌표 패드 열기');
       coordBtn.title='캐릭터 2D 좌표 패드';
       coordBtn.append(mkCoordIconSvg(14),node('span',null,'mb52025-coord-lbl',customCoordCnt?'좌표*':'좌표'));
       castAddPin.append(coordBtn);
       castBar.append(castAddPin);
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
          queueMicrotask(()=>{mb332AfterSelect();refreshSlotLabels();syncActiveBar();syncSkinBar();paintCharGrid();});
         });
         clr.className='mb513-char-mini-btn is-clear';
         acts.append(clr);
        }
        activeBar.append(acts);
       };
       syncActiveBar();
       body.append(activeBar);
       const skinBar=ep(node('div',null,'mb5213-char-skin-bar'));
       skinBar.setAttribute('role','group');
       skinBar.setAttribute('aria-label','공식 코스튬 선택');
       const syncSkinBar=()=>{
        skinBar.replaceChildren();
        const cid=activeSlot.charId||'';
        const ch=cid?catalog[cid]:null;
        const skinEntries=ch?.skins?Object.entries(ch.skins):[];
        if(skinEntries.length<=1){skinBar.hidden=true;return;}
        skinBar.hidden=false;
        const curSkin=(typeof getActiveSingle==='function'?getActiveSingle('group-skin'):'')||'default';
        const lbl=node('span',null,'mb5213-skin-lbl','코스튬');
        const row=node('div',null,'mb5213-skin-row');
        for(const [skKey,skObj] of skinEntries){
         const rawName=String(skObj?.name||skKey).replace(/^공식\s*/,'');
         let shortName=rawName.replace(/\s*\([^)]*\)\s*$/,'').trim();
         if(/^기본\s+[A-Za-z]/.test(shortName))shortName='기본';
         const isAct=curSkin===skKey||(skKey==='default'&&!curSkin);
         const b=button(shortName||rawName,()=>{
          if(batch()||busy())return;
          const hiddenChip=document.querySelector('#group-skin .chip[data-val="'+skKey+'"]');
          if(hiddenChip)hiddenChip.click();
          else if(typeof setSingle==='function')setSingle('group-skin',skKey);
          queueMicrotask(()=>{mb332AfterSelect();syncSkinBar();});
         });
         b.className='mb5213-skin-chip'+(isAct?' active':'');
         b.title=rawName;
         b.setAttribute('aria-pressed',isAct?'true':'false');
         row.append(b);
        }
        skinBar.append(lbl,row);
       };
       syncSkinBar();
       body.append(skinBar);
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
       const directTagBtn=button('＋',()=>{
        if(batch()||busy())return;
        const raw=searchInput.value.trim();
        if(!raw){searchInput.focus();window.rdToast?.('담을 캐릭터 태그를 입력해 주세요','warn');return;}
        const tags=raw.split(',').map(s=>s.trim()).filter(Boolean);
        const idx=api401?.getActiveCastIdx?.()??0;
        let added=0;
        for(const t of tags){if(api401?.toggleCastSlotTag?.(idx,t)!==undefined)added++;}
        searchInput.value='';mb332CharQuery='';
        mb332AfterSelect();paintCharGrid();
        window.rdToast?.((added?tags.join(', ')+' 태그를 담았어요':'태그를 반영했어요'),'ok');
       });
       directTagBtn.id='mb52110-char-direct-btn';
       directTagBtn.className='mb5205-direct-icon';
       directTagBtn.setAttribute('aria-label','입력한 태그 직접 담기');
       directTagBtn.title='직접 담기';
       const newCharBtn=button('',()=>{
        if(batch()||busy())return;
        const orig=$('rd-char-add');
        if(orig){orig.click();return;}
        if(typeof window.startNewCharacter==='function')window.startNewCharacter();
       });
       newCharBtn.id='mb52110-char-new-btn';
       newCharBtn.className='mb518-cadd-btn mb518-cadd-icon mb5205-direct-icon';
       newCharBtn.setAttribute('aria-label','새 캐릭터 등록');
       newCharBtn.title='새 캐릭터 등록';
       {const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','18');svg.setAttribute('height','18');
        svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.85');
        svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
        for(const d of ['M12 10v6M9 13h6','M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z']){
         const p=document.createElementNS(NS,'path');p.setAttribute('d',d);svg.append(p);
        }
        newCharBtn.append(svg);}
       searchWrap.append(searchInput,directTagBtn,newCharBtn);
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
          syncSkinBar();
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
         const isExpanded=(charSecLimits.get(gm)||0)>CHAR_VSEC_INIT;
         const needMore=!isExpanded&&items.length>CHAR_VSEC_INIT;
         const visibleItems=isExpanded?items:(needMore?items.slice(0,CHAR_VSEC_INIT-1):items);
         const sec=node('div',null,'mb513-vsec');
         sec.dataset.game=gm;
         const hd=node('div',null,'mb513-vsec-hd');
         const stitle=node('div',null,'mb513-vsec-title');
         stitle.append(node('span',null,'mb513-vsec-dot'),node('span',null,null,sLabel),node('span',null,'mb513-vsec-cnt',items.length+'명'));
         hd.append(stitle);
         const g=node('div',null,'mb332-qgrid wave-char-grid'+(isExpanded?' mb5209-vsec-anim':''));
         for(const src of visibleItems){
          const row=node('div',null,'mb344-char');
          row.append(makeCharPill(src));g.append(row);
         }
         if(needMore){
          const rem=items.length-(CHAR_VSEC_INIT-1);
          const expBtn=button('더 보기 +'+rem,()=>{charSecLimits.set(gm,items.length);paintCharGrid();});
          expBtn.className='mb513-vsec-more mb5209-grid-toggle';
          expBtn.setAttribute('aria-expanded','false');
          g.append(expBtn);
         }else if(isExpanded&&items.length>CHAR_VSEC_INIT){
          const foldBtn=button('접기',()=>{charSecLimits.delete(gm);paintCharGrid();});
          foldBtn.className='mb513-vsec-fold mb5209-grid-toggle';
          foldBtn.setAttribute('aria-expanded','true');
          g.append(foldBtn);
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
      mb590PendingSubTab='';
      api401?.renderUnifiedTabSearch?.(body,'cloth_all',{
       scrollContainer:body,
       restoreScroll:keepScroll,
       onChange:saved=>{
        mb332AfterSelect();
        if(saved)mb332RenderQuickSheet({keepScroll:false});
       }
      });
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
     if(['char','cloth','pose','action','expr','shot','env','light','fx','uc'].includes(mb332ActiveTool)){
      window.rdMb401Codex?.mountCustomTabBar?.(body,mb332ActiveTool,()=>{
       mb332AfterSelect();
       mb332RenderQuickSheet({keepScroll:true});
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
     const mountSeedInHistBar=()=>{
      const hold=$('mb3372-hold-cmp');
      const acts=hold?.parentNode||$('mb315-hist-bar')?.querySelector('.mb315-hist-acts');
      if(!acts)return;
      let chip=$('mb5156-main-seed-chip');
      if(!chip){
       chip=button('',()=>{
        const api=window.rdNai;
        if(!api?.setUnifiedSeedLock)return;
        const locked=Boolean(api.getRefineSeedLock?.());
        const res=api.setUnifiedSeedLock(!locked);
        if(res?.error){window.rdToast?.(res.error,'warn');}
        else{window.rdToast?.(res?.locked?('시드 '+res.seed+' 고정됨'):'시드 고정 해제됨','ok');}
        window.rdFlowSyncStudioBadges?.();
       });
       chip.id='mb5156-main-seed-chip';
       chip.className='mb5156-main-seed-chip';
       const initLocked=Boolean(window.rdNai?.getRefineSeedLock?.()||$('rd-nai-seedlock')?.getAttribute('aria-pressed')==='true');
       chip.textContent=initLocked?'🔒':'🔓';
       chip.title='시드 고정 토글';
       chip.setAttribute('aria-label',initLocked?'시드 고정 해제':'현재 시드 고정');
       chip.classList.toggle('is-locked',initLocked);
       chip.setAttribute('aria-pressed',initLocked?'true':'false');
      }
      if(hold&&hold.parentNode===acts){
       if(chip.nextSibling!==hold)acts.insertBefore(chip,hold);
      }else if(chip.parentNode!==acts){
       acts.prepend(chip);
      }
      let cChip=$('mb52028-main-coord-chip');
      if(!cChip){
       cChip=button('',()=>window.rdOpenCoordPadModal?.(cChip));
       cChip.id='mb52028-main-coord-chip';
       cChip.className='mb52028-main-coord-chip';
       cChip.title='캐릭터 2D 좌표 패드';
       cChip.setAttribute('aria-label','캐릭터 2D 좌표 패드 열기');
      }
      if(cChip.parentNode!==acts){
       if(chip.parentNode===acts)acts.insertBefore(cChip,chip);
       else acts.prepend(cChip);
      }
      syncCoordBadges();
     };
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
     const stageAuto=$('mb52112-stage-autores');
     if(stageAuto&&info){
      const on=Boolean(info.auto);
      stageAuto.setAttribute('aria-pressed',String(on));
      stageAuto.dataset.auto=String(on);
      stageAuto.textContent=(on?('자동 · '+info.label):('수동 · '+info.label))+' ▾';
      stageAuto.title=on?('자동 해상도 ('+info.size+') · 탭해서 변경'):('수동 해상도 ('+info.size+') · 탭해서 변경');
      const popEl=$('mb52112-stage-autores-pop');
      if(popEl){
       const curSz=String(info.size||'').toLowerCase();
       for(const opt of popEl.querySelectorAll('.mb52112-pop-opt')){
        const isAct=opt.dataset.mode==='auto'?on:(!on&&String(opt.dataset.size||'').toLowerCase()===curSz);
        opt.setAttribute('aria-checked',String(isAct));
       }
      }
     }
     const lockedNow=Boolean(window.rdNai?.getRefineSeedLock?.()||$('rd-nai-seedlock')?.getAttribute('aria-pressed')==='true');
     const lockedSeedVal=String(window.rdNai?.getLockedSeed?.()||$('rd-nai-seed')?.value||'').trim();
     if(sdB){
      sdB.hidden=!lockedNow;sdB.style.display=lockedNow?'':'none';
     }
     window.rdMountSeedInHistBar?.();
     const mainSeedChip=$('mb5156-main-seed-chip');
     if(mainSeedChip){
      mainSeedChip.setAttribute('aria-pressed',String(lockedNow));
      mainSeedChip.classList.toggle('is-locked',lockedNow);
      mainSeedChip.textContent=lockedNow?'🔒':'🔓';
      mainSeedChip.title=lockedNow&&lockedSeedVal?('고정 시드: '+lockedSeedVal):'시드 고정 토글';
      mainSeedChip.setAttribute('aria-label',lockedNow?('시드 고정 해제 ('+lockedSeedVal+')'):'현재 시드 고정');
     }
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
function back(){window.rdNai?.stopHoldCompare?.();if(batch())return true;const cartOv=document.querySelector('.mb5207-cart-ov:not([hidden])');if(cartOv){window._mb5207CloseCartSheet?.();if(!cartOv.hidden){cartOv.hidden=true;cartOv.classList.remove('is-open','is-closing');document.body.classList.remove('mb5207-cart-open');}return true}const gvMore=document.getElementById('rd-gv-more-sheet');if(gvMore&&!gvMore.hidden){gvMore.hidden=true;return true}const gvReuse=document.getElementById('rd-gv-reuse-pop');if(gvReuse&&!gvReuse.hidden){gvReuse.hidden=true;return true}const fsTrue=document.querySelector('#rd-fs-viewer.is-true-fs');if(fsTrue){fsTrue._rdExitTrueFs?.(false);return true}const galSelEl=document.querySelector('#rd-gal.selecting');if(galSelEl){galSelEl.querySelector('#rd-gal-selcancel')?.click();return true}if(window.rdV28CancelDialog?.())return true;const albNameDlg=document.querySelector("dialog#mb518-album-name-dlg[open]");if(albNameDlg){albNameDlg.close();return true}const albDlg=document.querySelector("dialog#mb518-album-dlg[open]");if(albDlg){albDlg.close();return true}const rolePop=$('mb518-role-pop');if(rolePop){rolePop._closePop?.();rolePop.remove();return true}const tagDlg=document.querySelector("dialog#mb513-tag-ed-dlg[open]");if(tagDlg){tagDlg.close();return true}const movePop=$('mb513-move-pop');if(movePop){movePop._closeMove?.();movePop.remove();return true}const wtPop=$('mb570-wt-snap');if(wtPop){wtPop._closeSnap?.();wtPop.remove();return true}const mbDlg=document.querySelector("dialog.mb313-picker[open]");if(mbDlg){if(!mbDlg.matches('.mb390-zip[aria-busy]'))mbDlg.close();return true}const picker=document.querySelector("dialog.d3-picker[open]");if(picker){picker.close();return true}const toolDlg=document.querySelector("dialog.mb570-tool-dlg[open]");if(toolDlg){toolDlg.close();return true}if(window.rdClosePureFullscreen?.())return true;if(window.rdNai?.closeFullscreen?.())return true;if(B.classList.contains('rd-gv-open')){$('rd-gal-viewer')?.querySelector('[data-gv-close]')?.click();return true}if(window.rdV27ClosePip?.())return true;if(window.rdSheet?.isOpen?.()){window.rdSheet.close();return true}if(B.classList.contains('rd-menu-open')){window.rdV27Menu?.(false);return true}if(window.rdCloseCanvasQuickSheet?.())return true;if(window.rdFlowCloseRefineDrawer?.())return true;if(window.rdCloseCanvasRefine?.())return true;if(window.rdMb401Codex?.collapseActiveTray?.())return true;if(B.classList.contains('rd-cb-open')){B.classList.remove('rd-cb-open');return true}if(detail){if(detail.returnResult){const ret=detail.returnResult;closeDetail(false,false);ret();return true}if(detail.returnLab||detail.returnIndex){closeDetail(true);return true}if(detail.key==='style'){closeDetail(false,false);setSpace('home');return true}if(detail.key==='char'){jumpDetail('style');return true}if(detail.key==='pose'){jumpDetail('char');return true}if(detail.key==='shot'){jumpDetail('pose');return true}finishDetail();return true}if(current==='builder'&&atelier?.collapse())return true;if(current==='builder'&&B.dataset.rdStep==='step-4'){openDetail(lastCoreTab,false);return true}if(current==='builder'&&!atelier&&B.dataset.rdStep!=='step-1'){window.jumpToStep('step-1');return true}if(current==='studio'){setSpace('home');return true}if(current==='gallery'){window.rdV30BackFromGallery?.();return true}if(current==='lab'){const tgt=(labReturnSpace&&labReturnSpace!=='lab')?labReturnSpace:'home';labReturnSpace='home';go(tgt);return true}if(current!=='home'){setSpace('home');return true}return false}
function wrapSave(){const old=window.downloadSelfHTML;window.downloadSelfHTML=function(){if(busy()){window.rdToast?.('생성 작업이 끝난 뒤 HTML을 저장해 주세요','warn');return}const reopen=detail?.key||null,returnLab=detail?.returnLab,returnIndex=detail?.returnIndex;$('mb518-role-pop')?._closePop?.();$('mb518-role-pop')?.remove();document.querySelectorAll('dialog#mb518-album-name-dlg[open],dialog#mb518-album-dlg[open]').forEach(d=>d.close());$('mb513-move-pop')?._closeMove?.();$('mb570-wt-snap')?._closeSnap?.();document.querySelectorAll('dialog#mb513-tag-ed-dlg[open]').forEach(d=>d.close());document.querySelectorAll('dialog.mb313-picker[open]').forEach(d=>{d.close();d._mb313Cleanup?.();});document.querySelectorAll('dialog.mb570-tool-dlg[open]').forEach(d=>d.close());document.querySelectorAll('.mb5207-cart-ov').forEach(ov=>{ov.hidden=true;ov.classList.remove('is-open','is-closing');});document.body.classList.remove('mb5207-cart-open','mb52016-uc-mode');window.rdClosePureFullscreen?.();window.rdCloseCanvasQuickSheet?.();window.rdFlowCloseRefineDrawer?.();window.rdCloseCanvasRefine?.();window.rdMb401Codex?.collapseActiveTray?.();if(detail)closeDetail(false,false);if(previewExit){previewExit.cancel();previewExit=null;syncPreviewPanel()}saveDraft();storePos();const prior=current,studioTab=B.dataset.studioTab;const pane=$('rd-v30-pane'),nav=$('rd-v30-nav'),fourth=$('rd-v30-step4');const places=[pane,nav,fourth,$('rd-v30-lab-link')].filter(Boolean).map(n=>({n,p:n.parentNode,next:n.nextSibling}));saving=true;window.rdV28CancelDialog?.();window.rdSheet?.close(true);try{B.classList.remove('rd302','rd302-detail-open');for(const n of sourceNodes)n.removeAttribute('data-rd302-source');for(const row of rangeRows){row.input.removeAttribute('tabindex');row.input.removeAttribute('aria-hidden')}restoreNodes();for(const a of places)a.n.remove();B.classList.remove('rd-v30','rd-v30-preview-hidden');delete B.dataset.rdWorkspace;delete B.dataset.studioTab;[$('rd-main'),$('rd-right'),$('step-nav')].forEach(n=>hide(n,false));return old.apply(this,arguments)}finally{for(const a of places)a.p.insertBefore(a.n,a.next?.parentNode===a.p?a.next:null);remount();B.classList.add('rd-v30');saving=false;current='';setSpace(prior,true);if(prior==='studio'&&studioTab)window.rdOpenDesignTab?.(studioTab);B.classList.add('rd302');for(const n of sourceNodes)setSource(n);for(const row of rangeRows){row.input.tabIndex=-1;row.input.setAttribute('aria-hidden','true')}if(reopen&&openDetail(reopen,false)){Object.assign(detail,{returnLab,returnIndex})}refreshHome()}}}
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
 /* v5.16.0: pruned 110 SVG keys 100% superseded by silhouettes-v311.js (-111KB) */
 const optionPictures={"lens":{"none":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"14","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","d":"M22 34 42 14"}]]],"fish-eye lens":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"15","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["ellipse",{"cx":"32","cy":"24","rx":"7","ry":"15","fill":"none","stroke":"currentColor","stroke-width":"1.8"}],["ellipse",{"cx":"32","cy":"24","rx":"15","ry":"7","fill":"none","stroke":"currentColor","stroke-width":"1.8"}]]],"wide angle":["0 0 64 48",[["rect",{"x":"10","y":"12","width":"44","height":"24","rx":"4","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","d":"M16 18l5 6-5 6M48 18l-5 6 5 6"}]]],"dutch angle":["0 0 64 48",[["g",{"transform":"rotate(-14 32 24)"},[["rect",{"x":"14","y":"12","width":"36","height":"24","rx":"3","fill":"none","stroke":"currentColor","stroke-width":"2.4"}],["circle",{"cx":"32","cy":"24","r":"5","fill":"currentColor"}]]]]],"depth of field, blurry background":["0 0 64 48",[["circle",{"cx":"26","cy":"24","r":"9","fill":"currentColor"}],["circle",{"cx":"44","cy":"16","r":"5","fill":"currentColor","opacity":".4"}],["circle",{"cx":"46","cy":"31","r":"6","fill":"currentColor","opacity":".25"}]]]},"gaze":{"looking at viewer":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","d":"M12 24s8-10 20-10 20 10 20 10-8 10-20 10-20-10-20-10Z"}],["circle",{"cx":"32","cy":"24","r":"5","fill":"currentColor"}]]],"looking away":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","d":"M12 24s8-10 20-10 20 10 20 10-8 10-20 10-20-10-20-10Z"}],["circle",{"cx":"41","cy":"24","r":"4.5","fill":"currentColor"}]]],"looking at another":["0 0 64 48",[["path",{"d":"M8 24 Q20 14 32 24 Q20 34 8 24 Z","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linejoin":"round"}],["circle",{"cx":"24","cy":"24","r":"3.6","fill":"currentColor"}],["path",{"d":"M35 24 H42 M39 21 L42 24 L39 27","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","opacity":".7"}],["circle",{"cx":"51","cy":"18","r":"4.5","fill":"currentColor","opacity":".45"}],["path",{"d":"M44 35 C45 28 48 26 51 26 C54 26 57 28 58 35 Z","fill":"currentColor","opacity":".45"}]]],"looking up":["0 0 64 48",[["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.4","d":"M12 27s8-10 20-10 20 10 20 10-8 10-20 10-20-10-20-10Z"}],["circle",{"cx":"32","cy":"23","r":"4.5","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","d":"M32 7v6m-3-3 3-3 3 3"}]]],"looking back":["0 0 64 48",[["circle",{"cx":"28","cy":"17","r":"6.5","fill":"currentColor"}],["path",{"d":"M16 39 C18 29 22 26 28 26 C34 26 38 29 40 39 Z","fill":"currentColor","opacity":".48"}],["path",{"d":"M39 14 C50 16 51 27 40 29 M44 25 L40 29 L44 33","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","stroke-linejoin":"round"}]]]},"cloth-state":{"default_clothed":["0 0 64 48",[["path",{"fill":"currentColor","d":"M22 10 14 14 10 24l6 3 4-7v20h24V20l4 7 6-3-4-10-8-4-4 4h-12l-4-4Z"}],["path",{"fill":"none","stroke":"#171126","stroke-width":"1.8","d":"M32 14v26"}]]],"open jacket":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 10l8-2 4 30h-10Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M48 10l-8-2-4 30h10Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M28 24h8","opacity":".45"}]]]]],"open clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 10h11l-3 28H18Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M46 10H35l3 28h8Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M29 18l3 4 3-4"}]]]]],"disheveled clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M17 13l14-4 16 5-3 24-26-2Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M23 20l8 5M39 17l-5 8M25 31l12-3"}]]]]],"torn clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M17 11h30v26H17Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M25 11l4 7-5 6 6 6-3 7","stroke-width":"2.3"}]]]]],"scarf pull":["0 0 64 48",[["path",{"fill":"currentColor","d":"M18 14c0-3 6-5 14-5s14 2 14 5v7c0 3-6 5-14 5s-14-2-14-5v-7Zm22 10h7v16l-7-4V24Z"}]]],"nude":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4.5"}],["path",{"d":"M26 19c-2 6-2 12-1 19h14c1-7 1-13-1-19"}],["path",{"d":"M26 19h12","stroke-dasharray":"2 3","opacity":".4"}]]]]],"topless":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10v13M42 10v13","stroke-dasharray":"2 3","opacity":".4"}],["path",{"d":"M20 26h24l2 14H18Z","fill":"currentColor","fill-opacity":".22"}]]]]],"bottomless":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11l6-2h16l6 2-3 14H21Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M22 29v10M42 29v10","stroke-dasharray":"2 3","opacity":".4"}]]]]],"shirt lift":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 10h28l-2 11c-6 3-18 3-24 0Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 34V24M27 28l5-5 5 5"}]]]]],"tube top pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"18","y":"20","width":"28","height":"12","rx":"3","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 10v8M28 15l4 4 4-4"}]]]]],"jacket pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 11l10-2 2 29H17Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M48 11l-10-2-2 29h11Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M20 24h-7M15 21l-3 3 3 3M44 24h7M49 21l3 3-3 3"}]]]]],"off shoulder":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M14 20c5-4 31-4 36 0l-4 18H18Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M20 12c3 2 5 4 5 6M44 12c-3 2-5 4-5 6","opacity":".5"}]]]]],"detached sleeves":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"22","y":"13","width":"20","height":"24","rx":"4","opacity":".4"}],["path",{"d":"M12 20l6-2-2 18-6 2Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M52 20l-6-2 2 18 6 2Z","fill":"currentColor","fill-opacity":".22"}]]]]],"skirt lift":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 12h24l6 20c-8-4-28-4-36 0Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 40V30M27 34l5-5 5 5"}]]]]],"dress lift":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 9h16l2 10 8 15c-10-4-26-4-36 0l8-15Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M32 41V32M28 35l4-4 4 4"}]]]]],"dress aside":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 9h20l4 29H32l-4-14-10 14Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M22 28h10M29 25l3 3-3 3"}]]]]],"shorts aside":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 13h28l2 18H36l-4-6-4 6H16Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M26 24h12M35 21l3 3-3 3"}]]]]],"pants pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 20h24l2 18H35l-3-9-3 9H18Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M32 9v8M28 14l4 4 4-4"}]]]]],"panties aside":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 15h32l-10 18-10 0Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M30 24h14M40 20l4 4-4 4"}]]]]],"no panties":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 15h28l-14 19Z","stroke-dasharray":"3 3","opacity":".5"}],["path",{"d":"M20 34L44 12","stroke-width":"2.2"}]]]]],"swimsuit pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M21 10l4 12-5 14h24l-5-14 4-12","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M28 28h12M37 25l3 3-3 3"}]]]]],"thighhighs pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10h8v28h-8Z","opacity":".4"}],["path",{"d":"M35 18h8v20h-8Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M39 9v7M36 13l3 3 3-3"}]]]]],"clothes pull":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 12h28v24H18Z","opacity":".35"}],["path",{"d":"M26 24h16M38 20l4 4-4 4"}]]]]],"taut clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10c4 5 4 9 0 14 4 5 4 9 0 14h20c-4-5-4-9 0-14-4-5-4-9 0-14Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M14 24h5M45 24h5"}]]]]]},"outfit-addon":{"choker":["0 0 64 48",[["path",{"fill":"currentColor","d":"M16 18c0-3 7-5 16-5s16 2 16 5v6c0 3-7 5-16 5s-16-2-16-5v-6Z"}],["circle",{"cx":"32","cy":"31","r":"4","fill":"none","stroke":"currentColor","stroke-width":"2.4"}]]],"glasses":["0 0 64 48",[["rect",{"x":"10","y":"17","width":"18","height":"13","rx":"4","fill":"none","stroke":"currentColor","stroke-width":"2.6"}],["rect",{"x":"36","y":"17","width":"18","height":"13","rx":"4","fill":"none","stroke":"currentColor","stroke-width":"2.6"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","d":"M28 23h8"}]]],"sunglasses":["0 0 64 48",[["rect",{"x":"10","y":"17","width":"18","height":"13","rx":"4","fill":"currentColor"}],["rect",{"x":"36","y":"17","width":"18","height":"13","rx":"4","fill":"currentColor"}],["path",{"fill":"none","stroke":"currentColor","stroke-width":"2.6","d":"M28 22h8"}]]],"wet_sheer":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 12h24l2 26H18Z","stroke-dasharray":"3 2.5","opacity":".6"}],["path",{"d":"M26 16c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6ZM38 22c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z","fill":"currentColor","fill-opacity":".28"}]]]]],"see_through":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"16","y":"10","width":"32","height":"28","rx":"6","stroke-dasharray":"3 3"}],["circle",{"cx":"32","cy":"24","r":"7","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M22 24c3-5 17-5 20 0-3 5-17 5-20 0Z"}]]]]],"torn_pantyhose":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 9h8l-2 30h-8Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M34 9h8l2 30h-8Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M24 20l4 4-3 4 4 3M36 16l4 4-3 5"}]]]]],"garter_belt":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11h28v5H18Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M24 16v14M40 16v14"}],["rect",{"x":"19","y":"30","width":"10","height":"9","rx":"2","fill":"currentColor","fill-opacity":".16"}],["rect",{"x":"35","y":"30","width":"10","height":"9","rx":"2","fill":"currentColor","fill-opacity":".16"}]]]]],"thigh_strap":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M23 9c-1 10-1 20 0 30M41 9c1 10 1 20 0 30","opacity":".45"}],["rect",{"x":"20","y":"20","width":"24","height":"7","rx":"2","fill":"currentColor","fill-opacity":".24"}],["circle",{"cx":"32","cy":"23.5","r":"2"}]]]]]},"distance":{"와이드 샷":["0 0 80 70",[["svg",{"x":"8","y":"6","width":"64","height":"58","viewBox":"-20 -16 120 108","preserveAspectRatio":"xMidYMid slice"},[["circle",{"cx":"40","cy":"11","r":"9","fill":"currentColor"}],["path",{"d":"M34 23 H46 L53 47 H27Z","fill":"currentColor"}],["path",{"d":"M32 27 L22 47 M48 27 L58 47 M34 46 L32 70 M46 46 L48 70","fill":"none","stroke":"currentColor","stroke-width":"7","stroke-linecap":"round"}]]],["path",{"d":"M17 6 H8 V15 M63 6 H72 V15 M72 55 V64 H63 M17 64 H8 V55","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round","stroke-linejoin":"round"}]]]},"light":{"bright lighting":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"9","fill":"currentColor"}],["path",{"d":"M32 7 V11 M32 37 V41 M15 24 H19 M45 24 H49 M20 12 L23 15 M41 33 L44 36 M44 12 L41 15 M23 33 L20 36","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"dark, dim lighting, dark background":["0 0 64 48",[["path",{"d":"M22 10 H42 L46 21 H18 Z","fill":"currentColor"}],["path",{"d":"M32 21 V39 M24 39 H40","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M18 21 L9 41 H55 L46 21 Z","fill":"currentColor","opacity":".2"}]]],"window light":["0 0 64 48",[["rect",{"x":"14","y":"8","width":"36","height":"30","rx":"3","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M32 8 V38 M14 23 H50","stroke":"currentColor","stroke-width":"2"}],["path",{"d":"M18 14 L8 38 M34 14 L22 42 M48 18 L36 42","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","opacity":".32"}]]],"sunset":["0 0 64 48",[["path",{"d":"M10 31 H54","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M21 31 A11 11 0 0 1 43 31 Z","fill":"currentColor"}],["path",{"d":"M32 10 V15 M17 16 L20 19 M47 16 L44 19","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M16 36 H48 M22 41 H42","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","opacity":".42"}]]]},"expr-mode":{"pleasure":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"16","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M21 20 Q24.5 16.5 28 20 M36 20 Q39.5 16.5 43 20","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M19 25 L22 27 M23 25 L26 27 M38 25 L41 27 M42 25 L45 27","stroke":"currentColor","stroke-width":"1.6","stroke-linecap":"round","opacity":".5"}],["ellipse",{"cx":"32","cy":"31","rx":"4.2","ry":"3.2","fill":"currentColor"}]]],"resist":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"16","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M21 17 L27 20 L21 23 M43 17 L37 20 L43 23","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round","stroke-linejoin":"round"}],["path",{"d":"M26 32 Q29 29.5 32 32 Q35 34.5 38 32","fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round"}],["path",{"d":"M44 25 C46 28 46 30 44 31.5 C42 30 42 28 44 25 Z","fill":"currentColor","opacity":".75"}]]],"tease":["0 0 64 48",[["circle",{"cx":"32","cy":"24","r":"16","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["circle",{"cx":"24.5","cy":"20","r":"2.2","fill":"currentColor"}],["path",{"d":"M36 20 Q39.5 17 43 20","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M24 29 Q32 34 40 29","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}],["path",{"d":"M31 32 C31 36.5 36 36.5 36 31.5","fill":"currentColor","opacity":".75"}]]]},"bind":{"bound wrists":["0 0 64 48",[["path",{"d":"M18 10 L25 22 V38 M46 10 L39 22 V38","fill":"none","stroke":"currentColor","stroke-width":"4.2","stroke-linecap":"round","opacity":".38"}],["path",{"d":"M21 22 H43 M21 26.5 H43 M21 31 H43","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["circle",{"cx":"32","cy":"26.5","r":"3","fill":"currentColor"}]]],"bound arms, arms behind back":["0 0 64 48",[["circle",{"cx":"32","cy":"11","r":"4.5","fill":"currentColor","opacity":".45"}],["path",{"d":"M23 19 L17 28 L27 33 M41 19 L47 28 L37 33","fill":"none","stroke":"currentColor","stroke-width":"3.6","stroke-linecap":"round","stroke-linejoin":"round","opacity":".5"}],["path",{"d":"M25 31 H39 M25 35 H39","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round"}]]],"bound ankles":["0 0 64 48",[["path",{"d":"M23 10 V31 L16 38 M41 10 V31 L48 38","fill":"none","stroke":"currentColor","stroke-width":"4","stroke-linecap":"round","stroke-linejoin":"round","opacity":".38"}],["path",{"d":"M19 24 H45 M19 28.5 H45","stroke":"currentColor","stroke-width":"2.8","stroke-linecap":"round"}],["circle",{"cx":"32","cy":"26.2","r":"2.8","fill":"currentColor"}]]],"rope":["0 0 64 48",[["ellipse",{"cx":"32","cy":"24","rx":"16","ry":"11","fill":"none","stroke":"currentColor","stroke-width":"3.2"}],["ellipse",{"cx":"32","cy":"24","rx":"11","ry":"6.5","fill":"none","stroke":"currentColor","stroke-width":"2.4","opacity":".55"}],["path",{"d":"M44 31 L52 38 M20 17 L13 11","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]],"shibari":["0 0 64 48",[["path",{"d":"M20 9 H44 L47 39 H17 Z","fill":"currentColor","opacity":".18"}],["path",{"d":"M20 14 H44 M19 24 H45 M18 34 H46 M32 10 L21 24 L32 38 L43 24 Z","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linejoin":"round"}]]],"handcuffs":["0 0 64 48",[["circle",{"cx":"19","cy":"26","r":"9","fill":"none","stroke":"currentColor","stroke-width":"3"}],["circle",{"cx":"45","cy":"26","r":"9","fill":"none","stroke":"currentColor","stroke-width":"3"}],["path",{"d":"M28 24 H36 M29 21 L35 21","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["circle",{"cx":"19","cy":"26","r":"2","fill":"currentColor","opacity":".5"}],["circle",{"cx":"45","cy":"26","r":"2","fill":"currentColor","opacity":".5"}]]],"ball gag":["0 0 64 48",[["path",{"d":"M9 24 H55","stroke":"currentColor","stroke-width":"3","stroke-linecap":"round","opacity":".5"}],["circle",{"cx":"32","cy":"24","r":"9.5","fill":"currentColor"}],["rect",{"x":"13","y":"20","width":"5","height":"8","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2"}],["rect",{"x":"46","y":"20","width":"5","height":"8","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2"}]]],"blindfold":["0 0 64 48",[["path",{"d":"M8 23 H56","stroke":"currentColor","stroke-width":"2.2","opacity":".45"}],["path",{"d":"M14 18 H50 C51 26 46 31 39 31 C35 31 33 28 32 26 C31 28 29 31 25 31 C18 31 13 26 14 18 Z","fill":"currentColor"}]]],"leash":["0 0 64 48",[["ellipse",{"cx":"32","cy":"17","rx":"15","ry":"6","fill":"none","stroke":"currentColor","stroke-width":"3"}],["circle",{"cx":"32","cy":"25","r":"3.5","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M32 28.5 C32 35 39 38 49 38","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]],"spreader bar":["0 0 64 48",[["path",{"d":"M14 24 H50","stroke":"currentColor","stroke-width":"3.2","stroke-linecap":"round"}],["circle",{"cx":"14","cy":"24","r":"6","fill":"none","stroke":"currentColor","stroke-width":"2.8"}],["circle",{"cx":"50","cy":"24","r":"6","fill":"none","stroke":"currentColor","stroke-width":"2.8"}],["path",{"d":"M26 20 V28 M38 20 V28","stroke":"currentColor","stroke-width":"2","opacity":".45"}]]],"crotch rope":["0 0 64 48",[["path",{"d":"M18 11 H46 L50 28 L44 39 H35 L32 29 L29 39 H20 L14 28 Z","fill":"currentColor","opacity":".2"}],["path",{"d":"M17 16 H47 M32 16 V36","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["circle",{"cx":"32","cy":"23","r":"2.6","fill":"currentColor"}],["circle",{"cx":"32","cy":"30","r":"2.6","fill":"currentColor"}]]],"breast bondage":["0 0 64 48",[["circle",{"cx":"25","cy":"24","r":"8","fill":"currentColor","opacity":".28"}],["circle",{"cx":"39","cy":"24","r":"8","fill":"currentColor","opacity":".28"}],["path",{"d":"M15 15 H49 M15 33 H49 M32 12 V36","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]]},"place":{"bedroom, bed sheet":["0 0 64 48",[["path",{"d":"M10 15 V38 M54 25 V38 M10 31 H54","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["rect",{"x":"14","y":"23","width":"11","height":"5","rx":"2.5","fill":"currentColor"}],["path",{"d":"M27 25 H52 V31 H27 Z","fill":"currentColor","opacity":".45"}]]],"hotel room, bed sheet":["0 0 64 48",[["rect",{"x":"12","y":"8","width":"40","height":"14","rx":"2","fill":"currentColor","opacity":".22"}],["path",{"d":"M16 18 V12 H22 V18 M28 18 V10 H36 V18 M42 18 V13 H48 V18","fill":"none","stroke":"currentColor","stroke-width":"1.8","opacity":".6"}],["path",{"d":"M10 26 V39 M54 28 V39 M10 34 H54","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["rect",{"x":"14","y":"28","width":"12","height":"4","rx":"2","fill":"currentColor"}],["rect",{"x":"28","y":"29","width":"24","height":"5","rx":"1.5","fill":"currentColor","opacity":".5"}]]],"bathroom, steam":["0 0 64 48",[["path",{"d":"M10 25 H54 V31 C54 35 50 38 45 38 H19 C14 38 10 35 10 31 Z","fill":"currentColor","opacity":".7"}],["path",{"d":"M16 25 V12 C16 10 18 9 20 9 H25 L28 13","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M36 19 C35 16 38 14 37 11 M44 19 C43 16 46 14 45 11","fill":"none","stroke":"currentColor","stroke-width":"2","stroke-linecap":"round","opacity":".5"}]]],"onsen, steam":["0 0 64 48",[["ellipse",{"cx":"32","cy":"34","rx":"21","ry":"6.5","fill":"currentColor","opacity":".32"}],["path",{"d":"M11 34 C11 38 20 41 32 41 C44 41 53 38 53 34","fill":"none","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}],["path",{"d":"M22 26 C20 21 24 18 22 13 M32 24 C30 19 34 16 32 10 M42 26 C40 21 44 18 42 13","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"office, office chair":["0 0 64 48",[["rect",{"x":"13","y":"10","width":"22","height":"14","rx":"2","fill":"none","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M24 24 V28 M10 28 H40 M14 28 V39 M36 28 V39","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}],["path",{"d":"M46 17 V30 H54 M50 30 V39 M45 39 H55","fill":"none","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round","opacity":".65"}]]],"classroom, school desk":["0 0 64 48",[["rect",{"x":"10","y":"8","width":"44","height":"16","rx":"2","fill":"currentColor","opacity":".24","stroke":"currentColor","stroke-width":"2"}],["path",{"d":"M17 15 H31 M17 19 H26","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","opacity":".7"}],["path",{"d":"M18 30 H46 M22 30 V40 M42 30 V40","stroke":"currentColor","stroke-width":"2.4","stroke-linecap":"round"}]]],"alley, night":["0 0 64 48",[["path",{"d":"M8 8 L24 16 V36 L8 42 Z M56 8 L40 16 V36 L56 42 Z","fill":"currentColor","opacity":".28"}],["path",{"d":"M24 36 H40 M24 16 V36 M40 16 V36","stroke":"currentColor","stroke-width":"2"}],["circle",{"cx":"32","cy":"14","r":"3","fill":"currentColor"}],["path",{"d":"M32 17 L25 36 H39 Z","fill":"currentColor","opacity":".18"}]]],"living room, couch":["0 0 64 48",[["path",{"d":"M15 24 V16 C15 14 17 13 19 13 H45 C47 13 49 14 49 16 V24","fill":"currentColor","opacity":".32"}],["rect",{"x":"11","y":"23","width":"42","height":"12","rx":"3.5","fill":"currentColor","opacity":".82"}],["path",{"d":"M15 35 V39 M49 35 V39","stroke":"currentColor","stroke-width":"2.6","stroke-linecap":"round"}]]],"kitchen, counter":["0 0 64 48",[["path",{"d":"M22 8 H42 L46 16 H18 Z","fill":"currentColor","opacity":".3"}],["path",{"d":"M10 26 H54 V39 H10 Z","fill":"currentColor","opacity":".22"}],["path",{"d":"M10 26 H54 M26 26 V39 M38 26 V39","stroke":"currentColor","stroke-width":"2.2"}],["path",{"d":"M18 26 V20 C18 18 21 18 22 20","fill":"none","stroke":"currentColor","stroke-width":"2.2","stroke-linecap":"round"}]]],"locker room, steam":["0 0 64 48",[["rect",{"x":"11","y":"9","width":"13","height":"29","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2.1"}],["rect",{"x":"25.5","y":"9","width":"13","height":"29","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2.1"}],["rect",{"x":"40","y":"9","width":"13","height":"29","rx":"1.5","fill":"none","stroke":"currentColor","stroke-width":"2.1"}],["path",{"d":"M14.5 14 H20.5 M29 14 H35 M43.5 14 H49.5 M14.5 18 H20.5 M29 18 H35 M43.5 18 H49.5","stroke":"currentColor","stroke-width":"1.8","stroke-linecap":"round","opacity":".55"}],["circle",{"cx":"21","cy":"25","r":"1.3","fill":"currentColor"}],["circle",{"cx":"35.5","cy":"25","r":"1.3","fill":"currentColor"}],["circle",{"cx":"50","cy":"25","r":"1.3","fill":"currentColor"}]]],"car interior":["0 0 64 48",[["path",{"d":"M12 22 L17 11 H47 L52 22 Z","fill":"currentColor","opacity":".2","stroke":"currentColor","stroke-width":"2.2","stroke-linejoin":"round"}],["path",{"d":"M10 24 H54 V38 H10 Z","fill":"currentColor","opacity":".18"}],["circle",{"cx":"23","cy":"30","r":"7","fill":"none","stroke":"currentColor","stroke-width":"2.5"}],["path",{"d":"M17 30 H29 M23 30 V37","stroke":"currentColor","stroke-width":"2"}],["rect",{"x":"37","y":"25","width":"12","height":"12","rx":"3","fill":"currentColor","opacity":".55"}]]],"rooftop, night":["0 0 64 48",[["path",{"d":"M10 22 H54 M10 38 H54 M16 22 V38 M26 22 V38 M38 22 V38 M48 22 V38","stroke":"currentColor","stroke-width":"2","opacity":".65"}],["path",{"d":"M10 28 L20 38 M22 22 L38 38 M38 22 L54 38 M20 22 L10 32 M38 22 L22 38 M54 22 L38 38","stroke":"currentColor","stroke-width":"1.4","opacity":".28"}],["path",{"d":"M44 8 A6.5 6.5 0 1 0 50 16 A5 5 0 1 1 44 8 Z","fill":"currentColor"}],["circle",{"cx":"20","cy":"12","r":"1.8","fill":"currentColor","opacity":".75"}]]]},"body":{"small":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 11c2 4 2 8 1 12l-2 15h26l-2-15c-1-4-1-8 1-12","opacity":".45"}],["path",{"d":"M24 22c2 3 5 3 7 0M33 22c2 3 5 3 7 0","stroke-width":"2.3"}]]]]],"medium":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 11c2 4 2 8 1 12l-2 15h26l-2-15c-1-4-1-8 1-12","opacity":".45"}],["path",{"d":"M22 21c1 6 7 6 9 1M33 22c2 5 8 5 9-1","stroke-width":"2.3"}]]]]],"voluptuous":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 11c2 4 2 8 1 12l-2 15h26l-2-15c-1-4-1-8 1-12","opacity":".45"}],["path",{"d":"M19 20c0 9 10 9 12 2M33 22c2 7 12 7 12-2","stroke-width":"2.4"}],["path",{"d":"M23 26c1.5 1.5 4 1.5 5 0M36 26c1.5 1.5 4 1.5 5 0","opacity":".45"}]]]]]},"skin-balance":{"":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"13"}],["path",{"d":"M32 7v4M32 37v4M15 24h4M45 24h4","opacity":".45"}],["path",{"d":"M27 24l3 3 7-7"}]]]]],"flat_cel":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"14","y":"10","width":"36","height":"28","rx":"6"}],["path",{"d":"M14 24h36","opacity":".35"}],["circle",{"cx":"24","cy":"17","r":"2.2","fill":"currentColor","stroke":"none"}],["path",{"d":"M22 31h20","opacity":".55"}]]]]],"glossy_anime":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"13","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M25 18c2-2 5-3 7-3","stroke-width":"2.5"}],["path",{"d":"M46 11l1.5 3.5L51 16l-3.5 1.5L46 21l-1.5-3.5L41 16l3.5-1.5Z","fill":"currentColor","stroke":"none"}]]]]],"glossy_body_anime_face":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"23","cy":"20","r":"8"}],["path",{"d":"M20 19h.5M26 19h.5M21 23c1.2 1 2.8 1 4 0"}],["path",{"d":"M38 14c4 3 6 8 5 16-1 5-4 8-7 9","stroke-width":"2.3"}],["path",{"d":"M48 12l1.2 2.8L52 16l-2.8 1.2L48 20l-1.2-2.8L44 16l2.8-1.2Z","fill":"currentColor","stroke":"none"}]]]]]},"helpless":{"bite mark":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 18c4-5 20-5 24 0","stroke-dasharray":"2.5 4.2","stroke-width":"2.8"}],["path",{"d":"M20 30c4 5 20 5 24 0","stroke-dasharray":"2.5 4.2","stroke-width":"2.8"}]]]]],"hickey":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"24","rx":"13","ry":"9","fill":"currentColor","fill-opacity":".18","stroke-dasharray":"3 3"}],["path",{"d":"M24 24c2-2 5-2 8 0 3-2 6-2 8 0M25 26c4 3 10 3 14 0"}]]]]],"handprint":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 38v-9l-3-7M27 26V13M32 25V11M37 26V13M41 29l3-8M24 30c3-2 13-2 17 0v6c0 3-3 5-8 5h-4c-3 0-5-2-5-5Z","fill":"currentColor","fill-opacity":".16"}]]]]],"slap mark":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 33c3-8 10-14 19-16l6 8c-7 5-14 10-20 13Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M44 12l6-3M47 18l7-1M46 25l6 3","opacity":".7"}]]]]],"scratches":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11c5 8 10 17 12 27M28 9c5 9 9 18 11 29M38 11c4 8 8 16 10 25","stroke-width":"2.3"}]]]]],"messy hair":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 32c1-13 7-20 16-20s15 7 16 20"}],["path",{"d":"M22 14c-4-2-7 1-9 5M42 14c5-2 8 1 9 6M28 12c2-4 6-4 8-1M19 25c-4 1-6 4-5 8M45 25c4 1 6 4 5 8"}]]]]],"ahegao":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M24 20c1.5-2 3.5-2 5 0M35 20c1.5-2 3.5-2 5 0"}],["circle",{"cx":"26.5","cy":"18.5","r":"1.3","fill":"currentColor"}],["circle",{"cx":"37.5","cy":"18.5","r":"1.3","fill":"currentColor"}],["path",{"d":"M27 29c2 6 8 6 10 0Z","fill":"currentColor","fill-opacity":".25"}],["path",{"d":"M32 30v5"}]]]]],"torogao":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 21c2 2 5 2 7 0M34 21c2 2 5 2 7 0"}],["path",{"d":"M23 19h7M34 19h7","opacity":".45"}],["path",{"d":"M28 30c2 2.5 6 2.5 8 0"}]]]]],"fucked silly":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 19l5 4M28 19l-5 4M36 19l5 4M41 19l-5 4"}],["path",{"d":"M27 30c2 4 8 4 10 0"}],["path",{"d":"M46 11c2 1 3 3 2 5","opacity":".6"}]]]]],"rolling eyes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["circle",{"cx":"26","cy":"21","r":"3.5"}],["circle",{"cx":"38","cy":"21","r":"3.5"}],["circle",{"cx":"26","cy":"19","r":"1.3","fill":"currentColor"}],["circle",{"cx":"38","cy":"19","r":"1.3","fill":"currentColor"}],["path",{"d":"M28 31c2 1.5 6 1.5 8 0"}]]]]],"heart-shaped pupils":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M26 23l-3-3a2 2 0 0 1 3-2.5A2 2 0 0 1 29 20Z","fill":"currentColor"}],["path",{"d":"M38 23l-3-3a2 2 0 0 1 3-2.5A2 2 0 0 1 41 20Z","fill":"currentColor"}],["path",{"d":"M28 31c2 2 6 2 8 0"}]]]]],"crying":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 21h6M35 21h6"}],["path",{"d":"M26 24c0 0-2 3-2 4.5a2 2 0 0 0 4 0c0-1.5-2-4.5-2-4.5ZM38 24c0 0-2 3-2 4.5a2 2 0 0 0 4 0c0-1.5-2-4.5-2-4.5Z","fill":"currentColor"}],["path",{"d":"M28 33c2-2 6-2 8 0"}]]]]],"streaming tears":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 20h6M35 20h6"}],["path",{"d":"M25 22v12M39 22v12","stroke-width":"2.4","opacity":".75"}],["path",{"d":"M29 32c1.5-1.5 4.5-1.5 6 0"}]]]]],"embarrassed":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M23 19l5 2M41 19l-5 2M24 23h4M36 23h4"}],["path",{"d":"M21 27l3-2M24 28l3-2M37 27l3-2M40 28l3-2","opacity":".65"}],["path",{"d":"M29 32h6"}]]]]],"nose blush":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M24 20h4M36 20h4"}],["ellipse",{"cx":"32","cy":"26","rx":"6","ry":"3.2","fill":"currentColor","fill-opacity":".28"}],["path",{"d":"M29 32c2 1 4 1 6 0"}]]]]],"blush":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["circle",{"cx":"26","cy":"20","r":"1.4","fill":"currentColor"}],["circle",{"cx":"38","cy":"20","r":"1.4","fill":"currentColor"}],["ellipse",{"cx":"23","cy":"26","rx":"4","ry":"2.5","fill":"currentColor","fill-opacity":".25"}],["ellipse",{"cx":"41","cy":"26","rx":"4","ry":"2.5","fill":"currentColor","fill-opacity":".25"}],["path",{"d":"M29 31c1.5 1.5 4.5 1.5 6 0"}]]]]],"glaring":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M22 18l7 3M42 18l-7 3"}],["circle",{"cx":"26","cy":"22","r":"1.4","fill":"currentColor"}],["circle",{"cx":"38","cy":"22","r":"1.4","fill":"currentColor"}],["path",{"d":"M28 32h8"}]]]]],"half-closed eyes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M22 20h8M34 20h8"}],["path",{"d":"M23 20a3.5 3.5 0 0 0 6 0M35 20a3.5 3.5 0 0 0 6 0","fill":"currentColor","fill-opacity":".35"}],["path",{"d":"M29 31c1.5 1 4.5 1 6 0"}]]]]],"closed eyes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M22 20l6 2-6 2M42 20l-6 2 6 2"}],["path",{"d":"M28 31c2-1.5 6-1.5 8 0"}]]]]],"clenched teeth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"16","y":"17","width":"32","height":"14","rx":"6","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M16 24h32M24 17v14M32 17v14M40 17v14"}]]]]],"biting own lip":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 22c6-6 26-6 32 0-6 6-26 6-32 0Z"}],["path",{"d":"M25 22v5h6v-5","fill":"currentColor","fill-opacity":".28"}]]]]],"wavy mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 25c4-5 8 5 12 0s8 5 12 0 6 4 8 0","stroke-width":"2.5"}]]]]],"covering own mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 18c4-3 20-3 24 0","opacity":".45"}],["rect",{"x":"20","y":"21","width":"24","height":"14","rx":"5","fill":"currentColor","fill-opacity":".2"}],["path",{"d":"M26 21v14M32 21v14M38 21v14"}]]]]],"sheet grab":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M12 34c8-6 14-12 20-12s12 6 20 12","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M24 24l4-6 4 5 4-5 4 6"}]]]]],"open mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"24","rx":"12","ry":"9","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M24 22h16","opacity":".5"}]]]]],"tongue out":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 20c5-4 23-4 28 0"}],["path",{"d":"M25 21v11a7 7 0 0 0 14 0V21","fill":"currentColor","fill-opacity":".24"}],["path",{"d":"M32 22v11"}]]]]],"drooling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 19c5 4 23 4 28 0"}],["path",{"d":"M36 22v12a3 3 0 0 1-6 0v-4","fill":"currentColor","fill-opacity":".24"}]]]]],"saliva":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c6 3 22 3 28 0M18 32c6-3 22-3 28 0"}],["path",{"d":"M27 18v12M37 18v12","opacity":".75"}]]]]],"trembling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 14c-3 5 3 10 0 15s3 7 0 10M48 14c3 5-3 10 0 15s-3 7 0 10","opacity":".6"}],["circle",{"cx":"32","cy":"24","r":"9"}]]]]],"twitching":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M14 24l7-9 5 14 6-16 6 15 5-10 7 6","stroke-width":"2.3"}]]]]],"female orgasm":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M32 8l3 9 9-3-6 8 9 3-9 3 6 8-9-3-3 9-3-9-9 3 6-8-9-3 9-3-6-8 9 3Z","fill":"currentColor","fill-opacity":".2"}]]]]]},"male-quick":{"default_muscular":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4.5"}],["path",{"d":"M18 22l5-5h18l5 5-3 7-4-2v12H25V27l-4 2Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M26 23h12M32 23v8","opacity":".45"}]]]]],"goblin":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"10"}],["path",{"d":"M22 22l-9-5 5 9M42 22l9-5-5 9"}],["path",{"d":"M28 23l2 1M36 23l-2 1M28 29c2.5 1.5 5.5 1.5 8 0"}]]]]],"giant_diff":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"23","cy":"10","r":"4.5"}],["path",{"d":"M13 20l4-4h12l4 4-2 20H15Z","fill":"currentColor","fill-opacity":".18"}],["circle",{"cx":"46","cy":"24","r":"3.2"}],["path",{"d":"M41 30h10l-1 10h-8Z","opacity":".6"}]]]]],"tall_muscular":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"8.5","r":"4"}],["path",{"d":"M19 17l4-4h18l4 4-3 24H22Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M26 21h12M32 21v9","opacity":".45"}]]]]],"tall_athletic":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"9","r":"4"}],["path",{"d":"M21 17l3-3h16l3 3-3 24H24Z"}],["path",{"d":"M27 23h10","opacity":".45"}]]]]],"tall_slender":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"9","r":"3.8"}],["path",{"d":"M25 16h14l-2 25H27Z"}],["path",{"d":"M32 16v25","opacity":".25"}]]]]],"heavy_bulky":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"10","r":"4.5"}],["path",{"d":"M14 21c2-5 6-6 18-6s16 1 18 6c2 8-1 15-4 19H18c-3-4-6-11-4-19Z","fill":"currentColor","fill-opacity":".18"}]]]]]},"male-build":{"slim":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4"}],["path",{"d":"M26 18h12l-1.5 22h-9Z"}]]]]],"average":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4.2"}],["path",{"d":"M22 18h20l-2 22H24Z","fill":"currentColor","fill-opacity":".1"}]]]]],"muscular":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"10.5","r":"4.2"}],["path",{"d":"M17 19l5-4h20l5 4-4 21H21Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M25 22h14M32 22v8","opacity":".45"}]]]]],"bara":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"9.5","r":"4.2"}],["path",{"d":"M12 20l6-6h28l6 6-5 20H17Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M23 22h18M32 22v10","opacity":".5"}]]]]]},"male-size":{"small":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M26 36V22a6 6 0 0 1 12 0v14","opacity":".6"}],["path",{"d":"M22 36h20","opacity":".35"}],["path",{"d":"M46 22v10M43 25l3-3 3 3","opacity":".6"}]]]]],"large":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M23 38V17a9 9 0 0 1 18 0v21","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M19 38h26","opacity":".35"}]]]]],"huge":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 40V14a12 12 0 0 1 24 0v26","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M16 40h32","opacity":".35"}],["path",{"d":"M49 12v14M46 15l3-3 3 3"}]]]]],"veiny":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 39V16a10 10 0 0 1 20 0v23","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M28 34l3-6-2-5 4-5M36 33l-2-5 3-6","stroke-width":"1.8"}]]]]]},"common-outfit":{"bunny":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M25 22c-2-9-1-14 2-14s4 5 3 14M39 22c2-9 1-14-2-14s-4 5-3 14"}],["path",{"d":"M22 24h20l-3 15H25Z","fill":"currentColor","fill-opacity":".18"}],["circle",{"cx":"32","cy":"30","r":"2.2","fill":"currentColor","stroke":"none"}]]]]],"maid":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 14c4-4 20-4 24 0"}],["path",{"d":"M22 18h20l6 20H16Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M26 22h12v14H26Z","fill":"currentColor","fill-opacity":".22"}]]]]],"sailor":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11h28l-4 14H22Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M18 11l14 11 14-11M32 22v7M29 29l3-3 3 3"}],["path",{"d":"M20 27h24l4 12H16Z"}]]]]],"ol":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M19 10h26l2 28H17Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M26 10l6 10 6-10M32 20v12M29 10l3 6 3-6"}]]]]],"lingerie":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 13v8c2 4 8 4 12 0 4 4 10 4 12 0v-8","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M20 29h24l-12 10Z","fill":"currentColor","fill-opacity":".2"}]]]]],"microbikini":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M23 12l-4 10h10l-3-10M41 12l4 10H35l3-10","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M25 31h14l-7 8Z","fill":"currentColor","fill-opacity":".22"}]]]]],"sukusui":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 10v6l-4 12 12 11 12-11-4-12v-6","fill":"currentColor","fill-opacity":".2"}],["rect",{"x":"27","y":"18","width":"10","height":"4","rx":"1"}]]]]],"qipao":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 10h16l3 29H35v-9l-3 9H21Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M26 14h12M34 14l4 6M28 19h5"}]]]]],"miko":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 14l10-4h12l10 4-3 10H19Z"}],["path",{"d":"M21 24h22l5 15H16Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M25 10l7 10 7-10"}]]]]],"gym":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10h20l-2 13H24Z","fill":"currentColor","fill-opacity":".16"}],["path",{"d":"M22 27h20l2 12H35l-3-5-3 5H20Z","fill":"currentColor","fill-opacity":".16"}]]]]],"goth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 11h16l10 27H14Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M14 38c3-3 6-3 9 0s6 3 9 0 6-3 9 0 6 3 9 0"}],["path",{"d":"M32 14v8M29 18h6"}]]]]],"boyfriend":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11l6-2h16l6 2 4 12-6 3-2-6v19H22V20l-2 6-6-3Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M32 14v24","stroke-dasharray":"1.5 4.5"}]]]]]},"female-hand":{"lift_breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 20c2 6 8 6 11 1M33 21c3 5 9 5 11-1"}],["path",{"d":"M23 35v-8M20 30l3-3 3 3M41 35v-8M38 30l3-3 3 3"}]]]]],"bite_clothes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 14c4 4 20 4 24 0"}],["path",{"d":"M27 16v6l5 3 5-3v-6","fill":"currentColor","fill-opacity":".2"}],["path",{"d":"M18 36l9-14h10l9 14","opacity":".6"}]]]]],"double_peace":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 36v-8l-3-12M22 28l3-12M15 28h10v8H15Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M42 36v-8l-3-12M46 28l3-12M39 28h10v8H39Z","fill":"currentColor","fill-opacity":".14"}]]]]],"arms_around_neck":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"14","r":"6"}],["path",{"d":"M16 36c0-10 6-14 16-14s16 4 16 14"}],["path",{"d":"M22 22c4 4 16 4 20 0","stroke-width":"2.5"}]]]]],"hands_on_chest":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 12h32v24H16Z","opacity":".3"}],["path",{"d":"M24 30v-9M27 30v-10M30 30v-8M34 30v-8M37 30v-10M40 30v-9"}]]]]],"spread_pussy":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M26 14c-4 6-4 14 0 20M38 14c4 6 4 14 0 20"}],["path",{"d":"M22 24h-9M16 20l-4 4 4 4M42 24h9M48 20l4 4-4 4"}]]]]],"cover_breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 22l28 6M46 22l-28 6","stroke-width":"2.6"}],["path",{"d":"M22 14c4-3 16-3 20 0","opacity":".4"}]]]]],"finger_to_mouth":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 18c4-3 16-3 20 0M24 22c4 3 12 3 16 0"}],["path",{"d":"M32 39V21","stroke-width":"3"}]]]]]},"tough":{"kissing":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"24","cy":"24","r":"9"}],["circle",{"cx":"40","cy":"24","r":"9"}],["path",{"d":"M32 15l-2-2a1.6 1.6 0 0 1 2-2.2A1.6 1.6 0 0 1 34 13Z","fill":"currentColor"}]]]]],"grabbing another's hair":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"36","cy":"26","r":"10"}],["path",{"d":"M27 20c-4-4-8-5-13-4M14 21l6-2-2 6"}]]]]],"hair pulling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"38","cy":"26","r":"9"}],["path",{"d":"M29 22c-6-2-11-2-16 0M17 18l-5 4 5 4"}]]]]],"ear biting":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M28 12c8 0 13 5 13 12s-5 12-11 12c-3 0-5-2-5-5"}],["path",{"d":"M32 18c3 0 5 2 5 6M15 24h9M21 21l3 3-3 3"}]]]]],"breast squeezing":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 22c2 7 9 7 12 1M32 23c3 6 10 6 12-1","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M16 26l6-2M48 26l-6-2"}]]]]],"spanking":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c6-3 12-1 14 4 2-5 8-7 14-4 4 4 4 14-4 19-6 3-14 3-20 0-8-5-8-15-4-19Z","fill":"currentColor","fill-opacity":".12"}],["path",{"d":"M44 12l5-4M48 18l6-1M46 24l5 3"}]]]]],"mouth covering":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["rect",{"x":"21","y":"25","width":"22","height":"9","rx":"3","fill":"currentColor","fill-opacity":".24"}],["path",{"d":"M26 25v9M32 25v9M38 25v9"}]]]]],"back of head support":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"34","cy":"24","r":"11"}],["path",{"d":"M16 16c4 4 4 12 0 16","stroke-width":"2.8"}],["path",{"d":"M12 24h6"}]]]]],"breast sucking":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 24c4-8 14-8 18 0-4 8-14 8-18 0Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M38 24h10M42 20l-4 4 4 4"}]]]]],"nipple tweak":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 28c6-10 22-10 28 0","opacity":".5"}],["circle",{"cx":"32","cy":"20","r":"2.5","fill":"currentColor"}],["path",{"d":"M25 12l5 6M39 12l-5 6"}]]]]],"groping breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M19 23c2 6 8 6 11 1M34 24c3 5 9 5 11-1"}],["path",{"d":"M22 32c2-3 4-4 7-4M42 32c-2-3-4-4-7-4"}]]]]],"torso grab":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 10c2 8 2 16 0 28h16c-2-12-2-20 0-28","opacity":".5"}],["path",{"d":"M14 22h36M14 28h36","stroke-width":"2.4"}]]]]],"grabbing another's ass":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M17 18c5-4 13-2 15 4 2-6 10-8 15-4 4 5 3 14-5 18-7 3-13 3-20 0-8-4-9-13-5-18Z","fill":"currentColor","fill-opacity":".14"}],["path",{"d":"M13 26l6-2M51 26l-6-2"}]]]]],"holding hips":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 10c-2 8-5 14-4 28M42 10c2 8 5 14 4 28","opacity":".55"}],["path",{"d":"M12 24h8M17 20l4 4-4 4M52 24h-8M47 20l-4 4 4 4"}]]]]],"fingering":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 14c-4 6-4 14 0 20M42 14c4 6 4 14 0 20","opacity":".45"}],["path",{"d":"M30 39V22a2 2 0 0 1 4 0v17","fill":"currentColor","fill-opacity":".2"}]]]]],"thigh grab":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M24 9l-3 30M40 9l3 30","opacity":".5"}],["path",{"d":"M15 24h10M49 24H39","stroke-width":"2.5"}]]]]],"spreading legs":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M32 14L17 38M32 14l15 24","stroke-width":"2.5"}],["path",{"d":"M21 28h-8M16 25l-3 3 3 3M43 28h8M48 25l3 3-3 3"}]]]]],"ankle grip":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M27 10v22l-5 6h14l-3-6V10","opacity":".55"}],["path",{"d":"M20 26h24","stroke-width":"2.6"}]]]]]},"extremity":{"curled toes":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 32c6 4 18 4 26 0 4-2 6-6 4-9-2-2-5-1-6 1-1-3-4-4-6-2-2-3-5-3-7-1-2-2-6-1-7 2-3 2-5 6-4 9Z","fill":"currentColor","fill-opacity":".16"}]]]]],"arched back":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M12 36c6-16 24-22 40-10","stroke-width":"2.6"}],["path",{"d":"M32 12v7M29 15l3-3 3 3","opacity":".7"}]]]]],"clenched hands":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"18","y":"15","width":"28","height":"20","rx":"7","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M25 15v10M32 15v10M39 15v10M18 26h28"}]]]]],"body blush":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"11","r":"4"}],["path",{"d":"M23 18h18l-2 21H25Z","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M26 24l4-2M34 24l4-2M26 30l4-2M34 30l4-2","opacity":".6"}]]]]],"stomach bulge":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 11c0 8 0 12 4 17 5 5 15 5 20 0 4-5 4-9 4-17","opacity":".45"}],["path",{"d":"M24 26c3-7 13-7 16 0","fill":"currentColor","fill-opacity":".22"}],["path",{"d":"M32 37v-7M29 33l3-3 3 3"}]]]]]},"overlay":{"cut-in":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"9","width":"44","height":"30","rx":"4","opacity":".45"}],["rect",{"x":"30","y":"13","width":"20","height":"16","rx":"3","fill":"currentColor","fill-opacity":".22"}],["circle",{"cx":"40","cy":"21","r":"4"}]]]]],"xray":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"12","y":"9","width":"40","height":"30","rx":"5","stroke-dasharray":"3 2.5"}],["path",{"d":"M32 13v22M24 19c4 3 12 3 16 0M24 27c4 3 12 3 16 0"}]]]]]},"cine-frame":{"full_room":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"9","width":"44","height":"30","rx":"3"}],["path",{"d":"M10 39l12-10h20l12 10M22 9v20M42 9v20","opacity":".45"}]]]]],"top_down":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M10 15V9h6M48 9h6v6M54 33v6h-6M16 39h-6v-6","opacity":".55"}],["circle",{"cx":"32","cy":"24","r":"9"}],["path",{"d":"M32 10v8M29 15l3 3 3-3"}]]]]],"floor_low":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M10 15V9h6M48 9h6v6M54 33v6h-6M16 39h-6v-6","opacity":".55"}],["path",{"d":"M14 35h36"}],["path",{"d":"M32 33V16M28 20l4-4 4 4"}]]]]],"cctv":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M14 16l24-6 6 12-24 6Z","fill":"currentColor","fill-opacity":".18"}],["path",{"d":"M44 22l6 4M18 27v11M12 38h12"}],["circle",{"cx":"44","cy":"14","r":"2","fill":"currentColor"}]]]]],"ots":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M12 39c0-9 6-14 14-14v14Z","fill":"currentColor","fill-opacity":".28"}],["circle",{"cx":"42","cy":"18","r":"5"}],["path",{"d":"M35 37c1-7 4-11 7-11s6 4 7 11"}]]]]],"extreme_wide":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"24","rx":"22","ry":"14"}],["path",{"d":"M14 18c10 4 26 4 36 0M14 30c10-4 26-4 36 0","opacity":".55"}]]]]],"phone_rec":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"18","y":"7","width":"28","height":"34","rx":"4"}],["circle",{"cx":"25","cy":"14","r":"2.2","fill":"currentColor"}],["path",{"d":"M30 14h10M28 36h8","opacity":".55"}]]]]],"peeping":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"9","width":"14","height":"30","fill":"currentColor","fill-opacity":".25"}],["rect",{"x":"40","y":"9","width":"14","height":"30","fill":"currentColor","fill-opacity":".25"}],["circle",{"cx":"32","cy":"24","r":"4"}]]]]],"split_2":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["rect",{"x":"10","y":"10","width":"44","height":"28","rx":"4"}],["path",{"d":"M32 10v28","stroke-width":"2.4"}],["circle",{"cx":"21","cy":"24","r":"4","opacity":".5"}],["circle",{"cx":"43","cy":"24","r":"4","opacity":".5"}]]]]]},"fluids":{"cum in pussy":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M22 14c-4 7-4 15 0 22M42 14c4 7 4 15 0 22","opacity":".5"}],["path",{"d":"M32 16c0 0-5 7-5 11a5 5 0 0 0 10 0c0-4-5-11-5-11Z","fill":"currentColor","fill-opacity":".28"}]]]]],"pussy juice stain, pussy juice trail":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["ellipse",{"cx":"32","cy":"34","rx":"16","ry":"5","fill":"currentColor","fill-opacity":".2"}],["path",{"d":"M26 14v14M32 11v19M38 15v13"}]]]]],"cumdrip, cum string":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M16 14h32","opacity":".45"}],["path",{"d":"M24 14v16a3 3 0 0 0 6 0v-9M38 14v21a3 3 0 0 0 6 0v-12","fill":"currentColor","fill-opacity":".22"}]]]]],"cum in ass":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c5-4 12-2 14 4 2-6 9-8 14-4 4 5 3 13-4 17","opacity":".5"}],["path",{"d":"M32 23c0 0-4 6-4 9a4 4 0 0 0 8 0c0-3-4-9-4-9Z","fill":"currentColor","fill-opacity":".28"}]]]]],"cum in mouth, facial":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["circle",{"cx":"32","cy":"24","r":"15","stroke-width":"2"}],["path",{"d":"M24 27c2 4 14 4 16 0","fill":"currentColor","fill-opacity":".2"}],["circle",{"cx":"24","cy":"21","r":"2","fill":"currentColor"}],["circle",{"cx":"39","cy":"24","r":"2.2","fill":"currentColor"}]]]]],"cum on body, cum on breasts":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M20 12h24l-2 26H22Z","opacity":".4"}],["path",{"d":"M27 18c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6ZM37 23c0 0-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z","fill":"currentColor","fill-opacity":".28"}]]]]],"female ejaculation":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M32 36V14M32 36L19 18M32 36l13-18","stroke-width":"2.2"}],["circle",{"cx":"17","cy":"14","r":"2","fill":"currentColor"}],["circle",{"cx":"32","cy":"10","r":"2","fill":"currentColor"}],["circle",{"cx":"47","cy":"14","r":"2","fill":"currentColor"}]]]]],"saliva trail, drooling":["0 0 64 48",[["g",{"fill":"none","stroke":"currentColor","stroke-width":"2.1","stroke-linecap":"round","stroke-linejoin":"round"},[["path",{"d":"M18 16c6 4 22 4 28 0"}],["path",{"d":"M26 20v14M34 21v16a2.5 2.5 0 0 0 5 0v-8","fill":"currentColor","fill-opacity":".22"}]]]]]}};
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
function init(){const originalCopy=window.copyTracked;if(typeof originalCopy==='function'){window.copyTracked=async function(){const ok=await originalCopy.apply(this,arguments);if(ok)window.rdHaptic?.('copy');return ok}}build();installIcons();setTimeout(wrapSave,0);window.rdHandleBack=back;window.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229||hotfixNoteComposing)return;if(batch()&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.stopImmediatePropagation();return}if(e.key==='Escape'&&back()){e.preventDefault();e.stopImmediatePropagation()}},true);for(const evType of ['pointerdown','click'])document.addEventListener(evType,e=>{if(batch()&&e.isTrusted&&e.target.closest?.('#rd-main,#rd-v30-lab,#rd-left header,#rd-v27-undo,#rd-v27-chaos')&&!e.target.closest('#rd-thumbs-make,#rd-v30-nav')){e.preventDefault();e.stopImmediatePropagation();window.rdToast?.('썸네일 작업 중에는 설정을 변경할 수 없어요','warn')}},true);for(const type of ['beforeinput','input','change','keydown'])document.addEventListener(type,e=>{if(batch()&&e.isTrusted&&e.target.closest?.('#rd-main,#rd-v30-lab,#rd-left header')){e.preventDefault();e.stopImmediatePropagation()}},true);document.addEventListener('click',e=>{if(!batch()&&e.isTrusted&&e.target.closest?.('#btn-chaos')&&current!=='builder')setSpace('builder')},true);for(const type of ['click','change'])document.addEventListener(type,schedule);for(const type of ['input','keyup'])document.addEventListener(type,e=>{if(!e?.isComposing&&!hotfixNoteComposing&&!isMemoInput(e.target))schedule();});window.addEventListener('pagehide',saveDraft);window.addEventListener('pageshow',()=>{if(current==='home')refreshHome()});setInterval(()=>{if(document.visibilityState==='visible'){if(draftDirty||!lastDraft)saveDraft();status()}},10000)}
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



 window._mbWsUi={$,button,ep,mb313Dialog,node};
})();
