import { describe, expect, it } from 'vitest';
import { ApiError } from '../../src/core/apiError';
import { HttpMethod } from '../../src/core/httpMethod';

describe('ApiError', () => {
  it('creates an error with a message', () => {
    const error = new ApiError('Request failed');

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Request failed');
    expect(error.name).toBe('ApiError');
  });

  it('preserves status, method and url metadata', () => {
    const error = new ApiError('Request failed', {
      kind: 'http',
      status: 404,
      method: HttpMethod.GET,
      url: 'https://api.example.test/users/1'
    });

    expect(error.kind).toBe('http');
    expect(error.status).toBe(404);
    expect(error.method).toBe(HttpMethod.GET);
    expect(error.url).toBe('https://api.example.test/users/1');
  });
});
