export enum AuthMode {
  AUTHENTICATED = 'authenticated',
  UNAUTHENTICATED = 'unauthenticated',
  INVALID_TOKEN = 'invalid_token'
}

export const authModes = Object.values(AuthMode);
