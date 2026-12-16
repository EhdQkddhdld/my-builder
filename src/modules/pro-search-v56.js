/* My Builder v5.6: pure query helpers, no DOM or network. */
const mb560Query=(()=>{
 const fold=s=>String(s||'').toLowerCase().replace(/_/g,' ').trim();
 const compact=s=>s.replace(/[\s-]+/g,'');
 const cho='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',jung='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
 const jong=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
 const keys='rRseEfaqQtTdwWczxvgkoiOjpuPhynbml';
 const jamo='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎㅏㅐㅑㅒㅓㅔㅕㅖㅗㅛㅜㅠㅡㅣ';
 const combo={hk:'ㅘ',ho:'ㅙ',hl:'ㅚ',nj:'ㅝ',np:'ㅞ',nl:'ㅟ',ml:'ㅢ',rt:'ㄳ',sw:'ㄵ',sg:'ㄶ',fr:'ㄺ',fa:'ㄻ',fq:'ㄼ',ft:'ㄽ',fx:'ㄾ',fv:'ㄿ',fg:'ㅀ',qt:'ㅄ'};
 const two=new Map(Object.entries(combo)),back=new Map([...jamo].map((j,i)=>[j,keys[i].toLowerCase()]));
 for(const [k,v] of two)back.set(v,k);
 function keyboard(s){
  if(/^[a-z]+$/i.test(s)){
   const units=[...s].map(k=>jamo[keys.indexOf(k)]||jamo[keys.indexOf(k.toLowerCase())]||k);
   let out='';
   for(let i=0;i<units.length;){
    const a=cho.indexOf(units[i]),b=jung.indexOf(units[i+1]);
    if(a<0||b<0){out+=units[i++];continue;}
    let mid=b,end=0;i+=2;
    const m=two.get(s.slice(i-1,i+1));if(m&&jung.includes(m)){mid=jung.indexOf(m);i++;}
    if(units[i]&&jong.includes(units[i])&&!jung.includes(units[i+1]||'\0')){
     end=jong.indexOf(units[i]);i++;
     const f=two.get(s.slice(i-1,i+1));
     if(f&&jong.includes(f)&&!jung.includes(units[i+1]||'\0')){end=jong.indexOf(f);i++;}
    }
    out+=String.fromCharCode(0xac00+588*a+28*mid+end);
   }
   return out;
  }
  if(/^[ㄱ-ㅎㅏ-ㅣ]+$/.test(s))return [...s].map(ch=>back.get(ch)||'').join('');
  return '';
 }
 const skip=new Set(['하는','되는','있는','하고','그리고','하면서','같이','with','and','the']);
 const suffix=/(?:하는|되는|에서|으로|에게|처럼|까지|부터|의|을|를|이|가|은|는|에|로|한|된|며|고)$/;
 const colors={검정:'black',검은:'black',블랙:'black',하얀:'white',흰:'white',화이트:'white',빨간:'red',레드:'red',파란:'blue',블루:'blue',민트:'mint',핑크:'pink',분홍:'pink',보라:'purple',금발:'blonde',노란:'yellow',젖은:'wet',찢어진:'torn',시스루:'see-through',비치는:'see-through',광택:'shiny',라텍스:'latex',줄무늬:'striped',체크:'plaid',레이스:'lace'};
 const nouns={'가터벨트':'garter belt','스타킹':'thighhighs','셔츠':'shirt','머리':'hair','치마':'skirt','드레스':'dress','장갑':'gloves','리본':'ribbon','구두':'shoes','눈':'eyes','재킷':'jacket','부츠':'boots'};
 function parse(raw,syn){
  const tokens=String(raw||'').slice(0,220).trim().split(/\s+/).filter(Boolean);
  const exclusions=[],uc=[],terms=[];
  for(const src of tokens){
   const p=src.startsWith('-')?exclusions:src.startsWith('!')?uc:terms;
   const t=fold(p===terms?src:src.slice(1));
   if(!t||skip.has(t))continue;
   const tail=t.replace(suffix,'');
   const key=/[가-힣]/.test(t)&&tail.length>=2&&!Object.hasOwn(syn,t)?tail:t;
   p.push(key);
  }
  return {tokens,exclusions,uc,terms};
 }
 function compound(q,records){
  const t=q.trim().split(/\s+/);
  for(const [k,v] of Object.entries(colors)){
   if(!t[0]?.startsWith(k))continue;
   const tail=(t[0].slice(k.length).replace(/^색/,'')+t.slice(1).join('')).replace(/(?:을|를|은|는)$/,'');
   const noun=Object.hasOwn(nouns,tail)?nouns[tail]:null;
   if(!noun){
    if((v==='wet'||v==='torn')&&t.length>=3){
     const inner=compound(t.slice(1).join(' '),records);
     if(inner?.record)return {tags:[v,inner.record.nai||inner.record.tag]};
     if(inner?.tags)return {tags:[v,...inner.tags]};
    }
    continue;
   }
   const names=[v+' '+noun];
   const r=records.get(names[0]);if(r)return {record:r};
   return {tags:names};
  }
  return null;
 }
 const popBucket=(cnt,major,tag)=>cnt>0?Math.min(9,Math.max(1,Math.floor(Math.log10(cnt+1)*1.75))):major?8:tag.length<24&&!/[()]/.test(tag)&&tag.split(' ').length<=2?5:2;
 async function buildSearchInvertedIndex(records,onYield){
  const en2=new Map(),ko2=new Map(),cho2=new Map(),jamo2=new Map(),byTab=new Map();
  const add=(map,key,i)=>{if(!map.has(key))map.set(key,[]);const a=map.get(key);if(a.at(-1)!==i)a.push(i);};
  const grams=(map,s,i,one=false)=>{
   for(let k=0;k<s.length;k++){if(one)add(map,s[k],i);if(k+1<s.length)add(map,s.slice(k,k+2),i);}
  };
  let start=performance.now();
  for(let i=0;i<records.length;i++){
   const r=records[i];
   for(const s of [r.tagNS,compact(r.nai),...r.aliases.map(compact)])grams(en2,s,i);
   for(const s of r.kwsNS)grams(ko2,s,i,true);
   for(const s of r.kwsCho)grams(cho2,s,i,true);
   for(const s of r.kwsJamo)grams(jamo2,s,i,true);
   if(!r.isJunk){add(byTab,r.vtab,i);if(r.vtab!=='char'&&(r.cat==='creature'||r.sub==='eyes'))add(byTab,'char',i);}
   if((i&511)===511&&performance.now()-start>8){await onYield();start=performance.now();}
  }
  return {en2,ko2,cho2,jamo2,byTab};
 }
 function posting(s,index,toJamo){
  const wide=/[가-힣]/.test(s),initial=/^[ㄱ-ㅎ]+$/.test(s),ko=wide||/[ㄱ-ㅎㅏ-ㅣ]/.test(s);
  const selected=ko?initial?[[index.cho2,s]]:[[index.ko2,s],[index.jamo2,toJamo(s)]]:[[index.en2,s]];
  const result=new Set();
  for(const [map,k] of selected){
   if(k.length<2){for(const i of map.get(k)||[])result.add(i);continue;}
   let best=null;
   for(let n=0;n<k.length-1;n++){
    const hit=map.get(k.slice(n,n+2))||[];
    if(best===null||hit.length<best.length)best=hit;
    if(!hit.length)break;
   }
   for(const i of best||[])result.add(i);
  }
  return result;
 }
 return {fold,compact,keyboard,parse,compound,popBucket,buildSearchInvertedIndex,posting};
})();

const mb560FamilySeed=[["sex from behind","doggystyle","prone bone","standing doggystyle","bent over","all fours","looking back","arched back"],["standing","standing on one leg","tiptoes","contrapposto","leaning forward","looking at viewer"],["sitting","sitting on lap","crossed legs","legs together","legs apart","holding hands"],["lying","on back","on side","on stomach","reclining","head rest"],["kneeling","squatting","arms up","hands up"],["walking","running","jumping","dancing","motion lines","wind"],["reaching","arms behind back","pointing","waving","outstretched arms"],["close-up","portrait","eye focus","depth of field","blurry background"],["upper body","cowboy shot","full body","feet out of frame","wide shot","distant","scenery"],["from side","from behind","from below","from above","dutch angle","perspective"],["pov","foreshortening","looking down","looking up","looking away"],["smile","grin","smirk","laughing","happy","closed mouth","raised eyebrows"],["crying","tears","frown","angry","sad","furrowed brow","expressionless"],["blush","flustered","embarrassed","open mouth","half-closed eyes","closed eyes"],["looking at viewer","eye contact","looking at another","looking to the side","glaring","wide-eyed","staring"],["shirt","white shirt","dress shirt","t-shirt","blouse","sweater","hoodie"],["jacket","leather jacket","coat","cardigan","suit jacket","open jacket","long sleeves"],["skirt","pleated skirt","miniskirt","long skirt","skirt lift","plaid skirt","pencil skirt"],["dress","red dress","black dress","white dress","sundress","evening gown"],["thighhighs","black thighhighs","white thighhighs","pantyhose","fishnet pantyhose","kneehighs","garter belt"],["shoes","boots","ankle boots","knee boots","high heels","sneakers","loafers"],["gloves","fingerless gloves","elbow gloves","white gloves","black gloves","bracelet","ring"],["hair","long hair","short hair","ponytail","braid","messy hair"],["hat","baseball cap","beret","sun hat","witch hat","hair ribbon","hair ornament"],["nude","partially undressed","open clothes","torn clothes","topless","bottomless","clothes lift"],["wet","wet clothes","wet shirt","sweat","sweatdrop","rain"],["backlighting","sunlight","sunset","sunbeam","lens flare","dappled sunlight"],["dim lighting","moonlight","candlelight","night","neon lights"],["bedroom","on bed","pillow","bed sheet","blanket","window","curtains"],["outdoors","garden","forest","park","grass","cloud"],["kitchen","bathroom","living room","couch","desk","chair"]];
