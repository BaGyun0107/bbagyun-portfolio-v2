# Implementation Plan: 포트폴리오 전체 화면 개편

**Branch**: `feat/019-portfolio-redesign` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

## Summary

시안의 화면과 동작을 `apps/front`에 옮긴다. 공통 틀 → 법문검색 상세(사용자 확인) → 나머지 화면 → 메인 → 정리 순서로 진행하고 PR 하나로 올린다.

## Technical Context

- Next.js 16 App Router, React 19, Tailwind 4, TypeScript, Vitest, Playwright. pnpm, Node 24.
- 데이터는 저장소 안의 TypeScript 파일이며 서버 저장소는 없다.
- 새 의존성은 더하지 않는다. `next-themes` 0.4.6이 이미 설치돼 있다.
- 기준선(2026-12-22): tsc 통과, Vitest 631/631, ESLint·Prettier 통과.

## Constitution Check

| 원칙 | 판단 |
| --- | --- |
| I 근거 우선 | 본문과 숫자는 데이터에서만 가져온다. 종류·시점 없는 값은 대표 지표로 쓰지 않는다. 통과 |
| II 인터뷰 | 새 공개 문구는 승인 전 넣지 않는다. 본문 데이터는 바꾸지 않는다. 통과 |
| III 공통 구조 | 작업물 10건이 한 틀을 쓰고 없는 근거는 생략한다. 통과 |
| IV 접근성 | 흐름을 글 목록으로도 보이고 320px부터 검사한다. 통과 |
| V 테스트 우선 | 화면 계약을 먼저 고친다. 문구와 사실을 지키는 테스트는 유지한다. 통과 |

## 설계 결정

세부 이유는 [research.md](research.md), 필드는 [data-model.md](data-model.md)에 있다.

1. **토큰**: 시안 색을 `src/styles/tokens.css`에 두고 기존 semantic 이름(`--background`, `--primary`, `--muted` 등)에 연결한다. 링크 강조색은 `--link`로 새로 둔다.
2. **테마**: `next-themes`로 `.dark`와 `data-theme`을 함께 건다.
3. **그림**: SVG 원본을 `src/assets/illustrations`에 두고 서버에서 인라인으로 넣으며 id 앞에 그림 이름을 붙인다.
4. **상세 틀**: 첫 화면, 목차, 본문, 근거 표, 진행 막대, 다음 작업을 서버 컴포넌트로 만든다. 목차 표시와 Dialog만 클라이언트다.
5. **흐름**: `swimlane.steps`에서 정상 경로를 뽑아 번호 목록으로 보이고 기존 Dialog를 "크게 보기"로 재사용한다. 본문의 iframe 미리보기는 없앤다.
6. **메인 장면**: 정적 배치를 먼저 맞추고, 장면은 클라이언트 컴포넌트 하나가 맡아 떠날 때 모두 정리한다.

## Project Structure

```text
apps/front/
├── src/styles/tokens.css
├── src/assets/illustrations/*.svg
├── src/components/layout/        # SiteHeader, SiteFooter, ThemeToggle, ContactBand
├── src/components/illustrations/ # Illustration
├── src/components/reading/       # TableOfContents, ProgressNavigation, NextCard
├── src/components/projects/      # 상세 틀, 근거 표, 흐름 목록
├── src/components/insights/      # 탭, 월별 목록, 회고 목록
├── src/components/home/          # 히어로, 격자, 장면
├── src/lib/                      # 날짜·기간 표기, 연차
└── e2e/
```

## 역할

공통 틀과 법문검색은 조율 세션이 직접 한다. 나머지 화면의 기준이 되고 사용자 확인이 바로 뒤따르기 때문이다. 최종 스냅샷은 독립 리뷰를 받는다.

Subagent decision: 첫 구간은 위임하지 않는다. 확인 뒤 남은 화면을 나눌지 다시 정한다.
