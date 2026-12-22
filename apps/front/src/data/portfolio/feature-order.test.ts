import { describe, expect, it } from 'vitest';

import { getAllFeatures, getFeatureNavigation } from '.';

describe('작업물 순서', () => {
  it('order는 1부터 작업물 수까지 빈틈과 중복 없는 정수다', () => {
    const orders = getAllFeatures().map(({ order }) => order);

    expect(orders).toEqual(orders.map((_, index) => index + 1));
  });

  it('목록과 상세 이동이 함께 쓰는 순서를 돌려준다', () => {
    expect(getAllFeatures().map(({ slug }) => slug)).toEqual([
      'dasijang',
      'pickeat',
      'codi-harness-dx-platform',
      'hotel-reservation-platform',
      'integrated-reservation-platform',
      'hipass-b2b-platform',
      'integrated-sso-server',
      'blackstone-belleforet-resort',
      'the-siena-golf-reservation',
      'hanmaum-science-institute'
    ]);
  });
});

describe('작업물 이동', () => {
  it('위치와 앞뒤 작업물을 돌려주고 끝과 처음을 잇는다', () => {
    const total = getAllFeatures().length;

    expect(getFeatureNavigation('dasijang')).toMatchObject({
      position: 1,
      total,
      prev: { slug: 'hanmaum-science-institute' },
      next: { slug: 'pickeat' }
    });
    expect(getFeatureNavigation('hanmaum-science-institute')).toMatchObject({
      position: total,
      prev: { slug: 'the-siena-golf-reservation' },
      next: { slug: 'dasijang' }
    });
    expect(getFeatureNavigation('unknown')).toBeNull();
  });
});
