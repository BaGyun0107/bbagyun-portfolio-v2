const PERIOD_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const SERIES_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * 검사할 회고 후보다. 타입이 막는 필드(`studySlug`, `editorial`, `visual`)가 런타임에 섞여 들어와도
 * 잡을 수 있게 느슨하게 받는다.
 */
export type RetrospectiveCandidate = { slug: string } & Record<string, unknown>;

export type SeriesCandidate = { id?: unknown; title?: unknown; summary?: unknown };

export type RetrospectiveValidationInput = {
  retrospectives: readonly RetrospectiveCandidate[];
  series: readonly SeriesCandidate[];
  featureSlugs: ReadonlySet<string>;
  /** 기존 인사이트 slug와 별칭. 회고 slug는 이들과 겹칠 수 없다 */
  takenInsightSlugs: ReadonlySet<string>;
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isFilledText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;

const isPresent = (value: unknown): boolean => value !== undefined && value !== null;

const toYearMonth = (date: unknown): string | null => {
  const parsed = date instanceof Date ? date : typeof date === 'string' ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return null;

  // 쓴 날은 UTC 자정으로 적으므로 실행 환경의 시간대에 따라 달이 바뀌지 않게 UTC로 읽는다.
  return parsed.toISOString().slice(0, 7);
};

const validateSeries = (series: readonly SeriesCandidate[]): string[] => {
  const errors: string[] = [];
  const seenIds = new Set<string>();

  series.forEach((entry, index) => {
    const id = isFilledText(entry.id) ? entry.id : null;
    const key = id ?? `#${index + 1}`;

    if (!id || !isFilledText(entry.title) || !isFilledText(entry.summary)) errors.push(`series-missing-text:${key}`);
    if (!id) return;

    if (!SERIES_ID_PATTERN.test(id)) errors.push(`invalid-series-id:${id}`);
    if (seenIds.has(id)) errors.push(`duplicate-series-id:${id}`);
    seenIds.add(id);
  });

  return errors;
};

const validatePeriod = (slug: string, period: unknown, date: unknown): string[] => {
  if (
    !isRecord(period) ||
    typeof period.start !== 'string' ||
    typeof period.end !== 'string' ||
    !PERIOD_PATTERN.test(period.start) ||
    !PERIOD_PATTERN.test(period.end)
  ) {
    return [`invalid-period-format:${slug}`];
  }

  // 'YYYY-MM'은 자릿수가 고정이라 문자열 비교가 시간 순서와 같다.
  if (period.start > period.end) return [`period-start-after-end:${slug}`];

  const writtenMonth = toYearMonth(date);
  if (writtenMonth && period.end > writtenMonth) return [`period-end-after-written-date:${slug}`];

  return [];
};

/**
 * 회고 집합을 기존 인사이트 이관 집합과 따로 검사한다. 빈 배열이 통과다.
 * 오류는 `<code>:<회고 slug 또는 연재 id>` 모양이다.
 */
export const validateRetrospectiveSet = ({
  retrospectives,
  series,
  featureSlugs,
  takenInsightSlugs
}: RetrospectiveValidationInput): string[] => {
  const errors = validateSeries(series);
  const seriesIds = new Set(series.map(({ id }) => id).filter(isFilledText));
  const seenSlugs = new Set<string>();
  const duplicatedSlugs = new Set<string>();
  const episodesBySeries = new Map<string, number[]>();
  const seriesWithInvalidEpisode = new Set<string>();

  for (const candidate of retrospectives) {
    const { slug } = candidate;
    const metadata = isRecord(candidate.retrospective) ? candidate.retrospective : {};

    if (seenSlugs.has(slug) || takenInsightSlugs.has(slug)) duplicatedSlugs.add(slug);
    seenSlugs.add(slug);

    if (!isFilledText(candidate.featureSlug)) errors.push(`missing-feature-source:${slug}`);
    else if (!featureSlugs.has(candidate.featureSlug)) errors.push(`unknown-feature-source:${slug}`);

    if (isPresent(candidate.studySlug)) errors.push(`conflicting-study-source:${slug}`);
    if (isPresent(candidate.editorial)) errors.push(`retrospective-has-editorial:${slug}`);
    if (isPresent(candidate.visual)) errors.push(`retrospective-has-visual:${slug}`);

    const seriesId = isFilledText(metadata.seriesId) && seriesIds.has(metadata.seriesId) ? metadata.seriesId : null;
    if (!seriesId) errors.push(`unknown-series:${slug}`);

    const episode = metadata.episode;
    if (typeof episode !== 'number' || !Number.isInteger(episode) || episode < 1) {
      errors.push(`invalid-episode-number:${slug}`);
      if (seriesId) seriesWithInvalidEpisode.add(seriesId);
    } else if (seriesId) {
      episodesBySeries.set(seriesId, [...(episodesBySeries.get(seriesId) ?? []), episode]);
    }

    errors.push(...validatePeriod(slug, metadata.period, candidate.date));
  }

  errors.push(...Array.from(duplicatedSlugs, (slug) => `duplicate-insight-slug:${slug}`));

  for (const [seriesId, episodes] of episodesBySeries) {
    // 잘못된 편 번호가 이미 보고된 연재는 그 편 때문에 생긴 빈틈을 다시 보고하지 않는다.
    if (seriesWithInvalidEpisode.has(seriesId)) continue;

    const unique = new Set(episodes);
    if (unique.size !== episodes.length) errors.push(`series-episode-duplicate:${seriesId}`);
    if (Math.max(...unique) !== unique.size) errors.push(`series-episode-gap:${seriesId}`);
  }

  return errors;
};

/** `2026-04`~`2026-05`는 `2026.04 – 2026.05`, 한 달이면 `2026.05`로 쓴다. */
export const formatRetrospectivePeriod = ({ start, end }: { start: string; end: string }): string => {
  const toLabel = (yearMonth: string) => yearMonth.replace('-', '.');

  return start === end ? toLabel(start) : `${toLabel(start)} – ${toLabel(end)}`;
};

/**
 * 쓴 날을 `YYYY.MM.DD`로 쓴다.
 * 쓴 날은 UTC 자정으로 적으므로 보는 곳의 시간대에 따라 하루가 밀리지 않게 UTC로 읽는다.
 */
export const formatRetrospectiveWrittenDate = (date: Date | string): string =>
  new Date(date).toISOString().slice(0, 10).replace(/-/g, '.');
