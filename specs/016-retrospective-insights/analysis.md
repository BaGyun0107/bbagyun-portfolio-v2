# Specification Analysis: 회고형 인사이트와 연재 화면

**Date**: 2026-12-09 | 대상: spec.md, plan.md, tasks.md, data-model.md, contracts/, quickstart.md, 헌법 1.0.0

발견은 plan 묶음과 tasks 안에서만 고쳤다. spec.md는 고치지 않았다.

| ID | 분류 | 심각도 | 위치 | 요약 | 처리 |
| --- | --- | --- | --- | --- | --- |
| C1 | Coverage | HIGH | tasks T008, data-model §1.4·§2 | `SeedRetrospective.slug`·`.date`와 금지 필드 오류 코드를 구현 작업이 인용하지 않았다 | 고침: T008에 인용 추가 |
| C2 | Coverage | MEDIUM | quickstart §6, tasks T032 | research R11은 기존 E2E 전체 회귀를 요구하는데 열 개 spec 중 두 개만 실행했다 | 고침: `apps/front/e2e` 전체 실행 |
| C3 | Coverage | MEDIUM | quickstart 사전 조건, tasks T002 | 이 worktree에 `apps/front/node_modules`가 없는데 설치 단계가 없었다 | 고침: lockfile 고정 설치 추가 |
| C4 | Coverage | MEDIUM | spec FR-024, tasks T010·T014·T017 | 새 카드·연표의 가로 넘침을 016에서 확인할 방법이 없었다 | 고침: 긴 제목 고정 데이터와 줄바꿈 구조 단언. 브라우저 확인은 017 인계(T035) |
| U1 | Underspecification | LOW | tasks T013 | 검사 문장이 관찰 가능한 기대값이 아니었다 | 고침: 실제 데이터 렌더링에 카드 문구 0건 |
| I1 | Inconsistency | LOW | research R2 | `getAllInsights()` 호출부 수를 다섯 곳으로 잘못 적었다(실제 세 곳) | 고침 |
| A1 | Ambiguity | MEDIUM | spec A1, FR-021, FR-022 | 유형의 화면 이름은 `회고형`인데 머리·보관함·태그 표시는 `회고`다 | 모순 아님으로 읽음: 이름과 짧은 표시를 상수 둘로 나눔(research R9, Q2) |
| A2 | Ambiguity | MEDIUM | spec FR-034, SC-006, FR-035 | FR-034·SC-006은 회고 상세와 양방향 이동의 브라우저 증거를 말하지만 016에는 공개 회고가 없다 | 더 구체적인 FR-035를 따름: 016은 빈 상태와 기존 화면, 채워진 화면은 017(research R11, Q1) |
| S1 | Style | LOW | spec.md | 359줄로 문서 예산(150줄)을 넘고, 승인됐지만 머리의 Status가 `Draft`다 | 보고만 함(spec은 이번 작업의 수정 범위 밖) |

**Coverage**: 기능 요구 37개와 성공 기준 7개가 모두 작업에 연결된다(tasks.md "Requirement Coverage"). FR-024, FR-034, SC-006은 FR-035에 따라 016에서 일부만 검증하고 나머지를 017로 넘긴다. 요구에 연결되지 않은 작업은 없다(T001, T002, T031, T034는 검증·경계 작업).

**Constrained-Field Coverage**: data-model.md의 `InsightType`, `InsightSeries.id`·`.title`·`.summary`, `InsightRetrospectiveMetadata.seriesId`·`.episode`·`.period`·`.images`, `InsightImageDisclosure.src`·`.alt`·`.sourceKind`·`.ownerApproved`, `SeedRetrospective.slug`·`.featureSlug`·`.date`, `InsightDto.retrospective`, `InsightArchiveDto.isRetrospective`가 T006(타입), T008(연결·연재·시기), T018(보관함), T030(이미지)에서 인용된다. 인용이 없는 필드와 서로 어긋나는 제약은 없다.

**Constitution Alignment**: 위반 없음. 헌법 작업 흐름 4번에 따라 구현 전에 사용자가 tasks.md를 검토한다.

**Metrics**: 요구 44개(FR 37, SC 7), 작업 35개(예산 40), plan 125줄(예산 150), 연결률 100%, 모호함 2건(둘 다 계획 기본값으로 진행, 열린 질문으로 보고), 중복 0건, CRITICAL 0건.

**Next Actions**: CRITICAL이 없어 구현으로 넘어갈 수 있다. 구현 전에 research.md "열린 질문" Q1~Q4의 기본값을 운영자가 바꾸고 싶은지만 확인하면 된다. 바꾸지 않으면 그대로 진행한다.
