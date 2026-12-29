import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { describe, expect, it, vi } from 'vitest';
import { config } from './proxy.ts';

// It cannot be loaded outside Next.js, and which paths reach it does not depend on it.
vi.mock('@workos-inc/authkit-nextjs', function replace() {
  return { authkitProxy: vi.fn() };
});

describe('the check of a session', function () {
  it.each([
    '/',
    '/books/1',
    '/callback',
    '/nothing',
    '/health/nothing',
    '/mcp/nothing',
    '/purge/nothing',
    '/_next/image/nothing',
    '/_next/static-nothing',
    '/.well-known/nothing',
    '/.well-known/oauth-protected-resource',
    '/.well-known/oauth-protected-resource/mcp/nothing',
  ])('comes before %s, where a page may answer', function (url: string) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
  });

  it.each([
    '/health',
    '/mcp',
    '/purge',
    '/_next/image?url=%2Fpicture.png&w=640&q=75',
    '/_next/static/chunks/page.js',
    '/.well-known/oauth-protected-resource/mcp',
  ])('leaves out %s, where no page answers', function (url: string) {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
  });
});
