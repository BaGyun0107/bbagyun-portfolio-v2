# Implementation Plan: 회고형 인사이트와 연재 화면

**Branch**: `feat/016-retrospective-insights` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/016-retrospective-insights/spec.md` (2026-12-09 운영자 승인)

## Summary

세 번째 인사이트 유형 `retrospective`(회고형)와 연재 레코드를 정적 데이터 계층에 더하고, 인사이트 목록의 연재 카드(B)와 작업물 상세의 "이 프로젝트의 회고" 연표(C), 회고 상세의 머리 정보와 연재 안 이전·다음 이동을 만든다. 작성 기준(always-on rule, 작성 스킬, 계약 문서, 대표 평가)을 세 유형으로 고치고 회고형 계약을 더한다.

이 feature는 실제 회고 본문과 작업물을 싣지 않는다(FR-035). 공개 데이터의 회고·연재 배열은 비어 있고, 새 화면과 데이터 규칙은 공개 번들에 들어가지 않는 시험 고정 데이터로 검증한다. 브라우저 검증은 "회고형이 없을 때 기존 화면이 그대로다"까지이며, 글이 채워진 화면의 브라우저 검증은 spec 017의 완료 조건으로 넘긴다.

## Technical Context

**Language/Version**: 저장소 기본값(TypeScript 5, React 19.2, Next.js 16 App Router). 변경 없음.

**Primary Dependencies**: 신규 런타임·개발 의존성 없음. 기존 `react-markdown` 이미지 표시, shadcn/ui `Badge`·`Card`, 네이티브 `<details>`를 쓴다.

**Storage**: 정적 TypeScript 데이터 모듈. 회고·연재는 기존 `REAL_INSIGHTS`와 분리한 새 배열에 둔다([data-model.md](./data-model.md)).

**Testing**: Vitest(데이터 계약·선택자·컴포넌트·페이지 조합, 시험 고정 데이터), 작성 스킬 대표 평가(기준 결과/절차 적용 결과 쌍), Playwright(빈 상태 불변 `@critical` 흐름 1개와 기존 스위트 회귀). 범위는 [quickstart.md](./quickstart.md).

**Constraints**:

- Size: Large — 공개 데이터 계약, 공개 화면 5곳, always-on rule·스킬·평가, 후속 feature(017·018) 인계가 서로 다른 소유 경계다.
- 공개 저장소 경계: 명세·시험 고정 데이터·평가 fixture에 팀원 이름, 협약 진행 상태, 운영 수치, 심사 내부 내용, 외부 문서 주소를 적지 않는다. 고정 데이터는 합성 이름만 쓴다.
- 기존 인사이트 17편·별칭 1개·작업물 8개의 본문·경로·유형·연결과 기존 테스트 파일은 수정하지 않는다(FR-030, SC-003).
- `.harness/skills/**`, `.claude/rules/*.md`는 upstream 소유라 고치지 않는다. rule·스킬 변경은 `.harness/rules-local/`, `.harness/skills-local/`에서만 하고 `./harness skills-link`로 미러를 갱신한다.
- 저장소 전역 lint baseline과 부트스트랩이 남긴 하네스 drift는 범위 밖이다. 변경 파일만 검사하고 drift는 stage하지 않는다.
- Subagent decision: 범위=프런트엔드 스트림(데이터·화면·E2E)과 작성 기준 스트림(rule·스킬·평가)은 파일이 겹치지 않아 독립 실행 가능. 권한=코디네이터가 위임 여부를 정한다. 조치=위임하면 스트림 단위로 나누고 아니면 인라인으로 순서대로 한다. 맥락 경계=각 스트림은 이 디렉터리의 plan·data-model·contracts만 읽고 서로의 파일을 고치지 않는다.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Verdict | Evidence |
| --- | --- | --- |
| I. Evidence-First Portfolio Truth | pass | 회고형의 생각·감정은 인터뷰 답만, 사실은 연결 작업물·기록 대조를 계약과 평가로 강제한다. 이 feature는 공개 문안을 싣지 않는다 |
| II. Interview-Driven Progressive Completion | pass | 실제 작업물·회고·연재 한 줄 소개는 017·018에서 작업물 단위 인터뷰 뒤 싣는다. 기존 콘텐츠는 보존한다 |
| III. Shared Information Architecture, Optional Evidence | pass | 회고가 없으면 연재 카드·연표·"예정" 문구를 그리지 않는다. 회고 metadata는 기존 editorial 계약을 바꾸지 않는 별도 필드다 |
| IV. Accessible and Responsive Reading | pass | 새 요소는 네이티브 링크·`<details>`만 쓰고 "회고"·"n/N편"을 글자로 표시한다. 모든 이미지에 대체 텍스트를 강제한다 |
| V. Test-First, Verifiable Delivery | pass | 스토리마다 실패 테스트를 먼저 쓰고 실패 이유를 기록한 뒤 구현한다. 스킬은 기준 결과를 먼저 수집한다 |

설계 뒤 재확인: 위반 없음. 예외도 없다.

## Project Structure

### Documentation (this feature)

```text
specs/016-retrospective-insights/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── retrospective-rendering-contract.md
│   └── retrospective-authoring-contract.md
├── analysis.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/front/src/data/portfolio/
├── types/insight.dto.ts            # 유형·회고 metadata·연재 타입
├── insight-editorial-labels.ts     # 회고형 label, "회고" 표시
├── retrospectives.ts               # 신규: 연재·회고 seed (016에서는 빈 배열)
├── insight-retrospective.ts        # 신규: 회고 집합 검사, 시기 표시
├── insight-catalog.ts              # 신규: 조회 함수를 만드는 순수 factory
├── index.ts                        # catalog 연결, 공개 조회 함수
├── __fixtures__/retrospective-fixtures.ts   # 신규: 시험 고정 데이터
└── retrospective-quality.test.ts   # 신규
apps/front/src/components/insights/
├── InsightSeriesCard.tsx, RetrospectiveTimeline.tsx          # 신규
├── RetrospectiveHeader.tsx, SeriesEpisodeNavigation.tsx      # 신규
├── retrospective-rendering.test.tsx                          # 신규
└── retrospective-page-composition.test.tsx                   # 신규
apps/front/src/components/projects/ProjectRetrospectives.tsx  # 신규
apps/front/src/app/(public)/insights/{page,[slug]/page,archive/page,tags/page}.tsx
apps/front/src/app/(public)/projects/[slug]/page.tsx
apps/front/e2e/retrospective-empty-state.spec.ts              # 신규
.harness/rules-local/portfolio-editorial-standard.md
.harness/skills-local/portfolio-content-authoring/
├── SKILL.md
├── references/{insight-contract,visual-evidence,evidence-and-linking,project-detail-contract}.md
├── references/retrospective-contract.md                      # 신규
└── evals/{evals.json,fixtures/08..11-*.json}
```

**Structure Decision**: 프런트엔드는 `apps/front`의 정적 데이터 계층과 공개 화면만, 작성 기준은 프로젝트 소유 `.harness/rules-local`·`.harness/skills-local`만 바꾼다. `apps/back`과 홈 화면(`(public)/page.tsx`)은 고치지 않는다.

## Change Map (file → change)

| File | Change |
| --- | --- |
| `types/insight.dto.ts` | `InsightType`에 `retrospective` 추가. 회고 metadata·이미지 공개 확인 기록·연재 타입 추가. `InsightDto.retrospective`(선택), 보관함 항목의 회고 표시 필드 추가. 기존 `InsightEditorialMetadata` 두 갈래는 그대로 둔다(research R1) |
| `insight-editorial-labels.ts` | `retrospective: '회고형'` label과 화면 표시용 `'회고'` 상수(research R9) |
| `retrospectives.ts` | `SeedInsightSeries`, `SeedRetrospective`와 빈 `REAL_INSIGHT_SERIES`, `REAL_RETROSPECTIVES`. 실제 연재 레코드와 글은 017에서 넣는다(research R4) |
| `insight-retrospective.ts` | `validateRetrospectiveSet`(연결·연재·편 번호·시기·쓴 날·이미지 공개 확인), `formatRetrospectivePeriod` |
| `retrospective-body-images.ts` | `scanBodyImages`: 본문을 화면과 같은 parser로 읽어 인라인 이미지의 대체 텍스트·`src`, 참조형 이미지, HTML `<img>`를 찾는다(리뷰 수정 때 더함) |
| `lib/markdown-source.ts`, `MarkdownViewer.tsx` | `toRenderedMarkdownSource`: `MarkdownViewer`가 parser에 넘기기 전에 하던 굵은 글씨 띄어쓰기 치환을 옮긴 함수. `MarkdownViewer`와 `scanBodyImages`가 함께 불러 검사가 화면과 같은 본문을 읽는다. `MarkdownViewer`는 그 한 줄만 바뀌고 표시는 그대로다(두 번째 리뷰 수정 때 더함, 사용자 승인) |
| `insight-catalog.ts` | `createInsightCatalog`: 기술 글 목록, slug 조회, 보관함, 태그, 이전·다음, 연재 개요, 작업물별 회고, 편 위치를 한곳에서 만든다. 실제 데이터와 고정 데이터가 같은 코드를 쓴다(research R3) |
| `index.ts` | 기존 조회 함수를 catalog에 연결한다. `getAllInsights()`는 계속 기술 글 17편만 돌려준다(홈·목록·작업물 사이드바·기존 이전·다음이 회고형을 자동으로 건너뛴다, research R2). 새 함수 `getInsightSeriesOverviews`, `getFeatureRetrospectives`, `getRetrospectiveContext` 추가 |
| `InsightSeriesCard.tsx`, `RetrospectiveTimeline.tsx` | 연재 제목·한 줄 소개·공개 편 수·처음부터 읽기와 `<details>` 연표(편 번호·제목·시기·연결 작업물) |
| `ProjectRetrospectives.tsx` | "이 프로젝트의 회고" 영역. 연결된 편이 없으면 아무것도 그리지 않는다 |
| `RetrospectiveHeader.tsx`, `SeriesEpisodeNavigation.tsx` | "회고 · n/N편 · 회고 대상 시기 · 쓴 날", 연재 이름, 작업물 링크. 없는 방향은 요소 자체를 생략하는 이전 편·다음 편 |
| `insights/page.tsx` | 기술 글 목록 위에 연재 카드를 연재마다 하나씩. 연재가 없으면 감싸는 요소도 없다 |
| `insights/[slug]/page.tsx` | 회고형이면 머리 정보와 연재 이동으로 바꾼다. 기존 두 유형과 유형 없는 글의 표시는 그대로다 |
| `insights/archive/page.tsx`, `insights/tags/page.tsx` | 회고형 항목에 "회고" 표시 |
| `projects/[slug]/page.tsx` | 본문 열 끝에 `ProjectRetrospectives`. 사이드바와 본문 "관련 인사이트"는 `getAllInsights()` 그대로라 회고형이 빠진다 |
| `e2e/retrospective-empty-state.spec.ts` | 회고형이 없는 공개 화면의 불변 검사(`@critical` 1개)와 네 너비 가로 넘침 |
| `portfolio-editorial-standard.md` | 두 유형 문장을 세 유형으로, 회고형 불변 조건(인터뷰 답에서만 감정, 작업물 하나와 연재 하나, 이미지 공개 승인)을 짧게 추가 |
| `SKILL.md`와 references 네 개 | 유형 판정을 세 갈래로, 도식 필요성 판정의 적용 범위를 기존 두 유형으로 한정, 연결 규칙·공개 검증 행렬·작성 질문에 회고형 추가 |
| `references/retrospective-contract.md` | 회고형 의미 계약, 감정·사실 근거 규칙, 연재·시기 규칙, 이미지 공개 확인 절차, 작업물과의 역할 구분 |
| `evals/evals.json`, `evals/fixtures/08..11-*.json` | 회고형 대표 평가 4개(감정 추측, 사실 불일치, 연재 번호 오류, 승인 없는 이미지)와 합성 fixture |
| `specs/007-.../contracts/portfolio-insight-contract.md` | 유형 수와 시각 자료 범위가 016 계약으로 바뀌었다는 한 줄 안내만 추가(본문은 기록으로 보존) |
| `.gitignore` | `.superpowers/` 한 줄(brainstorming 시안은 로컬 전용). 코디네이터 결정으로 이 feature에서 함께 싣는다. 같은 파일의 하네스 drift(부트스트랩이 남긴 managed 항목)는 이 feature의 변경이 아니고 stage하지 않는다 |

## Skipped Artifacts

- 없음. research.md(대안 비교 12건), data-model.md(spec의 Key Entities), contracts/(화면 계약과 작성 계약은 작성 스킬과 프런트엔드가 함께 지키는 접점), quickstart.md(새 사용자 흐름의 검증 순서)를 모두 만들었다.

## Complexity Tracking

헌법 위반이 없어 비워 둔다.
