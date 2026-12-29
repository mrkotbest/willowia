import { defineConfig, devices } from '@playwright/test';
import type { PlaywrightTestOptions, Project } from '@playwright/test';

type StorageState = PlaywrightTestOptions['storageState'];

// Without a graphics card every frame costs as much as it has pixels, and a press waits for two frames.
// So a computer has one pixel to a point in both browsers, while the phones keep their own density.
const BROWSERS = [
  { name: 'chromium', device: devices['Desktop Chrome'], phone: devices['Pixel 7'] },
  { name: 'webkit', device: { ...devices['Desktop Safari'], deviceScaleFactor: 1 }, phone: devices['iPhone 15'] },
];

const SIZES = [
  { phone: true, viewport: { width: 374, height: 740 } },
  { phone: false, viewport: { width: 1180, height: 820 } },
  { phone: false, viewport: { width: 2560, height: 1440 } },
];

// WebKit draws the largest screen without a graphics card, and a long scenario then takes a minute and more.
const TIMEOUT: number = 240_000;

// How long something may take to show. A busy computer is late, and that says nothing about the site.
const PATIENCE: number = 15_000;

const THEMES = ['light', 'dark'] as const;

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.test.ts',
  outputDir: '.playwright/results',
  globalSetup: './tools/browser-setup.ts',
  forbidOnly: process.env.CI !== undefined,
  fullyParallel: true,
  timeout: TIMEOUT,
  expect: { timeout: PATIENCE },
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
          use: {
            ...device,
            viewport,
            colorScheme,
            storageState: rememberTheme(colorScheme),
            reducedMotion: 'reduce',
            baseURL: process.env.SITE_URL,
            trace: 'retain-on-failure',
          },
        });
      }
    }
  }

  return projects;
}

// A first visit is dark whatever the system says, so a light run has to have chosen the light theme.
function rememberTheme(theme: string): StorageState {
  const cookie = { name: 'theme', value: theme, domain: 'localhost', path: '/', expires: -1, httpOnly: true, secure: false, sameSite: 'Lax' as const };

  return { cookies: [cookie], origins: [] };
}
