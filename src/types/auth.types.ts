import type { AuthMode } from '../auth/authMode';

export interface AuthContext {
  readonly mode: AuthMode;
}

export interface LoginCredentials {
  readonly username: string;
  readonly password: string;
  readonly expiresInMins?: number;
}

export interface AuthTokens {
  readonly accessToken: string;
  readonly refreshToken: string;
}

export interface AuthSession extends AuthTokens {
  readonly userId: number;
  readonly username: string;
  readonly email: string;
  readonly firstName?: string;
  readonly lastName?: string;
}

export interface AuthenticatedUser {
  readonly id: number;
  readonly username: string;
  readonly email: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly image?: string;
}
