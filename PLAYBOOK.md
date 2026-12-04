# My Builder 실행 PLAYBOOK v5.1

`PROJECT_GUIDELINES.md`와 `AGENTS.md`의 기술·보안·실기 기준을 따른다.

## 1. 작업 시작 체크리스트

1. 작업 환경의 저장소에서 `git fetch origin`을 실행하고 고정 이슈 [빌더 업데이트 현황](https://github.com/EhdQkddhdld/my-builder/issues/10), `main` HEAD, `docs/version.json`, 대상 브랜치와 후보 커밋을 확인한다. 교대 작업은 로컬 작업 트리도 확인한 뒤 기존 변경을 보존하며 이어서 진행한다.
2. 필요 시 `README.md`, `PROJECT_GUIDELINES.md`, `PLAYBOOK.md`, `AGENTS.md` 및 관련 소스만 확인한다(단순 작업에 전체 저장소 재분석 금지).
3. 첫 단계에서 `FAST` / `STANDARD` / `DEEP` 트랙을 확정한다(애매하면 `DEEP`).
4. 승인 범위를 확정한다. 명세/승인 미수신 상태에서는 읽기 전용 확인 및 제안만 수행한다.

## 2. 구현 · 빌드 · 로컬 QA

1. 최신 `origin/main`에서 `qa/vX.Y.Z-rN` 브랜치를 분기한다(이미 존재하면 재사용하거나 R번호를 올린다).
2. `src/app.html`(필요 시 `src/poses.json`)과 `docs/version.json`을 승인 범위 내에서 수정한다. `docs/index.html`은 직접 수정하지 않는다.
3. 결정론 빌드를 실행한다:
   ```sh
   node --expose-internals tools/build_app.cjs
   ```
4. **공개 푸시 전 필수 로컬 검사**를 모두 실행하고 종료 코드·출력·파일 지문(Git blob, SHA-256)을 기록한다:
   ```sh
   python3 tools/scan_secrets.py
   python3 tools/check_index.py docs/index.html
   node tools/check_build.cjs
   git show origin/main:docs/index.html > /tmp/baseline_index.html
   node --expose-internals tools/check_protected.cjs /tmp/baseline_index.html docs/index.html
   git diff --check origin/main
   ```
5. **호출부 폐쇄 검사**: 함수·메서드·상태·DOM 계약을 변경/삭제/개명할 때 정의뿐 아니라 모든 호출·간접 참조(`downloadSelfHTML`/`wrapSave`의 `finally`, `rdHandleBack`/Escape, 화면 재진입, 초기화, Undo, 백업 복원 등)를 전수 대조한다.
6. **트랙별 추가 검사**:
   - `STANDARD`: 변경 영역 집중 단위/모의 검사 + 보호 계약/비변경 경로 diff 입증.
   - `DEEP`: 프롬프트/UC 출력 동등성 검사(필요 시 허용 차이 명시) + 변경 영역 단위/모의 검사(필요 시 헤드리스 시각 확인). 실제 유료 NAI API 호출·사용자 데이터 사용 금지.

## 3. QA 브랜치 푸시 · Auto QA · DEEP 분리 검수

1. 로컬 보안 스캔(`scan_secrets.py`) PASS 확인 후 `qa/vX.Y.Z-rN` 브랜치에 승인 후보 파일을 커밋·푸시한다.
2. GitHub Actions `My Builder Auto QA` 실행 완료 및 `success`를 `gh run list` / `gh run watch` / `gh run view`로 직접 확인한다(Run ID, `headSha`, 각 스텝 결과 기록).
3. **DEEP_TRACK 내부 분리 검수**:
   - 제작 컨텍스트와 분리된 **읽기 전용 검수 서브에이전트(`research`)**를 호출해 `origin/main...qa/vX.Y.Z-rN` diff, 보호 15종, 호출부 폐쇄, 출력/저장/Undo/Back/2세대 HTML 계약, 지문 일치를 객관 검수하고 `PASS / 조건부 PASS / FAIL` 판정을 기록한다.
   - 필수 결함이 나오면 새 R번호로 수정·재빌드·재검사한다(이전 후보 보존).
   - 사용자가 외부 AI 2차 검수를 별도 요청한 경우에만 COMMON STUDIO에 후보와 검수 근거를 등록한다.

## 4. 실기 전용 폴더 등록 및 Fold8 확인

1. `Auto QA` PASS(및 `DEEP` 분리 검수 PASS) 완료 후, 동일 후보 `docs/index.html`을 실기 전용 폴더(`1vkWWylS3iHTaQZPKe8JMvigbMaJL_6Px`)에 `My_Builder_vX.Y.Z_RN_Fold8.html` 이름으로 업로드한다.
2. 업로드 직후 `gdrive readonly download`로 재다운로드하여 `git hash-object` / `sha256sum`이 `qa/vX.Y.Z-rN`의 `docs/index.html`과 바이트 동일함을 검증한다.
3. 트랙에 필요한 Fold8 확인을 위해 변경 요약, Auto QA Run 링크, 실기 파일과 체크리스트를 제공한다. 필수 실기 판정이 없거나 배포 승인이 아직 없으면 필요한 항목을 요청한다.
4. 미검수 후보 등록 금지, 기존 승인본 덮어쓰기 금지.

## 5. 승인 후 `main` 단일 커밋 배포

제품 배포는 사용자 승인 후 아래 순서로 수행한다. “검수하고 바로 배포”라는 지시가 있으면 해당 변경 건의 승인으로 기록한다. 검수한 후보와 승인 범위가 같으면 교대 후 추가 승인 없이 이어서 진행한다. 후보가 바뀌면 재검수하고, 승인 범위를 벗어나면 사용자에게 확인한다. 운영 문서 변경은 제품 커밋과 분리한다.

1. `git fetch origin`으로 최신 `origin/main` HEAD를 재확인한다(기준과 달라졌으면 중단하고 충돌/diff 재확인).
2. `qa/vX.Y.Z-rN`의 승인 제품 파일(`src/app.html`, 필요 시 `src/poses.json`, 생성 `docs/index.html`, `docs/version.json`, 명시 승인된 이력 파일)만 `main` 기준 단일 커밋으로 반영한다. `qa/**` 전체 병합·QA 전용 파일 혼입·force push 금지.
3. 커밋 직전 `git ls-tree`로 승인된 blob SHA와 100% 일치하는지, `git diff --name-only origin/main`에 승인 파일만 포함되었는지 확인한다.
4. `git push origin main` (non-force) 실행.
5. `gh api "repos/EhdQkddhdld/my-builder/actions/runs?head_sha=<배포커밋>"`으로 해당 배포 커밋의 **Docs check**와 **pages-build-deployment** 완료·성공을 각각 확인한다.
6. 가능하면 실제 서비스 URL(`https://ehdqkddhdld.github.io/my-builder/`)과 `docs/version.json` HTTP 응답을 확인하고, 확인이 제한되면 미확인으로 명시한다.
7. `main` 반영 / `Docs check` / `Pages` / `실제 HTTP` / `Fold8 실기` 판정을 분리해 최종 보고한다. 웹 전용 패치는 APK 재설치 불필요를 안내한다.

### 배포 전 이전 버전 보관 (두 프로젝트 공통)

1. 배포 담당 AI는 새 버전을 공개하기 전에 **현재 공개된 버전과 해당 Git 커밋 SHA**를 확인한다. 현재 `main`이 공개본과 다르면 실제 배포에 사용된 커밋이나 릴리스 태그를 기준으로 삼는다.
2. Google Drive **`배포본 보관` → 해당 프로젝트 폴더**에 직전 공개본을 보관한다. **My Builder**는 배포된 `docs/index.html`·`docs/version.json`, **월급계산기**는 해당 릴리스의 공식 일반판·고정판 APK(이미 공개된 파일만)를 보관한다.
3. 같은 버전이라도 SHA-256이 같을 때만 중복으로 판단한다. 새로 올린 파일은 원본과 SHA-256을 대조하고, 업데이트 현황에 직전 버전·커밋 SHA·백업 상태를 남긴다. 보관 링크는 접근 권한이 확인된 공간에만 남기고, 공개 이슈에는 GitHub 태그·릴리스 링크와 백업 상태만 기록한다.
4. Drive 접근이나 업로드 검증이 안 되면 공개본의 GitHub 태그·릴리스 또는 확정 커밋 링크와 **`Drive 미백업`**을 기록한다. 실패를 성공으로 표시하거나 이미 승인된 배포를 백업 실패만으로 막지 않는다. 기존 검수·배포 승인 규칙은 그대로 따른다. 보관본을 임의로 덮어쓰거나 삭제하지 않으며 서명 키·토큰·개인정보는 백업하지 않는다.

## 6. 핫픽스 · 장애 대응 · 보고 원칙

- 핫픽스 수집 중 임의 수정/배포 금지. 데이터 손실·보안·생성 불능은 긴급 분리.
- 권한·네트워크·도구 장애와 제품 결함을 구분한다. 동일한 실패 경로를 반복하지 않고 실제 오류와 한계를 솔직히 보고한다.
- 보고 순서: **변경 → 검사/근거 → 실패·미검증 → 배포 상태 → NEXT STEP**.
- Android 네이티브 수정은 별도 명세·승인 및 동일 영구 서명, `versionCode` 증가, `android.yml` 검증이 필요하다.

## 7. AI 교대와 업데이트 현황

- GitHub 고정 이슈 [빌더 업데이트 현황](https://github.com/EhdQkddhdld/my-builder/issues/10)의 본문에 현재 상태를 적고, 배포 결과는 댓글에 버전과 검수·실서비스 링크를 남긴다. 검수·배포 기록은 실제 GitHub Actions 및 실서비스와 대조한다.
- 중대 결정, 검수 종료, 교대, 배포 완료 시 갱신한다. 교대할 때는 다음 AI가 접근할 수 있는 작업 브랜치와 커밋을 남긴다. 공개 이슈와 브랜치에는 비밀이나 개인 자료를 넣지 않는다.
- 제미나이는 배포 직전까지 진행하고 다음 할 일에 남은 단계와 배포 승인 상태를 적는다. 이슈를 편집할 수 없으면 같은 양식으로 사용자에게 전달한다. 새 담당은 실제 작업을 시작하기 전에 본문을 확인하고 담당을 갱신한다.

```text
현재 실서비스 버전 / 링크:
작업 중인 버전 / 변경 요약:
현재 담당 AI:
확정한 결정 / 남은 결정:
작업 브랜치 / 후보 커밋:
검수 결과 / 링크 (브라우저와 실기 구분):
배포 승인 / 승인 대상 커밋:
현재 단계: 설계 / 구현 / 검수 / 배포 대기 / 배포 중 / 실서비스 확인 완료
다음 할 일:
```
