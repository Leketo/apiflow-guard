import 'dotenv/config';
import { z } from 'zod';

export const FRAMEWORK_NAME = 'APIFlow Guard' as const;

const DEFAULT_API_BASE_URL = 'https://dummyjson.com';
const DEFAULT_API_TIMEOUT_MS = 10_000;
const DEFAULT_API_ENV = 'local';
const DEFAULT_API_AUTH_USERNAME = 'emilys';
const DEFAULT_API_AUTH_PASSWORD = 'emilyspass';
const DEFAULT_API_AUTH_EXPIRES_IN_MINS = 30;
const DEFAULT_API_INVALID_TOKEN = 'invalid-token-for-negative-tests';
const DEFAULT_AI_PROVIDER = 'local';
const DEFAULT_AI_PROVIDER_FALLBACK = 'local';
const DEFAULT_AI_OPENAI_BASE_URL = 'https://api.openai.com/v1';
const DEFAULT_AI_OPENAI_MODEL = 'gpt-4o-mini';
const DEFAULT_AI_REQUEST_TIMEOUT_MS = 15_000;

const parseTimeout = (value: unknown): number => {
  if (value === undefined || value === '') {
    return DEFAULT_API_TIMEOUT_MS;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_API_TIMEOUT_MS;
};

const parseExpiresInMins = (value: unknown): number => {
  if (value === undefined || value === '') {
    return DEFAULT_API_AUTH_EXPIRES_IN_MINS;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_API_AUTH_EXPIRES_IN_MINS;
};

const parseAiTimeout = (value: unknown): number => {
  if (value === undefined || value === '') {
    return DEFAULT_AI_REQUEST_TIMEOUT_MS;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_AI_REQUEST_TIMEOUT_MS;
};

const environmentSchema = z.object({
  API_BASE_URL: z.string().url().default(DEFAULT_API_BASE_URL),
  API_TIMEOUT_MS: z.preprocess(parseTimeout, z.number().int().positive()),
  API_ENV: z.enum(['local', 'test', 'ci', 'staging', 'production']).default(DEFAULT_API_ENV),
  API_AUTH_USERNAME: z.string().min(1).default(DEFAULT_API_AUTH_USERNAME),
  API_AUTH_PASSWORD: z.string().min(1).default(DEFAULT_API_AUTH_PASSWORD),
  API_AUTH_EXPIRES_IN_MINS: z.preprocess(parseExpiresInMins, z.number().int().positive()),
  API_INVALID_TOKEN: z.string().min(1).default(DEFAULT_API_INVALID_TOKEN),
  AI_PROVIDER: z.enum(['local', 'openai']).default(DEFAULT_AI_PROVIDER),
  AI_PROVIDER_FALLBACK: z.enum(['local', 'none']).default(DEFAULT_AI_PROVIDER_FALLBACK),
  AI_OPENAI_API_KEY: z.string().optional().default(''),
  AI_OPENAI_BASE_URL: z.string().url().default(DEFAULT_AI_OPENAI_BASE_URL),
  AI_OPENAI_MODEL: z.string().min(1).default(DEFAULT_AI_OPENAI_MODEL),
  AI_REQUEST_TIMEOUT_MS: z.preprocess(parseAiTimeout, z.number().int().positive())
});

export type ApiEnvironmentName = z.infer<typeof environmentSchema>['API_ENV'];

export interface Environment {
  readonly apiBaseUrl: string;
  readonly apiTimeoutMs: number;
  readonly apiEnv: ApiEnvironmentName;
  readonly auth: {
    readonly username: string;
    readonly password: string;
    readonly expiresInMins: number;
    readonly invalidToken: string;
  };
  readonly ai: {
    readonly provider: 'local' | 'openai';
    readonly fallbackProvider: 'local' | 'none';
    readonly openAiApiKey?: string;
    readonly openAiBaseUrl: string;
    readonly openAiModel: string;
    readonly requestTimeoutMs: number;
  };
}

export const loadEnvironment = (source: NodeJS.ProcessEnv = process.env): Environment => {
  const parsed = environmentSchema.parse(source);

  return {
    apiBaseUrl: parsed.API_BASE_URL,
    apiTimeoutMs: parsed.API_TIMEOUT_MS,
    apiEnv: parsed.API_ENV,
    auth: {
      username: parsed.API_AUTH_USERNAME,
      password: parsed.API_AUTH_PASSWORD,
      expiresInMins: parsed.API_AUTH_EXPIRES_IN_MINS,
      invalidToken: parsed.API_INVALID_TOKEN
    },
    ai: {
      provider: parsed.AI_PROVIDER,
      fallbackProvider: parsed.AI_PROVIDER_FALLBACK,
      openAiApiKey: parsed.AI_OPENAI_API_KEY || undefined,
      openAiBaseUrl: parsed.AI_OPENAI_BASE_URL,
      openAiModel: parsed.AI_OPENAI_MODEL,
      requestTimeoutMs: parsed.AI_REQUEST_TIMEOUT_MS
    }
  };
};

export const environment = loadEnvironment();

export const getFrameworkName = (): typeof FRAMEWORK_NAME => FRAMEWORK_NAME;
