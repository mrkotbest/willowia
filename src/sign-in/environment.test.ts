import { describe, expect, it } from 'vitest';
import { requireIssuer, requireWorkOS } from './environment.ts';

const KEYS = { WORKOS_CLIENT_ID: 'client', WORKOS_API_KEY: 'key', WORKOS_COOKIE_PASSWORD: 'x'.repeat(32), WORKOS_AUTHKIT_DOMAIN: 'https://quiet-harbour-12.authkit.app' };

describe('requireWorkOS', function () {
  it.each(['production', 'preview'])('refuses a stand-in for WorkOS in %s', function (environment: string) {
    for (const name of ['WORKOS_API_HOSTNAME', 'WORKOS_API_PORT', 'WORKOS_API_HTTPS']) {
      expect(function () {
        requireWorkOS({ ...KEYS, VERCEL_ENV: environment, [name]: 'anything' });
      }).toThrow(name);
    }
  });

  it.each(['WORKOS_CLIENT_ID', 'WORKOS_API_KEY', 'WORKOS_COOKIE_PASSWORD', 'WORKOS_AUTHKIT_DOMAIN'])('refuses a site on Vercel without %s', function (name: string) {
    for (const value of [undefined, '']) {
      expect(function () {
        requireWorkOS({ ...KEYS, VERCEL_ENV: 'production', [name]: value });
      }).toThrow(name);
    }
  });

  it('refuses a password too short to seal a session', function () {
    expect(function () {
      requireWorkOS({ ...KEYS, VERCEL_ENV: 'production', WORKOS_COOKIE_PASSWORD: 'x'.repeat(31) });
    }).toThrow('WORKOS_COOKIE_PASSWORD');
  });

  it.each([
    'quiet-harbour-12.authkit.app',
    'https://quiet-harbour-12.authkit.app/',
    'http://quiet-harbour-12.authkit.app',
    'https://authkit.app.elsewhere.test',
    'https://elsewhere.test/https://quiet-harbour-12.authkit.app',
    'http://127.0.0.1:3000',
  ])('refuses permissions for assistants signed under %s', function (address: string) {
    expect(function () {
      requireWorkOS({ ...KEYS, VERCEL_ENV: 'production', WORKOS_AUTHKIT_DOMAIN: address });
    }).toThrow('WORKOS_AUTHKIT_DOMAIN');
  });

  it('lets through a site on Vercel that asks WorkOS itself', function () {
    expect(function () {
      requireWorkOS({ ...KEYS, VERCEL_ENV: 'production' });
    }).not.toThrow();
  });

  it('lets through a stand-in on a computer', function () {
    expect(function () {
      requireWorkOS({ WORKOS_API_HOSTNAME: '127.0.0.1' });
    }).not.toThrow();
  });
});

describe('requireIssuer', function () {
  it('names who signs the permissions of assistants', function () {
    expect(requireIssuer({ ...KEYS, VERCEL_ENV: 'production' })).toBe(KEYS.WORKOS_AUTHKIT_DOMAIN);
    expect(requireIssuer({ WORKOS_AUTHKIT_DOMAIN: 'http://127.0.0.1:3000' })).toBe('http://127.0.0.1:3000');
  });

  it('refuses a stand-in for WorkOS on Vercel', function () {
    expect(function () {
      requireIssuer({ ...KEYS, VERCEL_ENV: 'production', WORKOS_AUTHKIT_DOMAIN: 'http://127.0.0.1:3000' });
    }).toThrow('WORKOS_AUTHKIT_DOMAIN');
  });

  it.each([undefined, ''])('refuses to name nobody when the variable is %j', function (value: string | undefined) {
    expect(function () {
      requireIssuer({ WORKOS_AUTHKIT_DOMAIN: value });
    }).toThrow('WORKOS_AUTHKIT_DOMAIN');
  });
});
