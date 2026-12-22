import { describe, expect, it } from 'vitest';

import { formatKoreanDate, formatKoreanPeriod } from './format-date';

describe('formatKoreanPeriod', () => {
  it.each([
    ['2026.09 – 현재', '2026년 9월 – 현재'],
    ['2023.06 – 2023.10', '2023년 6월 – 10월'],
    ['2023.12 – 2024.10', '2023년 12월 – 2024년 10월'],
    ['2026.05', '2026년 5월'],
    ['2023-10', '2023년 10월'],
    ['2026-08-20', '2026년 8월 20일'],
    ['2026.04 (3주 ~ 4주)', '2026년 4월 (3주 ~ 4주)']
  ])('%s를 %s로 쓴다', (input, expected) => {
    expect(formatKoreanPeriod(input)).toBe(expected);
  });

  it('쉬었다가 다시 한 기간은 나뉜 채로 보인다', () => {
    expect(formatKoreanPeriod('2024.11 – 2025.10 / 2026.06 – 2026.08')).toBe(
      '2024년 11월 – 2025년 10월 / 2026년 6월 – 8월'
    );
  });

  it('날짜로 읽을 수 없는 표기는 바꾸지 않는다', () => {
    expect(formatKoreanPeriod('운영 유지보수 과정')).toBe('운영 유지보수 과정');
    expect(formatKoreanPeriod('2026년 9월 v2 종료 기준')).toBe('2026년 9월 v2 종료 기준');
    expect(formatKoreanPeriod('버전 2024.13')).toBe('버전 2024.13');
  });
});

describe('formatKoreanDate', () => {
  it('UTC 자정으로 적은 날짜가 시간대 때문에 밀리지 않는다', () => {
    expect(formatKoreanDate('2026-09-04T00:00:00.000Z')).toBe('2026년 9월 4일');
    expect(formatKoreanDate(new Date('2026-12-10'))).toBe('2026년 12월 10일');
  });
});
