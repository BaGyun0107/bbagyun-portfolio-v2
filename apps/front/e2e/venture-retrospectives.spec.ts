import { expect, test, type Locator, type Page } from '@playwright/test';

const seriesTitle = '모두의창업 도전기';
const episodePath = (episode: number) => `/insights/modu-startup-journey-${episode}`;

async function openWithKeyboard(page: Page, target: Locator, path: string) {
  await expect(target).toBeVisible();
  for (let step = 0; step < 65; step += 1) {
    if (await target.evaluate((link) => link === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(path);
}

test('작업물과 연재 11편을 오가고 5·6편 사이를 이어 읽는다 @critical', async ({ page }) => {
  test.setTimeout(120_000);

  await page.goto('/insights');
  const card = page.getByRole('region', { name: seriesTitle });
  await expect(card.getByText('총 11편')).toBeVisible();
  await card.getByText('연표 보기', { exact: true }).click();
  await expect(card.locator('ol a')).toHaveCount(11);
  await card.locator(`a[href="${episodePath(11)}"]`).click();
  await expect(page).toHaveURL(episodePath(11));
  await expect(page.getByRole('link', { name: /^다음 편/ })).toHaveCount(0);

  await page.goto('/insights');
  await openWithKeyboard(page, card.getByRole('link', { name: `${seriesTitle} 처음부터 읽기` }), episodePath(1));
  await expect(page.getByRole('link', { name: /^이전 편/ })).toHaveCount(0);

  for (const [project, start, end] of [
    ['pickeat', 1, 5],
    ['dasijang', 6, 11]
  ] as const) {
    const path = `/projects/${project}`;
    await page.goto('/projects');
    await page.getByRole('main').locator(`a[href="${path}"]`).click();
    await expect(page).toHaveURL(path);

    const timeline = page.getByRole('region', { name: '이 프로젝트의 회고' });
    await expect(timeline.getByRole('link')).toHaveCount(end - start + 1);
    if (project === 'dasijang') {
      await expect(page.getByRole('main').locator('img[src^="/projects/dasijang/"]')).toHaveCount(0);
    }
    for (let episode = start; episode <= end; episode += 1) {
      const link = timeline.locator(`a[href="${episodePath(episode)}"]`);
      if (episode === start) {
        await openWithKeyboard(page, link, episodePath(episode));
      } else {
        await link.click();
        await expect(page).toHaveURL(episodePath(episode));
      }
      await expect(page.getByText(`${episode}/11편`, { exact: true })).toBeVisible();
      await expect(page.getByText(/^쓴 날 /)).toBeVisible();
      await expect(page.getByText(/^회고 대상 시기 /).first()).toBeVisible();
      const origin = page.getByRole('link', { name: /^작업물: / });
      await expect(origin).toHaveAttribute('href', path);
      if (episode === start) {
        await openWithKeyboard(page, origin, path);
      } else {
        await origin.click();
        await expect(page).toHaveURL(path);
      }
    }
  }

  await page.goto('/projects/pickeat');
  await page.getByRole('main').getByRole('link', { name: '다시장', exact: true }).first().click();
  await expect(page).toHaveURL('/projects/dasijang');
  await page.getByRole('main').getByRole('link', { name: '사내 DX 하네스 v2 구축', exact: true }).click();
  await expect(page).toHaveURL('/projects/codi-harness-dx-platform');

  await page.goto(episodePath(5));
  const navigation = page.getByRole('navigation', { name: `${seriesTitle} 연재 이동` });
  await navigation.getByRole('link', { name: /^다음 편: 6편 / }).click();
  await expect(page).toHaveURL(episodePath(6));
  await expect(page.getByRole('link', { name: /^작업물: / })).toHaveAttribute('href', '/projects/dasijang');
  await navigation.getByRole('link', { name: /^이전 편: 5편 / }).click();
  await expect(page).toHaveURL(episodePath(5));
  await expect(page.getByRole('link', { name: /^작업물: / })).toHaveAttribute('href', '/projects/pickeat');
});

for (const width of [320, 768, 1024, 1440]) {
  test(`${width}px에서 연재와 두 작업물, 회고 상세가 화면 너비 안에 들어온다`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      '/insights',
      '/projects/pickeat',
      '/projects/dasijang',
      episodePath(5),
      episodePath(6),
      episodePath(11)
    ]) {
      const response = await page.goto(path);
      expect(response?.ok(), path).toBe(true);
      if (path === '/insights') await page.getByText('연표 보기', { exact: true }).click();
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, path).toBeLessThanOrEqual(1);
    }
  });
}
