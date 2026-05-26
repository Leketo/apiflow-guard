import type { ApiResponse } from './apiResponse';
import type { HttpMethod } from './httpMethod';

export type ApiErrorKind = 'http' | 'network' | 'unexpected';

export interface ApiErrorOptions {
  readonly kind?: ApiErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly url?: string;
  readonly method?: HttpMethod;
  readonly response?: ApiResponse<unknown>;
  readonly cause?: unknown;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly url?: string;
  readonly method?: HttpMethod;
  readonly response?: ApiResponse<unknown>;
  override readonly cause?: unknown;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.kind = options.kind ?? 'unexpected';
    this.status = options.status;
    this.code = options.code;
    this.url = options.url;
    this.method = options.method;
    this.response = options.response;
    this.cause = options.cause;
  }
}
