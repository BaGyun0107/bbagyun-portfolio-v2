import { expect, test } from '@playwright/test';

const HANMAUM_PATH = '/projects/hanmaum-science-institute';
const HANMAUM_INSIGHT_PATH = '/insights/optimizing-770k-text-search-in-rdbms';
const HANMAUM_FLOWS = [
  {
    title: '원문 적재와 실패 복구',
    url: '/diagrams/hanmaum-science-institute/ingestion-and-recovery.html',
    mainSteps: 6
  },
  {
    title: '검색 요청 처리',
    url: '/diagrams/hanmaum-science-institute/search-request-flow.html',
    mainSteps: 5
  }
] as const;

const SECTION_HEADINGS = [
  '개요와 역할',
  '문제와 제약',
  '대안과 선택',
  '시스템 흐름',
  '핵심 설계',
  '결과와 근거',
  '회고'
] as const;

test.describe('한마음 법문검색 구조화 상세', () => {
  test('연결 인사이트는 2023~2026 검색 구조의 발전과 근거 경계를 표시한다', async ({ page }) => {
    await page.goto(HANMAUM_INSIGHT_PATH);

    await expect(
      page.getByRole('heading', {
        name: 'LIKE에서 FULLTEXT·토큰 검증까지: RDBMS 검색을 단계적으로 개선한 과정',
        exact: true
      })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: '2023년: LIKE 기반 검색의 응답을 줄이다' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '2025년: FULLTEXT를 도입했지만 토큰화 한계가 남았다' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: '2026년: FULLTEXT와 토큰별 LIKE를 하나의 조건으로 결합하다' })
    ).toBeVisible();
    await expect(page.getByText('약 1500ms에서 약 400ms로 줄었습니다', { exact: false })).toBeVisible();
    await expect(page.getByText('한 글자 토큰만 있으면 LIKE-only', { exact: false })).toBeVisible();
  });

  test('첫 화면에 설계도와 종류·시점이 붙은 대표 지표를 보인다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);
    const hero = page.locator('[data-project-hero]');

    await expect(hero.getByRole('heading', { level: 1, name: '법문검색 엔진 구축' })).toBeVisible();
    await expect(hero.locator('figure svg')).toBeVisible();
    await expect(hero.getByText('약 1500ms → 약 400ms', { exact: true })).toBeVisible();
    await expect(hero.getByText('측정값 · 2023년 10월', { exact: true })).toBeVisible();
    await expect(hero.getByText('사용자 보고값 · 2023년 10월 · 최대 454페이지', { exact: true })).toBeVisible();
    await expect(hero.locator('figcaption')).toHaveText('후보군을 먼저 좁히고 좁힌 범위만 정밀 검증하는 2단계 검색');
    await expect(hero.locator('[data-project-facts]')).toContainText('운영 중');
    await expect(hero.getByText('2023년 6월 – 10월', { exact: false })).toBeVisible();
  });

  test('공통 절을 정해진 순서로 보이고 목차로 이동하면 지금 읽는 절을 표시한다', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(HANMAUM_PATH);
    await expect(page.locator('main article h2')).toHaveText([...SECTION_HEADINGS]);

    const link = page.getByRole('navigation', { name: '이 작업의 목차' }).getByRole('link', { name: '핵심 설계' });
    await link.click();
    await expect(page.getByRole('heading', { level: 2, name: '핵심 설계' })).toBeInViewport();
    await expect(link).toHaveAttribute('aria-current', 'true');
  });

  test('근거 표에 지표 세 건의 근거와 측정 범위가 있다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);
    const table = page.getByRole('table', { name: '지표와 근거' });

    await expect(table.locator('tbody tr')).toHaveCount(3);
    await expect(table).toContainText('브라우저 네트워크 탭에 기록된 응답 시간 기준');
    await expect(table).toContainText('측정 범위: 데이터베이스 쿼리 실행 시간이 아니라');
    await expect(table).toContainText('5분 이내');
  });

  test('검증된 데모가 없으므로 데모 관련 요소를 만들지 않는다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);

    await expect(page.getByRole('link', { name: /데모|시뮬레이터|준비 중/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /데모|준비 중/ })).toHaveCount(0);
  });

  test('흐름을 번호 목록과 예외로 읽고, 크게 보기로 전체 그림을 연 뒤 Esc로 돌아온다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);
    await expect(page.getByText('예외가 없어도 적재를 되돌리고 남은 제목을 알려 원인 지점을 좁힙니다.')).toBeVisible();
    await expect(page.getByText('원본 교재가 아니라 파싱 규칙을 보완한 뒤 다시 실행합니다.')).toBeVisible();

    for (const { title, url, mainSteps } of HANMAUM_FLOWS) {
      const card = page.getByRole('article', { name: title });
      await expect(card.locator('[data-flow-steps] > li')).toHaveCount(mainSteps);

      const button = card.getByRole('button', { name: `${title} 크게 보기` });
      await button.focus();
      await page.keyboard.press('Enter');
      const embed = page.getByRole('dialog').locator('[data-archify-swimlane="dialog"]');
      await expect(embed).toHaveAttribute('data-archify-state', 'ready', { timeout: 15_000 });
      await expect(embed.locator('[data-archify-frame="dialog"]')).toHaveAttribute('src', url);

      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(button).toBeFocused();
    }
  });

  test('열 번째 작업물에서 앞뒤로 이동하고 끝에서 처음으로 이어진다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);
    const navigation = page.getByRole('navigation', { name: '작업물 이동' });

    await expect(navigation).toContainText('10 / 10');
    await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(navigation.getByRole('link', { name: /^이전 작업: / })).toHaveAttribute(
      'href',
      '/projects/the-siena-golf-reservation'
    );
    await page.getByRole('region', { name: '다음 작업' }).getByRole('link').click();
    await expect(page).toHaveURL('/projects/dasijang');
    await expect(page.getByRole('navigation', { name: '작업물 이동' })).toContainText('1 / 10');
  });

  test('연결 인사이트를 본문과 관련 인사이트에서 연다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);

    await expect(page.locator(`main a[href="${HANMAUM_INSIGHT_PATH}"]`)).toHaveCount(2);
  });

  test('페이지가 자기 제목과 주소를 메타 정보에 넣는다', async ({ page }) => {
    await page.goto(HANMAUM_PATH);

    await expect(page).toHaveTitle('법문검색 엔진 구축 — 박윤신');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://bbagyun.com${HANMAUM_PATH}`);
  });

  for (const path of [HANMAUM_PATH, HANMAUM_INSIGHT_PATH]) {
    test(`${path}가 일곱 폭에서 페이지 전체 가로 넘침이 없다`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      for (const width of [320, 390, 768, 1024, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `${width}px`).toBeLessThanOrEqual(1);
      }
    });
  }
});
