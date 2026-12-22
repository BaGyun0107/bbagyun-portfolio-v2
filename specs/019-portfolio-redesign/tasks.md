# Tasks: 포트폴리오 전체 화면 개편

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md)
**Tests**: TDD. 화면 계약 테스트를 먼저 고쳐 실패를 확인한 뒤 구현한다. 경로는 `apps/front/` 기준이다.

## Phase 1: Setup

- [x] T001 연차 계산 변경을 `src/lib/career.ts`, `src/app/(public)/page.tsx`, `src/app/(public)/about/page.tsx`에 확정한다 (FR-018)
- [x] T002 시안 그림 18개를 `src/assets/illustrations/`로 옮긴다 (FR-011)

## Phase 2: Foundational

- [x] T003 [P] `src/data/portfolio/feature-order.test.ts`: `order`는 "필수. 1부터 작업물 수까지 빈틈과 중복 없는 정수"이고 결과 순서가 FR-004와 같음을 시험한다
- [x] T004 [P] `src/lib/format-date.test.ts`: `YYYY.MM`·`YYYY-MM` 변환, 같은 해 생략, `/` 구간 유지, 읽을 수 없는 문자열 유지를 시험한다 (FR-017)
- [x] T005 [P] `src/components/illustrations/illustration.test.tsx`: 모든 작업물에 설계도가 있고 id와 참조에 접두어가 붙는지 시험한다 (FR-011)
- [x] T006 `order`와 정렬을 `src/data/portfolio/`에 구현한다 (FR-004)
- [x] T007 표기 함수를 `src/lib/format-date.ts`에 구현한다 (FR-017)
- [x] T008 `src/components/illustrations/Illustration.tsx`를 구현한다 (FR-011)
- [x] T009 토큰, 서체, 테마를 `src/styles/tokens.css`, `src/app/globals.css`, `src/app/layout.tsx`에 적용한다 (FR-010)
- [x] T010 `e2e/site-shell.spec.ts`: 테마 첫 적용·전환·유지, 메뉴 Esc와 초점, 본문 건너뛰기를 시험한다 (FR-002, FR-003, FR-010)
- [x] T011 머리말, 바닥글, 테마 전환, 문의 띠를 `src/components/layout/`에 구현한다 (FR-002, FR-003)

## Phase 3: US1 작업물 상세 — 기준 화면 (P1) 🎯

- [x] T012 [US1] `src/components/projects/project-detail-rendering.test.tsx`와 `e2e/hanmaum-search-detail.spec.ts`를 새 제목 순서, 목차, 근거 표, 번호 목록, 크게 보기 계약으로 고친다 (FR-005, FR-006, FR-015)
- [x] T013 [US1] 목차, 진행 막대, 다음 작업을 `src/components/reading/`에 구현한다 (FR-005)
- [x] T014 [US1] 첫 화면, 근거 표, 흐름 목록과 크게 보기를 `src/components/projects/`에 구현한다 (FR-005, FR-006, FR-015)
- [x] T015 [US1] `src/app/(public)/projects/[slug]/page.tsx`를 새 틀로 바꾸고 페이지별 메타를 더한다 (FR-019)
- [x] T016 [US1] 법문검색을 일곱 폭·두 테마에서 시안과 대조하고 breaks·contrast 결과를 `specs/019-portfolio-redesign/verification.md`에 적는다 (FR-020, FR-021)
- [x] T017 [US1] **사용자 확인 관문**: 법문검색 화면과 새 문구 표를 보여 주고 답을 기록한다 (SC-007, FR-016). 이 뒤의 작업은 승인 뒤 시작한다

## Phase 4: 나머지 작업물 (US1)

- [x] T018 [US1] 나머지 작업물 9건의 화면과 `e2e/*-detail.spec.ts`를 맞추고 "이 작업의 회고"를 넣는다 (FR-005, FR-006)
- [x] T019 [US1] 작업물 목록 `src/app/(public)/projects/page.tsx`를 옮긴다 (FR-004)

## Phase 5: US3 인사이트 (P2)

- [x] T020 [US3] 탭, `#series`, 스크립트 없음, 회고 이동 테스트를 `e2e/venture-retrospectives.spec.ts`, `e2e/retrospective-public-compatibility.spec.ts`, `src/components/insights/*.test.tsx`에 먼저 쓴다 (FR-007, FR-008)
- [x] T021 [US3] 인사이트 목록과 탭을 `src/components/insights/`에 구현한다 (FR-007)
- [x] T022 [US3] 기술 글 17편의 틀, 본문 제목 id, 도식 보기를 `src/app/(public)/insights/[slug]/page.tsx`에 구현한다 (FR-006)
- [x] T023 [US3] 회고 11편의 틀을 구현한다 (FR-005, FR-007)
- [x] T024 [US3] 아카이브와 태그를 같은 틀로 옮기고 목록에서 연결한다 (FR-008)

## Phase 6: US5 공부, 소개, 문의 (P3)

- [x] T025 [P] [US5] 공부 목록과 상세를 `src/app/(public)/study/`에 옮긴다
- [x] T026 [P] [US5] 소개를 `src/app/(public)/about/page.tsx`에 옮긴다 (FR-018)
- [x] T027 [P] [US5] 문의를 `src/app/(public)/contact/page.tsx`에 옮긴다

## Phase 7: US4 메인 (P2)

- [x] T028 [US4] `e2e/home.spec.ts`: 정적 배치, 핀 조건, `#works`, 모션 감소, 떠났다 돌아오기를 먼저 시험한다 (FR-012, FR-013)
- [x] T029 [US4] 메인의 정적 배치를 `src/components/home/`에 구현한다
- [x] T030 [US4] 핀 장면과 M1·M2·M4·M5를 구현한다 (FR-012, FR-013)

## Phase 8: 마무리

- [x] T031 404, 오류, 로딩 화면을 옮기고 사용자에게 보여 준다 (FR-009)
- [x] T032 쓰지 않게 된 컴포넌트를 지운다. 의존성 제거는 사용처 0건을 확인한 것만 한다
- [x] T033 모든 기존 주소, 일곱 폭, 두 테마, 전체 단위·E2E·빌드를 검사하고 기록한다 (FR-001, FR-020, FR-022)
- [ ] T034 최종 스냅샷의 독립 리뷰를 받고 지적을 해결한다
- [ ] T035 ROADMAP을 갱신하고 `main`으로 PR 하나를 올린다. 병합하지 않는다 (D3)

## Dependencies

Phase 1 → 2 → 3 → **T017 승인** → 4·5·6(서로 독립) → 7 → 8. T003~T005와 T025~T027은 함께 진행할 수 있다.
