import { expect, test, type Locator, type Page } from '@playwright/test';

const SERIES_TITLE = '모두의창업 도전기';
const episodePath = (episode: number) => `/insights/modu-startup-journey-${episode}`;

async function openWithKeyboard(page: Page, target: Locator, path: string) {
  await expect(target).toBeVisible();
  for (let step = 0; step < 90; step += 1) {
    if (await target.evaluate((link) => link === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(path);
}

test.describe('인사이트 탭', () => {
  test('처음에는 기술 글이 열리고 화살표 키로 회고 연재로 바꾼다', async ({ page }) => {
    await page.goto('/insights');
    const posts = page.getByRole('tab', { name: /기술 글/ });
    const series = page.getByRole('tab', { name: /회고 연재/ });

    await expect(posts).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-series')).toBeHidden();
    await posts.focus();
    await page.keyboard.press('ArrowRight');

    await expect(series).toBeFocused();
    await expect(series).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL('/insights#series');
    await expect(page.locator('#panel-posts')).toBeHidden();
    await expect(page.locator('#panel-series ol a')).toHaveCount(11);
  });

  test('#series로 바로 들어오면 회고 탭이 열리고 페이지 맨 위에서 시작한다', async ({ page }) => {
    await page.goto('/insights#series');

    await expect(page.getByRole('tab', { name: /회고 연재/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('region', { name: SERIES_TITLE })).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('긴 목록 아래에서 탭을 바꾸면 새 목록의 처음이 보인다', async ({ page }) => {
    await page.goto('/insights');
    const series = page.getByRole('tab', { name: /회고 연재/ });
    await page.evaluate(() => window.scrollTo(0, 2000));
    await series.evaluate((element: HTMLElement) => element.click());

    await expect(series).toBeInViewport();
    await expect(page.getByRole('heading', { level: 2, name: SERIES_TITLE })).toBeInViewport();
  });

  test('목록에서 아카이브와 태그로 간다', async ({ page }) => {
    for (const [name, path] of [
      ['아카이브', '/insights/archive'],
      ['태그', '/insights/tags']
    ] as const) {
      await page.goto('/insights');
      await page.getByRole('main').getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    }
  });

  test.describe('스크립트가 없는 브라우저', () => {
    test.use({ javaScriptEnabled: false });

    test('기술 글과 회고가 모두 보인다', async ({ page }) => {
      await page.goto('/insights');

      await expect(page.locator('#panel-posts h3').first()).toBeVisible();
      await expect(page.locator('#panel-series ol a')).toHaveCount(11);
      await expect(page.locator('#panel-series ol a').first()).toBeVisible();
    });
  });
});

for (const [project, label, start, end] of [
  ['pickeat', 'pickEat', 1, 5],
  ['dasijang', '다시장', 6, 11]
] as const) {
  test(`${label} 작업물과 회고 ${start}~${end}편을 키보드로 오간다 @critical`, async ({ page }) => {
    test.setTimeout(90_000);
    const path = `/projects/${project}`;
    await page.goto(path);
    await expect(page.getByRole('region', { name: '이 작업의 회고' }).locator('li a')).toHaveCount(end - start + 1);
    await expect(page.getByRole('main').locator('img[src^="/projects/dasijang/"]')).toHaveCount(0);

    for (let episode = start; episode <= end; episode += 1) {
      const link = page.getByRole('region', { name: '이 작업의 회고' }).locator(`a[href="${episodePath(episode)}"]`);
      await openWithKeyboard(page, link, episodePath(episode));

      await expect(page.getByRole('navigation', { name: `${SERIES_TITLE} 연재 이동` })).toContainText(
        `${episode} / 11`
      );
      await expect(page.getByText(/^쓴 날 /)).toBeVisible();
      await expect(page.getByText(/^회고 대상 시기 /)).toBeVisible();
      const origin = page.getByRole('link', { name: /^작업물: / });
      await expect(origin).toHaveText(label);
      await openWithKeyboard(page, origin, path);
    }
  });
}

test('연재의 처음과 끝, 두 작업물의 경계를 이어 읽는다', async ({ page }) => {
  await page.goto('/insights#series');
  await page.getByRole('link', { name: `${SERIES_TITLE} 처음부터 읽기` }).click();
  await expect(page).toHaveURL(episodePath(1));
  await expect(page.getByRole('link', { name: /^이전 편/ })).toHaveCount(0);

  await page.goto(episodePath(11));
  await expect(page.getByRole('link', { name: /^다음 편/ })).toHaveCount(0);

  await page.goto(episodePath(5));
  await page.getByRole('region', { name: '다음 편' }).getByRole('link').click();
  await expect(page).toHaveURL(episodePath(6));
  await expect(page.getByRole('link', { name: /^작업물: / })).toHaveAttribute('href', '/projects/dasijang');
  await page.getByRole('link', { name: /^이전 편: 5편 / }).click();
  await expect(page).toHaveURL(episodePath(5));
});

test('작업물 본문의 링크로 이어진 작업물에 간다', async ({ page }) => {
  await page.goto('/projects/pickeat');
  await page.locator('main article').getByRole('link', { name: '다시장', exact: true }).first().click();
  await expect(page).toHaveURL('/projects/dasijang');
  await page.locator('main article').getByRole('link', { name: '사내 DX 하네스 v2 구축', exact: true }).click();
  await expect(page).toHaveURL('/projects/codi-harness-dx-platform');
});
