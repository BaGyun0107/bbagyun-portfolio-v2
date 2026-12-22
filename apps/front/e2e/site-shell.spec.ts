import { expect, test } from '@playwright/test';

const PAGE = '/projects/hanmaum-science-institute';
const LIGHT = 'rgb(255, 255, 255)';
const DARK = 'rgb(15, 18, 20)';

test.describe('테마', () => {
  for (const [colorScheme, background] of [
    ['light', LIGHT],
    ['dark', DARK]
  ] as const) {
    test(`저장값이 없으면 ${colorScheme} 시스템 설정을 첫 그리기부터 따른다`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.addInitScript(() => {
        const seen: (string | null)[] = [];
        Object.assign(window, { seenThemes: seen });
        new MutationObserver(() => {
          if (document.body) seen.push(document.documentElement.getAttribute('data-theme'));
        }).observe(document, { attributes: true, childList: true, subtree: true });
      });
      await page.goto(PAGE);

      await expect(page.locator('body')).toHaveCSS('background-color', background);
      const seen = await page.evaluate(() => (window as unknown as { seenThemes: (string | null)[] }).seenThemes);
      expect(seen).not.toContain(colorScheme === 'dark' ? 'light' : 'dark');
    });
  }

  test('버튼으로 바꾼 테마가 새로고침과 이동 뒤에도 남고 브라우저 테마 색도 맞는다', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(PAGE);
    await page.getByRole('button', { name: '어두운 화면으로 전환' }).click();
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);

    await page.reload();
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);

    await page.getByRole('navigation', { name: '주요 메뉴' }).getByRole('link', { name: '소개' }).click();
    await expect(page).toHaveURL('/about');
    await expect(page.locator('body')).toHaveCSS('background-color', DARK);
    await expect(page.getByRole('button', { name: '밝은 화면으로 전환' })).toBeVisible();
    // 다른 화면의 태그가 늦게 들어와 값을 되돌리는지 보려고 잠시 뒤에 읽는다.
    await page.waitForTimeout(500);
    const themeColors = await page
      .locator('meta[name="theme-color"]')
      .evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')));
    expect(new Set(themeColors)).toEqual(new Set(['#0f1214']));
    expect(errors.filter((text) => /hydrat/i.test(text))).toEqual([]);
  });
});

test.describe('머리말', () => {
  test('좁은 화면의 메뉴를 키보드로 열고 Esc로 닫으면 초점이 버튼으로 돌아온다', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PAGE);
    const button = page.getByRole('button', { name: '메뉴', exact: true });
    const panelLink = page.locator('#site-menu-panel').getByRole('link', { name: '공부' });

    await expect(panelLink).toBeHidden();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(panelLink).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(panelLink).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('첫 Tab에서 본문 건너뛰기가 보이고 본문으로 간다', async ({ page }) => {
    await page.goto(PAGE);
    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: '본문으로 건너뛰기' });

    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });
});
