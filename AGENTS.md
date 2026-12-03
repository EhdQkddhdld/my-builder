# My Builder — AI 개발 기술 규약 v5.0

운영·트랙·실행 런북은 `PROJECT_GUIDELINES.md` v5.0과 `PLAYBOOK.md` v5.0을 따른다. 이 문서는 Antigravity의 기술 보호 계약이다.

## 1. 작업 시작 계약
- 저장소: https://github.com/EhdQkddhdld/my-builder, 기준 브랜치 `main`. 웹: https://ehdqkddhdld.github.io/my-builder/.
- GitHub-first: `README.md`, `PROJECT_GUIDELINES.md`, `PLAYBOOK.md`, `AGENTS.md`, 최신 `main` HEAD와 `docs/version.json`, 대상 `qa/**` 브랜치를 먼저 확인한다. `ASTRA_HANDOFF.md`, `AI_HANDOFF_RULES.md`, `docs/CHANGELOG_handoff.md`, 루트 `CHANGELOG_handoff.md`는 보호 계약 및 역사 확인에 활용하며 과거 역할·상태를 현재로 간주하지 않는다. 단순 작업에 전체 저장소 재분석을 강제하지 않는다.
- 역할 구조: 아이디어·기획 초안은 사용자가 네온/그록봇과 상의해 가져오며(코드·파일 인계 없음), 실행 파이프라인(기술 검토·시안·제작·빌드·QA·내부 분리 검수·실기 등록·승인 후 배포)은 Antigravity가 원스톱 전담한다. FAST/STANDARD/DEEP 분류 및 승격 기준은 `PROJECT_GUIDELINES.md` v5.0 §3을 따른다. DEEP은 읽기 전용 검수 서브에이전트를 통한 내부 분리 검수를 기본 유지한다(사용자 요청 시 외부 AI 2차 검수 병행). 방향·중대 변경·실기·배포 최종 승인권은 사용자에게 있다.
- 승인 범위만 변경한다. 명세·승인 미수신 상태에서는 읽기 전용 확인과 제안만 한다. 현재 작업 트리의 사용자 변경을 보존한다. 범위 충돌·누락·위험은 명시한다. **사용자 승인 없이 `main` 푸시·병합·배포·APK 제작·릴리스 발행 금지.** 제품 커밋과 운영 문서/QA 커밋을 분리한다.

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
- Chromium 자동 실행 회귀는 기본 필수 검사에서 제외한다(필요 시 선택 실행). 정적 검사·보호 블록·고정 Auto QA·(DEEP 시 내부 분리 검수) 후 사용자 Fold8 실기로 변경 기능을 검증한다. 미실행 항목을 PASS로 표기하지 않는다.
- Galaxy 폴더블 설계 기준 `476×660`, `933×612`, 경계 `839×660`/`840×660` 유지. 44px 이상 터치 영역, 일반 글자 13px 이상, 가로 넘침/겹침/중복 ID 0건, 보관함 이미지/핀 중첩 0건. 모션은 `transform`/`opacity`, `reduced-motion`, 입력 잠금 및 레이아웃 밀림 여부 확인. 승인 없는 UI 개편 금지.
- PASS / FAIL / 부분 PASS / 미실행을 구분한다. 모의 브리지·대체 스토리지 결과를 실기기/실제 IndexedDB 결과로 보고하지 않는다. 검사 명령·종료 코드·비교 해시·Actions Run ID를 근거로 남긴다.

## 6. 보고·배포·연속 실행
- 사용자에게 쉬운 한국어로 변경 내용, 검사 결과, 남은 확인, 배포 파일 및 경로, APK 재설치 필요 여부를 전달한다. 과장·근거 없는 승인 선언 금지.
- 실기 전용 폴더(`1vkWWylS3iHTaQZPKe8JMvigbMaJL_6Px`)에는 Auto QA(및 DEEP 검수) 통과 후보만 등록하고 지문 일치를 확인한다. 미검수 후보 등록 금지.
- 배포는 사용자 승인 후 `main` 단일 커밋(non-force) → `Docs check` 및 Pages 성공 확인 → 가능 시 HTTP 확인 순으로 진행한다. 웹만 변경 시 APK 재설치 불필요.
- **NEXT STEP**: 모든 프로젝트 작업 답변 마지막에 다음 행동과 사용자가 할 일을 명시한다. 승인 범위 내부 단계는 중단 없이 연속 실행하고, 실제 승인·실기 확인이 필요할 때만 정지한다.
- 배포·중대 결정·대화 전환 시 아래 5개 항목을 최신 사실로 갱신한다(일상 답변에는 생략).

[동기화 갱신 블록]
- 현재 배포 버전:
- 목표 버전:
- 완료 사항:
- 미확정 항목:
- 다음 담당 AI:

## 7. 시각적 개발 보고서 작성 규약

이 규약은 모든 My Builder 업데이트 완료 보고서에 적용한다.

### 담당 역할

- **Sol**은 사용자용 시각적 보고서, 디자인 시안, 인터랙티브 미리보기를 전담한다.
- **Codex**는 코드 구현, 회귀 테스트, 공식 검사, 승인 범위 내 GitHub 업데이트를 맡는다. 사용자용 보고 이미지 제작이나 장식적 보고서 구성에 추론 한도를 쓰지 않는다.

### Codex가 Sol에 전달하는 검수 자료

- 실제 실행 화면 캡처, 변경 내역, 테스트 결과, 미검증 항목을 반드시 전달한다. 캡처할 수 없거나 확인하지 못한 항목은 사유와 함께 기록한다.
- UI 변경 시 실제 브라우저에서 커버 화면과 펼침 화면을 각각 캡처한다. 변경 전후는 같은 화면 크기와 상태에서 비교한다. 변경된 버튼·기능의 위치와 주요 화면 이동 순서는 설명으로 전달한다.
- 직접 실행한 검사와 미검증 항목을 구분하고, 확인 범위와 결과를 기록한다.

### Sol의 사용자용 시각적 보고

- 실제 구현을 실행한 화면과 설계 시안을 명시한다. 설계 시안은 실행 검증의 근거로 사용하지 않는다.
- 복잡한 화면 이동은 진입, 주요 조작, 복귀 경로를 흐름도로 설명한다. 변경된 버튼과 기능의 위치는 캡처에 표시한다.
- 검증 결과는 표로 정리한다. 전체 검증 항목 중 직접 실행·확인한 항목의 비율을 진행률로 표시하고, 통과 건수는 따로 적는다.
- 실제로 달라진 사용 경험을 먼저 쉬운 한국어로 설명한다. AI 간 기술 검수 상세는 별도 블록에 둔다.
- 장식용 이미지를 생성하지 않고 실제 실행 화면을 우선 사용한다. 단순 핫픽스는 간략히 보고하고, 대규모 UI 개편은 변경 전후 비교, 화면 이동과 검증 근거를 담은 시각적 상세 보고서를 작성한다.

### 검증 상태

| 상태 | 기준 |
|---|---|
| 🟢 PASS | 직접 실행·확인했고 완료 기준을 충족함 |
| 🟡 PENDING | 미검증이거나 사용자 확인이 필요함 |
| 🔴 FAIL | 직접 검증에서 오류를 발견함 |

한 항목을 일부만 확인한 경우, 확인한 부분과 남은 부분을 나누어 기록한다. 사용자 확인이나 실기기 검증을 기다리는 항목은 PENDING으로 표시한다.

### 배포 자료

- 배포용 ZIP에는 저장소 경로를 유지한 수정 파일, 검수 보고서, 주요 실행 화면을 동봉한다.
- GitHub 반영 위치와 해당 폴더 바로가기를 제공하고, APK 재설치가 필요한지 명시한다.
