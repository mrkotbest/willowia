import { randomUUID } from 'node:crypto';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { INVITED } from '../tools/workos.ts';

export function inventAddress(): string {
  return `${randomUUID()}${INVITED}`;
}

export async function signIn(page: Page, address: string): Promise<void> {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(address);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL('/books');
}
