# My Builder (젬의 NAI V5 프롬프트 빌더 리디자인)

## SPEED & QUALITY v4.2 (v3.5.7부터 · 2026-11-30 사용자 승인)

Chat Sol 메인, Work 코드 제작·실행 검사 보조, Neon 기획·전문 자문·독립 검수 및 Work 한도와 무관한 양방향 페어 제작. 사용자 최종 결정. 디자인 전용은 Sol 자체 제작·FAST_TRACK, 기타 코드는 Sol/Work 제작 후 Neon 독립 검수, Neon 제작 시 Neon 자체 검사와 Sol 독립 검수. Chat Sol만 GitHub 쓰기 및 배포.

- 공용 산출물: [COMMON STUDIO](https://drive.google.com/drive/folders/18GNiATP84Mha6rTy2q0ix0b8KeyK09hK)
- 웹 앱: https://ehdqkddhdld.github.io/my-builder/
- Android APK: https://github.com/EhdQkddhdld/my-builder/releases/latest
- 현재 버전은 [docs/version.json](docs/version.json)과 실제 main/Pages를 조회해 판단한다.

DEEP_TRACK A(Sol/Work 제작)는 공개 QA 등록 전 보안 검사 후 고정 기준/후보/검사기 커밋·SHA-256/Git blob을 인계하고 Neon이 GitHub에서 읽기 전용으로 직접 확보·검수한다. 동일 GitHub 원본의 Drive 중복 업로드는 생략하고 장애 시 Drive 원본·근거 선등록/재다운로드 지문 대조로 폴백한다. B(Neon 제작)는 Drive 원본·근거 선등록/재다운로드 지문 대조 후 Sol 독립 검수. 승인 명세와 독립 검수 기록은 COMMON STUDIO에 보존한다. Neon에 인증 토큰을 제공하지 않는다. 담당 전환·완료 시 복사 가능한 인계 필수.

## AI 작업 시작 — 필수

1. [PROJECT_GUIDELINES.md](PROJECT_GUIDELINES.md): ChatGPT와 Neon 양 AI 공통 최신 통합 지침.
2. [PLAYBOOK.md](PLAYBOOK.md): 최신 협업 체계, GitHub-first 실행 절차, QA 증거 승계, 장애 우회, 원자적 배포.
3. [AGENTS.md](AGENTS.md): 보호 계약 및 기술 규약.
4. 최신 main과 대상 QA 브랜치 README, 승인 시안/명세, 제품 후보 커밋과 검사 증거를 확인한다.

역할·트랙은 PROJECT_GUIDELINES.md, 실행 절차는 PLAYBOOK.md, 기술 보호는 AGENTS.md를 따른다. 자동 공유나 자동 AI 호출을 가정하지 않는다. 과거 인수인계 문서의 역할과 버전은 역사 기록이다.

## 제품 구조

- `src/app.html`, `src/poses.json`: v3.5.8 전환 이후 편집 원본
- `tools/build_app.cjs`: 결정론적 자동 인라인 빌드
- `docs/index.html`: 자동 생성하는 단일 HTML 배포 산출물 (직접 수정 금지)
- `docs/version.json`: 웹/앱 버전
- `android/`: WebView 앱 (패키지 app.mybuilder)
- `CHANGELOG_handoff.md`, `docs/CHANGELOG_handoff.md`: 기술·변경 이력

## 웹 배포

고정 Auto QA를 사용한다. UI/디자인 전용·보호 블록 15종 불변·Actions 성공 시 빠른 트랙, 그 외 코드 수정은 정밀 트랙(제작자에 따라 Neon 또는 Sol 독립 검수)이다. 사용자 승인 후 Chat Sol이 최신 main을 기준으로 승인된 제품 파일만 단일 커밋에 반영한다. QA 브랜치 전체 병합 금지. 웹 배포는 Android 수정이나 APK 재설치를 요구하지 않는다.

2026-11-30 v3.5.8 소스 분리 + 빌드 자동 인라인 승인. 런타임 fetch 분리 철회, 원클릭 갱신 보류. 전환 후 `node --expose-internals tools/build_app.cjs`로 빌드하고 `node tools/check_build.cjs`로 산출물 일치와 결정론을 검증한다. 단일 HTML·APK·오프라인·HTML 저장 계약 유지. 승인된 소스·빌드 도구·기존 검사 워크플로·운영 지침만 제품과 함께 반영할 수 있다. 세부 절차는 PLAYBOOK 참고.

공식 검사: `python3 tools/scan_secrets.py`, `python3 tools/check_index.py docs/index.html`, `git diff --check`. 실패/미완료 시 배포 금지. NAI 키·토큰·서명키·개인 작품/백업은 공개 QA 브랜치에도 올리지 않는다. 동일 선택의 기존 프롬프트 출력과 보호 계약을 보존한다.

v4.1 사용자 승인: Chromium 자동 실행 회귀는 기본 필수 검사에서 제외한다. 정적 검사·보호 블록·고정 Auto QA·해당 독립 검수 후 사용자 Fold8 실기로 변경 기능을 검증한다. DEEP_TRACK은 검증된 후보로 실기 PASS 및 배포 승인 후 배포한다. 미실행 항목을 PASS로 표시하지 않는다. GitHub Actions와 Pages 배포 성공, 실제 서비스 HTTP, Fold8 실기기 확인은 서로 별개의 판정이다.
