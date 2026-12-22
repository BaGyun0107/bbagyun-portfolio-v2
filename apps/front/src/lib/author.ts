import { getCareerYear } from './career';

export const AUTHOR_NAME = '박윤신';

export const getAuthorIntroduction = (): string =>
  `예약, 결제, 정산, 인증처럼 데이터 정합성과 운영 안정성이 중요한 기능을 주로 설계해 온 ${getCareerYear()}년 차 백엔드 중심 풀스택 개발자입니다.`;
