import { expect, test } from '@playwright/test';

const PROJECT_SLUGS = [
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
];
const STATIC_PATHS = [
  '/',
  '/projects',
  '/insights',
  '/insights/archive',
  '/insights/tags',
  '/insights/tags?tag=Architecture',
  '/study',
  '/study/ai-dx-harness-starter-kit',
  '/about',
  '/contact'
];
const PROJECT_PATHS = PROJECT_SLUGS.map((slug) => `/projects/${slug}`);

const getInsightPaths = async (request: import('@playwright/test').APIRequestContext): Promise<string[]> => {
  const html = await (await request.get('/insights')).text();

  return [...new Set(Array.from(html.matchAll(/href="(\/insights\/[a-z0-9-]+)"/g), ([, path]) => path))].filter(
    (path) => !/\/(archive|tags)$/.test(path)
  );
};

test('모든 공개 주소가 열리고 자기 제목과 설명을 가진다', async ({ request }) => {
  test.setTimeout(90_000);
  const insightPaths = await getInsightPaths(request);
  expect(insightPaths).toHaveLength(28);
  const titles = new Map<string, string>();

  for (const path of [...STATIC_PATHS, ...PROJECT_PATHS, ...insightPaths]) {
    const response = await request.get(path);
    const html = await response.text();
    expect(response.status(), path).toBe(200);
    expect(html, path).toMatch(/<meta name="description" content="[^"]+"/);
    expect(html.match(/<h1/g), path).toHaveLength(1);
    // 본문이 뒤늦게 채워지는 조각으로 오면 스크립트가 돌기 전에는 보이지 않는다. 요청할 때 만드는 태그만 예외다.
    if (!path.startsWith('/insights/tags')) expect(html, path).not.toMatch(/hidden="" id="S:/);
    // 직접 치기 어려운 가운뎃점은 본문, 정보 줄, 읽어 주는 이름 어디에도 쓰지 않는다.
    expect(html.replace(/<script[\s\S]*?<\/script>/g, '').match(/.{0,30}·.{0,30}/g) ?? [], path).toEqual([]);
    if (path.includes('?')) continue;

    const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
    expect(titles.get(title), `${path}의 제목 '${title}'`).toBeUndefined();
    titles.set(title, path);
  }
});

test('없는 주소는 404와 되돌아갈 링크를 보인다', async ({ page }) => {
  for (const path of ['/nope', '/projects/nope', '/study/nope', '/insights/nope']) {
    const response = await page.goto(path);

    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: '페이지를 찾을 수 없습니다.' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '주요 메뉴' })).toHaveCount(1);
    await expect(page.getByRole('link', { name: '메인으로' })).toHaveAttribute('href', '/');
  }
});

for (const width of [320, 390, 768, 1024, 1440, 1920, 2560]) {
  test(`${width}px에서 모든 틀의 화면에 가로 넘침이 없다`, async ({ page, request }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      ...STATIC_PATHS,
      ...PROJECT_PATHS,
      ...(await getInsightPaths(request)),
      '/insights#series',
      '/nope'
    ]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        path
      ).toBeLessThanOrEqual(1);
    }
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`${colorScheme} 화면의 모든 글자가 바탕과 4.5:1 이상 대비된다`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const path of [
      ...STATIC_PATHS,
      '/projects/dasijang',
      '/projects/integrated-reservation-platform',
      '/insights/json-outbox-pattern-for-settlement',
      '/insights/infisical-centralized-secrets-and-spof-defense',
      '/insights/modu-startup-journey-8',
      '/nope'
    ]) {
      await page.goto(path);
      const low = await page.evaluate(() => {
        const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const toRgba = (color: string) => {
          context.clearRect(0, 0, 1, 1);
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data];
        };
        const toLuminance = ([red, green, blue]: number[]) =>
          [red, green, blue]
            .map((channel) => channel / 255)
            .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
            .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
        const getBackground = (element: Element) => {
          for (let current: Element | null = element; current; current = current.parentElement) {
            const background = toRgba(getComputedStyle(current).backgroundColor);
            if (background[3] > 200) return background;
          }
          return [255, 255, 255];
        };

        return [...document.querySelectorAll('body *')]
          .filter(
            (element) =>
              !element.closest('svg, nextjs-portal') &&
              [...element.childNodes].some(({ nodeType, textContent }) => nodeType === 3 && textContent?.trim()) &&
              element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
          )
          .flatMap((element) => {
            const [text, background] = [
              toLuminance(toRgba(getComputedStyle(element).color)),
              toLuminance(getBackground(element))
            ];
            const ratio = (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);

            return ratio < 4.5 ? [`${ratio.toFixed(2)} ${element.textContent?.trim().slice(0, 30)}`] : [];
          });
      });
      expect(low, path).toEqual([]);
    }
  });
}

test('본문과 목록 끝의 글 링크가 링크 색이나 밑줄로 구분된다', async ({ page }) => {
  for (const path of [
    '/projects/dasijang',
    '/projects/codi-harness-dx-platform',
    '/insights/json-outbox-pattern-for-settlement',
    '/insights/modu-startup-journey-6',
    '/study/ai-dx-harness-starter-kit',
    '/about',
    '/contact'
  ]) {
    await page.goto(path);
    const plain = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--link)';
      document.body.append(probe);
      const linkColor = getComputedStyle(probe).color;
      probe.remove();

      return [...document.querySelectorAll('main :is(p, li, dd) a')]
        .filter((link) => !link.closest('nav') && !link.querySelector('span, h3') && link.checkVisibility())
        .filter((link) => {
          const style = getComputedStyle(link);
          return style.color !== linkColor && !style.textDecorationLine.includes('underline');
        })
        .map((link) => link.textContent);
    });
    expect(plain, path).toEqual([]);
  }
});

test('인사이트 목록의 태그는 쉼표로 잇고 읽는 시간 앞에서 빗금으로 나눈다', async ({ page }) => {
  await page.goto('/insights');
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Bastion 구조로 발전시킨 기록입니다' }).first()
  ).toContainText(
    'DevOps, Security, Cloudflare Tunnel, Zero Trust, GitHub Actions, Troubleshooting / 10분, 프로젝트 사례형'
  );
});

test('소개와 인사이트의 프로필 사진이 실제로 그려진다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/about', '/insights']) {
    await page.goto(path);
    const photo = page.locator('main img[src*="avatar"]');
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth), path).toBeGreaterThan(0);
  }
});

test('공부는 목록에서 상세로, 상세에서 제목에 맞는 글로 이어진다', async ({ page }) => {
  await page.goto('/study');
  await page.getByRole('link', { name: /DX 하네스 v1 PoC/ }).click();
  await expect(page).toHaveURL('/study/ai-dx-harness-starter-kit');
  await expect(page.locator('article h2')).toHaveText([
    '도입 배경 및 목표',
    '핵심 챌린지 및 문제 해결',
    '공부 회고',
    '공부 후 적용 기준'
  ]);

  for (const [name, slug] of [
    ['GitHub Actions 전환보다 중요했던 배포 단위 재설계', 'jenkins-retirement-and-github-actions-migration'],
    ['Cloudflare Tunnel만으로는 배포 경계가 완성되지 않는다', 'cloudflare-tunnel-zero-trust-cicd-and-troubleshooting']
  ]) {
    await expect(page.getByRole('link', { name })).toHaveAttribute('href', `/insights/${slug}`);
  }
});

test('메인에서 작업물, 인사이트, 문의까지 키보드만으로 간다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const main = page.getByRole('main');

  for (const target of [
    main.getByRole('link', { name: '작업물 보기' }),
    main.locator('[data-works-grid] a').last(),
    main.getByRole('link', { name: '기술 글 17편 모두 보기' }),
    main.getByRole('link', { name: 'pus1789@gmail.com' })
  ]) {
    for (let step = 0; step < 40; step += 1) {
      await page.keyboard.press('Tab');
      if (await target.evaluate((element) => element === document.activeElement)) break;
    }
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
  }
});
