import { describe, expect, it } from 'vitest';
import { AuthService } from '../../src/auth/authService';
import { TokenStore } from '../../src/auth/tokenStore';
import { ApiManager } from '../../src/core/apiManager';
import { USER_SERVICE_NAME, UserService } from '../../src/services/userService';

describe('UserService', () => {
  it('exposes the user service boundary', () => {
    expect(USER_SERVICE_NAME).toBe('UserService');
  });

  it('gets a user by id', async () => {
    const userService = new UserService();

    const user = await userService.getUserById(1);

    expect(user.id).toBe(1);
    expect(user.username).toEqual(expect.any(String));
    expect(user.email).toEqual(expect.any(String));
  });

  it('gets an authenticated user with an active token', async () => {
    const tokenStore = new TokenStore();
    const apiManager = new ApiManager({ tokenStore });
    const authService = new AuthService({ apiManager, tokenStore });
    const userService = new UserService({ apiManager });

    const session = await authService.login();
    const user = await userService.getAuthenticatedUser();

    expect(user.id).toBe(session.userId);
    expect(user.username).toBe(session.username);
    expect(user.email).toBe(session.email);
  });
});
