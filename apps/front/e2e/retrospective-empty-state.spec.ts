import { expect, test } from '@playwright/test';

const TECHNICAL_INSIGHT_SLUGS = [
  'config-driven-architecture-react',
  'context-api-encapsulation-and-router-level-isolation',
  'json-outbox-pattern-for-settlement',
  'socketio-realtime-architecture-and-reliability',
  'jenkins-retirement-and-github-actions-migration',
  'codi-harness-dx-platform-design',
  'vercel-team-plan-bypass-and-serverless-cost-analysis',
  'infisical-centralized-secrets-and-spof-defense',
  'cloudflare-tunnel-zero-trust-cicd-and-troubleshooting',
  'ai-vibe-coding',
  'nestjs-middleware-vs-guard-tradeoff',
  'nextjs-nestjs-domain-separation-and-bff',
  'https-and-plaintext-password-transmission',
  'logging-decoupling-and-buffering-in-external-api-systems',
  'optimizing-770k-text-search-in-rdbms',
  'spa-api-key-exposure-and-bff-architecture',
  'sso-authentication-and-soft-fk'
] as const;

const PROJECT_SLUGS = [
  'codi-harness-dx-platform',
  'the-siena-golf-reservation',
  'hotel-reservation-platform',
  'integrated-reservation-platform',
  'hipass-b2b-platform',
  'integrated-sso-server',
  'blackstone-belleforet-resort',
  'hanmaum-science-institute'
] as const;

const RECENT_INSIGHT_TITLES = [
  'Config 이후의 경계: 멀티플랫폼 React를 core·rsConfig·platform으로 나눈 이유',
  'Props Drilling을 줄이기 위해 예약 Context의 생명주기를 라우터에 둔 이유',
  '정산 상태는 DB에, 재처리 입력은 JSON에 둔 이유'
] as const;

test.describe('회고형이 없는 공개 화면', () => {
  test('연재 카드·회고 연표·회고 표시가 없고 기술 글 17편과 홈 숫자가 그대로다 @critical', async ({ page }) => {
    await page.goto('/insights');
    const list = page.getByRole('main');

    await expect(list.getByRole('heading', { level: 1, name: '인사이트', exact: true })).toBeVisible();
    await expect(list.getByText('회고 연재', { exact: true })).toHaveCount(0);
    await expect(list.getByText('연표 보기')).toHaveCount(0);
    await expect(list.getByText('처음부터 읽기')).toHaveCount(0);
    await expect(list.getByText('회고', { exact: true })).toHaveCount(0);
    await expect(list.getByText(/예정|준비 중/)).toHaveCount(0);
    await expect(list.locator('details')).toHaveCount(0);

    const listedInsights = await list
      .locator('a[href^="/insights/"]')
      .filter({ has: page.getByRole('heading', { level: 2 }) })
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(listedInsights).toEqual(TECHNICAL_INSIGHT_SLUGS.map((slug) => `/insights/${slug}`));

    for (const slug of PROJECT_SLUGS) {
      await page.goto(`/projects/${slug}`);
      const detail = page.getByRole('main');

      await expect(detail.getByRole('heading', { level: 1 }), slug).toBeVisible();
      await expect(detail.getByText('이 프로젝트의 회고'), slug).toHaveCount(0);
      await expect(detail.getByText('회고 연재', { exact: true }), slug).toHaveCount(0);
    }

    await page.goto('/insights/archive');
    const archive = page.getByRole('main');
    await expect(archive.getByRole('heading', { level: 1, name: '아카이브', exact: true })).toBeVisible();
    await expect(archive.locator('a[href^="/insights/"]')).toHaveCount(TECHNICAL_INSIGHT_SLUGS.length);
    await expect(archive.getByText('회고', { exact: true })).toHaveCount(0);

    await page.goto('/insights/tags');
    const tags = page.getByRole('main');
    await expect(tags.getByRole('heading', { level: 1, name: '태그', exact: true })).toBeVisible();
    await expect(tags.getByText('회고', { exact: true })).toHaveCount(0);

    await page.goto('/insights/tags?tag=Architecture');
    const taggedList = page.getByRole('main');
    await expect(taggedList.getByText('(7개의 게시물)')).toBeVisible();
    await expect(taggedList.getByText('회고', { exact: true })).toHaveCount(0);

    await page.goto('/');
    const home = page.getByRole('main');
    await expect(home.locator('[data-slot="card"]').filter({ hasText: '인사이트 갯수' })).toContainText(
      String(TECHNICAL_INSIGHT_SLUGS.length)
    );
    const recentSection = home.locator('section').filter({
      has: page.getByRole('heading', { level: 2, name: '최근 인사이트', exact: true })
    });
    await expect(recentSection.getByRole('heading', { level: 3 })).toHaveText([...RECENT_INSIGHT_TITLES]);
    await expect(home.getByText('회고 연재', { exact: true })).toHaveCount(0);
  });

  for (const width of [320, 768, 1024, 1440]) {
    test(`${width}px에서 목록·작업물 상세·기존 인사이트 상세에 문서 전체 가로 넘침이 없다`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });

      for (const path of [
        '/insights',
        '/insights/archive',
        '/insights/tags',
        '/projects/codi-harness-dx-platform',
        '/projects/hanmaum-science-institute',
        '/insights/config-driven-architecture-react',
        '/insights/vercel-team-plan-bypass-and-serverless-cost-analysis',
        '/insights/ai-vibe-coding'
      ]) {
        await page.goto(path);
        await expect(page.getByRole('main').getByRole('heading', { level: 1 }), path).toBeVisible();

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, path).toBeLessThanOrEqual(1);
      }
    });
  }
});
