# Verification: 회고형 인사이트와 연재 화면

**Feature**: `016-retrospective-insights`
**Date**: 2026-12-09
**Size**: Large

## 실행 기준선 (T001)

- 작업 브랜치: `feat/016-retrospective-insights`, 시작 HEAD `0bf4ba3`. worktree는 이 feature 전용이다.
- 구현 승인: 2026-12-09 운영자 승인(코디네이터 전달). 문안 승인이 아니며 이 feature는 공개 문안을 싣지 않는다.
- Subagent decision: 범위=프런트엔드 스트림과 작성 기준 스트림을 한 세션이 순서대로 한다. 권한=코디네이터가
  "직접 수행, 보조 작업자 없음"으로 정했다. 조치=구현은 모두 인라인으로 한다. 예외는 T022·T027의 대표 평가
  실행뿐이다. 평가는 스킬을 읽지 않은 새 맥락이 있어야 기준 결과가 성립하므로 평가 실행자만 격리된 하위
  에이전트로 띄운다. 맥락 경계=평가 실행자는 임시 작업 공간의 스킬 사본과 fixture만 읽고 저장소를 고치지 않는다.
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
