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

test.describe('연재가 추가된 공개 화면에서 기존 목록 유지', () => {
  test('기술 글 17편은 그대로이며 보관함에는 회고를 포함한다', async ({ page }) => {
    await page.goto('/insights');
    const list = page.getByRole('main');

    await expect(list.getByRole('heading', { level: 1, name: '인사이트', exact: true })).toBeVisible();
    await expect(list.getByRole('tab', { name: /회고 연재/ })).toContainText('11');

    const listedInsights = await list
      .getByRole('tabpanel')
      .locator('a[href^="/insights/"]')
      .filter({ has: page.getByRole('heading', { level: 3 }) })
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(listedInsights).toEqual(TECHNICAL_INSIGHT_SLUGS.map((slug) => `/insights/${slug}`));

    for (const slug of PROJECT_SLUGS) {
      await page.goto(`/projects/${slug}`);
      const detail = page.getByRole('main');

      await expect(detail.getByRole('heading', { level: 1 }), slug).toBeVisible();
      await expect(detail.getByText('이 작업의 회고'), slug).toHaveCount(0);
      await expect(detail.getByText('회고 연재', { exact: true }), slug).toHaveCount(0);
    }

    await page.goto('/insights/archive');
    const archive = page.getByRole('main');
    await expect(archive.getByRole('heading', { level: 1, name: '아카이브', exact: true })).toBeVisible();
    await expect(archive.locator('a[href^="/insights/"]')).toHaveCount(TECHNICAL_INSIGHT_SLUGS.length + 11);
    await expect(archive.getByText('회고', { exact: true })).toHaveCount(11);

    await page.goto('/insights/tags');
    const tags = page.getByRole('main');
    await expect(tags.getByRole('heading', { level: 1, name: '태그', exact: true })).toBeVisible();
    await expect(tags.getByRole('link', { name: /모두의창업/ })).toBeVisible();

    await page.goto('/insights/tags?tag=Architecture');
    const taggedList = page.getByRole('main');
    await expect(taggedList.getByRole('heading', { level: 1 })).toHaveText('Architecture 7편');
    await expect(taggedList.getByText('회고', { exact: true })).toHaveCount(0);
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
