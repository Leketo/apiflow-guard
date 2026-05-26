import type { AuthTokens } from '../types/auth.types';
import { maskSensitiveData } from '../utils/maskSensitiveData';

export interface TokenSnapshot {
  readonly accessToken?: string;
  readonly refreshToken?: string;
}

export class TokenStore {
  private accessToken?: string;
  private refreshToken?: string;

  setTokens(tokens: AuthTokens): void {
    this.accessToken = tokens.accessToken;
    this.refreshToken = tokens.refreshToken;
  }

  getAccessToken(): string | undefined {
    return this.accessToken;
  }

  getRefreshToken(): string | undefined {
    return this.refreshToken;
  }

  hasAccessToken(): boolean {
    return this.accessToken !== undefined && this.accessToken.length > 0;
  }

  getAuthorizationHeader(): string | undefined {
    return this.accessToken ? `Bearer ${this.accessToken}` : undefined;
  }

  getMaskedSnapshot(): TokenSnapshot {
    return maskSensitiveData({
      accessToken: this.accessToken,
      refreshToken: this.refreshToken
    });
  }

  clear(): void {
    this.accessToken = undefined;
    this.refreshToken = undefined;
  }
}
