export const endpoints = {
  auth: {
    login: '/auth/login',
    me: '/auth/me'
  },
  users: {
    base: '/users',
    byId: (id: number) => `/users/${id}`,
    search: (query: string) => `/users/search?q=${encodeURIComponent(query)}`
  },
  products: {
    base: '/products',
    byId: (id: number) => `/products/${id}`,
    search: (query: string) => `/products/search?q=${encodeURIComponent(query)}`
  },
  carts: {
    base: '/carts',
    byId: (id: number) => `/carts/${id}`,
    byUser: (userId: number) => `/carts/user/${userId}`,
    add: '/carts/add'
  }
} as const;

export type EndpointKey = keyof typeof endpoints;
