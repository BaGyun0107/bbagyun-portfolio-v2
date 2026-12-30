import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({ page }) => page.setViewportSize({ width: 1440, height: 900 }));

test.describe('페이지 안의 링크를 거친 뒤로 가기', () => {
  test('작업물 보기로 내려가 카드를 연 뒤 뒤로 가면 메인이 다시 보인다', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '작업물 보기' }).click();
    await expect(page).toHaveURL('/#works');
    await page.locator('[data-works-grid] a').last().click();
    await expect(page.locator('[data-project-hero]')).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL('/#works');
    await expect(page.locator('.scene')).toBeVisible();
    await expect(page.locator('[data-project-hero]')).toHaveCount(0);
  });

  test('문의하기를 거쳐도 메인으로 돌아온다', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: '문의하기' }).click();
    await expect(page.locator('#contact')).toBeInViewport();
    await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '소개' }).click();
    await expect(page).toHaveURL('/about');

    await page.goBack();
    await expect(page.locator('.scene')).toBeVisible();
  });

  test('목차를 거친 뒤 다른 작업물에 갔다가 돌아오면 원래 작업물이 보인다', async ({ page }) => {
    await page.goto('/projects/hanmaum-science-institute');
    await page.getByRole('navigation', { name: '이 작업의 목차' }).getByRole('link', { name: '대안과 선택' }).click();
    await expect(page).toHaveURL('/projects/hanmaum-science-institute#choice');
    await page.getByRole('link', { name: /^이전 작업: / }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('골프 예약 시스템 구축');

    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('법문검색 엔진 구축');
  });

  test('본문 건너뛰기를 쓴 뒤에도 뒤로 가기가 맞다', async ({ page }) => {
    await page.goto('/projects');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    await page
      .getByRole('main')
      .getByRole('link', { name: /^다시장/ })
      .click();
    await expect(page.locator('[data-project-hero]')).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('작업물 10건');
  });
});

const getScrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** 브라우저는 사람이 옮긴 스크롤과 코드가 옮긴 스크롤을 다르게 다루므로 휠로 내린다. */
const readFurther = async (page: Page) => {
  const start = await getScrollY(page);
  await page.mouse.move(180, 500);
  for (let count = 0; count < 12; count += 1) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(400);
  const end = await getScrollY(page);
  expect(end).toBeGreaterThan(start + 300);

  return end;
};

test.describe('돌아왔을 때의 스크롤 위치', () => {
  for (const [label, hash] of [
    ['문의하기', '#contact'],
    ['작업물 보기', '#works']
  ] as const) {
    test(`${label}와 처음 사이를 뒤로·앞으로 되풀이해도 매번 옮겨 간다`, async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
      await page.getByRole('main').getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(`/${hash}`);
      const target = await getScrollY(page);
      expect(target).toBeGreaterThan(1000);

      for (let round = 0; round < 3; round += 1) {
        // 옮겨 간 직후에 되돌아오는 일이 있으므로 자리를 잡을 때까지 기다렸다가 본다.
        await page.goBack();
        await page.waitForTimeout(400);
        expect(await getScrollY(page), `${round + 1}번째 뒤로`).toBe(0);
        await page.goForward();
        await page.waitForTimeout(400);
        expect(await getScrollY(page), `${round + 1}번째 앞으로`).toBe(target);
      }
    });
  }

  for (const width of [390, 1440]) {
    test(`${width}px에서 작업물 보기로 내려가 더 읽다가 다른 화면에 다녀와도 읽던 곳이다`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      await page.getByRole('link', { name: '작업물 보기' }).click();
      const position = await readFurther(page);
      await page
        .locator('footer a[href="/about"], header a[href="/about"]')
        .first()
        .evaluate((link: HTMLElement) => link.click());
      await expect(page).toHaveURL('/about');

      await page.goBack();
      await expect(page.locator('.scene')).toBeVisible();
      await expect.poll(async () => Math.abs((await getScrollY(page)) - position)).toBeLessThanOrEqual(2);
    });
  }

  test('목차로 옮겨 가 더 읽다가 다른 화면에 다녀와도 읽던 곳이다', async ({ page }) => {
    await page.goto('/projects/integrated-sso-server');
    await page.getByRole('navigation', { name: '이 작업의 목차' }).getByRole('link', { name: '핵심 설계' }).click();
    const position = await readFurther(page);
    await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '소개' }).click();
    await expect(page).toHaveURL('/about');

    await page.goBack();
    await expect(page.locator('[data-project-hero]')).toBeAttached();
    await expect.poll(async () => Math.abs((await getScrollY(page)) - position)).toBeLessThanOrEqual(2);
  });

  for (const [path, position] of [
    ['/', 700],
    ['/', 2149],
    ['/#works', 1700],
    ['/#works', 2549]
  ] as const) {
    test(`${path}의 ${position}px에서 새로고침해도 읽던 곳이다`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
      await page.evaluate((top) => window.scrollTo(0, top), position);
      await page.waitForTimeout(300);

      await page.reload();
      await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
      await page.waitForTimeout(500);
      expect(Math.abs((await getScrollY(page)) - position)).toBeLessThanOrEqual(2);
    });
  }

  test('작업물 주소로 바로 들어오면 격자가 다 보이는 곳에서 시작한다', async ({ page }) => {
    await page.goto('/#works');
    await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
    await expect(page.locator('[data-works-grid] a').last()).toBeInViewport({ ratio: 1 });
  });
});

test('작업물 보기로 내려간 뒤 Tab은 첫 카드로 이어진다', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
  await page.getByRole('link', { name: '작업물 보기' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/#works');
  await page.keyboard.press('Tab');

  await expect(page.locator('[data-works-grid] a').first()).toBeFocused();
  await expect(page.locator('[data-works-grid] a').first()).toBeInViewport();
});

test('목차로 이동한 뒤 Tab은 그 절에서 이어진다', async ({ page }) => {
  await page.goto('/projects/codi-harness-dx-platform');
  const link = page.getByRole('navigation', { name: '이 작업의 목차' }).getByRole('link').last();
  const hash = await link.getAttribute('href');
  await link.focus();
  await page.keyboard.press('Enter');

  await expect(page.locator(hash!)).toBeFocused();
  await expect(page.locator(hash!)).toBeInViewport();
});

test.describe('인사이트 탭의 주소', () => {
  test('회고 탭에서 메뉴의 인사이트를 누르면 기술 글로 돌아온다', async ({ page }) => {
    await page.goto('/insights#series');
    await expect(page.getByRole('tab', { name: /회고 연재/ })).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '인사이트' }).click();

    await expect(page).toHaveURL('/insights');
    await expect(page.getByRole('tab', { name: /기술 글/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#panel-posts')).toBeVisible();
  });

  test('탭 링크를 복사해 열어도 그 탭이 맨 위에서 열린다', async ({ page }) => {
    await page.goto('/insights');
    const href = await page.getByRole('tab', { name: /회고 연재/ }).getAttribute('href');
    await page.goto('about:blank');
    await page.goto(`/insights${href}`);

    await expect(page.getByRole('tab', { name: /회고 연재/ })).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
});

test.describe('핀 장면에서 스크롤한 뒤의 클릭', () => {
  for (const [name, hash] of [
    ['문의하기', '#contact'],
    ['작업물 보기', '#works']
  ] as const) {
    test(`글이 사라지기 전에는 ${name}가 눌린다`, async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
      await page.mouse.move(700, 450);
      await page.mouse.wheel(0, 150);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
      const box = await page.getByRole('main').getByRole('link', { name }).boundingBox();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      // 사람은 누르고 떼는 사이에 시간이 있다. 그 사이에 버튼이 움직이면 클릭이 생기지 않는다.
      await page.mouse.down();
      await page.waitForTimeout(120);
      await page.mouse.up();

      await expect(page).toHaveURL(`/${hash}`);
    });
  }

  test('사물이 떠난 자리를 눌러도 다른 작업물로 가지 않는다', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.scene')).toHaveAttribute('data-pinned', '');
    const box = await page.locator('[data-object="harness"] .stage-object-link').boundingBox();
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 350);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);

    await page.waitForTimeout(300);
    expect(new URL(page.url()).pathname).toBe('/');
  });
});
