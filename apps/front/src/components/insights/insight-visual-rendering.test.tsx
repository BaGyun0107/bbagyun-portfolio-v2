import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { describe, expect, it } from 'vitest';

import {
  getAllInsights,
  type InsightBeforeAfterVisual,
  type InsightDataFlowVisual,
  type InsightVisual as InsightVisualData
} from '@/data/portfolio';

import { InsightVisual } from './InsightVisual';

const render = (visual: InsightVisualData) => renderToStaticMarkup(createElement(InsightVisual, { visual }));

const dataFlow: InsightDataFlowVisual = {
  id: 'settlement-retry',
  variant: 'data-flow',
  title: '정산 상태와 재처리 입력',
  question: '지급 판단 상태와 재처리 입력은 어디에 있는가?',
  textAlternative: 'DB 상태를 확인하고 JSON 입력으로 지급한 뒤 성공 항목은 제거하고 실패 항목은 보존해 재시도합니다.',
  nodes: [
    { id: 'state', label: 'DB PROCESSING', detail: '지급 판단 기준', role: 'state' },
    { id: 'payout', label: '지급 호출', detail: 'JSON 입력 사용', role: 'action' },
    { id: 'success', label: '성공 완료', detail: 'DB 완료와 JSON 제거', role: 'terminal' },
    { id: 'failure', label: '실패 보존', detail: 'JSON 유지', role: 'terminal' }
  ],
  edges: [
    { id: 'normal', from: 'state', to: 'payout', label: '정상', outcome: 'normal' },
    { id: 'success', from: 'payout', to: 'success', label: '성공', outcome: 'success' },
    { id: 'failure', from: 'payout', to: 'failure', label: '실패', outcome: 'failure' },
    { id: 'retry', from: 'failure', to: 'state', label: '재시도', outcome: 'retry' }
  ]
};

const beforeAfter: InsightBeforeAfterVisual = {
  id: 'room-scope',
  variant: 'before-after',
  title: 'Room 전달 범위 변화',
  question: '공용 Room에서 화원별 User Room으로 바꾸며 수신 대상은 어떻게 달라졌는가?',
  textAlternative:
    '변경 전에는 관련 화원과 무관 사용자가 공용 Room에 함께 있었고 변경 후에는 주문 관련 화원별 User Room만 전달 대상으로 삼았습니다.',
  panels: [
    {
      id: 'before',
      title: '변경 전',
      summary: '공용 Room은 관계없는 사용자까지 같은 전달 범위에 포함했습니다.',
      actors: [
        { id: 'server', label: 'Socket.io 서버', role: 'server' },
        { id: 'room', label: '공용 order_room', role: 'room' },
        { id: 'garden', label: '관련 화원', role: 'recipient' },
        { id: 'other', label: '무관 사용자', role: 'unrelated' }
      ],
      connections: [
        { id: 'server-room', from: 'server', to: 'room', label: 'broadcast', scope: 'overbroad' },
        { id: 'room-garden', from: 'room', to: 'garden', label: '수신', scope: 'intended' },
        { id: 'room-other', from: 'room', to: 'other', label: '불필요한 수신 범위', scope: 'overbroad' }
      ]
    },
    {
      id: 'after',
      title: '변경 후',
      summary: '관련 화원의 User Room만 전달 대상으로 선택했습니다.',
      actors: [
        { id: 'server', label: 'Socket.io 서버', role: 'server' },
        { id: 'room', label: 'user_<gardenId>', role: 'room' },
        { id: 'garden', label: '관련 화원', role: 'recipient' }
      ],
      connections: [
        { id: 'server-room', from: 'server', to: 'room', label: 'target emit', scope: 'intended' },
        { id: 'room-garden', from: 'room', to: 'garden', label: '관련 대상만', scope: 'intended' }
      ]
    }
  ]
};

describe('InsightVisual', () => {
  it('흐름은 질문과 설명 아래에 단계를 순서대로 보인다', () => {
    const html = render(dataFlow);

    expect(html).toContain(dataFlow.question);
    expect(html).toContain(dataFlow.textAlternative);
    expect(html).toContain('data-flow-steps');
    for (const { label, detail } of dataFlow.nodes) {
      expect(html).toContain(label);
      expect(html).toContain(detail);
    }
  });

  it('전후 비교는 두 상태의 제목과 요약을 보인다', () => {
    const html = render(beforeAfter);

    expect(html).toContain(beforeAfter.question);
    expect(html).toContain(beforeAfter.textAlternative);
    for (const { title, summary } of beforeAfter.panels) {
      expect(html).toContain(title);
      expect(html).toContain(summary);
    }
  });

  it('본문에 다 있는 내용이라 크게 보기를 두지 않는다', () => {
    const visuals = getAllInsights().flatMap(({ visual }) => (visual ? [visual] : []));

    expect(visuals).toHaveLength(6);
    for (const visual of visuals) expect(render(visual), visual.id).not.toMatch(/<button|크게 보기/);
  });
});

describe('호텔 예약 플랫폼 코드 경계 visual', () => {
  it('세 종류의 차이를 normal 관계로만 분류하고 동등한 텍스트 대안을 제공한다', () => {
    const insight = getAllInsights().find(({ slug }) => slug === 'config-driven-architecture-react');
    const visual = insight?.visual;

    expect(visual?.variant).toBe('data-flow');
    if (visual?.variant !== 'data-flow') return;

    expect(visual.question).toBe('공통 동작, 값 차이, 화면과 로직 차이는 각각 어디에 배치할 것인가?');
    expect(visual.nodes.map(({ label }) => label)).toEqual(
      expect.arrayContaining(['변경 요구', '차이 분류', 'core', 'rsConfig', 'platform'])
    );
    expect(visual.edges.every(({ outcome }) => outcome === 'normal')).toBe(true);
    expect(visual.textAlternative).toMatch(
      /공통 동작[^.]*core[^.]*값 차이[^.]*rsConfig[^.]*화면과 로직 차이[^.]*platform/i
    );
  });
});

describe('호텔 예약 플랫폼 예약 Context visual', () => {
  it('간접 props 전달과 라우터 경계의 직접 소비를 두 패널로 읽을 수 있게 제공한다', () => {
    const insight = getAllInsights().find(
      ({ slug }) => slug === 'context-api-encapsulation-and-router-level-isolation'
    );
    const visual = insight?.visual;

    expect(visual?.variant).toBe('before-after');
    if (visual?.variant !== 'before-after') return;

    expect(visual.panels.map(({ id }) => id)).toEqual(['before', 'after']);
    expect(visual.textAlternative).toMatch(
      /상위 상태 소유자[^.]*중간 컴포넌트[^.]*예약 단계[^.]*예약 라우터[^.]*ReservationProvider[^.]*useReservation/
    );
  });
});

describe('행사 호텔 예약·결제 인사이트 visual 확대 RED 계약', () => {
  const visualBySlug = (slug: string) => getAllInsights().find((insight) => insight.slug === slug)?.visual;

  it('Middleware/Guard visual은 승인된 before/after actor·connection과 동등한 text alternative를 제공한다', () => {
    const visual = visualBySlug('nestjs-middleware-vs-guard-tradeoff');

    expect(visual?.variant).toBe('before-after');
    if (visual?.variant !== 'before-after') return;

    expect(visual.question).toBe('당시의 인증과 권한 책임은 현재의 개선 판단과 요청 생명주기에서 어떻게 다른가?');
    expect(visual.textAlternative).toMatch(/AdminAuthMiddleware[^.]*req\.user[^.]*AdminLevelGuard/);
    expect(visual.textAlternative).toMatch(/공개 경로[^.]*Global Auth Guard[^.]*Permission Guard/);
    expect(visual.panels[0].actors.map(({ label }) => label)).toEqual([
      '관리자 요청',
      'AdminAuthMiddleware',
      'AdminLevelGuard',
      'Controller'
    ]);
    expect(visual.panels[1].actors.map(({ label }) => label)).toEqual([
      '요청',
      'Global Auth Guard',
      'Permission Guard',
      'Controller'
    ]);
    expect(visual.panels.flatMap(({ connections }) => connections.map(({ label }) => label)).join('\n')).toMatch(
      /token|cookie|CSRF|등급|공개 경로|권한/i
    );
  });

  it('BFF visual은 direct API cookie failure와 /bff reverse proxy·Cloudflare 경계를 분리한다', () => {
    const visual = visualBySlug('nextjs-nestjs-domain-separation-and-bff');

    expect(visual?.variant).toBe('before-after');
    if (visual?.variant !== 'before-after') return;

    expect(visual.question).toBe(
      '브라우저 직접 호출에서 reverse proxy 경계로 바뀌며 쿠키와 Cloudflare 문제는 어떻게 분리됐는가?'
    );
    expect(visual.textAlternative).toMatch(/A-domain\.com[^.]*api\.A-domain\.com[^.]*쿠키/);
    expect(visual.textAlternative).toMatch(
      /A-domain\.com[^.]*\/bff[^.]*Next\.js reverse proxy[^.]*Cloudflare[^.]*NestJS API/
    );
    expect(visual.panels[0].actors.map(({ label }) => label)).toEqual([
      'Browser(A-domain.com)',
      'api.A-domain.com',
      'NestJS API'
    ]);
    expect(visual.panels[1].actors.map(({ label }) => label)).toEqual([
      'Browser',
      'A-domain.com의 /bff',
      'Cloudflare',
      'NestJS API'
    ]);
  });

  it('HTTPS 글은 not-needed 판정이며 visual을 제공하지 않는다', () => {
    const https = getAllInsights().find(({ slug }) => slug === 'https-and-plaintext-password-transmission');
    expect(https?.editorial?.visualAssessment.decision).toBe('not-needed');
    expect(https?.visual).toBeNull();
  });
});
