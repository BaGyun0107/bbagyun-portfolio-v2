const DATE_PATTERN = /(?<![\d.])(\d{4})[.-](0[1-9]|1[0-2])(?:[.-](0[1-9]|[12]\d|3[01]))?(?![\d.-])/g;
const SAME_YEAR_RANGE_PATTERN = /(\d{4}년 )(\d{1,2}월(?: \d{1,2}일)?) – \1/g;

/**
 * `2023.06 – 2023.10`처럼 적은 기간과 기준 시점을 `2023년 6월 – 10월`로 쓴다.
 * `/`로 나뉜 기간은 쉬었던 때가 드러나도록 합치지 않고, 날짜로 읽을 수 없는 표기는 그대로 돌려준다.
 */
export const formatKoreanPeriod = (value: string): string =>
  value
    .replace(DATE_PATTERN, (_, year: string, month: string, day?: string) =>
      [`${year}년`, `${Number(month)}월`, day ? `${Number(day)}일` : null].filter(Boolean).join(' ')
    )
    .replace(SAME_YEAR_RANGE_PATTERN, '$1$2 – ');

/** 쓴 날은 UTC 자정으로 적으므로 보는 곳의 시간대에 따라 하루가 밀리지 않게 UTC로 읽는다. */
export const formatKoreanDate = (date: Date | string): string => {
  const value = new Date(date);

  return `${value.getUTCFullYear()}년 ${value.getUTCMonth() + 1}월 ${value.getUTCDate()}일`;
};

/** `6 min`을 `6분`으로 쓴다. 다른 모양이면 그대로 돌려준다. */
export const formatReadTime = (value: string): string => value.replace(/^(\d+)\s*min$/, '$1분');

/** 월별 묶음의 제목. 예: `2026년 9월` */
export const formatKoreanMonth = (date: Date | string): string => {
  const value = new Date(date);

  return `${value.getUTCFullYear()}년 ${value.getUTCMonth() + 1}월`;
};
