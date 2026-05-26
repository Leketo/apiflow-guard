export interface User {
  readonly id: number;
  readonly username: string;
  readonly email: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly image?: string;
}

export interface UsersResponse {
  readonly users: readonly User[];
  readonly total: number;
  readonly skip: number;
  readonly limit: number;
}
