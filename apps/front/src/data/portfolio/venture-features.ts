import type { SeedFeature } from './features';

export const VENTURE_FEATURES: SeedFeature[] = [
  {
    slug: 'pickeat',
    order: 2,
    title: 'pickEat, 전통시장 장보기 서비스의 v1과 v2',
    description:
      '온라인 최저가 비교로 시작한 서비스를, 처음 질문으로 돌아가 "시장 안에서 무엇을 어디서 파는가"로 다시 설계하고, 1기 탈락 뒤 직접 멘토를 찾아가 B2G 방향과 상도시장을 얻기까지의 과정입니다.',
    iconName: 'ShoppingBasket',
    category: 'Fullstack',
    techStack: [
      'Express 5',
      'Prisma',
      'MySQL 8',
      'Next.js 16',
      'React 19',
      'Tailwind 4',
      'TanStack Query',
      'Docker Compose',
      'GitHub Actions',
      'AWS EC2'
    ],
    status: 'Archived',
    overview:
      '전통시장 장보기의 불편을 줄이기 위해 만든 서비스입니다. v1의 가격 비교에서 v2의 시장 지도와 상품 탐색으로 방향을 바꿨고, 이후 [다시장](/projects/dasijang)으로 이어졌습니다.',
    period: '2026.03 ~ 2026.09',
    team: '2인 팀 / 서비스 방향 공동 기획, 기능 기획, 설계, 개발 단독'
  },
  {
    slug: 'dasijang',
    order: 1,
    title: '다시장, 혼자서 팀처럼 개발한 전통시장 장보기 서비스',
    description:
      '상인이 사진이나 짧은 글로 상품을 올리고 손님이 시장 지도에서 가게를 찾는 서비스입니다. 개발을 혼자 맡으면서 AI 에이전트의 구현, 리뷰, 검증 역할을 나눴습니다.',
    iconName: 'Store',
    category: 'Fullstack',
    techStack: ['Next.js 16', 'React 19', 'NestJS 11', 'Prisma', 'MySQL', 'BullMQ', 'Expo', 'Docker', 'GitHub Actions'],
    status: 'In Progress',
    overview: `상인이 사진을 올리거나 한 줄로 상품 정보를 적으면 AI가 초안을 만듭니다. 상인이 내용을 확인해 공개하면 손님은 상품을 검색해 가격을 확인하고 시장 지도에서 가게 위치를 볼 수 있습니다. 시장 관리자는 가게를 등록하고 상인을 초대하거나 잘못된 정보에 대한 제보를 처리할 수 있습니다.`,
    period: '2026.09 ~ 현재',
    team: '2인 팀 / 서비스 방향 공동 기획, 세부 기능 기획 대부분과 설계, 개발, 배포 담당'
  }
];
