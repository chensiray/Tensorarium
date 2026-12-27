import { defineConfig } from '@playwright/test'
const origin = 'http://127.0.0.1:4178'
export default defineConfig({
  testDir: './tests',
  webServer: {
    command:
      'pnpm --filter @tensorarium/web exec vite preview --host 127.0.0.1 --strictPort --port 4178 --base /Tensorarium/',
    url: origin + '/Tensorarium/',
  },
  use: {
    baseURL: origin + '/Tensorarium/',
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 920 } } },
    { name: 'mobile', use: { viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
})
