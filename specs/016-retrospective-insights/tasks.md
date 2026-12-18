# Tasks: 회고형 인사이트와 연재 화면

**Input**: Design documents from `specs/016-retrospective-insights/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Size**: Large (plan.md Technical Context)

**Tests**: 필수다(FR-033, 헌법 V). 스토리마다 실패 테스트를 먼저 쓰고, 기대한 이유로 실패하는지 확인해 `specs/016-retrospective-insights/verification.md`에 기록한 뒤 최소 변경으로 통과시킨다. 스킬은 기준 결과를 먼저 수집한다.

**E2E layer split**: Playwright는 빈 상태 불변 `@critical` 흐름 1개와 네 너비 넘침 검사만 더한다. 스토리별 Playwright 테스트는 만들지 않는다. 글이 채워진 화면의 브라우저 검증은 017이 맡는다(research R11).

**Budget**: 한 줄에 한 작업, `검사:`에 명령과 기대 결과. 데이터 제약은 `data-model.md`의 `Entity.field`로 인용하고 옮겨 적지 않는다.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 끝나지 않은 선행 작업과 파일이 겹치지 않아 함께 진행할 수 있다
- **[Story]**: spec의 사용자 스토리
- 경로는 저장소 루트 기준이다. `DATA`는 `apps/front/src/data/portfolio`, `UI`는 `apps/front/src/components`, `APP`은 `apps/front/src/app/(public)`, `SKILL`은 `.harness/skills-local/portfolio-content-authoring`, `VER`은 `specs/016-retrospective-insights/verification.md`를 줄여 쓴 것이다
- 세 테스트 파일은 `DATA/retrospective-quality.test.ts`(데이터), `UI/insights/retrospective-rendering.test.tsx`(렌더링), `UI/insights/retrospective-page-composition.test.tsx`(페이지 조합)이고 실행 명령은 quickstart §2다
- 하네스 drift는 어떤 작업에서도 stage하지 않는다. commit·push는 코디네이터 지시가 있을 때만 한다
- 프런트엔드 작업은 `codi-frontend`, rule·스킬 작업은 `codi-rule-authoring`, 평가 실행은 `skill-creator`의 절차를 따른다

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 기준선과 보존 경계를 구현 전에 고정한다.

- [x] T001 `VER`를 만들고 branch, stage하지 않을 하네스 drift 목록, 기준선 인벤토리(작업물 8·공부 기록 1·인사이트 17·별칭 1), Size, Subagent decision을 기록한다. 검사: `test -f specs/016-retrospective-insights/verification.md` 성공, 인벤토리 수치가 `pnpm --dir apps/front exec vitest run src/data/portfolio/insight-editorial-quality.test.ts` 통과 결과와 일치
- [x] T002 quickstart 사전 조건대로 `apps/front` 의존성을 lockfile 그대로 설치한 뒤 quickstart §1의 기준선 명령 두 개를 실행해 결과와 이번 변경과 무관한 기존 실패를 `VER`에 분리해 적는다. 검사: `git status --short apps/front/pnpm-lock.yaml` 출력 없음, 두 명령의 종료 코드와 실패 목록이 `VER`에 있음
- [x] T003 [P] 합성 시험 고정 데이터를 `DATA/__fixtures__/retrospective-fixtures.ts`에 만든다(data-model.md §4, 처음에는 자체 구조 타입만 쓰고 운영 모듈을 import하지 않는다). 검사: 파일의 모든 slug·id가 `fixture-`로 시작, `grep -rl "__fixtures__" apps/front/src`가 테스트 파일만 출력
- [x] T004 [P] 빈 상태 가드 `apps/front/e2e/retrospective-empty-state.spec.ts`를 쓴다(`@critical` 1개: 목록·작업물 상세 8곳·보관함·태그·홈에 연재 카드·회고 연표·`회고` 표시 0건과 기술 글 17편 순서·홈 숫자, 그리고 네 너비 가로 넘침). 검사: 구현 전 상태에서 quickstart §6의 방법으로 이 spec만 실행해 통과, 결과를 `VER`에 기록

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 모든 스토리가 쓰는 유형·타입·빈 seed를 테스트 먼저로 만든다.

**⚠️ CRITICAL**: T005의 실패를 확인하기 전에는 타입·seed를 만들지 않는다.

- [x] T005 데이터 테스트에 유형 계약 단언(세 유형 label, `회고` 표시 상수, 빈 `REAL_INSIGHT_SERIES`·`REAL_RETROSPECTIVES`, 운영 코드의 `__fixtures__` import 0건)을 쓰고 실패를 확인한다. 검사: 데이터 테스트 실행 → label·seed 모듈 부재 단언으로 실패, 실패 이유를 `VER`에 기록
- [x] T006 `DATA/types/insight.dto.ts`에 data-model.md의 `InsightType`, `InsightSeries.id`·`InsightSeries.title`·`InsightSeries.summary`, `InsightRetrospectiveMetadata.seriesId`·`.episode`·`.period`·`.images`, `InsightImageDisclosure.src`·`.alt`·`.sourceKind`·`.ownerApproved`, `SeedRetrospective.featureSlug`, `InsightDto.retrospective`, `InsightArchiveDto.isRetrospective`를 더하고, `DATA/insight-editorial-labels.ts`에 label 두 상수, `DATA/retrospectives.ts`에 빈 seed 배열, `DATA/index.ts`에 타입 export를 더한 뒤 고정 데이터 타입을 운영 타입으로 조인다. 검사: T005 통과, `pnpm --dir apps/front exec tsc --noEmit`의 오류가 T002 기준선보다 늘지 않음

**Checkpoint**: 세 유형과 회고·연재 타입이 있고 공개 데이터는 비어 있다.

---

## Phase 3: User Story 6 - 기존 콘텐츠는 그대로 남는다 (Priority: P1)

**Goal**: 조회 로직을 catalog로 옮기고 회고형을 별도 집합으로 검사하면서 기존 17편·8개 작업물의 결과를 바꾸지 않는다.

**Independent Test**: 기존 테스트 파일을 고치지 않고 통과하고, 고정 catalog에서 `getAllInsights()`와 기존 글의 이전·다음에 회고형이 없다.

- [x] T007 [US6] 데이터 테스트에 (a) 실제 데이터 보존 단언(17편 slug 순서, 보관함·태그·이전·다음·경로 slug의 현재 출력, 홈이 쓰는 `getAllInsights()` 17편과 최근 3편), (b) 고정 catalog에서 `getAllInsights()`의 회고형 제외와 기존 글 이전·다음의 회고형 건너뛰기, (c) data-model.md §2 표에서 `image-`·`raw-html-image` 행을 뺀 모든 오류 코드의 통과·실패 사례를 쓴다. 검사: 데이터 테스트 실행 → (a) 통과, (b)(c)는 catalog·검사 함수 부재로 실패, `VER`에 기록
- [x] T008 [US6] `DATA/insight-retrospective.ts`에 `validateRetrospectiveSet`의 slug 중복·연결·금지 필드·연재·편 번호·시기 규칙(data-model.md `SeedRetrospective.slug`·`SeedRetrospective.featureSlug`·`SeedRetrospective.date`, `InsightRetrospectiveMetadata.seriesId`·`InsightRetrospectiveMetadata.episode`·`InsightRetrospectiveMetadata.period`, `InsightSeries.id`·`InsightSeries.title`·`InsightSeries.summary`, §2의 `conflicting-study-source`·`retrospective-has-editorial`·`retrospective-has-visual`)과 `formatRetrospectivePeriod`를 구현한다. 검사: T007 (c) 통과
- [x] T009 [US6] `DATA/insight-catalog.ts`에 `createInsightCatalog`를 만들어 기존 조회 여섯 개(data-model.md §3 표의 위 여섯 행)를 옮기고 `DATA/index.ts`를 실제 배열로 만든 catalog에 연결하며, 실제 회고 집합의 검사 결과가 빈 배열이라는 단언을 더한다. 검사: T007 전부 통과, quickstart §3의 기존 두 테스트 파일 통과와 `git diff --stat` 출력 없음

**Checkpoint**: 공개 화면과 기존 검사는 그대로이고, 회고형을 담을 조회 계층이 준비됐다.

---

## Phase 4: User Story 1 - 인사이트 목록의 연재 카드 (Priority: P1) 🎯 MVP

**Goal**: 편이 있는 연재마다 기술 글 위에 연재 카드와 연표를 보인다.

**Independent Test**: 고정 catalog로 목록을 그리면 카드·편 수·처음부터 읽기·연표가 보이고, 편이 없으면 아무것도 없다.

- [x] T010 [US1] 세 테스트 파일에 `getInsightSeriesOverviews`(편 있는 연재만, 편 수, 첫 편, 편 번호 순서, 시기와 작업물), 연재 카드·연표 렌더링(화면 계약 §1·§6), 목록 페이지 조합(카드가 기술 글 앞, 기술 글 영역에 회고형 0건, 연재가 없으면 카드와 감싸는 요소 0건) 사례를 쓴다. 검사: quickstart §2 명령 → 함수·컴포넌트 부재로 실패, `VER`에 기록
- [x] T011 [US1] `DATA/insight-catalog.ts`와 `DATA/index.ts`에 `getInsightSeriesOverviews`를 구현한다(data-model.md §3). 검사: 데이터 테스트의 US1 사례 통과
- [x] T012 [US1] `UI/insights/InsightSeriesCard.tsx`와 `UI/insights/RetrospectiveTimeline.tsx`를 화면 계약 §1·§6대로 만든다. 검사: 렌더링 테스트의 US1 사례 통과
- [x] T013 [US1] `APP/insights/page.tsx`에서 기술 글 목록 위에 연재 카드를 그린다. 검사: 페이지 조합 테스트의 US1 사례 통과, 실제 데이터(연재 0건)로 그린 목록 결과에 `회고 연재`·`연표 보기` 0건

**Checkpoint**: 목록의 연재 카드가 고정 데이터에서 FR-016~FR-018을 충족한다.

---

## Phase 5: User Story 2 - 작업물 상세의 회고 연표 (Priority: P1)

**Goal**: 작업물에 연결된 회고 편을 본문 아래 "이 프로젝트의 회고"로 보인다.

**Independent Test**: 두 작업물에 걸친 고정 연재에서 각 작업물 상세에 자기 편만 보이고, 회고가 없는 작업물에는 영역이 없다.

- [x] T014 [US2] 세 테스트 파일에 `getFeatureRetrospectives`(연결된 편만, 연재별 묶음, 없으면 빈 배열), `ProjectRetrospectives` 렌더링(화면 계약 §2), 작업물 페이지 조합(사이드바와 관련 인사이트에 회고형 0건, 연표에 회고형만, 회고가 없으면 제목과 감싸는 요소 0건) 사례를 쓴다. 검사: quickstart §2 명령 → 부재로 실패, `VER`에 기록
- [x] T015 [US2] `DATA/insight-catalog.ts`·`DATA/index.ts`의 `getFeatureRetrospectives`와 `UI/projects/ProjectRetrospectives.tsx`를 구현한다. 검사: 데이터·렌더링 테스트의 US2 사례 통과
- [x] T016 [US2] `APP/projects/[slug]/page.tsx`의 본문 열 끝에 `ProjectRetrospectives`를 그린다. 검사: 페이지 조합 테스트의 US2 사례 통과, `src/components/projects/project-detail-rendering.test.tsx` 수정 없이 통과

**Checkpoint**: 작업물 상세가 FR-019·FR-020을 충족한다.

---

## Phase 6: User Story 3 - 회고 글의 머리 정보와 연재 이동 (Priority: P1)

**Goal**: 회고 글에서 편 위치·시기·쓴 날을 알고 같은 연재의 앞·뒤 편으로 움직이며, 보관함과 태그에서 "회고"로 구분된다.

**Independent Test**: 고정 연재의 첫 편·가운데 편·마지막 편 상세에서 머리 정보와 이동 링크가 계약대로 나오고 없는 방향은 요소가 없다.

- [x] T017 [US3] 세 테스트 파일에 `getRetrospectiveContext`(n/N, 시기 표기), 회고형 `getInsightNavigation`(첫 편·가운데·마지막), 회고형을 포함하는 slug 조회·경로 slug·보관함(`isRetrospective`)·태그, 머리 정보와 연재 이동 렌더링(화면 계약 §3·§6), 상세·보관함·태그 페이지 조합(화면 계약 §3·§4, 기존 글 표시 불변) 사례를 쓴다. 검사: quickstart §2 명령 → 부재로 실패, `VER`에 기록
- [x] T018 [US3] `DATA/insight-catalog.ts`·`DATA/index.ts`에 `getRetrospectiveContext`, 회고형 이전·다음, 회고형을 포함하는 조회(data-model.md §3, `InsightArchiveDto.isRetrospective`)를 구현한다. 검사: 데이터 테스트의 US3 사례 통과, T007 (a) 보존 단언 그대로 통과
- [x] T019 [US3] `UI/insights/RetrospectiveHeader.tsx`, `UI/insights/SeriesEpisodeNavigation.tsx`를 만들고 `APP/insights/[slug]/page.tsx`에서 회고형일 때만 쓴다. 검사: 렌더링·페이지 조합 테스트의 상세 사례 통과, `insight-editorial-quality.test.ts` 수정 없이 통과
- [x] T020 [US3] `APP/insights/archive/page.tsx`와 `APP/insights/tags/page.tsx`에 회고형 항목의 `회고` 표시를 더한다. 검사: 페이지 조합 테스트의 보관함·태그 사례 통과

**Checkpoint**: 고정 데이터에서 FR-013~FR-015, FR-021~FR-023이 충족된다.

---

## Phase 7: User Story 4 - 두 에이전트가 같은 회고형 작성 기준을 따른다 (Priority: P1)

**Goal**: rule·스킬·계약 문서가 세 유형과 회고형 계약을 같은 의미로 담고, 대표 평가가 네 실패 상황을 막는다.

**Independent Test**: 미러 세 곳에서 회고형 계약이 보이고, 평가 9~12번의 절차 적용 결과가 기대를 모두 충족한다.

이 단계는 Phase 1 뒤 언제든 프런트엔드 단계와 나란히 진행할 수 있다(plan.md Subagent decision). rule·스킬 본문은 영어로 쓰고, 고칠 때 `codi-rule-authoring` 스킬의 절차를 따른다.

- [x] T021 [P] [US4] 평가 9~12번의 prompt·기대 항목을 `SKILL/evals/evals.json`에, 합성 fixture 네 개를 `SKILL/evals/fixtures/08-*.json`~`11-*.json`에 쓴다(작성 계약 §7, 스킬 본문은 아직 고치지 않는다). 검사: `python3 -m json.tool` 다섯 파일 성공, 평가 id가 1~12
- [x] T022 [US4] 고치기 전 스킬로 9~12번을 격리된 임시 작업 공간에서 실행해 기준 결과와 놓친 기대 항목을 `VER`에 적는다. 검사: 네 평가마다 기준 결과와 미충족 항목이 `VER`에 있음
- [x] T023 [P] [US4] `.harness/rules-local/portfolio-editorial-standard.md`를 세 유형과 회고형 불변 조건으로 고친다(작성 계약 §1·§3·§4·§5의 요약만). 검사: `grep -c "third type"` 0, `grep -c "retrospective"` 1 이상
- [x] T024 [P] [US4] `SKILL/references/retrospective-contract.md`를 새로 쓴다(작성 계약 §2~§6: 의미 계약, 근거 규칙, 연결과 연재, 이미지 공개 확인 절차, 검토 행렬과 작성 질문). 검사: 작성 계약 §2 표의 다섯 의미와 §6 검토 행렬 아홉 행이 파일에 모두 있음
- [x] T025 [US4] `SKILL/SKILL.md`와 `SKILL/references/`의 `insight-contract.md`, `visual-evidence.md`, `evidence-and-linking.md`, `project-detail-contract.md`를 최소로 고친다(세 유형, 회고형 갈래와 새 reference 안내, 도식 필요성 판정의 적용 범위, 연결 규칙과 공개 검증 행렬의 회고형 행). 검사: 다섯 파일에서 두 유형만 허용한다는 문장 0건, 각 파일에 `retrospective` 1건 이상
- [x] T026 [US4] quickstart §4의 미러·발견 명령을 실행한다. 검사: 세 미러 경로의 `grep retrospective`가 각각 1건 이상, `context-check`·`rule-check`·`doctor` 결과를 `VER`에 기록, `git status --short .harness/skills`에 이 작업이 만든 변경 없음
- [x] T027 [US4] 고친 스킬로 9~12번과 1~8번을 다시 실행해 채점하고 기준 결과와 쌍으로 `VER`에 적는다. 미충족이 있으면 해당 스킬 파일만 고쳐 다시 실행한다. 검사: 9~12번 기대 항목 100% 충족(감정 추측 0건, 사실 불일치 0건, 연재 번호 오류 차단, 승인 없는 이미지 차단), 1~8번 충족 수 감소 0
- [x] T028 [P] [US4] `specs/007-portfolio-content-authoring/contracts/portfolio-insight-contract.md` 맨 위에 016 계약이 유형 수와 시각 자료 범위를 대신한다는 한 줄을 더한다(research R12). 검사: `git diff --stat` 해당 파일이 1줄 추가만

**Checkpoint**: SC-001과 SC-002를 충족한다.

---

## Phase 8: User Story 5 - 공개해도 되는 시각 자료만 (Priority: P2)

**Goal**: 회고 글의 모든 이미지가 대체 텍스트와 공개 확인 기록을 갖고, 승인 없는 이미지는 검사에서 막힌다.

**Independent Test**: 고정 데이터의 이미지 사례를 한 필드씩 바꾸면 해당 오류 코드가 나온다.

- [x] T029 [US5] 데이터 테스트에 data-model.md §2 표의 `image-` 여덟 행과 `raw-html-image` 행의 통과·실패 사례를, 렌더링 테스트에 회고 본문 이미지가 기존 Markdown 표시로 대체 텍스트와 함께 나오는 사례를 쓴다. 검사: quickstart §2 명령 → 이미지 규칙 사례는 실패, 기존 표시 사례는 통과, `VER`에 기록
- [x] T030 [US5] `DATA/insight-retrospective.ts`의 `validateRetrospectiveSet`에 이미지 규칙(data-model.md `InsightRetrospectiveMetadata.images`, `InsightImageDisclosure.src`·`.alt`·`.sourceKind`·`.ownerApproved`)을 구현하고, 실제 데이터 검사 단언에 `apps/front/public` 기준 파일 존재 확인을 넣는다. 검사: T029 통과, 실제 회고 집합 검사 결과 빈 배열

**Checkpoint**: FR-025~FR-029a가 검사와 스킬 절차 양쪽에 있다.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: 전체 검증과 017 인계.

- [x] T031 quickstart §5의 정적 검사와 빌드를 실행한다. 검사: `tsc --noEmit` 오류가 기준선보다 늘지 않음, `vitest run` 전체 통과, 변경 파일 `eslint` 0건, `./harness comment-check` 통과, `build` 성공, 결과를 `VER`에 기록
- [x] T032 quickstart §6의 1~2번대로 별도 포트에서 `apps/front/e2e` 전체(새 spec과 기존 아홉 spec)를 실행한다. 검사: 전체 통과(이번 변경과 무관한 기존 실패는 T002 기준선과 대조해 분리), 기존 E2E 파일 `git diff --stat -- apps/front/e2e` 출력에 새 spec만 있음, 임시 설정 삭제와 포트 해제를 `VER`에 기록
- [x] T033 quickstart §6의 3번대로 흐름 표시를 켜고 `mise run e2e:changed`를 한 번 실행한다. 검사: stamp 기록 또는 거부 사유(하네스 drift)가 `VER`에 있음
- [x] T034 시험 고정 데이터, 평가 fixture, `VER`와 이번 diff 전체를 spec "공개 저장소 경계" 목록과 대조하고 하네스 drift가 섞이지 않았는지 확인한다. 검사: 경계 항목 0건과 `git diff --stat`의 경로가 plan.md Change Map 안에 있음을 `VER`에 기록
- [x] T035 `VER`에 SC-001~SC-007 대조표와 017 인계 항목(quickstart §7)을 적고 `ROADMAP.md`에 016 한 줄을 더한 뒤 `speckit-converge`를 실행한다. 검사: 대조표의 모든 행에 증거 또는 인계 대상이 있고 converge 결과가 `Converged`

---

## Phase 10: 독립 리뷰 REJECT 수정

독립 리뷰(`64ccb97`)가 낸 finding 여덟 건을 고친다. 코드 finding은 실패하는 테스트를 먼저 쓴다.

- [x] T036 [US5] 데이터 테스트에 짧은·빈·전체 참조형, 대괄호가 든 대체 텍스트, 꺾쇠로 감싼 `src`, 화면에 그려지는 이미지 수와의 대조 사례를 먼저 쓰고, `DATA/retrospective-body-images.ts`의 `scanBodyImages`로 본문 이미지를 화면과 같은 parser로 읽게 고친다. 검사: 새 사례가 구현 전 실패, 구현 뒤 통과
- [x] T037 [US6] 데이터 테스트에 `invalid-written-date` 사례를 먼저 쓰고 `validateRetrospectiveSet`이 읽을 수 없는 쓴 날을 막게 고친다. 검사: 새 사례가 구현 전 실패, 구현 뒤 통과
- [x] T038 `DATA/insight-catalog.ts`의 `createInsightCatalog`를 100줄 아래로 나눈다(동작 변화 없음). 검사: 기존 테스트 수정 없이 통과
- [x] T039 `RetrospectiveTimeline.tsx`, `SeriesEpisodeNavigation.tsx`의 zinc palette class를 기존 토큰(`border-border`, `bg-muted`)으로 바꾼다. 검사: 두 파일에 `zinc` 0건
- [x] T040 [US4] `SKILL/references/visual-evidence.md`의 재시도·복구 문장에서 병렬 경로를 실패 경로와 묶지 않게 고치고, 평가 3번을 기준·최종 스킬로 두 번씩 다시 돌려 `VER`에 적는다. 검사: 실행한 결과를 모두 기록
- [x] T041 `VER`에 review-input 형식의 `RED:` 기록(새 테스트 파일 네 개)과 base 복원 관측을 적고, plan Change Map에 `.gitignore`의 `.superpowers/`와 새 파일을 더한다. 검사: `RED:` 줄이 새 테스트 파일을 모두 덮음
- [x] T042 `tsc --noEmit`, `vitest run`, 변경 파일 eslint, `comment-check`, build, `./harness gates --level fast --app front`를 다시 실행해 `VER`에 적는다. 검사: 결과와 실패 사유 기록

## Phase 11: 확인 리뷰 REJECT 수정

확인 리뷰(`b8b0968`)가 낸 finding 두 건을 고친다. 실패하는 테스트를 먼저 쓴다.

- [x] T043 [US5] 데이터 테스트에 굵은 글씨 띄어쓰기 뒤에야 정의와 맞는 참조형(`![figure][ref**a**]`)과 굵은 글씨가 든 대체 텍스트 사례를 먼저 쓰고, `MarkdownViewer`의 굵은 글씨 치환을 `apps/front/src/lib/markdown-source.ts`의 `toRenderedMarkdownSource`로 옮겨 `MarkdownViewer`와 `scanBodyImages`가 함께 부르게 한다. 검사: 새 사례가 구현 전 실패, 구현 뒤 통과, 기존 테스트 수정 없이 통과
- [x] T044 [US6] 데이터 테스트에 날짜로 읽히는 문자열 사례를 먼저 쓰고 쓴 날을 유효한 `Date` 인스턴스로만 받게 고친다. 검사: 새 사례가 구현 전 실패, 구현 뒤 통과
- [x] T045 `vitest run`, `tsc --noEmit`, 변경 파일 eslint, build, `./harness gates --level fast --app front`를 다시 실행하고 `RED:` 기록과 함께 `VER`에 적는다. 검사: 결과와 실패 사유 기록

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phase 3(US6) → Phase 4(US1) → Phase 5(US2) → Phase 6(US3) → Phase 8(US5) → Phase 9 순서다. US1~US3은 같은 catalog 파일과 테스트 파일을 고치므로 차례로 한다.
- Phase 7(US4)은 Phase 1만 끝나면 시작할 수 있고 프런트엔드 단계와 파일이 겹치지 않는다. 안에서는 T021 → T022 → (T023, T024 함께) → T025 → T026 → T027 순서이고 T028은 언제든 가능하다.
- 스토리 안에서는 실패 테스트 작업(T005, T007, T010, T014, T017, T022, T029)이 그 스토리의 구현 작업보다 먼저다.
- Phase 9는 모든 스토리가 끝난 뒤다. T032는 T031의 빌드 결과를 쓴다.

## Requirement Coverage

| 요구 | 작업 |
| --- | --- |
| FR-001 | T005, T006, T023, T025 |
| FR-002~FR-008 | T021~T027 (FR-004는 평가 9번, FR-005는 평가 10번) |
| FR-009~FR-012, FR-031, SC-007 | T007, T008, T009 |
| FR-013, FR-015, FR-021, FR-022 | T017~T020 |
| FR-014, FR-029b, FR-030, SC-003 | T004, T007, T009, T031, T032 |
| FR-016~FR-018 | T010~T013 |
| FR-019, FR-020 | T014~T016 |
| FR-023, FR-024 | T010, T012, T014, T015, T017, T019 (구조와 줄바꿈), T004·T032 (공개 화면 넘침), 채워진 화면은 T035로 017 인계 |
| FR-025~FR-029, FR-029a | T008(금지 필드), T024, T027(평가 12번), T029, T030 |
| FR-032, SC-001, SC-002 | T021, T022, T026, T027 |
| FR-033 | T005, T007, T010, T014, T017, T022, T029 (실패 먼저) |
| FR-034, FR-035, SC-004~SC-006 | T003, T004, T005, T032, T033, T035 |

## Parallel Example

```text
스트림 A (프런트엔드): T003 → T004 → T005 → T006 → T007 … T020 → T029 → T030
스트림 B (작성 기준): T021 → T022 → T023 + T024 → T025 → T026 → T027, T028
```

## Implementation Strategy

- **MVP**: Phase 1~4. 연재 카드가 고정 데이터에서 동작하고 공개 화면은 그대로다.
- **Incremental**: US2, US3, US5를 차례로 더한다. 스토리가 끝날 때마다 세 테스트 파일과 기존 테스트를 함께 돌린다.
- **Out of scope**: 실제 작업물·회고 본문·연재 레코드(017, 018), 글이 채워진 화면의 브라우저 검증(017).
