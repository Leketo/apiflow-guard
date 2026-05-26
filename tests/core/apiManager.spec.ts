import { describe, expect, it, vi } from 'vitest';
import { AuthMode } from '../../src/auth/authMode';
import { TokenStore } from '../../src/auth/tokenStore';
import { ApiManager } from '../../src/core/apiManager';
import type { ApiClient } from '../../src/core/apiClient';
import type { ApiResponse } from '../../src/core/apiResponse';
import { HttpMethod } from '../../src/core/httpMethod';

const createResponse = <TData>(data: TData): ApiResponse<TData> => ({
  status: 200,
  statusText: 'OK',
  data,
  headers: {},
  durationMs: 1,
  request: {
    method: HttpMethod.GET,
    url: 'https://api.example.test/mock'
  }
});

describe('ApiManager', () => {
  it('delegates GET requests to ApiClient', async () => {
    const request = vi.fn(async () => createResponse({ ok: true }));
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient
    });

    await manager.get('/users');

    expect(request).toHaveBeenCalledWith({
      method: HttpMethod.GET,
      path: '/users'
    });
  });

  it('delegates POST requests to ApiClient', async () => {
    const request = vi.fn(async () => createResponse({ id: 1 }));
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient
    });

    await manager.post('/users', { name: 'Ada' });

    expect(request).toHaveBeenCalledWith({
      method: HttpMethod.POST,
      path: '/users',
      body: { name: 'Ada' }
    });
  });

  it('allows extra headers', async () => {
    const request = vi.fn(async () => createResponse({ ok: true }));
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient
    });

    await manager.get('/users', {
      headers: {
        authorization: 'Bearer token'
      }
    });

    expect(request).toHaveBeenCalledWith({
      method: HttpMethod.GET,
      path: '/users',
      headers: {
        authorization: 'Bearer token'
      }
    });
  });

  it('returns ApiResponse from the client', async () => {
    const apiResponse = createResponse({ ok: true });
    const request = vi.fn(async () => apiResponse);
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient
    });

    await expect(manager.get('/health')).resolves.toBe(apiResponse);
  });

  it('adds Authorization header for authenticated requests', async () => {
    const tokenStore = new TokenStore();
    tokenStore.setTokens({
      accessToken: 'real-access-token',
      refreshToken: 'real-refresh-token'
    });
    const request = vi.fn(async () => createResponse({ ok: true }));
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient,
      tokenStore
    });

    await manager.get('/auth/me', {
      authMode: AuthMode.AUTHENTICATED
    });

    expect(request).toHaveBeenCalledWith({
      method: HttpMethod.GET,
      path: '/auth/me',
      headers: {
        Authorization: 'Bearer real-access-token'
      }
    });
  });

  it('does not add Authorization header for unauthenticated requests', async () => {
    const request = vi.fn(async () => createResponse({ ok: true }));
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient
    });

    await manager.get('/auth/me', {
      authMode: AuthMode.UNAUTHENTICATED
    });

    expect(request).toHaveBeenCalledWith({
      method: HttpMethod.GET,
      path: '/auth/me'
    });
  });

  it('adds controlled invalid token for negative auth requests', async () => {
    const request = vi.fn(async () => createResponse({ ok: true }));
    const manager = new ApiManager({
      client: { request } as unknown as ApiClient,
      environment: {
        apiBaseUrl: 'https://api.example.test',
        apiTimeoutMs: 1000,
        apiEnv: 'test',
        auth: {
          username: 'user',
          password: 'password',
          expiresInMins: 30,
          invalidToken: 'controlled-invalid-token'
        },
        ai: {
          provider: 'local',
          fallbackProvider: 'local',
          openAiApiKey: undefined,
          openAiBaseUrl: 'https://api.openai.com/v1',
          openAiModel: 'gpt-4o-mini',
          requestTimeoutMs: 15_000
        }
      }
    });

    await manager.get('/auth/me', {
      authMode: AuthMode.INVALID_TOKEN
    });

    expect(request).toHaveBeenCalledWith({
      method: HttpMethod.GET,
      path: '/auth/me',
      headers: {
        Authorization: 'Bearer controlled-invalid-token'
      }
    });
  });
});
