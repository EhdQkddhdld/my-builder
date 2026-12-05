# My Builder — AI 개발 기술 규약 v5.1

운영과 검수 트랙은 `PROJECT_GUIDELINES.md`, 실행 절차는 `PLAYBOOK.md`를 따른다.

## 1. 작업 시작 계약
- 저장소: https://github.com/EhdQkddhdld/my-builder, 기준 브랜치 `main`. 웹: https://ehdqkddhdld.github.io/my-builder/.
- GitHub-first: `README.md`, `PROJECT_GUIDELINES.md`, `PLAYBOOK.md`, `AGENTS.md`, 최신 `main` HEAD와 `docs/version.json`, 대상 `qa/**` 브랜치를 먼저 확인한다. `ASTRA_HANDOFF.md`, `AI_HANDOFF_RULES.md`, `docs/CHANGELOG_handoff.md`, 루트 `CHANGELOG_handoff.md`는 보호 계약 및 역사 확인에 활용하며 과거 역할·상태를 현재로 간주하지 않는다. 단순 작업에 전체 저장소 재분석을 강제하지 않는다.
- GPT·그록·안티그래비티는 작업을 맡으면 설계부터 승인 후 배포까지 진행한다. 제미나이는 저장소에서 설계·구현·검수까지 진행하고 배포 단계는 다른 AI에 넘긴다. 같은 변경 건은 한 번에 한 AI가 맡는다.
- 작업 시작과 교대 시 GitHub 고정 이슈 [빌더 업데이트 현황](https://github.com/EhdQkddhdld/my-builder/issues/10)을 읽고 대상 브랜치, 후보 커밋, 로컬 작업 트리, 실제 검수·배포 상태를 대조한다. 기존 변경을 보존하고 남은 단계부터 진행한다. 인계 절차와 이슈 양식은 `PLAYBOOK.md` §7을 따른다.
- FAST/STANDARD/DEEP 분류와 승격은 `PROJECT_GUIDELINES.md` §3을 따른다. DEEP은 읽기 전용 검수 서브에이전트를 통한 내부 분리 검수를 유지한다. 사용자가 요청하면 외부 AI 2차 검수를 병행할 수 있다. 방향·중대 변경과 Fold8 실기 확인은 사용자가 맡는다. 승인된 범위의 웹 배포는 ONE-STOP 게이트를 통과하면 추가 사전 승인 없이 진행한다.
- 승인 범위만 변경한다. 명세·승인 미수신 상태에서는 읽기 전용 확인과 제안만 한다. 현재 작업 트리의 사용자 변경을 보존한다. 범위 충돌·누락·위험은 명시한다. **웹 v3.13.0부터 해당 트랙 QA와 직전 실서비스본 Drive 백업·바이트 확인을 모두 통과해야 `main`에 반영한다. 별도 사전 배포 승인 대기는 없다.** Android 네이티브 변경·APK 제작·릴리스 발행은 별도 명세·승인 절차를 유지한다. 제품 커밋과 운영 문서/QA 커밋을 분리한다.

## 2. 파일과 버전 계약
- 웹 배포 본체는 단일 `docs/index.html`, 버전 정보는 `docs/version.json`. 편집 원본은 `src/app.html`, `src/poses.json`이며 `node --expose-internals tools/build_app.cjs`로 생성한다. **생성 HTML 직접 수정 금지.** `node tools/check_build.cjs`로 결정론 및 산출물 일치·불량 입력 거부를 검사한다. 신규 런타임 데이터 fetch 금지. 웹 수정 시 두 파일의 버전과 화면/제목/패치노트/HTML 저장 파일명을 일치시킨다. 웹 전용 패치에서는 `android/`와 APK를 수정하지 않는다(`docs/version.json`의 `apk`/`apk_version_code`는 최신 배포 Android 기준 유지).
- 원본 Core v3.67.0, 기존 버전 스냅샷, 검사 도구, 워크플로를 승인 없이 덮어쓰지 않는다. 외부 라이브러리/CDN 신규 추가 및 기존 의존성 임의 제거 금지. 승인 없는 리팩터링·압축·데이터 삭제·ID 개명 금지.
- 기존 CSS 변수, DOM ID, 이벤트 계약을 유지한다.

## 3. 코어 불변 조건
- 동일 선택/동일 난수 조건에서 메인·캐릭터·공통 UC·개별 UC·복사 슬롯의 출력은 바이트 동일해야 한다. 기능 변경이 명세상 출력 변경을 요구하면 허용된 차이를 명시하고 나머지를 회귀 검사한다.
- `generate()`, `scanFlatGroups()`, `assignTough()`, `validateShotRegistry()`, `rd210ValidSlots()` 및 복잡한 필터링·연쇄 처리(`CONFLICT_GROUPS`, `canAssignTough`, `applyFramingCascade`), 보호 15종과 최신 기준 소스의 포즈/샷/상호작용 ID·레지스트리 두 계층 구조를 보존한다. 수량은 기준본 실측이 우선이며 폐기된 `visMap`/`actors`/가챠를 재도입하지 않는다.
- 태그 처리: 단순 comma split 기반 필터·중복 제거 금지. 기존 AST 처리, 사용자 가중치 수치, 언더바, 도트 닫기 `, ::`, `artist:`/`style:`/`copyright:`/`source#`/`target#` 보호. 도트 모드 판정은 `styleObj.dotMode`. 도트 모드의 기존 UC 처리 보존.
- 그림체는 ID 기반 CRUD `nai_art_styles_v2` 유지, 0개일 때 삭제한 화풍 자동 부활 금지. Blue Archive(`ba`)의 기존 화풍/UC 및 4슬롯 고정은 명시 승인 없이는 변경하지 않는다. 원본 제로 액티브 규약과 웹 셸의 승인된 BA 기본 선택 예외를 구분하고 기본값을 임의 주입하지 않는다.
- 실제 사용자 상태 변경 전 `pushUndo()` 1회. Undo 15단계. 화면 이동·복사·단순 표시 변경·같은 값 재선택 등 상태 비변경 시 Undo 오염 금지. 기존 상태 변경 경로의 `updateAllDynamicFilters()` → `generate()` → `paintCopybar()` 효과를 보존하되 내부 호출을 중복 실행하지 않는다.
- 칩은 `.chip`과 `data-val`, 조건부 기능 숨김은 기존 `.hidden` 사용. `isShown()`이 생성에 관여하므로 화면 목차용 숨김은 논리적 필터 상태와 분리한다. 기존 DOM을 복제하지 말고 이동/원복한다. 신규·수정 UI는 `createElement`/`textContent`; 신규 `innerHTML` 0건. 레이어와 코어 `generate` 내 신규 `Math.random` 0건.

## 4. 저장·보안·Android
- `schemaVersion: 2` 및 구 프리셋/백업 하위 호환. 기존 `localStorage`/`IndexedDB` 키·스키마/마이그레이션(`rd_v30_prefs_v1`, `rd_v30_draft_v1`, 작가·화풍·캐릭터·즐겨찾기·시퀀스·히스토리, 갤러리/썸네일 DB) 유지.
- NAI API 키는 기존 `rd_nai_key_v1` 로컬 저장 경로에서만 관리. 키 값, GitHub 토큰, 개인키, 서명키, 사용자 백업 및 보관함 사진을 소스/보고서/커밋/Drive에 포함하지 않는다. 기존 키 지우기 유지. 승인 없는 외부 요청 및 실제 유료 NAI 호출 금지. 429 자동 재시도 금지.
- `window.rdHandleBack()`의 기존 우선순위·`true`/`false` 반환, Escape, `AndroidBridge.saveBase64`, `copyText`, `shareText`, `haptic`, `hapticKind` 및 기존 앱 폴백 유지. Android 패키지 `app.mybuilder`, 최신 기준 `versionCode`와 영구 서명 체계 보존. 키 재생성·교체 금지.
- `downloadSelfHTML()`의 기존 원복 체인, 런타임 위젯 정리, API 키 제거, 클린 재부팅, 상세/시트 열림 포함 2세대 재저장 계약을 보존하고 변경 영향에 따라 실기 검증한다.

## 5. 필수 검수
- `python3 tools/scan_secrets.py`, `python3 tools/check_index.py docs/index.html`, `node tools/check_build.cjs`, `node --expose-internals tools/check_protected.cjs`, `git diff --check` 및 `qa/**` Auto QA 실제 실행 증거 필수. 필수 실패/누락 시 배포 금지. 검사 자체를 약화하지 않는다.
- Chromium 자동 실행 회귀는 기본 필수 검사에서 제외한다(필요 시 선택 실행). 정적 검사·보호 블록·고정 Auto QA·(DEEP 시 내부 분리 검수) 을 완료한다. 웹 UI 변경의 명세상 Fold8 브라우저 검수는 배포 전에, 사용자 Fold8 실기는 실서비스 검증 뒤에 수행한다. 미실행 항목을 PASS로 표기하지 않는다.
- Galaxy 폴더블 설계 기준 `476×660`, `933×612`, 경계 `839×660`/`840×660` 유지. 44px 이상 터치 영역, 일반 글자 13px 이상, 가로 넘침/겹침/중복 ID 0건, 보관함 이미지/핀 중첩 0건. 모션은 `transform`/`opacity`, `reduced-motion`, 입력 잠금 및 레이아웃 밀림 여부 확인. 승인 없는 UI 개편 금지.
- PASS / FAIL / 부분 PASS / 미실행을 구분한다. 모의 브리지·대체 스토리지 결과를 실기기/실제 IndexedDB 결과로 보고하지 않는다. 검사 명령·종료 코드·비교 해시·Actions Run ID를 근거로 남긴다.

## 6. 보고·배포·연속 실행
- 자연스러운 한국어 반말로 변경 내용과 실제 확인 결과부터 말한다. 간단한 확인은 가볍게 답하고, 설계나 디버깅을 함께 할 때는 이유와 대안을 충분히 설명한다. 남은 확인, 배포 링크, APK 재설치 여부는 관련 있을 때 알려준다.
- 실기 전용 폴더(`1vkWWylS3iHTaQZPKe8JMvigbMaJL_6Px`)에는 Auto QA(및 DEEP 검수) 통과 후보만 등록하고 지문 일치를 확인한다. 미검수 후보 등록 금지.
- 배포는 트랙별 필수 QA PASS → 직전 공개본 Drive 직접 백업 및 다운로드 바이트 대조 → 추가 사전 승인 없이 `main` 단일 커밋(non-force) → `Docs check`·Pages·실서비스 확인 → Fold8 실기 순서로 진행한다. 백업 미검증 시 배포 금지. 실기에서 배포판 문제가 확인되면 `PLAYBOOK.md`의 롤백 절차로 즉시 안정판을 복구하고 사용자에게 알린다. 웹만 변경 시 APK 재설치 불필요.
- **NEXT STEP**: 모든 프로젝트 작업 답변 마지막에 다음 행동과 사용자가 할 일을 명시한다. 승인 범위 내부 단계는 중단 없이 연속 실행하고, 실제 승인·실기 확인이 필요할 때만 정지한다.
- 교대해도 검수 후보와 승인된 변경 범위가 같으면 남은 배포 단계를 진행한다. 후보가 바뀌면 재검수하고, 변경 범위가 달라지면 승인을 확인한다. 배포 전 브라우저와 배포 후 실기 결과를 구분한다.
- 담당 AI가 바뀌거나 중대 결정·검수·배포가 끝나면 고정 이슈를 실제 상태에 맞춰 갱신한다.
