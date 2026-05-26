import { describe, expect, it } from 'vitest';
import { MASKED_VALUE, ReportSanitizer } from '../../src/reporting/reportSanitizer';

describe('ReportSanitizer', () => {
  const sanitizer = new ReportSanitizer();

  it('masks password', () => {
    expect(sanitizer.sanitize({ password: 'secret' })).toEqual({ password: MASKED_VALUE });
  });

  it('masks token', () => {
    expect(sanitizer.sanitize({ token: 'token-value' })).toEqual({ token: MASKED_VALUE });
  });

  it('masks Authorization header', () => {
    expect(sanitizer.sanitize({ Authorization: 'Bearer abc.def.ghi' })).toEqual({
      Authorization: MASKED_VALUE
    });
  });

  it('masks nested objects', () => {
    expect(
      sanitizer.sanitize({
        user: {
          credentials: {
            accessToken: 'access-token',
            refreshToken: 'refresh-token'
          }
        }
      })
    ).toEqual({
      user: {
        credentials: {
          accessToken: MASKED_VALUE,
          refreshToken: MASKED_VALUE
        }
      }
    });
  });

  it('masks arrays', () => {
    expect(sanitizer.sanitize([{ apiKey: 'key' }, { value: 'safe' }])).toEqual([
      { apiKey: MASKED_VALUE },
      { value: 'safe' }
    ]);
  });

  it('does not modify non-sensitive fields', () => {
    expect(sanitizer.sanitize({ status: 'PASSED', count: 3 })).toEqual({
      status: 'PASSED',
      count: 3
    });
  });

  it('handles null, undefined and primitive values', () => {
    expect(sanitizer.sanitize(null)).toBeNull();
    expect(sanitizer.sanitize(undefined)).toBeUndefined();
    expect(sanitizer.sanitize(10)).toBe(10);
    expect(sanitizer.sanitize('safe value')).toBe('safe value');
  });

  it('masks JWT-like strings', () => {
    expect(sanitizer.sanitize('abc.def.ghi')).toBe(MASKED_VALUE);
  });
});
