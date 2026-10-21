const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests/desktop', timeout: 90000, fullyParallel: false, workers: 1,
  retries: 0, reporter: [['list'], ['html', { open: 'never' }]],
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } },
    { name: 'webkit', use: { browserName: 'webkit' } }
  ],
  use: {
    baseURL: 'http://127.0.0.1:8767', viewport: { width: 1440, height: 900 },
    hasTouch: false, trace: 'retain-on-failure', screenshot: 'only-on-failure'
  },
  webServer: { command: 'python3 -m http.server 8767 --bind 127.0.0.1 --directory www', url: 'http://127.0.0.1:8767/', reuseExistingServer: false }
});
