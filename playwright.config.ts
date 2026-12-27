import { defineConfig, devices } from '@playwright/test';
import type { Project } from '@playwright/test';

const BROWSERS = [
  { name: 'chromium', device: devices['Desktop Chrome'], phone: devices['Pixel 7'] },
  { name: 'webkit', device: devices['Desktop Safari'], phone: devices['iPhone 15'] },
];

const SIZES = [
  { phone: true, viewport: { width: 374, height: 740 } },
  { phone: false, viewport: { width: 1180, height: 820 } },
  { phone: false, viewport: { width: 2560, height: 1440 } },
];

// WebKit draws the largest screen without a graphics card, and a long scenario then takes most of a minute.
const TIMEOUT: number = 60_000;

const THEMES = ['light', 'dark'] as const;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.test.ts',
  outputDir: '.playwright/results',
  globalSetup: './tools/browser-setup.ts',
  forbidOnly: process.env.CI !== undefined,
  fullyParallel: true,
  timeout: TIMEOUT,
  reporter: 'list',
  projects: listProjects(),
});

// Every test runs on every screen the project promises to work on.
function listProjects(): Project[] {
  const projects: Project[] = [];

  for (const browser of BROWSERS) {
    for (const { phone, viewport } of SIZES) {
      for (const colorScheme of THEMES) {
        const device = phone ? browser.phone : browser.device;

        projects.push({
          name: `${browser.name} ${viewport.width} ${colorScheme}`,
          use: { ...device, viewport, colorScheme, baseURL: process.env.SITE_URL, trace: 'retain-on-failure' },
        });
      }
    }
  }

  return projects;
}
