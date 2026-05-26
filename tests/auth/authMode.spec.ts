import { describe, expect, it } from 'vitest';
import { AuthMode } from '../../src/auth/authMode';

describe('AuthMode', () => {
  it('exposes AUTHENTICATED mode', () => {
    expect(AuthMode.AUTHENTICATED).toBe('authenticated');
  });

  it('exposes UNAUTHENTICATED mode', () => {
    expect(AuthMode.UNAUTHENTICATED).toBe('unauthenticated');
  });

  it('exposes INVALID_TOKEN mode', () => {
    expect(AuthMode.INVALID_TOKEN).toBe('invalid_token');
  });
});
