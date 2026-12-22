import { defineConfig } from '@playwright/test';

// 다른 작업 폴더의 서버가 1104를 쓰고 있으면 엉뚱한 화면을 검사하게 되므로 포트를 바꿀 수 있게 한다.
const PORT = process.env.E2E_PORT ?? '1104';
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: BASE_URL
  },
  webServer: {
    command: `pnpm exec next dev -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI
  }
});
