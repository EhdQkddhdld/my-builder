/* NAI Builder Codex Taxonomy & Korean Synonym Rules (Team 3: Codex/Taxonomy Owner)
 * Pure data & classification module: ZERO DOM, ZERO localStorage, ZERO UI state mutations.
 * Exposed as window.MB_CODEX_TAXONOMY in browser and module.exports in Node.js (for tools/lint_codex_ko.py).
 */
(function initMbCodexTaxonomy(root){
 'use strict';
 const normTaxKey=s=>String(s||'').toLowerCase().trim().replace(/\s+/g,'_');

  const TAB_SEARCH_META={
   pose:{
    label:'체위',
    placeholder:'체위 검색',
    quick:[['sex','성행위'],['vaginal','질내 삽입'],['anal','애널섹스'],['double penetration','이중 삽입'],['missionary','정상위'],['doggystyle','도기스타일 후배위'],['cowgirl position','마주보는 기승위'],['standing sex','입위 (선 자세)'],['fellatio','펠라치오'],['sitting on face','얼굴에 앉기'],['mating press','메이팅 프레스'],['spitroast','양쪽 동시 삽입 (스핏로스트)']],
    cats:['pose'],subs:['interaction','combat']
   },
   shot:{
    label:'샷·구도',
    placeholder:'카메라 · 구도 검색',
    quick:[['cowboy shot','카우보이 샷'],['upper body','상반신'],['full body','전신'],['close-up','클로즈업'],['wide shot','와이드 샷'],['straight-on','정면'],['from side','옆모습'],['from behind','뒷모습'],['from above','위에서 내려다보기'],['from below','아래에서 올려다보기'],['pov','1인칭 시점'],['dutch angle','더치 앵글']],
    cats:['pose','몸의 자세'],subs:['camera','카메라']
   },
   cloth:{
    label:'의상',
    placeholder:'의상 · 속옷 검색',
    quick:[['school uniform','교복'],['lingerie','란제리'],['thighhighs','사이하이 삭스'],['kimono','기모노'],['apron','앞치마'],['swimsuit','수영복']],
    cats:['clothing'],subs:[]
   },
   expr:{
    label:'표정·시선',
    placeholder:'표정 · 시선 검색',
    quick:[['blush','홍조'],['ahegao','아헤가오'],['half-closed eyes','반쯤 감은 눈'],['tears','눈물'],['open mouth','입 벌리기'],['looking at viewer','시선 정면'],['looking back','뒤돌아보기'],['flustered','허둥지둥 당황'],['smile','미소'],['biting own lip','입술 깨물기']],
    cats:['pose','몸의 자세'],subs:['expression','eyes']
   },
   undress:{
    label:'탈의·노출',placeholder:'탈의·노출 검색',cats:['clothing'],subs:[],
    quick:[['nude','나체'],['completely nude','완전 나체'],['topless','상의 탈의'],['bottomless','하의 미착용'],['skirt lift','치마 들추기'],['clothes lift','옷 들추기'],['panty pull','팬티 내리기'],['panties aside','팬티 밀기'],['partially undressed','반쯤 벗은'],['open clothes','열린 옷'],['torn clothes','찢어진 옷'],['no panties','노팬티']]
   },
   action:{
    label:'동작',placeholder:'동작 · 자세 검색',cats:['pose'],subs:[],
    quick:[['arms up','양팔 들기'],['hands up','양손 들기'],['arms behind back','양팔 등 뒤로'],['sheet grab','시트 잡기'],['covering breasts','가슴 가리기'],['spread legs','다리 넓게 벌리기'],['legs up','양다리 들기'],['leg lock','레그락'],['all fours','네 발 기기'],['kneeling','무릎 꿇기'],['squatting','쪼그려 앉기'],['arched back','활처럼 휜 등']]
   },
   uc:{
    label:'제외 (UC)',placeholder:'제외할 태그 검색',cats:['other'],subs:[],
    quick:[['censored','검열 처리'],['mosaic censoring','모자이크'],['bar censor','검열 막대'],['watermark','워터마크'],['speech bubble','말풍선'],['lowres','저해상도'],['bad anatomy','인체 오류'],['bad hands','잘못 그린 손'],['deformed','기형 · 형태 붕괴'],['bad proportions','어색한 비율'],['extra digits','여분의 손발가락'],['logo','로고']]
   },
   fx:{
    label:'효과',
    placeholder:'체액 · 효과 검색',
    quick:[['sweat','땀'],['cum','정액'],['pussy juice','애액'],['saliva','침'],['glossy skin','윤기 피부'],['steam','증기'],['wet','젖음'],['motion lines','효과선'],['water droplets','맺힌 물방울'],['blurry','블러']],
    cats:['pose','몸의 자세'],subs:['physiological','kinetic','anatomy']
   },
   env:{
    label:'배경',
    placeholder:'장소 · 배경 검색',
    quick:[['bedroom','침실'],['on bed','침대 위'],['hotel room','호텔 객실'],['bathroom','욕실'],['classroom','교실'],['onsen','온천'],['couch','소파'],['desk','책상'],['window','창문'],['mirror','거울']],
    cats:['scenery','equipment','creature'],subs:['setting','props','handheld','weapon','animal']
   },
   light:{
    label:'조명·분위기',
    placeholder:'조명 · 분위기 검색',
    quick:[['backlighting','역광'],['shadow','그림자'],['sunlight','햇빛'],['sunset','일몰'],['night','밤'],['dim lighting','어두운 조명'],['moonlight','달빛'],['rain','비'],['glowing','발광'],['lens flare','렌즈 플레어']],
    cats:['scenery','풍경화'],subs:['atmosphere','shading','style','complexity']
   },
   cloth_all:{
    label:'의상·노출',
    placeholder:'의상·탈의 검색',
    quick:[['school uniform','교복'],['lingerie','란제리'],['thighhighs','사이하이 삭스'],['swimsuit','수영복'],['nude','나체'],['topless','상의 탈의'],['skirt lift','치마 들추기'],['open clothes','열린 옷']],
    cats:['clothing'],subs:[]
   },
   all:{
    label:'전체 검색',
    placeholder:'4.1만 전체 도감 검색',
    quick:[['highres','고해상도'],['absurdres','초고해상도'],['scenery','풍경화'],['solo','솔로'],['1girl','여자 1명'],['hetero','남녀 커플 (이성)'],['yuri','백합 (장르)'],['tentacles','촉수']],
    cats:[],subs:[]
   }
  };

  const KO_SYNONYM_MAP = {
   '도기':['doggystyle','standing doggystyle'],'도기스타일':['doggystyle','standing doggystyle'],
   '카우걸':['cowgirl position'],'미셔너리':['missionary'],'핸드잡':['handjob'],
   '페니스':['penis'],'자지':['penis'],'보지':['pussy'],'클리':['clitoris'],'클리토리스':['clitoris'],
   '유두':['nipples'],'젖꼭지':['nipples'],'사정':['ejaculation','cum'],'트윈테일':['twintails'],'포니테일':['ponytail'],
  // 1) 체위 · 성행위
  '섹스':['sex','vaginal'], '성행위':['sex','vaginal'], '삽입':['vaginal'],
  '질내':['vaginal'], '질내삽입':['vaginal'], '질내결합':['vaginal'],
  '애널':['anal'], '항문':['anal'], '이중삽입':['double penetration'], '양면삽입':['spitroast'],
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
  '본디지':['bondage','shibari'], '구속':['bound','bondage'], '스팽킹':['spanking'],
  '키스':['kiss','french kiss'], '딥키스':['french kiss','kiss'], '백허그':['hug from behind'], '뒤에서안기':['hug from behind'], '포옹':['hug'],
  '애무':['groping'], '가슴만지기':["grabbing another's breast"], '사후':['after sex','afterglow'],
  '질싸':['cum in pussy'], '콘돔':['condom'], '딜도':['dildo'], '바이브':['vibrator'], '분수':['female ejaculation'],

  // 2) 샷 · 카메라 · 구도
  '반신':['cowboy shot','upper body'], '카우보이':['cowboy shot'], '상반신':['upper body','cowboy shot'],
  '하반신':['lower body'], '전신':['full body'], '풀샷':['full body'], '얼굴':['portrait','close-up'],
  '클로즈업':['close-up'], '초근접':['close-up'], '와이드':['wide shot'], '원경':['wide shot'],
  '1인칭':['pov','pov hands'], '시점':['pov'], '정면':['straight-on'],
  '측면':['from side','profile'], '옆에서':['from side'], '옆모습':['from side','profile'], '옆얼굴':['profile'],
  '후방':['from behind'], '뒤에서':['from behind'], '뒷모습':['from behind'],
  '부감':['from above'], '위에서':['from above'], '하이앵글':['from above'],
  '로우앵글':['from below'], '아래서':['from below'], '아래에서':['from below'],
  '기울임':['dutch angle'], '더치앵글':['dutch angle'], '아웃포커싱':['depth of field','blurry background'],
  '보케':['bokeh','depth of field','shallow depth of field'], '어안':['fisheye'],
  '탑다운':['from directly above','top-down','overhead shot','from above'], '탑다운뷰':['from directly above','top-down','overhead shot','from above'],
  '오버헤드':['overhead shot','from directly above','from above'], '버즈아이':["bird's-eye view",'from above'],
  '웜즈아이':["worm's-eye view",'from below'], '아이레벨':['eye-level'], '쿼터뷰':['isometric'],
  '시네마틱':['cinematic composition','widescreen'], '광각':['wide-angle lens'], '망원':['telephoto lens'],

  // 3) 의상 · 속옷 · 소품
  '교복':['school uniform','serafuku'], '세라복':['serafuku'], '메이드':['maid','maid headdress'],
  '바니걸':['playboy bunny'], '수영복':['swimsuit','bikini'], '비키니':['bikini'],
  '스쿠미즈':['school swimsuit'], '레오타드':['leotard'], '기모노':['kimono','japanese clothes'],
  '유카타':['yukata'], '치파오':['china dress'], '드레스':['dress'], '원피스':['dress'],
  '치마':['skirt','pleated skirt','miniskirt'], '셔츠':['shirt','white shirt'], '반바지':['shorts'],
  '정장':['suit','business suit'], '오피스':['office lady','pencil skirt'], '간호사':['nurse'],
  '수녀':['nun'], '무녀':['miko'], '앞치마':['apron'], '갑옷':['armor'],
  '속옷':['underwear','lingerie','panties','bra'], '란제리':['lingerie'], '팬티':['panties'], '브라':['bra'],
  '스타킹':['pantyhose','thighhighs'], '검스':['black pantyhose','black thighhighs'], '흰스':['white pantyhose','white thighhighs'],
  '니삭스':['thighhighs','kneehighs'], '망사':['fishnets','fishnet pantyhose'], '가터':['garter straps','garter belt'],
  '초커':['choker'], '안경':['glasses'], '선글라스':['sunglasses'], '안대':['eyepatch','blindfold'], '마스크':['mouth mask','mask'],

  // 4) 탈의 · 노출
  '알몸':['nude','completely nude'], '전라':['completely nude','nude'], '누드':['nude'],
  '상탈':['topless'], '상의탈의':['topless'], '하탈':['bottomless'], '하의탈의':['bottomless'],
  '반탈의':['partially undressed','clothes pull'], '탈의':['undressing','partially undressed'],
  '치마들침':['skirt lift'], '옷올림':['clothes lift','shirt lift'], '팬티젖힘':['panties aside'],
  '팬티내림':['panty pull'], '노브라':['no bra'], '노팬티':['no panties'],
  '찢어진옷':['torn clothes'], '시스루':['see-through clothes'], '젖은옷':['wet clothes'],
  '흐트러짐':['disheveled','messy hair'], '유두노출':['nipples','nipple slip'], '가슴골':['cleavage'],
  '옆가슴':['sideboob'], '밑가슴':['underboob'], '유륜':['areolae'], '음모':['pubic hair'], '살눌림':['skindentation'],

  // 5) 표정 · 시선 · 입
  '홍조':['blush'], '부끄':['blush','embarrassed'], '당황':['flustered','embarrassed'],
  '아헤가오':['ahegao'], '떡실신':['ahegao','mind break','rolling eyes'], '절정':['orgasm','ahegao'],
  '눈물':['tears','crying'], '울음':['crying','tears'], '미소':['smile'], '웃음':['smile','grin'],
  '무표정':['expressionless'], '경멸':['disgust'], '혐오':['disgust'],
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
  '땀':['sweat'], '정액':['cum'], '질내사정':['cum in pussy'], '얼굴사정':['facial'],
  '애액':['pussy juice'], '침':['saliva','drooling'], '타액':['saliva','saliva trail'], '김':['steam'],
  '침대':['on bed','bed','bedroom'], '침실':['bedroom'], '호텔':['hotel room','love hotel'],
  '욕실':['bathroom'], '화장실':['bathroom','toilet'], '교실':['classroom'], '온천':['onsen'],
  '소파':['couch'], '책상':['desk'], '거울':['mirror'], '창문':['window'],
  '역광':['backlighting'], '노을':['sunset'], '석양':['sunset'], '밤':['night'], '달빛':['moonlight'],
  '비':['rain','wet'], '어두운조명':['dim lighting','dark'], '그림자':['shadow'],
  '투명배경':['transparent background'], '단색배경':['simple background','white background'],
  '모자이크':['mosaic censoring','censored'], '검열':['censored','bar censor'], '워터마크':['watermark'],
  // v5.21.15: 서브컬처 핵심 검색어 8종 보강
  '부카케':['bukkake','imminent bukkake','simulated bukkake','facial'], '붓카케':['bukkake','facial'],
  '얼싸':['facial','cum on face','bukkake'], '오나홀':['artificial vagina','onahole job'],
  '고쿤':['gokkun','cum in mouth'], '꿀꺽':['gokkun'],
  '들박':['standing carry','suspended congress'], '에키벤':['standing carry','suspended congress'],
  '보테배':['pregnant','stomach bulge'], '보테바라':['pregnant','stomach bulge'],
  '개목걸이':['collar','animal collar','leash'], '능욕':['molestation','humiliation']
  };
  const HARD_JUNK=/(?:^|_)(?:commentary|translation_request|translated|check_translation|partially_translated|bad_(?:id|pixiv_id|twitter_id|link|source)|source_request|non-web_source|commission|variant_set|image_sample|md5_mismatch|revision|rescan|upscaled|check_commentary|missing_commentary|untranslatable_commentary|photoshop_\(medium\)|clip_studio_paint|ibispaint|procreate|paid_reward|patreon_reward|fanbox_reward|gumroad_reward|skeb_commission|username|twitter_logo|weibo_logo|patreon_logo|web_address|credits|credits_page|creator_connection|artist_self-reference|check_character|tagme|third-party_edit|artist_request|copyright_request|absurd_filesize)(?:$|_)/;
  const VIRTUAL_RULES=[
   ['uc',/^(?:censored|bar_censor|mosaic_censoring|convenient_censoring|out-of-frame_censoring|heart_censor|watermark|signature|artist_name|artist_logo|character_signature|logo|dated|lowres|worst_quality|bad_quality|bad_anatomy|bad_hands|bad_feet|bad_proportions|deformed|extra_digits|fewer_digits|extra_limbs|extra_arms|jpeg_artifacts|scan_artifacts|text_focus|bad_perspective|cover|doujin_cover)$/],
   ['env',/^(?:portrait_\(object\)|see-through_curtains|food_focus|vehicle_focus)$/],
   ['action',/^top-down_bottom-up$/],
   ['shot',/^(?:full_body|upper_body|lower_body|cowboy_shot|close-up|portrait|wide_shot|absurdly_wide_shot|very_wide_shot|medium_shot|dutch_angle|isometric|from_(?:front|side|behind|above|below|directly_above)|pov(?:_.*)?|.*_out_of_frame|cropped_(?:torso|legs|shoulders|head|arms|arm|body|face|hands|feet|wings|tail|hair)|(?!pokemon_|animal_|text_|food_|vehicle_).*_focus|tachi-e|profile|straight-on|depth_of_field|blurry_background|fisheye|4koma|2koma|3koma|split_screen|borderless_panels|letterboxed|pillarboxed|inset_border|fading_border|reference_sheet|multiple_views|side-by-side|symmetry|negative_space|split_crop|reflection)$/],
   ['env',/^(?:mirror_sex|car_sex|public_sex|underwater_sex)$/],
   ['cloth',/^(?:clothed_sex|cowgirl_\(western\)|bondage_outfit|bondage_mittens|fake_animal_ears|tiger_ears|lion_ears|hat_with_ears|horn_bow|exposed_pocket)$/],
   ['char',/^(?:anal_hair|bound_hair|see-through_body|see-through_wings|exposed_bone|exposed_muscle|au_ra|couple|reverse_trap|pokemon_focus|animal_focus)$/],
   ['expr',/^(?:emotionless_sex|rough_sex|stealth_sex|light_blush|anger_vein|yawning)$/],
   ['action',/^(?:legs_wrapped_around_waist|folded_legs|exhibitionism|bestiality)$/],
   ['pose',/^(?:suspended_congress|reverse_suspended_congress|deepthroat|orgy|object_insertion|girl_on_top|vibrator|dildo|tribadism|buttjob|pegging|sitting_on_face|artificial_vagina|male_penetrated|teamwork_\(sexual\)|pussyjob|anilingus|female_rimming_male|standing_anilingus|shimaidon_\(sex\)|crotch_rub|dildo_riding|glansjob|humping|ass-to-ass|dry_humping|oyakodon_\(sex\)|onahole_job|tentaclejob|bdsm|restrained|rope|used_condom|vibrator_under_clothes|milking_machine|amazon_position)$/],
   ['pose',/(?:^|_)(?:sex|vaginal|anal|oral|fellatio|cunnilingus|paizuri|handjob|footjob|fingering|fisting|spitroast|cowgirl|missionary|doggystyle|facesitting|penetration|threesome|foursome|gangbang|group_sex|irrumatio|frottage|grinding|masturbation|bondage|shibari|bound(?:_.*)?|restraint|tentacle_sex|after_sex|69|mating_press|piledriver|spooning|prone_bone|standing_carry|pressed_against_glass|bent_over_desk)(?:$|_)/],
   ['action',/(?:^|_)(?:grab|grabbing|groping|touching|choking|strangling|spanking|slapping|hitting|kissing|kiss|hug|hugging|embrace|holding_hands|hand_on|hair_pull|pulling_another's)(?:_|$)/],
   ['undress',/(?:^|_)(?:nude|naked|topless|bottomless|undress(?:ed|ing)?|clothes_lift|skirt_lift|dress_lift|shirt_lift|panty_pull|pants_pull|shorts_pull|bra_pull|bra_lift|panties_aside|panties_down|panties_around_one_leg|clothes_pull|clothes_tug|unzipped|open_clothes|open_shirt|open_jacket|open_coat|open_kimono|open_robe|unbuttoned|disheveled|torn_clothes|ripped_.*|no_bra|no_panties|underwear_only|areola_slip|nipple_slip|strap_slip|wardrobe_malfunction|crotchless|exposed_(?!brain|heart|bone|muscle|teeth|fat|internal_machinery).*|bare_shoulders|off_shoulder|see-through|half_undressed|lifted_hem|slipped_strap|clinging_fabric|sheer_fabric|translucent_clothes|damp_clothes|rumpled_clothes|body_contour|underboob|cameltoe|lifting_own_clothes|pantyshot|pelvic_curtain|revealing_clothes|clothing_aside|bikini_bottom_only|bikini_bottom_aside|bikini_pull|swimsuit_aside)(?:$|_)/],
   ['expr',/^(?:looking_.*|eye_contact|averting_eyes|sideways_glance|staring|streaming_tears|ahegao|upper_teeth_only|lower_teeth_only|biting_own_lip|heavy_breathing|shaded_face|tearing_up|gag|gagged)$/],
   ['action',/^(?:hands_up|hands_behind_back|arm_up|arms_up|arms_behind_back|head_rest|leg_lock|grabbing_own_.*|grabbing_sheets|holding_(?!hands$).*|reaching_.*|hugging_object|eating|mouth_hold|knees_up|floating)$/],
   ['action',/(?:^|_)(?:sucking|licking|biting|fondling|caressing|tweaking|pinching|nipple_tweak|nipple_pull|nipple_pinch|nipple_rub|nipple_stimulation|breast_squeeze|breast_grab|breast_press)(?:_|$)/],
   ['fx',/^(?:blurry|blurry_foreground|motion_blur|motion_lines|speed_lines|chromatic_aberration|bokeh|wet|wet_clothes|wet_skin|steam|sweat|cum(?:_.*)?|pussy_juice(?:_.*)?|saliva(?:_.*)?|drooling|stomach_bulge|body_blush|hickey|bite_mark|heart|sparkle|petals|smoke)$/],
   ['cloth',/^(?:kimono|apron|armor|maid|fur_trim|buttons|detached_collar|dougi|school_uniform|lingerie|swimsuit|bikini|aqua_bow|bandages|floral_print|white_apron|thigh_boots|magical_girl|shoulder_armor|animal_print|polka_dot|maid_apron|bridal_gauntlets|hair_bobbles|camisole|frilled_apron|bikini_armor)$/],
   ['char',/(?:^(?:futanari|horse_girl|cat_girl|fox_girl|wolf_girl|demon_girl|yuri|makeup|piercing|tattoo|.*_ears|.*_tail|.*_horns|.*_wings|erune|viera|zora|squirrel_girl|abs|eyes_visible_through_hair|robot|trap|lipstick|faceless|beard)$|(?:^|[-_])halo(?:$|[-_]))/],
   ['env',/^(?:transparent_background|on_bed|on_couch|on_floor|on_table|on_chair|on_grass|on_bench|in_bed|in_water|in_pool|in_bathtub|white_flower|rose|stuffed_toy|two-tone_background)$/],['light',/^(?:highres|absurdres|official_art)$/]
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

  const GENERIC_RECENT_KO=new Set(['성행위','소매','손자세','팔자세','다리자세','앉기','서기','눕기','체위','망토','테두리']);
  const GENERIC_DISPLAY_KO=new Set(['소매','장갑','원피스','포니테일','성행위','손자세','팔자세','다리자세','앉기','서기','눕기','체위','망토','테두리','신발','모자','치마','바지','셔츠','드레스','머리','눈','표정']);
  const META_KW_NOISE=new Set(['개념그룹','사물그룹','신체특징','일반태그','기타태그','카테고리','메타태그','의상그룹','패션그룹','신체그룹','상황그룹','행위그룹','신체부위','의상상태','신체강조']);
  const META_KW_SOFT=new Set(['의상','포즈','행위','교복','모자','액세서리','리본','배경','소품','표정','동작','신체','의복','액션','텍스트','격투기술','강조','노출','상태','자세','장소','장식','학교 교복','별자리 기호','눈 특징','머리 장식','머리장식','헤어스타일','피부색','옷깃','디자인','도구','직업','위치','용기','설정','테마','색상테마','눈표현','입표현','행위 이후','들기','무늬','색상','레그웨어','효과','종족','성격','나이','신체표현','배경요소','가슴골상태','감정그룹','갑옷부위','갑옷종류','건축요소','계정 상태','고기부위','교복그룹','구름종류','그룹','기술그룹','깃발무기','꼬리특징','넥라인종류','눈상태','눈썹 특징','단어텍스트그룹','도구 그룹','도구그룹','도형그룹','동물 그룹','동물그룹','동물특징','디자인그룹','만화요소','머리 상태','머리카락그룹','메타 태그','메타그룹','메타태그','무기그룹','무기상태','무기종류','문장 그룹','밈그룹','배경그룹','배상태','벨트종류','복장','복장그룹','복장상태','브라종류','빛효과그룹','사건그룹','사물 그룹','사물그룹','사물상태','사진종류','상의그룹','상징그룹','상처종류','상태그룹','상황 그룹','상황그룹','색상태그','색채효과그룹','생리현상그룹','생물그룹','생활용품','설정그룹','성기상태','성인용품','성적 자극','성적 접촉','소매그룹','소지 그룹','소지품상태','수면 중 성행위','수염종류','스웨터그룹','스타일그룹','스포츠용품','신발종류','신체 부위','신체 부위 그룹','신체 특징','신체그룹','신체변형','신체부위','신체상태','신체특징','아이돌그룹','아이섀도그룹','액세서리그룹','양말그룹','언어그룹','얼굴 특징','얼굴상태','여성기 상태','연애관계그룹','연출요소','옷부분그룹','요소','유즙분비','유희왕카드요소','음식 상태','음식그룹','의료용품','의류 그룹','의류 상태','의상그룹','의상상태','인물 설정','인물그룹','자세그룹','자연현상','장난감그룹','장르그룹','장소그룹','장신구 그룹','장신구그룹','재킷 단추 상태','재킷종류','제스처 그룹','조임끈 상태','조직그룹','종이의 상태','종족그룹','지면 상태','직업그룹','집단 행위','출처 상태','캐릭터그룹','코스튬그룹','코스프레그룹','탄창종류','탈것그룹','텍스트 그룹','텍스트효과그룹','팔찌종류','패션 그룹','패션 요소','패션그룹','패션상태','팬티종류','포즈그룹','폰트그룹','표현그룹','품질태그','하의그룹','하의종류','학용품','해골상태','행동그룹','허벅지장신구','현상','현상그룹','효과그룹']);

  const SUB_FILTERS={
   char:[['연령·성별','@char:demo'],['체형·신체','@char:body'],['종족·귀·꼬리','@char:race'],['머리·헤어','@char:hair'],['눈·얼굴','@char:face']],
   cloth:[['속옷·수영복','@cloth:inner'],['원피스·세트',['outfit']],['상의',['top']],['하의',['bottom']],['스타킹·양말',['legwear']],['신발',['footwear']],['머리장식',['headwear']],['안경·장식',['eyewear','accents']]],
   undress:[['전신 노출·누드','@undress:nude'],['상의 탈의·젖힘','@undress:top'],['하의·속옷 탈의','@undress:bottom'],['옷 찢어짐·흐트러짐','@undress:torn'],['비침·밀착','@undress:sheer']],
   pose:[['기본·삽입','@pose:basic'],['정상위','@pose:missionary'],['후배위','@pose:doggy'],['기승위','@pose:cowgirl'],['오럴','@pose:oral'],['가슴·손·발','@pose:hand_foot'],['입위·좌위','@pose:stand_sit'],['애널','@pose:anal'],['단독·자위','@pose:solo'],['다인·그룹','@pose:group'],['결박·속박','@pose:bondage'],['사후','@pose:after']],
   action:[['상체·전신','@action:body'],['팔·손','@action:arm'],['다리·발','@action:leg'],['머리·얼굴','@action:head'],['이동·전투','@action:move']],
   expr:[['감정·표정','@expr:mood'],['눈·시선','@expr:eyes'],['입·혀','@expr:mouth'],['홍조·눈물','@expr:blush']],
   shot:[['거리·프레이밍','@shot:dist'],['앵글·시점(POV)','@shot:angle'],['부위 포커스','@shot:focus'],['렌즈·심도','@shot:lens']],
   env:[['실내·방','@env:indoor'],['야외·자연','@env:outdoor'],['도시·시설','@env:urban'],['단색·배경','@env:backdrop'],['가구·소품',['props']],['소지품·무기',['handheld','weapon']]],
   light:[['조명·빛','@light:lighting'],['색감·채색','@light:color'],['연출·질감',['style']],['날씨·시간대','@light:weather'],['V5 전용',['nai_v5']]],
   fx:[['체액·사정','@fx:fluid'],['땀·김·젖음','@fx:sweat'],['신체 반응·자국','@fx:body'],['화면 효과','@fx:screen']],
   uc:[['검열·모자이크','@uc:censor'],['품질·작화 붕괴','@uc:quality'],['인체·손가락 오류','@uc:anatomy'],['텍스트·레이아웃','@uc:layout'],['색감·노이즈','@uc:color']]
  };
  const SUB_BUCKET_RE={
   'char:hair':/(?:^|[-_])(?:hair|bangs|ponytail|twintails|braid|braids|ahoge|bun|buns|bob_cut|hime_cut|drill|drills|sidelocks|bald)(?:$|[-_])/,
   'char:face':/(?:^|[-_])(?:eye|eyes|pupil|pupils|sclera|eyelash|eyelashes|eyebrow|eyebrows|freckle|freckles|mole|fang|fangs|makeup|lipstick|scar|scars|face|cheek|cheeks|earring|earrings|facial_mark|tattoo|piercing|forehead|lips|teeth|sharp_teeth|tongue|dot_nose)(?:$|[-_])/,
   'char:body':/(?:^|[-_])(?:breast|breasts|chest|cleavage|nipple|nipples|thigh|thighs|hip|hips|ass|butt|waist|navel|abs|muscle|muscular|bone|skin|tan|tanned|tanlines|tall|petite|plump|curvy|slender|futanari|penis|pussy|armpit|armpits|collarbone|back|shoulder|shoulders|foot|feet|toe|toes|finger|fingers|nail|nails|body|stomach|midriff|groin|legs|bare_legs|bare_arms|anus|soles|testicles|pectorals|fingernails|toenails|claws|veins|skindentation|sideboob)(?:$|[-_])/,
   'char:race':/(?:^|[-_])(?:ears|tail|tails|horn|horns|wing|wings|halo|elf|demon|angel|kemonomimi|furry|cat_girl|fox_girl|horse_girl|wolf_girl|dog_girl|bunny_girl|demon_girl|dragon_girl|squirrel_girl|erune|viera|zora|au_ra|wolf|bunny|dragon|vampire|orc|goblin|monster|mermaid|oni|kitsune|alien|android|cyborg|robot|animal|pokemon)(?:$|[-_])/,
   'char:demo':/^(?!.*(?:old_woman|wonder_woman|trans_woman)).*?(?:^(?:[1-9]\d*\+?)?(?:girls?|boys?)$|(?:^|_)(?:woman|man|male|female|solo|multiple_girls|multiple_boys|couple|reverse_trap|loli|shota|milf|mature|older|young|age|child|adult|dark-skinned|pale_skin)(?:$|_))/,
   'cloth:inner':/^(?!.*cosplay).*?(?:^|[-_])(?:underwear|panties|bra|lingerie|swimsuit|bikini|leotard|bodysuit|babydoll|negligee|corset|garter|thong|fundoshi|bloomers|boxers|briefs)(?:$|[-_])/,
   'undress:nude':/^(?!.*(?:no_brand|filipino_clothes|cospenis|cospussy)).*?(?:^|[-_])(?:nude|completely_nude|naked|no_clothes|no_panties|no_bra|bottomless|topless|nipples|areolae|pussy|penis|pubic_hair|uncensored|bare_shoulders|underwear_only|exposed_collarbone|exposed_back|exposed_midriff|exposed_clitoris|exposed_gusset)(?:$|[-_])/,
   'undress:top':/(?:shirt_lift|clothes_lift|dress_lift|bra_lift|bra_pull|clothes_pull|clothes_tug|open_shirt|open_jacket|open_coat|open_kimono|open_robe|open_clothes|off_shoulder|cleavage|sideboob|underboob|breasts_out|one_breast_out|strap_slip|unbuttoned|lifting_own_clothes|revealing_clothes|clothing_aside|swimsuit_aside)/,
   'undress:bottom':/(?:panties_aside|panties_down|panties_around|pants_down|panty_pull|pants_pull|shorts_pull|bike_shorts_pull|skirt_lift|skirt_hold|pantyshot|crotchless|zipper|unzipped|pulling_down|pulled_down|cameltoe|pelvic_curtain|bikini_bottom_only|bikini_bottom_aside|bikini_pull)/,
   'undress:torn':/(?:^|_)(?:torn|ripped|damaged|disheveled|wardrobe_malfunction|strap_slip|slipped_strap|nipple_slip|areola_slip|falling_off|untied|loose_clothes|loose_shirt|messy_clothes|undressing|removing|partially_undressed|half_undressed|lifted_hem)(?:$|_)/,
   'undress:sheer':/^(?!.*(?:tights_day|tightrope)).*?(?:^|[-_])(?:see-through|sheer|transparent|wet_clothes|translucent|tight|skin-tight|latex|clingy|clinging_fabric|damp_clothes|rumpled_clothes|body_contour|nipple_poke)(?:$|[-_])/,
   'pose:basic':/^(?:sex|vaginal|penetration|imminent_penetration|imminent_vaginal|deep_penetration|implied_sex|hetero|sexual_intercourse|vaginal_penetration|insertion|consensual_sex)$/,
   'pose:missionary':/(?:^|_)(?:missionary|mating_press|piledriver_\(sex\)|anvil_position)(?:$|_)/,
   'pose:doggy':/^(?!.*(?:fingering|footjob|masturbation)).*?(?:^|_)(?:doggystyle|from_behind|all_fours|bent_over|spit_roast|standing_sex_from_behind|prone_bone)(?:$|_)/,
   'pose:cowgirl':/(?:^|_)(?:cowgirl_position|reverse_cowgirl_position|squatting_cowgirl_position|reverse_squatting_cowgirl_position|girl_on_top|woman_on_top|amazon_position|reverse_amazon_position|dildo_riding|belly_riding|riding_person)(?:$|_)/,
   'pose:oral':/(?:^|_)(?:fellatio|blowjob|deepthroat|irrumatio|cunnilingus|69|sixty-nine|facesitting|sitting_on_face|oral|licking_penis|licking_pussy|testicle_sucking|double_fellatio|gangbang_oral|autofellatio|auto_fellatio|autocunnilingus|anilingus|rimming)(?:$|_)/,
   'pose:hand_foot':/(?:^|_)(?:paizuri|titfuck|handjob|footjob|thigh_sex|intercrural|buttjob|grinding|fingering|fisting|frottage|tribadism|breast_press|double_handjob|double_paizuri|autopaizuri|autofootjob|pussyjob|glansjob|crotch_rub|humping|ass-to-ass|dry_humping|onahole_job)(?:$|_)/,
   'pose:stand_sit':/(?:^|_)(?:standing_sex|standing_sex_from_behind|standing_carry|sitting_sex|lap_sex|lotus_position|half_lotus_position|suspended_congress|reverse_suspended_congress|spooning|spooning_sex|wall_sex|desk_sex|chair_sex|pressed_against_glass|bent_over_desk|pinned_against_wall)(?:$|_)/,
   'pose:anal':/^(?!anal_autograph$|anal_wink$).*(?:^|_)(?:anal|double_penetration|triple_penetration|pegging|butt_plug|prostate|enema|a2m)(?:$|_)/,
   'pose:solo':/(?:^|_)(?:masturbation|dildo|vibrator|sex_toy|sex_machine|milking_machine|breeding_machine|self_fondle|clitoral_stimulation|object_insertion|tentacle_sex|tentaclejob|artificial_vagina|vibrator_under_clothes)(?:$|_)/,
   'pose:group':/(?:^|_)(?:group_sex|threesome|foursome|gangbang|orgy|spitroast|spit_roast|double_vaginal|reverse_gangbang|teamwork_\(sexual\)|shimaidon_\(sex\)|oyakodon_\(sex\)|male_penetrated)(?:$|_)/,
   'pose:bondage':/(?:^|_)(?:bound|bondage|shibari|restraint|restrained|tied_up|hogtie|suspension_bondage|rope_bondage|bdsm|rope)(?:$|_)/,
   'pose:after':/(?:^|_)(?:after_sex|after_vaginal|after_anal|after_oral|after_masturbation|cum_overflow|used_condom|exhausted|post-coital|resting|sleeping_together)(?:$|_)/,
   'action:head':/(?:^|[-_])(?:head|heads|neck|chin|head_tilt|hair_pull|hair_flip|hair_tuck|headpat|head_pat|kiss|kissing|french_kiss|cheek|cheeks|forehead|whisper|whispering|bite|biting|lick|licking|suck|sucking|looking_back|turning_head|nodding|resting_head|face_to_face|face-to-face|head_rest|licking_lips|shaking_head|bowing_head|head_down|tilted_head)(?:$|[-_])/,
   'action:arm':/^(?:v|w)$|(?:^|[-_])(?:arm|arms|hand|hands|finger|fingers|thumb|thumbs|wrist|wrists|palm|palms|fist|fists|elbow|elbows|shoulder|shoulders|double_v|v_sign|v_over_eye|peace|thumbs_up|paw_pose|claw_pose|fox_shadow_puppet|shushing|adjusting_hair|adjusting_clothes|nail_biting|biting_glove|pointing|waving|salute|clapping|snapping|holding|grab|grabbing|sheet_grab|clothes_grab|torso_grab|groping|fondling|pinching|squeezing|caressing|covering|reaching|pushing|pulling|slapping|strangling|choking|scratching|interlocked|beckoning|finger_gun|ok_sign|middle_finger|heart_hands|rock_on|wiping|stroking|patting|poking|flicking|pinch|rubbing|tugging|breast_press|nipple_tweak|nipple_stimulation)(?:$|[-_])/,
   'action:leg':/^(?:legs_wrapped_around_waist|folded_legs)$|(?:^|[-_])(?:leg|legs|knee|knees|foot|feet|toe|toes|thigh|thighs|ankle|ankles|heel|heels|kick|kicking|stomp|stomping|squat|squatting|kneel|kneeling|seiza|yokozuwari|tiptoe|tiptoes|tiptoeing|split|splits|cross-legged|pigeon-toed|wariza|lap_pillow|stepping|treading|leg_lock|spread_legs|legs_up|crossed_legs|knees_up|foot_up|folded|standing_on_one_leg|kneeling_on_one_knee)(?:$|[-_])/,
   'action:body':/(?:^|[-_])(?:stand|standing|sit|sitting|lie|lying|on_back|on_stomach|on_side|all_fours|bent_over|lean|leaning|arch|arching|arched_back|stretch|stretching|crouch|crouching|hug|hugging|embrace|embracing|cuddle|cuddling|carry|carrying|lift|lifting|pin|pinned|pinning|pressed_against|against_wall|kabedon|straddle|straddling|mount|mounting|tachi-e|bowing|curtsy|sleeping|resting|lounging|slouching|bending|twisting|twisted_torso|turning|reclining|sprawled|hunched|standing_straight|hands_and_knees|contrapposto|back-to-back|sandwiched|the_pose|pose|couple|feeding|shared_bathing|same-sex_bathing|top-down_bottom-up)(?:$|[-_])/,
   'action:move':/(?:^|[-_])(?:walk|walking|run|running|jog|jogging|sprint|sprinting|jump|jumping|leap|leaping|fly|flying|float|floating|midair|swim|swimming|wade|wading|climb|climbing|fall|falling|drop|dropping|dive|diving|dance|dancing|spin|spinning|dodge|dodging|dash|dashing|ride|riding|driving|fight|fighting|combat|battle|attack|attacking|punch|punching|slash|slashing|shoot|shooting|firing|aim|aiming|dual_wield|dual_wielding|parry|block|guard|cast|casting|spell|trigger_discipline|wheelie|exhibitionism|bestiality)(?:$|[-_])/,
   'expr:mood':/^(?:[:;=><+^@x*o0!?\\/._-]+[_()dDpPoO3qQtTsSiIcCxX><vVwW=|\/\\~^@+.*-]+|[dDcC3][:;]|[:;][\/|iIcCxX]|[uUtTxX^@+._-]_[uUtTxX^@+._-]|\\o\/|\\\(\^o\^\)\/|\^q\^|\^3\^|uwu|uu~|!{2,}|\+{2,}|\^{2,}|!\?)$|(?:^|[-_])(?:emotionless_sex|rough_sex|stealth_sex|smile|smiling|smiley|grin|grinning|laugh|laughing|giggling|smirk|happy|happi|sad|angry|anger_vein|annoyed|scowl|frown|pout|surprised|shocked|scared|fear|fraid|nervous|nerv|shy|embarrassed|flustered|awkward|smug|doyagao|seductive|aroused|ahegao|ecstasy|orgasm|foodgasm|blissful|bored|unamused|deadpan|serious|expressionless|blank_expression|confident|proud|evil|yandere|tsundere|gesugao|naughty_face|drunk|wince|flying_sweatdrops|sleepy|exhausted|dazed|turn_pale|thinking|pensive|concentrating|gloom|depressed|lonely|mourning|despair|desperation|distress|traumatized|horrified|panicking|worried|confused|clueless|skeptical|distracted|curious|jealous|envy|grimace|disgust|disdain|sneer|grumpy|sulking|furious|unhappy|frustrated|exasperation|scolding|tantrum|disappointed|uncomfortable|pain|struggling|determined|excited|cheering|comforting|lovestruck|impressed|awestruck|relief|crazy|hungry|tehepero|menacing|emoji|emoticon|kaomoji|expression|expressions|reactions|face|faces)(?:$|[-_])/,
   'expr:eyes':/(?:^|[-_])(?:eye|eyes|eyebrow|eyebrows|eyelid|eyelids|gaze|looking|stare|staring|wink|winking|blink|blinking|closed_eyes|half-closed|narrowed|wide-eyed|rolling_eyes|cross-eyed|upturned|downturned|sideways_glance|glare|glaring|squinting|empty_eyes|heart-shaped_pupils|glowing_eyes|sanpaku|furrowed_brow|raised_eyebrows|raised_inner_eyebrows)(?:$|[-_])/,
   'expr:mouth':/(?:^|[-_])(?:mouth|mouthful|lip|lips|tongue|fang|fangs|teeth|bite|biting|open_mouth|closed_mouth|parted_lips|licking|drool|drooling|saliva|puckered|whistling|yawning|screaming|shouting|roaring|howling|growling|talking|speaking|stutter|panting|heavy_breathing|breathless|gasp|sigh|gaping|jaw_drop|akanbe|blowing_bubble_gum|gag|gagged|ungagged|puffing)(?:$|[-_])/,
   'expr:blush':/(?:^|[-_])(?:blush|light_blush|blushing|flushed|red_face|red_ears|tear|tears|tearing_up|cry|crying|sob|sobbing|sweatdrop|nosebleed|shy|embarrassed|steam_from)(?:$|[-_])/,
   'shot:dist':/(?:close-up|portrait|upper_body|lower_body|cowboy_shot|full_body|wide_shot|long_shot|medium_shot|extreme_close-up|medium_close-up|thighs_up|head_only|headshot|tachi-e|out_of_frame|cropped|far_away|tight_framing|establishing|macro_shot|cut-in|full_composition|back_cover|projected_inset|turnaround)/,
   'shot:angle':/(?:^|[-_])(?:from_above|from_directly_above|from_below|from_behind|from_side|from_front|from_outside|from_inside|high_angle|low_angle|dutch_angle|eye-level|top-down(?!_bottom-up)|overhead|bird's-eye|worm's-eye|worm's_eye_view|isometric|rear_view|diagonal_angle|pov|first-person|over-the-shoulder|over_shoulder|straight-on|facing_viewer|facing_away|facing_another|facing_back|facing_to_the_side|facing_ahead|facing_down|facing_up|turning_head|peeking_out|back_peek|aiming_at_viewer|front-to-back|view_between_legs|through_window|shaft_look|profile|three-quarter|three_quarter|upside-down|upskirt|selfie|perspective|sideways|voyeurism|dynamic_angle|foreshortening|vanishing_point)(?:$|[-_])/,
   'shot:focus':/(?:^|[-_])(?:face|breast|breasts|ass|butt|hip|hips|foot|feet|hand|hands|eye|eyes|back|pussy|crotch|armpit|armpits|thigh|thighs|navel|solo|male|female|body|chest|cleavage|leg|legs|neck|mouth|lip|lips|belly|stomach|waist|shoulder|shoulders|penis|testicle|anus|ear|ears|hair|tail|wing|wings|couple|girl|boy|character)_focus$|(?:framed_breasts|side_cutout|leg_cutout|torso_flash)/,
   'shot:lens':/(?:^|[-_])(?:bokeh|depth_of_field|blurry|fisheye|telephoto|wide-angle|lens_flare|vignette|motion_blur|chromatic_aberration|tilt-shift|panoramic|widescreen|cinematic_composition|split_screen|mirror|reflection|framing|zoom_layer|cross-section|viewfinder|underwater_shot|fourth_wall|grand_scale|symmetry|4koma|2koma|3koma|borderless_panels|letterboxed|pillarboxed|inset_border|fading_border|reference_sheet|multiple_views|side-by-side|negative_space|split_crop|scope|crosshair)(?:$|[-_])/,
   'env:indoor':/(?:^|[-_])(?:mirror_sex|car_sex|indoors|room|bedroom|bathroom|kitchen|living_room|classroom|library|office|hallway|corridor|stairs|elevator|locker|onsen|bathhouse|sauna|hotel|motel|love_hotel|bar|cafe|restaurant|shop|store|gym|hospital|clinic|prison|dungeon|church|shrine_interior|train_interior|car_interior|backseat|curtain|curtains|window|on_bed|on_floor|on_table|on_chair|on_couch|on_bench|in_bed|in_bathtub|tile_floor)(?:$|[-_])/,
   'env:outdoor':/(?:^|[-_])(?:underwater_sex|underwater|in_water|in_pool|outdoors|sky|cloud|clouds|forest|woods|tree|trees|bush|park|garden|flower|flowers|field|meadow|grass|on_grass|on_ground|mountain|mountains|hill|beach|ocean|sea|water|river|lake|pool|waterfall|island|desert|snow|ice|cave|cliff|ruins|nature|landscape|scenery|horizon|moon|star|stars|sun|space|abyssal_ship)(?:$|[-_])/,
   'env:urban':/(?:^|[-_])(?:public_sex|city|cityscape|street|alley|road|sidewalk|crosswalk|bridge|building|architecture|east_asian_architecture|skyscraper|rooftop|balcony|station|train|subway|bus|airport|school|campus|shrine|temple|castle|town|village|market|festival|stadium|stage|amusement_park|parking|neon|cyberpunk)(?:$|[-_])/,
   'env:backdrop':/(?:^|[-_])(?:simple_background|white_background|grey_background|blue_background|black_background|pink_background|yellow_background|red_background|green_background|purple_background|orange_background|aqua_background|brown_background|dark_background|light_background|greyscale_background|monochrome_background|gradient_background|transparent_background|abstract_background|floral_background|polka_dot_background|striped_background|grid_background|plaid_background|checkered_background|dotted_background|heart_background|starry_background|sparkle_background|textured_background|pattern_background|two-tone_background|multicolored_background|colorful_background|pastel_background|sepia_background|background|backdrop|plain_background|solid_background)(?:$|[-_])/,
   'light:lighting':/(?:^|[-_])(?:light|lights|lighting|backlight|backlighting|sidelighting|underlighting|overlighting|rim_light|sunlight|moonlight|candlelight|skylight|searchlight|neon|glow|glowing|afterglow|glint|gleam|shiny|bloom|flash|flashing|muzzle_flash|camera_flash|overexposure|refraction|fading|shade|shaded|shading|shadow|shadows|chiaroscuro|volumetric|god_rays|sunbeam|sunburst|lens_flare|diffraction_spikes|spotlight|dimly_lit|dark|darkness|bright|contrast|silhouette|reflection|caustics|sparkle|sparkling|sparks|sparkler|glitter|fire|fireworks|fireball|fireflies|firecrackers|flaming|campfire|bonfire|burning|burnt|embers|aura|energy|laser|beam|hitodama|will-o'-the-wisp|explosion|explosive|destruction|bioluminescence|electricity|magic|spell|summoning|alchemy|pyrokinesis|electrokinesis|hydrokinesis|telekinesis|hemokinesis|umbrakinesis|geokinesis|rainbow|streaks|vortex|master_spark|highres|absurdres|official_art)(?:$|[-_])/,
   'light:weather':/(?:^|[-_])(?:day|night|sunset|sunrise|twilight|dusk|dawn|evening|morning|noon|midnight|blue_hour|golden_hour|rain|raining|sunshower|snow|snowing|snowflakes|snowflake|blizzard|frozen|icicle|cold|fog|mist|storm|thunder|lightning|wind|windy|breeze|overcast|cloudy|cloud|clouds|sky|blue_sky|clear_sky|starry_sky|star|stars|starry|shooting_star|meteor|comet|eclipse|aurora|galaxy|nebula|milky_way|water|water_drop|dew_drop|ripples|splashing|splatter|waves|liquid|flood|moon|full_moon|sun|ice|petals|falling_petals|falling_leaves|falling_feathers|falling_flower|falling_paper|falling_money|leaf|bubble|bubbles|confetti|contrail|puff_of_air|visible_air|condensation|dust|ashes|smoke|fume|gas|head_steam|dandelion_seed|atmosphere|atmospheric|mood|relaxing|halloween|autumn|spring|summer|winter)(?:$|[-_])/,
   'light:color':/(?:^|[-_])(?:color|colour|colors|monochrome|greyscale|sepia|pastel|vibrant|muted|warm_color|cool_color|neon_color|gradient|palette|tone|saturated|desaturated|complementary|high_contrast|flat_color|cel_shading|painterly|watercolor|oil_painting|sketch|lineart|no_lineart)(?:$|[-_])/,
   'fx:fluid':/(?:^|[-_])(?:cum|cumdrip|cumdump|precum|cumshot|semen|sperm|ejaculation|ejaculating|creampie|bukkake|facial|autofacial|gokkun|pussy_juice|squirt|squirting|saliva|drool|drooling|spitting|spit_take|foaming|snot|runny_nose|milk|milking|lactation|lactating|breastfeeding|urine|urination|pee|peeing|golden_shower|scat|poop|vomit|vomiting|smegma|lubricant|lube|slime|liquid|fluid|cream_on|emission|enema|swallowing|drip|dripping|splatter|puddle|trail|blood|blood_on_hand|blood_from_mouth|bleeding|nosebleed|tear|tears|teardrop|suggestive_fluid|lubrication|overflowing|leaking|mucus|spittle|ooze|bloody|menstruation|lotion_play|wax_play|pouring_onto|smearing|transfusion|slurping|gulping|gargling|gagging|droppings|water_breaking)(?:$|[-_])/,
   'fx:sweat':/(?:^|[-_])(?:sweat|sweating|sweaty|very_sweaty|sweatdrop|perspiration|wet|soaked|drenched|drowning|skinny_dipping|glossy_skin|glistening_skin|realistic_skin_textures|water_droplets|steam|steaming|vapor|breath|breathing|condensation|water_drop|splash|ripple|bubble|bubbles|foam)(?:$|[-_])/,
   'fx:body':/(?:^|[-_])(?:blush|blushing|flush|flushed|hickey|bite_mark|bruise|scratch|scratches|scar|scars|vein|veins|veiny|goosebump|trembling|shaking|shiver|spasm|twitch|twitching|flinch|heartbeat|stomach_bulge|stomach_growling|x-ray|cross-section|internal|ahegao|panting|exhausted|fainting|fainted|dying|dizzy|sneezing|coughing|snoring|snort|burp|fart|cracking_knuckles|brain_freeze|glowing_body|tattoo_glow|erection|erection_under_clothes|aroused|autoarousal|in_heat|orgasm|female_orgasm|eargasm|moaning|blinking|waking_up|defloration|impregnation|fertilization|giving_birth|egg_laying|stimulation|asphyxiation|vore|cannibalism|ryona|molestation|condom|pussyjob|glansjob|tonguejob|shoejob|bootjob|tentaclejob|onahole|anilingus|rimming|humping|crotch_rub|insertion|insertions|dildo_riding|vibrator|sounding|penis_out|penis_on|clitoris_slip|ass-to-ass|ass_rest|pussy_sandwich|foot_worship|foot_pussy|spread_pussy|spreading|spread_anus|reach-around|shimaidon|oyakodon|kyoudaidon|male_on_futa|if_they_mated|mated|peeking|toilet|blowing|fingers_to_mouth|finger_to_tongue|plug_gag|pull_out|torture|sexual|teamwork|pervert|glory_hole|wiggling_toes|eating_hair|autofellatio|bestiality|necrophilia|chastity|covering_crotch|male_penetrated|rape|imminent_rape|public_indecency|goosebumps|shudder|cramp|nausea|headache|stomach_ache|hiccup|asthma|hay_fever|paralysis|comatose|paresthesia|digestion|ovulation|after_birth|shedding|ecdysis|purring|huffing|inhaling|snorting|sleep_talking|sleepwalking|flehmen_response|orgasms|smelling|breathplay|strip_tease|mating|docking|[a-z]+job|auto[a-z]+|cooperative_[a-z]+|spread_[a-z]+|implied_[a-z]+|after_[a-z]+|imminent_[a-z]+|hands_on_[a-z]+|poking_[a-z]+)(?:$|[-_])/,
   'fx:screen':/(?:^|[-_])(?:blur|blurry|motion_lines|speed_lines|emphasis_lines|sparkle|sparkles|glitter|glow|subtle_glow|particle|particles|petal|petals|feather|feathers|smoke|fire|flame|flames|ember|embers|lightning|aura|magic|halo|chromatic|glitch|vignette|bokeh|heart|hearts|squeans|music_note|sound_effects|giving_up_the_ghost|rainbows)(?:$|[-_])/,
   'uc:censor':/(?:^|_)(?:censored|bar_censor|mosaic_censoring|convenient_censoring|out-of-frame_censoring|blank_censor|blur_censor|light_censor|heart_censor|novelty_censor|pointless_censoring|censor)(?:$|_)/,
   'uc:quality':/(?:^|_)(?:worst_quality|low_quality|bad_quality|normal_quality|displeasing|amateur|ugly|deficient|inadequate|incomplete|subpar|unsatisfactory|cheesy|poorly_drawn|sketchy|unfinished|messy|fewer_details|low_detail|lowres|bad_perspective)(?:$|_)/,
   'uc:anatomy':/(?:^|_)(?:anatomy|bad_(?:anatomy|hands|feet|proportions|posture|face|eyes|neck|legs|arms)|extra_(?:digits|fingers|limbs|arms|legs|ears|eyes|heads|faces)|missing_(?:fingers|limbs|arms|legs|toes)|fewer_digits|fused_fingers|too_many_fingers|mutated|deformed|malformed|disfigured|distorted|polydactyly|asymmetric|cloned|stiff_pose|long_neck|long_body|poorly_drawn_(?:hands|face|feet))(?:$|_)/,
   'uc:layout':/(?:^|[-_])(?:text|watermark|signature|logo|username|artist_name|dated|caption|subtitle|speech_bubble|thought_bubble|bubble|bubbles|balloon|spoken|dialogue|chat_log|narration|lyrics|furigana|cyrillic|aurebesh|alphabet|letter|letters|number|numbers|script|font|poem|article|note|writing|onomatopoeia|comic|manga|[0-9]koma|panel|panels|paneled|page|pages|cover|inset|strip|storyboard|triptych|montage|chart|diagram|timeline|floorplan|bracket|catalog|flowchart|guide|slides|progression|sequential|before_and_after|to_be_continued|afterword|instant_loss|border|bordered|frame|framed|letterboxed|pillarboxed|cropped|cut_off|out_of_frame|split_screen|split_image|multiple_screens|scene_cut|window_\(computing\)|webpage|scrollbar|error_message|progress_bar|shout_lines|cut-here_line|staff_\(music\)|rectangle|oval_background|card_background|lined_paper|genkou_youshi|partition|overlapped_images|collage|reference|sheet|sequence|grid|extra_people|crowd|cluttered)(?:$|[-_])/,
   'uc:color':/(?:^|_)(?:overexposed|underexposed|washed_out|dull_color|uneven_color|disorganized_color|unrealistic_color|yellow_tint|yellow_tone|white_haze|white_blank|blotch|artifact|artifacts|scan_artifacts|jpeg|noise|grain|banding|vertical_lines|harsh_shadows?|flat_lighting|muddy_colors|chromatic)(?:$|_)/
  };

  const ACTION_PURE_HEAD_RE=/(?:^|[-_])(?:head_tilt|headpat|head_pat|kiss|kissing|french_kiss|licking_lips|neck_kiss|forehead_kiss|cheek_kiss|nose_kiss|whisper|whispering|nodding|resting_head|head_rest|looking_back|turning_head|face_to_face|face-to-face|biting_lip|lip_biting|biting_neck|shaking_head|head_down|tilted_head)(?:$|[-_])/;
  const ACTION_BUCKET_PRIO=['move','arm','leg','head','body'];

  function matchPureSubBucket(tabId,r,subs){
   if(!subs)return true;
   if(typeof subs==='string'&&subs.startsWith('@')){
    const bKey=subs.slice(1);
    const re=SUB_BUCKET_RE[bKey];
    const k=normTaxKey(r[0]);
    if(bKey==='char:hair'&&r[3]==='hair')return true;
    if(bKey==='char:face'&&r[3]==='eyes')return true;
    if(bKey==='char:race'&&r[2]==='creature')return true;
    if(bKey==='char:demo'&&r[3]==='demographics')return true;
    if(bKey==='cloth:inner'&&r[3]==='underwear')return true;
    if(bKey==='expr:blush'&&r[0]==='streaming_tears')return true;
    if(bKey==='expr:eyes'&&r[3]==='eyes')return true;
    if(bKey.startsWith('action:')){
     const bucket=bKey.slice(7);
     const kRaw=normTaxKey(r[0]);
     if(ACTION_PURE_HEAD_RE.test(kRaw))return bucket==='head';
     for(const pk of ACTION_BUCKET_PRIO){if(SUB_BUCKET_RE['action:'+pk]?.test(kRaw))return pk===bucket;}
     return false;
    }
    if(re&&re.test(k))return true;
    return false;
   }
   if(Array.isArray(subs)){
    if(tabId==='cloth'){
     if(/^(?:kimono|apron|armor|maid|dougi|clothed_sex|cowgirl_\(western\)|white_apron|maid_apron|frilled_apron|magical_girl|bikini_armor|camisole)$/.test(r[0])&&subs.includes('outfit'))return true;
     if(/^(?:thigh_boots)$/.test(r[0])&&subs.includes('footwear'))return true;
     if(/^(?:hair_bobbles)$/.test(r[0])&&subs.includes('headwear'))return true;
     if(/^(?:bandages|floral_print|shoulder_armor|animal_print|polka_dot|bridal_gauntlets)$/.test(r[0])&&subs.includes('accents'))return true;
     if(/^(?:aqua_bow|horn_bow|exposed_pocket|detached_collar|fur_trim|buttons)$/.test(r[0])&&subs.includes('accents'))return true;
    }
    return subs.includes(tabId==='light'&&r[2]==='nai_v5'?r[2]:r[3]);
   }
   return true;
  }

 const taxonomy={
  TAB_SEARCH_META,
  KO_SYNONYM_MAP,
  EXTRA_W2_KO_SYN,
  HARD_JUNK,
  VIRTUAL_RULES,
  SUB_TAB,
  classifyTag,
  GENERIC_RECENT_KO,
  GENERIC_DISPLAY_KO,
  META_KW_NOISE,
  META_KW_SOFT,
  SUB_FILTERS,
  SUB_BUCKET_RE,
  ACTION_PURE_HEAD_RE,
  ACTION_BUCKET_PRIO,
  matchPureSubBucket
 };
 if(root)root.MB_CODEX_TAXONOMY=taxonomy;
 if(typeof module!=='undefined'&&module.exports)module.exports=taxonomy;
})(typeof globalThis!=='undefined'?globalThis:(typeof window!=='undefined'?window:this));
