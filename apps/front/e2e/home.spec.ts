import { expect, test, type Page } from '@playwright/test';

const scene = (page: Page) => page.locator('.scene');
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

/** 장면을 0(히어로)에서 1(격자) 사이의 자리로 옮긴다. */
const scrollScene = async (page: Page, progress: number) => {
  await page.evaluate((value) => {
    const element = document.querySelector<HTMLElement>('.scene')!;
    const header = document.querySelector('header')!.offsetHeight;
    window.scrollTo({ top: value * (element.offsetHeight - (window.innerHeight - header)), behavior: 'instant' });
  }, progress);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
};

/** 등장 모션이 끝나 자리가 정해질 때까지 기다린다. */
const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(document.getAnimations().map(({ finished }) => finished.catch(() => undefined))).then(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    )
  );

test.describe('메인의 내용', () => {
  test('소개, 작업물 전체, 최근 기술 글, 문의가 차례로 있고 개수가 목록과 같다', async ({ page }) => {
    await page.goto('/');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
      '방향을 정하고 깊이를 더하는 개발자, 박윤신입니다.'
    );
    await expect(main.getByRole('heading', { level: 2 })).toHaveText([
      '작업물 10건',
      '인사이트',
      '함께 만들고 싶은 것이 있다면 메일로 들려주세요.'
    ]);
    await expect(main.locator('[data-works-grid] > li')).toHaveCount(10);
    await expect(main.locator('.stage > li')).toHaveCount(8);
    await expect(main.locator('#insights h3')).toHaveText([
      'Config 이후의 경계: 멀티플랫폼 React를 core, rsConfig, platform으로 나눈 이유',
      'Props Drilling을 줄이기 위해 예약 Context의 생명주기를 라우터에 둔 이유',
      '정산 상태는 DB에, 재처리 입력은 JSON에 둔 이유',
      '공용 Room에서 화원별 User Room으로: 전달 범위와 전달 보장은 다르다',
      'GitHub Actions 전환보다 중요했던 배포 단위 재설계'
    ]);
    await expect(main.getByRole('link', { name: '기술 글 17편 모두 보기' })).toHaveAttribute('href', '/insights');
    await expect(main.getByText(/기술 스택|Open to work|갯수/)).toHaveCount(0);
  });

  test('회고 연재 링크가 회고 탭을 연다', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '회고 연재 11편' }).click();

    await expect(page).toHaveURL('/insights#series');
    await expect(page.getByRole('tab', { name: /회고 연재/ })).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('핀 장면', () => {
  for (const [width, height, pinned] of [
    [1440, 900, true],
    [1440, 800, true],
    [1920, 1080, true],
    [1366, 657, false],
    [1100, 900, false],
    [390, 844, false]
  ] as const) {
    test(`${width}×${height}에서 ${pinned ? '켜진다' : '꺼지고 차례로 놓인다'}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);

      if (pinned) await expect(scene(page)).toHaveAttribute('data-pinned', '');
      else {
        await expect(scene(page)).not.toHaveAttribute('data-pinned');
        const [hero, works] = await Promise.all([
          page.locator('.scene-hero').boundingBox(),
          page.locator('.scene-works').boundingBox()
        ]);
        expect(works!.y).toBeGreaterThanOrEqual(hero!.y + hero!.height - 1);
      }
    });
  }

  test('스크롤하면 사물이 작업물 칸의 자리와 크기로 가서 설계도로 바뀌고, 되돌리면 돌아온다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');
    await settle(page);
    const blueprint = page.locator('[data-blueprint="hotel"]');
    await expect(blueprint).toHaveCSS('opacity', '0');

    await scrollScene(page, 0.6);
    const [art, target] = await Promise.all([
      page.locator('[data-object="hotel"] [data-object-art]').boundingBox(),
      blueprint.boundingBox()
    ]);
    expect(Math.abs(art!.x - target!.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(art!.y - target!.y)).toBeLessThanOrEqual(2);
    expect(Math.abs(art!.width - target!.width)).toBeLessThanOrEqual(2);

    await scrollScene(page, 1);
    for (const key of ['hotel', 'dasijang', 'pickeat']) {
      await expect(page.locator(`[data-blueprint="${key}"]`)).toHaveCSS('opacity', '1');
    }
    await expect(page.locator('[data-object="hotel"] [data-object-art]')).toHaveCSS('opacity', '0');

    await scrollScene(page, 0);
    await expect(blueprint).toHaveCSS('opacity', '0');
    await expect(page.locator('[data-scene-text]')).toHaveCSS('opacity', '1');
  });

  test('작업물 보기를 누르면 격자 전체가 보이는 자리에서 멈추고 카드를 누를 수 있다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');
    await page.getByRole('link', { name: '작업물 보기' }).click();

    const cards = page.locator('[data-works-grid] > li');
    await expect(cards.first().locator('[data-work-caption]')).toHaveCSS('opacity', '1');
    await expect(cards.first()).toBeInViewport({ ratio: 1 });
    await expect(cards.last()).toBeInViewport({ ratio: 1 });
    await cards.last().getByRole('link').click();
    await expect(page).toHaveURL('/projects/hanmaum-science-institute');
  });

  test('키보드 초점이 카드로 가면 카드가, 히어로로 돌아가면 히어로가 보인다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');
    await page.locator('.stage-object-link').last().focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-works-grid] a').first()).toBeFocused();
    await expect(page.locator('[data-work-caption]').first()).toHaveCSS('opacity', '1');

    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('.stage-object-link').last()).toBeFocused();
    await expect(page.locator('[data-scene-text]')).toHaveCSS('opacity', '1');
  });

  test('모션 감소를 켜면 바로 풀리고 모든 내용이 최종 상태로 보인다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');
    await scrollScene(page, 0.5);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(scene(page)).not.toHaveAttribute('data-pinned');
    for (const selector of ['[data-scene-text]', '[data-blueprint]', '[data-work-caption]', '[data-object-art]']) {
      await expect(page.locator(selector).first()).toHaveCSS('opacity', '1');
    }
  });

  test('마우스 휠을 한 칸씩 끊어 굴려도 제자리로 되돌아가지 않고 끝까지 내려간다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');
    await page.mouse.move(180, 500);

    for (const start of [500, 1349, 2249]) {
      await page.evaluate((top) => window.scrollTo(0, top), start);
      for (let count = 1; count <= 3; count += 1) {
        await page.mouse.wheel(0, 100);
        await page.waitForTimeout(500);
        expect(await page.evaluate(() => Math.round(window.scrollY)), `${start}에서 ${count}칸`).toBe(
          start + count * 100
        );
      }
    }
  });

  test('다른 페이지로 가면 흔적이 남지 않고, 돌아오면 다시 움직인다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');

    await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '소개' }).click();
    await expect(page).toHaveURL('/about');
    await expect(scene(page)).toHaveCount(0);

    await page.getByRole('link', { name: 'BbaGyun', exact: true }).click();
    await expect(page).toHaveURL('/');
    await expect(scene(page)).toHaveAttribute('data-pinned', '');
    await settle(page);
    await scrollScene(page, 1);
    await expect(page.locator('[data-blueprint="search"]')).toHaveCSS('opacity', '1');
  });

  test('메인의 머리말 메뉴는 메인 안의 영역으로 간다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '인사이트' }).click();

    await expect(page).toHaveURL('/#insights');
    await expect(page.getByRole('heading', { level: 2, name: '인사이트' })).toBeInViewport();
    expect(await scrollY(page)).toBeGreaterThan(900);
  });
});

test.describe('스크립트가 없는 브라우저', () => {
  test.use({ javaScriptEnabled: false });

  test('히어로와 작업물이 차례로 놓이고 모두 보인다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    await expect(page.locator('[data-works-grid] > li')).toHaveCount(10);
    await expect(page.locator('[data-blueprint]').first()).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-line]').first()).toBeVisible();
  });
});

for (const width of [320, 390, 768, 1024, 1440, 1920, 2560]) {
  test(`메인은 ${width}px에서 가로 넘침이 없다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    ).toBeLessThanOrEqual(1);
  });
}
