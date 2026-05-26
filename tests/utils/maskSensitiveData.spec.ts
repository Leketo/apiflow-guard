import { describe, expect, it } from 'vitest';
import { maskSensitiveData } from '../../src/utils/maskSensitiveData';

describe('maskSensitiveData', () => {
  it('masks password values', () => {
    expect(maskSensitiveData({ password: 'secret-password' })).toEqual({ password: '***' });
  });

  it('masks token values', () => {
    expect(maskSensitiveData({ token: 'abc123' })).toEqual({ token: '***' });
  });

  it('masks authorization values', () => {
    expect(maskSensitiveData({ authorization: 'Bearer abc123' })).toEqual({
      authorization: '***'
    });
  });

  it('masks nested sensitive values', () => {
    const result = maskSensitiveData({
      user: {
        name: 'Test User',
        credentials: {
          accessToken: 'access-token',
          refreshToken: 'refresh-token'
        }
      }
    });

    expect(result).toEqual({
      user: {
        name: 'Test User',
        credentials: {
          accessToken: '***',
          refreshToken: '***'
        }
      }
    });
  });

  it('does not mutate the original object', () => {
    const input = {
      password: 'secret-password',
      profile: {
        token: 'abc123'
      }
    };

    const result = maskSensitiveData(input);

    expect(result).not.toBe(input);
    expect(input).toEqual({
      password: 'secret-password',
      profile: {
        token: 'abc123'
      }
    });
  });
});
