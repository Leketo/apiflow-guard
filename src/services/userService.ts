import { AuthMode } from '../auth/authMode';
import { endpoints } from '../config/endpoints';
import { ApiError } from '../core/apiError';
import { ApiManager } from '../core/apiManager';
import { authenticatedUserSchema } from '../schemas/authSchema';
import { userSchema, usersResponseSchema } from '../schemas/userSchema';
import type { AuthenticatedUser } from '../types/auth.types';
import type { User, UsersResponse } from '../types/user.types';

export const USER_SERVICE_NAME = 'UserService' as const;

export interface UserServiceConfig {
  readonly apiManager?: ApiManager;
}

export class UserService {
  private readonly apiManager: ApiManager;

  constructor(config: UserServiceConfig = {}) {
    this.apiManager = config.apiManager ?? new ApiManager();
  }

  async getUserById(userId: number): Promise<User> {
    const response = await this.apiManager.get<unknown>(endpoints.users.byId(userId));
    const parsed = userSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid user response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }

  async getAuthenticatedUser(): Promise<AuthenticatedUser> {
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

  async searchUsers(query: string): Promise<UsersResponse> {
    const response = await this.apiManager.get<unknown>(endpoints.users.search(query));
    const parsed = usersResponseSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid users search response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }
}
