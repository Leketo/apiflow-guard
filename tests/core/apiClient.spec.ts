import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { ApiClient, type HttpTransport } from '../../src/core/apiClient';
import { ApiError } from '../../src/core/apiError';
import { HttpMethod } from '../../src/core/httpMethod';

const createResponse = <TData>(data: TData, overrides: Partial<AxiosResponse<TData>> = {}) =>
  ({
    data,
    status: 200,
    statusText: 'OK',
    headers: { 'x-test': 'true' },
    config: {} as AxiosResponse<TData>['config'],
    ...overrides
  }) as AxiosResponse<TData>;

const createClient = (transport: HttpTransport, nowValues = [100, 125]) => {
  const now = vi.fn();
  for (const value of nowValues) {
    now.mockReturnValueOnce(value);
  }

  return new ApiClient(
    {
      baseUrl: 'https://api.example.test',
      timeoutMs: 1000,
      defaultHeaders: {
        'x-framework': 'APIFlow Guard'
      }
    },
    {
      transport,
      now
    }
  );
};

describe('ApiClient', () => {
  it('executes a mocked GET and returns a normalized ApiResponse', async () => {
    const request = vi.fn(async () => createResponse({ ok: true }));
    const client = createClient({ request: request as HttpTransport['request'] });

    const response = await client.get<{ ok: boolean }>('/health');

    expect(response).toEqual({
      status: 200,
      statusText: 'OK',
      data: { ok: true },
      headers: { 'x-test': 'true' },
      durationMs: 25,
      request: {
        method: HttpMethod.GET,
        url: 'https://api.example.test/health'
      }
    });
  });

  it('executes POST with body', async () => {
    const request = vi.fn(async (_config: AxiosRequestConfig) => createResponse({ id: 1 }));
    const client = createClient({ request: request as HttpTransport['request'] });

    await client.post('/users', { name: 'Ada' });

    const requestConfig = request.mock.calls[0]?.[0] as AxiosRequestConfig;
    expect(requestConfig.method).toBe(HttpMethod.POST);
    expect(requestConfig.url).toBe('/users');
    expect(requestConfig.data).toEqual({ name: 'Ada' });
  });

  it('includes per-request headers', async () => {
    const request = vi.fn(async (_config: AxiosRequestConfig) => createResponse({ ok: true }));
    const client = createClient({ request: request as HttpTransport['request'] });

    await client.get('/users', {
      headers: {
        authorization: 'Bearer test-token'
      }
    });

    const requestConfig = request.mock.calls[0]?.[0] as AxiosRequestConfig;
    expect(requestConfig.headers).toMatchObject({
      'x-framework': 'APIFlow Guard',
      authorization: 'Bearer test-token'
    });
  });

  it('includes query params', async () => {
    const request = vi.fn(async (_config: AxiosRequestConfig) => createResponse({ users: [] }));
    const client = createClient({ request: request as HttpTransport['request'] });

    await client.get('/users', {
      params: {
        limit: 10,
        active: true
      }
    });

    const requestConfig = request.mock.calls[0]?.[0] as AxiosRequestConfig;
    expect(requestConfig.params).toEqual({
      limit: 10,
      active: true
    });
  });

  it('converts HTTP errors into ApiError', async () => {
    const axiosError = {
      isAxiosError: true,
      message: 'Request failed with status code 404',
      code: 'ERR_BAD_REQUEST',
      response: createResponse(
        { password: 'should-not-leak' },
        {
          status: 404,
          statusText: 'Not Found'
        }
      )
    };
    const request = vi.fn(async () => Promise.reject(axiosError));
    const client = createClient({ request: request as HttpTransport['request'] });

    try {
      await client.get('/missing');
      throw new Error('Expected request to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({
        name: 'ApiError',
        kind: 'http',
        status: 404,
        code: 'ERR_BAD_REQUEST',
        method: HttpMethod.GET,
        url: 'https://api.example.test/missing'
      });
    }
  });

  it('converts network errors into ApiError', async () => {
    const axiosError = {
      isAxiosError: true,
      message: 'Network Error',
      code: 'ERR_NETWORK'
    };
    const request = vi.fn(async () => Promise.reject(axiosError));
    const client = createClient({ request: request as HttpTransport['request'] });

    await expect(client.get('/network-failure')).rejects.toMatchObject({
      name: 'ApiError',
      kind: 'network',
      code: 'ERR_NETWORK',
      method: HttpMethod.GET,
      url: 'https://api.example.test/network-failure'
    });
  });
});
