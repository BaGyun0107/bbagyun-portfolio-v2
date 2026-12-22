import { describe, expect, it } from 'vitest';

import { getCareerYear } from './career';

describe('getCareerYear', () => {
  it('입사 첫 해에는 1년 차를 반환한다', () => {
    expect(getCareerYear(new Date(2023, 3, 1))).toBe(1);
    expect(getCareerYear(new Date(2024, 2, 31))).toBe(1);
  });

  it('입사월이 지날 때마다 연차가 올라간다', () => {
    expect(getCareerYear(new Date(2024, 3, 1))).toBe(2);
    expect(getCareerYear(new Date(2026, 2, 31))).toBe(3);
    expect(getCareerYear(new Date(2026, 3, 1))).toBe(4);
    expect(getCareerYear(new Date(2026, 11, 21))).toBe(4);
  });

  it('입사 이전 날짜에도 최소 1년 차를 반환한다', () => {
    expect(getCareerYear(new Date(2022, 0, 1))).toBe(1);
  });
});
