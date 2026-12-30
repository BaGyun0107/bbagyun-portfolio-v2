import { describe, expect, it } from 'vitest';

import { getMainFlowSteps } from '@/components/projects/ProjectSwimlane';
import { getAllFeatures, getFeatureDetailBySlug } from '@/data/portfolio';

import { groupFlowBranches } from './flow-groups';

const steps = ['a', 'b', 'c', 'd'].map((id) => ({ id }));

describe('groupFlowBranches', () => {
  it('한 단계에서 갈라진 이웃만 묶고 이어지는 단계는 나눠 둔다', () => {
    const links = [
      { from: 'a', to: 'b' },
      { from: 'a', to: 'c' },
      { from: 'b', to: 'd' },
      { from: 'c', to: 'd' }
    ];

    expect(groupFlowBranches(steps, links).map((group) => group.map(({ id }) => id))).toEqual([
      ['a'],
      ['b', 'c'],
      ['d']
    ]);
  });

  it('들어오는 선이 없는 단계끼리는 묶지 않는다', () => {
    expect(groupFlowBranches(steps, [])).toHaveLength(4);
  });

  it('호텔 흐름의 세 배치 위치를 하나의 갈래로 보인다', () => {
    const swimlane = getFeatureDetailBySlug('hotel-reservation-platform')?.swimlanes?.[0];
    if (!swimlane) throw new Error('호텔 흐름을 찾을 수 없습니다.');
    const groups = getMainFlowSteps(swimlane);

    expect(groups.map((group) => group.length)).toEqual([1, 1, 3, 1, 1, 1]);
    expect(groups[2].map(({ label }) => label)).toEqual([
      'core에 공통 동작 배치',
      'rsConfig에 값 배치',
      'platform에 화면과 로직 배치'
    ]);
  });

  it('건너뛸 수 있는 단계에만 조건을 붙인다', () => {
    const conditional = getAllFeatures().flatMap(({ slug }) =>
      (getFeatureDetailBySlug(slug)?.swimlanes ?? []).flatMap((swimlane) =>
        getMainFlowSteps(swimlane)
          .flat()
          .filter(({ condition }) => condition)
          .map(({ label, condition }) => [slug, label, condition])
      )
    );

    expect(conditional).toEqual([
      ['integrated-sso-server', 'Refresh Token 검증', '만료 + Refresh Token 있음'],
      ['integrated-sso-server', '로컬 토큰 갱신', '만료 + Refresh Token 있음']
    ]);
  });
});
