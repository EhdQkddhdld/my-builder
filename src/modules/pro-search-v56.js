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
 const colors={검정:'black',검은:'black',블랙:'black',흑:'black',하얀:'white',흰:'white',화이트:'white',백:'white',빨간:'red',빨강:'red',레드:'red',진홍:'crimson',파란:'blue',파랑:'blue',블루:'blue',하늘색:'light blue',네이비:'navy',남색:'dark blue',민트:'mint',초록:'green',녹색:'green',그린:'green',핑크:'pink',분홍:'pink',보라:'purple',퍼플:'purple',연보라:'lavender',금발:'blonde',노란:'yellow',노랑:'yellow',주황:'orange',오렌지:'orange',갈색:'brown',브라운:'brown',은색:'silver',은발:'silver',회색:'grey',그레이:'grey',베이지:'beige',금색:'gold',골드:'gold',투명:'transparent',젖은:'wet',찢어진:'torn',시스루:'see-through',비치는:'see-through',광택:'shiny',유광:'glossy',라텍스:'latex',가죽:'leather',데님:'denim',청:'denim',니트:'knit',벨벳:'velvet',실크:'silk',줄무늬:'striped',스트라이프:'striped',체크:'plaid',물방울:'polka dot',꽃무늬:'floral',레이스:'lace',프릴:'frilled',긴:'long',짧은:'short',타이트:'tight',헐렁한:'loose',오버핏:'oversized',민소매:'sleeveless',반팔:'short sleeves',긴팔:'long sleeves'};
 const nouns={'가터벨트':'garter belt','스타킹':'thighhighs','팬티스타킹':'pantyhose','니삭스':'thighhighs','양말':'socks','셔츠':'shirt','블라우스':'blouse','티셔츠':'t-shirt','니트':'sweater','스웨터':'sweater','후드':'hoodie','후드티':'hoodie','가디건':'cardigan','조끼':'vest','코트':'coat','트렌치코트':'trench coat','재킷':'jacket','블레이저':'blazer','망토':'cape','치마':'skirt','미니스커트':'miniskirt','플리츠스커트':'pleated skirt','바지':'pants','청바지':'jeans','반바지':'shorts','레깅스':'leggings','드레스':'dress','원피스':'dress','웨딩드레스':'wedding dress','이브닝드레스':'evening gown','정장':'suit','교복':'school uniform','세일러복':'sailor uniform','메이드복':'maid','수영복':'swimsuit','비키니':'bikini','유카타':'yukata','기모노':'kimono','한복':'hanbok','치파오':'china dress','앞치마':'apron','속옷':'underwear','브라':'bra','팬티':'panties','란제리':'lingerie','코르셋':'corset','바디수트':'bodysuit','레오타드':'leotard','잠옷':'pajamas','장갑':'gloves','손가락장갑':'fingerless gloves','리본':'ribbon','넥타이':'necktie','나비넥타이':'bowtie','스카프':'scarf','목도리':'scarf','초커':'choker','목걸이':'necklace','귀걸이':'earrings','반지':'ring','팔찌':'bracelet','시계':'watch','벨트':'belt','가방':'bag','백팩':'backpack','우산':'umbrella','모자':'hat','베레모':'beret','캡':'cap','왕관':'crown','티아라':'tiara','헤드폰':'headphones','안경':'glasses','선글라스':'sunglasses','마스크':'mask','안대':'eyepatch','구두':'shoes','하이힐':'high heels','부츠':'boots','운동화':'sneakers','로퍼':'loafers','샌들':'sandals','슬리퍼':'slippers','머리':'hair','머리카락':'hair','포니테일':'ponytail','트윈테일':'twintails','단발':'short hair','장발':'long hair','앞머리':'bangs','눈':'eyes','입술':'lips','날개':'wings','꼬리':'tail','귀':'ears','뿔':'horns','배경':'background','하늘':'sky','구름':'clouds','바다':'ocean','숲':'forest','방':'room','침대':'bed','소파':'sofa','창문':'window','꽃':'flowers','장미':'rose','검':'sword','총':'gun','책':'book','컵':'cup'};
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
