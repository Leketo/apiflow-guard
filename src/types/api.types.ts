import type { HttpMethod } from '../core/httpMethod';
import type { AuthMode } from '../auth/authMode';

export type QueryParams = Readonly<Record<string, string | number | boolean | null | undefined>>;
export type RequestHeaders = Readonly<Record<string, string>>;

export interface ApiRequestOptions {
  readonly method: HttpMethod;
  readonly path: string;
  readonly body?: unknown;
  readonly params?: QueryParams;
  readonly headers?: RequestHeaders;
  readonly authMode?: AuthMode;
}
