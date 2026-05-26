import { describe, expect, it } from 'vitest';
import { AUTH_SERVICE_NAME, AuthService } from '../../src/auth/authService';
import { AuthMode } from '../../src/auth/authMode';
import { TokenStore } from '../../src/auth/tokenStore';
import { endpoints } from '../../src/config/endpoints';
import { environment } from '../../src/config/environment';
import { ApiError } from '../../src/core/apiError';
import { ApiManager } from '../../src/core/apiManager';

describe('AuthService', () => {
  it('exposes the auth service boundary', () => {
    expect(AUTH_SERVICE_NAME).toBe('AuthService');
  });

  it('logs in against DummyJSON and returns tokens', async () => {
    const tokenStore = new TokenStore();
    const authService = new AuthService({ tokenStore });

    const session = await authService.login();

    expect(session.accessToken).toEqual(expect.any(String));
    expect(session.refreshToken).toEqual(expect.any(String));
    expect(session.username).toBe(environment.auth.username);
    expect(tokenStore.hasAccessToken()).toBe(true);
  });

  it('gets the current authenticated user', async () => {
    const tokenStore = new TokenStore();
    const authService = new AuthService({ tokenStore });

    await authService.login();
    const user = await authService.getCurrentUser();

    expect(user.id).toEqual(expect.any(Number));
    expect(user.username).toBe(environment.auth.username);
    expect(user.email).toEqual(expect.any(String));
  });

  it('logs out and clears tokens', async () => {
    const tokenStore = new TokenStore();
    const authService = new AuthService({ tokenStore });

    await authService.login();
    authService.logout();

    expect(authService.isAuthenticated()).toBe(false);
    expect(tokenStore.hasAccessToken()).toBe(false);
  });

  it('returns a controlled error for invalid credentials', async () => {
    const authService = new AuthService({ tokenStore: new TokenStore() });

    await expect(
      authService.login({
        username: 'invalid-user',
        password: 'invalid-password',
        expiresInMins: environment.auth.expiresInMins
      })
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('fails /auth/me without a token', async () => {
    const apiManager = new ApiManager();

    await expect(
      apiManager.get(endpoints.auth.me, {
        authMode: AuthMode.UNAUTHENTICATED
      })
    ).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'http'
    });
  });

  it('fails /auth/me with an invalid token', async () => {
    const apiManager = new ApiManager();

    await expect(
      apiManager.get(endpoints.auth.me, {
        authMode: AuthMode.INVALID_TOKEN
      })
    ).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'http'
    });
  });
});
