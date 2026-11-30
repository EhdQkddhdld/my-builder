# My Builder 실행 PLAYBOOK v4.3 — RAPID FLOW

2026-11-30 사용자 승인. v3.5.10 배포 완료 후 적용. PROJECT_GUIDELINES.md와 AGENTS.md 보호 계약 유지.

## 1. 실행 분기 및 공용 인계
- PROJECT_GUIDELINES.md §3의 FAST/STANDARD/DEEP 분류를 첫 단계에서 확정한다. 애매하면 DEEP. Sol 직접 진행이 기본. Work는 실행/제작 보조, Neon은 DEEP 독립 검수 또는 페어 제작.
- FAST: 자체 변경 영역 검사·고정 Auto QA·승인 조건 충족 → 배포. STANDARD: 집중 검사·고정 Auto QA·실기 PASS 및 배포 승인 → 배포. DEEP A/B는 독립 검수 및 Auto QA 성공 → 실기 PASS 및 배포 승인 → 배포. 세부 분류 기준·보호 계약은 공통 지침을 따른다.
- 실제 인계가 필요한 경우에만 한 번의 복사 가능한 메시지를 만든다. Sol은 Auto QA 성공을 직접 확인하고 Neon 인계에 성공 근거를 포함한다. 병렬 진행이 가능하면 활용하되 실기/배포 승인 전 모든 필수 결과를 확인한다.
- 고정 검사기·원본·기존 증거 재사용, 변경 영향만 재검수. 단계별 승인·보고서·ZIP·반복 다운로드·동일 실패 경로 반복 금지. 기존 로그로 소요시간과 실제 장애/대기를 구분한다.

## 2. 작업 시작: GitHub부터

1. README, PROJECT_GUIDELINES, PLAYBOOK, AGENTS, 최신 main HEAD, docs/version.json과 대상 QA 브랜치 HEAD/작업 기록을 묶어 확인한다. 사용자 제공 기준/후보와 다르면 쓰기 전에 원인을 확인한다.
2. 새 버전은 `qa/vX.Y.Z` 또는 합의한 R번호 브랜치를 먼저 확보한다. 이미 존재하면 재사용한다. 승인 시안/명세, 제품 커밋, QA 커밋, 검수 증거를 분리해 보존한다.
3. 버전당 하나의 QA 작업 기록(고정 GitHub 기록/Actions 및 필요한 Drive 링크)에 기준/후보 commit/blob/SHA-256, 검사기 커밋/버전, QA HEAD, 승인, 범위, 검사 run ID/결과/미검증, 다음 담당을 모은다. 기존 기록을 사용하고 별도 QA README·보고서를 반복 생성하지 않는다. 다른 환경은 이 기록과 원격 상태부터 이어받는다.
4. 위험도는 FAST/STANDARD/DEEP 기준으로 분류하고 관련 코드/증거만 읽는다. 같은 작업에서 원본/지침/지문을 재사용하며 외부 변경·담당 전환·배포 시 필요한 HEAD와 지문만 갱신한다. 이미 확정한 결정을 반복 질문하지 않는다.
5. 제품 수정 전 승인 범위를 GitHub에 고정한다. FAST/STANDARD는 사용자 승인 내용의 짧은 기록으로 충분하다. DEEP 또는 중대한 디자인에는 필요한 명세/시안을 사용한다. 구현 시 AGENTS의 DOM·필터·NAI·Undo·저장·보안·Android 보호 계약 준수. 작업 범위 밖 개선은 별도 제안.

## 3. 원본 확보 및 장애 우회 (순서대로, 성공하면 중단)

- Neon은 공개 GitHub 읽기 전용 접근 및 고정 커밋의 공식 검사기 실행을 우선한다. 브랜치 최신 HEAD만으로 검수하지 않는다. 기준/후보/검사기 커밋 및 제품 지문을 고정하고 직접 확보한 원본을 대조한다. 트랙 A는 동일 GitHub 원본의 Drive 중복 업로드를 생략하며, 조회·실행·지문 대조 장애 시 즉시 검증된 Drive 원본·검사기·근거를 선등록하고 재다운로드 지문 대조 후 직접 링크로 인계한다. 트랙 B는 Drive 후보 원본 선등록이 필수다. Neon에게 PAT·인증 토큰·API 키·비밀번호·서명키·개인정보·작품/백업 공유 금지.
- 실기용 HTML은 원본을 이미 확보한 담당자가 Auto QA 및 해당 독립 검수 성공 후 https://drive.google.com/drive/folders/1vkWWylS3iHTaQZPKe8JMvigbMaJL_6Px 에 버전/R번호를 포함한 개별 HTML로 등록하고 재다운로드 SHA-256/Git blob 일치를 확인한다. 미검수본·승인본 덮어쓰기 금지. 원본 접근 장애 시 보유 담당자에게 등록을 요청하고 불필요한 재전송을 금지한다.
- 공개 QA 등록 전 scan_secrets.py 및 비밀/개인 자료 미포함 확인을 수행한다. 실패/미완료 시 공개 등록 금지.
- GitHub 연결이 가능하면 먼저 commit metadata와 두 파일의 blob SHA를 조회한다. 기존 승인 후보가 QA 브랜치에 있다면 blob 재사용을 우선한다. 큰 HTML을 채팅 본문으로 복사하거나 다시 작성하지 않는다.
- 실제 실행·SHA-256 계산이 필요하면 원본 Git checkout/archive 또는 정확한 ZIP을 확보한다. 환경에서 Git/DNS가 막히면 GitHub 연결의 Git blob/recursive tree, Actions artifact, 이미 보존된 저장소 스냅샷을 검토한다.
- 전체 저장소 복원은 원격 recursive tree의 모든 경로·모드·blob 지문과 비교한다. 차이 파일만 정확히 확보하고 전체 동일성 확인 뒤 검사한다. 일부 파일만 검사하면 부분 검사로 표기한다.
- 파일 전송이 불가능하면 승인된 기준본에 정확한 기계 생성 delta를 적용하는 방식을 검토한다. 적용 결과 SHA-256과 Git blob이 승인값과 완전히 일치할 때만 사용한다. 임시 전달 파일은 비밀·사용자 자료 없이 만들고 필요한 권한 범위 안에서 정리한다. 동일성을 입증할 수 없으면 배포하지 않는다.
- 직접 접속 실패와 제품 결함을 구분한다. 동일한 실패 경로를 반복하지 말고 실제 시도·오류·대체 경로를 기록한다. 대체 경로도 없으면 담당 환경으로 정확한 후보/로그/필요 작업을 인계한다.

### v3.5.6 R1 회고 — 연결·연속 실행·호출부 폐쇄 검사 (2026-11-30)

- GitHub 연결 API 우선: main/후보 commit·blob부터 확인. 로컬 git DNS 오류가 나도 연결 API 성공 여부를 별도로 판단한다. Drive 메타데이터는 URL이 아니라 해당 파일/폴더 ID를 사용하고, INVALID_ARGUMENT는 입력 형식부터 수정한다. 권한 오류·네트워크 오류·입력 오류·제품 결함을 구분한다.
- 검증된 대용량 원본 전송: Drive 원본 내려받기 → 로컬 파일 SHA-256/Git blob 확인 → COMMON STUDIO에 새 후보 원본 등록 → 재다운로드 지문 확인 → 연결 도구로 원본 base64를 Git blob에 직접 전송 → tree/commit/QA ref 생성·원격 blob 및 compare 확인. 이미 있는 동일 blob은 재사용한다. base64나 전체 HTML을 대화 본문으로 출력하지 않는다.
- 승인된 내부 단계는 한 작업 흐름으로 실행한다. 보고는 실행 중 진행 상황과 실제 결과를 전달하는 수단이며, 사용자가 '다음', '왜 안 해?'를 입력해야 재개하는 체크포인트로 쓰지 않는다. 실제 외부 독립 검수·사용자 실기 승인·필수 실패·복구 불가능한 제약에서만 정지한다. 대체 경로를 시도하기 전에 서비스 전체 장애로 단정하지 않는다.
- Actions 조회는 push/Pages 지원 경로를 우선 확인한다. PR 전용 조회 빈 배열은 Auto QA 미실행 또는 성공의 증거가 아니다. 정확한 후보 SHA와 실행 결과를 대조한다. 확인 불가 시 미검증으로 표시하고 배포하지 않는다.

## 4. 검수: 유효 증거 승계 및 실패만 재검사

필수 공식 검사:
```sh
python3 tools/scan_secrets.py
python3 tools/check_index.py docs/index.html
git diff --check
```

- 각 결과에 실행 대상 commit/blob/SHA-256, 환경, 명령, 종료 코드, 로그/run ID를 남긴다. 전체 저장소 보안 검사는 전체 스냅샷에서 확인한다.
- 이전 증거는 제품 지문이 동일하거나, 변경 diff와 검사 영향 관계가 명시적으로 입증된 경우에만 승계한다. QA 파일만 변경되고 제품 두 파일의 blob이 그대로라면 기존 제품 검사 중 유효한 결과를 재사용한다. 영향받은 기능, 누락된 필수 검사, 실패 경로는 재검사한다.
- Chromium 자동 실행 검사는 기본 필수에서 제외한다(2026-11-29 사용자 승인). 정적 검사·보호 블록·고정 Auto QA와 해당 독립 검수 후 변경 영향에 맞춘 Fold8 실기 체크리스트를 제공하고 사용자 확인을 기록한다. 상태/Undo, 출력 비교, 백업 복원, HTML 저장 2세대, Back/Escape 및 커버/펼침 등은 영향에 따라 실기 확인 대상으로 선정한다. 비브라우저 단위 검사와 모의 검증은 필요한 경우 유지한다. 실제 수행하지 않은 자동 검사·해상도·표본은 생략/미검증으로 구분한다. 자동 Chromium 검사는 사용자가 별도 요청한 경우 수행할 수 있다.
- 호출부 폐쇄 검사: 함수·메서드·상태·DOM 계약을 삭제/개명/분리할 때 정의뿐 아니라 모든 호출·간접 참조를 전수 대조한다. 특히 downloadSelfHTML/wrapSave의 finally 복귀, Back/Escape, 화면 재진입, 초기화, Undo, 백업 복원을 관련 범위에서 확인한다. 문법 PASS와 보호 15종 PASS만으로 동작을 보장하지 않는다. v3.5.6 R1 DEF-01은 삭제된 detail.selectStage 호출이 저장 후 복귀에 남은 사례이며, 수정 시 이전 후보를 보존하고 해당 경로의 단위/모의 검사 및 독립 재검수를 실시한다.
- 필수 검사 실패는 차단 조건. 실패 위치, 전체 예외/traceback, 경과 시간, 실제 대상 상태, 기준본 재현 여부를 확인한다. 검사별 독립 브라우저 컨텍스트를 사용하되 저장 지속성/재열기 검사 내부에서는 동일 컨텍스트를 유지한다.
- 사례 v3.2.1: 기존 회귀 run 46038439375에서 12초 TimeoutError 6건. 다운로드 제한 20초보다 먼저 실패해 공통 boot 경로를 조사. 이전 단계 복원을 고려해 명시적 초기 단계 이동, 테스트 컨텍스트 격리, 진단 기록을 보완. 동일 제품 후보에서 재실행 run 46039798694 및 Auto QA 46039798753 성공. 타임아웃 연장이나 검사 삭제로 통과 처리하지 않는다. 이 사례는 v4.1 이전 역사 기록이다.
- 제품 결함이면 해당 제작자에게 반환, QA 결함이면 QA 커밋만 보완. 제품 지문이 바뀌면 영향 검토와 필요한 검사/독립 검수를 다시 한다.
- QA는 테스트용 중립 데이터·모의 외부 요청만 사용한다. 실제 NAI API 호출, 사용자 원본 작품/백업/키 사용 금지. 최소 권한의 격리된 Actions를 사용하며 QA 워크플로는 제품 배포에서 제외한다.
- DEEP_TRACK은 제작자가 아닌 검수자(Neon 또는 Sol)의 독립 판정(PASS/조건부 PASS/FAIL/미검증)을 확보한다. 필수 실패/누락을 조건부 PASS로 우회하지 않는다. 직접 실행·로그 검토·승계·미검증을 구분한다.

## 5. Chat Sol 배포: 승인 blob 그대로 단일 커밋

제품 배포는 다음 순서로 수행한다. 문서 관리 변경은 별도 승인 범위/별도 커밋으로 분리한다.

1. 현재 main HEAD, 대상 QA HEAD, 제품 후보 commit, 승인 제품 파일 blob/SHA-256, 해당 독립 검수 대상과 공식 검사 증거, STANDARD/DEEP_TRACK의 동일 후보 Fold8 실기 PASS 및 사용자 승인 확인.
2. QA HEAD의 승인 제품 파일 및 승인된 저장소 관리 파일의 blob을 승인 제품 커밋과 대조한다. 일치해야 한다. QA 전체 병합 금지.
3. 연결 도구의 Git Data API 또는 동일 기능을 사용한다:
   - base main의 tree에 승인된 변경 원본(`src/app.html`, 필요 시 `src/poses.json`), 생성 `docs/index.html`, `docs/version.json` blob SHA를 지정해 tree 생성. 기타 저장소 관리 경로는 명시 승인 목록에 한해 포함한다.
   - 현재 main을 단일 parent로 commit 생성.
   - compare로 변경 경로가 승인 파일뿐인지, 누적 diff 규모/내용이 승인 범위인지 확인.
   - main HEAD 재조회. 기준과 같을 때만 non-force ref update (지원 시 expected SHA/lease). 변경되었으면 정지하고 새 기준 대조. 강제 덮어쓰기 금지.
4. 배포 후 main HEAD와 승인 원격 blob, version.json, 변경 경로를 다시 확인. Android/서명/APK/QA 파일은 승인 없이는 변경 금지.
5. GitHub Actions REST의 `actions/runs?head_sha=배포커밋`으로 push/Pages run 확인. PR 전용 조회 결과가 비어도 실행이 없다고 단정하지 않는다. 해당 커밋의 Docs check(보안/HTML/JS)와 Pages build/deploy 완료·성공을 각각 확인한다.
6. 서비스 URL과 version.json 실제 HTTP를 확인할 수 있으면 수행한다. 제한되면 명시한다. Pages SUCCESS와 HTTP 정상, 실기기 기능 정상은 별개다. 처리 중/실패를 성공으로 표시하지 않는다. 무리한 반복 조회나 배경 작업 약속 금지.
7. 사용자가 Fold8 커버/펼침, 변경 기능, 필요한 저장/Undo 등을 확인한다. STANDARD/DEEP_TRACK은 배포 전 동일 후보의 실기 PASS 및 사용자 배포 승인이 필수다. 배포 후 서비스 확인은 별도 기록한다. FAST_TRACK 실기 확인은 사용자 승인 조건을 따른다. 미검증과 실제 PASS를 구분한다. 웹 패치만이면 APK 재설치 불필요.

## 6. 작업 보고 및 인계

- 보고 순서: 변경 → 검사/근거 → 실패·미검증 → 배포 상태/다음 담당. 디자인 결정에는 실제 조작 가능한 시안 및 화면을 우선한다. 제품 화면/시연/실제 NAI 결과는 구분한다.
- 공동 기획·필요한 승인 명세·시안·독립 검수 및 트랙 B 후보 원본은 COMMON STUDIO에, 코드·고정 후보/검사기·QA·배포 근거는 GitHub/Actions에 보관한다. 동일 자료는 링크로 연결하고 중복 보고서를 만들지 않는다. 트랙 A의 동일 원본은 GitHub 직접 읽기로 대체 가능하고 장애 시 Drive 폴백한다. 동일 blob 재사용. 사용자에게 중복 ZIP 전달을 요구하지 않는다. 실제 장애에 필요한 경우에만 정확한 ZIP과 지문을 제공한다.
- 중대 결정·배포·환경 전환 시 기준, 후보, QA HEAD, 사용자 승인, 성공/실패 run ID, 미해결 및 담당을 기록한다. 실제 담당 전환 및 최종 종료 시 한 번의 복사 가능한 메시지에 수신자, 버전, Drive 직접 링크(트랙 A는 고정 GitHub 원본/검사기/QA 링크 및 공용 기록 링크로 대체 가능), 기준/후보/검사기 커밋과 제품 지문, 범위, 검사/미검증, 다음 작업·금지 사항을 제공한다. 단순 질문은 간단히 답한다.
- 사용자가 결정해야 할 사안만 승인/보류 버튼 또는 명확한 선택으로 제시한다. 일반 작업 단계는 승인 범위 안에서 자율 진행한다.
- 파일/권한/검사 환경 한계 및 실제 미실행은 솔직하게 기록한다. 다른 채팅방의 진행 상황과 기억이 자동 동기화된다고 가정하지 않는다.

## 7. 검증된 배포 사례 (역사 기록, 항상 최신 main 조회)

v3.2.1 R2: 기준 e6d7f85df1f7e45345d3e8dcbe4613e19bb6b236, 제품 748a82cb6ffc559332ce2b77cb834a616d607fc8, 보완 QA f594b272a88973bd40d8368befc9f36b8f03c121, 배포 205ba64810be7fc6e1bdeb0290f69317b925283e.
- HTML blob 12233467a182a9354529b3571c2bb6ea9ab12fd8, version blob 3cc74b2226730009d09703c6de9c7830ac6da30f: 원격 배포 파일 일치 확인.
- [회귀 검사 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46039798694) · [Auto QA 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46039798753) · [Docs check 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46040897638) · [Pages 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46040897719).
- 실제 공개 서비스 HTTP 및 Fold8 기능 확인은 별도이며, 이 기록이 실기기 PASS를 뜻하지 않는다.


## 8. v3.5.8 승인 과제 — 소스 분리 + 빌드 자동 인라인
2026-11-30 사용자 승인. 원클릭 갱신 보류, 런타임 fetch 분리 철회. 전환 완료는 최신 main 및 Actions로 확인한다.

- 승인 명세: design/build-architecture/README.md. 최초 전환은 UI/기능 변경 없이 버전 메타데이터만 갱신한다.
- src/app.html 및 src/poses.json(스키마 1, 일곱 레지스트리의 원문 선언 줄 배열)을 편집 원본으로 관리. 선언의 정확한 바이트·순서·Set/헬퍼/참조 의미 보존. 빌드에서 JSON 및 허용 AST 검증. 신규 런타임 fetch·eval·외부 데이터 의존 금지.
- Node 22.16.0에서 `node --expose-internals tools/build_app.cjs`로 docs/index.html 생성. `node tools/check_build.cjs`로 결정론·산출물 일치·오류 입력 거부 검증. 최초 전환은 `node tools/check_build.cjs --baseline-ref d1adac76395cecf779ba6fdea9b476d40fd3f8f8`로 v3.5.7 바이트 동일 재현 및 메타데이터 전용 변경을 증명한다.
- 이후 원본 및 docs/version.json을 편집하고 이전 릴리스 노트를 템플릿에 보존한 뒤 빌드. 생성 HTML 직접 수정 금지. 기존 Auto QA와 Docs check에 drift 검사 편입. 보호 검사·보안 검사 약화 금지.
- 웹 배포는 기존 docs/index.html 및 docs/version.json 그대로. APK·오프라인·file://·downloadSelfHTML·JSON 패치 로더·저장/백업/Undo 계약 유지. 동일 후보의 독립 검수 및 Fold8 실기 승인 필수.
- 전환 범위로 명시 승인된 src/*, tools/build_app.cjs, tools/check_build.cjs, 기존 검사 워크플로, 운영 지침 및 고정 명세는 제품과 함께 보존할 저장소 관리 파일이다. QA 전용 기록/추가 테스트 파일 main 병합 금지. 승인 경로만 단일 반영하며 Android/APK 수정 금지.
