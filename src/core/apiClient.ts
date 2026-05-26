import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse
} from 'axios';
import { ApiError } from './apiError';
import type { ApiHeaders, ApiResponse } from './apiResponse';
import { HttpMethod } from './httpMethod';
import type { ApiRequestOptions, RequestHeaders } from '../types/api.types';
import { logger, type Logger } from '../utils/logger';
import { maskSensitiveData } from '../utils/maskSensitiveData';

export interface ApiClientConfig {
  readonly baseUrl: string;
  readonly timeoutMs: number;
  readonly defaultHeaders?: RequestHeaders;
}

export interface HttpTransport {
  readonly request: <TData = unknown>(config: AxiosRequestConfig) => Promise<AxiosResponse<TData>>;
}

export interface ApiClientDependencies {
  readonly transport?: HttpTransport;
  readonly logger?: Logger;
  readonly now?: () => number;
}

const normalizeHeaders = (headers: unknown): ApiHeaders => {
  if (headers && typeof headers === 'object' && 'toJSON' in headers) {
    const jsonHeaders = (headers as { toJSON: () => Record<string, unknown> }).toJSON();
    return { ...jsonHeaders };
  }

  if (headers && typeof headers === 'object') {
    return { ...(headers as Record<string, unknown>) };
  }

  return {};
};

const buildUrl = (baseUrl: string, path: string): string => {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
};

export class ApiClient {
  private readonly transport: HttpTransport;
  private readonly logger: Logger;
  private readonly now: () => number;

  constructor(
    private readonly config: ApiClientConfig,
    dependencies: ApiClientDependencies = {}
  ) {
    this.transport =
      dependencies.transport ??
      axios.create({
        baseURL: config.baseUrl,
        timeout: config.timeoutMs,
        headers: config.defaultHeaders
      });
    this.logger = dependencies.logger ?? logger;
    this.now = dependencies.now ?? Date.now;
  }

  async request<TData = unknown>(options: ApiRequestOptions): Promise<ApiResponse<TData>> {
    const startedAt = this.now();
    const requestConfig: AxiosRequestConfig = {
      method: options.method,
      url: options.path,
      params: options.params,
      data: options.body,
      headers: {
        ...this.config.defaultHeaders,
        ...options.headers
      }
    };

    this.logger.debug('Executing API request', {
      method: options.method,
      url: buildUrl(this.config.baseUrl, options.path),
      params: options.params,
      headers: maskSensitiveData(requestConfig.headers)
    });

    try {
      const response = await this.transport.request<TData>(requestConfig);
      const durationMs = this.now() - startedAt;

      return {
        status: response.status,
        statusText: response.statusText,
        data: response.data,
        headers: normalizeHeaders(response.headers),
        durationMs,
        request: {
          method: options.method,
          url: buildUrl(this.config.baseUrl, options.path)
        }
      };
    } catch (error) {
      throw this.toApiError(error, options, startedAt);
    }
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

  private toApiError(error: unknown, options: ApiRequestOptions, startedAt: number): ApiError {
    const durationMs = this.now() - startedAt;
    const url = buildUrl(this.config.baseUrl, options.path);

    if (axios.isAxiosError(error)) {
      return this.fromAxiosError(error, options.method, url, durationMs);
    }

    return new ApiError('Unexpected API request error', {
      kind: 'unexpected',
      method: options.method,
      url,
      cause: error
    });
  }

  private fromAxiosError(
    error: AxiosError,
    method: HttpMethod,
    url: string,
    durationMs: number
  ): ApiError {
    if (error.response) {
      const response: ApiResponse<unknown> = {
        status: error.response.status,
        statusText: error.response.statusText,
        data: maskSensitiveData(error.response.data),
        headers: normalizeHeaders(error.response.headers),
        durationMs,
        request: { method, url }
      };

      return new ApiError(`HTTP request failed with status ${error.response.status}`, {
        kind: 'http',
        status: error.response.status,
        code: error.code,
        method,
        url,
        response,
        cause: error
      });
    }

    return new ApiError(error.message || 'Network API request error', {
      kind: 'network',
      code: error.code,
      method,
      url,
      cause: error
    });
  }
}

export const createApiClient = (config: ApiClientConfig): ApiClient => new ApiClient(config);
