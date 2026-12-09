# Phase 0 Research: 회고형 인사이트와 연재 화면

**Date**: 2026-12-09

spec의 사용자 결정 U1~U14와 에이전트 판단 A1~A13은 그대로 둔다. 아래는 spec이
계획 단계에 맡긴 것과 구현 방식을 정한 기록이다. 근거는 현재 저장소 코드다.

## R1. 회고 metadata를 어디에 두는가

- **Decision**: `InsightEditorialMetadata`(두 갈래)는 고치지 않는다. 회고형은 `InsightDto.retrospective`
  별도 필드와 별도 seed 타입 `SeedRetrospective`로 표현한다. `InsightType`만 세 값으로 넓힌다.
- **Rationale**: 기존 테스트가 `editorial?.visualAssessment.decision`처럼 좁히기 없이 읽는다. 합집합에
  `visualAssessment`가 없는 갈래를 더하면 기존 테스트 파일을 고쳐야 타입 검사가 통과해 SC-003("수정
  없이 통과")과 어긋난다. 별도 타입이면 회고형이 `visualAssessment`·`visual`·`studySlug`·독립 유지 이유를
  가질 자리가 없어 FR-009와 FR-029a가 타입에서 먼저 막힌다.
- **Alternatives considered**: `editorial.type = 'retrospective'` 갈래 추가(판별 필드가 하나라 깔끔하지만
  기존 테스트와 `validateMigratedInsightSet`의 개수 집계를 고쳐야 한다) — 기각.

## R2. `getAllInsights()`가 무엇을 돌려주는가

- **Decision**: `getAllInsights()`는 지금처럼 기술 글(사례형·탐구형·유형 없는 예전 글)만 돌려준다.
  회고형을 포함하는 조회는 이름이 다른 함수로 따로 둔다.
- **Rationale**: 홈의 최근 인사이트와 갯수(U11), 목록의 기술 글 영역(FR-018), 작업물 상세 사이드바와 본문
  "관련 인사이트"(FR-020), 기존 글의 이전·다음(FR-014), 기존 테스트의 17편 기준이 모두 이 목록을 쓴다.
  기본값이 "회고형 제외"이면 호출부를 하나도 고치지 않고 다섯 요구가 함께 충족되고, 새 호출부가 실수로
  회고형을 섞을 수 없다.
- **Alternatives considered**: `getAllInsights()`가 전부 돌려주고 `getTechnicalInsights()`를 새로 만든다 —
  호출부 세 곳(홈, 목록, 작업물 상세)과 기존 테스트를 고쳐야 하고 하나라도 놓치면 홈에 회고형이 샌다. 기각.

## R3. 시험 고정 데이터로 실제 코드를 검증하는 방법 (FR-035)

- **Decision**: 조회 로직을 순수 factory `createInsightCatalog(input)`로 옮기고 `index.ts`는 실제 배열로 만든
  catalog를 감싼다. 테스트는 `__fixtures__/retrospective-fixtures.ts`의 합성 데이터로 같은 factory를 부른다.
  화면은 props만 받는 컴포넌트로 만들고, 페이지 조합은 `vi.doMock('@/data/portfolio')`로 고정 catalog를
  끼워 `renderToStaticMarkup`으로 확인한다.
- **Rationale**: 공개 배열이 비어 있어도 실제 코드 경로를 검증할 수 있다. 고정 데이터는 테스트만 import하고,
  운영 코드가 `__fixtures__`를 import하지 않는다는 것을 테스트로 고정한다.
- **Alternatives considered**: 환경 변수로 고정 데이터를 끼우는 미리보기 경로(운영 코드가 고정 데이터를
  import해 공개 번들에 섞일 수 있다), 가짜 회고를 공개 배열에 임시로 넣기(FR-035 위반) — 둘 다 기각.

## R4. 연재 레코드와 "모두의창업 도전기"

- **Decision**: 연재는 `{ id, title, summary }` 독립 레코드다(A3). 016의 `REAL_INSIGHT_SERIES`는 빈 배열로
  두고, "모두의창업 도전기" 레코드는 첫 회고 편과 함께 017에서 넣는다.
- **Rationale**: 제목은 U13으로 확정됐지만 한 줄 소개는 공개 문안이라 운영자 문안 승인이 필요하다(FR-008).
  편이 없는 연재는 어차피 화면에 나오지 않는다(FR-016). 편이 없는 연재 레코드 자체는 검사 실패가 아니다.
- **Alternatives considered**: 016에서 제목만 넣고 소개는 빈 문자열(빈 필드는 검사 실패여야 한다), 에이전트가
  소개를 써서 넣기(승인 없는 공개 문안) — 둘 다 기각.

## R5. 회고 대상 시기의 표현

- **Decision**: `period: { start: 'YYYY-MM', end: 'YYYY-MM' }` 문자열 두 개다. 한 달이면 둘이 같다. 화면에는
  `2026.04 – 2026.05`, 한 달이면 `2026.05`로 쓴다. `end`는 쓴 날(`date`)의 연월과 월 단위로 비교한다.
- **Rationale**: 기존 작업물 `period` 표기(`2026.04 – 2026.09`)와 같은 모양이고, 문자열 비교로 순서를
  검사할 수 있다. spec은 연월까지만 요구한다(FR-012).
- **Alternatives considered**: `Date` 두 개(날짜가 없는 시기에 가짜 일을 넣게 된다), 자유 문자열(검사
  불가) — 기각.

## R6. 이미지 공개 확인 기록과 본문 이미지의 대응

- **Decision**: `retrospective.images[]`가 `{ src, alt, sourceKind, ownerApproved }`를 가진다. 검사는 본문
  Markdown 이미지(`![alt](src)`)를 뽑아 (1) 대체 텍스트가 비었는지, (2) `src`마다 기록이 정확히 하나
  있는지, (3) 기록의 `alt`가 본문과 같은지, (4) `ownerApproved === true`인지, (5) 본문에 없는 기록이
  남았는지, (6) `src`가 `/retrospectives/<featureSlug>/` 아래인지, (7) 파일이 실제로 있는지를 본다. 본문의
  HTML `<img>`는 거부한다.
- **Rationale**: 기록과 본문이 어긋나면 검사가 의미를 잃으므로 `src`로 일대일 대응을 강제한다. 경로를
  작업물 폴더로 묶으면 작업물 도식 폴더(`/diagrams/`)의 그림을 그대로 다시 쓰는 일(FR-029)을 기계적으로
  막을 수 있다. "같은 장면의 다른 캡처인가" 같은 판단은 작성 스킬 절차가 맡는다.
- **Alternatives considered**: 기록 없이 Markdown만 검사(출처 종류와 승인 여부를 둘 곳이 없다), 승인 여부를
  커밋 메시지나 명세에만 기록(검사 불가) — 기각. 얼굴·상호·개인정보·비공개 문서 분류 필드는 spec의 Key
  Entities에 없어 더하지 않고, 승인 요청 때 해당 분류를 이름 붙여 묻는 절차로 다룬다(FR-028).

## R7. 연재 연표의 자리

- **Decision**: 별도 경로를 만들지 않는다. 인사이트 목록의 연재 카드 안에 닫힌 네이티브 `<details>`로
  연표를 둔다.
- **Rationale**: spec이 계획 단계에 맡긴 선택이다. 새 경로가 없으면 정적 경로·보관 대상이 늘지 않고,
  `<details>`는 클라이언트 코드 없이 키보드로 열린다(FR-023). 닫아 두면 11편이 실려도 기술 글 목록이
  밀리지 않는다.
- **Alternatives considered**: `/insights/series/<id>` 경로(화면 하나와 검증 대상이 늘고 지금 필요가 없다),
  항상 펼친 연표(기술 글이 화면 아래로 밀린다) — 기각. 연재가 여럿이 되면 다시 본다.

## R8. 이전·다음 이동

- **Decision**: 회고형은 같은 연재의 `episode ± 1`만 가리키고 "이전 편"·"다음 편"으로 표시한다. 없는
  방향은 자리 채움 요소 없이 생략한다. 기존 글의 이전·다음 표시와 순서는 그대로다.
- **Rationale**: FR-013, FR-014와 US3 수용 기준 3. 기존 글은 R2 덕분에 회고형을 자동으로 건너뛴다.
- **Alternatives considered**: 연재 마지막 편에서 다음 기술 글로 넘기기(A6과 어긋난다) — 기각.

## R9. "회고형"과 "회고" 두 표기

- **Decision**: 유형 이름은 `회고형`(A1)이고 `INSIGHT_TYPE_LABELS.retrospective`에 둔다. 글 머리·보관함·태그의
  짧은 표시는 FR-021·FR-022의 문구대로 `회고`다. 연재 카드의 머리 문구는 `회고 연재`로 쓴다.
- **Rationale**: A1은 유형의 이름을, FR-021·FR-022는 화면의 짧은 표시를 정한다. 둘을 상수 두 개로 나누면
  두 문장을 모두 글자 그대로 지킨다.
- **Alternatives considered**: 화면에도 `회고형` 하나만 쓰기(FR-021의 "회고 · n/N편" 모양과 다르다) — 기각.
  운영자가 다른 표기를 원하면 상수 두 개만 바꾼다(열린 질문 Q2).

## R10. 작성 기준 문서의 구조

- **Decision**: 회고형 계약은 새 reference `retrospective-contract.md` 하나에 모으고, always-on rule,
  `SKILL.md`, `insight-contract.md`, `visual-evidence.md`, `evidence-and-linking.md`,
  `project-detail-contract.md`는 세 유형·적용 범위·연결 규칙만 최소로 고친다. 대표 평가는 9~12번 4개와
  합성 fixture 4개를 더한다. 기준 결과는 "고치기 전 스킬"로, 절차 적용 결과는 "고친 스킬"로 낸다.
- **Rationale**: 회고형 작업에서만 새 reference를 읽으면 되어 always-on 맥락이 늘지 않는다. 지금 스킬은
  세 번째 유형을 금지하므로 고치기 전 스킬이 가장 정직한 기준선이다. 기존 평가 1~8번도 다시 돌려 세
  유형 변경이 기존 두 유형 절차를 깨지 않았는지 본다.
- **Alternatives considered**: `insight-contract.md`에 전부 넣기(기존 두 유형 작업마다 회고형 규칙까지 읽게
  된다), 회고형 전용 스킬을 새로 만들기(같은 사실 계약을 두 스킬이 나눠 갖는다) — 기각.

## R11. 브라우저 검증 범위

- **Decision**: 016의 브라우저 검증은 (1) 회고형이 없는 공개 화면에 연재 카드·회고 연표·"회고" 표시·빈
  문구가 0건이고 기술 글 17편과 홈 숫자가 그대로인지, (2) 320·768·1024·1440px에서 목록·작업물 상세·기존
  인사이트 상세의 문서 전체 가로 넘침이 0건인지, (3) 기존 E2E 스위트가 수정 없이 통과하는지다. 새 요소의
  키보드 조작과 색 외 구분(FR-023)은 016에서 고정 데이터 렌더링 결과의 구조(네이티브 링크·`<details>`,
  글자 표시)로 검증하고, 글이 채워진 화면의 키보드·좁은 화면·양방향 이동 브라우저 검증은 017이 맡는다.
- **Rationale**: FR-035가 범위를 이렇게 나눴다. SC-006의 "회고 상세"와 FR-034의 양방향 이동은 공개 회고가
  없는 016에서는 브라우저로 볼 대상이 없다.
- **Alternatives considered**: 고정 데이터를 보여 주는 숨은 경로를 만들어 016에서 브라우저까지 검증(R3와
  같은 이유로 기각). 운영자가 016에서 채워진 화면까지 보길 원하면 다시 정한다(열린 질문 Q1).

## R12. spec 007 문서

- **Decision**: `specs/007-portfolio-content-authoring/`의 본문은 당시 기록으로 두고, 계약 문서 맨 위에 "유형
  수와 시각 자료 적용 범위는 spec 016 계약이 대신한다"는 한 줄만 더한다.
- **Rationale**: 살아 있는 기준은 rule과 스킬이다. 지난 feature 기록을 다시 쓰면 당시 검증 증거와 어긋난다.
- **Alternatives considered**: 007 문서를 세 유형으로 다시 쓰기 — 기각.

## 열린 질문 (구현을 막지 않음, 기본값으로 계획함)

- **Q1**: 016에서 글이 채워진 화면의 브라우저 검증까지 원하면 범위를 다시 정해야 한다. 기본값은 R11이다.
- **Q2**: 화면 표기 `회고`(짧은 표시)와 `회고형`(유형 이름), 연재 카드 머리 문구 `회고 연재`. 기본값은 R9다.
- **Q3**: "모두의창업 도전기" 연재 레코드와 한 줄 소개는 017에서 문안 승인과 함께 싣는다. 기본값은 R4다.
- **Q4**: 회고 대상 시기의 화면 표기 `2026.04 – 2026.05`(spec 표의 줄임 표기 `2026.04 – 05`와 다름). 기본값은 R5다.
