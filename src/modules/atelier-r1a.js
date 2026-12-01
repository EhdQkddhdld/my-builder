(function(){
  'use strict';
  const id='rd-atelier-rail-side', key='rd_atelier_rail_v1';
  function init(){
    if(document.getElementById(id)||!document.getElementById('step-nav'))return;
    const wide=window.matchMedia('(min-width:840px)');
    const prefs={cover:'right',fold:'left'};
    try{
      const saved=JSON.parse(localStorage.getItem(key)||'null');
      for(const mode of ['cover','fold'])if(saved&&['left','right'].includes(saved[mode]))prefs[mode]=saved[mode];
    }catch(_){}
    const b=document.createElement('button');
    b.id=id;b.type='button';b.setAttribute('data-rd-ephemeral','');
    const mode=()=>wide.matches?'fold':'cover';
    function paint(){
      const side=prefs[mode()], next=side==='left'?'오른쪽':'왼쪽';
      b.dataset.side=side;
      b.textContent=side==='left'?'→':'←';
      b.setAttribute('aria-label','퀵레일을 '+next+'으로 이동');
      b.title=(mode()==='fold'?'펼침':'커버')+' 화면 · 레일 위치 변경';
    }
    b.addEventListener('click',()=>{
      const m=mode();
      prefs[m]=prefs[m]==='left'?'right':'left';
      try{localStorage.setItem(key,JSON.stringify(prefs))}catch(_){}
      paint();
    });
    wide.addEventListener('change',paint);
    paint();document.body.append(b);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
