/**
 * 목록과 첫 화면에만 쓰는 짧은 문구다. 사실의 원본은 `features.ts`와 `feature-details`이고,
 * 여기에는 운영자가 승인한 줄인 표현만 둔다.
 */
export interface FeatureHeroMetric {
  /** `feature-details`의 지표 id. 종류와 기준 시점은 늘 그 지표에서 가져온다 */
  id: string;
  /** 첫 화면에서만 줄여 쓰는 값 */
  value?: string;
  /** 줄이면서 빠진 내용을 기준 시점 뒤에 덧붙인다 */
  note?: string;
}

export interface FeatureDisplay {
  /** 가장 짧은 이름. 사물 이름표와 글 정보에 쓴다 */
  label: string;
  /** 메인 격자의 이름 */
  shortTitle: string;
  /** 메인 격자의 역할 표기 */
  shortTeam: string;
  statusLabel: string;
  /** 설계도가 무엇을 그린 것인지 설명한다 */
  blueprintCaption: string;
  /** 첫 화면에 보일 지표. 두 개까지 */
  heroMetrics: FeatureHeroMetric[];
}

const FEATURE_DISPLAYS: Readonly<Record<string, FeatureDisplay>> = {
  dasijang: {
    label: '다시장',
    shortTitle: '다시장 전통시장 장보기 서비스',
    shortTeam: '2인 팀',
    statusLabel: '진행 중',
    blueprintCaption: '상인이 AI 초안을 확인해 공개하고, 손님이 상품을 검색해 시장 지도에서 가게 위치를 확인하는 구조',
    heroMetrics: [{ id: 'local-track-first-round' }, { id: 'publish-save-race' }]
  },
  pickeat: {
    label: 'pickEat',
    shortTitle: 'pickEat 장보기 서비스 v1과 v2',
    shortTeam: '2인 팀',
    statusLabel: '보관됨',
    blueprintCaption: 'v1의 가격 비교에서 v2의 시장 지도와 상품 탐색으로 방향을 전환',
    heroMetrics: [{ id: 'amsa-market-shops' }]
  },
  'codi-harness-dx-platform': {
    label: 'DX 하네스',
    shortTitle: '사내 DX 하네스 v2 구축',
    shortTeam: 'DX/DevOps 단독',
    statusLabel: '운영 중',
    blueprintCaption: '공통 정책, CLI, 검증 게이트를 포함한 하네스 구조',
    heroMetrics: [{ id: 'adopted-projects' }, { id: 'hotel-deployment-time' }]
  },
  'hotel-reservation-platform': {
    label: '호텔 플랫폼',
    shortTitle: '호텔 예약 시스템 플랫폼화',
    shortTeam: 'FE 2명, BE 1명',
    statusLabel: '운영 중',
    blueprintCaption: '공통 동작은 core, 값 차이는 rsConfig, 화면과 로직 차이는 platform',
    heroMetrics: [{ id: 'production-platforms' }, { id: 'canonical-source' }]
  },
  'integrated-reservation-platform': {
    label: '행사 호텔',
    shortTitle: '행사 호텔 예약과 결제 통합 플랫폼',
    shortTeam: 'BE 단독, PM과 PL',
    statusLabel: '정식 운영 전 보류',
    blueprintCaption: '공통 상품 부모, 객실과 관광 세부 모델, 주문, 재고, 결제 흐름',
    heroMetrics: [{ id: 'customer-uat' }, { id: 'payment-scope' }]
  },
  'hipass-b2b-platform': {
    label: '화훼 B2B',
    shortTitle: '화훼 도소매 B2B 주문 플랫폼',
    shortTeam: 'BE 단독',
    statusLabel: '신규 거래 운영 종료',
    blueprintCaption: '온라인 주문, 승인, 배송, 결제, 정산 흐름',
    heroMetrics: [{ id: 'monthly-orders' }, { id: 'monthly-payment-volume' }]
  },
  'integrated-sso-server': {
    label: '인증 서버',
    shortTitle: '중앙 회원 관리와 인증 서버',
    shortTeam: 'BE 단독',
    statusLabel: '운영 중',
    blueprintCaption: '중앙 회원 인증과 서비스 로컬 검증',
    heroMetrics: [{ id: 'operating-service-scope' }, { id: 'maintenance-status' }]
  },
  'blackstone-belleforet-resort': {
    label: '리조트',
    shortTitle: '리조트 웹사이트 리뉴얼과 예약',
    shortTeam: 'BE 단독',
    statusLabel: '운영 중',
    blueprintCaption: '결제와 예약 보상 흐름',
    heroMetrics: [{ id: 'reported-complaint-mismatches' }, { id: 'operating-observation-period' }]
  },
  'the-siena-golf-reservation': {
    label: '골프 예약',
    shortTitle: '골프 예약 시스템 구축',
    shortTeam: 'FE/BE 단독',
    statusLabel: '운영 중',
    blueprintCaption: '예약 요청, 중복 방어, 외부 장애 안내 흐름',
    heroMetrics: [{ id: 'incident-log-scale' }, { id: 'initial-build-period' }]
  },
  'hanmaum-science-institute': {
    label: '법문검색',
    shortTitle: '법문검색 엔진 구축',
    shortTeam: 'BE 단독',
    statusLabel: '운영 중',
    blueprintCaption: '후보군을 먼저 좁히고 좁힌 범위만 정밀 검증하는 2단계 검색',
    heroMetrics: [{ id: 'search-response-time' }, { id: 'source-volume', value: '약 77만 자', note: '최대 454페이지' }]
  }
};

export const getFeatureDisplay = (slug: string): FeatureDisplay | null => FEATURE_DISPLAYS[slug] ?? null;

/** 짧은 이름이 없으면 제목을 그대로 쓴다. */
export const getFeatureLabel = ({ slug, title }: { slug: string; title: string }): string =>
  getFeatureDisplay(slug)?.label ?? title;
