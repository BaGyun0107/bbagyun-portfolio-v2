# Verification — pickEat 작업물과 회고

2026-12-18. 반영 기준 `ee8c459` (PR #11 병합). 017과 018은 동일한 연재와 배포 빌드에서 검증했다.

## Evidence

- 승인된 회고 11편 본문과 적용한 본문이 원문 대조에서 모두 일치했다. 작업물의 기존 구조화 상세 섹션에 대응시키고 내부 편집 메모를 제외했다.
- 시기와 생각의 근거는 운영자가 승인한 인터뷰 및 본문이다. 날짜는 편별 승인본 작성일이고 대상 시기와 구분된다. 수치나 기술의 표현은 승인된 당시 범위로 한정했다.
- 공개 이미지 없음. pickEat 실행 화면은 보유하지 않고 다시장 체험판 캡처는 표현에 관한 후속 의견에 따라 제외했다. 이미지 중복·대체 텍스트는 해당 사항이 없다.
- 작업물은 구현·역할·결과를, 회고는 그 시점에 내린 판단 또는 이후의 변화를 다루는지 대조했다. 새 도식·이미지 및 비공개 출처는 공개 파일에 없다.

## Verification table

Head: 8d694334afef793360509317fda5bc0f014cc2d9

| ID | Scenario | Layer | Result | Evidence |
| --- | --- | --- | --- | --- |
| V01 | 콘텐츠 2개, 연재 11편, 기술 글 17편 및 기존 별칭 | 단위·통합 | pass | `pnpm --dir apps/front test` 628/628, 구조화 상세 및 회고 seed 검사 |
| V02 | 2개 작업물 목록에서 각 상세로 이동하고 11편 전체 왕복 | Playwright | pass | 프로덕션 빌드 `venture-retrospectives.spec.ts`, 1~5편은 pickEat, 6~11편은 다시장, 전 편 키보드 활성화 |
| V03 | 인사이트 연재 카드에서 첫 편과 연표의 마지막 편 열기, 5↔6편 이동 | Playwright | pass | 처음부터 읽기 및 5↔6편 키보드 활성화. E2E에서 양 끝의 없는 방향을 확인하고 Playwright MCP에서 1→2편, 11→10편의 링크를 눌러 목적지를 확인 |
| V04 | 목록·양쪽 작업물·11편 상세의 반응형과 기술 글 목록 회귀 | Playwright | pass | 320·768·1024·1440px에서 전체 15경로의 폭 검증, 홈과 기존 기술 글 순서 및 보관함 확인 |
| V05 | 두 변경 테스트 파일 반복 | Playwright | pass | `--repeat-each 3` 실행 결과 30/30 |
| V06 | 빌드, 타입, 린트 | 빌드·정적 | pass | Next.js 프로덕션 빌드, `tsc --noEmit`, 프런트엔드 전체 ESLint 통과 |
| V07 | 공개 다시장 화면 수동 확인 | Playwright MCP | pass | 390px, HTTP 200, 회고 링크 6개, 프로젝트 데모 이미지 0개 및 문서 가로 넘침 0px |

전체 회귀 검사도 동일한 프로덕션 빌드와 최종 테스트에서 131/131 통과(2분 36초)했다. 앞선 실행에서는 브랜치 전환으로 병렬 테스트의 파일 읽기가 중단되어, 브랜치 고정 후 전체를 다시 실행했다.

## Failing-first evidence

`REVERT_CHECK: status=FAIL_AS_EXPECTED tests=6` — `review-input.mjs --base ee8c459 --head 8d69433 --with-revert`

RED: apps/front/src/data/portfolio/retrospective-quality.test.ts apps/front/src/data/portfolio/insight-editorial-quality.test.ts apps/front/src/components/insights/retrospective-page-composition.test.tsx
    기준 ee8c459. 첫 공개 연재 단언은 빈 seed로 실패했다(1건, exit 1). 독립 검토의 임시 작업 트리에서도 제품 변경을 되돌리자 관련 테스트 8건이 실패했다. 최종 전체 단위·통합 테스트는 628건을 통과했다.

RED: apps/front/e2e/venture-retrospectives.spec.ts apps/front/e2e/retrospective-public-compatibility.spec.ts
    기준 ee8c459와 앱 차이가 없는 016 프로덕션 서버에서 현재 두 시나리오를 실행했다. 두 건 모두 연재 카드가 존재하지 않는 단언에서 기대대로 실패했다(exit 1). 변경 빌드에서 두 스펙의 반복 테스트는 30건 통과했다.

## Harness and review

`HARNESS_GATES: level=full status=GREEN passed=2 failed=0 failing=- skipped=front:typecheck,front:integration,front:e2e weakening=1`

이 저장소의 런처는 `gates` 하위 명령을 노출하지 않아 저장소에 설치된 `.harness/scripts/checks/gates.mjs`를 직접 실행했다. 루트 `e2e:changed`는 앱 스위트를 호출하지 못했고 증거를 기록하지 않았다. 타입과 브라우저 결과는 실제 앱 명령에서 별도로 확인했다. 테스트 약화 경고는 공개 연재가 비어 있다는 출시 전 단언을 실제 데이터 검증으로 교체한 데서 발생했다. 빈 상태 자체는 합성 데이터로 계속 검사한다.

초기 검토에서 나온 검증 기록, 모든 편의 키보드 왕복과 각 너비 검증, 공개 문안 승인 근거를 보강했다. 최종 공개 콘텐츠 스냅샷 `8d49cbf`는 현재 Codex 세션의 독립 리뷰에서 두 검토 항목 모두 ACCEPT를 받았다. 같은 모델의 별도 리뷰 에이전트가 검토했고, 이후 커밋은 확인 결과만 기록한다.
