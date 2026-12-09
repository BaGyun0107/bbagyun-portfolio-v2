# Phase 1 Data Model: 회고형 인사이트와 연재

**Date**: 2026-12-09

결정 근거는 [research.md](./research.md)의 R1~R6이다. 타입 이름과 오류 코드는 구현이 따라야 하는
계약이고, 함수 본문은 구현 단계에서 정한다.

## 1. 타입

### 1.1 InsightType

```ts
type InsightType = 'project-case' | 'technical-exploration' | 'retrospective';
```

표시 문구: `프로젝트 사례형`, `기술 탐구형`, `회고형`. 짧은 표시 상수는 `회고`다(R9).
`InsightEditorialMetadata`(두 갈래)와 `InsightVisualAssessment`는 바꾸지 않는다.

### 1.2 InsightSeries

```ts
type SeedInsightSeries = { id: string; title: string; summary: string };
type InsightSeriesDto = SeedInsightSeries;
```

`id`는 영문 소문자·숫자·하이픈, 연재 사이에서 유일하다. `title`과 `summary`는 비어 있을 수 없다.

### 1.3 InsightRetrospectiveMetadata

```ts
type InsightImageSourceKind = 'app-screen' | 'user-flow' | 'document' | 'figjam' | 'photo';

type InsightImageDisclosure = {
  src: string; // '/retrospectives/<featureSlug>/<file>'
  alt: string; // 본문 Markdown의 대체 텍스트와 같아야 한다
  sourceKind: InsightImageSourceKind;
  ownerApproved: boolean; // 공개 데이터에서는 늘 true (A10)
};

type InsightRetrospectiveMetadata = {
  seriesId: string;
  episode: number; // 1부터 시작하는 정수
  period: { start: string; end: string }; // 'YYYY-MM'
  images: InsightImageDisclosure[]; // 이미지가 없으면 빈 배열
};
```

### 1.4 SeedRetrospective와 InsightDto

```ts
type SeedRetrospective = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: Date; // 쓴 날(공개일, A2)
  tags: string[];
  readTime: string;
  featureSlug: string; // 필수, 정확히 하나
  retrospective: InsightRetrospectiveMetadata;
};

interface InsightDto {
  // 기존 필드 유지
  retrospective?: InsightRetrospectiveMetadata | null;
}
```

`SeedRetrospective`에는 `studySlug`, `editorial`, `visual` 필드가 없다. 회고형 DTO는 `editorial: null`,
`visual: null`, `studySlug: null`이고 `retrospective`가 채워진다. 기존 17편의 DTO에는 새 키를 더하지
않는다(기존 동등 비교 테스트 보존). 유형은 `retrospective`가 있으면 회고형, 없으면 `editorial?.type`,
둘 다 없으면 유형 없는 예전 글이다.

### 1.5 InsightArchiveDto

보관함 항목에 `isRetrospective: boolean`을 더한다. 기존 필드는 그대로다.

## 2. 검사 규칙: `validateRetrospectiveSet`

입력은 회고 후보 배열, 연재 배열, 작업물 slug 집합, 이미 쓰인 인사이트 slug·별칭 집합, 이미지 파일 존재
확인 함수다. 출력은 오류 코드 배열이고 빈 배열이 통과다. 오류 코드는 `<code>:<slug 또는 seriesId>` 모양이다.
후보 타입은 느슨하게 받아, 타입이 막는 필드가 런타임에 섞여 들어와도 잡는다.

| 오류 코드 | 조건 | 요구 |
| --- | --- | --- |
| `duplicate-insight-slug` | 회고 slug가 다른 회고·기존 인사이트·별칭과 겹친다 | FR-030 |
| `missing-feature-source` / `unknown-feature-source` | `featureSlug`가 없거나 작업물 집합에 없다 | FR-009, SC-007 |
| `conflicting-study-source` | `studySlug`가 있다 | FR-009 |
| `retrospective-has-editorial` | `editorial`(독립 유지 이유, `visualAssessment` 포함)이 있다 | FR-009, FR-029a |
| `retrospective-has-visual` | 구조화 도식 `visual`이 있다 | FR-029a |
| `duplicate-series-id` / `series-missing-text` | 연재 `id`가 겹치거나 `id`·`title`·`summary`가 비었다. `id`가 비었으면 `series-missing-text:#<배열 위치>` | FR-011 |
| `invalid-series-id` | 연재 `id`가 영문 소문자·숫자·하이픈이 아니다(§1.2, 구현 때 더함) | FR-011 |
| `unknown-series` | `seriesId`가 연재 배열에 없다 | FR-010, SC-007 |
| `invalid-episode-number` | `episode`가 1 이상의 정수가 아니다 | FR-010 |
| `series-episode-duplicate` / `series-episode-gap` | 한 연재 안에서 편 번호가 겹치거나 1부터 이어지지 않는다 | FR-011 |
| `invalid-period-format` | `start`·`end`가 `YYYY-MM`이 아니거나 월이 01~12 밖이다 | FR-012 |
| `period-start-after-end` | `start`가 `end`보다 늦다 | FR-012 |
| `period-end-after-written-date` | `end`가 쓴 날의 연월보다 늦다 | FR-012 |
| `invalid-written-date` | 쓴 날이 유효한 시각을 가진 `Date` 인스턴스가 아니다(`Invalid Date`, 빈 값, 숫자, `2031-08-01` 같은 날짜로 읽히는 문자열 포함). DTO로 바꿀 때 `toISOString`을 부르므로 문자열은 받지 않는다. 시기 오류와 함께 낼 수 있다(리뷰 수정 때 더하고 두 번째 리뷰 수정 때 문자열을 막음) | FR-012 |
| `image-missing-alt` | 본문 Markdown 이미지의 대체 텍스트가 비었다 | FR-026 |
| `image-missing-disclosure` | 본문 이미지 `src`에 대응하는 기록이 없거나 둘 이상이다. 정의가 있어 화면에 그림으로 나오는 참조형 이미지(`![alt][ref]`, `![alt][]`, `![alt]`)는 같은 `src`의 기록이 있어도 여기에 든다. 그림은 인라인 문법으로만 넣는다 | FR-027 |
| `image-not-owner-approved` | 기록의 `ownerApproved`가 `true`가 아니다 | FR-027, FR-028 |
| `image-alt-mismatch` | 기록의 `alt`가 본문 대체 텍스트와 다르다 | FR-026 |
| `image-disclosure-orphan` | 본문에 없는 `src`의 기록이 있다 | FR-027 |
| `image-invalid-source-kind` | `sourceKind`가 다섯 값 밖이다 | FR-027 |
| `image-src-outside-feature-folder` | `src`가 `/retrospectives/<featureSlug>/`로 시작하지 않는다(외부 주소, `/diagrams/` 포함) | FR-029 |
| `image-file-missing` | 파일 존재 확인 함수가 주어졌고 거짓을 돌려준다 | FR-025 |
| `raw-html-image` | 본문에 HTML `<img`가 있다 | FR-026, FR-027 |

편 번호가 쓴 날 순서와 달라도 오류가 아니다(spec Edge Cases). 편이 없는 연재도 오류가 아니다(R4).
이미지 오류 코드는 한 글에서 여러 이미지가 같은 규칙을 어겨도 글마다 한 번만 낸다. 본문 이미지는 정규식이
아니라 화면(`MarkdownViewer`)과 같은 parser(`react-markdown`과 `remark-gfm`)로 읽는다
(`retrospective-body-images.ts`의 `scanBodyImages`). 읽는 본문도 화면과 같다: `MarkdownViewer`가 parser에
넘기기 전에 하는 굵은 글씨 띄어쓰기 치환을 `lib/markdown-source.ts`의 `toRenderedMarkdownSource` 하나로 두고
화면과 검사가 함께 부른다(두 번째 리뷰 수정). 그래서 대체 텍스트와 `src`는 화면에 나오는 값으로
기록과 맞추고, 코드 블록·들여쓴 코드·인라인 코드 안의 이미지 문법과 정의가 없는 참조형처럼 화면에 그림으로
나오지 않는 것은 세지 않는다. 대체 텍스트가 빈 이미지는 `image-missing-alt`만 내고 `image-alt-mismatch`는
내지 않는다. 폴더 밖 `src`는 파일 존재를 확인하지 않는다.
잘못된 편 번호가 보고된 연재는 그 편 때문에 생긴 빈틈·중복을 다시 보고하지 않는다. 입력은 객체 하나로
받는다(`{ retrospectives, series, featureSlugs, takenInsightSlugs, imageFileExists? }`).
기존 `validateInsightEditorial`과 `validateMigratedInsightSet`은 고치지 않고, 회고 배열을 입력으로 받지
않는다(FR-031의 별도 집합).

## 3. 조회 계약: `createInsightCatalog`

```ts
createInsightCatalog(input: {
  technical: InsightDto[];      // 쓴 날 내림차순, 기존 17편
  retrospectives: InsightDto[]; // retrospective가 채워진 DTO
  series: InsightSeriesDto[];
  features: Pick<FeatureDto, 'slug' | 'title'>[];
  aliases?: Readonly<Record<string, string>>; // 정적 경로 slug에만 쓴다(구현 때 더함)
}): InsightCatalog
```

| 함수 | 돌려주는 것 | 회고형 | 요구 |
| --- | --- | --- | --- |
| `getAllInsights()` | 기술 글 목록 | 제외 | U11, FR-018, FR-020, FR-029b |
| `getInsightBySlug(slug)` | 글 하나 | 포함 | FR-021 |
| `getInsightRouteSlugs()` | 정적 경로 slug와 별칭 | 포함 | Assumptions(같은 경로 체계) |
| `getInsightArchive()` | 연도별 항목, `isRetrospective` 포함 | 포함 | FR-022 |
| `getInsightsByTag(tag)`, `getInsightTags()` | 태그별 글, 태그 수 | 포함 | FR-022 |
| `getInsightNavigation(slug)` | 기술 글: 기존 순서 그대로. 회고형: 같은 연재의 `episode ± 1` | 구분 | FR-013, FR-014 |
| `getInsightSeriesOverviews()` | 편이 하나 이상인 연재만. `{ id, title, summary, episodeCount, firstEpisodeSlug, episodes[] }` | 전용 | FR-016, FR-017 |
| `getFeatureRetrospectives(featureSlug)` | 그 작업물에 연결된 편을 연재별로 묶어 편 번호 순서로 | 전용 | FR-019 |
| `getRetrospectiveContext(slug)` | `{ series, episode, episodeCount, periodLabel, feature }` 또는 `null` | 전용 | FR-021 |

`episodes[]`의 항목은 `{ slug, title, episode, periodLabel, feature: { slug, title } }`이고 편 번호 오름차순이다.
`episodeCount`는 그 연재의 공개 편 수(A4)다. 보관함과 태그는 두 배열을 합쳐 쓴 날 내림차순으로 정렬한다.

## 4. 시험 고정 데이터

`apps/front/src/data/portfolio/__fixtures__/retrospective-fixtures.ts`에 합성 데이터만 둔다. 실제 서비스 이름,
사람 이름, 실제 사건은 쓰지 않는다.

- 연재 2개: 편이 5개인 `fixture-series`와 편이 없는 `fixture-empty-series`
- 합성 작업물 2개: `fixture-project-a`(1~3편), `fixture-project-b`(4~5편) — 연재가 두 작업물에 걸치는 경우
- 회고 5편: 한 달짜리 시기와 여러 달 시기, 이미지가 있는 편과 없는 편, 쓴 날 순서가 편 번호와 다른 편,
  띄어쓰기 없이 긴 제목의 편 포함(FR-024의 줄바꿈 확인용)
- 기술 글 3편: 사례형 1편(`fixture-project-a` 연결), 탐구형 1편, 유형 없는 글 1편
- 검사 실패 사례는 통과 사례를 한 필드씩 바꿔 만든다

## 5. 보존 경계

- 공개 `REAL_INSIGHT_SERIES`와 `REAL_RETROSPECTIVES`는 016에서 빈 배열이다. 017이 첫 편을 넣을 때 "0건"
  단언을 정확한 slug 집합 단언으로 바꾼다.
- 기존 인사이트 17편, 별칭 1개, 작업물 8개, 공부 기록 1개의 데이터와 `insight-editorial-quality.test.ts`,
  `content-quality.test.ts`, `portfolio-insight-contract.spec.ts`는 고치지 않는다.
