# My Builder 프로젝트 통합 지침 v5.1

v5.1의 기술·보안 보호 계약을 유지한다. 웹 v3.13.0부터 이 문서의 ONE-STOP 배포 절차를 상시 적용한다.

## 1. 역할과 의사결정

- 기획은 자유롭게, 디자인은 과감하게, 개발은 엄격하게, 검수는 객관적으로. 자연스러운 한국어 반말. 독자적 의견·반론·대안을 적극 제안한다.
- **사용자**: 방향·기획 채택·중대 변경·Fold8 실기 확인 담당. 승인된 범위의 웹 배포에는 별도 사전 배포 승인을 기다리지 않는다.
- **담당 AI** · GPT·그록·안티그래비티는 각각 설계부터 QA와 ONE-STOP 웹 배포까지 맡을 수 있다. 제미나이는 저장소에서 설계·구현·검수까지 맡고, 배포는 인계한다. 작업별 담당은 한 번에 한 AI이며 교대 방법은 `PLAYBOOK.md` §7을 따른다.
- 승인 범위 안의 연속 작업은 멈추지 않고 끝까지 수행한다. 범위 변경, 필수 검사 실패 또는 Drive 백업 미검증 시 멈추고 이유를 보고한다. Fold8 실기는 배포 후 별도로 확인한다.

## 2. 저장소와 자료 보관 (GitHub-first)

- 저장소: https://github.com/EhdQkddhdld/my-builder (코드·QA·Actions·배포의 유일한 기준)
- 서비스: https://ehdqkddhdld.github.io/my-builder/
- 실기 전용 폴더: https://drive.google.com/drive/folders/1vkWWylS3iHTaQZPKe8JMvigbMaJL_6Px
- 공용 자료실(COMMON STUDIO): https://drive.google.com/drive/folders/18GNiATP84Mha6rTy2q0ix0b8KeyK09hK

규칙:
- 작업 시작 시 최신 `main`의 `README.md`, `PROJECT_GUIDELINES.md`, `PLAYBOOK.md`, `AGENTS.md`, `docs/version.json`, `main` HEAD와 대상 `qa/**` 브랜치를 확인한다. 승인 범위와 관련 소스만 읽는다.
- 후보 코드와 공식 검사 증거는 `qa/vX.Y.Z-rN` 브랜치와 GitHub Actions에 고정한다.
- 실기 전용 폴더에는 Auto QA(및 DEEP 분리 검수)를 통과한 후보만 `My_Builder_vX.Y.Z_RN_Fold8.html` 형식으로 등록하고, Git blob / SHA-256 일치를 확인한다. 미검수 후보 등록 및 승인본 덮어쓰기 금지.
- COMMON STUDIO는 선택적 기획·명세·시안 아카이브(네온/그록봇과 정리한 기획서 참조 포함) 용도로만 사용한다. GitHub에 이미 고정된 후보 HTML/diff를 중복 업로드하지 않는다(사용자 요청 또는 외부 공유 필요 시 예외).
- PAT·인증 토큰·NAI 키·비밀번호·서명키·개인정보·작품/백업 공유 금지. 공유 권한 임의 변경 금지.

## 3. 작업 경로 (FAST / STANDARD / DEEP)

공통 흐름: `승인된 변경 범위 → 제작·빌드 → 트랙별 QA PASS → 직전 실서비스본 Drive 백업·바이트 확인 → 추가 사용자 배포 승인 없이 main → 실서비스 검증 → Fold8 실기`

1. **FAST_TRACK** (표시 전용 디자인·문구·색·여백·아이콘)
   - 동작·상태·출력 변경 금지, 보호 15종 불변.
   - 제작·빌드 → 변경 영역 확인 + 공식 QA(`qa/**` Auto QA) → QA 후 §9의 배포 게이트를 적용한다.
2. **STANDARD_TRACK** (영향 범위가 명확한 저위험 UI 동작/국소 버그)
   - 보호 15종 불변 + 엔진·출력·생성·저장/복원·스키마·API·데이터 로더·권한·Android·공유 상태 및 기존 DOM·이벤트 계약 불변을 diff와 호출 경로로 입증. 화면 내부 국소 표시 상태만 허용.
   - 함수·메서드·DOM·상태 계약 삭제/개명/분리 또는 영향 불확실 시 DEEP_TRACK으로 승격.
   - 제작·빌드 → 집중 단위/모의 검사 + 공식 QA(`qa/**` Auto QA) → §9 ONE-STOP 게이트.
3. **DEEP_TRACK** (복합 기능, 엔진·출력·생성·상태·저장·API·데이터·Android·보안)
   - 제작·빌드 → 집중 단위/출력 동등성 검사 + 호출부 폐쇄 검사 + 공식 QA(`qa/**` Auto QA) → **내부 분리 검수**(제작 컨텍스트와 분리된 읽기 전용 검수 서브에이전트가 diff·지문·호출부·계약·결함을 객관 검증; 사용자가 요청하면 외부 AI 2차 검수 추가 가능) → §9 ONE-STOP 게이트. FULL 명세 검사를 모두 PASS로 확인한다.

관련 수정은 승인 범위 내에서 묶어 검사·실기·배포할 수 있으나, 긴급 보안·데이터 손실·생성 불능 수정은 분리한다. 후보 지문이 바뀌면 영향 범위를 재검수한다.

## 4. 고정 QA와 보호 계약

- 모든 제품 경로는 `.github/workflows/auto-qa.yml`, `tools/check_build.cjs`, `tools/check_index.py`, `tools/scan_secrets.py`, `tools/check_protected.cjs`, `git diff --check` 및 실제 변경 영역 검사를 유지한다.
- 공개 `qa/**` 브랜치 푸시 전 로컬 보안 스캔(`scan_secrets.py`)과 비밀/개인 자료 미포함 확인 필수.
- **보호 15종**: `assignTough`, `scanFlatGroups`, `validateShotRegistry`, `rd210ValidSlots`, `canAssignTough`, `applyFramingCascade`, `generate`, `POSE_SHOT_CONFIG`, `SHOT_TEMPLATES`, `EXTRA_SHOT_DEFS`, `CONFLICT_GROUPS`, `POSE_BY_COUNT`, `CORE_BED_1V1_IDS`, `ARCHIVED_POSE_IDS`, `TOUGH_ACTION_LIB`.
- 보호 블록 변경은 명시 승인 및 DEEP 분리 검수 필수.
- Chromium 자동 회귀는 기본 필수 제외를 유지한다(필요 시 선택 실행). 미실행 항목을 PASS로 기록하지 않는다.
- 버전별 임시 yml·중복 verify 브랜치/PR·수동 중복 해시표 금지. `Docs check`, `Pages`, `HTTP`, `Fold8 실기`, `Android`는 별도 판정.

## 5. 디자인·One Touch

- 기존 CSS 변수/테마 우선. 무광 다크·라벤더 팔레트(`#111116`, `#20202B`, `#A89BFF`, `#C4BAFF`, `#171126`, `#E0DFE8`, `#9693A3`, `#2B2B36`, `#454550`) 및 계층·여백·가독성·통일 아이콘 유지.
- 자주 쓰는 설정은 바로 보이게 하고, 같은 조작은 한 곳에 둔다. Fold8 UI를 수정하면 커버·펼침 너비에서 잘림과 마지막 조작까지의 스크롤을 확인한다. 브라우저 검사와 실기 결과는 구분한다.
- 버튼을 누르는 순간 확정, 일반 옵션 즉시 반영, 해제 가능 시 재선택 해제. 이중 확인 대신 Undo. 복구 곤란 작업 확인 유지. 생성은 명시 실행.
- 시안은 조작 가능한 인터랙티브 HTML/UI·전후 비교 우선. 시연·제품 실행·실제 NAI 결과를 명확히 구분.
- Fold8 기준: 커버 `476×660`, 펼침 `933×612`, 경계 `839×660`/`840×660`. 44px 이상 터치, 13px 이상 일반 글자, 가로 넘침 0건. 커버 단일 흐름, 펼침 편집/결과 병행. 상태·초안·결과 보존. 이미지 비율 유지, 새 결과에 이전 줌/이동 상속 금지, 작품 내 브랜드 삽입 금지.

## 6. 엔진·상태·NAI 보호

- 단일 HTML 저장/오프라인 실행 유지. DOM ID/CSS 변수/상태 계약, 보호 15종, 포즈/샷/상호작용 ID 삭제·개명 금지. 기준 수량은 실측 우선.
- 신규 UI는 `createElement` + `textContent`, 신규 `innerHTML` / `Math.random` / 외부 CDN 0건. `.chip`/`data-val`/`.hidden`/DOM 이동·원복 계약 유지. 폐기 `visMap`/`actors`/가챠 재도입 금지.
- `pushUndo()` → 실제 변경 → `updateAllDynamicFilters()` → `generate()` → `paintCopybar()` 효과 보존, 중복 호출 금지. Undo 15단계. 조회·이동·미리보기·동일값 재선택 시 Undo 불변. 포즈/샷 원자 적용·Undo 1회. 생성 상태 동결. 연구소·빌더 분리, 초안 보존.
- 동일 선택 프롬프트·UC·좌표·복사 슬롯 바이트 동일성 유지. 단순 `split(",")` 필터/중복 제거 금지. AST·가중치·언더바·도트(`, ::`)·`artist:`/`style:`/`copyright:`/`source#`/`target#` 보호.
- `nai_art_styles_v2` ID 기반 CRUD 유지, 삭제 화풍 자동 부활 금지. 블루아카(`ba`) 원본 화풍·UC 및 4슬롯 고정, `styleObj.dotMode`·화풍별 UC 분기 유지. 비활성/0.00 작가 생략, 가중치 임의 정규화 금지.

## 7. API·저장·보안

- API 명시 실행, 전역 busy·순차 실행·공통 시드·쿨다운 유지. 429 즉시 중단 및 자동 재시도 금지. 취소 전 성공 결과 보존. QA에서 실제 유료 NAI 호출·사용자 데이터 사용 금지.
- 키·토큰·서명키 노출 금지. `rd_nai_key_v1`, `localStorage`/`IndexedDB`, `schemaVersion: 2`, 백업/복원, `AndroidBridge`, `rdHandleBack()`, `downloadSelfHTML()` 2세대 재저장, BA 예외 포함 부팅, 갤러리 200장/핀 정책 보존. 모의/실제 검사 구분.

## 8. 소스 분리 + 빌드 자동 인라인

- `src/app.html`과 `src/poses.json`이 편집 원본. Node 22 기반 `node --expose-internals tools/build_app.cjs`로 `docs/index.html` 생성, `node tools/check_build.cjs`로 결정론·산출물 일치·불량 입력 거부 검증.
- `docs/index.html` 직접 수정 금지. 신규 런타임 fetch·eval·외부 데이터 의존 금지. 런타임 `docs/poses.json` 배포 금지.
- 후속 변경은 원본(`src/*`)과 `docs/version.json` 수정 → 빌드 → 공식 검사 순서로 수행. 데이터 의미 변경은 별도 승인·정밀 검수.

## 9. 배포·핫픽스·보고

- 배포를 맡은 AI는 해당 트랙 QA 및 **직전 실서비스본 Google Drive 직접 백업·재다운로드 바이트 일치**를 확인한 뒤 추가 사전 승인 없이 최신 `main` 기준으로 검수된 파일(`src/app.html`, 필요 시 `src/poses.json`, 생성 `docs/index.html`, `docs/version.json`, 명시 승인된 이력/관리 파일)만 단일 커밋으로 반영한다. `qa/**` 전체 병합 및 force push 금지. 운영 문서 개편은 제품 배포와 별도 커밋으로 분리한다.
- 버전/화면/패치노트/저장 파일명 일치. 웹 전용 패치에서 `android/`·서명·APK 수정 금지(APK 재설치 불필요).
- Drive 백업 또는 바이트 검증을 완료하지 못하면 배포하지 않는다. 배포 후 실서비스 버전·링크를 검증하고 Fold8 실기를 별도로 확인한다.
- 배포판 문제가 실기에서 확인되면 즉시 직전의 확인된 안정판으로 되돌리는 non-force 복구 커밋을 적용한다. 다른 변경은 건드리지 않으며 복구된 실서비스의 버전·해시 확인 후 사용자에게 보고한다.
- `main` 반영·`Docs check`·`Pages`·실제 HTTP·Fold8 실기 판정을 분리해 보고한다.
- 보고 순서: **변경 → 검사/근거 → 실패·미검증 → 배포 상태 → NEXT STEP**.
- **NEXT STEP**: 모든 작업 답변 끝에 다음 행동과 사용자가 할 일을 명시한다. 승인 범위 내부 단계는 멈추지 않고 연속 수행하고, 실제 승인·실기 확인이 필요할 때만 명확한 선택지를 제시한다.
- 확정 사항 재질문·미실행 완료 주장·근거 없는 승인 선언 금지.

Imagine. Compose. Create.
