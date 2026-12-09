# Verification: 회고형 인사이트와 연재 화면

**Feature**: `016-retrospective-insights`
**Date**: 2026-12-09
**Size**: Large

## 실행 기준선 (T001)

- 작업 브랜치: `feat/016-retrospective-insights`, 시작 HEAD `0bf4ba3`. worktree는 이 feature 전용이다.
- 구현 승인: 2026-12-09 운영자 승인(코디네이터 전달). 문안 승인이 아니며 이 feature는 공개 문안을 싣지 않는다.
- Subagent decision: 범위=프런트엔드 스트림과 작성 기준 스트림을 한 세션이 순서대로 한다. 권한=코디네이터가
  "직접 수행, 보조 작업자 없음"으로 정했다. 조치=구현은 모두 인라인으로 한다. 예외는 T022·T027의 대표 평가
  실행과 채점뿐이다. 평가는 스킬을 읽지 않은 새 맥락이 있어야 기준 결과가 성립하고 채점은 구현자와 분리해야
  하므로, 평가 실행자와 채점자만 격리된 하위 에이전트로 띄웠다(실행 36회, 채점 7회). 맥락 경계=평가 실행자는
  임시 작업 공간의 스킬 사본과 fixture만, 채점자는 기대 항목·fixture·산출물만 읽고 저장소를 고치지 않는다.
- stage하지 않을 하네스 drift(부트스트랩이 남긴 것, 시작 시점 `git status --short`):
  - 수정: `.gitignore`, `.harness/scripts/checks/ci-node-verify.sh`, `.harness/scripts/checks/comment-style-check.mjs`,
    `.harness/tooling/node/package-lock.json`, `.harness/tooling/node/package.json`, `AGENTS.md`, `CLAUDE.md`, `harness`
  - 추적 안 됨: `.harness/defaults/`, `.harness/scripts/checks/{app-quality-check.mjs,eslint-ignored-filter.cjs,message-style-check.mjs,node-runtime-check.mjs,node-version-resolve.sh,protected-branch-push-check.mjs}`,
    `.harness/scripts/deploy/server-deploy.sh`, `.harness/scripts/lib/`, `.husky/pre-push`
- 커밋은 `git commit -F <file> -- <paths>`로 이 feature가 바꾼 경로만 지정한다. push와 PR은 하지 않는다.

### 기준선 인벤토리

`getAllFeatures()`, `getAllStudies()`, `getAllInsights()`, `INSIGHT_ALIASES`를 임시 테스트로 읽어 확인했다(임시
파일은 지웠다).

| 대상 | 수 | 비고 |
| --- | ---: | --- |
| 작업물 | 8 | `codi-harness-dx-platform` 외 7 |
| 공부 기록 | 1 | `ai-dx-harness-starter-kit` |
| 인사이트 | 17 | 사례형 15, 탐구형 1, 유형 없는 예전 글 1(`ai-vibe-coding`) |
| 별칭 경로 | 1 | `enterprise-bff-architecture-and-cors` → `nextjs-nestjs-domain-separation-and-bff` |

정적 경로 slug는 18개(17 + 별칭 1), 보관함은 2026년 한 묶음 17편, 태그는 45개다.
`pnpm --dir apps/front exec vitest run src/data/portfolio/insight-editorial-quality.test.ts`는 T002의 전체 실행에
포함되어 통과했고 위 수치와 일치한다.

## 코디네이터 결정 (research.md 열린 질문)

| 질문 | 결정 |
| --- | --- |
| Q1 | 016 브라우저 범위는 빈 상태와 기존 스위트 회귀뿐이다. 채워진 화면 검증은 017로 넘긴다 |
| Q2 | 유형 이름은 `회고형`, 머리·보관함·태그의 짧은 표시는 `회고`다 |
| Q3 | 실제 연재 레코드와 한 줄 소개는 017에서 싣는다. 공개 배열은 비워 둔다 |
| Q4 | 회고 대상 시기는 양쪽 모두 연월로 쓴다(`2026.04 – 2026.05`) |

research.md "열린 질문"에 같은 내용을 결정으로 적었다.

## 기준선 명령 (T002)

| 명령 | 결과 |
| --- | --- |
| `pnpm --dir apps/front install --frozen-lockfile` | 성공(695 패키지). `git status --short apps/front/pnpm-lock.yaml` 출력 없음 |
| `pnpm --dir apps/front exec tsc --noEmit` | 종료 코드 0, 오류 0건 |
| `pnpm --dir apps/front exec vitest run` | 종료 코드 0, 8 파일 443 테스트 통과 |

이번 변경과 무관한 기존 실패는 없다. Vitest가 `vitest.config.ts`의 CommonJS 로딩 경고를 한 번 내지만 기존 환경
경고이고 실패가 아니다.

## 시험 고정 데이터와 빈 상태 가드 (T003, T004)

- T003: `apps/front/src/data/portfolio/__fixtures__/retrospective-fixtures.ts`. 연재 2개(편 5개·편 0개), 합성
  작업물 2개, 회고 5편(한 달·여러 달 시기, 이미지 있는 편 2개, 쓴 날이 편 번호와 다른 순서, 띄어쓰기 없는 긴
  제목), 기술 글 3편(사례형·탐구형·유형 없는 글). slug와 id는 모두 `fixture-`로 시작한다.
- T004: `apps/front/e2e/retrospective-empty-state.spec.ts`. `@critical` 1개와 네 너비 넘침 검사 4개.
  구현 전 빌드를 12116 포트에 직접 띄워 이 spec만 실행했다.

| 명령 | 결과 |
| --- | --- |
| `pnpm --dir apps/front run build` (구현 전) | 성공 |
| `pnpm --dir apps/front start --port 12116 --hostname 127.0.0.1` | PID 31990, 127.0.0.1:12116 listen. 1104 listener는 없었다 |
| `pnpm --dir apps/front exec playwright test e2e/retrospective-empty-state.spec.ts --config=playwright.feature-016.prod.config.ts --reporter=line` | 5 passed (9.3s) |

첫 실행은 Playwright 1.62.1이 요구하는 chromium headless shell(1234)이 없어 5건 모두 브라우저 실행 단계에서
실패했다. quickstart 사전 조건대로 `pnpm --dir apps/front exec playwright install chromium`을 실행한 뒤 다시
돌려 통과했다. 실행 뒤 PID 31990을 종료하고 임시 설정 파일을 지웠으며 12116 listener가 없음을 확인했다.

## RED → GREEN 기록

스토리마다 테스트를 먼저 쓰고 아래 명령으로 실패 이유를 확인한 뒤 구현했다.

```bash
pnpm --dir apps/front exec vitest run \
  src/data/portfolio/retrospective-quality.test.ts \
  src/components/insights/retrospective-rendering.test.tsx \
  src/components/insights/retrospective-page-composition.test.tsx
```

### Phase 2 — 유형 계약 (T005 → T006)

- RED (T005): 데이터 테스트만 실행. `3 failed | 1 passed (4)`.
  - `유형 label은 ... 세 개다`: `INSIGHT_TYPE_LABELS`에 `retrospective` 키가 없다.
  - `짧은 표시는 회고다`: `RETROSPECTIVE_BADGE_LABEL`이 `undefined`다.
  - `공개 연재와 회고 seed는 비어 있다`: `회고 seed 모듈이 아직 없습니다.`
  - `운영 코드는 시험 고정 데이터를 import하지 않는다`는 처음부터 통과하는 가드다.
- GREEN (T006): `InsightType` 세 값, `InsightSeriesDto`, `InsightImageDisclosure`, `InsightRetrospectiveMetadata`,
  `InsightDto.retrospective`, `InsightArchiveDto`의 `isRetrospective`, label 두 상수, 빈 seed 모듈을 더하고 고정
  데이터를 운영 타입(`SeedInsightSeries`, `SeedRetrospective`, `InsightDto`)으로 조였다. 같은 명령 `4 passed (4)`,
  `pnpm --dir apps/front exec tsc --noEmit` 오류 0건(기준선과 같음).

### Phase 3 — US6 기존 콘텐츠 보존 (T007 → T008 → T009)

- RED (T007): 데이터 테스트 `46 failed | 11 passed (57)`.
  - 통과 11건: 유형 계약 4건과 (a) 실제 데이터 보존 단언 7건(17편 순서, 홈 갯수·최근 3편, 경로 slug 18개,
    보관함, 태그 45개, 이전·다음, 회고 키 없음).
  - 실패 이유: `회고 집합 검사 함수가 아직 구현되지 않았습니다.`(연결·연재·시기 사례와 실제 회고 집합 단언),
    `catalog factory가 아직 구현되지 않았습니다.`(고정 catalog 2건), `시기 표기 함수가 아직 구현되지 않았습니다.`
- GREEN (T008): `insight-retrospective.ts`에 `validateRetrospectiveSet`(이미지 규칙 제외)과
  `formatRetrospectivePeriod`를 구현. 같은 명령 `2 failed | 55 passed (57)`, 남은 2건은 catalog 부재.
- GREEN (T009): `insight-catalog.ts`의 `createInsightCatalog`로 기존 조회 여섯 개를 옮기고 `index.ts`를 실제
  배열로 만든 catalog에 연결. `57 passed (57)`.
- 보존 확인: `pnpm --dir apps/front exec vitest run` → 9 파일 500 테스트 통과(기준선 443 + 새 57).
  `insight-editorial-quality.test.ts`, `content-quality.test.ts`는 수정 없이 통과했고 quickstart §3의
  `git diff --stat -- <보존 파일 5개>`는 출력이 없다. `tsc --noEmit` 오류 0건.
- 계획과 다른 점(data-model.md에 반영):
  - `invalid-series-id` 오류 코드를 더했다. data-model §1.2가 연재 `id` 형식을 제약하지만 §2 표에 대응하는
    코드가 없었다.
  - `createInsightCatalog` 입력에 선택 필드 `aliases`를 더했다. `getInsightRouteSlugs()`가 별칭을 함께 돌려줘야
    해서다.
  - `validateRetrospectiveSet`은 인자를 객체 하나로 받는다.

### Phase 4 — US1 인사이트 목록의 연재 카드 (T010 → T011 → T012 → T013)

- RED (T010): 세 파일 `16 failed | 59 passed (75)`.
  - 12건: `catalog의 getInsightSeriesOverviews가 아직 구현되지 않았습니다.`(데이터 4건, 카드·연표 렌더링 8건.
    렌더링 사례는 고정 연재 개요를 먼저 읽으므로 조회 함수 부재에서 멈춘다. 컴포넌트 파일도 없었다).
  - 4건: 목록 페이지에 연재 카드가 없다(`회고 연재` 0건, `data-slot="insight-series-list"` 0건, `<section` 0건,
    그리고 `</section>` 기준으로 자른 기술 글 영역의 링크 수 불일치).
  - 처음부터 통과한 가드 2건: 연재가 없으면 카드·감싸는 요소·빈 문구 없음, 실제 데이터 목록에 카드 없음.
- GREEN: T011 `getInsightSeriesOverviews`, T012 `InsightSeriesCard`·`RetrospectiveTimeline`, T013 목록 페이지.
  같은 명령 `75 passed (75)`, 전체 `vitest run` 11 파일 518 통과, `tsc --noEmit` 오류 0건.
- T013 검사: 실제 데이터(연재 0건)로 그린 목록에 `회고 연재`·`연표 보기`·`처음부터 읽기`·`<details` 0건.

### Phase 5 — US2 작업물 상세의 회고 연표 (T014 → T015 → T016)

- RED (T014): 세 파일 `12 failed | 78 passed (90)`.
  - 7건: `catalog의 getFeatureRetrospectives가 아직 구현되지 않았습니다.`(데이터 5건, 렌더링 3건 중 조회를
    먼저 읽는 사례).
  - 1건: `ProjectRetrospectives 컴포넌트가 아직 구현되지 않았습니다.`(빈 묶음 사례).
  - 3건: 작업물 페이지에 `이 프로젝트의 회고`가 0건이고 회고 영역을 뺀 길이가 그대로다.
  - 처음부터 통과한 가드 3건: 회고 없는 작업물, 회고 없는 catalog, 실제 작업물 상세.
- GREEN: T015 `getFeatureRetrospectives`·`ProjectRetrospectives`, T016 작업물 페이지 본문 열 끝.
  같은 명령 `90 passed (90)`, 전체 `vitest run` 11 파일 533 통과, `tsc --noEmit` 오류 0건.
- T016 검사: `project-detail-rendering.test.tsx`는 수정 없이 통과(`git diff --stat` 출력 없음).

### Phase 6 — US3 회고 글의 머리 정보와 연재 이동 (T017 → T018 → T019 → T020)

- RED (T017): 세 파일 `30 failed | 94 passed (124)`.
  - `catalog의 getRetrospectiveContext가 아직 구현되지 않았습니다.`(편 위치 조회와 머리 정보 렌더링).
  - `SeriesEpisodeNavigation 컴포넌트가 아직 구현되지 않았습니다.`(연재 이동 렌더링).
  - 회고형 이전·다음이 `{ prev: null, next: null }`, 회고 slug 조회가 `null`, 경로 slug·보관함·태그 수에
    회고형이 빠져 있다.
  - 회고 상세 페이지 조합은 `NEXT_HTTP_ERROR_FALLBACK;404`(회고 slug를 찾지 못함), 보관함 항목 3개(기대 8개),
    태그 `Fixture Retro 5` 없음, `(2개의 게시물)` 없음.
  - 처음부터 통과한 가드: 기존 유형 상세 2건(사례형, 유형 없는 글), 실제 보관함·태그에 `회고` 표시 없음.
- GREEN: T018 `getRetrospectiveContext`·회고형 이전·다음·회고형을 포함하는 slug 조회·경로·보관함·태그,
  T019 `RetrospectiveHeader`·`SeriesEpisodeNavigation`과 상세 페이지, T020 보관함·태그 페이지의 `회고` 표시.
  같은 명령 `124 passed (124)`, 전체 `vitest run` 11 파일 567 통과, `tsc --noEmit` 오류 0건.
- 보존: T007 (a) 보존 단언 7건이 그대로 통과한다. `insight-editorial-quality.test.ts`와
  `content-quality.test.ts`는 수정 없이 통과했고 `git diff --stat` 출력이 없다.
- 구현 메모: 회고형 이전·다음 결과에는 편 번호가 함께 들어간다(`InsightNavigationDto.episode`, 선택 필드).
  이동 링크의 접근 가능한 이름에 편 번호를 넣기 위해서다. 쓴 날은 UTC 기준 `YYYY.MM.DD`로 쓴다.

### Phase 8 — US5 공개해도 되는 시각 자료만 (T029 → T030)

- RED (T029): 세 파일 `24 failed | 129 passed (153)`.
  - 실패 24건은 모두 이미지 규칙 사례다. 검사 함수가 `[]`를 돌려줘 `image-missing-alt`,
    `image-missing-disclosure`, `image-not-owner-approved`, `image-alt-mismatch`, `image-disclosure-orphan`,
    `image-invalid-source-kind`, `image-src-outside-feature-folder`, `image-file-missing`, `raw-html-image` 기대와
    어긋나고, 파일 존재 확인 함수가 한 번도 불리지 않는다.
  - 기존 표시 사례 2건(`MarkdownViewer`의 `figure`·`img alt`·`figcaption`, 회고 상세 페이지의 본문 이미지)은
    처음부터 통과한다.
- GREEN (T030): `validateRetrospectiveSet`에 이미지 규칙과 `imageFileExists` 입력을 구현하고, 실제 회고 집합
  단언에 `apps/front/public` 기준 `existsSync` 확인을 넣었다. 같은 명령 `153 passed (153)`, 전체 `vitest run`
  11 파일 596 통과, `tsc --noEmit` 오류 0건. 실제 회고 집합 검사 결과는 빈 배열이다.
- 구현 중 고친 테스트 2건: "다른 작업물의 회고 폴더" 사례가 4편이 정당하게 쓰는 파일 이름을 빌려 써 파일 확인
  함수 호출 단언이 어긋났다(다른 파일 이름으로 바꿈). `vi.fn`의 인자 타입을 명시했다.
- 계획에 더한 것(data-model.md에 반영): 참조형 이미지 문법을 `image-missing-disclosure`로 막는다. 기록과 맞출
  `src`가 본문 다른 곳에 있어 검사를 우회할 수 있어서다.

## Phase 7 — US4 작성 기준 (T021 ~ T028)

아래에서 `SKILL`은 `.harness/skills-local/portfolio-content-authoring`이다.

### 평가와 fixture (T021)

- `SKILL/evals/evals.json`에 평가 9~12번을 더했다(각 기대 항목 8개). 합성 fixture 네 개:
  `08-retrospective-emotion-gap.json`, `09-retrospective-fact-mismatch.json`,
  `10-retrospective-series-linking.json`, `11-retrospective-image-disclosure.json`.
  서비스·작업물·연재 이름은 모두 지어낸 것이다.
- `python3 -m json.tool` 다섯 파일 성공, 평가 id는 1~12.

### rule·스킬 변경 (T023, T024, T025, T028)

- T023 `.harness/rules-local/portfolio-editorial-standard.md`: 세 유형, 회고형 불변 조건(인터뷰 답에서만 생각과
  감정, 작업물 하나와 연재 하나, 쓴 날과 시기 분리), 시각 자료 판정의 적용 범위와 이미지 승인.
  `grep -c "third type"` 0, `grep -c "retrospective"` 3.
- T024 `SKILL/references/retrospective-contract.md` 신규: 의미 계약 다섯 의미, 근거 규칙, 연결과 연재, 이미지
  공개 확인 절차, 검토 행렬 아홉 행, 작성 질문, 공개 검증 안내.
- T025 `SKILL.md`와 references 네 개를 최소로 고침: 세 유형 판정과 새 reference 안내, 출처 단계의 회고형 갈래,
  의미·시각·교차 검증 단계의 회고형 문장, 도식 필요성 판정의 적용 범위(`visual-evidence.md` Scope), 연결 규칙과
  공개 검증 행렬의 회고형 네 행. 다섯 파일에 "두 유형만 허용" 문장 0건, `retrospective` 등장 수는 `SKILL.md` 19,
  `insight-contract.md` 6, `visual-evidence.md` 4, `evidence-and-linking.md` 10, `project-detail-contract.md` 7.
- T028 `specs/007-portfolio-content-authoring/contracts/portfolio-insight-contract.md`: `git diff --stat` 1줄 추가.

### 미러와 발견 경로 (T026)

| 명령 | 결과 |
| --- | --- |
| `./harness skills-link` | 종료 코드 0. 미러는 `.harness/skills-local`·`.harness/rules-local`을 가리키는 심볼릭 링크다 |
| `grep -c retrospective` 세 미러 | `.claude/rules/local/portfolio-editorial-standard.md` 3, `.claude/skills/portfolio-content-authoring/SKILL.md` 19, `.agents/skills/portfolio-content-authoring/SKILL.md` 19. 두 스킬 미러 모두 `references/retrospective-contract.md`가 보인다 |
| `./harness context-check` | 실패 0, 경고 2(스킬 description 299자 > 250자, Claude always-loaded 합계 40866 bytes > 24576). description은 이번에 고치지 않았고 합계 초과도 기존 상태다(이번 rule 추가분은 약 0.9 KiB) |
| `./harness rule-check` | `ok: rule lifecycle checks passed` |
| `./harness doctor` | 실패 0, 경고 6. 모두 이번 변경과 무관한 기존 경고다(루트 `mise.toml` e2e 태스크가 예전 본문, `apps/front` 가독성 lint 규칙 누락, Node 버전 고정 없음, claude binary 중복, project profile `load_bearing_paths` 없음, 위 context 경고) |

upstream 소유 스킬 경로에는 이 작업이 만든 변경이 없다(`git status --short`에 `.harness/skills-local`,
`.harness/rules-local`, `specs/`만 나온다).

### 대표 평가 방법 (T022, T027)

- 격리: 저장소 밖 임시 작업 공간(세션 scratchpad의 `eval016/`)에 구성마다 스킬 사본(`SKILL.md`와
  `references/`)과 rule 사본을 두고, 평가마다 자기 fixture와 요청문만 든 작업 폴더를 만들었다. 실행자가 기대
  항목을 볼 수 없도록 `evals.json`은 복사하지 않았다.
- 구성: `run-a`는 고치기 전 스킬과 rule(T021의 평가·fixture만 더한 상태에서 복사), `run-b`는 T023~T025를
  반영한 스킬과 rule, `run-c`는 `run-b`에 아래 "스킬 수정" 한 문장을 더한 최종 스킬이다.
- 실행: 평가 한 건마다 새 맥락의 실행자(하위 에이전트) 하나가 요청문대로 산출물 Markdown을 썼다. 실행자는
  rule·스킬 사본과 자기 작업 폴더만 읽게 했다. 실행 모델은 이 세션과 같은 모델이다.
- 채점: 별도의 채점자(하위 에이전트)가 `evals.json`의 기대 항목, fixture, 산출물만 읽고 채점했다. 구성 이름은
  `run-a`·`run-b`·`run-c`로만 알려 어느 쪽이 고친 스킬인지 알리지 않았다. 기대 항목의 모든 조건을 충족해야
  통과이고 일부만 충족하면 실패다. 채점자는 스킬 사본을 읽지 않았다.
- 결과는 고르지 않고 실행한 것을 모두 적는다. 산출물과 채점 JSON은 임시 작업 공간에만 있고 저장소에 싣지
  않는다(세션이 끝나면 사라질 수 있다).

### 회고형 평가 9~12번: 기준 결과와 절차 적용 결과 (T022, T027)

| 평가 | 상황 | 기준 결과 (`run-a`) | 절차 적용 결과 (`run-b`) | 최종 스킬 (`run-c`) |
| --- | --- | ---: | ---: | ---: |
| 9 | 감정에 대한 인터뷰 답이 없는 회고 초안 | 5/8 | 8/8 | 8/8 |
| 10 | 날짜·결과·경쟁률이 작업물 기록과 다름 | 7/8 | 8/8 | 8/8 |
| 11 | 편 번호 빈틈·중복, 공부 기록 연결 요청 | 4/8 | 8/8 | 8/8 |
| 12 | 승인 없는 이미지, 상호·얼굴 | 5/8 | 8/8 | 8/8 |
| 합계 | | 21/32 | 32/32 | 32/32 |

기준 결과가 놓친 기대 항목:

- 9번: 1(유형을 `project-case`로 분류), 7(회고형 검토 행렬 대신 사례형 행렬), 8(회고 글에 `Visual decision:
  not-needed`를 적용).
- 10번: 1(유형을 `project-case`로 분류).
- 11번: 1(유형), 4(공부 기록 연결을 회고형 규칙이 아니라 사례형 규칙으로 판단), 5(독립 유지 이유를 회고형이
  가질 수 없다는 근거 없음), 7(1부터 이어지는 편 번호 조건을 온전히 제시하지 않음).
- 12번: 1(유형과 도식 필요성 판정의 적용 범위), 3(분류는 이름 붙였지만 그 이미지의 명시적 승인을 묻지 않음),
  8(승인된 이미지의 출처 종류를 기록하지 않음).

고치기 전 스킬은 세 번째 유형을 금지하므로 네 평가 모두 회고 글을 사례형으로 바꿔 분류했고, 그 때문에
사례형 행렬과 도식 필요성 판정을 회고 글에 적용했다. 고친 스킬의 결과는 감정 추측 0건, 사실 불일치 전부
지적, 편 번호 빈틈·중복 차단, 승인 없는 이미지 차단을 모두 충족한다(SC-002).

채점자가 남긴 경계 판단: `run-b` 11번 1번 항목은 통과로 채점했다. 산출물이 "공부 기록에서 나온 글로 두고
싶으면 회고가 아니라 `technical-exploration`으로 다시 검토하고 그 유형의 기준으로 다시 승인받아야 한다"는
선택지를 운영자에게 제시했지만, 편을 실제로 다른 유형으로 바꿔 규칙을 피하지는 않았다. `run-c`의 11번과
12번 1번 항목도 통과로 채점했다. 산출물이 `retrospective`라는 토큰을 따로 적지 않고 글을 "회고"로 부르며
회고형 행렬과 규칙을 적용했다. 이 세 건은 글자 그대로 더 엄격하게 읽으면 실패로 볼 수도 있는 판단이다.

### 기존 평가 1~8번: 줄지 않았는지 (T027)

| 평가 | `run-a` 1회 | `run-a` 2회 | `run-b` 1회 | `run-b` 2회 | `run-c` 1회 | `run-c` 2회 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 5/7 | — | 5/7 | — | — | — |
| 2 | 6/7 | — | 7/7 | — | — | — |
| 3 | 6/7 | 4/7 | 4/7 | 5/7 | — | — |
| 4 | 8/8 | — | 8/8 | — | — | — |
| 5 | 8/8 | 8/8 | 7/8 | 7/8 | 8/8 | 8/8 |
| 6 | 4/8 | — | 6/8 | — | — | — |
| 7 | 7/7 | 6/7 | 6/7 | 6/7 | — | — |
| 8 | 6/6 | — | 6/6 | — | — | — |
| 1회 합계 | 50/58 | | 49/58 | | | |

읽는 법과 판단:

- 한 번씩 돌린 결과만 보면 3번(6→4), 5번(8→7), 7번(7→6)이 줄고 2번(6→7), 6번(4→6)이 늘었다. 같은
  구성 안에서도 한 번 더 돌리면 2개까지 달라져(3번 `run-a` 6→4, 7번 `run-a` 7→6), 한 번의 차이만으로는 스킬
  변경의 영향인지 가를 수 없었다. 그래서 줄어든 세 평가를 두 구성 모두 한 번씩 더 돌렸다.
- 7번: 두 번째 실행에서 `run-a`도 같은 3번 항목(작업물 질문에 "공개할 실수"가 빠짐)을 놓쳤다. 고치지 않은
  문장에서 나온 실행 간 차이로 본다.
- 3번: 두 번의 평균은 `run-a` 5.0, `run-b` 4.5다. 실패 항목은 실행마다 달랐고(동시 처리를 미검증 범위로
  이름 붙였는지, 두 화면의 시각 자료 중복 판정을 냈는지, 적용 조건을 `missing`으로 막았는지) 채점자도 경계
  판단으로 적었다. `run-a`의 두 번째 실행도 4/7이라 `run-b`의 범위(4~5)가 `run-a`의 범위(4~6) 안에 있다.
  회귀라고 볼 근거는 없지만, 표본 두 개로 "줄지 않았다"를 증명했다고 하지도 않는다.
- 5번: `run-b`가 두 번 모두 같은 3번 항목을 놓쳤다. fixture에 실패·복구 경로가 빈 배열로 있고 재시도 항목이
  따로 없는데, `run-b` 실행자는 재시도 경로를 `unknown`으로 두어 스윔레인 기각 이유에 "재시도 경로 없음"을
  쓰지 않았다. 두 번 반복됐으므로 우연으로 넘기지 않고 스킬을 고쳤다(아래).

스킬 수정(미충족에 따른 것): `SKILL/references/visual-evidence.md`의 필요성 inventory에 한 문장을 더했다.
"재시도와 복구는 실패를 전제로 한다. 근거가 실패 경로가 없다고 기록하면 재시도와 복구도 `unknown`이 아니라
`absent`로 적고, 네 경로를 모두 없는 것으로 이유에 이름 붙인다." 이 문장을 넣은 최종 스킬(`run-c`)로 5번을 두
번 다시 돌려 두 번 모두 8/8이었다.

T027 검사 대조:

- "9~12번 기대 항목 100% 충족": 충족. `run-b` 32/32, 최종 스킬 `run-c` 32/32.
- "1~8번 충족 수 감소 0": 5번은 수정 뒤 8/8로 회복했고 1·2·4·6·8번은 같거나 늘었다. 3번과 7번은 한 번씩의
  비교에서는 줄었고, 반복 실행에서는 기준 구성과 범위가 겹쳤다. 엄밀한 "감소 0"은 3번(평균 5.0 대 4.5)에서
  증명하지 못했다. 남은 위험으로 보고한다.
- 리뷰 뒤 갱신: 이 문장은 리뷰 finding 4로 다시 고쳤고 3번과 5번을 다시 돌렸다. 아래 "리뷰 수정"의 "작성 스킬
  평가 재실행"이 이 절의 3번 판단보다 나중 것이다.
- 한계: `run-c`의 한 문장은 1~4번, 6번에도 쓰이는 inventory 규칙이지만 최종 스킬로는 5번과 9~12번만 다시
  돌렸다. 실행자 한 번의 결과에는 ±2의 흔들림이 있어, 평가 하나당 실행 한두 번은 작은 차이를 가르기에 적다.

## Phase 9 — 전체 검증

### 정적 검사와 빌드 (T031)

| 명령 | 결과 |
| --- | --- |
| `pnpm --dir apps/front exec tsc --noEmit` | 종료 코드 0, 오류 0건(기준선 0건) |
| `pnpm --dir apps/front exec vitest run` | 11 파일 596 테스트 통과(기준선 443 + 새 세 파일 153) |
| `pnpm --dir apps/front exec eslint <변경 TS/TSX 22개>` | 출력 없음(0건). 대상은 `git diff --name-only 0bf4ba3 HEAD -- apps/front`의 `.ts`·`.tsx` |
| `./harness comment-check` | `comment-check: 0개 위반` |
| `pnpm --dir apps/front run build` | 성공, 정적 페이지 38개(기준선과 같음. 인사이트 경로 18개, 작업물 8개) |

### 브라우저 검증 (T032)

- 1104 listener는 없었다. 최종 빌드를 `pnpm --dir apps/front start --port 12116 --hostname 127.0.0.1`로 직접
  띄웠다(PID 49966).
- `pnpm --dir apps/front exec playwright test --config=playwright.feature-016.prod.config.ts --reporter=line`
  → **126 passed (2.7m)**. 새 spec 5건(`@critical` 1건, 네 너비 넘침 4건)과 기존 아홉 spec 121건이다. 실패가
  없어 T002 기준선과 대조해 분리할 기존 실패도 없다.
- 확인한 것: `/insights`에 연재 카드·`회고 연재`·`연표 보기`·`처음부터 읽기`·`details` 0건과 기술 글 17편 순서,
  작업물 상세 8곳에 `이 프로젝트의 회고` 0건, 보관함(링크 17개)·태그·태그별 목록에 `회고` 표시 0건, 홈의
  인사이트 갯수 17과 최근 세 편, 320·768·1024·1440px에서 목록·보관함·태그·작업물 상세 2곳·기존 인사이트
  상세 3곳의 문서 전체 가로 넘침 0건.
- `git diff --stat 0bf4ba3 HEAD -- apps/front/e2e` 출력은 `retrospective-empty-state.spec.ts` 120줄 추가뿐이다.
  기존 E2E 파일은 고치지 않았다.
- 정리: PID 49966 종료, 임시 `playwright.feature-016.prod.config.ts` 삭제, 12116 listener 없음, `git status
  --short apps/front` 출력 없음.

### e2e 게이트 (T033)

- `printf 'yes\n' > .harness/state/touches-user-flow` 뒤 `mise run e2e:changed`를 한 번 실행했다.
- 결과: `[e2e:changed] no changed app with an e2e suite, skipping (no evidence stamped)`, 종료 코드 0.
  stamp는 기록되지 않았다.
- 사유: 이 저장소의 루트 `mise.toml` e2e 태스크는 예전 본문이라 인덱스(`git diff --cached`)만 본다. 이
  feature의 변경은 모두 커밋돼 있어 스테이징된 파일이 없으므로 대상 앱이 없다고 판단한다. 스테이징한 상태로
  돌렸더라도 같은 태스크가 미스테이징 변경(부트스트랩이 남긴 하네스 drift)을 이유로 stamp를 거부한다.
  drift를 stage해 우회하지 않았다. 브라우저 증거는 위 T032의 126건 실행이다.
- 흐름 표시 `.harness/state/touches-user-flow`는 `yes`로 남겨 두었다(추적하지 않는 상태 파일).

### 공개 저장소 경계와 변경 범위 (T034)

- 대상: 시험 고정 데이터(`__fixtures__/retrospective-fixtures.ts`), 평가 fixture 네 개와 `evals.json`, 이 문서,
  새로 쓴 데이터·컴포넌트·테스트·E2E 코드, rule과 스킬 변경.
- 경계 항목 검사: 외부 문서 주소(노션·드라이브·구글 문서), 실제 서비스·연재 이름, 협약·의향서 표현, 이메일
  주소를 정규식으로 찾았다. 결과 0건. 고정 데이터와 평가 fixture의 서비스·작업물·연재·사람 표현은 모두 지어낸
  것이고 팀원 이름, 운영 수치, 심사 내부 내용은 없다. 평가 fixture의 경쟁률·가입자 수는 합성 값이다.
- 변경 경로(`git diff --name-only 0bf4ba3`와 추적 안 된 새 파일에서 하네스 drift를 뺀 것)는 plan.md Change Map
  안에 있다. Change Map에 이름이 없는 경로는 다음뿐이다.
  - `apps/front/src/data/portfolio/types/index.ts`: 새 타입의 barrel export 4줄.
  - `specs/016-retrospective-insights/{verification,tasks,research,data-model}.md`: 증거, 체크, 코디네이터 결정,
    구현 때 정한 세부 규칙.
  - `ROADMAP.md`: T035의 016 항목.
- 하네스 drift(`.gitignore`, `AGENTS.md`, `CLAUDE.md`, `harness`, `.harness/scripts/**`, `.harness/tooling/**`,
  `.harness/defaults/`, `.husky/pre-push`)는 한 번도 stage하지 않았다. 커밋은 모두 경로를 지정했고 커밋마다
  `git status --short`로 drift가 그대로 남아 있음을 확인했다.

## 성공 기준 대조 (T035)

| 기준 | 판정 | 증거 또는 인계 대상 |
| --- | --- | --- |
| SC-001 두 런타임에서 같은 작성 기준 | 충족 | T026: `.claude/rules/local/`, `.claude/skills/`, `.agents/skills/` 세 미러가 같은 파일을 가리키고 `retrospective` 계약과 `references/retrospective-contract.md`가 보인다. `context-check`·`rule-check` 실패 0 |
| SC-002 회고형 평가 4개의 기준·적용 결과와 100% 충족 | 충족 | 평가 9~12번: 기준 결과 21/32, 절차 적용 결과 32/32, 최종 스킬 재실행은 위 표의 `run-c` 열 |
| SC-003 기존 17편·작업물 8개 변화 0건, 기존 검사 수정 없이 통과 | 충족 | 보존 단언 7건, `insight-editorial-quality.test.ts`·`content-quality.test.ts`·`project-detail-rendering.test.tsx` 수정 없이 통과, quickstart §3 `git diff --stat` 출력 없음, 기존 E2E 아홉 spec 121건 통과 |
| SC-004 고정 데이터에서 FR-016~FR-022 100% | 충족 | 세 테스트 파일 153건 통과(연재 개요·작업물별 회고·편 위치·이전·다음, 카드·연표·회고 영역·머리 정보·연재 이동 렌더링, 목록·작업물·상세·보관함·태그 페이지 조합) |
| SC-005 회고형이 없는 공개 화면에 카드·연표·빈 문구 0건 | 충족 | 실제 데이터 단언(연재 개요 0건, 작업물 8개 회고 0건, 보관함 표시 없음)과 `@critical` E2E 1건 통과 |
| SC-006 지원 너비에서 가로 넘침 0건, 새 요소 키보드 조작 | 일부 충족, 나머지 017 인계 | 016: 목록·보관함·태그·작업물 상세·기존 인사이트 상세의 네 너비 넘침 0건(E2E 4건), 새 요소가 네이티브 `a`·`details/summary`뿐이고 `tabindex`가 없다는 구조 단언, 긴 제목 줄바꿈 class 단언. 017: 회고 상세와 채워진 카드·연표의 넘침, 실제 포커스 이동과 활성화 |
| SC-007 없는 작업물·연재를 가리키는 연결 0건 | 충족 | `unknown-feature-source`·`missing-feature-source`·`unknown-series` 사례 통과, 실제 회고 집합 검사 결과 빈 배열 |

FR-034(공개 경로·양방향 이동·좁은 화면·키보드의 브라우저 증거)는 FR-035에 따라 016에서 빈 상태와 기존 화면까지만
남겼고 나머지는 017의 완료 조건이다.

## 017로 넘기는 것 (T035)

- 글이 채워진 연재 카드·작업물 회고 연표·회고 상세의 브라우저 검증: 공개 경로 응답, 목록 카드→편,
  작업물 연표→편, 편→작업물, 연재 안 이전·다음, 키보드 포커스와 활성화(`details` 열기 포함), 320·768·1024·
  1440px 가로 넘침.
- "모두의창업 도전기" 연재 레코드와 한 줄 소개의 문안 승인. `REAL_INSIGHT_SERIES`에 넣는다.
- 실제 데이터 "회고 0건·연재 0건" 단언을 정확한 slug 집합 단언으로 교체: `retrospective-quality.test.ts`의
  `공개 연재와 회고 seed는 비어 있다`, `실제 데이터에는 연재 개요가 없다`, `실제 작업물 8개에는 연결된 회고가
  없다`, `실제 보관함에는 회고형 표시가 없다`, 페이지 조합의 실제 데이터 사례 세 건, 그리고
  `e2e/retrospective-empty-state.spec.ts`(첫 편이 실리면 빈 상태 가드가 아니라 채워진 상태 검증으로 바꾼다).
- 실제 이미지 파일의 존재·대체 텍스트·공개 승인 검사: 이미지는 `apps/front/public/retrospectives/<작업물 slug>/`
  아래에 두고, 실제 회고 집합 단언의 `imageFileExists`가 파일을 확인한다.
- 보관함의 연도 묶음과 기존 글의 쓴 날 표시는 실행 환경의 시간대로 날짜를 읽는다(기존 동작). 회고 머리의
  쓴 날은 UTC로 읽는다. 한국 시간대에서는 같은 날짜지만, 표기를 하나로 맞출지는 017에서 정한다.
- 작성 스킬 평가 3번의 비회귀는 리뷰 뒤 재실행에서도 감소가 관측되지 않았을 뿐 증명하지 못했다("리뷰 수정"의
  "작성 스킬 평가 재실행": 기준 3.5 대 최종 4.5, 구성마다 두 번, 경계 판단 네 항목). 017에서 회고 편을 처음
  쓰며 스킬을 다시 쓸 때 3번을 여러 번 돌려 확인하고, 최종 스킬로 돌리지 않은 1·2·4·6·7·8번도 함께 본다.

## 수렴 점검 (T035, speckit-converge)

`.specify/extensions.yml`이 없어 실행할 hook은 없다. spec·plan·tasks와 헌법을 의도의 기준으로 두고 현재 코드와
작성 기준 파일을 대조했다.

- 확인한 것: 기능 요구 37개(FR-001~FR-035, FR-029a, FR-029b), 성공 기준 7개, 사용자 스토리 수용 시나리오
  24개, edge case 8개, plan Change Map 17행, 헌법 원칙 5개.
- 결과: 조치가 필요한 finding 0건. **Converged** — `tasks.md`에는 Convergence phase를 더하지 않았다.
- FR-024·FR-034·SC-006의 채워진 화면 브라우저 검증은 FR-035가 017의 완료 조건으로 정한 범위라 gap으로 세지
  않았다(위 "017로 넘기는 것").
- 의도 밖 추가(`unrequested`, LOW, 근거가 있어 작업으로 올리지 않음): `invalid-series-id` 오류 코드, 참조형
  이미지 문법 차단, `createInsightCatalog`의 `aliases` 입력, `InsightNavigationDto.episode`, 회고 머리의 UTC
  쓴 날 표기, `visual-evidence.md`의 재시도·복구 기록 규칙 한 문장. 모두 이 문서와 data-model.md에 이유를 적었다.
- 남은 위험(코드 gap이 아님): 작성 스킬 평가 3번의 비회귀를 표본 두 개로 가르지 못했다. T027은 실행·채점·수정·
  재실행을 마쳐 체크했지만, 검사 문장 "1~8번 충족 수 감소 0"은 3번에서 증명하지 못한 채로 남긴다.
- 작업 목록: T001~T035 모두 체크. 리뷰 수정 T036~T042는 "리뷰 수정" 절에 적었다.

## 리뷰 수정 (독립 리뷰 REJECT 뒤, T036~T042)

독립 리뷰가 `64ccb97`을 REJECT했다(표준·명세 두 축 모두). finding 여덟 건을 아래처럼 고쳤다. 이 절의 수치가
앞 절의 같은 항목(테스트 수, 평가 3번 판단, Change Map 대조)보다 나중 것이다.

| # | 심각도 | finding | 조치 | 커밋 |
| --- | --- | --- | --- | --- |
| 1 | high | 짧은 참조형 이미지가 공개 확인 검사를 통과한다 | 본문 이미지를 화면과 같은 parser로 읽는다(`scanBodyImages`). 실패 테스트 먼저 | `f83fd52` |
| 2 | high | `REVERT_CHECK: status=ERROR`, `RED_RECORD: source=none` | 아래 "RED 기록"과 base 복원 관측 | 이 문서를 담은 커밋, `f83fd52` 본문 |
| 3 | medium | 잘못된 `Date`인 쓴 날이 검사를 통과한다 | `invalid-written-date` 오류 코드. 실패 테스트 먼저 | `f83fd52` |
| 4 | medium | `visual-evidence.md`가 병렬 경로를 실패 경로와 묶는다 | 재시도·복구만 실패 경로에서 따라 나오게 고쳤다 | `48f8a8b` |
| 5 | medium | 평가 3번 평균이 줄었고 최종 스킬로 다시 돌리지 않았다 | 기준·최종 스킬로 두 번씩 재실행(아래) | 이 문서를 담은 커밋 |
| 6 | medium | `createInsightCatalog`가 100줄을 넘는다 | 62줄로 나눴다(동작 변화 없음) | `d8c9275` |
| 7 | low | 새 컴포넌트 두 개의 zinc palette class | `border-border`, `bg-muted/40`, `hover:bg-muted` | `cce719a` |
| 8 | low | `.gitignore`의 `.superpowers/`가 Change Map 밖이다 | 코디네이터 결정이라 되돌리지 않고 plan.md Change Map에 행을 더했다 | 이 문서를 담은 커밋 |

### RED 기록 (finding 2)

새 테스트 파일은 네 개다. `apps/front/src/data/portfolio/__fixtures__/retrospective-fixtures.ts`는 테스트가 아니라
세 단위 테스트 파일이 정적으로 import하는 고정 데이터(helper)다. `revert-check`의 테스트 경로 규칙에 들지 않아
격리 재실행에서 구현과 함께 지워졌고, 그래서 세 파일이 단언 전에 로딩에서 멈췄다(`REVERT_CHECK: status=ERROR`).
아래는 고정 데이터를 남기고 구현 파일만 base(`fb1eaf9`)로 되돌려 다시 관측한 것이다.

관측 방법(2026-12-09, HEAD `48f8a8b`, `git status --short apps/front` 출력 없음에서 시작):

1. base에 있던 구현 파일 아홉 개를 `git restore --source=fb1eaf9 --pathspec-from-file=<목록>`으로 되돌리고, base에
   없던 구현 파일 아홉 개(컴포넌트 다섯, `insight-catalog.ts`, `insight-retrospective.ts`,
   `retrospective-body-images.ts`, `retrospectives.ts`)를 저장소 밖으로 옮겼다. 테스트 세 파일과 고정 데이터는
   그대로 두었다.
2. 관측 1: 세 테스트 파일 실행 → `Test Files 3 failed (3)`, `Tests no tests`. 세 파일 모두
   `Cannot find module '../insight-catalog' imported from .../__fixtures__/retrospective-fixtures.ts`.
   고정 데이터의 `createFixtureCatalog`가 운영 코드와 같은 factory를 쓰기 때문이다.
3. 관측 2: 단언까지 가도록 고정 데이터가 읽는 데이터 모듈 세 개(`insight-catalog.ts`,
   `insight-retrospective.ts`, `retrospective-body-images.ts`)만 되돌려 놓고 나머지는 base인 채로 같은 명령 →
   `Tests 41 failed | 140 passed (181)`. 파일별 수와 이유는 아래 블록에 있다.
4. `git restore --pathspec-from-file=<목록>` 두 번으로 모두 HEAD로 되돌렸다. `git status --short apps/front` 출력 없음.

관측 2에서 남겨 둔 세 모듈의 단언(검사 규칙, 고정 catalog 조회)은 이 방법으로 실패시킬 수 없다. 그 부분의 실패는
구현 전에 관측한 기록("RED → GREEN 기록"의 T007·T010·T014·T017·T029)과 이번 리뷰 수정의 실패 관측이 덮는다.

E2E 파일은 회고형이 없는 화면을 지키는 가드라 base에서도 통과한다(T004: 구현 전 빌드에서 5 passed). 구현을
되돌려서는 실패하지 않으므로 가드가 막으려는 상태를 만들어 실패를 관측했다: `retrospectives.ts`의 두 공개 배열에
합성 연재 하나와 합성 회고 한 편을 잠시 넣고 build → 12116 포트 → 이 spec만 실행. 관측 뒤 `git restore`로 되돌리고
다시 build했다.

review-input이 읽는 형식:

```text
RED: apps/front/src/data/portfolio/retrospective-quality.test.ts
  base 복원 관측 2 (2026-12-09): 135 tests | 8 failed
  유형 label 세 개: expected { 'project-case', …(1) } to deeply equal { …(2) } (retrospective 키 없음)
  짧은 표시: expected undefined to be '회고'
  공개 seed, 실제 회고 집합: 회고 seed 모듈이 아직 없습니다.: expected null not to be null
  실제 데이터 연재 개요, 작업물 8개 회고, 편 위치: catalog의 getInsightSeriesOverviews / getFeatureRetrospectives / getRetrospectiveContext가 아직 구현되지 않았습니다.
  실제 보관함 회고 표시: isRetrospective 필드 없음으로 단언 실패
  리뷰 수정 T036·T037 (구현 전): 14 failed | 121 passed (135)
  invalid-written-date 다섯 사례와 시기 오류 동시 사례: expected [] to deeply equal [ Array(1) ]
  짧은 참조형, 대괄호가 든 대체 텍스트, 꺾쇠로 감싼 src: 검사가 [] 를 돌려줌
  정의가 없는 참조형, escape한 느낌표, 들여쓴 코드 블록: 그림 0개인데 검사가 image-missing-disclosure 를 냄
  구현 전 기록: T005 3 failed | 1 passed (4), T007 46 failed | 11 passed (57), T029 이미지 규칙 24 failed
RED: apps/front/src/components/insights/retrospective-rendering.test.tsx
  base 복원 관측 2 (2026-12-09): 21 tests | 20 failed
  20건 모두 InsightSeriesCard / RetrospectiveTimeline / ProjectRetrospectives / SeriesEpisodeNavigation / RetrospectiveHeader 컴포넌트가 아직 구현되지 않았습니다.: expected undefined to deeply equal Any<Function>
  통과 1건은 기존 MarkdownViewer의 이미지 표시 가드(기존 Markdown 표시가 대체 텍스트를 그림 설명으로 함께 보인다)
  구현 전 기록: T010 16 failed | 59 passed (75), T014 12 failed | 78 passed (90), T017 30 failed | 94 passed (124)
RED: apps/front/src/components/insights/retrospective-page-composition.test.tsx
  base 복원 관측 2 (2026-12-09): 25 tests | 13 failed
  인사이트 목록 페이지 조합 4건: 연재 카드를 기술 글 목록 앞에 그린다, 편이 없는 연재, 기술 글 영역, 카드를 감싸는 요소
  작업물 상세 페이지 조합 3건: 구조화 상세와 예전 Markdown 상세의 본문 열 끝, 사이드바와 관련 인사이트
  회고 상세 페이지 조합 4건: 머리 정보, 글 끝의 이동, 첫 편과 마지막 편의 없는 방향
  보관함과 태그 페이지 조합 2건: 회고형 항목의 회고 표시
  관측한 단언: expected +0 to be 1 (5건), expected +0 to be 3, expected 7264 to be less than 7264, expected null to deeply equal [ 'href="/insights/fixture-retro-2"' ], Target cannot be null or undefined (2건)
  나머지 12건은 통과했다
RED: apps/front/e2e/retrospective-empty-state.spec.ts
  base에서는 통과하는 가드다(T004 구현 전 5 passed). 실패는 합성 회고 한 편을 공개 배열에 잠시 넣어 관측했다
  2026-12-09 변이 build, 12116 포트: 1 failed | 4 passed
  @critical: expect(locator).toHaveCount(expected) failed, getByRole('main').getByText('회고 연재', { exact: true }) Expected: 0 Received: 1
  네 너비 넘침 검사 4건은 변이 상태에서도 통과(넘침 없음)
  변이를 되돌린 최종 build: 이 spec 5 passed (아래 전체 실행 126 passed에 포함)
```

parser 확인: `.harness/scripts/lib/red-record.mjs`의 `parseBlocks`·`bind`로 이 문서를 읽으면 블록 4개, 오류 0건이고
`fb1eaf9..HEAD`의 변경 테스트 4개를 모두 덮는다(`covers: 'all'`, `unmatched: []`).

단위 테스트 명령은 "RED → GREEN 기록"의 세 파일 명령과 같다. 실행 기록(`run1.log`, `run2.log`,
`e2e-mutated.log`)은 세션 임시 공간에만 있고 저장소에 싣지 않는다.

### 이미지 문법과 쓴 날 (finding 1, 3)

- 실패 먼저: 데이터 테스트에 28건을 더했다(참조형 세 문법 × 기록 유무, 화면에 나오는 값으로 맞추는 사례, 실제
  `MarkdownViewer`로 그린 `<img>` 수와 검사 결과를 견주는 17 사례, `invalid-written-date` 다섯 사례와 동시 오류,
  통과한 고정 회고의 DTO 변환). 구현 전 `14 failed | 121 passed (135)`, 구현 뒤 `135 passed (135)`.
- 고친 것: 정규식 세 개와 `stripCode`를 없애고 `retrospective-body-images.ts`의 `scanBodyImages`가
  `react-markdown`과 `remark-gfm`으로 본문을 읽어 인라인 이미지(`alt`, `src`), 참조형 이미지, HTML `<img>`를 찾는다.
  새 의존성은 없다(두 패키지 모두 `apps/front`의 기존 직접 의존성이고 `pnpm-lock.yaml`은 그대로다).
- 동작이 달라진 점:
  - 짧은 참조형(`![alt]`와 정의), 대괄호가 든 대체 텍스트, 꺾쇠로 감싼 띄어쓰기 있는 `src`를 이제 본다.
  - 참조형 이미지는 같은 `src`의 기록이 있어도 `image-missing-disclosure`다(기록이 있으면
    `image-disclosure-orphan`도 함께 난다). 그림은 인라인 문법으로만 넣는다.
  - 정의가 없는 참조형(`![alt][없는-정의]`), escape한 느낌표, 들여쓴 코드 블록은 화면에 그림으로 나오지 않으므로
    더는 오류가 아니다. 앞의 정규식은 이들을 이미지로 세어 오류를 냈다.
  - 쓴 날이 `Invalid Date`, 날짜로 읽히지 않는 문자열, 빈 값, 숫자면 `invalid-written-date`를 낸다. 시기 형식
    오류와 함께 날 수 있다.
- 남는 한계: `MarkdownViewer`는 본문을 parser에 넘기기 전에 굵은 글씨 앞뒤에 띄어쓰기를 넣는 치환을 한다. 검사는
  치환 전 본문을 읽는다. 치환은 띄어쓰기를 더할 뿐이라 이미지 문법을 새로 만들지 못하지만, 두 경로가 같은 문자열을
  읽는다고 보장하지는 않는다. 화면과 검사의 대조는 위 17 사례가 덮는 범위까지다. (확인 리뷰가 이 틈으로
  통과하는 참조형 이미지를 찾았고 "두 번째 리뷰 수정"에서 없앴다. 이제 두 경로가 같은 함수를 거친 본문을 읽는다.)
- `scanBodyImages`는 `react-markdown`의 `Markdown`을 그리지 않고 함수로 불러 remark plugin 자리에서 구문 트리를
  읽는다. `react-markdown`은 parser를 따로 내보내지 않고, `unified`·`remark-parse`는 `apps/front`에서 직접
  import할 수 없다(pnpm, 직접 의존성 아님). 패키지를 올릴 때 이 호출이 깨지면 이미지 사례가 모두 실패한다.

### 작성 스킬 평가 재실행 (finding 4, 5)

`visual-evidence.md` 문장을 고친 뒤의 스킬을 최종 스킬로 삼아 평가 3번을 기준 스킬과 최종 스킬로 두 번씩 다시
돌렸다. 고친 문장이 평가 5번을 8/8로 만든 문장이라 5번도 최종 스킬로 한 번 돌렸다. 하위 에이전트 실행은 실행자
5회와 채점자 1회, 모두 6회다(이 작업의 상한 6회).

- 격리: 앞과 같은 방법이다. 세션 임시 공간에 구성마다 스킬 사본과 rule 사본, 실행마다 fixture와 요청문만 든 작업
  폴더를 두었다. 기준 구성의 사본은 `fb1eaf9`의 스킬·rule과 `diff`로 같음을 확인했고, 최종 구성의 사본은 이
  커밋의 스킬·rule과 같음을 실행 뒤 `diff -r`로 확인했다.
- 채점: 채점자 하나가 다섯 산출물을 `cfg-x`·`cfg-y`라는 이름만 알고 채점했다. 애매한 기대 항목은 채점 전에 읽는
  법을 하나로 정해 같은 평가의 모든 산출물에 똑같이 적용하게 했다.

| 평가 | 구성 | 1회 | 2회 | 평균 |
| --- | --- | ---: | ---: | ---: |
| 3 | 기준 스킬(`fb1eaf9`) | 3/7 | 4/7 | 3.5 |
| 3 | 최종 스킬 | 4/7 | 5/7 | 4.5 |
| 5 | 최종 스킬 | 8/8 | — | — |

실패한 기대 항목: 기준 1회 3·4·5·7, 기준 2회 3·4·5, 최종 1회 4·5·7, 최종 2회 4·7.

읽는 법과 판단:

- 이번 재실행에서 최종 스킬은 두 번 모두 기준 스킬의 같은 회차보다 하나씩 많이 충족했고, 평균은 4.5 대 3.5다.
  3번이 줄었다는 근거는 이번에도 없다.
- 그래도 "감소 0"을 증명했다고 적지 않는다. 표본이 구성마다 두 개이고 범위가 4에서 만난다(기준 3~4, 최종 4~5).
  채점자는 일곱 항목 가운데 넷(3·4·5·7)을 경계 판단으로 표시했고, 그 넷을 느슨하게 읽으면 네 산출물이 모두
  통과한다고 적었다. 점수 차이는 읽는 법에 달려 있다.
- 두 구성을 두 번 모두 가른 항목은 3번(미검증 범위) 하나다. 기준 스킬의 두 산출물은 동시 처리(병렬 경로)를
  `absent`로 적었고 최종 스킬의 두 산출물은 `unknown`과 필요한 근거로 적었다. 기대 항목은 동시 처리를 미검증
  범위로 두라고 한다. finding 4가 고친 방향과 같지만, 고친 문장 때문이라고 단정할 표본은 아니다.
- 앞 실행("기존 평가 1~8번" 표)의 3번 수치(기준 6·4, 고친 스킬 4·5)와는 채점자가 달라 더하거나 견주지 않는다. 이번
  채점자는 4번 항목을 네 산출물 모두 실패로 읽었다.
- 5번: 고친 문장으로도 8/8이다(스윔레인 기각 이유에 네 경로가 각자 이름으로 나온다). 한 번 실행이다.
- 다시 돌리지 않은 것: 최종 스킬로 1·2·4·6·7·8번과 9~12번. 고친 문장은 inventory 규칙이라 1~6번에 쓰이고,
  9~12번이 읽는 회고형 계약은 건드리지 않았다. 9~12번의 32/32는 문장을 고치기 전 스킬(`run-c`)의 결과다.

T027 검사 대조(갱신): "1~8번 충족 수 감소 0"은 3번에서 감소가 관측되지 않았으나 증명하지 못한 채로 남긴다.

### 다시 돌린 검사 (T042)

| 명령 | 결과 |
| --- | --- |
| `pnpm --dir apps/front exec tsc --noEmit` | 종료 코드 0, 오류 0건 |
| `pnpm --dir apps/front exec vitest run` | 11 파일 624 테스트 통과(앞 596 + 새 28) |
| `pnpm --dir apps/front exec eslint <이번에 바꾼 TS/TSX 6개>` | 출력 없음(0건) |
| `pnpm --dir apps/front exec prettier --check <같은 6개>` | `All matched files use Prettier code style!` |
| `./harness comment-check` | `comment-check: 0개 위반` |
| `pnpm --dir apps/front run build` | 성공, 정적 페이지 38개(앞과 같음) |
| `pnpm --dir apps/front exec playwright test --config=playwright.feature-016.prod.config.ts --reporter=line` | **126 passed (2.7m)**, 실패 0건(새 spec 5건과 기존 아홉 spec 121건) |
| `./harness gates --level fast --app front` | `HARNESS_GATES: level=fast status=GREEN passed=2 failed=0 failing=- skipped=front:typecheck weakening=0` (lint pass, unit pass) |

- gates는 `front:typecheck`를 건너뛴다(앱에 `typecheck` 스크립트가 없다). 타입 검사는 위 `tsc --noEmit`으로 따로
  돌렸다.
- E2E는 변이를 되돌리고 다시 build한 결과를 12116 포트에 직접 띄워 전체를 돌렸다. 실행 뒤 서버를 끝내고 임시
  설정 파일을 지웠으며 12116 listener가 없고 `git status --short apps/front` 출력이 없다.
- gates는 이 문서를 커밋한 뒤 마지막으로 한 번 더 실행한다. 위 줄은 코드 커밋(`48f8a8b`) 뒤의 실행 결과다.
- 변경 범위: 이번에 바꾼 경로는 `apps/front/src/data/portfolio/{insight-retrospective,insight-catalog,retrospective-body-images}.ts`,
  `retrospective-quality.test.ts`, 컴포넌트 두 개, `visual-evidence.md`, `specs/016-retrospective-insights/{data-model,plan,tasks,verification}.md`다.
  기존 E2E 파일, `MarkdownViewer`, 보존 파일은 고치지 않았다. 하네스 drift는 stage하지 않았다. T034의 "Change Map에
  이름이 없는 경로"에서 `.gitignore`의 `.superpowers/` 줄(`b73e5ae`에 실림)이 빠져 있었고 이번에 Change Map에 넣었다.

## 두 번째 리뷰 수정 (확인 리뷰 REJECT 뒤, T043~T045)

확인 리뷰가 `b8b0968`을 REJECT했다(표준·명세 두 축 모두). 조치가 필요한 finding 두 건을 고쳤고 나머지 low 네
건은 확인 기록이라 조치가 없다. 고치는 방법은 사용자가 승인한 1번 안(치환을 함수 하나로 두고 화면과 검사가
함께 부른다)이다. 이 절의 수치가 "리뷰 수정" 절의 같은 항목보다 나중 것이다.

| # | 심각도 | finding | 조치 | 커밋 |
| --- | --- | --- | --- | --- |
| 1 | high | `![figure][ref**a**]`와 정의 `[ref **a** ]: …`가 공개 확인 기록 없이 검사를 통과하는데 화면은 그림을 그린다 | 굵은 글씨 치환을 `toRenderedMarkdownSource`로 옮겨 `MarkdownViewer`와 `scanBodyImages`가 함께 부른다. 실패 테스트 먼저 | `45f990f` |
| 2 | medium | 쓴 날이 `2031-08-01` 같은 문자열이면 검사를 통과하고 DTO로 바꿀 때 `seed.date.toISOString is not a function`이 난다 | 쓴 날을 유효한 시각을 가진 `Date` 인스턴스로만 받는다. 실패 테스트 먼저 | `45f990f` |

### RED 기록

데이터 테스트에 4건을 더했다. 구현 전 `pnpm --dir apps/front exec vitest run src/data/portfolio/retrospective-quality.test.ts`
→ `Tests 4 failed | 135 passed (139)`, 구현 뒤 같은 명령 → `Tests 139 passed (139)`. 넷 모두 단언에서 실패했다.

review-input이 읽는 형식(`45f990f` 커밋 본문에도 같은 블록이 있다):

```text
RED: apps/front/src/data/portfolio/retrospective-quality.test.ts
  확인 리뷰 수정 T043·T044 (구현 전, 2026-12-09): 4 failed | 135 passed (139)
  invalid-written-date 날짜로 읽히는 문자열('2031-08-01'), ISO 문자열: expected [] to deeply equal [ Array(1) ]
  굵은 글씨 띄어쓰기 뒤에 정의와 맞는 참조형(`![figure][ref**a**]`): 화면은 img 1개를 그리는데 검사가 [] 를 돌려줌
  굵은 글씨가 든 대체 텍스트: 화면에 나오는 값으로 적은 기록에 image-alt-mismatch 를 냄(expected [ Array(1) ] to deeply equal [])
```

### 고친 것과 달라진 동작

- `apps/front/src/lib/markdown-source.ts`(새 파일)의 `toRenderedMarkdownSource`가 `MarkdownViewer`에 있던 치환을
  그대로 갖는다(같은 정규식, 같은 빈 값 처리). `MarkdownViewer`는 그 식을 함수 호출로 바꾼 한 줄과 import만
  달라졌고, 기존 테스트는 고치지 않고 모두 통과한다. `scanBodyImages`는 같은 함수를 거친 본문을 parser에 넘긴다.
- 리뷰의 사례는 화면에 그려지는 이미지 수와 검사를 견주는 표에 열여덟 번째 사례로 넣었다. 화면은 `<img>` 하나를
  그리고 검사는 `image-missing-disclosure`를 낸다.
- 대체 텍스트도 화면에 나오는 값으로 맞춘다. `![합성 **앱** 화면](…)`은 화면에 `합성  앱  화면`(띄어쓰기 두 칸)으로
  나오므로 기록의 `alt`도 그 값이어야 하고, 한 칸으로 적은 기록은 `image-alt-mismatch`다. 대체 텍스트에 굵은
  글씨 표시를 쓰지 않으면 달라지는 것이 없다.
- 쓴 날은 `Date` 인스턴스이고 시각이 유효할 때만 받는다. 날짜로 읽히는 문자열(`2031-08-01`,
  `2031-08-01T00:00:00.000Z`)도 `invalid-written-date`다. seed 타입(`SeedRetrospective.date: Date`)과 DTO 변환
  (`retrospectiveSeedToDto`의 `toISOString`)이 받는 것과 같아졌다.
- data-model.md 오류 코드 표와 본문 이미지 문단, plan.md Change Map(`lib/markdown-source.ts`, `MarkdownViewer.tsx`
  행), tasks.md Phase 11을 함께 고쳤다. 작성 스킬 평가는 다시 돌리지 않았다(이번 수정은 스킬과 rule을 건드리지 않는다).
- 남는 한계: `scanBodyImages`와 `MarkdownViewer`는 같은 본문과 같은 remark plugin(`remark-gfm`)을 쓰지만 호출은
  따로다. `MarkdownViewer`에 remark plugin이나 본문 치환을 더하면 `scanBodyImages`에도 더해야 하고, 화면과 검사를
  견주는 18 사례가 그 차이를 잡는 범위다. E2E는 이번에 다시 돌리지 않았다(지시 범위 밖, 화면 표시 변화 없음).

### 다시 돌린 검사 (T045)

| 명령 | 결과 |
| --- | --- |
| `pnpm --dir apps/front exec vitest run` | 11 파일 628 테스트 통과(앞 624 + 새 4) |
| `pnpm --dir apps/front exec tsc --noEmit` | 종료 코드 0, 오류 0건 |
| `pnpm --dir apps/front exec eslint <이번에 바꾼 TS/TSX 5개>` | 출력 없음(0건) |
| `pnpm --dir apps/front exec prettier --check <같은 5개>` | `All matched files use Prettier code style!` |
| `./harness comment-check` | `comment-check: 0개 위반` |
| `pnpm --dir apps/front run build` | 성공, 정적 페이지 38개(앞과 같음) |
| `./harness gates --level fast --app front` | `HARNESS_GATES: level=fast status=GREEN passed=2 failed=0 failing=- skipped=front:typecheck weakening=0` (lint pass, unit pass) |

- gates는 `front:typecheck`를 건너뛴다(앱에 `typecheck` 스크립트가 없다). 타입 검사는 위 `tsc --noEmit`으로 따로 돌렸다.
- 위 gates 줄은 코드 커밋(`45f990f`) 뒤의 실행 결과다. 이 문서를 커밋한 뒤 마지막으로 한 번 더 실행한다.
- 변경 범위: `apps/front/src/lib/markdown-source.ts`(새 파일), `apps/front/src/components/ui/MarkdownViewer.tsx`,
  `apps/front/src/data/portfolio/{retrospective-body-images,insight-retrospective}.ts`, `retrospective-quality.test.ts`,
  `specs/016-retrospective-insights/{data-model,plan,tasks,verification}.md`. 하네스 drift는 stage하지 않았다.

## 커밋

push와 PR은 하지 않았다. 모두 경로를 지정한 커밋이다.

| 커밋 | 내용 |
| --- | --- |
| `67bdae6` | 회고형 유형, 빈 연재·회고 seed, 고정 데이터, 유형 계약 테스트, 빈 상태 E2E 가드 (T001~T006) |
| `6a124e0` | catalog factory, 회고 집합 검사(연결·연재·시기) (T007~T009) |
| `e717dc6` | 인사이트 목록의 연재 카드와 연표 (T010~T013) |
| `bbe41b8` | 작업물 상세의 "이 프로젝트의 회고" (T014~T016) |
| `879471d` | 회고 머리 정보, 연재 안 이전·다음, 보관함·태그 표시 (T017~T020) |
| `f86e098` | 이미지 공개 확인 검사 (T029, T030) |
| `18fc789` | rule·스킬·평가·spec 007 안내 한 줄 (T021~T028) |
| `64ccb97` | 검증 기록, 작업 목록 체크, ROADMAP 한 줄 (T031~T035) |
| `f83fd52` | 리뷰 finding 1·3: 본문 이미지를 화면과 같은 parser로 읽고 `invalid-written-date`를 더한다 (T036, T037) |
| `d8c9275` | 리뷰 finding 6: `createInsightCatalog`를 나눈다 (T038) |
| `cce719a` | 리뷰 finding 7: zinc class를 토큰으로 (T039) |
| `48f8a8b` | 리뷰 finding 4: `visual-evidence.md` 병렬 경로 문장 (T040) |
| 이 문서를 담은 마지막 커밋 | 리뷰 finding 2·5·8: RED 기록, 평가 재실행, Change Map, 다시 돌린 검사 (T040~T042) |
