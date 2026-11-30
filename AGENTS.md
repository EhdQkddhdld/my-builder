# My Builder — AI 개발 기술 규약 v4.1

협업·트랙·공용 인계는 PROJECT_GUIDELINES.md와 PLAYBOOK.md를 따른다. 이 문서는 기술 보호 계약이다.

## 1. 작업 시작 계약
- 저장소: https://github.com/EhdQkddhdld/my-builder, 기준 브랜치 main. 웹: https://ehdqkddhdld.github.io/my-builder/.
- GitHub-first: `README.md`, `PROJECT_GUIDELINES.md`, `PLAYBOOK.md`, `AGENTS.md`, 최신 `main` HEAD와 `docs/version.json`, 대상 QA 브랜치의 단일 작업 기록/승인 범위/후보 지문/실행 증거 및 관련 AGENTS 계층을 먼저 확인한다. `ASTRA_HANDOFF.md`, `AI_HANDOFF_RULES.md`, `docs/CHANGELOG_handoff.md`, 루트 `CHANGELOG_handoff.md`는 관련 보호 계약 및 역사 확인에 활용한다. 과거 상태·역할을 현재로 간주하지 않는다. 단순 작업에 전체 저장소 재분석을 강제하지 않는다.
- Chat Sol 메인·GitHub 쓰기/배포 전담, Work와 Neon은 동등한 선택적 협업 파트너(기획·연구·제작·실행 검사·검수)로 가용 환경에 따라 대체한다. FAST/STANDARD/DEEP 분류 및 승격 기준은 PROJECT_GUIDELINES.md v4.3.1 §3을 따른다. DEEP은 제작에 참여하지 않은 다른 AI 독립 검수(같은 Sol의 Chat/Work 전환은 제외). 사용자 방향·중대 변경·배포 승인권. Codex·Neon 일반 Chat·동시 수정 금지.
- 최신 명세의 범위만 변경한다. 명세 미수신 상태에서는 읽기 전용 확인만 한다. 동시에 같은 기능을 수정하지 않는다. 현재 작업 트리의 사용자 변경을 보존한다. 범위 충돌, 누락, 위험은 명시한다. 승인 없이 main 푸시·병합·배포·APK 제작·릴리스 발행 금지. 필요한 경우 작업 브랜치/PR로 준비한다. 제품 수정은 승인 범위 내에서만 수행하고, QA 및 제품 커밋을 분리한다.

## 2. 파일과 버전 계약
- 웹 배포 본체는 단일 `docs/index.html`, 버전 정보는 `docs/version.json`. v3.5.8 승인 전환 후 `src/app.html`, `src/poses.json`이 편집 원본이며 `node --expose-internals tools/build_app.cjs`로 생성한다. 생성 HTML 직접 수정 금지. `node tools/check_build.cjs`로 결정론 및 산출물 일치 검사. 신규 런타임 데이터 fetch 금지. 최초 전환은 고정 v3.5.7 바이트 동일 재현 및 메타데이터 외 변경 금지. 웹 수정 시 두 파일의 버전과 필요한 화면/제목/패치노트/HTML 저장 파일명을 일치시킨다. 웹 전용 패치에서는 apk, apk_version_code와 android/를 수정하지 않는다. 인수인계 문서 변경은 해당 명세나 사용자 승인 범위에 따른다.
- 원본 Core v3.67.0, 기존 버전 스냅샷, 검사 도구, 워크플로를 임의로 덮어쓰지 않는다. 외부 라이브러리/CDN을 신규 추가하지 않는다. 기존 의존성의 임의 제거 역시 금지. 명세 승인 없이 리팩터링/압축/데이터 삭제/ID 이름 변경 금지.
- 코드 제공 시 수정된 함수 전체 또는 완전한 HTML을 제공한다. 생략 표기 금지. 수정 위치는 고유한 함수명/주석으로 지정한다. 기존 CSS 변수, DOM ID, 이벤트 계약 유지.

## 3. 코어 불변 조건
- 동일 선택/동일 난수 조건에서 메인·캐릭터·공통 UC·개별 UC·복사 슬롯의 출력은 바이트 동일해야 한다. 기능 변경이 명세상 출력 변경을 요구하면 허용된 차이를 별도로 명시하고 나머지를 회귀 검사한다.
- `generate()`, `scanFlatGroups()`, `assignTough()`, `validateShotRegistry()`, `rd210ValidSlots()` 및 복잡한 필터링·연쇄 처리(`CONFLICT_GROUPS`, `canAssignTough`, `applyFramingCascade`) 보존. 최신 기준 소스의 포즈/샷/상호작용 ID와 레지스트리 및 두 계층 구조를 보존한다. 수량은 기준본 실측이 우선이며 역사 수량은 현재 계약으로 간주하지 않는다. 폐기된 visMap/actors를 재도입하지 않는다.
- 태그 처리: 단순 comma split 기반 필터·중복 제거 금지. 기존 AST 처리, 사용자 가중치 수치, 언더바, 도트 닫기 `, ::`, artist:/style:/copyright:/source#/target# 보호. 도트 모드 판정은 styleObj.dotMode. 도트 모드의 기존 UC 처리 보존.
- 그림체는 ID 기반 CRUD `nai_art_styles_v2` 유지, 0개일 때 삭제한 화풍 자동 부활 금지. Blue Archive(`ba`)의 기존 화풍/UC 및 4슬롯 고정은 명시 승인 없이는 변경하지 않는다. 원본 제로 액티브 규약과 웹 셸의 승인된 BA 기본 선택 예외를 구분하고 최신 부팅 정책을 회귀 검사한다. 기본값을 임의로 주입하지 않는다.
- 실제 사용자 상태 변경 전 `pushUndo()` 1회. Undo 15단계. 화면 이동·복사·단순 표시 변경·같은 값 재선택 등 상태 비변경 시 Undo 오염 금지. 기존 상태 변경 경로의 `updateAllDynamicFilters()` → `generate()` → `paintCopybar()` 효과를 보존하되 기존 내부 호출을 중복 실행하지 않는다.
- 칩은 `.chip`과 `data-val`, 조건부 기능 숨김은 기존 `.hidden` 사용. 단, `isShown()`이 생성에 관여하므로 화면 목차용 숨김은 논리적 필터 상태와 분리한다. 기존 DOM을 복제하지 말고 이동/원복한다. 신규·수정 UI는 createElement/textContent; 신규 innerHTML 0건. 레이어와 코어 generate 내 신규 Math.random 0건.

## 4. 저장·보안·Android
- schemaVersion 2 및 구 프리셋/백업 하위 호환. 기존 localStorage/IndexedDB 키·스키마/마이그레이션을 보존. `rd_v30_prefs_v1`, `rd_v30_draft_v1`, 기존 작가·화풍·캐릭터·즐겨찾기·시퀀스·히스토리 및 갤러리/썸네일 DB 계약 유지. 세부 키는 기존 AI_HANDOFF_RULES 및 실제 코드 확인.
- NAI API 키는 기존 `rd_nai_key_v1` 로컬 저장 경로에서만 관리. 키 값, GitHub 토큰, 개인키, 서명키, 사용자 백업 및 보관함 사진을 소스/보고서/커밋/ZIP에 포함하지 않는다. 기존 키 지우기 유지. 승인 없는 외부 요청 및 실제 유료 NAI 호출 금지. 429 재시도 금지.
- `window.rdHandleBack()`의 기존 우선순위·true/false 반환, Escape, `AndroidBridge.saveBase64`, copyText, shareText, haptic, hapticKind 및 기존 앱 폴백 유지. Android 패키지 `app.mybuilder`, 최신 기준 versionCode와 영구 서명 체계 보존. 키 재생성·교체 금지.
- `downloadSelfHTML()`의 기존 원복 체인과 런타임 위젯 정리, API 키 제거 및 클린 재부팅을 보존. 상세 페이지/시트가 열린 상태 포함 2세대 재저장 계약을 유지하고 변경 영향에 따라 실기 검증한다.

## 5. 필수 검수
- `python3 tools/scan_secrets.py`, `python3 tools/check_index.py docs/index.html`, `git diff --check` 실제 실행 증거 필수. 정확한 후보와 영향 범위가 일치하는 유효 증거는 PLAYBOOK 기준으로 승계한다. 필수 실패/누락 시 배포 금지. 검사 자체를 약화하지 않는다. Git diff/변경 경로/버전/해시를 확인한다.
- 2026-11-29 사용자 승인(v3.5.5 R3부터): Chromium 자동 실행 회귀는 기본 필수 검사에서 제외한다. 정적 검사·보호 블록·고정 Auto QA 및 해당 독립 검수 후 사용자 Fold8 실기로 변경 기능을 검증한다. 출력 동일성 계약, 변경 이벤트, Undo, 백업/프리셋 복구, HTML 2세대, Back/Escape, Android 브리지 호환은 유지하며 변경 영향에 맞춘 실기 항목 및 필요한 비브라우저 단위 검사를 선정한다. 출력 표본 수 및 해상도는 실제 수행한 범위만 기록한다. 선택값 및 난수 조건은 기준본과 동일하게 설정한다. v3.5.5 R3의 기존 미실행 Chromium 검사 4종은 사용자 명시 승인으로 생략하며 PASS가 아니다.
- Galaxy 폴더블 설계 기준 476×660, 933×612, 경계 839×660/840×660은 유지한다. 자동 4해상도 실행 검사는 필수에서 제외하고 실기 커버/펼침 확인 결과를 기록한다. 44px 이상 터치 영역, 일반 글자 13px 이상, 가로 넘침/겹침/중복 ID 0건, 보관함 이미지/핀 중첩 0건. 모션은 transform/opacity, reduced-motion, 입력 잠금 및 레이아웃 밀림 여부 확인. 해당 명세에 없는 UI 개편은 금지.
- PASS/FAIL/부분 PASS/미실행을 분리. 모의 브리지나 대체 localStorage를 실기기/실제 IndexedDB 결과로 보고하지 않는다. 실험한 표본을 전수 검증으로 부풀리지 않는다. 실패 및 기준본 자체의 오류도 기록한다. 검사 로그·명령·비교 해시를 근거로 남긴다.

## 6. 보고·배포·한도 운영
- 사용자에게 쉬운 한국어로 변경 내용, 현재 상태, 남은 확인, 올릴 파일 및 경로, APK 재설치 필요 여부를 전달. 함수/DOM/키/기술 전문 용어는 별도의 Neon 검수 블록에만 기재한다. 과장·근거 없는 승인 선언 금지.
- 공용 산출물은 PROJECT_GUIDELINES.md와 PLAYBOOK.md의 v4.3.1 트랙별 인계 규칙에 따라 COMMON STUDIO 및 GitHub에 원본 바이트·지문·검수 근거·직접 링크로 보관. 동일 blob 재사용, 장애 대체 경로를 제외한 반복 ZIP 금지. 승인된 제품 파일만 GitHub에 반영.
- 웹 대상: https://github.com/EhdQkddhdld/my-builder/tree/main/docs ; 루트: https://github.com/EhdQkddhdld/my-builder ; Actions: https://github.com/EhdQkddhdld/my-builder/actions. 배포는 사용자 승인 후 docs-check 및 Pages 성공 확인. 웹만 변경 시 APK 재설치 불필요. 네이티브 수정은 별도 명세/승인 및 동일 서명, versionCode 증가 필요.
- Chat 메인, Work = Neon 동등 협업. 인계 준비 완료 조건: 상대가 읽을 수 있는 고정 GitHub 원본 또는 COMMON STUDIO 원본 직접 링크와 지문이 확보되어야 한다. 공개 등록 전 보안 검사 미완료 또는 GitHub 접근·실행 장애 시 비밀/개인 자료 미포함 후보를 COMMON STUDIO에 원본으로 등록하고 재다운로드 지문을 확인한 후 인계한다. 사용자에게 파일 운반을 요구하지 않는다. 미검수 후보는 실기 전용 폴더에 등록하지 않는다. NEXT STEP: 모든 프로젝트 작업 답변의 마지막에 다음 담당자·다음 행동·사용자가 할 일을 명시한다. 진행 가능한 승인 범위 내부 단계는 응답을 종료하지 말고 연속 실행한다. 실제 승인 필요 시 승인/보류 버튼 또는 명확한 선택, 외부 인계 시 원본 접근·지문 확인 후 직접 링크가 포함된 복사용 메시지, 완료 시 실기 확인 또는 다음 개선 제안을 제공한다. 사용자가 '다음'을 입력해야만 내부 진행을 재개하는 방식 금지. 외부 AI 호출·설정 변경·백그라운드 실행을 실제 수행했다고 가정하지 않는다. 사용자가 선택한 모델/추론 설정을 유지한다. 관련 영역만 탐색하고 정확한 후보의 유효 테스트 증거를 재사용하되 필수 검증을 생략하지 않는다. 승인 없는 반복 작업이나 모델 전환은 하지 않는다. 환경 장애 시 PLAYBOOK의 대체 경로를 사용한다.
- 배포·중대 결정·대화 전환·외부 인계 시 다음 5개 항목을 최신 사실로 갱신한다. 일상 답변에는 생략한다.

[동기화 갱신 블록]
- 현재 배포 버전:
- 목표 버전:
- 완료 사항:
- 미확정 항목:
- 다음 담당 AI:
