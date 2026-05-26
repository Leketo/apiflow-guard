import type { AuthSession, AuthenticatedUser } from '../types/auth.types';
import type { User } from '../types/user.types';
import { assertNonEmptyString, assertPositiveNumber } from './responseAssertions';

export const USER_ASSERTIONS_MODULE = 'userAssertions' as const;

export const assertUserHasRequiredFields = (user: User | AuthenticatedUser): void => {
  assertPositiveNumber(user.id, 'User id must be positive');
  assertNonEmptyString(user.username, 'User username is required');
  assertNonEmptyString(user.email, 'User email is required');
};

export const assertAuthenticatedUserMatchesLogin = (
  loginResponse: AuthSession,
  currentUser: AuthenticatedUser
): void => {
  assertUserHasRequiredFields(currentUser);

  if (loginResponse.userId !== currentUser.id) {
    throw new Error('Authenticated user id does not match login session');
  }

  if (loginResponse.username !== currentUser.username) {
    throw new Error('Authenticated username does not match login session');
  }
};
