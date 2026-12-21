// My Builder v5.9.0 — Pure Engine Constants & Helpers (no DOM or storage refs)

const DOT_POS = "3.5::pixel_art::, 2::aliasing::, 1.5::artist:mikokomiyazawa::, 0.8::artist:ahiru_tokotoko::, 0.6::artist:asutora::, 0.8::artist:nikumaru::, 0.2::artist:u_u_zan::, 0.4::artist:u35::, 0.5::artist:manarou::, 0.6::artist:healthyman::, 0.6::year_2024::, pastel_colors, 1.3::soft_colors::, 1.3::muted_tones::, -1.0::high_contrast::, flat_colors, limited_palette, -2::spot_coloring, partially_colored, dithering::, nsfw, rating:explicit, uncensored, -2::censored, mosaic::, 1.3::cinematic_lighting::, masterpiece, best quality, amazing quality, very aesthetic, highres, best_illustration, novel_illustration, solo artist, -5.3::artist_collaboration::, no text";
const DOT_NEG = "2::shiny_skin, border, negative_space, blank_page::, text, logo, watermark, too many watermarks, reference, signature, artist name, dated, artistic error, scan artifacts, jpeg artifacts, upscaled, film grain, heavy film grain, chromatic aberration, digital dissolve, greyscale, halftone, monochrome, monochromatic, screentones, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, one-hour drawing challenge, toon (style), 1990s (style), 4koma, 2koma, mutation, deformed, distorted, disfigured, bad anatomy, unnatural hair, bad face, mob face, bad eyes, empty eyes, bad proportions, bad limbs, amputee, bad arm, bad hands, bad hand structure, extra digits, fewer digits, bad leg, extra leg, distorted composition, bad perspective, multiple views, disorganized colors, unfinished, incomplete, displeasing, very displeasing, unsatisfactory, inadequate, deficient, subpar, poor, blurry, worst quality, bad quality, fewer details, 1.3::pc-98_(style)::";
const NEGATIVE_BASE_PROMPT = "lowres, worst quality, bad quality, very displeasing, artistic error, jpeg artifacts, scan artifacts, chromatic aberration, dithering, halftone, screentone, multiple views, negative space, blank page, logo, too many watermarks, watermark, text, signature, artist name, 2koma, 4koma, artist collaboration, unfinished, sketchy, blurry, bad anatomy, bad hands, extra digits, fewer digits, extra limbs, amputee, halo, censored, bar censor, mosaic censoring";
const MIXER_QUALITY_TAIL = "very aesthetic, masterpiece, absurdres, year 2025, year 2026, no text, -6::artist collaboration::";
const NEGATIVE_BA_PROMPT = "watermark, signature, artist name, dated, 2koma, 4koma, page number, english text, chinese text, korean text, upscaled, aliasing, digital dissolve, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, artist collaboration, one-hour drawing challenge, oekaki, toon (style), 1990s (style), unfinished, blurry, sketchy, flat color, bad anatomy, distorted, deformed, bad proportions, bad face, empty eyes, bad hands, extra hands, extra digits, fewer digits, imperfect fingers, extra limbs, amputee, halo, bar censor, mosaic censoring";
const MIXER_LAB_UC = "lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, bad hands, bad anatomy, sepia, white haze, unfinished, bar censor, mosaic censoring";
const ART_STYLES_KEY = "nai_art_styles_v2";
const LEGACY_INDEX_IDS = ["zzz","ba","dot","semi","pastel","gloss"];
const BUILTIN_STYLE_IDS = [
  "ba","v5_ba_full15","v5_nong_anime","v5_calm_eyes",
  "v5_soft_line","v5_backlight_25d","v5_semi_skin_sun","v5_dark_silky_25d","v5_pastel_cute",
  "v5_cel_natural","v5_clear_pastel","v5_water_lineless","v5_marker_90s",
  "v5_glossy_shadow"
];
/* v2.9: 삭제된 기본 화풍. 저장된 목록·선택 상태에서 걷어내고 블루아카로 대체 */
const REMOVED_STYLE_IDS = ["zzz","hsr_official","endfield_official","dot","semi","pastel","gloss","rella","akakura","v5_fine_dense","v5_lineless_toon","v5_sweet_brush","v5_glossy_pale"];
const BA_STYLE_NAME_V29 = "블루아카 (아카라이브 믹스)";
const LEGACY_DEFAULT_SKIN_TAGS = "detailed skin, shiny skin, soft skin, skindentation";
const DEFAULT_SKIN_TAGS = "";
const STYLE_PACK_CATS = [
  ["all","전체"],["anime","블루아카 · 애니"],["semi25d","2.5D 반실사 피부"],
  ["glossy","글로시 · 광택"],["pastel","파스텔 · 수채"],["toon","마커 · 레트로"]
];

/* v3.29.0 NEW DATA */
const LOWER_GARMENT_TAGS = new Set(["leggings","black leggings","pleated skirt","brown skirt","black skirt","red skirt","green skirt","miniskirt","microskirt","high-waist skirt","pencil skirt","orange denim shorts","short shorts","micro shorts","denim shorts","high-waist shorts","white shorts","bike shorts","black pantyhose","white pantyhose","high-waist pants","black pants","latex pants","sarong","pareo","lace-trimmed panties","garter belt","red hakama","no pants","bikini bottom","camouflage pants","black shorts","blue shorts","shorts","white pants","baggy pants","detached pants","layered skirt","fur-trimmed skirt","half-skirt","yellow skirt","blue skirt","black sarong","jacket around waist","pelvic curtain","side slit","grey pantyhose","fishnets","white skirt","pink skirt","purple skirt","aqua skirt","skirt","frilled shorts","waist apron","leotard around waist","swimsuit around waist","bodysuit around waist"]);
const UPPER_GARMENT_TAGS = new Set(["red hood","white hood","red cape","winter coat","white shirt","collared shirt","black shirt","sheer crop top","orange sports bikini","bikini under clothes","grey sweater","white tube top","white crop top","white sleeveless shirt","cropped vest","black bikini","halterneck bikini","cleavage cutout","white shrug","orange scarf","white collar","yellow necktie","collar","black tie","orange jacket","open jacket","sleeveless jacket","cropped black jacket","red cropped jacket","beige jacket","shoulder cutout","detached sleeves","crop top","sleeveless shirt","pink cardigan","aqua jacket","red shrug","black jacket","cropped jacket","leather jacket","sailor collar","chest harness","blue coat","open coat","vest","green vest","jacket","dress shirt","white bikini","pink jacket","jacket on shoulders","blazer","lace-trimmed bra","sports bra","white kimono","wide sleeves","neckerchief","bow tie","oversized shirt","unbuttoned","bikini top","necktie","camouflage jacket","hooded jacket","hooded shrug","yellow jacket","blue jacket","green jacket","red jacket","white jacket","fur-trimmed jacket","black suit jacket","black coat","white coat","coat","coat on shoulders","black corset","black vest","black crop top","black tube top","red halterneck","halterneck","black bra","halter shirt","two-tone shirt","pink shirt","aqua shirt","orange shirt","blue shirt","black camisole","pink camisole","criss-cross halter","sleeveless","off shoulder","see-through cleavage","navel cutout","clothing cutout","red necktie","green necktie","blue necktie","black necktie","black neck ribbon","yellow ribbon","orange neckerchief","white bowtie","purple bowtie","black scarf","ascot","white ascot","detached collar","capelet","white capelet","obi","black hood","animal hood","puffy short sleeves","frilled sleeves","long sleeves","fur-trimmed sleeves","fishnet sleeves","puffy sleeves","short sleeves","single wide sleeve","shoulder armor","chest belt","underbust","flame print","id card","see-through clothes","back cutout","hood","cape","green cape","green shirt","frilled shirt","mandarin collar","pink collar","tube top","blue tube top","purple tube top","red tube top","pink tube top","yellow tube top","aqua tube top","arm warmers","striped arm warmers"]);
const ONEPIECE_GARMENT_TAGS = new Set(["nun","habit","black dress","yellow dress","white dress","blue dress","short dress","two-tone dress","chinese clothes","qipao","tight leotard","leotard","highleg leotard","white leotard","unitard","bodysuit","maid dress","frilled dress","layered dress","maid apron","school uniform","police uniform","playboy bunny","strapless leotard","black leotard","maid","white apron","serafuku","office lady","lingerie","micro bikini","string bikini","swimsuit","school swimsuit","one-piece swimsuit","china dress","slit dress","japanese clothes","miko","gothic lolita","athletic wear","sleeveless dress","multicolored dress","grey dress","turtleneck dress","zipper dress","strapless dress","purple dress","red dress","pink dress","aqua dress","bandage dress","greek clothes","kimono","frilled one-piece swimsuit","red leotard","leotard under clothes","white bodysuit","tight bodysuit","black bodysuit","plugsuit","black apron","dress","ye shunguang (touch of dawnlight)","nicole demara (cunning cutie)","anby demara (silver soldier)","anby demara (operation yum 2025)","luciana de montefio (princess on holiday)","hoshimi miyabi (dignified blossom)","astra yao (chandelier)","vivian banshee (iris of the shore)","yixuan (trails of ink) (zenless zone zero)","ukinami yuzuha (tanuki in broad daylight)","alice thymefield (sea of thyme)","nangong yu (rhapsody's muse)","nangong yu (heartfelt support)","velina airgid (shade of leisure)","remielle dan (moonlight whispers)","remielle dan (a lovely afternoon tea)","phoenix reffaella (daydream complex)","phoenix reffaella (the illness called life)","sunna (afternoon tea break) (zenless zone zero)","sunna (delusions in business) (zenless zone zero)","ellen joe (on campus)","jane doe (nocturne of light)","aria (discordant note) (zenless zone zero)","march 7th (hunt) (honkai: star rail)","waitress","blue bodysuit","bikini"]);

const CLOTH_OPT = {
  nude:{val:"nude",label:"전라 (nude)",default:true},
  bottomless:{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},
  topless:{val:"topless",label:"상의 탈의 (topless)",default:false},
  shirt:{val:"shirt lift",label:"상의 들침 (shirt lift)",default:false},
  jacket:{val:"open jacket",label:"재킷 열림 (open jacket)",default:false},
  dress:{val:"dress lift",label:"드레스 들침 (dress lift)",default:false},
  dressAside:{val:"dress aside",label:"드레스 젖힘 (dress aside)",default:false},
  skirt:{val:"skirt lift",label:"스커트 들침 (skirt lift)",default:false},
  bra:{val:"bra pull",label:"브라 젖힘 (bra pull)",default:false},
  skirtPull:{val:"skirt pull",label:"스커트 당김 (skirt pull)",default:false},
  pants:{val:"pants pull",label:"바지 내림 (pants pull)",default:false},
  shorts:{val:"shorts aside",label:"반바지 젖힘 (shorts aside)",default:false},
  thigh:{val:"thighhighs pull",label:"스타킹 내림 (thighhighs pull)",default:false},
  aside:{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},
  nopan:{val:"no panties",label:"속옷 없음 (no panties)",default:false},
  open:{val:"open clothes",label:"앞섶 열림 (open clothes)",default:false},
  taut:{val:"taut clothes",label:"의상 밀착 (taut clothes)",default:false},
  mess:{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false},
  torn:{val:"torn clothes",label:"옷 찢어짐 (torn clothes)",default:false},
  swim:{val:"swimsuit pull",label:"수영복 젖힘 (swimsuit pull)",default:false},
  scarf:{val:"scarf pull",label:"스카프 풀기 (scarf pull)",default:false}
};
function clothOf(){return Array.from(arguments).map(k=>CLOTH_OPT[k]);}

function normalizeFeatureTag(tag){
  return tag.trim().toLowerCase().replace(/_/g," ").replace(/\s+/g," ");
}

function getQuickTagOccurrence(tokens,tag){
  return tokens.some(token=>token.type!=="malformed"&&
    (token.type==="group"?token.body:token.raw).split(",").some(part=>normalizeFeatureTag(part)===tag));
}

function toggleQuickTag(value,tag){
  const tokens=scanFlatGroups(value);
  const plainMatch=tokens.some(token=>token.type==="plain"&&token.raw.split(",").some(part=>normalizeFeatureTag(part)===tag));
  if(plainMatch){
    return tokens.map(token=>token.type==="plain"?
      token.raw.split(",").filter(part=>normalizeFeatureTag(part)!==tag).join(","):token.raw)
      .join("").replace(/^\s*,\s*|\s*,\s*$/g,"").trim();
  }
  if(getQuickTagOccurrence(tokens,tag)||tokens.some(token=>token.type==="malformed"))return value;
  const previous=value.trimEnd();
  return previous?previous+(previous.endsWith(",")?" ":", ")+tag:tag;
}

function hasFluidTag(tagSet,tag){
  return tagSet.has(normalizeFeatureTag(tag));
}

const BACKUP_V3_EXTRA_KEYS=["rd_nai_opts_v1","mb335_lab_qual_uc_v1","rd_v30_prefs_v1","rd_auto_advance_v1","rd_haptic_v1","rd_android_haptic_v1","rd_gal_cols_v1","rd_v5_prompt_v1","mb332_recent_chars_v1","mb_custom_chips_v1","mb_shot_overrides_v1","mb_custom_chips_active_v1","mb_refine_overrides_v1","mb_refine_tags_active_v1","mb_refine_tag_overrides_v1","mb_search_recent_v1","mb_tag_usage_v1","mb_tag_cooccur_v1","mb_rel_mode_v1","mb_cast_slots_v1","mb_tab_tags_v1","mb_hidden_builtins_v1","mb_codex_recent_v1","mb513_scene_presets_v1","mb513_user_tag_overrides_v1","mb5156_preset_groups_v1","mb5156_tab_groups_v1","rd_ob_motion_v1","rd_recent_chars_v1","rd_builder_last_tab_v1","mb_tab_sort_v1","rd_v5_transparent_v1"];
function computeBackupChecksum(obj){
  const canonicalize=(v,isTop=false)=>{
    if(v===null||typeof v!=="object")return v;
    if(Array.isArray(v))return v.map(x=>canonicalize(x,false));
    const out={};
    for(const k of Object.keys(v).sort()){
      if(isTop&&k==="checksum")continue;
      if(v[k]!==undefined)out[k]=canonicalize(v[k],false);
    }
    return out;
  };
  const str=JSON.stringify(canonicalize(obj,true));
  let h=0x811c9dc5;
  for(let i=0;i<str.length;i++){
    h^=str.charCodeAt(i);
    h=Math.imul(h,0x01000193)>>>0;
  }
  return h.toString(16).padStart(8,"0");
}

function isBackupRecord(value){
  return value!==null&&typeof value==="object"&&!Array.isArray(value);
}

