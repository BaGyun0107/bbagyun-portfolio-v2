import { describe, expect, it } from 'vitest';

import { getFeatureDisplay } from './feature-display';

import { getAllFeatures, getFeatureDetailBySlug } from '.';

describe('작업물의 짧은 문구', () => {
  it.each(getAllFeatures().map(({ slug }) => slug))('%s에 빈 문구가 없고 대표 지표가 실제 지표를 가리킨다', (slug) => {
    const display = getFeatureDisplay(slug);
    const highlights = getFeatureDetailBySlug(slug)?.highlights ?? [];
    if (!display) throw new Error(`${slug}의 짧은 문구가 없습니다.`);

    const { heroMetrics, ...texts } = display;
    for (const [field, text] of Object.entries(texts)) expect(text.trim(), field).not.toBe('');

    expect(heroMetrics.length).toBeGreaterThan(0);
    expect(heroMetrics.length).toBeLessThanOrEqual(2);
    for (const metric of heroMetrics) {
      const source = highlights.find(({ id }) => id === metric.id);

      expect(source, metric.id).toBeDefined();
      // 줄인 값은 원래 값의 앞부분이어야 하고, 뺀 내용은 덧붙임으로 남아야 한다.
      if (metric.value) {
        expect(source?.value.startsWith(metric.value), metric.id).toBe(true);
        expect(source?.value, metric.id).toContain(metric.note);
      }
    }
  });
});
