// 이력서와 같은 기준으로, 입사월(2023.04)이 돌아올 때마다 연차를 올린다.
const CAREER_START = { year: 2023, monthIndex: 3 } as const;

/** 입사월 기준 연차(N년 차)를 반환한다. 입사 전 날짜에도 최소 1을 반환한다. */
export function getCareerYear(now: Date = new Date()): number {
  const elapsedMonths = (now.getFullYear() - CAREER_START.year) * 12 + (now.getMonth() - CAREER_START.monthIndex);
  return Math.max(1, Math.floor(elapsedMonths / 12) + 1);
}
