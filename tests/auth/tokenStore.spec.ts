import { describe, expect, it } from 'vitest';
import { TokenStore } from '../../src/auth/tokenStore';

describe('TokenStore', () => {
  it('starts without tokens', () => {
    const tokenStore = new TokenStore();

    expect(tokenStore.getAccessToken()).toBeUndefined();
    expect(tokenStore.getRefreshToken()).toBeUndefined();
    expect(tokenStore.hasAccessToken()).toBe(false);
  });

  it('stores accessToken and refreshToken', () => {
    const tokenStore = new TokenStore();

    tokenStore.setTokens({
      accessToken: 'access-token',
      refreshToken: 'refresh-token'
    });

    expect(tokenStore.getAccessToken()).toBe('access-token');
    expect(tokenStore.getRefreshToken()).toBe('refresh-token');
  });

  it('returns Authorization header with Bearer token', () => {
    const tokenStore = new TokenStore();

    tokenStore.setTokens({
      accessToken: 'access-token',
      refreshToken: 'refresh-token'
    });

    expect(tokenStore.getAuthorizationHeader()).toBe('Bearer access-token');
  });

  it('indicates when an accessToken exists', () => {
    const tokenStore = new TokenStore();

    tokenStore.setTokens({
      accessToken: 'access-token',
      refreshToken: 'refresh-token'
    });

    expect(tokenStore.hasAccessToken()).toBe(true);
  });

  it('clears tokens', () => {
    const tokenStore = new TokenStore();

    tokenStore.setTokens({
      accessToken: 'access-token',
      refreshToken: 'refresh-token'
    });
    tokenStore.clear();

    expect(tokenStore.getAccessToken()).toBeUndefined();
    expect(tokenStore.getRefreshToken()).toBeUndefined();
    expect(tokenStore.hasAccessToken()).toBe(false);
  });

  it('does not expose full tokens in masked snapshot', () => {
    const tokenStore = new TokenStore();

    tokenStore.setTokens({
      accessToken: 'access-token',
      refreshToken: 'refresh-token'
    });

    expect(tokenStore.getMaskedSnapshot()).toEqual({
      accessToken: '***',
      refreshToken: '***'
    });
  });
});
