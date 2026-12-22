# Research: 포트폴리오 전체 화면 개편

## 토큰 이름 충돌
- **Decision**: 시안의 `--color-accent`(링크)는 `--link`로 옮긴다.
- **Rationale**: Tailwind 테마의 `--color-accent`는 shadcn 버튼의 호버 배경이다. 그대로 덮으면 "크게 보기" 버튼 호버가 호박색이 된다. Archify 삽입도 `--background` 등 기존 이름을 읽는다.
- **Alternatives**: 시안 이름을 그대로 추가 — 두 체계가 겹쳐 탈락.

## 테마
- **Decision**: `next-themes`, `attribute={['class', 'data-theme']}`, 기본값 system.
- **Rationale**: 첫 그리기 전 스크립트, 저장, 시스템 추적을 제공한다. Archify 삽입은 `class` 변화를 감시하므로 그대로 따라온다.
- **Alternatives**: 시안 스크립트를 옮김 — 같은 기능을 다시 만들게 되어 탈락.

## 그림
- **Decision**: 파일을 서버에서 읽어 인라인으로 넣고 id에 접두어를 붙인다.
- **Rationale**: `<img>`에는 `--ill-*`가 닿지 않는다. 그림을 쓰는 화면은 모두 정적으로 만들어져 실행 중 파일 접근이 없다.
- **확인할 것**: 메인은 그림 18개라 HTML 전송량을 잰다.

## 서체
- **Decision**: `next/font/google`의 IBM Plex Sans KR 400·500·600·700, JetBrains Mono 400·500.
- **Rationale**: 한글 조각은 unicode-range로 필요한 것만 내려받는다. preload는 latin만 가능하다.

## 흐름 단계
- **Decision**: `swimlane.steps`에서 중단 단계(`stop`)를 뺀 나머지를 행 순서로 보인다. 중단과 복구는 예외 설명이 맡는다.
- **Rationale**: 단계 이름과 설명이 이미 승인된 데이터다. 시안의 줄인 문구를 넣으면 승인할 문구만 늘어난다.
- **결과**: 일곱 단계 이상이면 가로 배치가 좁아 세로 목록으로 보인다.

## 작업물 순서
- **Decision**: 데이터에 `order`를 두고 정렬한다.
- **Rationale**: 종료일 정렬은 골프를 3번, pickEat을 4번에 둔다. 필수 필드라 새 작업물이 빠뜨리면 타입 오류가 난다.
