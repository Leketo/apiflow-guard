import { AuthMode } from '../auth/authMode';
import { TokenStore } from '../auth/tokenStore';
import { environment, type Environment } from '../config/environment';
import type { ApiRequestOptions, RequestHeaders } from '../types/api.types';
import { ApiClient, type ApiClientConfig } from './apiClient';
import type { ApiResponse } from './apiResponse';
import { HttpMethod } from './httpMethod';

export interface ApiManagerConfig {
  readonly client?: ApiClient;
  readonly environment?: Environment;
  readonly defaultHeaders?: ApiClientConfig['defaultHeaders'];
  readonly tokenStore?: TokenStore;
}

export class ApiManager {
  private readonly client: ApiClient;
  private readonly tokenStore: TokenStore;
  private readonly environment: Environment;

  constructor(config: ApiManagerConfig = {}) {
    const env = config.environment ?? environment;
    this.environment = env;
    this.tokenStore = config.tokenStore ?? new TokenStore();
    this.client =
      config.client ??
      new ApiClient({
        baseUrl: env.apiBaseUrl,
        timeoutMs: env.apiTimeoutMs,
        defaultHeaders: config.defaultHeaders
      });
  }

  request<TData = unknown>(options: ApiRequestOptions): Promise<ApiResponse<TData>> {
    const { authMode: _authMode, ...clientOptions } = options;
    const headers = this.resolveHeaders(options);

    return this.client.request<TData>(headers ? { ...clientOptions, headers } : clientOptions);
  }

  get<TData = unknown>(
    path: string,
    options: Omit<ApiRequestOptions, 'method' | 'path' | 'body'> = {}
  ): Promise<ApiResponse<TData>> {
    return this.request<TData>({ ...options, method: HttpMethod.GET, path });
  }

  post<TData = unknown>(
    path: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, 'method' | 'path' | 'body'> = {}
  ): Promise<ApiResponse<TData>> {
    return this.request<TData>({ ...options, method: HttpMethod.POST, path, body });
  }

  put<TData = unknown>(
    path: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, 'method' | 'path' | 'body'> = {}
  ): Promise<ApiResponse<TData>> {
    return this.request<TData>({ ...options, method: HttpMethod.PUT, path, body });
  }

  patch<TData = unknown>(
    path: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, 'method' | 'path' | 'body'> = {}
  ): Promise<ApiResponse<TData>> {
    return this.request<TData>({ ...options, method: HttpMethod.PATCH, path, body });
  }

  delete<TData = unknown>(
    path: string,
    options: Omit<ApiRequestOptions, 'method' | 'path' | 'body'> = {}
  ): Promise<ApiResponse<TData>> {
    return this.request<TData>({ ...options, method: HttpMethod.DELETE, path });
  }

  private resolveHeaders(options: ApiRequestOptions): RequestHeaders | undefined {
    const authHeader = this.resolveAuthorizationHeader(options.authMode);
    const headers = {
      ...options.headers,
      ...authHeader
    };

    return Object.keys(headers).length > 0 ? headers : undefined;
  }

  private resolveAuthorizationHeader(authMode?: AuthMode): RequestHeaders | undefined {
    if (authMode === undefined || authMode === AuthMode.UNAUTHENTICATED) {
      return undefined;
    }

    if (authMode === AuthMode.INVALID_TOKEN) {
      return {
        Authorization: `Bearer ${this.environment.auth.invalidToken}`
      };
    }

    const authorization = this.tokenStore.getAuthorizationHeader();

    return authorization ? { Authorization: authorization } : undefined;
  }
}

export const createApiManager = (config?: ApiManagerConfig): ApiManager => new ApiManager(config);
