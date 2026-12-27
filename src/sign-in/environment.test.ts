import { describe, expect, it } from 'vitest';
import { requireRealWorkOS } from './environment.ts';

describe('requireRealWorkOS', function () {
  it.each(['production', 'preview'])('refuses a stand-in for WorkOS in %s', function (environment: string) {
    for (const name of ['WORKOS_API_HOSTNAME', 'WORKOS_API_PORT', 'WORKOS_API_HTTPS']) {
      expect(function () {
        requireRealWorkOS({ VERCEL_ENV: environment, [name]: 'anything' });
      }).toThrow(name);
    }
  });

  it('lets through a site on Vercel that asks WorkOS itself', function () {
    expect(function () {
      requireRealWorkOS({ VERCEL_ENV: 'production', WORKOS_CLIENT_ID: 'client' });
    }).not.toThrow();
  });

  it('lets through a stand-in on a computer', function () {
    expect(function () {
      requireRealWorkOS({ WORKOS_API_HOSTNAME: '127.0.0.1' });
    }).not.toThrow();
  });
});
