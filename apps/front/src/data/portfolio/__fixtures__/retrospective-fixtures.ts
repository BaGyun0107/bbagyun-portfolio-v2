/**
 * 회고형·연재 화면과 검사 규칙을 시험하는 합성 데이터다.
 * 실제 서비스, 사람, 사건의 이름을 쓰지 않고 테스트 파일만 import한다.
 */

import { createInsightCatalog, retrospectiveSeedToDto } from '../insight-catalog';

import type { FeatureDto, InsightDto, SeedInsightSeries, SeedRetrospective } from '../index';

export const FIXTURE_TIMESTAMP = '2031-08-01T00:00:00.000Z';

export const FIXTURE_SERIES_ID = 'fixture-series';
export const FIXTURE_EMPTY_SERIES_ID = 'fixture-empty-series';

export const FIXTURE_SERIES: SeedInsightSeries[] = [
  {
    id: FIXTURE_SERIES_ID,
    title: '합성 연재 도전기',
    summary: '합성 작업물 두 개에 걸친 다섯 편의 시험용 회고입니다.'
  },
  {
    id: FIXTURE_EMPTY_SERIES_ID,
    title: '편이 없는 합성 연재',
    summary: '아직 편이 없어 화면에 나오지 않아야 하는 연재입니다.'
  }
];

const featureBase: Pick<FeatureDto, 'iconName' | 'category' | 'techStack' | 'createdAt' | 'updatedAt'> = {
  iconName: 'Workflow',
  category: 'Fullstack',
  techStack: ['Fixture Stack'],
  createdAt: FIXTURE_TIMESTAMP,
  updatedAt: FIXTURE_TIMESTAMP
};

export const FIXTURE_FEATURES: FeatureDto[] = [
  {
    ...featureBase,
    id: 'fixture-feature-a',
    order: 1,
    slug: 'fixture-project-a',
    title: '합성 작업물 가',
    description: '회고 1~3편이 연결된 합성 작업물입니다.',
    status: 'Archived',
    overview: '합성 작업물 가의 개요입니다.',
    period: '2031.01 – 2031.05'
  },
  {
    ...featureBase,
    id: 'fixture-feature-b',
    order: 2,
    slug: 'fixture-project-b',
    title: '합성 작업물 나',
    description: '회고 4~5편이 연결된 합성 작업물입니다.',
    status: 'In Progress',
    overview: '합성 작업물 나의 개요입니다.',
    period: '2031.06 – 현재',
    content: '## 합성 본문\n\n예전 Markdown 상세로 그리는 합성 작업물입니다.'
  },
  {
    ...featureBase,
    id: 'fixture-feature-c',
    order: 3,
    slug: 'fixture-project-c',
    title: '합성 작업물 다',
    description: '회고가 연결되지 않은 합성 작업물입니다.',
    status: 'Production',
    overview: '합성 작업물 다의 개요입니다.'
  }
];

export const FIXTURE_LONG_TITLE =
  '띄어쓰기없이아주길게이어지는합성회고제목이좁은화면에서도줄바꿈되어문서전체가로넘침을만들지않는지확인합니다';

const FIXTURE_IMAGE_A = '/retrospectives/fixture-project-a/fixture-screen-list.png';
const FIXTURE_IMAGE_B_FLOW = '/retrospectives/fixture-project-b/fixture-user-flow.png';
const FIXTURE_IMAGE_B_BOARD = '/retrospectives/fixture-project-b/fixture-board.png';

/**
 * 배열 순서는 편 번호 순서가 아니다. 2편이 1편보다 먼저 쓰였고,
 * 조회 결과가 쓴 날이 아니라 편 번호를 따르는지 확인하려고 섞어 둔다.
 */
export const FIXTURE_RETROSPECTIVES: SeedRetrospective[] = [
  {
    slug: 'fixture-retro-3',
    title: FIXTURE_LONG_TITLE,
    excerpt: '합성 3편의 요약입니다.',
    content: '## 합성 3편\n\n긴 제목의 줄바꿈을 확인하는 편입니다.',
    date: new Date('2031-06-20'),
    tags: ['Fixture Retro'],
    readTime: '3 min',
    featureSlug: 'fixture-project-a',
    retrospective: {
      seriesId: FIXTURE_SERIES_ID,
      episode: 3,
      period: { start: '2031-04', end: '2031-05' },
      images: []
    }
  },
  {
    slug: 'fixture-retro-1',
    title: '합성 1편: 시작한 달',
    excerpt: '합성 1편의 요약입니다.',
    content: '## 합성 1편\n\n여러 달에 걸친 시기를 돌아보는 편입니다.',
    date: new Date('2031-06-10'),
    tags: ['Fixture Retro', 'Fixture Shared'],
    readTime: '4 min',
    featureSlug: 'fixture-project-a',
    retrospective: {
      seriesId: FIXTURE_SERIES_ID,
      episode: 1,
      period: { start: '2031-01', end: '2031-02' },
      images: []
    }
  },
  {
    slug: 'fixture-retro-2',
    title: '합성 2편: 한 달의 기록',
    excerpt: '합성 2편의 요약입니다.',
    content: `## 합성 2편\n\n한 달짜리 시기와 그림 한 장이 있는 편입니다.\n\n![합성 앱 화면의 목록](${FIXTURE_IMAGE_A})`,
    date: new Date('2031-06-05'),
    tags: ['Fixture Retro'],
    readTime: '5 min',
    featureSlug: 'fixture-project-a',
    retrospective: {
      seriesId: FIXTURE_SERIES_ID,
      episode: 2,
      period: { start: '2031-03', end: '2031-03' },
      images: [{ src: FIXTURE_IMAGE_A, alt: '합성 앱 화면의 목록', sourceKind: 'app-screen', ownerApproved: true }]
    }
  },
  {
    slug: 'fixture-retro-5',
    title: '합성 5편: 마지막 편',
    excerpt: '합성 5편의 요약입니다.',
    content: '## 합성 5편\n\n연재의 마지막 편입니다.',
    date: new Date('2031-07-15'),
    tags: ['Fixture Retro'],
    readTime: '2 min',
    featureSlug: 'fixture-project-b',
    retrospective: {
      seriesId: FIXTURE_SERIES_ID,
      episode: 5,
      period: { start: '2031-06', end: '2031-07' },
      images: []
    }
  },
  {
    slug: 'fixture-retro-4',
    title: '합성 4편: 두 번째 작업물로',
    excerpt: '합성 4편의 요약입니다.',
    content: `## 합성 4편\n\n그림 두 장이 있는 편입니다.\n\n![합성 사용자 흐름](${FIXTURE_IMAGE_B_FLOW})\n\n![합성 회의 보드](${FIXTURE_IMAGE_B_BOARD})`,
    date: new Date('2031-07-01'),
    tags: ['Fixture Retro'],
    readTime: '6 min',
    featureSlug: 'fixture-project-b',
    retrospective: {
      seriesId: FIXTURE_SERIES_ID,
      episode: 4,
      period: { start: '2031-06', end: '2031-06' },
      images: [
        { src: FIXTURE_IMAGE_B_FLOW, alt: '합성 사용자 흐름', sourceKind: 'user-flow', ownerApproved: true },
        { src: FIXTURE_IMAGE_B_BOARD, alt: '합성 회의 보드', sourceKind: 'figjam', ownerApproved: true }
      ]
    }
  }
];

export const FIXTURE_IMAGE_SOURCES: readonly string[] = [FIXTURE_IMAGE_A, FIXTURE_IMAGE_B_FLOW, FIXTURE_IMAGE_B_BOARD];

const technicalBase = { studySlug: null, visual: null, createdAt: FIXTURE_TIMESTAMP, updatedAt: FIXTURE_TIMESTAMP };

/** 쓴 날 내림차순이다. 운영 목록이 받는 기술 글 배열과 같은 정렬이다. */
export const FIXTURE_TECHNICAL_INSIGHTS: InsightDto[] = [
  {
    ...technicalBase,
    id: 'fixture-insight-case',
    slug: 'fixture-case-insight',
    title: '합성 사례형 글',
    excerpt: '합성 작업물 가에 연결된 사례형 글입니다.',
    content: '## 합성 사례\n\n합성 본문입니다.',
    date: '2031-06-15T00:00:00.000Z',
    tags: ['Fixture Case', 'Fixture Shared'],
    readTime: '7 min',
    featureSlug: 'fixture-project-a',
    editorial: {
      type: 'project-case',
      visualAssessment: { decision: 'not-needed', rationale: '합성 사례라 글만으로 충분합니다.' }
    }
  },
  {
    ...technicalBase,
    id: 'fixture-insight-exploration',
    slug: 'fixture-exploration-insight',
    title: '합성 탐구형 글',
    excerpt: '출처 없이 독립으로 유지하는 탐구형 글입니다.',
    content: '## 합성 탐구\n\n합성 본문입니다.',
    date: '2031-05-01T00:00:00.000Z',
    tags: ['Fixture Exploration'],
    readTime: '8 min',
    featureSlug: null,
    editorial: {
      type: 'technical-exploration',
      independentReason: '합성 근거로 독립 유지합니다.',
      visualAssessment: { decision: 'not-needed', rationale: '합성 탐구라 글만으로 충분합니다.' }
    }
  },
  {
    ...technicalBase,
    id: 'fixture-insight-legacy',
    slug: 'fixture-legacy-insight',
    title: '합성 예전 글',
    excerpt: '유형이 없는 예전 글입니다.',
    content: '## 합성 예전 글\n\n합성 본문입니다.',
    date: '2030-12-01T00:00:00.000Z',
    tags: ['Fixture Legacy'],
    readTime: '1 min',
    featureSlug: null,
    editorial: null
  }
];

export const FIXTURE_RETROSPECTIVE_INSIGHTS: InsightDto[] = FIXTURE_RETROSPECTIVES.map((seed) =>
  retrospectiveSeedToDto(seed, FIXTURE_TIMESTAMP)
);

/** 운영 코드와 같은 factory로 만든 catalog다. 회고가 없는 상태는 `retrospectives: []`로 만든다. */
export const createFixtureCatalog = (overrides: Partial<Parameters<typeof createInsightCatalog>[0]> = {}) =>
  createInsightCatalog({
    technical: FIXTURE_TECHNICAL_INSIGHTS,
    retrospectives: FIXTURE_RETROSPECTIVE_INSIGHTS,
    series: FIXTURE_SERIES,
    features: FIXTURE_FEATURES,
    ...overrides
  });
