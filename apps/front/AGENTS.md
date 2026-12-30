<!-- Parent: ../AGENTS.md -->

# Portfolio Web (apps/front/)

> [bbagyun.com](https://bbagyun.com) 포트폴리오. 콘텐츠를 코드 안의 TypeScript 데이터로 관리하는 정적 중심 Next.js 앱이다.
> 데이터베이스, 로그인, Admin, 별도 백엔드가 없다. 구조와 명령어는 [README.md](./README.md)에 있다.

## Constraints

- 콘텐츠의 원본은 `src/data/portfolio/`다. 화면 컴포넌트에 작업물의 사실이나 수치를 직접 적지 않는다.
- 공개 문구를 새로 쓰거나 고칠 때는 `portfolio-content-authoring` 스킬을 먼저 읽고, 바뀔 문장을 사용자에게 승인받는다.
- 페이지는 Server Component로 두고, 상태나 브라우저 API가 필요한 부품에만 `'use client'`를 쓴다.
- Import alias는 `@/*` → `src/*`다. 다른 폴더는 alias로, 같은 폴더는 `./`로 불러온다.
- 색, 서체, 간격은 `src/styles/tokens.css`의 토큰을 쓴다. 밝은 화면과 어두운 화면을 모두 확인한다.
- `src/components/ui/`에는 실제로 쓰는 shadcn/ui 부품만 둔다. 필요해지면 그때 하나씩 추가한다.
- 공개 주소를 바꾸지 않는다. 꼭 바꿔야 하면 `next.config.ts`에 영구 이동을 추가한다.

## Working Here

- **작업물**: `features.ts` 또는 `venture-features.ts`(목록), `feature-details/<slug>.ts`(상세), `feature-display.ts`(목록과 첫 화면의 짧은 문구)
- **기술 글**: `insights.ts` / **회고**: `retrospectives.ts`, `modu-startup-retrospectives.ts` / **공부**: `studies.ts`
- **페이지**: `src/app/(public)/<page>/page.tsx`
- **컴포넌트**: `src/components/<영역>/` — `home`, `projects`, `insights`, `reading`(목차와 본문 틀), `layout`, `illustrations`
- **페이지 안 이동**: `<a href='#…'>` 대신 `reading/HashLink`를 쓴다. 그냥 두면 뒤로 가기가 깨진다.
- **흐름도 그림**: `diagrams/*.json`이 원본이고 `public/diagrams/*.html`이 결과물이다. 둘을 함께 고치고, 그림의 크기가 바뀌면 `ArchifyEmbed.tsx`의 `ARCHIFY_CONTENT_BOUNDS`도 다시 잰다.

## Verification

- `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`
- 데이터 테스트는 승인된 문구와 수치를 고정한다. 실패하면 테스트부터 고치지 말고 승인된 변경인지 확인한다.
- 화면이 바뀌면 `pnpm exec playwright test`를 돌린다. 기본 포트는 1104이고, 이미 쓰는 중이면 `E2E_PORT`로 바꾼다. 뒤로 가기와 스크롤은 개발 서버가 아니라 `pnpm build` 뒤 `pnpm start -p <포트>`로 확인한다.
- CI는 빌드만 확인한다. 테스트와 린트는 PR을 올리기 전에 직접 돌린다.

## Dependencies

- Depends on: Node.js 24, pnpm
- Depended on by: Vercel(`main`에 병합하면 운영에 바로 배포), GitHub Actions(빌드 확인)

<!-- MANUAL: Notes below this line are preserved on regeneration -->
