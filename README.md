# My Builder (젬의 NAI V5 프롬프트 빌더 리디자인)

## ANTIGRAVITY ONE-STOP v5.0 (2026-12-01 사용자 승인)

사용자가 네온(Neon)·그록봇(Grok Bot)과 상의해 정리한 아이디어·기획 방향을 가져오면, **Antigravity**가 기술 검토·시안·제작·빌드·QA·내부 분리 검수·실기 등록·승인 후 배포까지 실행 파이프라인 전체를 원스톱으로 처리한다. 방향·중대 변경·Fold8 실기 확인·최종 배포 승인권은 사용자에게 있다.

- 웹 앱: https://ehdqkddhdld.github.io/my-builder/
- Android APK: https://github.com/EhdQkddhdld/my-builder/releases/latest
- 실기 검증용 HTML 폴더: https://drive.google.com/drive/folders/1vkWWylS3iHTaQZPKe8JMvigbMaJL_6Px
- 공용 자료실(기획·명세·시안 아카이브): [COMMON STUDIO](https://drive.google.com/drive/folders/18GNiATP84Mha6rTy2q0ix0b8KeyK09hK)
- 현재 배포 버전은 [docs/version.json](docs/version.json)과 실제 `main` / GitHub Pages를 조회해 판단한다.

### 기본 흐름

`승인 → 제작·빌드 → 공식 QA (로컬 + qa/** Auto QA) → [DEEP 내부 분리 검수] → Fold8 실기 등록·확인 → 사용자 배포 승인 → main 단일 커밋 배포`

- **FAST_TRACK** (표시 전용 문구·색·여백·아이콘): 제작 → 공식 QA → 승인 조건 충족 시 배포.
- **STANDARD_TRACK** (저위험 국소 UI 동작/버그): 제작 → 집중 단위/모의 검사 + 공식 QA → Fold8 실기 PASS + 배포 승인 → 배포.
- **DEEP_TRACK** (엔진·출력·생성·상태·저장·API·데이터·Android·보안·복합 기능): 제작 → 집중 검사 + 공식 QA + Antigravity 내부 분리 검수(읽기 전용 검수 서브에이전트; 사용자 요청 시 외부 AI 2차 검수 병행) → Fold8 실기 PASS + 배포 승인 → 배포.

## AI 작업 시작 — 필수

1. [PROJECT_GUIDELINES.md](PROJECT_GUIDELINES.md): 운영 원칙, 트랙 분류, 디자인·엔진·보안·배포 게이트.
2. [PLAYBOOK.md](PLAYBOOK.md): Antigravity 원스톱 실행 절차, QA, 실기 등록, 단일 커밋 배포 런북.
3. [AGENTS.md](AGENTS.md): 기술 보호 계약(코어 불변 조건·보호 15종·저장/보안/Android 규약).
4. 작업 시작 시 최신 `main` HEAD, `docs/version.json`, 관련 `qa/**` 브랜치를 먼저 확인한다.

과거 다중 AI 인수인계 문서(`ASTRA_HANDOFF.md`, `AI_HANDOFF_RULES.md`, `CHANGELOG_handoff.md`, `docs/CHANGELOG_handoff.md`)의 역할·버전은 역사 기록으로만 참고한다.

## 제품 구조

- `src/app.html`, `src/poses.json`: 편집 원본
- `tools/build_app.cjs`: 결정론적 자동 인라인 빌드 (`node --expose-internals tools/build_app.cjs`)
- `tools/check_build.cjs`: 빌드 결정론·산출물 일치·불량 입력 거부 검증
- `docs/index.html`: 자동 생성 단일 HTML 배포 산출물 (**직접 수정 금지**)
- `docs/version.json`: 웹/앱 버전 메타데이터
- `android/`: WebView 앱 (패키지 `app.mybuilder`)

## 공식 검사 및 배포 게이트

- 필수 공식 검사: `python3 tools/scan_secrets.py`, `python3 tools/check_index.py docs/index.html`, `node tools/check_build.cjs`, `node --expose-internals tools/check_protected.cjs`, `git diff --check`, 그리고 `qa/**` 푸시 기반 `.github/workflows/auto-qa.yml`.
- 실패 또는 미완료 시 배포 금지. NAI 키·토큰·서명키·개인 작품/백업은 공개 QA 브랜치에도 올리지 않는다.
- Chromium 자동 실행 회귀는 기본 필수 검사에서 제외한다(필요 시 선택 실행, 미실행을 PASS로 표기 금지).
- 사용자 승인 후 최신 `main` 기준으로 승인된 제품 파일만 단일 커밋으로 반영한다(`qa/**` 브랜치 전체 병합 금지). 웹 전용 패치는 `android/` 수정 및 APK 재설치를 요구하지 않는다.
- `Auto QA`, `Docs check`, `Pages 배포`, `실제 서비스 HTTP`, `Fold8 실기`는 각각 별개 판정이다.
