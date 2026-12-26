const DEFAULT_ART_STYLES = [
  {id:"ba",name:BA_STYLE_NAME_V29,cat:"anime",desc:"기존 검증 블루아카 12인 공식풍 믹스",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"2::blue archive, blue archive style, official art, official style::, 1.05::artist:gomzi::, 1.1::artist:ichisaku::, 0.75::artist:some1else45::, 1.12::artist:modare::, 0.7::artist:distr::, 1.35::artist:zhibuji loom::, 1.25::artist:timbougami::, 0.75::artist:au (d elete)::, 1.35::artist:neco::, 0.9::artist:starshadowmagician::, 1.55::artist:doremi (doremi4704)::, 1.15::artist:iris yi::, -8::artist collaboration::, best quality, very aesthetic, absurdres, highres, masterpiece, high complexity, detailed face, detailed hair, year 2024, year 2025, year 2026",neg:NEGATIVE_BA_PROMPT},
  {id:"v5_ba_full15",name:"블루아카 V5 Full 작화 1.5",cat:"anime",desc:"게임 키비주얼·포스터 톤의 선명한 V5 블루아카 공식풍",sourceUrl:"https://arca.live/b/aiart/181489963",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"3::blue archive ::, 5::game asset ::, 10::key visual ::, 10::promotional art ::, 10::poster (medium) ::, 2::artist:doremi (doremi4704) ::, 2::artist:kokosando ::, 1.5::artist:yutokamizu ::, 1.5::artist:9ml ::, 1.5::artist:7peach ::, 0.7::artist:deyui ::, 0.8::artist:jell (jell y fish) ::, 0.6::artist:hwansang ::, 2::year 2024 ::, 2::year 2025 ::, -1::official style ::, -1::official art ::, -1::artist collaboration ::, 5::medium complexity ::, 5::clean lineart ::, no text, 10::masterpiece ::, 10::very aesthetic ::, 10::absurdres ::, 2::best quality ::, 5::anime coloring ::, 10::best illustration ::, 10::novel illustration ::",neg:"10::lowres ::, 10::worst quality ::, 10::bad quality ::, 10::very displeasing ::, fewer details, unfinished, jpeg artifacts, film grain, scan artifacts, chromatic aberration, dithering, halftone, screentones, dated, 3::bad anatomy ::, 3::distorted anatomy ::, anatomical structure error, asymmetrical face, unnatural hair, bad eyes, cloudy eyes, blank eyes, 10::bad proportions ::, bad limb, bad hands, bad hand structure, extra digits, distorted composition, bad perspective, fewer digits, 3::artistic error ::, 3::mutation ::, 3::deformed ::, distorted, disfigured, mismatched pupils, @_@, glowing eyes, screentone, multiple views, reference sheet, negative space, blank page, 2::official style ::, 2::official art ::, artist collaboration, logo, too many watermarks, chibi, 3::concept art ::, 10::oekaki ::, 10::tegaki ::, 3::jaggy lines ::, 10::old ::, 10::toon (style) ::, 10::western comics ::, 10::retro artstyle ::, 10::1980s (style) ::, 10::1990s (style) ::, 10::heisei retro ::, 10::saturated ::, 3::cool colors ::, 5::muted colors ::, 5::pale colors ::, pastel colors, yume kawaii, decora, flat colors, 5::analogous colors ::, 5::complementary colors ::, 5::high contrast ::, 5::overexposure ::, bloom, 5::posterized ::, 5::big head ::, 5::depth of field ::, 5::dark ::, 5::vignetting ::, 5::no humans ::, bar censor, mosaic censoring"},
  {id:"v5_nong_anime",name:"깔끔 · 농농 미소녀 애니풍",cat:"anime",desc:"nonddu·kantoku·ningen mame 기반 맑은 미소녀 작화",sourceUrl:"https://arca.live/b/aiart/188912002",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"nonddu, cinamon (cinamori), 0.55::zero (miraichizu)::, 0.5::kurotobi rarumu::, 0.8::kantoku::, 0.7::ningen mame::, 0.7::deadnooodles::, 0.5::momomoi momoi::, 0.3::shitou (4h)::",neg:"official art, official style, artist collaboration, lowres, worst quality, bad quality, very displeasing, fewer details, unfinished, jpeg artifacts, film grain, scan artifacts, chromatic aberration, dithering, halftone, screentones, dated, bad anatomy, distorted anatomy, anatomical structure error, asymmetrical face, unnatural hair, bad eyes, cloudy eyes, blank eyes, bad proportions, bad limb, bad hands, bad hand structure, extra digits, distorted composition, bad perspective, fewer digits, artistic error, mutation, deformed, distorted, disfigured, mismatched pupils, @_@, glowing eyes, screentone, multiple views, reference sheet, negative space, blank page, logo, too many watermarks, chibi, concept art, oekaki, tegaki, jaggy lines, old, toon (style), western comics, 1980s (style), 1990s (style), warm colors, realistic, blurry background, bar censor, mosaic censoring"},
  {id:"v5_calm_eyes",name:"차분 · 고밀도 눈 묘사 특화",cat:"anime",desc:"chigusa minori·wanke·ciloranko 기반 깊은 눈동자 표현",sourceUrl:"https://arca.live/b/aiart/186518133",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"chigusa minori, fymrie, wanke, blue gk, ciloranko, fungi542, 0.7::freng::, 0.4::ebora::, 0.8::songchuan li::, 0.8::tuda6::, 0.8::yomu (sgt epper)::",neg:"lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, unfinished, sketch, low detail, blotches, uneven coloring, simple shading, flat color, photorealistic, 3d, painterly, overexposed, lens flare, bloom, light particles, sparkle, volumetric lighting, bad feet, deformed feet, extra toes, missing toes, fused toes, extra digits, fewer digits, extra feet, malformed feet, feet out of frame, bar censor, mosaic censoring"},
  {id:"v5_soft_line",name:"부드러운 선화 · 화사한 고밀도",cat:"anime",desc:"hirota tsuu·tianliang·channel 조합의 부드러운 선과 색감",sourceUrl:"https://arca.live/b/aiart/187306884",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"1.2::hirota tsuu::, 0.2::wanke::, 0.4::manglifer, ratatatat74, tianliang duohe fangdongye::, 0.6::starshadowmagician, healthyman, mi 398, sparrowl::, 0.8::channel (caststation), seok98::",neg:"lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, text, watermark, reference, signature, artist name, dated, upscaled, aliasing, heavy film grain, digital dissolve, yellow tone, screentones, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, artist collaboration, one-hour drawing challenge, toon (style), 1990s (style), 4koma, 2koma, mutation, deformed, distorted, disfigured, 1.2::bad anatomy::, unnatural hair, bad face, mob face, bad eyes, empty eyes, bad proportions, bad limbs, amputee, bad arm, bad hands, bad hand structure, extra digits, fewer digits, bad leg, extra leg, distorted composition, bad perspective, disorganized colors, unfinished, incomplete, displeasing, unsatisfactory, inadequate, deficient, subpar, poor, blurry, fewer details, bad portrait, bad illustration, hot coloring, reddish lips, colored lips, shiny clothes, shiny hair, cool tone, bar censor, mosaic censoring"},
  {id:"v5_backlight_25d",name:"감성 역광 · 깊은 명암 2.5D",cat:"semi25d",semi:true,desc:"2D 애니 얼굴 유지 + liduke·k-suwabe 기반 입체 명암",sourceUrl:"https://arca.live/b/aiart/181185952",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"0.3::artist:ratatatat74 ::, 0.4::artist:wanaata ::, 0.3::artist:momisan ::, 0.3::artist:k-suwabe ::, 0.3::artist:miv4t ::, 0.4::artist:kuroblood ::, 0.8::artist:liduke ::, 0.3::artist:demizu posuka ::, artist:muchi maro, year 2025, year 2026, Enhanced body contours through light and shadow, masterpiece, absurdres, very aesthetic, best illustration, 1.2::high complexity ::, -1::multiple views ::, -1::simple illustration ::, -1::artist collaboration ::",neg:"artist collaboration, flat color, simple illustration, censored, lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, low detail, aliasing, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, signature, artist name, negative space, blank page, chibi, bkub, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, toon (style), 1980s (style), 1990s (style), one-hour drawing challenge, mutation, deformed, distorted, disfigured, bad anatomy, bad face, ugly, bad eyes, extra eyes, lazy eye, cross-eyed, mismatched pupils, bad proportions, bad neck, long neck, bad limbs, extra limbs, bad arm, bad hands, extra hands, bad hand structure, extra digits, fewer digits, bad fingers, extra fingers, bad leg, extra legs, bad feet, red ears, official style, official art, bar censor, mosaic censoring"},
  {id:"v5_semi_skin_sun",name:"2.5D 반실사 피부 · 화사한 자연광",cat:"semi25d",semi:true,desc:"애니 미소녀 얼굴 + 사실적 피부 질감·자연광 볼륨",sourceUrl:"https://arca.live/b/aiart/182756212",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"artist:kat (bu-kunn), 1.3::artist:kokukyukeo::, artist:sumiyao (amam), 1.2::artist:fanteam::, artist:mikozin, 0.7::artist:mannack::, 1.4::artist:ningen mame::, 0.45::artist:qiandaiyiyu::, 1.4::artist:ie (raarami)::, 1.5::artist:wanke::, 0.8::artist:deadnooodles::, 0.6::artist:wantan meo::, year 2026, year 2025, -1::artist collaboration ::, -1::official art, official style::, high complexity, realistic skin textures, depthness, highres, very aesthetic, detailed pupils, 3::pale skin::",neg:"text, logo, watermark, too many watermarks, blank page, text-only page, reference, username, signature, 4koma, 2koma, toon (style), oekaki, chibi, variant set, large variant set, artistic error, distorted anatomy, anatomical structure error, asymmetrical face, imperfect fingers, bad eyes, cloudy eyes, blank eyes, empty eyes, bad proportions, bad limb, bad hands, extra hands, bad hand structure, extra digits, fewer digits, bad legs, extra legs, amputee, distorted composition, bad perspective, negative space, animation error, chromatic aberration, disorganized colors, scan artifacts, jpeg artifacts, vertical lines, vertical banding, worst quality, bad quality, lowres, blurry, upscaled, fewer details, unfinished, incomplete, amateur, cheesy, unsatisfactory, inadequate, deficient, subpar, poor, displeasing, very displeasing, bad illustration, bad portrait, monochrome, greyscale, bar censor, mosaic censoring, flat color"},
  {id:"v5_dark_silky_25d",name:"다크 판타지 · 실키 피부 2.5D 광택",cat:"semi25d",semi:true,desc:"yoneyama mai·john kafka·arisaka ako 기반 매끄러운 실키 질감",sourceUrl:"https://arca.live/b/aiart/180907365",dotMode:false,skin:"",pos:"1.2::artist:arisaka ako::, 1.1::artist:yumi xsh::, 1.0::artist:yoneyama mai::, 0.9::artist:secretfj520::, 0.9::artist:pigeon666::, 0.9::artist:john kafka::, 1.1::artist:gogalking::, 1.1::artist:channel (caststation)::, 0.8::artist:k-suwabe::, year 2026, year 2025, ultra detailed, high detail, detailed eyes, masterpiece, best quality, very aesthetic, highres, best illustration, novel illustration, -3::simple illustration::",neg:"logo, watermark, too many watermarks, blank page, reference, username, signature, xinzoruo, milkpanda, bkub, artist collaboration, variant set, large variant set, 4koma, 2koma, toon (style), oekaki, chibi, turnaround, film grain, monochrome, dithering, halftone, screentones, dated, old, 1990s (style), mutation, deformed, distorted, disfigured, artistic error, distorted anatomy, anatomical structure error, asymmetrical face, asymmetrical eyes, unnatural hair, bad eyes, cloudy eyes, blank eyes, bad proportions, bad limb, bad hands, extra hands, bad hand structure, extra digits, fewer digits, bad legs, extra legs, amputee, distorted composition, bad perspective, multiple views, negative space, animation error, chromatic aberration, disorganized colors, scan artifacts, jpeg artifacts, vertical lines, vertical banding, worst quality, bad quality, lowres, blurry, upscaled, fewer details, unfinished, incomplete, amateur, cheesy, unsatisfactory, inadequate, deficient, subpar, poor, displeasing, very displeasing, bad illustration, bad portrait, bar censor, mosaic censoring"},
  {id:"v5_pastel_cute",name:"파스텔 · 소프트 라이팅 귀염 미소녀",cat:"pastel",desc:"부드러운 빛과 깊은 그림자, 말랑한 볼터치 파스텔 톤",sourceUrl:"https://arca.live/b/aiart/181384129",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"1.0::artist:sazaki ichiri ::, 0.8::artist:pirason ::, 1.0::artist:poko050498 ::, 0.8::artist:baku-p ::, 0.5::artist:wagashi (dagashiya) ::, 0.3::artist:dagasi ::, 1.1::artist:mutou mato ::, year 2025, year 2026, newest, -1::artist collaboration ::, highres, masterpiece, very aesthetic, 1::soft lighting ::, 1.3::deep shadows, depthness ::, 0.5::pastel colors ::, high complexity, -1::flat color ::, -1::pale colors ::, -1::simple illustration ::, -1::simple background ::, -2::cheek blush lines, striped blush ::, 2::rosy cheeks, soft blush ::",neg:"lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, bad hands, bad anatomy, sepia, white haze, unfinished, widescreen, upscale, sequence, sketch, ych (character), horror (theme), mismatched pupils, watermark, text-only page, reference, username, signature, variant set, large variant set, toon (style), oekaki, dated, old, 1990s (style), mutation, distorted, disfigured, distorted anatomy, anatomical structure error, asymmetrical face, unnatural hair, bad eyes, bad proportions, bad limb, extra hands, bad hand structure, extra digits, fewer digits, bad legs, extra legs, amputee, distorted composition, bad perspective, animation error, disorganized colors, vertical lines, vertical banding, fewer details, incomplete, amateur, cheesy, unsatisfactory, inadequate, deficient, subpar, poor, bad illustration, bad portrait, realistic, muted color, artist collaboration, official art, official style, ai-generated, ai-assisted, artist:bb (baalbuddy), artist:bkub, artist:gaoo (frpjx283), artist:milkpanda, artist:nameo (judgemasterkou), artist:konoshige (ryuun), bar censor, mosaic censoring"},
  {id:"v5_cel_natural",name:"깔끔 셀 렌더링 · 자연어 부위 지정",cat:"anime",desc:"V5 자연어로 얼굴(wanke)·눈(freng)을 분리 지정한 선명한 셀풍",sourceUrl:"https://arca.live/b/aiart/180737241",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"highres, year 2025, year 2026, 0.33::Leonat::, 0.5::hanauna::, 0.7::draw face like artist:wanke::, 0.7::draw eyes artist:freng::, 0.7::sumiyao (amam)::, 1::amazing quality, incredibly absurdres, very aesthetic ::, 0.8::3d::, 1::cel rendering, thick outlines::, ultra complexity, vibrant colors",neg:"artist:nameo (judgemasterkou), artist:milkpanda, artist:bb (baalbuddy), artist:gaoo (frpjx283), artist:agus999, logo, watermark, too many watermarks, blank page, text-only page, reference, username, signature, artist:xinzoruo, artist collaboration, variant set, large variant set, toon (style), film grain, monochrome, dithering, halftone, screentones, dated, old, 1990s (style), mutation, deformed, distorted, disfigured, artistic error, distorted anatomy, anatomical structure error, asymmetrical face, unnatural hair, bad eyes, cloudy eyes, blank eyes, bad proportions, bad limb, bad hands, extra hands, bad hand structure, extra digits, fewer digits, bad legs, extra legs, amputee, distorted composition, bad perspective, multiple views, negative space, animation error, chromatic aberration, disorganized colors, scan artifacts, jpeg artifacts, vertical lines, vertical banding, worst quality, bad quality, lowres, blurry, upscaled, fewer details, unfinished, incomplete, amateur, cheesy, unsatisfactory, inadequate, deficient, subpar, poor, displeasing, very displeasing, bad illustration, bad portrait, bar censor, mosaic censoring"},
  {id:"v5_clear_pastel",name:"맑고 투명한 파스텔 애니풍",cat:"pastel",desc:"ixima·hwansang·hiten·rella 기반 맑고 투명한 일러스트",sourceUrl:"https://arca.live/b/aiart/191511460",dotMode:false,skin:DEFAULT_SKIN_TAGS,pos:"official style, 0.85::ixima::, 0.8::hwansang::, 0.65::hiten::, 0.6::ogipote::, 0.55::kurokoshi you::, 0.5::torino aqua::, 0.55::rella::",neg:"low quality, normal quality, blurry, chibi inset, sticker, monochrome, muted colors, dull colors, washed out, yellow tint, sepia, realistic, semi-realistic, painterly, flat color, lowres, worst quality, bad quality, bad anatomy, bad hands, extra digits, fewer digits, watermark, text, signature, artist collaboration, bar censor, mosaic censoring"},
  {id:"v5_water_lineless",name:"투명 파스텔 · 무선화 수채 감성",cat:"pastel",desc:"부드러운 무선화 파스텔과 볼류메트릭 라이팅 수채화 느낌",sourceUrl:"https://arca.live/b/aiart/180772100",dotMode:false,skin:"",pos:"2.0::artist:tiger drop ::, 1.7::artist:tsurumi kazane ::, 0.7::artist:andro juniarto, artist:pottsness ::, 1.5::artist:greedice ::, 1.2::kaenuco ::, 0.7::artist:eigaka ::, 1.95::artist:geulimykun (skbyunea413) ::, artist:meion, 4.0::year 2024, year 2025 ::, -3::artist collaboration::, 2.5::pastel colors, no lineart::, volumetric lighting, depth of field, best quality, amazing quality, very aesthetic, highres, incredibly absurdres",neg:"lowres, error, film grain, scan artifacts, 1.2::worst quality, bad quality::, jpeg artifacts, very displeasing, chromatic aberration, multiple views, logo, too many watermarks, white blank page, blank page, unfinished, displeasing, artistic error, scan, abstract, normal quality, low quality, bad anatomy, bad hands, text, missing finger, extra digits, fewer digits, cropped, signature, watermark, username, blurry, artist name, bad face, duplicate, mutation, deformed, disfigured, extra arms, extra legs, long neck, bad feet, bad proportions, liquid hair, sketch, blood, guro, realistic, bar censor, mosaic censoring"},
  {id:"v5_marker_90s",name:"선명한 마커 · 90년대 감성",cat:"toon",desc:"chamsut0905·mika pikazo 기반 비비드한 마커·레트로 색감",sourceUrl:"https://arca.live/b/aiart/183196450",dotMode:false,skin:"",pos:"1.2::chamsut0905::, 0.7::japtangtang2::, rei_(sanbonzakura), 1.20::oharu-chan::, 0.8::yamamoto_souichirou::, 0.75::mika_pikazo::, 1.6::gongzuotianxiadiyi, mnnd::, 1.3::ashinamaturi::",neg:"dithering, halftone, screentone, negative space, blank page, text, logo, watermark, too many watermarks, reference, signature, artist name, subtitles, captions, dated, chibi, artistic error, scan artifacts, jpeg artifacts, aliasing, film grain, heavy film grain, chromatic aberration, digital dissolve, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, artist collaboration, one-hour drawing challenge, 4koma, 2koma, 2::detailed nose::, mutated, mutation, deformed, distorted, disfigured, bad anatomy, unnatural hair, bad face, mob face, cloned face, distorted face, poorly drawn face, ugly, bad eyes, empty eyes, extra eyes, lazy eye, asymmetrical eyes, cross-eyed, bad proportions, wrong body proportions, unrealistic proportions, distorted body, long neck, wrong head size, bad limbs, missing limbs, extra limbs, amputee, bad arm, 2::bad hands, malformed hands, poorly drawn hands, bad hand structure, extra digits, fewer digits, extra fingers, fused fingers::, bad leg, extra leg, distorted composition, bad perspective, multiple views, disorganized colors, unrealistic colors, unfinished, incomplete, displeasing, very displeasing, unsatisfactory, inadequate, deficient, subpar, blurry, lowres, duplicate, worst quality, bad quality, messy details, fewer details, bad portrait, bad illustration, awkward, bad posture, bar censor, mosaic censoring"},
  {id:"v5_glossy_shadow",name:"글로시 · 광택 컬러 섀도우",cat:"glossy",desc:"wanke·deadnooodles·tianliang 기반 맑은 컬러 섀도우와 윤기",sourceUrl:"https://arca.live/b/aiart/180827467",dotMode:false,skin:"",pos:"1.5::deadnooodles::, 1.8::wanke::, 1.2::tianliang duohe fangdongye::, 1.1::moemoepiano::, 1.1::sho (sho_lwlw)::, 0.9::taesi::, 0.5::null (nyanpyoun)::, 0.4::furau::, 0.4::huashijw::, 0.4::junsuina fujunbutsu::, 0.4::nakta::, 0.4::patzzi::, 0.4::cogecha::, 0.4::nanashi::, 0.4::sumiyao (amam)::, 0.15::ningen mame::, 0.1::kadeart::, 0.8::year 2026, year 2025, year 2024::, blush, bright color, Color shadow, best illustration, novel illustration, highly detailed, detailed face, -1::blurry::, -2.5::artist collaboration::, -2::multiple views::, very aesthetic, masterpiece, official art",neg:"lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page, normal quality, low quality, displeasing, bad anatomy, bad perspective, bad proportions, bad face, bad arm, bad hands, bad leg, bad feet, bad reflection, wrong hand, wrong feet, missing limb, missing eye, missing finger, extra faces, extra eyes, extra mouth, extra ears, extra arms, extra hands, extra fingers, extra legs, extra digits, fewer digits, cropped, signature, watermark, username, blurry, duplicate, artist name, mutation, deformed, disfigured, long neck, unfinished, abstract, split screen, vertical lines, vertical banding, 1.3::artist:bkub, artist:bb (baalbuddy), artist:neocoill, artist:gaoo (frpjx283), artist:yukito (dreamrider), artist:konoshige (ryuun), artist:milkpanda, artist:nameo (judgemasterkou)::, 1koma, 2koma, 3koma, 4koma, 5koma, reference sheet, turnaround, chart, comparison, inset, comic, bar censor, mosaic censoring"}
];



const CHARACTERS = {
  ef_endmin:{faction:"ef:endfield",name:"관리자 (여)",defaultBody:"medium",baseTags:"female endministrator (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","thigh","aside","nopan","mess","torn")}
  }},
  ef_perlica:{faction:"ef:endfield",name:"펠리카",defaultBody:"medium",baseTags:"perlica (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  ef_rossi:{faction:"ef:endfield",name:"로시",defaultBody:"small",baseTags:"rossi (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","mess","torn")}
  }},
  ef_yvonne:{faction:"ef:endfield",name:"이본",defaultBody:"voluptuous",baseTags:"yvonne (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","aside","nopan","taut","mess","torn")}
  }},
  ef_chen:{faction:"ef:endfield",name:"진천우",defaultBody:"medium",baseTags:"chen qianyu (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  ef_gilberta:{faction:"ef:rhodes",name:"질베르타",defaultBody:"voluptuous",baseTags:"gilberta (arknights), arknights: endfield",skins:{
    default:{name:"로도스 아일랜드 파견",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")}
  }},
  ef_fangyi:{faction:"ef:wuling",name:"장방이",defaultBody:"voluptuous",baseTags:"zhuang fangyi (arknights), arknights: endfield",skins:{
    default:{name:"무릉 · 홍산과학원",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","open","pants","aside","nopan","taut","mess","torn")}
  }},
  ef_laevatain:{faction:"ef:rhodes",name:"레바테인",defaultBody:"voluptuous",baseTags:"laevatain (arknights), arknights: endfield",skins:{
    default:{name:"로도스 아일랜드 파견",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  ef_tangtang:{faction:"ef:endfield",name:"탕탕",defaultBody:"small",baseTags:"tangtang (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  ef_fluorite:{faction:"ef:z7",name:"플루라이트",defaultBody:"medium",baseTags:"fluorite (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 Z7 행동조",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","jacket","open","aside","nopan","taut","mess","torn")}
  }},
  ef_mifu:{faction:"ef:wuling",name:"미부",defaultBody:"voluptuous",baseTags:"mi fu (arknights), arknights: endfield",skins:{
    default:{name:"무릉 · 홍산과학원",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  ef_estella:{faction:"ef:z7",name:"에스텔라",defaultBody:"medium",baseTags:"estella (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 Z7 행동조",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","jacket","open","aside","nopan","taut","mess","torn")}
  }},
  ef_lastrite:{faction:"ef:allies",name:"라스트 라이트",defaultBody:"voluptuous",baseTags:"last rite (arknights), arknights: endfield",skins:{
    default:{name:"탈로스-II 협력 세력",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","open","aside","nopan","taut","mess","torn")}
  }},
  ef_ardelia:{faction:"ef:rhodes",name:"아델리아",defaultBody:"small",baseTags:"ardelia (arknights), arknights: endfield",skins:{
    default:{name:"로도스 아일랜드 파견",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  ef_xaihi:{faction:"ef:allies",name:"자이히",defaultBody:"small",baseTags:"xaihi (arknights), arknights: endfield",skins:{
    default:{name:"탈로스-II 협력 세력",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  ef_avywenna:{faction:"ef:endfield",name:"아비웨나",defaultBody:"medium",baseTags:"avywenna (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 공업 · 직속",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","pants","aside","nopan","taut","mess","torn")}
  }},
  ef_snowshine:{faction:"ef:rhodes",name:"스노우샤인",defaultBody:"voluptuous",baseTags:"snowshine (arknights), arknights: endfield",skins:{
    default:{name:"로도스 아일랜드 파견",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","thigh","aside","nopan","mess","torn")}
  }},
  ef_akekuri:{faction:"ef:z7",name:"아케쿠리",defaultBody:"small",baseTags:"akekuri (arknights), arknights: endfield",skins:{
    default:{name:"엔드필드 Z7 행동조",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")}
  }},
  ef_ember:{faction:"ef:allies",name:"엠버",defaultBody:"voluptuous",baseTags:"ember (arknights), arknights: endfield",skins:{
    default:{name:"탈로스-II 협력 세력",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","open","thigh","aside","nopan","taut","mess","torn")}
  }},
  ef_arclight:{faction:"ef:allies",name:"아크라이트",defaultBody:"medium",baseTags:"arclight (arknights), arknights: endfield",skins:{
    default:{name:"탈로스-II 협력 세력",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  belle:{faction:"zzz:cunning",name:"벨 (Belle)",defaultBody:"medium",baseTags:"belle (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 Vibrant Store Manager",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"open jacket",label:"재킷 열림 (open jacket)",default:false},{val:"off shoulder",label:"어깨 흘러내림 (off shoulder)",default:false},{val:"dress lift",label:"원피스 들침 (dress lift)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false},{val:"torn clothes",label:"옷 찢어짐 (torn clothes)",default:false}]},
    cloud:{name:"운규산 (Delicate Sunlight)",baseTagsOverride:"belle (delicate sunlight) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"dress lift",label:"차이나 드레스 들침 (dress lift)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false},{val:"torn clothes",label:"스타킹/옷 찢어짐 (torn clothes)",default:false}]},
    summer:{name:"여름 수영복 (Summer Skies)",baseTagsOverride:"belle (summer skies) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"shirt lift",label:"크롭탑 들침 (shirt lift)",default:false},{val:"swimsuit pull",label:"비키니 젖힘 (swimsuit pull)",default:false},{val:"pants pull",label:"반바지 내림 (pants pull)",default:false},{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false}]},
    school:{name:"아우렐리아 교복 (Brilliance of Stars)",baseTagsOverride:"belle (brilliance of stars) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"shirt lift",label:"스웨터/셔츠 들침 (shirt lift)",default:false},{val:"skirt lift",label:"교복 치마 들침 (skirt lift)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"disheveled clothes",label:"교복 흐트러짐 (disheveled)",default:false}]}
  }},
  ye_shunguang:{faction:"zzz:yunkui",name:"엽빛나 (Ye Shunguang)",defaultBody:"voluptuous",baseTags:"ye shunguang, zenless zone zero",skins:{
    default:{name:"기본 치파오 (Default Qipao)",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"open clothes",label:"앞섶 열림 (open clothes)",default:false},{val:"detached sleeves",label:"소매 흘러내림 (detached sleeves)",default:false},{val:"dress lift",label:"치파오 들침 (dress lift)",default:false},{val:"dress aside",label:"치파오 젖힘 (dress aside)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false},{val:"torn clothes",label:"옷 찢어짐 (torn clothes)",default:false},{val:"taut clothes",label:"의상 밀착 (taut clothes)",default:false}]},
    casual:{name:"공식 사복 「따스한 빛을 모아」 (Touch of Dawnlight)",baseTagsOverride:"ye shunguang (touch of dawnlight), zenless zone zero",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"shirt lift",label:"셔츠 들침 (shirt lift)",default:false},{val:"open jacket",label:"재킷 젖힘 (open jacket)",default:false},{val:"skirt lift",label:"스커트 들침 (skirt lift)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"disheveled clothes",label:"사복 흐트러짐 (disheveled)",default:false},{val:"torn clothes",label:"옷 찢어짐 (torn clothes)",default:false}]}
  }},
  nicole:{faction:"zzz:cunning",name:"니콜 데마라 (Nicole Demara)",defaultBody:"voluptuous",baseTags:"nicole demara (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Cunning Hares)",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"open jacket",label:"재킷 열림 (open jacket)",default:false},{val:"jacket pull",label:"재킷 당김 (jacket pull)",default:false},{val:"shirt lift",label:"튜브탑 들침 (shirt lift)",default:false},{val:"tube top pull",label:"튜브탑 내림 (tube top pull)",default:false},{val:"pants pull",label:"반바지 내림 (pants pull)",default:false},{val:"shorts aside",label:"반바지 젖힘 (shorts aside)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"clothes pull",label:"허벅지 스트랩 당김 (clothes pull)",default:false},{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false},{val:"torn clothes",label:"옷 찢어짐 (torn clothes)",default:false}]},
    cunning_cutie:{name:"공식 배포 코스튬 「깜찍한 교활」 (Cunning Cutie)",baseTagsOverride:"nicole demara (cunning cutie), zenless zone zero",tags:"",nudeTags:"",clothOptions:[{val:"nude",label:"전라 (nude)",default:true},{val:"bottomless",label:"하의 탈의 (bottomless)",default:false},{val:"topless",label:"상의 탈의 (topless)",default:false},{val:"shirt lift",label:"크롭탑 들침 (shirt lift)",default:false},{val:"open jacket",label:"재킷 열림 (open jacket)",default:false},{val:"jacket pull",label:"재킷 당김 (jacket pull)",default:false},{val:"pants pull",label:"반바지 내림 (pants pull)",default:false},{val:"shorts aside",label:"반바지 젖힘 (shorts aside)",default:false},{val:"panties aside",label:"속옷 젖힘 (panties aside)",default:false},{val:"no panties",label:"속옷 없음 (no panties)",default:false},{val:"thighhighs pull",label:"스타킹 내림 (thighhighs pull)",default:false},{val:"disheveled clothes",label:"옷 흐트러짐 (disheveled)",default:false},{val:"torn clothes",label:"옷 찢어짐 (torn clothes)",default:false}]}
  }},
  anby:{faction:"zzz:cunning",name:"앤비 데마라 (Anby)",defaultBody:"medium",baseTags:"anby demara, zenless zone zero",skins:{
    default:{name:"기본 (Cunning Hares)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")},
    silver:{name:"0호 실버 솔져 (Silver Soldier)",baseTagsOverride:"anby demara (silver soldier), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","skirt","skirtPull","thigh","aside","nopan","taut","mess","torn","scarf")},
    yum:{name:"공식 「오퍼레이션 얌」 (Operation Yum 2025)",baseTagsOverride:"anby demara (operation yum 2025), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  lucy:{faction:"zzz:calydon",name:"루시 (Lucy)",defaultBody:"medium",baseTags:"luciana de montefio, zenless zone zero",skins:{
    default:{name:"기본 (Sons of Calydon)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")},
    holiday:{name:"공식 「휴일의 공주」 (Princess on Holiday)",baseTagsOverride:"luciana de montefio (princess on holiday), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","skirt","swim","aside","nopan","mess","torn")}
  }},
  miyabi:{faction:"zzz:section6",name:"미야비 (Hoshimi Miyabi)",defaultBody:"medium",baseTags:"hoshimi miyabi, zenless zone zero",skins:{
    default:{name:"기본 (Section 6)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")},
    blossom:{name:"공식 「단아한 꽃」 (Dignified Blossom)",baseTagsOverride:"hoshimi miyabi (dignified blossom), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","skirt","thigh","aside","nopan","mess","torn")}
  }},
  astra:{faction:"zzz:lyra",name:"아스트라 야오 (Astra Yao)",defaultBody:"voluptuous",baseTags:"astra yao, zenless zone zero",skins:{
    default:{name:"기본 (Stars of Lyra)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","shorts","aside","nopan","mess","torn")},
    chandelier:{name:"공식 「샹들리에」 (Chandelier)",baseTagsOverride:"astra yao (chandelier), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","shorts","aside","nopan","mess","torn")}
  }},
  evelyn:{faction:"zzz:lyra",name:"이블린 (Evelyn Chevalier)",defaultBody:"voluptuous",baseTags:"evelyn chevalier, zenless zone zero",skins:{
    default:{name:"기본 (Stars of Lyra)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","aside","nopan","taut","mess","torn")}
  }},
  trigger:{faction:"zzz:obol",name:"트리거 (Trigger)",defaultBody:"voluptuous",baseTags:"trigger (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Obol Squad)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","aside","nopan","mess","torn")}
  }},
  seed:{faction:"zzz:obol",name:"시드 (Seed)",defaultBody:"medium",baseTags:"seed (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Obol Squad)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  orphie:{faction:"zzz:obol",name:"오피 (Orphie Magnusson)",defaultBody:"voluptuous",baseTags:"orphie magnusson, zenless zone zero",skins:{
    default:{name:"기본 (Obol Squad)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  vivian:{faction:"zzz:lyra",name:"비비안 (Vivian Banshee)",defaultBody:"medium",baseTags:"vivian banshee, zenless zone zero",skins:{
    default:{name:"기본 (Mockingbird)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","dress","skirt","thigh","aside","nopan","mess","torn")},
    iris:{name:"공식 「해안의 아이리스」 (Iris of the Shore)",baseTagsOverride:"vivian banshee (iris of the shore), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","swim","aside","nopan","taut","mess","torn")}
  }},
  yixuan:{faction:"zzz:yunkui",name:"의현 (Yixuan)",defaultBody:"voluptuous",baseTags:"yixuan (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Yunkui Summit)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","thigh","aside","nopan","mess","torn")},
    ink:{name:"공식 「먹의 자취」 (Trails of Ink)",baseTagsOverride:"yixuan (trails of ink) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","thigh","aside","nopan","mess","torn")}
  }},
  jufufu:{faction:"zzz:yunkui",name:"귤복복 (Ju Fufu)",defaultBody:"small",baseTags:"ju fufu, zenless zone zero",skins:{
    default:{name:"기본 (Yunkui Summit)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  yuzuha:{faction:"zzz:spook",name:"유즈하 (Ukinami Yuzuha)",defaultBody:"medium",baseTags:"ukinami yuzuha, zenless zone zero",skins:{
    default:{name:"기본 (Spook Shack)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")},
    tanuki:{name:"공식 「대낮의 너구리」 (Tanuki in Broad Daylight)",baseTagsOverride:"ukinami yuzuha (tanuki in broad daylight), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","skirt","aside","nopan","mess","torn")}
  }},
  alice:{faction:"zzz:spook",name:"앨리스 (Alice Thymefield)",defaultBody:"medium",baseTags:"alice thymefield, zenless zone zero",skins:{
    default:{name:"기본 (Spook Shack)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")},
    thyme:{name:"공식 「타임의 바다」 (Sea of Thyme)",baseTagsOverride:"alice thymefield (sea of thyme), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","skirt","aside","nopan","mess","torn")}
  }},
  lucia:{faction:"zzz:spook",name:"루시아 (Lucia Elowen)",defaultBody:"medium",baseTags:"lucia elowen, zenless zone zero",skins:{
    default:{name:"기본 (Spook Shack)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","aside","nopan","mess","torn")}
  }},
  sunna:{faction:"zzz:angels",name:"수나 (Sunna)",defaultBody:"small",baseTags:"sunna (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Angels of Delusion)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")},
    tea:{name:"공식 「애프터눈 티 브레이크」 (Afternoon Tea Break)",baseTagsOverride:"sunna (afternoon tea break) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    business:{name:"공식 「비즈니스 망상」 (Delusions in Business)",baseTagsOverride:"sunna (delusions in business) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","shorts","thigh","aside","nopan","mess","torn")}
  }},
  nangong:{faction:"zzz:angels",name:"남궁우 (Nangong Yu)",defaultBody:"small",baseTags:"nangong yu, zenless zone zero",skins:{
    default:{name:"기본 (Angels of Delusion)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    muse:{name:"공식 「랩소디의 뮤즈」 (Rhapsody's Muse)",baseTagsOverride:"nangong yu (rhapsody's muse), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","skirt","shorts","thigh","aside","nopan","mess","torn")},
    heart:{name:"공식 「진심의 서포트」 (Heartfelt Support)",baseTagsOverride:"nangong yu (heartfelt support), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  cissia:{faction:"zzz:extra",name:"시시아 (Cissia)",defaultBody:"medium",baseTags:"cissia (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Metropolitan Order)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","skirt","thigh","aside","nopan","mess","torn")}
  }},
  velina:{faction:"zzz:extra",name:"벨리나 (Velina Airgid)",defaultBody:"voluptuous",baseTags:"velina airgid, zenless zone zero",skins:{
    default:{name:"기본 (External Strategy)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","thigh","aside","nopan","mess","torn")},
    leisure:{name:"공식 「여가의 그늘」 (Shade of Leisure)",baseTagsOverride:"velina airgid (shade of leisure), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","skirt","thigh","aside","nopan","mess","torn")}
  }},
  norma:{faction:"zzz:extra",name:"노르마 (Norma Hollowell)",defaultBody:"medium",baseTags:"norma hollowell, zenless zone zero",skins:{
    default:{name:"기본 (External Strategy)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","thigh","aside","nopan","mess","torn")}
  }},
  remielle:{faction:"zzz:extra",name:"레미엘 (Remielle Dan)",defaultBody:"voluptuous",baseTags:"remielle dan, zenless zone zero",skins:{
    default:{name:"기본 (Covenant of Dayat)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    moonlight:{name:"공식 「달빛의 속삭임」 (Moonlight Whispers)",baseTagsOverride:"remielle dan (moonlight whispers), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","thigh","aside","nopan","mess","torn")},
    tea:{name:"공식 「즐거운 애프터눈 티」 (A Lovely Afternoon Tea)",baseTagsOverride:"remielle dan (a lovely afternoon tea), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  dialyn:{faction:"zzz:krampus",name:"다이아린 (Dialyn)",defaultBody:"small",baseTags:"dialyn (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Krampus)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  zhao:{faction:"zzz:krampus",name:"자오 (Zhao)",defaultBody:"small",baseTags:"zhao (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Krampus)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","dress","aside","nopan","mess","torn")}
  }},
  phoenix:{faction:"zzz:krampus",name:"피닉스 (Phoenix Reffaella)",defaultBody:"small",baseTags:"phoenix reffaella, zenless zone zero",skins:{
    default:{name:"기본 (Krampus)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","dress","thigh","aside","nopan","mess","torn")},
    daydream:{name:"공식 「백일몽」 (Daydream Complex)",baseTagsOverride:"phoenix reffaella (daydream complex), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","dress","thigh","aside","nopan","taut","mess","torn")},
    illness:{name:"공식 「삶이라는 병」 (The Illness Called Life)",baseTagsOverride:"phoenix reffaella (the illness called life), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","dress","thigh","aside","nopan","taut","mess","torn")}
  }},
  ellen:{faction:"zzz:victoria",name:"엘렌 조 (Ellen Joe)",defaultBody:"voluptuous",baseTags:"ellen joe, zenless zone zero",skins:{
    default:{name:"기본 (Victoria Housekeeping)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    school:{name:"공식 교복 (On Campus)",baseTagsOverride:"ellen joe (on campus), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  zhuyuan:{faction:"zzz:neps",name:"주연 (Zhu Yuan)",defaultBody:"voluptuous",baseTags:"zhu yuan, zenless zone zero",skins:{
    default:{name:"기본 (N.E.P.S.)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","aside","nopan","taut","mess","torn")}
  }},
  janedoe:{faction:"zzz:neps",name:"제인 도 (Jane Doe)",defaultBody:"voluptuous",baseTags:"jane doe (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (N.E.P.S.)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","thigh","aside","nopan","mess","torn")},
    nocturne:{name:"공식 「빛의 녹턴」 (Nocturne of Light)",baseTagsOverride:"jane doe (nocturne of light), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","swim","skirt","aside","nopan","taut","mess","torn")}
  }},
  burnice:{faction:"zzz:calydon",name:"버니스 화이트 (Burnice White)",defaultBody:"voluptuous",baseTags:"burnice white, zenless zone zero",skins:{
    default:{name:"기본 (Sons of Calydon)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")}
  }},
  yanagi:{faction:"zzz:section6",name:"츠키시로 야나기 (Tsukishiro Yanagi)",defaultBody:"voluptuous",baseTags:"tsukishiro yanagi, zenless zone zero",skins:{
    default:{name:"기본 (Section 6)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","aside","nopan","taut","mess","torn")}
  }},
  caesar:{faction:"zzz:calydon",name:"카이사르 킹 (Caesar King)",defaultBody:"voluptuous",baseTags:"caesar king (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Sons of Calydon)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","shorts","thigh","aside","nopan","mess","torn")}
  }},
  qingyi:{faction:"zzz:neps",name:"청의 (Qingyi)",defaultBody:"small",baseTags:"qingyi (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (N.E.P.S.)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","shorts","aside","nopan","mess","torn")}
  }},
  grace:{faction:"zzz:belobog",name:"그레이스 하워드 (Grace Howard)",defaultBody:"voluptuous",baseTags:"grace howard, zenless zone zero",skins:{
    default:{name:"기본 (Belobog)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","aside","nopan","taut","mess","torn")}
  }},
  rina:{faction:"zzz:victoria",name:"리나 (Alexandrina Sebastiane)",defaultBody:"voluptuous",baseTags:"alexandrina sebastiane, zenless zone zero",skins:{
    default:{name:"기본 (Victoria Housekeeping)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  soldier11:{faction:"zzz:obol",name:"11호 (Soldier 11)",defaultBody:"medium",baseTags:"soldier 11 (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Obol Squad)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","dress","pants","scarf","aside","nopan","mess","torn")}
  }},
  nekomata:{faction:"zzz:cunning",name:"네코마타 (Nekomiya Mana)",defaultBody:"small",baseTags:"nekomiya mana, zenless zone zero",skins:{
    default:{name:"기본 (Cunning Hares)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","pants","shorts","thigh","aside","nopan","mess","torn")}
  }},
  corin:{faction:"zzz:victoria",name:"코린 (Corin Wickes)",defaultBody:"small",baseTags:"corin wickes, zenless zone zero",skins:{
    default:{name:"기본 (Victoria Housekeeping)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  koleda:{faction:"zzz:belobog",name:"콜레다 (Koleda Belobog)",defaultBody:"small",baseTags:"koleda belobog, zenless zone zero",skins:{
    default:{name:"기본 (Belobog)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","aside","nopan","mess","torn")}
  }},
  piper:{faction:"zzz:calydon",name:"파이퍼 (Piper Wheel)",defaultBody:"small",baseTags:"piper wheel, zenless zone zero",skins:{
    default:{name:"기본 (Sons of Calydon)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","shorts","thigh","aside","nopan","mess","torn")}
  }},
  soukaku:{faction:"zzz:section6",name:"소우카쿠 (Soukaku)",defaultBody:"small",baseTags:"soukaku (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Section 6)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","aside","nopan","mess","torn")}
  }},
  pulchra:{faction:"zzz:calydon",name:"풀크라 (Pulchra Fellini)",defaultBody:"voluptuous",baseTags:"pulchra fellini, zenless zone zero",skins:{
    default:{name:"기본 (Sons of Calydon)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  yidhari:{faction:"zzz:spook",name:"이드하리 (Yidhari Murphy)",defaultBody:"voluptuous",baseTags:"yidhari (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Spook Shack)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","pants","shorts","thigh","aside","nopan","mess","torn")}
  }},
  aria:{faction:"zzz:angels",name:"아리아 (Aria)",defaultBody:"small",baseTags:"aria (zenless zone zero), zenless zone zero",skins:{
    default:{name:"기본 (Angels of Delusion)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")},
    discordant:{name:"공식 「불협화음」 (Discordant Note)",baseTagsOverride:"aria (discordant note) (zenless zone zero), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  sigrid:{faction:"zzz:extra",name:"시그리드 (Sigrid de L'Azur)",defaultBody:"voluptuous",baseTags:"sigrid de l'azur, zenless zone zero",skins:{
    default:{name:"기본 (Airspace Patrol)",tags:"",nudeTags:"",clothOptions:clothOf("nude","topless","open","thigh","aside","nopan","taut","mess","torn")},
    majestic_wavechaser:{name:"공식 「위풍당당한 파도 사냥꾼」 (Majestic Wavechaser)",baseTagsOverride:"sigrid de l'azur (majestic wavechaser), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","open","thigh","aside","nopan","mess","torn")}
  }},
  eldreda:{faction:"zzz:extra",name:"엘드레다 선브링어 (Eldreda Sunbringer)",defaultBody:"voluptuous",baseTags:"eldreda sunbringer, zenless zone zero",skins:{
    default:{name:"기본 (Sunbringer)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")},
    moonlit_promenade:{name:"공식 「달빛 산책」 (Moonlit Promenade)",baseTagsOverride:"eldreda sunbringer (moonlit promenade), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  dracaene:{faction:"zzz:extra",name:"드라케네 선브링어 (Dracaene Sunbringer)",defaultBody:"voluptuous",baseTags:"dracaene sunbringer, zenless zone zero",skins:{
    default:{name:"기본 (Sunbringer)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")},
    moonlit_promenade:{name:"공식 「달빛 산책」 (Moonlit Promenade)",baseTagsOverride:"dracaene sunbringer (moonlit promenade), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  lindverne:{faction:"zzz:extra",name:"린드베르네 선브링어 (Lindverne Sunbringer)",defaultBody:"medium",baseTags:"lindverne sunbringer, zenless zone zero",skins:{
    default:{name:"기본 (Sunbringer)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","mess","torn")},
    moonlit_promenade:{name:"공식 「달빛 산책」 (Moonlit Promenade)",baseTagsOverride:"lindverne sunbringer (moonlit promenade), zenless zone zero",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_stelle:{faction:"hsr:express",name:"스텔라 (Stelle)",defaultBody:"medium",baseTags:"stelle (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (개척자)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","aside","nopan","mess","torn")},
    yellow_purple:{name:"공식 「옐로 퍼플 스타일」 (Yellow-Purple Style)",baseTagsOverride:"stelle (yellow-purple style) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","aside","nopan","mess","torn")}
  }},
  hsr_march7th:{faction:"hsr:express",name:"Mar. 7th · 삼칠이 (March 7th)",defaultBody:"medium",baseTags:"march 7th (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (보존)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","aside","nopan","mess","torn")},
    hunt:{name:"선주 수렵 (검칠이)",baseTagsOverride:"march 7th (hunt) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","shorts","thigh","aside","nopan","mess","torn")},
    evernight:{name:"에버나이트 (Evernight)",baseTagsOverride:"evernight (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","aside","nopan","mess","torn")},
    nascent_spring:{name:"공식 「겨울이 가고 찾아온 봄」 (Nascent Spring)",baseTagsOverride:"march 7th (nascent spring) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","aside","nopan","mess","torn")}
  }},
  hsr_kafka:{faction:"hsr:hunters",name:"카프카 (Kafka)",defaultBody:"voluptuous",baseTags:"kafka (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (스텔라론 헌터)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","thigh","aside","nopan","taut","mess","torn")}
  }},
  hsr_firefly:{faction:"hsr:hunters",name:"반디 (Firefly)",defaultBody:"medium",baseTags:"firefly (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (스텔라론 헌터)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")},
    spring_missive:{name:"공식 「봄날의 선물」 (Spring Missive)",baseTagsOverride:"firefly (spring missive) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")}
  }},
  hsr_silverwolf:{faction:"hsr:hunters",name:"은랑 (Silver Wolf)",defaultBody:"small",baseTags:"silver wolf (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (스텔라론 헌터)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  hsr_acheron:{faction:"hsr:penacony",name:"아케론 (Acheron)",defaultBody:"voluptuous",baseTags:"acheron (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (자멸자)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","bra","jacket","pants","shorts","aside","nopan","mess","torn")}
  }},
  hsr_blackswan:{faction:"hsr:penacony",name:"블랙 스완 (Black Swan)",defaultBody:"voluptuous",baseTags:"black swan (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (기억의 정원)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  hsr_sparkle:{faction:"hsr:penacony",name:"스파클 (Sparkle)",defaultBody:"small",baseTags:"sparkle (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (가면의 우인)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","mess","torn")}
  }},
  hsr_robin:{faction:"hsr:penacony",name:"로빈 (Robin)",defaultBody:"medium",baseTags:"robin (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (페나코니 디바)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  hsr_ruanmei:{faction:"hsr:genius",name:"완·매 (Ruan Mei)",defaultBody:"voluptuous",baseTags:"ruan mei (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (지니어스 클럽)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")},
    plumblossom:{name:"공식 「눈 속 매화의 서신」 (Plumblossom Letter)",baseTagsOverride:"ruan mei (plumblossom letter) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  hsr_theherta:{faction:"hsr:genius",name:"더 헤르타 (The Herta)",defaultBody:"medium",baseTags:"the herta (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (지니어스 클럽 마녀)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_feixiao:{faction:"hsr:xianzhou",name:"비소 (Feixiao)",defaultBody:"voluptuous",baseTags:"feixiao (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (천격장군)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","pants","shorts","aside","nopan","taut","mess","torn")}
  }},
  hsr_jingliu:{faction:"hsr:xianzhou",name:"경류 (Jingliu)",defaultBody:"voluptuous",baseTags:"jingliu (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (전임 검수)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_fuxuan:{faction:"hsr:xianzhou",name:"부현 (Fu Xuan)",defaultBody:"small",baseTags:"fu xuan (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (태복사 태복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_tingyun:{faction:"hsr:xianzhou",name:"정운 / 망귀인 (Tingyun / Fugue)",defaultBody:"voluptuous",baseTags:"tingyun (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (정운)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","taut","mess","torn")},
    fugue:{name:"망귀인 (Fugue)",baseTagsOverride:"fugue (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  hsr_topaz:{faction:"hsr:ipc",name:"토파즈 (Topaz)",defaultBody:"voluptuous",baseTags:"topaz (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (전략투자부)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","open","pants","shorts","aside","nopan","taut","mess","torn")}
  }},
  hsr_jade:{faction:"hsr:ipc",name:"제이드 (Jade)",defaultBody:"voluptuous",baseTags:"jade (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (전략투자부)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  hsr_aglaea:{faction:"hsr:amphoreus",name:"아글라이아 (Aglaea)",defaultBody:"voluptuous",baseTags:"aglaea (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  hsr_castorice:{faction:"hsr:amphoreus",name:"카스토리스 (Castorice)",defaultBody:"medium",baseTags:"castorice (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    gossamer:{name:"공식 「춤추는 유몽」 (Gossamer Flutter)",baseTagsOverride:"castorice (gossamer flutter) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_cipher:{faction:"hsr:amphoreus",name:"사이퍼 (Cipher)",defaultBody:"voluptuous",baseTags:"cipher (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","pants","shorts","thigh","aside","nopan","taut","mess","torn")}
  }},
  hsr_hyacine:{faction:"hsr:amphoreus",name:"히아신 (Hyacine)",defaultBody:"small",baseTags:"hyacine (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_tribbie:{faction:"hsr:amphoreus",name:"트리비 (Tribbie)",defaultBody:"small",baseTags:"tribbie (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_hysilens:{faction:"hsr:amphoreus",name:"히실렌스 (Hysilens)",defaultBody:"medium",baseTags:"hysilens (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_cerydra:{faction:"hsr:amphoreus",name:"케리드라 (Cerydra)",defaultBody:"small",baseTags:"cerydra (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (황금의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_evernight:{faction:"hsr:amphoreus",name:"에버나이트 (Evernight)",defaultBody:"medium",baseTags:"evernight (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (기억의 후예)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_cyrene:{faction:"hsr:amphoreus",name:"키레네 (Cyrene)",defaultBody:"medium",baseTags:"cyrene (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (앰포리어스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_sparxie:{faction:"hsr:penacony",name:"스파키 (Sparxie)",defaultBody:"small",baseTags:"sparxie (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (환락)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  hsr_lingsha:{faction:"hsr:xianzhou",name:"영사 (Lingsha)",defaultBody:"medium",baseTags:"lingsha (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (단정사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  hsr_rappa:{faction:"hsr:penacony",name:"라파 (Rappa)",defaultBody:"medium",baseTags:"rappa (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (갤럭시 레인저)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","shorts","thigh","aside","nopan","mess","torn")}
  }},
  hsr_yunli:{faction:"hsr:xianzhou",name:"운리 (Yunli)",defaultBody:"small",baseTags:"yunli (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (주명 선주)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  hsr_yaoguang:{faction:"hsr:xianzhou",name:"요광 (Yao Guang)",defaultBody:"voluptuous",baseTags:"yao guang (honkai: star rail), honkai: star rail",skins:{
    default:{name:"기본 (선주 연맹)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")},
    fleeting_glow:{name:"공식 「찰나의 빛」 (Fleeting Glow)",baseTagsOverride:"yao guang (fleeting glow) (honkai: star rail), honkai: star rail",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_rover_f:{faction:"wuwa:main",name:"방랑자 (여) (Female Rover)",defaultBody:"medium",baseTags:"female rover (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (방랑자)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    perpetual_spark:{name:"공식 「영원한 불꽃」 (Perpetual Spark)",baseTagsOverride:"female rover (perpetual spark) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_shorekeeper:{faction:"wuwa:blackshores",name:"파수인 (Shorekeeper)",defaultBody:"medium",baseTags:"shorekeeper (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (검은 해안)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  wuwa_camellya:{faction:"wuwa:blackshores",name:"카멜리아 (Camellya)",defaultBody:"medium",baseTags:"camellya (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (검은 해안)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_changli:{faction:"wuwa:huanglong",name:"장리 (Changli)",defaultBody:"voluptuous",baseTags:"changli (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (금주 참사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")},
    laurel_nymph:{name:"공식 「월계수의 요정」 (Laurel Nymph)",baseTagsOverride:"changli (laurel nymph) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","open","dress","aside","nopan","mess","torn")}
  }},
  wuwa_jinhsi:{faction:"wuwa:huanglong",name:"금희 (Jinhsi)",defaultBody:"medium",baseTags:"jinhsi (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (금주 영윤)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    peach_blossom:{name:"공식 「복숭아꽃」 (Peach Blossom)",baseTagsOverride:"jinhsi (peach blossom) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_yinlin:{faction:"wuwa:huanglong",name:"음림 (Yinlin)",defaultBody:"voluptuous",baseTags:"yinlin (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (순찰관)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  wuwa_zhezhi:{faction:"wuwa:huanglong",name:"절지 (Zhezhi)",defaultBody:"medium",baseTags:"zhezhi (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (화가)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_carlotta:{faction:"wuwa:rinascita",name:"카를로타 (Carlotta)",defaultBody:"small",baseTags:"carlotta (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (몬텔리 가문)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    splashing_summer:{name:"공식 「물보라 여름」 (Splashing Summer)",baseTagsOverride:"carlotta (splashing summer) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","open","aside","nopan","mess","torn")}
  }},
  wuwa_phoebe:{faction:"wuwa:rinascita",name:"페비 (Phoebe)",defaultBody:"medium",baseTags:"phoebe (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (수도회)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_cantarella:{faction:"wuwa:rinascita",name:"칸타렐라 (Cantarella)",defaultBody:"voluptuous",baseTags:"cantarella (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (피살리아 가주)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  wuwa_zani:{faction:"wuwa:rinascita",name:"젠니 (Zani)",defaultBody:"voluptuous",baseTags:"zani (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (아베라르도 은행)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","shirt","pants","aside","nopan","taut","mess","torn")},
    downtown_repose:{name:"공식 「도심의 휴식」 (Downtown Repose)",baseTagsOverride:"zani (downtown repose) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","shirt","shorts","skirt","aside","nopan","mess","torn")}
  }},
  wuwa_cartethyia:{faction:"wuwa:rinascita",name:"카르티시아 (Cartethyia)",defaultBody:"medium",baseTags:"cartethyia (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (리나시타)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  wuwa_lupa:{faction:"wuwa:rinascita",name:"루파 (Lupa)",defaultBody:"medium",baseTags:"lupa (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (일곱 언덕)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","shorts","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_iuno:{faction:"wuwa:rinascita",name:"유노 (Iuno)",defaultBody:"medium",baseTags:"iuno (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (일곱 언덕 사제)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  wuwa_phrolova:{faction:"wuwa:fractsidus",name:"플로로 (Phrolova)",defaultBody:"medium",baseTags:"phrolova (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (잔성회)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_aemeath:{faction:"wuwa:lahairoi",name:"에이메스 (Aemeath)",defaultBody:"medium",baseTags:"aemeath (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (라하이 로이)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_chisa:{faction:"wuwa:lahairoi",name:"치사 (Chisa)",defaultBody:"medium",baseTags:"chisa (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (세일러복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")},
    peach_parfait:{name:"공식 「피치 파르페」 (Peach Parfait)",baseTagsOverride:"chisa (peach parfait) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","open","skirt","aside","nopan","mess","torn")}
  }},
  wuwa_encore:{faction:"wuwa:blackshores",name:"앙코 (Encore)",defaultBody:"small",baseTags:"encore (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (검은 해안)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  wuwa_sanhua:{faction:"wuwa:huanglong",name:"산화 (Sanhua)",defaultBody:"medium",baseTags:"sanhua (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (금주 수위관)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")},
    exorcistic_adjuration:{name:"공식 「구마의 기도」 (Exorcistic Adjuration)",baseTagsOverride:"sanhua (exorcistic adjuration) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  wuwa_lynae:{faction:"wuwa:lahairoi",name:"리네 (Lynae)",defaultBody:"medium",baseTags:"lynae (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (라하이 로이)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")},
    peppermint:{name:"공식 「페퍼민트」 (Peppermint)",baseTagsOverride:"lynae (peppermint) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","open","shorts","aside","nopan","mess","torn")}
  }},
  wuwa_mornye:{faction:"wuwa:lahairoi",name:"모르니 (Mornye)",defaultBody:"medium",baseTags:"mornye (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (라하이 로이)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    plush_dream:{name:"공식 「포근한 꿈」 (Plush Dream)",baseTagsOverride:"mornye (plush dream) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","shorts","dress","aside","nopan","mess","torn")}
  }},
  wuwa_hiyuki:{faction:"wuwa:lahairoi",name:"히유키 (Hiyuki)",defaultBody:"medium",baseTags:"hiyuki (wuthering waves), wuthering waves",skins:{
    default:{name:"기본 (라하이 로이)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    lune_noire:{name:"공식 「륀 누아르」 (Lune Noire)",baseTagsOverride:"hiyuki (lune noire) (wuthering waves), wuthering waves",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  frieren_frieren:{faction:"frieren:party",name:"프리렌 (Frieren)",defaultBody:"small",baseTags:"frieren, sousou no frieren",skins:{
    default:{name:"기본 (마법사 복장)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  frieren_fern:{faction:"frieren:party",name:"페른 (Fern)",defaultBody:"voluptuous",baseTags:"fern (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (코트 · 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  frieren_ubel:{faction:"frieren:mages",name:"위벨 (Übel)",defaultBody:"medium",baseTags:"ubel (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (블랙 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  frieren_aura:{faction:"frieren:mages",name:"아우라 (Aura)",defaultBody:"medium",baseTags:"aura (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (단두대의 아우라)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  frieren_flamme:{faction:"frieren:mages",name:"플람메 (Flamme)",defaultBody:"voluptuous",baseTags:"flamme (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (대마법사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  frieren_serie:{faction:"frieren:mages",name:"제리에 (Serie)",defaultBody:"small",baseTags:"serie (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (마법협회 수장)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  frieren_linie:{faction:"frieren:mages",name:"린니에 (Linie)",defaultBody:"small",baseTags:"linie (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (아우라의 수하)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  frieren_kanne:{faction:"frieren:mages",name:"칸네 (Kanne)",defaultBody:"small",baseTags:"kanne (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (물의 마법사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }},
  frieren_lawine:{faction:"frieren:mages",name:"라비네 (Lawine)",defaultBody:"medium",baseTags:"lawine (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (얼음 마법사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","open","aside","nopan","mess","torn")}
  }},
  frieren_methode:{faction:"frieren:mages",name:"메토데 (Methode)",defaultBody:"voluptuous",baseTags:"methode (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (1급 마법사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","open","aside","nopan","taut","mess","torn")}
  }},
  frieren_sense:{faction:"frieren:mages",name:"젠제 (Sense)",defaultBody:"medium",baseTags:"sense (sousou no frieren), sousou no frieren",skins:{
    default:{name:"기본 (1급 마법사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","open","aside","nopan","mess","torn")}
  }},
  csm_makima:{faction:"csm:public",name:"마키마 (Makima)",defaultBody:"medium",baseTags:"makima (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (공안 정장)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","taut","mess","torn")}
  }},
  csm_power:{faction:"csm:public",name:"파워 (Power)",defaultBody:"small",baseTags:"power (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (공안 · 캐주얼)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","shorts","open","aside","nopan","mess","torn")}
  }},
  csm_reze:{faction:"csm:devils",name:"레제 (Reze)",defaultBody:"medium",baseTags:"reze (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (민소매 셔츠 · 쇼츠)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","shorts","open","aside","nopan","mess","torn")}
  }},
  csm_kobeni:{faction:"csm:public",name:"코베니 (Kobeni)",defaultBody:"small",baseTags:"higashiyama kobeni, chainsaw man",skins:{
    default:{name:"기본 (공안 정장)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","mess","torn")}
  }},
  csm_asa:{faction:"csm:devils",name:"아사 (Asa)",defaultBody:"medium",baseTags:"mitaka asa, chainsaw man",skins:{
    default:{name:"기본 (교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  csm_yoru:{faction:"csm:devils",name:"요루 (Yoru)",defaultBody:"medium",baseTags:"yoru (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (전쟁의 악마 · 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  csm_himeno:{faction:"csm:public",name:"히메노 (Himeno)",defaultBody:"voluptuous",baseTags:"himeno (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (공안 정장)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","taut","mess","torn")}
  }},
  csm_quanxi:{faction:"csm:devils",name:"콴시 (Quanxi)",defaultBody:"voluptuous",baseTags:"quanxi (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (최초의 데빌 헌터)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","taut","mess","torn")}
  }},
  csm_fami:{faction:"csm:devils",name:"키가 (Fami)",defaultBody:"medium",baseTags:"fami (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (기아의 악마 · 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }},
  csm_fumiko:{faction:"csm:public",name:"후미코 (Fumiko)",defaultBody:"medium",baseTags:"mifune fumiko, chainsaw man",skins:{
    default:{name:"기본 (공안 정장)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","taut","mess","torn")}
  }},
  csm_nayuta:{faction:"csm:devils",name:"나유타 (Nayuta)",defaultBody:"small",baseTags:"nayuta (chainsaw man), chainsaw man",skins:{
    default:{name:"기본 (지배의 악마 · 사복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","shorts","open","aside","nopan","mess","torn")}
  }},
  kny_nezuko:{faction:"kimetsu:corps",name:"네즈코 (Nezuko)",defaultBody:"medium",baseTags:"kamado nezuko, kimetsu no yaiba",skins:{
    default:{name:"기본 (기모노 · 하오리)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","mess","torn")}
  }},
  kny_shinobu:{faction:"kimetsu:corps",name:"시노부 (Shinobu)",defaultBody:"medium",baseTags:"kochou shinobu, kimetsu no yaiba",skins:{
    default:{name:"기본 (귀살대복 · 나비 하오리)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","mess","torn")}
  }},
  kny_mitsuri:{faction:"kimetsu:corps",name:"미츠리 (Mitsuri)",defaultBody:"voluptuous",baseTags:"kanroji mitsuri, kimetsu no yaiba",skins:{
    default:{name:"기본 (귀살대복 · 하오리)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","thigh","open","aside","nopan","taut","mess","torn")}
  }},
  kny_kanao:{faction:"kimetsu:corps",name:"카나오 (Kanao)",defaultBody:"medium",baseTags:"tsuyuri kanao, kimetsu no yaiba",skins:{
    default:{name:"기본 (귀살대복 · 망토)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","open","aside","nopan","mess","torn")}
  }},
  kny_daki:{faction:"kimetsu:demons",name:"다키 (Daki)",defaultBody:"voluptuous",baseTags:"daki (kimetsu no yaiba), kimetsu no yaiba",skins:{
    default:{name:"기본 (상현 6)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","aside","nopan","taut","mess","torn")}
  }},
  kny_tamayo:{faction:"kimetsu:demons",name:"타마요 (Tamayo)",defaultBody:"medium",baseTags:"tamayo (kimetsu no yaiba), kimetsu no yaiba",skins:{
    default:{name:"기본 (기모노)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","mess","torn")}
  }},
  kny_kanae:{faction:"kimetsu:corps",name:"코쵸우 카나에 (Kanae)",defaultBody:"medium",baseTags:"kochou kanae, kimetsu no yaiba",skins:{
    default:{name:"기본 (귀살대복 · 나비 하오리)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","mess","torn")}
  }},
  kny_aoi:{faction:"kimetsu:corps",name:"칸자키 아오이 (Aoi)",defaultBody:"small",baseTags:"kanzaki aoi, kimetsu no yaiba",skins:{
    default:{name:"기본 (나비저택 간호복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","open","aside","nopan","mess","torn")}
  }},
  kny_nakime:{faction:"kimetsu:demons",name:"나키메 (Nakime)",defaultBody:"medium",baseTags:"nakime (kimetsu no yaiba), kimetsu no yaiba",skins:{
    default:{name:"기본 (무한성 · 기모노)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","mess","torn")}
  }},
  kny_makomo:{faction:"kimetsu:corps",name:"마코모 (Makomo)",defaultBody:"small",baseTags:"makomo (kimetsu no yaiba), kimetsu no yaiba",skins:{
    default:{name:"기본 (기모노 · 여우가면)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","mess","torn")}
  }},
  jjk_maki:{faction:"jjk:tokyo",name:"젠인 마키 (Maki)",defaultBody:"medium",baseTags:"zen'in maki, jujutsu kaisen",skins:{
    default:{name:"기본 (주술고전 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }},
  jjk_nobara:{faction:"jjk:tokyo",name:"쿠기사키 노바라 (Nobara)",defaultBody:"medium",baseTags:"kugisaki nobara, jujutsu kaisen",skins:{
    default:{name:"기본 (주술고전 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }},
  jjk_meimei:{faction:"jjk:sorcerers",name:"메이메이 (Mei Mei)",defaultBody:"voluptuous",baseTags:"mei mei (jujutsu kaisen), jujutsu kaisen",skins:{
    default:{name:"기본 (블랙 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","open","aside","nopan","taut","mess","torn")}
  }},
  jjk_utahime:{faction:"jjk:sorcerers",name:"우타히메 (Utahime)",defaultBody:"medium",baseTags:"iori utahime, jujutsu kaisen",skins:{
    default:{name:"기본 (무녀복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","shirt","skirt","aside","nopan","mess","torn")}
  }},
  jjk_miwa:{faction:"jjk:sorcerers",name:"미와 (Miwa)",defaultBody:"medium",baseTags:"miwa kasumi, jujutsu kaisen",skins:{
    default:{name:"기본 (교토고 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }},
  jjk_yuki:{faction:"jjk:sorcerers",name:"츠쿠모 유키 (Yuki)",defaultBody:"voluptuous",baseTags:"tsukumo yuki, jujutsu kaisen",skins:{
    default:{name:"기본 (특급 주술사)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","pants","open","aside","nopan","taut","mess","torn")}
  }},
  jjk_shoko:{faction:"jjk:sorcerers",name:"이에이리 쇼코 (Shoko)",defaultBody:"medium",baseTags:"ieiri shoko, jujutsu kaisen",skins:{
    default:{name:"기본 (의사 가운)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","mess","torn")}
  }},
  jjk_mai:{faction:"jjk:tokyo",name:"젠인 마이 (Mai)",defaultBody:"medium",baseTags:"zen'in mai, jujutsu kaisen",skins:{
    default:{name:"기본 (교토고 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }},
  rezero_rem:{faction:"rezero:emilia",name:"렘 (Rem)",defaultBody:"medium",baseTags:"rem (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (메이드복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","taut","mess","torn")},
    white_dress:{name:"사복·드레스 (White Dress)",tags:"white dress",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  rezero_ram:{faction:"rezero:emilia",name:"람 (Ram)",defaultBody:"small",baseTags:"ram (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (메이드복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    white_dress:{name:"사복·드레스 (White Dress)",tags:"white dress",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")}
  }},
  rezero_emilia:{faction:"rezero:emilia",name:"에밀리아 (Emilia)",defaultBody:"medium",baseTags:"emilia (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (화이트 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    maid:{name:"메이드복 (Maid)",tags:"maid, maid headdress",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  rezero_echidna:{faction:"rezero:witches",name:"에키드나 (Echidna)",defaultBody:"medium",baseTags:"echidna (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (탐욕의 마녀)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","aside","nopan","mess","torn")},
    school:{name:"교복 (School Uniform)",tags:"school uniform",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  rezero_priscilla:{faction:"rezero:royal",name:"프리실라 (Priscilla)",defaultBody:"voluptuous",baseTags:"priscilla barielle, re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (진홍 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")},
    white_dress:{name:"화이트 드레스 (White Dress)",tags:"white dress",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  rezero_beatrice:{faction:"rezero:emilia",name:"베아트리스 (Beatrice)",defaultBody:"small",baseTags:"beatrice (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (금서고 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
    maid:{name:"메이드복 (Maid)",tags:"maid, maid headdress",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")}
  }},
  rezero_elsa:{faction:"rezero:witches",name:"엘자 그란힐테 (Elsa)",defaultBody:"voluptuous",baseTags:"elsa granhiert, re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (창자 사냥꾼 · 블랙 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  rezero_crusch:{faction:"rezero:royal",name:"크루쉬 칼스텐 (Crusch)",defaultBody:"medium",baseTags:"crusch karsten, re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (군복 · 코트)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","pants","open","aside","nopan","taut","mess","torn")}
  }},
  rezero_frederica:{faction:"rezero:emilia",name:"프레데리카 (Frederica)",defaultBody:"voluptuous",baseTags:"frederica baumann, re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (메이드복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","taut","mess","torn")}
  }},
  rezero_felt:{faction:"rezero:royal",name:"펠트 (Felt)",defaultBody:"small",baseTags:"felt (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (빈민가 의상)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","shorts","open","aside","nopan","mess","torn")}
  }},
  rezero_anastasia:{faction:"rezero:royal",name:"아나스타시아 (Anastasia)",defaultBody:"small",baseTags:"anastasia hoshin, re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (호신 상회 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","open","aside","nopan","mess","torn")}
  }},
  rezero_minerva:{faction:"rezero:witches",name:"미네르바 (Minerva)",defaultBody:"voluptuous",baseTags:"minerva (re:zero), re:zero kara hajimeru isekai seikatsu",skins:{
    default:{name:"기본 (분노의 마녀)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","open","aside","nopan","taut","mess","torn")}
  }},
  eva_asuka:{faction:"eva:nerv",name:"아스카 (Asuka)",defaultBody:"medium",baseTags:"souryuu asuka langley, neon genesis evangelion",skins:{
    default:{name:"기본 (플러그슈트 · 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","open","aside","nopan","taut","mess","torn")},
    plugsuit:{name:"플러그슈트 (Plugsuit)",tags:"plugsuit (evangelion), red bodysuit, interface headset (evangelion)",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","aside","nopan","taut","mess","torn")},
    school:{name:"교복 (Tokyo-3 School)",tags:"tokyo-3 middle school uniform, school uniform",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  eva_rei:{faction:"eva:nerv",name:"아야나미 레이 (Rei)",defaultBody:"small",baseTags:"ayanami rei, neon genesis evangelion",skins:{
    default:{name:"기본 (플러그슈트 · 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","open","aside","nopan","mess","torn")},
    plugsuit:{name:"플러그슈트 (Plugsuit)",tags:"plugsuit (evangelion), white bodysuit, interface headset (evangelion)",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","aside","nopan","mess","torn")},
    school:{name:"교복 (Tokyo-3 School)",tags:"tokyo-3 middle school uniform, school uniform",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  eva_misato:{faction:"eva:nerv",name:"미사토 (Misato)",defaultBody:"voluptuous",baseTags:"katsuragi misato, neon genesis evangelion",skins:{
    default:{name:"기본 (NERV 재킷 · 드레스)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","dressAside","open","aside","nopan","taut","mess","torn")},
    nerv:{name:"NERV 재킷 (NERV Uniform)",tags:"nerv uniform, red jacket",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","dress","open","aside","nopan","taut","mess","torn")},
    dress:{name:"블랙 드레스 (Evening Dress)",tags:"black dress, evening gown",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")}
  }},
  eva_mari:{faction:"eva:nerv",name:"마리 (Mari)",defaultBody:"voluptuous",baseTags:"makinami mari illustrious, neon genesis evangelion",skins:{
    default:{name:"기본 (플러그슈트 · 교복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","open","aside","nopan","taut","mess","torn")},
    plugsuit:{name:"플러그슈트 (Plugsuit)",tags:"plugsuit (evangelion), pink bodysuit, interface headset (evangelion)",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","aside","nopan","taut","mess","torn")},
    school:{name:"교복 (School Uniform)",tags:"school uniform",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","thigh","aside","nopan","mess","torn")}
  }},
  eva_ritsuko:{faction:"eva:nerv",name:"아카기 리츠코 (Ritsuko)",defaultBody:"medium",baseTags:"akagi ritsuko, neon genesis evangelion",skins:{
    default:{name:"기본 (연구원 가운)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","open","aside","nopan","mess","torn")}
  }},
  eva_sakura:{faction:"eva:nerv",name:"스즈하라 사쿠라 (Sakura)",defaultBody:"medium",baseTags:"suzuhara sakura, neon genesis evangelion",skins:{
    default:{name:"기본 (WILLE 제복)",tags:"",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","jacket","shirt","skirt","thigh","open","aside","nopan","mess","torn")}
  }}
};

const CHAR_CUSTOM_KEY = "nai_char_custom_v1";
const DEFAULT_CUSTOM_CLOTH_OPTS = clothOf(
  "nude","bottomless","topless","shirt","jacket","dress","skirt","pants","bra","aside","nopan","open","mess","torn"
);
const CHAR_BODY_VALUES = ["small","medium","voluptuous"];
const COMMON_OUTFITS = {
  bunny:       {name:"바니걸 (bunny girl)",tags:"playboy bunny, black leotard, strapless leotard, rabbit ears, bow tie, wrist cuffs, black pantyhose, high heels",nudeTags:"rabbit ears, wrist cuffs",clothOptions:clothOf("nude","bottomless","topless","open","thigh","aside","nopan","taut","mess","torn")},
  maid:        {name:"메이드복 (maid)",tags:"maid, maid headdress, black dress, white apron, frills, white thighhighs",nudeTags:"maid headdress",clothOptions:clothOf("nude","bottomless","topless","dress","dressAside","thigh","aside","nopan","mess","torn")},
  sailor:      {name:"세일러 교복 (serafuku)",tags:"serafuku, sailor collar, white shirt, neckerchief, pleated skirt, miniskirt, thighhighs",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","skirt","skirtPull","thigh","aside","nopan","mess","torn")},
  ol:          {name:"오피스룩 (office lady)",tags:"office lady, white shirt, collared shirt, necktie, blazer, pencil skirt, black pantyhose, high heels",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","jacket","skirt","thigh","aside","nopan","taut","mess","torn")},
  lingerie:    {name:"란제리 (lingerie)",tags:"lingerie, lace-trimmed bra, lace-trimmed panties, garter belt, thighhighs",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","bra","aside","nopan","thigh","mess","torn")},
  microbikini: {name:"마이크로 비키니 (bikini)",tags:"micro bikini, string bikini, bikini top, bikini bottom",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","swim","aside","nopan")},
  sukusui:     {name:"스쿨미즈 (school swimsuit)",tags:"school swimsuit, one-piece swimsuit",nudeTags:"",clothOptions:clothOf("nude","topless","swim","aside","taut","mess","torn")},
  qipao:       {name:"치파오 (china dress)",tags:"china dress, qipao, slit dress, detached sleeves",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","dress","dressAside","aside","nopan","taut","mess","torn")},
  miko:        {name:"무녀복 (miko)",tags:"japanese clothes, miko, white kimono, red hakama, wide sleeves",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","open","skirt","aside","nopan","mess","torn")},
  gym:         {name:"짐웨어 (sportswear)",tags:"sports bra, bike shorts, athletic wear",nudeTags:"",clothOptions:clothOf("nude","bottomless","topless","shirt","shorts","aside","nopan","taut","mess")},
  goth:        {name:"고스 로리타 (gothic lolita)",tags:"gothic lolita, black dress, frills, choker, thighhighs",nudeTags:"choker",clothOptions:clothOf("nude","bottomless","topless","dress","thigh","aside","nopan","mess","torn")},
  boyfriend:   {name:"와이셔츠 한 장 (oversized)",tags:"oversized shirt, white shirt, collared shirt, unbuttoned, no pants",nudeTags:"",clothOptions:clothOf("nude","shirt","open","aside","nopan","mess")}
};
const ANIMAL_EARS_RE = /\b(?:animal ears|fox ears|rabbit ears|cat ears|dog ears|wolf ears|goat ears|bear ears|tiger ears|mouse ears|rat ears|horse ears|lion ears|deer ears|cow ears|sheep ears)\b/i;
const BUILTIN_ANIMAL_EAR_IDS = new Set(["miyabi","ellen","nekomata","jane_doe","pulchra","zhao","lycaon","ben","ju_fufu","tingyun","fugue","feixiao","jiaoqiu","yukong","cipher","lingyang","yae_miko","tighnari","kirara","lynette"]);
const BUILTIN_FURRY_IDS = new Set(["pulchra","zhao","lycaon","ben"]);
const BUILTIN_EYE_COVER_IDS = new Set(["trigger"]);
function charHasBuiltinId(charObj, idSet){
  if(!charObj)return false;
  const cid=String(charObj.id||"").toLowerCase();
  if(cid&&idSet.has(cid))return true;
  const activeId=typeof getActiveSingle==="function"?String(getActiveSingle("group-char")||"").toLowerCase():"";
  return Boolean(activeId&&idSet.has(activeId)&&getEffectiveCharacters?.()?.[activeId]===charObj);
}
const MALE_BUILD_MAP = {
  slim:     {ko:"슬림",en:"slender male, lean",full:"slender male, lean",crop:"slender male, lean"},
  average:  {ko:"표준 체격",en:"average build, toned",full:"average build, toned",crop:"toned"},
  muscular: {ko:"근육질",en:"muscular, broad shoulders",full:"muscular, veins, broad shoulders",crop:"muscular"},
  bara:     {ko:"거구·체격차",en:"large male, size diff",full:"large male, muscular, broad shoulders, veins",crop:"muscular"}
};
const MALE_SIZE_MAP = {
  small:{ko:"작음",en:"small penis",tag:"small penis"},
  large:{ko:"큼",en:"large, thick penis",tag:"large penis, thick penis"},
  huge:{ko:"거근",en:"huge, veiny penis",tag:"huge penis, veiny penis"},
  veiny:{ko:"핏줄 강조",en:"large, veiny penis",tag:"large penis, veiny penis"}
};
const CUSTOM_TAG_IDS = {main:"custom-tag-main",char1:"custom-tag-char1",male:"custom-tag-male",uc:"custom-tag-uc"};
const CHAR_EDITOR_IDS = {name:"char-edit-name",defaultBody:"char-edit-body",baseTags:"char-edit-base",skinTags:"char-edit-skin",nudeTags:"char-edit-nude"};
let charEditorNewMode = false;

function readCharCustom() {
  try {
    const raw = JSON.parse(localStorage.getItem(CHAR_CUSTOM_KEY) || "null");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      return {
        overrides: raw.overrides && typeof raw.overrides === "object" && !Array.isArray(raw.overrides)
          ? Object.assign(Object.create(null), raw.overrides) : Object.create(null),
        deletedBuiltins: Array.isArray(raw.deletedBuiltins) ? raw.deletedBuiltins.filter(id => typeof id === "string") : []
      };
    }
  } catch (error) {}
  return {overrides:Object.create(null),deletedBuiltins:[]};
}

function writeCharCustom(data){return safeSetStorage(CHAR_CUSTOM_KEY,JSON.stringify(data));}
function getEffectiveCharacters() {
  const {overrides, deletedBuiltins} = readCharCustom();
  const deleted = new Set(deletedBuiltins);
  const out = Object.create(null);
  for (const [id, base] of Object.entries(CHARACTERS)) {
    if (deleted.has(id)) continue;
    const override = overrides[id];
    if (!override || typeof override !== "object" || Array.isArray(override)) {
      out[id] = base;
      continue;
    }
    const skin = base.skins.default || Object.values(base.skins)[0];
    out[id] = {
      ...base,
      name: String(override.name || base.name),
      defaultBody: CHAR_BODY_VALUES.includes(override.defaultBody) ? override.defaultBody : base.defaultBody,
      baseTags: typeof override.baseTags === "string" ? override.baseTags : base.baseTags,
      skins: {
        ...base.skins,
        default: {
          ...skin,
          name: String(override.skinName || skin.name || "기본 의상"),
          tags: typeof override.skinTags === "string" ? override.skinTags : typeof override.defaultSkinTags === "string" ? override.defaultSkinTags : skin.tags,
          nudeTags: typeof override.nudeTags === "string" ? override.nudeTags : skin.nudeTags
        }
      }
    };
  }
  for (const [id, override] of Object.entries(overrides)) {
    if (Object.hasOwn(CHARACTERS, id) || !override || typeof override !== "object" || Array.isArray(override)) continue;
    out[id] = {
      name: String(override.name || "커스텀 캐릭터"),
      defaultBody: CHAR_BODY_VALUES.includes(override.defaultBody) ? override.defaultBody : "medium",
      baseTags: String(override.baseTags || ""),
      isCustom: true,
      faction: "custom",
      skins: {
        default: {
          name: String(override.skinName || "기본 의상"),
          tags: String(override.skinTags || ""),
          nudeTags: String(override.nudeTags || ""),
          clothOptions: DEFAULT_CUSTOM_CLOTH_OPTS
        }
      }
    };
  }
  return out;
}

function resolveActiveOutfitObj(charObj) {
  return resolveOutfitObjForState(charObj,getActiveSingle("group-common-outfit"),getActiveSingle("group-skin"));
}

function resolveOutfitObjForState(charObj,commonId,selectedSkin) {
  if (commonId && Object.hasOwn(COMMON_OUTFITS, commonId)) {
    const outfit = {...COMMON_OUTFITS[commonId],isCommon:true,id:commonId};
    if (commonId === "bunny" && (ANIMAL_EARS_RE.test((charObj?.baseTags || "").replace(/_/g, " ")) || charHasBuiltinId(charObj, BUILTIN_ANIMAL_EAR_IDS))) {
      const stripCsv = (text, drops) => text.split(", ").filter(tag => !drops.includes(tag)).join(", ");
      outfit.tags = stripCsv(outfit.tags, ["rabbit ears","playboy bunny"]);
      outfit.nudeTags = stripCsv(outfit.nudeTags, ["rabbit ears"]);
    }
    return outfit;
  }
  if (!charObj) return null;
  const fallbackKey = Object.hasOwn(charObj.skins, "default") ? "default" : Object.keys(charObj.skins)[0];
  const skinKey = (selectedSkin && Object.hasOwn(charObj.skins, selectedSkin)) ? selectedSkin : fallbackKey;
  return skinKey && charObj.skins[skinKey] ? {...charObj.skins[skinKey],isCommon:false,id:skinKey} : null;
}

function applyMaleBuildToCloth(clothStr, buildKey, isBodyCrop) {
  const spec = MALE_BUILD_MAP[buildKey];
  if (isBodyCrop) return spec ? spec.crop : "muscular";
  if (!spec) return clothStr;
  const drop = buildKey === "slim" ? ["muscular","veins","bare pectorals"] : ["muscular","veins"];
  const parts = String(clothStr || "").split(",").map(tag => tag.trim()).filter(tag => tag && !drop.includes(tag));
  if (buildKey === "slim" && !parts.length) parts.push("shirtless");
  return [...parts, spec.full].join(", ");
}

function isPenisVisibleInShot(activePose, shot, isAfterSex) {
  if (!activePose || !shot || isAfterSex) return false;
  const id = activePose.id || "";
  const insertType = POSE_SHOT_CONFIG[id]?.insertType || null;
  const isHumanInsert = ["vaginal","anal","dp"].includes(insertType);
  if (!isHumanInsert && /cunnilingus|facesitting|fingering|vibrator|wand|dildo/i.test(id)) return false;
  const isOralService = Boolean(activePose.hasOral) || /fellatio|deepthroat|irrumatio|double-oral|bukkake/i.test(id);
  const isUpperHandOrPaizuri = /paizuri|handjob/i.test(id);
  const isLowerRub = /footjob|thigh|pussyjob|foreplay-tip|intercrural/i.test(id);
  if (!isHumanInsert && !isOralService && !isUpperHandOrPaizuri && !isLowerRub) return false;
  if (!shot.hideHip) return true;
  const dist = shot.distTag || "";
  if (isOralService && dist !== CROP.ASS && dist !== CROP.THIGH) return true;
  if (isUpperHandOrPaizuri && dist !== CROP.FACE && dist !== CROP.ASS && dist !== CROP.THIGH) return true;
  return false;
}

const GAZE_CHIPS = [
  ["looking at viewer","카메라 응시"],["looking away","시선 피하기"],["looking at another","상대방 응시"],
  ["looking up","올려다보기"],["looking back","뒤돌아보기"]
];
const NO_COMPATIBLE_ACTIONS="현재 체위·구도에서 선택 가능한 항목이 없어요";
const MANUAL_TOUCHES=new Set(["breast squeezing","nipple tweak","breast sucking"]);
const MANUAL_FEMALE_HANDS=new Set(["lift_breasts","cover_breasts","finger_to_mouth","double_peace","spread_pussy"]);
const EXTREMITY_CHIPS = [
  ["curled toes","발가락 오므림"],["arched back","등·허리 휨"],["clenched hands","주먹 꽉 쥠"],
  ["body blush","전신 홍조"],["stomach bulge","아랫배 볼록·깊은 압박"]
];
const GAZE_TAGS_RE = /^(?:looking at viewer|looking away|looking at another|looking up|looking down|looking back|looking at mirror|eye contact)$/i;
const FRONT_POSE_RE = /(?:missionary|mating-press|folded|piledriver|lotus|amazon|pussyjob|desk|cunnilingus|irrumatio|fellatio|paizuri|handjob|footjob|double-oral|bukkake|suspend|human-restraint|full-service|filming-mix|foreplay-tip|intercrural|wall-pin|car-backseat|facesitting|rev-missionary|solo-foreplay-undress|after-(?:dp|tangle|filming|cowgirl)|solo-(?:masturbation|dildo|leg-lift|wand|machine|sit|after-finger|after-dildo))/i;
const OCCUPIED_HANDS_RE = /\b(?:wrist grab|arm grab|bound wrists|bound arms|shibari|handcuffs|sheet grab|covering own mouth)\b/i;
const DOT_DIET_DROP_SET = new Set([
  "depth of field","blurry background","motion blur","chiaroscuro","detailed skin","shiny skin",
  "soft skin","smooth skin","skindentation","detailed face","detailed hair","detailed background","viscous liquid",
  "photorealistic","bokeh","chromatic aberration","bloom","subsurface scattering","realistic"
]);
const CUSTOM_QUICK_TAGS = {
  main:[["mirror","거울"],["steam","수증기"],["heart","하트 이펙트"],["bokeh","보케"],["god rays","빛내림"],
    ["vignette","비네팅"],["lens flare","렌즈 플레어"],["petals","꽃잎"],["rain","비"]],
  char1:[["glasses","안경"],["choker","초커"],["thigh strap","허벅지 스트랩"],["garter straps","가터 스트랩"],
    ["tanlines","선탠 자국"],["pubic hair","음모"],["lactation","모유"],["sweatdrop","땀방울"]],
  male:[["condom","콘돔"],["tattoo","문신"],["ring","반지"],["dark-skinned male","구릿빛 남캐"],
    ["piercing","피어싱"],["watch","손목시계"]],
  uc:[["pubic hair","음모 차단"],["tanlines","선탠 차단"],["glasses","안경 차단"],["hat","모자 차단"],
    ["extra accessories","장신구 차단"],["monochrome","흑백 차단"],["text","텍스트 차단"]]
};
let t5Anchor=false;
let dotDietDroppedCount=0;

function getFemaleReactionContext(activePose,shot,isAfterSex,customCharText,addonIds=getActiveValues("group-outfit-addon"),onDrop=null){
  const character=getCurrentChar();
  const outfit=resolveActiveOutfitObj(character);
  const baseTags=getEffectiveCharBase(character,outfit);
  const cloth=getActiveValues("group-cloth-state");
  const skinTags=buildEffectiveSkinTags(outfit,cloth);
  const bodyCrop=Boolean(shot?.isCrop&&shot.hideFace);
  const bindTags=getActiveValues("group-bind");
  const bindUse=bindTags.filter(tag=>!bodyCrop||(!tag.includes("ball gag")&&!tag.includes("blindfold"))).join(", ");
  const features=[baseTags,skinTags,bindUse,customCharText].join(", ").replace(/_/g," ");
  const addonRules=evaluateOutfitAddonRules({shot,outfit,cloth,baseFeaturesWithoutAddons:features});
  const addonRes=resolveOutfitAddons(addonIds,addonRules);
  const hasEyeCover=!shot?.hideFace&&(EYE_COVER_RE.test(features)||addonRes.coversEyes||charHasBuiltinId(character,BUILTIN_EYE_COVER_IDS));
  const isFurryChar=/\bfurry\b|\bbody fur\b/i.test(features)||charHasBuiltinId(character,BUILTIN_FURRY_IDS);
  const helplessTags=resolveEffectiveHelplessTags(activePose,isAfterSex,hasEyeCover,onDrop);
  return {baseTags,skinTags,bindUse,hasEyeCover,isFurryChar,helplessTags,outfit,cloth,addonRules,addonRes};
}

function evaluateGazeRules({shot,pose,count,hasEyeCover,helplessTags,activeTouches}){
  const angle=shot?.angleTag||"";
  const id=pose?.id||"";
  const girlPose=[pose?.girlPose,shot?.posePatch].filter(Boolean).join(", ");
  const rearLookback=Boolean(shot?.isLookback)||
    (/\bfrom behind\b/i.test(angle)&&/\blooking back\b/i.test(angle));
  const eyesBlocked=hasEyeCover||helplessTags.includes("closed eyes");
  const frontPose=/\bfrom front\b/i.test(angle)||FRONT_POSE_RE.test(id)||
    (/(?:^|-)cowgirl(?:-|$)/i.test(id)&&!/rev(?:erse)?-?cowgirl/i.test(id))||/\b(?:on back|spread-eagle|facing another)\b/i.test(girlPose);
  const kissing=(activeTouches||[...touchAssignments.b1,...touchAssignments.b2]).includes("kissing");
  const allowed=new Set(GAZE_CHIPS.map(([tag])=>tag).filter(tag=>
    !shot?.hideFace&&
    (!rearLookback||!["looking up","looking at another"].includes(tag))&&
    (!eyesBlocked||tag==="looking back")&&
    (!frontPose||tag!=="looking back")&&
    (Boolean(count&&count!=="solo")||tag!=="looking at another")&&
    (!kissing||!["looking at viewer","looking away","looking back"].includes(tag))));
  return {allowed,eyesBlocked,rearLookback,frontPose,kissing};
}

function evaluateExtremityRules({shot,pose,isAfterSex,isFurryChar,activeTouches,bindTags,helplessTags,isPulledOut=false}){
  const id=pose?.id||"";
  const angle=shot?.angleTag||"";
  const dist=shot?.distTag||"";
  const girlPose=[pose?.girlPose,shot?.posePatch].filter(Boolean).join(", ");
  const roles=(pose?.roles||[]).map(role=>ROLE_TAG_MAP[role]?.pose).filter(Boolean);
  const touches=activeTouches||[...touchAssignments.b1,...touchAssignments.b2];
  const contacts=touches.flatMap(key=>[key,TOUGH_ACTION_LIB[key]?.tag]);
  const handsSources=[girlPose,pose?.boy1Pose,pose?.boy2Pose,...roles,...contacts,
    ...(bindTags||getActiveValues("group-bind")),...(helplessTags||getActiveValues("group-helpless"))].filter(Boolean).join(", ");
  const insertType=POSE_SHOT_CONFIG[id]?.insertType;
  return {
    "curled toes":Boolean(shot&&!shot.hideHip&&shot.showFeet!==false&&/\b(?:full body|wide shot|feet focus)\b/i.test(dist)&&!/\b(?:cowboy shot|upper body)\b/i.test(dist)),
    "arched back":!shot?.isCrop&&!/(?:mating-press|folded|piledriver|prone)/i.test(id)&&!/\bprone\b/i.test(girlPose),
    "clenched hands":!/(?:paizuri|handjob|double-oral|1v5-full-service|1v1-lotus)/i.test(id)&&!OCCUPIED_HANDS_RE.test(handsSources),
    "body blush":true,
    "stomach bulge":["vaginal","dp"].includes(insertType)&&!isAfterSex&&!isPulledOut&&!shot?.hideHip&&
      ![CROP.FACE,CROP.BREAST,CROP.ASS].includes(dist)&&!/\bfrom behind\b/i.test(angle)&&
      !/\b(?:on stomach|all fours|prone|behind another|sex from behind)\b/i.test([girlPose,pose?.mainDesc,pose?.boy1Pose,pose?.boy2Pose].join(", "))&&
      !/(?:mating-press|folded|piledriver|lotus|doggy|prone|spoon|standing-sex|standing-behind|wall-dp|rev-missionary|glass-press|mirror-standing|full-nelson|spitroast|spit-roast)/i.test(id)
  };
}

const lastAutoDroppedAddons=new Map();

function updateReactionFeatureChips(pose,shot,isAfterSex,count){
  const customChar=filterCustomTagSlot(readCustomTags().char1,shot,{penisVisible:isPenisVisibleInShot(pose,shot,isAfterSex)});
  const addonChips=document.querySelectorAll("#group-outfit-addon .chip");
  const activeAddons=[...addonChips].filter(chip=>chip.classList.contains("active")).map(chip=>chip.dataset.val);
  const context=getFemaleReactionContext(pose,shot,isAfterSex,customChar.text,activeAddons);
  for(const chip of addonChips){
    const id=chip.dataset.val;
    const allowed=context.addonRules.allowed.has(id);
    if(allowed){
      lastAutoDroppedAddons.delete(id);
    }else if(chip.classList.contains("active")){
      lastAutoDroppedAddons.set(id,{id,ko:OUTFIT_ADDON_MAP[id].ko,reasons:context.addonRules.blockedById.get(id)});
    }
    chip.classList.toggle("active",context.addonRes.keptIds.includes(id));
    chip.classList.toggle("hidden",!allowed);
  }
  const bindTags=getActiveValues("group-bind");
  const activeTouches=[...touchAssignments.b1,...touchAssignments.b2];
  const handRules=evaluateFemaleHandRules({shot,pose,count,isAfterSex,outfit:context.outfit,
    cloth:context.cloth,activeTouches,bindTags});
  const girlPose=[pose?.girlPose,shot?.posePatch].filter(Boolean).join(", ");
  const poseSource=[girlPose,pose?.mainDesc,shot?.angleTag].filter(Boolean).join(", ");
  const handsBusy=FEMALE_HANDS_BUSY_ID_RE.test(pose?.id||"")||FEMALE_HANDS_BUSY_POSE_RE.test(girlPose);
  const restrained=FEMALE_HAND_RESTRAINT_RE.test(bindTags.join(", "));
  const manualHandRules={
    double_peace:!shot?.hideFace&&!shot?.isCrop&&!FEMALE_FACING_AWAY_RE.test(poseSource),
    spread_pussy:count==="solo"&&!shot?.hideHip&&(!context.outfit||isZoneBare("hip",context.cloth))
  };
  const handChips=[...document.querySelectorAll("#group-female-hand .chip")];
  for(const chip of handChips){
    const id=chip.dataset.val;
    const allowed=handRules.allowed.has(id);
    // UI visibility is separate from effective legacy state and prompt eligibility.
    chip.classList.toggle("hidden",!allowed||manualHandRules[id]===false);
    chip.hidden=!MANUAL_FEMALE_HANDS.has(id);
  }
  paintUiNotice("female-hand-limit-notice",handChips.some(chip=>!chip.hidden&&isShown(chip))?"":NO_COMPATIBLE_ACTIONS);
  const showAddonLimits=Boolean(shot||context.outfit||context.cloth.length||context.addonRules.hasExternalEyeCover);
  paintUiNotice("outfit-addon-notice",showAddonLimits&&context.addonRules.reasons.length?
    "의상 애드온 제한: "+context.addonRules.reasons.join(" · "):"");
  context.helplessTags=resolveEffectiveHelplessTags(pose,isAfterSex,context.hasEyeCover);
  const gaze=evaluateGazeRules({shot,pose,count,...context});
  const extremity=evaluateExtremityRules({shot,pose,isAfterSex,isPulledOut:isPulledOutFor(pose),...context});
  document.getElementById("wrap-gaze").classList.toggle("hidden",Boolean(shot?.hideFace)||gaze.allowed.size===0);
  for(const chip of document.querySelectorAll("#group-gaze .chip")){
    const allowed=gaze.allowed.has(chip.dataset.val);
    chip.classList.toggle("hidden",!allowed);
    if(!allowed)chip.classList.remove("active");
  }
  const manualExtremityRules={
    "arched back":!shot?.hideChest&&!/\barched back\b/i.test(girlPose),
    "clenched hands":!handsBusy&&!restrained&&!shot?.isCrop&&!(shot?.hideChest&&shot?.hideHip)
  };
  const extremityChips=[...document.querySelectorAll("#group-extremity .chip")];
  const activeHand=getActiveSingle("group-female-hand");
  for(const chip of extremityChips){
    const tag=chip.dataset.val;
    const handConflict=tag==="clenched hands"&&chip.classList.contains("active")&&FEMALE_HAND_MAP[activeHand]?.usesHands>0;
    chip.classList.toggle("hidden",!extremity[tag]||handConflict||manualExtremityRules[tag]===false);
    chip.hidden=tag==="stomach bulge";
  }
  const reasons=[];
  if(gaze.eyesBlocked)reasons.push("안대·바이저 또는 감은 눈 상태(눈 응시 제한)");
  if(gaze.rearLookback)reasons.push("후방 뒤돌아보기 샷(올려다보기·상대 응시 제외)");
  if(gaze.frontPose)reasons.push("정면 샷 또는 정면·앙와위 체위(뒤돌아보기 제외)");
  if(count==="solo")reasons.push("단독 모드(상대방 응시 제외)");
  if(gaze.kissing)reasons.push("키스 접촉 중(충돌 시선 제외)");
  const gazeNotice=shot?.hideFace ? "얼굴이 가려진 샷이라 시선을 선택할 수 없어요." :
    gaze.allowed.size<GAZE_CHIPS.length && reasons.length ? "시선 제한: "+reasons.join(" · ") : "";
  paintUiNotice("gaze-limit-notice",gazeNotice);
  paintUiNotice("extremity-limit-notice",extremityChips.some(chip=>!chip.hidden&&isShown(chip))?"":NO_COMPATIBLE_ACTIONS);
}

function applyDotDiet(text,onDrop=null){
  if(!text)return "";
  const tokens=scanFlatGroups(text);
  let removed=0;
  const filtered=filterPromptTags(text,tag=>{
    const key=normalizeFeatureTag(tag);
    const drop=DOT_DIET_DROP_SET.has(key)&&!(key==="smooth skin"&&getSelectedArtStyle()?.id==="ba");
    if(drop){
      removed++;
      onDrop?.(tag,"도트 자동 다이어트");
    }
    return !drop;
  },tokens);
  dotDietDroppedCount+=removed;
  const res=removed?filtered:text;
  return res.replace(/-?\d+(?:\.\d+)?::([^:]+)::/g,"$1");
}

function dotDietNotice(estTokens){
  return "도트 자동 다이어트 적용 (1군 충돌·블러 태그 "+dotDietDroppedCount+"개 정리 · 추정 ~"+estTokens+"토큰)";
}

function summarizeSmartCropForAnchor({femaleFocusCrop,count,pose,shot,baseShot,cine,isPovShot,isRearShot}){
  const maleCount=isPovShot||!count||count==="solo"?0:Math.max(0,parseInt(String(count).split(":")[1]||"0",10));
  if(!maleCount||!pose||!shot)return {maleCount,active:false,leadTier:"none",supportTier:"none",auxLimbCount:0,auxBgCount:0};
  const poseRoles=Array.isArray(pose.roles)?pose.roles:["lead","support"];
  const tiers=[];
  for(let i=0;i<maleCount;i++){
    const roleId=poseRoles[i]||(i===0?"lead":i===1?"support":"observe");
    const roleDef=ROLE_TAG_MAP[roleId]||ROLE_TAG_MAP.observe;
    const legacyPose=i===0?pose.boy1Pose:(i===1?pose.boy2Pose:"");
    const overridePose=i===0?(baseShot?.boy1PoseOverride||shot?.boy1PoseOverride||""):
      (i===1?(baseShot?.boy2PoseOverride||shot?.boy2PoseOverride||""):"");
    const rolePose=overridePose||legacyPose||roleDef.pose||"";
    const actorKeys=i===0?touchAssignments.b1:(i===1?touchAssignments.b2:[]);
    const mouthExempt=hasMouthTouch(actorKeys)||FIXED_MALE_MOUTH_RE.test(rolePose);
    const rearHybrid=i===0&&isRearShot&&pose.id!=="1v1-rev-cowgirl";
    tiers.push(resolveSmartCropTier({femaleFocusCrop,count,pose,shot,cine,isPovShot,mouthExempt,rearHybrid,maleIndex:i,roleId, oralActor:/\b(?:fellatio|irrumatio)\b|\boral\b/i.test(rolePose)}));
  }
  const auxTiers=tiers.slice(2);
  const auxLimbCount=auxTiers.filter(t=>t==="aux_limb").length;
  const auxBgCount=auxTiers.filter(t=>t==="aux_bg").length;
  return {maleCount,active:tiers.some(t=>["strong","head_only","aux_limb","aux_bg"].includes(t)),
    leadTier:tiers[0]||"none",supportTier:tiers[1]||"none",auxLimbCount,auxBgCount};
}
function buildSmartCropClause(sc,isAfterSex){
  if(sc.maleCount===1){
    if(sc.leadTier==="strong")return "with the man's head and upper body cropped out of the frame";
    return isAfterSex?"with the man beside her while his head remains outside the frame":
      "with the man supporting her while his head remains outside the frame";
  }
  if(sc.maleCount===2){
    const bothStrong=sc.leadTier==="strong"&&sc.supportTier==="strong";
    const bothHead=sc.leadTier==="head_only"&&sc.supportTier==="head_only";
    const anyStrong=sc.leadTier==="strong"||sc.supportTier==="strong";
    const anyVisible=sc.leadTier==="none"||sc.supportTier==="none";
    if(bothStrong)return "with both men's heads and upper bodies cropped out of the frame";
    if(bothHead)return "with two men close around her while their heads remain outside the frame";
    if(anyStrong&&anyVisible)return "with one man beside her while the other man's upper body is cropped out of the frame";
    return "with both men partially cropped at the upper frame edges";
  }
  const parts=[],primaryStrong=sc.leadTier==="strong"||sc.supportTier==="strong";
  if(primaryStrong)parts.push(sc.leadTier==="strong"&&sc.supportTier==="strong"?
    "both primary men's upper bodies cropped out of the frame":"the primary partner's upper body cropped out of the frame");
  else if(sc.leadTier==="head_only"||sc.supportTier==="head_only")parts.push("the primary men's heads kept outside the frame");
  if(sc.auxLimbCount>0)parts.push(sc.auxLimbCount===1?"an additional man partially framed at the edge":"additional men partially framed at the edges");
  if(sc.auxBgCount>0)parts.push(sc.auxBgCount===1?"another man waiting blurred in the background":"additional men waiting blurred in the background");
  if(parts.length===1)return "with "+parts[0];
  if(parts.length===2)return "with "+parts[0]+" and "+parts[1];
  return "with "+parts[0]+", "+parts[1]+", and "+parts[2];
}
function buildT5Anchor(shot,count,isAfterSex,hasEyeCover,cineKey="",place="",effectiveAngle,pose,framing,smartCrop=null){
  const dist=shot.distTag;
  const tag=framing?.rawAngle??effectiveAngle??shot.angleTag??"";
  const maleCount=!count||count==="solo"?0:Math.max(0,parseInt(String(count).split(":")[1]||"0",10));
  if(shot?.fullTight){
    if(maleCount===0){
      return shot.isLookback
        ?"A tight rear medium-close framing captures her looking back while keeping her lower body and torso clearly in frame."
        :"A tight medium-close framing emphasizes both her upper body expression and lower body within a vertical frame.";
    }
    const contactPhrase=maleCount===1?"the point of contact":"the points of contact";
    const who=maleCount===1?"the man":maleCount===2?"both men":"the men";
    if(!shot.maleFullTightCrop){
      return shot.isLookback
        ?"A tight rear medium-close framing captures her looking back while keeping "+contactPhrase+" and her torso clearly in frame alongside "+who+"."
        :"A tight medium-close framing emphasizes both her upper body expression and "+contactPhrase+" within a vertical frame alongside "+who+".";
    }
    const upperWho=maleCount===1?"the man's upper body":maleCount===2?"both men's upper bodies":"the men's upper bodies";
    return shot.isLookback
      ?"A tight rear medium-close framing captures her looking back while keeping "+contactPhrase+" and her torso clearly in frame, with "+who+" cropped outside the upper frame."
      :"A tight medium-close framing emphasizes both her upper body expression and "+contactPhrase+" within a vertical frame, with "+upperWho+" cropped out of view.";
  }
  if(framing?.isPovShot){
    const direction=/\bfrom above\b/i.test(tag)?"looks down":/\bfrom below\b/i.test(tag)?"looks up":
      /\bfrom behind\b/i.test(tag)?"looks forward from behind":"looks toward her";
    const focus=shot.hideHip?"her upper body":"her figure at the point of contact";
    return "The first-person camera "+direction+" and frames "+focus+".";
  }
  if(shot.cameraCard){
    const views={F:"front three-quarter",S:"side",R:"rear three-quarter",T:"overhead"};
    const view=views[shot.cameraDirection];
    if(view){
      if(shot.cameraRange==="C"){
        const subject={face:"her expression",action:"the central movement",feet:"her feet",mirror:"her reflection"};
        return "A "+view+" close-up emphasizes "+(subject[shot.cameraSubject]||"her expression")+".";
      }
      return "A "+view+" view centers on the girl and frames her "+(shot.cameraRange==="W"?"from head to toe":"from the thighs up")+".";
    }
  }
  const view=/\bfrom directly above|bird's-eye view\b/i.test(tag)?"steep bird's-eye overhead":
    /\bfrom directly below|worm's-eye view\b/i.test(tag)?"dramatic ground-level low-angle":
    /\bover-the-shoulder\b/i.test(tag)?"over-the-shoulder rear":
    /\bfrom above\b/i.test(tag)?"high-angle overhead":/\bfrom below\b/i.test(tag)?"dramatic low-angle":
    /\bfrom behind\b/i.test(tag)?"rear":/\bfrom side\b/i.test(tag)?"side profile":
      /\bpov\b/i.test(tag)?"POV":"front";
  if(dist===CROP.FACE){
    return "A tight "+view+" close up isolates her "+(hasEyeCover?"face":"expression")+" within the frame and keeps the background soft.";
  }
  const focus=shot.shotId==="handjob-crotch-close"?"hands gripping the penis"
    :new Map([[CROP.BREAST,"upper torso"],[CROP.CROTCH,"lower torso"],[CROP.ASS,"hips"],[CROP.THIGH,"thighs"]]).get(dist);
  const men={"1:1":"one man","1:2":"two men","1:3":"three men","1:4":"four men","1:5":"five men"}[count];
  if(focus){
    return "The tight "+view+" crop emphasizes the "+focus+" with "+(men?"their heads":"her head")+" remaining outside the composition.";
  }
  const distance=/\bwide shot\b/i.test(dist)?"wide":/\bfull body\b/i.test(dist)?"full length":
    /\bupper body\b/i.test(dist)?"upper body":"medium";
  const cast=men?"one girl and "+men:count==="solo"?"one girl alone":"the subject";
  const sc=smartCrop?.active?smartCrop:null;
  const girlSubject=sc?.maleCount>=3?"the girl in the foreground":"the girl";
  const scClause=sc?buildSmartCropClause(sc,isAfterSex):"";
  switch(cineKey){
    case "ots": return sc?"An over-the-shoulder "+distance+" view frames "+girlSubject+" "+scClause+" clearly within the composition.":"An over-the-shoulder "+distance+" view frames "+cast+" clearly within the composition.";
    case "extreme_wide": return "An extreme wide-angle fisheye "+view+" view with strong foreshortening captures "+cast+(maleCount>=1?" pressed tightly together in one spot":"")+" within the frame.";
    case "phone_rec": return sc?"The "+distance+" "+view+" view captures "+girlSubject+" "+scClause+" through a smartphone screen recording the scene.":"The "+distance+" "+view+" view captures "+cast+" through a smartphone screen recording the scene.";
    case "peeping": return "A "+distance+" "+view+" view from a voyeuristic vantage point with foreground obstruction captures "+cast+".";
    case "split_2": return "A two-panel split-screen composition presents two simultaneous views of "+cast+".";
    case "cctv": return "A high corner security camera captures "+cast+(maleCount>=1?" pressed tightly together":"")+" in a wide elevated view of the scene.";
    case "full_room": {
      const phrase=/\bfrom behind\b/i.test(tag)?"rear view from behind":
        /\bfrom side\b/i.test(tag)?"side view":
        /\bfrom above|from directly above\b/i.test(tag)?"high overhead view":
        /\bfrom below|from directly below\b/i.test(tag)?"low-angle view":
        /\bpov\b/i.test(tag)?"first-person POV view":"front view";
      if(!maleCount){
        return isOutdoorPlace(place)
          ?"A wide "+phrase+" shows the surrounding scenery with "+cast+" framed clearly in the distance."
          :"A wide "+phrase+" shows the entire room interior with "+cast+" framed clearly inside.";
      }
      const cluster=maleCount===1?"pressed tightly together in one spot":"pressed tightly together as one clustered group";
      return isOutdoorPlace(place)
        ?"A wide "+phrase+" shows the surrounding scenery with "+cast+" "+cluster+", framed clearly in the distance."
        :"A wide "+phrase+" shows the entire room interior with "+cast+" "+cluster+".";
    }
    case "top_down": return "A direct overhead view from directly above frames "+cast+" clearly across the vertical composition.";
    case "floor_low": return sc?"A low ground-level view looking upward frames "+girlSubject+" "+scClause+" with towering perspective across the scene.":"A low ground-level view looking upward frames "+cast+" with towering perspective across the scene.";
  }
  if(framing?.isRearShot&&maleCount===1&&(CORE_BED_1V1_IDS.has(pose?.id)||sc)){
    const subject=shot.isLookback?"her back as she looks over her shoulder":"her back and pose";
    const lead=sc&&sc.leadTier==="strong"?
      (pose?.id==="1v1-rev-cowgirl"?"the man lies beneath her with his upper body cropped out of the frame":
        "the man's head and upper body remain cropped outside the frame"):
      (pose?.id==="1v1-rev-cowgirl"?"the man lies beneath her":"the man's head remains outside the frame");
    return "A rear "+distance+" view frames "+subject+" while "+lead+".";
  }
  if(sc){
    const action=(sc.leadTier==="head_only"&&sc.maleCount===1?"focuses on ":"centers on ")+girlSubject+(isAfterSex?" resting":"");
    return "The "+distance+" "+view+" view "+action+", "+scClause+".";
  }
  return "The "+distance+" "+view+" view shows "+cast+(isAfterSex?" resting":" positioned")+" clearly within the frame.";
}

function composeT5Prompt(head,body,anchor){
  let boundary="__nai_t5_anchor_boundary__";
  while(head.includes(boundary)||body.includes(boundary))boundary+="_";
  // Dedupe the complete tag stream across scene, style and tail before adding prose.
  return dedupePrompt([head,boundary,body].filter(Boolean).join(", ")).replace(boundary,()=>anchor);
}

function paintParamGuide(context){
  const target=document.getElementById("param-guide");
  target.replaceChildren();
  target.classList.toggle("hidden",!context);
  if(!context)return;
  const {shot,count,tier,isDot,overlay,pose,spatial,dynamicAngle,cineKey,cineSpec,
    effectiveAngle=shot?.angleTag||"",effectiveDist=shot?.distTag||""}=context;
  const dist=effectiveDist;
  const wide=/\bwide shot\b/i.test(dist);
  const crowd=["1:3","1:4","1:5"].includes(count);
  const multi=crowd||count==="1:2";
  const horizontal=(/\bfrom side\b/i.test(effectiveAngle)&&/\bfull body\b/i.test(dist))||
    /(?:spitroast|spooning|sandwich-stack|after-tangle)/i.test(pose?.id||"");
  const size=shot?.fullTight?"832×1216 · 세로 2:3":cineSpec?.forceHorizontal?"1216×832 · 가로 3:2":shot?.isCrop?"1024×1024 · 정사각 1:1":
    crowd||wide||horizontal?"1216×832 · 가로 3:2":"832×1216 · 세로 2:3";
  const guidance=crowd||(!isDot&&String(tier)==="6")?"CFG 5.5~6.5 · Rescale 0.3~0.5":"CFG 5.0~5.5 · Rescale 0~0.2";
  const variety=!isDot&&!shot?.isCrop&&(multi||dynamicAngle||cineKey==="extreme_wide")?"ON 권장":"OFF";
  for(const label of ["V5 Full·High 기준",size,"Euler Ancestral (Native)","Steps 28",
    "UC Preset: None "+(overlay||cineSpec?.ucPresetNoneRequired?"필수":"권장"),guidance,"Variety+ "+variety,
    "배치: "+(spatial.mode==="grid"?"수동 위치 안내":"AI's choice")]){
    const badge=document.createElement("span");
    badge.className="step-badge";
    badge.textContent=label;
    target.appendChild(badge);
  }
}

function paintT5Anchor(button=document.getElementById("t5-anchor-toggle"),enabled=t5Anchor){
  button.setAttribute("aria-pressed",String(enabled));
  button.textContent="📝 영문 구도 설명 추가 "+(enabled?"켜짐":"꺼짐");
}

function paintCustomQuickChips(){
  for(const [slot,id] of Object.entries(CUSTOM_TAG_IDS)){
    const tokens=scanFlatGroups(document.getElementById(id).value);
    for(const button of document.querySelectorAll('#quick-'+slot+' button')){
      const on=getQuickTagOccurrence(tokens,button.dataset.val);
      button.classList.toggle("on",on);
      button.setAttribute("aria-pressed",String(on));
    }
  }
}

function bootPrecisionControls(){
  for(const [id,definitions] of [["group-gaze",GAZE_CHIPS],["group-extremity",EXTREMITY_CHIPS]]){
    const host=document.getElementById(id);
    host.replaceChildren();
    for(const [tag,label] of definitions){
      const chip=document.createElement("div");
      chip.className="chip"+(id==="group-extremity"&&HARD_REACT_TAGS.has(tag)?" chip-hard":"");
      chip.dataset.val=tag;
      chip.textContent=label+" ("+tag+")";
      host.appendChild(chip);
      paintChip(chip);
    }
  }
  setupChips("group-gaze",true);
  setupChips("group-extremity",true);
  for(const [slot,definitions] of Object.entries(CUSTOM_QUICK_TAGS)){
    const group=document.getElementById("quick-"+slot);
    group.replaceChildren();
    const input=document.getElementById(CUSTOM_TAG_IDS[slot]);
    for(const [tag,label] of definitions){
      const button=document.createElement("button");
      button.type="button";
      button.className="mini";
      button.dataset.val=tag;
      button.textContent=label;
      button.title=tag;
      button.setAttribute("aria-pressed","false");
      group.appendChild(button);
      button.addEventListener("click",()=>{
        const next=toggleQuickTag(input.value,tag);
        if(next===input.value)return;
        pushUndo();
        input.value=next;
        updateAllDynamicFilters();
        generate();
      });
    }
  }
  document.getElementById("t5-anchor-toggle").addEventListener("click",()=>{
    pushUndo();
    t5Anchor=!t5Anchor;
    paintT5Anchor();
    updateAllDynamicFilters();
    generate();
  });
}

function readCustomTags() {
  return Object.fromEntries(Object.entries(CUSTOM_TAG_IDS).map(([key,id]) => [key,document.getElementById(id).value]));
}

function filterCustomTagSlot(rawText, shotObj, opts = {}, onDrop = null) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed) return {text:"",stripped:false};
  const filtered = stripHiddenSubjectFeatures(trimmed, shotObj, opts, onDrop);
  const norm = text => text.replace(/\s+/g," ").replace(/\s*,\s*/g,",").replace(/^,+|,+$/g,"").trim();
  return {text:filtered,stripped:norm(filtered)!==norm(trimmed)};
}

/*@@MB_DATA:CORE_BED_1V1_IDS@@*/
/*@@MB_DATA:ARCHIVED_POSE_IDS@@*/
let showPoseVariations = true;
const POSE_BASE5_TEST_MODE = true;
const POSE_BASE5_ORDER = ["1v1-missionary", "1v1-doggy", "1v1-cowgirl", "1v1-standing-sex", "1v1-lotus"];
const POSE_BASE5_IDS = new Set(POSE_BASE5_ORDER);
if (typeof window !== "undefined") {
  window.RD_POSE_BASE5_TEST_MODE = POSE_BASE5_TEST_MODE;
  window.RD_POSE_BASE5_ORDER = POSE_BASE5_ORDER;
}

function isCuratedPose(id,count,phase){
  return !ARCHIVED_POSE_IDS.has(id)&&
    (count!=="1:1"||phase!=="active"||showPoseVariations||CORE_BED_1V1_IDS.has(id));
}

/*@@MB_DATA:POSE_BY_COUNT@@*/

/*@@MB_DATA:POSE_AFTER_BY_COUNT@@*/

const TOUGH_ACTION_LIB = {
  "kissing": {"ko": "키스", "zone": "head", "cost": {"hands": 0, "mouth": 1}, "requiresBare": false, "tag": "kissing"},
  "mouth covering": {"ko": "입 막기", "zone": "head", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "hand over another's mouth"},
  "grabbing another's hair": {"ko": "머리채 잡기", "zone": "head", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "grabbing another's hair"},
  "hair pulling": {"ko": "머리 당기기", "zone": "head", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "hair pulling"},
  "back of head support": {"ko": "뒤통수 받침", "zone": "head", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "hand on back of head"},
  "ear biting": {"ko": "귀 깨물기", "zone": "head", "cost": {"hands": 0, "mouth": 1}, "requiresBare": false, "tag": "biting ear"},
  "breast squeezing": {"ko": "가슴 주무르기", "zone": "chest", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "squeezing breasts"},
  "breast sucking": {"ko": "가슴 빨기", "zone": "chest", "cost": {"hands": 0, "mouth": 1}, "requiresBare": true, "tag": "breast sucking", "bareZone": "chest"},
  "nipple tweak": {"ko": "유두 꼬집기", "zone": "chest", "cost": {"hands": 1, "mouth": 0}, "requiresBare": true, "tag": "tweaking nipples", "bareZone": "chest"},
  "groping breasts": {"ko": "가슴 애무", "zone": "chest", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "groping breasts"},
  "torso grab": {"ko": "상체·허리 감싸기", "zone": "chest", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "holding torso"},
  "grabbing another's ass": {"ko": "엉덩이 움켜쥠", "zone": "hip", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "grabbing another's ass"},
  "holding hips": {"ko": "골반 붙잡기", "zone": "hip", "cost": {"hands": 2, "mouth": 0}, "requiresBare": false, "tag": "holding hips"},
  "spanking": {"ko": "스팽킹", "zone": "hip", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "spanking"},
  "fingering": {"ko": "손가락 애무", "zone": "hip", "cost": {"hands": 1, "mouth": 0}, "requiresBare": true, "tag": "fingering", "bareZone": "hip"},
  "thigh grab": {"ko": "허벅지 잡기", "zone": "leg", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "grabbing thigh"},
  "spreading legs": {"ko": "다리 벌리기", "zone": "leg", "cost": {"hands": 2, "mouth": 0}, "requiresBare": false, "tag": "spreading another's legs"},
  "ankle grip": {"ko": "발목 잡기", "zone": "leg", "cost": {"hands": 1, "mouth": 0}, "requiresBare": false, "tag": "holding ankle"}
};

const CROP = {
  "FACE": "extreme close-up, face focus, eye focus, depth of field, blurry background",
  "BREAST": "1.4::extreme close-up, breast focus, head out of frame, face out of frame::, cropped, cropped torso, depth of field, blurry background",
  "CROTCH": "1.5::close-up, extreme close-up, crotch focus, pussy focus, head out of frame, face out of frame::, cropped, cropped torso, depth of field, blurry background",
  "ASS": "1.4::extreme close-up, ass focus, hip focus, crotch focus, head out of frame, face out of frame::, cropped, cropped torso, depth of field, blurry background",
  "THIGH": "1.4::extreme close-up, thigh focus, legs focus, head out of frame, face out of frame::, cropped, cropped torso, depth of field, blurry background"
};

const TP = {
  "REAR_STD": ["holding hips", "grabbing another's ass", "spanking", "thigh grab"],
  "REAR_SIDE": ["holding hips", "grabbing another's ass", "spanking", "grabbing another's hair", "hair pulling", "breast squeezing", "groping breasts", "thigh grab"],
  "REAR_FRONT": ["grabbing another's hair", "hair pulling", "mouth covering", "ear biting"],
  "REAR_CROP": ["holding hips", "grabbing another's ass", "spanking", "thigh grab"],
  "MISS_FULL": ["kissing", "mouth covering", "back of head support", "ear biting", "breast squeezing", "breast sucking", "nipple tweak", "groping breasts", "thigh grab", "ankle grip"],
  "MISS_UPPER": ["kissing", "mouth covering", "grabbing another's hair", "back of head support", "ear biting", "breast squeezing", "breast sucking", "nipple tweak"],
  "FACE_INT": ["kissing", "mouth covering", "grabbing another's hair", "back of head support", "ear biting"],
  "CROTCH_STD": ["holding hips", "thigh grab"],
  "PRESS_1H": ["kissing", "mouth covering", "grabbing another's hair", "breast squeezing", "breast sucking", "nipple tweak", "groping breasts", "thigh grab"],
  "COW_STD": ["breast squeezing", "nipple tweak", "groping breasts", "holding hips", "grabbing another's ass", "thigh grab"],
  "BREAST_ONLY": ["breast squeezing", "nipple tweak", "groping breasts"],
  "ORAL_HEAD": ["grabbing another's hair", "hair pulling", "back of head support"],
  "CUNNI_HAND": ["thigh grab", "spreading legs", "holding hips", "fingering", "breast squeezing", "groping breasts"],
  "SPOON_STD": ["ear biting", "breast squeezing", "nipple tweak", "groping breasts", "torso grab", "grabbing another's ass", "thigh grab"],
  "WALL_1H": ["kissing", "mouth covering", "grabbing another's hair", "ear biting", "breast squeezing", "breast sucking", "nipple tweak", "torso grab", "thigh grab"],
  "TOY_1H": ["breast squeezing", "nipple tweak", "groping breasts", "torso grab", "thigh grab"],
  "AFTER_SOFT": ["kissing", "back of head support", "grabbing another's hair", "ear biting", "torso grab", "thigh grab"],
  "AFTER_REAR": ["grabbing another's hair", "torso grab", "grabbing another's ass", "thigh grab"]
};


function S(shotId, label, angleTag, distTag, opts = {}) {
  return {
    shotId, label, angleTag, distTag,
    posePatch: opts.posePatch || "", mainPatch: opts.mainPatch || "",
    frontBoost: !!opts.frontBoost, girlPatchAdd: opts.girlPatchAdd || "", boy1PatchAdd: opts.boy1PatchAdd || "",
    isLookback: !!opts.isLookback, boy1PoseOverride: opts.boy1PoseOverride || "",
    boy1Headless: !!opts.boy1Headless, allowCameraLookingUp: !!opts.allowCameraLookingUp,
    hideFace: !!opts.hideFace, hideChest: !!opts.hideChest, hideHip: !!opts.hideHip,
    isCrop: !!opts.isCrop, showFeet: !!opts.showFeet,
    maxHands: opts.maxHands ?? 2, allowedTouches: opts.touches ?? []
  };
}
/*@@MB_DATA:EXTRA_SHOT_DEFS@@*/

/*@@MB_DATA:SHOT_TEMPLATES@@*/

const POSE_SHOT_LABEL_OVERRIDES={
  "1v1-mirror-standing":{"doggy-side-full":"거울 반사 · 대각선 전신","doggy-high-angle":"거울 반사 · 정면 전신"},
  "1v1-standing-front":{"wall-side-full":"측면 입위 전신","wall-front-full":"정면 입위 전신","wall-upper-intimate":"측면 입위 상반신"},
  "1v2-kiss-vaginal":{"bedoral-face-close":"키스 얼굴 초근접"},
  "multi-standing-bent-oral":{"multi-wall-cowboy":"측면 입위 반신","multi-wall-wide":"정면 입위 반신","multi-wall-side":"측면 입위 전신"},
  "1v4-standing-quad":{"multi-wall-cowboy":"측면 입위 반신","multi-wall-wide":"정면 입위 반신","multi-wall-side":"측면 입위 전신"},
  "1v5-standing-bent-full":{"multi-wall-cowboy":"측면 입위 반신","multi-wall-wide":"정면 입위 반신","multi-wall-side":"측면 입위 전신"},
  "1v1-foreplay-tip":{"miss-crotch-close":"팁 터치 초근접"},
  "1v1-foreplay-intercrural":{"miss-crotch-close":"허벅지·스마타 초근접"},
  "1v1-glass-press":{"wall-side-full":"측면 유리벽 압착 전신","wall-front-full":"정면 유리 너머 전신","wall-upper-intimate":"상체 유리 압박"},
  "1v1-facesitting":{"cow-crotch-close":"안면 기승 초근접"},
  "multi-foreplay-surround":{"multi-dp-wide":"정면 밀착 다인원","multi-dp-side":"측면 전신 다인원","multi-dp-high":"상단 부감 다인원","multi-dp-cowboy":"밀착 반신 다인원"}
};
/*@@MB_DATA:POSE_SHOT_CONFIG@@*/


// 역할은 식별자만 보관하고 실제 프롬프트 태그는 ROLE_TAG_MAP에서 해석한다.
const ROLE_TAG_MAP = {
  grope_l: {label:"좌측/밀착애무",pose:"standing, on left, leaning in, groping, assisting",penisActive:false},
  grope_r: {label:"우측/밀착애무",pose:"standing, on right, leaning in, groping, assisting",penisActive:false},
  press_legs: {label:"하체/다리압박",pose:"kneeling, holding legs, holding thighs, assisting",penisActive:false},
  lead:    {label:"주 역할",pose:"",penisActive:true},
  support: {label:"보조 역할",pose:"",penisActive:true},
  observe: {label:"관찰 역할", pose:"standing, beside another, watching",penisActive:false},
  queue_bg_l: {label:"좌후경/대기",pose:"standing, on left, in background, waiting, watching",penisActive:false},
  queue_bg_r: {label:"우후경/대기",pose:"standing, on right, in background, waiting, watching",penisActive:false},
  assist:  {label:"지원 역할", pose:"standing, beside another, assisting",penisActive:false},
  oral_front: {label:"전방/구강",pose:"standing, in front, target#fellatio",penisActive:true},
  oral_side: {label:"전방/구강",pose:"lying on side, in front, target#fellatio",penisActive:true},
  handjob_l: {label:"좌측/핸드잡",pose:"standing, on left, target#handjob",penisActive:true},
  handjob_r: {label:"우측/핸드잡",pose:"standing, on right, target#handjob",penisActive:true},
  lift_support: {label:"측면/상체받침",pose:"standing, on left, lifting person, assisting",penisActive:false},
  lift_legs: {label:"우측/다리받침",pose:"standing, on right, holding legs, assisting",penisActive:false},
  pin_arm_l: {label:"좌측/왼팔제압",pose:"kneeling, on bed, on left, wrist grab, assisting",penisActive:false},
  pin_arm_r: {label:"우측/오른팔제압",pose:"kneeling, on bed, on right, wrist grab, assisting",penisActive:false},
  pin_legs: {label:"하체/다리제압",pose:"kneeling, on bed, holding ankles, spreading another's legs, assisting",penisActive:false},
  film_phone: {label:"좌측/폰촬영",pose:"standing, on left, holding phone, smartphone, filming",penisActive:false},
  film_cam: {label:"우측/캠촬영",pose:"standing, on right, holding camera, video camera, filming",penisActive:false},
  stack_chest: {label:"상체옆/애무",pose:"kneeling, beside body, on bed, groping breasts, assisting",penisActive:false},
  stack_legs: {label:"하체옆/다리보조",pose:"kneeling, beside legs, on bed, holding legs, assisting",penisActive:false},
  after_head: {label:"머리옆/여운",pose:"kneeling, beside head, on bed",penisActive:false},
  after_rest_l: {label:"좌측/휴식",pose:"sitting, on bed, resting",penisActive:false},
  after_rest_r: {label:"우측/휴식",pose:"standing, beside bed, resting",penisActive:false},
  after_wipe: {label:"하체옆/정리",pose:"kneeling, beside legs, assisting",penisActive:false}
};
const SHOT_LABELS_1V5={
  "multi-dp-wide": "정면 5인 밀착 반신",
  "multi-dp-side": "측면 전신 5인 샷",
  "multi-dp-high": "상단 부감 5인 샷",
  "multi-dp-cowboy": "밀착 반신 샷",
  "multi-press-wide": "정면 제압 밀착 반신",
  "multi-press-high": "상단 제압 전신 샷",
  "multi-press-side": "측면 제압 전신 샷",
  "multi-press-cowboy": "밀착 제압 반신 샷",
  "aft-multi-wide": "와이드 사후 여운",
  "aft-multi-high": "상단 전신 여운",
  "aft-multi-cowboy": "반신 여운"
};
const POSE_1V5_COORDS={
  "1v5-bed-all-hands": ["C3", "C4", "D3", "C2", "A3", "E3"],
  "1v5-allfours-full": ["C3", "B4", "D4", "C2", "A3", "E3"],
  "1v5-standing-bent-full": ["C3", "B3", "D3", "C2", "A3", "E3"],
  "1v5-foreplay-press":["C3","B3","D3","A3","E3","C4"],
  "1v5-full-service": ["C3", "B3", "C4", "D3", "A3", "E3"],
  "1v5-air-lift": ["C2", "B3", "D3", "C4", "A3", "E3"],
  "1v5-human-restraint": ["C3", "C4", "C2", "B2", "D2", "B4"],
  "1v5-filming-mix": ["C3", "C4", "B3", "D3", "A2", "E2"],
  "1v5-sandwich-stack": ["C3", "C4", "C2", "D3", "B2", "B4"],
  "1v5-after-tangle": ["C3", "B3", "D3", "C2", "A4", "E4"],
  "1v5-after-filming": ["C3", "B3", "D3", "C4", "A2", "E2"]
};
function renderTouchLibrary() {
  const host=document.getElementById("group-tough");
  host.replaceChildren();
  const primary=new Set(["kissing","ear biting","breast squeezing","grabbing another's hair","hair pulling","spanking"]);
  const archive=document.createElement("div");
  archive.id="tough-more-fold";
  for(const zone of ["head","chest","hip","leg"]){
    for(const archived of [false,true]){
      const entries=Object.entries(TOUGH_ACTION_LIB).filter(([key,spec])=>spec.zone===zone&&(primary.has(key)!==archived));
      if(!entries.length)continue;
      const block=document.createElement("div");
      block.className="cat-block";
      block.dataset.zoneBlock=zone;
      const chips=document.createElement("div");
      chips.className="btn-group";
      for(const [key,spec] of entries){
        const chip=document.createElement("div");
        chip.className="chip";
        chip.dataset.val=key;
        chip.dataset.zone=zone;
        chip.textContent=spec.ko+" ("+spec.tag+")";
        chips.appendChild(chip);
      }
      block.appendChild(chips);
      (archived?archive:host).appendChild(block);
    }
  }
  host.appendChild(archive);
}
function initializePoseInteractionMetadata(){
  for(const source of [POSE_BY_COUNT,POSE_AFTER_BY_COUNT]){
    Object.keys(source).forEach(groupKey=>{
      (source[groupKey]||[]).forEach(pose=>{
        if(groupKey==="multi"&&!Array.isArray(pose.roles))pose.roles=["lead","support","observe","assist"];
      });
    });
  }
}
const ROLL_RECIPES = {
  missionary:[{touch:["breast squeezing", "thigh grab"],helpless:["streaming tears","trembling"],fluids:["cum in pussy","pussy juice stain, pussy juice trail"],place:"bedroom, bed sheet"},{touch:["grabbing another's hair", "mouth covering", "thigh grab"],helpless:["half-closed eyes","open mouth","messy hair"],fluids:["cum in pussy","cumdrip, cum string"],place:"hotel room, bed sheet"}],
  doggy:[{touch:["holding hips", "grabbing another's ass", "thigh grab"],helpless:["trembling","messy hair"],fluids:["cum in pussy","cumdrip, cum string"],place:"bedroom, bed sheet"},{touch:["spanking", "thigh grab"],helpless:["twitching","trembling"],fluids:["cum in pussy","pussy juice stain, pussy juice trail"],place:"bedroom, bed sheet"}],
  oral:[{touch:["grabbing another's hair", "back of head support"],helpless:["streaming tears","drooling","tongue out"],fluids:["cum in mouth, facial","saliva trail, drooling"],place:"bedroom, bed sheet"},{touch:["back of head support"],helpless:["open mouth","half-closed eyes"],fluids:["saliva trail, drooling"],place:"living room, couch"}],
  cunnilingus:[{touch:["thigh grab"],helpless:["trembling","half-closed eyes"],fluids:["pussy juice stain, pussy juice trail"],place:"bedroom, bed sheet"},{touch:["thigh grab"],helpless:["embarrassed","trembling"],fluids:["female ejaculation","pussy juice stain, pussy juice trail"],place:"hotel room, bed sheet"}],
  paizuri:[{touch:["breast squeezing"],helpless:["open mouth","embarrassed"],fluids:["cum on body, cum on breasts"],place:"bedroom, bed sheet"},{touch:["back of head support"],helpless:["half-closed eyes","embarrassed"],fluids:["cum on body, cum on breasts"],place:"living room, couch"}],
  cowgirl:[{touch:["breast squeezing", "thigh grab"],helpless:["trembling","open mouth","messy hair"],fluids:["cum in pussy","female ejaculation"],place:"bedroom, bed sheet"},{touch:["holding hips", "grabbing another's ass", "thigh grab"],helpless:["half-closed eyes","trembling"],fluids:["cum in pussy","cumdrip, cum string"],place:"hotel room, bed sheet"}],
  dp:[{touch:["holding hips", "thigh grab", "breast squeezing"],helpless:["ahegao","trembling","twitching"],fluids:["cum in pussy","cum in ass","cumdrip, cum string"],place:"bedroom, bed sheet"},{touch:["grabbing another's ass", "thigh grab"],helpless:["streaming tears","trembling"],fluids:["cum in pussy","cum in ass"],place:"hotel room, bed sheet"}],
  wall:[{touch:["mouth covering", "thigh grab"],helpless:["trembling","looking away"],fluids:["cum in pussy","pussy juice stain, pussy juice trail"],place:"alley, night"},{touch:["breast squeezing", "thigh grab"],helpless:["half-closed eyes","messy hair"],fluids:["cum in pussy"],place:"bathroom, steam"}],
  desk:[{touch:["holding hips", "thigh grab"],helpless:["embarrassed","trembling"],fluids:["cum in pussy","cumdrip, cum string"],place:"office, office chair"},{touch:["breast squeezing", "thigh grab"],helpless:["open mouth","messy hair"],fluids:["cum in pussy"],place:"classroom, school desk"}],
  after:[{touch:["back of head support"],helpless:["torogao","half-closed eyes","messy hair"],fluids:["cumdrip, cum string","pussy juice stain, pussy juice trail"],place:"bedroom, bed sheet"},{touch:["thigh grab", "grabbing another's ass"],helpless:["torogao","trembling"],fluids:["cumdrip, cum string"],place:"hotel room, bed sheet"}],
  toy:[{touch:["thigh grab"],helpless:["trembling","half-closed eyes"],fluids:["pussy juice stain, pussy juice trail","female ejaculation"],place:"bedroom, bed sheet"},{touch:["thigh grab", "breast squeezing"],helpless:["open mouth","embarrassed","messy hair"],fluids:["cum in pussy","pussy juice stain, pussy juice trail"],place:"hotel room, bed sheet"}],
  rub:[{touch:["back of head support"],helpless:["embarrassed","half-closed eyes"],fluids:["cum on body, cum on breasts"],place:"bedroom, bed sheet"},{touch:["back of head support"],helpless:["open mouth","looking away"],fluids:["cumdrip, cum string"],place:"living room, couch"}],
  carry:[{touch:["holding hips", "thigh grab"],helpless:["trembling","open mouth"],fluids:["cum in pussy","pussy juice stain, pussy juice trail"],place:"bedroom, bed sheet"},{touch:["mouth covering", "thigh grab"],helpless:["half-closed eyes","messy hair"],fluids:["cum in pussy"],place:"alley, night"}],
  bukkake:[{touch:["back of head support"],helpless:["open mouth","embarrassed"],fluids:["cum on body, cum on breasts","cum in mouth, facial"],place:"bedroom, bed sheet"},{touch:["back of head support"],helpless:["half-closed eyes","streaming tears"],fluids:["cum on body, cum on breasts"],place:"living room, couch"}],
  solo:[{touch:[],helpless:["trembling","embarrassed"],fluids:["female ejaculation","pussy juice stain, pussy juice trail"],place:"bedroom, bed sheet"},{touch:[],helpless:["half-closed eyes","open mouth"],fluids:["pussy juice stain, pussy juice trail"],place:"hotel room, bed sheet"}]
};
const AFTER_POSE_MAP = {
  "1v1-69": null,
  "1v1-bent-over": "1v1-after-allfours",
  "1v1-fingering": null,
  "1v1-sitting-lap": "1v1-after-cowgirl",
  "1v1-standing-front": "1v1-after-allfours",
  "1v1-bed-edge": "1v1-after-missionary",
  "1v1-chair-cowgirl": "1v1-after-cowgirl",
  "1v1-carry-behind": "1v1-after-allfours",
  "1v1-deep-kiss": null,
  "1v1-side-face": "1v1-after-spoon",
  "1v1-window-standing": "1v1-after-allfours",
  "1v1-bathtub-lap": "1v1-after-cowgirl",
  "1v1-counter-sit": "1v1-after-missionary",
  "1v1-stairs-rail": "1v1-after-allfours",
  "1v1-wrists-pinned": "1v1-after-missionary",
  "1v1-cowgirl-pov": "1v1-after-cowgirl",
  "1v1-oral-pov": "1v1-after-oral",
  "1v1-standing-leg-up": "1v1-after-allfours",
  "1v1-bed-head-hang": "1v1-after-missionary",
  "1v1-sofa-armrest": "1v1-after-doggy",
  "1v1-chair-femdom": "1v1-after-cowgirl",
  "1v1-female-pin": "1v1-after-cowgirl",
  "1v1-under-desk": "1v1-after-oral",
  "1v1-behind-curtain": "1v1-after-allfours",
  "1v1-hotspring-rock": "1v1-after-allfours",
  "1v1-ribbon-bound": "1v1-after-missionary",
  "1v1-blindfold-chin": null,
  "1v1-back-hug-kiss": null,
  "1v1-wall-leg-up": "1v1-after-allfours",
  "1v2-kiss-vaginal": null,
  "1v2-paizuri-oral": null,
  "1v2-cunnilingus-oral": null,
  "1v2-standing-spitroast": "1v2-after-spit",
  "1v2-standing-hug": null,
  "1v2-sofa-between": null,
  "1v2-arms-held": "1v2-after-cowgirl",
  "1v2-bed-kiss-caress": "1v2-after-cowgirl",
  "multi-3p-chair-flanked": "multi-after-bed",
  "multi-3p-table-surrounded": "multi-after-spit",
  "multi-3p-dp-oral": "multi-after-bed",
  "multi-allfours-dp-oral": "multi-after-spit",
  "multi-spitroast-hands": "multi-after-spit",
  "multi-missionary-oral-hands": "multi-after-bed",
  "multi-prone-oral-hands": "multi-after-bed",
  "multi-standing-bent-oral": "multi-after-wall",
  "1v4-spitroast-double-hand": "multi-after-spit",
  "1v4-missionary-double-hand": "multi-after-bed",
  "1v4-allfours-double-hand": "multi-after-spit",
  "1v4-standing-quad": "multi-after-wall",
  "1v5-bed-all-hands": null,
  "1v5-allfours-full": "1v5-after-tangle",
  "1v5-standing-bent-full": null,
  "solo-foreplay-undress":null,
  "1v1-foreplay-tip":null,
  "1v1-foreplay-grope":null,
  "1v1-foreplay-intercrural":null,
  "1v1-foreplay-wall-pin":null,
  "1v1-mirror-standing":"1v1-after-allfours",
  "1v1-glass-press":null,
  "1v1-car-backseat":null,
  "1v1-facesitting":null,
  "1v1-rev-missionary":"1v1-after-cowgirl",
  "1v2-foreplay-surround":null,
  "multi-foreplay-surround":null,
  "1v5-foreplay-press":null,
  "solo-masturbation":"solo-after-finger",
  "solo-leg-lift":"solo-after-finger",
  "solo-wand":"solo-after-finger",
  "solo-sit":"solo-after-finger",
  "solo-dildo":"solo-after-dildo",
  "solo-machine":"solo-after-dildo",
  "solo-allfours":"solo-after-prone",
  "solo-plug":"solo-after-prone",
  "solo-beads":"solo-after-prone",
  "solo-kneel-present":"solo-after-oral",
  "solo-squat":"solo-after-oral",
  "solo-wall":"solo-after-wall",
  "1v1-missionary":"1v1-after-missionary",
  "1v1-missionary-flat":"1v1-after-missionary",
  "1v1-mating-press":"1v1-after-missionary",
  "1v1-folded":"1v1-after-missionary",
  "1v1-piledriver":"1v1-after-missionary",
  "1v1-plug-sex":"1v1-after-missionary",
  "1v1-dildo-use":"1v1-after-missionary",
  "1v1-desk":"1v1-after-missionary",
  "1v1-suspend":"1v1-after-missionary",
  "1v1-cowgirl":"1v1-after-cowgirl",
  "1v1-rev-cowgirl":"1v1-after-cowgirl",
  "1v1-lotus":"1v1-after-cowgirl",
  "1v1-amazon":"1v1-after-cowgirl",
  "1v1-prone":"1v1-after-doggy",
  "1v1-doggy":"1v1-after-allfours",
  "1v1-standing-sex":"1v1-after-allfours",
  "1v1-full-nelson":"1v1-after-allfours",
  "1v1-wall":"1v1-after-allfours",
  "1v1-anal":"1v1-after-anal",
  "1v1-spooning":"1v1-after-spoon",
  "1v1-irrumatio":"1v1-after-oral",
  "1v1-fellatio":"1v1-after-oral",
  "1v1-cunnilingus":null,
  "1v1-paizuri":null,
  "1v1-vibrator":null,
  "1v1-handjob":null,
  "1v1-footjob":null,
  "1v1-thigh":null,
  "1v1-pussyjob":null,
  "1v2-dp-cowgirl":"1v2-after-dp",
  "1v2-mating-dp":"1v2-after-dp",
  "1v2-wall-dp":"1v2-after-dp",
  "1v2-spitroast":"1v2-after-spit",
  "1v2-cowgirl-oral":"1v2-after-cowgirl",
  "1v2-double-oral":"1v2-after-oral",
  "1v2-doggy":"1v2-after-doggy",
  "1v2-bed-side":null,
  "1v2-vibrator-sex":null,
  "multi-dp-surround":"multi-after-bed",
  "multi-mating-surround":"multi-after-bed",
  "multi-spitroast":"multi-after-spit",
  "multi-wall-surround":"multi-after-wall",
  "multi-bukkake":null,
  "1v5-full-service":"1v5-after-tangle",
  "1v5-air-lift":"1v5-after-tangle",
  "1v5-sandwich-stack":"1v5-after-tangle",
  "1v5-filming-mix":"1v5-after-filming",
  "1v5-human-restraint":null
};

const ACTIVE_FROM_AFTER_MAP = {
  "solo-after-finger":"solo-masturbation",
  "solo-after-dildo":"solo-dildo",
  "solo-after-prone":"solo-allfours",
  "solo-after-oral":"solo-kneel-present",
  "solo-after-wall":"solo-wall",
  "1v1-after-missionary":"1v1-missionary",
  "1v1-after-cowgirl":"1v1-cowgirl",
  "1v1-after-doggy":"1v1-prone",
  "1v1-after-spoon":"1v1-spooning",
  "1v1-after-oral":"1v1-fellatio",
  "1v1-after-anal":"1v1-anal",
  "1v1-after-allfours":"1v1-doggy",
  "1v1-after-embrace":"1v1-deep-kiss",
  "1v1-after-sheet-wrap":"1v1-missionary",
  "1v1-after-sofa-slump":"1v1-chair-cowgirl",
  "1v1-after-shower":"1v1-bathtub-lap",
  "1v1-after-overhead-sheets":"1v1-missionary",
  "1v2-after-dp":"1v2-mating-dp",
  "1v2-after-spit":"1v2-spitroast",
  "1v2-after-cowgirl":"1v2-cowgirl-oral",
  "1v2-after-oral":"1v2-double-oral",
  "1v2-after-doggy":"1v2-doggy",
  "multi-after-bed":"multi-dp-surround",
  "multi-after-spit":"multi-spitroast",
  "multi-after-wall":"multi-wall-surround",
  "1v5-after-tangle":"1v5-full-service",
  "1v5-after-filming":"1v5-filming-mix"
};

const FOREPLAY_POSE_IDS=new Set(["solo-foreplay-undress", "1v1-foreplay-tip", "1v1-foreplay-grope", "1v1-foreplay-intercrural", "1v1-foreplay-wall-pin", "1v2-foreplay-surround", "multi-foreplay-surround", "1v5-foreplay-press"]);
const FOREPLAY_POSE_MAP={
  "1v1-69": ["1v1-foreplay-grope"],
  "1v1-bent-over": ["1v1-foreplay-grope"],
  "1v1-fingering": ["1v1-foreplay-grope"],
  "1v1-sitting-lap": ["1v1-foreplay-grope"],
  "1v1-standing-front": ["1v1-foreplay-grope"],
  "1v1-bed-edge": ["1v1-foreplay-grope"],
  "1v1-chair-cowgirl": ["1v1-foreplay-grope"],
  "1v1-carry-behind": ["1v1-foreplay-grope"],
  "1v1-deep-kiss": ["1v1-foreplay-grope"],
  "1v1-side-face": ["1v1-foreplay-grope"],
  "1v1-window-standing": ["1v1-foreplay-grope"],
  "1v1-bathtub-lap": ["1v1-foreplay-grope"],
  "1v1-counter-sit": ["1v1-foreplay-grope"],
  "1v1-stairs-rail": ["1v1-foreplay-grope"],
  "1v1-wrists-pinned": ["1v1-foreplay-grope"],
  "1v1-cowgirl-pov": ["1v1-foreplay-grope"],
  "1v1-oral-pov": ["1v1-foreplay-grope"],
  "1v1-standing-leg-up": ["1v1-foreplay-grope"],
  "1v1-bed-head-hang": ["1v1-foreplay-grope"],
  "1v1-sofa-armrest": ["1v1-foreplay-grope"],
  "1v1-chair-femdom": ["1v1-foreplay-grope"],
  "1v1-female-pin": ["1v1-foreplay-grope"],
  "1v1-under-desk": ["1v1-foreplay-grope"],
  "1v1-behind-curtain": ["1v1-foreplay-grope"],
  "1v1-hotspring-rock": ["1v1-foreplay-grope"],
  "1v1-ribbon-bound": ["1v1-foreplay-grope"],
  "1v1-blindfold-chin": ["1v1-foreplay-grope"],
  "1v1-back-hug-kiss": ["1v1-foreplay-grope"],
  "1v1-wall-leg-up": ["1v1-foreplay-grope"],
  "1v2-kiss-vaginal": ["1v2-foreplay-surround"],
  "1v2-paizuri-oral": ["1v2-foreplay-surround"],
  "1v2-cunnilingus-oral": ["1v2-foreplay-surround"],
  "1v2-standing-spitroast": ["1v2-foreplay-surround"],
  "1v2-standing-hug": ["1v2-foreplay-surround"],
  "1v2-sofa-between": ["1v2-foreplay-surround"],
  "1v2-arms-held": ["1v2-foreplay-surround"],
  "1v2-bed-kiss-caress": ["1v2-foreplay-surround"],
  "multi-3p-chair-flanked": ["multi-foreplay-surround"],
  "multi-3p-table-surrounded": ["multi-foreplay-surround"],
  "multi-3p-dp-oral": ["multi-foreplay-surround"],
  "multi-allfours-dp-oral": ["multi-foreplay-surround"],
  "multi-spitroast-hands": ["multi-foreplay-surround"],
  "multi-missionary-oral-hands": ["multi-foreplay-surround"],
  "multi-prone-oral-hands": ["multi-foreplay-surround"],
  "multi-standing-bent-oral": ["multi-foreplay-surround"],
  "1v4-spitroast-double-hand": ["multi-foreplay-surround"],
  "1v4-missionary-double-hand": ["multi-foreplay-surround"],
  "1v4-allfours-double-hand": ["multi-foreplay-surround"],
  "1v4-standing-quad": ["multi-foreplay-surround"],
  "1v5-bed-all-hands": ["1v5-foreplay-press"],
  "1v5-allfours-full": ["1v5-foreplay-press"],
  "1v5-standing-bent-full": ["1v5-foreplay-press"],
  "solo-masturbation":["solo-foreplay-undress"],
  "solo-dildo":["solo-foreplay-undress"],
  "solo-leg-lift":["solo-foreplay-undress"],
  "solo-allfours":["solo-foreplay-undress"],
  "solo-kneel-present":["solo-foreplay-undress"],
  "solo-sit":["solo-foreplay-undress"],
  "solo-squat":["solo-foreplay-undress"],
  "solo-wall":["solo-foreplay-undress"],
  "solo-wand":["solo-foreplay-undress"],
  "solo-machine":["solo-foreplay-undress"],
  "solo-plug":["solo-foreplay-undress"],
  "solo-beads":["solo-foreplay-undress"],
  "solo-foreplay-undress":[],
  "1v1-cowgirl":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-rev-cowgirl":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-missionary":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-mating-press":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-standing-sex":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-lotus":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-anal":["1v1-foreplay-grope"],
  "1v1-spooning":["1v1-foreplay-grope"],
  "1v1-irrumatio":["1v1-foreplay-grope"],
  "1v1-wall":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-desk":["1v1-foreplay-grope"],
  "1v1-doggy":["1v1-foreplay-grope"],
  "1v1-prone":["1v1-foreplay-grope"],
  "1v1-missionary-flat":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-cunnilingus":["1v1-foreplay-grope"],
  "1v1-paizuri":["1v1-foreplay-grope"],
  "1v1-vibrator":["1v1-foreplay-grope"],
  "1v1-dildo-use":["1v1-foreplay-grope"],
  "1v1-plug-sex":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-fellatio":["1v1-foreplay-grope"],
  "1v1-handjob":["1v1-foreplay-grope"],
  "1v1-footjob":["1v1-foreplay-grope"],
  "1v1-thigh":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-pussyjob":["1v1-foreplay-grope"],
  "1v1-suspend":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-piledriver":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-full-nelson":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-amazon":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-folded":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v1-foreplay-tip":[],
  "1v1-foreplay-grope":[],
  "1v1-foreplay-intercrural":[],
  "1v1-foreplay-wall-pin":[],
  "1v1-mirror-standing":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-glass-press":["1v1-foreplay-wall-pin","1v1-foreplay-grope"],
  "1v1-car-backseat":["1v1-foreplay-grope"],
  "1v1-facesitting":["1v1-foreplay-grope"],
  "1v1-rev-missionary":["1v1-foreplay-tip","1v1-foreplay-grope"],
  "1v2-dp-cowgirl":["1v2-foreplay-surround"],
  "1v2-spitroast":["1v2-foreplay-surround"],
  "1v2-mating-dp":["1v2-foreplay-surround"],
  "1v2-wall-dp":["1v2-foreplay-surround"],
  "1v2-bed-side":["1v2-foreplay-surround"],
  "1v2-cowgirl-oral":["1v2-foreplay-surround"],
  "1v2-double-oral":["1v2-foreplay-surround"],
  "1v2-doggy":["1v2-foreplay-surround"],
  "1v2-vibrator-sex":["1v2-foreplay-surround"],
  "1v2-foreplay-surround":[],
  "multi-dp-surround":["multi-foreplay-surround"],
  "multi-spitroast":["multi-foreplay-surround"],
  "multi-mating-surround":["multi-foreplay-surround"],
  "multi-wall-surround":["multi-foreplay-surround"],
  "multi-bukkake":["multi-foreplay-surround"],
  "multi-foreplay-surround":[],
  "1v5-full-service":["1v5-foreplay-press"],
  "1v5-air-lift":["1v5-foreplay-press"],
  "1v5-human-restraint":["1v5-foreplay-press"],
  "1v5-filming-mix":["1v5-foreplay-press"],
  "1v5-sandwich-stack":["1v5-foreplay-press"],
  "1v5-foreplay-press":[],
};

const LEGACY_SHARED_MULTI_IDS = new Set(["multi-dp-surround", "multi-spitroast", "multi-mating-surround", "multi-wall-surround", "multi-bukkake", "multi-foreplay-surround"]);

function sequencePoseGroup(count,phase){
  return phase==="aftersex"&&(count==="1:3"||count==="1:4") ? "multi" : count;
}

const POSE_RETUNE_V390 = {
  // === tentacles (5 active) ===
  "tentacle-suspend": {
    mainDesc: "1girl, tentacles, tentacle sex, suspended, bound by tentacles, vaginal penetration, spread legs, deep insertion, coiled tentacles",
    girlPose: "suspended, lifted in mid-air, bound by tentacles, spread legs, deeply arched back, arms bound, open mouth"
  },
  "tentacle-wrap": {
    mainDesc: "1girl, tentacles, bound by tentacles, tentacle groping, breast grab, coiled tentacles, writhing tentacles, restraint",
    girlPose: "standing, bound by tentacles, tentacles squeezing breasts, arms pinned, thighs wrapped, arched back"
  },
  "tentacle-dp": {
    mainDesc: "1girl, tentacles, tentacle sex, double penetration, vaginal penetration, anal penetration, tentacle in mouth, deep insertion, bound by tentacles",
    girlPose: "sitting, spread legs, legs lifted, deeply arched back, open mouth, tentacle in mouth, bound by tentacles"
  },
  "tentacle-wall": {
    mainDesc: "1girl, tentacles, tentacle sex, pressed against wall, pinned, bound by tentacles, vaginal penetration, leg lift, deep insertion",
    girlPose: "standing, back against wall, pressed against wall, one leg raised, bound by tentacles, arched back, open mouth"
  },
  "tentacle-pit": {
    mainDesc: "1girl, tentacles, tentacle pit, tentacle sex, on back, spread legs, vaginal penetration, deep insertion, surrounded by writhing tentacles",
    girlPose: "on back, spread legs, legs lifted, bound by tentacles, arched back, arms pinned, open mouth"
  },

  // === solo (12 active) ===
  "solo-masturbation": {
    girlPose: "on back, spread legs, knees apart, masturbation, fingering, hand on own pussy, arched back, touching own body, pussy juice, crotch focus"
  },
  "solo-dildo": {
    girlPose: "on back, spread legs, knees apart, holding dildo, vaginal dildo, dildo insertion, hips lifted, arched back, pussy juice, crotch focus"
  },
  "solo-leg-lift": {
    girlPose: "on back, legs up, spread legs, grabbing own thighs, knees to chest, hips raised, arched back, crotch focus"
  },
  "solo-allfours": {
    girlPose: "all fours, deeply arched back, hips raised, spread knees, looking back over shoulder, ass focus"
  },
  "solo-kneel-present": {
    girlPose: "kneeling, leaning forward, chest pushed out, arched back, arms behind back, breast focus, looking up, looking at viewer"
  },
  "solo-sit": {
    girlPose: "sitting, leaning back, hands behind back for support, wide spread legs, knees apart, arched back, crotch focus"
  },
  "solo-squat": {
    girlPose: "squatting, wide spread legs, hands on knees, leaning forward, hips lowered, looking down, crotch focus"
  },
  "solo-wall": {
    girlPose: "standing, back against wall, leaning against wall, one leg raised, hand on wall, arched back, crotch focus"
  },
  "solo-wand": {
    girlPose: "on back, spread legs, knees apart, hitachi magic wand, vibrator pressed to crotch, holding sex toy, masturbation, arched back, crotch focus"
  },
  "solo-machine": {
    girlPose: "on back, spread legs, legs propped up, sex machine, vaginal object insertion, deep insertion, arched back, pussy juice, crotch focus"
  },
  "solo-plug": {
    girlPose: "on stomach, hips raised, spread legs, arched back, butt plug, anal object insertion, ass focus"
  },
  "solo-beads": {
    girlPose: "kneeling, leaning forward, arched back, looking back over shoulder, anal beads, pulling anal beads, sex toy pull, ass focus"
  },

  // === 1:1 (26 active) ===
  "1v1-cowgirl": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, deep insertion, cowgirl position, straddling, facing another, penis in pussy, skin indentation",
    girlPose: "straddling, sitting, facing another, leaning forward, arched back, spread legs, hips rocking, target#vaginal, target#penetration",
    boy1Pose: "on back, beneath female, on bed, hands on her hips, source#vaginal, source#penetration"
  },
  "1v1-rev-cowgirl": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, deep insertion, reverse cowgirl position, straddling, ass focus, penis in pussy, skin indentation",
    girlPose: "straddling, reverse cowgirl position, leaning back, deeply arched back, spread legs, looking back, target#vaginal, target#penetration",
    boy1Pose: "on back, beneath female, on bed, hands on her hips, source#vaginal, source#penetration"
  },
  "1v1-missionary": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, missionary, deep insertion, legs up, spread legs, penis in pussy, skin indentation",
    girlPose: "on back, legs up, spread legs, knees apart, arched back, grabbing sheets, target#vaginal, target#penetration",
    boy1Pose: "kneeling, on bed, between legs, leaning over, holding her thighs, source#vaginal, source#penetration"
  },
  "1v1-mating-press": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, mating press, folded legs, knees to chest, weight on female, deep penetration, penis in pussy, skin indentation",
    girlPose: "on back, knees to chest, folded legs, legs up, arched back, pinned down, target#vaginal, target#penetration",
    boy1Pose: "kneeling, on top, between legs, weight on female, pressing legs down, source#vaginal, source#penetration"
  },
  "1v1-standing-sex": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, standing sex, sex from behind, bent over, deep insertion, penis in pussy, skin indentation",
    girlPose: "standing, bent over, deeply arched back, hands braced forward, hips pushed back, target#vaginal, target#penetration",
    boy1Pose: "standing, behind her hips, hands on her hips, leaning forward, source#vaginal, source#penetration"
  },
  "1v1-lotus": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, lotus position, sitting sex, face to face, close embrace, deep insertion, penis in pussy",
    girlPose: "sitting, straddling, facing another, arms around neck, legs wrapped around waist, chest pressed together, arched back, target#vaginal, target#penetration",
    boy1Pose: "sitting, cross-legged, facing another, holding her waist, close embrace, source#vaginal, source#penetration"
  },
  "1v1-anal": {
    mainDesc: "hetero, anal penetration, anal intercourse, doggystyle, sex from behind, all fours, deep insertion, penis in ass, skin indentation",
    girlPose: "all fours, deeply arched back, hips raised, spread knees, looking back, target#anal, target#penetration",
    boy1Pose: "kneeling, behind her hips, on bed, hands on her hips, source#anal, source#penetration"
  },
  "1v1-spooning": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, spooning, lying on side, sex from behind, leg lift, close embrace, deep insertion, penis in pussy",
    girlPose: "lying on side, top leg lifted, arched back, pressed back against partner, looking back, target#vaginal, target#penetration",
    boy1Pose: "lying on side, behind her hips, close embrace, hug, holding her thigh, source#vaginal, source#penetration"
  },
  "1v1-irrumatio": {
    mainDesc: "hetero, oral, fellatio, irrumatio, deepthroat, facefuck, kneeling, penis in mouth, saliva",
    girlPose: "kneeling, leaning forward, open mouth, deepthroat, tongue out, saliva, looking up, target#oral, target#irrumatio",
    boy1Pose: "standing, in front of her face, hand on back of head, thrusting hips, source#oral, source#irrumatio"
  },
  "1v1-wall": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, standing sex, pressed against wall, back against wall, wall, leg lift, deep insertion, penis in pussy",
    girlPose: "standing, pressed against wall, back against wall, one leg raised, arched back, target#vaginal, target#penetration",
    boy1Pose: "standing, looming, kabedon, lifting her thigh, pressing close, source#vaginal, source#penetration"
  },
  "1v1-desk": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, on desk, sitting sex, leaning back, spread legs, deep insertion, penis in pussy",
    girlPose: "on desk, sitting on edge of desk, leaning back, hands braced on desk, spread legs, legs lifted, arched back, target#vaginal, target#penetration",
    boy1Pose: "standing, between legs, leaning over, holding her thighs, source#vaginal, source#penetration"
  },
  "1v1-doggy": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, doggystyle, sex from behind, all fours, deep insertion, penis in pussy, skin indentation",
    girlPose: "all fours, deeply arched back, hips raised, spread knees, looking back, target#vaginal, target#penetration",
    boy1Pose: "kneeling, behind her hips, on bed, hands on her hips, source#vaginal, source#penetration"
  },
  "1v1-prone": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, prone bone, sex from behind, on stomach, weight on female, deep penetration, penis in pussy, skin indentation",
    girlPose: "on stomach, lying flat, prone bone, legs slightly parted, hips pressed down, ass focus, target#vaginal, target#penetration",
    boy1Pose: "on top, lying on top, behind her hips, pressing down, weight on female, source#vaginal, source#penetration"
  },
  "1v1-cunnilingus": {
    mainDesc: "hetero, oral, cunnilingus, face between thighs, spread legs, licking pussy, on bed",
    girlPose: "on back, wide spread legs, knees bent, arched back, hips lifted, looking down, cunnilingus, crotch focus, target#oral",
    boy1Pose: "kneeling, between legs, on bed, head between thighs, holding her thighs, source#oral"
  },
  "1v1-paizuri": {
    mainDesc: "hetero, paizuri, breasts squeezed together, cleavage, kneeling, breast press",
    girlPose: "kneeling, leaning forward, breasts squeezed together, hands pressing breasts, looking up, paizuri, source#paizuri",
    boy1Pose: "standing, in front, hips forward, looking down, target#paizuri"
  },
  "1v1-fellatio": {
    mainDesc: "hetero, oral, fellatio, kneeling, penis in mouth, eye contact",
    girlPose: "kneeling, leaning forward, fellatio, open mouth, hand on shaft, looking up, source#fellatio, source#oral",
    boy1Pose: "standing, in front, hand on back of head, looking down, target#fellatio, target#oral"
  },
  "1v1-handjob": {
    mainDesc: "hetero, handjob, stroking penis, kneeling, eye contact",
    girlPose: "kneeling, leaning forward, handjob, both hands gripping shaft, looking up, source#handjob",
    boy1Pose: "standing, in front, hips forward, looking down, target#handjob"
  },
  "1v1-footjob": {
    mainDesc: "hetero, footjob, feet on penis, soles, curled toes, sitting, leaning back",
    girlPose: "sitting, leaning back, hands braced behind, legs extended forward, footjob, soles pressed together, curled toes, source#footjob",
    boy1Pose: "standing, in front of her feet, looking down, target#footjob"
  },
  "1v1-suspend": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, suspended congress, lifted, carrying, deep insertion, penis in pussy",
    girlPose: "suspended congress, held up in mid-air, facing another, legs wrapped around waist, arms around neck, arched back, target#vaginal, target#penetration",
    boy1Pose: "standing, lifting person, holding her thighs, supporting her hips, source#vaginal, source#penetration"
  },
  "1v1-mirror-standing": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, standing sex, sex from behind, in front of mirror, mirror, reflection, mirror reflection, penis in pussy",
    girlPose: "standing, bent over, facing mirror, looking at mirror, hands pressed on mirror, deeply arched back, reflection, target#vaginal, target#penetration",
    boy1Pose: "standing, behind her hips, facing mirror, hands on her hips, source#vaginal, source#penetration"
  },
  "1v1-glass-press": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, standing sex, pressed against glass, glass wall, breast press, hands on glass, penis in pussy",
    girlPose: "standing, pressed flat against glass, breasts pressed against glass, hands on glass, deeply arched back, target#vaginal, target#penetration",
    boy1Pose: "standing, behind her hips, pressing against glass, hands on her hips, source#vaginal, source#penetration"
  },
  "1v1-69": {
    mainDesc: "hetero, 69, oral, mutual oral, cunnilingus, fellatio, lying on side, entangled bodies, on bed",
    girlPose: "lying on side, bent body, head between thighs, open mouth, hips tilted, source#fellatio, target#cunnilingus",
    boy1Pose: "lying on side, head between thighs, holding her hips, on bed, source#cunnilingus, target#fellatio"
  },
  "1v1-bent-over": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, standing sex, bent over, sex from behind, deep insertion, penis in pussy, skin indentation",
    girlPose: "standing, bent over deeply, hands braced on thighs, deeply arched back, hips raised, target#vaginal, target#penetration",
    boy1Pose: "standing, behind her hips, hands on her hips, leaning forward, source#vaginal, source#penetration"
  },
  "1v1-fingering": {
    mainDesc: "hetero, fingering, face to face, spread legs, intimate foreplay, pussy juice",
    girlPose: "sitting, leaning back, wide spread legs, knees apart, arched back, crotch focus, target#fingering",
    boy1Pose: "kneeling, between legs, leaning in, hand between thighs, source#fingering"
  },
  "1v1-sitting-lap": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, sitting sex, sitting on lap, straddling, facing another, deep insertion, penis in pussy",
    girlPose: "sitting on lap, straddling, facing another, leaning in, legs wrapped around waist, arched back, target#vaginal, target#penetration",
    boy1Pose: "sitting, facing another, holding her hips, supporting her back, source#vaginal, source#penetration"
  },
  "1v1-standing-front": {
    mainDesc: "hetero, vaginal penetration, sexual intercourse, standing sex, face to face, leg lift, close embrace, deep insertion, penis in pussy",
    girlPose: "standing, facing another, one leg raised, arm around neck, pressed close, arched back, target#vaginal, target#penetration",
    boy1Pose: "standing, facing another, lifting her thigh, holding her waist, source#vaginal, source#penetration"
  },

  // === 1:2 (10 active) ===
  "1v2-dp-cowgirl": {
    mainDesc: "hetero, group sex, threesome, double penetration, simultaneous vaginal and anal penetration, two distinct penises, cowgirl position, face to face, vaginal penetration, anal penetration, two penises, skin indentation",
    girlPose: "straddling, sitting, facing another, leaning forward, spread legs, sandwiched, target#vaginal, target#anal, target#penetration",
    boy1Pose: "on back, beneath female, facing another, on bed, hands on her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration"
  },
  "1v2-spitroast": {
    mainDesc: "hetero, group sex, threesome, spit roast, vaginal penetration, oral, fellatio, irrumatio, deepthroat, all fours, penis in pussy, penis in mouth",
    girlPose: "all fours, deeply arched back, hips raised, open mouth, deepthroat, target#vaginal, target#penetration, target#oral, target#irrumatio",
    boy1Pose: "kneeling, on bed, behind her hips, holding her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, source#oral, source#irrumatio"
  },
  "1v2-bed-side": {
    mainDesc: "hetero, group sex, threesome, vaginal penetration, oral, fellatio, irrumatio, on bed, penis in pussy, penis in mouth",
    girlPose: "on back, spread legs, legs up, head turned to side, open mouth, arched back, target#vaginal, target#penetration, target#oral",
    boy1Pose: "kneeling, between legs, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, beside head, on bed, hand on back of head, fellatio, penis in mouth, source#oral"
  },
  "1v2-cowgirl-oral": {
    mainDesc: "hetero, group sex, threesome, cowgirl position, facing another, vaginal penetration, oral, fellatio, penis in pussy, penis in mouth",
    girlPose: "straddling, leaning forward, arched back, open mouth, fellatio, target#vaginal, target#penetration, source#fellatio, source#oral",
    boy1Pose: "on back, beneath female, on bed, holding her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, target#fellatio, target#oral"
  },
  "1v2-double-oral": {
    mainDesc: "hetero, group sex, threesome, oral, fellatio, double handjob, kneeling, two penises, penis in mouth",
    girlPose: "kneeling, leaning forward, open mouth, tongue out, both hands gripping shafts, looking up, source#fellatio, source#oral, source#handjob",
    boy1Pose: "standing on left, in front of her face, hand on back of head, target#fellatio, target#oral",
    boy2Pose: "standing on right, beside head, hips forward, target#handjob"
  },
  "1v2-doggy": {
    mainDesc: "hetero, group sex, threesome, vaginal penetration, doggystyle, sex from behind, all fours, pinned, penis in pussy",
    girlPose: "all fours, deeply arched back, hips raised, looking up forward, target#vaginal, target#penetration",
    boy1Pose: "kneeling, behind her hips, on bed, holding her hips, source#vaginal, source#penetration",
    boy2Pose: "kneeling, on bed, in front of her, holding her shoulders"
  },
  "1v2-kiss-vaginal": {
    mainDesc: "hetero, group sex, threesome, kissing, deep kiss, vaginal penetration, sexual intercourse, on bed, penis in pussy",
    girlPose: "on back, spread legs, legs lifted, head tilted, kissing, arched back, target#kissing, target#vaginal, target#penetration",
    boy1Pose: "kneeling, between legs, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, beside head, leaning over, facing another, kissing, hand on cheek, source#kissing"
  },
  "1v2-paizuri-oral": {
    mainDesc: "hetero, group sex, threesome, paizuri, breasts squeezed together, oral, fellatio, kneeling, two penises, penis in mouth",
    girlPose: "kneeling, breasts squeezed together, open mouth, leaning forward, looking up, source#fellatio, source#oral, source#paizuri",
    boy1Pose: "standing on left, in front of breasts, hips forward, target#paizuri",
    boy2Pose: "standing on right, in front of face, hand on back of head, target#fellatio, target#oral"
  },
  "1v2-cunnilingus-oral": {
    mainDesc: "hetero, group sex, threesome, cunnilingus, oral, fellatio, on bed, spread legs, penis in mouth",
    girlPose: "on back, wide spread legs, arched back, head turned to side, open mouth, source#fellatio, source#oral, target#cunnilingus",
    boy1Pose: "kneeling, between legs, on bed, head between thighs, holding her thighs, source#cunnilingus",
    boy2Pose: "kneeling, beside head, on bed, hand on back of head, target#fellatio, target#oral"
  },
  "1v2-standing-spitroast": {
    mainDesc: "hetero, group sex, threesome, standing sex, spit roast, bent over, vaginal penetration, oral, fellatio, penis in pussy, penis in mouth",
    girlPose: "standing, bent over, deeply arched back, open mouth, target#vaginal, target#penetration, source#fellatio, source#oral",
    boy1Pose: "standing, behind her hips, hands on her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, target#fellatio, target#oral"
  },

  // === 1:3 (6 active) ===
  "multi-3p-dp-oral": {
    mainDesc: "hetero, group sex, cowgirl position, double penetration, simultaneous vaginal and anal penetration, multiple penises, oral, fellatio, on bed",
    girlPose: "straddling, sitting, leaning forward, arched back, open mouth, target#vaginal, target#anal, target#penetration, source#fellatio",
    boy1Pose: "on back, beneath female, on bed, hands on her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration"
  },
  "multi-allfours-dp-oral": {
    mainDesc: "hetero, group sex, all fours, double penetration, simultaneous vaginal and anal penetration, multiple penises, oral, fellatio, on bed",
    girlPose: "all fours, deeply arched back, hips raised, open mouth, target#vaginal, target#anal, target#penetration, source#fellatio",
    boy1Pose: "lying on back, underneath her hips, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration"
  },
  "multi-spitroast-hands": {
    mainDesc: "hetero, group sex, spit roast, all fours, vaginal penetration, oral, fellatio, handjob, multiple penises, on bed",
    girlPose: "all fours, arched back, open mouth, hand reaching sideways, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "kneeling, behind her hips, on bed, holding her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, target#fellatio"
  },
  "multi-missionary-oral-hands": {
    mainDesc: "hetero, group sex, missionary, on back, vaginal penetration, oral, fellatio, handjob, multiple penises, on bed",
    girlPose: "on back, spread legs, legs lifted, head turned, open mouth, hand reaching sideways, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "kneeling, between legs, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, beside head, on bed, hand on back of head, target#fellatio"
  },
  "multi-prone-oral-hands": {
    mainDesc: "hetero, group sex, prone bone, on stomach, vaginal penetration, oral, fellatio, handjob, multiple penises, on bed",
    girlPose: "on stomach, lying flat, head raised, open mouth, hand reaching sideways, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "on top, kneeling behind her hips, pressing down, on bed, source#vaginal, source#penetration",
    boy2Pose: "kneeling, in front of her face, on bed, hand on back of head, target#fellatio"
  },
  "multi-standing-bent-oral": {
    mainDesc: "hetero, group sex, standing sex, bent over, spit roast, vaginal penetration, oral, fellatio, handjob, multiple penises",
    girlPose: "standing, bent over, deeply arched back, open mouth, hand reaching sideways, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "standing, behind her hips, hands on her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, target#fellatio"
  },

  // === 1:4 (6 active) ===
  "multi-dp-surround": {
    mainDesc: "hetero, group sex, gangbang, double penetration, simultaneous vaginal and anal penetration, two distinct penises, vaginal penetration, anal penetration, double handjob, multiple penises, on bed",
    girlPose: "straddling, sitting, leaning back, arched back, spread legs, double handjob, target#anal, target#vaginal, target#penetration, source#handjob",
    boy1Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration",
    boy2Pose: "on back, beneath female, on bed, holding her thighs, source#vaginal, source#penetration"
  },
  "multi-bukkake": {
    mainDesc: "hetero, group sex, gangbang, bukkake, facial, cum on body, kneeling, surrounded by men, multiple penises",
    girlPose: "kneeling, leaning back slightly, looking up, open mouth, tongue out, bukkake, facial, cum on body, source#handjob",
    boy1Pose: "standing on left, in front, hand on back of head, aiming at face",
    boy2Pose: "standing on right, beside head, aiming at face"
  },
  "1v4-spitroast-double-hand": {
    mainDesc: "hetero, group sex, gangbang, spit roast, all fours, vaginal penetration, oral, fellatio, double handjob, multiple penises, on bed",
    girlPose: "all fours, arched back, open mouth, double handjob, both hands gripping shafts, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "kneeling, behind her hips, on bed, holding her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, target#fellatio"
  },
  "1v4-missionary-double-hand": {
    mainDesc: "hetero, group sex, gangbang, missionary, on back, vaginal penetration, oral, fellatio, double handjob, multiple penises, on bed",
    girlPose: "on back, spread legs, legs lifted, head turned, open mouth, double handjob, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "kneeling, between legs, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, beside head, on bed, hand on back of head, target#fellatio"
  },
  "1v4-allfours-double-hand": {
    mainDesc: "hetero, group sex, gangbang, all fours, double penetration, simultaneous vaginal and anal penetration, multiple penises, oral, fellatio, handjob, on bed",
    girlPose: "all fours, deeply arched back, hips raised, open mouth, hand reaching sideways, target#vaginal, target#anal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "lying on back, underneath her hips, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration"
  },
  "1v4-standing-quad": {
    mainDesc: "hetero, group sex, gangbang, standing sex, bent over, spit roast, vaginal penetration, oral, fellatio, double handjob, multiple penises",
    girlPose: "standing, bent over, deeply arched back, open mouth, double handjob, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "standing, behind her hips, hands on her hips, source#vaginal, source#penetration",
    boy2Pose: "standing, in front of her face, hand on back of head, target#fellatio"
  },

  // === 1:5 (6 active) ===
  "1v5-full-service": {
    mainDesc: "hetero, group sex, gangbang, double penetration, simultaneous vaginal and anal penetration, two distinct penises, vaginal penetration, anal penetration, oral, fellatio, double handjob, multiple penises, on bed",
    girlPose: "straddling, arched back, open mouth, double handjob, target#vaginal, target#anal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration",
    boy2Pose: "on back, beneath female, on bed, holding her thighs, source#vaginal, source#penetration"
  },
  "1v5-human-restraint": {
    mainDesc: "hetero, group sex, gangbang, vaginal penetration, oral, fellatio, irrumatio, spread-eagle, pinned, arms pinned, on bed",
    girlPose: "on back, spread-eagle, pinned down, arms pinned, arched back, open mouth, target#vaginal, target#penetration, target#oral, target#irrumatio",
    boy1Pose: "kneeling, between legs, on bed, holding her hips, source#vaginal, source#penetration",
    boy2Pose: "kneeling, beside head, on bed, hand on back of head, source#oral, source#irrumatio"
  },
  "1v5-filming-mix": {
    mainDesc: "hetero, group sex, gangbang, double penetration, simultaneous vaginal and anal penetration, two distinct penises, vaginal penetration, anal penetration, oral, fellatio, filming, phone, video camera, multiple penises, on bed",
    girlPose: "straddling, arched back, open mouth, target#vaginal, target#anal, target#penetration, source#fellatio",
    boy1Pose: "on back, beneath female, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration"
  },
  "1v5-bed-all-hands": {
    mainDesc: "hetero, group sex, gangbang, missionary, on back, vaginal penetration, oral, fellatio, double handjob, multiple penises, on bed",
    girlPose: "on back, spread legs, legs lifted, arched back, open mouth, double handjob, target#vaginal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "kneeling, between legs, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, beside head, on bed, hand on back of head, target#fellatio"
  },
  "1v5-allfours-full": {
    mainDesc: "hetero, group sex, gangbang, all fours, double penetration, simultaneous vaginal and anal penetration, multiple penises, oral, fellatio, double handjob, on bed",
    girlPose: "all fours, deeply arched back, hips raised, open mouth, double handjob, target#vaginal, target#anal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "lying on back, underneath her hips, on bed, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "kneeling, behind her hips, on bed, holding her hips, source#anal, source#penetration"
  },
  "1v5-standing-bent-full": {
    mainDesc: "hetero, group sex, gangbang, standing sex, bent over, double penetration, simultaneous vaginal and anal penetration, multiple penises, oral, fellatio, double handjob",
    girlPose: "standing, bent over, deeply arched back, open mouth, double handjob, target#vaginal, target#anal, target#penetration, source#fellatio, source#handjob",
    boy1Pose: "crouching, underneath her hips, holding her thighs, source#vaginal, source#penetration",
    boy2Pose: "standing, behind her hips, holding her hips, source#anal, source#penetration"
  },

  // === aftersex (22 poses) ===
  "solo-after-finger": {
    girlPose: "on back, limp, spread legs, knees slightly bent, after fingering, exhausted, heavy breathing, trembling"
  },
  "solo-after-dildo": {
    girlPose: "on back, limp, spread legs, after masturbation, exhausted, heavy breathing, messy bed, trembling"
  },
  "solo-after-prone": {
    girlPose: "on stomach, collapsed flat, head turned to side, after masturbation, exhausted, heavy breathing, ass focus"
  },
  "solo-after-oral": {
    girlPose: "kneeling, slumped forward, saliva, looking up, exhausted, heavy breathing, trembling"
  },
  "solo-after-wall": {
    girlPose: "standing, slumping against wall, back against wall, weak knees, exhausted, heavy breathing, trembling"
  },
  "1v1-after-missionary": {
    mainDesc: "hetero, after sex, after vaginal, exhausted, messy bed, collapsed, lying beside partner, on bed",
    girlPose: "on back, limp, spread legs, after vaginal, exhausted, heavy breathing",
    boy1Pose: "lying on side, on bed, beside her, resting, arm draped over waist"
  },
  "1v1-after-cowgirl": {
    mainDesc: "hetero, after sex, after vaginal, collapsed on chest, intimate aftermath, exhausted, on bed",
    girlPose: "straddling, collapsed forward on chest, limp arms, after vaginal, exhausted, heavy breathing",
    boy1Pose: "on back, on bed, resting, hand on her back"
  },
  "1v1-after-doggy": {
    mainDesc: "hetero, after sex, after vaginal, collapsed flat on stomach, exhausted, messy bed, on bed",
    girlPose: "on stomach, collapsed flat, head turned on pillow, after vaginal, exhausted, ass focus",
    boy1Pose: "kneeling, on bed, behind her hips, resting, hand on her hip"
  },
  "1v1-after-spoon": {
    mainDesc: "hetero, after sex, spooning, lying on side, close embrace, intimate aftermath, exhausted, on bed",
    girlPose: "lying on side, limp, resting in embrace, looking back softly, exhausted, heavy breathing",
    boy1Pose: "lying on side, behind her, close embrace, hug, resting, on bed"
  },
  "1v1-after-oral": {
    mainDesc: "hetero, after sex, after fellatio, kneeling, exhausted, saliva, intimate aftermath",
    girlPose: "kneeling, slumped back on heels, after fellatio, saliva, looking up, exhausted, heavy breathing",
    boy1Pose: "standing, in front, resting, looking down"
  },
  "1v1-after-anal": {
    mainDesc: "hetero, after sex, after anal, collapsed flat on stomach, exhausted, messy bed, on bed",
    girlPose: "on stomach, collapsed flat, legs parted, after anal, exhausted, trembling, ass focus",
    boy1Pose: "kneeling, on bed, behind her hips, resting, hand on her hip"
  },
  "1v1-after-allfours": {
    mainDesc: "hetero, after sex, after vaginal, all fours, collapsed elbows, exhausted, messy bed, on bed",
    girlPose: "all fours, slumped on elbows, head drooping, after vaginal, looking back, exhausted, trembling",
    boy1Pose: "kneeling, on bed, behind her hips, resting, hand on her hip"
  },
  "1v2-after-dp": {
    mainDesc: "hetero, group sex, threesome, after sex, after vaginal, after anal, exhausted, collapsed, messy bed, on bed",
    girlPose: "on back, limp, spread legs, legs weak, after vaginal, after anal, exhausted, heavy breathing",
    boy1Pose: "kneeling, beside body, on bed, resting, hand on her thigh",
    boy2Pose: "kneeling, on bed, beside her hips, resting, hand on her hip"
  },
  "1v2-after-spit": {
    mainDesc: "hetero, group sex, threesome, after sex, after vaginal, after fellatio, all fours, exhausted, messy bed, on bed",
    girlPose: "all fours, slumped on elbows, after vaginal, after fellatio, saliva, exhausted, trembling",
    boy1Pose: "kneeling, on bed, behind her hips, resting, hand on her hip",
    boy2Pose: "standing, in front, resting, hand on back of head"
  },
  "1v2-after-cowgirl": {
    mainDesc: "hetero, group sex, threesome, after sex, after vaginal, collapsed on chest, exhausted, on bed",
    girlPose: "straddling, collapsed forward on chest, limp, after vaginal, exhausted, heavy breathing",
    boy1Pose: "on back, on bed, resting, holding her waist",
    boy2Pose: "standing, beside bed, resting, hand on her shoulder"
  },
  "1v2-after-oral": {
    mainDesc: "hetero, group sex, threesome, after sex, after fellatio, kneeling, exhausted, saliva",
    girlPose: "kneeling, slumped forward, after fellatio, saliva, looking up, exhausted, heavy breathing",
    boy1Pose: "standing on left, in front, resting, hand on back of head",
    boy2Pose: "standing on right, beside head, resting"
  },
  "1v2-after-doggy": {
    mainDesc: "hetero, group sex, threesome, after sex, after vaginal, all fours, exhausted, messy bed, on bed",
    girlPose: "all fours, slumped on elbows, after vaginal, looking back, exhausted, trembling",
    boy1Pose: "kneeling, on bed, behind her hips, resting, hand on her hip",
    boy2Pose: "kneeling, on bed, in front, resting, hand on her shoulder"
  },
  "multi-after-bed": {
    mainDesc: "hetero, group sex, gangbang, after sex, after vaginal, exhausted, collapsed, messy bed, on bed",
    girlPose: "on back, limp, spread legs, after vaginal, exhausted, heavy breathing",
    boy1Pose: "kneeling, beside body, on bed, resting, hand on her thigh",
    boy2Pose: "sitting, beside bed, resting"
  },
  "multi-after-spit": {
    mainDesc: "hetero, group sex, gangbang, after sex, after vaginal, after fellatio, all fours, exhausted, messy bed, on bed",
    girlPose: "all fours, slumped on elbows, after vaginal, after fellatio, saliva, exhausted, trembling",
    boy1Pose: "kneeling, on bed, behind her hips, resting, hand on her hip",
    boy2Pose: "standing, in front, resting"
  },
  "multi-after-wall": {
    mainDesc: "hetero, group sex, gangbang, after sex, slumping against wall, exhausted, trembling",
    girlPose: "standing, slumping against wall, back against wall, weak knees, exhausted, trembling",
    boy1Pose: "standing, beside her, resting, hand on her shoulder",
    boy2Pose: "standing, in front, resting"
  },
  "1v5-after-tangle": {
    mainDesc: "hetero, group sex, gangbang, after sex, after vaginal, after anal, exhausted, tangled bodies, messy bed, on bed",
    girlPose: "on back, limp, spread legs, exhausted, heavy breathing, after vaginal, after anal",
    boy1Pose: "lying on side, beside her, on bed, hug, resting",
    boy2Pose: "lying on back, beside legs, on bed, resting"
  },
  "1v5-after-filming": {
    mainDesc: "hetero, group sex, gangbang, after sex, after vaginal, after fellatio, filming, phone, video camera, exhausted, collapsed",
    girlPose: "sitting, collapsed, limp, spread legs, exhausted, heavy breathing, after vaginal, after fellatio, saliva, looking at viewer",
    boy1Pose: "kneeling, beside her, resting",
    boy2Pose: "standing, beside her, resting"
  }
};
/*@@MB_DATA:POSE_ROLE_PATCH_V313@@*/
function resolveRetunedPose(pose,count){
  if(!pose)return null;
  const patch=Object.hasOwn(POSE_RETUNE_V390,pose.id)?POSE_RETUNE_V390[pose.id]:null;
  const base=retuneCameraPoseV312(patch?{...pose,...patch}:pose);
  const layers=POSE_ROLE_PATCH_V313[pose.id];
  if(!layers)return base;
  const next={...base}, roles=Array.isArray(base.roles)?base.roles.slice():[];
  const merge=(a,b)=>dedupePrompt([a,b].filter(Boolean).join(", "));
  const activeMen=hasMalePartner(count)?Number(count.slice(2)):0;
  const compatibility=activeMen===3&&layers.compatMainDesc;
  const main=filterPromptTags(base.mainDesc||"",tag=>{
    const key=normalizeFeatureTag(tag);
    return (!(layers.closeContact||activeMen>=3)||key!=="surrounded")&&!/\b(?:waiting in the background|men waiting)\b/i.test(key)
      &&!(compatibility&&/^1girl\b/i.test(key));
  });
  next.mainDesc=merge(main,compatibility||layers.mainDesc);
  const contactTargets=[];
  for(let i=0;i<activeMen;i++){
    const field="boy"+(i+1)+"Pose", contact=layers[field];
    if(!contact)continue;
    const role=ROLE_TAG_MAP[roles[i]]||ROLE_TAG_MAP[i===0?"lead":i===1?"support":"assist"];
    const prior=base[field]||role.pose;
    next[field]=merge(filterPromptTags(prior||"",tag=>!["waiting","watching","in background"].includes(normalizeFeatureTag(tag))),contact);
    contactTargets.push(filterPromptTags(contact,tag=>/^(?:source|target)#/.test(tag))
      .replace(/(source|target)#/g,(_,direction)=>(direction==="source"?"target":"source")+"#"));
    if(i>=2){
      const roleKey="v313:"+base.id+":"+i;
      const label=AUX_BG_ROLES.has(roles[i])?"밀착 지원":role.label;
      ROLE_TAG_MAP[roleKey]||={...role,label,pose:next[field]};
      roles[i]=roleKey;
    }
  }
  next.contactTargets=dedupePrompt(contactTargets.join(", "));
  next.girlPose=merge(merge(base.girlPose,layers.girlPose),next.contactTargets);
  if(roles.length)next.roles=roles;
  return next;
}

function readFirstClassCustomChipsRaw(){
  try{
    const arr=JSON.parse(localStorage.getItem("mb_custom_chips_v1")||"[]");
    return Array.isArray(arr)?arr:[];
  }catch(_){return [];}
}
function toFirstClassPoseObj(c){
  if(!c||c.cat!=="pose"||!c.id)return null;
  const cnt=String(c.count||"1:1");
  const tags=String(c.tags||"").trim();
  const maleTags=Array.isArray(c.maleTags)?c.maleTags.map(x=>String(x||"").trim()):[];
  const roles=Array.isArray(c.roles)&&c.roles.length?c.roles.slice():undefined;
  const validCoords=Array.isArray(c.coords)?c.coords.filter(v=>typeof v==="string"&&/^[A-E][1-5]$/.test(v)):[];
  const b1Role=roles&&roles[0]&&ROLE_TAG_MAP[roles[0]]?ROLE_TAG_MAP[roles[0]].label:undefined;
  const b2Role=roles&&roles[1]&&ROLE_TAG_MAP[roles[1]]?ROLE_TAG_MAP[roles[1]].label:undefined;
  return {
    id:String(c.id),
    label:String(c.name||c.id),
    type:"custom",
    customPose:true,
    count:cnt,
    mainDesc:tags,
    girlPose:String(c.girlTags||"").trim()||(cnt==="solo"?tags:""),
    girl2Pose:String(c.girl2Tags||"").trim(),
    boy1Pose:maleTags[0]||"",
    boy2Pose:maleTags[1]||"",
    boy1Role:b1Role,
    boy2Role:b2Role,
    maleTags,
    roles,
    coords:validCoords.length?validCoords:undefined,
    neg:String(c.neg||"").trim(),
    shotConfig:(c.shotConfig&&typeof c.shotConfig==="object")?{...c.shotConfig}:undefined,
    hasInsert:/\b(?:penetration|intercourse|vaginal|anal|mating press|doggystyle|missionary|cowgirl|standing sex|spooning|lotus|penis in pussy|penis in ass)\b/i.test(tags),
    hasOral:/\b(?:fellatio|irrumatio|penis in mouth|oral|deepthroat)\b/i.test(tags)
  };
}
function readFirstClassCustomPoses(count){
  const target=String(count||"1:1");
  return readFirstClassCustomChipsRaw()
    .filter(c=>c&&c.cat==="pose"&&String(c.count||"1:1")===target)
    .map(toFirstClassPoseObj)
    .filter(Boolean);
}
function readFirstClassCustomShots(){
  return readFirstClassCustomChipsRaw()
    .filter(c=>c&&c.cat==="shot"&&c.id)
    .map(c=>({
      shotId:String(c.id),
      label:String(c.name||c.id),
      angleTag:String(c.tags||"").trim(),
      distTag:"",
      mainPatch:"",
      maxHands:2,
      allowedTouches:[],
      cameraCard:false,
      customShot:true,
      neg:String(c.neg||"").trim()
    }));
}

function findPoseById(id,count,phase){
  const table=phase==="aftersex" ? POSE_AFTER_BY_COUNT : POSE_BY_COUNT;
  const group=sequencePoseGroup(count,phase);
  const pose=table[group]?.find(candidate=>candidate.id===id);
  if(pose)return resolveRetunedPose(pose,count);
  if(table===POSE_BY_COUNT&&(group==="1:3"||group==="multi")&&LEGACY_SHARED_MULTI_IDS.has(id)){
    return resolveRetunedPose(POSE_BY_COUNT["1:4"].find(candidate=>candidate.id===id)||null,count);
  }
  if(phase!=="aftersex"){
    const custom=readFirstClassCustomPoses(count).find(candidate=>candidate.id===id);
    if(custom)return custom;
  }
  return null;
}

function validateSequenceRegistry(){
  function requireValid(result,message){
    if(!result)throw new Error("시퀀스 레지스트리: "+message);
  }
  requireValid(Object.keys(AFTER_POSE_MAP).length===125,"진행 매핑 수");
  requireValid(Object.keys(ACTIVE_FROM_AFTER_MAP).length===27,"사후 매핑 수");
  requireValid(Object.keys(FOREPLAY_POSE_MAP).length===125&&FOREPLAY_POSE_IDS.size===8,"도입 매핑 수");
  for(const [group,poses] of Object.entries(POSE_BY_COUNT)){
    // The new category does not use legacy sequence presets.
    if(group==="tentacles")continue;
    for(const pose of poses){
      requireValid(Object.hasOwn(AFTER_POSE_MAP,pose.id),pose.id+" 매핑 누락");
      const candidates=FOREPLAY_POSE_MAP[pose.id];
      requireValid(Object.hasOwn(FOREPLAY_POSE_MAP,pose.id)&&Array.isArray(candidates),pose.id+" 도입 매핑 누락");
      requireValid(FOREPLAY_POSE_IDS.has(pose.id)?candidates.length===0:candidates.length>0,pose.id+" 도입 매핑 개수");
      for(const candidate of candidates){
        requireValid(candidate!==pose.id&&FOREPLAY_POSE_IDS.has(candidate)&&
          findPoseById(candidate,group,"active")&&POSE_SHOT_CONFIG[candidate]?.insertType===null,
          pose.id+" 도입 후보 불일치: "+candidate);
      }
      const nextId=AFTER_POSE_MAP[pose.id];
      if(nextId===null)continue;
      const next=findPoseById(nextId,group,"aftersex");
      requireValid(next,pose.id+" 사후 그룹 불일치");
      const tags=[next.mainDesc,next.girlPose,next.boy1Pose,next.boy2Pose].join(" ");
      requireValid(!pose.disallowedFluids?.includes("cum in ass")||!/\bafter anal\b/i.test(tags),pose.id+" 항문 사후 태그 충돌");
      requireValid(Boolean(POSE_SHOT_CONFIG[pose.id]?.insertType)||!/\bafter vaginal\b/i.test(tags),pose.id+" 질내 사후 태그 충돌");
    }
  }
  for(const [group,poses] of Object.entries(POSE_AFTER_BY_COUNT)){
    for(const pose of poses){
      requireValid(Object.hasOwn(ACTIVE_FROM_AFTER_MAP,pose.id),pose.id+" 역방향 매핑 누락");
      requireValid(findPoseById(ACTIVE_FROM_AFTER_MAP[pose.id],group,"active"),pose.id+" 진행 그룹 불일치");
    }
  }
  return true;
}

initializePoseInteractionMetadata();

const FLUID_STAGE_SPEC={
  0:{weight:0,label:"꺼짐"},
  1:{weight:1.0,label:"1.0"},
  2:{weight:1.25,label:"1.25"},
  3:{weight:1.35,label:"1.35"},
  4:{weight:1.5,label:"1.5"}
};

/* v3.60.2: fluid enrichment is activated only by the three existing cum-selection chip values.
   None of these values is a stored state field or a UI option. */
const FLUID_ENRICH_TRIGGERS=new Set([
  "cum in pussy",
  "cum in ass",
  "cum on body, cum on breasts"
]);
const DIFFUSION_FLUID_TAGS=new Set([
  "thick cum", "viscous liquid", "cum pool", "cum on thighs", "dripping cum"
]);
const THIGH_COVERING_GARMENT_RE=/\b(?:pants|leggings|pantyhose|tights|hakama|plugsuit|unitard)\b/i;
const THIGH_EXPOSING_CLOTH_STATES=new Set(["nude", "bottomless", "pants pull", "torn clothes"]);

function hasThighCoveringCloth(effectiveSkinTags,clothStates){
  if((clothStates||[]).some(s=>THIGH_EXPOSING_CLOTH_STATES.has(s)))return false;
  if(!effectiveSkinTags)return false;
  const {posSet}=extractPositiveTokensAST(effectiveSkinTags);
  for(const tag of posSet){
    // Exclusions are deliberate: an uncovered thigh is not treated as covered.
    if(tag==="no pants"||tag.includes("torn pantyhose")||tag.includes("single leg pantyhose"))continue;
    if(THIGH_COVERING_GARMENT_RE.test(tag))return true;
  }
  return false;
}

function getFluidEnrichmentTags(context){
  const {activeFluids=[],stage,shotObj,isDot,isPulledOut,effectiveSkinTags="",
    clothStates=[],baseTagSet=new Set(),positiveSet=new Set(),onDrop=null}=context;
  const hasPussy=activeFluids.includes("cum in pussy");
  const hasAss=activeFluids.includes("cum in ass");
  const hasBody=activeFluids.includes("cum on body, cum on breasts");
  if(!hasPussy&&!hasAss&&!hasBody)return {triggered:false,coreExtras:[],plainExtras:[]};

  const coreExtras=[];
  const plainExtras=[];
  if(hasPussy&&!isPulledOut)coreExtras.push("creampie");
  if(isDot)return {triggered:true,coreExtras,plainExtras};

  const hasCumdrip=hasFluidTag(baseTagSet,"cumdrip")||hasFluidTag(positiveSet,"cumdrip");
  const hasExcessive=hasFluidTag(baseTagSet,"excessive cum")||hasFluidTag(positiveSet,"excessive cum");
  let wantThighs=false;
  if(hasPussy){
    if(stage>=2){
      plainExtras.push("thick cum");
      if(!hasCumdrip)plainExtras.push("dripping cum");
    }
    if(stage>=4){
      if(!hasExcessive)plainExtras.push("copious cum");
      wantThighs=true;
    }
  }
  if(hasAss){
    if(stage>=1)plainExtras.push("thick cum");
    if(stage>=2&&!hasCumdrip)plainExtras.push("dripping cum");
    if(stage>=4){
      if(!hasExcessive)plainExtras.push("copious cum");
      wantThighs=true;
    }
  }
  if(hasBody){
    if(stage>=1&&!hasCumdrip)plainExtras.push("dripping cum");
    if(stage>=2)plainExtras.push("thick cum");
    if(stage>=4){
      if(!hasExcessive)plainExtras.push("copious cum");
      wantThighs=true;
    }
  }
  if(wantThighs){
    if(shotObj?.hideHip||shotObj?.distTag===CROP.FACE||shotObj?.distTag===CROP.BREAST){
      onDrop?.("cum on thighs","하체 비가시 샷 보류");
    }else if(hasThighCoveringCloth(effectiveSkinTags,clothStates)){
      onDrop?.("cum on thighs","하의 완전 덮임 착의(허벅지 비노출) 보류");
    }else{
      plainExtras.push("cum on thighs");
    }
  }
  return {triggered:true,coreExtras,plainExtras};
}

function mergeUniqueFluidTags(baseTags,extras,positiveContext){
  const seen=new Set((baseTags||[]).map(normalizeFeatureTag));
  const positiveSet=positiveContext instanceof Set
    ?positiveContext
    :extractPositiveTokensAST(positiveContext||"").posSet;
  const added=[];
  for(const raw of extras||[]){
    const tag=String(raw||"").trim();
    const key=normalizeFeatureTag(tag);
    if(!key||seen.has(key)||positiveSet.has(key))continue;
    seen.add(key);
    added.push(tag);
  }
  return added;
}

function resolveAutoFluidsForPose(poseObj,shot,count,isAfterSex,fluidIdx){
  if(!poseObj||Number(fluidIdx)<=0)return [];
  const blocked=new Set(poseObj.disallowedFluids||[]);
  const allow=val=>!blocked.has(val)&&!(shot?.hideHip&&["cum in pussy","cum in ass","pussy juice stain, pussy juice trail","female ejaculation"].includes(val))&&!(shot?.hideFace&&["cum in mouth, facial","saliva trail, drooling"].includes(val));
  const out=[];
  const add=val=>{if(allow(val)&&!out.includes(val))out.push(val);};
  const id=String(poseObj.id||"");
  const girl=String(poseObj.girlPose||"")+" "+id;
  if(!count||count==="solo"){
    add("pussy juice stain, pussy juice trail");
    if(Number(fluidIdx)>=4)add("female ejaculation");
    return out;
  }
  if(/paizuri|bukkake/i.test(id))add("cum on body, cum on breasts");
  if(poseObj.hasOral)add("cum in mouth, facial");
  if(/anal|ass focus/i.test(girl))add("cum in ass");
  if(poseObj.hasInsert&&!/anal/i.test(id)){
    add("cum in pussy");
    add("pussy juice stain, pussy juice trail");
  }
  if(out.length&&(poseObj.hasInsert||isAfterSex))add("cumdrip, cum string");
  if(!out.length)add("pussy juice stain, pussy juice trail");
  return out;
}

function buildFluidPrompt(activeFluids,stageIdx,shotObj,activePose,isDot,stabilizeWeights,context={}){
  if(Number(stageIdx)<=0)return {fluidStr:"",fluidWeight:0};
  const effFluids=(activeFluids&&activeFluids.length)?activeFluids:resolveAutoFluidsForPose(
    activePose,shotObj,typeof getActiveSingle==="function"?getActiveSingle("group-count"):"",
    typeof getActiveSingle==="function"?getActiveSingle("group-scene-phase")==="aftersex":false,stageIdx
  );
  if(!effFluids.length)return {fluidStr:"",fluidWeight:0};
  activeFluids=effFluids;
  const stage=FLUID_STAGE_SPEC[stageIdx]?Number(stageIdx):2;
  const weight=FLUID_STAGE_SPEC[stage].weight;
  const fluidWeight=stabilizeWeights&&!isDot?Math.min(weight,1.5):weight;
  const hasCumInt=activeFluids.includes("cum in pussy")||activeFluids.includes("cum in ass");
  const hasBodyCum=activeFluids.includes("cum on body, cum on breasts");
  const hasCumExt=hasBodyCum||activeFluids.includes("cum in mouth, facial")||activeFluids.includes("cumdrip, cum string");
  const hasFem=activeFluids.includes("pussy juice stain, pussy juice trail")||activeFluids.includes("female ejaculation");
  const hasSalOnly=!hasCumInt&&!hasCumExt&&!hasFem&&activeFluids.includes("saliva trail, drooling");
  const allowPool=!shotObj?.isCrop&&activePose?.type!=="standing";
  const tags=new Set();
  const pushUnique=csv=>csv.split(",").map(tag=>tag.trim()).filter(Boolean).forEach(tag=>tags.add(tag));
  activeFluids.forEach(pushUnique);
  if(stage===2){
    if(hasCumInt||hasCumExt)pushUnique("cumdrip");
  }else if(stage===3){
    if(hasCumInt){
      pushUnique("cum overflow, cumdrip, viscous liquid");
      if(hasCumExt)pushUnique("cum string");
    }else if(hasCumExt){
      pushUnique("thick cum, cum string, viscous liquid");
    }
    if(hasFem)pushUnique("excessive pussy juice, pussy juice drip");
    if(hasSalOnly)pushUnique("excessive saliva, saliva string");
  }else if(stage===4){
    if(hasCumInt){
      pushUnique("excessive cum, cum overflow");
      if(allowPool)pushUnique("cum pool");
      pushUnique("viscous liquid");
      if(hasBodyCum)pushUnique("covered in cum");
      else if(hasCumExt)pushUnique("cum string");
    }else if(hasCumExt){
      pushUnique(hasBodyCum?"excessive cum, covered in cum, thick cum, cum string, viscous liquid"
        :"excessive cum, thick cum, cum string, cumdrip, viscous liquid");
    }
    if(hasFem)pushUnique(allowPool?"excessive pussy juice, pussy juice puddle":"excessive pussy juice, pussy juice drip");
    if(hasSalOnly)pushUnique("excessive saliva, saliva string");
  }
  const rules=activePose?.hasOral&&!context.isPulledOut&&!(context.isAfterSex??(getActiveSingle("group-scene-phase")==="aftersex"))?readDataPatch()?.fluidRules:null;
  const dropKeys=new Set((rules?.dropOnActiveOral||[]).map(normalizeFeatureTag));
  const allowTag=tag=>!dropKeys.has(normalizeFeatureTag(tag));
  const baseList=[...tags].filter(allowTag);
  const positiveContext=context.positiveContext||"";
  const positiveSet=extractPositiveTokensAST(positiveContext).posSet;
  const baseTagSet=new Set(baseList.map(normalizeFeatureTag));
  const enrich=getFluidEnrichmentTags({
    activeFluids,stage,shotObj,isDot,
    isPulledOut:Boolean(context.isPulledOut),
    effectiveSkinTags:context.effectiveSkinTags||"",
    clothStates:context.clothStates||[],
    baseTagSet,positiveSet,onDrop:context.onDrop||null
  });
  // Face and saliva tags retain their independent 1.35 cap even without enrichment.
  const faceFluidTag=tag=>/\b(?:facial|cum on face|saliva)\b/i.test(normalizeFeatureTag(tag));
  const capKeys=new Set((rules?.oralFaceCapTags||[]).map(normalizeFeatureTag));
  const plainKeys=new Set((stage>=3?rules?.plainOnHighStageOral||[]:[]).map(normalizeFeatureTag));
  const isPatchCap=tag=>capKeys.has(normalizeFeatureTag(tag));
  const isPatchPlain=tag=>plainKeys.has(normalizeFeatureTag(tag));
  const formatFluidCores=items=>{
    if(rules){
      const body=items.filter(tag=>!faceFluidTag(tag)&&!isPatchCap(tag));
      const face=items.filter(tag=>faceFluidTag(tag)&&!isPatchCap(tag));
      const capped=items.filter(isPatchCap);
      return [formatWeighted(fluidWeight,body.join(", "),isDot),
        formatWeighted(Math.min(fluidWeight,1.35),face.join(", "),isDot),
        formatWeighted(Math.min(fluidWeight,rules.oralFaceMaxWeight??1.35),capped.join(", "),isDot)].filter(Boolean).join(", ");
    }
    const body=items.filter(tag=>!faceFluidTag(tag));
    const face=items.filter(faceFluidTag);
    return [formatWeighted(fluidWeight,body.join(", "),isDot),
      formatWeighted(Math.min(fluidWeight,1.35),face.join(", "),isDot)].filter(Boolean).join(", ");
  };
  if(!enrich.triggered){
    if(!plainKeys.size)return {fluidStr:formatFluidCores(baseList),fluidWeight};
    return {fluidStr:[formatFluidCores(baseList.filter(t=>!isPatchPlain(t))),baseList.filter(isPatchPlain).join(", ")].filter(Boolean).join(", "),fluidWeight};
  }
  if(isDot){
    const addedCore=mergeUniqueFluidTags(baseList,enrich.coreExtras.filter(allowTag),positiveSet);
    return {fluidStr:[...baseList,...addedCore].join(", "),fluidWeight};
  }
  // Only enrichment-triggered outputs split original weighted tags from 1.0x diffusion.
  const weightedCore=baseList.filter(t=>!DIFFUSION_FLUID_TAGS.has(normalizeFeatureTag(t)));
  const basePlain=baseList.filter(t=>DIFFUSION_FLUID_TAGS.has(normalizeFeatureTag(t)));
  const addedCore=mergeUniqueFluidTags(weightedCore,enrich.coreExtras.filter(allowTag),positiveSet);
  const combinedCore=[...weightedCore,...addedCore];
  const addedPlain=mergeUniqueFluidTags([...combinedCore,...basePlain],enrich.plainExtras.filter(allowTag),positiveSet);
  const movedPlain=combinedCore.filter(isPatchPlain);
  const plainList=[...basePlain,...addedPlain,...mergeUniqueFluidTags([...basePlain,...addedPlain],movedPlain,new Set())];
  const weightedBlock=formatFluidCores(combinedCore.filter(t=>!isPatchPlain(t)));
  const fluidStr=[weightedBlock,plainList.join(", ")].filter(Boolean).join(", ");
  return {fluidStr,fluidWeight};
}

const SWEAT_WEIGHT_MAP = [
  {weight:0,label:"꺼짐",body:""},
  {weight:1.0,label:"1.0",body:"sweat"},
  {weight:1.25,label:"1.25",body:"sweat"},
  {weight:1.25,label:"1.25",body:"sweat"},
  {weight:1.25,label:"1.25",body:"sweat"}
];

const MOTION_WEIGHT_MAP = [
  {weight:0,label:"꺼짐",body:""},
  {weight:1.0,label:"1.0",body:"motion lines, motion blur"},
  {weight:1.0,label:"1.0",body:"motion lines, motion blur"},
  {weight:1.25,label:"1.25",body:"motion lines, motion blur, speed lines"}
];

window.jumpToStep=function(id){
  document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});
};
window.clearSectionChips = function(containerId){
  const container=document.getElementById(containerId);
  if(!container||(containerId==="group-tough"&&!container.querySelector(".chip.active")))return;
  pushUndo();
  container.querySelectorAll(".chip.active").forEach(function(c){
    c.classList.remove("active");
    c.removeAttribute("data-who");
  });
  if(containerId==="group-tough")touchAssignments = { b1: [], b2: [] };
  if(containerId==="group-outfit-addon")lastAutoDroppedAddons.clear();
  if(containerId==="group-cloth-state")updateClothVisibility();
  updateAllDynamicFilters();generate();
};

function getCurrentChar(){
  const key=getActiveSingle('group-char');
  if(!key)return null;
  return getEffectiveCharacters()[key]||null;
}
let poseShotABPass=null;

function getPoseList(){
  const count=getActiveSingle("group-count");
  return count ? readFirstClassCustomPoses(count) : [];
}
function getCurrentPoseObj(){
  if(poseShotABPass)return poseShotABPass.pose;
  const list=getPoseList();
  const poseId=getActiveSingle('group-pose-preset');
  return resolveRetunedPose(list.find(p=>p.id===poseId)||null,getActiveSingle("group-count"));
}

function renderEmptyNotice(container,message){
  container.replaceChildren();
  const note=document.createElement("div");
  note.className="dynamic-notice";
  note.style.cssText="margin-top:0;width:100%;";
  note.textContent=message;
  container.appendChild(note);
}
function onCharChanged(){
  const char=getCurrentChar();
  const bodyVal=char?(char.defaultBody||"medium"):null;
  document.querySelectorAll("#group-body .chip").forEach(c => {
    c.classList.toggle("active",Boolean(bodyVal && c.dataset.val === bodyVal));
  });
  renderSkinOptions();
  syncCharEditorFromSelection();
}

function renderSkinOptions(clothSelection){
  const char=getCurrentChar();
  const container=document.getElementById('group-skin');
  const common=getActiveSingle("group-common-outfit");
  container.replaceChildren();
  if(!char){
    renderEmptyNotice(container,"여캐릭터를 먼저 선택하면 공식 코스튬이 표시됩니다.");
    renderClothOptions(clothSelection);
    return;
  }
  Object.keys(char.skins).forEach((key,idx)=>{
    const chip=document.createElement('div');
    chip.className='chip'+(idx===0&&!common?' active':'');
    chip.setAttribute('data-val',key);
    chip.textContent=char.skins[key].name;
    container.appendChild(chip);
  });
  renderClothOptions(clothSelection);
  paintChips(container);
}

function getClothCategory(val){
  if(val==='nude'||val==='bottomless'||val==='topless')return 'base';
  if(val==='shirt lift'||val==='bra pull'||val==='tube top pull'||val==='scarf pull'||val.includes('jacket')||val.includes('shoulder')||val.includes('open')||val.includes('sleeves'))return 'top';
  if(val==='dress lift'||val==='dress aside'||val==='skirt lift'||val==='skirt pull'||val==='skirt aside'||val==='apron lift'||val==='swimsuit pull'||val==='shorts aside'||val.includes('panties')||val.includes('pants')||val.includes('pantyhose')||val.includes('thighhigh')||val.includes('thigh strap')||val.includes('sarong')||val.includes('leotard'))return 'bottom';
  return 'state';
}

function renderClothOptions(clothSelection){
  const outfit=resolveActiveOutfitObj(getCurrentChar());
  const container=document.getElementById("group-cloth-state");
  container.replaceChildren();
  if(!outfit){
    renderEmptyNotice(container,"캐릭터 또는 공용 코스튬을 선택하면 노출·착의 옵션이 표시됩니다.");
    return;
  }
  const options=outfit.clothOptions;
  const catMeta={
    base:{title:"① 노출 기본 형태",desc:"선택 시 하위 연출 자동 필터링"},
    top:{title:"② 상체 연출",desc:"상의 들침·재킷 열림·어깨 노출"},
    bottom:{title:"③ 하체 & 속옷 연출",desc:"치마 들침·속옷 젖힘·노팬티·하의 내림"},
    state:{title:"④ 의상 상태",desc:"손상·흐트러짐·밀착"}
  };
  const grouped={base:[],top:[],bottom:[],state:[]};
  options.forEach(opt=>grouped[getClothCategory(opt.val)].push(opt));
  const nudeOpt=grouped.base.find(opt=>opt.val==="nude");
  grouped.base=[{val:"__default__",label:"기본 착의 (default)"},...(nudeOpt?[nudeOpt]:[])];
  grouped.state=[];
  const selArr=Array.isArray(clothSelection)?clothSelection.filter(v=>v&&v!=="__default__"):[];
  ["base","top","bottom"].forEach(catKey=>{
    const list=grouped[catKey];
    if(!list.length)return;
    const block=document.createElement("div");
    block.className="cat-block cat-"+catKey;
    const titleEl=document.createElement("div");
    titleEl.className="cat-title";
    const heading=document.createElement("span");heading.textContent=catMeta[catKey].title;
    const desc=document.createElement("span");desc.className="sub-label";desc.textContent="("+catMeta[catKey].desc+")";
    titleEl.append(heading,desc);
    block.appendChild(titleEl);
    const btnGroup=document.createElement("div");btnGroup.className="btn-group";
    list.forEach(opt=>{
      const chip=document.createElement("div");
      const active=opt.val==="__default__"?selArr.length===0:selArr.includes(opt.val);
      chip.className="chip"+(active?" active":"");
      chip.dataset.val=opt.val;
      chip.textContent=opt.label;
      btnGroup.appendChild(chip);
    });
    block.appendChild(btnGroup);
    container.appendChild(block);
  });
  const notice=document.createElement("div");
  notice.id="nude-notice-box";
  notice.className="dynamic-notice";
  notice.textContent="[전라(nude) 적용 중] 하위 착의 연출이 숨겨집니다.";
  container.appendChild(notice);
  paintChips(container);
  updateClothVisibility();
  window.rdWaveSyncCloth?.();
}

function updateClothVisibility(){
  const container=document.getElementById('group-cloth-state');
  if(!container)return;
  const isNude=!!container.querySelector('.chip[data-val="nude"].active');
  const isBottomless=!!container.querySelector('.chip[data-val="bottomless"].active');
  const isTopless=!!container.querySelector('.chip[data-val="topless"].active');
  const topBlock=container.querySelector('.cat-top');
  const bottomBlock=container.querySelector('.cat-bottom');
  const stateBlock=container.querySelector('.cat-state');
  const noticeBox=document.getElementById('nude-notice-box');
  if(isNude){
    for(const block of [topBlock,bottomBlock,stateBlock]){
      if(!block)continue;
      block.classList.add("hidden");
      block.querySelectorAll(".chip.active").forEach(chip=>chip.classList.remove("active"));
    }
    if(noticeBox)noticeBox.classList.remove("hidden");
  }else{
    if(noticeBox)noticeBox.classList.add("hidden");
    if(stateBlock)stateBlock.classList.remove('hidden');
    if(bottomBlock){
      if(isBottomless){bottomBlock.classList.add('hidden');bottomBlock.querySelectorAll('.chip.active').forEach(c=>c.classList.remove('active'));}
      else bottomBlock.classList.remove('hidden');
    }
    if(topBlock){
      if(isTopless){topBlock.classList.add('hidden');topBlock.querySelectorAll('.chip.active').forEach(c=>c.classList.remove('active'));}
      else topBlock.classList.remove('hidden');
    }
  }
}

const FACE_ONLY_TAGS = new Set(["fucked silly","ahegao","torogao","rolling eyes","heart-shaped pupils","begging","glaring","streaming tears","crying","half-closed eyes","looking away","embarrassed","nose blush","blush","clenched teeth","biting own lip","wavy mouth","closed eyes","covering own mouth","open mouth","tongue out","drooling","saliva","parted lips","light smile","seductive smile","heavy breathing","looking at viewer"]);

function poseScene(pose){
  if(pose?.scene)return pose.scene;
  const id=(pose&&pose.id)||"";
  const girl=(pose&&pose.girlPose)||"";
  if(/desk/.test(id)||/on desk/.test(girl))return "desk";
  if(/wall/.test(id)||/against wall|pressed against wall/.test(girl))return "wall";
  if(pose&&pose.isBed)return "bed";
  return "any";
}
function isPlaceSceneCompatible(placeSceneKind,poseSceneKind){
  const kind=placeSceneKind||"any";
  const scene=poseSceneKind||"any";
  if(scene==="bed")return kind==="bed";
  if(scene==="desk")return kind==="desk";
  if(scene==="wall")return kind==="wall"||kind==="wall-out"||kind==="desk";
  if(scene==="indoor")return kind==="bed"||kind==="wall"||kind==="desk";
  if(scene==="car")return kind==="car";
  return true;
}
function applyFramingCascade(poseObj, shotObj) {
  let order = ["head","chest","hip","leg"];
  if (shotObj?.hideChest && !shotObj.hideHip) order = ["hip","leg","head","chest"];
  else if (shotObj?.hideFace && !shotObj.hideChest) order = ["chest","head","hip","leg"];
  const tough=document.getElementById("group-tough");
  if(tough)order.forEach(z=>{
    tough.querySelectorAll('[data-zone-block="'+z+'"]').forEach(block=>{
      if(block.parentElement)block.parentElement.appendChild(block);
    });
  });
  if(tough){const fold=tough.querySelector("#tough-more-fold");if(fold)tough.appendChild(fold);}
  const hideFace = Boolean(shotObj && shotObj.hideFace);
  const hideChest = Boolean(shotObj && shotObj.hideChest);
  const hideHip = Boolean(shotObj && shotObj.hideHip);
  document.querySelectorAll("#group-helpless .chip, #group-bind .chip").forEach(chip=>{
    const val=chip.getAttribute("data-val");
    const faceChip=FACE_ONLY_TAGS.has(val)||chip.getAttribute("data-face")==="true";
    if(!faceChip)return;
    if(hideFace){chip.classList.remove("active");chip.classList.add("hidden");}
    else if(chip.closest("#group-bind"))chip.classList.remove("hidden");
  });
  document.querySelectorAll("#group-helpless .cat-block").forEach(block=>{
    const any=block.querySelector(".chip:not(.hidden)");
    block.classList.toggle("hidden",!any);
  });
  const scene=poseObj ? poseScene(poseObj) : "any";
  const placeBox=document.getElementById("group-place");
  const notice=document.getElementById("place-notice");
  if(placeBox){
    placeBox.querySelectorAll(".chip").forEach(chip=>{
      const kind=chip.getAttribute("data-scene")||"any";
      const hide=!isPlaceSceneCompatible(kind,scene);
      if(hide){chip.classList.remove("active");chip.classList.add("hidden");}
      else chip.classList.remove("hidden");
    });
    const visiblePlaces=Array.from(placeBox.querySelectorAll(".chip:not(.hidden)"));
    visiblePlaces.forEach(c=>placeBox.appendChild(c));
    placeBox.querySelectorAll(".chip.hidden").forEach(c=>placeBox.appendChild(c));
  }
  if(notice){
    if(scene==="bed"){notice.classList.remove("hidden");notice.textContent="침대 체위라 침실·호텔만 표시해요.";}
    else if(scene==="wall"){notice.classList.remove("hidden");notice.textContent="벽 체위라 서서 기대는 장소만 표시해요.";}
    else if(scene==="desk"){notice.classList.remove("hidden");notice.textContent="책상 체위라 사무실·교실만 표시해요.";}
    else if(scene==="indoor"){notice.classList.remove("hidden");notice.textContent="실내 전용 체위라 실내 장소만 표시해요.";}
    else if(scene==="car"){notice.classList.remove("hidden");notice.textContent="차량 체위라 차 안 장소만 표시해요.";}
    else notice.classList.add("hidden");
  }
  const fluidBox=document.getElementById("group-fluids");
  if(fluidBox&&poseObj){
    const preferFluid=[];
    const girl=(poseObj.girlPose||"")+" "+(poseObj.id||"");
    const blocked=poseObj.disallowedFluids||[];
    if(/anal|ass focus/.test(girl)&&blocked.indexOf("cum in ass")===-1)preferFluid.push("cum in ass");
    if(poseObj.hasOral)preferFluid.push("cum in mouth, facial","saliva trail, drooling");
    if(poseObj.hasInsert&&blocked.indexOf("cum in pussy")===-1)preferFluid.push("cum in pussy","pussy juice stain, pussy juice trail","cumdrip, cum string");
    const fluids=Array.from(fluidBox.querySelectorAll(".chip"));
    fluids.sort((a,b)=>{
      const ia=preferFluid.indexOf(a.getAttribute("data-val"));
      const ib=preferFluid.indexOf(b.getAttribute("data-val"));
      return (ia===-1?99:ia)-(ib===-1?99:ib);
    });
    fluids.forEach(c=>fluidBox.appendChild(c));
  }
}

const MOUTH_ACTS = Object.fromEntries(Object.entries(TOUGH_ACTION_LIB).filter(([,s]) => s.cost.mouth > 0));
function toughActionSpec(action){
  const key=String(typeof action==="string"?action:(action&&action.val)||"").trim();
  return Object.prototype.hasOwnProperty.call(TOUGH_ACTION_LIB,key)?TOUGH_ACTION_LIB[key]:null;
}
function getToughActionCost(action){
  const spec=toughActionSpec(action);
  if(!spec)throw new Error("Unapproved TOUGH_ACTION_LIB action: "+String(typeof action==="string"?action:(action&&action.val)||""));
  const c=spec.cost;
  if(!c||!Number.isInteger(c.hands)||!Number.isInteger(c.mouth)||c.hands<0||c.hands>2||c.mouth<0||c.mouth>1){
    throw new Error("Invalid TOUGH_ACTION_LIB cost: "+String(typeof action==="string"?action:(action&&action.val)||""));
  }
  return {hands:c.hands,mouth:c.mouth};
}
function isZoneBare(zone, clothStates) {
  const selected = new Set(clothStates || []);
  if (zone === "chest") return ["nude","topless","shirt lift","open clothes","bra pull","tube top pull","swimsuit pull"].some(key => selected.has(key));
  if (zone === "hip") return ["nude","bottomless","dress lift","dress aside","skirt lift","skirt pull","pants pull","shorts aside","panties aside","no panties","swimsuit pull"].some(key => selected.has(key));
  return true;
}

function patchPool(baseArr, cfg, shot) {
  const keys = new Set([...baseArr, ...(cfg.extraTouches || [])]);
  for (const key of cfg.banTouches || []) keys.delete(key);
  return [...keys].filter(key => {
    const spec = TOUGH_ACTION_LIB[key];
    if (!spec) throw new Error("Unknown touch in " + shot.shotId + ": " + key);
    if (key === "fingering" && ["vaginal","dp"].includes(cfg.insertType)) return false;
    if (shot.hideFace && spec.cost.mouth) return false;
    if (shot.hideChest && spec.zone === "chest") return false;
    return !(shot.hideHip && ["hip","leg"].includes(spec.zone));
  });
}

function applyShotRetuneV390(shot, poseObj, count) {
  if (!shot) return shot;
  if (poseObj?.id === "tentacle-suspend") {
    if (shot.shotId === "solo-up-high") {
      shot.label = "공중 전신 부감";
      shot.angleTag = "from above, high angle, foreshortening";
      shot.distTag = "full body";
      shot.hideHip = false;
      shot.keepFullDist = true;
      shot.shotAddUc = ["from below", "low angle", "eye-level"];
      return shot;
    }
    if (shot.shotId === "solo-up-front") {
      shot.label = "하단 공중 올려다봄";
      shot.angleTag = "from below, low angle, foreshortening";
      shot.distTag = "cowboy shot";
      shot.hideHip = false;
      shot.shotAddUc = ["from above", "high angle"];
      return shot;
    }
  }
  if (shot.shotId === "dp-face-close") {
    shot.angleTag = "from side, close-up, intimate framing";
    shot.distTag = "cowboy shot, face focus, double penetration";
    shot.shotAddUc = ["from front", "from behind", "full body", "wide shot"];
    return shot;
  }
  if (shot.shotId === "pressdp-face-close") {
    shot.angleTag = "from above, high angle, close-up, intimate framing";
    shot.distTag = "cowboy shot, face focus, double penetration";
    shot.shotAddUc = ["from below", "low angle", "full body", "wide shot"];
    return shot;
  }
  if (shot.shotId === "aft-wall-front" || shot.shotId === "aft-wall-side") {
    shot.keepFullDist = true;
  }
  const crowd = ["1:3", "1:4", "1:5"].includes(count);
  const ang = (shot.angleTag || "").trim();
  const dist = (shot.distTag || "").trim();
  if (shot.isCrop) {
    if (/\bfrom above\b/i.test(ang)) {
      shot.angleTag = "from above, high angle";
      shot.shotAddUc = ["from below", "low angle"];
    } else if (/\bfrom below\b/i.test(ang)) {
      if (!/\bforeshortening\b/i.test(ang)) shot.angleTag = "from below, low angle, foreshortening";
      shot.shotAddUc = ["from above", "high angle"];
    } else if (/\bfrom behind\b/i.test(ang)) {
      shot.angleTag = "from behind, tight framing";
      shot.shotAddUc = ["from front", "from side"];
    } else if (/\bfrom side\b/i.test(ang)) {
      shot.angleTag = "from side, profile";
      shot.shotAddUc = ["from front", "from behind"];
    }
    return shot;
  }
  if (/\bpov\b/i.test(ang)) {
    if (/\bfrom above\b/i.test(ang)) {
      shot.angleTag = "pov, first-person view, from above, high angle, foreshortening";
      shot.shotAddUc = ["from side", "from below"];
    } else if (/\bfrom below\b/i.test(ang)) {
      shot.angleTag = /\blooking up\b/i.test(ang)
        ? "pov, first-person view, from below, low angle, looking up, foreshortening"
        : "pov, first-person view, from below, low angle, foreshortening";
      shot.shotAddUc = ["from above", "high angle", "from side"];
    } else if (/\bfrom behind\b/i.test(ang)) {
      shot.angleTag = "pov, first-person view, from behind, high angle, foreshortening";
      shot.shotAddUc = ["from front", "from side"];
    } else {
      shot.angleTag = "pov, first-person view, close-up, foreshortening";
      shot.shotAddUc = ["from behind", "from side", "full body"];
    }
    return shot;
  }
  const isUpper = /\bupper body\b/i.test(dist);
  const isWide = /\bwide shot\b/i.test(dist);
  const isFull = /\bfull body\b/i.test(dist) && !isWide;
  const noMalePartner = count === "solo" || count === "tentacles";
  if (/\bfrom above\b/i.test(ang)) {
    if (isUpper) {
      shot.angleTag = "from above, high angle, looking down";
      shot.distTag = "upper body, close-up";
      shot.shotAddUc = ["from below", "low angle", "full body", "wide shot"];
    } else if (isFull) {
      shot.angleTag = crowd ? "from above, high angle, wide-angle" : "from above, high angle, bird's-eye view, foreshortening";
      if (noMalePartner) shot.keepFullDist = true;
      shot.shotAddUc = ["from below", "low angle", "eye-level"];
    } else if (isWide) {
      shot.angleTag = "from above, high angle, wide-angle";
      shot.shotAddUc = ["from below", "low angle"];
    } else {
      shot.angleTag = crowd ? "from above, high angle" : "from above, high angle, foreshortening";
      shot.shotAddUc = ["from below", "low angle", "eye-level"];
    }
  } else if (/\bfrom below\b/i.test(ang)) {
    shot.angleTag = /\blooking up\b/i.test(ang)
      ? "from below, low angle, looking up, foreshortening, dramatic perspective"
      : "from below, low angle, foreshortening, dramatic perspective";
    shot.shotAddUc = ["from above", "high angle", "bird's-eye view"];
  } else if (/\bfrom behind\b/i.test(ang)) {
    if (shot.isLookback) {
      shot.angleTag = "from behind, over-the-shoulder, foreshortening";
      shot.shotAddUc = ["from front", "from side"];
    } else if (/\bhigh angle\b/i.test(ang)) {
      shot.angleTag = "from behind, high angle, foreshortening";
      shot.shotAddUc = ["from front", "from side", "from below"];
    } else {
      shot.angleTag = "from behind, foreshortening";
      shot.shotAddUc = ["from front", "from side"];
    }
  } else if (/\bfrom side\b/i.test(ang)) {
    if (isUpper) {
      shot.angleTag = "from side, profile, intimate framing";
      shot.distTag = "upper body, close-up";
      shot.shotAddUc = ["from front", "from behind", "full body", "wide shot"];
    } else if (isFull) {
      shot.angleTag = crowd ? "from side, side view" : "from side, side view, profile";
      if (noMalePartner) shot.keepFullDist = true;
      shot.shotAddUc = ["from front", "from behind"];
    } else {
      shot.angleTag = crowd ? "from side, side view" : "from side, profile, dynamic perspective";
      shot.shotAddUc = ["from front", "from behind"];
    }
  } else {
    if (isUpper) {
      shot.angleTag = /\blooking at viewer\b/i.test(ang)
        ? "from front, eye-level, close-up, looking at viewer"
        : "from front, eye-level, close-up, intimate framing";
      shot.distTag = "upper body, close-up";
      shot.shotAddUc = ["from behind", "from side", "full body", "wide shot"];
    } else if (isFull) {
      shot.angleTag = crowd ? "from front, straight-on" : "from front, straight-on, dramatic perspective";
      if (noMalePartner) shot.keepFullDist = true;
      shot.shotAddUc = ["from behind", "from side"];
    } else {
      shot.angleTag = crowd ? "from front, straight-on" : "from front, eye-level, straight-on";
      shot.shotAddUc = ["from behind", "from side"];
    }
  }
  return shot;
}

const MULTI_TRUE_WIDE_SHOT = S("multi-true-wide", "와이드 전체 풀샷", "from above", "wide shot, full body", {
  maxHands: { b1: 1, b2: 1 },
  touches: { b1: TP.CROTCH_STD, b2: TP.ORAL_HEAD }
});
const MULTI_STAND_REAR_SHOT = S("multi-stand-rear", "후방 대각선 입위", "from behind", "cowboy shot", {
  hideChest: true,
  maxHands: { b1: 2, b2: 1 },
  touches: { b1: TP.REAR_STD, b2: TP.ORAL_HEAD }
});
const POSE_SHOT_COMPOSITION_V390 = {
  // === 1:1 pose-native shot composition fixes ===
  "1v1-desk": {
    patch: { "cow-breast-close": { angleTag: "from above", label: "상단 가슴 초근접" } },
    add: [
      S("desk-high-upper", "상단 내려다봄 상체", "from above", "upper body", { hideHip: true, touches: TP.MISS_UPPER })
    ]
  },
  "1v1-lotus": {
    remove: ["cow-low-lookup", "cow-pov-below", "cow-breast-close"],
    add: [
      S("lotus-high-embrace", "상단 밀착 부감", "from above", "cowboy shot", { touches: TP.COW_STD }),
      S("lotus-face-close", "얼굴·포옹 초근접", "from side", CROP.FACE, { isCrop: true, hideHip: true, touches: TP.FACE_INT })
    ]
  },
  "1v1-sitting-lap": {
    remove: ["cow-low-lookup", "cow-pov-below", "cow-breast-close"],
    add: [
      S("lap-upper-hug", "정면 밀착 포옹", "from front", "upper body", { hideHip: true, touches: TP.MISS_UPPER }),
      S("lap-high-cowboy", "상단 내려다봄 반신", "from above", "cowboy shot", { touches: TP.COW_STD }),
      S("lap-face-close", "얼굴·표정 초근접", "from front", CROP.FACE, { isCrop: true, hideHip: true, touches: TP.FACE_INT })
    ]
  },
  "1v1-69": {
    remove: ["cunni-pov-crotch"],
    add: [
      S("sixtynine-side-full", "측면 69 전신", "from side", "full body", { touches: TP.CUNNI_HAND }),
      S("sixtynine-face-close", "구강·표정 초근접", "from side", CROP.FACE, { isCrop: true, hideHip: true, touches: TP.FACE_INT })
    ]
  },
  "1v1-fingering": {
    remove: ["cunni-pov-crotch"],
    add: [
      S("finger-front-cowboy", "정면 마주앉음 반신", "from front", "cowboy shot", { touches: TP.CUNNI_HAND }),
      S("finger-upper-intimate", "상체·표정 밀착", "from front", "upper body", { hideHip: true, touches: TP.MISS_UPPER }),
      S("finger-face-close", "얼굴·표정 초근접", "from above", CROP.FACE, { isCrop: true, hideHip: true, touches: TP.FACE_INT })
    ]
  },
  "1v1-glass-press": {
    add: [
      S("glass-rear-lookback", "후방 뒤돌아보기", "from behind", "cowboy shot", { isLookback: true, hideChest: true, touches: TP.REAR_STD }),
      S("glass-face-close", "유리 밀착 표정 초근접", "from front", CROP.FACE, { isCrop: true, hideHip: true, girlPatchAdd: "through glass, cheek pressed against glass, condensation", touches: TP.FACE_INT })
    ]
  },
  "1v1-mirror-standing": {
    add: [
      S("mirror-front-upper", "거울 속 표정 밀착", "from front", "upper body", { hideHip: true, girlPatchAdd: "mirror reflection focus, hands pressed on mirror", touches: TP.REAR_FRONT }),
      S("mirror-rear-lookback", "후방 거울 뒤돌아봄", "from behind", "cowboy shot", { isLookback: true, hideChest: true, touches: TP.REAR_STD }),
      S("mirror-ass-close", "후방 결합부 초근접", "from behind", CROP.ASS, { isCrop: true, hideFace: true, hideChest: true, touches: TP.REAR_CROP })
    ]
  },
  "1v1-handjob": {
    add: [
      S("handjob-face-close", "얼굴·시선 초근접", "from above", CROP.FACE, { isCrop: true, hideHip: true, maxHands: 1, touches: TP.ORAL_HEAD }),
      S("handjob-crotch-close", "손·애무 초근접", "from above", "1.4::close-up, extreme close-up, penis focus, handjob, head out of frame, face out of frame::, cropped, cropped torso, depth of field, blurry background", { isCrop: true, hideFace: true, hideChest: true, maxHands: 0, touches: [] })
    ]
  },
  "1v1-wall": {
    add: [
      S("wall-low-cowboy", "하단 올려다봄 압박", "from below", "cowboy shot", { touches: TP.WALL_1H })
    ]
  },
  "1v1-standing-front": {
    add: [
      S("standfront-low-cowboy", "하단 올려다봄 입위", "from below", "cowboy shot", { touches: TP.WALL_1H })
    ]
  },

  // === tentacles pose-native shot composition fixes ===
  "tentacle-suspend": {
    add: [
      S("tent-susp-crotch-close", "공중 결합부 초근접", "from below", CROP.CROTCH, { isCrop: true, hideFace: true, hideChest: true, maxHands: 0, touches: [] })
    ]
  },
  "tentacle-wrap": {
    remove: ["solo-wall-crotch-close"],
    add: [
      S("tent-wrap-breast-close", "가슴 휘감기 초근접", "from front", CROP.BREAST, { isCrop: true, hideFace: true, hideHip: true, maxHands: 0, touches: [] }),
      S("tent-wrap-face-close", "얼굴 포박 초근접", "from above", CROP.FACE, { isCrop: true, hideHip: true, maxHands: 0, touches: [] })
    ]
  },
  "tentacle-dp": {
    add: [
      S("tent-dp-face-close", "구강·표정 초근접", "from above", CROP.FACE, { isCrop: true, hideHip: true, maxHands: 0, touches: [] })
    ]
  },
  "tentacle-wall": {
    add: [
      S("tent-wall-face-close", "벽 압착 얼굴 초근접", "from front", CROP.FACE, { isCrop: true, hideHip: true, maxHands: 0, touches: [] })
    ]
  },

  // === 1:2 pose-native shot composition fixes ===
  "1v2-dp-cowgirl": {
    patch: { "dp-high-full": { keepFullDist: true } }
  },
  "1v2-kiss-vaginal": {
    add: [
      S("kissvag-crotch-close", "하체 결합부 초근접", "from above", CROP.CROTCH, { isCrop: true, hideFace: true, hideChest: true, maxHands: { b1: 2, b2: 0 }, touches: { b1: TP.CROTCH_STD, b2: [] } })
    ]
  },
  "1v2-cunnilingus-oral": {
    add: [
      S("cunnioral-crotch-close", "하체 커닐 초근접", "from above", CROP.CROTCH, { isCrop: true, hideFace: true, hideChest: true, maxHands: { b1: 2, b2: 0 }, touches: { b1: TP.CROTCH_STD, b2: [] } })
    ]
  },
  "1v2-paizuri-oral": {
    add: [
      S("paizoral-breast-close", "가슴·파이즈리 초근접", "from above", CROP.BREAST, { isCrop: true, hideFace: true, hideHip: true, maxHands: { b1: 1, b2: 1 }, touches: { b1: TP.BREAST_ONLY, b2: [] } })
    ]
  },
  "1v2-standing-spitroast": {
    add: [
      S("standspit-rear-diag", "후방 대각선", "from behind", "cowboy shot", { hideChest: true, maxHands: { b1: 2, b2: 1 }, touches: { b1: TP.REAR_STD, b2: TP.ORAL_HEAD } }),
      S("standspit-crotch-close", "결합부 초근접", "from behind", CROP.CROTCH, { isCrop: true, hideFace: true, hideChest: true, maxHands: { b1: 2, b2: 0 }, touches: { b1: TP.REAR_CROP, b2: [] } })
    ]
  },
  "1v2-doggy": {
    add: [
      S("doggy2-rear-lookback", "후방 뒤돌아보기", "from behind", "cowboy shot", { isLookback: true, hideChest: true, maxHands: { b1: 2, b2: 1 }, touches: { b1: TP.REAR_STD, b2: TP.ORAL_HEAD } }),
      S("doggy2-ass-close", "엉덩이·결합부 초근접", "from behind", CROP.ASS, { isCrop: true, hideFace: true, hideChest: true, maxHands: { b1: 2, b2: 0 }, touches: { b1: TP.REAR_CROP, b2: [] } })
    ]
  },

  // === 1:3 ~ 1:5 label accuracy & standing-bent rear shot ===
  "multi-prone-oral-hands": {
    relabel: { "multi-press-high": "상단 전신 엎드림", "multi-press-side": "측면 전신 엎드림" }
  },
  "multi-missionary-oral-hands": {
    relabel: { "multi-press-high": "상단 전신 눕기", "multi-press-side": "측면 전신 눕기" }
  },
  "1v4-missionary-double-hand": {
    relabel: { "multi-press-high": "상단 전신 눕기", "multi-press-side": "측면 전신 눕기" }
  },
  "1v5-bed-all-hands": {
    relabel: { "multi-press-high": "상단 전신 눕기", "multi-press-side": "측면 전신 눕기" }
  },
  "1v4-allfours-double-hand": {
    relabel: { "multi-dp-cowboy": "네발 반신 DP", "multi-dp-side": "네발 측면 전신 DP" }
  },
  "1v5-allfours-full": {
    relabel: { "multi-dp-cowboy": "네발 반신 DP", "multi-dp-side": "네발 측면 전신 DP" }
  },
  "1v5-filming-mix": {
    relabel: { "multi-dp-cowboy": "촬영 반신 DP", "multi-dp-side": "촬영 측면 전신" }
  },
  "multi-standing-bent-oral": { add: [MULTI_STAND_REAR_SHOT] },
  "1v4-standing-quad": { add: [MULTI_STAND_REAR_SHOT] },
  "1v5-standing-bent-full": { add: [MULTI_STAND_REAR_SHOT] }
};

function getDirectionPlanV391(poseObj, count) {
  const id = poseObj.id;
  const isAfter = /after/i.test(id);
  const crowd = ["1:3", "1:4", "1:5"].includes(count);
  const is1v2 = count === "1:2";
  const isRearPose = /(?:doggy|anal|prone|rev-cowgirl|allfours|bent-over|standing-sex|spitroast|spit|plug|beads|mirror-standing|glass-press|spoon)/i.test(id);
  const isFrontStraddle = ["1v1-cowgirl", "1v1-sitting-lap", "1v1-lotus", "1v2-cowgirl-oral"].includes(id);
  const isOralKneel = ["1v1-fellatio", "1v1-irrumatio", "1v1-paizuri", "1v1-handjob", "1v2-double-oral", "1v2-paizuri-oral", "multi-bukkake", "solo-kneel-present", "solo-after-oral", "1v1-after-oral", "1v2-after-oral"].includes(id);

  if (isAfter) {
    if (isOralKneel) return { cow: ["front", "side", "above"], upper: ["above", "front", "side"] };
    if (isRearPose) return { cow: ["behind", "lookback", "side", "above"], full: ["side", "above", "behind"], upper: ["side", "above"] };
    if (crowd) return { cow: ["side", "front", "above"], full: ["side", "above", "front"], wide: ["above", "front"] };
    return { cow: ["front", "side", "above"], full: ["side", "above", "front"], upper: ["above", "front", "side"] };
  }
  if (count === "solo") {
    if (id === "solo-kneel-present") return { cow: ["front", "side", "above", "below"], upper: ["above", "front", "side", "below"] };
    if (["solo-allfours", "solo-plug", "solo-beads"].includes(id)) {
      return { cow: ["behind", "lookback", "side", "above", "below"], full: ["side", "behind", "above"], upper: ["lookback", "side"] };
    }
    if (["solo-sit", "solo-squat"].includes(id)) {
      return { cow: ["front", "side", "above", "below"], full: ["front", "side", "above", "below"], upper: ["front", "above"] };
    }
    if (id === "solo-wall") {
      return { cow: ["front", "side", "above", "below"], full: ["front", "side", "below"], upper: ["front", "side"] };
    }
    return { cow: ["front", "side", "above", "below"], full: ["above", "side", "below"], upper: ["above", "front", "side"] };
  }
  if (count === "tentacles") {
    if (id === "tentacle-suspend") return { cow: ["front", "side", "above", "below"], full: ["above", "front", "side", "below"] };
    if (id === "tentacle-wrap" || id === "tentacle-wall") return { cow: ["front", "side", "above", "below"], full: ["front", "side", "above", "below"], upper: ["front", "side"] };
    if (id === "tentacle-dp") return { cow: ["front", "side", "above", "below"], full: ["above", "front", "side", "below"] };
    return { cow: ["front", "side", "above", "below"], full: ["above", "side", "below"] };
  }
  if (crowd) {
    return {
      cow: isRearPose ? ["side", "front", "above", "below", "behind"] : ["side", "front", "above", "below"],
      full: ["side", "above", "front"],
      wide: ["above", "front"]
    };
  }
  if (is1v2) {
    if (isOralKneel) return { cow: ["front", "side", "above", "below"], upper: ["above", "front", "side"] };
    if (isRearPose) return { cow: ["side", "front", "above", "below", "behind"], full: ["side", "above", "front"] };
    return { cow: ["side", "front", "above", "below"], full: ["side", "above", "front"] };
  }
  // === 1:1 active poses ===
  if (id === "1v1-cowgirl") return { cow: ["front", "side", "above", "below", "lookback"], full: ["front", "side", "above", "below"], upper: ["front", "side", "above"] };
  if (id === "1v1-rev-cowgirl") return { cow: ["behind", "lookback", "side", "above", "below"], full: ["behind", "side", "above", "below"], upper: ["lookback", "side"] };
  if (id === "1v1-missionary") return { cow: ["front", "side", "above", "below"], full: ["above", "side", "below"], upper: ["front", "above", "side"] };
  if (id === "1v1-mating-press") return { cow: ["above", "side", "below"], full: ["above", "side", "below"], upper: ["above", "side"] };
  if (["1v1-doggy", "1v1-anal", "1v1-standing-sex", "1v1-bent-over"].includes(id)) {
    return { cow: ["lookback", "side", "above", "below"], full: ["side", "above", "behind", "below"], upper: ["lookback", "side"] };
  }
  if (id === "1v1-prone") return { cow: ["lookback", "side", "above"], full: ["side", "above", "behind"], upper: ["side", "above"] };
  if (id === "1v1-spooning") return { cow: ["behind", "lookback", "side", "above"], full: ["side", "above", "below"], upper: ["side", "above"] };
  if (isFrontStraddle) return { cow: ["front", "side", "above", "lookback"], full: ["front", "side", "above"], upper: ["front", "side", "above"] };
  if (id === "1v1-desk") return { cow: ["front", "side", "above", "below"], full: ["front", "side", "above"], upper: ["front", "side", "above"] };
  if (id === "1v1-glass-press") return { cow: ["front", "side", "above", "below", "lookback"], full: ["front", "side", "below"], upper: ["front", "side", "lookback"] };
  if (id === "1v1-mirror-standing") return { cow: ["front", "side", "below", "lookback"], full: ["front", "side", "above"], upper: ["front", "side"] };
  if (["1v1-wall", "1v1-standing-front", "1v1-suspend"].includes(id)) {
    return { cow: ["front", "side", "above", "below"], full: ["front", "side", "below"], upper: ["front", "side", "above"] };
  }
  if (isOralKneel) return { cow: ["front", "side", "above", "below"], upper: ["above", "front", "side"] };
  if (id === "1v1-69") return { cow: ["side", "above", "below"], full: ["side", "above"] };
  if (id === "1v1-footjob") return { cow: ["front", "side", "below"], full: ["front", "side", "above", "below"] };
  if (id === "1v1-cunnilingus") return { cow: ["front", "side", "above", "below"], full: ["above", "side"] };
  if (id === "1v1-fingering") return { cow: ["front", "side", "above", "below"], full: ["above", "side"], upper: ["front", "above"] };
  return { cow: ["front", "side", "above"], full: ["side", "above"] };
}

function buildExpandedShotV391(poseObj, count, cfg, distKey, angKey) {
  const multi = ["1:2", "1:3", "1:4", "1:5"].includes(count);
  const noHands = count === "solo" || count === "tentacles";
  const distSpecs = {
    cow: { distTag: "cowboy shot", ko: "반신", hideHip: false, keepFullDist: false },
    full: { distTag: "full body", ko: "전신", hideHip: false, keepFullDist: true },
    upper: { distTag: "upper body", ko: "상체 밀착", hideHip: true, keepFullDist: false },
    wide: { distTag: "wide shot, full body", ko: "와이드 풀샷", hideHip: false, keepFullDist: false }
  };
  const angSpecs = {
    front: { angleTag: "from front", ko: "정면", hideFace: false, hideChest: false, isLookback: false },
    side: { angleTag: "from side", ko: "측면", hideFace: false, hideChest: false, isLookback: false },
    above: { angleTag: "from above", ko: "상단", hideFace: false, hideChest: false, isLookback: false },
    below: { angleTag: "from below", ko: "하단", hideFace: false, hideChest: false, isLookback: false },
    behind: { angleTag: "from behind", ko: "후방", hideFace: true, hideChest: true, isLookback: false },
    lookback: { angleTag: "from behind", ko: "후방 뒤돌아보기", hideFace: false, hideChest: true, isLookback: true }
  };
  const d = distSpecs[distKey], a = angSpecs[angKey];
  const suffix = distKey === "full" && angKey === "side" ? "-side-full" : "-" + distKey + "-" + angKey;
  const shotId = "v391-" + poseObj.id + suffix;
  const label = a.ko + " " + d.ko;
  const isRear = angKey === "behind" || angKey === "lookback";
  let girlPatchAdd = "";
  if (poseObj.id === "1v1-glass-press" && angKey === "front") {
    girlPatchAdd = "through glass, breasts flattened against glass, hands pressed on glass";
  } else if (poseObj.id === "1v1-mirror-standing" && angKey === "front") {
    girlPatchAdd = "mirror reflection focus, hands pressed on mirror";
  } else if (angKey === "below" && ["1v1-missionary", "1v1-standing-sex", "1v1-bent-over"].includes(poseObj.id)) {
    girlPatchAdd = "between legs perspective";
  }
  const touches1v1 = d.hideHip ? (isRear ? TP.REAR_FRONT : TP.MISS_UPPER)
    : isRear ? TP.REAR_STD
    : cfg.insertType === null && poseObj.hasOral ? TP.ORAL_HEAD
    : TP.COW_STD;
  const touchesMulti = {
    b1: isRear ? TP.REAR_STD : (d.hideHip ? TP.MISS_UPPER : TP.CROTCH_STD),
    b2: d.hideHip ? TP.ORAL_HEAD : TP.ORAL_HEAD
  };
  const maxHands = noHands ? 0 : (multi ? { b1: 2, b2: 1 } : 2);
  const raw = S(shotId, label, a.angleTag, d.distTag, {
    hideFace: a.hideFace,
    hideChest: a.hideChest,
    hideHip: d.hideHip,
    isLookback: a.isLookback,
    girlPatchAdd,
    maxHands,
    touches: noHands ? [] : (multi ? touchesMulti : touches1v1)
  });
  const cap = cfg.maxHands ?? raw.maxHands;
  const shot = {
    ...raw,
    maxHands: typeof cap === "number" ? cap : { ...cap },
    hideChest: raw.hideChest || !!cfg.forceHideChest,
    showFeet: distKey === "full" && Boolean(cfg.showFeet),
    keepFullDist: d.keepFullDist
  };
  applyShotRetuneV390(shot, poseObj, count);
  if (d.keepFullDist) shot.keepFullDist = true;
  if (count === "solo" || count === "tentacles" || (cap === 0 && !cfg.allowMouthOnly)) {
    shot.maxHands = 0;
    shot.allowedTouches = [];
  } else if (cap === 0 && cfg.allowMouthOnly) {
    const mouthOnly = pool => patchPool(pool, cfg, shot).filter(key => {
      const { hands, mouth } = TOUGH_ACTION_LIB[key].cost;
      return hands === 0 && mouth > 0;
    });
    shot.allowedTouches = Array.isArray(raw.allowedTouches) ? mouthOnly(raw.allowedTouches)
      : { b1: mouthOnly(raw.allowedTouches.b1), b2: mouthOnly(raw.allowedTouches.b2) };
  } else if (Array.isArray(raw.allowedTouches)) {
    shot.allowedTouches = patchPool(raw.allowedTouches, cfg, shot);
  } else {
    shot.allowedTouches = { b1: patchPool(raw.allowedTouches.b1, cfg, shot), b2: patchPool(raw.allowedTouches.b2, cfg, shot) };
  }
  return shot;
}

function expandPoseDirectionsV391(shots, poseObj, count, cfg) {
  if (!poseObj || ARCHIVED_POSE_IDS.has(poseObj.id)) return shots;
  const plan = getDirectionPlanV391(poseObj, count);
  if (!plan) return shots;
  const distBucketOf = shot => {
    if (shot.isCrop) return "crop";
    if (/\bwide shot\b/i.test(shot.distTag)) return "wide";
    if (/\bfull body\b/i.test(shot.distTag)) return "full";
    if (/\bupper body\b/i.test(shot.distTag)) return "upper";
    if (/\b(?:cowboy shot|medium shot|medium close-up)\b/i.test(shot.distTag)) return "cow";
    return "other";
  };
  const angBucketOf = shot => {
    const a = String(shot.angleTag || "").toLowerCase();
    if (/\bpov\b/.test(a)) return "pov";
    if (/\bfrom behind\b/.test(a)) return shot.isLookback ? "lookback" : "behind";
    if (/\bfrom side\b/.test(a)) return "side";
    if (/\bfrom above\b/.test(a)) return "above";
    if (/\bfrom below\b/.test(a)) return "below";
    return "front";
  };
  const existing = new Set(shots.map(s => distBucketOf(s) + ":" + angBucketOf(s)));
  const existingIds = new Set(shots.map(s => s.shotId));
  const out = shots.slice();
  for (const distKey of ["cow", "full", "upper", "wide"]) {
    for (const angKey of plan[distKey] || []) {
      const cell = distKey + ":" + angKey;
      if (existing.has(cell)) continue;
      const added = buildExpandedShotV391(poseObj, count, cfg, distKey, angKey);
      if (existingIds.has(added.shotId)) continue;
      existing.add(cell);
      existingIds.add(added.shotId);
      out.push(added);
    }
  }
  return out;
}

function getShotsForPose(poseObj, count) {
  if (!poseObj) throw new Error("Missing pose");
  const customShots = readFirstClassCustomShots();
  if (poseObj.customPose) {
    const multiCustom = ["1:2","1:3","1:4","1:5"].includes(count);
    const tplKey = count === "solo" ? "T_SOLO_UPPER" : (multiCustom ? "T_MULTI_WIDE" : "T_MISSIONARY");
    const fallbackTpl = (SHOT_TEMPLATES[tplKey] || Object.values(SHOT_TEMPLATES)[0] || [])
      .filter(raw => !(multiCustom && /\bpov\b/i.test(raw.angleTag)));
    const baseCards = fallbackTpl.slice(0, 6).map(raw => ({
      ...raw,
      shotId: raw.shotId,
      boy1PoseOverride: "",
      boy2PoseOverride: "",
      posePatch: "",
      maxHands: count === "solo" ? 0 : (typeof raw.maxHands === "number" ? raw.maxHands : { ...raw.maxHands }),
      allowedTouches: count === "solo" ? [] : (Array.isArray(raw.allowedTouches) ? raw.allowedTouches.slice() : { b1: [...(raw.allowedTouches?.b1 || [])], b2: [...(raw.allowedTouches?.b2 || [])] }),
      cameraCard: false
    }));
    return [...baseCards, ...customShots];
  }
  const cfg = POSE_SHOT_CONFIG[poseObj.id];
  if (!cfg || !SHOT_TEMPLATES[cfg.tpl]) throw new Error("Missing shot configuration for " + poseObj.id);
  const extra = (cfg.extraShots || []).map(id => {
    if (!Object.hasOwn(EXTRA_SHOT_DEFS, id)) throw new Error("Unknown extra shot: " + id);
    return EXTRA_SHOT_DEFS[id];
  });
  const comp = Object.hasOwn(POSE_SHOT_COMPOSITION_V390, poseObj.id) ? POSE_SHOT_COMPOSITION_V390[poseObj.id] : null;
  const multi = ["1:2","1:3","1:4","1:5"].includes(count);
  const crowdActive = ["1:3","1:4","1:5"].includes(count) && !/after/i.test(poseObj.id);
  const baseList = SHOT_TEMPLATES[cfg.tpl].concat(extra, comp?.add || []);
  if (crowdActive && !baseList.some(s => /\bwide shot\b/i.test(s.distTag))) {
    baseList.push(MULTI_TRUE_WIDE_SHOT);
  }
  const removeSet = new Set([...(cfg.removeShots || []), ...(comp?.remove || [])]);
  const mapped = baseList
    .filter(shot => !removeSet.has(shot.shotId) && !(multi && /\bpov\b/i.test(shot.angleTag)))
    .map(raw => {
      const cap = cfg.maxHands ?? raw.maxHands;
      const patch = comp?.patch?.[raw.shotId];
      const shot = { ...raw, ...(patch || {}),
        label: comp?.relabel?.[raw.shotId] || patch?.label || POSE_SHOT_LABEL_OVERRIDES[poseObj.id]?.[raw.shotId] || (count === "1:5" && SHOT_LABELS_1V5[raw.shotId]) || raw.label,
        maxHands: typeof cap === "number" ? cap : {...cap},
        hideChest: (patch?.hideChest ?? raw.hideChest) || !!cfg.forceHideChest,
        showFeet: cfg.showFeetOn ? cfg.showFeetOn.includes(raw.shotId) : (cfg.showFeet ?? raw.showFeet) };
      if(poseObj.id==="1v1-mirror-standing"&&raw.shotId==="doggy-high-angle"){
        shot.angleTag="from front";
      }
      applyShotRetuneV390(shot, poseObj, count);
      if (count === "solo" || (cap === 0 && !cfg.allowMouthOnly)) {
        shot.maxHands = 0;
        shot.allowedTouches = [];
      } else if (cap === 0 && cfg.allowMouthOnly) {
        const mouthOnly=pool=>patchPool(pool,cfg,shot).filter(key=>{
          const {hands,mouth}=TOUGH_ACTION_LIB[key].cost;
          return hands===0&&mouth>0;
        });
        shot.allowedTouches=Array.isArray(raw.allowedTouches)?mouthOnly(raw.allowedTouches):
          {b1:mouthOnly(raw.allowedTouches.b1),b2:mouthOnly(raw.allowedTouches.b2)};
      } else if (Array.isArray(raw.allowedTouches)) {
        shot.allowedTouches = patchPool(raw.allowedTouches, cfg, shot);
      } else {
        shot.allowedTouches = { b1: patchPool(raw.allowedTouches.b1, cfg, shot), b2: patchPool(raw.allowedTouches.b2, cfg, shot) };
      }
      return shot;
    });
  const legacy=expandPoseDirectionsV391(mapped,poseObj,count,cfg);
  return [...buildCameraCardsV312(poseObj,count,cfg,legacy),...customShots,...legacy];
}

function validateShotRegistry() {
  function check(ok, message) { if (!ok) throw new Error("[Shot registry] " + message); }
  function keys(list, source) {
    check(Array.isArray(list), "Invalid key list in " + source);
    for (const key of list) check(Object.hasOwn(TOUGH_ACTION_LIB, key), source + " references " + key);
  }
  function cap(value, source) {
    const valid = n => Number.isInteger(n) && n >= 0 && n <= 2;
    check(valid(value) || (value && valid(value.b1) && valid(value.b2)), "Invalid hand budget: " + source);
  }
  const rawIds = new Set();
  function rawShot(s) {
    check(s.shotId && s.label && typeof s.angleTag === "string" && s.distTag, "Incomplete shot " + s.shotId);
    check(!rawIds.has(s.shotId), "Duplicate shot " + s.shotId);
    rawIds.add(s.shotId);
    cap(s.maxHands, s.shotId);
    if (Array.isArray(s.allowedTouches)) keys(s.allowedTouches, s.shotId);
    else for (const actor of ["b1","b2"]) keys(s.allowedTouches[actor], s.shotId + "/" + actor);
  }
  check(Object.keys(TOUGH_ACTION_LIB).length === 18, "Expected 18 touches");
  for (const [k,s] of Object.entries(TOUGH_ACTION_LIB)) {
    cap(s.cost.hands, k);
    check(typeof s.cost.hands === "number" && [0,1].includes(s.cost.mouth) && typeof s.requiresBare === "boolean" &&
      ["head","chest","hip","leg"].includes(s.zone) && s.ko && s.tag && (!s.requiresBare || s.bareZone === s.zone), "Invalid touch " + k);
  }
  check(Object.keys(SHOT_TEMPLATES).length === 43, "Expected 43 templates");
  check(Object.keys(EXTRA_SHOT_DEFS).length === 2, "Expected 2 extra shots");
  for (const [name,list] of Object.entries(SHOT_TEMPLATES)) {
    check(Array.isArray(list) && list.length >= 2, "Invalid template " + name);
    list.forEach(rawShot);
  }
  for (const [id,s] of Object.entries(EXTRA_SHOT_DEFS)) {
    check(id === s.shotId, "Extra shot ID mismatch: " + id);
    rawShot(s);
  }
  for (const [name,list] of Object.entries(TP)) keys(list,name);
  const poses = new Set(), usedTemplates = new Set(), usedExtras = new Set();
  for (const [index,table] of [POSE_BY_COUNT,POSE_AFTER_BY_COUNT].entries()) {
    check(Object.values(table).flat().length === [135,27][index], "Pose table size " + index);
    const sizes=index===0?{"tentacles":10,"solo":13,"1:1":67,"1:2":18,"1:3":8,"1:4":10,"1:5":9}:
      {"solo":5,"1:1":12,"1:2":5,"multi":3,"1:5":2};
    check(Object.entries(sizes).every(([key,size])=>table[key]?.length===size),"Pose group sizes "+index);
    if(index===0){
      const activeSizes={"tentacles":10,"solo":12,"1:1":60,"1:2":17,"1:3":8,"1:4":8,"1:5":8};
      check(Object.entries(activeSizes).every(([key,size])=>
        table[key].filter(pose=>!ARCHIVED_POSE_IDS.has(pose.id)).length===size),"Active pose group sizes");
    }
    for (const [group,list] of Object.entries(table)) for (const p of list) {
      check(!poses.has(p.id), "Duplicate pose " + p.id);
      if(group==="1:3"||group==="1:4"||group==="1:5"){
        check(Array.isArray(p.roles)&&p.roles.length===Number(group.slice(2))&&
          p.roles.every(role=>Object.hasOwn(ROLE_TAG_MAP,role)), "Invalid "+group+" roles "+p.id);
      }
      if(group==="1:5"){
        const cells=POSE_1V5_COORDS[p.id];
        check(Array.isArray(cells)&&cells.length===6&&new Set(cells).size===6&&cells.every(cell=>/^[A-E][1-5]$/.test(cell)),
          "Invalid 1:5 positions "+p.id);
      }
      poses.add(p.id);
      const cfg = POSE_SHOT_CONFIG[p.id];
      check(cfg && Object.hasOwn(SHOT_TEMPLATES,cfg.tpl), "Missing template for " + p.id);
      usedTemplates.add(cfg.tpl);
      check([null,"vaginal","anal","dp","toy-vaginal","toy-anal"].includes(cfg.insertType), "Invalid insertType for " + p.id);
      keys(cfg.extraTouches || [], p.id); keys(cfg.banTouches || [], p.id);
      if (cfg.maxHands !== undefined) cap(cfg.maxHands,p.id);
      const ids = new Set(SHOT_TEMPLATES[cfg.tpl].map(s => s.shotId));
      for (const id of cfg.extraShots || []) {
        check(Object.hasOwn(EXTRA_SHOT_DEFS,id) && !ids.has(id), "Invalid extra shot " + p.id + "/" + id);
        ids.add(id); usedExtras.add(id);
      }
      for (const id of cfg.removeShots || []) check(ids.delete(id), "Dead removeShots ID " + p.id + "/" + id);
      for (const id of cfg.showFeetOn || []) check(ids.has(id), "Dead showFeetOn ID " + p.id + "/" + id);
      for(const id of Object.keys(POSE_SHOT_LABEL_OVERRIDES[p.id]||{}))check(ids.has(id),"Dead shot label ID "+p.id+"/"+id);
      if(cfg.allowMouthOnly)check(cfg.maxHands===0,"Mouth-only shot requires zero hand budget: "+p.id);
      for (const count of group==="multi"||LEGACY_SHARED_MULTI_IDS.has(p.id) ? ["1:3","1:4"] : [group]) {
        const shots = getShotsForPose(p,count);
        check(shots.length >= 2 && new Set(shots.map(s=>s.shotId)).size === shots.length, "Invalid final shot list " + p.id);
        for (const shot of shots) {
          const pools = resolveShotTouchPools(shot,p,count);
          const all = [...pools.b1,...pools.b2];
          keys(all, p.id + "/" + shot.shotId);
          check(!(["vaginal","dp"].includes(cfg.insertType) && all.includes("fingering")), "Forbidden touch " + p.id);
        }
      }
    }
  }
  check(poses.size === 162 && Object.keys(POSE_SHOT_CONFIG).length === 162 && usedTemplates.size === 43 && usedExtras.size === 2, "Incomplete pose coverage");
  for (const [name,recipes] of Object.entries(ROLL_RECIPES)) for (const r of recipes) keys(r.touch,name);
  return true;
}

let touchAssignments = { b1: [], b2: [] };
let autoRollTouch = false;
let isRestoringState = false;
let currentShots = [];
let closeupScope = "full_tight";
let shotVariation = "";
let insertState = "inserted";
const SHOT_VARIATION_MAP = {
  "1v1-missionary": {
    "miss-overhead": [
      {
        id: "overhead_lookup",
        label: "수직 시선 올림",
        keepFullDist: true,
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot, foreshortening",
          distTag: "full body",
          girlPatchAdd: "looking straight up, looking at viewer, clutching sheets"
        },
        ucAdd: ["from side", "from below", "eye-level", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "between_legs_low",
        label: "다리 사이 극로우",
        patch: {
          angleTag: "from below, low angle, worm's-eye view, between legs, dramatic foreshortening",
          distTag: "cowboy shot, spread legs",
          girlPatchAdd: "knees raised high, heels lifted"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view", "from side"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      },
      {
        id: "chest_face_close",
        label: "상체·표정 초밀착",
        patch: {
          angleTag: "from above, high angle, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "looking up, arms wrapped around shoulders"
        },
        ucAdd: ["full body", "wide shot", "from below", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체·표정 집중 변주라 하체 체액·접촉이 자동 보류돼요."
      }
    ],
    "miss-side-full": [
      {
        id: "feet_low_persp",
        label: "발끝 로우 원근",
        keepFullDist: true,
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "full body",
          showFeet: true,
          girlPatchAdd: "feet towards viewer, curled toes, arched back"
        },
        ucAdd: ["from above", "high angle", "upper body"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-doggy": {
    "doggy-rear-classic": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 뒤돌아봄",
        patch: {
          angleTag: "from behind, over-the-shoulder, foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer, deeply arched back"
        },
        ucAdd: ["from front", "from side", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv", "ots"]
      },
      {
        id: "low_arch",
        label: "바닥 극로우 아치",
        patch: {
          angleTag: "from behind, from below, worm's-eye view, dramatic foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "deeply arched back, hips raised high, looking back"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "top_down_arch",
        label: "수직 천장 부감",
        keepFullDist: true,
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot",
          distTag: "full body",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "deeply arched back, spread knees, looking back"
        },
        ucAdd: ["from below", "low angle", "eye-level", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "doggy-rear-lookback": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 표정 클로즈",
        patch: {
          angleTag: "from behind, over-the-shoulder, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer"
        },
        ucAdd: ["full body", "wide shot", "facing away", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room", "ots"],
        notice: "상체·표정 집중 변주라 하체 체액·접촉이 자동 보류돼요."
      },
      {
        id: "low_arch",
        label: "허리 아치 극로우",
        patch: {
          angleTag: "from behind, from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          isLookback: true, girlPatchAdd: "deeply arched back, hips raised high"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-cowgirl": {
    "cow-front-cowboy": [
      {
        id: "low_lookup",
        label: "하단 극로우 올려다봄",
        patch: {
          angleTag: "from below, low angle, worm's-eye view, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "looking down at viewer, leaning forward, towering perspective"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view", "from side"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "lean_in_upper",
        label: "앞으로 숙여 초밀착",
        patch: {
          angleTag: "from front, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "leaning forward closely, breast press, hands on chest"
        },
        ucAdd: ["full body", "wide shot", "from above", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체 밀착 변주라 하체 체액·접촉이 자동 보류돼요."
      },
      {
        id: "lean_back_high",
        label: "상단 뒤로 젖힘 아치",
        patch: {
          angleTag: "from above, high angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "leaning back, deeply arched back, head tilted back, hands braced behind"
        },
        ucAdd: ["from below", "low angle", "from behind"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "cow-side-full": [
      {
        id: "side_arch",
        label: "측면 허리 아치 실루엣",
        keepFullDist: true,
        patch: {
          angleTag: "from side, profile, dramatic perspective",
          distTag: "full body",
          girlPatchAdd: "deeply arched back, head thrown back, leaning back"
        },
        ucAdd: ["from front", "from behind", "eye-level"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-rev-cowgirl": {
    "revcow-rear-cowboy": [
      {
        id: "twist_upper",
        label: "측후방 비틀림 (가슴·얼굴)",
        keepFocusTags: true,
        applyMaleCrop: true,
        patch: {
          angleTag: "from behind, from side, 3/4 rear view, dramatic foreshortening",
          distTag: "cowboy shot, ass focus, crotch focus",
          hideFace: false, hideChest: false, hideHip: false, isLookback: true,
          boy1PoseOverride: "on back, beneath female, on bed",
          girlPatchAdd: "torso twist, sideboob, looking back over shoulder, deeply arched back",
          touches: ["holding hips", "grabbing another's ass", "spanking", "thigh grab"]
        },
        ucAdd: ["from front", "full body", "wide shot", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room", "ots"],
        notice: "측후방 비틀림 변주에서는 얼굴·가슴·결합부가 한 화면에 담겨요."
      },
      {
        id: "shoulder_high",
        label: "등·어깨선 하이 부감",
        patch: {
          angleTag: "from behind, from above, high angle, foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "deeply arched back, looking back over shoulder"
        },
        ucAdd: ["from below", "low angle", "worm's-eye view", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "low_rear_persp",
        label: "바닥 극로우 원근",
        patch: {
          angleTag: "from behind, from below, worm's-eye view, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "leaning back, deeply arched back, hips raised"
        },
        ucAdd: ["from above", "high angle", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "revcow-ass-close": [
      {
        id: "twist_upper",
        label: "측후방 비틀림 (가슴·얼굴)",
        mode: "replace_crop",
        keepFocusTags: true,
        applyMaleCrop: true,
        patch: {
          angleTag: "from behind, from side, 3/4 rear view, dramatic foreshortening",
          distTag: "cowboy shot, ass focus, crotch focus",
          isCrop: false, hideFace: false, hideChest: false, hideHip: false, isLookback: true,
          boy1PoseOverride: "on back, beneath female, on bed",
          girlPatchAdd: "torso twist, sideboob, looking back over shoulder",
          touches: ["holding hips", "grabbing another's ass", "spanking", "thigh grab"]
        },
        ucAdd: ["from front", "full body", "wide shot", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room", "ots"],
        notice: "측후방 비틀림 변주에서는 얼굴·가슴·결합부가 한 화면에 담겨요."
      }
    ],
    "revcow-rear-lookback": [
      {
        id: "shoulder_high",
        label: "등·어깨선 하이 부감",
        patch: {
          angleTag: "from behind, from above, high angle, foreshortening",
          distTag: "cowboy shot",
          isLookback: true, girlPatchAdd: "deeply arched back, looking back over shoulder"
        },
        ucAdd: ["from below", "low angle", "worm's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-spooning": {
    "spoon-side-full": [
      {
        id: "feet_low_persp",
        label: "발끝 극로우 원근",
        keepFullDist: true,
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "full body",
          showFeet: true,
          girlPatchAdd: "feet towards viewer, curled toes, top leg lifted high"
        },
        ucAdd: ["from above", "high angle", "upper body"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "top_down_tangle",
        label: "수직 침대 부감",
        keepFullDist: true,
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot",
          distTag: "full body",
          girlPatchAdd: "lying on side, arched back, tangled legs, looking back"
        },
        ucAdd: ["from below", "low angle", "eye-level"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "spoon-upper-intimate": [
      {
        id: "neck_ear_close",
        label: "목덜미·귓가 초밀착",
        patch: {
          angleTag: "from side, profile, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true, girlPatchAdd: "head tilt, neck focus, pressed closely"
        },
        ucAdd: ["full body", "wide shot", "lower body", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      }
    ]
  },
  "1v1-standing-sex": {
    "doggy-rear-classic": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 뒤돌아봄",
        patch: {
          angleTag: "from behind, over-the-shoulder, foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer, deeply arched back"
        },
        ucAdd: ["from front", "sitting", "kneeling", "on bed"],
        blocksCine: ["top_down", "floor_low", "cctv", "ots"]
      },
      {
        id: "between_legs_low",
        label: "다리 사이 극로우",
        patch: {
          angleTag: "from below, low angle, worm's-eye view, between legs, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "standing, bent over deeply, legs braced wide"
        },
        ucAdd: ["from above", "high angle", "sitting", "kneeling", "on bed"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "doggy-ass-close": [
      {
        id: "between_legs_low",
        label: "다리 사이 극로우",
        mode: "replace_crop",
        patch: {
          angleTag: "from below, low angle, between legs, dramatic foreshortening",
          distTag: CROP.CROTCH, isCrop: true, hideFace: true, hideChest: true, hideHip: false
        },
        ucAdd: ["from above", "high angle", "full body", "upper body", "sitting", "kneeling", "on bed"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room", "ots"]
      }
    ],
    "doggy-rear-lookback": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 표정 클로즈",
        patch: {
          angleTag: "from behind, over-the-shoulder, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer"
        },
        ucAdd: ["full body", "wide shot", "sitting", "kneeling", "on bed"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room", "ots"],
        notice: "상체·표정 집중 변주라 하체 체액·접촉이 자동 보류돼요."
      }
    ]
  },
  "1v1-glass-press": {
    "wall-side-full": [
      {
        id: "through_glass_front",
        label: "유리 너머 정면 압착",
        patch: {
          angleTag: "from front, straight-on, close-up",
          distTag: "cowboy shot",
          girlPatchAdd: "through glass, breasts flattened against glass, hands pressed on glass, face against glass, condensation"
        },
        ucAdd: ["from behind", "from side", "back to viewer"],
        blocksCine: ["top_down", "floor_low", "cctv", "ots"]
      },
      {
        id: "glass_low_persp",
        label: "유리벽 극로우 원근",
        keepFullDist: true,
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "full body",
          girlPatchAdd: "breasts pressed against glass, hands high on glass, deeply arched back"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "wall-front-full": [
      {
        id: "through_glass_front",
        label: "유리 너머 정면 밀착",
        patch: {
          angleTag: "from front, straight-on, intimate framing",
          distTag: "cowboy shot",
          girlPatchAdd: "through glass, breasts flattened against glass, hands on glass, face against glass, steam"
        },
        ucAdd: ["from behind", "from side", "back to viewer"],
        blocksCine: ["top_down", "floor_low", "cctv", "ots"]
      }
    ],
    "wall-upper-intimate": [
      {
        id: "through_glass_upper",
        label: "유리 앞면 상체 초밀착",
        patch: {
          angleTag: "from front, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "through glass, breasts flattened against glass, hands on glass, steam"
        },
        ucAdd: ["from behind", "from side", "full body", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room", "ots"]
      }
    ]
  },
  "solo-masturbation": {
    "solo-sup-overhead": [
      {
        id: "overhead_lookup",
        label: "수직 시선 올림",
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot",
          distTag: "cowboy shot",
          girlPatchAdd: "looking straight up, looking at viewer, knees apart"
        },
        ucAdd: ["from side", "from below", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "between_legs_low",
        label: "다리 사이 극로우",
        patch: {
          angleTag: "from below, low angle, worm's-eye view, between legs, dramatic foreshortening",
          distTag: "cowboy shot, spread legs",
          girlPatchAdd: "wide spread legs, arched back"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "solo-sup-crotch-close": [
      {
        id: "between_legs_low",
        label: "다리 사이 극로우",
        mode: "replace_crop",
        patch: {
          angleTag: "from below, low angle, between legs, dramatic foreshortening",
          distTag: CROP.CROTCH, isCrop: true, hideFace: true, hideChest: true
        },
        ucAdd: ["from above", "bird's-eye view", "full body", "upper body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      }
    ]
  },
  "solo-allfours": {
    "solo-rear-behind": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 표정",
        patch: {
          angleTag: "from behind, over-the-shoulder, foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer, deeply arched back"
        },
        ucAdd: ["from front", "from side", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "low_arch",
        label: "바닥 극로우 아치",
        patch: {
          angleTag: "from behind, from below, worm's-eye view, dramatic foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "deeply arched back, hips raised high"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "solo-rear-lookback": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 표정 클로즈",
        patch: {
          angleTag: "from behind, over-the-shoulder, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer"
        },
        ucAdd: ["full body", "wide shot", "facing away", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      },
      {
        id: "low_arch",
        label: "허리 아치 극로우",
        patch: {
          angleTag: "from behind, from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          isLookback: true, girlPatchAdd: "deeply arched back, hips raised high"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "solo-leg-lift": {
    "solo-sup-overhead": [
      {
        id: "overhead_close",
        label: "수직 내려다봄 밀착",
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot",
          distTag: "cowboy shot",
          girlPatchAdd: "looking straight up, looking at viewer, knees pulled to chest"
        },
        ucAdd: ["from side", "from below", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "feet_low_persp",
        label: "발끝 극로우 원근",
        keepFullDist: true,
        patch: {
          angleTag: "from below, low angle, worm's-eye view, dramatic foreshortening",
          distTag: "full body",
          showFeet: true,
          girlPatchAdd: "feet towards viewer, curled toes, legs up high"
        },
        ucAdd: ["from above", "high angle", "upper body"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ],
    "solo-sup-full": [
      {
        id: "feet_low_persp",
        label: "발끝 극로우 원근",
        keepFullDist: true,
        patch: {
          angleTag: "from below, low angle, worm's-eye view, dramatic foreshortening",
          distTag: "full body",
          showFeet: true, girlPatchAdd: "feet towards viewer, curled toes"
        },
        ucAdd: ["from above", "high angle", "upper body"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },

  // === v3.9.0 Flagship Active Pose Expansion (22 poses, all on default shot[0]) ===
  "1v1-mating-press": {
    "press-overhead": [
      {
        id: "top_down_press",
        label: "수직 압착 클로즈",
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "knees pressed to chest, looking straight up, pinned flat"
        },
        ucAdd: ["from below", "from side", "eye-level"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "low_folded_legs",
        label: "접힌 다리 극로우",
        patch: {
          angleTag: "from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "folded legs framed foreground, curled toes, pinned down"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-anal": {
    "doggy-rear-classic": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 뒤돌아봄",
        patch: {
          angleTag: "from behind, over-the-shoulder, foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, deeply arched back"
        },
        ucAdd: ["from front", "from side", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv", "ots"]
      },
      {
        id: "low_arch",
        label: "허리 아치 극로우",
        patch: {
          angleTag: "from behind, from below, worm's-eye view, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "deeply arched back, hips raised high"
        },
        ucAdd: ["from above", "high angle", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-prone": {
    "prone-rear-press": [
      {
        id: "top_down_prone",
        label: "수직 눌러찍기 부감",
        keepFullDist: true,
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot",
          distTag: "full body",
          girlPatchAdd: "pinned flat on stomach, gripping sheets"
        },
        ucAdd: ["from below", "low angle", "from front"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "pillow_side_close",
        label: "베개 고개 돌림 밀착",
        patch: {
          angleTag: "from side, low angle, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideFace: false, hideChest: false, hideHip: true,
          girlPatchAdd: "head turned on pillow, cheek pressed to bed, looking at viewer"
        },
        ucAdd: ["from behind", "full body", "wide shot", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체·표정 집중 변주라 하체 체액·접촉이 자동 보류돼요."
      }
    ]
  },
  "1v1-wall": {
    "wall-side-full": [
      {
        id: "wall_low_lookup",
        label: "하단 올려다봄 압박",
        keepFullDist: true,
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "full body",
          girlPatchAdd: "pinned high against wall, one leg lifted high, arched back"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "wall_front_upper",
        label: "정면 벽 밀착 상체",
        patch: {
          angleTag: "from front, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "back pressed against wall, head tilted back, looking up"
        },
        ucAdd: ["from behind", "full body", "wide shot", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체 밀착 변주라 하체 체액·접촉이 자동 보류돼요."
      }
    ]
  },
  "1v1-desk": {
    "cow-front-cowboy": [
      {
        id: "desk_low_edge",
        label: "책상 끝 극로우 원근",
        patch: {
          angleTag: "from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "leaning back on desk, legs raised high, looking down"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "desk_high_down",
        label: "상단 내려다봄",
        patch: {
          angleTag: "from above, high angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "leaning back on desk, hands gripping desk edge, looking up"
        },
        ucAdd: ["from below", "low angle", "from behind"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-lotus": {
    "cow-front-cowboy": [
      {
        id: "lotus_face_close",
        label: "얼굴·어깨 초밀착 포옹",
        patch: {
          angleTag: "from side, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "arms wrapped tight around neck, cheek pressed close, intimate embrace"
        },
        ucAdd: ["full body", "wide shot", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체 포옹 집중 변주라 하체 체액·접촉이 자동 보류돼요."
      },
      {
        id: "lotus_low_persp",
        label: "하단 올려다봄",
        patch: {
          angleTag: "from below, low angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "arching back in embrace, legs wrapped tight around waist"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-sitting-lap": {
    "cow-front-cowboy": [
      {
        id: "lap_low_lookup",
        label: "하단 올려다봄",
        patch: {
          angleTag: "from below, low angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "leaning forward over partner, looking down"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "lap_upper_press",
        label: "가슴 밀착 상체",
        patch: {
          angleTag: "from front, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "chest pressed close, arms around neck"
        },
        ucAdd: ["full body", "wide shot", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체 밀착 변주라 하체 체액·접촉이 자동 보류돼요."
      }
    ]
  },
  "1v1-standing-front": {
    "wall-side-full": [
      {
        id: "stand_low_persp",
        label: "하단 올려다봄 원근",
        keepFullDist: true,
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "full body",
          girlPatchAdd: "one leg raised high around waist, arching back"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "stand_hug_upper",
        label: "정면 밀착 포옹",
        patch: {
          angleTag: "from front, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "clinging to shoulders, pressed chest to chest"
        },
        ucAdd: ["full body", "wide shot", "lower body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"],
        notice: "상체 포옹 집중 변주라 하체 체액·접촉이 자동 보류돼요."
      }
    ]
  },
  "1v1-bent-over": {
    "doggy-rear-classic": [
      {
        id: "over_shoulder_expr",
        label: "어깨 너머 뒤돌아봄",
        patch: {
          angleTag: "from behind, over-the-shoulder, foreshortening",
          distTag: "cowboy shot",
          hideFace: false, hideChest: true, isLookback: true,
          girlPatchAdd: "looking back over shoulder, looking at viewer"
        },
        ucAdd: ["from front", "from side", "facing away"],
        blocksCine: ["top_down", "floor_low", "cctv", "ots"]
      },
      {
        id: "between_legs_low",
        label: "다리 사이 극로우",
        patch: {
          angleTag: "from below, low angle, between legs, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "bent over deeply, hands on knees, hips raised"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-mirror-standing": {
    "doggy-side-full": [
      {
        id: "mirror_front_expr",
        label: "거울 정면 표정 집중",
        patch: {
          angleTag: "from front, through mirror, close-up",
          distTag: "cowboy shot",
          girlPatchAdd: "mirror reflection focus, hands pressed flat on mirror, looking at reflection"
        },
        ucAdd: ["from behind", "back to viewer"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "mirror_low_diag",
        label: "거울 대각선 로우",
        keepFullDist: true,
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "full body",
          girlPatchAdd: "mirror reflection, deeply arched back, hands on mirror"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-fellatio": {
    "oral-high-upper": [
      {
        id: "oral_steep_down",
        label: "수직 내려다봄 시선",
        patch: {
          angleTag: "from directly above, steep high angle, looking down, foreshortening",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "looking straight up into camera, upturned eyes"
        },
        ucAdd: ["from below", "from side", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      },
      {
        id: "oral_side_close",
        label: "측면 밀착 프로필",
        patch: {
          angleTag: "from side, profile, close-up, intimate framing",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "side profile, cheeks hollowed, hand on shaft"
        },
        ucAdd: ["from front", "from behind", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      }
    ]
  },
  "1v1-irrumatio": {
    "oral-high-upper": [
      {
        id: "irrum_steep_down",
        label: "수직 제압 내려다봄",
        patch: {
          angleTag: "from directly above, steep high angle, foreshortening",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "head pushed down, upturned eyes, saliva dripping"
        },
        ucAdd: ["from below", "from side", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      },
      {
        id: "irrum_side_deep",
        label: "측면 딥스로트 프로필",
        patch: {
          angleTag: "from side, profile, close-up, dramatic perspective",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "side profile, deepthroat, neck arched"
        },
        ucAdd: ["from front", "from behind", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      }
    ]
  },
  "1v1-paizuri": {
    "oral-high-upper": [
      {
        id: "paizuri_steep_down",
        label: "수직 가슴골 내려다봄",
        patch: {
          angleTag: "from directly above, steep high angle, foreshortening",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "breasts squeezed tightly, looking straight up, cleavage focus"
        },
        ucAdd: ["from below", "from side", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      },
      {
        id: "paizuri_low_front",
        label: "정면 낮은 시선",
        patch: {
          angleTag: "from front, low angle, close-up",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "pressing breasts together, looking at viewer"
        },
        ucAdd: ["from above", "from behind", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      }
    ]
  },
  "1v1-cunnilingus": {
    "cunni-side-cowboy": [
      {
        id: "cunni_high_thighs",
        label: "상단 허벅지 사이 부감",
        patch: {
          angleTag: "from above, high angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "wide spread thighs, arched back, clutching head"
        },
        ucAdd: ["from below", "from behind"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "cunni_low_persp",
        label: "하단 올려다봄 원근",
        patch: {
          angleTag: "from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "knees raised high, looking down, gripping sheets"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v1-suspend": {
    "susp-side-full": [
      {
        id: "susp_low_tower",
        label: "하단 공중 극로우",
        keepFullDist: true,
        patch: {
          angleTag: "from below, low angle, worm's-eye view, dramatic foreshortening",
          distTag: "full body",
          girlPatchAdd: "lifted high off ground, legs wrapped tight around waist, clinging to neck"
        },
        ucAdd: ["from above", "high angle", "sitting", "on bed"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "susp_front_hug",
        label: "정면 공중 밀착",
        patch: {
          angleTag: "from front, low angle, dramatic perspective",
          distTag: "cowboy shot",
          girlPatchAdd: "facing viewer over shoulder, clinging tightly, arched back"
        },
        ucAdd: ["from behind", "from above", "on bed"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v2-dp-cowgirl": {
    "dp-side-cowboy": [
      {
        id: "dp_low_persp",
        label: "하단 이중삽입 원근",
        patch: {
          angleTag: "from below, from side, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "deeply arched back, head thrown back, sandwiched tightly"
        },
        ucAdd: ["from above", "high angle", "bird's-eye view"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "dp_high_top",
        label: "상단 샌드위치 부감",
        keepFullDist: true,
        patch: {
          angleTag: "from above, high angle, bird's-eye view, foreshortening",
          distTag: "full body",
          girlPatchAdd: "sandwiched between two men, spread legs"
        },
        ucAdd: ["from below", "low angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "1v2-spitroast": {
    "spit-side-cowboy": [
      {
        id: "spit_front_diag",
        label: "전방 구강 대각선",
        patch: {
          angleTag: "from front, from side, low angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "looking up while deepthroating, arched back"
        },
        ucAdd: ["from behind", "from above"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "spit_rear_diag",
        label: "후방 허리 대각선",
        patch: {
          angleTag: "from behind, from side, high angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "deeply arched back, hips raised"
        },
        ucAdd: ["from front", "from below"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "tentacle-suspend": {
    "solo-up-high": [
      {
        id: "tent_low_tower",
        label: "하단 공중 극로우",
        keepFullDist: true,
        patch: {
          angleTag: "from below, low angle, worm's-eye view, dramatic foreshortening",
          distTag: "full body",
          girlPatchAdd: "suspended high in mid-air, tentacles coiled upward, deeply arched back"
        },
        ucAdd: ["from above", "high angle", "sitting", "lying"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "tent_top_down",
        label: "수직 천장 공중 부감",
        keepFullDist: true,
        patch: {
          angleTag: "from directly above, bird's-eye view, overhead shot",
          distTag: "full body",
          girlPatchAdd: "suspended spread-eagle, looking straight up, writhing tentacles"
        },
        ucAdd: ["from below", "low angle", "eye-level"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "tentacle-dp": {
    "solo-sit-front": [
      {
        id: "tent_dp_low",
        label: "하단 올려다봄 원근",
        patch: {
          angleTag: "from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "lifted by tentacles, legs spread wide, deeply arched back"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "tent_dp_high",
        label: "상단 전신 포박",
        keepFullDist: true,
        patch: {
          angleTag: "from above, high angle, bird's-eye view, foreshortening",
          distTag: "full body",
          girlPatchAdd: "surrounded by coiled tentacles, head thrown back"
        },
        ucAdd: ["from below", "low angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "solo-sit": {
    "solo-sit-front": [
      {
        id: "sit_low_persp",
        label: "하단 올려다봄 원근",
        patch: {
          angleTag: "from below, low angle, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "wide spread legs, leaning back, looking down at viewer"
        },
        ucAdd: ["from above", "high angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "sit_high_down",
        label: "상단 내려다봄",
        patch: {
          angleTag: "from above, high angle, foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "leaning back, looking up at viewer"
        },
        ucAdd: ["from below", "low angle"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "solo-squat": {
    "solo-sq-low": [
      {
        id: "squat_worm_eye",
        label: "바닥 극로우 원근",
        patch: {
          angleTag: "from directly below, worm's-eye view, dramatic foreshortening",
          distTag: "cowboy shot",
          girlPatchAdd: "squatting directly over camera, wide spread knees, looking down"
        },
        ucAdd: ["from above", "high angle", "eye-level"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      },
      {
        id: "squat_front_close",
        label: "정면 쪼그려 밀착",
        patch: {
          angleTag: "from front, eye-level, close-up",
          distTag: "cowboy shot",
          girlPatchAdd: "squatting, hands on knees, looking at viewer"
        },
        ucAdd: ["from above", "from behind"],
        blocksCine: ["top_down", "floor_low", "cctv"]
      }
    ]
  },
  "solo-kneel-present": {
    "solo-up-high": [
      {
        id: "kneel_steep_down",
        label: "수직 가슴골 내려다봄",
        patch: {
          angleTag: "from directly above, steep high angle, bird's-eye view, foreshortening",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "leaning forward deeply, chest thrust forward, looking straight up"
        },
        ucAdd: ["from below", "from side", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      },
      {
        id: "kneel_low_front",
        label: "정면 낮은 시선",
        patch: {
          angleTag: "from front, low angle, close-up",
          distTag: "upper body, close-up",
          hideHip: true,
          girlPatchAdd: "chest pushed out, arms behind back, looking down slightly"
        },
        ucAdd: ["from above", "from behind", "full body"],
        blocksCine: ["top_down", "floor_low", "cctv", "full_room"]
      }
    ]
  }
};
const FULL_TIGHT_MULTI_IDS=new Set(["1v2-spitroast","1v2-dp-cowgirl","1v2-mating-dp","1v2-wall-dp","1v2-vibrator-sex"]);
const FULL_TIGHT_POSE_MAP = {
  "1v1-missionary": {
    angleTag:"from below, foreshortening",hideChest:false,isLookback:false,
    boy1PoseOverride:"between legs, on bed",
    touches:["holding hips","thigh grab","breast squeezing","nipple tweak","groping breasts"]
  },
  "1v1-mating-press": {
    angleTag:"from above",hideChest:false,isLookback:false,
    boy1PoseOverride:"kneeling, between legs, weight on female",
    touches:["thigh grab","breast squeezing","nipple tweak","groping breasts"]
  },
  "1v1-cowgirl": {
    angleTag:"from front",hideChest:false,isLookback:false,
    boy1PoseOverride:"on back, beneath female, on bed",
    touches:["breast squeezing","nipple tweak","groping breasts","holding hips","grabbing another's ass","thigh grab"]
  },
  "1v1-rev-cowgirl": {
    angleTag:"from behind",hideChest:true,isLookback:true,
    boy1PoseOverride:"on back, beneath female, on bed",
    touches:["holding hips","grabbing another's ass","spanking","thigh grab"]
  },
  "1v1-doggy": {
    angleTag:"from behind",hideChest:true,isLookback:true,
    boy1PoseOverride:"kneeling, hands on her hips, behind her hips, on bed",
    touches:["holding hips","grabbing another's ass","spanking","hair pulling","thigh grab"]
  },
  "1v1-anal": {
    angleTag:"from behind",hideChest:true,isLookback:true,
    boy1PoseOverride:"kneeling, hands on her hips, behind her hips, on bed",
    touches:["holding hips","grabbing another's ass","spanking","hair pulling","thigh grab"]
  },
  "1v1-prone": {
    angleTag:"from behind, high angle",hideChest:true,isLookback:true,
    boy1PoseOverride:"kneeling, behind her hips, pressing down, on bed",
    touches:["holding hips","grabbing another's ass","spanking","hair pulling","thigh grab"]
  },
  "1v1-spooning": {
    angleTag:"from side",hideChest:false,isLookback:false,
    boy1PoseOverride:"lying on side, behind her hips, hug",
    touches:["breast squeezing","nipple tweak","groping breasts","grabbing another's ass","thigh grab"]
  },
  "1v2-spitroast": {
    angleTag:"from side, foreshortening",focusTag:"ass focus, crotch focus",
    hideChest:false,isLookback:false,
    boy1PoseOverride:"kneeling, behind her hips, hands on her hips, on bed",
    boy2PoseOverride:"standing, in front of her face, hand on back of head",
    touches:{b1:["holding hips","grabbing another's ass","spanking"],b2:["grabbing another's hair","hair pulling","back of head support"]}
  },
  "1v2-dp-cowgirl": {
    angleTag:"from below, dramatic foreshortening",focusTag:"crotch focus, ass focus",
    hideChest:false,isLookback:false,
    boy1PoseOverride:"on back, beneath female, hands on her thighs, on bed",
    boy2PoseOverride:"kneeling, behind her hips, holding her hips, on bed",
    touches:{b1:["breast squeezing","nipple tweak","thigh grab"],b2:["holding hips","grabbing another's ass","spanking"]}
  },
  "1v2-mating-dp": {
    angleTag:"from below, dramatic foreshortening",focusTag:"crotch focus",
    hideChest:false,isLookback:false,
    boy1PoseOverride:"kneeling, on top, between legs, pressing legs down",
    boy2PoseOverride:"on back, beneath female, under her hips, on bed",
    touches:{b1:["breast squeezing","thigh grab"],b2:["holding hips","grabbing another's ass"]}
  },
  "1v2-wall-dp": {
    angleTag:"from side, foreshortening",focusTag:"crotch focus",
    hideChest:false,isLookback:false,
    boy1PoseOverride:"standing, behind her hips, holding her ass",
    boy2PoseOverride:"standing, in front, lifting her thigh",
    touches:{b1:["grabbing another's ass"],b2:["breast squeezing","thigh grab"]}
  },
  "1v2-vibrator-sex": {
    angleTag:"from above, foreshortening",focusTag:"crotch focus",
    hideChest:false,isLookback:false,
    boy1PoseOverride:"kneeling, between legs, holding her thighs, on bed",
    boy2PoseOverride:"kneeling, beside her hips, holding sex toy, on bed",
    touches:{b1:["breast squeezing","nipple tweak","thigh grab"],b2:["thigh grab"]}
  }
};

/* v3.62.0: preserve upper-body physical support for all support-torso pose IDs. */
const SUPPORT_TORSO_POSE_IDS=new Set([
  "1v1-spooning",
  "1v1-lotus","1v1-suspend","1v1-full-nelson","1v1-wall",
  "1v1-rev-missionary","1v1-car-backseat",
  "1v1-foreplay-grope","1v1-foreplay-wall-pin","1v1-pussyjob",
  "1v1-after-cowgirl","1v1-after-spoon","1v1-after-missionary","1v1-glass-press","1v2-wall-dp",
  "1v2-after-cowgirl","1v5-air-lift","1v5-after-tangle"
]);
const AUX_BG_ROLES=new Set(["observe","queue_bg_l","queue_bg_r","after_rest_l","after_rest_r","film_phone","film_cam"]);
const DP_SINGLE_PENIS_UC=["double penis","two penises","extra penis"];
const EMBEDDED_MALE_HAND_RE=/^(?:hands on her (?:hips|thighs)|holding (?:her )?(?:hips|thighs|thigh|waist|ass|shoulders)|hand on (?:back of head|her (?:hip|thigh|shoulder)|wall)|lifting her thigh|pressing legs down)$/i;

const FULL_BODY_SOFT_SHOTS = new Set([
  "1v1-missionary:miss-side-full",
  "1v1-mating-press:press-side-full",
  "1v1-spooning:spoon-side-full",
  "1v1-spooning:spoon-high-angle",
  "1v1-doggy:doggy-high-angle",
  "1v1-anal:doggy-high-angle",
  "1v1-prone:prone-side-full",
  "1v1-footjob:foot-front-cowboy",
  "1v1-footjob:foot-pov-low"
]);
function poseShotKey(pose, shot){
  return (pose?.id || "") + ":" + (shot?.shotId || "");
}
function isListedFullBodySoft(pose, shot){
  const id=shot?.shotId||"";
  if(FULL_BODY_SOFT_SHOTS.has(poseShotKey(pose,shot)))return true;
  if(/-side-full$/.test(id))return true;
  if(id==="doggy2-high-full")return true;
  if(/^multi-.+-side$/.test(id))return true;
  if((pose?.id==="1v1-standing-sex"||pose?.id==="1v1-mirror-standing")&&id==="doggy-high-angle")return true;
  if(pose?.id==="1v1-after-spoon"&&(id==="aft-spoon-side"||id==="aft-spoon-high"))return true;
  return false;
}
function resolveSmartCropTier({femaleFocusCrop,count,pose,shot,cine,isPovShot,mouthExempt,rearHybrid,maleIndex=0,roleId="lead",oralActor=false}){
  if(!femaleFocusCrop||!count||count==="solo"||isPovShot||!shot||mouthExempt)return "none";
  const isWide=/\bwide shot\b/i.test(shot.distTag||"");
  if(isWide||cine?.spec?.suspendMaleHeadOut)return "soft";
  if(maleIndex>=2)return AUX_BG_ROLES.has(roleId)?"aux_bg":"aux_limb";
  const isFullBodyOnly=/\bfull body\b/i.test(shot.distTag||"")&&!/\bwide shot\b/i.test(shot.distTag||"");
  if(isFullBodyOnly){
    if(oralActor)return "strong";
    return "soft";
  }
  if(shot.isCrop||shot.fullTight)return "strong";
  if(shot.cameraCard)return "head_only";
  if(rearHybrid)return pose?.id==="1v1-anal"?"head_only":"strong";
  if(SUPPORT_TORSO_POSE_IDS.has(pose?.id))return "head_only";
  return "strong";
}
function getRuntimeSmartStrong(shot,pose,count,cropOn=femaleFocusCrop){
  if(!shot||!pose||!count)return false;
  const isDot=effectiveIsDot();
  const cine=currentCineFrame({shot,pose,count,isDot});
  const isPovShot=/\bpov\b/i.test(shot.angleTag||"")||Boolean(cine?.spec?.isPov);
  const rearHybrid=/\bfrom behind\b/i.test(shot.angleTag||"")&&pose.id!=="1v1-rev-cowgirl";
  return resolveSmartCropTier({femaleFocusCrop:cropOn,count,pose,shot,cine,isPovShot,mouthExempt:false,rearHybrid,maleIndex:0,roleId:"lead"})==="strong";
}

function getRuntimeShotTouchPools(shot,pose,count,isStrongCrop){
  const pools=resolveShotTouchPools(shot,pose,count);
  if(!isStrongCrop)return pools;
  return {b1:pools.b1.filter(key=>key!=="torso grab"),b2:pools.b2.filter(key=>key!=="torso grab")};
}

const PULLED_OUT_STRIP_RE = /^(?:penis in pussy|penis in ass|vaginal penetration|anal penetration|deep insertion|deep penetration|sexual intercourse|anal intercourse|insertion|sex from behind|doggystyle|missionary|prone bone|mating press)$/i;
const PULLED_OUT_EXTRA_STRIP_RE = /^(?:motion lines|double penetration|simultaneous vaginal and anal penetration|vaginal dildo|anal dildo|dildo insertion|tentacle in mouth|1girl penetrated by multiple tentacles)$/i;
const PULLED_OUT_LINK_STRIP_RE = /^(?:source|target)#(?:vaginal|anal|penetration)$/i;
const CUM_FLUID_CHIPS = new Set([
  "cum in pussy", "cum in ass", "cumdrip, cum string", "cum on body, cum on breasts"
]);
const V360_CUT_IN_NOTICE = "풀밀착 구도에서는 얼굴·결합부가 한 화면에 공존하므로 확대창(cut-in)이 자동 보류돼요.";
const V360_HIDE_HIP_NOTICE = "상반신·얼굴 샷에서는 결합 해제 하체 태그가 자동 보류돼요.";

function isLowerCropShot(shot) {
  return Boolean(shot && shot.isCrop && (shot.distTag === CROP.CROTCH || shot.distTag === CROP.ASS));
}
function getRawCurrentShot() {
  const id = getActiveSingle("group-shot");
  return currentShots.find(shot => shot.shotId === id) || null;
}
function isInsertStateEligible(poseObj,phase){
  if(phase!=="active"||!poseObj)return false;
  const type=POSE_SHOT_CONFIG[poseObj.id]?.insertType ?? poseObj.shotConfig?.insertType ?? null;
  return poseObj.hasInsert===true && Boolean(type);
}
function isPulledOutFor(poseObj=getCurrentPoseObj(),phase=getActiveSingle("group-scene-phase"),value=insertState){
  return value==="pulled_out" && isInsertStateEligible(poseObj,phase);
}
function tentaclePulloutTags(active,type,shot){
  if(!active||shot?.hideHip)return "";
  const after=type==="dp"?"after vaginal, after anal":type==="anal"?"after anal":"after vaginal";
  return "pull-out, "+after+", cumdrip, cum string, trembling";
}
function stripInsertionForPulledOut(text,onDrop=null){
  return filterPromptTags(text,tag=>{
    const norm=normalizeFeatureTag(tag);
    if(PULLED_OUT_LINK_STRIP_RE.test(norm)||PULLED_OUT_STRIP_RE.test(norm)||PULLED_OUT_EXTRA_STRIP_RE.test(norm)){
      onDrop?.(tag,"결합 해제(방금 뽑음) 삽입 태그 제거");
      return false;
    }
    return true;
  });
}
function resolveCloseupScopeShot(rawShot,poseObj,count,scope,cropOn=femaleFocusCrop){
  if(rawShot?.cameraCard||scope!=="full_tight"||!isLowerCropShot(rawShot))return rawShot;
  const cfg=POSE_SHOT_CONFIG[poseObj?.id]||{};
  const basePreset=FULL_TIGHT_POSE_MAP[poseObj?.id];
  const presetPatch=readDataPatch()?.fullTightPresets?.[poseObj?.id];
  const preset=presetPatch?{...basePreset,...presetPatch}:basePreset;
  const isRearFallback=/\bfrom behind\b/i.test(rawShot.angleTag||"") ||
    /(?:^|-)rev-cowgirl|doggy|anal|prone/i.test(poseObj?.id||"");
  const fallbackFocus=rawShot.distTag===CROP.ASS?"ass focus, crotch focus":"crotch focus";
  const focusTag=presetPatch?.focusTag??(preset?.focusTag||fallbackFocus);
  const rawBaseAngle=preset?.angleTag||(isRearFallback?"from behind, dramatic foreshortening, perspective":(rawShot.angleTag&&!/\bfrom front\b/i.test(rawShot.angleTag)?rawShot.angleTag:"from below, dramatic foreshortening, perspective"));
  const angleWithForeshort=/\bforeshortening\b/i.test(rawBaseAngle)?rawBaseAngle:rawBaseAngle+", dramatic foreshortening";
  const angleTag=/\bperspective\b/i.test(angleWithForeshort)?angleWithForeshort:angleWithForeshort+", perspective";
  const isLookback=basePreset?basePreset.isLookback:(isRearFallback&&!poseObj?.hasOral);
  const hideChestVal=basePreset?basePreset.hideChest:(isRearFallback||Boolean(cfg.forceHideChest));
  const depthLayer=hideChestVal?", lower body foreground, looking back, face visible":", lower body foreground, breasts, upper body, face visible";
  const next={...rawShot,
    angleTag,
    distTag:"cowboy shot, "+focusTag+depthLayer,
    isCrop:false,hideFace:false,hideHip:false,showFeet:false,
    hideChest:hideChestVal,
    isLookback,
    frontBoost:false,boy1Headless:count!=="solo"&&cropOn,
    boy1PoseOverride:presetPatch?.boy1PoseOverride??(preset?.boy1PoseOverride||rawShot.boy1PoseOverride||""),
    boy2PoseOverride:presetPatch?.boy2PoseOverride??(preset?.boy2PoseOverride||""),
    fullTight:true,maleFullTightCrop:count!=="solo"&&cropOn
  };
  const stripMouth=pool=>patchPool(pool,cfg,next).filter(key=>TOUGH_ACTION_LIB[key].cost.mouth===0);
  const isZeroHands=count==="solo"||next.maxHands===0||
    (next.maxHands&&next.maxHands.b1===0&&next.maxHands.b2===0);
  if(isZeroHands)next.allowedTouches=[];
  else if(preset&&Array.isArray(preset.touches))next.allowedTouches=stripMouth(preset.touches);
  else if(preset&&preset.touches&&typeof preset.touches==="object"){
    next.allowedTouches={b1:stripMouth(preset.touches.b1||[]),b2:stripMouth(preset.touches.b2||[])};
  }else if(Array.isArray(rawShot.allowedTouches))next.allowedTouches=stripMouth(rawShot.allowedTouches);
  else next.allowedTouches={b1:stripMouth(rawShot.allowedTouches?.b1||[]),b2:stripMouth(rawShot.allowedTouches?.b2||[])};
  return next;
}
function getShotVariationsFor(poseObj, rawShot) {
  if (!poseObj || !rawShot) return [];
  const byPose = Object.hasOwn(SHOT_VARIATION_MAP, poseObj.id) ? SHOT_VARIATION_MAP[poseObj.id] : null;
  if (!byPose || !Object.hasOwn(byPose, rawShot.shotId)) return [];
  return byPose[rawShot.shotId] || [];
}
function findShotVariation(poseObj, rawShot, varId) {
  if (!varId) return null;
  return getShotVariationsFor(poseObj, rawShot).find(v => v.id === varId) || null;
}
function isValidShotVariation(poseObj, rawShot, varId) {
  return Boolean(findShotVariation(poseObj, rawShot, varId));
}
function resolveShotVariationShot(scopedShot, rawShot, poseObj, count, varId, cropOn = femaleFocusCrop) {
  const spec = findShotVariation(poseObj, rawShot, varId);
  if (!spec || !rawShot) return scopedShot;
  const base = spec.mode === "replace_crop" ? rawShot : (scopedShot || rawShot);
  const patch = spec.patch || {};
  const next = { ...base };
  for (const key of ["angleTag", "distTag", "isCrop", "hideFace", "hideChest", "hideHip", "isLookback", "showFeet", "frontBoost", "allowCameraLookingUp", "boy1PoseOverride", "boy2PoseOverride", "boy1PatchAdd", "mainPatch", "posePatch", "maxHands"]) {
    if (Object.hasOwn(patch, key)) next[key] = patch[key];
  }
  if (patch.girlPatchAdd) {
    next.girlPatchAdd = [base.girlPatchAdd, patch.girlPatchAdd].filter(Boolean).join(", ");
  }
  if (spec.applyMaleCrop) {
    next.boy1Headless = count !== "solo" && cropOn;
    next.maleFullTightCrop = count !== "solo" && cropOn;
  }
  next.label = rawShot.label + " · " + spec.label;
  next.shotVariationId = spec.id;
  next.shotVariationLabel = spec.label;
  next.keepFullDist = Boolean(spec.keepFullDist);
  next.keepFocusTags = Boolean(spec.keepFocusTags);
  next.shotAddUc = [];
  next.variationAddUc = Array.isArray(spec.ucAdd) ? spec.ucAdd.slice() : [];
  next.variationDropUc = Array.isArray(spec.ucDrop) ? spec.ucDrop.slice() : [];
  next.variationBlocksCine = Array.isArray(spec.blocksCine) ? spec.blocksCine.slice() : [];
  const cfg = POSE_SHOT_CONFIG[poseObj?.id] || {};
  const isZeroHands = count === "solo" || next.maxHands === 0 ||
    (next.maxHands && next.maxHands.b1 === 0 && next.maxHands.b2 === 0);
  if (isZeroHands) {
    next.allowedTouches = [];
  } else if (Array.isArray(patch.touches)) {
    next.allowedTouches = patchPool(patch.touches, cfg, next);
  } else if (Object.hasOwn(patch, "hideFace") || Object.hasOwn(patch, "hideChest") || Object.hasOwn(patch, "hideHip")) {
    if (Array.isArray(base.allowedTouches)) next.allowedTouches = patchPool(base.allowedTouches, cfg, next);
    else next.allowedTouches = { b1: patchPool(base.allowedTouches?.b1 || [], cfg, next), b2: patchPool(base.allowedTouches?.b2 || [], cfg, next) };
  }
  return next;
}
function getCurrentShot(){
  if(poseShotABPass)return poseShotABPass.shot;
  const raw=getRawCurrentShot(),pose=getCurrentPoseObj(),count=getActiveSingle("group-count");
  const scoped=resolveCloseupScopeShot(raw,pose,count,closeupScope);
  return resolveShotVariationShot(scoped,raw,pose,count,shotVariation);
}

function renderShots(preferredId=getActiveSingle("group-shot")) {
  currentShots=readFirstClassCustomShots();
  const box=document.getElementById("group-shot");
  box.replaceChildren();
  for(const shot of currentShots){
    const chip=document.createElement("div");
    chip.className="chip"+(shot.shotId===preferredId?" active":"");
    chip.dataset.val=shot.shotId;
    chip.textContent=shot.label;
    box.appendChild(chip);
    paintChip(chip);
  }
}

function makeV360ScopeButton(attribute,value,text){
  const button=document.createElement("button");
  button.type="button";
  button.className="chip";
  button.dataset[attribute]=value;
  button.textContent=text;
  button.setAttribute("aria-pressed","false");
  return button;
}
function paintV360Controls(root=document,scope=closeupScope,insertion=insertState,variation=shotVariation){
  const rawShot=root===document?getRawCurrentShot():null;
  const pose=root===document?getCurrentPoseObj():null;
  const phase=root===document?getActiveSingle("group-scene-phase"):"";
  const hasLower=root===document&&currentShots.some(isLowerCropShot);
  const showLower=root===document&&isLowerCropShot(rawShot);
  const vars=root===document?getShotVariationsFor(pose,rawShot):[];
  const activeVarSpec=vars.find(v=>v.id===variation)||null;
  const activeVarId=activeVarSpec?activeVarSpec.id:"";
  const showBar=showLower||vars.length>0;
  const showInsert=root===document&&isInsertStateEligible(pose,phase);
  const quick=root.querySelector("#btn-quick-full-tight");
  const scopeBar=root.querySelector("#closeup-scope-bar");
  const insertBar=root.querySelector("#insert-state-bar");
  if(!quick||!scopeBar||!insertBar)return;
  quick.classList.toggle("hidden",!hasLower);
  quick.setAttribute("aria-pressed",String(showLower&&!activeVarId&&scope==="full_tight"));
  scopeBar.classList.toggle("hidden",!showBar);
  insertBar.classList.toggle("hidden",!showInsert);
  const labelEl=scopeBar.querySelector(".rd302-scope-label");
  if(labelEl)labelEl.textContent=showLower?(vars.length?"촬영 범위 · 앵글 변주":"촬영 범위"):"이 샷의 앵글 변주";
  const desired=[];
  if(showLower){
    desired.push({attr:"scope",val:"full_tight",text:"원근 밀착 (결합부→가슴→얼굴)",on:!activeVarId&&scope==="full_tight"});
    desired.push({attr:"scope",val:"tight",text:"결합부 단독 크롭",on:!activeVarId&&scope==="tight"});
    for(const v of vars)desired.push({attr:"var",val:v.id,text:v.label,on:activeVarId===v.id});
  }else if(vars.length){
    desired.push({attr:"var",val:"",text:"기본",on:!activeVarId});
    for(const v of vars)desired.push({attr:"var",val:v.id,text:v.label,on:activeVarId===v.id});
  }else if(root!==document){
    desired.push({attr:"scope",val:"full_tight",text:"원근 밀착 (결합부→가슴→얼굴)",on:false});
    desired.push({attr:"scope",val:"tight",text:"결합부 단독 크롭",on:false});
  }
  const existingBtns=[...scopeBar.querySelectorAll("button")];
  const sig=list=>list.map(d=>d.attr+":"+d.val+":"+d.text).join("|");
  const curSig=existingBtns.map(b=>(b.dataset.scope!==undefined?"scope:"+b.dataset.scope:"var:"+(b.dataset.var||""))+":"+b.textContent).join("|");
  if(curSig!==sig(desired)){
    existingBtns.forEach(b=>b.remove());
    for(const d of desired)scopeBar.append(makeV360ScopeButton(d.attr,d.val,d.text));
  }
  const btns=[...scopeBar.querySelectorAll("button")];
  desired.forEach((d,i)=>{
    const btn=btns[i];if(!btn)return;
    btn.classList.toggle("active",Boolean(d.on));
    btn.setAttribute("aria-pressed",String(Boolean(d.on)));
  });
  for(const btn of insertBar.querySelectorAll("button[data-insert-state]")){
    const on=showInsert&&insertion===btn.dataset.insertState;
    btn.classList.toggle("active",on);
    btn.setAttribute("aria-pressed",String(on));
  }
  const full=showLower&&!activeVarId&&scope==="full_tight";
  const scopeMsg=full?V360_CUT_IN_NOTICE:(activeVarSpec?.notice||"");
  paintUiNotice("closeup-scope-notice",scopeMsg,root);
  const shot=showInsert&&root===document?getCurrentShot():null;
  const fluid=showInsert&&root===document?getActiveValues("group-fluids"):[];
  const hasCum=fluid.some(f=>CUM_FLUID_CHIPS.has(f));
  const insertType=pose?POSE_SHOT_CONFIG[pose.id]?.insertType:"";
  const msg=showInsert&&insertion==="pulled_out"
    ? shot?.hideHip?V360_HIDE_HIP_NOTICE:!hasCum
      ?insertType==="vaginal"
        ?"3-2 정액 체액 미선택 상태라 정액 배출 태그 없이 젖음(wet pussy)만 적용돼요. 사정 직후 배출은 3-2에서 정액 칩을 켜세요."
        :"3-2 정액 체액 미선택 상태라 정액 배출 태그는 생략돼요."
      :"":"";
  paintUiNotice("insert-state-notice",msg,root);
}
function bootV360Controls(){
  if(!document.getElementById("btn-quick-full-tight")){
    const group=document.getElementById("group-shot");
    const label=group.previousElementSibling;
    const head=document.createElement("div");
    head.className="row-head";
    label.before(head);
    head.appendChild(label);
    const button=document.createElement("button");
    button.type="button";
    button.id="btn-quick-full-tight";
    button.className="btn-roll hidden";
    button.textContent="⚡ 풀밀착 바로가기";
    button.setAttribute("aria-pressed","false");
    head.appendChild(button);
  }
  const shotHead=document.getElementById("btn-quick-full-tight")?.parentElement;
  const femaleCropNotice=document.getElementById("male-head-out-notice");
  if(shotHead&&femaleCropNotice)shotHead.after(femaleCropNotice);
  if(!document.getElementById("closeup-scope-bar")){
    const bar=document.createElement("div");
    bar.id="closeup-scope-bar";
    bar.className="btn-group hidden";
    bar.setAttribute("role","group");
    bar.setAttribute("aria-label","샷 앵글 변주 및 클로즈업 범위");
    bar.append(makeV360ScopeButton("scope","tight","결합부 단독"),
      makeV360ScopeButton("scope","full_tight","결합부 + 상체·얼굴 풀밀착"));
    const notice=document.createElement("div");
    notice.id="closeup-scope-notice";
    notice.className="dynamic-notice hidden";
    notice.setAttribute("role","status");
    const group=document.getElementById("group-shot");
    group.after(bar);
    bar.after(notice);
  }
  if(!document.getElementById("insert-state-bar")){
    const bar=document.createElement("div");
    bar.id="insert-state-bar";
    bar.className="btn-group hidden";
    bar.setAttribute("role","group");
    bar.setAttribute("aria-label","삽입 상태");
    bar.append(makeV360ScopeButton("insertState","inserted","삽입 중"),
      makeV360ScopeButton("insertState","pulled_out","삽입해제 직후"));
    const notice=document.createElement("div");
    notice.id="insert-state-notice";
    notice.className="dynamic-notice hidden";
    notice.setAttribute("role","status");
    const poseWrap=document.getElementById("wrap-pose");
    poseWrap.before(bar);
    bar.after(notice);
  }
  document.getElementById("btn-quick-full-tight").addEventListener("click",()=>{
    const raw=getRawCurrentShot();
    const candidate=isLowerCropShot(raw)?raw:currentShots.find(isLowerCropShot);
    if(!candidate||isLowerCropShot(raw)&&closeupScope==="full_tight"&&!shotVariation)return;
    pushUndo();
    if(!isLowerCropShot(raw)){
      document.querySelectorAll("#group-shot .chip").forEach(chip=>chip.classList.toggle("active",chip.dataset.val===candidate.shotId));
    }
    closeupScope="full_tight";
    shotVariation="";
    updateAllDynamicFilters();generate();paintCopybar();
  });
  document.getElementById("closeup-scope-bar").addEventListener("click",event=>{
    const scopeBtn=event.target.closest("button[data-scope]");
    if(scopeBtn){
      if(!isLowerCropShot(getRawCurrentShot()))return;
      if(scopeBtn.dataset.scope===closeupScope&&!shotVariation)return;
      pushUndo();
      closeupScope=scopeBtn.dataset.scope;
      shotVariation="";
      updateAllDynamicFilters();generate();paintCopybar();
      return;
    }
    const varBtn=event.target.closest("button[data-var]");
    if(!varBtn)return;
    const raw=getRawCurrentShot(),pose=getCurrentPoseObj();
    const nextVar=varBtn.dataset.var||"";
    if(nextVar&&!isValidShotVariation(pose,raw,nextVar))return;
    if(nextVar===shotVariation&&(!isLowerCropShot(raw)||closeupScope==="tight"))return;
    pushUndo();
    if(isLowerCropShot(raw))closeupScope="tight";
    shotVariation=nextVar;
    updateAllDynamicFilters();generate();paintCopybar();
  });
  document.getElementById("insert-state-bar").addEventListener("click",event=>{
    const button=event.target.closest("button[data-insert-state]");
    if(!button||!isInsertStateEligible(getCurrentPoseObj(),getActiveSingle("group-scene-phase"))||
      button.dataset.insertState===insertState)return;
    pushUndo();
    insertState=button.dataset.insertState;
    updateAllDynamicFilters();generate();paintCopybar();
  });
  paintV360Controls();
}

function resolveShotHandCaps(shot, count) {
  if (!shot || !count || count === "solo") return { b1: 0, b2: 0 };
  const cap = shot.maxHands;
  return typeof cap === "number" ? { b1: cap, b2: count === "1:1" ? 0 : cap } : {...cap};
}
function resolveShotTouchPools(shot, pose, count) {
  if (!shot || !pose || !count || count === "solo") return { b1: [], b2: [] };
  const pool = shot.allowedTouches;
  if (!Array.isArray(pool)) return pool;
  if (count === "1:1") return { b1: pool, b2: [] };
  const zones = boyZoneSets(pose, count);
  return { b1: pool.filter(k => zones.b1.includes(TOUGH_ACTION_LIB[k].zone)),
           b2: pool.filter(k => zones.b2.includes(TOUGH_ACTION_LIB[k].zone)) };
}

function allocateTouchesWithAdapter(selectedKeys, count, pose, shot, cloth, pinnedAssign, cropOn = femaleFocusCrop) {
  const caps = resolveShotHandCaps(shot,count), pools = getRuntimeShotTouchPools(shot,pose,count,getRuntimeSmartStrong(shot,pose,count,cropOn));
  const result = { b1Hands: [], b2Hands: [], b1Mouth: [], b2Mouth: [], unassigned: [], assign: { b1: [], b2: [] } };
  const selected = [...new Set(selectedKeys || [])];
  if (!pose || !shot || !count || count === "solo" || (!caps.b1 && !caps.b2 && !pools.b1.length && !pools.b2.length)) {
    result.unassigned = selected;
    return result;
  }
  const actors = count === "1:1" ? ["b1"] : ["b1","b2"];
  const mouth = { b1: +( !shot.hideFace && !boyOralBlocked(pose.boy1Pose) ),
                  b2: +( !shot.hideFace && !boyOralBlocked(pose.boy2Pose) ) };
  const valid = selected.filter(key => {
    const spec = TOUGH_ACTION_LIB[key];
    if (Object.hasOwn(TOUGH_ACTION_LIB,key) && actors.some(a => pools[a].includes(key)) &&
        (!spec.requiresBare || isZoneBare(spec.bareZone,cloth))) return true;
    result.unassigned.push(key);
    return false;
  });
  const hints = assignTough(valid.map(val => ({val,zone:TOUGH_ACTION_LIB[val].zone})),count,pose);
  const pref = new Map();
  for (const a of actors) for (const item of [...hints[a+"Hands"],...hints[a+"Mouth"]]) pref.set(item.val,a);
  const used = { b1: {hands:0,mouth:0}, b2: {hands:0,mouth:0} };
  const assigned = new Set();
  function place(key,a) {
    const cost = TOUGH_ACTION_LIB[key].cost;
    if (!pools[a].includes(key) || used[a].hands + cost.hands > caps[a] || used[a].mouth + cost.mouth > mouth[a]) return false;
    used[a].hands += cost.hands;
    used[a].mouth += cost.mouth;
    result.assign[a].push(key);
    if (cost.hands) result[a+"Hands"].push(key);
    if (cost.mouth) result[a+"Mouth"].push(key);
    assigned.add(key);
    return true;
  }
  // Reserve saved owners in their original order before considering unpinned requests.
  for (const a of actors) for (const key of pinnedAssign?.[a] || []) {
    if (valid.includes(key) && !assigned.has(key)) place(key,a);
  }
  const choices = key => actors.filter(a => pools[a].includes(key));
  const remaining = valid.filter(key => !assigned.has(key)).sort((a,b) => choices(a).length - choices(b).length);
  for (const key of remaining) {
    const available = choices(key).sort((a,b) => Number(pref.get(key) === b) - Number(pref.get(key) === a) || used[a].hands - used[b].hands);
    if (!available.some(a => place(key,a))) result.unassigned.push(key);
  }
  return result;
}

function allocateCurrent(keys, pins = touchAssignments) {
  return allocateTouchesWithAdapter(keys,getActiveSingle("group-count"),getCurrentPoseObj(),getCurrentShot(),getActiveValues("group-cloth-state"),pins);
}
function canAssignTough(activeList,candidate,count,poseObj) {
  const keys = [...activeList,candidate].map(item => typeof item === "string" ? item : item.val);
  return !allocateTouchesWithAdapter(keys,count,poseObj,getCurrentShot(),getActiveValues("group-cloth-state"),touchAssignments).unassigned.length;
}
function commitTouches(assign, selected=[...assign.b1,...assign.b2]) {
  const toughOrder=new Map([...document.querySelectorAll("#group-tough .chip")].map((c,i)=>[c.dataset.val,i]));
  const byOrder=(a,b)=>(toughOrder.get(a)??999)-(toughOrder.get(b)??999);
  touchAssignments = { b1: assign.b1.slice().sort(byOrder), b2: assign.b2.slice().sort(byOrder) };
  document.querySelectorAll("#group-tough .chip").forEach(chip => {
    const key = chip.dataset.val;
    const actor = assign.b1.includes(key) ? "남1" : assign.b2.includes(key) ? "남2" : "";
    chip.classList.toggle("active",selected.includes(key));
    if (actor) chip.dataset.who = actor + (TOUGH_ACTION_LIB[key].cost.mouth ? "·입" : "");
    else delete chip.dataset.who;
  });
}
const SOFT_TONE_BAN_TOUCHES=new Set([
  "spanking","grabbing another's hair","hair pulling","mouth covering"
]);

const REAR_POV_BAN_TOUCHES=new Set([
  "grabbing another's hair","hair pulling","mouth covering","back of head support"
]);

function rollTouchesForShot() {
  const shot = getCurrentShot(), pose = getCurrentPoseObj(), count = getActiveSingle("group-count");
  const cloth = getActiveValues("group-cloth-state");
  const caps = resolveShotHandCaps(shot, count);
  const pools = getRuntimeShotTouchPools(shot,pose,count,getRuntimeSmartStrong(shot,pose,count));
  if (!shot || !pose || !count || count === "solo" || (!caps.b1 && !caps.b2 && !pools.b1.length && !pools.b2.length)) {
    return { b1: [], b2: [], all: [] };
  }
  const isSoftTone=Number(document.getElementById("rng-tone").value)<=1;
  const isRearOrPov=/\b(?:from behind|pov)\b/i.test(shot.angleTag||"");
  const recipe = currentRecipe() || {};
  const pickedKeys = new Set();

  function pickActor(pool, maxHands, oralBlocked) {
    let handsLeft = maxHands;
    let mouthLeft = (shot.hideFace || oralBlocked) ? 0 : 1;
    if (handsLeft <= 0 && mouthLeft <= 0) return [];
    const usedZones = new Set();
    const chosen = [];
    const target = randInt(1, 2);
    const core=new Set(["kissing","ear biting","breast squeezing","grabbing another's hair","hair pulling","spanking"]);
    const eligible=pool.filter(key=>{
      if((isSoftTone&&SOFT_TONE_BAN_TOUCHES.has(key))||(isRearOrPov&&REAR_POV_BAN_TOUCHES.has(key))||pickedKeys.has(key))return false;
      const spec=TOUGH_ACTION_LIB[key];
      return Boolean(spec&&(!spec.requiresBare||isZoneBare(spec.bareZone||spec.zone,cloth))&&
        spec.cost.hands<=handsLeft&&spec.cost.mouth<=mouthLeft);
    });
    const priority=eligible.filter(key=>core.has(key));
    const reserve=eligible.filter(key=>!core.has(key));
    const preferred=recipe.touch||[];
    const sortPool=items=>[...new Set([...shuffle(preferred.filter(k=>items.includes(k))),...shuffle(items)])];
    const ordered=sortPool(priority.length?priority:reserve);

    for (const key of ordered) {
      if (chosen.length >= target) break;
      if ((isSoftTone&&SOFT_TONE_BAN_TOUCHES.has(key))||(isRearOrPov&&REAR_POV_BAN_TOUCHES.has(key))) continue;
      if (pickedKeys.has(key)) continue;
      const spec = TOUGH_ACTION_LIB[key];
      if (!spec) continue;
      if (spec.requiresBare && !isZoneBare(spec.bareZone || spec.zone, cloth)) continue;
      if (usedZones.has(spec.zone)) continue;
      if (spec.cost.hands > handsLeft || spec.cost.mouth > mouthLeft) continue;
      chosen.push(key);
      pickedKeys.add(key);
      usedZones.add(spec.zone);
      handsLeft -= spec.cost.hands;
      mouthLeft -= spec.cost.mouth;
    }
    return chosen;
  }

  const b1 = pickActor(pools.b1, caps.b1, boyOralBlocked(pose.boy1Pose));
  const b2 = count === "1:1" ? [] : pickActor(pools.b2, caps.b2, boyOralBlocked(pose.boy2Pose));
  return { b1, b2, all: [...b1, ...b2] };
}

function syncTouchChips(pose,shot,count) {
  const group=document.getElementById("group-tough");
  const active=readStoredActionValues("group-tough");
  const cloth=getActiveValues("group-cloth-state");
  const caps=resolveShotHandCaps(shot,count);
  const pools=getRuntimeShotTouchPools(shot,pose,count,getRuntimeSmartStrong(shot,pose,count));
  const available=new Set([...MANUAL_TOUCHES].filter(key=>!shot?.hideChest&&
    ["b1","b2"].some(actor=>caps[actor]>0&&pools[actor].includes(key)&&
      (key!=="breast sucking"||!boyOralBlocked(pose?.[actor==="b1"?"boy1Pose":"boy2Pose"])))&&
    !allocateTouchesWithAdapter([key],count,pose,shot,cloth,touchAssignments).unassigned.length));
  const effective=active.filter(key=>!MANUAL_TOUCHES.has(key)||available.has(key));
  const packed=allocateTouchesWithAdapter(effective,count,pose,shot,cloth,touchAssignments);
  commitTouches(packed.assign,active);
  const assigned=new Set([...packed.assign.b1,...packed.assign.b2]);
  for(const chip of group.querySelectorAll(".chip")){
    const key=chip.dataset.val;
    const canSelect=available.has(key);
    chip.classList.toggle("hidden",!assigned.has(key)&&!canSelect);
    chip.hidden=!canSelect;
  }
  for(const block of group.querySelectorAll("[data-zone-block]")){
    block.hidden=!block.querySelector(".chip:not([hidden])");
  }
  paintUiNotice("hint-tough",available.size?"":NO_COMPATIBLE_ACTIONS);
}
function distributeToughActions(count, pose) {
  if (!count || count === "solo" || !pose || !pose.id || !getCurrentShot()) {
    return {girlTargets:[],boy1Sources:[],boy2Sources:[],validatedActions:[]};
  }
  const selected = getActiveValues("group-tough");
  const packed = allocateCurrent(selected, touchAssignments);
  const tags = (keys, prefix) => keys.map(k => prefix + TOUGH_ACTION_LIB[k].tag);
  const all = [...packed.assign.b1, ...packed.assign.b2];
  return {
    girlTargets: tags(all, "target#"),
    boy1Sources: tags(packed.assign.b1, "source#"),
    boy2Sources: tags(packed.assign.b2, "source#"),
    validatedActions: all.map(key => ({ val: key, automatic: false }))
  };
}

function boyZoneSets(poseObj,count){
  if(count==="1:1")return {b1:poseObj.boy1Zones||poseObj.reachZones||["head","chest","hip","leg"],b2:null};
  return {b1:poseObj.boy1Zones||["hip","leg"],b2:poseObj.boy2Zones||["head","chest"]};
}
function boyOralBlocked(poseStr){
  return /source#oral|source#irrumatio|source#cunnilingus|target#fellatio/.test(poseStr||"");
}
function assignTough(list,count,poseObj){
  const zones=boyZoneSets(poseObj,count);
  const b1Oral=boyOralBlocked(poseObj.boy1Pose);
  const b2Oral=count!=="1:1"&&boyOralBlocked(poseObj.boy2Pose);
  const b1Hands=[],b2Hands=[],b1Mouth=[],b2Mouth=[],unassigned=[],exclusive=[],shared=[],mouths=[];
  list.forEach(function(it){
    if(MOUTH_ACTS[it.val]){mouths.push(it);return;}
    const z1=zones.b1.indexOf(it.zone)!==-1;
    const z2=!!(zones.b2&&zones.b2.indexOf(it.zone)!==-1);
    if(z1&&!z2)exclusive.push({it:it,who:1});
    else if(z2&&!z1)exclusive.push({it:it,who:2});
    else if(z1&&z2)shared.push(it);
    else unassigned.push(it);
  });
  exclusive.forEach(function(row){
    const bag=row.who===1?b1Hands:b2Hands;
    if(bag.length<2)bag.push(row.it);
    else unassigned.push(row.it);
  });
  shared.forEach(function(it){
    if(b1Hands.length<=b2Hands.length&&b1Hands.length<2)b1Hands.push(it);
    else if(b2Hands.length<2)b2Hands.push(it);
    else unassigned.push(it);
  });
  mouths.forEach(function(it){
    const can1=zones.b1.indexOf("head")!==-1&&!b1Oral&&b1Mouth.length<1;
    const can2=!!(zones.b2&&zones.b2.indexOf("head")!==-1&&!b2Oral&&b2Mouth.length<1);
    if(can1&&!can2)b1Mouth.push(it);
    else if(can2&&!can1)b2Mouth.push(it);
    else if(can1&&can2){
      if(b1Mouth.length<=b2Mouth.length)b1Mouth.push(it);
      else b2Mouth.push(it);
    }else unassigned.push(it);
  });
  return {b1Hands:b1Hands,b2Hands:b2Hands,b1Mouth:b1Mouth,b2Mouth:b2Mouth,unassigned:unassigned};
}
function updateAllDynamicFilters(){
  const restoredLegacy=[...document.querySelectorAll('#group-pose-preset [data-archived="true"]:not(.active)')]
    .filter(chip=>!ARCHIVED_POSE_IDS.has(chip.dataset.val));
  if(restoredLegacy.length){
    for(const chip of restoredLegacy)chip.remove();
    applyPoseFilter();
  }
  updateMaleCustomControls();
  const count=getActiveSingle('group-count');
  const poseObj=getCurrentPoseObj();
  const phase=getActiveSingle("group-scene-phase");
  const rawShot=getRawCurrentShot();
  if(!isLowerCropShot(rawShot))closeupScope="full_tight";
  if(!isValidShotVariation(poseObj,rawShot,shotVariation))shotVariation="";
  if(shotVariation)closeupScope="tight";
  if(!isInsertStateEligible(poseObj,phase))insertState="inserted";
  paintV360Controls();
  const isAfterSex=phase==='aftersex';
  const shot = getCurrentShot();
  syncTouchChips(poseObj,shot,count);
  const xray = document.querySelector('#group-overlay [data-val="xray"]');
  const xrayAllowed = Boolean(poseObj && (POSE_SHOT_CONFIG[poseObj.id]?.insertType ?? poseObj.shotConfig?.insertType) && insertState!=="pulled_out");
  xray.classList.toggle("locked",!xrayAllowed);
  if (!xrayAllowed) xray.classList.remove("active");
  const cutIn=document.querySelector('#group-overlay [data-val="cut-in"]');
  const cutInAllowed=!shot?.fullTight;
  cutIn.classList.toggle("locked",!cutInAllowed);
  if(!cutInAllowed)cutIn.classList.remove("active");
  paintAutoRollToggle();
  document.querySelectorAll('#group-helpless .chip').forEach(chip=>{
    const bedOnly=chip.getAttribute('data-bed-only')==='true';
    const insertOnly=chip.getAttribute('data-insert-only')==='true';
    let hide=false;
    if(bedOnly&&!poseObj?.isBed)hide=true;
    if(insertOnly&&!poseObj?.hasInsert)hide=true;
    if(hide){chip.classList.remove('active');chip.classList.add('hidden');}
    else chip.classList.remove('hidden');
  });
  const fluidGroup=document.getElementById('group-fluids');
  const partnerCumTags=['cum in pussy','cum in ass','cum in mouth, facial','cum on body, cum on breasts','cumdrip, cum string'];
  const disallowedFluids=poseObj?.disallowedFluids||[];
  const lowerOnlyFluids=["cum in pussy","cum in ass","pussy juice stain, pussy juice trail","female ejaculation"];
  const faceOnlyFluids=["cum in mouth, facial","saliva trail, drooling"];
  fluidGroup.querySelectorAll('.chip').forEach(chip=>{
    const val=chip.getAttribute('data-val');
    const oralOnly=chip.getAttribute('data-oral-only')==='true';
    let hide=disallowedFluids.includes(val);
    if(oralOnly&&!poseObj?.hasOral&&!isAfterSex)hide=true;
    if(count==='solo'&&partnerCumTags.includes(val))hide=true;
    if(shot?.hideHip&&lowerOnlyFluids.includes(val))hide=true;
    if(shot?.hideFace&&faceOnlyFluids.includes(val))hide=true;
    if(shot?.hideChest&&val==="cum on body, cum on breasts")hide=true;
    if(hide){chip.classList.remove('active');chip.classList.add('hidden');}
    else chip.classList.remove('hidden');
  });
  paintUiNotice("fluid-zero-notice",hasAnySelection()&&!getActiveValues("group-fluids").length?
    "✨ 아래에서 표현할 체액 부위 칩을 1개 이상 선택하면 체액량 슬라이더(1~4단계)가 반영됩니다.":"");
  document.getElementById("expr-hideface-notice").classList.toggle("hidden",!shot?.hideFace);
  applyFramingCascade(poseObj,shot);
  const place=getActiveSingle("group-place");
  for(const chip of document.querySelectorAll("#group-light .chip")){
    const available=isLightCompatibleWithPlace(chip.dataset.val,place);
    chip.classList.toggle("hidden",!available);
    if(!available)chip.classList.remove("active");
  }
  for(const chip of document.querySelectorAll("#group-male-quick .chip"))chip.hidden=!["default_muscular","goblin"].includes(chip.dataset.val);
  const quickChip=document.querySelector("#group-male-quick .chip.active");
  const build=document.querySelector("#group-male-build .chip.active")?.dataset.val||"";
  if(quickChip&&MALE_QUICK_PRESETS[quickChip.dataset.val]?.syncBuild!==build)quickChip.classList.remove("active");
  paintMoodRecipeHighlight();
  const framing=updateCineFrameChoices(shot,poseObj,count,place);
  updateReactionFeatureChips(poseObj,framing?.effectiveShot||shot,isAfterSex,count);
  paintCustomQuickChips();
  paintSkinBalanceUI();
  syncChipAria();
  syncClothQuickBar();
  paintSelectionSummaries();
  paintStep2Status();
}

function syncChipAria(root){
  (root||document).querySelectorAll(".chip").forEach(chip=>{
    chip.setAttribute("aria-pressed",String(chip.classList.contains("active")||chip.classList.contains("is-default-on")));
    chip.setAttribute("aria-disabled",String(chip.classList.contains("locked")||chip.classList.contains("dimmed")));
  });
}
function paintChip(chip){
  chip.setAttribute("role","button");
  chip.tabIndex=0;
  chip.setAttribute("aria-pressed",String(chip.classList.contains("active")));
  chip.setAttribute("aria-disabled",String(chip.classList.contains("locked")||chip.classList.contains("dimmed")));
  if(chip.dataset.faceSrc)return;
  const raw=(chip.textContent||"").replace(/\s+/g," ").trim();
  if(!raw)return;
  chip.dataset.faceSrc=raw;
  const star=raw.includes("★");
  const base=raw.replace("★추천","").replace("★","").trim();
  const m=chip.dataset.faction?.startsWith("ef:") ? null : base.match(/^(.*)\(([^)]+)\)\s*$/);
  let ko=base,en="";
  if(m){
    const a=m[1].trim(),b=m[2].trim();
    const ascii=x=>/^[\x00-\x7F]+$/.test(x);
    if(a&&ascii(a)&&!ascii(b)){ko=b;en=a;}
    else if(a){ko=a;en=b;}
    else ko=b;
  }
  chip.replaceChildren();
  const koEl=document.createElement("span");koEl.className="ko";koEl.textContent=ko+(star?" ★":"");
  chip.appendChild(koEl);
  if(en){const enEl=document.createElement("span");enEl.className="en";enEl.textContent=en;chip.appendChild(enEl);}
}
function paintChips(root){(root||document).querySelectorAll(".chip").forEach(paintChip);}
function showPane(name,root=document){
  root.querySelectorAll("#step2-seg .seg-btn").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-pane")===name);});
  root.querySelectorAll("#step2-panes .pane").forEach(function(p){p.classList.toggle("on",p.getAttribute("data-pane")===name);});
}

const TONE_WEIGHT_MAP = [
  {label:"노멀", weight:0, partnerInsert:"", partnerNonInsert:"", after:"", solo:""},
  {label:"노멀", weight:0, partnerInsert:"", partnerNonInsert:"", after:"", solo:""},
  {label:"노멀", weight:0, partnerInsert:"", partnerNonInsert:"", after:"", solo:""},
  {label:"하드 1.25", weight:1.25, partnerInsert:"rough sex, intense, dominant", partnerNonInsert:"rough, intense, dominant", after:"aftermath, disheveled, messy", solo:"intense, urgent"},
  {label:"극하드 1.5", weight:1.5, partnerInsert:"rough sex, intense, dominant", partnerNonInsert:"rough, intense, dominant", after:"aftermath, disheveled, messy, trembling", solo:"intense, frantic, trembling"}
];

const TIER_NSFW_WEIGHT = {"3":"1.25","4":"1.25","5":"1.25","6":"1.25"};
const DEFAULT_SLIDER_VALUES={tone:"2",tier:"5",fluid:"0",sweat:"0",motion:"2",expr:"0"};
function updateSliderLabels(root=document){
  const node=id=>root.querySelector("#"+id);
  const tierVal=node("rng-tier").value;
  const tierMap={
    "3":"3단계 · 은은함 (1.0x)",
    "4":"4단계 · 선명함 (1.15x)",
    "5":"5단계 · 강함 · 기본 (1.3x)",
    "6":"6단계 · 극대화 (1.45x)"
  };
  node("val-tier").textContent=tierMap[tierVal];
  const fluidIdx=Number(node("rng-fluid").value);
  node("val-fluid").textContent=(FLUID_STAGE_SPEC[fluidIdx]||FLUID_STAGE_SPEC[2]).label;
  const expression=readExpression(root);
  node("val-expr").textContent=expression.label
    ? expression.label+" · "+EXPR_STAGE_LABELS[expression.level] : EXPR_STAGE_LABELS[0];
  const sweatIdx=Number(node("rng-sweat").value);
  node("val-sweat").textContent=SWEAT_WEIGHT_MAP[sweatIdx].label;
  const motionIdx=Number(node("rng-motion").value);
  node("val-motion").textContent=MOTION_WEIGHT_MAP[motionIdx].label;
  const toneIdx=Number(node("rng-tone").value);
  node("val-tone").textContent=(TONE_WEIGHT_MAP[toneIdx]||TONE_WEIGHT_MAP[2]).label;
}

function updateOptionsByCount(
  preferredPose=getActiveSingle("group-pose-preset"),preferredShot=getActiveSingle("group-shot")
){
  if(POSE_BASE5_TEST_MODE){
    const allowedCounts=new Set(["solo","1:1","1:2","1:3","1:4","1:5","tentacles"]);
    document.querySelectorAll("#group-count .chip").forEach(c=>{
      const ok=allowedCounts.has(c.dataset.val);
      c.classList.toggle("hidden",!ok);c.hidden=!ok;
      if(!ok)c.classList.remove("active");
    });
    if(!allowedCounts.has(getActiveSingle("group-count"))){
      chipByVal("#group-count .chip","1:1")?.classList.add("active");
    }
    document.querySelectorAll("#group-scene-phase .chip").forEach(c=>{
      const isAct=c.dataset.val==="active";
      c.classList.toggle("hidden",!isAct);c.hidden=!isAct;
      if(!isAct)c.classList.remove("active");
    });
    if(getActiveSingle("group-scene-phase")!=="active"){
      chipByVal("#group-scene-phase .chip","active")?.classList.add("active");
    }
  }
  const count=getActiveSingle("group-count");
  const phase=getActiveSingle("group-scene-phase");
  const badgeMap={tentacles:"촉수 · 1girl",solo:"1girl 단독 모드","1:1":"1:1 커플 모드","1:2":"1:2 (3인) 모드","1:3":"1:3 (4인) 다인원 모드","1:4":"1:4 (5인) 다인원 모드","1:5":"1:5 (6인) 최대 구도","2:0":"백합 2:0 모드","2:1":"FFM 2:1 (3인) 모드"};
  document.getElementById("badge-step2").textContent=badgeMap[count]||"인원 미선택";
  const poseContainer=document.getElementById("group-pose-preset");
  paintPoseVariationToggle(document,showPoseVariations,!POSE_BASE5_TEST_MODE&&count==="1:1"&&phase==="active");
  poseContainer.replaceChildren();
  if(!count){
    renderEmptyNotice(poseContainer,"먼저 1-2. 등장 인원을 선택하면 체위 목록이 표시됩니다.");
    const button=document.createElement("button");
    button.type="button";
    button.className="mini";
    button.textContent="1-2. 인원 선택으로 이동 ↑";
    button.addEventListener("click",()=>revealSelection("group-count","center"));
    const notice=poseContainer.firstElementChild;
    notice.classList.add("inline-action");
    notice.appendChild(button);
  }else if(!phase){
    renderEmptyNotice(poseContainer,"진행 시점(본게임 진행 중 또는 사후 여운)을 선택하면 체위 목록이 표시됩니다.");
  }
  const poses=getPoseList();
  const favorites=new Set(readFavorites().poses);
  const ordered=POSE_BASE5_TEST_MODE?poses:[...poses.filter(p=>favorites.has(p.id)),...poses.filter(p=>!favorites.has(p.id))];
  const poseOvAll=(typeof readPromptOverrides==="function"?readPromptOverrides()?.poses:null)||{};
  for(const pose of ordered){
    const effLabel=(poseOvAll[pose.id]&&typeof poseOvAll[pose.id].label==="string"&&poseOvAll[pose.id].label.trim())||pose.label;
    const chip=document.createElement("div");
    chip.className="chip"+(pose.id===preferredPose?" active":"")+(favorites.has(pose.id)?" is-fav":"");
    chip.dataset.val=pose.id;
    chip.dataset.label=effLabel;
    chip.textContent=effLabel;
    poseContainer.appendChild(chip);
    paintChip(chip);
  }
  applyPoseFilter();
  renderShots(preferredShot);
  syncFavButtons();
}

function clearCrossConflicts(val){
  const nodes=document.querySelectorAll("#group-helpless .chip.active, #group-bind .chip.active, #group-tough .chip.active, #group-extremity .chip.active, #group-female-hand .chip.active");
  CONFLICT_GROUPS.forEach(function(group){
    if(group.indexOf(val)===-1)return;
    nodes.forEach(function(c){
      const other=c.getAttribute("data-val");
      if(other!==val&&group.indexOf(other)!==-1)c.classList.remove("active");
    });
  });
}

function setupChips(containerId,isRadio=false,onChangeCallback=null){
  const container=document.getElementById(containerId);
  container.addEventListener('click',(e)=>{
    const chip=e.target.closest('.chip');
    if(!chip||chip.hidden||chip.classList.contains('hidden')||chip.classList.contains('filtered')||chip.classList.contains('locked')||chip.classList.contains('dimmed'))return;
    if(containerId==="group-male-quick"&&chip.classList.contains("active"))return;
    if(containerId==="group-skin-balance"&&chip.dataset.defaultChip==="1"){
      if(!container.querySelector(".chip.active"))return;
      pushUndo();
      clearChips("#group-skin-balance .chip");
      updateAllDynamicFilters();
      generate();
      return;
    }
    const isCurrentlyActive=chip.classList.contains('active');
    const clickedVal=chip.getAttribute('data-val');
    if(isRadio&&isCurrentlyActive&&(containerId==="group-count"||(POSE_BASE5_TEST_MODE&&containerId==="group-scene-phase")))return;
    const touch=containerId==="group-tough"?allocateCurrent(isCurrentlyActive?[]:[clickedVal]):null;
    if(touch?.unassigned.length)return;
    pushUndo();
    if(isRadio){
      container.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
      if(!isCurrentlyActive){
        chip.classList.add('active');
        if(containerId==="group-female-hand"||containerId==="group-extremity")clearCrossConflicts(clickedVal);
        if(containerId==="group-cine-frame"&&CINE_FRAME_PRESETS[clickedVal]?.blocksOverlay)clearChips("#group-overlay .chip");
        if(containerId==="group-male-quick"){
          const build=MALE_QUICK_PRESETS[clickedVal].syncBuild;
          clearChips("#group-male-build .chip");
          chipByVal("#group-male-build .chip",build)?.classList.add("active");
        }
      }
      if(containerId==="group-cine-frame"){
        if(typeof renderShots==="function")renderShots(getActiveSingle("group-shot"));
        if(typeof window!=="undefined")window.rdSyncPitchBars?.();
      }
    }else if(containerId==="group-outfit-addon"){
      lastAutoDroppedAddons.clear();
      const previous=getActiveValues(containerId).filter(value=>value!==clickedVal);
      if(!isCurrentlyActive)previous.push(clickedVal);
      const kept=normalizeOutfitAddons(previous);
      for(const option of container.querySelectorAll(".chip"))option.classList.toggle("active",kept.includes(option.dataset.val));
    }else if(containerId==='group-cloth-state'){
      const val=chip.getAttribute('data-val');
      const defChip=container.querySelector('.chip[data-val="__default__"]');
      if(val==='__default__'){
        container.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
        chip.classList.add('active');
      }else if(val==='nude'){
        const willBeActive=!chip.classList.contains('active');
        container.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
        if(willBeActive)chip.classList.add('active');
        else if(defChip)defChip.classList.add('active');
      }else{
        chip.classList.toggle('active');
        const nudeChip=container.querySelector('.chip[data-val="nude"]');
        if(nudeChip&&chip.classList.contains('active'))nudeChip.classList.remove('active');
        if(defChip){
          const anyReal=[...container.querySelectorAll('.chip.active')].some(c=>c.dataset.val&&c.dataset.val!=='__default__');
          defChip.classList.toggle('active',!anyReal);
        }
        const bottomlessChip=container.querySelector('.chip[data-val="bottomless"]');
        const asideChip=container.querySelector('.chip[data-val="panties aside"]');
        const noPantiesChip=container.querySelector('.chip[data-val="no panties"]');
        const toplessChip=container.querySelector('.chip[data-val="topless"]');
        const shirtLiftChip=container.querySelector('.chip[data-val="shirt lift"]');
        if(val==='bottomless'&&chip.classList.contains('active')){if(asideChip)asideChip.classList.remove('active');if(noPantiesChip)noPantiesChip.classList.remove('active');}
        else if(val==='panties aside'&&chip.classList.contains('active')){if(bottomlessChip)bottomlessChip.classList.remove('active');if(noPantiesChip)noPantiesChip.classList.remove('active');}
        else if(val==='no panties'&&chip.classList.contains('active')){if(bottomlessChip)bottomlessChip.classList.remove('active');if(asideChip)asideChip.classList.remove('active');}
        if(val==='topless'&&chip.classList.contains('active')&&shirtLiftChip)shirtLiftChip.classList.remove('active');
        else if(val==='shirt lift'&&chip.classList.contains('active')&&toplessChip)toplessChip.classList.remove('active');
      }
      updateClothVisibility();
    }else if(touch){
      commitTouches(touch.assign);
      if(!isCurrentlyActive)clearCrossConflicts(clickedVal);
    }else if(containerId==='group-helpless'||containerId==='group-bind'){
      const val=chip.getAttribute('data-val');
      const willActivate=!chip.classList.contains('active');
      if(willActivate){chip.classList.add('active');clearCrossConflicts(val);}
      else chip.classList.remove('active');
    }else{
      chip.classList.toggle('active');
      if(containerId==="group-overlay"&&!isCurrentlyActive&&CINE_FRAME_PRESETS[getActiveSingle("group-cine-frame")]?.blocksOverlay){
        const frame=CINE_FRAME_PRESETS[getActiveSingle("group-cine-frame")];
        clearChips("#group-cine-frame .chip");
        window.rdToast?.("오버레이 선택으로 "+frame.ko+" 연출이 해제됐어요.");
      }
    }
    if(onChangeCallback)onChangeCallback(chip.getAttribute('data-val'));
    updateAllDynamicFilters();generate();
  });
}

document.getElementById("group-style").addEventListener("click",event=>{
  const chip=event.target.closest(".chip");
  if(!chip)return;
  pushUndo();
  if(chip.dataset.add==="1"){

    artEditorNewMode=true;selectedArtId="";pendingExtractedSkin="";
    document.getElementById("art-fold").open=true;
    document.getElementById("art-name").value="";
    document.getElementById("art-paste").value="";
    document.getElementById("art-neg").value="";
    document.getElementById("art-dot-mode").checked=false;
    paintArtStyles();paintArtResult();
  }else{
    const id=chip.dataset.artId;
    artEditorNewMode=false;
    selectedArtId=selectedArtId===id?"":id;
    paintArtStyles();syncArtEditorFromSelection();paintArtResult();paintDotToggle();
  }
  updateAllDynamicFilters();generate();
});
document.getElementById("art-dot-mode").addEventListener("change",()=>{
  const dotCk=document.getElementById("art-dot-mode");
  const negBox=document.getElementById("art-neg");
  const curNeg=negBox.value.trim();
  if(dotCk.checked){
    if(!curNeg||curNeg===NEGATIVE_BA_PROMPT.trim()||curNeg===NEGATIVE_BASE_PROMPT.trim())negBox.value=DOT_NEG;
  }else if(curNeg===DOT_NEG.trim())negBox.value="";
});
document.getElementById("step2-seg").addEventListener("click",function(e){
  const btn=e.target.closest(".seg-btn");
  if(!btn)return;
  showPane(btn.getAttribute("data-pane"));
});
setupChips("group-count",true,()=>{
  const count=getActiveSingle("group-count");
  clearChips("#group-scene-phase .chip");
  if(count)chipByVal("#group-scene-phase .chip","active")?.classList.add("active");
  if(hasMalePartner(count)){
    if(!getActiveSingle("group-male-quick")&&!getActiveSingle("group-male-build")){
      chipByVal("#group-male-quick .chip","default_muscular")?.classList.add("active");
      chipByVal("#group-male-build .chip","muscular")?.classList.add("active");
    }
  }else{
    clearChips("#group-male-quick .chip");
    clearChips("#group-male-build .chip");
    clearChips("#group-male-size .chip");
    clearChips("#group-tough .chip");
    touchAssignments={b1:[],b2:[]};
  }
  updateOptionsByCount();
});
setupChips("group-skin",true,()=>{
  if(getActiveSingle("group-skin")) clearChips("#group-common-outfit .chip");
  renderClothOptions();
});
setupChips("group-common-outfit",true,()=>{
  renderSkinOptions();
});
setupChips("group-male-build",true);
setupChips("group-male-size",true);
setupChips('group-body',true);
setupChips('group-cloth-state',false);
function syncScenePhase(val){
  if(val==='aftersex')document.getElementById('rng-motion').value=0;
  else if(document.getElementById('rng-motion').value==="0")document.getElementById('rng-motion').value=2;
  updateSliderLabels();
  updateOptionsByCount();
}
setupChips("group-scene-phase",true,()=>syncScenePhase(getActiveSingle("group-scene-phase")));
setupChips("group-pose-preset",true,()=>{renderShots();syncFavButtons();});
setupChips("group-shot",true,()=>{_mb411PrevShotObj=typeof getCurrentShot==="function"?getCurrentShot():null;});
setupChips("group-overlay",false);
setupChips('group-lens',true);
setupChips('group-tough',false);
setupChips('group-helpless',false);
setupChips("group-expr-mode",true,()=>{
  const range=document.getElementById("rng-expr");
  if(!getActiveSingle("group-expr-mode"))range.value="0";
  else if(range.value==="0")range.value="3";
  updateSliderLabels();
});
setupChips('group-bind',false);
setupChips('group-fluids',false,()=>{const rf=document.getElementById('rng-fluid');if(rf&&rf.value==='0'&&getActiveValues('group-fluids').length){rf.value='2';updateSliderLabels();}});
setupChips('group-place',true,()=>updateAllDynamicFilters());
setupChips('group-light',true);

function paintAutoRollToggle(root=document,enabled=autoRollTouch) {
  const toggle=root.querySelector("#auto-roll-touch");
  if(!toggle)return;
  toggle.textContent=enabled?"체위 변경 시 접촉 랜덤 켜짐":
    "체위 변경 시 접촉 랜덤 꺼짐";
  toggle.setAttribute("aria-pressed",String(enabled));
}
function setAutoRoll(value) {
  autoRollTouch = !!value;
  paintAutoRollToggle();
}
document.addEventListener("keydown",event => {
  const chip = event.target.closest(".chip");
  if (chip && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    if (!event.repeat) chip.click();
  }
});

document.querySelectorAll('input[type="range"]').forEach(rng=>{
  let gesture = false;
  function begin() { if (!gesture) pushUndo(); gesture = true; }
  rng.addEventListener("pointerdown",begin);
  rng.addEventListener("keydown",event => {
    if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(event.key)) begin();
  });
  for (const type of ["pointerup","pointercancel","keyup","blur"]) rng.addEventListener(type,() => { gesture = false; });
  rng.addEventListener('input',()=>{
    if(rng.id==="rng-expr"){
      if(rng.value==="0")clearChips("#group-expr-mode .chip");
      else if(!getActiveSingle("group-expr-mode"))selectExpressionMode("pleasure");
    }
    updateSliderLabels();
    updateAllDynamicFilters();
    generate();
  });
});

function readStoredActionValues(containerId){
  return Array.from(document.querySelectorAll(`#${containerId} .chip.active`),chip=>chip.dataset.val);
}
function getActiveValues(containerId){
  return Array.from(document.querySelectorAll(`#${containerId} .chip.active`)).filter(isShown).map(chip=>chip.dataset.val).filter(v=>v&&v!=="__default__");
}
function getActiveSingle(containerId){
  const active=Array.from(document.querySelectorAll(`#${containerId} .chip.active`)).find(isShown);
  return active?active.getAttribute('data-val'):'';
}

const NO_PANTIES_DROP_TAGS=new Set(["lace-trimmed panties","panties","bikini bottom"]);

const ONEPIECE_CORE_RE=/\b(?:nun|habit|dress|qipao|china dress|chinese clothes|maid|maid apron|leotard|bodysuit|unitard|swimsuit|kimono|miko|greek clothes|gothic lolita)\b/i;
const GARMENT_COLOR_RE=/\b(black|white|blue|purple|red|pink|yellow|aqua|green|grey|brown|orange)\s+(?:dress|qipao|leotard|bodysuit|swimsuit|kimono)\b/i;
const TORSO_UPPER_RE=/\b(?:shirt|jacket|coat|crop top|tube top|bra|camisole|halterneck|halter shirt|vest|cardigan|sweater|blazer|corset|kimono|bikini top)\b/i;
const TRUE_LOWER_RE=/\b(?:leggings|skirt|miniskirt|microskirt|shorts|pants|sarong|pareo|hakama|bikini bottom|lace-trimmed panties)\b/i;

function isProtectedGarmentTag(tag){
  return /^(?:artist:|style:|copyright:|source#|target#)/i.test(tag);
}

function resolvePartialOnepieceFallback(rawText,keptTags,isTopless,isBottomless){
  if(isTopless===isBottomless)return [];
  const normRaw=String(rawText||"").toLowerCase().replace(/_/g," ");
  if(!ONEPIECE_CORE_RE.test(normRaw))return [];

  const kept=keptTags.map(tag=>tag.toLowerCase().replace(/_/g," ").trim());
  const hasLower=kept.some(tag=>TRUE_LOWER_RE.test(tag)&&!tag.startsWith("no "));
  const hasUpper=kept.some(tag=>TORSO_UPPER_RE.test(tag)&&!tag.startsWith("no "));
  const colorMatch=normRaw.match(GARMENT_COLOR_RE);
  const isMaid=/\b(?:maid|maid dress|maid apron)\b/.test(normRaw);
  const color=colorMatch?colorMatch[1]:isMaid?"black":"";
  const isLeotardOrSwim=/\b(?:leotard|bodysuit|unitard|one-piece swimsuit|school swimsuit|swimsuit)\b/.test(normRaw);
  const isQipao=/\b(?:qipao|china dress|chinese clothes)\b/.test(normRaw);
  const isStrapless=/\b(?:strapless|bare shoulders)\b/.test(normRaw);
  const colored=tag=>color?color+" "+tag:tag;

  const fallback=[];
  if(isTopless&&!hasLower){
    if(isLeotardOrSwim){
      const garment=/\bswimsuit\b/.test(normRaw)?"swimsuit":/\b(?:bodysuit|unitard)\b/.test(normRaw)?"bodysuit":"leotard";
      fallback.push(garment+" around waist");
    }else{
      fallback.push(colored("skirt"));
      if(isMaid&&/\bapron\b/.test(normRaw))fallback.push("waist apron");
    }
  }else if(isBottomless&&!hasUpper){
    if(isMaid)fallback.push(colored("shirt"),"frilled shirt");
    else if(isQipao)fallback.push(colored("shirt"),"mandarin collar");
    else if(isLeotardOrSwim)fallback.push(colored("crop top"));
    else fallback.push(colored(isStrapless?"tube top":"shirt"));
  }
  return fallback.filter(tag=>!kept.includes(tag));
}

function buildEffectiveSkinTags(skinObj,clothStates){
  if(!skinObj)return "";
  if(clothStates.includes("nude"))return skinObj.nudeTags||"";
  const isBottomless=clothStates.includes("bottomless");
  const isTopless=clothStates.includes("topless");
  const isNoPanties=clothStates.includes("no panties");
  const isPantiesAside=clothStates.includes("panties aside");
  const dropPantyhose=isBottomless||isPantiesAside||isNoPanties;
  const raw=String(skinObj.tags||"");
  if(!isBottomless&&!isTopless&&!dropPantyhose)return raw;
  const hasSkirtOrDress=/\b(?:skirt|miniskirt|microskirt|dress|qipao)\b/i.test(raw.replace(/_/g," "));
  const keep=tag=>{
    if(/^(?:artist:|style:|copyright:|source#|target#)/i.test(tag))return true;
    const norm=tag.toLowerCase().replace(/_/g," ").replace(/\s+/g," ");
    const base=norm.replace(/\s*\([^)]+\)$/,"").trim();
    const inSet=set=>set.has(norm)||set.has(base);
    if(isNoPanties&&inSet(NO_PANTIES_DROP_TAGS))return false;
    if((isNoPanties||isPantiesAside)&&hasSkirtOrDress&&(norm==="bike shorts"||base==="bike shorts"))return false;
    return !(isBottomless&&inSet(LOWER_GARMENT_TAGS))&&
           !(isTopless&&inSet(UPPER_GARMENT_TAGS))&&
           !((isTopless||isBottomless)&&inSet(ONEPIECE_GARMENT_TAGS))&&
           !(dropPantyhose&&norm.includes("pantyhose"));
  };
  const out=[];
  const garmentTags=[];
  const keptTags=[];
  for(const token of scanFlatGroups(raw)){
    if(token.type==="malformed"){out.push(token.raw);continue;}
    const body=token.type==="group"?token.body:token.raw;
    const tags=body.split(",").map(tag=>tag.trim()).filter(Boolean);
    garmentTags.push(...tags.filter(tag=>!isProtectedGarmentTag(tag)));
    const filtered=tags.filter(keep);
    if(!filtered.length)continue;
    keptTags.push(...filtered.filter(tag=>!isProtectedGarmentTag(tag)));
    if(token.type!=="group")out.push(...filtered);
    else if(filtered.length===tags.length)out.push(token.raw);
    else out.push(token.weight+"::"+filtered.join(", ")+(/,\s*$/.test(body)?", ":"")+"::");
  }
  return out.concat(resolvePartialOnepieceFallback(garmentTags.join(", "),keptTags,isTopless,isBottomless)).join(", ");
}

// Flat weight groups only. Depth is tracked solely to find the end of invalid nested input.
function scanFlatGroups(text) {
  const marks = /([+-]?(?:\d+(?:\.\d+)?|\.\d+))?::/g;
  const tokens = [];
  let cursor = 0, depth = 0, start = 0, bodyStart = 0, weight = "", nested = false, mark;
  while ((mark = marks.exec(text))) {
    const prefix = text.slice(0, mark.index).trimEnd();
    const after = text.slice(marks.lastIndex);
    const startsAtBoundary = !prefix || prefix.endsWith(",") || prefix.endsWith("::");
    const followedByTagEnd = /^\s*(?:,|$)/.test(after);
    const isOpener = mark[1] !== undefined && startsAtBoundary && (depth === 0 || !followedByTagEnd);
    if (isOpener) {
      if (!depth) {
        if (mark.index > cursor) tokens.push({ type: "plain", raw: text.slice(cursor, mark.index) });
        start = mark.index; bodyStart = marks.lastIndex; weight = mark[1]; nested = false;
      } else nested = true;
      depth++;
    } else if (!depth) {
      return [{ type: "malformed", raw: text }];
    } else if (--depth === 0) {
      cursor = marks.lastIndex;
      tokens.push({
        type: nested ? "malformed" : "group",
        raw: text.slice(start, cursor),
        weight,
        body: text.slice(bodyStart, marks.lastIndex - 2)
      });
    }
  }
  if (depth) tokens.push({ type: "malformed", raw: text.slice(start) });
  else if (cursor < text.length) tokens.push({ type: "plain", raw: text.slice(cursor) });
  return tokens;
}

const HIDE_FACE_FRONT_RE=/\b(?:domino mask|half mask|black mask|face mask|detailed face|face focus|eye focus|face|eyes?|mouth|lips?|pupils?|ahegao|torogao|blush|tears|crying|saliva|saliva trail|drooling|tongue|smile|frown|expression|looking at viewer|looking at mirror|looking back|looking up|looking down|looking at another|eye contact|glasses|semi-rimless eyewear|orange-tinted eyewear|tinted eyewear|eyepatch|visor|black blindfold|blindfold|mouth mask|sharp teeth|forehead mark|forehead jewel|facial|jawline|cum in mouth|cum on face)\b/i;
const HIDE_HIP_ALWAYS_RE=/\b(?:thigh sex|intercrural|thighs together|grinding|imminent penetration|about to penetrate|penis on pussy|facesitting|sitting on face|cunnilingus|pubic hair|ass focus|hip focus|crotch focus|pussy focus|buttocks|penis in pussy|penis in ass|spread legs|legs up|lower body|vaginal penetration|anal penetration|double penetration|simultaneous penetration|simultaneous vaginal and anal penetration|deep insertion|deep anal insertion|vaginal object insertion|anal object insertion|dildo insertion|vaginal dildo|dildo|holding dildo|butt plug|anal beads|sex toy pull|vibrator|egg vibrator|holding sex toy|hitachi magic wand|sex machine|between legs|head between thighs|penis between thighs|after vaginal|after anal|cum in pussy|cum in ass|pussy juice|pussy juice stain|pussy juice trail|female ejaculation|pulled out|penis out|gaping|anal gaping|penis near pussy|penis near ass|wet pussy|creampie|cum on thighs)\b/i;
const HIDE_HIP_NO_PENIS_RE=/\b(?:two distinct penises|deep penetration)\b/i;
const HIDE_HIP_INTERACTION_ALWAYS_RE=/^(?:source|target)#(?:vaginal|anal|thigh sex|footjob|pussyjob|cunnilingus)$/i;
const HIDE_HIP_INTERACTION_NO_PENIS_RE=/^(?:source|target)#penetration$/i;
const HIDE_HEAD_CROP_RE=/\b(?:beanie|red hood|white hood|hood|habit|nun headpiece|veil|hairpin|domino mask|half mask|black mask|face mask|(?:[a-z-]+\s+)?ears|(?:[a-z-]+\s+)?horns|eyewear on head|goggles on head|sunglasses|mask on head|fox mask|head veil|purple veil|witch hat|hat flower|wide-brimmed hat|black hat|tiara|black tiara|laurel crown|beret|black beret|black bucket hat|pickelhaube|shako cap|visor cap|maid headdress|hairband|black hairband|red hairband|frilled hairband|animal ear hairband|headphones|black hood|animal hood|halo|head wings|horns|curled horns|pointy ears|animal ear fluff|animal ears|fox ears|rabbit ears|cat ears|dog ears|wolf ears|goat ears|bear ears|tiger ears|mouse ears|rat ears|horse ears|lion ears|deer ears|cow ears|sheep ears|earrings|tassel earrings|musical note earrings|ear piercing|earpiece|hair ornament|triangle hair ornament|clover hair ornament|x hair ornament|sphere hair ornament|butterfly hair ornament|hairclip|red hairclip|hair bow|black hair bow|hair ribbon|black ribbon|red ribbon|black ribbons|hair flower|hair rings|bangs|blunt bangs|swept bangs|parted bangs|ahoge|hair intakes|sidelocks|messy hair|headband)\b/i;
const EYE_COVER_RE=/\b(?:covered eyes|black blindfold|blindfold|visor)\b/i;
const EYE_CONFLICT_RE=/\b(?:diamond-shaped pupils|heart-shaped pupils|rolling eyes|empty eyes|slit pupils|eye contact)\b/i;
const BARE_SKIN_BIAS_LEGACY_RE=/\b(?:detailed skin|shiny skin|soft skin|skindentation|wet skin|glistening skin|glossy skin)\b/i;
const BARE_SKIN_BIAS_RE=/\b(?:detailed skin|shiny skin|soft skin|smooth skin|skindentation|wet skin|glistening skin|glossy skin)\b/i;

function getEffectiveCharBase(char,skin){
  return !skin?.isCommon&&skin?.baseTagsOverride ? skin.baseTagsOverride : char?.baseTags||"";
}

const EYE_CONFLICT_AUDIT_REASON="눈 가림(안대·바이저·선글라스) 충돌";

function dropEyeConflicts(text,onDrop=null){
  return filterPromptTags(text,tag=>{
    const keep=/^(?:source|target)#/i.test(tag)||!EYE_CONFLICT_RE.test(tag.replace(/_/g," "));
    if(!keep)onDrop?.(tag,EYE_CONFLICT_AUDIT_REASON);
    return keep;
  });
}

function filterPromptTags(text,keep,tokens=scanFlatGroups(text)){
  const out=[];
  for(const token of tokens){
    if(token.type==="malformed"){out.push(token.raw);continue;}
    const body=token.type==="plain"?token.raw:token.body;
    const tags=body.split(",").map(tag=>tag.trim()).filter(Boolean);
    const kept=tags.filter(tag=>/^(?:artist:|style:|copyright:)/i.test(tag)||keep(tag));
    if(!kept.length)continue;
    if(token.type==="plain")out.push(...kept);
    else if(kept.length===tags.length)out.push(token.raw);
    else out.push(token.weight+"::"+kept.join(", ")+(/,\s*$/.test(body)?", ":"")+"::");
  }
  return out.join(", ");
}

function stripHiddenSubjectFeatures(text,shotObj,opts={},onDrop=null){
  if(!text||!shotObj)return text||"";
  const tokens=scanFlatGroups(text);
  for(const token of tokens)if(token.type==="malformed")console.warn("[stripHiddenSubjectFeatures] Malformed weight group preserved",token.raw);
  const dist=shotObj.distTag||"";
  const isFullOrWide=/\b(?:full body|wide shot)\b/i.test(dist);
  const isSide=/\bfrom side\b/i.test(shotObj.angleTag||"");
  const penisVisible=Boolean(opts.penisVisible);
  return filterPromptTags(text,tag=>{
    const reject=reason=>{
      onDrop?.(tag,reason);
      return false;
    };
    const norm=tag.trim().replace(/_/g," ").replace(/\s+/g," ");
    if(/^(?:source|target)#/i.test(norm)){
      if(!shotObj.hideHip)return true;
      if(HIDE_HIP_INTERACTION_ALWAYS_RE.test(norm))return reject("하체 차폐(hideHip)");
      if(!penisVisible&&HIDE_HIP_INTERACTION_NO_PENIS_RE.test(norm))return reject("하체 차폐(hideHip)");
      return true;
    }
    if(/\b(?:back of head|knees to chest|face out of frame|head out of frame|cropped head|faceless male|eyes in shadow)\b/i.test(norm))return true;
    if(norm.toLowerCase()==="body blush")return dist!==CROP.FACE||reject("샷 포커스 정규화");
    const cameraLookingUp=opts.allowCameraLookingUp&&/^looking up$/i.test(norm);
    if(shotObj.hideFace&&!cameraLookingUp&&(HIDE_FACE_FRONT_RE.test(norm)||norm.toLowerCase()==="goggles"))return reject("얼굴 차폐(hideFace)");
    if(shotObj.isCrop&&shotObj.hideFace&&HIDE_HEAD_CROP_RE.test(norm))return reject("초근접 두부 차폐(isCrop)");
    if(shotObj.hideChest&&/\b(?:small breasts|medium breasts|large breasts|breasts?|boobs|nipples?|areolae|cleavage|sideboob|underboob|flat chest|bare chest|chest focus|bosom|lactation)\b/i.test(norm))return reject("가슴 차폐(hideChest)");
    if(shotObj.hideChest&&shotObj.hideHip&&/\bcum on body\b/i.test(norm))return reject("하체 차폐(hideHip)");
    if(shotObj.hideHip&&(HIDE_HIP_ALWAYS_RE.test(norm)||(!penisVisible&&HIDE_HIP_NO_PENIS_RE.test(norm))))return reject("하체 차폐(hideHip)");
    if(shotObj.isCrop&&shotObj.hideHip&&/\b(?:skirt|miniskirt|pleated skirt|pencil skirt|pants|jeans|shorts|hotpants|leggings|tights|pantyhose|stockings|thighhighs|kneehighs|socks|garter belt|garter straps|panties|underwear|bikini bottom)\b/i.test(norm))return reject("상반신 크롭 하의 정리");
    if(!shotObj.fullTight&&!shotObj.keepFocusTags&&dist!==CROP.CROTCH&&dist!==CROP.ASS&&/\b(?:crotch focus|pussy focus)\b/i.test(norm))return reject("샷 포커스 정규화");
    if(!shotObj.fullTight&&!shotObj.keepFocusTags&&dist!==CROP.ASS&&(shotObj.isCrop||isFullOrWide||isSide)&&/\b(?:ass focus|hip focus)\b/i.test(norm))return reject("샷 포커스 정규화");
    if(dist!==CROP.BREAST&&(shotObj.isCrop||isFullOrWide)&&/\bbreast focus\b/i.test(norm))return reject("샷 포커스 정규화");
    if(shotObj.cameraCard&&shotObj.showFeet===false&&/\b(?:boots?|high heel boots?|knee boots?|thigh boots?|shoes?|heels?|high heels?|sneakers?|loafers?|sandals?|slippers?|footwear)\b/i.test(norm))return reject("반신 샷 하단 신발 정리");
    return true;
  },tokens);
}

const CAMERA_TAGS = new Set(["from front","from side","from behind","from above","from below","high angle","pov","dutch angle","pov crotch"]);
function stripCameraTags(str){
  if(!str)return "";
  return str.split(",").map(function(t){return t.trim();}).filter(function(t){return t&&!CAMERA_TAGS.has(t);}).join(", ");
}
const HARD_REACT_TAGS = new Set(["ahegao","torogao","fucked silly","rolling eyes","heart-shaped pupils","tongue out","drooling","trembling","twitching","female orgasm","curled toes","arched back"]);
const TIER_HARD_WEIGHT = {"0":1,"1":1,"2":1,"3":1.25,"4":1.25,"5":1.5,"6":1.5};
function formatHelpless(tags,tier,hideFace,stabilizeWeights){
  const exprEl=typeof document!=="undefined"?document.getElementById("rng-expr"):null;
  const exprKey=exprEl?String(exprEl.value||"0"):String(tier);
  const rawWeight=TIER_HARD_WEIGHT[exprKey]||1;
  const w=stabilizeWeights?Math.min(rawWeight,1.15):rawWeight;
  const merged=[...(tags||[])];
  if(typeof document!=="undefined"&&typeof getCurrentPoseObj==="function"&&typeof evaluateExtremityRules==="function"){
    const pose=getCurrentPoseObj();
    if(pose){
      const shot=typeof getCurrentShot==="function"?getCurrentShot():null;
      const isAfter=typeof getActiveSingle==="function"&&getActiveSingle("group-scene-phase")==="aftersex";
      const toneIdx=Number(document.getElementById("rng-tone")?.value||2);
      const motionIdx=Number(document.getElementById("rng-motion")?.value||0);
      const rules=evaluateExtremityRules({shot,pose,isAfterSex:isAfter,isPulledOut:typeof isPulledOutFor==="function"?isPulledOutFor(pose):false,helplessTags:merged});
      const pushAuto=t=>{if(t&&!merged.includes(t))merged.push(t);};
      if(toneIdx>=3&&rules["body blush"])pushAuto("body blush");
      if(toneIdx>=3&&rules["arched back"])pushAuto("arched back");
      if(toneIdx>=4&&rules["stomach bulge"])pushAuto("stomach bulge");
      if(motionIdx>=2&&!isAfter)pushAuto("trembling");
      if(motionIdx>=3&&!isAfter){
        pushAuto("twitching");
        if(rules["curled toes"])pushAuto("curled toes");
      }
    }
  }
  return merged.filter(t=>!(hideFace&&FACE_ONLY_TAGS.has(t))).map(t=>{
    if(!HARD_REACT_TAGS.has(t)||w<=1)return t;
    return w+"::"+t+"::";
  });
}

function hasUnbalancedDelimiters(text){
  const s=String(text||"");
  const stack=[];
  const pairs={")":"(","]":"[","}":"{"};
  for(let i=0;i<s.length;i++){
    const ch=s[i];
    if(ch==="\\"&&i+1<s.length){i++;continue;}
    if(ch==="("||ch==="["||ch==="{")stack.push(ch);
    else if(pairs[ch]){if(stack.pop()!==pairs[ch])return true;}
  }
  if(stack.length)return true;
  return scanFlatGroups(s).some(atom=>atom.type==="malformed");
}
function dedupePrompt(text){
  const normalizedInput=String(text||"").replace(/\r?\n+/g,", ");
  const atoms=scanFlatGroups(normalizedInput);
  const normKey=tag=>typeof normalizeFeatureTag==="function"?normalizeFeatureTag(tag):String(tag||"").toLowerCase().replace(/_/g," ").replace(/\s+/g," ").trim();
  const weightedInnerKeys=new Set();
  for(const atom of atoms){
    if(atom.type!=="group")continue;
    for(const part of atom.body.split(",")){
      const k=normKey(part);
      if(k)weightedInnerKeys.add(k);
    }
  }
  const seenGroupKeys=new Set(),seenPlainKeys=new Set(),seenGroups=new Set(),out=[];
  for(const atom of atoms){
    if(atom.type==="group"){
      if(seenGroups.has(atom.raw))continue;
      const parts=atom.body.split(",").map(p=>p.trim().replace(/\s+/g," ")).filter(Boolean);
      const kept=[];
      for(const part of parts){
        const k=normKey(part);
        if(!k||seenGroupKeys.has(k))continue;
        seenGroupKeys.add(k);
        kept.push(part);
      }
      if(!kept.length)continue;
      seenGroups.add(atom.raw);
      if(kept.length===parts.length)out.push(atom.raw);
      else out.push(atom.weight+"::"+kept.join(", ")+"::");
      continue;
    }
    if(atom.type==="malformed"){
      for(const part of atom.raw.split(",")){
        const tag=part.replace(/-?\d+(?:\.\d+)?::|::/g,"").trim().replace(/\s+/g," ");
        const k=normKey(tag);
        if(!tag||!k||seenPlainKeys.has(k)||weightedInnerKeys.has(k))continue;
        seenPlainKeys.add(k);
        out.push(tag);
      }
      continue;
    }
    for(const part of atom.raw.split(",")){
      const tag=part.trim().replace(/\s+/g," ");
      const k=normKey(tag);
      if(!tag||!k||seenPlainKeys.has(k)||weightedInnerKeys.has(k))continue;
      seenPlainKeys.add(k);
      out.push(tag);
    }
  }
  return out.join(", ");
}

function recipeFamily(pose,isAfter){
  const id=(pose&&pose.id)||"";
  if(isAfter)return "after";
  if(id==="1v1-facesitting")return "cunnilingus";
  if(/foreplay-wall-pin|glass-press/.test(id))return "wall";
  if(id==="1v1-mirror-standing")return "doggy";
  if(/car-backseat|rev-missionary/.test(id))return "cowgirl";
  if(/foreplay-tip|foreplay-intercrural/.test(id))return "rub";
  if(/foreplay-grope|foreplay-surround|foreplay-press/.test(id))return "missionary";
  if(/^1v5-/.test(id))return POSE_SHOT_CONFIG[id]?.insertType==="dp"?"dp":"missionary";
  if(/cunnilingus/.test(id))return "cunnilingus";
  if(/paizuri/.test(id))return "paizuri";
  if(/oral|irrumatio|fellatio/.test(id))return "oral";
  if(/doggy|prone|anal|spit/.test(id))return "doggy";
  if(/wall/.test(id))return "wall";
  if(/desk/.test(id))return "desk";
  if(/dp/.test(id))return "dp";
  if(/cowgirl/.test(id))return "cowgirl";
  if(/missionary|lotus|spoon/.test(id))return "missionary";
  if(/wand|machine|vibrator|beads|plug|dildo-use/.test(id))return "toy";
  if(/bukkake/.test(id))return "bukkake";
  if(/handjob|footjob|thigh|pussyjob/.test(id))return "rub";
  if(/suspend/.test(id))return "carry";
  return "solo";
}

function currentRecipe(){
  const pose=getCurrentPoseObj()||{};
  const isAfter=getActiveSingle("group-scene-phase")==="aftersex";
  const list=ROLL_RECIPES[recipeFamily(pose,isAfter)]||ROLL_RECIPES.solo;
  return list[randInt(0,list.length-1)];
}

const TAG_ALIASES = {"squirting":"female ejaculation","cumstring":"cumdrip, cum string","grabbing sheet":"sheet grab","grabbing another's breasts":"grabbing another's breast","neon lighting":"neon lights","fluorescent lighting":"fluorescent lamp","rim lighting":"backlighting, silhouette","medium shot":"upper body","dark, dim lighting, dark background":"dark, black background, dim lighting, flashlight"};
function resolveSavedTag(val){
  if(val==null)return val;
  if(Object.prototype.hasOwnProperty.call(TAG_ALIASES,val))return TAG_ALIASES[val];
  return val;
}

const QUALITY_TAGS = {"masterpiece":1,"best quality":1,"high quality":1,"amazing quality":1,"good quality":1,"absurdres":1,"highres":1,"very aesthetic":1,"aesthetic":1,"ultra-detailed":1,"incredibly absurdres":1,"newest":1,"pixel art":1,"photorealistic":1,"blender (medium)":1,"high complexity":1,"low complexity":1,"medium complexity":1,"ultra complexity":1};
function unwrapArtToken(raw){
  let t=String(raw||"").trim().replace(/^[\[\{]+|[\]\}]+$/g,"");
  let weight=null,weightText=null;
  const wm=t.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))::([\s\S]+)::$/);
  if(wm){weightText=wm[1];weight=Number(wm[1]);t=wm[2].trim();}
  else{
    const pm=t.match(/^\((.+):([+-]?(?:\d+(?:\.\d+)?|\.\d+))\)$/);
    if(pm){t=pm[1].trim();weightText=pm[2];weight=Number(pm[2]);}
  }
  return {t:t,weight:weight,weightText:weightText};
}
function expandArtChunks(raw){
  const chunks=[];
  const s=String(raw||"");
  const re=/([+-]?(?:\d+(?:\.\d+)?|\.\d+))::([\s\S]*?)::/g;
  let last=0,m;
  while((m=re.exec(s))){
    s.slice(last,m.index).split(/[\n,]+/).forEach(function(c){if(c.trim())chunks.push(c.trim());});
    m[2].split(",").forEach(function(part){const t=part.trim();if(t)chunks.push(m[1]+"::"+t+"::");});
    last=m.index+m[0].length;
  }
  s.slice(last).split(/[\n,]+/).forEach(function(c){if(c.trim())chunks.push(c.trim());});
  return chunks;
}
function parseArtPaste(raw){
  const artists=[],quality=[],seen={};
  expandArtChunks(raw).forEach(function(chunk){
    const got=unwrapArtToken(chunk);
    const t=got.t;
    if(!t)return;
    const key=t.toLowerCase();
    if(seen[key])return;
    if(/^artist:/i.test(t)&&!/collaboration|artist name|^artist unknown/i.test(t)){
      seen[key]=1;
      let w=got.weight;
      artists.push(w!=null?(got.weightText+"::"+t+"::"):t);
    }else if(QUALITY_TAGS[key]){seen[key]=1;quality.push(key);}
  });
  return {artists:artists,quality:quality};
}

const STYLE_TAGS = {"pastel colors":1,"soft colors":1,"muted tones":1,"muted colors":1,"high contrast":1,"flat colors":1,"flat color":1,"limited palette":1,"spot coloring":1,"partially colored":1,"dithering":1,"aliasing":1,"cinematic lighting":1,"best illustration":1,"novel illustration":1,"solo artist":1,"clean lineart":1,"thin outline":1,"thick outlines":1};
const STYLE_DROP = {"mosaic":1,"mosaic censoring":1,"bar censor":1};
const CONTENT_DROP = {"futanari":1,"pubic hair":1,"dark areolae":1,"tanlines":1,"tan lines":1};
const RATING_KEEP = {"nsfw":1,"uncensored":1,"rating:explicit":1,"rating:questionable":1,"rating:safe":1,"rating:sensitive":1};
function normTag(t){return String(t||"").replace(/_/g," ").replace(/\s+/g," ").replace(/\(\s+/g,"(").replace(/\s+\)/g,")").trim();}
function stylePiece(got,t,dotForm){
  if(got.weight==null)return t;
  const body=dotForm?String(t).trim().replace(/\s+/g,"_"):t;
  return got.weightText+"::"+body+"::";
}
function isStyleKeep(key){
  if(!key)return false;
  if(QUALITY_TAGS[key]||STYLE_TAGS[key])return true;
  if(/^year \d{4}$/.test(key))return true;
  if(key==="no text")return true;
  return false;
}
function extractStylePaste(raw,dotForm){
  const artists=[],quality=[],kept=[],negKeys={},seen={};
  const s=String(raw||"");
  const isKeepArtist=key=>/^artist:/i.test(key)&&!/collaboration|artist name|^artist unknown/i.test(key);
  const normWeightText=wt=>{
    const str=String(wt||"");
    if(str.startsWith("."))return "0"+str;
    if(str.startsWith("-."))return "-0"+str.slice(1);
    if(str.startsWith("+."))return "+0"+str.slice(1);
    return str;
  };
  function pushPlain(text){
    text.split(/[\n,]+/).forEach(function(c){
      const t=normTag(c);
      if(!t)return;
      const key=t.toLowerCase();
      if(seen[key]||RATING_KEEP[key]||STYLE_DROP[key])return;
      if(isKeepArtist(key)){
        seen[key]=1;
        const out=dotForm?t.replace(/\s+/g,"_"):t;
        artists.push(out);
        kept.push(out);
        return;
      }
      if(!/^style:/i.test(key)&&!isStyleKeep(key))return;
      seen[key]=1;
      const out=dotForm?key.replace(/\s+/g,"_"):key;
      quality.push(out);
      kept.push(out);
    });
  }
  function emitGroup(weightText,parts){
    const wNorm=normWeightText(weightText);
    const weight=Number(wNorm);
    if(!Number.isFinite(weight))return;
    const usable=[];
    parts.forEach(function(part){
      const t=normTag(part);
      if(!t)return;
      const key=t.toLowerCase();
      if(RATING_KEEP[key])return;
      if(weight>=0&&!isKeepArtist(key)&&!/^style:/i.test(key)&&!isStyleKeep(key))return;
      usable.push(t);
    });
    if(!usable.length)return;
    if(weight<0)usable.forEach(function(t){negKeys[t.toLowerCase()]=1;});
    const body=usable.map(function(t){return dotForm?t.replace(/\s+/g,"_"):t;}).join(", ");
    const piece=wNorm+"::"+body+"::";
    const sig=piece.toLowerCase();
    if(!seen[sig]){
      seen[sig]=1;
      const onlyArtist=usable.length===1&&isKeepArtist(usable[0].toLowerCase());
      if(onlyArtist)artists.push(piece);
      else quality.push(piece);
      kept.push(piece);
    }
  }
  function scanStyleMalformed(rawText){
    const marks=/([+-]?(?:\d+(?:\.\d+)?|\.\d+))?::/g;
    const stack=[];
    let cursor=0,mark;
    while((mark=marks.exec(rawText))){
      const before=rawText.slice(cursor,mark.index);
      const prefix=rawText.slice(0,mark.index).trimEnd();
      const after=rawText.slice(marks.lastIndex);
      const startsAtBoundary=!prefix||prefix.endsWith(",")||prefix.endsWith("::");
      const followedByTagEnd=/^\s*(?:,|$)/.test(after);
      const isOpener=mark[1]!==undefined&&startsAtBoundary&&(!stack.length||!followedByTagEnd);
      const chunk=isOpener||mark[1]===undefined?before:before+mark[1];
      if(stack.length){
        chunk.split(/[\n,]+/).forEach(function(c){if(c.trim())stack[stack.length-1].parts.push(c);});
      }else{
        pushPlain(chunk);
      }
      if(isOpener){
        if(stack.length<32)stack.push({weightText:mark[1],parts:[]});
      }else if(stack.length){
        const g=stack.pop();
        emitGroup(g.weightText,g.parts);
      }
      cursor=marks.lastIndex;
    }
    const tail=rawText.slice(cursor);
    if(stack.length){
      tail.split(/[\n,]+/).forEach(function(c){if(c.trim())stack[stack.length-1].parts.push(c);});
      while(stack.length){
        const g=stack.pop();
        emitGroup(g.weightText,g.parts);
      }
    }else{
      pushPlain(tail);
    }
  }
  for(const tok of scanFlatGroups(s)){
    if(tok.type==="plain")pushPlain(tok.raw);
    else if(tok.type==="group")emitGroup(tok.weight,tok.body.split(","));
    else if(tok.type==="malformed"&&tok.raw)scanStyleMalformed(tok.raw);
  }
  return {artists:artists,quality:quality,kept:kept,negKeys:negKeys};
}
function extractSkin(raw){
  const m=String(raw||"").match(/character\s*1\s*prompt\s*:([\s\S]*?)(?:character\s*[2-9]\s*prompt\s*:|undesired content\s*:|$)/i);
  if(!m)return "";
  const out=[],seen={};
  m[1].split(/[\n,]+/).forEach(function(c){
    const t=c.trim();
    if(!t||/sweat/i.test(t))return;
    if(!/skin|gloss|texture|silky|luminous|oily|smooth/i.test(t))return;
    const key=t.toLowerCase();
    if(seen[key])return;
    seen[key]=1;
    out.push(t);
  });
  return out.join(", ");
}
function cleanNegText(raw,negKeys,hasPixel){
  const out=[],seen={};
  const src=String(raw||"").replace(/character\s*\d+\s*prompt\s*:[\s\S]*?(?=character\s*\d+\s*prompt\s*:|$)/gi,"").replace(/\.(?!\d)\s*/g,", ");
  expandArtChunks(src).forEach(function(chunk){
    const got=unwrapArtToken(chunk);
    const t=normTag(got.t);
    if(!t)return;
    const key=t.toLowerCase();
    if(seen[key])return;
    if(negKeys&&negKeys[key])return;
    if(CONTENT_DROP[key])return;
    if(hasPixel&&(key==="sprite art"||key==="aliasing"))return;
    if(/^(software|source|request type|simplified|raw parameters|description|prompt|character \d+ prompt)$/i.test(key))return;
    seen[key]=1;
    out.push(got.weight==null?t:stylePiece(got,t,hasPixel));
  });
  return out.join(", ");
}
function splitDump(raw){
  let s=String(raw||"").replace(/\r/g,"");
  let neg="";
  const um=s.match(/undesired content\s*:|negative prompt\s*:/i);
  if(um){neg=s.slice(um.index+um[0].length);s=s.slice(0,um.index);}
  const pm=s.match(/(?:^|\n)\s*prompt\s*:/i);
  if(pm)s=s.slice(pm.index+pm[0].length);
  else{const dm=s.match(/description\s*:/i);if(dm)s=s.slice(dm.index+dm[0].length);}
  return {pos:s,neg:neg};
}
function appendStyleNeg(neg,extra){
  if(!extra)return neg;
  const have={};
  expandArtChunks(neg).forEach(function(chunk){
    const inner=normTag(unwrapArtToken(chunk).t).toLowerCase();
    if(inner)have[inner]=1;
  });
  const add=[];
  expandArtChunks(extra).forEach(function(chunk){
    const got=unwrapArtToken(chunk);
    const t=normTag(got.t);
    const key=t.toLowerCase();
    if(!key||have[key])return;
    have[key]=1;
    add.push(stylePiece(got,t));
  });
  if(!add.length)return neg;
  return neg+", "+add.join(", ");
}
const ARTIST_VAULT_KEY = "nai_artist_vault_v1";
/* v2.9: 아카라이브 작가 242명 (번호 = 원본 목록 순서). 세 번째 값 1 = 반실사 */
/* v3.36.0: 2,112명 작가 도감 폐기 → 18종 실전 검증 화풍팩으로 대체 */
const ARCA_ARTISTS_V29 = [];
const ARCA_DEFAULT_FAV_NOS_V29 = new Set([18, 19, 33, 39, 116, 158, 315, 369, 552, 566, 676, 765, 1099, 1229, 1335, 1493, 2000, 2020]);
/* v2.8까지의 기본 작가(프리셋 추출 + v3.67 100명 풀). 이전 저장소에서 이 목록만 걷어내고 직접 추가한 작가는 유지 */
const LEGACY_BUILTIN_ARTIST_KEYS_V29 = new Set(["artist:waterkuma","artist:lam (ramdayo)","artist:yoneyama mai","artist:neco","artist:ask (askzy)","artist:ciloranko","artist:liduke","artist:yyb","artist:alchemaniac","artist:gomzi","artist:ichisaku","artist:some1else45","artist:modare","artist:distr","artist:zhibuji loom","artist:timbougami","artist:au (d elete)","artist:starshadowmagician","artist:doremi (doremi4704)","artist:iris yi","artist:mikokomiyazawa","artist:ahiru tokotoko","artist:asutora","artist:nikumaru","artist:u u zan","artist:u35","artist:manarou","artist:healthyman","artist:maki keigo","artist:tianliang duohe fangdongye","artist:wolrero","artist:murata yuusuke","artist:namaonpa","artist:bee (deadflow)","artist:solipsist","artist:brekkist","artist:xipa","artist:senri (senri sen)","artist:tsukino (nakajimaseiki)","artist:reia 76","artist:sardine (kjr0313)","artist:wlop","artist:rella","artist:akakura","artist:kawakami rokkaku","artist:kantoku","artist:tiv","artist:tony taka","artist:mignon","artist:kotoyama","artist:jp06","artist:misumi (niku-kyu)","artist:necomi","artist:momoko (momopoco)","artist:kani biimu","artist:ogipote","artist:kazuharu kina","artist:nardack","artist:fuzichoco","artist:hiten (hitenkei)","artist:torino aqua","artist:toosaka asagi","artist:wada arco","artist:ke-ta","artist:chen bin","artist:atdan","artist:ningen mame","artist:maccha (mochancc)","artist:nixeu","artist:rolua","artist:cogecha","artist:myung yi","artist:rurudo","artist:sheya","artist:anmi","artist:oharu-chan","artist:mochizuki kei","artist:shiratama (shiratamaco)","artist:wasabi (sekai)","artist:sakura oriko","artist:hoshi (snacherubi)","artist:kedama milk","artist:koahri","artist:miruto netsuki","artist:namanie","artist:kamiya yuu","artist:kinty","artist:fkey","artist:haoni","artist:asanagi","artist:fakepucco","artist:neocoill","artist:nyantcha","artist:greem bang","artist:ramanda","artist:mdf an","artist:ebora","artist:as109","artist:dishwasher1910","artist:mx2j","artist:spacezin","artist:pottsness","artist:z.taiga","artist:gogalking","artist:quasarcake","artist:kishiyo","artist:dsmile","artist:lack","artist:swav","artist:semi (p-poco)","artist:rorobomb","artist:wanke","artist:iuui","artist:kuroboshi kouhaku","artist:namyo","artist:doradorakingyo","artist:mian lang","artist:minaba hideo","artist:mika pikazo","artist:tabi (tabisumika)"]);
const ARTIST_V29_SEED_KEY = "nai_v33515_artists_2112_seeded";
const VAULT_CATS = ["일반", "반실사"];
const VAULT_CAT_LABELS={clean:"클린",luminous:"루미너스",pastel:"파스텔",glossy:"글로시",mood:"무드",special:"스페셜"};

let stabilizeWeights = false;

function normArtistKey(raw) {
  let s = String(raw || "").trim()
    .replace(/,+\s*$/, "")
    .replace(/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)::/, "")
    .replace(/::$/, "")
    .replace(/^\((.+):[+-]?(?:\d+(?:\.\d+)?|\.\d+)\)$/, "$1")
    .replace(/,+\s*$/, "")
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!s) return "";
  if (!/^artist:/i.test(s)) s = "artist:" + s;
  s = "artist:" + s.slice(7).trim();
  if (s === "artist:" || /^artist:(?:collaboration|name|unknown)\b|artist collaboration|artist name|artist unknown/i.test(s)) return "";
  s = s.toLowerCase();
  /* v2.9: '… style' 태그(예: oshi no ko style)는 작가 접두어 없이 그대로 씀 */
  if (/ style$/.test(s.slice(7))) return s.slice(7);
  return s;
}

function extractVaultArtists(raw) {
  const identified = /artist:/i.test(raw);
  const chunks = identified ? expandArtChunks(raw.replace(/\s+\/\s+(?=artist:)/gi, ", ")) : raw.split(/[,\n]+/);
  const unique = new Map();
  for (const chunk of chunks) {
    const {t, weight} = unwrapArtToken(chunk);
    if (identified && !/^artist:/i.test(t)) continue;
    const tag = normArtistKey(t);
    if (!tag || unique.has(tag)) continue;
    unique.set(tag, {tag, weight: Number.isFinite(weight) && weight >= 0.1 && weight <= 3 ? weight : 1});
  }
  return [...unique.values()];
}

function makeVaultArtist(tag, weight, category) {
  return {id: tag, tag, category, weight, pinned: false, memo: ""};
}

function readArtistVault() {
  const raw = localStorage.getItem(ARTIST_VAULT_KEY);
  if (raw !== null) {
    try {
      const saved = JSON.parse(raw);
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }
  const seeded = defaultVaultArtists();
  writeArtistVault(seeded);
  return seeded;
}

function writeArtistVault(artists){return safeSetStorage(ARTIST_VAULT_KEY,JSON.stringify(artists));}
function defaultVaultArtists() {
  return ARCA_ARTISTS_V29.map(([no, name, semi]) => {
    const tag = normArtistKey(name);
    const item = makeVaultArtist(tag, 1, semi ? "반실사" : "일반");
    item.no = no;
    item.pinned = ARCA_DEFAULT_FAV_NOS_V29.has(no);
    return item;
  });
}

/* 이전 저장소(v2.8 이하) → v2.9: 기본 작가만 242명으로 교체, 직접 추가한 작가·즐겨찾기(핀)·메모는 보존 */
function mergeArcaArtists(list) {
  const defaults = defaultVaultArtists();
  const byKey = new Map(defaults.map(item => [item.tag, item]));
  const customs = [];
  const seen = new Set();
  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const key = normArtistKey(raw.tag);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const arca = byKey.get(key);
    const ownWeight = Number.isFinite(raw.weight) && raw.weight >= 0.1 && raw.weight <= 3;
    if (arca) {
      if (Number.isInteger(raw.no)) {
        arca.pinned = raw.pinned === true;
        if (ownWeight) arca.weight = raw.weight;
      } else {
        if (raw.pinned === true) arca.pinned = true;
        if (ownWeight && !LEGACY_BUILTIN_ARTIST_KEYS_V29.has(key)) arca.weight = raw.weight;
      }
      if (typeof raw.memo === "string" && raw.memo) arca.memo = raw.memo;
      continue;
    }
    if (LEGACY_BUILTIN_ARTIST_KEYS_V29.has(key) && raw.pinned !== true) continue;
    const {no, ...rest} = raw;
    customs.push({...rest, id: typeof rest.id === "string" && rest.id.trim() ? rest.id : key, tag: typeof rest.tag === "string" ? rest.tag : key,
      category: typeof rest.category === "string" ? rest.category : "일반", weight: ownWeight ? raw.weight : 1,
      pinned: raw.pinned === true, memo: typeof raw.memo === "string" ? raw.memo : ""});
  }
  const ids = new Set(defaults.map(item => item.id));
  for (const item of customs) {
    while (ids.has(item.id)) item.id += "_";
    ids.add(item.id);
  }
  return [...defaults, ...customs];
}
function migrateArtistVaultV29(){
  if(localStorage.getItem(ARTIST_V29_SEED_KEY)==="1")return;
  const raw=localStorage.getItem(ARTIST_VAULT_KEY);
  let current=null;
  if(raw!==null){try{current=JSON.parse(raw);}catch(e){current=null;}}
  const next=Array.isArray(current)?mergeArcaArtists(current):defaultVaultArtists();
  if(writeArtistVault(next))safeSetStorage(ARTIST_V29_SEED_KEY,"1");
}

// v3.67.0: four-slot artist mixer. It does not change the built-in presets.
let artistMixerSlots=Array.from({length:4},()=>({tag:"",weight:1,locked:false}));
/* v2.10: independent local thumbnail and recipe storage. No image data in HTML/localStorage. */
const MIX_RECIPES_KEY="nai_mix_recipes_v1";
let artistMixerLastPool="fav",artistMixerQuickCursor=0;
const rd210Thumbs=new Map();
let rd210ThumbDB=null,rd210ThumbReady=null,rd210ThumbWriting=false,rd210Importing=false;
function rd210OpenThumbs(){
  if(!rd210ThumbDB)rd210ThumbDB=new Promise((resolve,reject)=>{try{const r=indexedDB.open("rd-artist-thumbs",1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("thumbs"))r.result.createObjectStore("thumbs",{keyPath:"key"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error("사진 저장소가 잠겨 있습니다."));}catch(e){reject(e);}}).catch(e=>{rd210ThumbDB=null;throw e;});
  return rd210ThumbDB;
}
async function rd210ThumbTx(mode,fn){const db=await rd210OpenThumbs();return new Promise((resolve,reject)=>{const tx=db.transaction("thumbs",mode),st=tx.objectStore("thumbs");let req;try{req=fn(st);}catch(e){tx.abort();reject(e);return;}tx.oncomplete=()=>resolve(req?.result);tx.onerror=tx.onabort=()=>reject(tx.error||new Error("사진 저장 실패"));});}
function rd210ThumbRefresh(){
  document.querySelectorAll("[data-rd210-thumb-key]").forEach(el=>rd210PaintThumb(el,el.dataset.rd210ThumbKey));
  document.querySelectorAll("[data-rd210-photo-controls]").forEach(el=>{const has=rd210Thumbs.has(el.dataset.rd210PhotoControls);const pick=el.querySelector(".rd210-photo-pick"),del=el.querySelector(".rd210-photo-delete");if(pick)pick.textContent=has?"사진 변경":"사진 등록";if(del)del.classList.toggle("hidden",!has);});
}
function rd210SetThumbCache(rows){for(const v of rd210Thumbs.values())URL.revokeObjectURL(v.url);rd210Thumbs.clear();for(const r of rows){if(r.blob instanceof Blob)rd210Thumbs.set(r.key,{blob:r.blob,url:URL.createObjectURL(r.blob)});}rd210ThumbRefresh();}
function rd210LoadThumbs(){if(!rd210ThumbReady)rd210ThumbReady=rd210ThumbTx("readonly",s=>s.getAll()).then(rd210SetThumbCache).catch(e=>{rd210ThumbReady=null;throw e;});return rd210ThumbReady;}
function rd210Initials(tag){const w=String(tag||"").replace(/^artist:/i,"").replace(/[_()\s-]+/g," ").trim().split(" ");return ((w[0]||"?")[0]+((w[1]||w[0]||"")[w[1]?0:1]||"")).toUpperCase();}
function rd210PaintThumb(el,tag){
 const key=normArtistKey(tag),stored=rd210Thumbs.get(key),number=el.closest(".vault-chip")?.dataset.no;
 const bundled=number&&ARCA_ARTISTS_V29.some(([id,name])=>id===Number(number)&&normArtistKey(name)===key);
 const v=stored||(bundled&&el.dataset.failedSample!==number?{url:"artists/"+number.padStart(3,"0")+".webp"}:null);el.dataset.rd210ThumbKey=key;const chip=el.closest(".vault-chip");if(chip)chip.classList.toggle("rd-has-thumb",!!v);if(el.tagName==="IMG"){el.classList.toggle("hidden",!v);if(v){if(el.getAttribute("src")!==v.url)el.src=v.url;}else el.removeAttribute("src");return;}el.classList.toggle("rd-av-img",!!v);const old=el.querySelector("img");if(v){if(old?.getAttribute("src")===v.url)return;const img=document.createElement("img");img.alt="";img.loading="lazy";img.decoding="async";if(!stored)img.addEventListener("error",()=>{el.dataset.failedSample=number;rd210PaintThumb(el,tag)},{once:true});
 img.src=v.url;el.replaceChildren(img);}else if(old||el.textContent!==rd210Initials(key))el.textContent=rd210Initials(key);}
async function rd210ResizePhoto(blob,maxSide=160,fmt="image/jpeg",quality=.86){if(!/^image\/(?:jpeg|png|webp|gif|bmp|avif|heic|heif)$/i.test(blob.type))throw new Error("지원되는 이미지 파일을 선택해 주세요.");if(blob.size>40*1024*1024)throw new Error("40MB 이하 사진을 선택해 주세요.");const url=URL.createObjectURL(blob);try{const im=new Image();im.src=url;await im.decode();if(!im.naturalWidth||!im.naturalHeight)throw new Error("이미지를 읽을 수 없습니다.");const cap=Math.max(1,Number(maxSide)||160);const ratio=Math.min(1,cap/Math.max(im.naturalWidth,im.naturalHeight));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(im.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(im.naturalHeight*ratio));const ctx=canvas.getContext("2d");ctx.fillStyle="#18181f";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);const toB=(t,q)=>new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(new Error("사진 변환 실패")),t,q));if(fmt==="image/webp"){const wb=await toB("image/webp",quality).catch(()=>null);if(wb&&wb.type==="image/webp")return wb;return await toB("image/jpeg",.86);}return await toB(fmt,quality);}finally{URL.revokeObjectURL(url);}}
async function rd210WritePhoto(key,blob,undo=true){if(rd210ThumbWriting||rd210Importing)throw new Error("사진 저장 또는 복구 중입니다.");rd210ThumbWriting=true;try{await rd210LoadThumbs();const prev=rd210Thumbs.get(key)?.blob||null;await rd210ThumbTx("readwrite",s=>blob?s.put({key,blob}):s.delete(key));const old=rd210Thumbs.get(key);if(old)URL.revokeObjectURL(old.url);if(blob)rd210Thumbs.set(key,{blob,url:URL.createObjectURL(blob)});else rd210Thumbs.delete(key);const snap=undo?captureUndoSnapshot(null,true):null;if(snap){snap.artistThumb={key,blob:prev};pushUndoSnapshot(snap);}rd210ThumbRefresh();}finally{rd210ThumbWriting=false;}}
function rd210PhotoControls(tag){
  const key=normArtistKey(tag),host=document.createElement("div");host.className="rd210-photo-controls";host.dataset.rd210PhotoControls=key;
  const input=document.createElement("input");input.type="file";input.accept="image/*";input.className="hidden";input.setAttribute("aria-label",tag+" 사진 선택");
  const pick=rd210Button(rd210Thumbs.has(key)?"사진 변경":"사진 등록",e=>{e.stopPropagation();input.click();});pick.classList.add("rd210-photo-pick");
  const del=rd210Button("사진 삭제",async e=>{e.stopPropagation();if(!rd210Thumbs.has(key))return;if(!await rdConfirm({title:"사진 삭제",body:"이 작가의 등록 사진을 삭제할까요?",danger:true,confirmText:"삭제"}))return;try{await rd210WritePhoto(key,null);window.rdToast?.("사진 삭제 완료");}catch(e){window.rdToast?.(e.message,"warn");}});del.classList.add("rd210-photo-delete");del.classList.toggle("hidden",!rd210Thumbs.has(key));
  input.addEventListener("change",async()=>{const f=input.files?.[0];if(!f)return;pick.disabled=del.disabled=true;try{await rd210WritePhoto(key,await rd210ResizePhoto(f));window.rdToast?.("사진 등록 완료");}catch(e){window.rdToast?.(e.message,"warn");}finally{input.value="";pick.disabled=del.disabled=false;}});
  host.append(input,pick,del);return host;
}
function rd210Button(text,fn,cls="mini"){const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=text;b.addEventListener("click",fn);return b;}
function rd210ValidSlots(slots){return Array.isArray(slots)&&slots.length===4&&slots.every(s=>s&&typeof s.tag==="string"&&normArtistKey(s.tag)&&!/[,:\n\r{}]/.test(normArtistKey(s.tag).replace(/^artist:/,""))&&Number.isFinite(s.weight)&&s.weight>=.5&&s.weight<=2&&Math.abs(s.weight*20-Math.round(s.weight*20))<1e-7)&&new Set(slots.map(s=>normArtistKey(s.tag))).size===4;}
function rd210CleanSlots(slots){return slots.map(s=>({tag:normArtistKey(s.tag),weight:Number(s.weight)}));}
function rd210ValidateRecipes(rows){if(!Array.isArray(rows)||rows.length>1000)throw new Error("믹스 레시피 형식 오류");const seen=new Set();return rows.map(r=>{if(!r||typeof r.id!=="string"||!r.id||seen.has(r.id)||typeof r.name!=="string"||!r.name.trim()||r.name.length>80||!Number.isFinite(r.createdAt)||!rd210ValidSlots(r.slots))throw new Error("믹스 레시피 형식 오류");seen.add(r.id);return {id:r.id,name:r.name,createdAt:r.createdAt,slots:rd210CleanSlots(r.slots)};});}
function rd210ReadRecipes(){try{return rd210ValidateRecipes(JSON.parse(localStorage.getItem(MIX_RECIPES_KEY)||"[]"));}catch(e){return [];}}
function rd210SaveRecipe(slots,name){if(!rd210ValidSlots(slots)){window.rdToast?.("서로 다른 작가 4명을 선택해 주세요.","warn");return false;}const rows=rd210ReadRecipes();let id="mixr_"+Date.now().toString(36);while(rows.some(r=>r.id===id))id+="_";rows.push({id,name:String(name||"믹스 레시피").trim().slice(0,80)||"믹스 레시피",createdAt:Date.now(),slots:rd210CleanSlots(slots)});if(!writeStorageWithUndo(MIX_RECIPES_KEY,rows,{viewOnly:true}))return false;rd210PaintRecipes();window.rdToast?.("믹스 레시피 저장 완료");return true;}
function rd210PaintRecipes(){const host=document.getElementById("rd210-recipe-list");if(!host)return;host.replaceChildren();for(const r of rd210ReadRecipes()){const row=document.createElement("div");row.className="rd210-recipe-row";const name=document.createElement("input");name.type="text";name.maxLength=80;name.value=r.name;name.setAttribute("aria-label","레시피 이름");const load=rd210Button("연구에 불러오기",()=>{if(window.rdPaletteWorkflow){window.rdPaletteWorkflow.loadRecipe(r.slots);return;}const next=r.slots.map((s,i)=>({...s,locked:artistMixerSlots[i].locked}));if(next.some((s,i)=>artistMixerSlots[i].locked&&(s.tag!==normArtistKey(artistMixerSlots[i].tag)||s.weight!==artistMixerSlots[i].weight))){window.rdToast?.("잠긴 슬롯과 레시피가 다릅니다. 잠금을 풀어 주세요.","warn");return;}pushUndo(null,true);artistMixerSlots=next;refreshArtistMixerOptions();});const rename=rd210Button("이름 변경",()=>{const n=name.value.trim();if(!n)return;const rows=rd210ReadRecipes().map(x=>x.id===r.id?{...x,name:n}:x);if(writeStorageWithUndo(MIX_RECIPES_KEY,rows,{viewOnly:true}))rd210PaintRecipes();});const del=rd210Button("삭제",async()=>{if(!await rdConfirm({title:"레시피 삭제",body:r.name+" 레시피를 삭제할까요?",danger:true,confirmText:"삭제"}))return;if(writeStorageWithUndo(MIX_RECIPES_KEY,rd210ReadRecipes().filter(x=>x.id!==r.id),{viewOnly:true}))rd210PaintRecipes();});row.append(name,load,rename,del);host.append(row);}if(!host.children.length){const p=document.createElement("p");p.textContent="저장된 믹스 레시피가 없습니다.";host.append(p);}}
async function rd210ExportThumbs(){const rows=await rd210ThumbTx("readonly",s=>s.getAll());return Promise.all(rows.map(async r=>{const data=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(",",2)[1]);f.onerror=()=>no(f.error);f.readAsDataURL(r.blob);});return {key:r.key,mime:r.blob.type,data};}));}
async function rd210DecodeThumbs(rows){if(!Array.isArray(rows)||rows.length>2000)throw new Error("사진 백업 형식 오류");const keys=new Set();let total=0;return Promise.all(rows.map(async r=>{if(!r||typeof r.key!=="string"||normArtistKey(r.key)!==r.key||!r.key||keys.has(r.key)||!/^image\/(jpeg|webp)$/.test(r.mime)||typeof r.data!=="string"||r.data.length>300000||(total+=r.data.length)>50000000)throw new Error("사진 백업 형식 오류");keys.add(r.key);const raw=atob(r.data),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));const blob=new Blob([bytes],{type:r.mime});const im=await createImageBitmap(blob);const width=im.width,height=im.height;im.close();if(!width||!height||Math.max(width,height)>160)throw new Error("사진 백업 크기 오류");const signature=r.mime==="image/jpeg"?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:raw.slice(0,4)==="RIFF"&&raw.slice(8,12)==="WEBP";if(!signature)throw new Error("사진 백업 형식 오류");return {key:r.key,blob};}));}
async function rd210ReplaceThumbs(rows){await rd210ThumbTx("readwrite",s=>{s.clear();for(const r of rows)s.put(r);});rd210SetThumbCache(rows);}
function artistMixerPreviewText(){
  if(!rd210ValidSlots(artistMixerSlots))return "";
  return rd210CleanSlots(artistMixerSlots).map(s=>Number(s.weight.toFixed(2))+"::"+s.tag+"::").join(", ");
}
function paintArtistMixerPreview(){
  const preview=document.getElementById("artist-mixer-preview"),save=document.getElementById("artist-mixer-save");if(!preview||!save)return;
  const text=artistMixerPreviewText();preview.textContent=text||"서로 다른 작가 4명을 선택해 주세요.";save.disabled=!text;
  const sum=Math.round(artistMixerSlots.reduce((a,s)=>a+(s.tag?Number(s.weight):0),0)*100)/100,single=artistMixerSlots.some(s=>s.tag&&s.weight>1.6),over=sum>4.5;
  const bar=document.getElementById("rd210-weight-warning");if(bar){bar.textContent="가중치 합계 "+sum.toFixed(2)+(over||single?" · 주의: "+[over?"합계 4.5 초과":"",single?"개별 1.6 초과":""].filter(Boolean).join(" / "):" · 정상 범위");bar.classList.toggle("rd210-warn",over||single);bar.classList.toggle("rd210-danger",over&&single);}
}
/* Request-local comparison: capture each candidate explicitly; never mutate builder or studio. */
const BA_COMPARE_ANCHOR_TAGS=new Set(["blue archive","blue archive style","official art","official style"]);
function getVaultStyleKeys(){
  const keys=new Set();
  for(const [,name] of ARCA_ARTISTS_V29){const k=normArtistKey(name);if(k&&!k.startsWith("artist:"))keys.add(k);}
  for(const item of readArtistVault()){const k=normArtistKey(item?.tag);if(k&&!k.startsWith("artist:"))keys.add(k);}
  return keys;
}
function isVaultArtistOrStyleTag(rawTag,vaultStyleKeys){
  const trimmed=String(rawTag||"").trim();
  if(/^artist:/i.test(trimmed))return true;
  const norm=normalizeFeatureTag(trimmed);
  return norm.endsWith(" style")&&vaultStyleKeys.has(norm);
}
function rd210InjectArtists(text,mix,styleText=null,opts={}){
  const tokens=scanFlatGroups(text);
  if(tokens.some(t=>t.type==="malformed"))throw new Error("프롬프트 가중치 그룹을 확인해 주세요.");
  const vaultStyleKeys=getVaultStyleKeys(),stripBaAnchor=opts.stripBaAnchor===true;
  const tagsOf=t=>(t.type==="group"?t.body:t.raw).split(",").map(v=>v.trim()).filter(Boolean);
  const keyOf=tag=>/^artist:/i.test(tag.trim())?normArtistKey(tag):normalizeFeatureTag(tag);
  const identity=(tag,t)=>keyOf(tag)+"|"+(t.type==="group"?String(Number(t.weight)):"plain");
  const isAnchorTag=(tag,t)=>stripBaAnchor&&t.type==="group"&&BA_COMPARE_ANCHOR_TAGS.has(normalizeFeatureTag(tag));
  let allowed=null;
  if(styleText!==null){
    const style=scanFlatGroups(styleText);
    if(style.some(t=>t.type==="malformed"))throw new Error("선택 화풍의 가중치 그룹을 확인해 주세요.");
    allowed=new Set(style.flatMap(t=>tagsOf(t).filter(tag=>isVaultArtistOrStyleTag(tag,vaultStyleKeys)||isAnchorTag(tag,t)).map(tag=>identity(tag,t))));
  }
  const remove=(tag,t)=>(isVaultArtistOrStyleTag(tag,vaultStyleKeys)||isAnchorTag(tag,t))&&(!allowed||allowed.has(identity(tag,t)));
  let inserted=false;const parts=[];
  for(const t of tokens){
    const source=t.type==="group"?t.body:t.raw,tags=tagsOf(t);
    if(!tags.some(tag=>remove(tag,t))){if(t.type==="group")parts.push(t.raw);else parts.push(...tags);continue;}
    if(t.type==="group"){
      if(!inserted){parts.push(mix);inserted=true;}
      const kept=tags.filter(tag=>!remove(tag,t));
      if(kept.length)parts.push(t.weight+"::"+kept.join(", ")+(source.trimEnd().endsWith(",")?", ":"")+"::");
    }else for(const tag of tags){if(remove(tag,t)){if(!inserted){parts.push(mix);inserted=true;}}else parts.push(tag);}
  }
  if(!inserted)parts.push(mix);
  return parts.join(", ");
}
const cardThumbs=(()=>{
 let connection=null,writes=0;
 function db(){
  if(!connection)connection=new Promise((resolve,reject)=>{
   const req=indexedDB.open("rd-card-thumbs",1);
   req.onupgradeneeded=()=>req.result.createObjectStore("thumbs",{keyPath:"key"});
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   req.onblocked=()=>reject(new Error("썸네일 저장소를 열 수 없습니다."));
  }).catch(e=>{connection=null;throw e});
  return connection;
 }
 async function transact(mode,fn){
  const database=await db();
  return new Promise((resolve,reject)=>{
   const tx=database.transaction("thumbs",mode),request=fn(tx.objectStore("thumbs"));
   tx.oncomplete=()=>resolve(request?.result);tx.onerror=tx.onabort=()=>reject(tx.error||new Error("썸네일 저장 실패"));
  });
 }
 const list=()=>transact("readonly",store=>store.getAll());
 const replace=rows=>transact("readwrite",store=>{store.clear();for(const row of rows)store.put(row)});
 const active=new Map();let revision=0;
 function release(){
  revision++;
  for(const [image,url] of active){URL.revokeObjectURL(url);image.remove()}
  active.clear();
 }
 async function paint(root=document){
  release();const id=revision,rows=await list();
  if(id!==revision)return;
  const map=new Map(rows.map(row=>[row.key,row.blob]));
  for(const chip of root.querySelectorAll("[data-art-id],[data-char-id],[data-cover-key]")){
   const key=chip.dataset.coverKey||(chip.dataset.artId?"style/"+chip.dataset.artId:"char/"+chip.dataset.charId);
   const blob=map.get(key);if(!blob||!chip.isConnected)continue;
   const img=labNode("img"),url=URL.createObjectURL(blob);img.src=url;img.alt="";img.className="r25-cover";
   img.dataset.rdEphemeral="";active.set(img,url);chip.prepend(img);
  }
 }
 async function backup(){
  return Promise.all((await list()).map(async({key,blob})=>{
   const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(",")[1]);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)});
   return {key,mime:blob.type,data};
  }));
 }
 async function decode(rows){
  if(!Array.isArray(rows)||rows.length>2000)throw new Error("카드 썸네일 백업 형식 오류");
  const keys=new Set();let total=0;
  return Promise.all(rows.map(async r=>{
   if(!r||typeof r.key!=="string"||!(/^(style|char)\/.{1,200}$/.test(r.key))||keys.has(r.key)||!["image/jpeg","image/webp"].includes(r.mime)||typeof r.data!=="string"||r.data.length>170000||(total+=r.data.length)>50000000)throw new Error("카드 썸네일 백업 형식 오류");
   keys.add(r.key);
   const bytes=Uint8Array.from(atob(r.data),c=>c.charCodeAt(0)),blob=new Blob([bytes],{type:r.mime});
   const bmp=await createImageBitmap(blob);const ok=bmp.width<=384&&bmp.height<=384;bmp.close();
   if(!ok)throw new Error("썸네일 크기가 너무 큽니다.");return {key:r.key,blob};
  }));
 }
 async function write(key,blob){
  if(rd210Importing)throw new Error("백업 복구가 진행 중입니다.");
  writes++;try{
  const isStyle=String(key||"").startsWith("style/");
  const small=blob?(isStyle?await rd210ResizePhoto(blob,384,"image/webp",.84):await rd210ResizePhoto(blob,160,"image/jpeg",.86)):null;
  if(small?.size>(isStyle?122880:61440))throw new Error("썸네일 저장 크기를 초과했습니다.");
  await transact("readwrite",store=>small?store.put({key,blob:small}):store.delete(key));
  await paint();
  }finally{writes--}
 }
 return {writing:()=>writes>0,list,replace,write,release,paint,backup,decode};
})();
window.rdCoverControls=function(host,record,loadBlob){
 host.querySelector(".r25-covers")?.remove();
 const wrap=labNode("details");wrap.className="r25-covers";wrap.append(labNode("summary","대표 이미지 지정 · 해제"));
 const select=labNode("select");select.setAttribute("aria-label","대표 이미지를 사용할 카드");
 for(const style of readArtStyles())select.add(new Option("그림체 · "+style.name,"style/"+style.id));
 for(const [id,c] of Object.entries(getEffectiveCharacters()))select.add(new Option("캐릭터 · "+c.name,"char/"+id));
 if(record.meta?.slots?.length===1){const tag=normArtistKey(record.meta.slots[0].tag);select.add(new Option("작가 · "+tag,"artist/"+tag));}
 async function write(remove){
  const key=select.value;if(!key)return;
  if(!await rdConfirm({title:remove?"카드 썸네일 해제":"카드 썸네일 지정",body:select.selectedOptions[0].textContent,confirmText:remove?"해제":"지정"}))return;
  try{
   const blob=remove?null:await loadBlob();if(!remove&&!blob)throw new Error("원본 이미지를 찾지 못했습니다.");
   if(key.startsWith("artist/"))await rd210WritePhoto(key.slice(7),blob?await rd210ResizePhoto(blob):null);
   else await cardThumbs.write(key,blob);
   window.rdToast?.(remove?"썸네일을 해제했어요":"썸네일을 저장했어요","ok");
  }catch(e){window.rdToast?.(e.message,"warn")}
 }
 wrap.append(select,rd210Button("썸네일로 지정",()=>write(false)),rd210Button("썸네일 해제",()=>write(true)));host.append(wrap);
};

const LAB_SETS_KEY="rd_lab_compare_sets_v1";
const rd210Compare={controller:null};
// Research IDs only: secure-context UUID when available; no PRNG or core-state changes.
let rd210LocalIdTime=0,rd210LocalIdSeq=0;
function rd210ResearchId(){
 const c=globalThis.crypto;
 if(typeof c?.randomUUID==="function"){
  try{return c.randomUUID()}catch(e){/* use compatible entropy source */}
 }
 if(typeof c?.getRandomValues==="function"){
  try{
   const a=c.getRandomValues(new Uint8Array(16));
   a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;
   const h=Array.from(a,v=>v.toString(16).padStart(2,"0")).join("");
   return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
  }catch(e){/* non-cryptographic local identifier below */}
 }
 rd210LocalIdTime=Math.max(rd210LocalIdTime,Date.now());
 return "local-"+rd210LocalIdTime.toString(36)+"-"+(++rd210LocalIdSeq).toString(36);
}

function rd210MixText(slots){return rd210CleanSlots(slots).map(s=>Number(s.weight.toFixed(2))+"::"+s.tag+"::").join(", ");}
function labSlots(rows){
 const active=rows.filter(row=>row.tag.trim()&&row.weight!==0);
 if(!active.length||active.length>4)throw new Error("군마다 작가 1~4명을 골라 주세요.");
 const clean=rd210CleanSlots(active);
 if(new Set(clean.map(row=>row.tag)).size!==clean.length||clean.some(row=>!row.tag||/[,\n\r{}:]/.test(row.tag.replace(/^artist:/,""))||!Number.isFinite(row.weight)||row.weight<0.5||row.weight>2||Math.abs(row.weight*20-Math.round(row.weight*20))>1e-7))throw new Error("중복 작가 또는 가중치를 확인해 주세요. 활성 범위는 0.50~2.00입니다.");
 return clean;
}
const PALETTE_RESEARCH_VERSION="palette_v1";
const PALETTE_RESEARCH_BASE="1girl, solo, adult woman, black hair, brown eyes, white collared shirt, dark trousers, neutral expression, plain gray background, soft diffuse studio lighting";
const PALETTE_RESEARCH_UC="low quality, worst quality, blurry, bad anatomy, extra fingers, text, watermark";
const PALETTE_RESEARCH_POSES=Object.freeze([
 {id:"standing",label:"전신 정면",tags:"standing, full body, front view, arms at sides"},
 {id:"chair",label:"의자 착석",tags:"sitting on chair, full body, three-quarter view, hands on lap"},
 {id:"portrait",label:"얼굴·상반신",tags:"portrait, close-up, front view, head and shoulders"},
 {id:"upper",label:"상반신 반측면",tags:"upper body, three-quarter view, standing"}
]);
const PALETTE_POSE_MAP=Object.freeze(Object.fromEntries(PALETTE_RESEARCH_POSES.map(p=>[p.id,p])));
const PALETTE_MODES=Object.freeze(["solo","combination","balance"]);
const PALETTE_MODE_LABELS=Object.freeze({solo:"단독",combination:"조합",balance:"균형"});
const PALETTE_SEED_MODES=Object.freeze(["same","separate"]);
const PALETTE_STEPS_TW=Object.freeze([1,2,4]);
const PALETTE_MIN_TW=10,PALETTE_MAX_TW=40;

function paletteToTw(weight){
 const n=Number(weight);
 if(!Number.isFinite(n))return null;
 const r=Math.round(n*20);
 if(Math.abs(n*20-r)>1e-7)return null;
 return r;
}
function paletteFromTw(tw){return Number((tw/20).toFixed(2));}
function paletteFormatTw(tw){return (tw/20).toFixed(2);}
function paletteRecipeSig(slots){
 return labSlots(slots).map(s=>s.tag+"@"+Math.round(s.weight*20)).join("|");
}
function paletteBuildPrompt(slots,presetId){
 const preset=PALETTE_POSE_MAP[presetId];
 if(!preset)throw new Error("유효한 연구 포즈 프리셋을 선택해 주세요.");
 const clean=labSlots(slots);
 const mix=rd210MixText(clean);
 return {
  pos:[mix,PALETTE_RESEARCH_BASE,preset.tags,MIXER_QUALITY_TAIL].join(", "),
  neg:PALETTE_RESEARCH_UC,
  chars:[],
  studio:false
 };
}
function paletteSourceSnapshot(presetId){
 const preset=PALETTE_POSE_MAP[presetId];
 if(!preset)throw new Error("유효한 연구 포즈 프리셋을 선택해 주세요.");
 return {
  prompt:{pos:[PALETTE_RESEARCH_BASE,preset.tags,MIXER_QUALITY_TAIL].join(", "),neg:PALETTE_RESEARCH_UC,chars:[],studio:false},
  mode:"palette",
  style:"palette_"+preset.id,
  stylePos:"",
  styleProfile:{neg:MIXER_LAB_UC,skin:"",dotMode:false},
  state:null
 };
}
function paletteBuildVariants(cfg){
 const mode=cfg?.mode||"solo";
 if(!PALETTE_MODES.includes(mode))return {ok:false,error:"지원하지 않는 연구 모드입니다.",variants:[]};
 const stepTw=Number(cfg?.stepTw);
 if(!PALETTE_STEPS_TW.includes(stepTw))return {ok:false,error:"간격은 0.05, 0.10, 0.20 중 하나여야 합니다.",variants:[]};
 const rawRows=Array.isArray(cfg?.rows)?cfg.rows.slice(0,4):[];
 const active=[];
 const seen=new Set();
 for(let i=0;i<rawRows.length;i++){
  const row=rawRows[i]||{};
  const tag=String(row.tag||"").trim();
  const tw=paletteToTw(row.weight);
  if(tw===null)return {ok:false,error:(i+1)+"번 가중치는 0.05 단위 숫자여야 합니다.",variants:[]};
  if(!tag&&tw===0)continue;
  if(!tag)continue;
  if(tw===0)continue;
  if(tw<PALETTE_MIN_TW||tw>PALETTE_MAX_TW)return {ok:false,error:(i+1)+"번 가중치는 0.50~2.00 범위여야 합니다.",variants:[]};
  const clean=rd210CleanSlots([{tag,weight:paletteFromTw(tw)}])[0];
  if(!clean?.tag||/[,\n\r{}:]/.test(clean.tag.replace(/^artist:/,"")))return {ok:false,error:(i+1)+"번 작가 태그 형식을 확인해 주세요.",variants:[]};
  if(seen.has(clean.tag))return {ok:false,error:"중복 작가는 사용할 수 없습니다: "+clean.tag,variants:[]};
  seen.add(clean.tag);
  active.push({rowIdx:i,tag:clean.tag,tw,locked:Boolean(row.locked)});
 }
 if(!active.length)return {ok:false,error:"활성 작가(0.50~2.00)를 1~4명 입력해 주세요.",variants:[]};
 if(mode==="solo"&&active.length!==1)return {ok:false,error:"단독 모드는 활성 작가 1명만 지정해 주세요.",variants:[]};
 if(mode==="balance"&&active.length<2)return {ok:false,error:"균형 모드는 활성 작가 2명 이상이 필요합니다.",variants:[]};

 let tA=-1,tB=-1;
 if(mode==="solo"){
  tA=0;
  if(active[0].locked)return {ok:false,error:"단독 모드의 작가가 잠금 상태입니다. 잠금을 해제해 주세요.",variants:[]};
 }else if(mode==="combination"){
  tA=active.findIndex(a=>a.rowIdx===cfg.targetA);
  if(tA<0)tA=active.findIndex(a=>!a.locked);
  if(tA<0||active[tA].locked)return {ok:false,error:"조합 모드에서 변동할 잠금 해제 작가 1명을 선택해 주세요.",variants:[]};
 }else{
  tA=active.findIndex(a=>a.rowIdx===cfg.targetA);
  tB=active.findIndex(a=>a.rowIdx===cfg.targetB);
  if(tA<0||tB<0||tA===tB)return {ok:false,error:"균형 모드에서 서로 다른 두 변동 작가(A+, B-)를 선택해 주세요.",variants:[]};
  if(active[tA].locked||active[tB].locked)return {ok:false,error:"균형 모드의 변동 대상 작가는 잠금 해제 상태여야 합니다.",variants:[]};
 }

 let minK=-100,maxK=100;
 if(mode==="balance"){
  const a=active[tA].tw,b=active[tB].tw;
  minK=Math.max(Math.ceil((PALETTE_MIN_TW-a)/stepTw),Math.ceil((b-PALETTE_MAX_TW)/stepTw));
  maxK=Math.min(Math.floor((PALETTE_MAX_TW-a)/stepTw),Math.floor((b-PALETTE_MIN_TW)/stepTw));
 }else{
  const a=active[tA].tw;
  minK=Math.ceil((PALETTE_MIN_TW-a)/stepTw);
  maxK=Math.floor((PALETTE_MAX_TW-a)/stepTw);
 }
 let startK=-1;
 if(startK<minK)startK=minK;
 if(startK+3>maxK)startK=Math.max(minK,maxK-3);

 const overrides=Array.isArray(cfg?.overrides)?cfg.overrides:[];
 const variants=[];
 const sigs=new Set();
 for(let idx=0;idx<4;idx++){
  const slot="ABCD"[idx],k=startK+idx;
  if(k<minK||k>maxK){
   variants.push({slot,enabled:false,reason:"범위(0.50~2.00) 초과로 생성 불가",slots:[],offset:k});
   continue;
  }
  const slots=active.map((a,ai)=>{
   let tw=a.tw;
   if(ai===tA)tw=a.tw+k*stepTw;
   else if(ai===tB)tw=a.tw-k*stepTw;
   return {tag:a.tag,tw,weight:paletteFromTw(tw)};
  });
  const ov=overrides[idx];
  if(ov&&ov.targetATw!==undefined&&ov.targetATw!==null&&ov.targetATw!==""){
   const oTw=paletteToTw(ov.targetATw);
   if(oTw===null||oTw<PALETTE_MIN_TW||oTw>PALETTE_MAX_TW){
    return {ok:false,error:slot+"군 사용자 지정 가중치는 0.50~2.00 범위의 0.05 단위여야 합니다.",variants:[]};
   }
   const delta=oTw-active[tA].tw;
   slots[tA].tw=oTw;slots[tA].weight=paletteFromTw(oTw);
   if(mode==="balance"){
    const bTw=active[tB].tw-delta;
    if(bTw<PALETTE_MIN_TW||bTw>PALETTE_MAX_TW){
     return {ok:false,error:slot+"군 균형 대응 가중치가 0.50~2.00 범위를 벗어납니다.",variants:[]};
    }
    slots[tB].tw=bTw;slots[tB].weight=paletteFromTw(bTw);
   }
  }
  const sig=slots.map(s=>s.tag+"@"+s.tw).join("|");
  if(sigs.has(sig)){
   return {ok:false,error:slot+"군 가중치 조합이 다른 실험군과 중복됩니다.",variants:[]};
  }
  sigs.add(sig);
  variants.push({slot,enabled:true,offset:k,slots:slots.map(({tag,weight})=>({tag,weight})),targetATw:slots[tA].tw,targetBTw:tB>=0?slots[tB].tw:null});
 }
 const activeVariants=variants.filter(v=>v.enabled);
 if(activeVariants.length<2)return {ok:false,error:"유효한 서로 다른 실험군이 2개 미만입니다. 기준 가중치나 간격을 조정해 주세요.",variants};
 return {ok:true,error:"",variants,activeCount:activeVariants.length,targetA:active[tA].rowIdx,targetB:tB>=0?active[tB].rowIdx:-1};
}
function paletteDistinctSeeds(count){
 const out=[],seen=new Set();
 for(let i=0;i<count;i++){
  let s=0,tries=0;
  do{s=crypto.getRandomValues(new Uint32Array(1))[0];tries++;}while(seen.has(s)&&tries<32);
  while(seen.has(s))s=(s+1)>>>0;
  seen.add(s);out.push(s);
 }
 return out;
}
window.rdPaletteHelpers={
 VERSION:PALETTE_RESEARCH_VERSION,
 BASE:PALETTE_RESEARCH_BASE,
 UC:PALETTE_RESEARCH_UC,
 POSES:PALETTE_RESEARCH_POSES,
 toTw:paletteToTw,
 fromTw:paletteFromTw,
 buildPrompt:paletteBuildPrompt,
 sourceSnapshot:paletteSourceSnapshot,
 buildVariants:paletteBuildVariants,
 distinctSeeds:paletteDistinctSeeds
};

function checkedLabSets(rows){
 const fail=()=>{throw new Error("연구 세트 백업 형식 오류");};
 const shape=(row,allowed)=>isBackupRecord(row)&&Object.keys(row).every(k=>allowed.includes(k));
 const stateKeys=Object.keys(captureState());
 function checkSource(source,withOptions){
  if(!shape(source,["mode","prompt","state","style","stylePos","styleProfile",...(withOptions?["options"]:[])])||
     !["builder","manual","palette"].includes(source.mode)||typeof source.style!=="string"||typeof source.stylePos!=="string")fail();
  if(source.styleProfile!==undefined){
   const v=source.styleProfile;
   if(!shape(v,["skin","neg","dotMode"])||typeof v.skin!=="string"||typeof v.neg!=="string"||typeof v.dotMode!=="boolean")fail();
  }
  const {state,prompt}=source;
  if(source.mode==="palette"){
   if(state!==null)fail();
  }else{
   if(!shape(state,stateKeys)||!validateSavedState(state)||
      !shape(state.customTags,Object.keys(CUSTOM_TAG_IDS))||!shape(state.touchAssignments,["b1","b2"]))fail();
  }
  if(!shape(prompt,["pos","neg","chars","studio"])||typeof prompt.pos!=="string"||typeof prompt.neg!=="string"||
     ("studio" in prompt&&typeof prompt.studio!=="boolean")||!Array.isArray(prompt.chars)||prompt.chars.length>6)fail();
  for(const c of prompt.chars){
   if(!shape(c,["text","uc","cell"])||typeof c.text!=="string"||typeof c.uc!=="string")fail();
   if(c.cell!==null&&(!shape(c.cell,["x","y"])||![c.cell.x,c.cell.y].every(n=>[.1,.3,.5,.7,.9].includes(n))))fail();
  }
  if(withOptions){
   const o=source.options;
   if(!shape(o,["model","effort","size","steps","scale","sampler","seed","seedLock","noise","rescale"])||
      (o.effort!==undefined&&!["high","medium"].includes(o.effort))||
      !["model","size","sampler","noise"].every(k=>typeof o[k]==="string")||
      !["steps","scale","rescale"].every(k=>Number.isFinite(o[k]))||
      !["string","number"].includes(typeof o.seed)||typeof o.seedLock!=="boolean")fail();
  }
 }
 function checkPalettePlan(plan,mode,groups){
  if(!shape(plan,["rows","targetA","targetB","stepTw","overrides"])||
     !Array.isArray(plan.rows)||plan.rows.length<1||plan.rows.length>4||
     !Number.isInteger(plan.targetA)||plan.targetA<0||plan.targetA>3||
     !Number.isInteger(plan.targetB)||plan.targetB<-1||plan.targetB>3||
     !PALETTE_STEPS_TW.includes(plan.stepTw)||
     !Array.isArray(plan.overrides)||plan.overrides.length!==4)fail();
  for(const r of plan.rows){
   if(!shape(r,["tag","weight","locked"])||typeof r.tag!=="string"||typeof r.locked!=="boolean")fail();
   const tw=paletteToTw(r.weight);
   if(tw===null||(tw!==0&&(tw<PALETTE_MIN_TW||tw>PALETTE_MAX_TW)))fail();
  }
  for(const ov of plan.overrides){
   if(ov!==null){
    if(!shape(ov,["targetATw"]))fail();
    const tw=paletteToTw(ov.targetATw);
    if(tw===null||tw<PALETTE_MIN_TW||tw>PALETTE_MAX_TW)fail();
   }
  }
  const sim=paletteBuildVariants({mode,stepTw:plan.stepTw,targetA:plan.targetA,targetB:plan.targetB,overrides:plan.overrides,rows:plan.rows});
  if(!sim.ok)fail();
  const enabled=sim.variants.filter(v=>v.enabled);
  if(enabled.length!==groups.length)fail();
  for(let i=0;i<groups.length;i++){
   if(paletteRecipeSig(enabled[i].slots)!==paletteRecipeSig(groups[i].slots))fail();
  }
 }
 if(!Array.isArray(rows))fail();
 const ids=new Set();
 for(const set of rows){
  if(!shape(set,["id","seed","common","groups","palette"])||typeof set.id!=="string"||!set.id||ids.has(set.id)||
     !Number.isInteger(set.seed)||set.seed<0||set.seed>4294967295||!Array.isArray(set.groups)||set.groups.length<1||set.groups.length>4)fail();
  const hasPal=set.palette!==undefined;
  ids.add(set.id);checkSource(set.common,true);
  if(hasPal!==(set.common.mode==="palette"))fail();
  if(hasPal){
   const pm=set.palette;
   if(!shape(pm,["version","mode","preset","seedMode","plan"])||pm.version!==PALETTE_RESEARCH_VERSION||
      !PALETTE_MODES.includes(pm.mode)||!Object.hasOwn(PALETTE_POSE_MAP,pm.preset)||!PALETTE_SEED_MODES.includes(pm.seedMode))fail();
   const expCommon=paletteSourceSnapshot(pm.preset);
   // History holds the original prompts, not whichever quality tail is used today.
   const palettePrefix=[PALETTE_RESEARCH_BASE,PALETTE_POSE_MAP[pm.preset].tags].join(", ")+", ";
   const legacyTail="best quality, very aesthetic, absurdres, highres, masterpiece, high complexity, detailed face, detailed hair, year 2024, year 2025, year 2026, no text";
   const legacyV3358Tail="best quality, very aesthetic, masterpiece, absurdres, highres, high complexity, best illustration, novel illustration, intricate details, detailed face, detailed eyes, detailed hair, detailed lighting, clean lineart, year 2025, year 2026, newest, no text, -2::artist collaboration::";
   const savedPalettePos=[
    expCommon.prompt.pos,
    palettePrefix+"very aesthetic, masterpiece, no text",
    palettePrefix+legacyTail,
    palettePrefix+legacyTail+", -8::artist collaboration::",
    palettePrefix+legacyV3358Tail,
    palettePrefix+legacyV3358Tail.replace(/-2::artist collaboration::$/,"-6::artist collaboration::")
   ];
   if(set.common.style!==expCommon.style||set.common.stylePos!==""||
      !savedPalettePos.includes(set.common.prompt.pos)||set.common.prompt.neg!==PALETTE_RESEARCH_UC||
      set.common.prompt.chars.length!==0)fail();
   if(set.groups.length<2)fail();
  }
  const seenRecipes=new Set();
  const seenSeeds=new Set();
  set.groups.forEach((g,i)=>{
   if(!shape(g,["slot","slots","source","status","id","seed"])||g.slot!=="ABCD"[i]||
      !["미실행","성공","실패","취소","세션에만 보관"].includes(g.status)||("id" in g&&!Number.isSafeInteger(g.id))||
      ("seed" in g&&(!Number.isInteger(g.seed)||g.seed<0||g.seed>4294967295))||
      !Array.isArray(g.slots)||!g.slots.every(v=>shape(v,["tag","weight"])&&typeof v.tag==="string"&&Number.isFinite(v.weight))||
      labSlots(g.slots).length!==g.slots.length)fail();
   if(g.source!==null){
    if(hasPal)fail();
    checkSource(g.source,false);
   }
   if(hasPal){
    if(!("seed" in g))fail();
    if(i===0&&g.seed!==set.seed)fail();
    if(set.palette.seedMode==="same"&&g.seed!==set.seed)fail();
    if(set.palette.seedMode==="separate"){
     if(seenSeeds.has(g.seed))fail();
     seenSeeds.add(g.seed);
    }
    const sig=paletteRecipeSig(g.slots);
    if(seenRecipes.has(sig))fail();
    seenRecipes.add(sig);
   }else{
    if("seed" in g&&g.seed!==set.seed)fail();
   }
  });
  if(hasPal){
   const normGroups=set.groups.map(g=>labSlots(g.slots));
   const baseTags=normGroups[0].map(s=>s.tag);
   const mode=set.palette.mode;
   if(mode==="solo"&&baseTags.length!==1)fail();
   if(mode==="balance"&&baseTags.length<2)fail();
   for(const ng of normGroups){
    if(ng.length!==baseTags.length||ng.some((s,j)=>s.tag!==baseTags[j]))fail();
   }
   const changed=[];
   for(let j=0;j<baseTags.length;j++){
    const tws=normGroups.map(ng=>Math.round(ng[j].weight*20));
    if(new Set(tws).size>1)changed.push(j);
   }
   if(mode==="balance"){
    if(changed.length!==2)fail();
    const [ia,ib]=changed;
    const a0=Math.round(normGroups[0][ia].weight*20),b0=Math.round(normGroups[0][ib].weight*20);
    for(const ng of normGroups){
     const da=Math.round(ng[ia].weight*20)-a0,db=Math.round(ng[ib].weight*20)-b0;
     if(da+db!==0)fail();
    }
   }else{
    if(changed.length!==1)fail();
   }
   if(set.palette.plan!==undefined){
    checkPalettePlan(set.palette.plan,set.palette.mode,set.groups);
   }
  }
 }
 return rows;
}
function readLabSets(){
 try{return checkedLabSets(JSON.parse(localStorage.getItem(LAB_SETS_KEY)??"[]"));}
 catch(e){throw new Error("저장된 연구 기록을 읽지 못했습니다. 기존 기록은 변경하지 않았습니다.",{cause:e});}
}
function storeLabSet(set){
 const rows=readLabSets().filter(row=>row.id!==set.id);rows.unshift(set);
 safeSetStorage(LAB_SETS_KEY,JSON.stringify(checkedLabSets(rows)));
}
function labNode(tag,text){
 const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;
}
function rd210BuildCompare(host,recipes,aux){
 const panel=labNode("details");panel.dataset.rdEphemeral="";panel.className="art-fold rd210-compare";panel.id="rd210-compare";
 panel.append(labNode("summary","화풍 연구 · Weight Lab"));
 const count=labNode("select");count.id="rd210-compare-count";count.setAttribute("aria-label","실험군 수");
 for(const n of [1,2,3,4])count.add(new Option(n===1?"단일 생성":n+"군 비교",String(n)));
 count.value="2";const groups=labNode("div");groups.className="r25-groups";
 const status=labNode("p");status.id="rd210-compare-status";status.setAttribute("role","status");
 const results=labNode("div");results.id="rd210-results";results.className="r25-groups";
 const editors=[],urls=new Map(),sessionResults=new Map(),cards=new Map(),library=labNode("div");
 let restored=null,wlRestored=null,viewRevision=0,compareMode="manual";
 const viewingResults=()=>document.body.dataset.rdWorkspace==="lab"&&!panel.hidden&&panel.open;
 const guardNotRunning=()=>{if(rd210Compare.controller){status.textContent="생성 중에는 연구 설정을 변경할 수 없습니다.";return false;}return true;};
 const sourceNote=labNode("p","공통 조건 · 현재 생성 입력과 설정");
 const useCurrent=rd210Button("현재 설정 사용",()=>{if(!guardNotRunning())return;restored=null;sourceNote.textContent="공통 조건 · 현재 생성 입력과 설정"});
 function sourceSnapshot(){
  const style=getSelectedArtStyle(),state=structuredClone(captureState());
  const input=window.rdNai.researchInput();
  if(!input.prompt?.pos?.trim())throw new Error("먼저 생성 입력을 준비해 주세요.");
  return {prompt:structuredClone(input.prompt),mode:input.mode,style:style?.id||"",stylePos:style?.pos||"",styleProfile:{neg:style?.neg||"",skin:style?.skin||"",dotMode:!!style?.dotMode},state};
 }
 function sceneKey(state){
  const scene={...state};delete scene.artId;delete scene.style;delete scene.dotToggleMode;
  return JSON.stringify(scene);
 }
 function copyEditor(to,from){
  setRows(to,rowsAt(from));editors[to].source=structuredClone(editors[from].source||null);
  editors[to].note.textContent=editors[from].note.textContent;
 }
 const catalog=labNode("datalist");catalog.id="r25-artists";
 function fillCatalog(){catalog.replaceChildren(...readArtistVault().map(a=>new Option(a.tag,a.tag)))}
 panel.addEventListener("toggle",()=>{if(panel.open){fillCatalog();refreshLibrary().catch(report)}});
 function report(e){status.textContent=e.message||String(e)}
 groups.addEventListener("input",()=>{if(results.childElementCount)status.textContent="편집값 변경 · 아래 결과는 생성 당시 설정입니다."});
 const rowsAt=i=>editors[i].slots.map(({artist,weight})=>({tag:artist.value,weight:Number(weight.value)}));
 function setRows(i,rows){
  editors[i].slots.forEach(({artist,weight},j)=>{artist.value=rows[j]?.tag||"";weight.value=String(rows[j]?.weight??1)});
 }
 function setCount(){
  editors.forEach((e,i)=>e.card.hidden=i>=Number(count.value));
  limitNote.textContent="생성 요청 "+count.value+"건 · 한 장씩 실행 · 면적 1,048,576 이하 · 최대 28스텝";
 }
 const limitNote=labNode("p");
 for(let i=0;i<4;i++){
  const card=labNode("fieldset"),slots=[],name="ABCD"[i];card.className="r25-panel";
  const note=labNode("p","공통 화풍 사용");
  card.append(labNode("legend","실험군 "+name),note);editors.push({card,slots,note,source:null});
  for(let j=0;j<4;j++){
   const row=labNode("div");row.className="r25-slot";
   const artist=labNode("input"),weight=labNode("input");artist.placeholder="작가 "+(j+1);artist.setAttribute("list",catalog.id);
   artist.setAttribute("aria-label",name+" 작가 "+(j+1));weight.setAttribute("aria-label",name+" 가중치 "+(j+1));
   weight.type="number";weight.min="0";weight.max="2";weight.step=".05";weight.value="1";
   slots.push({artist,weight});row.append(artist,weight);card.append(row);
  }
  card.append(rd210Button("현재 연구 조합 담기",()=>{if(!wlGuard())return;try{setRows(i,wlCurrentSlots());if(results.childElementCount)status.textContent="편집값 변경 · 아래 결과는 생성 당시 설정입니다.";}catch(e){report(e)}}),
   rd210Button("현재 화풍 입력 담기",()=>{try{editors[i].source=sourceSnapshot();note.textContent="고정 입력 · "+(getSelectedArtStyle()?.name||"화풍 미선택")}catch(e){report(e)}}),
   rd210Button("공통 화풍 사용",()=>{editors[i].source=null;note.textContent="공통 화풍 사용"}));
  if(i)card.append(rd210Button("A에서 복제",()=>copyEditor(i,0)),rd210Button("A로 복제",()=>copyEditor(0,i)));
  groups.append(card);
 }
 count.addEventListener("change",setCount);setCount();

 // --- PALETTE / Weight Lab UI (R2) ---
 const wlState={mode:"solo",preset:"standing",stepTw:2,seedMode:"same",targetA:0,targetB:1,overrides:[null,null,null,null]};
 const wlWrap=labNode("fieldset");wlWrap.className="wl-panel";wlWrap.id="wl-panel";wlWrap.hidden=true;
 const wlRestoredBar=labNode("div");wlRestoredBar.className="wl-bar";wlRestoredBar.hidden=true;
 const wlRestoredNote=labNode("span");wlRestoredNote.className="wl-badge";
 const wlClearRestored=rd210Button("현재 옵션 사용",()=>{if(!guardNotRunning())return;wlRestored=null;wlSync();});
 wlRestoredBar.append(wlRestoredNote,wlClearRestored);
 const wlModeBar=labNode("div");wlModeBar.className="wl-modes";wlModeBar.setAttribute("role","group");wlModeBar.setAttribute("aria-label","가중치 연구 모드");
 const wlModeBtns=PALETTE_MODES.map(m=>{
  const b=labNode("button",PALETTE_MODE_LABELS[m]);b.type="button";b.dataset.wlMode=m;
  b.addEventListener("click",()=>{wlState.mode=m;wlState.overrides=[null,null,null,null];wlRestored=null;wlSync();});
  wlModeBar.append(b);return b;
 });
 const wlPresetBar=labNode("div");wlPresetBar.className="wl-presets";wlPresetBar.setAttribute("role","group");wlPresetBar.setAttribute("aria-label","표준 연구 포즈");
 const wlPresetBtns=PALETTE_RESEARCH_POSES.map(p=>{
  const b=labNode("button",p.label);b.type="button";b.dataset.wlPreset=p.id;
  b.addEventListener("click",()=>{wlState.preset=p.id;wlRestored=null;wlSync();});
  wlPresetBar.append(b);return b;
 });
 const wlStepBar=labNode("div");wlStepBar.className="wl-steps";wlStepBar.setAttribute("role","group");wlStepBar.setAttribute("aria-label","가중치 간격");
 wlStepBar.append(labNode("span","간격"));
 const wlStepBtns=PALETTE_STEPS_TW.map(tw=>{
  const b=labNode("button",paletteFormatTw(tw));b.type="button";b.dataset.wlStep=String(tw);
  b.addEventListener("click",()=>{wlState.stepTw=tw;wlState.overrides=[null,null,null,null];wlRestored=null;wlSync();});
  wlStepBar.append(b);return b;
 });
 const wlSeedBar=labNode("div");wlSeedBar.className="wl-seeds";wlSeedBar.setAttribute("role","group");wlSeedBar.setAttribute("aria-label","시드 모드");
 const wlSeedBtns=[
  ["same","동일 시드 (가중치 비교)"],
  ["separate","개별 시드 (강건성 비교)"]
 ].map(([sm,label])=>{
  const b=labNode("button",label);b.type="button";b.dataset.wlSeed=sm;
  b.addEventListener("click",()=>{wlState.seedMode=sm;wlRestored=null;wlSync();});
  wlSeedBar.append(b);return b;
 });
 const wlSeedNotice=labNode("p");wlSeedNotice.className="wl-seed-warn";
 const wlSoloHint=labNode("p");wlSoloHint.className="wl-card-note";wlSoloHint.hidden=true;
 const wlImportMixer=rd210Button("기존 믹서 조합 불러오기",()=>wlLoadRecipe(artistMixerSlots));
 wlImportMixer.id="wl-import-mixer";
 const wlRowsHost=labNode("div");wlRowsHost.className="wl-rows";
 const wlRows=[];
 for(let i=0;i<4;i++){
  const rowEl=labNode("div");rowEl.className="wl-row";
  const artist=labNode("input");artist.placeholder="작가 "+(i+1);artist.setAttribute("list",catalog.id);artist.setAttribute("aria-label","Weight Lab 작가 "+(i+1));
  const weight=labNode("input");weight.type="number";weight.min="0";weight.max="2";weight.step=".05";weight.value=i===0?"1":"0";weight.setAttribute("aria-label","Weight Lab 가중치 "+(i+1));
  const lockBtn=labNode("button","🔓");lockBtn.type="button";lockBtn.setAttribute("aria-label","작가 "+(i+1)+" 잠금");
  const targetBtn=labNode("button","변동");targetBtn.type="button";targetBtn.setAttribute("aria-label","작가 "+(i+1)+" 변동 대상");
  const entry={rowEl,artist,weight,lockBtn,targetBtn,locked:false};
  lockBtn.addEventListener("click",()=>{entry.locked=!entry.locked;wlState.overrides=[null,null,null,null];wlRestored=null;wlSync();});
  targetBtn.addEventListener("click",()=>{
   if(wlState.mode==="combination"){wlState.targetA=i;}
   else if(wlState.mode==="balance"){
    if(wlState.targetA===i){const tmp=wlState.targetA;wlState.targetA=wlState.targetB;wlState.targetB=tmp;}
    else if(wlState.targetB===i){/* keep */}
    else{wlState.targetB=wlState.targetA;wlState.targetA=i;}
   }
   wlState.overrides=[null,null,null,null];wlRestored=null;wlSync();
  });
  // DEF-02 fix: NEVER silently activate a 0.00 weight when editing artist tag.
  artist.addEventListener("input",()=>{wlState.overrides=[null,null,null,null];wlRestored=null;wlSync();});
  weight.addEventListener("input",()=>{wlState.overrides=[null,null,null,null];wlRestored=null;wlSync();});
  const precision=labNode("div");precision.className="wl-precision";
  const track=labNode("div");track.className="wl-precision-track";
  const range=labNode("input");range.type="range";range.min="0.5";range.max="2";range.step=".05";range.setAttribute("aria-label","작가 "+(i+1)+" 가중치 슬라이더");track.append(range);
  const stateLabel=labNode("span");stateLabel.className="wl-precision-state";
  const setPrecision=value=>{if(entry.locked||weight.disabled||wlWrap.disabled||!wlGuard()){entry.syncPrecision();return;}const tw=Math.max(10,Math.min(40,Math.round(Number(value)*20)));if(!Number.isFinite(tw))return;const next=String(tw/20);if(weight.value===next||Number(weight.value)===Number(next))return;weight.value=next;weight.dispatchEvent(new Event("input",{bubbles:true}));};
  const minus=rd210Button("−",()=>{const n=Number(weight.value);if(n>=.5)setPrecision(n-.05);});minus.setAttribute("aria-label","가중치 0.05 감소");
  const plus=rd210Button("+",()=>setPrecision(Number(weight.value)===0?.5:Number(weight.value)+.05));plus.setAttribute("aria-label","가중치 0.05 증가");
  const reset=rd210Button("1.00 초기화",()=>setPrecision(1));
  range.addEventListener("input",()=>setPrecision(range.value));
  const marks=labNode("div");marks.className="wl-precision-marks";marks.append(labNode("span","0.50"),labNode("span","1.00"),labNode("span","2.00"));marks.setAttribute("aria-hidden","true");
  const actions=labNode("div");actions.className="wl-precision-actions";actions.append(stateLabel,reset);
  precision.append(minus,track,plus,marks,actions);
  entry.syncPrecision=()=>{const n=Number(weight.value),valid=weight.value!==""&&n>=.5&&n<=2&&Math.abs(n*20-Math.round(n*20))<1e-7,off=entry.locked||weight.disabled;const shown=valid?n:.5;range.value=String(shown);range.style.setProperty("--ob-fill",((shown-.5)/1.5*100)+"%");precision.toggleAttribute("data-inactive",!valid);range.setAttribute("aria-valuetext",valid?n.toFixed(2):n===0?"비활성 · 조절하면 활성화":"직접 입력 범위 확인");stateLabel.textContent=valid?n.toFixed(2):n===0?"0.00 · 비활성":"범위 확인";range.disabled=off;minus.disabled=off||!valid||n<=.5;plus.disabled=off||n>=2;reset.disabled=off||n===1;};
  rowEl.append(artist,weight,lockBtn,targetBtn,precision);wlRowsHost.append(rowEl);wlRows.push(entry);entry.syncPrecision();
 }
 const wlPreviewNote=labNode("p");wlPreviewNote.id="wl-preview-note";wlPreviewNote.className="wl-card-note";
 const wlPreviewHost=labNode("div");wlPreviewHost.id="wl-preview-grid";wlPreviewHost.className="wl-preview-grid";
 let wlLastPlan={ok:false,error:"",variants:[],activeCount:0};

 // DEF-02 fix: in solo mode, project only row 0 into buildVariants while preserving rows 2-4 untouched.
 function wlReadConfig(){
  const allRows=wlRows.map(r=>({tag:r.artist.value,weight:Number(r.weight.value),locked:r.locked}));
  const rows=wlState.mode==="solo"?[allRows[0]]:allRows;
  return {
   mode:wlState.mode,
   stepTw:wlState.stepTw,
   targetA:wlState.mode==="solo"?0:wlState.targetA,
   targetB:wlState.mode==="balance"?wlState.targetB:-1,
   overrides:wlState.overrides.map(ov=>ov?{targetATw:Number(ov.targetATw)}:null),
   rows
  };
 }
 // DEF-01 fix: exact full plan restoration (separate from winner re-center).
 function wlRestoreExactSet(set){
  if(!guardNotRunning())return;
  const pm=set.palette;
  if(!pm||!pm.plan)return;
  const p=pm.plan;
  wlState.mode=pm.mode;
  wlState.preset=pm.preset;
  wlState.seedMode=pm.seedMode;
  wlState.stepTw=p.stepTw;
  wlState.targetA=p.targetA;
  wlState.targetB=p.targetB;
  wlState.overrides=p.overrides.map(ov=>ov?{targetATw:ov.targetATw}:null);
  wlRows.forEach((r,i)=>{
   const src=p.rows[i];
   if(src){r.artist.value=src.tag;r.weight.value=String(src.weight);r.locked=Boolean(src.locked);}
   else{r.artist.value="";r.weight.value="0";r.locked=false;}
  });
  wlRestored=structuredClone({options:set.common.options,seed:set.seed,seeds:set.groups.map(g=>g.seed),seedMode:pm.seedMode});
  setCompareMode("palette");
  wlSync();
 }
 // R2-01 fix: winner re-center checks exact active artist set equality; preserves locks/targets/step only on exact match.
 function wlRecenterFromSlots(slots,presetId){
  if(!guardNotRunning())return;
  const cleanSlots=labSlots(slots);
  const byTag=new Map(cleanSlots.map(s=>[s.tag,s.weight]));
  const idxs=wlState.mode==="solo"?[0]:[0,1,2,3];
  const activeUI=[];
  const seenUI=new Set();
  let uiValid=true;
  for(const i of idxs){
   const r=wlRows[i],tag=r.artist.value.trim(),tw=paletteToTw(r.weight.value);
   if(tw===null){uiValid=false;break;}
   if(!tag||tw===0)continue;
   if(tw<PALETTE_MIN_TW||tw>PALETTE_MAX_TW){uiValid=false;break;}
   const clean=rd210CleanSlots([{tag,weight:paletteFromTw(tw)}])[0]?.tag||"";
   if(!clean||seenUI.has(clean)){uiValid=false;break;}
   seenUI.add(clean);
   activeUI.push({i,tag:clean});
  }
  const modeOk=(wlState.mode==="solo"&&cleanSlots.length===1)||(wlState.mode==="combination"&&cleanSlots.length>=1)||(wlState.mode==="balance"&&cleanSlots.length>=2);
  const sameSet=uiValid&&modeOk&&activeUI.length===byTag.size&&activeUI.every(x=>byTag.has(x.tag));
  if(sameSet){
   for(const x of activeUI){wlRows[x.i].weight.value=String(byTag.get(x.tag));}
  }else{
   wlRows.forEach((r,i)=>{
    const s=cleanSlots[i];
    r.artist.value=s?s.tag:"";
    r.weight.value=s?String(s.weight):"0";
    r.locked=false;
   });
   if(cleanSlots.length===1){
    wlState.mode="solo";wlState.targetA=0;wlState.targetB=-1;
   }else{
    if(wlState.mode==="solo")wlState.mode="combination";
    wlState.targetA=0;wlState.targetB=wlState.mode==="balance"?1:-1;
   }
  }
  if(presetId&&Object.hasOwn(PALETTE_POSE_MAP,presetId))wlState.preset=presetId;
  wlState.overrides=[null,null,null,null];
  wlRestored=null;
  setCompareMode("palette");
  wlSync();
 }
 // v3.5.10: unified research workflow. UI-only drafts never mutate builder or legacy mixer.
 function wlGuard(){
  if(!guardNotRunning())return false;
  if(window.rdNai?.isBusy?.()||window.rd210PoseBusy?.()){window.rdToast?.("생성 중에는 연구 설정을 변경할 수 없습니다.","warn");return false;}
  return true;
 }
 const wlAllRows=()=>wlRows.map(r=>({tag:r.artist.value,weight:Number(r.weight.value),locked:r.locked}));
 function wlCurrentSlots(){return labSlots(wlReadConfig().rows);}
 function wlWarn(message){status.textContent=message;window.rdToast?.(message,"warn");return false;}
 function wlReveal(){fillCatalog();setCompareMode("palette");window.rdOpenPaletteResearch?.();}
 function wlResetOverrides(){wlState.overrides=[null,null,null,null];wlRestored=null;}
 function wlPickTargets(){
  const open=wlAllRows().map((r,i)=>r.tag.trim()&&r.weight>0&&!r.locked?i:-1).filter(i=>i>=0);
  if(wlState.mode!=="solo"&&!open.includes(wlState.targetA))wlState.targetA=open[0]??0;
  if(wlState.mode==="balance"&&(!open.includes(wlState.targetB)||wlState.targetB===wlState.targetA))wlState.targetB=open.find(i=>i!==wlState.targetA)??-1;
 }
 function wlAddArtist(raw){
  if(!wlGuard())return false;
  const tag=normArtistKey(raw),item=readArtistVault().find(v=>normArtistKey(v.tag)===tag);
  if(!tag||!item)return wlWarn("작가 도감에 등록된 작가를 선택해 주세요.");
  const rows=wlAllRows(),matches=rows.map((r,i)=>normArtistKey(r.tag)===tag?i:-1).filter(i=>i>=0);
  if(matches.length>1||matches.some(i=>rows[i].weight!==0||rows[i].locked))return wlWarn("이미 연구에 있거나 잠긴 작가입니다.");
  const idx=matches[0]??rows.findIndex(r=>!r.tag.trim()&&!r.locked);
  if(idx<0)return wlWarn("빈 슬롯이 없습니다. 직접 비우고 추가해 주세요.");
  const tw=paletteToTw(item.weight),weight=tw>=PALETTE_MIN_TW&&tw<=PALETTE_MAX_TW?paletteFromTw(tw):1;
  const next=rows.map((r,i)=>i===idx?{tag,weight,locked:false}:r);
  let clean;try{clean=labSlots(next)}catch(e){return wlWarn(e.message);}
  // A solo draft must use row 1; never move or discard another populated row implicitly.
  if(clean.length===1&&idx!==0)return wlWarn("단독 연구는 첫 번째 슬롯을 비우고 추가해 주세요.");
  wlRows[idx].artist.value=tag;wlRows[idx].weight.value=String(weight);
  if(clean.length===1){wlState.mode="solo";wlState.targetA=0;wlState.targetB=-1;}
  else if(wlState.mode==="solo")wlState.mode="combination";
  wlPickTargets();wlResetOverrides();wlReveal();window.rdToast?.("연구에 담았습니다.");return true;
 }
 function wlLoadRecipe(rows){
  if(!wlGuard())return false;
  let clean;try{clean=labSlots(rows)}catch(e){return wlWarn(e.message);}
  const current=wlAllRows();
  if(current.some((r,i)=>r.locked&&(!clean[i]||normArtistKey(r.tag)!==clean[i].tag||r.weight!==clean[i].weight)))return wlWarn("잠긴 슬롯과 레시피가 다릅니다. 잠금을 풀어 주세요.");
  wlRows.forEach((r,i)=>{r.artist.value=clean[i]?.tag||"";r.weight.value=String(clean[i]?.weight??0);});
  wlState.mode=clean.length===1?"solo":wlState.mode==="balance"?"balance":"combination";
  if(wlState.mode==="solo"){wlState.targetA=0;wlState.targetB=-1;}
  wlPickTargets();wlResetOverrides();wlReveal();return true;
 }
 function wlSaveRecipe(name){if(!wlGuard())return false;try{return rd210SaveRecipe(wlCurrentSlots(),name)}catch(e){return wlWarn(e.message)}}
 function wlSaveCurrent(name){if(!wlGuard())return;try{saveStyle(wlCurrentSlots(),name,paletteSourceSnapshot(wlState.preset))}catch(e){wlWarn(e.message)}}
 let wlLastRandomPool="all";
 function wlRoll(pool){
  if(!wlGuard())return;
  const next=rollArtistMixer(pool,wlAllRows(),wlWarn);
  if(next&&wlLoadRecipe(next)){wlLastRandomPool=pool;window.rdToast?.("4명 배합 완료 · 잠긴 슬롯 유지");}
 }
 function wlSync(){
  wlModeBtns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wlMode===wlState.mode)));
  wlPresetBtns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wlPreset===wlState.preset)));
  wlStepBtns.forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.wlStep)===wlState.stepTw)));
  wlSeedBtns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wlSeed===wlState.seedMode)));
  wlRestoredBar.hidden=!wlRestored;
  if(wlRestored){
   wlRestoredNote.textContent=wlRestored.seedMode==="separate"
    ?"저장된 연구 복원 · 개별 시드 "+wlRestored.seeds.join(", ")
    :"저장된 연구 복원 · 시드 "+wlRestored.seed;
  }
  wlSeedNotice.textContent=wlState.seedMode==="separate"
   ?"개별 시드 모드 · 각 실험군이 서로 다른 시드를 사용하는 강건성 비교입니다."
   :"동일 시드 모드 · 모든 실험군이 같은 시드로 작가 가중치 차이만 비교합니다.";
  const hiddenExtra=wlState.mode==="solo"&&wlRows.slice(1).some(r=>r.artist.value.trim()&&Number(r.weight.value)>0);
  wlSoloHint.hidden=!hiddenExtra;
  if(hiddenExtra)wlSoloHint.textContent="단독 모드 · 1번 작가만 연구합니다 (2~4번 조합 설정은 보존됩니다).";
  wlRows.forEach((r,i)=>{
   r.rowEl.hidden=wlState.mode==="solo"&&i>0;r.syncPrecision();
   r.lockBtn.textContent=r.locked?"🔒":"🔓";
   r.lockBtn.setAttribute("aria-pressed",String(r.locked));
   if(wlState.mode==="solo"){r.targetBtn.hidden=true;}
   else if(wlState.mode==="combination"){
    r.targetBtn.hidden=false;
    const isT=wlState.targetA===i;
    r.targetBtn.textContent=isT?"변동 대상":"고정";
    r.targetBtn.setAttribute("aria-pressed",String(isT));
   }else{
    r.targetBtn.hidden=false;
    const isA=wlState.targetA===i,isB=wlState.targetB===i;
    r.targetBtn.textContent=isA?"A(+)":isB?"B(-)":"고정";
    r.targetBtn.setAttribute("aria-pressed",String(isA||isB));
   }
  });
  wlLastPlan=paletteBuildVariants(wlReadConfig());
  wlPreviewHost.replaceChildren();
  if(!wlLastPlan.ok){
   wlPreviewNote.textContent="생성 불가 · "+wlLastPlan.error;
   if(compareMode==="palette")limitNote.textContent="가중치 연구 · "+wlLastPlan.error;
  }else{
   const presetObj=PALETTE_POSE_MAP[wlState.preset];
   wlPreviewNote.textContent="생성 요청 "+wlLastPlan.activeCount+"건 · "+PALETTE_MODE_LABELS[wlState.mode]+" · "+presetObj.label+" · "+(wlState.seedMode==="same"?"동일 시드":"개별 시드");
   if(compareMode==="palette")limitNote.textContent="생성 요청 "+wlLastPlan.activeCount+"건 · 한 장씩 실행 · 표준 중립 연구 포즈 ("+presetObj.label+")";
  }
  for(let idx=0;idx<wlLastPlan.variants.length;idx++){
   const v=wlLastPlan.variants[idx];
   const card=labNode("div");card.className="wl-card"+(v.enabled?"":" is-off");card.dataset.wlSlot=v.slot;
   const head=labNode("div");head.className="wl-card-head";
   head.append(labNode("span","실험군 "+v.slot),labNode("span",v.enabled?(v.offset>=0?"+":"")+v.offset+"스텝":"비활성"));
   card.append(head);
   if(v.enabled){
    const mix=labNode("p",rd210MixText(v.slots));mix.className="wl-card-mix";
    const ovRow=labNode("div");ovRow.className="wl-bar";
    const ovInput=labNode("input");ovInput.type="number";ovInput.min="0.5";ovInput.max="2";ovInput.step=".05";
    ovInput.value=paletteFormatTw(v.targetATw);ovInput.style.width="80px";ovInput.style.minHeight="44px";
    ovInput.setAttribute("aria-label",v.slot+"군 변동 가중치 직접 수정");
    ovInput.addEventListener("change",()=>{wlState.overrides[idx]={targetATw:Number(ovInput.value)};wlRestored=null;wlSync();});
    ovRow.append(labNode("span","기준값"),ovInput);
    card.append(mix,ovRow);
   }else{
    const why=labNode("p",v.reason||"생성 불가");why.className="wl-card-note";
    card.append(why);
   }
   wlPreviewHost.append(card);
  }
  if(results.childElementCount&&compareMode==="palette"&&!rd210Compare.controller){
   status.textContent="Weight Lab 설정 변경 · 아래 결과는 생성 당시 설정입니다.";
  }
 }
 const wlSaveBar=labNode("div");wlSaveBar.className="wl-bar";
 const wlStyleName=labNode("input");wlStyleName.maxLength=80;wlStyleName.placeholder="그림체 이름";wlStyleName.setAttribute("aria-label","그림체 이름");
 wlSaveBar.append(wlStyleName,rd210Button("현재 조합을 그림체에 저장",()=>wlSaveCurrent(wlStyleName.value)));
 const wlRandom=labNode("details");wlRandom.className="art-fold";wlRandom.append(labNode("summary","랜덤 조합 · 4명"));
 const wlRandomBar=labNode("div");wlRandomBar.className="wl-bar";
 for(const [key,title] of ARTIST_MIXER_RECIPES_V29)wlRandomBar.append(rd210Button(title,()=>wlRoll(key)));
 wlRandomBar.append(rd210Button("리롤",()=>wlRoll(wlLastRandomPool)));wlRandom.append(wlRandomBar);
 wlWrap.append(wlRestoredBar,wlModeBar,wlPresetBar,wlStepBar,wlSeedBar,wlSeedNotice,wlSoloHint,wlRowsHost,wlSaveBar,wlPreviewNote,wlPreviewHost,wlRandom,wlImportMixer);

 const modeSwitch=labNode("div");modeSwitch.className="wl-tabs";modeSwitch.setAttribute("role","tablist");
 const tabManual=labNode("button","수동 비교 (A~D)");tabManual.type="button";tabManual.id="rd210-mode-manual";
 const tabPalette=labNode("button","가중치 연구 (Weight Lab)");tabPalette.type="button";tabPalette.id="rd210-mode-palette";
 const manualTopWrap=labNode("div");
 function setCompareMode(nextMode){
  compareMode=nextMode==="palette"?"palette":"manual";
  tabManual.setAttribute("aria-pressed",String(compareMode==="manual"));
  tabPalette.setAttribute("aria-pressed",String(compareMode==="palette"));
  const isPal=compareMode==="palette";
  manualTopWrap.hidden=isPal;
  jumps.hidden=isPal;
  groups.hidden=isPal;
  wlWrap.hidden=!isPal;
  start.textContent=isPal?"가중치 연구 생성":"비교 생성";
  if(isPal)wlSync();
  else setCount();
 }
 tabManual.addEventListener("click",()=>setCompareMode("manual"));
 tabPalette.addEventListener("click",()=>setCompareMode("palette"));
 modeSwitch.append(tabManual,tabPalette);

 function saveStyle(slots,name,source){
  const styles=readArtStyles(),id="mix_"+rd210ResearchId();
  const base=source?.styleProfile,mix=rd210MixText(slots);
  const pos=source?.mode!=="palette"&&base&&source.stylePos?rd210InjectArtists(source.stylePos,mix,source.stylePos,{stripBaAnchor:source.style==="ba"}):mix+", "+MIXER_QUALITY_TAIL;
  const row={id,name:name.trim()||"연구 화풍",dotMode:source?.mode==="palette"?false:(base?.dotMode||false),pos,skin:source?.mode==="palette"?"":(base?.skin||""),neg:source?.mode==="palette"?(base?.neg||MIXER_LAB_UC):(base?.neg??NEGATIVE_BA_PROMPT)};
  if(!writeStorageWithUndo(ART_STYLES_KEY,[...styles,row],{viewOnly:true}))return;
  paintArtStyles();status.textContent="나의 그림체에 저장했습니다.";
 }
 function renderResult(set,g,blob){
  const id=set.id+"/"+g.slot;
  if(!sessionResults.has(id))sessionResults.set(id,{set,g,blob:g.id?null:blob});
  if(!viewingResults()||cards.has(id))return;
  const card=labNode("article");cards.set(id,card);card.className="r25-panel";
  const image=labNode("img"),url=URL.createObjectURL(blob);urls.set(card,url);
  image.src=url;image.alt=g.slot+" 생성 결과";image.style.maxWidth="100%";
  const name=labNode("input");name.value=(set.palette?"팔레트 ":"연구 ")+g.slot;name.setAttribute("aria-label","화풍 이름");
  const o=set.common.options;
  const actualSeed=Number.isInteger(g.seed)?g.seed:set.seed;
  const seedLabel=set.palette?.seedMode==="separate"?"개별 시드 "+actualSeed:"시드 "+actualSeed;
  card.append(image,labNode("b","생성 당시 "+g.slot+" · "+seedLabel));
  if(set.palette){
   const badge=labNode("span","PALETTE · "+PALETTE_MODE_LABELS[set.palette.mode]+" · "+(PALETTE_POSE_MAP[set.palette.preset]?.label||set.palette.preset));
   badge.className="wl-badge";card.append(badge);
  }
  card.append(labNode("p",rd210MixText(g.slots)),
   labNode("p",o.model+" · "+o.size+" · "+o.steps+"스텝 · CFG "+o.scale+" · "+o.sampler),name,
   rd210Button("나의 그림체에 저장",()=>saveStyle(g.slots,name.value,g.source||set.common)));
  if(set.palette){
   card.append(rd210Button("이 결과로 재중심",()=>wlRecenterFromSlots(g.slots,set.palette.preset)));
  }else{
   card.append(rd210Button("A에 불러오기",()=>{
    if(!guardNotRunning())return;
    restored=structuredClone(set);sourceNote.textContent="저장된 공통 입력 · 시드 "+set.seed;
    setRows(0,g.slots);editors[0].source=structuredClone(g.source||null);editors[0].note.textContent="기준 결과 "+g.slot+"에서 복제";
   }));
  }
  if(g.slots.length===4)card.append(rd210Button("4슬롯 레시피 저장",()=>rd210SaveRecipe(g.slots,name.value)));
  card.append(rd210Button("결과 크게 보기",()=>{if(g.id)window.rdNai.galOpen(g.id,"lab");else if(image.requestFullscreen)image.requestFullscreen().catch(report);else image.scrollIntoView({block:"center"})}));
  card.append(rd210Button("결과 닫기",()=>{URL.revokeObjectURL(url);urls.delete(card);cards.delete(id);sessionResults.delete(id);card.remove()}));results.prepend(card);
 }
 async function refreshLibrary(){
  const sets=readLabSets(),records=await window.rdNai.galList();library.replaceChildren();
  for(const set of sets){
   const item=labNode("details");
   const titlePrefix=set.palette?"[PALETTE "+PALETTE_MODE_LABELS[set.palette.mode]+"] ":"";
   const seedHead=set.palette?.seedMode==="separate"?"개별 시드":"시드 "+set.seed;
   item.append(labNode("summary",titlePrefix+set.groups.length+"군 · "+seedHead));
   for(const g of set.groups){
    const rec=records.find(r=>r.meta?.compareSetId===set.id&&r.meta.compareSlot===g.slot);
    const gSeed=Number.isInteger(g.seed)?g.seed:set.seed;
    const row=labNode("div");row.append(labNode("span",g.slot+" · 시드 "+gSeed+" · "+(rec?"저장됨":g.status==="성공"?"삭제된 이미지":g.status)));
    if(rec)row.append(rd210Button("결과 보기",async()=>{const blob=await window.rdNai.galFull(rec.id);if(blob)renderResult(set,{...g,id:rec.id},blob)}));
    item.append(row);
   }
   const hasFullPlan=!set.palette||Boolean(set.palette.plan);
   const reloadLabel=set.palette&&!hasFullPlan?"기준 레시피로 재중심 (구 기록)":"연구 설정 불러오기";
   item.append(rd210Button(reloadLabel,async()=>{
    if(!guardNotRunning())return;
    if(!await rdConfirm({title:reloadLabel,body:set.palette&&!hasFullPlan?"계획 스냅샷이 없는 구 기록입니다. 대표 레시피로 Weight Lab 중심값만 설정합니다.":"현재 비교군 편집값을 교체합니다.",confirmText:"불러오기"}))return;
    if(!guardNotRunning())return;
    if(set.palette){
     if(set.palette.plan)wlRestoreExactSet(set);
     else{
      const base=set.groups[0]?.slots||[];
      wlState.mode=set.palette.mode;wlState.preset=set.palette.preset;wlState.seedMode=set.palette.seedMode;
      wlRecenterFromSlots(base,set.palette.preset);
     }
    }else{
     setCompareMode("manual");
     restored=structuredClone(set);sourceNote.textContent="저장된 공통 입력 · 시드 "+set.seed;
     count.value=String(set.groups.length);setCount();set.groups.forEach((g,i)=>{setRows(i,g.slots);editors[i].source=g.source||null;editors[i].note.textContent=g.source?"저장된 화풍 입력":"공통 화풍 사용"});
    }
   }));library.append(item);
  }
 }
 window.rdRefreshLabSets=refreshLibrary;
 window.rdReleaseResearchViews=()=>{
  viewRevision++;for(const url of urls.values())URL.revokeObjectURL(url);
  urls.clear();cards.clear();results.replaceChildren();
 };
 window.rdShowResearchViews=async()=>{
  const rev=++viewRevision;
  for(const {set,g,blob} of sessionResults.values()){
   const source=blob||(g.id?await window.rdNai.galFull(g.id):null);
   if(rev!==viewRevision||!viewingResults())return;
   if(source)renderResult(set,g,source);
  }
 };
 const stop=rd210Button("중지",()=>rd210Compare.controller?.abort());stop.disabled=true;
 const start=rd210Button("비교 생성",async()=>{
  if(rd210Compare.controller)return;
  const nai=window.rdNai;
  const isPalette=compareMode==="palette";
  let common,o,batches,n,paletteMeta=null,frozenRestored=null;
  if(isPalette){
   const cfg=wlReadConfig();
   const plan=paletteBuildVariants(cfg);
   if(!plan.ok){report(new Error(plan.error));return}
   const activeVariants=plan.variants.filter(v=>v.enabled);
   batches=activeVariants.map(v=>labSlots(v.slots));
   n=batches.length;
   common=paletteSourceSnapshot(wlState.preset);
   frozenRestored=wlRestored?structuredClone(wlRestored):null;
   o=Object.assign({},frozenRestored?{...frozenRestored.options,seedLock:true,seed:String(frozenRestored.seed)}:nai.compareOptions(),{_noRefs:true,_noCustomCoords:true});
   paletteMeta={
    version:PALETTE_RESEARCH_VERSION,
    mode:wlState.mode,
    preset:wlState.preset,
    seedMode:wlState.seedMode,
    plan:{
     rows:cfg.rows.map(r=>({tag:r.tag,weight:r.weight,locked:Boolean(r.locked)})),
     targetA:plan.targetA,
     targetB:plan.targetB,
     stepTw:cfg.stepTw,
     overrides:cfg.overrides.map(ov=>ov?{targetATw:ov.targetATw}:null)
    }
   };
  }else{
   n=Number(count.value);
   try{common=restored?.common||sourceSnapshot()}catch(e){report(e);return}
   o=Object.assign({},restored?{...common.options,seedLock:true,seed:String(restored.seed)}:nai.compareOptions(),{_noRefs:true,_noCustomCoords:true});
   try{batches=Array.from({length:n},(_,i)=>labSlots(rowsAt(i)))}catch(e){report(e);return}
  }
  const p=common.prompt,key=nai.compareKey();
  if(!p?.pos||!key||!nai.isFree(o)){status.textContent="프롬프트와 API 키, 면적 1,048,576 이하·28스텝 이하 설정을 확인해 주세요.";return}
  if(!nai.claimCompare()){status.textContent="다른 생성이 진행 중입니다.";return}
  const ac=new AbortController();rd210Compare.controller=ac;start.disabled=true;stop.disabled=false;
  wlWrap.disabled=true;tabManual.disabled=true;tabPalette.disabled=true;
  let set,g;
  try{
   const baseSeed=o.seedLock&&o.seed!==""?Number(o.seed):crypto.getRandomValues(new Uint32Array(1))[0];
   if(!Number.isInteger(baseSeed)||baseSeed<0||baseSeed>4294967295)throw new Error("유효한 정수 시드가 필요합니다.");
   const groupSeeds=isPalette&&paletteMeta.seedMode==="separate"
    ?(frozenRestored?.seeds?.length===n?frozenRestored.seeds.slice():paletteDistinctSeeds(n))
    :Array.from({length:n},()=>baseSeed);
   const seed=groupSeeds[0];
   const options=Object.fromEntries(["model","effort","size","steps","scale","sampler","seed","seedLock","noise","rescale"].map(k=>[k,o[k]]));
   let sources,bodies;
   if(isPalette){
    sources=batches.map(()=>structuredClone(common));
    bodies=batches.map((slots,i)=>{
     const promptObj=paletteBuildPrompt(slots,paletteMeta.preset);
     return nai.buildBody(promptObj,o,groupSeeds[i]);
    });
    set={id:rd210ResearchId(),seed,palette:paletteMeta,common:{...common,options},groups:batches.map((slots,i)=>({slot:"ABCD"[i],slots,status:"미실행",source:null,seed:groupSeeds[i]}))};
   }else{
    const state=common.state||structuredClone(captureState());
    sources=editors.slice(0,n).map(editor=>structuredClone(editor.source||common));
    if(sources.some(source=>source.state&&sceneKey(source.state)!==sceneKey(state)))throw new Error("인원·장면 조건이 다른 입력이 있습니다. 같은 장면에서 다시 담아 주세요.");
    set={id:rd210ResearchId(),seed,common:{...common,options},groups:batches.map((slots,i)=>({slot:"ABCD"[i],slots,status:"미실행",source:editors[i].source?structuredClone(sources[i]):null}))};
    bodies=batches.map((slots,i)=>{
     const source=sources[i];const mix=rd210MixText(slots);
     const pos=rd210InjectArtists(source.prompt.pos,mix,source.stylePos||"",{stripBaAnchor:source.style==="ba"});
     return nai.buildBody({...source.prompt,pos},o,seed);
    });
    const varies=sources.some(source=>source.style!==sources[0].style||source.prompt.neg!==sources[0].prompt.neg||source.prompt.pos!==sources[0].prompt.pos||JSON.stringify(source.prompt.chars)!==JSON.stringify(sources[0].prompt.chars));
    sourceNote.textContent=varies?"화풍 전체 비교 · 품질·UC·앵커 또는 입력이 다릅니다.":"공통 입력 고정 · 작가와 가중치 비교";
   }
   checkedLabSets([set]);storeLabSet(set);
   for(const [i,body] of bodies.entries()){
    ac.signal.throwIfAborted();g=set.groups[i];const gSeed=groupSeeds[i];
    status.textContent=g.slot+" 생성 중 · 시드 "+gSeed;
    const timeout=setTimeout(()=>ac.abort(),120000);
    let blob;
    try{
     const response=await fetch(nai._ENDPOINT,{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:ac.signal,credentials:"omit",referrerPolicy:"no-referrer"});
     if(!response.ok)throw new Error("HTTP "+response.status+" · 비교 중단");
     const img=await nai.unzipFirstImage(await response.arrayBuffer());ac.signal.throwIfAborted();
     blob=new Blob([img.data],{type:/\.webp$/i.test(img.name)?"image/webp":/\.jpe?g$/i.test(img.name)?"image/jpeg":"image/png"});
    }finally{clearTimeout(timeout)}
    renderResult(set,g,blob);
    const meta={...nai.sentPromptMeta(body),body,builderState:isPalette?null:(sources[i].state||common.state),source:"lab_compare",compareSetId:set.id,compareSlot:g.slot,slots:g.slots,seed:gSeed,model:body.model,width:body.parameters.width,height:body.parameters.height,steps:body.parameters.steps,scale:body.parameters.scale,sampler:body.parameters.sampler,noise:body.parameters.noise_schedule??o.noise,rescale:body.parameters.cfg_rescale??o.rescale};
    if(isPalette){meta.researchKind="weight_lab";meta.researchPreset=paletteMeta.preset;meta.researchMode=paletteMeta.mode;meta.seedMode=paletteMeta.seedMode;}
    const rec=await nai.galAdd(blob,meta);
    g.id=rec.id;const cached=sessionResults.get(set.id+"/"+g.slot);if(cached)cached.blob=null;g.status=rec.temporary?"세션에만 보관":"성공";storeLabSet(set);g=null;
    if(i+1<n)await new Promise((resolve,reject)=>{
     const abort=()=>{clearTimeout(timer);reject(new Error("비교 중지"))};
     const timer=setTimeout(()=>{ac.signal.removeEventListener("abort",abort);resolve()},1500);
     ac.signal.addEventListener("abort",abort,{once:true});if(ac.signal.aborted)abort();
    });
   }
   status.textContent=isPalette&&paletteMeta.seedMode==="separate"?"가중치 연구 완료 · 개별 시드 적용":"비교 완료 · 시드 "+seed;
  }catch(e){
   if(g&&g.status==="미실행")g.status=ac.signal.aborted?"취소":"실패";
   let message=ac.signal.aborted?"비교 중지":e.message;
   try{if(set){checkedLabSets([set]);storeLabSet(set)}}catch(storeError){message+=" · 연구 기록 저장 실패 · "+storeError.message}
   status.textContent=message+" · 완료한 결과는 유지됩니다.";
  }finally{
   rd210Compare.controller=null;start.disabled=false;stop.disabled=true;
   wlWrap.disabled=false;tabManual.disabled=false;tabPalette.disabled=false;
   nai.releaseCompare();
   refreshLibrary().catch(report);
  }
 },"btn-action");
 // R2 design finish: move existing comparison UI into presentation-only columns.
 const layout=labNode("div");layout.className="r25-research-layout";
 const editor=labNode("div");editor.className="r25-research-editor";
 const output=labNode("section");output.className="r25-research-output";
 const actions=labNode("div");actions.className="r25-research-actions";actions.append(start,stop);
 library.classList.add("r25-research-library");
 const jumps=labNode("nav");jumps.className="r25-research-jumps";jumps.setAttribute("aria-label","실험군 편집 위치 이동");
 const jumpButtons=editors.map((entry,i)=>{const b=rd210Button("ABCD"[i],()=>{if(!entry.card.hidden)entry.card.scrollIntoView({block:"start",inline:"nearest",behavior:"auto"})});b.setAttribute("aria-label","실험군 "+"ABCD"[i]+" 편집 위치 이동");jumps.append(b);return b;});
 const syncJumps=()=>jumpButtons.forEach((b,i)=>{b.disabled=i>=Number(count.value)});
 count.addEventListener("change",syncJumps);syncJumps();
 new MutationObserver(syncJumps).observe(groups,{subtree:true,attributes:true,attributeFilter:["hidden"]});
 manualTopWrap.append(count,sourceNote,useCurrent);
 editor.append(jumps,groups,wlWrap,actions,status);
 output.append(labNode("h3","생성 결과 · A~D"),results,labNode("h3","보관된 연구 세트"),library);
 layout.append(editor,output);
 panel.append(modeSwitch,manualTopWrap,limitNote,catalog,layout);
 if(recipes)panel.append(recipes);if(aux)panel.append(aux);host.append(panel);
 window.rdPaletteWorkflow={addArtist:wlAddArtist,loadRecipe:wlLoadRecipe,saveRecipe:wlSaveRecipe};
 setCompareMode("palette");
}
function artistMixerVaultIndex(){
  const map=new Map();
  for(const item of readArtistVault()){
    const key=normArtistKey(item.tag);
    if(key&&!map.has(key))map.set(key,item);
  }
  return map;
}
function paintArtistMixerThumb(img,item){if(img)rd210PaintThumb(img,item?.tag||"");}
function refreshArtistMixerOptions(){
  const host=document.getElementById("artist-mixer-slots");if(!host)return;
  const all=[...artistMixerVaultIndex().values()];if(!all.length){host.replaceChildren();paintArtistMixerPreview();return;}
  const choices=[...all.filter(i=>i.pinned),...all.filter(i=>!i.pinned)].slice(0,200);host.replaceChildren();
  artistMixerSlots.forEach((slot,index)=>{
    const row=document.createElement("div");row.className="gacha-bar rd210-slot";
    const title=document.createElement("span");title.className="sub-label";title.textContent="작가 "+(index+1);
    const thumb=document.createElement("img");thumb.className="rd-mix-thumb hidden";thumb.alt="";thumb.loading="lazy";thumb.addEventListener("error",()=>thumb.classList.add("hidden"));
    const picker=document.createElement("select");picker.id="artist-mixer-slot-"+index;picker.className="gacha-select";picker.setAttribute("aria-label","작가 "+(index+1)+" 선택");
    const opt=(tag,text)=>{const o=document.createElement("option");o.value=tag;o.textContent=text;picker.append(o);};opt("","선택 안 함");for(const item of choices){const tag=normArtistKey(item.tag);opt(tag,(item.pinned?"★ ":"")+tag.replace(/^artist:/,"")+" · "+item.category);}
    const current=normArtistKey(slot.tag);if(current&&![...picker.options].some(o=>o.value===current))opt(current,current+" · 보관된 작가");picker.value=current||"";picker.disabled=slot.locked;paintArtistMixerThumb(thumb,{tag:current});
    picker.addEventListener("change",()=>{if(slot.locked||artistMixerSlots.some((s,i)=>i!==index&&picker.value&&normArtistKey(s.tag)===picker.value)){picker.value=normArtistKey(slot.tag);window.rdToast?.("잠긴 슬롯 또는 중복 작가입니다.","warn");return;}pushUndo(null,true);slot.tag=picker.value;paintArtistMixerThumb(thumb,{tag:slot.tag});paintArtistMixerPreview();});
    const weight=document.createElement("input");weight.id="artist-mixer-weight-"+index;weight.type="range";weight.min="0.5";weight.max="2.0";weight.step="0.05";weight.value=String(slot.weight);weight.disabled=slot.locked;weight.setAttribute("aria-label","작가 "+(index+1)+" 가중치");
    const value=document.createElement("output");value.className="rd210-weight-value";value.textContent=Number(slot.weight).toFixed(2);let editing=false;
    weight.addEventListener("input",()=>{if(slot.locked)return;if(!editing){pushUndo(null,true);editing=true;}slot.weight=Math.round(Number(weight.value)*20)/20;value.textContent=slot.weight.toFixed(2);paintArtistMixerPreview();});weight.addEventListener("change",()=>{editing=false;});weight.addEventListener("blur",()=>{editing=false;});
    const lock=rd210Button(slot.locked?"🔒 잠금":"🔓 잠금",()=>{if(!slot.tag&&!slot.locked){window.rdToast?.("먼저 작가를 선택해 주세요.","warn");return;}pushUndo(null,true);slot.locked=!slot.locked;refreshArtistMixerOptions();});lock.id="artist-mixer-lock-"+index;lock.setAttribute("aria-pressed",String(slot.locked));
    row.append(title,thumb,picker,weight,value,lock);host.append(row);
  });paintArtistMixerPreview();
}
function artistMixerVaultIndexCache(tag){
  if(!tag)return null;
  return artistMixerVaultIndex().get(tag)||null;
}
const ARTIST_MIXER_RECIPES_V29=[["fav","★ 즐겨찾기"],["semi","반실사"],["all","전체"],["fav_semi","★ 즐겨찾기 + 반실사"]];
function rollArtistMixer(recipe=artistMixerLastPool,researchRows=null,onStatus=null){
  const status=document.getElementById("artist-mixer-status");const fail=m=>{if(onStatus)onStatus(m);else if(status)status.textContent=m;};
  if(!ARTIST_MIXER_RECIPES_V29.some(r=>r[0]===recipe))return fail("알 수 없는 풀입니다.");
  const vault=[...artistMixerVaultIndex().values()].map(i=>({...i,key:normArtistKey(i.tag)}));const pools={fav:vault.filter(i=>i.pinned),semi:vault.filter(i=>i.category==="반실사"),all:vault};
  const next=(researchRows||artistMixerSlots).map(s=>({...s})),locked=next.filter(s=>s.locked),open=next.map((s,i)=>s.locked?-1:i).filter(i=>i>=0),used=new Set(locked.map(s=>normArtistKey(s.tag)));
  if(!open.length)return fail("모든 슬롯이 잠겨 있습니다.");if(locked.some(s=>!s.tag)||used.size!==locked.length)return fail("잠긴 슬롯의 작가를 확인해 주세요.");
  let favCount=0,semiCount=0;for(const s of locked){const item=vault.find(i=>i.key===normArtistKey(s.tag));if(item?.pinned&&favCount<2)favCount++;else if(item?.category==="반실사")semiCount++;else if(item?.pinned)favCount++;}
  const draw=(pool,exclude=null)=>{let candidates=pool.filter(i=>!used.has(i.key));if(exclude){const exclusive=candidates.filter(i=>!exclude(i));if(exclusive.length)candidates=exclusive;}return candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:null;};
  for(const idx of open){let item;if(recipe==="fav_semi"){const preferred=favCount<2?"fav":"semi";item=draw(pools[preferred],preferred==="fav"?i=>i.category==="반실사":i=>i.pinned);if(item){if(preferred==="fav")favCount++;else semiCount++;}else{item=draw(pools[preferred==="fav"?"semi":"fav"]);if(item){if(preferred==="fav")semiCount++;else favCount++;}}}else item=draw(pools[recipe]);if(!item)return fail("후보 작가가 부족합니다. 기존 슬롯을 유지했습니다.");used.add(item.key);next[idx].tag=item.key;}
  const lead=open[Math.floor(Math.random()*open.length)];for(const idx of open){const min=idx===lead?24:10,max=idx===lead?40:23;next[idx].weight=(min+Math.floor(Math.random()*(max-min+1)))/20;}
  if(!rd210ValidSlots(next))return fail("4명 믹스를 완성할 수 없습니다.");if(researchRows)return next;pushUndo(null,true);artistMixerLastPool=recipe;artistMixerSlots=next;refreshArtistMixerOptions();fail("4명 배합 완료 · 잠긴 슬롯 유지");
}
function pasteArtistMixerPool(){
  const input=document.getElementById("artist-mixer-paste");
  const values=input.value.split(/[,\n]+/).map(normArtistKey).filter(Boolean);
  const vault=readArtistVault();
  const have=new Set(vault.map(item=>normArtistKey(item.tag)));
  const ids=new Set(vault.map(item=>item.id));
  let count=0;
  for(const tag of values){
    if(have.has(tag))continue;
    const item=makeVaultArtist(tag,1,"일반");
    while(ids.has(item.id))item.id+="_";
    ids.add(item.id);
    vault.push(item);
    have.add(tag);count++;
  }
  const status=document.getElementById("artist-mixer-status");
  if(!count){status.textContent="추가할 신규 작가가 없습니다. 기존 작가의 즐겨찾기와 가중치는 유지했습니다.";return;}
  if(!writeStorageWithUndo(ARTIST_VAULT_KEY,vault))return;
  input.value="";
  paintArtistVault();
  refreshArtistMixerOptions();
  status.textContent=count+"명 추가, 기존 작가 정보 보존";
}
function saveArtistMixerStyle(){
  const preview=artistMixerPreviewText();
  if(!preview)return;
  const name=document.getElementById("artist-mixer-name").value.trim()||"믹스";
  const styles=readArtStyles();
  let id="mix_"+Date.now().toString(36);
  while(styles.some(item=>item.id===id))id+="_";
  styles.push({id,name,dotMode:false,
    pos:preview+", "+MIXER_QUALITY_TAIL,
    skin:"",neg:MIXER_LAB_UC});
  if(!writeStorageWithUndo(ART_STYLES_KEY,styles))return;
  paintArtStyles();
  document.getElementById("artist-mixer-status").textContent="나의 그림체에 저장했습니다.";
}
function bootArtistMixer(){
  if(document.getElementById("artist-mixer-fold"))return;
  const anchor=document.getElementById("artist-vault-fold");
  const fold=document.createElement("details");
  fold.id="artist-mixer-fold";
  fold.className="art-fold";
  const summary=document.createElement("summary");
  const label=document.createElement("span");label.textContent="작가 믹스기 · 4슬롯";
  const arrow=document.createElement("span");arrow.textContent="▾";
  summary.append(label,arrow);fold.appendChild(summary);
  const nameRow=document.createElement("div");nameRow.className="gacha-bar";
  const name=document.createElement("input");name.id="artist-mixer-name";
  name.className="pose-search";name.maxLength=32;
  name.placeholder="새 화풍 이름 (기본: 믹스)";
  name.setAttribute("aria-label","믹스 화풍 이름");
  nameRow.appendChild(name);fold.appendChild(nameRow);
  const slots=document.createElement("div");slots.id="artist-mixer-slots";fold.appendChild(slots);
  const recipeRow=document.createElement("div");recipeRow.className="gacha-bar";
  for(const [key,title] of ARTIST_MIXER_RECIPES_V29){
    const btn=document.createElement("button");btn.type="button";btn.className="mini";
    btn.textContent=title;
    btn.addEventListener("click",()=>rollArtistMixer(key));
    recipeRow.appendChild(btn);
  }
  recipeRow.append(rd210Button("리롤",()=>rollArtistMixer(artistMixerLastPool)));fold.appendChild(recipeRow);
  const warning=document.createElement("div");warning.id="rd210-weight-warning";warning.setAttribute("aria-live","polite");fold.append(warning);
  const paste=document.createElement("textarea");
  paste.id="artist-mixer-paste";paste.className="art-paste";paste.rows=2;
  paste.placeholder="작가 태그 붙여넣기 (쉼표 또는 줄바꿈 구분)";
  paste.setAttribute("aria-label","작가 태그 붙여넣기");
  fold.appendChild(paste);
  const actionRow=document.createElement("div");actionRow.className="gacha-bar";
  const add=document.createElement("button");add.id="artist-mixer-add";
  add.type="button";add.className="mini";add.textContent="작가 풀에 추가";
  add.addEventListener("click",pasteArtistMixerPool);
  const save=document.createElement("button");save.id="artist-mixer-save";
  save.type="button";save.className="btn-action";
  save.textContent="커스텀 화풍으로 저장";
  save.disabled=true;save.addEventListener("click",saveArtistMixerStyle);
  actionRow.append(add,save);fold.appendChild(actionRow);
  const preview=document.createElement("div");preview.id="artist-mixer-preview";
  preview.className="char-uc-text";
  preview.setAttribute("aria-live","polite");
  fold.appendChild(preview);
  const status=document.createElement("div");status.id="artist-mixer-status";
  status.className="meta-line";status.setAttribute("aria-live","polite");
  fold.appendChild(status);
  const recipes=document.createElement("details");recipes.className="art-fold";const rsum=document.createElement("summary");rsum.textContent="믹스 레시피";const rname=document.createElement("input");rname.type="text";rname.maxLength=80;rname.placeholder="레시피 이름";rname.setAttribute("aria-label","레시피 이름");const rlist=document.createElement("div");rlist.id="rd210-recipe-list";recipes.append(rsum,rname,rd210Button("현재 연구 조합 저장",()=>window.rdPaletteWorkflow?.saveRecipe(rname.value)),rlist);
  const aux=document.createElement("details");aux.className="art-fold";const auxTitle=document.createElement("summary");auxTitle.textContent="작가 태그 일괄 등록";aux.append(auxTitle,paste,add,status);
  rd210BuildCompare(fold,recipes,aux);
  anchor.after(fold);
  let rdArtistLabHydrated=false;
  function rdEnsureArtistLabHydrated(){
    if(rdArtistLabHydrated)return;
    rdArtistLabHydrated=true;
    rd210PaintRecipes();
    void rd210LoadThumbs().catch(()=>{});
    paintArtistVault();
    refreshArtistMixerOptions();
  }
  window.rdEnsureArtistLabHydrated=rdEnsureArtistLabHydrated;
  anchor.addEventListener("toggle",()=>{if(anchor.open)rdEnsureArtistLabHydrated();});
  fold.addEventListener("toggle",()=>{if(fold.open)rdEnsureArtistLabHydrated();});
}

function vaultStatus(message) {
  document.getElementById("vault-status").textContent = message;
}

/* v2.9: 필터 값 "__fav" = ★ 즐겨찾기, "__mine" = 직접 추가한 작가. 검색은 이름 또는 번호 */
function filterVaultArtists(artists) {
  const category = document.getElementById("vault-filter").value;
  const search = document.getElementById("vault-search").value.toLowerCase().trim().replace(/_/g, " ").replace(/\s+/g, " ");
  return artists.filter(item => (!category ||
      (category === "__fav" ? item.pinned : category === "__mine" ? !Number.isInteger(item.no) : item.category === category)) &&
    (!search || item.tag.toLowerCase().replace(/_/g, " ").includes(search) || (Number.isInteger(item.no) && String(item.no) === search)));
}
let vaultAzLetter = "";
function sortVaultArtists(artists) {
  return [...artists].sort((a, b) =>
    String(a.tag || "").replace(/^artist:/, "").localeCompare(String(b.tag || "").replace(/^artist:/, ""), "en", {sensitivity: "base"})
  );
}
function ensureVaultAzBar() {
  const list = document.getElementById("vault-list");
  if (!list) return null;
  let bar = document.getElementById("vault-az-bar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "vault-az-bar";
    bar.className = "mb33515-vault-az";
    bar.setAttribute("data-rd-ephemeral", "");
    bar.setAttribute("aria-label", "A~Z 이름순 필터");
    const letters = [["", "전체"], ["__fav", "★"], ["0-9", "0-9"], ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(ch => [ch, ch])];
    for (const [key, label] of letters) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.az = key;
      btn.textContent = label;
      btn.addEventListener("click", () => {
        vaultAzLetter = key;
        paintArtistVault();
      });
      bar.appendChild(btn);
    }
    list.before(bar);
  }
  for (const btn of bar.children) {
    btn.setAttribute("aria-pressed", String(btn.dataset.az === vaultAzLetter));
  }
  return bar;
}
function paintArtistVault() {
  const artists = readArtistVault();
  ensureVaultAzBar();
  let shown = sortVaultArtists(filterVaultArtists(artists));
  if (vaultAzLetter === "__fav") {
    shown = shown.filter(item => item.pinned);
  } else if (vaultAzLetter === "0-9") {
    shown = shown.filter(item => /^[^a-z]/i.test(String(item.tag || "").replace(/^artist:/, "")));
  } else if (vaultAzLetter) {
    const ch = vaultAzLetter.toLowerCase();
    shown = shown.filter(item => String(item.tag || "").replace(/^artist:/, "").toLowerCase().startsWith(ch));
  }
  const list = document.getElementById("vault-list");
  list.replaceChildren();
  vaultStatus("A~Z " + shown.length + "명 표시 · 전체 " + artists.length + "명 · ★ " + artists.filter(item => item.pinned).length + "명");
  if (!shown.length) {
    const empty = document.createElement("div");
    empty.className = "meta-line";
    empty.textContent = artists.length ? "조건에 맞는 작가가 없습니다." : "저장된 작가가 없습니다.";
    list.appendChild(empty);
    return;
  }
  const frag = document.createDocumentFragment();
  for (const item of shown) {
    const name = String(item.tag || "").replace(/^artist:/, "");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vault-chip mb33515-vault-name" + (item.pinned ? " pinned" : "");
    btn.dataset.val = item.tag;
    btn.textContent = (item.pinned ? "★ " : "") + name;
    btn.setAttribute("aria-pressed", String(item.pinned));
    btn.setAttribute("aria-label", name + (item.pinned ? " 즐겨찾기 해제" : " 즐겨찾기"));
    btn.addEventListener("click", () => {
      if (!writeStorageWithUndo(ARTIST_VAULT_KEY, readArtistVault().map(entry => entry.id === item.id ? {...entry, pinned: !entry.pinned} : entry))) return;
      paintArtistVault();
      refreshArtistMixerOptions();
    });
    frag.appendChild(btn);
  }
  list.appendChild(frag);
}

function addVaultArtists() {
  const input = document.getElementById("vault-input");
  const category = document.getElementById("vault-cat-add").value;
  const artists = readArtistVault();
  const keys = new Set(artists.map(item => normArtistKey(item.tag)));
  const ids = new Set(artists.map(item => item.id));
  const additions = extractVaultArtists(input.value).filter(item => !keys.has(item.tag));
  if (!additions.length) {
    vaultStatus("추가할 새 작가 태그가 없습니다.");
    return;
  }
  for (const {tag, weight} of additions) {
    const item = makeVaultArtist(tag, weight, category);
    while (ids.has(item.id)) item.id += "_";
    ids.add(item.id);
    artists.push(item);
  }
  if(!writeStorageWithUndo(ARTIST_VAULT_KEY,artists))return;
  input.value = "";
  paintArtistVault();
  refreshArtistMixerOptions();
  vaultStatus(additions.length + "명 추가 · 전체 " + artists.length + "명");
}

function paintStabilizeWeights(button = document.getElementById("stabilize-weights"), enabled = false) {
  if (!button) return;
  button.setAttribute("aria-pressed", "false");
  button.hidden = true;
}

const VAULT_FILTERS_V29 = [["", "전체"], ["__fav", "★ 즐겨찾기"], ["일반", "일반"], ["반실사", "반실사"], ["__mine", "내가 추가한 작가"]];
function bootArtistVault() {
  const addCategory = document.getElementById("vault-cat-add");
  const filter = document.getElementById("vault-filter");
  addCategory.replaceChildren();
  for (const category of VAULT_CATS) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = VAULT_CAT_LABELS[category]||category;
    addCategory.appendChild(option);
  }
  filter.replaceChildren();
  for (const [value, label] of VAULT_FILTERS_V29) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    filter.appendChild(option);
  }
  filter.addEventListener("change", paintArtistVault);
  const vaultSearchEl = document.getElementById("vault-search");
  vaultSearchEl.addEventListener("input", e => { if (!e.isComposing) paintArtistVault(); });
  vaultSearchEl.addEventListener("compositionend", paintArtistVault);
  document.getElementById("vault-input").addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.isComposing || (!event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    addVaultArtists();
  });
  document.getElementById("vault-add").addEventListener("click", addVaultArtists);
  document.getElementById("vault-restore").addEventListener("click", async () => {
    if(!await rdConfirm({title:"기본 작가 복원",body:"빠진 기본 작가(2,112명)를 다시 추가할까요? 직접 추가한 작가와 즐겨찾기는 유지됩니다.",confirmText:"복원"}))return;
    const artists = readArtistVault();
    const keys = new Set(artists.map(item => normArtistKey(item.tag)));
    const ids = new Set(artists.map(item => item.id));
    const missing = defaultVaultArtists()
      .filter(item=>{const key=normArtistKey(item.tag);if(!key||keys.has(key))return false;keys.add(key);return true;});
    if (missing.length) {
      for (const item of missing) {
        while (ids.has(item.id)) item.id += "_";
        ids.add(item.id);
      }
      if(!writeStorageWithUndo(ARTIST_VAULT_KEY,[...artists,...missing]))return;
    }
    paintArtistVault();
    refreshArtistMixerOptions();
    vaultStatus(missing.length + "명 기본 작가 복원");
  });
  const _swBtn = document.getElementById("stabilize-weights");
  if (_swBtn) _swBtn.hidden = true;
  paintStabilizeWeights();
}

let selectedArtId="";
let artEditorNewMode=false;
let pendingExtractedSkin="";
function writeArtStyles(arr){return safeSetStorage(ART_STYLES_KEY,JSON.stringify(arr));}
function migrateArtStylesV1ToV2(){
  const defaults=DEFAULT_ART_STYLES.map(s=>({...s}));
  const defById=Object.fromEntries(defaults.map(d=>[d.id,d]));
  let v1=null;
  try{v1=JSON.parse(localStorage.getItem("nai_art_styles_v1")||"null");}catch(e){}
  if(!Array.isArray(v1)||!v1.length)return defaults;
  const usedIds=new Set();
  const migrated=[];
  v1.forEach((item,idx)=>{
    if(!item||typeof item!=="object"||Array.isArray(item))return;
    const legacyBase=typeof item.base==="string"?item.base:"";
    if(idx<6&&REMOVED_STYLE_IDS.includes(legacyBase))return;
    const isBuiltin=idx<6&&BUILTIN_STYLE_IDS.includes(legacyBase)&&!usedIds.has(legacyBase);
    let id=isBuiltin?legacyBase:"custom_mig_"+idx;
    while(usedIds.has(id))id+="_";
    usedIds.add(id);
    const def=isBuiltin?defById[id]:null;
    const dotMode=legacyBase==="dot"||/pixel_art|pixel art/i.test(String(item.paste||""));
    const extraNeg=String(item.neg||"").trim();
    const baseNeg=def?def.neg:(legacyBase==="ba"?NEGATIVE_BA_PROMPT:dotMode?DOT_NEG:legacyBase==="pastel"?NEGATIVE_BASE_PROMPT.replace("flat color, ",""):NEGATIVE_BASE_PROMPT);
    let pos="";
    if(def){
      const defArtists=parseArtPaste(def.pos).artists.join("|");
      const curArtists=Array.isArray(item.artists)?item.artists.join("|"):"";
      pos=(!curArtists||curArtists===defArtists)?def.pos:(String(item.paste||[].concat(item.artists||[],item.quality||[]).join(", ")).trim()||def.pos);
    }else{
      pos=String(item.paste||[].concat(item.artists||[],item.quality||[]).join(", ")).trim();
    }
    migrated.push({id,name:String(item.name||(def?def.name:"그림체 "+(idx+1))).trim().slice(0,32)||"그림체 "+(idx+1),
      pos,neg:extraNeg?appendStyleNeg(baseNeg,extraNeg):baseNeg,skin:String(item.skin||"").trim(),dotMode});
  });
  return migrated;
}
/* v2.9: 저장된 그림체 목록에서 삭제된 기본 화풍을 빼고 블루아카를 맨 앞으로 (매 부팅 멱등) */
function migrateArtStylesV29(){
  const raw=localStorage.getItem(ART_STYLES_KEY);
  if(raw===null)return;
  let arr=null;
  try{arr=JSON.parse(raw);}catch(e){return;}
  if(!Array.isArray(arr))return;
  let changed=false;
  const next=arr.filter(item=>{const drop=Boolean(item&&typeof item==="object"&&REMOVED_STYLE_IDS.includes(item.id));if(drop)changed=true;return !drop;});
  const bi=next.findIndex(item=>item&&item.id==="ba");
  if(bi>0){next.unshift(next.splice(bi,1)[0]);changed=true;}
  if(bi>=0&&next[0].name==="블루아카"){next[0]={...next[0],name:BA_STYLE_NAME_V29};changed=true;}
  if(changed)safeSetStorage(ART_STYLES_KEY,JSON.stringify(next));
}
function defaultArtStyleIdV29(){
  return readArtStyles().some(item=>item&&item.id==="ba")?"ba":"";
}
function readArtStyles(){
  const raw=localStorage.getItem(ART_STYLES_KEY);
  if(raw!==null){
    try{
      const arr=JSON.parse(raw);
      if(Array.isArray(arr)){
        // Upgrade only an untouched stored copy of the previous built-in at read time.
        const builtin=DEFAULT_ART_STYLES.find(s=>s.id==="ba");
        const priorPos=builtin.pos.replace(/, year 2026$/,"");
        const priorNeg=builtin.neg.replace("digital dissolve, artist:xinzoruo, artist:milkpanda, artist:kurukurumagical, artist collaboration","digital dissolve, artist collaboration");
        return arr.map(s=>s?.id==="ba"&&s.name===builtin.name&&(s.pos===builtin.pos||s.pos===priorPos)&&
          (s.neg===builtin.neg||s.neg===priorNeg)&&(s.skin===builtin.skin||s.skin===LEGACY_DEFAULT_SKIN_TAGS)&&s.dotMode===builtin.dotMode
          ? {...s,pos:builtin.pos,neg:builtin.neg,skin:builtin.skin}:s);
      }
    }catch(e){}
  }
  return migrateArtStylesV1ToV2();
}
function getSelectedArtStyle(){
  return selectedArtId ? readArtStyles().find(s=>s.id===selectedArtId) || null : null;
}
let dotToggleMode=false;
function effectiveIsDot(style=getSelectedArtStyle()){
  return Boolean(style?.dotMode||dotToggleMode);
}
const DOT_TOGGLE_HEAD="2.8::pixel_art::, 1.8::aliasing::";
const DOT_TOGGLE_POS_DROP=new Set([
  "anime coloring", "delicate lineart", "delicate shading", "clean lineart",
  "luminous lighting", "soft lighting", "pastel colors", "glossy skin", "bloom"
]);
function stripDotToggleConflicts(pos){
  return filterPromptTags(pos,tag=>!DOT_TOGGLE_POS_DROP.has(normalizeFeatureTag(tag)));
}
function paintDotToggle(root=document){
  const button=root.querySelector("#dot-toggle");
  if(!button)return;
  const forced=Boolean(root===document&&getSelectedArtStyle()?.dotMode);
  const enabled=root===document?Boolean(forced||dotToggleMode):false;
  button.disabled=forced;
  button.setAttribute("aria-pressed",String(enabled));
  button.dataset.forced=forced?"true":"false";
  button.textContent=forced?"도트 (고정)":"도트";
  button.setAttribute("aria-label","도트 "+(enabled?"켜짐":"꺼짐")+(forced?" (화풍 고정)":""));
}
function bootDotToggle(){
  const group=document.getElementById("group-style");
  if(!group||document.getElementById("dot-toggle"))return;
  const button=document.createElement("button");
  button.type="button";
  button.id="dot-toggle";
  button.className="btn-clear";
  button.setAttribute("aria-pressed","false");
  group.before(button);
  button.addEventListener("click",()=>{
    if(button.disabled)return;
    pushUndo();
    dotToggleMode=!dotToggleMode;
    paintDotToggle();
    updateAllDynamicFilters();
    generate();
  });
  paintDotToggle();
}

function paintArtStyles(){
  const arr=readArtStyles();
  const box=document.getElementById("group-style");
  box.replaceChildren();
  arr.forEach((item,i)=>{
    const chip=document.createElement("div");
    chip.className="chip"+(item.id===selectedArtId?" active":"");
    chip.dataset.val=item.id;
    chip.dataset.artId=item.id;
    chip.textContent=item.name||"그림체 "+(i+1);
    box.appendChild(chip);
    paintChip(chip);
  });
  const add=document.createElement("div");add.className="chip";add.dataset.add="1";add.textContent="+ 그림체";
  box.appendChild(add);paintChip(add);
  document.getElementById("art-delete").disabled=!selectedArtId;
  syncChipAria(box);
  paintDotToggle();
  cardThumbs.paint().catch(e=>window.rdToast?.(e.message,"warn"));
}
function syncArtEditorFromSelection(){
  const item=getSelectedArtStyle();
  document.getElementById("art-name").value=item?item.name:"";
  document.getElementById("art-paste").value=item?item.pos:"";
  document.getElementById("art-neg").value=item?item.neg:"";
  document.getElementById("art-dot-mode").checked=Boolean(item&&item.dotMode);
  pendingExtractedSkin="";
}
function paintArtResult(){
  const item=getSelectedArtStyle();
  const ucKind=item ? (item.dotMode?"도트 전용 UC":"그림체 전용 UC") : "공통 UC";
  document.getElementById("art-delete").disabled=!selectedArtId;
  const styleStatus=artEditorNewMode ? "새 그림체 작성 중 · 이름과 태그 입력 후 저장" :
    item ? item.name+(item.dotMode?" · 도트 모드":"")+" · 편집 가능" : "그림체 미선택";
  document.getElementById("art-result").textContent=styleStatus+" · 기본 UC: "+ucKind;
}
function extractArt(){
  pushUndo();
  const box=document.getElementById("art-paste");
  const negBox=document.getElementById("art-neg");
  const raw=box.value;
  const hadNeg=/undesired content\s*:|negative prompt\s*:/i.test(raw);
  const dump=splitDump(raw);
  const dotForm=document.getElementById("art-dot-mode").checked||/pixel_art|pixel art/i.test(raw);
  const parsed=extractStylePaste(dump.pos,dotForm);
  const skin=extractSkin(raw);
  if(!parsed.artists.length&&!parsed.quality.length&&!skin){
    document.getElementById("art-result").textContent="남길 화풍이 없습니다.";return;
  }
  const kept=parsed.kept.slice();
  box.value=kept.join(", ");
  if(hadNeg)negBox.value=cleanNegText(dump.neg,parsed.negKeys,dotForm);
  document.getElementById("art-dot-mode").checked=dotForm;
  pendingExtractedSkin=skin||"";
  document.getElementById("art-result").textContent="추출 완료 · 확인 후 [저장]을 눌러 적용하세요.";
}
function saveArtStyle(){
  const name=document.getElementById("art-name").value.trim().slice(0,32);
  if(!name){document.getElementById("art-result").textContent="그림체 이름을 입력해 주세요.";return;}
  const arr=readArtStyles();
  const pos=document.getElementById("art-paste").value;
  const neg=document.getElementById("art-neg").value;
  const dotMode=document.getElementById("art-dot-mode").checked;
  const idx=!artEditorNewMode?arr.findIndex(x=>x.id===selectedArtId):-1;
  let nextId=selectedArtId;
  if(idx>=0){arr[idx]={...arr[idx],name,pos,neg,dotMode,skin:pendingExtractedSkin||arr[idx].skin||""};}
  else{
    nextId="custom_"+Date.now()+"_"+Math.random().toString(36).slice(2,6);
    while(arr.some(x=>x.id===nextId))nextId+="_";
    arr.push({id:nextId,name,pos,neg,dotMode,skin:pendingExtractedSkin});
  }
  if(!writeStorageWithUndo(ART_STYLES_KEY,arr))return;
  selectedArtId=nextId;artEditorNewMode=false;pendingExtractedSkin="";
  paintArtStyles();syncArtEditorFromSelection();paintArtResult();
  updateAllDynamicFilters();generate();
}
async function deleteArtStyle(){
  if(!selectedArtId)return;
  const arr=readArtStyles(),cur=arr.find(s=>s.id===selectedArtId);
  if(!cur||!await rdConfirm({title:"삭제 확인",body:"'"+cur.name+"' 그림체를 삭제할까요?",confirmText:"삭제",danger:true}))return;
  if(!writeStorageWithUndo(ART_STYLES_KEY,arr.filter(s=>s.id!==selectedArtId)))return;
  selectedArtId="";artEditorNewMode=false;pendingExtractedSkin="";
  syncArtEditorFromSelection();paintArtStyles();paintArtResult();
  updateAllDynamicFilters();generate();
}
async function restoreDefaultArtStyles(){
  if(!await rdConfirm({title:"복원 확인",body:"기본 그림체 "+DEFAULT_ART_STYLES.length+"종을 기본값으로 복원할까요? (직접 추가한 커스텀 그림체는 유지됩니다.)",confirmText:"복원",danger:true}))return;
  const custom=readArtStyles().filter(s=>!BUILTIN_STYLE_IDS.includes(s.id));
  if(!writeStorageWithUndo(ART_STYLES_KEY,[...DEFAULT_ART_STYLES.map(s=>({...s})),...custom]))return;
  paintArtStyles();syncArtEditorFromSelection();paintArtResult();
  updateAllDynamicFilters();generate();
}
let outputSnapshotBeforeGenerate={};
let hasGeneratedOutput=false;

function appendFemaleClothUC(parts,clothStates,isDot){
  if(isDot)return;
  if(clothStates.includes("nude")){
    parts.push("clothes, clothing, underwear, bra, panties");
  }else{
    if(clothStates.includes("topless"))parts.push("shirt, jacket, bra");
    if(clothStates.includes("bottomless"))parts.push("skirt, pants, shorts, panties, pantyhose");
    else if(clothStates.includes("no panties"))parts.push("panties, underwear");
  }
}

function buildChar1UC(clothStates,isDot){
  const parts=["muscular male, beard, stubble, facial hair, bara"];
  appendFemaleClothUC(parts,clothStates,isDot);
  return dedupeNegativePrompt(parts.join(", "),{dropSpriteArt:isDot});
}

const FIXED_MALE_MOUTH_RE=/\b(?:kissing|biting ear|head between thighs)\b|cunnilingus/i;
const hasMouthTouch=keys=>(keys||[]).some(key=>TOUGH_ACTION_LIB[key]?.cost.mouth>0);

function filterManualMaleHead(text,onDrop=null){
  return filterPromptTags(text,tag=>{
    const norm=tag.replace(/_/g," ").trim();
    if(/^(?:source|target|mutual)#/i.test(norm)||/^(?:faceless male|(?:head|face) out of frame)$/i.test(norm))return true;
    const keep=!HIDE_FACE_FRONT_RE.test(norm)&&!HIDE_HEAD_CROP_RE.test(norm)&&!/\bhair\b|^goggles$/i.test(norm);
    if(!keep)onDrop?.(tag,"남캐 머리 프레임 아웃");
    return keep;
  });
}

function buildMaleUC(shotObj,isDot,maleHeadHidden=false,isCropHeadless=maleHeadHidden,extraMaleUc=[],malePosText="",weightedMaleUc=[]){
  const parts=["breasts, cleavage, long hair, feminine face, lipstick, eyelashes, skirt, dress"];
  const bodyCrop=Boolean(shotObj?.isCrop&&shotObj.hideFace);
  const isLowerBodyCrop=Boolean(shotObj?.isCrop&&[CROP.CROTCH,CROP.ASS,CROP.THIGH].includes(shotObj.distTag));
  const isFaceCropHeadless=Boolean(shotObj?.isCrop&&shotObj.distTag===CROP.FACE&&isCropHeadless);
  if(bodyCrop||maleHeadHidden){
    parts.push("portrait, detailed face, eyes, hair over eyes, looking at viewer");
    if(isLowerBodyCrop||isFaceCropHeadless)parts.push("shirt, jacket, hoodie, suit");
  }else if(shotObj?.hideFace){
    parts.push("detailed face, eyes, looking at viewer");
  }
  const safeWeighted=pruneConflictingUcTokens(malePosText,weightedMaleUc);
  if(safeWeighted.length)parts.push(formatWeighted(1.2,safeWeighted.join(", "),isDot));
  const safeExtra=pruneConflictingUcTokens(malePosText,extraMaleUc);
  if(safeExtra.length)parts.push(safeExtra.join(", "));
  return dedupeNegativePrompt(parts.join(", "),{dropSpriteArt:isDot});
}
function resolveSpatialCoords(count, poseObj, shotObj, cineKey="") {
  if(shotObj?.fullTight){
    return {mode:"ai",reason:"풀밀착 겹침 구도는 전역 AI's choice 권장",coords:[]};
  }
  if(count&&count!=="solo"&&CINE_FRAME_PRESETS[cineKey]){
    return {mode:"ai",reason:CINE_FRAME_PRESETS[cineKey].aiReason,coords:[]};
  }
  if (!count || count === "solo" || count === "tentacles" || !poseObj || !shotObj) {
    return { mode: "ai", reason: count === "solo" || count === "tentacles" ? "단독 구도" : "구도 미확정", coords: [] };
  }
  if (shotObj.isCrop) {
    return { mode: "ai", reason: "초근접 샷은 전역 AI's choice 권장", coords: [] };
  }
  if (/\bpov\b/i.test(shotObj.angleTag||"")) {
    return {mode:"ai",reason:"1인칭 POV 구도는 전역 AI's choice 권장",coords:[]};
  }
  const maleCount = Math.max(0, parseInt(String(count).split(":")[1] || "0", 10));
  if(poseObj.customPose&&Array.isArray(poseObj.coords)&&poseObj.coords.length>=maleCount+1&&maleCount>=2){
    return {mode:"grid",reason:"체위 설계소 5×5 공간 배치",coords:poseObj.coords.slice(0,maleCount+1)};
  }
  const isFullOrWide = /\b(?:full body|wide shot)\b/i.test(shotObj.distTag || "");
  if (!shotObj.cameraCard&&["1:3","1:4","1:5"].includes(count) && !isFullOrWide) {
    return { mode: "ai", reason: "다인원 근·반신 구도는 전역 AI's choice 권장", coords: [] };
  }
  const isSide = /\bfrom side\b/i.test(shotObj.angleTag || "");
  const isHorizontal=isSide||(count!=="1:1"&&/\bfrom above\b/i.test(shotObj.angleTag||""));
  const id = poseObj.id || "";
  if(count==="1:5"){
    const original=POSE_1V5_COORDS[id];
    const coords=shotObj.cameraCard&&original?["C3",...original.slice(1).map(cell=>cell==="C3"?original[0]:cell)]:original;
    if(coords)return {mode:"grid",reason:"빌더 내부 5×5 배치 가이드",coords:coords.slice()};
    if(typeof window!=="undefined"&&window.rdSceneEngine?.computeAutoCoords&&window.rdSceneEngine?.coordsToGrid5x5){
      const autoGrid=window.rdSceneEngine.coordsToGrid5x5(window.rdSceneEngine.computeAutoCoords(6,"nai-diffusion-4-5"));
      if(autoGrid.length>=6)return {mode:"grid",reason:"자동 무충돌 5×5 배치",coords:autoGrid};
    }
    return {mode:"ai",reason:"구도 미확정",coords:[]};
  }
  if (count === "1:1") {
    return { mode: "ai", reason: "1:1 밀착 결합 구도는 전역 AI's choice 권장", coords: [] };
  }

  const isKneelOral = /irrumatio|fellatio|paizuri|handjob|double-oral|bukkake|after-oral/.test(id);
  const isCowgirlTop = !isSide && /cowgirl|amazon|lotus|pussyjob/.test(id) && count === "1:1";
  const isBedBottom = !isSide && /missionary|mating-press|folded|piledriver|plug-sex|cunnilingus|dildo-use|vibrator|after-missionary/.test(id) && count === "1:1";
  const girlCell = shotObj.cameraCard ? "C3" : isKneelOral ? "C4" : isCowgirlTop ? "C2" : isBedBottom ? "C4" : "C3";

  function roleCell(roleStr) {
    const role = String(roleStr || "");
    if (/하단|누워결합|앉아있음|마주앉기|누워여운/.test(role)) return "C4";
    if (/상단|압착|프레스|위에서|눌러찍기|정상위/.test(role)) return "C2";
    if (isHorizontal && /^전방/.test(role)) return "D3";
    if (/머리옆|상반신|상체/.test(role)) return isHorizontal ? "D2" : "C2";
    if (/후방|등쪽|왼쪽/.test(role)) return "B3";
    if (/전방|앞쪽|오른쪽|구강|펠라|핸드잡|풋잡|바이브|딜도|하체|다리사이/.test(role)) return isHorizontal ? "D3" : "C2";
    if (/측면|옆/.test(role)) return "D3";
    return null;
  }

  const preferred = [];
  const isTwoFlank = count === "1:2" && /^(?:1v2-spitroast|1v2-wall-dp|1v2-bed-side|1v2-standing-spitroast)$/.test(id);
  const isTwoVertical = count === "1:2" && id === "1v2-mating-dp" && !isHorizontal;
  const isTwoCowgirlOral = count === "1:2" && id === "1v2-cowgirl-oral";
  if (isKneelOral && count === "1:2") preferred.push("B2", "D2");
  else if (isKneelOral && (count === "1:3" || count === "1:4")) preferred.push("B2", "D2", "A3", "E3");
  else if (isTwoFlank) preferred.push("B3", "D3");
  else if (isTwoVertical) preferred.push("C2", "C4");
  else if (isTwoCowgirlOral) preferred.push("C4", "D3");
  else {
    preferred.push(roleCell(poseObj.boy1Role));
    if (maleCount >= 2) preferred.push(roleCell(poseObj.boy2Role));
    if (maleCount >= 3) preferred.push("D3");
    if (maleCount >= 4) preferred.push("A2");
    if (maleCount >= 5) preferred.push("E2");
  }
  const fallbackPool = count === "1:1"
    ? ["B3", "D3", "C2", "C4"]
    : count === "1:2"
      ? ["B3", "D3", "C4", "C2", "B2", "D2"]
      : ["B3", "D3", "C4", "A2", "E2", "B2", "D2", "C2"];
  const used = new Set([girlCell]);
  const coords = [girlCell];
  for (let i = 0; i < maleCount; i++) {
    let cell = preferred[i];
    if (!cell || used.has(cell)) cell = fallbackPool.find(candidate => !used.has(candidate));
    used.add(cell);
    coords.push(cell);
  }
  return { mode: "grid", reason: "", coords };
}

const CAMERA_ANGLE_BODY_RE = /^(?:pov|from above|from directly above|from below|from directly below|from side|from behind|from front)\b/i;
function formatWeighted(weight, body, isDot) {
  if (!body || weight <= 0) return "";
  if (isDot) return body;
  let eff = weight;
  if (!String(body).includes("::") && CAMERA_ANGLE_BODY_RE.test(String(body).trim())) {
    if (/\b(?:from directly above|from directly below|bird's-eye view|worm's-eye view|steep high angle)\b/i.test(body)) {
      eff = Math.max(eff, 1.55);
    } else if (/\bwide-angle\b/i.test(body)) {
      eff = Math.max(eff, 1.35);
    } else {
      eff = Math.max(eff, 1.45);
    }
  }
  if (eff === 1 || String(body).includes("::")) return body;
  return String(Number(eff.toFixed(2))) + "::" + body + "::";
}

function computeWeightBudget(text) {
  let boostedBlocks = 0, excessWeight = 0;
  for (const token of scanFlatGroups(text || "")) {
    if (token.type !== "group") continue;
    const weight = Number(token.weight);
    if (!Number.isFinite(weight) || weight <= 1) continue;
    boostedBlocks++;
    excessWeight += weight - 1;
  }
  const estTokens = estimateT5Tokens(text);
  return { boostedBlocks, excessWeight: Number(excessWeight.toFixed(2)), estTokens };
}

function hasBatchim(word) {
  const s = String(word || "").trim().replace(/[)\]}"'.,!?]+$/g, "");
  if (!s) return false;
  const ch = s.charCodeAt(s.length - 1);
  if (ch >= 0xAC00 && ch <= 0xD7A3) return ((ch - 0xAC00) % 28) !== 0;
  return /[013678]$/.test(s);
}

function josa(word, pair) {
  const [a, b] = pair.split("/");
  const base = word.replace(/\s*\([^()]+\)$/, "");
  return word + (hasBatchim(base) ? a : b);
}

function buildSceneDescription({
  selectedChar, bodyType, count, activePose, isAfterSex, shot, fluids, fluidIdx, styleObj, overlays, toneIdx, expression,
  outfit, maleBuildKey, maleSizeKey, anyMaleIncludedSize, cineSpec, bgEnrichRes, skinBalSuspended, isPovShot
}) {
  const activeKo = id => shownChips("#" + id + " .chip.active")
    .map(chip => (chip.querySelector(".ko")?.textContent||chip.textContent).trim()).filter(Boolean);
  const name = selectedChar?.name.split(" (")[0] || "";
  const bodyKo = bodyType ? (activeKo("group-body")[0] || "") : "";
  const placeKo = activeKo("group-place")[0];
  const lightKo = activeKo("group-light")[0];
  const phase = isAfterSex ? "사후 여운 장면입니다." : activePose ? "본게임 장면입니다." : "장면입니다.";
  const sentences = [];
  const commonName=outfit?.isCommon ? outfit.name.split(" (")[0] : "";
  const subject = name ? josa(name + (bodyKo ? "(" + bodyKo + ")" : ""), "이/가") : "";
  if (subject) {
    const setup = placeKo ? placeKo + "에서 " + subject : subject;
    sentences.push(setup + (count === "solo" ? " 홀로 등장하는 " : " 등장하는 ") + phase);
  } else {
    const setting = [
      placeKo ? josa(placeKo, "을/를") + " 배경으로 한" : "",
      styleObj?.name ? styleObj.name + " 화풍이 적용된" : "",
      commonName ? josa(commonName+" 의상","이/가")+" 적용된" : ""
    ].filter(Boolean).join(" ");
    sentences.push(setting ? setting + " " + phase : phase);
  }
  if (subject && styleObj?.name) sentences.push(styleObj.name + " 화풍으로 장면을 연출합니다.");
  if(isPovShot)sentences.push("여성 1명을 1인칭 구도로 담습니다.");
  else if(count==="tentacles")sentences.push("여성 1명이 등장합니다.");
  else if(hasMalePartner(count))sentences.push("여성 1명과 남성 "+count.split(":")[1]+"명이 등장합니다.");
  if(shot?.fullTight)sentences.push("결합부와 상체·표정을 한 세로 화면에 담는 풀밀착 구도를 적용합니다.");
  if(isPulledOutFor(activePose))sentences.push("삽입 직후 결합이 해제된 상태로 연출합니다.");
  if (activePose) {
    const poseKo = activePose.label.replace(/\s+\([A-Za-z][^()]*\)$/, "");
    sentences.push("선택한 자세는 " + poseKo + "입니다.");
  }

  if(subject&&commonName)sentences.push(commonName+" 의상을 적용합니다.");
  if(hasMalePartner(count)){
    if(maleBuildKey&&!isPovShot)sentences.push("상대 남캐 체격은 "+MALE_BUILD_MAP[maleBuildKey].ko+"입니다.");
    if(anyMaleIncludedSize)sentences.push("화면에 보이는 남캐의 성기 크기 설정은 "+MALE_SIZE_MAP[maleSizeKey].ko+"입니다.");
  }
  const clothing = activeKo("group-cloth-state");
  if (clothing.length) sentences.push("착의 상태는 " + clothing.join(", ") + "입니다.");
  if (hasMalePartner(count)) {
    [touchAssignments.b1, touchAssignments.b2].forEach((keys, index) => {
      const touches = keys.map(key => TOUGH_ACTION_LIB[key]?.ko).filter(Boolean);
      if (touches.length) sentences.push(josa("남" + (index + 1), "은/는") + " " + touches.join(", ") + " 동작을 합니다.");
    });
  }
  const addons=activeKo("group-outfit-addon");
  if(addons.length)sentences.push("의상 애드온은 "+addons.join(", ")+"입니다.");
  const hand=activeKo("group-female-hand")[0];
  if(hand)sentences.push("여캐 손동작은 "+hand+"입니다.");
  const silhouette=activeKo("group-male-quick")[0];
  if(silhouette&&!isPovShot)sentences.push("남캐 실루엣은 "+silhouette+"입니다.");
  const balance=activeKo("group-skin-balance")[0];
  if(balance&&!skinBalSuspended)sentences.push("피부 밸런스는 "+balance+"입니다.");
  const restraints = activeKo("group-bind");
  if (restraints.length) sentences.push("구속 연출에는 " + josa(restraints.join(", "), "이/가") + " 포함됩니다.");

  if(bgEnrichRes?.tags)sentences.push("배경 소품으로 "+bgEnrichRes.ko+" 배치를 적용합니다.");
  if (lightKo) sentences.push("조명은 " + lightKo + "입니다.");
  if(cineSpec)sentences.push(cineSpec.ko+" 카메라 연출을 적용합니다.");
  const reactions = [...activeKo("group-helpless"), ...activeKo("group-extremity")];
  if (shot?.hideFace) {
    if (shot.isCrop) {
      const points = [[CROP.BREAST, "가슴"], [CROP.CROTCH, "결합부"], [CROP.ASS, "엉덩이"], [CROP.THIGH, "허벅지"]];
      const focus = points.find(([dist]) => dist === shot.distTag)?.[1] || "몸";
      sentences.push("얼굴은 프레임 밖으로 잘리고 " + focus + "에 초근접 포커스가 맞춰집니다.");
    } else {
      sentences.push("얼굴이 보이지 않는 후방·차폐 구도입니다.");
    }
    if ((expression.label && expression.level >= 3) || reactions.length) {
      sentences.push(reactions.length ? "얼굴은 프레임 밖이거나 가려져 있으며, 신체 반응은 " + reactions.join(", ") + "입니다."
        : "얼굴은 프레임 밖이거나 가려져 있고 신체 떨림·절정 반응만 반영됩니다.");
    }
  } else {
    if (shot) sentences.push(shot.label + " 구도로 담습니다.");
    const gazeKo = activeKo("group-gaze")[0];
    if (gazeKo) sentences.push("시선은 " + gazeKo + "입니다.");
    const details = reactions.join(", ");
    if (expression.label) sentences.push("표정과 반응은 " + expression.label + " " + expression.level + "단계" + (details ? "(세부: " + details + ")" : "") + "입니다.");
    else if (details) sentences.push("표정과 반응은 " + details + "입니다.");
  }

  const overlayKo = [];
  if (overlays.includes("cut-in")) overlayKo.push("확대창");
  if (overlays.includes("xray")) overlayKo.push("단면");
  if (overlayKo.length) sentences.push(overlayKo.join("과 ") + " 오버레이를 덧붙입니다.");
  const tone = TONE_WEIGHT_MAP[toneIdx];
  if (toneIdx !== 2 && tone) sentences.push("분위기는 " + tone.label.split(" (")[0] + " 톤으로 연출합니다.");
  if (fluids.length > 0) {
    const fluidKo = activeKo("group-fluids");
    const amount = (FLUID_STAGE_SPEC[fluidIdx]||FLUID_STAGE_SPEC[2]).label.split(" (")[0];
    if (fluidKo.length) sentences.push("체액 연출은 " + fluidKo.join(", ") + "이며 강도는 " + amount + "입니다.");
  }
  return sentences.join(" ");
}

function hasAnySelection(){
  return Boolean(selectedArtId || getActiveSingle("group-common-outfit") ||
    Array.from(document.querySelectorAll(".section .chip.active, #rd-v30-detail .chip.active, .flow-refine-drawer .chip.active")).some(isShown) ||
    Number(document.getElementById("rng-expr").value)>0 || Object.values(readCustomTags()).some(tag=>tag.trim()));
}
const POSE_SHOT_AB_PATCHES = {
  "poses": {
    "1v5-filming-mix": {
      "group": "G1_MULTI_CONFLICT",
      "reason": "looking at viewer + leaning back + source#fellatio 3중 충돌 제거",
      "girlPose": "straddling, leaning forward, open mouth, target#vaginal, target#anal, source#fellatio"
    },
    "1v5-sandwich-stack": {
      "group": "G1_MULTI_CONFLICT",
      "reason": "남1·남2 상하 스택과 여캐 자세 축 일치(lying on side → on back, stacked)",
      "girlPose": "on back, sandwiched, stacked, leg lift, open mouth, target#vaginal, target#anal, source#fellatio"
    },
    "1v5-air-lift": {
      "group": "G1_MULTI_CONFLICT",
      "reason": "남1 between legs 위치 앵커 명시로 정면 3인 겹침 완화",
      "boy1Pose": "standing, between legs, lifting person, holding her thighs, source#vaginal"
    },
    "1v5-full-service": {
      "group": "G1_MULTI_CONFLICT",
      "reason": "leaning back과 전방 구강(source#fellatio) 상체 방향 충돌 해소",
      "girlPose": "straddling, leaning forward, open mouth, double handjob, target#vaginal, target#anal, source#fellatio, source#handjob"
    },
    "1v2-wall-dp": {
      "group": "G1_MULTI_CONFLICT",
      "reason": "앞뒤 2명 샌드위치 + 벽 밀착(against wall, hands on wall) 공간 모순 해소",
      "girlPose": "standing, sandwiched between two men, beside wall, leg lift, target#vaginal, target#anal"
    },
    "1v2-mating-dp": {
      "group": "G1_MULTI_CONFLICT",
      "reason": "여캐 grabbing own thighs와 남1 pressing legs down 손 위치 겹침 해소",
      "girlPose": "on back, reclining, spread legs, legs up, knees to chest, arms raised, target#vaginal, target#anal"
    },
    "solo-leg-lift": {
      "group": "G2_SIDE_GAZE",
      "reason": "측면 샷에서 미선택 시 고정 looking at viewer 제거",
      "stripLookingAtViewerOnSide": true
    },
    "solo-sit": {
      "group": "G2_SIDE_GAZE",
      "reason": "측면 샷에서 미선택 시 고정 looking at viewer 제거",
      "stripLookingAtViewerOnSide": true
    },
    "solo-wall": {
      "group": "G2_SIDE_GAZE",
      "reason": "측면 샷에서 미선택 시 고정 looking at viewer 제거",
      "stripLookingAtViewerOnSide": true
    },
    "solo-foreplay-undress": {
      "group": "G2_SIDE_GAZE",
      "reason": "측면 샷에서 미선택 시 고정 looking at viewer 제거",
      "stripLookingAtViewerOnSide": true
    },
    "1v1-missionary-flat": {
      "group": "G2_SIDE_GAZE",
      "reason": "측면 샷에서 미선택 시 고정 looking at viewer 제거",
      "stripLookingAtViewerOnSide": true
    },
    "1v1-footjob": {
      "group": "G2_SIDE_GAZE_AND_ANCHOR",
      "reason": "측면 샷 시선 제거 + 남1 in front of her 위치 앵커 보강",
      "stripLookingAtViewerOnSide": true,
      "boy1Pose": "standing, in front of her, looking down, target#footjob"
    },
    "1v1-lotus": {
      "group": "G3_ANCHOR",
      "reason": "남1 마주보기·허리 감싸기 앵커 보강",
      "boy1Pose": "sitting, cross-legged, facing her, holding her waist, source#vaginal, source#penetration"
    },
    "1v1-wall": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her 앵커 보강",
      "boy1Pose": "standing, in front of her, looming, kabedon, source#vaginal, source#penetration"
    },
    "1v1-suspend": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her, holding her thighs 보강",
      "boy1Pose": "standing, in front of her, lifting person, holding her thighs, source#vaginal, source#penetration"
    },
    "1v1-amazon": {
      "group": "G3_ANCHOR",
      "reason": "남1 beneath female, legs up 앵커 보강",
      "boy1Pose": "on back, beneath female, legs up, on bed, source#vaginal, source#penetration"
    },
    "1v1-car-backseat": {
      "group": "G3_ANCHOR",
      "reason": "남1 beneath female 앵커 보강",
      "boy1Pose": "sitting, beneath female, leaning back, in car, backseat, source#vaginal, source#penetration"
    },
    "1v1-irrumatio": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her face, hand on back of head 보강",
      "boy1Pose": "standing, in front of her face, hand on back of head, source#oral, source#irrumatio"
    },
    "1v1-fellatio": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her face 앵커 보강",
      "boy1Pose": "standing, in front of her face, looking down, target#fellatio, target#oral"
    },
    "1v1-paizuri": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her 앵커 보강",
      "boy1Pose": "standing, in front of her, looking down, target#paizuri"
    },
    "1v1-handjob": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her 앵커 보강",
      "boy1Pose": "standing, in front of her, looking down, target#handjob"
    },
    "1v1-foreplay-wall-pin": {
      "group": "G3_ANCHOR",
      "reason": "남1 in front of her 앵커 보강",
      "boy1Pose": "standing, in front of her, looming, kabedon, hand on wall, pinning"
    },
    "1v2-foreplay-surround": {
      "group": "G3_ANCHOR",
      "reason": "남1 beside her 앵커 보강",
      "boy1Pose": "sitting, beside her, on left, leaning in, holding her thigh, source#groping"
    },
    "multi-foreplay-surround": {
      "group": "G3_ANCHOR",
      "reason": "남1 beside her 앵커 보강",
      "boy1Pose": "kneeling, beside her, on left, leaning in, holding her thigh, source#groping"
    },
    "1v5-foreplay-press": {
      "group": "G3_ANCHOR",
      "reason": "남1 beside her 앵커 보강",
      "boy1Pose": "kneeling, beside her, on left, leaning in, holding her thigh, source#groping"
    },
    "1v2-after-spit": {
      "group": "G4_AFTER_SEX",
      "reason": "구강 진행 중 오인 태그(hand on back of head) 완화",
      "boy2Pose": "standing, in front, resting"
    },
    "1v2-after-oral": {
      "group": "G4_AFTER_SEX",
      "reason": "구강 진행 중 오인 태그(hand on back of head) 완화",
      "boy1Pose": "standing, in front, resting"
    },
    "1v1-after-cowgirl": {
      "group": "G4_AFTER_SEX",
      "reason": "진행 중 straddling 완화 + 남1 beneath female 보강",
      "girlPose": "lying on his chest, collapsed, after vaginal",
      "boy1Pose": "on back, beneath female, on bed"
    },
    "1v2-after-cowgirl": {
      "group": "G4_AFTER_SEX",
      "reason": "진행 중 straddling 완화 + 남1 beneath female 보강",
      "girlPose": "lying on his chest, collapsed, after vaginal",
      "boy1Pose": "on back, beneath female, on bed, holding her waist"
    },
    "1v1-after-oral": {
      "group": "G4_AFTER_SEX",
      "reason": "남1 in front of her 앵커 보강",
      "boy1Pose": "standing, in front of her, looking down"
    }
  },
  "shots": {
    "foot-front-cowboy": {
      "group": "G2_FOOTJOB_DIST",
      "reason": "풋잡 발 잘림 방지",
      "distTag": "full body, feet focus"
    },
    "foot-pov-low": {
      "group": "G2_FOOTJOB_DIST",
      "reason": "1인칭 풋잡 발 잘림 방지",
      "distTag": "full body, feet focus"
    }
  }
};
for (const table of [POSE_SHOT_AB_PATCHES.poses, POSE_SHOT_AB_PATCHES.shots]) {
  for (const patch of Object.values(table)) Object.freeze(patch);
  Object.freeze(table);
}
Object.freeze(POSE_SHOT_AB_PATCHES);

function readPoseShotABPatch(){
  const pose=getCurrentPoseObj();
  if(!pose)return null;
  const shot=getCurrentShot();
  const posePatch=Object.hasOwn(POSE_SHOT_AB_PATCHES.poses,pose.id)?POSE_SHOT_AB_PATCHES.poses[pose.id]:null;
  const shotPatch=pose.id==="1v1-footjob"&&Object.hasOwn(POSE_SHOT_AB_PATCHES.shots,shot?.shotId)
    ?POSE_SHOT_AB_PATCHES.shots[shot.shotId]:null;
  const fields={};
  for(const key of ["girlPose","boy1Pose","boy2Pose"]){
    if(typeof posePatch?.[key]==="string"&&posePatch[key]!==pose[key])fields[key]=posePatch[key];
  }
  if(posePatch?.stripLookingAtViewerOnSide&&/\bfrom side\b/i.test(shot?.angleTag||"")&&!getActiveSingle("group-gaze")){
    const base=fields.girlPose??pose.girlPose??"";
    let removed=false;
    const stripped=filterPromptTags(base,tag=>{
      if(normalizeFeatureTag(tag)!=="looking at viewer")return true;
      removed=true;
      return false;
    });
    if(removed)fields.girlPose=stripped;
  }
  const hasPosePatch=Object.keys(fields).length>0;
  if(!hasPosePatch&&!shotPatch)return null;
  return {
    pose:hasPosePatch?{...pose,...fields}:pose,
    shot:shotPatch?{...shot,distTag:shotPatch.distTag}:shot,
    patches:[hasPosePatch&&posePatch,shotPatch].filter(Boolean)
  };
}

function builderPromptCell(badge,includeBuilderGrid){
  const match=(includeBuilderGrid?/^\s*(?:좌표|빌더 배치)\s+([A-E])([1-5])\s*$/:/^\s*좌표\s+([A-E])([1-5])\s*$/).exec(badge);
  return match?{x:(2*"ABCDE".indexOf(match[1])+1)/10,y:(2*(Number(match[2])-1)+1)/10}:null;
}

function poseShotABText(key,base){
  const edit=manualEdits.get(key);
  return edit?.baseText===base?edit.editedText:base;
}

function readPoseShotABPair(patch){
  const a=window.rdNai.readPrompt(true,true);
  if(!a?.pos.trim())return null;
  const prior={copySlots,hasGeneratedOutput,outputSnapshotBeforeGenerate,manualEditInvalidated,dotDietDroppedCount};
  const pass={...patch,slots:new Map(),nodes:new Map()};
  poseShotABPass=pass;
  try{
    generate();
    const main=pass.slots.get("메인");
    const chars=[...pass.slots].filter(([key])=>key!=="메인"&&key!=="UC").map(([,slot])=>slot);
    const mainPos=main?.text||"";
    const b={pos:mainPos,neg:poseShotABText("UC",negativeText()),chars};
    return b.pos.trim()?{a,b}:null;
  }finally{
    ({copySlots,hasGeneratedOutput,outputSnapshotBeforeGenerate,manualEditInvalidated,dotDietDroppedCount}=prior);
    poseShotABPass=null;
  }
}

const PROMPT_OVERRIDES_KEY="rd_prompt_overrides_v1";
const PROMPT_OVERRIDE_FIELDS=["addMain","removeMain","addGirl","removeGirl","addBoy1","removeBoy1","addBoy2","removeBoy2","addUc","removeUc"];
const PROMPT_OVERRIDE_FIELD_SET=new Set(PROMPT_OVERRIDE_FIELDS);
const PROMPT_OVERRIDE_TOP_KEYS=new Set(["schemaVersion","poses"]);
const PROMPT_OVERRIDE_RESERVED_KEYS=new Set(["__proto__","constructor","prototype","toString","valueOf","hasOwnProperty","isPrototypeOf","propertyIsEnumerable","toLocaleString"]);
function isPlainOverrideObject(value){
  if(!value||typeof value!=="object"||Array.isArray(value))return false;
  const proto=Object.getPrototypeOf(value);
  return proto===Object.prototype||proto===null;
}
function normalizePromptOverrides(raw){
  if(!isPlainOverrideObject(raw))throw new Error("올바른 JSON 객체가 필요합니다.");
  for(const topKey of Object.getOwnPropertyNames(raw)){
    if(PROMPT_OVERRIDE_RESERVED_KEYS.has(topKey))throw new Error("예약된 키는 사용할 수 없습니다: "+topKey);
    if(!PROMPT_OVERRIDE_TOP_KEYS.has(topKey))throw new Error("허용되지 않은 최상위 필드: "+topKey);
  }
  if(!Object.hasOwn(raw,"schemaVersion")||raw.schemaVersion!==1)throw new Error("schemaVersion: 1이 필요합니다.");
  if(!Object.hasOwn(raw,"poses")||!isPlainOverrideObject(raw.poses))throw new Error("poses 객체가 필요합니다.");
  const src=raw.poses;
  const poses=Object.create(null);
  const seenIds=new Set();
  for(const poseId of Object.getOwnPropertyNames(src)){
    if(PROMPT_OVERRIDE_RESERVED_KEYS.has(poseId))throw new Error("예약된 키는 사용할 수 없습니다: "+poseId);
    const key=String(poseId||"").trim();
    if(!key||PROMPT_OVERRIDE_RESERVED_KEYS.has(key))throw new Error("유효하지 않은 포즈 ID: "+poseId);
    if(seenIds.has(key))throw new Error("중복된 포즈 ID: "+key);
    seenIds.add(key);
    const rule=src[poseId];
    if(!isPlainOverrideObject(rule))throw new Error("유효하지 않은 포즈 보정 항목: "+poseId);
    const clean=Object.create(null);
    let hasAny=false;
    for(const field of Object.getOwnPropertyNames(rule)){
      if(PROMPT_OVERRIDE_RESERVED_KEYS.has(field))throw new Error("예약된 키는 사용할 수 없습니다: "+field);
      if(field==="label"){
        const val=rule.label;
        if(typeof val!=="string")throw new Error("문자열이 필요합니다: label");
        const t=val.trim();
        if(t){clean.label=t;hasAny=true;}
        continue;
      }
      if(!PROMPT_OVERRIDE_FIELD_SET.has(field))throw new Error("허용되지 않은 보정 필드: "+field);
      const val=rule[field];
      if(!Array.isArray(val)||!val.every(v=>typeof v==="string"))throw new Error("문자열 배열이 필요합니다: "+field);
      const seen=new Set();
      const arr=[];
      for(const item of val){
        const t=item.trim();
        if(!t)continue;
        const low=t.toLowerCase();
        if(seen.has(low))continue;
        seen.add(low);
        arr.push(t);
      }
      if(arr.length){clean[field]=arr;hasAny=true;}
    }
    if(hasAny)poses[key]=clean;
  }
  return {schemaVersion:1,poses};
}
// v3.5.7: independent local data patch, schema v1.
const DATA_PATCH_KEY="mb_data_patch_v1", DATA_PATCH_LIMIT=256*1024;
function dataPatchSize(text){return new TextEncoder().encode(text).length;}
function normalizeDataPatch(raw){
  const fail=()=>{throw new Error("데이터 패치 JSON 규격이 올바르지 않습니다.");};
  const record=(obj,allowed=null)=>{
    if(!isPlainOverrideObject(obj))fail();
    for(const key of Object.getOwnPropertyNames(obj)){
      if(!key.trim()||PROMPT_OVERRIDE_RESERVED_KEYS.has(key)||key!==key.trim()||(allowed&&!allowed.includes(key)))fail();
    }
    return obj;
  };
  const str=v=>{if(typeof v!=="string")fail();return v;};
  const strings=v=>{if(!Array.isArray(v)||!v.every(x=>typeof x==="string"))fail();return v.slice();};
  record(raw,["schemaVersion","name","updatedAt","fullTightPresets","fluidRules","pulledOutRules"]);
  if(!Object.hasOwn(raw,"schemaVersion")||raw.schemaVersion!==1)fail();
  const clean={schemaVersion:1};
  for(const k of ["name","updatedAt"])if(Object.hasOwn(raw,k))clean[k]=str(raw[k]);
  if(Object.hasOwn(raw,"fullTightPresets")){
    clean.fullTightPresets=Object.create(null);
    for(const [id,rule] of Object.entries(record(raw.fullTightPresets))){
      const out=Object.create(null);
      for(const [key,value] of Object.entries(record(rule,["focusTag","boy1PoseOverride","boy2PoseOverride"])))out[key]=str(value);
      clean.fullTightPresets[id]=out;
    }
  }
  if(Object.hasOwn(raw,"fluidRules")){
    const out={};
    for(const [key,value] of Object.entries(record(raw.fluidRules,["dropOnActiveOral","oralFaceCapTags","oralFaceMaxWeight","plainOnHighStageOral"]))){
      if(key==="oralFaceMaxWeight"){
        if(typeof value!=="number"||!Number.isFinite(value)||value<0.5||value>2)fail();out[key]=value;
      }else out[key]=strings(value);
    }
    clean.fluidRules=out;
  }
  if(Object.hasOwn(raw,"pulledOutRules")){
    const rules=record(raw.pulledOutRules,["ucByInsertType"]);clean.pulledOutRules={};
    if(Object.hasOwn(rules,"ucByInsertType")){
      const out=Object.create(null);
      for(const [key,value] of Object.entries(record(rules.ucByInsertType)))out[key]=strings(value);
      clean.pulledOutRules.ucByInsertType=out;
    }
  }
  if(dataPatchSize(JSON.stringify(clean))>DATA_PATCH_LIMIT)throw new Error("데이터 패치는 256KB 이하만 사용할 수 있습니다.");
  return clean;
}
function parseDataPatch(rawText){
  if(typeof rawText!=="string"||dataPatchSize(rawText)>DATA_PATCH_LIMIT)throw new Error("데이터 패치는 256KB 이하의 JSON이어야 합니다.");
  return normalizeDataPatch(JSON.parse(rawText));
}
function readDataPatch(){
  try{const raw=localStorage.getItem(DATA_PATCH_KEY);return raw===null?null:parseDataPatch(raw);}catch(_){return null;}
}
function dataPatchGenerationBusy(){return Boolean(window.rdNai?.isBusy?.()||window.rd210PoseBusy?.()||poseShotABPass);}
function dataPatchBusy(){return dataPatchGenerationBusy()||rd210Importing;}
function assertDataPatchIdle(){if(dataPatchBusy())throw new Error("생성 또는 복구 중에는 데이터 패치를 변경할 수 없습니다.");}
function saveDataPatch(rawText){
  assertDataPatchIdle();const clean=parseDataPatch(rawText);
  // setItem is atomic: an exception leaves the previous value untouched.
  if(!safeSetStorage(DATA_PATCH_KEY,JSON.stringify(clean)))throw new Error("저장 공간이 부족해요.");return clean;
}
function clearDataPatch(){assertDataPatchIdle();localStorage.removeItem(DATA_PATCH_KEY);}

function readPromptOverrides(){
  try{
    const raw=localStorage.getItem(PROMPT_OVERRIDES_KEY);
    if(!raw)return {schemaVersion:1,poses:{}};
    return normalizePromptOverrides(JSON.parse(raw));
  }catch(_){return {schemaVersion:1,poses:{}};}
}
function savePromptOverrides(raw){
  const clean=normalizePromptOverrides(raw);
  const count=Object.keys(clean.poses).length;
  if(!count)localStorage.removeItem(PROMPT_OVERRIDES_KEY);
  else safeSetStorage(PROMPT_OVERRIDES_KEY,JSON.stringify(clean));
  return count;
}
window.rdSavePoseChipEdits=function(poses){
  const clean=normalizePromptOverrides({schemaVersion:1,poses});
  return writeStorageWithUndo(PROMPT_OVERRIDES_KEY,clean,{remove:!Object.keys(clean.poses).length});
};
function clearPromptOverrides(){
  localStorage.removeItem(PROMPT_OVERRIDES_KEY);
}
function getActivePoseOverride(poseObj){
  if(!poseObj||!poseObj.id)return null;
  const poses=readPromptOverrides().poses;
  return Object.hasOwn(poses,poseObj.id)?poses[poseObj.id]:null;
}
function applyPromptOverrideText(text,addTags,removeTags){
  const hasRem=Array.isArray(removeTags)&&removeTags.length>0;
  const hasAdd=Array.isArray(addTags)&&addTags.length>0;
  if(!hasRem&&!hasAdd)return text;
  let out=String(text||"");
  if(hasRem){
    const drop=new Set(removeTags.map(t=>t.toLowerCase()));
    out=filterPromptTags(out,tag=>!drop.has(tag.toLowerCase()));
  }
  if(hasAdd){
    out=[out,...addTags].filter(Boolean).join(", ");
  }
  return out;
}
window.rdReadPromptOverrides=readPromptOverrides;
window.rdSavePromptOverrides=savePromptOverrides;
window.rdClearPromptOverrides=clearPromptOverrides;
window.rdSaveBlobFile=function(blob,filename,mime){
  const m=mime||blob?.type||"application/octet-stream";
  if(window.AndroidBridge&&typeof window.AndroidBridge.saveBase64==="function"){
    return new Promise(resolve=>{
      try{
        const fr=new FileReader();
        fr.onload=()=>{
          try{
            const res=String(fr.result||"");
            const idx=res.indexOf(",");
            const b64=idx>=0?res.slice(idx+1):res;
            resolve(Boolean(window.AndroidBridge.saveBase64(b64,filename,m)));
          }catch(_){resolve(false);}
        };
        fr.onerror=()=>resolve(false);
        fr.readAsDataURL(blob);
      }catch(_){resolve(false);}
    });
  }
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),1500);
  return Promise.resolve(true);
};
window.exportPromptOverrides=function(){
  const data=readPromptOverrides();
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  window.rdSaveBlobFile(blob,"MyBuilder_Prompt_Overrides.json","application/json");
};

// The B pass runs the original engine against the current controls. Its result
// nodes are detached and its text sinks never update the builder or sequence.
window.generate=(()=>{
  const liveDocument=window.document;
  const document={
    getElementById(id){
      if(poseShotABPass&&["out-scene-story","custom-tags-notice","out-briefing","output-blocks","weight-warn"].includes(id)){
        const nodes=poseShotABPass.nodes;
        if(!nodes.has(id))nodes.set(id,liveDocument.createElement("div"));
        return nodes.get(id);
      }
      return liveDocument.getElementById(id);
    },
    querySelectorAll(selector){
      return poseShotABPass?[]:liveDocument.querySelectorAll(selector);
    },
    createElement(tag){return liveDocument.createElement(tag);}
  };
  const skipDuringCompare=paint=>(...args)=>{if(!poseShotABPass)return paint(...args);};
  const updateStepCompletion=skipDuringCompare(window.updateStepCompletion);
  const paintDotToggle=skipDuringCompare(window.paintDotToggle);
  const paintSkinBalanceUI=skipDuringCompare(window.paintSkinBalanceUI);
  const paintUiNotice=skipDuringCompare(window.paintUiNotice);
  const paintParamGuide=skipDuringCompare(window.paintParamGuide);
  const paintWeightWarn=skipDuringCompare(window.paintWeightWarn);
  const paintMaleHeadOutNotice=skipDuringCompare(window.paintMaleHeadOutNotice);
  const paintOcclusionViewer=skipDuringCompare(window.paintOcclusionViewer);
  const paintTokenGauge=skipDuringCompare(window.paintTokenGauge);
  const paintActiveTray=skipDuringCompare(window.paintActiveTray);
  const paintCopybar=skipDuringCompare(window.paintCopybar);
  const pruneManualEdits=skipDuringCompare(window.pruneManualEdits);
  const pruneCopiedKeys=skipDuringCompare(window.pruneCopiedKeys);
  const syncSequenceFromRender=skipDuringCompare(window.syncSequenceFromRender);
  const renderBlock=(title,text,raw,keepSlot,opts)=>{
    if(!poseShotABPass)return window.renderBlock(title,text,raw,keepSlot,opts);
    let baseText=raw?text:dedupePrompt(text);
    if(typeof opts.slotKey==="string"&&/^남([3-9])$/.test(opts.slotKey)){
      try{
        const mIdx=Number(opts.slotKey.slice(1))-1;
        const curP=typeof getCurrentPoseObj==="function"?getCurrentPoseObj():null;
        const extraM=curP?.customPose&&Array.isArray(curP.maleTags)?String(curP.maleTags[mIdx]||"").trim():"";
        if(extraM){
          const rId=(Array.isArray(curP.roles)&&curP.roles[mIdx])||"observe";
          const rPose=(ROLE_TAG_MAP[rId]||ROLE_TAG_MAP.observe)?.pose||"";
          const dropSet=new Set(rPose.split(",").map(t=>t.trim().toLowerCase()).filter(Boolean));
          const stripped=dropSet.size?baseText.split(",").map(t=>t.trim()).filter(t=>t&&!dropSet.has(t.toLowerCase())).join(", "):baseText;
          const ov=[stripped,extraM].filter(Boolean).join(", ");
          baseText=raw?ov:dedupePrompt(ov);
        }
      }catch(_){}
    }
    if(keepSlot&&isPulledOutFor()){
      const pose=getCurrentPoseObj();
      const type=POSE_SHOT_CONFIG[pose?.id]?.insertType||"vaginal";
      const noMale=!hasMalePartner(getActiveSingle("group-count"));
      baseText=stripInsertionForPulledOut(baseText);
      if(noMale)baseText=filterPromptTags(baseText,tag=>!(/^(?:penis out|penis near pussy|penis near ass|anal gaping)$/i.test(normalizeFeatureTag(tag))));
      if(opts.slotKey==="메인"&&!poseShotABPass.shot?.hideHip&&getActiveSingle("group-count")!=="tentacles"){
        const after=type==="dp"?"after vaginal, after anal":type.endsWith("anal")?"after anal":"after vaginal";
        baseText=[baseText,"pull-out",after,"cumdrip, cum string, trembling"].filter(Boolean).join(", ");
      }
      baseText=raw?baseText:dedupePrompt(baseText);
    }
    if(opts.slotKey==="메인"&&baseText&&typeof window.rdApplyCodexMainOverlay==="function"){
      try{baseText=window.rdApplyCodexMainOverlay(baseText,poseShotABPass.shot?.shotId,true);}catch(_){}
    }
    if(opts.slotKey==="여"&&baseText&&typeof window.rdApplyCodexCharOverlay==="function"){
      try{baseText=window.rdApplyCodexCharOverlay(baseText,true);}catch(_){}
    }
    const value=poseShotABText(opts.slotKey,baseText);
    const cell=builderPromptCell(opts.coordBadge||"",true);
    poseShotABPass.slots.set(opts.slotKey,{text:value,uc:opts.charUC?poseShotABText(opts.slotKey+" UC",opts.charUC):"",cell});
    return value;
  };

function generate(){

  const story=document.getElementById("out-scene-story");
  const customNotice=document.getElementById("custom-tags-notice");
  dotDietDroppedCount=0;
  manualEditInvalidated=false;
  if(!hasAnySelection()){
    paintSkinBalanceUI({restriction:"",suspendedReason:""});
    paintUiNotice("cloth-insert-hint","");
    paintUiNotice("bg-enrich-notice",resolveBgEnrich({}).notice);
    resetManualEdits();
    copiedTextByKey.clear();
    copySlotKeep="메인";
    customNotice.replaceChildren();
    customNotice.classList.add("hidden");
    story.replaceChildren();
    story.classList.add("hidden");
    document.getElementById("out-briefing").textContent="대기 중 · 위에서 그림체, 인원, 캐릭터, 체위 등을 선택하면 프롬프트가 실시간으로 생성됩니다."+(t5Anchor?" · 체위와 샷을 선택하면 영문 구도 설명 적용":"");
    const warn=document.getElementById("weight-warn");warn.classList.add("hidden");warn.textContent="";
    const host=document.getElementById("output-blocks");host.replaceChildren();
    const notice=document.createElement("div");notice.className="output-box";
    notice.textContent="선택된 항목이 없습니다. 위 단계에서 원하는 항목을 선택해 주세요.";
    host.appendChild(notice);
    copySlots=[];copySlotIndex=0;hasGeneratedOutput=false;
    paintMaleHeadOutNotice();
    paintActiveTray(true);
    paintParamGuide(null);
    paintOcclusionViewer(null);
    paintTokenGauge();
    updateStepCompletion();paintCopybar();syncSequenceFromRender();return;
  }
  outputSnapshotBeforeGenerate={};
  if(hasGeneratedOutput){
    document.querySelectorAll("#output-blocks .output-box").forEach(function(box){
      const titleNode=box.querySelector(".output-title");
      const textNode=box.querySelector(".output-text.main-output");
      if(!titleNode||!textNode)return;
      const title=titleNode.textContent.replace(/^\[|\]$/g,"");
      outputSnapshotBeforeGenerate[title]=textNode.textContent;
    });
  }
  updateStepCompletion();
  const styleObj=getSelectedArtStyle();
  const isBaStyle=styleObj?.id==="ba";
  paintDotToggle();
  const isDot=effectiveIsDot(styleObj);
  const audit=createAuditLog();
  if(isDot&&stabilizeWeights){
    pushAuditNote(audit,"도트 모드는 장면 가중치를 생략하므로 가중치 안정화가 자동 생략됩니다.");
  }
  const count=getActiveSingle("group-count");
  const femaleSlot=count&&count!=="solo"?"여":"메인";
  const logDrop=slot=>(tag,reason)=>pushAudit(audit.slots[slot],reason,tag);
  const mainDrop=logDrop("메인"),femaleDrop=logDrop(femaleSlot);
  const skinBal=computeCurrentSkinBalance((tag,reason,slot)=>pushAudit(audit.slots[slot],reason,tag));
  paintSkinBalanceUI(skinBal);
  if(skinBal.suspendedReason)pushAuditNote(audit,"피부 밸런스 보류: "+skinBal.suspendedReason);
  const selectedChar=getCurrentChar();
  const char=selectedChar||{name:"",baseTags:""};
  const skinObj=resolveActiveOutfitObj(selectedChar);
  const maleBuildKey=getActiveSingle("group-male-build");
  const maleQuickKey=getActiveSingle("group-male-quick");
  const maleQuickSpec=MALE_QUICK_PRESETS[maleQuickKey];
  const maleSizeKey=getActiveSingle("group-male-size");
  const maleSizeSpec=MALE_SIZE_MAP[maleSizeKey];
  const bodyType=getActiveSingle('group-body');
  const lensChoice=getActiveSingle('group-lens')||'';
  const clothStates=getActiveValues('group-cloth-state');
  const isNude=clothStates.includes('nude');
  const isAfterSex=getActiveSingle('group-scene-phase')==='aftersex';
  const activePose=getCurrentPoseObj();
  const poseObj=activePose||{label:"체위 미선택"};
  const baseShot=getCurrentShot();
  const cine=currentCineFrame({shot:baseShot,pose:activePose,count,isDot});
  // A cinematic can supply angle or distance before a base shot is selected.
  const framing=resolveEffectiveFraming({shot:baseShot||(cine.spec?{}:null),cine,count,isAfterSex,isDot,pose:activePose,cropOn:femaleFocusCrop,touches:touchAssignments});
  if(framing?.smartTightened)pushAudit(audit.slots.메인,"여캐 중심 스마트 크롭 화각 타이트닝","full body → cowboy shot");
  const isPovShot=Boolean(framing?.isPovShot);
  const isRearShot=Boolean(framing?.isRearShot);
  const shot=baseShot?framing.effectiveShot:null;
  const isPulledOut=isPulledOutFor(activePose);
  const penisVisible=isPenisVisibleInShot(activePose,shot,isAfterSex);
  const stripOpts={penisVisible};
  const allowCameraLookingUp=Boolean(isPovShot&&baseShot?.allowCameraLookingUp);
  const sceneStripOpts={...stripOpts,allowCameraLookingUp};
  const isFaceCrop=Boolean(shot?.isCrop&&shot.distTag===CROP.FACE);
  const isFullOrWideShot=Boolean(shot&&/\b(?:full body|wide shot)\b/i.test(shot.distTag||""));
  let smartNoticeTier="none";
  let anySmartMouthExempt=false;
  let anyMaleMouthExempt=false;
  const customTags=readCustomTags();
  const maleCustomAudit=[];
  const customMainFiltered=filterCustomTagSlot(customTags.main,shot,stripOpts,mainDrop);
  const customCharFiltered=filterCustomTagSlot(customTags.char1,shot,stripOpts,femaleDrop);
  const customMaleFiltered=filterCustomTagSlot(customTags.male,shot,stripOpts,
    (tag,reason)=>pushAudit(maleCustomAudit,reason,tag));
  const stripped=[customMainFiltered,customCharFiltered,customMaleFiltered].some(slot=>slot.stripped);
  customNotice.classList.toggle("hidden",!stripped);
  customNotice.textContent=stripped
    ?"일부 자유 추가 태그가 현재 샷의 차폐 규칙(얼굴·가슴·하체 숨김)에 의해 자동 제외되었습니다.":"";
  const rawAngle=framing?.rawAngle||"";
  const baseDistance=framing?.effectiveDist||"";
  const effectiveDist=closeupPromptDistance(baseDistance,baseShot,activePose,count,isPulledOut,isAfterSex);
  if(framing?.angleOverridden){
    pushAudit(audit.slots.메인,framing.cineSpec.ko+" 각도 치환",(framing.originalAngle||"정면")+" → "+rawAngle);
  }
  if(framing?.distOverridden){
    pushAudit(audit.slots.메인,framing.cineSpec.ko+" 화각 치환",(framing.origDist||"기본")+" → "+framing.baseDist);
  }
  if(framing?.addRearWideUc)pushAudit(audit.slots.UC,"후방 원경 측면 회귀 차단",REAR_WIDE_UC+" 추가");
  if(isPovShot){
    pushAudit(audit.slots.UC,"1인칭 POV 제3자 남캐 차단 UC 추가",POV_UC);
    pushAuditNote(audit,POV_SLOT_NOTICE);
  }
  const overlays = getActiveValues("group-overlay");
  const insertType=activePose ? POSE_SHOT_CONFIG[activePose.id]?.insertType : null;
  const clothInsertHint=activePose&&insertType&&!isAfterSex&&skinObj&&!isZoneBare("hip",clothStates)
    ?"하의 완전 착의 상태의 삽입 체위예요 — 1-6 퀵바에서 하의 탈의·속옷 젖힘·전라를 선택하면 의상 뚫림을 줄일 수 있어요."
    :"";
  paintUiNotice("cloth-insert-hint",clothInsertHint);
  const expression=readExpression();

  const tier=document.getElementById('rng-tier').value;
  const fluidIdx=parseInt(document.getElementById('rng-fluid').value,10);
  const sweatIdx=parseInt(document.getElementById('rng-sweat').value,10);
  const motionIdx=parseInt(document.getElementById('rng-motion').value,10);

  const activePlaceChip=shownChips("#group-place .chip.active")[0]||null;
  const place=activePlaceChip?activePlaceChip.getAttribute('data-val'):'';
  const removeBedTag=Boolean(activePlaceChip&&activePlaceChip.dataset.scene!=="bed");
  function placeSafePrompt(text){
    if(!removeBedTag||!/(?:^|,|::)\s*on bed\s*(?=,|::|$)/i.test(text))return text;
    return filterPromptTags(text,tag=>tag.toLowerCase()!=="on bed");
  }
  const poseOverride=getActivePoseOverride(activePose,isAfterSex);
  const mobEnv=activePlaceChip?activePlaceChip.getAttribute('data-mob'):'';
  const light=getActiveSingle('group-light')||'';
  const fluids=getActiveValues('group-fluids');
  const hasCumFluid=fluids.some(fluid=>CUM_FLUID_CHIPS.has(fluid));

  const isMulti=["1:2","1:3","1:4","1:5"].includes(count);
  const toneIdx = parseInt(document.getElementById("rng-tone").value, 10);
  const toneSpec = TONE_WEIGHT_MAP[toneIdx] || TONE_WEIGHT_MAP[2];
  const rawTone=(count==="solo"||!count)?toneSpec.solo:isAfterSex?toneSpec.after:
    (activePose?.hasInsert && !shot?.hideHip && !isPulledOut ? toneSpec.partnerInsert : toneSpec.partnerNonInsert);
  const capWeight = (weight, limit) => stabilizeWeights && !isDot ? Math.min(weight, limit) : weight;
  const toneOut = formatWeighted(capWeight(toneSpec.weight, 1.1), rawTone, isDot);
  const nsfwWeight = capWeight(Number(TIER_NSFW_WEIGHT[tier] || 1.35), 1.25);
  const suppressDynamicAngle=framing?.suppressDynamicAngle||isAfterSex;
  const dynamicAngleClean=!activePose||isMulti||!count||suppressDynamicAngle?"":"dynamic angle";
  if(activePose&&!isMulti&&count&&suppressDynamicAngle){
    const reason=framing?.cineSpec?framing.cineSpec.ko+" 구도 보존":
      shot?.isCrop?"초근접 구도 보존":"사후 여운 정적 구도";
    pushAudit(audit.slots.메인,reason,"dynamic angle 생략");
  }

  const isExtremeCloseup = !!shot?.isCrop;
  const overlayTags = [];
  if (overlays.includes("cut-in")&&!shot?.fullTight) overlayTags.push("cut-in","inset","inset portrait");
  if (overlays.includes("xray") && insertType && !isPulledOut) {
    overlayTags.push("cut-in","inset",isDot || Number(tier) >= 5 ? "cross-section, x-ray" : "1.2::cross-section, x-ray::","internal view");
    const internal = {vaginal:"vaginal penetration",anal:"anal penetration",dp:"vaginal penetration, anal penetration",
      "toy-vaginal":"vaginal object insertion","toy-anal":"anal object insertion"};
    overlayTags.push(internal[insertType]);
  }
  const closeupOut = [...new Set(overlayTags)].join(", ");
  const isCutIn = overlayTags.length > 0;
  const cineDropsLens=Boolean(cine.spec?.dropLenses.includes(lensChoice));
  const lensOut=shot?.cameraCard||lensChoice==="none"||cineDropsLens||(isExtremeCloseup&&CROP_DROP_LENSES.has(lensChoice))?"":lensChoice;
  const cineTags=cineFrameTags(cine.key,cine.spec,place,isDot);
  const bgEnrichRes=resolveBgEnrich({shot,framing,place,light,isDot,lensOut});
  paintUiNotice("bg-enrich-notice",bgEnrichRes.notice);
  if(bgEnrichRes.suspended)pushAuditNote(audit,bgEnrichRes.notice);

  const bodyCrop=Boolean(shot?.isCrop&&shot.hideFace);
  const reactionContext=getFemaleReactionContext(activePose,shot,isAfterSex,customCharFiltered.text,undefined,femaleDrop);
  if(!isDot&&reactionContext.isFurryChar&&styleObj?.skin){
    femaleDrop(styleObj.skin,"풀 퍼리 피부 질감 보호");
  }
  for(const {id,ko,reasons} of lastAutoDroppedAddons.values()){
    if(!reactionContext.addonRules.allowed.has(id)){
      femaleDrop(ko,"의상 애드온 자동 차폐 ("+reasons.join("·")+")");
    }
  }
  const {baseTags:effectiveBaseTags,skinTags,bindUse,hasEyeCover,helplessTags,addonRes}=reactionContext;
  const handKey=getActiveSingle("group-female-hand");
  const handRules=handKey?evaluateFemaleHandRules({shot,pose:activePose,count,isAfterSex,outfit:skinObj,
    cloth:clothStates,activeTouches:[...touchAssignments.b1,...touchAssignments.b2],bindTags:getActiveValues("group-bind")}):null;
  const femaleHandTag=handRules?.allowed.has(handKey)?FEMALE_HAND_MAP[handKey].tag:"";
  const gazeRules=evaluateGazeRules({shot,pose:activePose,count,...reactionContext});
  const selectedGaze=getActiveSingle("group-gaze");
  const gazeVal=gazeRules.allowed.has(selectedGaze)?selectedGaze:"";
  const stripAutoGaze=Boolean(gazeVal||gazeRules.eyesBlocked||shot?.hideFace);
  const keepGaze=(tag,keep)=>{
    if(!keep)femaleDrop(tag,"시선 정합 정리");
    return keep;
  };
  const keepAutoGaze=tag=>{
    const norm=normalizeFeatureTag(tag);
    return keepGaze(tag,!GAZE_TAGS_RE.test(norm)||(!gazeVal&&gazeRules.allowed.has(norm)));
  };
  const keepCustomGaze=tag=>{
    const norm=normalizeFeatureTag(tag);
    return keepGaze(tag,!GAZE_TAGS_RE.test(norm)||gazeRules.allowed.has(norm));
  };
  const angle=!gazeRules.allowed.has("looking at viewer")||(gazeVal&&gazeVal!=="looking at viewer")
    ?filterPromptTags(rawAngle,tag=>keepGaze(tag,normalizeFeatureTag(tag)!=="looking at viewer")):rawAngle;
  const gazeTag=gazeRules.rearLookback&&gazeVal==="looking back"?"":gazeVal;
  const safeBaseTags=hasEyeCover?dropEyeConflicts(effectiveBaseTags,femaleDrop):effectiveBaseTags;
  const effectiveSkinTags=hasEyeCover?dropEyeConflicts(skinTags,femaleDrop):skinTags;
  const safeCustomEyes=hasEyeCover?dropEyeConflicts(customCharFiltered.text,femaleDrop):customCharFiltered.text;
  const safeCustomChar=gazeRules.eyesBlocked||shot?.hideFace
    ?filterPromptTags(safeCustomEyes,keepCustomGaze):safeCustomEyes;
  if(safeCustomChar!==safeCustomEyes){
    customNotice.classList.remove("hidden");
    customNotice.textContent="시선 규칙과 충돌하는 일부 자유 추가 태그가 자동 제외되었습니다.";
  }
  const extremityRules=evaluateExtremityRules({shot,pose:activePose,isAfterSex,isPulledOut:isPulledOutFor(activePose),...reactionContext});
  const extremityUse=getActiveValues("group-extremity").filter(tag=>extremityRules[tag]);
  const helplessFiltered=[...(stripAutoGaze?helplessTags.filter(tag=>keepGaze(tag,!GAZE_TAGS_RE.test(tag)||(!gazeVal&&gazeRules.allowed.has(tag.toLowerCase())))):helplessTags),...extremityUse];

  const motionSpec = MOTION_WEIGHT_MAP[motionIdx];
  const sweatSpec = SWEAT_WEIGHT_MAP[sweatIdx];
  const sweatBodyFiltered=skinBal.sweatBody;
  const motionWeight = capWeight(motionSpec.weight, 1.15);
  const sweatWeight = capWeight(sweatSpec.weight, 1.2);
  const motionTagClean = activePose ? formatWeighted(motionWeight, motionSpec.body, isDot) : "";
  const nsfwOut = formatWeighted(nsfwWeight, "nsfw, rating:explicit, uncensored", isDot);
  let detailedBgTag="";
  if(isBaStyle){
    detailedBgTag=(isExtremeCloseup||shot?.fullTight)?"0.5::detailed background::":"detailed background";
  }else if(!(isExtremeCloseup||shot?.fullTight||lensOut==="depth of field, blurry background")){
    if(place||bgEnrich)detailedBgTag="detailed background";
  }
  const posBase=[detailedBgTag,dynamicAngleClean,motionTagClean,
    formatWeighted(sweatWeight,sweatBodyFiltered,isDot),isBaStyle?"-2.0::censored::":""
  ].filter(Boolean).join(", ");
  const dotTail=[skinBal.stylePos,sweatIdx>0?"sweat":""].filter(Boolean).join(", ");

  const bodyTag=bodyType==="voluptuous"?"large breasts":bodyType==="small"?"small breasts":bodyType ? "medium breasts" : "";
  const customSkinTag=skinBal.customSkin;

  let expTags=[];
  if(isAfterSex)expTags.push(isDot?"after sex":"1.2::after sex::");
  const positiveFluidContext=[
    poseObj.mainDesc,poseObj.girlPose,
    customMainFiltered.text,safeCustomChar,
    !isPovShot?customMaleFiltered.text:""
  ].filter(Boolean).join(", ");
  const {fluidStr,fluidWeight}=buildFluidPrompt(
    fluids,fluidIdx,shot,activePose,isDot,stabilizeWeights,
    {isPulledOut,effectiveSkinTags,clothStates,positiveContext:positiveFluidContext,onDrop:mainDrop}
  );
  const existingFluidSet=extractPositiveTokensAST(
    [fluidStr,customMainFiltered.text,safeCustomChar].filter(Boolean).join(", ")
  ).posSet;
  const visiblePulledOut=isPulledOut&&!shot?.hideHip;
  const bodyOnlyCum=hasCumFluid&&fluids.every(fluid=>!CUM_FLUID_CHIPS.has(fluid)||fluid==="cum on body, cum on breasts");
  const basicPulledOut=visiblePulledOut
    ?insertType==="vaginal"?["pulled out","penis out","after vaginal","penis near pussy"]
      :["pulled out","penis out","after anal","penis near ass"]:[];
  const extraFluid=visiblePulledOut&&hasCumFluid
    ?bodyOnlyCum?["cumdrip"]:insertType==="vaginal"
      ?["cumdrip","cum string","cum in pussy"]:["cumdrip","cum in ass"]:[];
  const pulledOutMain=[...basicPulledOut,...extraFluid.filter(tag=>!existingFluidSet.has(tag))].join(", ");
  const pulledOutGirl=visiblePulledOut
    ?insertType==="vaginal"?["gaping",...(!hasCumFluid?["wet pussy"]:[])].join(", ")
      :"anal gaping":"";
  const helplessUse=formatHelpless(helplessFiltered,tier,!!shot?.hideFace,stabilizeWeights && !isDot).map(function(t){
    return isDot?String(t).replace(/-?\d+(?:\.\d+)?::/g,"").replace(/::/g,""):t;
  });

  const {girlTargets,boy1Sources,boy2Sources}=distributeToughActions(count,activePose);

  let mainBoyCloth="";
  let secondBoyCloth="open shirt, t-shirt, casual";
  let subBoyCloth1="hoodie, casual";
  let subBoyCloth2="jacket, shirt";
  if(mobEnv==='bath'){
    mainBoyCloth="nude";
    secondBoyCloth="towel";
    subBoyCloth1="swim trunks";
    subBoyCloth2="bathrobe";
  }else if(mobEnv==='office'){
    mainBoyCloth="suit, dress shirt, unbuttoned";
    secondBoyCloth="dress shirt, necktie";
    subBoyCloth1="suit, waistcoat";
    subBoyCloth2="dress shirt, sleeves rolled up";
  }else if(mobEnv==='bed'||mobEnv==='street'){
    subBoyCloth1="open shirt, muscular";
    subBoyCloth2="shirtless, muscular";
  }

  const subBoyCloth3=mobEnv==="bath"?"towel, shirtless":mobEnv==="office"?"dress shirt, vest":
    (mobEnv==="bed"||mobEnv==="street")?"t-shirt, casual":"t-shirt, jacket";

  const b1RoleLabel=poseObj.boy1Role||"왼쪽/후방";
  const b2RoleLabel=poseObj.boy2Role||"오른쪽/전방";

  const maleCount=isPovShot||!count||count==="solo"?0:Math.max(0,parseInt(String(count).split(':')[1]||"0",10));
  const poseRoles=Array.isArray(poseObj.roles)?poseObj.roles:["lead","support"];
  const maleRoleLabels=Array.from({length:maleCount},function(_,i){
    if(i===0)return b1RoleLabel;
    if(i===1)return b2RoleLabel;
    const role=ROLE_TAG_MAP[poseRoles[i]]||ROLE_TAG_MAP.observe;
    return role.label;
  });
  let posGuide="단독 (메인 1칸)";
  if(!count)posGuide="인원 미선택";
  if(isPovShot)posGuide="Character 1(여캐) | 1인칭 POV";
  if(maleCount>0)posGuide="Character 1(여캐·중앙), "+maleRoleLabels.map(function(label,i){return "Character "+(i+2)+"(남"+(i+1)+"·"+label+")";}).join(", ");

  const spatial = resolveSpatialCoords(count, activePose, shot, cine.key);
  const coordBadge = index => spatial.mode === "grid" ? (count==="1:5"?"빌더 배치 ":"좌표 ") + spatial.coords[index] : "AI's choice";
  if (maleCount > 0) posGuide += spatial.mode === "grid"
    ? (count==="1:5"?" | 빌더 내부 5×5 배치 · ":" | ") + spatial.coords.map((cell, index) => "Character " + (index + 1) + " " + cell).join(", ")
    : " | 전역 AI's choice · " + spatial.reason;
  const styleDesc=styleObj?styleObj.name:"그림체 미선택";
  const clothStateStr=clothStates.map(v=>v==='topless'?'breasts outside':(v==='disheveled clothes'?'disheveled':v)).join(', ');
  const countSummary=count||"인원 미선택";
  const clothSummary=!skinObj?"착의 미선택":(isNude?"전라(nude)":(clothStateStr||"기본 착의 유지"));
  const placeSummary=place?place.split(",")[0]:"장소 미선택";
  const lightSummary=light?light.split(",")[0]:"조명 미선택";
  const motionSummary=(isDot||!activePose)?"0":(motionWeight+"x");
  const anglePlain = angle;
  const crowd = ["1:3","1:4","1:5"].includes(count);
  const isPlainFront=/^from front$/i.test(angle.trim());
  const angleW=isPlainFront?(baseShot?.frontBoost?1.2:1):capWeight(crowd&&!bodyCrop?1.2:1.5,1.2);
  const angleOut = baseShot?.cameraCard?formatCameraCardAngle(angle,isDot):formatWeighted(angleW,angle,isDot);
  const distSummary = shot?.label ? shot.label+(shot?.fullTight?" [풀밀착]":"") : "샷 미선택";
  const singleTitle = count === "solo" ? "메인 프롬프트 (solo 1칸)" : "메인 프롬프트";
  const phaseLabel=isAfterSex?`사후여운(nsfw ${nsfwWeight})`:`수위 ${tier}단계(nsfw ${nsfwWeight})`;

  const charSummary=selectedChar?char.name+"("+skinObj.name+")":skinObj?.isCommon?skinObj.name:"캐릭터 미선택";
  let briefing=`[장면 요약: ${countSummary} / ${charSummary} / ${clothSummary} / ${phaseLabel} / ${placeSummary}(${lightSummary}) / ${distSummary} · ${anglePlain||"각도 없음"}]\n`;
  briefing+=`• 화풍 & 강도: ${styleDesc} | 체액(${fluids.length ? fluidIdx+"단계 · "+(isDot?"가중치 없음":fluidWeight+"x") : "미선택"}) · 땀(${isDot?(sweatIdx>0?"sweat":"없음"):sweatWeight+"x"}) · 모션(${motionSummary}) · 톤(${toneSpec.label.split(" ")[0]})\n`;
  if(expression.label)briefing+=`• 표정 · 반응: ${expression.label} ${expression.level}단계${shot?.hideFace?" · 안면 차폐":""}\n`;
  briefing+=`• 구도 & Position: ${poseObj.label}${isPulledOut?" · 방금 뽑음":""} | ${posGuide}\n`;
  const poseCloth={outfit:skinObj,clothStates};
  const mainPoseText=resolveClothAwarePoseText(stripCameraTags(shot?.mainPatch||poseObj.mainDesc),activePose?.id,poseCloth);
  const girlPoseText=resolveClothAwarePoseText(stripCameraTags(shot?.posePatch||poseObj.girlPose),activePose?.id,poseCloth);
  let notices=[];
  if(isPovShot)notices.push(POV_SLOT_NOTICE);
  if(clothInsertHint)notices.push(clothInsertHint);
  if(cine.notice){
    notices.push(cine.notice);
    pushAuditNote(audit,"시네마틱 보류: "+cine.notice);
  }
  if(isExtremeCloseup&&CROP_DROP_LENSES.has(lensChoice)){
    mainDrop(lensChoice,"초근접 렌즈 생략");
  }
  if(cineDropsLens){
    const reason=cine.spec.ko+" 중복 렌즈 생략";
    notices.push(reason+" ("+lensChoice+")");
    pushAudit(audit.slots.메인,reason,lensChoice);
  }
  if(mainPoseText.adjusted||girlPoseText.adjusted){
    notices.push("현재 착의 상태에 맞춰 의상 관련 체위 태그를 조정했어요");
    mainDrop(activePose.id,"착의 상태 체위 태그 치환");
  }
  if(isMulti)notices.push("다인원 잘림 방지로 dynamic angle 자동 제거됨");
  if(isExtremeCloseup&&lensChoice==="wide angle")notices.push("초근접 샷 구도 유지를 위해 wide angle 렌즈가 자동 생략됨");
  if(skinBal.semiFaceOnlyNotice)notices.push("반실사 화풍 원문을 유지하고 안면 애니 보정만 적용했어요");
  if(isBaStyle){
    if((isExtremeCloseup||shot?.fullTight)&&!isDot)notices.push("밀착 포커스 적용으로 detailed background 0.5 자동 약화됨");
  }else if((isExtremeCloseup||shot?.fullTight||lensOut==="depth of field, blurry background")&&!isDot){
    notices.push("밀착 포커스 또는 배경 흐림 적용으로 detailed background 자동 생략됨");
  }
  if(isCutIn)notices.push("확대창(cut-in) 사용 시 NAI 설정의 UC Preset을 반드시 None으로 전환하세요");
  if(shot?.fullTight){
    notices.push(V360_CUT_IN_NOTICE);
    pushAuditNote(audit,V360_CUT_IN_NOTICE);
  }
  if(isPulledOut){
    if(shot?.hideHip){
      notices.push(V360_HIDE_HIP_NOTICE);
      pushAuditNote(audit,V360_HIDE_HIP_NOTICE);
    }else if(!hasCumFluid){
      const note=insertType==="vaginal"
        ?"3-2 정액 체액 미선택 상태라 정액 배출 태그 없이 젖음(wet pussy)만 적용돼요. 사정 직후 배출은 3-2에서 정액 칩을 켜세요."
        :"3-2 정액 체액 미선택 상태라 정액 배출 태그는 생략돼요.";
      notices.push(note);pushAuditNote(audit,note);
    }
    if(overlays.includes("xray"))pushAuditNote(audit,"방금 뽑음 상태에서는 단면(x-ray)이 자동 보류돼요.");
  }
  if(isAfterSex)notices.push("사후 여운 포즈라 삽입·피스톤 태그는 빠지고 after vaginal/anal/fellatio만 남음");
  const t5AnchorStr=t5Anchor&&!isDot&&activePose&&shot
    ?buildT5Anchor(shot,count,isAfterSex,hasEyeCover,framing.cineKey,place,angle,activePose,framing,
      summarizeSmartCropForAnchor({femaleFocusCrop,count,pose:activePose,shot,baseShot,cine,isPovShot,isRearShot})):"";
  if(t5Anchor&&!t5AnchorStr)notices.push(isDot?"도트 화풍에서는 영문 구도 설명 자동 보류":"체위와 샷을 선택하면 영문 구도 설명 적용");
  if(isDot)notices.push("도트는 DOT_POS 원문(nsfw 포함). 장면 가중치 없음");
  if(crowd&&!isDot)notices.push("1:3~1:5 인원 "+(stabilizeWeights?"1.25":"1.3")+", 광각은 wide shot+full body, 앵글 1.2");
  if(stripped)notices.push("샷 차폐 규칙으로 일부 자유 추가 태그 자동 제외됨");
  if(notices.length>0)briefing+=`• 예외 안내: ${notices.join(' / ')}`;

  paintParamGuide({shot,count,tier,isDot,overlay:isCutIn,pose:activePose,spatial,dynamicAngle:Boolean(dynamicAngleClean),cineKey:cine.key,cineSpec:cine.spec,effectiveAngle:angle,effectiveDist});
  const povSize=isPovShot&&penisVisible?maleSizeSpec?.tag||"":"";
  let anyMaleIncludedSize=Boolean(povSize);
  const povContacts=isPovShot?touchAssignments.b1.map(key=>TOUGH_ACTION_LIB[key]).filter(Boolean):[];
  const povHands=povContacts.some(contact=>contact.cost.hands>0)?"pov hands":"";
  const povCrotch=isPovShot&&!shot?.hideHip?"pov crotch":"";

  const container=document.getElementById('output-blocks');
  container.replaceChildren();
  copySlots=[];

  const rawGirlPose=girlPoseText.text;
  const dropDefaultLookBack=/\b(?:from side|from above|from front)\b/i.test(angle)&&!/\blooking back\b/i.test(angle);
  const baseGirlPose=baseShot?.isLookback
    ?filterPromptTags(rawGirlPose,tag=>!["back to viewer","looking back"].includes(normalizeFeatureTag(tag)))
    :dropDefaultLookBack
      ?filterPromptTags(rawGirlPose,tag=>keepGaze(tag,normalizeFeatureTag(tag)!=="looking back"))
      :rawGirlPose;
  const keepFrontPatch=Boolean(framing&&!framing.angleOverridden);
  const lowGazeAllowed=baseShot?.shotId!=="cow-low-lookup"||
    (!gazeVal&&!gazeRules.eyesBlocked&&!shot?.hideFace);
  let rearGirlPose="";
  if(baseShot?.isLookback)rearGirlPose="back to viewer, looking back";
  else if(isRearShot)rearGirlPose=baseShot?.shotId==="revcow-rear-cowboy"?
    "back to viewer, ass focus":"back to viewer, facing away";
  let girlPoseOut=[stripAutoGaze?filterPromptTags(baseGirlPose,keepAutoGaze):baseGirlPose,
    keepFrontPatch&&lowGazeAllowed?baseShot?.girlPatchAdd:"",rearGirlPose].filter(Boolean).join(", ");
  let mainDescOut=mainPoseText.text;
  const rearReframe=isRearShot&&REAR_SENTENCE_DROP_IDS.has(activePose?.id);
  if(isPovShot||rearReframe||shot?.maleFullTightCrop){
    mainDescOut=filterPromptTags(mainDescOut,tag=>!THIRD_PERSON_POSE_RE.test(tag));
  }
  if(rearReframe)mainDescOut=[mainDescOut,"ass focus"].filter(Boolean).join(", ");
  if(framing?.stripUpperFocus){
    mainDescOut=filterPromptTags(mainDescOut,tag=>{
      if(normalizeFeatureTag(tag)!=="upper body focus")return true;
      mainDrop(tag,"시네마틱 원경 포커스 정규화");
      return false;
    });
  }
  if(crowd&&count!=="1:5"){
    const totalMen=count==="1:3"?"three":"four";
    const auxMen=count==="1:3"?"one man":"two men";
    mainDescOut=mainDescOut
      .replace(/\band men (flanking|pinning|waiting|resting|extending|caressing)\b/g,"and "+auxMen+" $1")
      .replace(/\bwith men (waiting|resting|extending|caressing)\b/g,"with "+auxMen+" $1")
      .replace("surrounded by standing men","with "+totalMen+" standing men")
      .replace("surrounded by men","with "+totalMen+" men");
  }
  if(isPulledOut){
    mainDescOut=stripInsertionForPulledOut(mainDescOut,mainDrop);
    girlPoseOut=stripInsertionForPulledOut(girlPoseOut,femaleDrop);
  }
  const cropUse = bodyCrop ? "head out of frame, face out of frame, cropped" : "";
  function poseCrop(str,cropHeadless=bodyCrop,manualHeadOut=false){
    if(!str)return "";
    const cut=stripCameraTags(str);
    if(!cropHeadless&&!manualHeadOut)return cut;
    const drop=new Set(["looming","kabedon"]);
    if(!bodyCrop){
      drop.add("looking down");
      drop.add("looking at another");
      if(cropHeadless){
        drop.add("standing");
        drop.add("kneeling");
      }
    }
    return cut.split(",").map(tag=>tag.trim()).filter(tag=>tag&&!drop.has(tag)).join(", ");
  }

  let finalMainPrompt="";
  function renderMain(title,head,parts,userParts=[]){
    const automatic=parts.filter(Boolean).join(", ");
    const body=[isDot?applyDotDiet(automatic,mainDrop):automatic,...userParts].filter(Boolean).join(", ");
    const filterScene=(text,opts=stripOpts)=>dedupePrompt(stripHiddenSubjectFeatures(text,shot,opts,mainDrop));
    const scene=filterScene([head,body].filter(Boolean).join(", "),sceneStripOpts);
    const sceneTail=isDot?"":filterScene(posBase);
    const stylePosFiltered=skinBal.stylePos?stripHiddenSubjectFeatures(skinBal.stylePos,shot,stripOpts,mainDrop):"";
    const dotTailFiltered=isDot?stripHiddenSubjectFeatures(dotTail,shot,stripOpts,mainDrop):"";
    let prompt=isDot?[scene,dotTailFiltered].filter(Boolean).join(", "):
      [scene,nsfwOut,stylePosFiltered,skinBal.addPos,sceneTail].filter(Boolean).join(", ");
    prompt=applyPromptOverrideText(placeSafePrompt(prompt),poseOverride?.addMain,poseOverride?.removeMain);
    if(t5AnchorStr){
      const headPart=filterScene(head);
      const deduped=dedupePrompt(prompt);
      // The marker is only a tag boundary. The anchor itself is never parsed as tags.
        const prefix=headPart&&deduped.startsWith(headPart+", ")?headPart+", ":"";
      if(prefix){
        prompt=prefix+t5AnchorStr+", "+deduped.slice(prefix.length);
      }else{
        const bodyParts=[filterScene(body,sceneStripOpts),nsfwOut,stylePosFiltered,skinBal.addPos,sceneTail].filter(Boolean).join(", ");
        prompt=composeT5Prompt(headPart,applyPromptOverrideText(placeSafePrompt(bodyParts),poseOverride?.addMain,poseOverride?.removeMain),t5AnchorStr);
      }
    }
    if(isDot&&dotToggleMode&&!styleObj?.dotMode)prompt=DOT_TOGGLE_HEAD+(prompt?", "+prompt:"");
    finalMainPrompt=renderBlock(title,prompt,isDot||Boolean(t5AnchorStr),true,{slotKey:"메인",isDot});
  }

  if(count==='solo' || count==="tentacles" || !count){
    const head=count==="solo"?"1girl, solo":count==="tentacles"||selectedChar?"1girl":"";
    const tentacleTags=count==="tentacles" ? [activePose?mainDescOut:"tentacles", tentaclePulloutTags(isPulledOut,insertType,shot)] : [];
    const parts=[cropUse.trim(),safeBaseTags,bodyTag,customSkinTag,
      effectiveSkinTags,addonRes.tagsText,clothStateStr,...tentacleTags,shot?.cameraCard?"female focus":"",girlPoseOut,pulledOutGirl,femaleHandTag,expTags.join(', '),
      helplessUse.join(', '),gazeTag,bindUse,fluidStr,closeupOut,lensOut,angleOut,effectiveDist,cineTags,place,bgEnrichRes.tags,light,toneOut];
    renderMain(singleTitle,head,parts,[customMainFiltered.text,safeCustomChar]);
  }else{
    const numBoysMap={"1:1":"1boy","1:2":"2boys","1:3":"3boys","1:4":"4boys","1:5":"5boys"};
    const crowdW=capWeight(1.3,1.25);
    const countHead=isPovShot?"1girl":crowd
      ? formatWeighted(crowdW,"1girl, "+numBoysMap[count]+", multiple boys",isDot)
      : "1girl, "+numBoysMap[count];
    const leadMouthExempt=hasMouthTouch(touchAssignments.b1)||FIXED_MALE_MOUTH_RE.test(poseObj.boy1Pose||"");
    const baseSmartTier=resolveSmartCropTier({femaleFocusCrop,count,pose:activePose,shot,cine,isPovShot,
      mouthExempt:leadMouthExempt,rearHybrid:isRearShot&&activePose?.id!=="1v1-rev-cowgirl",
      maleIndex:0,roleId:"lead"});
    const sizeDiffMain=!isPovShot&&maleBuildKey==="bara"&&(count==="1:1"||count==="1:2")&&!shot?.isCrop&&!shot?.fullTight&&baseSmartTier!=="strong"?"size difference":"";
    const quickBase=isPovShot?[]:resolveMaleQuickBase(maleQuickKey,count,shot,baseSmartTier);
    const silhouetteTags=[...new Set([sizeDiffMain,...quickBase].filter(Boolean))].join(", ");
    const injectMainFemaleFocus=Boolean(shot?.cameraCard||count&&count!=="solo"&&!isPovShot&&femaleFocusCrop&&
      !(shot?.isCrop&&shot?.hideFace)&&cine.key!=="full_room"&&
      (baseSmartTier==="strong"||baseSmartTier==="soft"||(count==="1:1"&&shot?.hideHip)));
    const femaleFocusText=injectMainFemaleFocus
      ?((baseSmartTier==="strong"||(count==="1:1"&&shot?.hideHip))?formatWeighted(1.15,"female focus",isDot):"female focus")
      :"";
    const coupleCluster=Boolean(cine.spec?.suspendMaleHeadOut&&
      ["1:1","1:2","1:3","1:4","1:5"].includes(count)&&
      (cine.key==="full_room"||cine.key==="cctv"||cine.key==="extreme_wide"||/\bwide shot\b/i.test(effectiveDist)));
    const coupleTags=coupleCluster?"coupled together, pressed together":"";
    const mainParts=[mainDescOut,femaleFocusText,silhouetteTags,povCrotch,povSize,povHands,...povContacts.map(contact=>contact.tag),
      fluidStr,pulledOutMain,closeupOut,lensOut,angleOut,effectiveDist,cineTags,coupleTags,place,bgEnrichRes.tags,light,toneOut];
    renderMain("메인 프롬프트",countHead,mainParts,[customMainFiltered.text]);

    let char1Parts=[
      "girl",cropUse.trim(),safeBaseTags,bodyTag,customSkinTag,
      effectiveSkinTags,addonRes.tagsText,clothStateStr,expTags.join(', '),
      helplessUse.join(', '),girlPoseOut,pulledOutGirl,femaleHandTag,gazeTag,bindUse
    ].filter(Boolean);
    const charAuto=char1Parts.join(", ");
    const charText=[isDot?applyDotDiet(charAuto,femaleDrop):charAuto,safeCustomChar].filter(Boolean).join(", ");
    const filteredChar=stripHiddenSubjectFeatures(charText,shot,stripOpts,femaleDrop);
    const characterPrompt=isPovShot
      ?filterPromptTags(filteredChar,tag=>!/^(?:source|target)#/i.test(tag))
      :[filteredChar,...girlTargets].filter(Boolean).join(", ");
    renderBlock("Character 1 (여캐 - 중앙)",applyPromptOverrideText(placeSafePrompt(characterPrompt),poseOverride?.addGirl,poseOverride?.removeGirl),
      false,true,{slotKey:"여",isDot,coordBadge:coordBadge(0),charUC:buildChar1UC(clothStates,isDot)});

    const maleVisuals=[
      {hair:"",cloth:mainBoyCloth},
      {hair:"",cloth:secondBoyCloth},
      {hair:"",cloth:subBoyCloth1},
      {hair:"",cloth:subBoyCloth2},
      {hair:"",cloth:subBoyCloth3}
    ];
    const isSimultaneousInsert=!isAfterSex&&!isPulledOut&&
      (insertType==="dp"||(maleCount>=2&&Boolean(activePose?.hasInsert)&&Boolean(activePose?.hasOral)));
    for(let maleIndex=0;maleIndex<maleCount;maleIndex++){
      const maleAudit=maleCustomAudit.slice();
      audit.slots.남.set(maleIndex+1,maleAudit);
      const maleDrop=(tag,reason)=>pushAudit(maleAudit,reason,tag);
      const roleId=poseRoles[maleIndex]||(maleIndex===0?"lead":maleIndex===1?"support":"observe");
      const roleDef=ROLE_TAG_MAP[roleId]||ROLE_TAG_MAP.observe;
      const legacyPose=maleIndex===0?poseObj.boy1Pose:(maleIndex===1?poseObj.boy2Pose:"");
      const isLead=maleIndex===0;
      const isSecond=maleIndex===1;
      const rearLead=isLead&&isRearShot;
      const rearCowgirl=rearLead&&activePose?.id==="1v1-rev-cowgirl";
      const rearHybrid=rearLead&&!rearCowgirl;
      const shotHeadless=isLead&&Boolean(baseShot?.boy1Headless);
      let rolePose=(isLead&&baseShot?.boy1PoseOverride)||legacyPose||roleDef.pose;
      if(shot?.fullTight){
        const ftOverride=isLead?shot.boy1PoseOverride:(isSecond?shot.boy2PoseOverride:"");
        if(ftOverride){
          const links=filterPromptTags(legacyPose||roleDef.pose,tag=>/^(?:source|target|mutual)#/i.test(tag));
          rolePose=[ftOverride,links].filter(Boolean).join(", ");
        }
      }
      if(rearHybrid&&!(shot?.fullTight&&isLead&&shot?.boy1PoseOverride)){
        const replacement=REAR_LEAD_POSES[activePose?.id];
        if(replacement){
          const links=filterPromptTags(rolePose,tag=>/^(?:source|target|mutual)#/i.test(tag));
          rolePose=[replacement,links].filter(Boolean).join(", ");
        }else{
          rolePose=rolePose.replace(/\bbehind another\b/gi,"behind her hips");
        }
      }
      if(isPulledOut)rolePose=stripInsertionForPulledOut(rolePose,maleDrop);
      const assignedActorKeys=isLead?touchAssignments.b1:isSecond?touchAssignments.b2:[];
      if((rearHybrid||shot?.fullTight||maleCount>=2)&&assignedActorKeys.some(key=>TOUGH_ACTION_LIB[key]?.cost.hands>0)){
        rolePose=filterPromptTags(rolePose,tag=>{
          if(!EMBEDDED_MALE_HAND_RE.test(normalizeFeatureTag(tag)))return true;
          maleDrop(tag,"남"+(maleIndex+1)+" 손 접촉 배정으로 내장 손 앵커 생략");
          return false;
        });
      }
      const visual=maleVisuals[maleIndex]||{hair:"",cloth:secondBoyCloth};
      const roleLabel=maleRoleLabels[maleIndex]||roleDef.label;
      const actorKeys=assignedActorKeys;
      const mouthExempt=hasMouthTouch(actorKeys)||FIXED_MALE_MOUTH_RE.test(rolePose);
      if(mouthExempt)anyMaleMouthExempt=true;
      const oralActor=/\b(?:fellatio|irrumatio)\b|\boral\b/i.test(rolePose);
      const smartTier=resolveSmartCropTier({femaleFocusCrop,count,pose:activePose,shot,cine,isPovShot,mouthExempt,rearHybrid,maleIndex,roleId,oralActor});
      if(["strong","aux_limb","aux_bg","head_only","soft"].includes(smartTier)){
        if(smartNoticeTier==="none"||smartTier==="strong")smartNoticeTier=smartTier;
      }
      if(mouthExempt&&femaleFocusCrop)anySmartMouthExempt=true;
      const smartStrong=smartTier==="strong";
      const smartAuxLimb=smartTier==="aux_limb";
      const smartAuxBg=smartTier==="aux_bg";
      const smartHeadOnly=smartTier==="head_only";
      const isSmartStrongNoCrop=(smartStrong||smartAuxLimb||smartAuxBg)&&!bodyCrop&&!isFaceCrop;
      const isCropHeadless=Boolean(shot?.maleFullTightCrop)||bodyCrop||(isFaceCrop&&!mouthExempt)||smartStrong||smartAuxLimb;
      const maleHeadHidden=Boolean(shot?.maleFullTightCrop)||isCropHeadless||smartHeadOnly||smartAuxBg||shotHeadless||rearHybrid;
      const maleCropUse=shot?.maleFullTightCrop||smartStrong||smartAuxLimb||smartAuxBg?"":rearHybrid?"":isCropHeadless?"head out of frame, face out of frame, cropped":
        smartHeadOnly?"head out of frame, face out of frame":"";
      const maleBase="boy, faceless male";
      let maleCloth=applyMaleBuildToCloth(visual.cloth,maleBuildKey,isCropHeadless);
      if(rearHybrid){
        maleCloth="cropped male, cropped torso, head out of frame, back to viewer";
        if(maleBuildKey==="slim")maleCloth+=", slender male";
        else if(maleBuildKey==="muscular"||maleBuildKey==="bara")maleCloth+=", muscular";
      }
      if(smartAuxBg){
        maleCloth="in background, head out of frame";
      }else if(smartAuxLimb&&!shot?.maleFullTightCrop){
        maleCloth=formatWeighted(1.2,"cropped male, head out of frame, torso out of frame",isDot);
        if(maleBuildKey==="slim")maleCloth+=", slender male";
        else if(maleBuildKey==="muscular"||maleBuildKey==="bara")maleCloth+=", muscular";
      }else if(shot?.maleFullTightCrop||smartStrong){
        maleCloth=formatWeighted(1.2,"cropped male, cropped torso, head out of frame, upper body out of frame",isDot);
        if(isRearShot&&!rearCowgirl&&isLead)maleCloth+=", back to viewer";
        if(maleBuildKey==="slim")maleCloth+=", slender male";
        else if(maleBuildKey==="muscular"||maleBuildKey==="bara")maleCloth+=", muscular";
      }
      const isPenisActor=count==="1:5"?Boolean(roleDef.penisActive):
        maleIndex<2?!(activePose?.id==="1v2-vibrator-sex"&&maleIndex===1):
        (activePose?.id==="multi-bukkake"||Boolean(roleDef.penisActive));
      const includeSizeForMale=Boolean(maleSizeSpec&&penisVisible&&isPenisActor);
      if(includeSizeForMale)anyMaleIncludedSize=true;
      const maleQuickTags=smartAuxBg?"":resolveMaleQuickChar(maleQuickKey,isCropHeadless||rearHybrid,smartHeadOnly).join(", ");
      const maleAuto=[maleBase,maleCropUse,maleCloth,maleQuickTags,includeSizeForMale?maleSizeSpec.tag:"",
        poseCrop(rolePose,isCropHeadless&&!shot?.fullTight&&!isSmartStrongNoCrop,false),
        visiblePulledOut&&isLead&&penisVisible?"penis out":"",
        isLead&&(keepFrontPatch||shotHeadless)?baseShot?.boy1PatchAdd:""].filter(Boolean).join(", ");
      let maleCore=[isDot?applyDotDiet(maleAuto,maleDrop):maleAuto,customMaleFiltered.text].filter(Boolean).join(", ");
      if(rearHybrid||shot?.maleFullTightCrop||smartStrong||smartAuxLimb){
        if(rearHybrid)pushAudit(maleAudit,"후방 구도 교정(R-Hybrid)","앞면/behind another 정리");
        maleCore=filterPromptTags(maleCore,tag=>!/^(?:bare pectorals|chest|facing viewer|behind another)$/i.test(normalizeFeatureTag(tag)));
      }
      const maleFiltered=stripHiddenSubjectFeatures(
        shotHeadless||rearLead||shot?.maleFullTightCrop||smartStrong||smartAuxLimb||smartAuxBg||smartHeadOnly?filterManualMaleHead(maleCore,maleDrop):maleCore,shot,stripOpts,maleDrop);
      const strongWeightedCore=(smartStrong||smartAuxLimb||shot?.maleFullTightCrop)
        ?["male face","male head","male torso","male shoulders","upper body male","full body male"]:[];
      const extraMaleUc=[...(maleQuickSpec?.maleUc||[]),...(rearHybrid?REAR_LEAD_UC:[]),
        ...((smartStrong||smartAuxLimb||shot?.maleFullTightCrop)?[
          "bare pectorals","chest",
          ...((shot?.fullTight||shot?.isCrop||framing?.smartTightened)
            ?["shirt","jacket","hoodie","suit",...(shot?.fullTight||shot?.isCrop||rearHybrid?["facing viewer"]:[])]:
            (rearHybrid?["facing viewer"]:[]))
        ]:[]),
        ...(isSimultaneousInsert?DP_SINGLE_PENIS_UC:[])];
      const maleUC=buildMaleUC(shot,isDot,maleHeadHidden,isCropHeadless,extraMaleUc,maleFiltered,strongWeightedCore);
      const maleSources=isLead?boy1Sources:(isSecond?boy2Sources:[]);
      const maleOvAdd=maleIndex===0?poseOverride?.addBoy1:(maleIndex===1?poseOverride?.addBoy2:null);
      const maleOvRem=maleIndex===0?poseOverride?.removeBoy1:(maleIndex===1?poseOverride?.removeBoy2:null);
      renderBlock("Character "+(maleIndex+2)+" (남자 "+(maleIndex+1)+" - "+roleLabel+")",
        applyPromptOverrideText(placeSafePrompt([maleFiltered,...maleSources].filter(Boolean).join(", ")),maleOvAdd,maleOvRem), false,true,{slotKey:"남"+(maleIndex+1),isDot,coordBadge:coordBadge(maleIndex+1),charUC:maleUC});
    }
  }
  if(isDot)briefing+="\n• "+dotDietNotice(computeWeightBudget(finalMainPrompt).estTokens);
  document.getElementById("out-briefing").innerText=briefing;
  paintWeightWarn(finalMainPrompt,isDot);
  let maleNotice="";
  if(femaleFocusCrop&&maleCount){
    if(smartNoticeTier==="soft"){
      const isWideOrCine=/\bwide shot\b/i.test(shot?.distTag||"")||Boolean(cine?.spec?.suspendMaleHeadOut);
      const isFullBodyOnly=/\bfull body\b/i.test(shot?.distTag||"")&&!isWideOrCine;
      if(isFullBodyOnly&&/footjob/i.test(activePose?.id||""))
        maleNotice="풋잡 전신은 발·전신 구도를 유지하기 위해 남캐 강 크롭을 적용하지 않아요.";
      else if(isListedFullBodySoft(activePose,shot))
        maleNotice="이 전신 샷은 실루엣을 유지하기 위해 반신으로 내리지 않고, 남캐 강 크롭도 적용하지 않아요.";
      else maleNotice="광각 또는 원경 시네마틱 구도에서는 비율 유지를 위해 여캐 중심 크롭이 자동 보류돼요.";
    }
    else if(anySmartMouthExempt)maleNotice="입·안면 접촉은 머리 프레임 아웃의 예외로 유지돼요.";
    else if(smartNoticeTier==="strong"&&maleQuickKey)maleNotice="여캐 중심 반신에서 남캐 상체·실루엣이 일부 생략돼요.";
  }
  paintMaleHeadOutNotice(maleNotice);
  if(maleNotice)pushAuditNote(audit,"여캐 중심 크롭: "+maleNotice);
  renderBlock("UC (부정 프롬프트 - "+((styleObj&&styleObj.name)||"공통")+")",negativeText(skinBal,framing,logDrop("UC")),true,false,{slotKey:"UC",isDot});
  const activeSlotKeys=[...copySlots.flatMap(slot=>slot.hasCharUC?[slot.name,slot.name+" UC"]:[slot.name]),"UC"];
  if(pruneManualEdits(activeSlotKeys))manualEditInvalidated=true;
  pruneCopiedKeys();
  story.textContent=buildSceneDescription({
    selectedChar,bodyType,count,activePose,isAfterSex,shot,fluids,fluidIdx,styleObj,overlays,toneIdx,expression,
    outfit:skinObj,maleBuildKey,maleSizeKey,anyMaleIncludedSize,cineSpec:cine.spec,bgEnrichRes,
    skinBalSuspended:Boolean(skinBal.suspendedReason),isPovShot
  });
  story.classList.remove("hidden");
  hasGeneratedOutput=true;
  paintOcclusionViewer(audit);
  paintTokenGauge();
  paintActiveTray();
  paintCopybar();
  syncSequenceFromRender();
}
  return generate;
})();

const FAVORITES_KEY="nai_favorites_v1";
const FAVORITE_GROUPS={
  pose:{container:"group-pose-preset",selector:".chip",key:"poses"}
};
let poseFavOnly=false;

function readFavorites(){
  let data;
  try{data=JSON.parse(localStorage.getItem(FAVORITES_KEY)||"null");}catch(error){}
  const chars=getEffectiveCharacters();
  const valid=(ids,registry)=>Array.isArray(ids)
    ? [...new Set(ids.filter(id=>typeof id==="string"&&Object.hasOwn(registry,id)))] : [];
  return {chars:valid(data?.chars,chars),poses:valid(data?.poses,POSE_SHOT_CONFIG)};
}

function syncFavButtons(){
  const favorites=readFavorites();
  for(const [kind,{container,key}] of Object.entries(FAVORITE_GROUPS)){
    const id=getActiveSingle(container);
    const pinned=Boolean(id&&favorites[key].includes(id));
    const button=document.getElementById(kind+"-fav-toggle");
    button.disabled=!id;
    button.textContent=pinned?"★ 즐겨찾기":"☆ 즐겨찾기";
    button.setAttribute("aria-pressed",String(pinned));
  }
}

function applyFavoriteFilter(kind){
  const {container,selector}=FAVORITE_GROUPS[kind];
  const query=document.getElementById(kind+"-search").value.trim().toLowerCase();
  const favoriteOnly=poseFavOnly;
  document.getElementById(kind+"-fav-only").setAttribute("aria-pressed",String(favoriteOnly));
  let visible=0;
  for(const chip of document.querySelectorAll("#"+container+" "+selector)){
    const label=(chip.dataset.search||chip.dataset.label||chip.dataset.faceSrc||chip.textContent).toLowerCase();
    const restoringArchived=kind==="pose"&&chip.dataset.archived==="true"&&chip.classList.contains("active");
    const show=restoringArchived||((!favoriteOnly||chip.classList.contains("is-fav"))&&(!query||label.includes(query)));
    chip.classList.toggle("filtered",!show);
    if(show)visible++;
  }
  const hasFilter=Boolean(query||favoriteOnly);
  const empty=document.getElementById(kind+"-filter-empty");
  const noMatches=!visible&&hasFilter;
  empty.classList.toggle("hidden",!noMatches);
  empty.textContent=noMatches?"조건에 맞는 체위가 없습니다.":"";
}

/* v2.4: 캐릭터는 게임별 폴더만 사용 (검색·진영·즐겨찾기 필터 제거) */
function applyCharFilter(){
  for(const folder of document.querySelectorAll("#group-char .char-folder")){
    const title=folder.querySelector(".char-folder-title");
    title.textContent=title.dataset.baseLabel+" · "+title.dataset.totalCount+"명";
    folder.open=openCharFolders.has(folder.dataset.game);
  }
}
function applyPoseFilter(){applyFavoriteFilter("pose");}

function releaseFavoriteFilter(kind){
  document.getElementById(kind+"-search").value="";
  poseFavOnly=false;
  applyFavoriteFilter(kind);
}

function pickChaosChip(selector,releaseFilterFn){
  const all=shownChips(selector).filter(chip=>!chip.classList.contains("locked"));
  const visible=all.filter(chip=>!chip.classList.contains("filtered"));
  if(visible.length)return visible[randInt(0,visible.length-1)];
  if(!all.length)return null;
  releaseFilterFn?.();
  return all[randInt(0,all.length-1)];
}

function bootFavorites(){
  for(const [kind,{container,key}] of Object.entries(FAVORITE_GROUPS)){
    document.getElementById(kind+"-search").addEventListener("input",()=>applyFavoriteFilter(kind));
    document.getElementById(kind+"-fav-only").addEventListener("click",()=>{
      pushUndo();
      poseFavOnly=!poseFavOnly;
      applyFavoriteFilter(kind);
    });
    document.getElementById(kind+"-fav-toggle").addEventListener("click",()=>{
      const id=getActiveSingle(container);
      if(!id)return;
      const favorites=readFavorites();
      favorites[key]=favorites[key].includes(id)?favorites[key].filter(value=>value!==id):[...favorites[key],id];
      if(!writeStorageWithUndo(FAVORITES_KEY,favorites))return;
      updateOptionsByCount();
      syncFavButtons();
      updateAllDynamicFilters();
      generate();
    });
  }
}

function paintWeightWarn(finalMainPrompt, isDot){
  const el=document.getElementById("weight-warn");
  if(!el)return;
  const {boostedBlocks, excessWeight, estTokens}=computeWeightBudget(finalMainPrompt);
  if(isDot){
    let message=dotDietDroppedCount?dotDietNotice(estTokens):"";
    if(!message&&estTokens>=180){
      message="도트 모드 · 화풍 원문 유지 (추정 ~"+estTokens+"토큰 · 다소 김)";
    }
    el.classList.toggle("hidden", !message);
    el.textContent=message;
    return;
  }
  const tier=Number(document.getElementById("rng-tier").value);
  const fluidW=getActiveValues("group-fluids").length
    ? (FLUID_STAGE_SPEC[Number(document.getElementById("rng-fluid").value)]||FLUID_STAGE_SPEC[2]).weight : 0;
  const sweatW=SWEAT_WEIGHT_MAP[Number(document.getElementById("rng-sweat").value)].weight;
  const hardN=shownChips("#group-helpless .chip.chip-hard.active, #group-extremity .chip.chip-hard.active").length;
  const legacyHeavy=tier>=5 && (fluidW>=1.4 || sweatW>=1.6 || hardN>=3);
  const modelLimit=typeof getModelTokenLimit==="function"?getModelTokenLimit().limit:1471;
  const summary="강화 블록 "+boostedBlocks+"개 / 초과합 +"+excessWeight.toFixed(2)+" / 추정 ~"+estTokens+"토큰";
  const heavy=(boostedBlocks>=18 && excessWeight>=6.0) || excessWeight>=7.5 || estTokens>=Math.round(modelLimit*0.85) || legacyHeavy;
  el.classList.toggle("hidden", !heavy);
  el.textContent=heavy ? "가중치 참고 · "+summary : "";
}

const manualEdits = new Map();
const copiedTextByKey = new Map();
let manualEditInvalidated = false;
let copySlots=[],copySlotIndex=0,copySlotKeep="메인";
let testCopyMode=false;
const copyFlashTimers=new WeakMap();

function resolveDisplayText(slotKey, generatedText) {
  const saved=manualEdits.get(slotKey);
  if(!saved)return {text:generatedText,isEdited:false,invalidated:false};
  if(saved.baseText!==generatedText){
    manualEdits.delete(slotKey);
    return {text:generatedText,isEdited:false,invalidated:true};
  }
  return {text:saved.editedText,isEdited:saved.editedText!==generatedText,invalidated:false};
}

function resetManualEdits(){
  manualEdits.clear();
  const notice=document.getElementById("manual-edit-notice");
  notice.replaceChildren();
  notice.classList.add("hidden");
}

function pruneManualEdits(activeSlotKeys){
  const active=new Set(activeSlotKeys);
  let pruned=false;
  for(const [key,saved] of manualEdits){
    if(active.has(key))continue;
    if(saved.editedText!==saved.baseText)pruned=true;
    manualEdits.delete(key);
  }
  return pruned;
}

function markCopied(slotKey,text){
  if(slotKey&&text)copiedTextByKey.set(slotKey,String(text));
}

function isSlotCopied(slotKey,currentText){
  return Boolean(currentText)&&copiedTextByKey.get(slotKey)===String(currentText);
}

function getEffectiveMainUC(){
  return resolveDisplayText("UC",negativeText()).text;
}

function getActiveCopyPairs(){
  if(!copySlots.length)return [];
  const pairs=[];
  for(const slot of copySlots){
    if(slot.text)pairs.push([slot.name,slot.text]);
    if(slot.hasCharUC&&slot.charUC)pairs.push([slot.name+" UC",slot.charUC]);
  }
  const uc=getEffectiveMainUC();
  if(uc)pairs.push(["UC",uc]);
  return pairs;
}

function paintManualEditNotice(){
  const messages=[];
  if(manualEditInvalidated)messages.push("상위 설정 변경으로 일부 수동 편집이 초기화됨");
  paintUiNotice("manual-edit-notice",messages.join(" · "));
}

function pruneCopiedKeys(){
  const valid=new Map(getActiveCopyPairs());
  for(const [key,text] of copiedTextByKey){
    if(valid.get(key)!==text)copiedTextByKey.delete(key);
  }
}

function clearCopyFlash(button){
  clearTimeout(copyFlashTimers.get(button));
  copyFlashTimers.delete(button);
  button.classList.remove("copied");
}

function setCopyButtonDone(button,done){
  if(!done&&button.classList.contains("done"))clearCopyFlash(button);
  button.classList.toggle("done",done);
  if(!button.classList.contains("copied")){
    button.textContent=button.dataset.copyLabel+(done?" ✓":"");
  }
}

function syncAllCopyDoneUI(){
  const pairs=getActiveCopyPairs();
  const current=new Map(pairs);
  for(const button of document.querySelectorAll("[data-copy-key]")){
    const key=button.dataset.copyKey;
    const copied=isSlotCopied(key,current.get(key));
    if(button.parentElement.id==="copybar-slots"){
      const slot=copySlots.find(item=>item.name===key);
      const charDone=!slot?.hasCharUC||isSlotCopied(key+" UC",current.get(key+" UC"));
      button.textContent=button.dataset.copyLabel+(copied?" ✓":"");
      button.dataset.copied=String(copied);
      button.classList.toggle("done",copied&&charDone);
      const status=copied ? (charDone?" · 복사 완료":" · 본문 복사 완료 · 개별 UC 미복사") :
        (slot?.hasCharUC&&charDone?" · 본문 미복사 · 개별 UC 복사 완료":" · 미복사");
      button.setAttribute("aria-label",button.dataset.copyLabel+status);
    }else{
      setCopyButtonDone(button,copied);
    }
  }
  const doneCount=pairs.filter(([key,text])=>isSlotCopied(key,text)).length;
  const allDone=pairs.length>0&&doneCount===pairs.length;
  setCopyButtonDone(document.getElementById("copybar-all"),allDone);
  const text=copySlotKeep==="UC"?getEffectiveMainUC():copySlots[copySlotIndex]?.text||"";
  const length=document.getElementById("copybar-len");
  length.textContent=text.length+"자"+(copySlots.length>1?" · "+doneCount+"/"+pairs.length:"");
  length.classList.toggle("done",copySlots.length>1&&allDone);
}

function flashCopyButton(btn,origText){
  if(!btn)return;
  btn.textContent="✓ 복사됨!";
  btn.classList.add("copied");
  clearTimeout(copyFlashTimers.get(btn));
  copyFlashTimers.set(btn,setTimeout(()=>{
    btn.classList.remove("copied");
    btn.textContent=origText;
    copyFlashTimers.delete(btn);
    syncAllCopyDoneUI();
  },950));
}

async function copyTracked(text,pairs,button){
  if(!text)return false;
  const sourceCut=activeSequenceCut();
  const sourceState=sourceCut?captureState():null;
  const sourceSignature=sourceCut?JSON.stringify([sourceState,exportManualEdits()]):"";
  if(!await copyString(text))return false;
  const activeCut=activeSequenceCut();
  const current=new Map(getActiveCopyPairs());
  if(activeCut===sourceCut){
    for(const [key,value] of pairs)if(current.get(key)===value)markCopied(key,value);
    syncSequenceMetaFromEdit();
  }else if(sourceCut&&sequenceState.cuts.includes(sourceCut)&&
      JSON.stringify([sourceCut.state,sourceCut.manualEdits])===sourceSignature){
    for(const [key,value] of pairs)if(sourceCut.expectedCopyKeys.includes(key))sourceCut.copiedKeys[key]=value;
    persistSequenceState();
    paintSequenceUI();
  }
  saveHistoryOnCopy(text,sourceState||undefined);
  syncAllCopyDoneUI();
  const sameTarget=button?.id==="copybar-all"||button?.dataset.copyKey===pairs[0]?.[0];
  if(button?.isConnected&&button.parentElement.id!=="copybar-slots"&&sameTarget&&
    (!current.size||pairs.every(([key,value])=>current.get(key)===value))){
    flashCopyButton(button,button.dataset.copyLabel);
  }
  return true;
}

function createPromptEditor(slotKey,baseText,copyLabel,isUC,isDot){
  const display=resolveDisplayText(slotKey,baseText);
  if(display.invalidated)manualEditInvalidated=true;
  let currentText=display.text;

  const content=document.createElement("div");
  content.className=isUC?"char-uc-text":"output-text main-output";
  const badge=document.createElement("span");
  badge.className="edit-badge hidden";
  badge.textContent="수동 수정됨";
  const actions=document.createElement("div");
  actions.className="output-head-actions";
  const edit=document.createElement("button");
  edit.type="button";
  edit.className="mini";
  edit.textContent="편집";
  edit.setAttribute("aria-expanded","false");
  const copy=document.createElement("button");
  copy.type="button";
  copy.className="copy-btn";
  copy.dataset.copyKey=slotKey;
  copy.dataset.copyLabel=copyLabel;
  copy.textContent=copyLabel;
  copy.addEventListener("click",()=>copyTracked(currentText,[[slotKey,currentText]],copy));
  actions.append(edit,copy);

  const wrap=document.createElement("div");
  wrap.className="inline-edit-wrap hidden";
  const ta=document.createElement("textarea");
  ta.className="art-paste";
  ta.rows=4;
  ta.setAttribute("aria-label",slotKey+" 프롬프트 편집");
  ta.value=currentText;
  const warn=document.createElement("div");
  warn.className="inline-edit-warn hidden";
  warn.setAttribute("aria-live","polite");
  warn.textContent="가중치 구문(::)이 닫혔는지 확인하세요.";
  const done=document.createElement("button");
  done.type="button";
  done.className="mini";
  done.textContent="완료";
  const revert=document.createElement("button");
  revert.type="button";
  revert.className="mini";
  revert.textContent="원복";
  const buttons=document.createElement("div");
  buttons.className="output-head-actions";
  buttons.append(done,revert);
  wrap.append(ta,warn,buttons);

  function paintText(){
    content.textContent=currentText;
    content.classList.toggle("warn",currentText.length>=800);
    content.classList.toggle("danger",currentText.length>=1000);
    badge.classList.toggle("hidden",currentText===baseText);
    copy.disabled=!currentText;
    warn.classList.toggle("hidden",!scanFlatGroups(currentText).some(token=>token.type==="malformed"));
  }

  function applyEdit(){
    currentText=ta.value;
    if(currentText===baseText)manualEdits.delete(slotKey);
    else manualEdits.set(slotKey,{baseText,editedText:currentText});
    paintText();
    if(slotKey!=="UC"){
      const owner=isUC?slotKey.slice(0,-3):slotKey;
      const target=copySlots.find(slot=>slot.name===owner);
      if(target)target[isUC?"charUC":"text"]=currentText;
    }
    if(slotKey==="메인")paintWeightWarn(currentText,isDot);
    pruneCopiedKeys();
    paintTokenGauge();
    paintCopybar();
    syncSequenceMetaFromEdit();
  }

  edit.addEventListener("click",()=>{
    const opened=wrap.classList.toggle("hidden")===false;
    edit.setAttribute("aria-expanded",String(opened));
    if(opened)ta.focus();
  });
  done.addEventListener("click",()=>{
    wrap.classList.add("hidden");
    edit.setAttribute("aria-expanded","false");
    edit.focus();
  });
  revert.addEventListener("click",()=>{ta.value=baseText;applyEdit();});
  ta.addEventListener("input",applyEdit);
  paintText();

  return {content,badge,actions,wrap,text:currentText};
}

function renderBlock(title,text,raw,keepSlot,opts={}){
  const slotKey=opts.slotKey;
  if(typeof slotKey==="string"&&/^남([3-9])$/.test(slotKey)){
    try{
      const mIdx=Number(slotKey.slice(1))-1;
      const curP=typeof getCurrentPoseObj==="function"?getCurrentPoseObj():null;
      const extraM=curP?.customPose&&Array.isArray(curP.maleTags)?String(curP.maleTags[mIdx]||"").trim():"";
      if(extraM){
        const rId=(Array.isArray(curP.roles)&&curP.roles[mIdx])||"observe";
        const rPose=(ROLE_TAG_MAP[rId]||ROLE_TAG_MAP.observe)?.pose||"";
        const dropSet=new Set(rPose.split(",").map(t=>t.trim().toLowerCase()).filter(Boolean));
        const stripped=dropSet.size?String(text||"").split(",").map(t=>t.trim()).filter(t=>t&&!dropSet.has(t.toLowerCase())).join(", "):text;
        text=[stripped,extraM].filter(Boolean).join(", ");
      }
    }catch(_){}
  }
  if(keepSlot&&isPulledOutFor()){
    const pose=getCurrentPoseObj();
      const type=POSE_SHOT_CONFIG[pose.id]?.insertType||"vaginal";
    const noMale=!hasMalePartner(getActiveSingle("group-count"));
    text=stripInsertionForPulledOut(text);
    if(noMale)text=filterPromptTags(text,tag=>!(/^(?:penis out|penis near pussy|penis near ass|anal gaping)$/i.test(normalizeFeatureTag(tag))));
    if(opts.slotKey==="메인"&&!getCurrentShot()?.hideHip&&getActiveSingle("group-count")!=="tentacles"){
      const after=type==="dp"?"after vaginal, after anal":type.endsWith("anal")?"after anal":"after vaginal";
      text=[text,"pull-out",after,"cumdrip, cum string, trembling"].filter(Boolean).join(", ");
    }
    text=dedupePrompt(text);
  }
  let cleanText=raw?text:dedupePrompt(text);
  if(slotKey==="메인"&&typeof window.rdApplyCodexMainOverlay==="function"){
    try{const ov=window.rdApplyCodexMainOverlay(cleanText);cleanText=raw?ov:dedupePrompt(ov);}catch(_){}
  }
  if(slotKey==="여"&&typeof window.rdApplyCodexCharOverlay==="function"){
    try{const ov=window.rdApplyCodexCharOverlay(cleanText);cleanText=raw?ov:dedupePrompt(ov);}catch(_){}
  }
  /* Suspended refine/custom chips are skipped pre-merge inside workspace-v30 codex overlays (MB411-05) so base prompt tags are never collateral-stripped. */
  const editor=createPromptEditor(slotKey,cleanText,"복사",false,opts.isDot);
  const box=document.createElement("div");
  box.className="output-box";
  const header=document.createElement("div");
  header.className="output-header";
  const heading=document.createElement("div");
  const label=document.createElement("span");
  label.className="output-title";
  label.textContent="["+title+"]";
  heading.appendChild(label);
  if(opts.coordBadge){
    const badge=document.createElement("span");
    badge.className="coord-badge";
    badge.textContent=opts.coordBadge;
    heading.appendChild(badge);
  }
  heading.appendChild(editor.badge);
  header.append(heading,editor.actions);
  box.append(header,editor.content,editor.wrap);
  let charUC="";
  if(opts.charUC){
    const ucEditor=createPromptEditor(slotKey+" UC",opts.charUC,"UC 복사",true,opts.isDot);
    const ucBox=document.createElement("div");
    ucBox.className="char-uc-box";
    const ucHead=document.createElement("div");
    ucHead.className="char-uc-head";
    const ucTitle=document.createElement("div");
    const ucLabel=document.createElement("span");
    ucLabel.textContent="개별 UC";
    ucTitle.append(ucLabel,ucEditor.badge);
    ucHead.append(ucTitle,ucEditor.actions);
    ucBox.append(ucHead,ucEditor.content,ucEditor.wrap);
    box.appendChild(ucBox);
    charUC=ucEditor.text;
  }
  document.getElementById("output-blocks").appendChild(box);
  if(Object.hasOwn(outputSnapshotBeforeGenerate,title)&&outputSnapshotBeforeGenerate[title]!==editor.text){
    box.classList.add("flash");
    box.addEventListener("animationend",()=>box.classList.remove("flash"),{once:true});
  }
  if(keepSlot!==false)copySlots.push({name:slotKey,text:editor.text,charUC,hasCharUC:Boolean(opts.charUC)});
  return editor.text;
}

function paintCopybar(){
  const slots=document.getElementById("copybar-slots");
  document.getElementById("copybar").classList.remove("hidden");
  const bar=document.getElementById("copybar-text");
  const btn=document.getElementById("copybar-btn");
  const charUcBtn=document.getElementById("copybar-char-uc");
  const allBtn=document.getElementById("copybar-all");
  const showingUc=copySlotKeep==="UC";
  const slotIndex=copySlots.findIndex(slot=>slot.name===copySlotKeep);
  copySlotIndex=Math.max(0,slotIndex);
  if(!showingUc&&slotIndex<0)copySlotKeep="메인";

  const scrollLeft=slots.scrollLeft;
  const focusedKey=slots.contains(document.activeElement)?document.activeElement.dataset.copyKey:null;
  slots.replaceChildren();
  const options=copySlots.length?copySlots.map(slot=>slot.name).concat("UC"):[];
  for(const name of options){
    const button=document.createElement("button");
    button.type="button";
    button.className="slot-btn"+(copySlotKeep===name?" on":"");
    button.dataset.copyKey=name;
    button.dataset.copyLabel=name;
    button.title="클릭 시 즉시 복사";
    const selected=name==="UC"?showingUc:name===copySlotKeep;
    button.setAttribute("aria-pressed",String(selected));
    button.addEventListener("click",()=>{
      copySlotKeep=name;
      paintCopybar();
      const text=name==="UC"?getEffectiveMainUC():copySlots[copySlotIndex]?.text;
      copyTracked(text,[[name,text]],slots.querySelector(".slot-btn.on"));
    });
    slots.appendChild(button);
    if(name===focusedKey)button.focus({preventScroll:true});
  }
  slots.scrollLeft=scrollLeft;
  const cur=copySlots[copySlotIndex];
  const key=showingUc?"UC":cur?.name||"메인";
  const text=showingUc?getEffectiveMainUC():cur?.text||"";
  const activePairs=getActiveCopyPairs();
  const copyText=text;
  bar.textContent=copyText||"선택된 항목 없음";
  const copyLabel="복사",copyKey=key;
  if(btn.dataset.copyLabel!==copyLabel||btn.dataset.copyKey!==copyKey)clearCopyFlash(btn);
  btn.dataset.copyLabel=copyLabel;
  btn.dataset.copyKey=key;
  btn.disabled=!copyText;
  btn.onclick=()=>copyTracked(text,[[key,text]],btn);

  const showCharUC=!showingUc&&Boolean(cur?.charUC);
  charUcBtn.classList.toggle("hidden",!showCharUC);
  const charUcKey=showCharUC?cur.name+" UC":"";
  if(charUcBtn.dataset.copyKey!==charUcKey)clearCopyFlash(charUcBtn);
  charUcBtn.dataset.copyKey=charUcKey;
  charUcBtn.disabled=!showCharUC;
  charUcBtn.onclick=showCharUC?()=>copyTracked(cur.charUC,[[cur.name+" UC",cur.charUC]],charUcBtn):null;
  paintManualEditNotice();
  allBtn.disabled=!activePairs.length;
  allBtn.onclick=()=>{
    const pairs=getActiveCopyPairs();
    const payload=pairs.map(([name,value])=>"["+name+"]\n"+value).join("\n\n");
    copyTracked(payload,pairs,allBtn);
  };
  syncAllCopyDoneUI();
  paintStep2Status();
}

function chipKo(groupId){
  const el=document.querySelector("#"+groupId+" .chip.active");
  if(!el)return "";
  const ko=el.querySelector(".ko");
  return ((ko?ko.textContent:el.textContent)||"").replace(/\s+/g," ").trim();
}
function assignedTouchNames(actor){
  return touchAssignments[actor].map(key=>TOUGH_ACTION_LIB[key]?.ko).filter(Boolean);
}

function formatAssignedTouchesSummary(count){
  const first=assignedTouchNames("b1").join(" · ");
  if(count==="1:1")return first||"없음";
  const second=assignedTouchNames("b2").join(" · ");
  return [first&&"남1: "+first,second&&"남2: "+second].filter(Boolean).join(" / ")||"없음";
}

function paintStep2Status(){
  const pose=[chipKo("group-pose-preset"),isPulledOutFor()?"방금 뽑음":""].filter(Boolean).join(" · ");
  const cam=[chipKo("group-shot"),getCurrentShot()?.fullTight?"풀밀착":"",currentCineFrame().spec?.ko].filter(Boolean).join(" · ");
  const countVal=getActiveSingle("group-count");
  const showTouches=Boolean(countVal&&countVal!=="solo"&&getCurrentPoseObj()&&getCurrentShot());
  const touchSummary=showTouches?"배정 접촉: "+formatAssignedTouchesSummary(countVal):"";
  const autoRollNote=showTouches&&autoRollTouch?
    " (체위 변경 시 접촉 랜덤 켜짐)":"";
  paintUiNotice("step2-touch-summary",touchSummary+autoRollNote);
  paintUiNotice("touch-summary-badge",touchSummary);
  const assignedNames=showTouches?["b1","b2"].flatMap(assignedTouchNames):[];
  const toughOn=shownChips("#group-tough .chip.active");
  let hands=0,mouthN=0;
  toughOn.forEach(function(c){const cost=getToughActionCost({val:c.getAttribute("data-val")});hands+=cost.hands;mouthN+=cost.mouth;});
  const bindN=document.querySelectorAll("#group-bind .chip.active").length;
  const reactN=shownChips("#group-helpless .chip.active").length;
  const totalReactN=reactN+shownChips("#group-extremity .chip.active, #group-female-hand .chip.active").length;
  const touchLabel=assignedNames.length?assignedNames.join(" · "):"손 "+hands+(mouthN?" · 입 "+mouthN:"");
  const body=countVal==="solo"?"구속 "+bindN:touchLabel+(bindN?" · 묶음":"");
  document.getElementById("helpless-fold-count").textContent=reactN?"세부 "+reactN+"개 활성 ▾":"세부 0개 ▾";
  const expression=readExpression();
  const react=expression.label?expression.label.split("·")[0]+" "+expression.level+"단계"+(totalReactN?" +"+totalReactN:"")
    : totalReactN?"세부 "+totalReactN+"개":chipKo("group-gaze")||"없음";
  [["pose","체위",pose],["cam","카메라",cam],["body","접촉",body],["react","반응",react]].forEach(function(row){
    const btn=document.querySelector('#step2-seg [data-pane="'+row[0]+'"]');
    if(!btn)return;
    btn.textContent="";
    const b=document.createElement("b");b.textContent=row[1];
    const s=document.createElement("small");s.textContent=row[2]||"—";
    btn.appendChild(b);btn.appendChild(s);
  });
}
const DOT_UC_DROP_LEGACY = new Set(["sprite art", "aliasing"]);
const DOT_UC_DROP_V211 = new Set(["sprite art", "aliasing", "lowres", "dithering", "halftone"]);
const OVERLAY_UC_DROP_V211 = ["2koma", "4koma", "multiple views", "border", "negative space", "blank page"];
function dedupeNegativePrompt(text,opts={},onDrop=null){
  if(!text)return "";
  const tokens=scanFlatGroups(text);
  const hasMalformed=tokens.some(t=>t.type==="malformed");
  const normKey=s=>String(s||"").trim().replace(/_/g," ").replace(/\s+/g," ").toLowerCase();
  const dropExtra=opts.dropExtraKeys instanceof Set?opts.dropExtraKeys:null;
  const dropReason=key=>{
    if(opts.dropSpriteArt&&(opts.dotDropKeys||DOT_UC_DROP_LEGACY).has(key))return "도트 모드 sprite art·aliasing 해제";
    if(opts.dropHalo&&key==="halo")return "캐릭터 헤일로 가시성 보호";
    return dropExtra?.has(key)?"피부 밸런스·시네마틱 UC 충돌 해제":"";
  };
  const keepPart=part=>{
    const reason=dropReason(normKey(part));
    if(reason)onDrop?.(part,reason);
    return !reason;
  };
  const seenPlain=new Set(),seenInGroups=new Set();
  for(const tok of tokens){
    if(tok.type==="group")tok.body.split(",").forEach(part=>{const k=normKey(part);if(k&&!dropReason(k))seenInGroups.add(k);});
  }
  const out=[];
  for(const tok of tokens){
    if(tok.type==="malformed"){out.push(tok.raw.trim());continue;}
    if(tok.type==="group"){
      if(opts.dropSpriteArt||opts.dropHalo||dropExtra?.size){
        const parts=tok.body.split(",").map(part=>part.trim()).filter(Boolean);
        const kept=parts.filter(keepPart);
        if(kept.length===parts.length)out.push(tok.raw.trim());
        else if(kept.length)out.push(tok.weight+"::"+kept.join(", ")+(/,\s*$/.test(tok.body)?", ":"")+"::");
      }else out.push(tok.raw.trim());
      continue;
    }
    for(const rawPart of tok.raw.split(",")){
      const trimmed=rawPart.trim();if(!trimmed)continue;
      const k=normKey(trimmed);
      if(!keepPart(trimmed))continue;
      if(opts.dropOverlayCensors&&(k==="2koma"||k==="4koma")){
        onDrop?.(trimmed,"오버레이·프레임 컷 허용");
        continue;
      }
      if(seenPlain.has(k)||(!hasMalformed&&seenInGroups.has(k)))continue;
      seenPlain.add(k);out.push(trimmed);
    }
  }
  return out.join(", ");
}
function hasVisibleHalo(shot=getCurrentShot()){
  const char=getCurrentChar();
  const outfit=resolveActiveOutfitObj(char);
  const custom=readCustomTags();
  const tags=[getEffectiveCharBase(char,outfit),buildEffectiveSkinTags(outfit,getActiveValues("group-cloth-state")),custom.char1,custom.main];
  const visible=stripHiddenSubjectFeatures(tags.filter(Boolean).join(", "),shot);
  return scanFlatGroups(visible).some(token=>token.type!=="malformed"&&
    (token.type==="group"?token.body:token.raw).split(",").some(tag=>{
      const norm=tag.trim().replace(/_/g," ");
      return !/^(?:artist:|style:|copyright:|source#|target#)/i.test(norm)&&/\bhalo\b/i.test(norm);
    }));
}

function negativeText(skinBal,framing,onDrop=null){
  if(!skinBal&&getActiveSingle("group-skin-balance"))skinBal=computeCurrentSkinBalance();
  const styleObj=getSelectedArtStyle();
  const isBaStyle=styleObj?.id==="ba";
  if(!poseShotABPass)paintDotToggle();
  const isDot=effectiveIsDot(styleObj);
  const baseShot=getCurrentShot();
  const cloth=getActiveValues("group-cloth-state");
  const overlays=getActiveValues("group-overlay");
  const isAfterSex=getActiveSingle("group-scene-phase")==="aftersex";
  const cine=framing===undefined?currentCineFrame({shot:baseShot,isDot,overlays}):null;
  if(framing===undefined)framing=resolveEffectiveFraming({shot:baseShot,cine,count:getActiveSingle("group-count"),isDot,isAfterSex,pose:getCurrentPoseObj(),cropOn:femaleFocusCrop,touches:touchAssignments});
  const shot=baseShot&&(framing?.effectiveShot||baseShot);
  const effectiveCine=!isBaStyle&&!framing&&!cine?currentCineFrame({shot:baseShot,isDot,overlays}):null;
  const cineSpec=framing?.cineSpec||cine?.spec||effectiveCine?.spec;
  const parts=[styleObj?String(styleObj.neg||"").trim():NEGATIVE_BA_PROMPT];
  const count=getActiveSingle("group-count");
  if(!count||count==="solo")appendFemaleClothUC(parts,cloth,isDot);
  const place=getActiveSingle("group-place");
  if(!isDot&&((count&&count!=="solo")||(!isBaStyle&&count==="solo"&&Boolean(place))))parts.push("simple background, white background");
  if(shot?.hideFace)parts.push("detailed face, looking at viewer, eyes, mouth");
  if(shot?.hideChest)parts.push("breasts, nipples, cleavage");
  if(shot?.hideHip){
    const penisVisible=isPenisVisibleInShot(getCurrentPoseObj(),shot,isAfterSex);
    if(penisVisible)parts.push("ass, buttocks");
    else if(overlays.includes("xray"))parts.push("ass, buttocks, hips, lower body, crotch");
    else parts.push("ass, buttocks, hips, lower body, crotch, penetration");
  }
  const customTags=readCustomTags();
  const positiveCustomTags=[customTags.main,customTags.char1,customTags.male].filter(Boolean).join(", ");
  if(framing?.smartTightened&&!shot?.fullTight){
    parts.push(pruneConflictingUcTokens(positiveCustomTags,["wide shot"]).join(", "));
  }
  if(shot?.fullTight){
    const positive=positiveCustomTags;
    const auto=["full body","wide shot"];
    if(!touchAssignments.b1.includes("ankle grip")&&!touchAssignments.b2.includes("ankle grip"))auto.push("feet","toes");
    parts.push(pruneConflictingUcTokens(positive,auto).join(", "));
  }
  if(isPulledOutFor(getCurrentPoseObj())&&!shot?.hideHip){
    const insertType=POSE_SHOT_CONFIG[getCurrentPoseObj()?.id]?.insertType;
    const auto=insertType==="vaginal"
      ?["vaginal penetration","penis in pussy","insertion"]
      :["anal penetration","penis in ass","insertion"];
    const patched=readDataPatch()?.pulledOutRules?.ucByInsertType?.[insertType];
    parts.push(pruneConflictingUcTokens(positiveCustomTags,patched??auto).join(", "));
  }
  if(shot?.isCrop)parts.push(shot.hideFace
    ?"portrait, face focus, headshot, looking at viewer, upper body, cowboy shot, medium shot, full body"
    :"upper body, cowboy shot, medium shot, full body");
  const frontStraddlePose=getCurrentPoseObj();
  const isCowgirlDp=!isAfterSex&&frontStraddlePose?.id==="1v2-dp-cowgirl";
  const poseOvUc=getActivePoseOverride(frontStraddlePose,isAfterSex);
  const dpOverrides=isCowgirlDp?["addMain","addGirl","addBoy1","addBoy2"]
    .flatMap(slot=>poseOvUc?.[slot]||[]).join(", "):"";
  if(isCowgirlDp)parts.push(pruneConflictingUcTokens([positiveCustomTags,dpOverrides].join(", "),["reverse cowgirl position"]).join(", "));
  if(!isAfterSex&&frontStraddlePose&&["1v1-cowgirl","1v1-sitting-lap","1v1-lotus","1v2-cowgirl-oral"].includes(frontStraddlePose.id)){
    const autoRev=(frontStraddlePose.id==="1v2-cowgirl-oral"||(frontStraddlePose.id==="1v1-lotus"&&shot?.cameraDirection==="R"))?["reverse cowgirl position"]:["reverse cowgirl position","facing away"];
    parts.push(pruneConflictingUcTokens(positiveCustomTags,autoRev).join(", "));
  }
  if(framing?.addRearWideUc)parts.push(REAR_WIDE_UC);
  const shotPosContext=[positiveCustomTags,framing?.rawAngle,framing?.baseDist].filter(Boolean).join(", ");
  const emitAngleUc=(list,positiveContext=shotPosContext)=>{
    const ctxLow=String(positiveContext||"").toLowerCase();
    const semFiltered=list.filter(tok=>{
      const low=String(tok||"").trim().toLowerCase();
      if(low==="from behind"&&/\b(?:sex from behind|from behind|behind her|doggystyle)\b/.test(ctxLow))return false;
      if(low==="from front"&&/\b(?:facing another|face to face|from front)\b/.test(ctxLow))return false;
      return true;
    });
    const pruned=pruneConflictingUcTokens(positiveContext,semFiltered);
    if(!pruned.length)return;
    const joined=pruned.join(", ");
    parts.push(!isDot&&!joined.includes("::")?"1.35::"+joined+"::":joined);
  };
  if(isCowgirlDp&&!cineSpec&&!shot?.isCrop&&!shot?.fullTight){
    const dpShotContext=[shotPosContext,dpOverrides].filter(Boolean).join(", ");
    if(framing?.baseDist==="full body")emitAngleUc(["cowboy shot","medium shot","upper body","close-up"],dpShotContext);
    else if(/^(?:cowboy shot|medium shot|medium close-up)\b/.test(framing?.baseDist||""))emitAngleUc(["full body","wide shot"],dpShotContext);
  }
  if(shot?.variationAddUc?.length)emitAngleUc(shot.variationAddUc);
  else if(!framing?.angleOverridden&&shot?.shotAddUc?.length){
    const baseUc=framing?.distOverridden?shot.shotAddUc.filter(t=>!/^(?:full body|wide shot)$/i.test(t)):shot.shotAddUc;
    if(baseUc.length)emitAngleUc(baseUc);
  }
  if(framing?.isPovShot)parts.push(POV_UC);
  else if(count&&count!=="solo"&&femaleFocusCrop&&!(shot?.isCrop&&shot?.hideFace)&&framing?.cineKey!=="full_room"){
    const pose=getCurrentPoseObj();
    const leadMouthExempt=hasMouthTouch(touchAssignments.b1)||FIXED_MALE_MOUTH_RE.test(pose?.boy1Pose||"");
    const leadTier=resolveSmartCropTier({femaleFocusCrop,count,pose,shot,cine:{spec:cineSpec},isPovShot:false,
      mouthExempt:leadMouthExempt,rearHybrid:Boolean(framing?.isRearShot&&pose?.id!=="1v1-rev-cowgirl"),maleIndex:0,roleId:"lead"});
    if(leadTier==="strong"||leadTier==="soft"||(count==="1:1"&&shot?.hideHip))parts.push("male focus");
  }
  parts.push(document.getElementById("custom-tag-uc").value.trim());
  if(skinBal?.addUc.length)parts.push(skinBal.addUc.join(", "));
  if(!isDot&&cineSpec?.addUcNonDot.length)parts.push(cineSpec.addUcNonDot.join(", "));
  if(poseOvUc?.addUc?.length)parts.push(pruneConflictingUcTokens(positiveCustomTags,poseOvUc.addUc).join(", "));
  const extraDropKeys=new Set([...(skinBal?.dropUcKeys||[]),...(cineSpec?.dropUcKeys||[]),...((poseOvUc?.removeUc||[]).map(k=>k.toLowerCase())),...((shot?.variationDropUc||[]).map(k=>k.toLowerCase()))]);
  if(!isBaStyle){
    // Effective frame only: a suspended frame must not release its exclusions.
    const cineKey=framing?.cineKey||cine?.key||effectiveCine?.key||"";
    const add=keys=>keys.forEach(key=>extraDropKeys.add(key));
    if(overlays.includes("cut-in")||overlays.includes("xray"))add(OVERLAY_UC_DROP_V211);
    if(cineKey==="split_2")add(["2koma","multiple views","border","negative space","blank page","split screen"]);
    else if(cineKey==="phone_rec"||cineKey==="cctv")add(["border","multiple views"]);
    else if(cineKey==="peeping")add(["border","negative space"]);
  }
  let rawNeg=parts.filter(Boolean).join(", ");
  if(typeof window.rdApplyCodexUcOverlay==="function"){
    try{rawNeg=window.rdApplyCodexUcOverlay(rawNeg);}catch(_){}
  }
  return dedupeNegativePrompt(rawNeg,{
    dropSpriteArt:isDot,dotDropKeys:isBaStyle?DOT_UC_DROP_LEGACY:DOT_UC_DROP_V211,
    dropOverlayCensors:isBaStyle&&(overlays.length>0||Boolean(cineSpec?.dropOverlayCensors)),
    dropHalo:hasVisibleHalo(shot),dropExtraKeys:extraDropKeys
  },onDrop);
}

function writeClipboard(text){
  const fallback=()=>{
    let ta=null;
    try{
      ta=document.createElement("textarea");
      ta.value=text;
      ta.setAttribute("readonly","");
      ta.style.position="fixed";
      ta.style.top="0";
      ta.style.left="0";
      ta.style.opacity="0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0,String(text||"").length);
      return document.execCommand("copy")===true;
    }catch(e){
      return false;
    }finally{
      if(ta&&ta.parentNode)ta.parentNode.removeChild(ta);
    }
  };
  if(navigator.clipboard&&window.isSecureContext){
    try{
      return navigator.clipboard.writeText(text).then(function(){return true;}).catch(function(){return fallback();});
    }catch(e){
      return Promise.resolve(fallback());
    }
  }
  return Promise.resolve(fallback());
}
async function copyString(text) {
  const ok = await writeClipboard(text);
  if (!ok) void rdAlert({title:"안내",body:"클립보드 복사에 실패했습니다. 브라우저의 클립보드 권한을 확인해 주세요."});
  return ok;
}

function saveHistoryOnCopy(text,state=captureState()){
  let history=[];
  try{history=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");if(!Array.isArray(history))history=[];}
  catch(error){history=[];}
  const copiedText=String(text==null?"":text);
  const latest=history[0];
  if(latest&&JSON.stringify(latest.state)===JSON.stringify(state)&&String(latest.text??"")===copiedText)return false;
  history.unshift({time:new Date().toLocaleTimeString(),state,text:copiedText});
  if(!safeSetStorage(HISTORY_KEY,JSON.stringify(history.slice(0,20))))return false;
  paintHistory();
  return true;
}
window.copyNegativeBase=function(btn){
  const text=getEffectiveMainUC();
  copyTracked(text,[["UC",text]],btn);
};

function paintHistory(){
  const list=document.getElementById("history-list");
  if(!list)return;
  let history=[];
  try{history=JSON.parse(localStorage.getItem("nai_history")||"[]");if(!Array.isArray(history))history=[];}catch(e){history=[];}
  document.getElementById("history-count").textContent=history.length+"건 ▾";
  list.textContent="";
  if(!history.length){
    const empty=document.createElement("div");
    empty.style.cssText="font-size:0.7rem;color:var(--text-muted);text-align:center";
    empty.textContent="기록이 없습니다.";
    list.appendChild(empty);return;
  }
  history.forEach((item)=>{
    const div=document.createElement("div");div.className="history-item";
    const label=document.createElement("span");
    label.textContent=String(item.text||"").slice(0,40)+(String(item.text||"").length>40?"...":"");
    const time=document.createElement("span");time.className="history-time";time.textContent=String(item.time||"");
    div.appendChild(label);div.appendChild(time);
    div.addEventListener("click",()=>{
      if(!item.state)return;
      pushUndo();
      loadStandaloneState(item.state);
    });
    list.appendChild(div);
  });
}

function captureState(){
  return {
    schemaVersion:2,artId:selectedArtId,style:selectedArtId,
    stabilizeWeights,femaleFocusCrop,chaosLocks:[...chaosLocks],
    count:getActiveSingle("group-count"),char:getActiveSingle("group-char"),
    skin:getActiveSingle("group-skin"),body:getActiveSingle("group-body"),
    commonOutfit:getActiveSingle("group-common-outfit"),maleBuild:getActiveSingle("group-male-build"),
    maleSize:getActiveSingle("group-male-size"),customTags:readCustomTags(),
    maleQuick:getActiveSingle("group-male-quick"),femaleHand:readStoredActionValues("group-female-hand")[0]||"",
    outfitAddons:getActiveValues("group-outfit-addon"),skinBalance:getActiveSingle("group-skin-balance"),
    cloth:getActiveValues("group-cloth-state"),phase:getActiveSingle("group-scene-phase"),
    pose:getActiveSingle("group-pose-preset"),shot:getActiveSingle("group-shot"),cameraPitch:typeof getCameraPitchV328==="function"?getCameraPitchV328():"",closeupScope,shotVariation,insertState,
    overlay:getActiveValues("group-overlay"),lens:getActiveSingle("group-lens"),
    cineFrame:getActiveSingle("group-cine-frame"),bgEnrich,
    tough:readStoredActionValues("group-tough"),touchAssignments:{b1:[...touchAssignments.b1],b2:[...touchAssignments.b2]},
    autoRollTouch:false,dotToggleMode,helpless:getActiveValues("group-helpless"),bind:getActiveValues("group-bind"),
    gaze:getActiveSingle("group-gaze"),extremity:readStoredActionValues("group-extremity"),t5Anchor,
    exprMode:getActiveSingle("group-expr-mode"),exprIdx:document.getElementById("rng-expr").value,
    tier:document.getElementById("rng-tier").value,fluidIdx:document.getElementById("rng-fluid").value,
    sweatIdx:document.getElementById("rng-sweat").value,motionIdx:document.getElementById("rng-motion").value,
    toneIdx:document.getElementById("rng-tone").value,
    place:getActiveSingle("group-place"),light:getActiveSingle("group-light"),fluids:getActiveValues("group-fluids"),
    activeRefineTags:window.rdMb401Codex?.getActiveRefineTagIds?.()||[],
    activeCustom:window.rdMb401Codex?.getActiveCustomIds?.()||[],
    castSlots:window.rdMb401Codex?.exportCastSlots?.()||null,
    tabTags:window.rdMb401Codex?.exportTabTags?.()||null
  };
}
const PRESETS_KEY="nai_v5_gem_presets_v310";
const HISTORY_KEY="nai_history";
function notifyStorageError(error){
  const quota=error&&(error.name==="QuotaExceededError"||error.name==="NS_ERROR_DOM_QUOTA_REACHED"||error.code===22||error.code===1014);
  window.rdHaptic?.("warn");void rdAlert({title:"저장 오류",body:quota?"브라우저 저장 공간이 부족합니다. 기존 기록을 정리한 후 다시 시도해 주세요.":
    "저장소에 기록하지 못했습니다. 브라우저 저장 권한과 사용 가능한 공간을 확인해 주세요."});
}
function safeSetStorage(key,rawString,opts={}){
  try{localStorage.setItem(key,String(rawString));return true;}
  catch(error){if(!opts.silent)notifyStorageError(error);return false;}
}
function safeRemoveStorage(key,opts={}){
  try{localStorage.removeItem(key);return true;}
  catch(error){if(!opts.silent)notifyStorageError(error);return false;}
}
function captureUndoSnapshot(storageKey=null,viewOnly=false){
  if(ignoreUndo)return null;
  let storage=null;
  if(Array.isArray(storageKey)){
    const entries=[];
    try{for(const k of storageKey){if(k)entries.push([k,localStorage.getItem(k)]);}}catch(error){notifyStorageError(error);return null;}
    if(entries.length)storage={multi:true,entries};
  }else if(storageKey){try{storage=[storageKey,localStorage.getItem(storageKey)];}catch(error){notifyStorageError(error);return null;}}
  return {state:JSON.parse(JSON.stringify(captureState())),storage,
    view:{poseQuery:document.getElementById("pose-search").value,
      poseFavOnly,copySlotKeep,seqIntroMode,
      showPoseVariations,testCopyMode,selectedPreset,presetName:document.getElementById("preset-name")?.value||"",
      artistMixerSlots:artistMixerSlots.map(slot=>({...slot})),artistMixerLastPool,artistMixerQuickCursor},
    sequence:cloneSequenceState(),projectId:typeof window.rdProjectId==="function"?window.rdProjectId():"",manualEdits:typeof exportManualEdits==="function"?exportManualEdits():null,copiedKeys:typeof exportCopiedKeys==="function"?exportCopiedKeys():null,viewOnly};
}
function pushUndoSnapshot(snap){
  if(!snap||ignoreUndo)return;
  clearTrayUndoNotice();
  undoStack.push(snap);
  window.rdV28UndoChanged?.();
  if(undoStack.length>15)undoStack.shift();
  paintUndoButton();
}
function writeStorageWithUndo(key,value,{remove=false,viewOnly=false}={}){
  const snap=captureUndoSnapshot(key,viewOnly);
  if(!snap&&!ignoreUndo)return false;
  const raw=remove?null:(typeof value==="string"?value:JSON.stringify(value));
  const ok=remove?safeRemoveStorage(key):safeSetStorage(key,raw);
  if(ok)pushUndoSnapshot(snap);
  return ok;
}
let undoStack=[];
let ignoreUndo=false,selectedPreset=0;
window.withUndoSuppressed=function(fn){
  const prev=ignoreUndo;
  ignoreUndo=true;
  try{return fn();}finally{ignoreUndo=prev;}
};
function paintUndoButton(root=document,length=undoStack.length){
  const button=root.querySelector("#btn-undo");
  button.disabled=length===0;
  button.textContent="↩ 되돌리기"+(length?" ("+length+")":"");
}

function pushUndo(storageKey=null,viewOnly=false){
  pushUndoSnapshot(captureUndoSnapshot(storageKey,viewOnly));
}
function readPresets(){
  let arr=[];
  try{arr=JSON.parse(localStorage.getItem("nai_v5_gem_presets_v310")||"[]");}catch(e){arr=[];}
  if(!Array.isArray(arr)||!arr.length){
    const old=localStorage.getItem("nai_v5_gem_preset_v31");
    if(old){try{arr=[{name:"이전",state:JSON.parse(old)}];}catch(e){arr=[];}}
  }
  if(!arr.length)arr=[null];
  return arr;
}
function paintPresetButtons(){
  const arr=readPresets();
  const box=document.getElementById("preset-slots");
  if(!box)return;
  if(selectedPreset>=arr.length)selectedPreset=arr.length-1;
  box.replaceChildren();
  arr.forEach(function(item,i){
    const btn=document.createElement("button");
    btn.type="button";
    btn.className="slot-btn"+(i===selectedPreset?" on":"");
    btn.textContent=item&&item.name?item.name:String(i+1);
    btn.addEventListener("click",function(){loadNamed(i);});
    box.appendChild(btn);
  });
}
window.addPresetSlot=function(){
  const arr=readPresets(),nextArr=[...arr,null];
  if(!writeStorageWithUndo(PRESETS_KEY,nextArr,{viewOnly:true}))return;
  selectedPreset=nextArr.length-1;
  const name=document.getElementById("preset-name");if(name)name.value="";
  paintPresetButtons();
};
window.deletePresetSlot=async function(){
  const arr=readPresets();if(arr.length<=1)return;
  const label=arr[selectedPreset]?.name||("슬롯 "+(selectedPreset+1));
  if(!await rdConfirm({title:"삭제 확인",body:"'"+label+"' 프리셋 슬롯을 삭제할까요?",confirmText:"삭제",danger:true}))return;
  const nextArr=arr.slice();nextArr.splice(selectedPreset,1);
  if(!writeStorageWithUndo(PRESETS_KEY,nextArr,{viewOnly:false}))return;
  selectedPreset=Math.min(selectedPreset,nextArr.length-1);
  paintPresetButtons();
  const item=nextArr[selectedPreset],name=document.getElementById("preset-name");
  if(name)name.value=item?.name||"";
  if(item?.state)loadStandaloneState(item.state);
};
window.saveNamed=async function(){
  const arr=readPresets();
  const typed=(document.getElementById("preset-name").value||"").trim();
  const cur=arr[selectedPreset];
  const name=typed||(cur?.name||("장면 "+(selectedPreset+1)));
  if(cur?.state){
    const question=cur.name===name?"'"+name+"' 프리셋을 현재 설정으로 덮어쓸까요?":
      "현재 슬롯의 '"+cur.name+"' 프리셋을 '"+name+"'(으)로 덮어쓸까요?";
    if(!await rdConfirm({title:"변경 확인",body:question,confirmText:"확인",danger:false}))return;
  }else{
    const dupIdx=arr.findIndex((item,i)=>i!==selectedPreset&&item?.name===name);
    if(dupIdx>=0&&!await rdConfirm({title:"변경 확인",body:"'"+name+"' 이름의 프리셋이 이미 "+(dupIdx+1)+"번 슬롯에 있어요. 이 슬롯에도 같은 이름으로 저장할까요?",confirmText:"확인",danger:false}))return;
  }
  const nextArr=arr.slice();nextArr[selectedPreset]={name,state:captureState()};
  if(!writeStorageWithUndo(PRESETS_KEY,nextArr,{viewOnly:true}))return;
  paintPresetButtons();
};
window.loadNamed=function(i){
  const undoBefore=undoStack[undoStack.length-1];
  const item=readPresets()[i];
  if(item?.state)pushUndo();
  selectedPreset=i;
  paintPresetButtons();
  if(!item||!item.state)return;
  document.getElementById("preset-name").value=item.name||"";
  loadStandaloneState(item.state);
  window.rdV28OfferUndo?.("프리셋을 불러왔어요",undoBefore);
};

function loadStandaloneState(state){
  deactivateSequenceForLoad();
  applyState(state);
  paintSequenceUI();
}

let undoBusy=false;
window.undoLast=async function(){
  if(undoBusy)return;
  clearTrayUndoNotice();
  if(!undoStack.length)return;
  undoBusy=true;
  try{
  const snap=undoStack[undoStack.length-1];
  const {state,storage,view,sequence,viewOnly}=snap;
  if(snap.artistThumb){if(rd210ThumbWriting)return;try{await rd210WritePhoto(snap.artistThumb.key,snap.artistThumb.blob,false);}catch(e){window.rdToast?.(e.message,"warn");return;}const index=undoStack.indexOf(snap);if(index>=0)undoStack.splice(index,1);window.rdV28UndoChanged?.();paintUndoButton();return;}
  const restoredKeys=[];
  if(storage){
    const pairs=(storage&&!Array.isArray(storage)&&storage.multi&&Array.isArray(storage.entries))?storage.entries:[storage];
    const prevVals=pairs.map(([k])=>{try{return [k,localStorage.getItem(k)];}catch(_){return [k,null];}});
    let okCount=0;
    for(const [key,value] of pairs){
      const restored=value===null?safeRemoveStorage(key):safeSetStorage(key,value);
      if(!restored){
        for(let i=okCount-1;i>=0;i--){
          const [rk,rv]=prevVals[i];
          if(rv===null)safeRemoveStorage(rk,{silent:true});else safeSetStorage(rk,rv,{silent:true});
        }
        return;
      }
      okCount++;
      restoredKeys.push(key);
    }
    if(restoredKeys.includes("mb_refine_overrides_v1"))window.rdMb401Codex?.applyAllRefineOverrides();
    if(restoredKeys.some(k=>k==="mb_custom_chips_v1"||k==="mb_shot_overrides_v1"||k==="mb_refine_tag_overrides_v1"||k===PROMPT_OVERRIDES_KEY))window.rdMb401Codex?.syncCustomChipsAfterUndo?.();
  }
  undoStack.pop();
  window.rdV28UndoChanged?.();
  if(view){
    document.getElementById("pose-search").value=view.poseQuery||"";
    poseFavOnly=Boolean(view.poseFavOnly);
    copySlotKeep=view.copySlotKeep||"메인";
    paintSequenceIntroMode(view.seqIntroMode);
    showPoseVariations=Boolean(view.showPoseVariations);
    testCopyMode=false;
    if(view.artistMixerLastPool)artistMixerLastPool=view.artistMixerLastPool;
    if(Number.isInteger(view.artistMixerQuickCursor))artistMixerQuickCursor=view.artistMixerQuickCursor;
    if(Array.isArray(view.artistMixerSlots)&&view.artistMixerSlots.length===4){
      artistMixerSlots=view.artistMixerSlots.map(slot=>({...slot}));
      refreshArtistMixerOptions();
    }
    if(Number.isInteger(view.selectedPreset))selectedPreset=view.selectedPreset;
    const name=document.getElementById("preset-name");
    if(name&&typeof view.presetName==="string")name.value=view.presetName;
    applyCharFilter();
    applyPoseFilter();
  }
  if(!viewOnly){
    if(sequence){sequenceState=cloneSequenceState(sequence);sequenceJump="";}
    const cut=activeSequenceCut();
    applyState(state,cut?{manualEdits:cut.manualEdits,copiedKeys:cut.copiedKeys,fromSequenceSwitch:true}:{manualEdits:snap.manualEdits,copiedKeys:snap.copiedKeys});
    if(sequence)persistSequenceState();
    if(typeof snap.projectId==="string")window.rdSetProjectId?.(snap.projectId);
    paintSequenceUI();
    syncFavButtons();
    window.rdSyncCanvasDock?.();
    window.rdRefreshCanvasQuickSheet?.();
  }
  if(restoredKeys.includes(ARTIST_VAULT_KEY)){paintArtistVault();refreshArtistMixerOptions();}
  if(restoredKeys.includes(CHAR_CUSTOM_KEY)||restoredKeys.includes(FAVORITES_KEY)){
    paintCharacters(getActiveSingle("group-char"));
    syncCharEditorFromSelection();
  }
  if(restoredKeys.includes(FAVORITES_KEY))updateOptionsByCount();
  if(restoredKeys.includes(ART_STYLES_KEY)){paintArtStyles();syncArtEditorFromSelection();paintArtResult();}
  if(restoredKeys.includes(PRESETS_KEY))paintPresetButtons();
  if(restoredKeys.includes(HISTORY_KEY))paintHistory();
  if(restoredKeys.includes(MIX_RECIPES_KEY))rd210PaintRecipes();
  if(restoredKeys.includes(PROJECT_KEY))window.rdOnProjectsRestored?.();
  if(viewOnly){paintAutoRollToggle();paintCopybar();}
  paintUndoButton();
  }finally{undoBusy=false;}
};

const LEGACY_TOUCH_MAP = {
  "wrist grab":"torso grab", "pinned":"torso grab", "hand on another's shoulder":"torso grab",
  "grabbing another's chin":"back of head support", "leg grab":"thigh grab", "spread ass":"grabbing another's ass",
  "grabbing another's breast":"breast squeezing", "groping":"breast squeezing",
  "hand in another's hair":"back of head support", "hand on another's head":"back of head support",
  "hand on another's neck":"mouth covering", "grabbing another's face":"mouth covering", "covering another's mouth":"mouth covering",
  "fellatio":null, "deepthroat":null, "irrumatio":null, "cunnilingus":null, "sheet grab":null
};
function migrateLegacyState(s, pose, count) {
  const close = s.closeup || "";
  const angle = s.angle === "low angle" ? "from below" : s.angle === "dutch angle" ? "" : s.angle || "";
  const shots = pose ? getShotsForPose(pose,count).filter(shot=>!shot.cameraCard) : [];
  let best = "", high = -1;
  for (const shot of shots) {
    let score = 0;
    if (shot.isCrop && ["face","breast","crotch","ass","thigh"].includes(close) && shot.distTag.includes(close + " focus")) score += 100;
    if (!shot.isCrop && ["","none","cut-in","xray"].includes(close)) score += 30;
    if (angle === "pov" && /\bpov\b/i.test(shot.angleTag)) score += 40;
    if (["from side","from behind","from above","from below"].includes(angle) && shot.angleTag.includes(angle)) score += 40;
    if (["from front","eye-level",""].includes(angle) && (!shot.angleTag || shot.angleTag.includes("from front"))) score += 40;
    if (!shot.isCrop && s.distance && shot.distTag.includes(s.distance)) score += 20;
    if (score > high) { best = shot.shotId; high = score; }
  }
  const tough = (s.tough || []).map(resolveSavedTag).map(k => Object.hasOwn(LEGACY_TOUCH_MAP,k) ? LEGACY_TOUCH_MAP[k] : k)
    .filter(k => k && Object.hasOwn(TOUGH_ACTION_LIB,k));
  return {...s, schemaVersion:2, shot:best, overlay:["cut-in","xray"].includes(close) ? [close] : [],
    lens:s.angle === "dutch angle" ? "dutch angle" : s.lens || "", tough:[...new Set(tough)],
    autoRollTouch:false, touchAssignments:{b1:[],b2:[]} };
}

function applyState(inputState,opts={}){

  const clothFold=document.getElementById("cloth-detail-fold");
  if(clothFold)clothFold.open=false;
  clearTrayUndoNotice();
  lastAutoDroppedAddons.clear();
  resetManualEdits();
  if(opts.manualEdits){
    for(const [key,edit] of Object.entries(opts.manualEdits))manualEdits.set(key,structuredClone(edit));
  }
  if(opts.copiedKeys){
    copiedTextByKey.clear();
    for(const [key,text] of Object.entries(opts.copiedKeys))copiedTextByKey.set(key,text);
  }
  const s = {...inputState};
  const previousIgnore = ignoreUndo, previousRestore = isRestoringState;
  ignoreUndo = true;
  isRestoringState = true;
  try{
    if(typeof setCameraPitchV328==="function"){
      setCameraPitchV328(typeof s.cameraPitch==="string"?s.cameraPitch:"");
      window.rdSyncPitchBars?.();
    }
    const setChip=(containerId,val)=>{
      if (typeof val !== "string") return;
      const value = resolveSavedTag(val);
      document.querySelectorAll("#"+containerId+" .chip").forEach(chip => {
        chip.classList.toggle("active",!!value && chip.dataset.val === value);
      });
    };
    const setChipsMulti=(containerId,arr)=>{
      const container=document.getElementById(containerId);if(!container||!arr)return;
      const mapped=arr.map(resolveSavedTag).filter(Boolean);
      container.querySelectorAll('.chip').forEach(c=>{if(mapped.indexOf(c.getAttribute('data-val'))!==-1)c.classList.add('active');else c.classList.remove('active');});
    };
    const styles=readArtStyles();
    const idSet=new Set(styles.map(item=>item.id));
    let resolved="";
    if(Object.hasOwn(s,"artId") && s.artId===""){
      resolved="";
    }else if(typeof s.artId==="string"&&idSet.has(s.artId)){
      resolved=s.artId;
    }else if([s.artId,s.style].some(id=>typeof id==="string"&&REMOVED_STYLE_IDS.includes(id))&&idSet.has("ba")){
      resolved="ba";
    }else if(typeof s.style==="string"&&idSet.has(s.style)){
      resolved=s.style;
    }else if(Number.isInteger(s.artIndex)&&s.artIndex>=0){
      const legacyId=LEGACY_INDEX_IDS[s.artIndex];
      if(legacyId&&idSet.has(legacyId))resolved=legacyId;
      else if(idSet.has("custom_mig_"+s.artIndex))resolved="custom_mig_"+s.artIndex;
      else if(styles[s.artIndex])resolved=styles[s.artIndex].id;
    }
    dotToggleMode=s.dotToggleMode===true;
    t5Anchor=s.t5Anchor===true;
    bgEnrich=typeof s.bgEnrich==="boolean"?s.bgEnrich:true;
    paintT5Anchor();
    paintBgEnrich();
    chaosLocks.clear();
    if(Array.isArray(s.chaosLocks)){
      for(const key of s.chaosLocks)if(LOCK_KEYS.includes(key))chaosLocks.add(key);
    }
    paintChaosLocks();
    paintChaosNotice();
    stabilizeWeights=Boolean(s.stabilizeWeights);
    if(Object.hasOwn(s,"femaleFocusCrop"))femaleFocusCrop=Boolean(s.femaleFocusCrop);
    selectedArtId=resolved;
    paintStabilizeWeights();
    artEditorNewMode=false;
    paintArtStyles();syncArtEditorFromSelection();paintArtResult();paintDotToggle();
    const phase=s.phase==="active"||s.phase==="aftersex"?s.phase:
      s.count&&s.pose&&!s.phase?(Object.hasOwn(ACTIVE_FROM_AFTER_MAP,s.pose)?"aftersex":"active"):"";
    setChip("group-scene-phase",phase);
    if(Object.hasOwn(s,"count"))setChip("group-count",s.count);
    const poseId=typeof s.pose==="string"?resolveSavedTag(s.pose):"";
    updateOptionsByCount(poseId,"");
    if(s.char==="soldier0_anby"){s.char="anby";if(!s.skin||s.skin==="default")s.skin="silver";}
    const charMissing=Boolean(s.char&&!Object.hasOwn(getEffectiveCharacters(),s.char));
    if(Object.hasOwn(s,"char"))setChip("group-char",charMissing?"":s.char);
    paintCharacters(getActiveSingle("group-char"),{onlyOpenSelected:true});
    setChip("group-common-outfit",typeof s.commonOutfit==="string"?s.commonOutfit:"");
    setChip("group-male-build",typeof s.maleBuild==="string"?s.maleBuild:"");
    setChip("group-male-size",typeof s.maleSize==="string"?s.maleSize:"");
    setChip("group-skin-balance",typeof s.skinBalance==="string"?s.skinBalance:"");
    const quick=typeof s.maleQuick==="string"&&Object.hasOwn(MALE_QUICK_PRESETS,s.maleQuick)?MALE_QUICK_PRESETS[s.maleQuick]:null;
    setChip("group-male-quick",quick&&quick.syncBuild===s.maleBuild?s.maleQuick:"");
    setChip("group-female-hand",typeof s.femaleHand==="string"&&Object.hasOwn(FEMALE_HAND_MAP,s.femaleHand)?s.femaleHand:"");
    for(const [key,id] of Object.entries(CUSTOM_TAG_IDS)){
      document.getElementById(id).value=typeof s.customTags?.[key]==="string"?s.customTags[key]:"";
    }
    renderSkinOptions();
    if(!getActiveSingle("group-common-outfit")&&Object.hasOwn(s,"skin"))setChip("group-skin",s.skin);
    renderClothOptions();
    if(charMissing||Object.hasOwn(s,"body"))setChip("group-body",charMissing?"":s.body);
    charEditorNewMode=false;
    syncCharEditorFromSelection();
    if(s.cloth)setChipsMulti('group-cloth-state',s.cloth);
    document.getElementById("rng-tier").value=s.tier!==undefined?String(s.tier):"5";
    const fluidStage=typeof s.fluidIdx==="string"||typeof s.fluidIdx==="number" ? String(s.fluidIdx).trim() : "";
    const legacyFluidZero=fluidStage!==""&&Number(fluidStage)===0;
    document.getElementById("rng-fluid").value=(fluidStage!==""&&FLUID_STAGE_SPEC[Number(fluidStage)])?String(Number(fluidStage)):"0";
    const exprLevel=Number(s.exprIdx);
    const validExpr=Number.isInteger(exprLevel)&&exprLevel>0&&exprLevel<=5;
    document.getElementById("rng-expr").value=validExpr?String(exprLevel):"0";
    setChip("group-expr-mode",validExpr?(Object.hasOwn(EXPR_PRESET_MAP,s.exprMode)?s.exprMode:"pleasure"):"");
    document.getElementById("rng-sweat").value=s.sweatIdx!==undefined?String(s.sweatIdx):"0";
    document.getElementById("rng-motion").value=s.motionIdx!==undefined?String(s.motionIdx):"2";
    document.getElementById("rng-tone").value = s.toneIdx !== undefined ? String(s.toneIdx) : "2";
    updateSliderLabels();
    const pose = getCurrentPoseObj(), count = getActiveSingle("group-count");
    const state = (!s.schemaVersion || s.schemaVersion < 2) && !s.shot ? {...migrateLegacyState(s,pose,count),shot:""} : s;
    renderShots(Object.hasOwn(state,"shot")?state.shot:"", {skipSimilarFallback:true});
    const rawRestoredShot=getRawCurrentShot();
    shotVariation=typeof state.shotVariation==="string"&&isValidShotVariation(pose,rawRestoredShot,state.shotVariation)?state.shotVariation:"";
    closeupScope=!shotVariation&&["tight","full_tight"].includes(state.closeupScope)&&
      isLowerCropShot(rawRestoredShot)?state.closeupScope:"tight";
    insertState=["inserted","pulled_out"].includes(state.insertState)&&
      isInsertStateEligible(pose,phase)?state.insertState:"inserted";
    paintV360Controls();
    setChip("group-lens",typeof state.lens==="string"&&!HIDDEN_LENSES.has(state.lens)?state.lens:"");
    setChip("group-cine-frame",typeof s.cineFrame==="string"&&Object.hasOwn(CINE_FRAME_PRESETS,s.cineFrame)?s.cineFrame:"");
    setChipsMulti("group-overlay",state.overlay || []);
    setAutoRoll(false);
    setChip("group-place",typeof state.place==="string"?state.place:"");
    updateClothVisibility();
    const packed = allocateCurrent(state.tough || [],state.touchAssignments || {b1:[],b2:[]});
    commitTouches(packed.assign,state.tough||[]);
    const helpless=Array.isArray(s.helpless)?s.helpless:[];
    const migratedGaze=!s.gaze&&helpless.includes("looking away")?"looking away":"";
    setChip("group-gaze",GAZE_CHIPS.some(([tag])=>tag===s.gaze)?s.gaze:migratedGaze);
    setChipsMulti("group-extremity",Array.isArray(s.extremity)?s.extremity:[]);
    const retainedHelpless=helpless.filter(tag=>tag!=="looking away");
    setChipsMulti("group-helpless",retainedHelpless);
    if(Array.isArray(s.activeRefineTags)||Array.isArray(s.activeCustom))window.rdMb401Codex?.restoreActiveSets?.(s.activeRefineTags,s.activeCustom);
    if(Array.isArray(s.castSlots))window.rdMb401Codex?.restoreCastSlots?.(s.castSlots);
    if(s.tabTags&&typeof s.tabTags==="object")window.rdMb401Codex?.restoreTabTags?.(s.tabTags);
    document.getElementById("helpless-fold").open=Boolean(retainedHelpless.length);
    setChipsMulti("group-bind",Array.isArray(s.bind)?s.bind:[]);
    setChip("group-light",typeof s.light==="string"?s.light:"");
    const shot=getCurrentShot();
    const after=getActiveSingle("group-scene-phase")==="aftersex";
    const custom=filterCustomTagSlot(readCustomTags().char1,shot,{penisVisible:isPenisVisibleInShot(pose,shot,after)}).text;
    const addons=getFemaleReactionContext(pose,shot,after,custom,s.outfitAddons??[]).addonRes;
    setChipsMulti("group-outfit-addon",addons.keptIds);
    setChipsMulti("group-fluids",!legacyFluidZero&&Array.isArray(s.fluids)?s.fluids:[]);
    syncFavButtons();
    updateAllDynamicFilters();
    generate();
    if(opts.fromSequenceSwitch)syncActiveCutMeta();
  }catch(err){void rdAlert({title:"안내",body:"세팅을 불러오는 중 오류가 발생했습니다: "+err});}
  finally{ignoreUndo=previousIgnore;isRestoringState=previousRestore;}
}

const EXPR_STAGE_LABELS=[
  "꺼짐","1.0","1.0","1.25","1.25","1.5"
];
const EXPR_PRESET_MAP={
  pleasure:{label:"쾌락·함락",stages:{
    1:["blush","parted lips"],
    2:["blush","nose blush","half-closed eyes","open mouth","heavy breathing"],
    3:["blush","half-closed eyes","open mouth","saliva","trembling","messy hair"],
    4:["torogao","heart-shaped pupils","open mouth","tongue out","drooling","trembling","messy hair"],
    5:["ahegao","rolling eyes","open mouth","tongue out","drooling","trembling","twitching","female orgasm","messy hair"]
  }},
  resist:{label:"당황·저항",stages:{
    1:["embarrassed","blush","looking away"],
    2:["embarrassed","blush","closed eyes","biting own lip"],
    3:["embarrassed","crying","clenched teeth","looking away","trembling"],
    4:["crying","streaming tears","half-closed eyes","wavy mouth","trembling","messy hair"],
    5:["crying","streaming tears","fucked silly","rolling eyes","open mouth","drooling","trembling","twitching","female orgasm","messy hair"]
  }},
  tease:{label:"여유·도발",stages:{
    1:["light smile","blush","looking at viewer"],
    2:["seductive smile","blush","half-closed eyes","looking at viewer"],
    3:["seductive smile","half-closed eyes","open mouth","tongue out","looking at viewer"],
    4:["seductive smile","heart-shaped pupils","blush","open mouth","tongue out","saliva","looking at viewer"],
    5:["ahegao","heart-shaped pupils","open mouth","tongue out","drooling","trembling","twitching","female orgasm","looking at viewer","messy hair"]
  }}
};
const CLOSED_MOUTH_CONFLICTS=['clenched teeth','biting own lip','parted lips','light smile','seductive smile','wavy mouth','covering own mouth'];
const FEMALE_ACTIVE_HANDS = [
  {id:"lift_breasts",ko:"가슴 들어올리기",tag:"lifting own breasts",usesHands:2,usesMouth:false,requiresPartner:false,requiresUpperCloth:false,requiresLowerBare:false,blockHide:["chest"]},
  {id:"bite_clothes",ko:"옷자락 물기",tag:"biting clothes",usesHands:1,usesMouth:true,requiresPartner:false,requiresUpperCloth:true,requiresLowerBare:false,blockHide:["face"]},
  {id:"double_peace",ko:"더블 브이",tag:"double peace",usesHands:2,usesMouth:false,requiresPartner:false,requiresUpperCloth:false,requiresLowerBare:false,blockHide:["upperCrop"]},
  {id:"arms_around_neck",ko:"목 감싸 안기",tag:"arms around neck",usesHands:2,usesMouth:false,requiresPartner:true,requiresUpperCloth:false,requiresLowerBare:false,blockHide:["upperCrop","away","footjob","oral","cunni","faceCrop"]},
  {id:"hands_on_chest",ko:"상대 가슴에 손",tag:"hands on another's chest",usesHands:2,usesMouth:false,requiresPartner:true,requiresUpperCloth:false,requiresLowerBare:false,blockHide:["upperCrop","away","footjob","oral","cunni","faceCrop"]},
  {id:"spread_pussy",ko:"직접 벌리기",tag:"spread pussy, spreading own pussy",usesHands:2,usesMouth:false,requiresPartner:false,requiresUpperCloth:false,requiresLowerBare:true,blockHide:["hip","away","multiInsert"]},
  {id:"cover_breasts",ko:"가슴 가리기",tag:"covering breasts",usesHands:2,usesMouth:false,requiresPartner:false,requiresUpperCloth:false,requiresLowerBare:false,blockHide:["chest"]},
  {id:"finger_to_mouth",ko:"입술에 손가락",tag:"finger to mouth",usesHands:1,usesMouth:true,requiresPartner:false,requiresUpperCloth:false,requiresLowerBare:false,blockHide:["face"]}
];
const FEMALE_HAND_MAP = Object.fromEntries(FEMALE_ACTIVE_HANDS.map(hand => [hand.id, hand]));
const FEMALE_HAND_PEERS = ["clenched hands","sheet grab","covering own mouth"];
const FEMALE_HANDS_BUSY_POSE_RE = /\b(?:all fours|arms behind back|arms behind head|arms around neck|grabbing own legs|holding dildo|holding sex toy|sex toy pull|hand on own pussy|paizuri|handjob|double handjob|prone bone|hands on glass|hands on mirror|hands pinning wrists|arms pinned|pinned|wrist grab|arm grab)\b/i;
const FEMALE_HANDS_BUSY_ID_RE = /(?:paizuri|handjob|double-oral|1v5-full-service|1v5-human-restraint|1v1-mirror-standing|1v1-glass-press|1v1-rev-missionary|1v1-full-nelson|1v1-lotus|1v1-prone|solo-masturbation|solo-dildo|solo-wand|solo-beads|solo-leg-lift|solo-kneel-present)/i;
const FEMALE_HAND_RESTRAINT_RE = /\b(?:bound wrists|bound arms|shibari|handcuffs)\b/i;
const FEMALE_FACING_AWAY_RE = /\b(?:reverse cowgirl|from behind|sex from behind|behind another|on stomach|prone|spooning)\b/i;

function evaluateFemaleHandRules({shot,pose,count,isAfterSex,outfit,cloth=[],activeTouches=[],bindTags=[]}) {
  const id=pose?.id||"";
  const girlPose=[pose?.girlPose,shot?.posePatch].filter(Boolean).join(", ");
  const rolePoses=(pose?.roles||[]).map(role=>ROLE_TAG_MAP[role]?.pose).filter(Boolean);
  const poseSource=[girlPose,pose?.mainDesc,pose?.boy1Pose,pose?.boy2Pose,...rolePoses].filter(Boolean).join(", ");
  const restrained=FEMALE_HAND_RESTRAINT_RE.test(bindTags.join(", "));
  const busy=FEMALE_HANDS_BUSY_ID_RE.test(id)||FEMALE_HANDS_BUSY_POSE_RE.test(girlPose)||/\bwrist grab\b/i.test(rolePoses.join(", "));
  const oralActive=Boolean(pose?.hasOral&&!isAfterSex);
  const ballGag=bindTags.includes("ball gag");
  const mouthContact=activeTouches.some(tag=>tag==="kissing"||tag==="mouth covering");
  const shotBlocks={
    chest:shot?.hideChest?"가슴 비가시 샷":"",
    hip:shot?.hideHip?"하체 비가시 샷":"",
    face:shot?.hideFace?"얼굴 비가시 샷":"",
    upperCrop:shot?.hideFace&&shot.hideChest?"하체 전용 크롭":"",
    away:FEMALE_FACING_AWAY_RE.test(poseSource)||/\bfrom behind\b/i.test(shot?.angleTag||"")?"등 뒤·엎드림 체위":"",
    footjob:/footjob/i.test(id)?"원거리 풋잡 구도":"",
    oral:oralActive||/(?:fellatio|irrumatio|after-oral)/i.test(id)?"구강 체위(팔 도달 제한)":"",
    cunni:/cunnilingus/i.test(id)?"커닐링구스(팔 도달 제한)":"",
    faceCrop:shot?.isCrop&&shot.distTag===CROP.FACE?"얼굴 초근접(줌아웃 방지)":"",
    multiInsert:["1:2","1:3","1:4","1:5"].includes(count)&&Boolean(POSE_SHOT_CONFIG[id]?.insertType)&&!isAfterSex?"다인원 삽입 중":""
  };
  const allowed=new Set(),reasons=new Set();
  for(const hand of FEMALE_ACTIVE_HANDS){
    const blocked=hand.blockHide.map(key=>shotBlocks[key]).filter(Boolean);
    if(hand.usesHands&&restrained)blocked.push("손 구속 상태");
    if(hand.usesHands&&busy)blocked.push("양손 점유 체위");
    if(hand.usesMouth&&(oralActive||ballGag||mouthContact))blocked.push(ballGag?"볼개그":oralActive?"구강 진행":"입 접촉");
    if(hand.requiresPartner&&(!count||count==="solo"))blocked.push("단독");
    if(hand.requiresUpperCloth&&(!outfit||cloth.includes("nude")||cloth.includes("topless")))blocked.push("상의 착의 필요");
    if(hand.requiresLowerBare&&outfit&&!isZoneBare("hip",cloth))blocked.push("하의 착의 상태");
    if(!blocked.length)allowed.add(hand.id);
    for(const reason of blocked)reasons.add(reason);
  }
  return {allowed,reasons:[...reasons]};
}

const MALE_QUICK_PRESETS = {
  default_muscular:{"ko":"인간","isDefault":true,"syncBuild":"muscular","baseTags":[],"charTags":["muscular male","broad shoulders","toned"],"cropTags":["muscular","toned"],"maleUc":["fat","chubby","scrawny"]},
  goblin:{"ko":"고블린","isDefault":false,"syncBuild":"slim","baseTags":["goblin","monster"],"charTags":["goblin","green skin","short male","pointy ears"],"cropTags":["goblin","green skin"],"maleUc":["tall male","handsome"]},
  giant_diff:{ko:"압도적 체격차",syncBuild:"bara",baseTags:["size difference","height difference"],charTags:["tall male","muscular male","broad shoulders","large pectorals"],cropTags:["muscular male","thick thighs"],maleUc:["slender","skinny","petite"]},
  tall_muscular:{ko:"장신 근육",syncBuild:"muscular",baseTags:["size difference"],charTags:["tall male","muscular male","broad shoulders"],cropTags:["muscular male"],maleUc:["slender","skinny","scrawny"]},
  tall_athletic:{ko:"장신 탄탄",syncBuild:"average",baseTags:["size difference"],charTags:["tall male","toned male","broad shoulders"],cropTags:["toned male"],maleUc:["fat","chubby","bara"]},
  tall_slender:{ko:"장신 슬림",syncBuild:"slim",baseTags:["size difference"],charTags:["tall male","slender male"],cropTags:["slender male"],maleUc:["muscular","bara","fat","chubby"]},
  heavy_bulky:{ko:"묵직한 떡대",syncBuild:"bara",baseTags:["size difference"],charTags:["tall male","muscular male","fat","broad shoulders"],cropTags:["muscular male","fat"],maleUc:["slender","skinny","petite"]}
};

function resolveMaleQuickBase(quickKey,count,shot,smartTier="none"){
  const spec=MALE_QUICK_PRESETS[quickKey];
  if(quickKey==="goblin"&&hasMalePartner(count))return spec.baseTags;
  if(!spec||!(count==="1:1"||count==="1:2")||shot?.isCrop||shot?.fullTight||smartTier==="strong")return [];
  return smartTier==="head_only"?spec.baseTags.filter(tag=>tag!=="height difference"):spec.baseTags;
}
function resolveMaleQuickChar(quickKey,isCropHeadless,smartHeadOnly=false){
  const spec=MALE_QUICK_PRESETS[quickKey];
  if(!spec)return [];
  if(isCropHeadless)return spec.cropTags;
  return smartHeadOnly?spec.charTags.filter(tag=>tag!=="tall male"):spec.charTags;
}
const OUTFIT_ADDONS = [
  {id:"wet_sheer",ko:"젖어 비침",group:"fabric",exclusive:true,tags:["wet clothes","see-through"],requiresCloth:true,blockOnNude:true,blockOnBottomless:false,hideCheck:"none",coversEyes:false},
  {id:"see_through",ko:"시스루 비침",group:"fabric",exclusive:true,tags:["see-through"],requiresCloth:true,blockOnNude:true,blockOnBottomless:false,hideCheck:"none",coversEyes:false},
  {id:"torn_pantyhose",ko:"찢어진 스타킹",group:"legwear",exclusive:true,tags:["torn pantyhose"],requiresCloth:false,blockOnNude:true,blockOnBottomless:true,hideCheck:"hip",coversEyes:false},
  {id:"garter_belt",ko:"가터벨트",group:"legwear",exclusive:true,tags:["garter belt","garter straps"],requiresCloth:false,blockOnNude:true,blockOnBottomless:false,hideCheck:"hip",coversEyes:false},
  {id:"thigh_strap",ko:"허벅지 스트랩",group:"leg_acc",exclusive:false,tags:["thigh strap"],requiresCloth:false,blockOnNude:false,blockOnBottomless:false,hideCheck:"hip",coversEyes:false},
  {id:"choker",ko:"초커",group:"neck_acc",exclusive:false,tags:["choker"],requiresCloth:false,blockOnNude:false,blockOnBottomless:false,hideCheck:"neck",coversEyes:false},
  {id:"glasses",ko:"안경",group:"eye_acc",exclusive:true,tags:["glasses"],requiresCloth:false,blockOnNude:false,blockOnBottomless:false,hideCheck:"eye",coversEyes:false},
  {id:"sunglasses",ko:"선글라스",group:"eye_acc",exclusive:true,tags:["sunglasses"],requiresCloth:false,blockOnNude:false,blockOnBottomless:false,hideCheck:"eye",coversEyes:true}
];
const OUTFIT_ADDON_MAP=Object.fromEntries(OUTFIT_ADDONS.map(addon=>[addon.id,addon]));

function normalizeOutfitAddons(rawIds,allowedSet=null){
  const kept=new Map();
  for(const id of Array.isArray(rawIds)?rawIds:[]){
    if(typeof id!=="string"||!Object.hasOwn(OUTFIT_ADDON_MAP,id)||(allowedSet&&!allowedSet.has(id)))continue;
    const addon=OUTFIT_ADDON_MAP[id];
    const key=addon.exclusive?addon.group:id;
    kept.delete(key);
    kept.set(key,id);
  }
  return [...kept.values()];
}

function evaluateOutfitAddonRules({shot,outfit,cloth=[],baseFeaturesWithoutAddons=""}){
  const nude=cloth.includes("nude"),topless=cloth.includes("topless"),bottomless=cloth.includes("bottomless");
  const hasExternalEyeCover=EYE_COVER_RE.test(baseFeaturesWithoutAddons.replace(/_/g," "));
  const neckHidden=Boolean(shot?.hideFace&&(shot.isCrop||shot.hideChest));
  const allowed=new Set(),reasons=new Set(),blockedById=new Map();
  for(const addon of OUTFIT_ADDONS){
    const blocked=[];
    if(addon.blockOnNude&&nude)blocked.push("전라");
    if(addon.blockOnBottomless&&bottomless)blocked.push("하의 탈의");
    if(addon.requiresCloth&&(!outfit||(topless&&bottomless)))blocked.push("착의 필요");
    if(addon.hideCheck==="hip"&&shot?.hideHip)blocked.push("하체 비가시 샷");
    if(addon.hideCheck==="neck"&&neckHidden)blocked.push("목 비가시 샷");
    if(addon.hideCheck==="eye"){
      if(shot?.hideFace)blocked.push("얼굴 비가시 샷");
      else if(hasExternalEyeCover)blocked.push("기존 눈가림");
    }
    if(!blocked.length)allowed.add(addon.id);
    else blockedById.set(addon.id,blocked);
    for(const reason of blocked)reasons.add(reason);
  }
  return {allowed,reasons:[...reasons],hasExternalEyeCover,blockedById};
}

function resolveOutfitAddons(rawIds,rules){
  const keptIds=normalizeOutfitAddons(rawIds,rules.allowed);
  const specs=keptIds.map(id=>OUTFIT_ADDON_MAP[id]);
  return {keptIds,tagsText:[...new Set(specs.flatMap(spec=>spec.tags))].join(", "),
    coversEyes:specs.some(spec=>spec.coversEyes)};
}

function extractPositiveTokensAST(text){
  const posSet=new Set(),posWords=new Set();
  for(const token of scanFlatGroups(String(text||""))){
    if(token.type==="malformed")continue;
    if(token.type==="group"&&!(Number.isFinite(Number(token.weight))&&Number(token.weight)>0))continue;
    const body=token.type==="group"?token.body:token.raw;
    for(const raw of body.split(",")){
      const tag=normalizeFeatureTag(raw);
      if(!tag||/^(?:artist:|style:|copyright:|source#|target#)/i.test(tag))continue;
      posSet.add(tag);
      for(const word of tag.split(/\s+/))posWords.add(word);
    }
  }
  return {posSet,posWords};
}

function pruneConflictingUcTokens(positiveText,autoUcTokens){
  if(!autoUcTokens.length)return [];
  const {posSet,posWords}=extractPositiveTokensAST(positiveText);
  return autoUcTokens.filter(tag=>{
    const key=normalizeFeatureTag(tag);
    return key&&!posSet.has(key)&&(key.includes(" ")||!posWords.has(key));
  });
}

const SKIN_BALANCE_DEFAULT={
  ko:"화풍 기본 (자동)",
  desc:"선택한 그림체 본래의 피부 질감과 채색 톤을 그대로 유지해요."
};

const SKIN_BALANCE_MODES = {
  flat_cel:{ko:"매트 · 깔끔 셀",desc:"피부 광택·유분기를 빼고 깔끔한 애니메이션 셀 채색으로 정리해요.",pos:["cel shading","anime coloring"],uc:["shiny skin","glossy skin","oily","realistic","photorealistic","3d"],dropPosRe:BARE_SKIN_BIAS_RE,dropUcKeys:new Set(["flat color","flat colors"])},
  glossy_anime:{ko:"촉촉 · 윤기 강조",desc:"피부 윤기와 부드러운 광택을 살려 촉촉한 애니 채색으로 표현해요.",pos:["shiny skin","glossy skin","soft skin","anime coloring"],uc:["flat color","realistic","photorealistic","3d"],dropPosRe:/\bflat colors?\b/i,dropUcKeys:new Set()},
  glossy_body_anime_face:{ko:"윤기 바디 + 애니 얼굴 고정",desc:"몸의 피부 윤기는 살리고 얼굴은 실사화되지 않게 애니 톤으로 고정해요.",pos:["shiny skin","soft skin","anime coloring","clean lineart"],uc:["realistic face","realistic nose","photorealistic","semi-realistic","3d","2.5d","aquiline nose","realistic lips","thick lips"],dropPosRe:/\bflat colors?\b/i,dropUcKeys:new Set()}
};
const FULL_FURRY_CHECK_RE=/\bfurry\b|\bbody fur\b|\banthro\b|\bcovered in fur\b/i;

function isSemiArtStyle(styleObj){
  if(!styleObj)return false;
  if(styleObj.id==="semi")return true;
  const {posSet}=extractPositiveTokensAST(styleObj.pos);
  return [...posSet].some(tag=>/^(?:photorealistic|blender\s*\(medium\))$/i.test(tag));
}

function applySkinBalance(modeKey,{styleObj,isDot,allCharFeatures,stylePosText,customSkinText,sweatBodyText,extraPositiveText,count},onDrop=null){
  const passthrough=(reason="")=>({stylePos:stylePosText,customSkin:customSkinText,sweatBody:sweatBodyText,
    addPos:"",addUc:[],dropUcKeys:new Set(),suspendedReason:reason,semiFaceOnlyNotice:false});
  if(typeof modeKey!=="string"||!Object.hasOwn(SKIN_BALANCE_MODES,modeKey))return passthrough();
  if(isDot)return passthrough("도트 화풍에서는 피부 질감 보정이 자동 보류됩니다.");
  if(FULL_FURRY_CHECK_RE.test(allCharFeatures.replace(/_/g," ")))return passthrough("풀 퍼리 캐릭터에서는 피부 질감 보정이 자동 보류됩니다.");
  const semi=isSemiArtStyle(styleObj);
  if(modeKey==="flat_cel"&&semi)return passthrough("반실사 화풍에서는 '매트 · 깔끔 셀' 보정이 자동 보류됩니다.");
  const spec=SKIN_BALANCE_MODES[modeKey];
  const faceOnly=semi&&modeKey==="glossy_body_anime_face";
  const clean=(text,slot)=>text?filterPromptTags(text,tag=>{
    const dropRe=styleObj?.id==="ba"&&modeKey==="flat_cel"?BARE_SKIN_BIAS_LEGACY_RE:spec.dropPosRe;
    const keep=/^(?:source|target)#/i.test(tag.trim())||!dropRe.test(tag.replace(/_/g," "));
    if(!keep)onDrop?.(tag,"피부 밸런스("+spec.ko+") 보정 제외",slot);
    return keep;
  }):"";
  const stylePos=faceOnly?stylePosText:clean(stylePosText,"메인");
  const customSkin=clean(customSkinText,count&&count!=="solo"?"여":"메인");
  const sweatBody=clean(sweatBodyText,"메인");
  const addPos=spec.pos.join(", ");
  const autoUc=faceOnly?spec.uc.filter(tag=>tag!=="semi-realistic"&&tag!=="photorealistic"):spec.uc;
  const positive=[extraPositiveText,stylePos,customSkin,sweatBody,addPos].filter(Boolean).join(", ");
  return {stylePos,customSkin,sweatBody,addPos,addUc:pruneConflictingUcTokens(positive,autoUc),
    dropUcKeys:spec.dropUcKeys,suspendedReason:"",semiFaceOnlyNotice:faceOnly};
}

function computeCurrentSkinBalance(onDrop=null){
  const modeKey=getActiveSingle("group-skin-balance");
  const styleObj=getSelectedArtStyle();
  const isBaStyle=styleObj?.id==="ba";
  paintDotToggle();
  const isDot=effectiveIsDot(styleObj);
  const rawStylePos=styleObj?String(styleObj.pos||"").trim().replace(/^,+\s*|,+\s*$/g,""):"";
  let stylePos=dotToggleMode&&!styleObj?.dotMode?stripDotToggleConflicts(rawStylePos):rawStylePos;
  if(isDot&&!isBaStyle)stylePos=filterPromptTags(stylePos,tag=>normalizeFeatureTag(tag)!=="smooth skin");
  const count=getActiveSingle("group-count");
  const pose=getCurrentPoseObj(),shot=getCurrentShot();
  const isAfterSex=getActiveSingle("group-scene-phase")==="aftersex";
  const custom=readCustomTags();
  const stripOpts={penisVisible:isPenisVisibleInShot(pose,shot,isAfterSex)};
  const customChar=filterCustomTagSlot(custom.char1,shot,stripOpts).text;
  const context=getFemaleReactionContext(pose,shot,isAfterSex,customChar);
  const characterFeatures=[context.baseTags,context.skinTags,customChar,count&&count!=="solo"?custom.male:""].filter(Boolean).join(", ");
  const sweatSpec=SWEAT_WEIGHT_MAP[Number(document.getElementById("rng-sweat").value)]||SWEAT_WEIGHT_MAP[0];
  const skinBiasRe=isBaStyle?BARE_SKIN_BIAS_LEGACY_RE:BARE_SKIN_BIAS_RE;
  const baseSweat=context.isFurryChar?filterPromptTags(sweatSpec.body,tag=>!skinBiasRe.test(tag)):sweatSpec.body;
  const baseSkin=!isDot&&!context.isFurryChar&&styleObj?.skin?String(styleObj.skin).trim():"";
  const result=applySkinBalance(modeKey,{styleObj,isDot,count,allCharFeatures:characterFeatures,
    stylePosText:stylePos,customSkinText:baseSkin,sweatBodyText:baseSweat,
    extraPositiveText:[filterCustomTagSlot(custom.main,shot,stripOpts).text,customChar].filter(Boolean).join(", ")},onDrop);
  const restriction=isDot?"dot":FULL_FURRY_CHECK_RE.test(characterFeatures.replace(/_/g," "))?"furry":
    isSemiArtStyle(styleObj)?"semi":"";
  return {...result,restriction};
}

function paintSkinBalanceUI(skinBal=computeCurrentSkinBalance()){
  const modeKey=getActiveSingle("group-skin-balance");
  const defaultChip=document.querySelector('#group-skin-balance [data-default-chip="1"]');
  defaultChip.classList.toggle("is-default-on",!modeKey);
  defaultChip.setAttribute("aria-pressed",String(!modeKey));
  document.getElementById("skin-balance-desc").textContent=(SKIN_BALANCE_MODES[modeKey]||SKIN_BALANCE_DEFAULT).desc;
  const {restriction}=skinBal;
  for(const chip of document.querySelectorAll("#group-skin-balance .chip[data-val]:not([data-default-chip])")){
    const suspended=restriction==="dot"||restriction==="furry"||(restriction==="semi"&&chip.dataset.val==="flat_cel");
    chip.classList.toggle("chip-suspended",suspended);
  }
  const reasons={
    dot:"도트 화풍에서는 피부 질감 보정 3종이 자동 보류됩니다.",
    furry:"풀 퍼리 캐릭터에서는 피부 질감 보정 3종이 자동 보류됩니다.",
    semi:"반실사 화풍에서는 '매트 · 깔끔 셀' 보정이 자동 보류됩니다."
  };
  paintUiNotice("skin-balance-notice",skinBal.suspendedReason||reasons[restriction]||"");
}

const HIDDEN_LENSES=new Set(["fish-eye lens","wide angle"]);
const CROP_DROP_LENSES=new Set(["depth of field, blurry background","wide angle"]);
const MOOD_RECIPES=[
  {id:"warm_intimate",ko:"🕯️ 은밀한 침실",places:["bedroom, bed sheet","hotel room, bed sheet","living room, couch","office, office chair"],lights:["candlelight","dim lighting"],lens:"depth of field, blurry background",exprMode:"pleasure",exprIdx:"2"},
  {id:"sunset_afterglow",ko:"🌇 노을빛 방과후",places:["classroom, school desk","bedroom, bed sheet","living room, couch","office, office chair"],lights:["sunset","backlighting, silhouette"],lens:"depth of field, blurry background",exprMode:"resist",exprIdx:"2"},
  {id:"neon_night",ko:"🌃 네온 야간 도발",places:["hotel room, bed sheet","alley, night","rooftop, night","office, office chair"],lights:["neon lights","dim lighting"],lens:"dutch angle",exprMode:"tease",exprIdx:"3"},
  {id:"steamy_bath",ko:"♨️ 김 서린 욕실",places:["bathroom, steam","onsen, steam","hotel room, bed sheet","office, office chair"],lights:["dim lighting","candlelight"],lens:"depth of field, blurry background",exprMode:"pleasure",exprIdx:"3"},
  {id:"dark_dramatic",ko:"🌑 암실 강압 명암",places:["alley, night","hotel room, bed sheet","office, office chair"],lights:["chiaroscuro, shadow","dim lighting"],lens:"dutch angle",exprMode:"resist",exprIdx:"4"},
  {id:"dawn_blinds",ko:"🌅 새벽 창가 여운",places:["bedroom, bed sheet","living room, couch","office, office chair"],lights:["window light, window blinds","dawn"],lens:"none",exprMode:"pleasure",exprIdx:"1"}
];

function isLightCompatibleWithPlace(lightVal,placeVal){
  if(!lightVal)return true;
  const light=chipByVal("#group-light .chip",lightVal);
  if(!light)return false;
  const env=chipByVal("#group-place .chip",placeVal)?.dataset.env||"indoor-win";
  return (light.dataset.winOnly!=="true"||env==="indoor-win")&&(light.dataset.dayOk!=="true"||env!=="night-out");
}

function resolveMoodPlace(recipe){
  const scene=poseScene(getCurrentPoseObj());
  const places="#group-place .chip";
  let chosenPlace=recipe.places.find(value=>{
    const chip=chipByVal(places,value);
    return chip&&isPlaceSceneCompatible(chip.dataset.scene,scene);
  });
  let note="";
  if(!chosenPlace){
    const current=chipByVal(places,getActiveSingle("group-place"));
    if(current&&isPlaceSceneCompatible(current.dataset.scene,scene)){
      chosenPlace=current.dataset.val;
      const label=current.querySelector(".ko")?.textContent||chosenPlace;
      note="현재 체위 장소("+label+")를 유지하고 조명·렌즈·표정만 적용했어요.";
    }else{
      const fallback=[...document.querySelectorAll(places)].find(chip=>isPlaceSceneCompatible(chip.dataset.scene,scene));
      chosenPlace=fallback?.dataset.val;
    }
  }
  return {chosenPlace,note};
}
function applyMoodRecipe(recipeId){
  const recipe=MOOD_RECIPES.find(item=>item.id===recipeId);
  if(!recipe)return;
  pushUndo();
  const places="#group-place .chip";
  let {chosenPlace,note}=resolveMoodPlace(recipe);
  if(chosenPlace){
    clearChips(places);
    const chip=chipByVal(places,chosenPlace);
    chip.classList.add("active");
    if(!note&&chosenPlace!==recipe.places[0]){
      const label=chip.querySelector(".ko")?.textContent||chosenPlace;
      note="현재 체위와 호환되는 장소로 "+label+"을(를) 적용했어요.";
    }
  }
  const effectivePlace=chosenPlace||getActiveSingle("group-place");
  const light=recipe.lights.find(value=>isLightCompatibleWithPlace(value,effectivePlace));
  clearChips("#group-light .chip");
  if(light)chipByVal("#group-light .chip",light).classList.add("active");
  clearChips("#group-lens .chip");
  chipByVal("#group-lens .chip",recipe.lens)?.classList.add("active");
  selectExpressionMode(recipe.exprMode);
  document.getElementById("rng-expr").value=recipe.exprIdx;
  updateSliderLabels();
  updateAllDynamicFilters();
  paintUiNotice("mood-recipe-notice",note);
  generate();
}

function getMatchedMoodRecipeId(){
  const place=getActiveSingle("group-place"),light=getActiveSingle("group-light");
  const lens=getActiveSingle("group-lens"),exprMode=getActiveSingle("group-expr-mode");
  const exprIdx=document.getElementById("rng-expr").value;
  const scene=poseScene(getCurrentPoseObj());
  const placeKind=sequencePlaceKind(place);
  const isFallbackPlace=recipe=>place&&isPlaceSceneCompatible(placeKind,scene)&&
    !recipe.places.some(value=>isPlaceSceneCompatible(sequencePlaceKind(value),scene));
  return MOOD_RECIPES.find(recipe=>(recipe.places.includes(place)||isFallbackPlace(recipe))&&recipe.lights.includes(light)&&
    lens===recipe.lens&&exprMode===recipe.exprMode&&exprIdx===recipe.exprIdx)?.id||"";
}

function paintMoodRecipeHighlight(){
  const active=getMatchedMoodRecipeId();
  for(const button of document.querySelectorAll("#group-mood-recipe button")){
    const pressed=button.dataset.val===active;
    button.classList.toggle("on",pressed);
    button.setAttribute("aria-pressed",String(pressed));
  }
  paintUiNotice("mood-recipe-notice","");
}

const V356_NOTICE_IDS=["skin-balance-notice","outfit-addon-notice","female-hand-limit-notice","mood-recipe-notice"];

const V3581_NOTICE_IDS=["step2-touch-summary","touch-summary-badge","cam-effective-badge","cloth-insert-hint"];

function bootV3581Notices(){
  const notices=[
    {id:"step2-touch-summary",anchor:"#wrap-tough",position:"before",live:true},
    {id:"touch-summary-badge",anchor:"#wrap-tough .head-btns",tag:"span",className:"step-badge hidden"},
    {id:"cam-effective-badge",anchor:"#wrap-shot",position:"prepend",live:true},
    {id:"cloth-insert-hint",anchor:"#cloth-quick-bar",status:true},
    {id:"skin-balance-desc",anchor:"#group-skin-balance",className:"meta-line",text:SKIN_BALANCE_DEFAULT.desc}
  ];
  for(const {id,anchor,position="after",tag="div",className="dynamic-notice hidden",text="",live,status} of notices){
    if(document.getElementById(id))continue;
    const el=document.createElement(tag);
    el.id=id;
    el.className=className;
    el.textContent=text;
    if(live)el.setAttribute("aria-live","polite");
    if(status)el.setAttribute("role","status");
    document.querySelector(anchor)[position](el);
  }
}

function bootV356Controls(){
  const groups=[
    ["group-female-hand",FEMALE_ACTIVE_HANDS.map(hand=>[hand.id,hand,hand.tag]),true],
    ["group-male-quick",Object.entries(MALE_QUICK_PRESETS).map(([id,spec])=>[id,spec,spec.charTags.join(", ")]),true],
    ["group-outfit-addon",OUTFIT_ADDONS.map(addon=>[addon.id,addon,addon.tags.join(", ")]),false],
    ["group-skin-balance",[["",SKIN_BALANCE_DEFAULT,""],...Object.entries(SKIN_BALANCE_MODES).map(([id,spec])=>[id,spec,""])],true]
  ];
  for(const [id,items,radio] of groups){
    const host=document.getElementById(id);
    host.replaceChildren();
    for(const [value,spec,tags] of items){
      const chip=document.createElement("div");
      chip.className="chip";
      chip.dataset.val=value;
      chip.dataset.faceSrc=tags?spec.ko+" ("+tags+")":spec.ko;
      const label=document.createElement("span");
      label.className="ko";
      label.textContent=spec.ko;
      chip.append(label);
      if(tags){
        const english=document.createElement("span");
        english.className="en";
        english.textContent=tags;
        chip.append(english);
      }
      paintChip(chip);
      if(id==="group-skin-balance"&&value===""){
        chip.dataset.defaultChip="1";
        chip.classList.add("is-default-on");
        chip.setAttribute("aria-pressed","true");
      }
      host.append(chip);
    }
    setupChips(id,radio);
  }
  const mood=document.getElementById("group-mood-recipe");
  mood.replaceChildren();
  for(const recipe of MOOD_RECIPES){
    const button=document.createElement("button");
    button.type="button";
    button.className="mini";
    button.dataset.val=recipe.id;
    button.textContent=recipe.ko;
    button.setAttribute("aria-pressed","false");
    button.addEventListener("click",()=>applyMoodRecipe(recipe.id));
    mood.append(button);
  }
  document.addEventListener("keydown",event=>{
    if(event.defaultPrevented||event.repeat||event.isComposing||!(event.ctrlKey||event.metaKey)||event.shiftKey||event.altKey||event.key.toLowerCase()!=="z")return;
    if(event.target.closest("textarea, select, input:not([type='range']), [contenteditable]:not([contenteditable='false'])"))return;
    const undo=document.getElementById("btn-undo");
    if(undo.disabled)return;
    event.preventDefault();
    undo.click();
  });
}

const CONFLICT_GROUPS=[
  ['embarrassed','fucked silly','glaring','torogao'],
  ['ahegao','torogao'],
  CLOSED_MOUTH_CONFLICTS,
  [...CLOSED_MOUTH_CONFLICTS,'open mouth'],
  [...CLOSED_MOUTH_CONFLICTS,'tongue out'],
  [...CLOSED_MOUTH_CONFLICTS,'ahegao'],
  ['closed eyes','half-closed eyes','glaring','ahegao','rolling eyes','heart-shaped pupils'],
  ['crying','glaring'],
  ['looking at viewer','looking away'],
  ...['open mouth','tongue out','ahegao',...CLOSED_MOUTH_CONFLICTS].map(tag=>['ball gag',tag]),
  ['blindfold','glaring','half-closed eyes','closed eyes','rolling eyes','heart-shaped pupils','looking away'],
  ['bound wrists','bound arms, arms behind back','shibari','handcuffs','sheet grab','covering own mouth']
  ,...['wrist grab','arm grab','bound wrists','bound arms','bound arms, arms behind back','shibari','handcuffs','sheet grab','covering own mouth'].map(tag=>[tag,'clenched hands']),
  ...FEMALE_ACTIVE_HANDS.filter(hand=>hand.usesHands>0).flatMap(hand=>FEMALE_HAND_PEERS.map(tag=>[hand.id,tag]))
];
const ORAL_OR_TOUCH_MOUTH_DROP=new Set(CLOSED_MOUTH_CONFLICTS);
const EYE_COVER_REACT_DROP_RE=/\b(?:heart-shaped pupils|rolling eyes|empty eyes|slit pupils|eye contact|looking at viewer|looking away|glaring|half-closed eyes|closed eyes)\b/i;

function selectExpressionMode(mode){
  for(const chip of document.querySelectorAll("#group-expr-mode .chip")){
    chip.classList.toggle("active",chip.dataset.val===mode);
  }
}

function readExpression(root=document){
  const mode=root===document?getActiveSingle("group-expr-mode"):
    root.querySelector("#group-expr-mode .chip.active")?.dataset.val||"";
  const level=Number(root.querySelector("#rng-expr").value);
  const preset=EXPR_PRESET_MAP[mode];
  return {level,label:level&&preset?preset.label:"",tags:preset?.stages[level]||[]};
}

function resolveEffectiveHelplessTags(activePose,isAfterSex,hasEyeCover,onDrop=null){
  return buildHelplessTags(getActiveValues("group-helpless"),getActiveValues("group-bind"),
    [...touchAssignments.b1,...touchAssignments.b2],readExpression().tags,activePose,isAfterSex,hasEyeCover,onDrop);
}

function resolveEffectiveHelplessTagsForState(state,pose,isAfterSex,hasEyeCover){
  const stages=EXPR_PRESET_MAP[state.exprMode]?.stages;
  return buildHelplessTags(state.helpless||[],state.bind||[],
    [...(state.touchAssignments?.b1||[]),...(state.touchAssignments?.b2||[])],
    stages?.[Number(state.exprIdx)]||[],pose,isAfterSex,hasEyeCover);
}

function buildHelplessTags(manualTags,bindTags,activeTouches,expressionTags,activePose,isAfterSex,hasEyeCover,onDrop=null){
  const isOralActive=Boolean(activePose?.hasOral&&!isAfterSex);
  const hasKissing=activeTouches.includes("kissing");
  const hasMouthCover=activeTouches.includes("mouth covering");
  const blocked=new Set();
  for(const activeTag of [...manualTags,...bindTags,...activeTouches]){
    for(const group of CONFLICT_GROUPS){
      if(group.includes(activeTag)){
        for(const item of group)if(item!==activeTag)blocked.add(item);
      }
    }
  }
  const merged=[...manualTags];
  for(const tag of expressionTags){
    if(blocked.has(tag)||merged.includes(tag))continue;
    if((isOralActive||hasKissing||hasMouthCover)&&ORAL_OR_TOUCH_MOUTH_DROP.has(tag))continue;
    if(hasKissing&&tag==="looking at viewer")continue;
    if(hasMouthCover&&(tag==="open mouth"||tag==="tongue out"))continue;
    merged.push(tag);
  }
  return hasEyeCover?merged.filter(tag=>{
    const keep=!EYE_COVER_REACT_DROP_RE.test(tag);
    if(!keep)onDrop?.(tag,EYE_CONFLICT_AUDIT_REASON);
    return keep;
  }):merged;
}

const LOCK_KEYS=["style","count","char","cloth","pose","place"];
const chaosLocks=new Set();
const CLOTH_QUICK_PRESETS=[
  {key:"default",label:"기본 착의",candidates:[]},
  {key:"disheveled",label:"착의 흐트러짐",candidates:["disheveled clothes"]},
  {key:"aside",label:"속옷만 젖힘",candidates:["panties aside","swimsuit pull","shorts aside"]},
  {key:"topless",label:"상의만 탈의",candidates:["topless"]},
  {key:"bottomless",label:"하의만 탈의",candidates:["bottomless"]},
  {key:"nude",label:"전라",candidates:["nude"]}
];
const TRAY_SLIDERS=[
  ["tone","분위기","2"],["tier","수위","5"],["fluid","체액량","2"],
  ["sweat","땀","0"],["motion","모션","2"]
];
let femaleFocusCrop=true;

function paintChaosLocks(root=document, locks=chaosLocks){
  for(const button of root.querySelectorAll(".lock-btn[data-lock]")){
    const locked=locks.has(button.dataset.lock);
    button.setAttribute("aria-pressed",String(locked));
    button.textContent=locked?"🔒 고정됨":"🔓 카오스 고정";
    button.title="🎲 카오스 실행 시 이 항목을 변경하지 않고 유지합니다";
  }
  const names={style:"그림체",count:"인원",char:"캐릭터",cloth:"의상·착의",pose:"체위",place:"장소"};
  const chaosButton=root.querySelector("#btn-chaos");
  chaosButton.textContent=locks.size?"🎲 카오스 · "+locks.size+"고정":"🎲 카오스";
  chaosButton.title=locks.size?"고정: "+Array.from(locks,key=>names[key]).join(", "):"";
}

function paintChaosNotice(message=""){
  const notice=document.getElementById("chaos-lock-notice");
  notice.textContent=message;
  notice.classList.toggle("hidden",!message);
}

function paintMaleHeadOutNotice(message=""){
  const notice=document.getElementById("male-head-out-notice");
  notice.textContent=message;
  const count=getActiveSingle("group-count");
  notice.classList.toggle("hidden",!message||!hasMalePartner(count));
}

function syncClothQuickBar(){
  const outfit=resolveActiveOutfitObj(getCurrentChar());
  const bar=document.getElementById("cloth-quick-bar");
  bar.classList.toggle("hidden",!outfit);
  document.querySelector(".cloth-clear-btn").classList.toggle("hidden",Boolean(outfit));
  const supportedVals=new Set((outfit?.clothOptions||[]).map(option=>option.val));
  const activeCloth=getActiveValues("group-cloth-state");
  for(const [index,preset] of CLOTH_QUICK_PRESETS.entries()){
    const button=bar.children[index];
    const target=preset.key==="default"?"":preset.candidates.find(value=>supportedVals.has(value));
    const pressed=Boolean(outfit)&&(target===""?activeCloth.length===0:
      target!==undefined&&activeCloth.length===1&&activeCloth[0]===target);
    button.disabled=!outfit||target===undefined;
    button.classList.toggle("on",pressed);
    button.setAttribute("aria-pressed",String(pressed));
  }
}

function paintUiNotice(id,message,root=document){
  const element=root.querySelector("#"+id);
  element.textContent=message;
  element.classList.toggle("hidden",!message);
}

function revealSelection(id,block="start"){
  const target=document.getElementById(id);
  if(!target)return;
  for(let node=target;node&&node!==document.body;node=node.parentElement){
    if(node.tagName==="DETAILS")node.open=true;
  }
  target.scrollIntoView({behavior:"smooth",block});
  const control=target.querySelector(".chip.active:not(.hidden)")||
    target.querySelector(".chip:not(.hidden), button:not(:disabled)")||target;
  if(control.classList?.contains("chip")&&control.tabIndex<0)control.tabIndex=0;
  control.focus({preventScroll:true});
}
function paintSelectionSummaries(){
  const common=getActiveSingle("group-common-outfit") ? chipKo("group-common-outfit") : "";
  const selectedShot=getCurrentShot();
  const selectedChar=getCurrentChar();
  const outfit=resolveActiveOutfitObj(selectedChar);
  document.getElementById("char-auto-bar").classList.toggle("hidden",!selectedChar);
  document.getElementById("char-auto-text").textContent=selectedChar ?
    "현재 연동: "+[chipKo("group-body")||"체형 미선택",common||outfit?.name||"코스튬 미선택",
      shownChips("#group-cloth-state .chip.active").map(chip=>chip.querySelector(".ko")?.textContent||chip.textContent).join(" · ")||"기본 착의"]
      .filter(Boolean).join(" · ") : "";
  document.getElementById("pose-auto-bar").classList.add("hidden");
  const framing=selectedShot ? [selectedShot.angleTag||"정면",selectedShot.isCrop?"초근접":selectedShot.distTag].filter(Boolean) : [];
  document.getElementById("pose-auto-text").textContent=selectedShot ?
    "현재 적용 샷: "+selectedShot.label+" ("+framing.join(" · ")+")" :
    "샷 미선택 · 장면 구성에서 선택할 수 있어요.";
  const activeClothNames=shownChips("#group-cloth-state .chip.active").map(c=>(c.querySelector(".ko")?.textContent||c.textContent).trim());
  const clothBadge=document.getElementById("cloth-detail-badge");
  if(clothBadge)clothBadge.textContent=activeClothNames.length?activeClothNames.join(" · "):"기본";
  paintUiNotice("common-outfit-badge",common ? "선택: "+common : "");
  const maleSummary=isShown(document.getElementById("male-custom-controls")) ?
    [chipKo("group-male-build"),chipKo("group-male-quick"),chipKo("group-male-size")].filter(Boolean).join(" · ") : "";
  paintUiNotice("male-custom-badge",maleSummary);
  const customVals=Object.values(readCustomTags());
  const filled=customVals.filter(value=>value.trim()).length;
  const badBrackets=customVals.some(value=>value.trim()&&hasUnbalancedDelimiters(value));
  paintUiNotice("custom-tags-badge",badBrackets ? "괄호가 안 맞아요" : filled ? filled+"칸 입력됨" : "");
}

function initSelectionControls(){
  document.addEventListener("input",e=>{if(!e?.isComposing)clearTrayUndoNotice();});
  document.addEventListener("change",()=>clearTrayUndoNotice());
  document.getElementById("char-auto-change").addEventListener("click",()=>{
    const id=isShown(document.getElementById("cloth-quick-bar"))?"cloth-quick-bar":"group-cloth-state";
    revealSelection(id,"center");
  });
  document.getElementById("pose-auto-change").addEventListener("click",()=>{
    showPane("cam");
    revealSelection("group-shot");
  });
  document.getElementById("tray-undo-btn").addEventListener("click",()=>{
    const key=trayUndoItemKey;
    undoLast();
    const restored=Array.from(document.querySelectorAll("#active-tray [data-tray-key]"))
      .find(item=>item.dataset.trayKey===key);
    (restored||document.getElementById("out-briefing")).focus({preventScroll:true});
  });
  for(const button of document.querySelectorAll(".lock-btn[data-lock]")){
    button.addEventListener("click",()=>{
      pushUndo();
      const key=button.dataset.lock;
      if(chaosLocks.has(key))chaosLocks.delete(key);
      else chaosLocks.add(key);
      paintChaosLocks();
      paintChaosNotice();
      finishRoll();
    });
  }
  const bar=document.getElementById("cloth-quick-bar");
  bar.replaceChildren();
  for(const preset of CLOTH_QUICK_PRESETS){
    const button=document.createElement("button");
    button.type="button";
    button.className="btn-clear";
    button.dataset.clothPreset=preset.key;
    button.textContent=preset.label;
    button.setAttribute("aria-pressed","false");
    button.addEventListener("click",()=>{
      if(button.disabled)return;
      const outfit=resolveActiveOutfitObj(getCurrentChar());
      if(!outfit)return;
      if(button.getAttribute("aria-pressed")==="true"){

        return;
      }
      const target=preset.key==="default"?"":preset.candidates.find(value=>outfit.clothOptions.some(option=>option.val===value));
      const chip=target?chipByVal("#group-cloth-state .chip",target):null;
      if(target!==""&&!chip)return;
      pushUndo();
      clearChips("#group-cloth-state .chip");
      chip?.classList.add("active");

      updateClothVisibility();
      finishRoll();

    });
    bar.appendChild(button);
  }
}

function collectActiveTrayItems(){
  const items=[];
  const add=(key,category,label,clear)=>items.push({key,category,label,clear});
  const art=getSelectedArtStyle();
  if(art)add("style","그림체",art.name,()=>{
    selectedArtId="";
    artEditorNewMode=false;
    paintArtStyles();
    syncArtEditorFromSelection();
    paintArtResult();
  });

  function addChips(id,category,onClear){
    for(const chip of shownChips("#"+id+" .chip.active")){
      const value=chip.dataset.val;
      const label=(chip.querySelector(".ko")?.textContent||chip.textContent).trim();
      add(id+"|"+value,category,label,()=>{
        chipByVal("#"+id+" .chip",value)?.classList.remove("active");
        onClear?.();
      });
    }
  }

  addChips("group-count","인원",updateOptionsByCount);
  addChips("group-char","캐릭터",()=>{
    charEditorNewMode=false;
    onCharChanged();
    syncCharFolderBadges();
    syncFavButtons();
  });
  addChips("group-common-outfit","공용의상",()=>renderSkinOptions());
  const character=getCurrentChar();
  const skinKey=getActiveSingle("group-skin");
  const defaultSkin=character?Object.keys(character.skins)[0]:"";
  if(!getActiveSingle("group-common-outfit")&&skinKey&&skinKey!==defaultSkin&&character?.skins[skinKey]){
    add("skin","코스튬",character.skins[skinKey].name,()=>renderSkinOptions());
  }
  addChips("group-body","가슴");
  addChips("group-cloth-state","착의",updateClothVisibility);
  addChips("group-pose-preset","체위",()=>{renderShots();syncFavButtons();});
  const activeVarSpec=findShotVariation(getCurrentPoseObj(),getRawCurrentShot(),shotVariation);
  if(activeVarSpec){
    add("shotVariation","앵글 변주",activeVarSpec.label,()=>{shotVariation="";paintV360Controls();});
  }else if(closeupScope==="tight"&&isLowerCropShot(getRawCurrentShot())){
    add("closeupScope","클로즈업","결합부 단독 크롭",()=>{closeupScope="full_tight";paintV360Controls();});
  }
  if(isPulledOutFor()){
    add("insertState","삽입 상태","방금 뽑음",()=>{insertState="inserted";paintV360Controls();});
  }
  for(const [group,category] of [
    ["shot","샷"],["lens","렌즈"],["overlay","오버레이"],["male-build","남캐 체격"],
    ["male-size","남캐 크기"],["bind","구속"],["helpless","세부반응"],
    ["fluids","체액"],["place","장소"],["light","조명"]
  ])addChips("group-"+group,category);
  addChips("group-cine-frame","시네마틱");
  addChips("group-female-hand","여캐 손동작");
  addChips("group-male-quick","남캐 실루엣");
  addChips("group-outfit-addon","의상 애드온",()=>lastAutoDroppedAddons.clear());
  addChips("group-skin-balance","피부 밸런스");
  addChips("group-gaze","시선");
  addChips("group-extremity","말단 반응");
  if(t5Anchor){
    add("t5-anchor","옵션","영문 구도 설명",()=>{
      t5Anchor=false;
      paintT5Anchor();
    });
  }
  if(!bgEnrich)add("bg-enrich","옵션","배경 보강 꺼짐",()=>{
    bgEnrich=true;
    paintBgEnrich();
  });
  /* v3.36.1: 가중치 안정화 폐기 */
  for(const [actor,label] of [["b1","남1 접촉"],["b2","남2 접촉"]]){
    for(const key of touchAssignments[actor]){
      const chip=chipByVal("#group-tough .chip",key);
      if(!chip?.classList.contains("active")||!isShown(chip))continue;
      add(actor+"|"+key,label,TOUGH_ACTION_LIB[key].ko,()=>{
        const next={...touchAssignments,[actor]:touchAssignments[actor].filter(value=>value!==key)};
        commitTouches(next,readStoredActionValues("group-tough").filter(value=>value!==key));
      });
    }
  }
  const expression=readExpression();
  if(expression.label&&expression.level>0){
    add("expression","표정",expression.label+" "+expression.level+"단계",()=>{
      clearChips("#group-expr-mode .chip");
      document.getElementById("rng-expr").value="0";
      updateSliderLabels();
    });
  }
  for(const [id,label,initial] of TRAY_SLIDERS){
    const range=document.getElementById("rng-"+id);
    if(range.value===initial)continue;
    add("slider|"+id,label,document.getElementById("val-"+id).textContent,()=>{
      range.value=initial;
      updateSliderLabels();
    });
  }
  for(const [slot,label] of [["main","메인 추가"],["char1","여캐 추가"],["male","남캐 추가"],["uc","UC 추가"]]){
    const value=document.getElementById(CUSTOM_TAG_IDS[slot]).value.trim();
    if(value)add("tag|"+slot,label,value.slice(0,18),()=>{
      document.getElementById(CUSTOM_TAG_IDS[slot]).value="";
    });
  }
  return items;
}

let trayUndoItemKey="";
function clearTrayUndoNotice(root=document){
  if(root===document)trayUndoItemKey="";
  root.querySelector("#tray-undo-text").textContent="";
  root.querySelector("#tray-undo-notice").classList.add("hidden");
}

function paintActiveTray(standby=false){
  const tray=document.getElementById("active-tray");
  const focused=tray.contains(document.activeElement)?document.activeElement:null;
  const oldIndex=focused?Array.from(tray.children).indexOf(focused):-1;
  tray.replaceChildren();
  const items=standby?[]:collectActiveTrayItems();
  tray.classList.toggle("hidden",items.length===0);
  for(const {key,category,label} of items){
    const button=document.createElement("button");
    button.type="button";
    button.className="tray-pill";
    button.dataset.trayKey=key;
    button.setAttribute("aria-label",category+" "+label+" 해제");
    const text=document.createElement("span");
    text.textContent=category+": "+label;
    const remove=document.createElement("span");
    remove.className="tray-x";
    remove.setAttribute("aria-hidden","true");
    remove.textContent="×";
    button.append(text,remove);
    button.addEventListener("click",()=>{
      const before=collectActiveTrayItems();
      const liveItem=before.find(item=>item.key===key);
      if(!liveItem)return;
      const skin=getActiveSingle("group-skin");
      const hadFocus=button===document.activeElement;
      pushUndo();
      liveItem.clear();
      finishRoll();
      const remaining=new Set(collectActiveTrayItems().map(item=>item.key));
      const cascade=new Set(before.filter(item=>item.key!==key&&!remaining.has(item.key))
        .map(item=>item.category==="가슴"?"체형":item.category));
      if(skin&&!getActiveSingle("group-skin"))cascade.add("코스튬");
      const detail=cascade.size?" ("+Array.from(cascade).join("·")+" 함께 해제)":"";
      trayUndoItemKey=key;
      document.getElementById("tray-undo-text").textContent="‘"+liveItem.category+": "+liveItem.label+"’ 해제됨"+detail;
      document.getElementById("tray-undo-notice").classList.remove("hidden");
      if(hadFocus&&tray.classList.contains("hidden"))document.getElementById("tray-undo-btn").focus({preventScroll:true});
    });
    tray.appendChild(button);
  }
  if(focused){
    const next=Array.from(tray.children).find(button=>button.dataset.trayKey===focused.dataset.trayKey)
      ||tray.children[Math.min(oldIndex,tray.children.length-1)];
    (next||document.getElementById("out-briefing")).focus({preventScroll:true});
  }
}

function isShown(el){
  let n=el;
  while(n&&n!==document.body){if(n.classList&&n.classList.contains('hidden'))return false;n=n.parentElement;}
  return true;
}
function shuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}
  return a;
}
function randInt(min,max){return min+Math.floor(Math.random()*(max-min+1));}
function shownChips(selector){return Array.from(document.querySelectorAll(selector)).filter(isShown);}
function clearChips(selector){document.querySelectorAll(selector).forEach(c=>c.classList.remove('active'));}
function finishRoll(){updateAllDynamicFilters();generate();}
function chipByVal(selector,val){
  const nodes=document.querySelectorAll(selector);
  for(let i=0;i<nodes.length;i++){if(nodes[i].getAttribute('data-val')===val||nodes[i].getAttribute('data-mb406-orig-val')===val)return nodes[i];}
  return null;
}

function rollTouch() {
  pushUndo();
  commitTouches(rollTouchesForShot());
  finishRoll();
}
window.clearReactionSection=function(){
  pushUndo();
  clearChips("#group-expr-mode .chip");
  clearChips("#group-helpless .chip, #group-gaze .chip, #group-extremity .chip, #group-female-hand .chip");
  document.getElementById("rng-expr").value="0";
  updateSliderLabels();
  finishRoll();
};

function applyRandomExpression(isAfter){
  clearChips("#group-helpless .chip");
  const modes=Object.keys(EXPR_PRESET_MAP);
  selectExpressionMode(modes[randInt(0,modes.length-1)]);
  document.getElementById("rng-expr").value=String(randInt(2,isAfter?4:5));
  updateSliderLabels();
}

function rollHelpless(){
  pushUndo();
  applyRandomExpression(getActiveSingle("group-scene-phase")==="aftersex");
  finishRoll();
}
function rollSliders(){
  pushUndo();
  const isAfter=getActiveSingle('group-scene-phase')==='aftersex';
  document.getElementById('rng-tier').value=isAfter?String(randInt(3,4)):String(randInt(4,6));
  document.getElementById('rng-fluid').value=String(randInt(isAfter?2:1,4));
  document.getElementById('rng-sweat').value=String(randInt(1,4));
  document.getElementById('rng-motion').value=isAfter?'0':String(randInt(0,3));
  document.getElementById('rng-tone').value=randInt(0,1)?'4':'2';
  updateSliderLabels();
  finishRoll();
}

function rollFluids(){
  pushUndo();
  updateAllDynamicFilters();
  clearChips('#group-fluids .chip');
  const fluids=shownChips('#group-fluids .chip');
  if(fluids.length){
    const recipe=currentRecipe();
    const set=[];
    (recipe.fluids||[]).forEach(val=>{
      const chip=chipByVal('#group-fluids .chip',val);
      if(chip&&isShown(chip))set.push(chip);
    });
    if(!set.length)set.push(fluids[0]);
    set.forEach(c=>c.classList.add('active'));
  }
  finishRoll();
}
function rollPlace(){
  pushUndo();
  updateAllDynamicFilters();
  const recipe=currentRecipe();
  const places=shownChips('#group-place .chip');
  clearChips('#group-place .chip');
  const preferred=chipByVal('#group-place .chip',recipe.place);
  const pick=(preferred&&isShown(preferred))?preferred:places[0];
  if(pick)pick.classList.add('active');
  finishRoll();
}
function rollLight(){
  pushUndo();
  updateAllDynamicFilters();
  const lights=shownChips('#group-light .chip');
  clearChips('#group-light .chip');
  if(lights.length)lights[randInt(0,lights.length-1)].classList.add('active');
  finishRoll();
}


function planChaos(){
  const lockedPoseId=chaosLocks.has("pose")?getActiveSingle("group-pose-preset"):"";
  const lockedPlace=chaosLocks.has("place")
    ? shownChips("#group-place .chip.active")[0] : null;
  const placeKind=lockedPlace?(lockedPlace.dataset.scene||"any"):null;
  const counts=chaosLocks.has("count")?[getActiveSingle("group-count")]:
    shownChips("#group-count .chip").filter(chip=>!chip.hidden&&!chip.classList.contains("locked")).map(chip=>chip.dataset.val);
  const combos=counts.filter(Boolean).map(count=>{
    const poses=readFirstClassCustomPoses(count).filter(pose=>
      (!lockedPoseId||pose.id===lockedPoseId)&&(placeKind===null||isPlaceSceneCompatible(placeKind,poseScene(pose))));
    return {count,phase:"active",poses};
  }).filter(combo=>!lockedPoseId||combo.poses.length);
  return combos.length?combos[randInt(0,combos.length-1)]:null;
}

window.applyChaos=function(){

  clearTrayUndoNotice();
  const plan=planChaos();
  if(!plan){
    paintChaosNotice("잠긴 조건(인원·체위·장소)을 동시에 만족하는 조합이 없어 카오스를 실행할 수 없습니다.");
    return;
  }
  pushUndo();
  closeupScope="full_tight";shotVariation="";insertState="inserted";
  paintChaosNotice();
  const pick=list=>list.length?list[randInt(0,list.length-1)]:null;
  const pickVisible=selector=>pick(shownChips(selector).filter(chip=>
    !chip.classList.contains("locked")&&!chip.classList.contains("filtered")));
  const setSingle=function(containerId,value){
    const target=chipByVal("#"+containerId+" .chip",value);
    if(!target)return false;
    clearChips("#"+containerId+" .chip");
    target.classList.add("active");
    return true;
  };

  if(!chaosLocks.has("count"))setSingle("group-count",plan.count);
  if(!chaosLocks.has("pose"))setSingle("group-scene-phase",plan.phase);
  updateOptionsByCount();

  const lockCloth=chaosLocks.has("cloth");
  if(!chaosLocks.has("char")){
    const charChip=pickChaosChip("#group-char .chip[data-char-id]");
    if(charChip){
      const previousChar=getActiveSingle("group-char");
      const prevBody=getActiveSingle("group-body");
      const prevCloth=getActiveValues("group-cloth-state");
      setSingle("group-char",charChip.dataset.val);
      const folder=charChip.closest(".char-folder");
      if(folder){
        openCharFolders.add(folder.dataset.game);
        folder.open=true;
      }
      syncCharFolderBadges();
      charEditorNewMode=false;
      if(lockCloth){
        if(previousChar!==charChip.dataset.val)renderSkinOptions(prevCloth);
        if(prevBody)setSingle("group-body",prevBody);
        syncCharEditorFromSelection();
        const restored=new Set(getActiveValues("group-cloth-state"));
        const dropped=prevCloth.filter(value=>!restored.has(value));
        if(dropped.length){
          paintChaosNotice("의상 잠금 중 캐릭터 변경으로 지원되지 않는 착의 옵션("+dropped.join(", ")+")이 제외되었습니다.");
        }
      }else{
        onCharChanged();
      }
    }
    if(!lockCloth){
      const skinChip=pickVisible("#group-skin .chip");
      if(skinChip&&!getActiveSingle("group-common-outfit")){
        setSingle("group-skin",skinChip.dataset.val);
        renderClothOptions();
      }
      const bodyChip=pickVisible("#group-body .chip");
      if(bodyChip)setSingle("group-body",bodyChip.dataset.val);
    }
  }
  if(!lockCloth){
    const baseCloth=pick(shownChips("#group-cloth-state .cat-base .chip"));
    if(baseCloth){
      clearChips("#group-cloth-state .chip");
      baseCloth.classList.add("active");
      updateClothVisibility();
    }
  }

  if(!chaosLocks.has("pose")){
    const validIds=new Set(plan.poses.map(pose=>pose.id));
    const pool=shownChips("#group-pose-preset .chip").filter(chip=>
      validIds.has(chip.dataset.val)&&!chip.classList.contains("locked"));
    const visible=pool.filter(chip=>!chip.classList.contains("filtered"));
    if(!visible.length&&pool.length)releaseFavoriteFilter("pose");
    const poseChip=pick(visible.length?visible:pool);
    if(poseChip){
      setSingle("group-pose-preset",poseChip.dataset.val);
      renderShots();
    }
  }
  if(!chaosLocks.has("style")){
    selectedArtId=pick(readArtStyles())?.id||"";
    artEditorNewMode=false;
    paintArtStyles();
    syncArtEditorFromSelection();
    paintArtResult();
  }
  updateAllDynamicFilters();

  const shotChip = pickVisible("#group-shot .chip");
  if (shotChip) setSingle("group-shot",shotChip.dataset.val);
  clearChips("#group-overlay .chip");
  updateAllDynamicFilters();
  const overlay = pickVisible("#group-overlay .chip");
  if (overlay && Math.random() < 0.2) overlay.classList.add("active");
  const lens = pickVisible("#group-lens .chip");
  if (lens) setSingle("group-lens",lens.dataset.val);

  document.getElementById("rng-tier").value=String(randInt(3,6));
  document.getElementById("rng-tone").value=randInt(0,1)?"4":"2";
  const afterNow=getActiveSingle("group-scene-phase")==="aftersex";
  const rolledFluid=randInt(afterNow?1:0,4);
  document.getElementById("rng-fluid").value=String(rolledFluid||2);
  document.getElementById("rng-sweat").value=String(randInt(0,4));
  document.getElementById("rng-motion").value=afterNow?"0":String(randInt(0,3));
  updateSliderLabels();
  updateAllDynamicFilters();

  // 새 샷 기준으로 손길을 다시 추첨하고 액터별 배정을 확정한다.
  commitTouches({b1:[],b2:[]});

  applyRandomExpression(afterNow);

  clearChips("#group-fluids .chip");
  if(rolledFluid>0){
    const fluidPool=shuffle(shownChips("#group-fluids .chip"));
    fluidPool.slice(0,randInt(1,Math.min(2,fluidPool.length))).forEach(function(chip){chip.classList.add("active");});
  }

  if(!chaosLocks.has("place")){
    const placeChip=pickVisible("#group-place .chip");
    if(placeChip)setSingle("group-place",placeChip.dataset.val);
  }
  updateAllDynamicFilters();
  const lightChip=pickVisible("#group-light .chip");
  if(lightChip)setSingle("group-light",lightChip.getAttribute("data-val"));

  syncFavButtons();
  updateAllDynamicFilters();
  clearChips("#group-cine-frame .chip");
  const shot=getCurrentShot(),pose=getCurrentPoseObj(),count=getActiveSingle("group-count");
  const place=getActiveSingle("group-place"),overlays=getActiveValues("group-overlay");
  const isDot=effectiveIsDot();
  const {allowed}=evaluateCineFrameRules({shot,pose,count,place});
  const candidates=[...allowed].filter(id=>{
    const spec=CINE_FRAME_PRESETS[id];
    return (!isDot||!spec.suspendInDot)&&(!overlays.length||!spec.blocksOverlay);
  });
  if(candidates.length&&Math.random()<0.15)setSingle("group-cine-frame",pick(candidates));

  updateAllDynamicFilters();
  generate();
};

window.resetAllSelections=function(options){
  pushUndo();

  closeupScope="full_tight";shotVariation="";insertState="inserted";
  _mb411PrevShotObj=null;
  window.rdSceneEngine?.clearForceOverrides?.();
  lastAutoDroppedAddons.clear();
  if(options?.preserveSequence||window.rd313SequenceArchived?.())sequenceState.activeIndex=-1;
  else resetSequenceState();
  document.getElementById("sequence-fold").open=false;
  resetManualEdits();
  paintSequenceIntroMode("same");
  showPoseVariations=true;

  copiedTextByKey.clear();
  copySlotIndex=0;
  copySlotKeep="메인";
  selectedArtId="";
  if(typeof window!=="undefined"){window.rdSetCameraPitch?.("");window.rdSyncPitchBars?.();}
  artEditorNewMode=false;
  pendingExtractedSkin="";
  stabilizeWeights=false;
  dotToggleMode=false;
  paintDotToggle();
  artistMixerSlots=Array.from({length:4},()=>({tag:"",weight:1,locked:false}));
  refreshArtistMixerOptions();
  t5Anchor=false;
  bgEnrich=true;
  paintT5Anchor();
  paintBgEnrich();
  chaosLocks.clear();
  paintChaosLocks();
  paintChaosNotice();
  charEditorNewMode=false;
  poseFavOnly=false;
  openCharFolders.clear();
  setAutoRoll(false);
  touchAssignments={b1:[],b2:[]};
  document.querySelectorAll(".section .chip.active, #rd-v30-detail .chip.active, .flow-refine-drawer .chip.active").forEach(chip=>{
    chip.classList.remove("active");
    chip.removeAttribute("data-who");
  });
  for(const id of ["pose-search",...Object.values(CUSTOM_TAG_IDS)])document.getElementById(id).value="";
  for(const [id,value] of Object.entries(DEFAULT_SLIDER_VALUES)){
    document.getElementById("rng-"+id).value=value;
  }
  for(const id of ["helpless-fold","common-outfit-fold","history-fold","male-custom-fold","custom-tags-fold","cloth-detail-fold"]){
    document.getElementById(id).open=false;
  }
  paintStabilizeWeights();
  paintArtStyles();
  syncArtEditorFromSelection();
  paintArtResult();
  paintCharacters("",{onlyOpenSelected:true});
  onCharChanged();
  updateSliderLabels();
  updateOptionsByCount();
  syncFavButtons();
  window.rdMb401Codex?.clearActiveCustom?.();
  window.rdMb401Codex?.clearAllRefineTags?.({silent:true});
  window.rdMb401Codex?.clearTabTags?.();
  window.rdMb401Codex?.resetCastSlots?.();
  updateAllDynamicFilters();
  generate();
  window.rdSyncCanvasDock?.();
  for(const id of [...V356_NOTICE_IDS,...V3581_NOTICE_IDS,"cine-frame-notice","bg-enrich-notice"])paintUiNotice(id,"");
};

window.clearHistory=async function(){
  try{if(!localStorage.getItem(HISTORY_KEY))return;}catch(_){return;}
  if(!await rdConfirm({title:"삭제 확인",body:"최근 복사 기록을 모두 삭제할까요?",confirmText:"삭제",danger:true}))return;
  if(!writeStorageWithUndo(HISTORY_KEY,null,{remove:true,viewOnly:true}))return;
  paintHistory();
};
/* v3.30.0 UX LOGIC */
function updateStepCompletion() {
  const steps = {
    'step-1': () => Boolean(selectedArtId && getActiveSingle('group-char')),
    'step-2': () => getActiveSingle('group-pose-preset'),
    'step-3': () => getActiveSingle('group-place'),
  };

  const navButtons = document.querySelectorAll('.step-nav button');
  navButtons.forEach((btn, idx) => {
    const stepId = `step-${idx + 1}`;
    if (steps[stepId] && steps[stepId]()) {
      btn.classList.add('done');
    } else {
      btn.classList.remove('done');
    }
  });
}

function injectNextStepGuides() {
  const flow = [
    { id: 'step-1', next: 'step-2', label: '2. 체위·접촉 설정으로 이동' },
    { id: 'step-2', next: 'step-3', label: '3. 수위·환경 설정으로 이동' },
    { id: 'step-3', next: 'step-4', label: '4. 완성 프롬프트 확인으로 이동' },
  ];

  flow.forEach(item => {
    const section = document.getElementById(item.id);
    if (!section) return;
    section.querySelector('.next-step-link')?.remove();

    const link = document.createElement('div');
    link.className = 'next-step-link';
    const label=document.createElement("span");label.textContent=item.label;
    const arrow=document.createElement("i");arrow.textContent="↓";
    link.append(label,arrow);
    link.onclick = () => jumpToStep(item.next);
    section.appendChild(link);
  });
}


// Backup notices use the app overlay; close native settings before showing one.
function closeSettingsForBackupNotice(){
  document.querySelector("dialog.mb334-set-dialog[open]")?.close();
}
// Project scenes reference gallery IDs. Image bytes stay in the gallery store.
const PROJECT_KEY="mb_projects_v1";
function validProjects(rows){
  if(!Array.isArray(rows)||rows.length>100)return false;
  const ids=new Set();
  for(const p of rows){
    if(!isBackupRecord(p)||typeof p.id!=="string"||!/^pr_[0-9a-f]{32}$/.test(p.id)||ids.has(p.id)||
       typeof p.name!=="string"||!p.name.trim()||p.name.length>48||typeof p.note!=="string"||p.note.length>300||
       !Number.isSafeInteger(p.updated)||p.updated<0||p.updated>8640000000000000||
       !Array.isArray(p.links)||p.links.length>500||!p.links.every(v=>Number.isSafeInteger(v)&&v>0)||
       !validateSavedState(p.state)||p.state.schemaVersion!==2)return false;
    ids.add(p.id);
  }
  const secret=localStorage.getItem("rd_nai_key_v1");
  return !secret||secret.length<8||!JSON.stringify(rows).includes(secret);
}
function projectRows(){
  const raw=localStorage.getItem(PROJECT_KEY);
  const rows=raw===null?[]:JSON.parse(raw);
  if(!validProjects(rows))throw new Error("프로젝트 저장 내용을 확인해 주세요.");
  return rows;
}
async function collectBackupSettings(){
  const artistThumbs=await rd210ExportThumbs();
  const cardCovers=await cardThumbs.backup(),labSets=readLabSets();
  const appExtras={};
  for(const ek of BACKUP_V3_EXTRA_KEYS){try{const v=localStorage.getItem(ek);if(v!==null)appExtras[ek]=v;}catch(_){}}
  try{appExtras.mb_refine_overrides_v1??=localStorage.getItem("mb_refine_overrides_v1")??"{}";}catch(_){appExtras.mb_refine_overrides_v1??="{}";}
  const data={version:(document.querySelector("meta[name=rd-version]")?.content||"4.0.9"),backupSchema:3,cardCovers,labSets,artStyles:readArtStyles(),artistVault:readArtistVault(),charCustom:readCharCustom(),favorites:readFavorites(),presets:readPresets(),sequence:serializeSequenceForStorage(),mixRecipes:rd210ReadRecipes(),promptOverrides:readPromptOverrides(),artistThumbs,appExtras,timestamp:new Date().toISOString()};
  data.projects=projectRows();
  const dataPatch=readDataPatch();if(dataPatch)data.dataPatch=dataPatch;
  data.checksum=computeBackupChecksum(data);
  return data;
}
window.exportSettings=async function(){
  let data;
  try{data=await collectBackupSettings();}
  catch(e){closeSettingsForBackupNotice();await rdAlert({title:"백업 오류",body:e.message});return;}
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const fname=`NAI_Builder_Backup_${new Date().toISOString().slice(0,10)}.json`;
  const ok=await window.rdSaveBlobFile(blob,fname,"application/json");
  if(!ok)window.rdToast?.("백업 파일 저장에 실패했어요.","warn");
};
function validateSavedState(st){
  const record=isBackupRecord;
  const strings=value=>Array.isArray(value)&&value.every(v=>typeof v==="string");
  if(!record(st))return false;
  if(!["count","artId","style","char","pose","phase","artIndex","artBase","shot","tough","body","tier","cloth","lens","angle","closeup","stabilizeWeights","gachaStyle","commonOutfit","maleBuild","maleSize","customTags","exprMode","exprIdx","maleHeadOut","femaleFocusCrop","chaosLocks","gaze","extremity","t5Anchor","femaleHand","maleQuick","outfitAddons","skinBalance","cineFrame","bgEnrich","closeupScope","shotVariation","insertState"].some(k=>k in st))return false;
  if("schemaVersion" in st&&![1,2].includes(st.schemaVersion))return false;
  if("closeupScope" in st&&!["tight","full_tight"].includes(st.closeupScope))return false;
  if("shotVariation" in st&&typeof st.shotVariation!=="string")return false;
  if("insertState" in st&&!["inserted","pulled_out"].includes(st.insertState))return false;
  for(const k of ["artId","count","char","style","skin","body","scenario","palette","phase","pose","shot","lens","angle","closeup","distance","place","light","artPaste","artNeg","artSkin","artBase","exprMode"])
    if(k in st&&typeof st[k]!=="string")return false;
  for(const k of ["tough","overlay","cloth","helpless","bind","detailFocus","skinDetail","fluids","artArtists","artQuality"])
    if(k in st&&!strings(st[k]))return false;
  for(const key of ["commonOutfit","maleBuild","maleSize"]){
    if(key in st&&typeof st[key]!=="string")return false;
  }
  if("customTags" in st&&(!record(st.customTags)||
    Object.keys(CUSTOM_TAG_IDS).some(key=>!Object.hasOwn(st.customTags,key)||typeof st.customTags[key]!=="string")))return false;
  if("touchAssignments" in st&&(!record(st.touchAssignments)||!strings(st.touchAssignments.b1)||!strings(st.touchAssignments.b2)))return false;
  for(const k of ["autoRollTouch","dotToggleMode","artOn","stabilizeWeights","maleHeadOut","femaleFocusCrop","t5Anchor","bgEnrich"])if(k in st&&typeof st[k]!=="boolean")return false;
  if("gaze" in st&&!(st.gaze===""||GAZE_CHIPS.some(([tag])=>tag===st.gaze)))return false;
  if("extremity" in st&&(!strings(st.extremity)||st.extremity.some(value=>!EXTREMITY_CHIPS.some(([tag])=>tag===value))))return false;
  if("chaosLocks" in st&&(!strings(st.chaosLocks)||st.chaosLocks.some(key=>!LOCK_KEYS.includes(key))))return false;
  for(const [key,registry] of [["femaleHand",FEMALE_HAND_MAP],["maleQuick",MALE_QUICK_PRESETS],["skinBalance",SKIN_BALANCE_MODES],["cineFrame",CINE_FRAME_PRESETS]]){
    if(key in st&&(typeof st[key]!=="string"||(st[key]!==""&&!Object.hasOwn(registry,st[key]))))return false;
  }
  if("outfitAddons" in st&&(!strings(st.outfitAddons)||st.outfitAddons.some(id=>!Object.hasOwn(OUTFIT_ADDON_MAP,id))))return false;
  /* v2.9: 가챠 폐기 — 예전 기록의 gachaStyle 값은 검사·적용하지 않고 무시 */
  if("artIndex" in st&&!Number.isInteger(st.artIndex))return false;
  for(const [k,min,max] of [["tier",3,6],["fluidIdx",0,4],["exprIdx",0,5],["sweatIdx",0,4],["motionIdx",0,3],["toneIdx",0,4]]){
    if(k in st&&(!["number","string"].includes(typeof st[k])||String(st[k]).trim()===""||!Number.isInteger(Number(st[k]))||+st[k]<min||+st[k]>max))return false;
  }
  return true;
}

function restoreBackup(data,validateOnly=false){
  const record=isBackupRecord;
  const strings=value=>Array.isArray(value)&&value.every(v=>typeof v==="string");
  const reject=()=>{throw new Error("올바른 백업 데이터가 필요합니다.");};
  if(!record(data))reject();
  if(data.backupSchema===3&&typeof data.checksum==="string"){
    if(data.checksum!==computeBackupChecksum(data))reject();
  }
  const hasArt=Object.hasOwn(data,"artStyles");
  const hasOldArt=Object.hasOwn(data,"customArt");
  const hasPresets=Object.hasOwn(data,"presets");
  const hasVault=Object.hasOwn(data,"artistVault");
  const hasChars=Object.hasOwn(data,"charCustom");
  const hasFavorites=Object.hasOwn(data,"favorites");
  const hasSequence=Object.hasOwn(data,"sequence");
  if(!hasArt&&!hasOldArt&&!hasPresets&&!hasVault&&!hasChars&&!hasFavorites&&!hasSequence)reject();
  const pending=[];
  if(Object.hasOwn(data,"labSets")){
    pending.push([LAB_SETS_KEY,JSON.stringify(checkedLabSets(data.labSets))]);
  }
  if(Object.hasOwn(data,"mixRecipes"))pending.push([MIX_RECIPES_KEY,JSON.stringify(rd210ValidateRecipes(data.mixRecipes))]);
  if(Object.hasOwn(data,"promptOverrides"))pending.push([PROMPT_OVERRIDES_KEY,JSON.stringify(normalizePromptOverrides(data.promptOverrides))]);
  if(Object.hasOwn(data,"dataPatch")){
    if(dataPatchGenerationBusy())throw new Error("생성 중에는 데이터 패치를 복구할 수 없습니다.");
    pending.push([DATA_PATCH_KEY,JSON.stringify(normalizeDataPatch(data.dataPatch))]);
  }
  if(hasFavorites){
    const favorites=data.favorites;
    if(!record(favorites)||!strings(favorites.chars)||!strings(favorites.poses))reject();
    pending.push([FAVORITES_KEY,JSON.stringify(favorites)]);
  }
  if(hasChars){
    const custom=data.charCustom;
    if(!record(custom)||!record(custom.overrides)||!strings(custom.deletedBuiltins))reject();
    for(const [id,item] of Object.entries(custom.overrides)){
      if(!id.trim()||!record(item))reject();
      for(const key of ["name","skinName","baseTags","skinTags","nudeTags"]){
        if(Object.hasOwn(item,key)&&typeof item[key]!=="string")reject();
      }
      if(Object.hasOwn(item,"defaultBody")&&!CHAR_BODY_VALUES.includes(item.defaultBody))reject();
    }
    pending.push([CHAR_CUSTOM_KEY,JSON.stringify(custom)]);
  }
  if(hasVault){
    if(!Array.isArray(data.artistVault))reject();
    const ids=new Set();
    for(const item of data.artistVault){
      if(!record(item)||typeof item.id!=="string"||!item.id.trim()||ids.has(item.id)||
        typeof item.tag!=="string"||typeof item.category!=="string"||typeof item.memo!=="string"||
        !Number.isFinite(item.weight)||item.weight<0.1||item.weight>3||
        typeof item.pinned!=="boolean")reject();
      ids.add(item.id);
    }
    const numbered=data.artistVault.filter(item=>Number.isInteger(item.no));
    // The 242-entry catalog used different numbers. Current partial backups retain their exact selection.
    const legacyCatalog=ARCA_ARTISTS_V29.length>0&&numbered.length>0&&numbered.every(item=>item.no>=1&&item.no<=242)&&
      numbered.some(item=>normArtistKey(item.tag)!==normArtistKey(ARCA_ARTISTS_V29[item.no-1]?.[1]));
    const vault=numbered.length&&!legacyCatalog?data.artistVault:(ARCA_ARTISTS_V29.length?mergeArcaArtists(data.artistVault):data.artistVault);
    pending.push([ARTIST_VAULT_KEY,JSON.stringify(vault)]);
  }
  if(hasArt){
    if(!Array.isArray(data.artStyles))reject();
    const ids=new Set();
    for(const item of data.artStyles){
      if(!record(item)||typeof item.id!=="string"||!item.id.trim()||ids.has(item.id)||
        typeof item.name!=="string"||typeof item.pos!=="string"||typeof item.neg!=="string"||
        ("skin" in item && typeof item.skin!=="string")||
        ("dotMode" in item && typeof item.dotMode!=="boolean"))reject();
      ids.add(item.id);
    }
    pending.push([ART_STYLES_KEY,JSON.stringify(data.artStyles)]);
  }
  if(hasOldArt){
    const art=data.customArt;
    if(!record(art)||!["on","artists","quality","paste","neg","skin","base"].some(k=>Object.hasOwn(art,k)))reject();
    if("on" in art&&typeof art.on!=="boolean")reject();
    for(const k of ["artists","quality"])if(k in art&&!strings(art[k]))reject();
    for(const k of ["paste","neg","skin","base"])if(k in art&&typeof art[k]!=="string")reject();
    if("slot" in art&&!Number.isInteger(art.slot))reject();
    pending.push(["nai_custom_art_v1",JSON.stringify(art)]);
    // Legacy v3.45 backups contain only customArt, not the old style-list key.
    // Translate their active artist stack into v2 without overwriting other entries.
    if(!hasArt){
      let retained=null;
      try{retained=JSON.parse(localStorage.getItem(ART_STYLES_KEY)||"null");}catch(e){}
      const styles=Array.isArray(retained)?retained.map(item=>({...item}))
        :DEFAULT_ART_STYLES.map(item=>({...item}));
      let legacyId=LEGACY_INDEX_IDS.includes(art.base)?art.base:
        (LEGACY_INDEX_IDS[art.slot]||"ba");
      if(!BUILTIN_STYLE_IDS.includes(legacyId))legacyId="ba";
      let idx=styles.findIndex(item=>item.id===legacyId);
      const source=idx>=0?styles[idx]:DEFAULT_ART_STYLES.find(item=>item.id===legacyId)||DEFAULT_ART_STYLES[0];
      const isActive=art.on===true;
      const rawPos=String(art.paste||[].concat(art.artists||[],art.quality||[]).join(", ")).trim();
      const pos=isActive?(rawPos||source.pos):source.pos;
      const neg=art.neg?appendStyleNeg(source.neg,String(art.neg)):source.neg;
      const skin=isActive?String(art.skin||""):source.skin;
      const item={...source,id:legacyId,pos,neg,skin,
        dotMode:legacyId==="dot"||/pixel_art|pixel art/i.test(pos)};
      if(idx>=0)styles[idx]=item;
      else styles.push(item);
      pending.push([ART_STYLES_KEY,JSON.stringify(styles)]);
    }
  }
  if(hasPresets){
    if(!Array.isArray(data.presets)||(!hasArt&&!hasOldArt&&!hasVault&&!hasChars&&!hasFavorites&&!hasSequence&&!data.presets.some(Boolean)))reject();
    for(const slot of data.presets){
      if(slot===null)continue;
      if(!record(slot)||!record(slot.state)||("name" in slot&&typeof slot.name!=="string"))reject();
      if(!validateSavedState(slot.state))reject();
    }
    pending.push(["nai_v5_gem_presets_v310",JSON.stringify(data.presets)]);
  }
  if(hasSequence){
    if(!validSequenceBackup(data.sequence))reject();
    pending.push([SEQUENCE_KEY,JSON.stringify(sequenceBackupPayload(data.sequence))]);
  }
  if(record(data.appExtras)){
    const ALLOW_EXTRAS=new Set(BACKUP_V3_EXTRA_KEYS);
    for(const [ek,ev] of Object.entries(data.appExtras)){
      if(ek==="mb_refine_overrides_v1"){
        if(typeof ev!=="string"||ev.length>200000)reject();
        let map;
        try{map=JSON.parse(ev);}catch(_){reject();}
        if(!record(map))reject();
        for(const [id,entry] of Object.entries(map)){
          if(!id.includes("::")||!record(entry))reject();
          if(Object.hasOwn(entry,"val")){
            if(typeof entry.val!=="string"||Object.keys(entry).length!==1)reject();
          }else if(!strings(entry.addTags)||!strings(entry.removeTags))reject();
        }
      }
      if(!ALLOW_EXTRAS.has(ek)||typeof ev!=="string")continue;
      const maxLen=ek==="mb513_scene_presets_v1"?1000000:200000;
      if(ev.length>maxLen){if(ek==="mb513_scene_presets_v1")reject();continue;}
      if(ek==="mb_custom_chips_v1"||ek==="mb_custom_chips_active_v1"||ek==="mb_refine_tags_active_v1"||ek==="mb_cast_slots_v1"||ek==="mb_codex_recent_v1"||ek==="mb513_scene_presets_v1"||ek==="rd_recent_chars_v1"){
        try{if(!Array.isArray(JSON.parse(ev))){if(ek==="mb513_scene_presets_v1")reject();continue;}}catch(_){if(ek==="mb513_scene_presets_v1")reject();continue;}
      }else if(ek==="mb_shot_overrides_v1"||ek==="mb_refine_tag_overrides_v1"||ek==="mb_tag_cooccur_v1"||ek==="rd_android_haptic_v1"||ek==="mb_tab_tags_v1"||ek==="mb_hidden_builtins_v1"||ek==="mb513_user_tag_overrides_v1"){
        try{if(!record(JSON.parse(ev)))continue;}catch(_){continue;}
      }else if(ek==="mb_rel_mode_v1"){
        if(ev!=="mix"&&ev!=="tab")continue;
      }else if(ek==="mb_tab_sort_v1"){
        if(ev!=="pop"&&ev!=="recent"&&ev!=="ko")continue;
      }else if(ek==="rd_v5_transparent_v1"||ek==="rd_ob_motion_v1"){
        if(ev!=="0"&&ev!=="1")continue;
      }else if(ek==="rd_builder_last_tab_v1"){
        if(!ev||ev.length>64)continue;
      }
      pending.push([ek,ev]);
    }
  }
  if(Object.hasOwn(data,"projects")){
    if(!validProjects(data.projects))reject();
    pending.push([PROJECT_KEY,JSON.stringify(data.projects)]);
  }
  if(validateOnly)return pending.map(([key])=>key);
  const before=pending.map(([key])=>localStorage.getItem(key));
  let written=0;
  try{
    for(const [key,value] of pending){localStorage.setItem(key,value);written++;}
    if(hasArt||hasOldArt){try{localStorage.removeItem(STYLE_PACK_UC_V3361_KEY);localStorage.removeItem(STYLE_SKIN_CLEAN_V3363_KEY);}catch(_){}}
  }catch(error){
    for(let i=written-1;i>=0;i--){
      if(before[i]===null)localStorage.removeItem(pending[i][0]);
      else try{localStorage.setItem(pending[i][0],before[i]);}catch(_){}
    }
    throw error;
  }
}

// Validate every settings store before changing any of them. Keep the existing
// JSON importer independent of the additional gallery transaction.
async function prepareZipSettings(data){
  if((data?.backupSchema!==2&&data?.backupSchema!==3)||!Array.isArray(data.artStyles)||!data.charCustom||
     !data.favorites||!Array.isArray(data.presets)||!Array.isArray(data.artistVault)||
     !isBackupRecord(data.appExtras)||!("sequence" in data))throw new Error("설정 백업 항목이 누락됐어요.");
  const keys=restoreBackup(data,true);
  const photos=await rd210DecodeThumbs(data.artistThumbs);
  const covers=await cardThumbs.decode(data.cardCovers);
  return async commitGallery=>{
    const previous=new Map([...keys,STYLE_PACK_UC_V3361_KEY,STYLE_SKIN_CLEAN_V3363_KEY].map(k=>[k,localStorage.getItem(k)]));
    await rd210LoadThumbs();
    const oldPhotos=await rd210ThumbTx("readonly",s=>s.getAll()),oldCovers=await cardThumbs.list();
    let settingsWritten=false;
    try{
      await rd210ReplaceThumbs(photos);
      await cardThumbs.replace(covers);
      restoreBackup(data);
      settingsWritten=true;
      await commitGallery();
    }catch(error){
      const rollback=await Promise.allSettled([
        rd210ReplaceThumbs(oldPhotos),cardThumbs.replace(oldCovers),
        Promise.resolve().then(()=>{
          if(!settingsWritten)return;
          for(const k of previous.keys())localStorage.removeItem(k);
          for(const [k,v] of previous)if(v!==null)localStorage.setItem(k,v);
        })
      ]);
      if(rollback.some(r=>r.status==="rejected"))throw new Error("설정 되돌리기가 일부 실패했어요. 저장 공간을 확인하고 이전 백업을 보관하세요.");
      throw error;
    }
  };
}

window.importSettings=async function(input){
  const file=input?.files?.[0];if(!file)return;if(rd210ThumbWriting||rd210Importing||cardThumbs.writing()){window.rdToast?.("사진 저장이 끝난 뒤 복구해 주세요.","warn");input.value="";return;}rd210Importing=true;
  closeSettingsForBackupNotice();
  try{const data=JSON.parse(await file.text());
    if(!data||typeof data!=="object"||Array.isArray(data))throw new Error("올바른 백업 JSON 형식이 아니에요.");
    const sumParts=[];
    if(Array.isArray(data.artStyles))sumParts.push("화풍 "+data.artStyles.length+"종");
    if(Array.isArray(data.presets))sumParts.push("장면 프리셋 "+data.presets.filter(Boolean).length+"개");
    if(data.charCustom&&typeof data.charCustom==="object"){const ccMap=(data.charCustom.overrides&&typeof data.charCustom.overrides==="object")?data.charCustom.overrides:data.charCustom;sumParts.push("커스텀 캐릭터 "+Object.keys(ccMap).length+"명");}
    if(data.appExtras&&typeof data.appExtras==="object")sumParts.push("생성·앱 설정 포함");
    const ok=await rdConfirm({title:"백업 복구 확인",body:(sumParts.length?sumParts.join(" · ")+" 항목으로 현재 설정을 덮어씁니다.":"백업 파일로 현재 설정을 덮어씁니다.")+" (API 키는 변경되지 않아요)",confirmText:"복구 진행"});
    if(!ok)return;
    let old=null;if(Object.hasOwn(data,"dataPatch")){if(dataPatchGenerationBusy())throw new Error("생성 중에는 데이터 패치를 복구할 수 없습니다.");normalizeDataPatch(data.dataPatch);}if(Object.hasOwn(data,"mixRecipes"))rd210ValidateRecipes(data.mixRecipes);if(Object.hasOwn(data,"artistThumbs")){const rows=await rd210DecodeThumbs(data.artistThumbs);await rd210LoadThumbs();old=await rd210ThumbTx("readonly",s=>s.getAll());await rd210ReplaceThumbs(rows);}let oldCovers=null;
    try{
      if(Object.hasOwn(data,"cardCovers")){const rows=await cardThumbs.decode(data.cardCovers);oldCovers=await cardThumbs.list();await cardThumbs.replace(rows);}
      restoreBackup(data);
    }catch(e){if(oldCovers){try{await cardThumbs.replace(oldCovers);}catch(_){}}if(old){try{await rd210ReplaceThumbs(old);}catch(_){}}throw e;}await rdAlert({title:"안내",body:"설정 복구가 완료되었습니다!"});location.reload();}catch(e){await rdAlert({title:"복구 오류",body:"백업 파일을 복구하지 못했습니다. "+(e.message||"")});}finally{rd210Importing=false;input.value="";}
};
window.downloadSelfHTML=function(){
  window.rdV28CancelDialog?.();window.rdV28BeforeSave?.();
  clearTrayUndoNotice();
  window.rdFlowCloseRefineDrawer?.();
  const clone=document.documentElement.cloneNode(true);
  clone.querySelectorAll("[data-flow-search-hide]").forEach(n=>n.removeAttribute("data-flow-search-hide"));
  clone.removeAttribute("data-ob-reduced");clone.querySelectorAll("[data-ob-busy],[data-ob-success]").forEach(n=>{n.removeAttribute("data-ob-busy");n.removeAttribute("data-ob-success")});
  const cloneBody=clone.querySelector("body");
  if(cloneBody){for(const c of [...cloneBody.classList]){if(/^mb513-/.test(c)||c==="mb313-keyboard"||c==="mb5103-kbd-compact")cloneBody.classList.remove(c);}}
  clone.querySelectorAll("[data-rd-ephemeral],.wave-undo").forEach(n=>n.remove());
  clone.querySelectorAll(".wave-split").forEach(w=>{const b=w.firstElementChild;if(b&&!b.classList.contains("wave-pencil"))w.replaceWith(b);else w.remove();});
  clone.querySelectorAll(".hf015-legacy").forEach(n=>n.replaceWith(...n.childNodes));
  clone.querySelectorAll("[data-rd210-thumb-key],[data-rd210-photo-controls]").forEach(n=>n.remove());
  clone.querySelectorAll(".rd-v28-enter-left,.rd-v28-enter-right,.rd-v28-enter-up,.rd-v28-exit,.rd-v28-dragging,.rd-v28-return,.rd-v28-pulse,.rd-v28-image-loading,.rd-v28-image-ready,.rd-v28-image-error,.rd-v28-pip-in,.rd-v28-pip-out,.rd-v28-generating").forEach(n=>{for(const c of [...n.classList])if(c.startsWith("rd-v28-"))n.classList.remove(c);});
  // Runtime-only widgets must be created again at boot to restore listeners.
  clone.querySelector("#artist-mixer-fold")?.remove();
  clone.querySelector("#vault-az-bar")?.remove();
  clone.querySelector("#dot-toggle")?.remove();
  clone.querySelector("#rd-toasts")?.removeAttribute("popover");
  for(const id of [
    "output-blocks","history-list","out-briefing","copybar-text","copybar-slots","copybar-len","vault-list","vault-status",
    "group-style","group-char","group-common-outfit","char-edit-status","group-skin","group-cloth-state","group-pose-preset","group-shot","group-tough",
    "group-male-build","group-male-size","group-female-hand","group-male-quick","group-outfit-addon","group-skin-balance","group-mood-recipe","group-cine-frame"
  ])clone.querySelector("#"+id)?.replaceChildren();
  clone.querySelector("#common-outfit-fold")?.removeAttribute("open");
  clone.querySelector("#cloth-detail-fold")?.removeAttribute("open");
  const cloneClothBadge=clone.querySelector("#cloth-detail-badge");
  if(cloneClothBadge)cloneClothBadge.textContent="기본";
  paintV360Controls(clone,"tight","inserted","");
  for(const id of ["closeup-scope-bar","closeup-scope-notice","insert-state-bar",
    "insert-state-notice","btn-quick-full-tight"]){
    const element=clone.querySelector("#"+id);
    if(!element)continue;
    element.classList.add("hidden");
    if(id.endsWith("notice"))element.textContent="";
    if(id==="btn-quick-full-tight")element.setAttribute("aria-pressed","false");
  }
  clone.querySelectorAll(".chip").forEach(chip=>{
    if(chip.dataset.mb406OrigVal!==undefined){
      chip.dataset.val=chip.dataset.mb406OrigVal;
      chip.removeAttribute("data-mb406-orig-val");
    }
    chip.classList.remove("active","locked","dimmed","filtered","hidden","mb401-edited","wave-hidden");
    chip.removeAttribute("data-who");
    chip.setAttribute("aria-pressed","false");
  });
  for(const id of ["art-name","art-paste","art-neg","preset-name","pose-search","vault-input","vault-search",
    "char-edit-name","char-edit-base","char-edit-skin","char-edit-nude",...Object.values(CUSTOM_TAG_IDS)]){
    const el=clone.querySelector("#"+id);
    if(el){el.value="";el.textContent="";el.removeAttribute("value");}
  }
  paintV360Controls(clone,"tight","inserted","");
  for(const chip of clone.querySelectorAll("#group-lens .chip")){
    chip.classList.toggle("hidden",HIDDEN_LENSES.has(chip.dataset.val));
  }

  paintPoseVariationToggle(clone,false,false);
  const dotCk=clone.querySelector("#art-dot-mode");
  if(dotCk)dotCk.removeAttribute("checked");
  const fold=clone.querySelector("#art-fold");if(fold)fold.removeAttribute("open");
  clone.querySelector("#artist-vault-fold").removeAttribute("open");
  clone.querySelector("#artist-mixer-fold")?.removeAttribute("open");
  const mixSlots=clone.querySelector("#artist-mixer-slots");
  if(mixSlots){
    mixSlots.querySelectorAll("select").forEach(el=>{el.value="";el.querySelectorAll("option").forEach(o=>o.toggleAttribute("selected",o.value===""));});
    mixSlots.querySelectorAll('input[type="number"]').forEach(el=>{el.value="1";el.setAttribute("value","1");});
    mixSlots.querySelectorAll('button[id^="artist-mixer-lock-"]').forEach(el=>{el.textContent="🔓 잠금";el.setAttribute("aria-pressed","false");});
  }
  for(const id of ["artist-mixer-name","artist-mixer-paste"]){const field=clone.querySelector("#"+id);if(field){field.value="";field.textContent="";}}
  const mixPreview=clone.querySelector("#artist-mixer-preview");
  if(mixPreview)mixPreview.textContent="서로 다른 작가 4명을 선택해 주세요.";
  const mixSave=clone.querySelector("#artist-mixer-save");if(mixSave)mixSave.disabled=true;
  const mixStatus=clone.querySelector("#artist-mixer-status");if(mixStatus)mixStatus.textContent="";
  for(const id of ["char-fold","male-custom-fold","custom-tags-fold","cloth-detail-fold"])clone.querySelector("#"+id).removeAttribute("open");
  for(const id of ["helpless-fold","common-outfit-fold","history-fold"])clone.querySelector("#"+id).removeAttribute("open");
  clone.querySelectorAll(".corner-dock details").forEach(fold=>fold.removeAttribute("open"));
  clone.querySelector("#history-count").textContent="0건 ▾";
  clone.querySelector("#sequence-fold").removeAttribute("open");
  clone.querySelector("#sequence-badge").textContent="비활성";
  for(const id of ["sequence-tabs","copybar-seq"]){
    const node=clone.querySelector("#"+id);
    node.replaceChildren();
    node.classList.add("hidden");
  }
  for(const id of ["sequence-actions","sequence-stored-bar","sequence-notice","seq-notice-jump"]){
    clone.querySelector("#"+id).classList.add("hidden");
  }
  for(const id of ["sequence-stored-text","sequence-notice-text","seq-notice-jump"]){
    clone.querySelector("#"+id).textContent="";
  }
  paintUndoButton(clone,0);
  clearTrayUndoNotice(clone);
  paintOcclusionViewer(null,clone);
  paintTokenGauge(clone,[]);
  clone.querySelector("#copybar").classList.remove("hidden");
  clone.querySelector("#copybar-slots").replaceChildren();
  clone.querySelector("#copybar-text").textContent="선택된 항목 없음";
  clone.querySelector("#copybar-len").textContent="0자";
  clone.querySelector(".cloth-clear-btn").classList.remove("hidden");
  clone.querySelector("#art-result").textContent="그림체 미선택 · 기본 UC: 공통 UC";
  for(const id of ["char-auto","pose-auto"]){
    clone.querySelector("#"+id+"-bar").classList.add("hidden");
    clone.querySelector("#"+id+"-text").textContent="";
  }
  for(const id of ["common-outfit-badge","male-custom-badge","custom-tags-badge",
    "gaze-limit-notice","extremity-limit-notice","tough-limit-notice","cine-frame-notice","solo-tough-notice",
    "fluid-zero-notice","place-notice","hint-tough","bg-enrich-notice",...V356_NOTICE_IDS,...V3581_NOTICE_IDS])paintUiNotice(id,"",clone);
  clone.querySelector("#skin-balance-desc").textContent=SKIN_BALANCE_DEFAULT.desc;
  clone.querySelector("#helpless-fold-count").textContent="세부 0개 ▾";
  paintT5Anchor(clone.querySelector("#t5-anchor-toggle"),false);
  paintBgEnrich(clone.querySelector("#bg-enrich-toggle"),true);
  clone.querySelector("#wrap-gaze").classList.remove("hidden");
  clone.querySelector("#wrap-extremity").classList.remove("hidden");
  clone.querySelector("#wrap-female-hand").classList.remove("hidden");
  const seqIntro=clone.querySelector("#seq-intro-mode");
  seqIntro.value="same";
  for(const option of seqIntro.options)option.toggleAttribute("selected",option.value==="same");
  for(const button of clone.querySelectorAll(".custom-quick-bar button")){
    button.classList.remove("on");
    button.setAttribute("aria-pressed","false");
  }
  clone.querySelector("#expr-hideface-notice").classList.add("hidden");
  for(const [id,value] of Object.entries(DEFAULT_SLIDER_VALUES)){
    const slider=clone.querySelector("#rng-"+id);
    slider.value=value;
    slider.setAttribute("value",value);
  }
  updateSliderLabels(clone);
  paintAutoRollToggle(clone,false);
  clone.querySelectorAll(".step-nav button.done").forEach(button=>button.classList.remove("done"));
  showPane("pose",clone);
  clone.querySelector("#badge-step2").textContent="인원 미선택";
  const bodySelect=clone.querySelector("#char-edit-body");
  for(const option of bodySelect.options)option.toggleAttribute("selected",option.value==="medium");
  bodySelect.value="medium";
  clone.querySelector("#char-delete").setAttribute("disabled","");
  clone.querySelector("#male-custom-controls").classList.add("hidden");
  clone.querySelector("#male-custom-notice").classList.remove("hidden");
  for(const kind of ["pose"]){
    clone.querySelector("#"+kind+"-fav-only").setAttribute("aria-pressed","false");
    const button=clone.querySelector("#"+kind+"-fav-toggle");
    button.setAttribute("disabled","");
    button.setAttribute("aria-pressed","false");
    button.textContent="☆ 즐겨찾기";
  }

  paintDotToggle(clone);
  for(const [id,label] of [["copybar-btn","복사"],["copybar-char-uc","개별UC"],["copybar-all","메모용 전체"]]){
    const button=clone.querySelector("#"+id);
    button.classList.remove("done","copied");
    button.removeAttribute("data-copy-key");
    button.dataset.copyLabel=label;
    button.textContent=label;
    button.classList.toggle("hidden",id==="copybar-char-uc");
    button.disabled=true;
  }
  clone.querySelector("#copybar-len").classList.remove("done");
  for(const id of ["out-scene-story","custom-tags-notice","manual-edit-notice","pose-filter-empty",
    "active-tray","chaos-lock-notice","male-head-out-notice","param-guide","cine-frame-candidates"]){
    const el=clone.querySelector("#"+id);
    el.replaceChildren();
    el.classList.add("hidden");
  }
  paintChaosLocks(clone,new Set());
  const quickBar=clone.querySelector("#cloth-quick-bar");
  quickBar.classList.add("hidden");
  quickBar.replaceChildren();
  const swClone=clone.querySelector("#stabilize-weights");if(swClone)swClone.hidden=true;
  const warn=clone.querySelector("#weight-warn");
  if(warn){warn.classList.add("hidden");warn.textContent="";}
  const htmlContent="<!DOCTYPE html>\n"+clone.outerHTML;
  const blob=new Blob([htmlContent],{type:"text/html;charset=utf-8"});
  window.rdSaveBlobFile(blob,"My_Builder_v@@MB_VERSION@@.html","text/html");
};

const CHAR_FOLDERS=[
  {key:"zzz",label:"젠레스 존 제로 (ZZZ)"},
  {key:"hsr",label:"붕괴: 스타레일 (HSR)"},
  {key:"ef",label:"명일방주: 엔드필드"},
  {key:"wuwa",label:"명조: 워더링 웨이브"},
  {key:"frieren",label:"장송의 프리렌"},
  {key:"csm",label:"체인소 맨"},
  {key:"kimetsu",label:"귀멸의 칼날"},
  {key:"jjk",label:"주술회전"},
  {key:"rezero",label:"Re:제로"},
  {key:"eva",label:"에반게리온"},
  {key:"custom",label:"내 커스텀 캐릭터"}
];
const CHAR_FACTION_GROUPS=[
  {label:"전체 · 작품별",options:[
    ["","전체 캐릭터"],["game:zzz","★ 젠레스 존 제로 (전체)"],["game:hsr","★ 붕괴: 스타레일 (전체)"],["game:ef","★ 명일방주: 엔드필드 (전체)"],
    ["game:wuwa","★ 명조: 워더링 웨이브 (전체)"],["game:frieren","★ 장송의 프리렌 (전체)"],["game:csm","★ 체인소 맨 (전체)"],
    ["game:kimetsu","★ 귀멸의 칼날 (전체)"],["game:jjk","★ 주술회전 (전체)"],["game:rezero","★ Re:제로 (전체)"],["game:eva","★ 에반게리온 (전체)"],["custom","★ 내 커스텀 캐릭터"]
  ]},
  {label:"젠레스 존 제로 (ZZZ)",options:[
    ["zzz:cunning","교활한 토끼굴 · 파에톤"],["zzz:victoria","빅토리아 하우스키핑"],["zzz:belobog","벨로보그 중공업"],
    ["zzz:neps","치안국 형사특수팀"],["zzz:calydon","칼리돈의 자손"],["zzz:section6","대공동 6과"],["zzz:obol","오볼로스 소대"],
    ["zzz:lyra","스타즈 오브 리라 · 모킹버드"],["zzz:yunkui","운규산"],["zzz:spook","괴담방 (Spook Shack)"],
    ["zzz:angels","망상의 천사"],["zzz:krampus","크람푸스"],["zzz:extra","3.x 신규 진영"]
  ]},
  {label:"붕괴: 스타레일 (HSR)",options:[
    ["hsr:express","은하열차"],["hsr:hunters","스텔라론 헌터"],["hsr:xianzhou","선주 연맹"],
    ["hsr:penacony","페나코니 · 기억/환락"],["hsr:genius","지니어스 클럽 · 우주정거장"],
    ["hsr:ipc","스타피스 컴퍼니"],["hsr:amphoreus","앰포리어스"]
  ]},
  {label:"명일방주: 엔드필드",options:[
    ["ef:endfield","엔드필드 공업 · 직속"],
    ["ef:z7","엔드필드 Z7 행동조"],
    ["ef:rhodes","로도스 아일랜드 파견"],
    ["ef:wuling","무릉 · 홍산과학원"],
    ["ef:allies","탈로스-II 협력 세력"]
  ]},
  {label:"명조: 워더링 웨이브",options:[
    ["wuwa:main","방랑자"],["wuwa:blackshores","검은 해안"],["wuwa:huanglong","황룡 · 금주"],
    ["wuwa:rinascita","리나시타 · 일곱 언덕"],["wuwa:fractsidus","잔성회"],["wuwa:lahairoi","라하이 로이"]
  ]},
  {label:"장송의 프리렌",options:[
    ["frieren:party","프리렌 일행"],["frieren:mages","마법사 · 마족"]
  ]},
  {label:"체인소 맨",options:[
    ["csm:public","공안 대마 특이과"],["csm:devils","악마 · 하이브리드"]
  ]},
  {label:"귀멸의 칼날",options:[
    ["kimetsu:corps","귀살대 · 주"],["kimetsu:demons","혈귀"]
  ]},
  {label:"주술회전",options:[
    ["jjk:tokyo","도쿄 주술고전"],["jjk:sorcerers","주술사 · 교토고"]
  ]},
  {label:"Re:제로",options:[
    ["rezero:emilia","에밀리아 진영"],["rezero:witches","마녀"],["rezero:royal","왕선 후보"]
  ]},
  {label:"에반게리온",options:[
    ["eva:nerv","NERV · 파일럿"]
  ]}
];
const openCharFolders=new Set();

function getCharGameKey(charObj){
  const faction=charObj?.faction||"custom";
  for(const prefix of ["zzz","hsr","ef","wuwa","frieren","csm","kimetsu","jjk","rezero","eva"]){
    if(faction.startsWith(prefix+":"))return prefix;
  }
  return "custom";
}


function paintCharacters(selected=getActiveSingle("group-char"),opts={}){
  const box=document.getElementById("group-char");
  const chars=getEffectiveCharacters();
  const all=Object.entries(chars); /* v2.4: 즐겨찾기 정렬 제거 (예전 즐겨찾기 데이터는 조용히 무시) */
  if(opts.onlyOpenSelected)openCharFolders.clear();
  if(chars[selected])openCharFolders.add(getCharGameKey(chars[selected]));
  box.replaceChildren();
  if(!all.length){
    const note=document.createElement("div");
    note.className="meta-line";
    note.textContent="등록된 캐릭터가 없습니다. 캐릭터를 추가하거나 기본 캐릭터를 복원하세요.";
    box.appendChild(note);
  }
  for(const {key,label} of CHAR_FOLDERS){
    const entries=all.filter(([,char])=>getCharGameKey(char)===key);
    if(!entries.length)continue;
    const details=document.createElement("details");
    details.className="char-folder";
    details.dataset.game=key;
    details.open=openCharFolders.has(key);
    const summary=document.createElement("summary");
    const title=document.createElement("span");
    title.className="char-folder-title";
    title.dataset.baseLabel=label;
    title.dataset.totalCount=String(entries.length);
    const meta=document.createElement("span");
    meta.className="char-folder-meta";
    const badge=document.createElement("span");
    badge.className="step-badge char-folder-active hidden";
    const arrow=document.createElement("span");
    arrow.setAttribute("aria-hidden","true");
    arrow.textContent="▾";
    meta.append(badge,arrow);
    summary.append(title,meta);
    const grid=document.createElement("div");
    grid.className="btn-group";
    for(const [id,char] of entries){
      const chip=document.createElement("div");
      chip.className="chip"+(id===selected?" active":"");
      chip.dataset.val=id;
      chip.dataset.charId=id;
      chip.dataset.faction=char.faction||"custom";
      chip.dataset.search=[char.name,char.baseTags||""].join(" ").toLowerCase();
      chip.textContent=char.name;
      grid.appendChild(chip);
      paintChip(chip);
    }
    details.append(summary,grid);
    details.addEventListener("toggle",()=>{
      if(!details.isConnected)return;
      if(details.open)openCharFolders.add(key);
      else openCharFolders.delete(key);
    });
    box.appendChild(details);
  }
  syncCharFolderBadges();
  applyCharFilter();
  syncFavButtons();
}

function syncCharFolderBadges(){
  const activeChar=getCurrentChar();
  const activeGame=activeChar?getCharGameKey(activeChar):"";
  for(const folder of document.querySelectorAll("#group-char .char-folder")){
    const badge=folder.querySelector(".char-folder-active");
    const selected=folder.dataset.game===activeGame;
    badge.classList.toggle("hidden",!selected);
    badge.textContent=selected?"선택: "+activeChar.name.split(" (")[0]:"";
  }
}


/* v2.4: '+ 캐릭터' 칩을 없애고, 편집 시트의 [＋ 새 캐릭터] 버튼이 같은 동작을 호출 */
function startNewCharacter(){
  pushUndo();
  charEditorNewMode=true;
  document.querySelectorAll("#group-char .chip").forEach(node=>node.classList.remove("active"));
  onCharChanged();
  syncCharFolderBadges();
  syncFavButtons();
  updateAllDynamicFilters();
  generate();
}

function syncCharEditorFromSelection() {
  const char = getCurrentChar();
  const skin = char && (char.skins.default || Object.values(char.skins)[0]);
  const values = {name:char?.name || "",defaultBody:char?.defaultBody || "medium",
    baseTags:char?.baseTags || "",skinTags:skin?.tags || "",nudeTags:skin?.nudeTags || ""};
  for (const [key,id] of Object.entries(CHAR_EDITOR_IDS)) document.getElementById(id).value = values[key];
  document.getElementById("char-delete").disabled = !char;
  document.getElementById("char-edit-status").textContent = char
    ? char.name+" · 기본 의상 편집" : charEditorNewMode ? "새 캐릭터의 이름과 태그를 입력하세요." : "캐릭터 미선택";
}

function saveCharEditor() {

  const values = Object.fromEntries(Object.entries(CHAR_EDITOR_IDS).map(([key,id])=>[key,document.getElementById(id).value.trim()]));
  values.name = values.name.slice(0,32);
  if(!values.name) {
    document.getElementById("char-edit-status").textContent = "캐릭터 이름을 입력해 주세요.";
    return;
  }
  const data = readCharCustom();
  let id = charEditorNewMode ? "" : getActiveSingle("group-char");
  if (!id) {
    id = "custom_" + Date.now() + "_" + Math.random().toString(36).slice(2,6);
    while (Object.hasOwn(data.overrides,id)) id += "_";
  }
  data.overrides[id] = {...data.overrides[id],...values};
  if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return;
  refreshCharacters(id);
  window.rdMb401Codex?.syncCharEditorChange?.(id,false);
  document.getElementById("char-edit-status").textContent = "저장 완료 · "+values.name;
}

async function deleteCharEditor() {
  const id = getActiveSingle("group-char");
  if (!id) return;
  const char = getCurrentChar();
  if (!char || !await rdConfirm({title:"삭제 확인",body:"'"+char.name+"' 캐릭터를 삭제할까요?",confirmText:"삭제",danger:true})) return;
  const data = readCharCustom();
  delete data.overrides[id];
  if (Object.hasOwn(CHARACTERS,id) && !data.deletedBuiltins.includes(id)) data.deletedBuiltins.push(id);
  if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return;
  window.rdMb401Codex?.syncCharEditorChange?.(id,true);
  refreshCharacters("");
}

async function restoreDefaultCharacters() {
  if (!await rdConfirm({title:"복원 확인",body:"기본 캐릭터를 초기값으로 복원할까요? 추가한 캐릭터는 유지됩니다.",confirmText:"복원",danger:true})) return;
  const data = readCharCustom();
  data.deletedBuiltins = [];
  for (const id of Object.keys(CHARACTERS)) delete data.overrides[id];
  if(!writeStorageWithUndo(CHAR_CUSTOM_KEY,data))return;
  refreshCharacters(getActiveSingle("group-char"));
}

function refreshCharacters(selected) {
  charEditorNewMode = false;
  paintCharacters(selected);
  onCharChanged();
  updateAllDynamicFilters();
  generate();
}

function bootTrackB() {
  for (const [id, options] of [["group-common-outfit",COMMON_OUTFITS],["group-male-build",MALE_BUILD_MAP],["group-male-size",MALE_SIZE_MAP]]) {
    const box = document.getElementById(id);
    box.replaceChildren();
    for (const [key, spec] of Object.entries(options)) {
      const chip = document.createElement("div");
      chip.className = "chip";
      chip.dataset.val = key;
      chip.textContent = spec.name || spec.ko + " (" + spec.en + ")";
      box.appendChild(chip);
      paintChip(chip);
    }
  }
  paintCharacters("");
  document.getElementById("group-char").addEventListener("click", event => {
    const chip = event.target.closest(".chip");
    if (!chip || chip.classList.contains("filtered")) return;
    pushUndo();
    const next = chip.dataset.charId && !chip.classList.contains("active") ? chip : null;
    charEditorNewMode = false;
    document.querySelectorAll("#group-char .chip").forEach(node=>node.classList.toggle("active",node===next));
    onCharChanged();
    syncCharFolderBadges();
    syncFavButtons();
    updateAllDynamicFilters();
    generate();
  });
  document.getElementById("char-save").addEventListener("click",saveCharEditor);
  document.getElementById("char-delete").addEventListener("click",deleteCharEditor);
  document.getElementById("char-restore").addEventListener("click",restoreDefaultCharacters);
  for (const id of Object.values(CUSTOM_TAG_IDS)) {
    const input = document.getElementById(id);
    input.addEventListener("focus",()=>pushUndo());
    input.addEventListener("input",()=>{
      updateAllDynamicFilters();
      generate();
    });
  }
}

function hasMalePartner(count){return /^1:[1-5]$/.test(count);}

function updateMaleCustomControls() {
  const count = getActiveSingle("group-count");
  const hasMale=hasMalePartner(count);
  document.getElementById("male-custom-controls").classList.toggle("hidden",!hasMale);
  document.getElementById("male-custom-notice").classList.toggle("hidden",hasMale);
  document.getElementById("wrap-touch-all").hidden=count==="tentacles";
}

renderTouchLibrary();
const artExtractBtn=document.getElementById("art-extract");
artExtractBtn.addEventListener("click",extractArt);
document.getElementById("art-save").addEventListener("click",saveArtStyle);
document.getElementById("art-delete").addEventListener("click",deleteArtStyle);
document.getElementById("art-restore").addEventListener("click",restoreDefaultArtStyles);

const STYLE_SEED_KEY="nai_v366_styles_seeded";
const STYLE_PACK_V336_SEED_KEY="nai_v336_stylepack_seeded";
function seedV336StylePackOnce(){
  try{if(localStorage.getItem(STYLE_PACK_V336_SEED_KEY)==="1")return;}catch(_){return;}
  const styles=readArtStyles().map(s=>({...s}));
  const have=new Set(styles.map(s=>s?.id).filter(Boolean));
  let changed=false;
  for(const def of DEFAULT_ART_STYLES){
    if(!have.has(def.id)){styles.push({...def});have.add(def.id);changed=true;}
  }
  const bi=styles.findIndex(s=>s?.id==="ba");
  if(bi>0){styles.unshift(styles.splice(bi,1)[0]);changed=true;}
  if(!changed||safeSetStorage(ART_STYLES_KEY,JSON.stringify(styles),{silent:true})){
    safeSetStorage(STYLE_PACK_V336_SEED_KEY,"1",{silent:true});
  }
}
const STYLE_PACK_UC_V3361_KEY="nai_v3361_stylepack_uc_synced";
function syncV3361StylePackUcOnce(){
  try{if(localStorage.getItem(STYLE_PACK_UC_V3361_KEY)==="1")return;}catch(_){return;}
  const defMap=new Map(DEFAULT_ART_STYLES.map(s=>[s.id,s]));
  const rawStyles=readArtStyles().map(s=>({...s}));
  const styles=rawStyles.filter(s=>!REMOVED_STYLE_IDS.includes(s?.id));
  let changed=styles.length!==rawStyles.length;
  for(const st of styles){
    const def=defMap.get(st?.id);
    if(!def||def.id==="ba")continue;
    if(def.neg&&def.neg!==NEGATIVE_BASE_PROMPT&&def.neg!==NEGATIVE_BA_PROMPT){
      const curNeg=String(st.neg||"").trim();
      if(!curNeg||curNeg===NEGATIVE_BASE_PROMPT||curNeg===NEGATIVE_BA_PROMPT){
        st.neg=def.neg;changed=true;
      }
    }
  }
  if(!changed||safeSetStorage(ART_STYLES_KEY,JSON.stringify(styles),{silent:true})){
    safeSetStorage(STYLE_PACK_UC_V3361_KEY,"1",{silent:true});
  }
}
const STYLE_SKIN_CLEAN_V3363_KEY="nai_v3363_skin_clean_v1";
function stripLegacyDefaultSkinV3363Once(){
  try{if(localStorage.getItem(STYLE_SKIN_CLEAN_V3363_KEY)==="1")return;}catch(_){return;}
  const styles=readArtStyles().map(s=>({...s}));
  const legacyNorm=LEGACY_DEFAULT_SKIN_TAGS.toLowerCase();
  let changed=false;
  for(const st of styles){
    if(!st||typeof st!=="object")continue;
    if(!BUILTIN_STYLE_IDS.includes(st.id)&&!(typeof st.id==="string"&&st.id.startsWith("png_")))continue;
    const cur=String(st.skin||"").trim();
    if(!cur)continue;
    const low=cur.toLowerCase();
    if(low===legacyNorm||
      (st.id==="v5_glossy_shadow"&&low==="shiny skin, soft skin, detailed skin")||
      (st.id==="v5_dark_silky_25d"&&low==="detailed skin texture, silky skin, soft skin")){
      st.skin="";changed=true;
    }
  }
  if(!changed||safeSetStorage(ART_STYLES_KEY,JSON.stringify(styles),{silent:true})){
    safeSetStorage(STYLE_SKIN_CLEAN_V3363_KEY,"1",{silent:true});
  }
}
function seedV366BuiltinStylesOnce(){
  try{if(localStorage.getItem(STYLE_SEED_KEY)==="1")return;}catch(_){return;}
  const styles=readArtStyles().map(s=>({...s}));
  let stylesChanged=false;
  /* v2.9: 렐라·아카쿠라 기본 화풍은 삭제됨 — 더 이상 시드하지 않음 */
  const styleOk=stylesChanged?safeSetStorage(ART_STYLES_KEY,JSON.stringify(styles)):true;
  if(styleOk)safeSetStorage(STYLE_SEED_KEY,"1");
}
function bootArt(){
  migrateArtStylesV29();
  seedV366BuiltinStylesOnce();
  seedV336StylePackOnce();
  syncV3361StylePackUcOnce();
  stripLegacyDefaultSkinV3363Once();
  try{navigator.storage?.persist?.().catch?.(()=>{});}catch(_){}
  readArtStyles();
  selectedArtId="";
  artEditorNewMode=false;
  paintArtStyles();
  syncArtEditorFromSelection();
  paintArtResult();
}
const SEQUENCE_KEY="nai_sequence_v1";
const MAX_SEQUENCE_CUTS=4;
const SEQUENCE_MODES=["","story","angle","custom"];
const SEQUENCE_COPY_KEYS=new Set(["메인","UC","여","여 UC",
  ...Array.from({length:5},(_,i)=>["남"+(i+1),"남"+(i+1)+" UC"]).flat()]);
let sequenceState={activeIndex:-1,mode:"",notice:"",cuts:[]};
let sequenceJump="";
let sequenceSaveFailed=false;

function cloneSequenceState(state=sequenceState){
  return structuredClone(state);
}

function activeSequenceCut(){
  return sequenceState.cuts[sequenceState.activeIndex]||null;
}

function exportManualEdits(){
  return structuredClone(Object.fromEntries(manualEdits));
}

function exportCopiedKeys(){
  return Object.fromEntries(copiedTextByKey);
}

function newSequenceCut(label,state){
  return {id:"cut_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2),
    label,state,manualEdits:{},copiedKeys:{},expectedCopyKeys:[]};
}

function syncActiveCutMeta(){
  const cut=activeSequenceCut();
  if(!cut)return;
  cut.manualEdits=exportManualEdits();
  cut.copiedKeys=exportCopiedKeys();
  cut.expectedCopyKeys=getActiveCopyPairs().map(([key])=>key);
}

function syncActiveCutFromBuilder(){
  const cut=activeSequenceCut();
  if(!cut)return;
  cut.state=captureState();
  syncActiveCutMeta();
}

function serializeSequenceForStorage(){
  return {mode:sequenceState.mode,cuts:sequenceState.cuts};
}

function validSequenceBackup(value){
  if(!isBackupRecord(value)||!Array.isArray(value.cuts)||value.cuts.length>MAX_SEQUENCE_CUTS)return false;
  if(Object.hasOwn(value,"mode")&&!SEQUENCE_MODES.includes(value.mode))return false;
  const ids=new Set();
  return value.cuts.every(cut=>{
    if(!isBackupRecord(cut)||typeof cut.id!=="string"||!cut.id.trim()||ids.has(cut.id)||
      typeof cut.label!=="string"||!cut.label.trim()||cut.label.length>16||
      !isBackupRecord(cut.state)||cut.state.schemaVersion!==2||Object.hasOwn(cut.state,"sequence")||
      !validateSavedState(cut.state)||!isBackupRecord(cut.manualEdits)||!isBackupRecord(cut.copiedKeys)||
      !Array.isArray(cut.expectedCopyKeys)||!cut.expectedCopyKeys.every(key=>SEQUENCE_COPY_KEYS.has(key)))return false;
    ids.add(cut.id);
    return Object.entries(cut.manualEdits).every(([key,edit])=>SEQUENCE_COPY_KEYS.has(key)&&
      isBackupRecord(edit)&&typeof edit.baseText==="string"&&typeof edit.editedText==="string")&&
      Object.entries(cut.copiedKeys).every(([key,text])=>SEQUENCE_COPY_KEYS.has(key)&&typeof text==="string");
  });
}

function sequenceBackupPayload(value){
  return {mode:value.mode||(value.cuts.length?"custom":""),cuts:value.cuts.map(cut=>({
    id:cut.id,label:cut.label,state:cut.state,manualEdits:cut.manualEdits,copiedKeys:cut.copiedKeys,
    expectedCopyKeys:[...new Set(cut.expectedCopyKeys)]
  }))};
}

function persistSequenceState(){
  try{
    if(sequenceState.cuts.length)localStorage.setItem(SEQUENCE_KEY,JSON.stringify(serializeSequenceForStorage()));
    else localStorage.removeItem(SEQUENCE_KEY);
    sequenceSaveFailed=false;
  }catch{
    sequenceSaveFailed=true;
  }
}

function syncSequenceFromRender(){
  if(!isRestoringState&&activeSequenceCut()){
    syncActiveCutFromBuilder();
    persistSequenceState();
    paintSequenceUI();
  }
}

function syncSequenceMetaFromEdit(){
  if(!activeSequenceCut())return;
  syncActiveCutMeta();
  persistSequenceState();
  paintSequenceUI();
}

function deactivateSequenceForLoad(){
  if(!activeSequenceCut())return;
  syncActiveCutFromBuilder();
  sequenceState.activeIndex=-1;
  sequenceState.notice="";
  sequenceJump="";
  persistSequenceState();
}

function isCutCopyDone(cut,index){
  if(index===sequenceState.activeIndex){
    const pairs=getActiveCopyPairs();
    return pairs.length>0&&pairs.every(([key,text])=>isSlotCopied(key,text));
  }
  return cut.expectedCopyKeys.length>0&&cut.expectedCopyKeys.every(key=>Boolean(cut.copiedKeys[key]));
}

function paintSequenceUI(){

  const index=sequenceState.activeIndex, cuts=sequenceState.cuts;
  const active=Boolean(activeSequenceCut());
  const stored=!active&&cuts.length>0;
  document.getElementById("sequence-badge").textContent=active?
    (index+1)+"/"+cuts.length+"컷":stored?"보관 "+cuts.length+"컷":"비활성";
  document.getElementById("sequence-stored-bar").classList.toggle("hidden",!stored);
  document.getElementById("sequence-stored-text").textContent=stored?"이전에 저장된 시퀀스 "+cuts.length+"컷이 있어요.":"";
  document.getElementById("sequence-actions").classList.toggle("hidden",!active);
  document.getElementById("seq-sync-common").disabled=!active||cuts.length<2;
  document.getElementById("seq-move-prev").disabled=index<=0;
  document.getElementById("seq-move-next").disabled=!active||index>=cuts.length-1;
  const done=active?cuts.map(isCutCopyDone):[];
  for(const id of ["sequence-tabs","copybar-seq"]){
    const box=document.getElementById(id);
    const focused=box.contains(document.activeElement);
    const isTabList=id==="sequence-tabs";
    box.classList.toggle("hidden",!active);
    box.replaceChildren();
    if(!active)continue;
    cuts.forEach((cut,i)=>{
      const button=document.createElement("button");
      button.type="button";
      button.className="slot-btn seq-tab";
      button.classList.toggle("on",index===i);
      button.classList.toggle("done",done[i]);
      button.textContent=(isTabList?cut.label:"컷 "+(i+1))+(done[i]?" ✓":"");
      button.setAttribute("aria-label","컷 "+(i+1)+" · "+cut.label+(done[i]?" · 복사 완료":""));
      if(isTabList){
        button.setAttribute("role","tab");
        button.setAttribute("aria-selected",String(index===i));
        button.setAttribute("aria-controls","output-blocks");
        button.tabIndex=index===i?0:-1;
      }else button.setAttribute("aria-pressed",String(index===i));
      button.addEventListener("click",()=>selectSequenceCut(i));
      box.appendChild(button);
      if(index===i&&focused)button.focus({preventScroll:true});
    });
  }
  const notice=[sequenceState.notice,sequenceSaveFailed?"브라우저에 시퀀스를 저장하지 못했어요. 설정 백업으로 보관할 수 있어요.":""]
    .filter(Boolean).join(" ");
  document.getElementById("sequence-notice").classList.toggle("hidden",!notice);
  document.getElementById("sequence-notice-text").textContent=notice;
  const jump=document.getElementById("seq-notice-jump");
  jump.classList.toggle("hidden",!sequenceJump);
  jump.textContent=sequenceJump==="group-count"?"1-2. 인원 선택으로 이동 ↑":
    sequenceJump==="group-pose-preset"?"체위 선택으로 이동 ↑":"";
}

function setSequenceNotice(text,jump=""){
  sequenceState.notice=text;
  sequenceJump=jump;
  paintSequenceUI();
}

function selectSequenceCut(nextIndex,force=false){
  if(!Number.isInteger(nextIndex)||nextIndex<0||nextIndex>=sequenceState.cuts.length)return;
  if(sequenceState.activeIndex===nextIndex&&!force)return;
  syncActiveCutFromBuilder();
  sequenceState.activeIndex=nextIndex;
  sequenceJump="";
  const target=activeSequenceCut();
  applyState(target.state,{manualEdits:target.manualEdits,copiedKeys:target.copiedKeys,fromSequenceSwitch:true});
  persistSequenceState();
  paintSequenceUI();
}

function addCurrentCutToSequence(){
  if(!hasAnySelection()){
    setSequenceNotice("먼저 위에서 항목을 1개 이상 선택해 주세요.");
    return;
  }
  if(sequenceState.cuts.length>=MAX_SEQUENCE_CUTS){
    setSequenceNotice("시퀀스는 최대 4컷까지 담을 수 있어요.");
    return;
  }
  pushUndo();
  syncActiveCutFromBuilder();
  const usedLabels=new Set(sequenceState.cuts.map(cut=>cut.label));
  const label=Array.from({length:MAX_SEQUENCE_CUTS},(_,index)=>"컷 "+(index+1))
    .find(name=>!usedLabels.has(name));
  sequenceState.cuts.push(newSequenceCut(label,captureState()));
  sequenceState.activeIndex=sequenceState.cuts.length-1;
  sequenceState.mode="custom";
  syncActiveCutMeta();
  setSequenceNotice("");
  persistSequenceState();
  paintSequenceUI();
}

function generateSequence(mode){
  const base=captureState();
  if(!base.count){
    setSequenceNotice("먼저 1-2. 등장 인원을 선택해 주세요.","group-count");
    return;
  }
  if(!base.pose){
    setSequenceNotice("체위를 선택해 주세요.","group-pose-preset");
    return;
  }
  const result=mode==="story"?buildStorySequence(base):buildMultiAngleSequence(base);
  if(!result||result.cuts.length<2){
    setSequenceNotice("이 체위에 적용할 수 있는 샷이 충분하지 않아요.");
    return;
  }
  pushUndo();
  sequenceState={activeIndex:-1,mode,notice:result.notice,cuts:result.cuts};
  document.getElementById("sequence-fold").open=true;
  selectSequenceCut(0);
}

function moveSequenceCut(delta){
  const index=sequenceState.activeIndex,next=index+delta;
  if(!activeSequenceCut()||next<0||next>=sequenceState.cuts.length||next===index)return;
  pushUndo();
  const cuts=sequenceState.cuts;
  [cuts[index],cuts[next]]=[cuts[next],cuts[index]];
  sequenceState.activeIndex=next;
  persistSequenceState();
  paintSequenceUI();
}

function deleteActiveSequenceCut(){
  if(!activeSequenceCut())return;
  pushUndo();
  const index=sequenceState.activeIndex;
  sequenceState.cuts.splice(index,1);
  sequenceState.activeIndex=-1;
  if(sequenceState.cuts.length){
    selectSequenceCut(Math.min(index,sequenceState.cuts.length-1));
  }else{
    sequenceState.mode="";
    sequenceState.notice="";
    sequenceJump="";
    persistSequenceState();
    paintSequenceUI();
  }
}

function resetSequenceState(){
  sequenceState={activeIndex:-1,mode:"",notice:"",cuts:[]};
  sequenceJump="";
  persistSequenceState();
  paintSequenceUI();
}

function clearSequence(){
  if(!sequenceState.cuts.length)return;
  pushUndo();
  resetSequenceState();
}

function syncCommonToAllCuts(){
  if(!activeSequenceCut()||sequenceState.cuts.length<2)return;
  pushUndo();
  syncActiveCutFromBuilder();
  const src=activeSequenceCut().state;
  const common=["artId","style","stabilizeWeights","t5Anchor","skinBalance","char","body","skin","commonOutfit","outfitAddons",
    "maleBuild","maleSize","femaleFocusCrop","maleQuick","customTags","bgEnrich"];
  const placeKind=sequencePlaceKind(src.place);
  const skipped=[];
  let updated=0;
  sequenceState.cuts.forEach((cut,index)=>{
    if(index===sequenceState.activeIndex)return;
    const state=cut.state;
    const before=JSON.stringify(state);
    for(const key of common)state[key]=structuredClone(src[key]);
    const supported=supportedClothForCut(state);
    state.cloth=(state.cloth||[]).filter(tag=>supported.has(tag));
    const pose=findPoseById(state.pose,state.count,state.phase);
    if(!src.place||isPlaceSceneCompatible(placeKind,poseScene(pose)))state.place=src.place;
    else skipped.push(index+1);
    if(isLightCompatibleWithPlace(src.light,state.place))state.light=src.light;
    else if(!isLightCompatibleWithPlace(state.light,state.place))state.light="";
    const shot=pose&&getShotsForPose(pose,state.count).find(item=>item.shotId===state.shot);
    sanitizeCutState(state,pose,shot);
    if(JSON.stringify(state)!==before){
      cut.manualEdits={};
      cut.copiedKeys={};
      cut.expectedCopyKeys=[];
      updated++;
    }
  });
  const suffix=skipped.length?" (컷 "+skipped.join(", ")+"은 체위-장소 호환을 위해 장소 유지)":"";
  persistSequenceState();
  setSequenceNotice(updated+"개 컷에 공통 설정을 동기화했어요."+suffix);
}

function bootSequence(){
  try{
    const stored=JSON.parse(localStorage.getItem(SEQUENCE_KEY)||"null");
    if(validSequenceBackup(stored))Object.assign(sequenceState,sequenceBackupPayload(stored));
  }catch{}
  document.getElementById("sequence-fold").open=false;
  const actions={
    "seq-auto-story":()=>generateSequence("story"),"seq-auto-angle":()=>generateSequence("angle"),
    "seq-add-cut":addCurrentCutToSequence,"seq-resume":()=>selectSequenceCut(0),
    "seq-discard-stored":clearSequence,"seq-sync-common":syncCommonToAllCuts,
    "seq-move-prev":()=>moveSequenceCut(-1),"seq-move-next":()=>moveSequenceCut(1),
    "seq-del-cut":deleteActiveSequenceCut,"seq-clear":clearSequence,
    "seq-notice-jump":()=>{
      if(!sequenceJump)return;
      if(sequenceJump==="group-pose-preset")showPane("pose");
      revealSelection(sequenceJump,"center");
    }
  };
  for(const [id,handler] of Object.entries(actions))document.getElementById(id).addEventListener("click",handler);
  document.getElementById("sequence-tabs").addEventListener("keydown",event=>{
    const count=sequenceState.cuts.length,index=sequenceState.activeIndex;
    if(!count||index<0)return;
    const next={ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[event.key];
    if(typeof next!=="number")return;
    event.preventDefault();
    selectSequenceCut(next);
  });
  paintSequenceUI();
}

const SEQ_EXTERNAL_FLUIDS = ["cum on body, cum on breasts","cumdrip, cum string"];
const SEQ_JUICE = "pussy juice stain, pussy juice trail";
const SEQ_SALIVA = "saliva trail, drooling";
const SEQ_PARTNER_FLUIDS = new Set(["cum in pussy","cum in ass","cum in mouth, facial",...SEQ_EXTERNAL_FLUIDS]);
const SEQ_LOWER_FLUIDS = new Set(["cum in pussy","cum in ass",SEQ_JUICE,"female ejaculation"]);
const SEQ_FACE_FLUIDS = new Set(["cum in mouth, facial",SEQ_SALIVA]);

function filterSequenceFluids(fluids,pose,shot,count,isAfterSex,extra){
  const disallowed=new Set([...(pose.disallowedFluids||[]),...extra]);
  return [...new Set(fluids)].filter(tag=>
    !disallowed.has(tag)&&
    (tag!=="cum in mouth, facial"||pose.hasOral||isAfterSex)&&
    (count!=="solo"||!SEQ_PARTNER_FLUIDS.has(tag))&&
    (!shot.hideHip||!SEQ_LOWER_FLUIDS.has(tag))&&
    (!shot.hideFace||!SEQ_FACE_FLUIDS.has(tag))&&
    (!shot.hideChest||tag!=="cum on body, cum on breasts"));
}

function supportedClothForCut(state){
  const char=state.char?getEffectiveCharacters()[state.char]:null;
  const outfit=resolveOutfitObjForState(char,state.commonOutfit,state.skin);
  return new Set((outfit?.clothOptions||[]).map(opt=>opt.val));
}

function sanitizeCutCineFrame(state,pose,shot){
  const key=state.cineFrame;
  if(typeof key!=="string"||!Object.hasOwn(CINE_FRAME_PRESETS,key)||
    !evaluateCineFrameRules({shot,pose,count:state.count,place:state.place}).allowed.has(key)||
    (CINE_FRAME_PRESETS[key].blocksOverlay&&state.overlay?.length))state.cineFrame="";
  return state;
}

function sanitizeCutState(state,pose,shot,disallowedExtra=[]){
  state.femaleFocusCrop=femaleFocusCrop;
  const count=state.count;
  const rawShot=shot;
  state.shotVariation=typeof state.shotVariation==="string"&&isValidShotVariation(pose,rawShot,state.shotVariation)?state.shotVariation:"";
  state.closeupScope=!state.shotVariation&&state.closeupScope==="full_tight"&&isLowerCropShot(rawShot)?"full_tight":"tight";
  state.insertState=state.insertState==="pulled_out"&&isInsertStateEligible(pose,state.phase)
    ?"pulled_out":"inserted";
  shot=resolveCloseupScopeShot(rawShot,pose,count,state.closeupScope,femaleFocusCrop);
  shot=resolveShotVariationShot(shot,rawShot,pose,count,state.shotVariation,femaleFocusCrop);
  const isAfterSex=state.phase==="aftersex";
  const cloth=Array.isArray(state.cloth)?state.cloth:[];
  if(!pose||!shot){
    const activeTouches=[...(state.touchAssignments?.b1||[]),...(state.touchAssignments?.b2||[])];
    const context=sanitizeV356CutOptions(state,pose,shot,count,isAfterSex,cloth,activeTouches);
    if(context.hasEyeCover&&state.gaze){
      const helplessTags=resolveEffectiveHelplessTagsForState(state,pose,isAfterSex,context.hasEyeCover);
      if(!evaluateGazeRules({shot,pose,count,activeTouches,helplessTags,...context}).allowed.has(state.gaze))state.gaze="";
    }
    return sanitizeCutCineFrame(state,pose,shot);
  }
  const {assign}=allocateTouchesWithAdapter(state.tough||[],count,pose,shot,cloth,state.touchAssignments||{b1:[],b2:[]},femaleFocusCrop);
  state.touchAssignments={b1:assign.b1.slice(),b2:assign.b2.slice()};
  const assigned=new Set([...assign.b1,...assign.b2]);
  // Preserve the builder capture order, which follows the contact chip registry.
  state.tough=Object.keys(TOUGH_ACTION_LIB).filter(tag=>assigned.has(tag));
  const activeTouches=[...assign.b1,...assign.b2];
  state.fluids=filterSequenceFluids(state.fluids||[],pose,shot,count,isAfterSex,disallowedExtra);
  const insertType=POSE_SHOT_CONFIG[pose.id]?.insertType||null;
  state.overlay=[...new Set(state.overlay||[])].filter(tag=>
    (tag!=="xray"||(insertType&&state.insertState!=="pulled_out"))&&(tag!=="cut-in"||(!shot.isCrop&&!shot.fullTight)));
  state.helpless=[...new Set(state.helpless||[])].filter(tag=>
    (!shot.hideFace||!FACE_ONLY_TAGS.has(tag))&&(tag!=="sheet grab"||pose.isBed));
  if(shot.isCrop&&shot.hideFace)state.bind=(state.bind||[]).filter(tag=>tag!=="blindfold"&&tag!=="ball gag");

  sanitizeCutCineFrame(state,pose,shot);
  const style=readArtStyles().find(item=>item.id===(state.artId||state.style));
  const isDot=effectiveIsDot(style);
  const spec=shot.cameraCard?null:CINE_FRAME_PRESETS[state.cineFrame];
  const cine=spec&&!(isDot&&spec.suspendInDot)?{key:state.cineFrame,spec}:null;
  const effectiveShot=resolveEffectiveFraming({shot,cine,count:state.count,isDot,isAfterSex,pose,cropOn:femaleFocusCrop,touches:state.touchAssignments}).effectiveShot;
  const {hasEyeCover,isFurryChar}=sanitizeV356CutOptions(state,pose,effectiveShot,count,isAfterSex,cloth,activeTouches);
  const effectiveHelpless=resolveEffectiveHelplessTagsForState(state,pose,isAfterSex,hasEyeCover);
  const gaze=evaluateGazeRules({shot:effectiveShot,pose,count,hasEyeCover,helplessTags:effectiveHelpless,activeTouches});
  if(!gaze.allowed.has(state.gaze))state.gaze="";
  const extremity=evaluateExtremityRules({shot:effectiveShot,pose,isAfterSex,isPulledOut:state.insertState==="pulled_out",isFurryChar,activeTouches,
    bindTags:state.bind||[],helplessTags:state.helpless});
  state.extremity=[...new Set(state.extremity||[])].filter(tag=>extremity[tag]===true);
  return state;
}

function sanitizeV356CutOptions(state,pose,shot,count,isAfterSex,cloth,activeTouches){
  if(!isLightCompatibleWithPlace(state.light,state.place))state.light="";
  const characters=state.char?getEffectiveCharacters():{};
  const char=Object.hasOwn(characters,state.char)?characters[state.char]:null;
  const outfit=resolveOutfitObjForState(char,state.commonOutfit,state.skin);
  const penisVisible=isPenisVisibleInShot(pose,shot,isAfterSex);
  const custom=filterCustomTagSlot(state.customTags?.char1||"",shot,{penisVisible}).text;
  const bindTags=state.bind||[];
  const features=[getEffectiveCharBase(char,outfit),buildEffectiveSkinTags(outfit,cloth),...bindTags,custom].join(", ").replace(/_/g," ");
  const addonRules=evaluateOutfitAddonRules({shot,outfit,cloth,baseFeaturesWithoutAddons:features});
  const addons=resolveOutfitAddons(state.outfitAddons,addonRules);
  state.outfitAddons=addons.keptIds;
  const handRules=evaluateFemaleHandRules({shot,pose,count,isAfterSex,outfit,cloth,activeTouches,bindTags});
  if(typeof state.femaleHand!=="string"||!handRules.allowed.has(state.femaleHand))state.femaleHand="";
  if(state.femaleHand&&FEMALE_HAND_MAP[state.femaleHand].usesHands>0){
    state.extremity=(state.extremity||[]).filter(tag=>tag!=="clenched hands");
    state.helpless=(state.helpless||[]).filter(tag=>!FEMALE_HAND_PEERS.includes(tag));
  }
  if(typeof state.maleQuick!=="string"||!Object.hasOwn(MALE_QUICK_PRESETS,state.maleQuick)||
    MALE_QUICK_PRESETS[state.maleQuick].syncBuild!==state.maleBuild)state.maleQuick="";
  state.skinBalance="";
  return {hasEyeCover:!shot?.hideFace&&(addonRules.hasExternalEyeCover||addons.coversEyes||BUILTIN_EYE_COVER_IDS.has(String(state.char||"").toLowerCase())),
    isFurryChar:/\bfurry\b|\bbody fur\b/i.test(features)||BUILTIN_FURRY_IDS.has(String(state.char||"").toLowerCase())};
}

function deriveIntroCloth(baseCloth,supportedCloth,insertType){
  const list=Array.isArray(baseCloth)?baseCloth.slice():[];
  if(list.includes("nude"))return ["nude"];
  const hasTop=list.includes("topless"),hasBottom=list.includes("bottomless");
  const supportsDisheveled=supportedCloth.has("disheveled clothes");
  if(hasTop&&hasBottom)return list.filter(tag=>tag!=="topless");
  if(hasBottom&&insertType!==null){
    if(!supportedCloth.has("panties aside"))return list;
    return supportsDisheveled?["panties aside","disheveled clothes"]:["panties aside"];
  }
  if(hasTop)return supportsDisheveled?["disheveled clothes"]:[];
  return list;
}

const NON_PENIS_FEMALE_FLUID_POSES=new Set([
  "1v1-cunnilingus","1v1-vibrator","1v1-facesitting","1v1-foreplay-grope",
  "1v1-foreplay-wall-pin","1v2-foreplay-surround","multi-foreplay-surround","1v5-foreplay-press"
]);

function pickDefaultFluidsForCut(pose,shot,count,stage,disallowedExtra=[],targetPose=pose){
  const type=POSE_SHOT_CONFIG[pose.id]?.insertType||null;
  const toy=type==="toy-vaginal"||type==="toy-anal";
  let choices;
  if(count==="solo"||toy||NON_PENIS_FEMALE_FLUID_POSES.has(pose.id)){
    choices={mid:[SEQ_JUICE],climax:FOREPLAY_POSE_IDS.has(pose.id)?[SEQ_JUICE]:[SEQ_JUICE,"female ejaculation"],after:[SEQ_JUICE]};
  }else if(type==="dp"||type==="vaginal"||type==="anal"){
    const anal=type==="anal";
    const insertions=type==="dp"?["cum in pussy","cum in ass"]:[anal?"cum in ass":"cum in pussy"];
    const drip=SEQ_EXTERNAL_FLUIDS[1];
    choices={mid:anal?[]:[SEQ_JUICE],climax:[...insertions,drip],after:anal?[drip]:[drip,SEQ_JUICE]};
  }else if(pose.hasOral){
    choices={mid:[SEQ_SALIVA],climax:["cum in mouth, facial",SEQ_SALIVA],after:[SEQ_EXTERNAL_FLUIDS[1],SEQ_SALIVA]};
  }else{
    choices={mid:[],climax:[SEQ_EXTERNAL_FLUIDS[0]],after:SEQ_EXTERNAL_FLUIDS};
  }
  return filterSequenceFluids(choices[stage]||[],targetPose,shot,count,stage==="after",disallowedExtra);
}

function sequencePlaceKind(place){
  return place?chipByVal("#group-place .chip",place)?.dataset.scene||"any":"";
}

function resolveAfterPose(basePose,count,placeSceneKind){
  const primaryId=AFTER_POSE_MAP[basePose.id];
  if(primaryId===null)return {mode:"in-place-aftermath",pose:basePose,
    note:"체위 특성과 모순되지 않도록 동일 구도의 정적 여운 컷으로 구성했어요."};
  const primary=findPoseById(primaryId,count,"aftersex");
  if(primary&&(!placeSceneKind||isPlaceSceneCompatible(placeSceneKind,poseScene(primary)))){
    return {mode:"aftersex",pose:primary,note:""};
  }
  const baseDisallowed=new Set(basePose.disallowedFluids||[]);
  const insertType=POSE_SHOT_CONFIG[basePose.id]?.insertType;
  const alternatives=(POSE_AFTER_BY_COUNT[sequencePoseGroup(count,"aftersex")]||[]).map(resolveRetunedPose);
  const alt=alternatives.find(pose=>{
    if(!isPlaceSceneCompatible(placeSceneKind,poseScene(pose)))return false;
    if(pose.hasOral&&!basePose.hasOral&&!/oral|filming/i.test(basePose.id))return false;
    const tags=[pose.mainDesc,pose.girlPose,pose.boy1Pose,pose.boy2Pose].join(" ");
    if((baseDisallowed.has("cum in ass")||!["dp","anal","toy-anal"].includes(insertType))&&/\bafter anal\b/i.test(tags))return false;
    if((baseDisallowed.has("cum in pussy")||!["dp","vaginal","toy-vaginal"].includes(insertType))&&/\bafter vaginal\b/i.test(tags))return false;
    return !/\bfilming\b/i.test(tags)||/filming/i.test(basePose.id);
  });
  if(alt)return {mode:"aftersex",pose:alt,note:"장소 일관성을 위해 호환되는 사후 여운 체위로 연결했어요."};
  return {mode:"in-place-aftermath",pose:basePose,
    note:"현재 장소와 호환되는 사후 여운 체위가 없어, 배경을 유지하며 정적 여운 컷으로 구성했어요."};
}

function resolveIntroForeplayPose(basePose,count,placeSceneKind,introCloth,introMode){
  if(introMode!=="foreplay"||FOREPLAY_POSE_IDS.has(basePose.id))return {pose:basePose,swapped:false,note:""};
  for(const id of FOREPLAY_POSE_MAP[basePose.id]||[]){
    const candidate=findPoseById(id,count,"active");
    if(!candidate||placeSceneKind&&!isPlaceSceneCompatible(placeSceneKind,poseScene(candidate)))continue;
    if(id==="1v1-foreplay-tip"&&!isZoneBare("hip",introCloth))continue;
    return {pose:candidate,swapped:true,note:"1컷(도입)을 전희 체위("+candidate.label.split(" (")[0]+")로 연결했어요."};
  }
  return {pose:basePose,swapped:false,note:"장소·착의 조건에 맞는 전희 체위가 없어 1컷(도입)에 현재 체위를 유지했어요."};
}

function filterIntroFluidsWhitelist(baseFluids,introPose){
  return (baseFluids||[]).filter(tag=>tag===SEQ_JUICE||(introPose?.hasOral&&tag===SEQ_SALIVA));
}

function buildStorySequence(base,introMode=document.getElementById("seq-intro-mode").value){
  const isDot=effectiveIsDot();
  const count=base.count;
  const isFromAfter=base.phase==="aftersex";
  const basePose=findPoseById(isFromAfter?ACTIVE_FROM_AFTER_MAP[base.pose]:base.pose,count,"active");
  if(!basePose)return null;
  const activeShots=getShotsForPose(basePose,count);
  const openShot=activeShots.find(shot=>!shot.isCrop&&!shot.hideFace)||activeShots[0];
  const midShot=(!isFromAfter&&activeShots.find(shot=>shot.shotId===base.shot))||openShot;
  if(!midShot)return null;
  const distinctFace=shot=>shot.shotId!==midShot.shotId&&!shot.hideFace&&(!POSE_SHOT_CONFIG[basePose.id]?.insertType||!shot.hideHip);
  const shot3=activeShots.find(shot=>!shot.isCrop&&distinctFace(shot))||activeShots.find(distinctFace)||midShot;
  const insertType=POSE_SHOT_CONFIG[basePose.id]?.insertType||null;
  const introCloth=deriveIntroCloth(base.cloth,supportedClothForCut(base),insertType);
  const intro=resolveIntroForeplayPose(basePose,count,sequencePlaceKind(base.place),introCloth,introMode);
  const introShots=intro.swapped?getShotsForPose(intro.pose,count):activeShots;
  const introShot=intro.swapped?(introShots.find(shot=>!shot.isCrop&&!shot.hideFace)||introShots[0]):
    (!midShot.isCrop&&!midShot.hideFace?midShot:openShot);
  const storyFluids=(base.fluids||[]).filter(tag=>!NON_PENIS_FEMALE_FLUID_POSES.has(basePose.id)||!SEQ_PARTNER_FLUIDS.has(tag));
  const exprMode=base.exprMode||"pleasure";
  const tier=Number(base.tier??5),fluid=Number(base.fluidIdx??2);
  const sweat=Number(base.sweatIdx??0),motion=Number(base.motionIdx??2),tone=Number(base.toneIdx??2);
  const expr=Number(base.exprIdx||0);
  const clamp=(value,min,max)=>String(Math.min(max,Math.max(min,value)));
  const make=(label,pose,shot,overrides,extra=[])=>newSequenceCut(label,
    sanitizeCutState({...structuredClone(base),phase:"active",pose:pose.id,shot:shot.shotId,
      closeupScope:"tight",insertState:"inserted",exprMode,...overrides},pose,shot,extra));

  const cuts=[
    make("도입",intro.pose,introShot,{
      tier:"3",exprIdx:exprMode==="resist"?"1":"2",fluidIdx:"1",sweatIdx:clamp(sweat,0,1),motionIdx:clamp(motion,0,1),
      toneIdx:clamp(tone,0,1),cloth:introCloth,overlay:[],
      fluids:filterIntroFluidsWhitelist(base.fluids,intro.pose),
      helpless:(base.helpless||[]).filter(tag=>!HARD_REACT_TAGS.has(tag)&&tag!=="stomach bulge"),
      extremity:(base.extremity||[]).filter(tag=>!HARD_REACT_TAGS.has(tag)&&tag!=="stomach bulge")
    }),
    make("본게임",basePose,midShot,{
      tier:clamp(tier,4,5),exprIdx:!isFromAfter&&expr>=2&&expr<=4?String(expr):"3",fluidIdx:clamp(fluid,1,2),
      sweatIdx:"2",motionIdx:clamp(motion,1,2),
      fluids:isFromAfter?pickDefaultFluidsForCut(basePose,midShot,count,"mid"):storyFluids
    }),
    make("절정",basePose,shot3,{
      insertState:base.insertState==="pulled_out"?"pulled_out":"inserted",
      tier:clamp(tier,5,6),exprIdx:"5",fluidIdx:clamp(fluid,3,4),sweatIdx:clamp(sweat,3,4),motionIdx:isDot?"2":"3",
      lens:shot3.shotId===midShot.shotId&&!base.lens&&!isDot?"dutch angle":base.lens,
      fluids:storyFluids.length?storyFluids:pickDefaultFluidsForCut(basePose,shot3,count,"climax")
    })
  ];
  if(isFromAfter){
    const afterPose=findPoseById(base.pose,count,"aftersex");
    const afterShot=getShotsForPose(afterPose,count).find(shot=>shot.shotId===base.shot);
    cuts.push(newSequenceCut("사후 여운",sanitizeCutState({...structuredClone(base),
      closeupScope:"tight",insertState:"inserted"},afterPose,afterShot)));
    return {cuts,notice:intro.note};
  }

  const after=resolveAfterPose(basePose,count,sequencePlaceKind(base.place));
  const inPlace=after.mode==="in-place-aftermath";
  const afterShots=inPlace?activeShots:getShotsForPose(after.pose,count);
  const canUse=shot=>!shot.isCrop&&!shot.hideFace&&(!inPlace||shot.shotId!==shot3.shotId);
  const shot4=(inPlace&&afterShots.find(shot=>canUse(shot)&&/upper body|from side/.test(shot.distTag+" "+shot.angleTag)))||
    afterShots.find(canUse)||(inPlace?midShot:afterShots[0]);
  const extra=basePose.disallowedFluids||[];
  const existing=filterSequenceFluids(storyFluids,after.pose,shot4,count,!inPlace,extra);
  const afterDefaults=pickDefaultFluidsForCut(basePose,shot4,count,"after",extra,after.pose);
  const fluids=existing.length?[...new Set([...afterDefaults,...existing.filter(tag=>!SEQ_PARTNER_FLUIDS.has(tag))])]:afterDefaults;
  cuts.push(make("사후 여운",after.pose,shot4,{
    phase:inPlace?"active":"aftersex",tier:inPlace?"3":clamp(tier,3,4),exprIdx:"3",fluidIdx:"2",sweatIdx:"2",
    motionIdx:"0",toneIdx:clamp(tone,0,1),closeupScope:"tight",insertState:"inserted",overlay:[],fluids
  },extra));
  return {cuts,notice:[intro.note,after.note].filter(Boolean).join(" ")};
}

function buildMultiAngleSequence(base){
  const pose=findPoseById(base.pose,base.count,base.phase);
  if(!pose)return null;
  const shots=getShotsForPose(pose,base.count),picked=[];
  function choose(label,...tests){
    for(const test of tests){
      const shot=shots.find(item=>!picked.some(pick=>pick.shot===item)&&test(item));
      if(shot){picked.push({label,shot});return;}
    }
  }
  const nonCrop=shot=>!shot.isCrop;
  choose("정석 구도",shot=>shot.shotId===base.shot&&nonCrop(shot),shot=>nonCrop(shot)&&!shot.hideFace,nonCrop);
  const first=picked[0]?.shot;
  const different=shot=>nonCrop(shot)&&(shot.angleTag!==first?.angleTag||shot.distTag!==first?.distTag);
  choose("앵글 변주",shot=>different(shot)&&!shot.hideFace,different,nonCrop);
  choose("초근접",shot=>shot.isCrop&&Number(base.exprIdx)>=4&&!POSE_SHOT_CONFIG[pose.id]?.insertType&&shot.distTag===CROP.FACE,
    shot=>shot.isCrop&&[CROP.CROTCH,CROP.ASS].includes(shot.distTag),shot=>shot.isCrop);
  while(picked.length<Math.min(3,shots.length))choose("앵글 변주",()=>true);
  const cuts=picked.map(({label,shot},index)=>newSequenceCut(label,
    sanitizeCutState({...structuredClone(base),shot:shot.shotId,
      closeupScope:index===2&&isLowerCropShot(shot)&&base.closeupScope==="full_tight"
        ?"full_tight":"tight"},pose,shot)));
  return {cuts,notice:cuts.length<3?"현재 체위는 지원 샷이 "+cuts.length+"종이라 "+cuts.length+"컷으로 구성했어요.":""};
}

const CINE_FRAME_PRESETS={
  ots:{
    role:"overlay",
    ko:"오버 더 숄더",en:"over-the-shoulder shot",tags:["over-the-shoulder shot"],nonDotExtra:["blurred foreground"],
    overrideAngle:[],overrideDist:"",forceHorizontal:false,
    blocksOverlay:false,suspendInDot:false,suspendMaleHeadOut:true,dropLenses:[],
    dropOverlayCensors:false,dropUcKeys:[],addUcNonDot:[],ucPresetNoneRequired:false,
    aiReason:"오버 더 숄더 전·후경 구도는 전역 AI's choice 권장"
  },
  extreme_wide:{
    role:"overlay",
    ko:"극광각 · 어안 원근",en:"fisheye, foreshortening",tags:["fisheye","wide-angle lens","foreshortening","dramatic perspective"],nonDotExtra:[],
    overrideAngle:[],overrideDist:"",forceHorizontal:false,
    blocksOverlay:false,suspendInDot:true,suspendMaleHeadOut:true,dropLenses:["fish-eye lens","wide angle","dutch angle"],
    dropOverlayCensors:false,dropUcKeys:[],addUcNonDot:[],ucPresetNoneRequired:false,
    aiReason:"극광각·어안 왜곡 구도는 전역 AI's choice 권장"
  },
  phone_rec:{
    role:"overlay",
    ko:"스마트폰 녹화 프레임",en:"through phone screen, recording",tags:["through phone screen","smartphone screen","viewfinder","recording"],nonDotExtra:[],
    overrideAngle:[],overrideDist:"",forceHorizontal:false,
    blocksOverlay:true,suspendInDot:false,suspendMaleHeadOut:false,dropLenses:[],
    dropOverlayCensors:true,dropUcKeys:["border"],addUcNonDot:[],ucPresetNoneRequired:true,
    aiReason:"스마트폰 프레임 구도는 전역 AI's choice 권장"
  },
  peeping:{
    role:"overlay",
    ko:"관음 · 틈새 시점",en:"peeping, foreground obstruction",tags:["peeping","voyeurism","foreground obstruction"],nonDotExtra:[],
    overrideAngle:[],overrideDist:"",forceHorizontal:false,
    blocksOverlay:true,suspendInDot:false,suspendMaleHeadOut:true,dropLenses:[],
    dropOverlayCensors:false,dropUcKeys:["border"],addUcNonDot:[],ucPresetNoneRequired:true,
    aiReason:"관음·전경 차폐 구도는 전역 AI's choice 권장"
  },
  split_2:{
    role:"overlay",
    ko:"2분할 컷",en:"split screen, 2koma, multiple views",tags:["split screen","2koma","multiple views"],nonDotExtra:[],
    overrideAngle:[],overrideDist:"",forceHorizontal:true,
    blocksOverlay:true,suspendInDot:true,suspendMaleHeadOut:true,dropLenses:[],
    dropOverlayCensors:false,dropUcKeys:["2koma","border","multiple views","split screen"],addUcNonDot:["3koma","4koma","6koma","comic"],
    ucPresetNoneRequired:true,aiReason:"2분할 컷 구도는 전역 AI's choice 권장"
  },
  cctv:{
    role:"angle_dist",
    ko:"CCTV · 보안카메라",en:"security camera, cctv, high angle",tags:["security camera","cctv","high angle"],nonDotExtra:[],
    overrideAngle:["from above"],overrideDist:"wide shot",forceHorizontal:true,
    blocksOverlay:true,suspendInDot:false,suspendMaleHeadOut:true,dropLenses:["depth of field, blurry background"],
    dropOverlayCensors:false,dropUcKeys:["border"],addUcNonDot:[],ucPresetNoneRequired:true,
    aiReason:"CCTV 광각 고정 구도는 전역 AI's choice 권장"
  },
  full_room:{
    role:"dist",
    ko:"방 전체 풀샷 · 원경",en:"wide shot, full room",tags:["full room","interior"],
    outdoorTags:["scenery","distant"],nonDotExtra:[],
    overrideAngle:[],overrideDist:"wide shot",forceHorizontal:true,
    blocksOverlay:false,suspendInDot:false,suspendMaleHeadOut:true,dropLenses:["depth of field, blurry background","wide angle"],
    dropOverlayCensors:false,dropUcKeys:[],addUcNonDot:[],ucPresetNoneRequired:false,
    aiReason:"방 전체·원경 풀샷 구도는 전역 AI's choice 권장"
  },
  top_down:{
    role:"angle",
    ko:"수직 천장 · 버즈아이",en:"bird's-eye view, overhead shot",tags:["bird's-eye view","overhead shot"],nonDotExtra:[],
    overrideAngle:["from above","from directly above"],overrideDist:"",forceHorizontal:false,
    blocksOverlay:false,suspendInDot:false,suspendMaleHeadOut:true,dropLenses:[],
    dropOverlayCensors:false,dropUcKeys:[],addUcNonDot:[],ucPresetNoneRequired:false,
    aiReason:"수직 천장 버즈아이 구도는 전역 AI's choice 권장"
  },
  floor_low:{
    role:"angle",
    ko:"바닥 밀착 · 웜즈아이",en:"worm's-eye view, ground-level view",tags:["worm's-eye view","low angle","ground-level view"],nonDotExtra:[],
    overrideAngle:["from below"],overrideDist:"",forceHorizontal:false,
    blocksOverlay:false,suspendInDot:false,suspendMaleHeadOut:false,dropLenses:[],
    dropOverlayCensors:false,dropUcKeys:[],addUcNonDot:[],ucPresetNoneRequired:false,
    aiReason:"바닥 밀착 극로우 구도는 전역 AI's choice 권장"
  }
};
const REAR_WIDE_UC="from side, side view";
const REAR_LEAD_UC=["male face","male head","facing viewer","bare pectorals","chest"];
const POV_UC="1boy, male focus, third-person, male face, male head, full body male";
const POV_SLOT_NOTICE="1인칭 POV는 제3자 남캐 출현 방지를 위해 남1 슬롯을 생략하고 1인칭 시점 태그로 통합해요.";
const REAR_LEAD_POSES={
  "1v1-doggy":"kneeling, hands on her hips, behind her hips, on bed",
  "1v1-anal":"kneeling, hands on her hips, behind her hips, on bed",
  "1v1-prone":"on top, lying on top, pressing down, back to viewer",
  "1v1-spooning":"lying on side, behind her hips, hug",
  "1v1-standing-sex":"standing, hands on her hips, behind her hips"
};
const REAR_SENTENCE_DROP_IDS=new Set(["1v1-doggy","1v1-anal","1v1-standing-sex"]);
const THIRD_PERSON_POSE_RE=/^1girl\b.*\b(?:man|men|boy|boys|male)\b/i;
const CINE_ROLE_LABELS={
  dist:"거리 변경",
  angle:"각도 변경",
  angle_dist:"각도·거리 변경",
  overlay:"연출 추가"
};

function closeupPromptDistance(distance,shot,pose,count,pulledOut,afterScene){
  if(!shot?.isCrop||!pose||afterScene)return distance;
  if(shot.cameraCard&&shot.cameraSubject==="action"&&!pulledOut&&(POSE_SHOT_CONFIG[pose.id]?.insertType ?? pose.shotConfig?.insertType)==="dp"){
    return distance+", double penetration";
  }
  if(shot.shotId==="multi-oral-face-close"&&pose.id==="multi-bukkake"){
    return distance.replace(", eye focus","");
  }
  if(shot.shotId==="cunni-crotch-close"&&pose.id==="1v1-cunnilingus"){
    return distance+", cunnilingus";
  }
  if(shot.distTag===CROP.FACE&&["1v1-irrumatio","1v1-fellatio","1v2-double-oral",
    "1v2-bed-side","1v2-cowgirl-oral"].includes(pose.id)){
    const oral=distance.replace("eye focus","mouth focus")+", fellatio, penis in mouth";
    return pose.id==="1v2-double-oral"?oral+", two penises":oral;
  }
  if(pulledOut||!isLowerCropShot(shot))return distance;
  const type=POSE_SHOT_CONFIG[pose.id]?.insertType;
  let anchor="";
  if(count==="tentacles"){
    if(type==="vaginal")anchor="tentacle sex, vaginal penetration";
    if(type==="dp")anchor="tentacle sex, double penetration";
  }else if(hasMalePartner(count)){
    if(type==="vaginal")anchor="vaginal penetration, penis in pussy";
    if(type==="anal")anchor="anal penetration, penis in ass";
    if(type==="dp"&&count!=="1:1"){
      const actors=count==="1:2"?"two penises":"multiple penises";
      anchor="double penetration, "+actors+", vaginal penetration, anal penetration";
    }
  }
  return anchor?distance+", "+anchor:distance;
}

function resolveEffectiveFraming({
  shot,cine,count=getActiveSingle("group-count"),isAfterSex=false,isDot=false,
  pose=getCurrentPoseObj(),cropOn=femaleFocusCrop,touches=touchAssignments
}){
  if(!shot)return null;
  const spec=cine?.spec||null;
  const originalAngle=shot.angleTag||"";
  const rawAngle=applyCineAngleOverride(originalAngle,spec?.overrideAngle);
  const angleOverridden=rawAngle!==originalAngle;
  const isPovShot=Boolean(count==="1:1"&&/\bpov\b/i.test(rawAngle));
  const isRearShot=Boolean(count&&count!=="solo"&&!isPovShot&&/\bfrom behind\b/i.test(rawAngle));
  const origDist=shot.distTag||"";
  const distOverridden=Boolean(spec?.overrideDist&&!/\bwide shot\b/i.test(origDist));
  const baseDist=distOverridden?spec.overrideDist:origDist;
  const normalizedDist=isDot?baseDist.replace(/-?\d+(?:\.\d+)?::|::/g,""):
    stabilizeWeights&&shot.isCrop?baseDist.replace(/^(?:1\.4|1\.5)::/,"1.35::"):baseDist;
  const isWideOverride=spec?.overrideDist==="wide shot";
  const showFeet=!isWideOverride&&shot.showFeet;
  const rawEffectiveDist=showFeet&&/\b(?:full body|wide shot)\b/i.test(baseDist)
    ?normalizedDist+", feet, toes":normalizedDist;
  let effectiveDist=rawEffectiveDist;
  if(shot.cameraCard&&rawEffectiveDist&&!isDot&&!rawEffectiveDist.includes("::")){
    effectiveDist=(shot.isCrop?"1.25":"1.2")+"::"+rawEffectiveDist+"::";
  }else if(!isDot&&!shot.isCrop&&rawEffectiveDist&&!rawEffectiveDist.includes("::")){
    const distW=/\bwide shot\b/i.test(baseDist)?1.35
      :/\b(?:upper body|full body)\b/i.test(baseDist)?1.3
      :1.25;
    effectiveDist=distW+"::"+rawEffectiveDist+"::";
  }
  const posePatch=shot.posePatch&&pose?.contactTargets&&!isPovShot
    ?dedupePrompt(shot.posePatch+", "+pose.contactTargets):shot.posePatch;
  const angleWinnerNotice=angleOverridden&&spec?("각도 적용: 시네 프레임("+spec.ko+") 우선"):"";
  const cineNotice=angleWinnerNotice||cine?.notice||"";
  return {
    baseShot:shot,
    effectiveShot:{...shot,angleTag:rawAngle,distTag:baseDist,showFeet,...(posePatch?{posePatch}:{})},
    cineKey:cine?.key||"",cineSpec:spec,cineNotice,
    roleLabel:spec?CINE_ROLE_LABELS[spec.role]:"",
    originalAngle,rawAngle,angleOverridden,origDist,distOverridden,smartTightened:false,
    baseDist,effectiveDist,isPovShot,isRearShot,
    suppressDynamicAngle:Boolean(shot.cameraCard||(spec&&cine.key!=="extreme_wide")||shot.isCrop||isAfterSex),
    stripUpperFocus:distOverridden||isWideOverride,
    addRearWideUc:Boolean(cine?.key==="full_room"&&/\bfrom behind\b/i.test(rawAngle))
  };
}
const DIRECTIONAL_ANGLE_RE=/^(?:three-quarter view|from above|from directly above|from below|from directly below|from side|side view|profile|from behind|from front|straight-on|eye-level|high angle|steep high angle|low angle|bird's-eye view|worm's-eye view|overhead shot|over-the-shoulder|3\/4 rear view|lotus female rear view|standing rear view|foreshortening|dramatic foreshortening|dramatic perspective|dynamic perspective|wide-angle|close-up|intimate framing|tight framing|looking down)$/i;
let seqIntroMode="same";

function sequencePlaceEnv(place){
  return place?chipByVal("#group-place .chip",place)?.dataset.env||"":"";
}

function isOutdoorPlace(place){
  const env=sequencePlaceEnv(place);
  return sequencePlaceKind(place)==="wall-out"||env==="outdoor"||env==="night-out";
}

function evaluateCineFrameRules({shot,pose,count,place}){
  if(shot?.isCrop||shot?.fullTight)return {allowed:new Set(),
    reasons:["결합부 클로즈업(단독·풀밀착) 샷에서는 밀착 화각 보호를 위해 시네마틱 프레임이 비활성돼요."]};
  const allowed=new Set(Object.keys(CINE_FRAME_PRESETS));
  const reasons=[];
  const angle=shot?.angleTag||"";
  const pov=/\bpov\b/i.test(angle);
  const poseKind=poseScene(pose);
  const placeKind=sequencePlaceKind(place);
  const placeEnv=sequencePlaceEnv(place);
  const inCar=poseKind==="car"||placeKind==="car";
  if(!count||count==="solo"||shot?.hideFace||/\b(?:pov|from above|from below)\b/i.test(angle)){
    allowed.delete("ots");
    reasons.push("오버 더 숄더는 상대가 보이는 샷에서 선택할 수 있어요.");
  }
  if(shot?.hideHip){
    allowed.delete("full_room");
    allowed.delete("cctv");
    reasons.push("상반신 집중 샷에서는 방 전체 풀샷·CCTV 원경 구도가 제한돼요.");
  }
  if(shot?.hideFace){
    for(const id of ["top_down","floor_low","cctv"])allowed.delete(id);
    reasons.push("얼굴 차폐(후방·부위) 샷에서는 각도 변경 연출(CCTV·수직 천장·바닥 밀착)이 제한돼요.");
  }
  if(pov){
    for(const id of ["peeping","cctv","full_room","top_down","floor_low","split_2"])allowed.delete(id);
    reasons.push("1인칭 POV 샷에서는 제3자 시네마틱 구도가 제한돼요.");
  }
  if(inCar){
    for(const id of ["full_room","top_down","floor_low","cctv"])allowed.delete(id);
    reasons.push("차량 내부 구도에서는 방 전체·천장·바닥·거울 프레임이 제한돼요.");
  }
  if(shot?.variationBlocksCine?.length){
    for(const id of shot.variationBlocksCine)allowed.delete(id);
    reasons.push("선택한 앵글 변주와 방향이 겹치는 시네마틱 각도·거리 연출은 자동 보류돼요.");
  }
  if(["1:3","1:4","1:5"].includes(count))allowed.delete("split_2");
  if(/\bfrom behind\b/i.test(angle))allowed.delete("ots");
  if(pose?.id==="1v5-filming-mix")allowed.delete("phone_rec");
  return {allowed,reasons};
}

function currentCineFrame({shot=getCurrentShot(),pose=getCurrentPoseObj(),count=getActiveSingle("group-count"),
  place=getActiveSingle("group-place"),overlays=getActiveValues("group-overlay"),
  isDot=effectiveIsDot()}={}){
  const key=getActiveSingle("group-cine-frame");
  const spec=CINE_FRAME_PRESETS[key];
  if(!spec||!evaluateCineFrameRules({shot,pose,count,place}).allowed.has(key)||
    (spec.blocksOverlay&&overlays.length))return {key:"",spec:null,notice:""};
  if(isDot&&spec.suspendInDot)return {key:"",spec:null,notice:"도트 화풍에서는 "+spec.ko+" 연출이 자동 보류됩니다."};
  return {key,spec,notice:""};
}

function updateCineFrameChoices(shot,pose,count,place){
  const rules=evaluateCineFrameRules({shot,pose,count,place});
  const selectedCine=getActiveSingle("group-cine-frame");
  const removedCine=selectedCine&&!rules.allowed.has(selectedCine)?selectedCine:"";
  const overlays=getActiveValues("group-overlay");
  for(const chip of document.querySelectorAll("#group-cine-frame .chip")){
    const allowed=rules.allowed.has(chip.dataset.val);
    chip.classList.toggle("hidden",!allowed);
    if(!allowed||(overlays.length&&CINE_FRAME_PRESETS[chip.dataset.val].blocksOverlay))chip.classList.remove("active");
  }
  for(const group of document.querySelectorAll("#group-cine-frame .cat-block")){
    group.classList.toggle("hidden",!group.querySelector(".chip:not(.hidden)"));
  }
  const isDot=effectiveIsDot();
  const cine=currentCineFrame({shot,pose,count,place,overlays,isDot});
  const displayShot=shot || (cine.key==="cctv"?{label:"미선택"}:null);
  const framing=resolveEffectiveFraming({shot:displayShot,cine,count,isDot,isAfterSex:getActiveSingle("group-scene-phase")==="aftersex",pose,cropOn:femaleFocusCrop,touches:touchAssignments});
  paintUiNotice("cam-effective-badge",formatEffectiveCameraBadge(framing));
  const messages=pose||shot||count||place?rules.reasons.slice():[];
  if(removedCine&&(shot?.isCrop||shot?.fullTight)){
    window.rdToast?.("초근접 샷 선택으로 "+CINE_FRAME_PRESETS[removedCine].ko+" 연출이 해제됐어요.");
  }else if(removedCine&&shot?.shotVariationId){
    window.rdToast?.("앵글 변주 선택으로 "+CINE_FRAME_PRESETS[removedCine].ko+" 연출이 해제됐어요.");
  }
  const cineMsg=framing?.cineNotice||cine.notice;
  if(cineMsg)messages.unshift(cineMsg);
  if(framing?.isPovShot)messages.unshift(POV_SLOT_NOTICE);
  const hasSideCandidate=paintCineFrameCandidates(framing,{pose,count,place});
  if(framing?.addRearWideUc){
    messages.unshift("후방 원경 보정 적용 중 (측면 회귀 차단 UC 포함)."+
      (hasSideCandidate?" 측면 원경을 원하면 아래 샷으로 바로 전환할 수 있어요.":""));
  }
  paintUiNotice("cine-frame-notice",messages.join(" "));
  return framing;
}

function paintCineFrameCandidates(framing,{pose,count,place}){
  const host=document.getElementById("cine-frame-candidates");
  const base=framing?.baseShot;
  const sides=framing?.addRearWideUc?currentShots.filter(shot=>
    !shot.isCrop&&/\bfrom side\b/i.test(shot.angleTag)&&
    evaluateCineFrameRules({shot,pose,count,place}).allowed.has("full_room")).slice(0,2):[];
  const open=base&&!base.isCrop&&(base.hideFace||base.hideHip)?currentShots.filter(shot=>
    !shot.isCrop&&!shot.hideFace&&!shot.hideHip&&!/\bpov\b/i.test(shot.angleTag))
    .sort((a,b)=>Number(/\bfull body\b/i.test(b.distTag))-Number(/\bfull body\b/i.test(a.distTag))).slice(0,3):[];
  const candidates=new Set([...sides,...open]);
  const buttons=[];
  for(const shot of candidates){
    const button=document.createElement("button");
    button.type="button";
    button.className="btn-clear";
    button.dataset.val=shot.shotId;
    button.textContent=(sides.includes(shot)?"측면 원경으로 전환: ":"샷 전환: ")+shot.label;
    button.addEventListener("click",()=>{
      // The normal shot handler owns Undo, contact rerolls and regeneration.
      const chip=chipByVal("#group-shot .chip",shot.shotId);
      if(chip&&!chip.classList.contains("active")){
        chip.click();
        chip.focus({preventScroll:true});
      }
    });
    buttons.push(button);
  }
  host.replaceChildren(...buttons);
  host.classList.toggle("hidden",!buttons.length);
  return sides.length>0;
}

function formatAngleKo(angleText,isLookback=false){
  const angle=String(angleText||"").toLowerCase();
  const pov=/\bpov\b/.test(angle);
  let label="정면";
  if(/\bfrom directly above\b/.test(angle))label="수직 위에서";
  else if(/\bfrom directly below\b/.test(angle))label="수직 아래에서";
  else if(/\bfrom above\b/.test(angle))label=pov?"1인칭 위에서":"위에서";
  else if(/\bfrom below\b/.test(angle))label=pov?"1인칭 아래에서":"아래에서";
  else if(/\b(?:from behind|3\/4 rear view|lotus female rear view|standing rear view|over-the-shoulder)\b/.test(angle))label=pov?"1인칭 뒤에서":/\bhigh angle\b/.test(angle)?"뒤에서(약부감)":"뒤에서";
  else if(/\bfrom side\b/.test(angle))label="측면";
  else if(pov)label="1인칭 POV";
  return label+(isLookback||/\blooking back\b/.test(angle)?"(뒤돌아봄)":"");
}

function formatDistKo(distText,shot){
  if(shot?.isCrop){
    if(shot.shotId==="handjob-crotch-close")return "손·애무 초근접";
    if(distText===CROP.FACE)return "얼굴 초근접";
    if(distText===CROP.BREAST)return "가슴 초근접";
    if(distText===CROP.CROTCH)return "원근 밀착";
    if(distText===CROP.ASS)return "엉덩이 초근접";
    if(distText===CROP.THIGH)return "허벅지 초근접";
  }
  if(/\bwide shot\b/i.test(distText))return /\bfull body\b/i.test(distText)?"와이드 전신":"와이드 샷";
  if(/\bfull body\b/i.test(distText))return "전신";
  if(/\b(?:cowboy shot|medium shot|medium close-up)\b/i.test(distText))return "반신";
  if(/\bupper body\b/i.test(distText))return "상반신";
  if(/\blower body\b/i.test(distText))return /\bfeet focus\b/i.test(distText)?"하체·발 중심":"하체";
  return distText||"기본";
}

function formatEffectiveCameraBadge(framing){
  if(!framing?.baseShot)return "";
  const {baseShot,rawAngle,baseDist,roleLabel,cineSpec,cineNotice}=framing;
  const note=cineSpec?" · "+cineSpec.ko:cineNotice?" · 시네마틱 보류":"";
  const crop=femaleFocusCrop&&hasMalePartner(getActiveSingle("group-count"))
    ?(cineSpec?.suspendMaleHeadOut||/\bwide shot\b/i.test(baseDist)?" · 여캐 크롭 완화":
      framing.smartTightened?" · 여캐 크롭 적용":"")
    :"";
  return "선택 · "+baseShot.label+(baseShot.fullTight?" [풀밀착]":"")+" → 적용 · "+
    formatAngleKo(rawAngle,baseShot.isLookback)+" · "+formatDistKo(baseDist,baseShot)+note+crop;
}

function applyCineAngleOverride(angleText,overrideAngles){
  if(!overrideAngles?.length)return String(angleText||"");
  const kept=filterPromptTags(String(angleText||""),tag=>!DIRECTIONAL_ANGLE_RE.test(tag.trim()));
  return [...overrideAngles,kept].filter(Boolean).join(", ");
}

function cineFrameTags(key,spec,place,isDot){
  if(!spec)return "";
  if(key==="full_room")return (isOutdoorPlace(place)?spec.outdoorTags:spec.tags).join(", ");
  const kind=key==="peeping"?sequencePlaceKind(place):"";
  const setting=["bed","wall","desk"].includes(kind)?"door ajar":
    kind==="car"?"through car window":kind==="wall-out"?"peeking around corner":"";
  return [...spec.tags,...(isDot?[]:spec.nonDotExtra),setting].filter(Boolean).join(", ");
}

const PLACE_BG_ENRICH={
  "bedroom, bed sheet":{
    ko:"창가 커튼 · 침대 옆 협탁",
    tags:"curtains by the window, nightstand with lamp beside the bed",
    blindsAlt:"nightstand with lamp beside the bed, framed picture on the wall",
    dotTags:"window, curtains, nightstand, lamp",
    upperKo:"침실 창가 커튼 · 협탁 램프 · 침대 헤드보드",
    upperTags:"bedroom window with curtains, bedside lamp, headboard",
    upperDotTags:"window, curtains, lamp, headboard",
    upperBlindsAlt:"bedside lamp, headboard, framed picture on the wall"
  },
  "living room, couch":{
    ko:"소파 앞 러그 · 벽 쪽 책장",
    tags:"rug in front of the couch, bookshelf against the wall",
    dotTags:"rug, bookshelf",
    upperKo:"벽 쪽 책장 · 벽 액자 · 창가 커튼",
    upperTags:"bookshelf against the wall, framed picture, window curtains",
    upperDotTags:"bookshelf, picture frame, curtains"
  },
  "hotel room, bed sheet":{
    ko:"큰 창 커튼 · 침대 옆 협탁",
    tags:"curtains by the large window, nightstand with lamp beside the bed",
    blindsAlt:"nightstand with lamp beside the bed, framed picture on the wall",
    dotTags:"window, curtains, nightstand, lamp",
    upperKo:"호텔 창가 커튼 · 벽 조명 · 침대 헤드보드",
    upperTags:"hotel window with curtains, bedside lamp, headboard",
    upperDotTags:"window, curtains, lamp, headboard",
    upperBlindsAlt:"bedside lamp, headboard, framed artwork on the wall"
  },
  "bathroom, steam":{
    ko:"욕조 뒤 타일 벽 · 세면대 거울",
    tags:"tiled wall behind the bathtub, sink and mirror beside the shower",
    dotTags:"tiles, bathtub, sink, mirror",
    upperKo:"타일 벽 · 욕실 거울과 선반",
    upperTags:"tiled bathroom wall, wall mirror, bathroom shelf",
    upperDotTags:"tiles, mirror, shelf"
  },
  "onsen, steam":{
    ko:"돌 가장자리 나무 통 · 바위와 대나무 울타리",
    tags:"wooden bucket on the stone edge, rocks and bamboo fence around the bath",
    dotTags:"wooden bucket, rocks, bamboo fence",
    upperKo:"대나무 울타리 · 바위와 나무 처마",
    upperTags:"bamboo fence, rocks, wooden eaves",
    upperDotTags:"bamboo fence, rocks"
  },
  "office, office chair":{
    ko:"책상 위 모니터 · 벽 쪽 캐비닛",
    tags:"computer monitor on the desk, filing cabinets against the wall",
    dotTags:"computer monitor, desk, filing cabinet",
    upperKo:"사무실 창문 · 벽면 캐비닛",
    upperTags:"office window, filing cabinets against the wall, wall clock",
    upperDotTags:"office window, filing cabinet, wall clock"
  },
  "classroom, school desk":{
    ko:"앞벽 칠판 · 옆벽 창문",
    tags:"chalkboard on the front wall, tall windows along the side wall",
    dotTags:"chalkboard, windows",
    upperKo:"칠판 · 교실 옆벽 창문",
    upperTags:"chalkboard on the wall, tall classroom windows",
    upperDotTags:"chalkboard, windows"
  },
  "alley, night":{
    ko:"벽돌 벽 파이프 · 벽 옆 자판기",
    tags:"pipes along the brick wall, vending machine and trash cans beside the wall",
    dotTags:"brick wall, pipes, vending machine",
    upperKo:"벽돌 벽 파이프 · 골목 가로등",
    upperTags:"brick wall with pipes, alley streetlight",
    upperDotTags:"brick wall, pipes, streetlight"
  },
  "kitchen, counter":{
    ko:"카운터 위 수납장 · 옆 싱크대와 주전자",
    tags:"cabinets above the counter, sink and kettle beside the stove",
    dotTags:"kitchen cabinets, sink, kettle",
    upperKo:"상부 수납장 · 주방 타일 벽",
    upperTags:"upper kitchen cabinets, tiled backsplash wall",
    upperDotTags:"kitchen cabinets, tiles"
  },
  "locker room, steam":{
    ko:"벽 따라 금속 사물함 · 앞쪽 벤치",
    tags:"metal lockers along the wall, wooden bench in front of the lockers",
    dotTags:"lockers, bench",
    upperKo:"벽면 금속 사물함 · 탈의실 벽",
    upperTags:"metal lockers along the wall, locker room wall",
    upperDotTags:"lockers, wall"
  },
  "car interior":{
    ko:"가죽 시트 · 측면 문 패널과 선팅 창",
    tags:"leather seats inside the cabin, car door panel beside the seats, tinted side window",
    dotTags:"car seat, car interior, car window",
    upperKo:"차량 헤드레스트 · 선팅 측면 창",
    upperTags:"leather headrest, car door panel, tinted side window",
    upperDotTags:"car seat, car window"
  },
  "rooftop, night":{
    ko:"가장자리 철조망 · 원경 도시 야경",
    tags:"chain-link fence along the edge, distant city skyline and water tower",
    dotTags:"chain-link fence, city lights, water tower",
    upperKo:"철조망 난간 · 원경 도시 야경",
    upperTags:"chain-link fence, distant city skyline",
    upperDotTags:"chain-link fence, city lights"
  }
};
let bgEnrich=true;

function resolveBgEnrich({shot,framing,place,light,isDot,lensOut}){
  const inactive=(notice="",suspended=false)=>({tags:"",ko:"",notice,suspended});
  if(shot?.fullTight)return inactive("풀밀착 구도에서는 피사체 화질·초점 극대화를 위해 배경 소품 보강이 자동 보류돼요.",true);
  if(!bgEnrich||!place)return inactive();
  if(shot?.isCrop)return inactive("초근접 샷에서는 피사체 초점 보호를 위해 배경 보강이 자동 보류돼요.",true);
  const dist=framing?.effectiveDist||shot?.distTag||"";
  const wide=/\bwide shot\b/i.test(dist);
  if(shot?.hideHip&&!wide)return inactive("상반신 집중 샷에서는 배경 보강이 자동 보류돼요.",true);
  const spec=PLACE_BG_ENRICH[place];
  if(!spec)return inactive();
  const upper=Boolean(shot&&!wide&&/\b(?:cowboy shot|medium shot|medium close-up)\b/i.test(dist));
  const blindsAlt=upper?spec.upperBlindsAlt:spec.blindsAlt;
  const useBlindsAlt=!isDot&&blindsAlt&&/blinds/i.test(light||"");
  const plainTags=upper?spec.upperTags:spec.tags;
  const dotTags=upper?spec.upperDotTags:spec.dotTags;
  const tags=isDot?dotTags:useBlindsAlt?blindsAlt:plainTags;
  const ko=useBlindsAlt?(upper?"침대 조명 · 헤드보드 · 벽 액자":"침대 옆 협탁 · 벽 액자"):
    isDot&&blindsAlt?(upper?"창문 · 커튼 · 램프 · 헤드보드":"창문 · 커튼 · 협탁 · 램프"):
      upper?spec.upperKo:spec.ko;
  const blurNote=lensOut==="depth of field, blurry background"
    ?" · 배경 흐림 렌즈가 켜져 있어 배경 소품이 흐릿할 수 있어요.":"";
  return {tags,ko,notice:"배경 보강 적용 · "+ko+blurNote,suspended:false};
}

function paintBgEnrich(button=document.getElementById("bg-enrich-toggle"),enabled=bgEnrich){
  button.setAttribute("aria-pressed",String(enabled));
  button.textContent="🖼️ 배경 보강 "+(enabled?"켜짐":"꺼짐");
}

function bootBgEnrich(){
  let wrap=document.getElementById("wrap-bg-enrich");
  if(!wrap){
    wrap=document.createElement("div");
    wrap.id="wrap-bg-enrich";
    wrap.className="prompt-opt-bar";
    const button=document.createElement("button");
    button.type="button";
    button.id="bg-enrich-toggle";
    button.className="btn-clear";
    const notice=document.createElement("div");
    notice.id="bg-enrich-notice";
    notice.className="dynamic-notice hidden";
    notice.setAttribute("role","status");
    wrap.append(button,notice);
    document.getElementById("place-notice").after(wrap);
  }
  const button=document.getElementById("bg-enrich-toggle");
  paintBgEnrich(button);
  button.addEventListener("click",()=>{
    pushUndo();
    bgEnrich=!bgEnrich;
    paintBgEnrich(button);
    updateAllDynamicFilters();
    generate();
  });
}

function createAuditLog(){
  return {slots:{메인:[],여:[],남:new Map(),UC:[]},notes:[]};
}

function pushAudit(list,reason,tag){
  const clean=String(tag||"").trim();
  if(clean&&!list.some(entry=>entry.reason===reason&&entry.tag===clean)){
    list.push({reason,tag:clean});
  }
}

function pushAuditNote(audit,text){
  const clean=String(text||"").trim();
  if(clean&&!audit.notes.includes(clean))audit.notes.push(clean);
}

function paintOcclusionViewer(audit,root=document){
  const viewer=root.querySelector("#occlusion-viewer");
  const body=viewer.querySelector("#occlusion-body");
  const badge=viewer.querySelector("#occlusion-badge");
  body.replaceChildren();
  viewer.classList.toggle("hidden",!audit);
  if(!audit){
    viewer.open=false;
    badge.textContent="변경 0건";
    return;
  }
  const slots=[
    ["메인",audit.slots.메인],
    ["여캐",audit.slots.여],
    ...[...audit.slots.남].map(([number,rows])=>["남"+number,rows]),
    ["공통 UC",audit.slots.UC],
    ["보류 안내",audit.notes.map(tag=>({tag}))]
  ];
  const total=slots.reduce((sum,[,rows])=>sum+rows.length,0);
  badge.textContent=total?"변경 "+total+"건":"차폐·보정 없음";
  if(!total){
    body.textContent="현재 선택에서 자동 차폐·보류된 태그가 없어요.";
    return;
  }
  for(const [title,rows] of slots){
    if(!rows.length)continue;
    const heading=document.createElement("strong");
    heading.textContent="["+title+"]";
    const list=document.createElement("ul");
    for(const {reason,tag} of rows){
      const item=document.createElement("li");
      item.textContent=reason?reason+" · "+tag:tag;
      list.appendChild(item);
    }
    body.append(heading,list);
  }
}

function estimateT5Tokens(text){
  const s=String(text||"").trim();
  if(!s)return 0;
  const cleaned=s.replace(/[+-]?(?:\d+(?:\.\d+)?|\.\d+)?::/g," ");
  const pieces=cleaned.match(/[A-Za-z]+(?:'[A-Za-z]+)?|\d+(?:\.\d+)?|[^\sA-Za-z0-9_]/g)||[];
  let total=0;
  for(const piece of pieces){
    total+=/^[A-Za-z]+$/.test(piece)&&piece.length>9?Math.ceil(piece.length/6):1;
  }
  return total;
}

const MODEL_TOKEN_LIMITS={
  "nai-diffusion-5-full":{label:"V5 Full",limit:1471},
  "nai-diffusion-5-curated":{label:"V5 Curated",limit:703},
  "nai-diffusion-4-5-full":{label:"V4.5 Full",limit:512},
  "nai-diffusion-4-5-curated":{label:"V4.5 Curated",limit:512}
};
function getModelTokenLimit(){
  const sel=document.getElementById("rd-nai-model")?.value||window.rdNai?.compareOptions?.()?.model||"nai-diffusion-5-full";
  return MODEL_TOKEN_LIMITS[sel]||MODEL_TOKEN_LIMITS["nai-diffusion-5-full"];
}
const TOKEN_LIMITS={
  main:{warn:180,danger:220},
  char:{warn:95,danger:120},
  uc:{warn:220,danger:270},
  cuc:{warn:70,danger:95}
};

function paintTokenGauge(root=document,slots=copySlots){
  const gauge=root.querySelector("#token-gauge");
  if(!gauge)return;
  gauge.replaceChildren();
  gauge.classList.toggle("hidden",!slots.length);
  if(!slots.length)return;
  const {label:modelLabel,limit}=getModelTokenLimit();
  const row=document.createElement("div");
  row.className="token-row";
  let posTotal=0,longestName="메인",longestLen=-1;
  const slotMeta=[];
  for(const {name,text,hasCharUC,charUC} of slots){
    const length=estimateT5Tokens(text);
    const ucLength=hasCharUC?estimateT5Tokens(charUC):0;
    posTotal+=length;
    if(length>longestLen){longestLen=length;longestName=name;}
    slotMeta.push({name,length,ucLength});
  }
  const sumDanger=posTotal>=Math.round(limit*0.95);
  const sumWarn=!sumDanger&&posTotal>=Math.round(limit*0.80);
  const sumBadge=document.createElement("span");
  sumBadge.className="step-badge";
  if(sumDanger)sumBadge.classList.add("token-danger");
  else if(sumWarn)sumBadge.classList.add("token-warn");
  sumBadge.textContent="합계 "+posTotal+" / "+limit+" · 제일 긴 칸: "+longestName;
  row.appendChild(sumBadge);
  for(const {name,length,ucLength} of slotMeta){
    const badge=document.createElement("span");
    badge.className="step-badge";
    badge.textContent=name+" ~"+length+(ucLength?" · UC ~"+ucLength:"");
    row.appendChild(badge);
  }
  const ucLen=estimateT5Tokens(getEffectiveMainUC());
  const ucBadge=document.createElement("span");
  ucBadge.className="step-badge";
  if(ucLen>=Math.round(limit*0.95))ucBadge.classList.add("token-danger");
  else if(ucLen>=Math.round(limit*0.80))ucBadge.classList.add("token-warn");
  ucBadge.textContent="공통 UC ~"+ucLen;
  row.appendChild(ucBadge);
  const caption=document.createElement("div");
  caption.className="meta-line";
  caption.textContent=modelLabel+" 기준 추정 토큰 (메인+캐릭터 합계 한도 ~"+limit+" · UC 별도 계산)";
  gauge.append(row,caption);
}

function bootPromptDiagnostics(){
  if(!document.getElementById("occlusion-viewer")){
    const viewer=document.createElement("details");
    viewer.id="occlusion-viewer";
    viewer.className="art-fold hidden";
    const summary=document.createElement("summary");
    const title=document.createElement("span");
    title.textContent="자동 차폐 · 보정 진단 내역";
    const badge=document.createElement("span");
    badge.id="occlusion-badge";
    badge.className="step-badge";
    badge.textContent="변경 0건";
    const body=document.createElement("div");
    body.id="occlusion-body";
    body.className="patch-box";
    summary.append(title,badge);
    viewer.append(summary,body);
    document.getElementById("out-briefing").after(viewer);
  }
  if(!document.getElementById("token-gauge")){
    const gauge=document.createElement("div");
    gauge.id="token-gauge";
    gauge.className="hidden";
    gauge.setAttribute("aria-label","추정 T5 토큰 길이");
    document.getElementById("param-guide").after(gauge);
  }
}

function validateAllRegistries(){
  validateShotRegistry();
  if(NEGATIVE_BASE_PROMPT.split(",").map(s=>s.trim()).filter(Boolean).length!==36)throw new Error("[v2.11] Expected 36 common negative tags");
  if(!SHOT_TEMPLATES.T_SPOON.some(shot=>shot.shotId==="spoon-crotch-close")){
    throw new Error("[v3.60] Missing spoon lower crop shot");
  }
  const expected=new Set([...CORE_BED_1V1_IDS,...FULL_TIGHT_MULTI_IDS]);
  const found=Object.keys(FULL_TIGHT_POSE_MAP);
  if(found.length!==expected.size||found.some(id=>!expected.has(id))){
    throw new Error("[v3.62] FULL_TIGHT_POSE_MAP must match core bed + multi full-tight poses");
  }
  for(const [poseId,preset] of Object.entries(FULL_TIGHT_POSE_MAP)){
    const touchList=Array.isArray(preset.touches)?preset.touches:[...(preset.touches?.b1||[]),...(preset.touches?.b2||[])];
    if(!touchList.every(key=>Object.hasOwn(TOUGH_ACTION_LIB,key)&&TOUGH_ACTION_LIB[key].cost.mouth===0)){
      throw new Error("[v3.62] Invalid full tight touch for "+poseId);
    }
  }
  validateSequenceRegistry();
  if(CORE_BED_1V1_IDS.size!==8||ARCHIVED_POSE_IDS.size!==12||
    [...CORE_BED_1V1_IDS].some(id=>ARCHIVED_POSE_IDS.has(id)||!Object.hasOwn(POSE_SHOT_CONFIG,id))||
    [...ARCHIVED_POSE_IDS].some(id=>!Object.hasOwn(POSE_SHOT_CONFIG,id))||
    POSE_BY_COUNT["1:1"].filter(pose=>!ARCHIVED_POSE_IDS.has(pose.id)).length!==60){
    throw new Error("Invalid pose curation");
  }
  const validFactions=new Set(CHAR_FACTION_GROUPS.flatMap(group=>group.options.map(([id])=>id)));
  const characters=Object.entries(CHARACTERS);
  const counts={zzz:0,hsr:0,ef:0,wuwa:0,frieren:0,csm:0,kimetsu:0,jjk:0,rezero:0,eva:0};
  for(const [id,char] of characters){
    const game=getCharGameKey(char);
    const skin=char.skins?.default;
    if(!Object.hasOwn(counts,game)||!validFactions.has(char.faction)||!CHAR_BODY_VALUES.includes(char.defaultBody)||
      !skin||!Array.isArray(skin.clothOptions)||!skin.clothOptions.length||skin.clothOptions.some(opt=>!opt?.val)){
      throw new Error("Invalid built-in character: "+id);
    }
    counts[game]++;
  }
  if(characters.length!==179||counts.zzz!==48||counts.hsr!==31||counts.ef!==20||counts.wuwa!==22||
    counts.frieren!==11||counts.csm!==11||counts.kimetsu!==10||counts.jjk!==8||counts.rezero!==12||counts.eva!==6){
    throw new Error("Expected 179 built-in characters across 10 works");
  }
  const styleIds=new Set(DEFAULT_ART_STYLES.map(style=>style.id));
  if(DEFAULT_ART_STYLES.length<1||styleIds.size!==DEFAULT_ART_STYLES.length||REMOVED_STYLE_IDS.some(id=>styleIds.has(id))||DEFAULT_ART_STYLES[0].id!=="ba"||BUILTIN_STYLE_IDS.some(id=>!styleIds.has(id))){
    throw new Error("Invalid built-in art style IDs");
  }
  for(const style of DEFAULT_ART_STYLES){
    if(!style.dotMode&&[...extractPositiveTokensAST(style.pos).posSet].some(tag=>BARE_SKIN_BIAS_RE.test(tag))){
      throw new Error("Skin tags must be separated from art style: "+style.id);
    }
  }
  const entries=Object.entries(CINE_FRAME_PRESETS);
  if(entries.length!==9)throw new Error("CINE_FRAME_PRESETS must contain 9 presets");
  const strings=["ko","en","aiReason"];
  const roles={full_room:"dist",top_down:"angle",floor_low:"angle",cctv:"angle_dist"};
  const flags=["forceHorizontal","blocksOverlay","suspendInDot","suspendMaleHeadOut","dropOverlayCensors","ucPresetNoneRequired"];
  const lists=["tags","nonDotExtra","overrideAngle","dropLenses","dropUcKeys","addUcNonDot"];
  const isTagList=value=>Array.isArray(value)&&value.every(tag=>typeof tag==="string"&&tag.trim());
  for(const [id,preset] of entries){
    const valid=preset.role===(roles[id]||"overlay")&&Object.hasOwn(CINE_ROLE_LABELS,preset.role)&&
      strings.every(key=>typeof preset[key]==="string"&&preset[key].trim())&&
      flags.every(key=>typeof preset[key]==="boolean")&&lists.every(key=>isTagList(preset[key]))&&
      preset.tags.length&&typeof preset.overrideDist==="string"&&
      preset.overrideAngle.every(tag=>DIRECTIONAL_ANGLE_RE.test(tag))&&
      (id!=="full_room"||(isTagList(preset.outdoorTags)&&preset.outdoorTags.length));
    if(!valid)throw new Error("Invalid cinematic preset: "+id);
  }
  const places=[...document.querySelectorAll("#group-place .chip")];
  if(places.length!==12||Object.keys(PLACE_BG_ENRICH).length!==12||
    new Set(places.map(chip=>chip.dataset.val)).size!==12){
    throw new Error("PLACE_BG_ENRICH must match all 12 places");
  }
  for(const {dataset:{val,env}} of places){
    const spec=Object.hasOwn(PLACE_BG_ENRICH,val)?PLACE_BG_ENRICH[val]:null;
    if(!spec||!["ko","tags","dotTags","upperKo","upperTags","upperDotTags"].every(key=>
      typeof spec[key]==="string"&&spec[key].trim())||
      (env==="indoor-nowin"&&val!=="car interior"&&
        ["tags","dotTags","blindsAlt","upperTags","upperDotTags","upperBlindsAlt"].some(key=>/\bwindow\b/i.test(spec[key]||"")))){
      throw new Error("Invalid background enrichment for "+val);
    }
  }
  for(const [items,total,name] of [[OUTFIT_ADDONS,8,"OUTFIT_ADDONS"],
    [FEMALE_ACTIVE_HANDS,8,"FEMALE_ACTIVE_HANDS"],[MOOD_RECIPES,6,"MOOD_RECIPES"]]){
    if(items.length!==total||new Set(items.map(item=>item.id)).size!==total){
      throw new Error("Invalid IDs in "+name);
    }
  }
  for(const recipe of MOOD_RECIPES){
    const groups=[["group-place",recipe.places],["group-lens",[recipe.lens]],["group-expr-mode",[recipe.exprMode]]];
    if(!Array.isArray(recipe.lights)||!recipe.lights.length||
      groups.some(([group,values])=>!values.length||values.some(value=>!chipByVal("#"+group+" .chip",value)))){
      throw new Error("Invalid mood recipe: "+recipe.id);
    }
  }
  for(const [poseId,shotMap] of Object.entries(SHOT_VARIATION_MAP)){
    const cfg=POSE_SHOT_CONFIG[poseId];
    if(!cfg)throw new Error("Invalid SHOT_VARIATION_MAP pose: "+poseId);
    const comp=Object.hasOwn(POSE_SHOT_COMPOSITION_V390,poseId)?POSE_SHOT_COMPOSITION_V390[poseId]:null;
    const shotIds=new Set([...(SHOT_TEMPLATES[cfg.tpl]||[]).map(s=>s.shotId),...(cfg.extraShots||[]),...((comp?.add||[]).map(s=>s.shotId))]);
    for(const rem of [...(cfg.removeShots||[]),...(comp?.remove||[])])shotIds.delete(rem);
    for(const [shotId,list] of Object.entries(shotMap)){
      if(!shotIds.has(shotId)||!Array.isArray(list)||!list.length)throw new Error("Invalid SHOT_VARIATION_MAP shot: "+poseId+"/"+shotId);
    }
  }
  return true;
}

function paintSequenceIntroMode(value){
  seqIntroMode=value==="foreplay"?"foreplay":"same";
  document.getElementById("seq-intro-mode").value=seqIntroMode;
}

function bootV357Controls(){
  let wrapper=document.getElementById("wrap-cine-frame");
  if(!wrapper){
    wrapper=document.createElement("div");
    wrapper.id="wrap-cine-frame";
    wrapper.className="sub-group";
    const label=document.createElement("label");
    label.textContent="시네마틱 카메라 · 프레임 연출 ";
    const note=document.createElement("span");
    note.className="sub-label";
    note.textContent="(단일 선택 · 초근접/비호환 샷 자동 필터링)";
    label.append(note);
    const group=document.createElement("div");
    group.id="group-cine-frame";
    group.className="btn-group";
    const notice=document.createElement("div");
    notice.id="cine-frame-notice";
    notice.className="dynamic-notice hidden";
    notice.setAttribute("role","status");
    wrapper.append(label,group,notice);
    document.getElementById("group-lens").parentElement.after(wrapper);
  }
  const group=document.getElementById("group-cine-frame");
  group.classList.remove("btn-group");
  group.replaceChildren();
  const groups=[
    ["각도·거리 변경","기준 샷의 각도나 거리를 덮어씀",["full_room","top_down","floor_low","cctv"]],
    ["현재 샷에 연출 추가","기준 샷의 각도·거리 유지",["ots","extreme_wide","phone_rec","peeping","split_2"]]
  ];
  for(const [name,description,ids] of groups){
    const block=document.createElement("div");
    block.className="cat-block";
    const heading=document.createElement("div");
    heading.className="cat-title";
    heading.textContent=name;
    const note=document.createElement("span");
    note.className="sub-label";
    note.textContent=description;
    heading.append(note);
    const options=document.createElement("div");
    options.className="btn-group";
    for(const id of ids){
      const spec=CINE_FRAME_PRESETS[id];
      const chip=document.createElement("div");
      chip.className="chip";
      chip.dataset.val=id;
      chip.textContent=spec.ko+" ("+spec.en+")";
      paintChip(chip);
      options.append(chip);
    }
    block.append(heading,options);
    group.append(block);
  }
  if(!document.getElementById("cine-frame-candidates")){
    const candidates=document.createElement("div");
    candidates.id="cine-frame-candidates";
    candidates.className="btn-group hidden";
    document.getElementById("cine-frame-notice").after(candidates);
  }
  setupChips("group-cine-frame",true);

  let select=document.getElementById("seq-intro-mode");
  if(!select){
    select=document.createElement("select");
    select.id="seq-intro-mode";
    select.className="gacha-select";
    select.setAttribute("aria-label","스토리 1컷 도입 방식");
    for(const [key,label] of [["same","1컷: 현재 체위 유지"],["foreplay","1컷: 전희 체위 연동"]]){
      const option=document.createElement("option");
      option.setAttribute("value",key);
      option.textContent=label;
      select.append(option);
    }
    document.getElementById("sequence-gen-row").prepend(select);
  }
  paintSequenceIntroMode("same");
  select.addEventListener("change",()=>{
    if(select.value===seqIntroMode)return;
    pushUndo();
    paintSequenceIntroMode(select.value);
  });
}

function resolveClothAwarePoseText(text,poseId,{outfit,clothStates}){
  if(!text)return {text:"",adjusted:false};
  const nude=clothStates.includes("nude");
  const topless=clothStates.includes("topless");
  const bottomless=clothStates.includes("bottomless");
  let next=text;
  if(poseId==="1v1-foreplay-grope"&&(!outfit||nude||topless)){
    next=text.replace(/\bhand under clothes\s*,?\s*/gi,"")
      .replace(/sliding his hand under her clothes/gi,"caressing her bare body");
  }
  if(poseId==="solo-foreplay-undress"&&(!outfit||nude||(topless&&bottomless))){
    next=text.replace(/\bundressing\s*,\s*lifting own clothes\b/gi,"teasing, presenting");
  }
  return {text:next,adjusted:next!==text};
}

function paintPoseVariationToggle(root=document,enabled=showPoseVariations,available=false){
  const button=root.querySelector("#pose-variation-toggle");
  button.classList.toggle("hidden",!available);
  button.setAttribute("aria-pressed",String(enabled));
  button.textContent="바리에이션 포함 "+(enabled?"켜짐":"꺼짐");
}


function bootProgressiveControls(){
  let button=document.getElementById("pose-variation-toggle");
  if(!button){
    const anchor=document.querySelector("#pose-search");
    button=document.createElement("button");
    button.type="button";
    button.id="pose-variation-toggle";
    button.className="mini";
    button.setAttribute("aria-controls","group-pose-preset");
    anchor.after(button);
  }
  button.addEventListener("click",()=>{
    pushUndo();
    showPoseVariations=!showPoseVariations;
    updateOptionsByCount();
    updateAllDynamicFilters();
    generate();
  });
  paintPoseVariationToggle();
}
validateAllRegistries();
bootProgressiveControls();
bootPrecisionControls();
bootV356Controls();
bootV3581Notices();
bootV357Controls();

bootBgEnrich();
bootPromptDiagnostics();
bootV360Controls();
initSelectionControls();
bootArt();
bootDotToggle();
migrateArtistVaultV29();
bootArtistVault();
bootArtistMixer();
bootTrackB();
bootFavorites();
injectNextStepGuides();
onCharChanged();
updateSliderLabels();
updateOptionsByCount();
updateAllDynamicFilters();
generate();
paintPresetButtons();
paintHistory();
paintUndoButton();
bootSequence();
