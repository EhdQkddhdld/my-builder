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
 const skip=new Set(['하는','되는','있는','하고','그리고','하면서','같이','오는','내리는','부는','입고','신고','쓰고','들고','채로','상태로','with','and','the']);
 const suffix=/(?:하는|되는|에서|으로|에게|처럼|까지|부터|의|을|를|이|가|은|는|에|로|한|된|며|고)$/;
 const colors={검정색:'black',검은색:'black',검정:'black',검은:'black',블랙:'black',흑색:'black',흑:'black',하얀색:'white',흰색:'white',하얀:'white',흰:'white',화이트:'white',백색:'white',백:'white',빨간색:'red',빨강색:'red',붉은색:'red',빨간:'red',빨강:'red',붉은:'red',레드:'red',진홍:'crimson',파란색:'blue',파랑색:'blue',파란:'blue',파랑:'blue',블루:'blue',하늘색:'light blue',네이비:'navy',남색:'dark blue',민트색:'mint',민트:'mint',초록색:'green',녹색:'green',초록:'green',그린:'green',핑크색:'pink',분홍색:'pink',핑크:'pink',분홍:'pink',보라색:'purple',보라:'purple',퍼플:'purple',연보라:'lavender',금발:'blonde',노란색:'yellow',노랑색:'yellow',노란:'yellow',노랑:'yellow',주황색:'orange',주황:'orange',오렌지:'orange',갈색:'brown',브라운:'brown',은색:'silver',은발:'silver',회색:'grey',그레이:'grey',베이지색:'beige',베이지:'beige',금색:'gold',골드:'gold',투명:'transparent',젖은:'wet',찢어진:'torn',시스루:'see-through',비치는:'see-through',광택:'shiny',유광:'glossy',라텍스:'latex',가죽:'leather',데님:'denim',청:'denim',니트:'knit',벨벳:'velvet',실크:'silk',줄무늬:'striped',스트라이프:'striped',체크:'plaid',물방울:'polka dot',꽃무늬:'floral',레이스:'lace',프릴:'frilled',긴:'long',짧은:'short',타이트:'tight',헐렁한:'loose',오버핏:'oversized',민소매:'sleeveless',반팔:'short sleeves',긴팔:'long sleeves'};
 const nouns={'가터벨트':'garter belt','스타킹':'thighhighs','팬티스타킹':'pantyhose','니삭스':'thighhighs','양말':'socks','셔츠':'shirt','와이셔츠':'dress shirt','블라우스':'blouse','티셔츠':'t-shirt','니트':'sweater','스웨터':'sweater','후드':'hoodie','후드티':'hoodie','가디건':'cardigan','조끼':'vest','코트':'coat','트렌치코트':'trench coat','재킷':'jacket','자켓':'jacket','블레이저':'blazer','망토':'cape','치마':'skirt','스커트':'skirt','미니스커트':'miniskirt','플리츠스커트':'pleated skirt','바지':'pants','청바지':'jeans','반바지':'shorts','레깅스':'leggings','드레스':'dress','원피스':'dress','웨딩드레스':'wedding dress','이브닝드레스':'evening gown','정장':'suit','교복':'school uniform','세일러복':'serafuku','메이드복':'maid','수영복':'swimsuit','비키니':'bikini','유카타':'yukata','기모노':'kimono','한복':'hanbok','치파오':'china dress','앞치마':'apron','속옷':'underwear','브라':'bra','팬티':'panties','란제리':'lingerie','코르셋':'corset','바디수트':'bodysuit','레오타드':'leotard','잠옷':'pajamas','장갑':'gloves','손가락장갑':'fingerless gloves','리본':'ribbon','넥타이':'necktie','나비넥타이':'bowtie','스카프':'scarf','목도리':'scarf','초커':'choker','목걸이':'necklace','귀걸이':'earrings','반지':'ring','팔찌':'bracelet','시계':'watch','벨트':'belt','가방':'bag','백팩':'backpack','우산':'umbrella','모자':'hat','베레모':'beret','캡':'baseball cap','왕관':'crown','티아라':'tiara','헤드폰':'headphones','안경':'glasses','선글라스':'sunglasses','마스크':'mask','안대':'eyepatch','구두':'shoes','하이힐':'high heels','부츠':'boots','운동화':'sneakers','로퍼':'loafers','샌들':'sandals','슬리퍼':'slippers','머리':'hair','머리카락':'hair','포니테일':'ponytail','트윈테일':'twintails','단발':'short hair','장발':'long hair','앞머리':'bangs','눈':'eyes','입술':'lips','날개':'wings','꼬리':'tail','귀':'ears','뿔':'horns','배경':'background','하늘':'sky','구름':'cloud','바다':'ocean','숲':'forest','방':'room','침대':'bed','소파':'couch','창문':'window','꽃':'flower','장미':'rose','검':'sword','총':'gun','책':'book','컵':'cup','밤':'night','낮':'day','비':'rain','눈꽃':'snow','미소':'smile','웃음':'smile','홍조':'blush','눈물':'tears','역광':'backlighting','노을':'sunset','달빛':'moonlight','햇살':'sunlight'};
 /* v5.15.0: Korean multi-word phrase interpreter (longest-first greedy match) */
 const koPhrases=[
  ['바람에 날리는 머리','floating hair'],['바람에 흩날리는 머리','floating hair'],['바람에 날리는','wind'],
  ['위에서 내려다보는','from above'],['위에서 내려다봄','from above'],['아래에서 올려다보는','from below'],['아래에서 올려다봄','from below'],
  ['눈을 감고','closed eyes'],['눈 감고','closed eyes'],['눈을 감은','closed eyes'],['눈 감은','closed eyes'],['반쯤 감은 눈','half-closed eyes'],
  ['고개를 돌리고','turning head'],['고개 돌리고','turning head'],['고개를 돌린','turning head'],['고개 돌린','turning head'],
  ['고개 숙이고','head down'],['고개 젖히고','head back'],
  ['뒤돌아보며','looking back'],['뒤돌아보는','looking back'],['뒤돌아보고','looking back'],['어깨 너머로','looking back'],
  ['비가 오는','rain'],['비 오는','rain'],['비오는','rain'],['비 내리는','rain'],['눈이 오는','snowing'],['눈 오는','snowing'],['눈 내리는','snowing'],
  ['정면 바라보는','looking at viewer'],['카메라 바라보는','looking at viewer'],['시선 회피','looking away'],['옆을 보는','looking to the side'],
  ['활짝 웃는','laughing'],['활짝 웃음','laughing'],['입 벌리고','open mouth'],['입 다물고','closed mouth'],['혀 내밀고','tongue out'],['입술 깨물고','biting own lip'],
  ['손 잡고','holding hands'],['팔짱 끼고','crossed arms'],['다리 꼬고','crossed legs'],['무릎 꿇고','kneeling'],
  ['벽에 기대어','leaning on wall'],['창문 밖','looking outside'],['허리 꺾고','arched back'],
  ['가슴 가리고','covering breasts'],['치마 들추고','skirt lift'],['옷 들추고','clothes lift'],
  ['상의 탈의','topless'],['하의 탈의','bottomless'],['젖은 옷','wet clothes'],['찢어진 옷','torn clothes'],['비치는 옷','see-through clothes'],
  ['밤 하늘','night sky'],['밤하늘','night sky'],['해 질 녘','sunset'],['노을 지는','sunset']
 ];
 const colorKeysDesc=Object.keys(colors).sort((a,b)=>b.length-a.length);
 const nounKeysDesc=Object.keys(nouns).sort((a,b)=>b.length-a.length);
 function matchColorToken(tok){
  if(Object.hasOwn(colors,tok))return colors[tok];
  const clean=tok.replace(/(?:의|은|는|이|가|을|를|에|로)$/,'');
  if(Object.hasOwn(colors,clean))return colors[clean];
  const noSaek=clean.replace(/색$/,'');
  if(noSaek&&Object.hasOwn(colors,noSaek))return colors[noSaek];
  return null;
 }
 function matchNounToken(tok,allowAscii=false){
  if(Object.hasOwn(nouns,tok))return nouns[tok];
  if(Object.hasOwn(colors,tok))return null;
  const clean=tok.replace(/(?:에서|으로|에게|처럼|까지|부터|의|을|를|이|가|은|는|에|로|과|와|랑|이랑)$/,'');
  if(Object.hasOwn(nouns,clean))return nouns[clean];
  if(allowAscii&&/^[a-z][a-z0-9-]*$/i.test(clean))return fold(clean);
  return null;
 }
 function resolveColorNoun(cVal,nVal,records){
  const direct=records.get(cVal+' '+nVal);
  if(direct)return {record:direct,tags:[direct.nai||direct.tag]};
  if(nVal.includes(' ')){
   const parts=nVal.split(' ');
   const baseNoun=parts[parts.length-1];
   const colorBase=records.get(cVal+' '+baseNoun);
   const fullNoun=records.get(nVal);
   if(colorBase&&fullNoun)return {tags:[colorBase.nai||colorBase.tag,fullNoun.nai||fullNoun.tag]};
  }
  const modRec=records.get(cVal),nounRec=records.get(nVal);
  if(modRec&&nounRec)return {tags:[modRec.nai||modRec.tag,nounRec.nai||nounRec.tag]};
  return null;
 }
 function parse(raw,syn,exactKo){
  const tokens=String(raw||'').slice(0,220).trim().split(/\s+/).filter(Boolean);
  const exclusions=[],uc=[],terms=[];
  for(const src of tokens){
   const p=src.startsWith('-')?exclusions:src.startsWith('!')?uc:terms;
   const t=fold(p===terms?src:src.slice(1));
   if(!t||skip.has(t))continue;
   const tail=t.replace(suffix,'');
   const keepExact=Object.hasOwn(syn,t)||Object.hasOwn(colors,t)||Object.hasOwn(nouns,t)||(exactKo&&typeof exactKo.has==='function'&&exactKo.has(compact(t)));
   const key=/[가-힣]/.test(t)&&tail.length>=2&&!keepExact?tail:t;
   p.push(key);
  }
  return {tokens,exclusions,uc,terms};
 }
 function compound(q,records){
  let work=fold(q);
  if(!work||!/[가-힣]/.test(work))return null;
  const resolvedTags=[];
  const resolvedRecs=[];
  const pushTag=tag=>{
   const rec=records.get(tag);
   const canon=rec?(rec.nai||rec.tag):tag;
   if(canon&&!resolvedTags.includes(canon)){
    resolvedTags.push(canon);
    if(rec)resolvedRecs.push(rec);
   }
  };
  /* 1) Phrase-level greedy extraction (e.g. '눈 감고', '비 오는', '위에서 내려다보는') */
  for(const [ko,en] of koPhrases){
   if(work.includes(ko)){
    pushTag(en);
    work=work.split(ko).join(' ').replace(/\s+/g,' ').trim();
   }
  }
  /* 2) Order-independent [color+noun] & [noun+color] + glued compound matching */
  const rawToks=work?work.split(/\s+/).filter(Boolean):[];
  const used=new Array(rawToks.length).fill(false);
  for(let i=0;i<rawToks.length;i++){
   if(used[i])continue;
   const tok=rawToks[i];
   if(skip.has(tok)){used[i]=true;continue;}
   /* 2a) Adjacent pair: [color, noun] OR [noun, color] (order-independent!) */
   if(i+1<rawToks.length&&!used[i+1]){
    const c1=matchColorToken(tok),n2=matchNounToken(rawToks[i+1],true);
    if(c1&&n2){
     const hit=resolveColorNoun(c1,n2,records);
     if(hit){hit.tags.forEach(pushTag);used[i]=used[i+1]=true;continue;}
    }
    const n1=matchNounToken(tok,true),c2=matchColorToken(rawToks[i+1]);
    if(n1&&c2){
     const hit=resolveColorNoun(c2,n1,records);
     if(hit){hit.tags.forEach(pushTag);used[i]=used[i+1]=true;continue;}
    }
   }
   /* 2b) Standalone known Korean noun first (e.g. '청바지' -> 'jeans' before glued color split) */
   const exactNoun=matchNounToken(tok,false);
   if(exactNoun&&records.has(exactNoun)&&(resolvedTags.length||rawToks.length>=2)){
    pushTag(exactNoun);used[i]=true;continue;
   }
   /* 2c) Single glued token like '검정셔츠' or '하얀치마' */
   let gluedHit=false;
   for(const ck of colorKeysDesc){
    if(tok.startsWith(ck)&&tok.length>ck.length){
     const rest=tok.slice(ck.length).replace(/^색/,'');
     const nv=matchNounToken(rest,false);
     if(nv){
      const hit=resolveColorNoun(colors[ck],nv,records);
      if(hit){hit.tags.forEach(pushTag);used[i]=true;gluedHit=true;break;}
     }
    }
   }
   if(gluedHit)continue;
  }
  if(!resolvedTags.length||!used.every(Boolean))return null;
  if(resolvedTags.length===1&&resolvedRecs.length===1){
   return {record:resolvedRecs[0]};
  }
  return {tags:resolvedTags,records:resolvedRecs};
 }
 const popBucket=(cnt,major,tag)=>cnt>0?Math.min(9,Math.max(1,Math.floor(Math.log10(cnt+1)*1.75))):major?8:tag.length<24&&!/[()]/.test(tag)&&tag.split(' ').length<=2?5:2;
 async function buildSearchInvertedIndex(records,onYield){
  const en2=new Map(),ko2=new Map(),cho2=new Map(),jamo2=new Map(),byTab=new Map(),revRelated=new Map(),revDeg=new Map();
  const byRevPop=(a,b)=>(records[b].cnt-records[a].cnt)||(records[b].pop-records[a].pop)||records[a].k.localeCompare(records[b].k);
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
   if(!r.isJunk){
    add(byTab,r.vtab,i);
    if(r.vtab!=='char'&&(r.cat==='creature'||r.sub==='eyes'))add(byTab,'char',i);
    if(r.related&&r.related.length){
     for(const relTag of r.related){
      const rk=fold(relTag);
      if(!rk||rk===r.tag)continue;
      revDeg.set(rk,(revDeg.get(rk)||0)+1);
      if(!revRelated.has(rk))revRelated.set(rk,[]);
      const arr=revRelated.get(rk);
      arr.push(i);
      if(arr.length>=96){arr.sort(byRevPop);arr.length=48;}
     }
    }
   }
   if((i&511)===511&&performance.now()-start>8){await onYield();start=performance.now();}
  }
  for(const [rk,arr] of revRelated){
   arr.sort(byRevPop);
   revRelated.set(rk,arr.slice(0,24).map(idx=>records[idx].tag));
  }
  return {en2,ko2,cho2,jamo2,byTab,revRelated,revDeg};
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
const mb572ExtraFamilies=[["outdoors","garden","forest","park","grass","cloud","blue sky","sunlight"],["kitchen","bathroom","living room","couch","desk","chair","indoors","table"],["school uniform","serafuku","sailor collar","pleated skirt","classroom","school desk","window","sunlight"],["classroom","school desk","chalkboard","window","sunlight","school uniform","curtains","after school"],["beach","ocean","wave","sand","blue sky","swimsuit","bikini","sunset","sunlight"],["swimsuit","bikini","one-piece swimsuit","school swimsuit","beach","pool","wet skin","sunlight"],["bikini","side-tie bikini bottom","string bikini","micro bikini","beach","ocean","sunglasses","sunscreen"],["pool","poolside","water","swimsuit","wet hair","sunlight","splash","reflection"],["onsen","hot spring","steam","towel","wet skin","wet hair","wood","outdoors"],["bathroom","bathtub","shower","steam","wet skin","towel","mirror","bubbles"],["maid","maid headdress","maid apron","frills","black dress","tray","indoors","mansion"],["kimono","yukata","obi","japanese clothes","festival","fireworks","night","lantern"],["hanbok","traditional clothes","hair ornament","ribbon","palace","cherry blossoms"],["china dress","qipao","side slit","hair bun","bun cover","red dress","gold trim","lantern"],["lingerie","bra","panties","lace","garter belt","stockings","bedroom","dim lighting"],["pajamas","nightgown","negligee","bed","pillow","messy hair","sleepy","morning"],["suit","business suit","necktie","dress shirt","blazer","pencil skirt","office","glasses"],["office","desk","chair","computer","window","suit","glasses","indoors"],["cafe","coffee","cup","table","window","casual","sweater","warm lighting"],["cyberpunk","neon lights","city","night","rain","glowing","futuristic","sci-fi"],["city","cityscape","skyscraper","street","night","neon lights","rain","puddle"],["rain","raining","umbrella","wet","puddle","raindrops","overcast","wet clothes"],["snow","snowing","winter","coat","scarf","gloves","visible breath","snowflakes"],["cherry blossoms","sakura","petals","spring","school uniform","blue sky","wind","sunlight"],["autumn","autumn leaves","maple leaf","park","sweater","scarf","sunset","warm lighting"],["forest","trees","sunbeam","dappled sunlight","moss","nature","fantasy","outdoors"],["night sky","starry sky","moon","full moon","milky way","moonlight","outdoors","balcony"],["sunset","orange sky","evening","dusk","twilight","backlighting","silhouette","clouds"],["fantasy","magic","glowing","sparkle","floating","cape","sword","ruins"],["armor","breastplate","pauldron","gauntlets","sword","cape","fantasy","battlefield"],["witch","witch hat","robe","broom","magic","night","moon","candles"],["angel","angel wings","halo","white dress","feathers","light rays","sky","glowing"],["demon","demon horns","demon wings","demon tail","black dress","red eyes","dark","glowing"],["cat girl","cat ears","cat tail","bell","collar","playful","paw pose","choker"],["fox girl","fox ears","fox tail","multiple tails","kimono","shrine","autumn leaves"],["bunny girl","playboy bunny","bunny ears","leotard","fishnet pantyhose","cuffs","bowtie"],["elf","pointy ears","long hair","forest","fantasy","dress","bow (weapon)"],["glasses","round eyewear","semi-rimless eyewear","adjusting eyewear","smart","book","library"],["sunglasses","beach","summer","cool","sunlight","hat","casual"],["headphones","around neck","music","hoodie","street","casual","city"],["choker","necklace","earrings","collarbone","bare shoulders","portrait","jewelry"],["ribbon","hair ribbon","neck ribbon","bow","frills","lace","cute"],["ponytail","high ponytail","side ponytail","hair tie","sporty","neck","bare shoulders"],["twintails","long hair","hair ribbon","cute","school uniform","frills"],["short hair","bob cut","pixie cut","hairpin","ears","neck","casual"],["long hair","very long hair","flowing hair","floating hair","wind","hair over shoulder"],["braid","single braid","twin braids","side braid","french braid","hair ornament"],["bun","hair bun","double bun","hairpin","yukata","china dress"],["blonde hair","blue eyes","sunlight","fair skin","long hair","princess"],["silver hair","white hair","red eyes","moonlight","cool","mysterious"],["black hair","long hair","hime cut","school uniform","kimono","red eyes"],["pink hair","twintails","cute","pastel","ribbon","smile"],["blue hair","aqua eyes","cool","water","short hair","night"],["red hair","green eyes","fiery","confident","ponytail","jacket"],["sweat","heavy breathing","flushed","blush","wet skin","steam","after sex"],["steam","fog","mist","haze","atmosphere","onsen","bathroom","backlighting"],["petals","flower","rose","cherry blossoms","falling petals","sparkle","wind"],["sparkle","light particles","glowing","bokeh","lens flare","magic","dreamy"],["fire","flames","sparks","embers","dramatic lighting","orange lighting","battle"],["water","water drop","splash","reflection","ripple","wet","ocean","pool"],["blood","wounded","bandage","dark","dramatic","battle","torn clothes"],["kiss","kissing","french kiss","hug","embrace","holding hands","couple","blush"],["hug","embrace","hug from behind","holding hands","warm","smile","couple"],["holding hands","interlocked fingers","walking","couple","sunset","smile"],["leaning","leaning back","leaning forward","leaning on wall","relaxed","casual"],["stretching","arms up","yawning","morning","bedroom","sunlight","pajamas"],["reading","book","library","glasses","sitting","window","quiet","tea"],["eating","food","cake","ice cream","cafe","smile","holding cup"],["mirror","reflection","bathroom","bedroom","looking at mirror","selfie"],["window","sitting in window","looking out window","window light","curtains","indoors"],["balcony","railing","night","cityscape","wind","moonlight","leaning forward"],["car","car interior","driving","night","city","window","rain"],["train","train interior","window","school uniform","sunset","sitting","headphones"],["rooftop","fence","sky","clouds","wind","school uniform","sunset","hair blowing"],["shrine","torii","japanese architecture","kimono","cherry blossoms","lantern","steps"],["library","bookshelf","book","glasses","warm lighting","desk","quiet"]];
const mb560Antonyms=[
 ["outdoors","indoors"],["day","night"],["sunlight","night"],["sunlight","moonlight"],
 ["smile","frown"],["smile","crying"],["smile","angry"],["happy","sad"],["happy","crying"],
 ["open mouth","closed mouth"],["open eyes","closed eyes"],["looking at viewer","looking away"],
 ["standing","sitting"],["standing","lying"],["standing","kneeling"],["sitting","lying"],
 ["short hair","long hair"],["short hair","very long hair"],["nude","fully clothed"],
 ["monochrome","colorful"],["greyscale","colorful"],["wet","dry"],
 ["close-up","wide shot"],["close-up","full body"],["portrait","full body"],["portrait","wide shot"],
 ["solo","multiple girls"],["solo","multiple boys"],["solo","2girls"],["solo","group"],
 ["straight-on","from behind"],["pov","third-person"],
 ["long sleeves","short sleeves"],["long sleeves","sleeveless"],["short sleeves","sleeveless"],
 ["raincoat","rain poncho"],["completely nude","fully clothed"],["completely nude","school uniform"],
 ["miniskirt","long skirt"],["white dress","black dress"],["white gloves","black gloves"],
 ["ponytail","twintails"],["glasses","sunglasses"],["high heels","sneakers"]
];

/* My Builder v5.10.1: verified search-only aliases separated from displayName */
const mb5101SearchAliases={
 '긴팔':['long sleeves'],'긴소매':['long sleeves'],'긴 소매':['long sleeves'],
 '반팔':['short sleeves'],'짧은소매':['short sleeves'],'짧은 소매':['short sleeves'],
 '민소매':['sleeveless'],'나시':['sleeveless'],
 '비옷':['raincoat','rain poncho'],'우비':['raincoat','rain poncho'],'레인코트':['raincoat'],
 '전라':['completely nude','nude'],'ㅈㄹ':['completely nude','nude'],
 '올누드':['completely nude','nude'],'완전나체':['completely nude'],'완전 나체':['completely nude'],
 '빨간드레스':['red dress'],'빨강드레스':['red dress'],'붉은드레스':['red dress'],
 '검은드레스':['black dress'],'블랙드레스':['black dress'],
 '하얀드레스':['white dress'],'흰드레스':['white dress'],
 '하얀장갑':['white gloves'],'흰장갑':['white gloves'],'검은장갑':['black gloves'],
 '기차역':['train station'],'철도역':['train station'],
 '긴머리':['long hair'],'장발':['long hair'],'단발':['short hair'],'단발머리':['short hair'],
 '금발':['blonde hair'],'금발머리':['blonde hair'],'은발':['silver hair'],'은발머리':['silver hair'],
 '흑발':['black hair'],'검은머리':['black hair'],
 '포니테일':['ponytail','high ponytail','side ponytail'],
 '미소':['smile'],'웃음':['smile'],'눈물':['tears'],'홍조':['blush'],'윙크':['one eye closed'],
 '안경':['glasses'],'선글라스':['sunglasses'],'헤드폰':['headphones'],'우산':['umbrella'],
 '치마':['skirt'],'미니스커트':['miniskirt'],'플리츠스커트':['pleated skirt'],
 '청바지':['jeans'],'반바지':['shorts'],'후드티':['hoodie'],'스웨터':['sweater'],'가디건':['cardigan'],
 '교복':['school uniform'],'수영복':['swimsuit'],'비키니':['bikini'],
 '기모노':['kimono'],'유카타':['yukata'],'한복':['hanbok'],'메이드복':['maid'],
 '교실':['classroom'],'침실':['bedroom'],'도서관':['library'],'카페':['cafe'],
 '바닷가':['beach'],'해변':['beach'],'밤하늘':['night sky'],'노을':['sunset'],
 '역광':['backlighting'],'햇살':['sunlight'],'달빛':['moonlight'],
 '전신':['full body'],'상반신':['upper body'],'클로즈업':['close-up'],
 '뒤모습':['from behind'],'옆모습':['from side'],'위에서':['from above'],'아래에서':['from below'],'1인칭':['pov'],
 '서있기':['standing'],'앉아있기':['sitting'],'누워있기':['lying'],'무릎꿇기':['kneeling']
};

const mb577SceneFamilies=[
 // pose
 ["missionary",["mating press","leg lock","legs up","spread legs","on back"],["ahegao","sweat","cum in pussy","pov","from above"]],
 ["doggystyle",["sex from behind","prone bone","standing doggystyle","all fours","bent over"],["arched back","looking back","ass focus","from behind","cum in pussy"]],
 ["cowgirl position",["reverse cowgirl position","girl on top","straddling","sitting on lap"],["arched back","breast focus","from below","sweat","ahegao"]],
 ["reverse cowgirl position",["cowgirl position","girl on top","straddling","squatting"],["ass focus","looking back","from behind","arched back","sweat"]],
 ["mating press",["missionary","folded","legs up","leg lock","spread legs"],["ahegao","cum in pussy","sweat","heart-shaped pupils","pussy juice"]],
 ["standing sex",["standing doggystyle","wall sex","leg lift","carried sex","bent over"],["sweat","arched back","from behind","open mouth","partially undressed"]],
 ["spooning",["lying","on side","hugging from behind","leg lift"],["blush","half-closed eyes","sweat","looking back","intimate"]],
 ["lotus position",["sitting on lap","girl on top","hugging","leg lock"],["blush","kiss","sweat","half-closed eyes","close-up"]],
 ["fellatio",["deepthroat","irrumatio","licking penis","kneeling","handjob"],["saliva","looking up","pov","tears","facial"]],
 ["paizuri",["breast press","cleavage","kneeling","fellatio"],["breast focus","saliva","looking up","pov","cum on breasts"]],
 ["handjob",["fellatio","stroking","kneeling","sitting"],["looking at viewer","blush","saliva","pov","cum"]],
 ["cunnilingus",["spread legs","lying","facesitting","oral"],["pussy juice","ahegao","arched back","blush","sweat"]],
 ["footjob",["barefoot","feet","sitting","lying"],["pov","foot focus","smirk","looking at viewer","cum"]],
 ["facesitting",["straddling","sitting","cunnilingus","squatting"],["ass focus","from below","smirk","looking down","pussy juice"]],
 ["double penetration",["spitroast","threesome","anal","vaginal"],["ahegao","sweat","cum","tongue out","tears"]],
 ["spitroast",["double penetration","doggystyle","fellatio","all fours"],["ahegao","saliva","sweat","tears","cum"]],
 ["anal",["doggystyle","all fours","spread ass","sex from behind"],["cum in ass","ass focus","ahegao","sweat","tears"]],
 ["tentacle sex",["tentacles","all tied up","suspended","bondage"],["ahegao","saliva","sweat","torn clothes","tears"]],
 ["masturbation",["fingering","spread legs","lying","on back"],["blush","pussy juice","half-closed eyes","sweat","embarrassed"]],
 ["bondage",["shibari","tied up","arms behind back","blindfold","gag"],["sweat","tears","embarrassed","blush","partially undressed"]],
 ["after sex",["lying","on back","exhausted","panting"],["cum","sweat","pussy juice","messy hair","half-closed eyes"]],
 ["69",["fellatio","cunnilingus","lying","oral"],["saliva","pussy juice","sweat","from side","nude"]],
 // undress
 ["nude",["completely nude","topless","bottomless","undressing"],["sweat","wet skin","blush","from behind","full body"]],
 ["topless",["bare breasts","open shirt","shirt lift","nipples","undressing"],["breast focus","blush","sweat","embarrassed","half-closed eyes"]],
 ["bottomless",["no panties","panty pull","skirt lift","bare legs"],["crotch focus","ass focus","blush","embarrassed","pussy juice"]],
 ["skirt lift",["pleated skirt","miniskirt","panties","panty peek","panty pull"],["crotch focus","from below","blush","embarrassed","looking at viewer"]],
 ["clothes lift",["shirt lift","skirt lift","underboob","stomach","navel"],["blush","embarrassed","breast focus","from below","sweat"]],
 ["shirt lift",["clothes lift","underboob","bra","bare breasts","navel"],["breast focus","blush","embarrassed","looking at viewer","sweat"]],
 ["panty pull",["panties aside","panties around one leg","skirt lift","bottomless"],["crotch focus","blush","embarrassed","pussy juice","from below"]],
 ["panties aside",["panty pull","panties","bottomless","skirt lift"],["crotch focus","pussy juice","blush","embarrassed","spread legs"]],
 ["partially undressed",["open clothes","shirt lift","panty pull","clothes pull","undressing"],["blush","sweat","embarrassed","messy hair","half-closed eyes"]],
 ["torn clothes",["battle damage","shredded clothes","partially undressed","open clothes"],["sweat","wet skin","blush","embarrassed","messy hair"]],
 ["open clothes",["open shirt","open jacket","cleavage","partially undressed"],["breast focus","blush","sweat","looking at viewer","cowboy shot"]],
 ["see-through",["wet clothes","sheer","translucent","lingerie","white shirt"],["wet skin","sweat","blush","backlighting","nipples"]],
 // expr
 ["ahegao",["torogao","rolling eyes","tongue out","heart-shaped pupils","half-closed eyes"],["saliva","sweat","tears","blush","close-up"]],
 ["torogao",["ahegao","half-closed eyes","blush","open mouth","heart-shaped pupils"],["sweat","saliva","blush","close-up","arched back"]],
 ["blush",["full-face blush","embarrassed","flustered","shy","looking away"],["sweat","half-closed eyes","close-up","biting own lip","tears"]],
 ["embarrassed",["blush","flustered","covering breasts","looking away","shy"],["sweat","tears","skirt lift","partially undressed","close-up"]],
 ["half-closed eyes",["torogao","bedroom eyes","heavy breathing","open mouth","blush"],["sweat","saliva","close-up","arched back","messy hair"]],
 ["tears",["crying","tearing up","blush","trembling","half-closed eyes"],["ahegao","saliva","sweat","close-up","embarrassed"]],
 ["biting own lip",["blush","half-closed eyes","embarrassed","parted lips"],["close-up","sweat","looking at viewer","arched back","flustered"]],
 ["tongue out",["ahegao","saliva","licking","open mouth","heart-shaped pupils"],["saliva","sweat","close-up","fellatio","facial"]],
 ["heart-shaped pupils",["ahegao","torogao","blush","tongue out","half-closed eyes"],["saliva","sweat","close-up","mating press","cum"]],
 ["looking back",["looking over shoulder","glancing back","eye contact","blush"],["from behind","doggystyle","ass focus","arched back","cowboy shot"]],
 // action
 ["arched back",["bending back","on back","all fours","stretching"],["ahegao","sweat","half-closed eyes","doggystyle","cowgirl position"]],
 ["spread legs",["legs apart","legs up","m-legs","lying","sitting"],["crotch focus","pussy juice","blush","bottomless","missionary"]],
 ["legs up",["spread legs","leg lock","on back","mating press"],["missionary","sweat","ahegao","crotch focus","cum in pussy"]],
 ["all fours",["on hands and knees","bent over","kneeling","doggystyle"],["from behind","ass focus","arched back","looking back","sex from behind"]],
 ["grabbing sheets",["gripping","on bed","lying","arched back"],["sweat","ahegao","tears","half-closed eyes","bed sheet"]],
 ["arms up",["hands up","stretching","armpits","arms behind head"],["breast focus","shirt lift","cowboy shot","sweat","blush"]],
 ["arms behind back",["bound wrists","tied up","leaning forward","standing"],["bondage","from behind","blush","embarrassed","cowboy shot"]],
 ["covering breasts",["covering body","arm cover","hands on chest","embarrassed"],["topless","nude","blush","embarrassed","looking away"]],
 // fx
 ["cum",["cum in pussy","cum on body","cum on breasts","facial","excessive cum"],["ahegao","sweat","after sex","pussy juice","saliva"]],
 ["cum in pussy",["creampie","cum overflow","cum","pussy juice"],["mating press","missionary","doggystyle","ahegao","crotch focus"]],
 ["cum in ass",["anal","cum overflow","cum","spread ass"],["doggystyle","ass focus","from behind","ahegao","sweat"]],
 ["facial",["cum on face","cum in mouth","cum on tongue","cum"],["ahegao","tongue out","saliva","close-up","fellatio"]],
 ["pussy juice",["wet","dripping","cum in pussy","crotch"],["spread legs","crotch focus","bottomless","masturbation","ahegao"]],
 ["saliva",["saliva trail","drooling","tongue out","open mouth"],["ahegao","fellatio","kiss","close-up","sweat"]],
 ["sweat",["sweatdrop","glistening skin","wet skin","steaming body"],["after sex","arched back","half-closed eyes","ahegao","wet clothes"]],
 ["wet skin",["sweat","wet hair","water drop","glistening skin"],["wet clothes","see-through","nude","swimsuit","backlighting"]],
 // shot
 ["cowboy shot",["upper body","full body","thighs","knees up"],["looking at viewer","open clothes","arms up","school uniform","lingerie"]],
 ["close-up",["portrait","face focus","eye focus","depth of field"],["blush","ahegao","half-closed eyes","saliva","biting own lip"]],
 ["from below",["low angle","looking down","foreshortening","upskirt"],["skirt lift","cowgirl position","facesitting","crotch focus","full body"]],
 ["from above",["high angle","looking up","bird's-eye view","pov"],["missionary","mating press","fellatio","lying","spread legs"]],
 ["from behind",["back","looking back","over shoulder","ass focus"],["doggystyle","all fours","standing sex","arched back","nude"]],
 ["pov",["first-person view","pov hands","looking at viewer","foreshortening"],["missionary","fellatio","paizuri","handjob","cowgirl position"]],
 ["ass focus",["from behind","hip focus","panties","spread ass"],["doggystyle","reverse cowgirl position","all fours","looking back","bottomless"]],
 ["breast focus",["cleavage","paizuri","underboob","sideboob"],["topless","shirt lift","lingerie","cowgirl position","sweat"]],
 ["crotch focus",["panties","panty peek","pussy","spread legs"],["skirt lift","panty pull","panties aside","pussy juice","cum in pussy"]],
 // cloth
 ["school uniform",["serafuku","pleated skirt","blazer","necktie","white shirt"],["skirt lift","panty peek","classroom","cowboy shot","blush"]],
 ["lingerie",["bra","panties","babydoll","garter belt","lace trim"],["bedroom","on bed","breast focus","blush","partially undressed"]],
 ["black pantyhose",["pantyhose","torn pantyhose","thighhighs","garter belt"],["skirt lift","office lady","high heels","legs up","crotch focus"]],
 ["garter belt",["thighhighs","lingerie","stockings","black pantyhose"],["bedroom","partially undressed","crotch focus","cowboy shot","blush"]],
 ["maid",["maid headdress","maid apron","frills","thighhighs"],["skirt lift","blush","looking at viewer","curtsy","cowboy shot"]],
 ["bunny girl",["playboy bunny","bunny ears","leotard","black pantyhose","wrist cuffs"],["breast focus","ass focus","looking back","blush","cowboy shot"]],
 ["swimsuit",["bikini","one-piece swimsuit","micro bikini","school swimsuit"],["wet skin","sweat","beach","poolside","cowboy shot"]],
 ["china dress",["qipao","side slit","high slit","bare thighs"],["ass focus","looking back","cowboy shot","blush","thighhighs"]],
 ["office lady",["pencil skirt","dress shirt","blazer","black pantyhose","high heels"],["skirt lift","open shirt","glasses","cowboy shot","desk"]],
 ["kimono",["yukata","obi","open kimono","japanese clothes"],["partially undressed","off shoulder","blush","traditional room","looking back"]]
];
