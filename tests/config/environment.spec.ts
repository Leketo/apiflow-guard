import { describe, expect, it } from 'vitest';
import { FRAMEWORK_NAME, getFrameworkName, loadEnvironment } from '../../src/config/environment';

describe('environment config', () => {
  it('loads safe defaults when variables are not defined', () => {
    expect(loadEnvironment({})).toEqual({
      apiBaseUrl: 'https://dummyjson.com',
      apiTimeoutMs: 10_000,
      apiEnv: 'local',
      auth: {
        username: 'emilys',
        password: 'emilyspass',
        expiresInMins: 30,
        invalidToken: 'invalid-token-for-negative-tests'
      },
      ai: {
        provider: 'local',
        fallbackProvider: 'local',
        openAiApiKey: undefined,
        openAiBaseUrl: 'https://api.openai.com/v1',
        openAiModel: 'gpt-4o-mini',
        requestTimeoutMs: 15_000
      }
    });
  });

  it('respects provided environment variables', () => {
    expect(
      loadEnvironment({
        API_BASE_URL: 'https://api.example.test',
        API_TIMEOUT_MS: '2500',
        API_ENV: 'test',
        API_AUTH_USERNAME: 'test-user',
        API_AUTH_PASSWORD: 'test-password',
        API_AUTH_EXPIRES_IN_MINS: '15',
        API_INVALID_TOKEN: 'invalid-test-token',
        AI_PROVIDER: 'openai',
        AI_PROVIDER_FALLBACK: 'none',
        AI_OPENAI_API_KEY: 'test-key',
        AI_OPENAI_BASE_URL: 'https://api.openai.test/v1',
        AI_OPENAI_MODEL: 'test-model',
        AI_REQUEST_TIMEOUT_MS: '5000'
      })
    ).toEqual({
      apiBaseUrl: 'https://api.example.test',
      apiTimeoutMs: 2500,
      apiEnv: 'test',
      auth: {
        username: 'test-user',
        password: 'test-password',
        expiresInMins: 15,
        invalidToken: 'invalid-test-token'
      },
      ai: {
        provider: 'openai',
        fallbackProvider: 'none',
        openAiApiKey: 'test-key',
        openAiBaseUrl: 'https://api.openai.test/v1',
        openAiModel: 'test-model',
        requestTimeoutMs: 5000
      }
    });
  });

  it('falls back to default timeout when timeout is invalid', () => {
    expect(loadEnvironment({ API_TIMEOUT_MS: 'invalid' }).apiTimeoutMs).toBe(10_000);
  });

  it('falls back to default auth expiration when expiration is invalid', () => {
    expect(loadEnvironment({ API_AUTH_EXPIRES_IN_MINS: 'invalid' }).auth.expiresInMins).toBe(30);
  });

  it('falls back to default AI timeout when timeout is invalid', () => {
    expect(loadEnvironment({ AI_REQUEST_TIMEOUT_MS: 'invalid' }).ai.requestTimeoutMs).toBe(15_000);
  });

  it('keeps the framework identity available', () => {
    expect(FRAMEWORK_NAME).toBe('APIFlow Guard');
    expect(getFrameworkName()).toBe('APIFlow Guard');
  });
});
