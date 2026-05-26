import type { HttpMethod } from './httpMethod';

export type ApiHeaders = Readonly<Record<string, unknown>>;

export interface ApiRequestMetadata {
  readonly method: HttpMethod;
  readonly url: string;
}

export interface ApiResponse<TData = unknown> {
  readonly status: number;
  readonly statusText: string;
  readonly data: TData;
  readonly headers: ApiHeaders;
  readonly durationMs: number;
  readonly request: ApiRequestMetadata;
}
