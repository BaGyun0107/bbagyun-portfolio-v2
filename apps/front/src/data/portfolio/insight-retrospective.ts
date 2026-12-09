import type { InsightImageSourceKind } from './types/insight.dto';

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
  /**
   * 공개 폴더에 이미지 파일이 있는지 확인한다. 주면 본문 이미지마다 부르고, 안 주면 파일은 확인하지 않는다.
   * 작업물 폴더 밖의 `src`로는 부르지 않는다.
   */
  imageFileExists?: (src: string) => boolean;
};

const IMAGE_SOURCE_KINDS: ReadonlySet<unknown> = new Set<InsightImageSourceKind>([
  'app-screen',
  'user-flow',
  'document',
  'figjam',
  'photo'
]);

// 대체 텍스트, src, 선택적인 제목 순서다. src는 꺾쇠로 감쌀 수 있다.
const MARKDOWN_IMAGE_PATTERN = /!\[([^\]]*)\]\(\s*<?([^\s)>]*)>?(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
const REFERENCE_IMAGE_PATTERN = /!\[[^\]]*\]\[[^\]]*\]/;
const HTML_IMAGE_PATTERN = /<img\b/i;

/** 코드 예시로 적은 이미지 문법은 화면에 그림으로 나오지 않으므로 검사 대상에서 뺀다. */
const stripCode = (content: string): string =>
  content.replace(/^(```|~~~)[\s\S]*?^\1[^\n]*$/gm, '').replace(/`[^`\n]*`/g, '');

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
 * 본문 Markdown 이미지와 공개 확인 기록이 `src`로 일대일로 맞는지 본다.
 * 한 글의 여러 이미지가 같은 규칙을 어겨도 오류 코드는 글마다 한 번만 낸다.
 */
const validateImages = (
  candidate: RetrospectiveCandidate,
  images: unknown,
  imageFileExists: RetrospectiveValidationInput['imageFileExists']
): string[] => {
  const { slug } = candidate;
  const errors = new Set<string>();
  const content = stripCode(typeof candidate.content === 'string' ? candidate.content : '');
  const bodyImages = Array.from(content.matchAll(MARKDOWN_IMAGE_PATTERN), ([, alt, src]) => ({ alt, src }));
  const records = Array.isArray(images) ? images.filter(isRecord) : [];
  const folder = isFilledText(candidate.featureSlug) ? `/retrospectives/${candidate.featureSlug}/` : null;

  // 작업물 도식 폴더나 다른 작업물의 그림을 그대로 다시 쓰지 못하게 그 작업물의 회고 폴더로 묶는다.
  const isInsideFeatureFolder = (src: unknown): src is string =>
    typeof src === 'string' &&
    folder !== null &&
    src.startsWith(folder) &&
    src.length > folder.length &&
    !src.split('/').includes('..');

  if (HTML_IMAGE_PATTERN.test(content)) errors.add(`raw-html-image:${slug}`);
  // 참조형 이미지는 src가 본문 다른 곳에 있어 기록과 맞출 수 없다.
  if (REFERENCE_IMAGE_PATTERN.test(content)) errors.add(`image-missing-disclosure:${slug}`);

  for (const { alt, src } of bodyImages) {
    const matched = records.filter((record) => record.src === src);

    if (alt.trim().length === 0) errors.add(`image-missing-alt:${slug}`);
    else if (matched.length === 1 && matched[0].alt !== alt) errors.add(`image-alt-mismatch:${slug}`);
    if (matched.length !== 1) errors.add(`image-missing-disclosure:${slug}`);

    if (!isInsideFeatureFolder(src)) errors.add(`image-src-outside-feature-folder:${slug}`);
    else if (imageFileExists && !imageFileExists(src)) errors.add(`image-file-missing:${slug}`);
  }

  const bodySources = new Set(bodyImages.map(({ src }) => src));
  for (const record of records) {
    if (record.ownerApproved !== true) errors.add(`image-not-owner-approved:${slug}`);
    if (!IMAGE_SOURCE_KINDS.has(record.sourceKind)) errors.add(`image-invalid-source-kind:${slug}`);
    if (typeof record.src !== 'string' || !bodySources.has(record.src)) errors.add(`image-disclosure-orphan:${slug}`);
    if (!isInsideFeatureFolder(record.src)) errors.add(`image-src-outside-feature-folder:${slug}`);
  }

  return [...errors];
};

/**
 * 회고 집합을 기존 인사이트 이관 집합과 따로 검사한다. 빈 배열이 통과다.
 * 오류는 `<code>:<회고 slug 또는 연재 id>` 모양이다.
 */
export const validateRetrospectiveSet = ({
  retrospectives,
  series,
  featureSlugs,
  takenInsightSlugs,
  imageFileExists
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
    errors.push(...validateImages(candidate, metadata.images, imageFileExists));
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
