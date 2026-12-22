import { expect, test } from '@playwright/test';

/** 작업물마다 크게 볼 수 있는 그림의 수 */
const DIAGRAM_COUNTS = {
  'codi-harness-dx-platform': 2,
  'hotel-reservation-platform': 1,
  'integrated-reservation-platform': 2,
  'hipass-b2b-platform': 1,
  'integrated-sso-server': 1,
  'blackstone-belleforet-resort': 1,
  'the-siena-golf-reservation': 1,
  'hanmaum-science-institute': 2
} as const;

/** 그림 좌표로 잰 위아래 여백의 상한. 표시 영역의 여백 24에 선 굵기만큼 더한다. */
const MAX_BLANK = 28;

for (const [slug, count] of Object.entries(DIAGRAM_COUNTS)) {
  test(`${slug}의 크게 보기는 넓고 좁은 화면에서 그림을 자르거나 위아래를 비우지 않는다`, async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/projects/${slug}`);
      const buttons = page.getByRole('button', { name: /크게 보기$/ });
      await expect(buttons).toHaveCount(count);

      for (let index = 0; index < count; index += 1) {
        await buttons.nth(index).click();
        const host = page.locator('[data-archify-embed="dialog"]');
        await expect(host).toHaveAttribute('data-archify-state', 'ready', { timeout: 15_000 });

        const blank = await page
          .frameLocator('[data-archify-frame="dialog"]')
          .locator('.diagram-container > svg')
          .evaluate((element) => {
            const svg = element as SVGSVGElement;
            const scale = svg.getScreenCTM()!.d;
            let top = Infinity;
            let bottom = -Infinity;
            for (const shape of svg.querySelectorAll('rect:not([width="100%"]), path, text, polygon, circle')) {
              if (shape.closest('defs') || !shape.checkVisibility()) continue;
              const box = shape.getBoundingClientRect();
              if (box.width === 0 && box.height === 0) continue;
              top = Math.min(top, box.top);
              bottom = Math.max(bottom, box.bottom);
            }
            return { top: top / scale, bottom: (window.innerHeight - bottom) / scale };
          });

        for (const [side, value] of Object.entries(blank)) {
          expect(value, `${width}px ${index + 1}번째 그림 ${side}`).toBeGreaterThanOrEqual(0);
          expect(value, `${width}px ${index + 1}번째 그림 ${side}`).toBeLessThanOrEqual(MAX_BLANK);
        }

        await page.keyboard.press('Escape');
        await expect(host).toHaveCount(0);
      }
    }
  });
}
