# My Builder 실행 PLAYBOOK v4.2 — SPEED & QUALITY

적용: 웹 v3.5.7부터. 2026-11-30 사용자 승인. PROJECT_GUIDELINES.md와 AGENTS.md의 보호 계약 유지.

## 1. 실행 분기 및 공용 인계
- 디자인 표시 전용 FAST_TRACK: Chat Sol 제작·자체 검사 → 고정 Auto QA·영향 검사 → 보호 15종 불변·배포 승인 충족 시 즉시 배포.
- 기타 코드 DEEP_TRACK 양방향 페어: Work 한도와 무관하게 A/B 중 하나를 선택한다. A: Sol/Work 제작·자체 검사 → 공개 전 보안 검사 → Chat Sol QA 등록 → Neon이 고정 기준/후보/검사기 커밋의 원본을 GitHub에서 직접 확보하고 지문 대조 후 독립 검수(장애 시 Drive 폴백)와 Sol Auto QA 병행. B: Neon 제작·자체 검사 → COMMON STUDIO 후보 전체 HTML·변경 제품 파일·diff·로그·미검증·지문 등록 및 재다운로드 대조 → Sol 원본 확인·공개 전 보안 검사·QA 등록·독립 검수·Auto QA. 제작자 자기 검수를 독립 검수로 인정하지 않는다.
- 양 트랙 모두 독립 검수 및 Auto QA 통과 → 동일 후보 직접 링크와 영향 체크리스트 제공 → 사용자 Fold8 실기 PASS 및 배포 승인 → Chat Sol 최종 대조·배포.
- Chat Sol만 GitHub 쓰기 및 배포. 승인 조건 충족 시 추가 승인 불필요. 동일 후보 읽기 전용 검수 가능, 동시 수정 금지. 자동 AI 호출은 미검증.
- 기존 .github/workflows/auto-qa.yml 및 tools/check_protected.cjs 재사용. 새 버전별 yml·verify 브랜치/PR·중복 수동 산출물 금지. 제품 후보/QA 보완 커밋 분리. 보호 목록은 PROJECT_GUIDELINES.md 기준.
- FAST_TRACK에서 반복 전체 회귀(4해상도·2세대 저장·60표본·IndexedDB 풀코스) 및 Neon 전용 자료 준비 생략 가능. 변경 영역 검사는 유지. DEEP_TRACK은 영향 검증 및 독립 검수 필수. Chromium 자동 회귀 대신 정적·보호·Auto QA 및 사용자 Fold8 실기 확인을 기본 경로로 운영한다.
- 단계별 실제 소요시간(기준 확보, 구현, 파일 전송, QA, 독립 검수, 배포), 대기·장애를 구분해 기록. 목표 및 실제 판정 구분. 유효 증거 재사용, 실패/누락만 필요한 영향 범위 재검사.

## 2. 작업 시작: GitHub부터

1. README, PLAYBOOK, AGENTS, 최신 main HEAD, docs/version.json, 실제 대상 QA 브랜치 HEAD/README를 확인한다. 사용자 제공 기준/후보와 다르면 쓰기 전에 원인을 확인한다.
2. 새 버전은 `qa/vX.Y.Z` 또는 합의한 R번호 브랜치를 먼저 확보한다. 이미 존재하면 재사용한다. 승인 시안/명세, 제품 커밋, QA 커밋, 검수 증거를 분리해 보존한다.
3. QA README에는 기준 commit/blob/SHA-256, 후보 commit/blob/SHA-256, 공식 검사기 커밋/버전, 최신 QA HEAD, 승인/보류, 명세 경로, 검사 run ID/결과/미검증, 다음 담당을 기록한다. 다른 환경은 README와 실제 원격 상태부터 이어받는다. 역사 기록을 최신 상태로 취급하지 않는다.
4. 위험도에 맞게 탐색: L0 문구·색·여백, L1 일반 UI·경량 수정, L2 신규 기능·복합 상태, L3 엔진·저장·API. 관련 코드/증거 위주로 읽으며 Work 보조 또는 Neon 제작(한도 무관)을 검토한다. 이미 확정한 결정을 반복 질문하지 않는다.
5. 시안 승인 이전 제품 수정 금지. 구현 시 AGENTS의 DOM·필터·NAI·Undo·저장·보안·Android 보호 계약 준수. 작업 범위 밖 개선은 별도 제안.

## 3. 원본 확보 및 장애 우회 (순서대로, 성공하면 중단)

- Neon은 공개 GitHub 읽기 전용 접근 및 고정 커밋의 공식 검사기 실행을 우선한다. 브랜치 최신 HEAD만으로 검수하지 않는다. 기준/후보/검사기 커밋 및 제품 지문을 고정하고 직접 확보한 원본을 대조한다. 트랙 A는 동일 GitHub 원본의 Drive 중복 업로드를 생략하며, 조회·실행·지문 대조 장애 시 즉시 검증된 Drive 원본·검사기·근거를 선등록하고 재다운로드 지문 대조 후 직접 링크로 인계한다. 트랙 B는 Drive 후보 원본 선등록이 필수다. Neon에게 PAT·인증 토큰·API 키·비밀번호·서명키·개인정보·작품/백업 공유 금지.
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
- 제작자가 아닌 검수자(Neon 또는 Sol)의 독립 판정(PASS/조건부 PASS/FAIL/미검증)을 확보한다. 필수 실패/누락을 조건부 PASS로 우회하지 않는다. 직접 실행·로그 검토·승계·미검증을 구분한다.

## 5. Chat Sol 배포: 승인 blob 그대로 단일 커밋

제품 배포는 다음 순서로 수행한다. 문서 관리 변경은 별도 승인 범위/별도 커밋으로 분리한다.

1. 현재 main HEAD, 대상 QA HEAD, 제품 후보 commit, 승인 두 파일 blob/SHA-256, 독립 검수 대상과 공식 검사 증거, DEEP_TRACK의 동일 후보 Fold8 실기 PASS 및 사용자 승인 확인.
2. QA HEAD의 두 파일 blob과 승인 제품 커밋의 blob을 비교한다. 일치해야 한다. QA 전체 병합 금지.
3. 연결 도구의 Git Data API 또는 동일 기능을 사용한다:
   - base main의 tree에 승인 `docs/index.html` 및 필요한 `docs/version.json` blob SHA만 지정해 tree 생성.
   - 현재 main을 단일 parent로 commit 생성.
   - compare로 변경 경로가 승인 파일뿐인지, 누적 diff 규모/내용이 승인 범위인지 확인.
   - main HEAD 재조회. 기준과 같을 때만 non-force ref update (지원 시 expected SHA/lease). 변경되었으면 정지하고 새 기준 대조. 강제 덮어쓰기 금지.
4. 배포 후 main HEAD와 두 원격 blob, version.json, 변경 경로를 다시 확인. Android/서명/APK/QA 파일은 승인 없이는 변경 금지.
5. GitHub Actions REST의 `actions/runs?head_sha=배포커밋`으로 push/Pages run 확인. PR 전용 조회 결과가 비어도 실행이 없다고 단정하지 않는다. 해당 커밋의 Docs check(보안/HTML/JS)와 Pages build/deploy 완료·성공을 각각 확인한다.
6. 서비스 URL과 version.json 실제 HTTP를 확인할 수 있으면 수행한다. 제한되면 명시한다. Pages SUCCESS와 HTTP 정상, 실기기 기능 정상은 별개다. 처리 중/실패를 성공으로 표시하지 않는다. 무리한 반복 조회나 배경 작업 약속 금지.
7. 사용자가 Fold8 커버/펼침, 변경 기능, 필요한 저장/Undo 등을 확인한다. DEEP_TRACK은 배포 전 동일 후보의 실기 PASS 및 사용자 배포 승인이 필수다. 배포 후 서비스 확인은 별도 기록한다. FAST_TRACK 실기 확인은 사용자 승인 조건을 따른다. 미검증과 실제 PASS를 구분한다. 웹 패치만이면 APK 재설치 불필요.

## 6. 작업 보고 및 인계

- 보고 순서: 변경 → 검사/근거 → 실패·미검증 → 배포 상태/다음 담당. 디자인 결정에는 실제 조작 가능한 시안 및 화면을 우선한다. 제품 화면/시연/실제 NAI 결과는 구분한다.
- 승인 명세·시안·독립 검수·인계 및 트랙 B 후보 원본은 COMMON STUDIO에, 코드·고정 후보/검사기·QA·배포 근거는 GitHub/Actions에 보관한다. 트랙 A의 동일 원본은 GitHub 직접 읽기로 대체 가능하고 장애 시 Drive 폴백한다. 동일 blob 재사용. 사용자에게 중복 ZIP 전달을 요구하지 않는다. 실제 장애에 필요한 경우에만 정확한 ZIP과 지문을 제공한다.
- 중대 결정·배포·환경 전환 시 기준, 후보, QA HEAD, 사용자 승인, 성공/실패 run ID, 미해결 및 담당을 기록한다. 담당 전환·완료 시 복사 가능한 메시지에 수신자, 버전, Drive 직접 링크(트랙 A는 고정 GitHub 원본/검사기/QA 링크 및 공용 기록 링크로 대체 가능), 기준/후보/검사기 커밋과 제품 지문, 범위, 검사/미검증, 다음 작업·금지 사항을 제공한다. 단순 질문은 간단히 답한다.
- 사용자가 결정해야 할 사안만 승인/보류 버튼 또는 명확한 선택으로 제시한다. 일반 작업 단계는 승인 범위 안에서 자율 진행한다.
- 파일/권한/검사 환경 한계 및 실제 미실행은 솔직하게 기록한다. 다른 채팅방의 진행 상황과 기억이 자동 동기화된다고 가정하지 않는다.

## 7. 검증된 배포 사례 (역사 기록, 항상 최신 main 조회)

v3.2.1 R2: 기준 e6d7f85df1f7e45345d3e8dcbe4613e19bb6b236, 제품 748a82cb6ffc559332ce2b77cb834a616d607fc8, 보완 QA f594b272a88973bd40d8368befc9f36b8f03c121, 배포 205ba64810be7fc6e1bdeb0290f69317b925283e.
- HTML blob 12233467a182a9354529b3571c2bb6ea9ab12fd8, version blob 3cc74b2226730009d09703c6de9c7830ac6da30f: 원격 배포 파일 일치 확인.
- [회귀 검사 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46039798694) · [Auto QA 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46039798753) · [Docs check 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46040897638) · [Pages 성공](https://github.com/EhdQkddhdld/my-builder/actions/runs/46040897719).
- 실제 공개 서비스 HTTP 및 Fold8 기능 확인은 별도이며, 이 기록이 실기기 PASS를 뜻하지 않는다.


## 8. 후속 승인 과제 — 원클릭 갱신 및 데이터 분리
아래 계획은 제품 수정 승인 및 구현 완료를 뜻하지 않는다. 기존 목표 CI 30초, 체위 데이터 수정 10초, 데이터 검사 5초, Fold8 확인 1분은 실측 보장 금지.

### 2. Fold8 원클릭 최신 버전 적용 (후속 구현)
- 부팅 또는 설정 진입 시 `fetch('./version.json?t=' + Date.now(), { cache: 'no-store' })`로 원격 web 버전 조회. 오프라인·조회 실패는 조용히 무시. 현재 rd-version과 다르면 상단 배너 또는 설정 상단에 '새 버전(vX.Y.Z) 바로 적용' 표시.
- 클릭 즉시 saveDraft()로 초안을 안전 저장하고 성공 확인. 생성 busy 중 재로드 차단 또는 안전 종료 후 허용, 실패 시 화면·데이터 보존. My Builder 소유 Cache Storage/Service Worker 캐시만 정리.
- `location.replace(location.pathname + '?v=' + encodeURIComponent(remoteVer) + '&t=' + Date.now())`로 캐시 우회 재로드. 새 버전·초안·프리셋·갤러리·화풍 보존 확인. localStorage/IndexedDB 전체 삭제 금지. APK 변경 없이 웹 범위에서 구현.

### 3. 체위·샷 데이터 분리 (후속 구현, DEEP_TRACK)
- 신규 docs/poses.json 데이터 스키마 1: schemaVersion, POSE_BY_COUNT, POSE_AFTER_BY_COUNT, SHOT_TEMPLATES, EXTRA_SHOT_DEFS, POSE_SHOT_CONFIG, CORE_BED_1V1_IDS, ARCHIVED_POSE_IDS. 사용자 저장 schemaVersion:2와 별개. 기존 ID·태그·순서·출력 및 Set 등 자료형 의미 보존.
- tools/check_poses.py에서 JSON·스키마·중복·참조 및 validateShotRegistry 동등 무결성 검증 후 고정 QA에 편입. 외부 데이터도 보호 블록에 대응해 기준/후보 비교하며 HTML만 비교해 FAST_TRACK으로 오분류 금지.
- 웹/Pages/WebView 부팅 시 `fetch('./poses.json?v=' + encodeURIComponent(APP_VERSION), { cache: 'no-store' })`로 로드. 검증 완료 데이터만 원자적으로 적용하고 validateShotRegistry 통과 후 초기화. 오프라인/file://·네트워크·파싱/검증 실패 시 내장 fallback 또는 검증된 호환 캐시로 안전 부팅. 무한 대기·부분 레지스트리 적용 금지.
- downloadSelfHTML()은 현재 유효한 메모리 레지스트리를 내장 fallback에 직렬화하고 클린 저장 규약 유지. 오프라인 단일 HTML 재열기·2세대 재저장·출력/복원/실제 저장소 회귀 확인. 외부 데이터는 실행 코드가 아닌 검증된 JSON으로 처리.
- 전환 승인·검수 후 태그 수정은 poses.json 중심으로 하되 필요한 version.json도 갱신해 버전 감지 및 호환성 보장. 데이터 변경은 정밀 트랙. 현재 index.html/version.json 제품 계약 유지, 승인된 전환 이후 poses.json을 배포 허용 파일에 추가.

### 4. 완료 기준과 적용 순서
1. 고정 QA 실제 실행 검증 및 두 트랙 분류 정비 (최신 Actions 증거 조회로 실제 상태 판단).
2. 원클릭 최신 버전 적용 버튼 구현·검수·승인 배포.
3. poses.json 분리·검증 도구·fallback/직렬화 연동·Neon 정밀 검수·승인 배포.
기존 엔진 동작, 저장 schemaVersion:2, 백업/복원, IndexedDB, 갤러리 200장, ba 원본 화풍/UC, Android app.mybuilder APK 보호. 신규 innerHTML/Math.random/외부 CDN 0건. 승인된 명세 밖 제품 변경 금지.


