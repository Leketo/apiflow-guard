import { endpoints } from '../config/endpoints';
import { ApiError } from '../core/apiError';
import { ApiManager } from '../core/apiManager';
import { addCartRequestSchema, cartSchema, cartsResponseSchema } from '../schemas/cartSchema';
import type { AddCartRequest, Cart, CartsResponse } from '../types/cart.types';

export const CART_SERVICE_NAME = 'CartService' as const;

export interface CartServiceConfig {
  readonly apiManager?: ApiManager;
}

export class CartService {
  private readonly apiManager: ApiManager;

  constructor(config: CartServiceConfig = {}) {
    this.apiManager = config.apiManager ?? new ApiManager();
  }

  async getUserCarts(userId: number): Promise<CartsResponse> {
    const response = await this.apiManager.get<unknown>(endpoints.carts.byUser(userId));
    const parsed = cartsResponseSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid user carts response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }

  async getCartById(cartId: number): Promise<Cart> {
    const response = await this.apiManager.get<unknown>(endpoints.carts.byId(cartId));
    const parsed = cartSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid cart response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }

  async addCart(payload: AddCartRequest): Promise<Cart> {
    const request = addCartRequestSchema.parse(payload);
    const response = await this.apiManager.post<unknown>(endpoints.carts.add, request, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const parsed = cartSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid add cart response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }
}
