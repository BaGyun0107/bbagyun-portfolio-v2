# Quickstart

```bash
cd apps/front
pnpm exec tsc --noEmit && pnpm test && pnpm lint && pnpm format:check
pnpm build
pnpm exec playwright test
```

시안 묶음의 `tools/`는 저장소 밖에서 실행한다. `breaks`는 여섯 폭에서 0 FAIL이어야 한다.
기준 화면은 `/projects/hanmaum-science-institute`이며 1440, 768, 390px과 두 테마를 시안과 나란히 본다.
