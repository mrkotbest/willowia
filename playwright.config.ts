import { defineConfig, devices } from '@playwright/test';
import type { Project } from '@playwright/test';

const BROWSERS = [
  { name: 'chromium', device: devices['Desktop Chrome'], phone: devices['Pixel 7'] },
  { name: 'webkit', device: devices['Desktop Safari'], phone: devices['iPhone 15'] },
];

const SIZES = [
  { width: 374, height: 740 },
  { width: 1180, height: 820 },
  { width: 2560, height: 1440 },
];

const THEMES = ['light', 'dark'] as const;
const PHONE: number = 374;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.test.ts',
  outputDir: '.playwright/results',
  globalSetup: './tools/browser-setup.ts',
  forbidOnly: process.env.CI !== undefined,
  fullyParallel: true,
  reporter: 'list',
  projects: listProjects(),
});

// Every test runs on every screen the project promises to work on.
function listProjects(): Project[] {
  const projects: Project[] = [];

  for (const browser of BROWSERS) {
    for (const viewport of SIZES) {
      for (const colorScheme of THEMES) {
        const device = viewport.width === PHONE ? browser.phone : browser.device;

        projects.push({
          name: `${browser.name} ${viewport.width} ${colorScheme}`,
          use: { ...device, viewport, colorScheme, baseURL: process.env.SITE_URL, trace: 'retain-on-failure' },
        });
      }
    }
  }

  return projects;
}
