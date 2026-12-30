import { expect, test, type Page, type Route } from '@playwright/test';

const TARGETS = [
  { slug: 'codi-harness-dx-platform', title: '설계, 개발, 검증', file: 'design-development-verification' },
  { slug: 'codi-harness-dx-platform', title: 'CI/CD, 시크릿, 배포', file: 'cicd-secrets-deployment' },
  { slug: 'hanmaum-science-institute', title: '원문 적재와 실패 복구', file: 'ingestion-and-recovery' },
  { slug: 'hanmaum-science-institute', title: '검색 요청 처리', file: 'search-request-flow' },
  { slug: 'blackstone-belleforet-resort', title: '결제와 보상취소 흐름', file: 'payment-and-compensation' },
  { slug: 'hipass-b2b-platform', title: '주문, 결제, 보상 취소 흐름', file: 'order-payment-compensation' },
  {
    slug: 'hotel-reservation-platform',
    title: '플랫폼 변경, 검증, 배포 흐름',
    file: 'platform-change-verification-deployment'
  },
  { slug: 'integrated-sso-server', title: '중앙 회원 인증과 서비스 로컬 검증', file: 'central-account-auth-flow' },
  { slug: 'integrated-reservation-platform', title: '고객사 UAT 예약과 결제 흐름', file: 'uat-booking-payment-flow' },
  {
    slug: 'the-siena-golf-reservation',
    title: '예약 요청, 중복 방어, 외부 장애 안내 흐름',
    file: 'reservation-request-and-exception-flow'
  }
] as const;

type Target = (typeof TARGETS)[number];

const HOTEL = TARGETS[6];
const getUrl = ({ slug, file }: Target) => `/diagrams/${slug}/${file}.html`;
const getTrigger = (page: Page, { title }: Target) =>
  page.getByRole('button', { name: `${title} 크게 보기`, exact: true });
const getEmbed = (page: Page) => page.getByRole('dialog').locator('[data-archify-swimlane="dialog"]');

const openViewer = async (page: Page, target: Target) => {
  await getTrigger(page, target).click();
  const embed = getEmbed(page);
  await expect(embed).toHaveAttribute('data-archify-state', 'ready', { timeout: 15_000 });
  const frame = embed.locator('[data-archify-frame="dialog"]');
  await expect(frame).toHaveAttribute('src', getUrl(target));

  return { dialog: page.getByRole('dialog'), embed, frame, content: frame.contentFrame() };
};

const expectNoOverflow = async (page: Page, description: string) =>
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    description
  ).toBeLessThanOrEqual(1);

test.describe('크게 보기 뷰어', () => {
  for (const target of TARGETS) {
    test(`${target.title}: 네 폭에서 그림·범례·글 설명을 넘침 없이 보이고 Esc로 돌아온다`, async ({ page }) => {
      test.setTimeout(60_000);
      for (const width of [320, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/projects/${target.slug}`);
        const { dialog, content } = await openViewer(page, target);

        await expect(content.locator('.diagram-container')).toHaveAttribute('data-detail-level', 'read');
        await expect(content.locator('.toolbar')).toBeHidden();
        for (const legend of await content.locator('[data-legend]').all()) await expect(legend).toBeHidden();
        await expect(dialog.locator('[data-swimlane-line-legend-item]')).toHaveText([
          '일반 진행과 검증 통과',
          '예외 발견, 복구 및 재검증'
        ]);

        const transcript = dialog.locator('[data-swimlane-mobile-transcript]');
        if (width < 1024) {
          await expect(transcript).toBeVisible();
          for (const edge of await transcript.locator('[data-swimlane-transcript-edge-kind="exception"]').all()) {
            const outcome = await edge.getAttribute('data-swimlane-transcript-edge-outcome');
            await expect(edge).toContainText(outcome === 'recover' ? '예외와 복구 흐름' : '예외와 중단 흐름');
          }
        } else await expect(transcript).toBeHidden();

        const heading = await dialog.getByRole('heading', { level: 2 }).boundingBox();
        const close = await dialog.getByRole('button', { name: 'Close' }).boundingBox();
        expect(heading!.x + heading!.width <= close!.x || heading!.y + heading!.height <= close!.y).toBe(true);
        expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
        await expectNoOverflow(page, `${width}px`);

        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
        await expect(getTrigger(page, target)).toBeFocused();
      }
    });

    test(`${target.title}: 그림을 받지 못하면 기존 그림으로 바꿔 보인다`, async ({ page }) => {
      await page.route(`**${getUrl(target)}`, (route) => route.abort('failed'));
      await page.goto(`/projects/${target.slug}`);
      await getTrigger(page, target).click();

      await expect(getEmbed(page)).toHaveAttribute('data-archify-state', 'fallback');
      await expect(getEmbed(page).locator('[data-responsive-swimlane="dialog"] svg')).toBeVisible();
    });
  }

  test('그림은 크게 보기를 열 때만 받고, 가리키기만 해서는 열리지 않는다', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/diagrams/')) requested.push(request.url());
    });
    await page.goto(`/projects/${HOTEL.slug}`);
    await getTrigger(page, HOTEL).hover();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(requested).toEqual([]);

    await openViewer(page, HOTEL);
    expect(requested).toHaveLength(1);
  });

  test('모바일에서 버튼을 tap으로 실행한다', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 375, height: 812 } });
    const page = await context.newPage();
    try {
      await page.goto(`/projects/${HOTEL.slug}`);
      await getTrigger(page, HOTEL).tap();
      await expect(page.getByRole('dialog')).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test('Enter와 Space로 열고 초점이 창 안에 머문다', async ({ page }) => {
    await page.goto(`/projects/${HOTEL.slug}`);
    for (const key of ['Space', 'Enter']) {
      await getTrigger(page, HOTEL).focus();
      await page.keyboard.press(key);
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      for (let step = 0; step < 3; step += 1) await page.keyboard.press('Tab');
      expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
    }
  });

  test('그림은 초점과 포인터를 받지 않고, 테마가 바뀌면 다시 받지 않고 색만 바꾼다', async ({ page }) => {
    await page.goto(`/projects/${HOTEL.slug}`);
    const { frame, content } = await openViewer(page, HOTEL);
    const root = content.locator('html');

    await expect(frame).toHaveAttribute('tabindex', '-1');
    await expect(frame).toHaveCSS('pointer-events', 'none');
    await expect(content.locator('body')).toHaveAttribute('inert', '');
    await root.evaluate((element) => element.setAttribute('data-e2e-document', 'stable'));

    for (const theme of ['dark', 'light']) {
      await page.locator('html').evaluate((element, value) => {
        element.classList.remove('dark', 'light');
        element.classList.add(value);
      }, theme);
      const background = await page
        .locator('html')
        .evaluate((element) => getComputedStyle(element).getPropertyValue('--background').trim());
      await expect
        .poll(() => root.evaluate((element) => element.style.getPropertyValue('--bg').trim()))
        .toBe(background);

      const colors = await root.evaluate((element) => {
        const edge = element.querySelector('path.a-emphasis[data-edge-id="verify-deploy"]')!;
        const label = element.querySelector('g[data-edge-id="verify-deploy"] text')!;
        const normal = element.querySelector('path.a-default[data-edge-id]')!;
        const exception = element.querySelector('path.a-security[data-edge-id]')!;

        return {
          edge: getComputedStyle(edge).stroke,
          label: getComputedStyle(label).fill,
          normal: getComputedStyle(normal).stroke,
          exception: getComputedStyle(exception).stroke
        };
      });
      expect(colors.label, theme).toBe(colors.edge);
      expect(colors.normal, theme).not.toBe(colors.exception);
    }
    await expect(root).toHaveAttribute('data-e2e-document', 'stable');
  });

  for (const [name, handler] of [
    [
      '내용이 잘못되면',
      (route: Route) =>
        route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html><body><div class="diagram-container"></div></body></html>'
        })
    ],
    [
      '준비가 5초를 넘기면',
      async (route: Route) => {
        await new Promise((resolve) => setTimeout(resolve, 6_000));
        await route.continue().catch(() => undefined);
      }
    ]
  ] as const) {
    test(`그림의 ${name} 기존 그림으로 바꿔 보인다`, async ({ page }) => {
      await page.route(`**${getUrl(HOTEL)}`, handler);
      await page.goto(`/projects/${HOTEL.slug}`);
      await getTrigger(page, HOTEL).click();

      await expect(getEmbed(page)).toHaveAttribute('data-archify-state', 'fallback', { timeout: 8_000 });
      await expect(getEmbed(page).locator('[data-responsive-swimlane="dialog"]')).toBeVisible();
    });
  }
});
