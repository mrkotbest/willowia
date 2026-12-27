import { Client, StreamableHTTPClientTransport, UnauthorizedError } from '@modelcontextprotocol/client';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { AssistantMemory } from './assistant-memory.ts';

// Adds Willowia to an assistant as ChatGPT does: it knows only the address, and finds the login from there.
export async function connectThroughLogin(page: Page, site: string, address: string): Promise<Client> {
  const endpoint = new URL('/mcp', site);
  // The browser only has to arrive somewhere: the assistant reads the address it was sent back to.
  const back: string = new URL('/health', site).href;
  const memory = new AssistantMemory(back);
  const stranger = new StreamableHTTPClientTransport(endpoint, { authProvider: memory });

  await expect(createClient().connect(stranger)).rejects.toBeInstanceOf(UnauthorizedError);
  await page.goto(memory.login);
  await page.getByLabel('Email').fill(address);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(`${back}?**`);
  await stranger.finishAuth(new URL(page.url()).searchParams);

  const client = createClient();

  await client.connect(new StreamableHTTPClientTransport(endpoint, { authProvider: memory }));

  return client;
}

function createClient(): Client {
  return new Client({ name: 'assistant', version: '1' }, { versionNegotiation: { mode: 'auto' } });
}
