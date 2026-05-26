import { endpoints } from '../config/endpoints';
import { environment, type Environment } from '../config/environment';
import { ApiError } from '../core/apiError';
import { ApiManager } from '../core/apiManager';
import { AuthMode } from './authMode';
import { TokenStore } from './tokenStore';
import { authLoginResponseSchema, authenticatedUserSchema } from '../schemas/authSchema';
import type { AuthenticatedUser, AuthSession, LoginCredentials } from '../types/auth.types';

export const AUTH_SERVICE_NAME = 'AuthService' as const;

export interface AuthServiceConfig {
  readonly apiManager?: ApiManager;
  readonly tokenStore?: TokenStore;
  readonly environment?: Environment;
}

export class AuthService {
  private readonly apiManager: ApiManager;
  private readonly tokenStore: TokenStore;
  private readonly environment: Environment;

  constructor(config: AuthServiceConfig = {}) {
    this.environment = config.environment ?? environment;
    this.tokenStore = config.tokenStore ?? new TokenStore();
    this.apiManager =
      config.apiManager ??
      new ApiManager({
        environment: this.environment,
        tokenStore: this.tokenStore
      });
  }

  async login(credentials: LoginCredentials = this.defaultCredentials()): Promise<AuthSession> {
    const response = await this.apiManager.post<unknown>(endpoints.auth.login, credentials, {
      authMode: AuthMode.UNAUTHENTICATED,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const parsed = authLoginResponseSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid auth login response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    const session: AuthSession = {
      userId: parsed.data.id,
      username: parsed.data.username,
      email: parsed.data.email,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      accessToken: parsed.data.accessToken,
      refreshToken: parsed.data.refreshToken
    };

    this.tokenStore.setTokens({
      accessToken: session.accessToken,
      refreshToken: session.refreshToken
    });

    return session;
  }

  async getCurrentUser(): Promise<AuthenticatedUser> {
    const response = await this.apiManager.get<unknown>(endpoints.auth.me, {
      authMode: AuthMode.AUTHENTICATED
    });

    const parsed = authenticatedUserSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid authenticated user response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }

  logout(): void {
    this.tokenStore.clear();
  }

  isAuthenticated(): boolean {
    return this.tokenStore.hasAccessToken();
  }

  getAccessToken(): string | undefined {
    return this.tokenStore.getAccessToken();
  }

  private defaultCredentials(): LoginCredentials {
    return {
      username: this.environment.auth.username,
      password: this.environment.auth.password,
      expiresInMins: this.environment.auth.expiresInMins
    };
  }
}
