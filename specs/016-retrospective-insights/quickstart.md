# Quickstart: 회고형 인사이트와 연재 화면 검증

**Date**: 2026-12-09

계약은 [data-model.md](./data-model.md)와 [contracts/](./contracts/)를 따른다. 실행 결과는 구현 단계에서
`specs/016-retrospective-insights/verification.md`에 명령·관찰 결과·남은 위험으로 나눠 적는다.

## 사전 조건

- 저장소 루트에서 `pnpm --dir apps/front`로 실행한다. 루트에 의존성을 설치하지 않는다.
- 이 worktree에는 `apps/front/node_modules`가 없다(2026-12-09 확인). 먼저
  `pnpm --dir apps/front install --frozen-lockfile`을 실행하고, E2E 전에 Playwright 브라우저가 없으면
  `pnpm --dir apps/front exec playwright install chromium`을 실행한다. lockfile은 바뀌면 안 된다.
- 부트스트랩이 남긴 하네스 drift(`AGENTS.md`, `CLAUDE.md`, `harness`, `.harness/**`, `.gitignore`)는 stage하거나
  포맷하지 않는다. 커밋은 이 feature가 바꾼 경로만 지정한다.
- 저장소 전역 lint baseline은 정리하지 않는다. 실제로 바꾼 파일만 lint한다.
- 사용자가 띄운 1104 개발 서버가 있으면 종료·재시작하지 않는다. E2E는 직접 띄운 별도 포트만 쓴다.
- 시험 고정 데이터와 평가 fixture에는 합성 내용만 쓴다(spec "공개 저장소 경계").

## 1. 기준선

```bash
pnpm --dir apps/front exec tsc --noEmit
pnpm --dir apps/front exec vitest run
```

작업물 8개, 공부 기록 1개, 인사이트 17편, 별칭 1개와 위 두 명령의 결과를 기록한다. 이번 변경과 무관한
기존 실패가 있으면 분리해 적는다.

## 2. RED: 실패 테스트 먼저

```bash
pnpm --dir apps/front exec vitest run \
  src/data/portfolio/retrospective-quality.test.ts \
  src/components/insights/retrospective-rendering.test.tsx \
  src/components/insights/retrospective-page-composition.test.tsx
```

스토리마다 테스트를 먼저 쓰고 이 명령으로 실패를 확인한다. 기대하는 실패 이유는 "회고 검사 함수·catalog·
컴포넌트가 아직 없다"와 "화면에 연재 카드·연표·머리 정보가 없다"다. import 오류로 파일 전체가 무너지지
않도록 기존 테스트처럼 모듈 존재를 먼저 확인하고 단언으로 실패시킨다. 다른 이유의 실패는 구현 전에 가른다.

## 3. GREEN과 보존 확인

```bash
pnpm --dir apps/front exec vitest run \
  src/data/portfolio/retrospective-quality.test.ts \
  src/components/insights/retrospective-rendering.test.tsx \
  src/components/insights/retrospective-page-composition.test.tsx

# 기존 테스트 파일은 고치지 않은 채로 통과해야 한다.
pnpm --dir apps/front exec vitest run \
  src/data/portfolio/insight-editorial-quality.test.ts \
  src/data/portfolio/content-quality.test.ts
git diff --stat -- apps/front/src/data/portfolio/insight-editorial-quality.test.ts \
  apps/front/src/data/portfolio/content-quality.test.ts \
  apps/front/src/data/portfolio/insights.ts apps/front/src/data/portfolio/features.ts \
  apps/front/e2e/portfolio-insight-contract.spec.ts
```

마지막 `git diff --stat`은 출력이 없어야 한다(SC-003).

## 4. 작성 기준과 대표 평가

1. 평가 9~12번과 합성 fixture를 먼저 더하고, 고치기 전 스킬로 돌린 기준 결과를 기록한다.
2. rule, 스킬, references를 고친 뒤 미러와 발견 경로를 확인한다.

```bash
./harness skills-link
./harness context-check
./harness rule-check
./harness doctor
grep -n "retrospective" .claude/rules/local/portfolio-editorial-standard.md \
  .claude/skills/portfolio-content-authoring/SKILL.md \
  .agents/skills/portfolio-content-authoring/SKILL.md
```

3. 고친 스킬로 9~12번을 다시 돌려 [작성 계약 §7](./contracts/retrospective-authoring-contract.md)의 기대를
   채점하고, 1~8번도 다시 돌려 기대 항목이 줄지 않았는지 본다. 기준 결과와 절차 적용 결과를 쌍으로 기록한다.

## 5. 정적 검사와 빌드

```bash
pnpm --dir apps/front exec tsc --noEmit
pnpm --dir apps/front exec vitest run
# git diff --name-only 로 확인한 실제 변경 TS/TSX만 나열한다.
pnpm --dir apps/front exec eslint <변경 파일>
./harness comment-check
pnpm --dir apps/front run build
```

## 6. 브라우저 검증 (016 범위)

1. 1104 listener를 기록만 하고, 빈 포트(우선 12116)에서 빌드 결과를 직접 띄운다.

```bash
pnpm --dir apps/front start --port 12116 --hostname 127.0.0.1
```

2. baseURL이 `http://127.0.0.1:12116`인 임시 Playwright 설정을 만들어 실행하고, 끝나면 설정 파일을 지우고
   직접 띄운 프로세스만 기록해 둔 PID로 종료한다.

```bash
# 구현 전 가드 확인(T004)은 새 spec 하나만, 최종 검증(T032)은 e2e 폴더 전체를 실행한다.
pnpm --dir apps/front exec playwright test e2e/retrospective-empty-state.spec.ts \
  --config=playwright.feature-016.prod.config.ts --reporter=line
pnpm --dir apps/front exec playwright test \
  --config=playwright.feature-016.prod.config.ts --reporter=line
```

확인할 것:

- `/insights`: 연재 카드, `회고 연재`, `연표 보기`가 0건이고 기술 글 17편의 순서가 그대로다
- 작업물 상세 8곳: `이 프로젝트의 회고`가 0건이다
- `/insights/archive`, `/insights/tags`: `회고` 표시가 0건이다
- `/`: 인사이트 갯수 17과 최근 인사이트 세 편이 그대로다
- 320·768·1024·1440px에서 목록, 작업물 상세, 기존 인사이트 상세의 문서 전체 가로 넘침이 0건이다
- 기존 E2E가 수정 없이 통과한다

3. 흐름 표시를 켜고 게이트를 한 번 실행한다.

```bash
printf 'yes\n' > .harness/state/touches-user-flow
mise run e2e:changed
```

하네스 drift 때문에 stamp가 거부되면 drift를 stage해 우회하지 않고, 2번의 실행 결과와 거부 사유를 기록한다.

## 7. 017로 넘기는 것

`verification.md`의 인계 항목으로 남긴다.

- 글이 채워진 연재 카드·회고 연표·회고 상세의 브라우저 검증: 공개 경로, 양방향 이동, 키보드 포커스와
  활성화, 네 너비 가로 넘침
- "모두의창업 도전기" 연재 레코드와 한 줄 소개의 문안 승인
- 실제 데이터 "회고 0건·연재 0건" 단언을 정확한 slug 집합 단언으로 교체
- 실제 이미지 파일의 존재·대체 텍스트·공개 승인 검사
