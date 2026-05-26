import { endpoints } from '../config/endpoints';
import { ApiError } from '../core/apiError';
import { ApiManager } from '../core/apiManager';
import { productSchema, productsResponseSchema } from '../schemas/productSchema';
import type { Product, ProductsResponse } from '../types/product.types';

export const PRODUCT_SERVICE_NAME = 'ProductService' as const;

export interface ProductServiceConfig {
  readonly apiManager?: ApiManager;
}

export class ProductService {
  private readonly apiManager: ApiManager;

  constructor(config: ProductServiceConfig = {}) {
    this.apiManager = config.apiManager ?? new ApiManager();
  }

  async getProducts(): Promise<ProductsResponse> {
    const response = await this.apiManager.get<unknown>(endpoints.products.base);
    const parsed = productsResponseSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid products response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }

  async getProductById(productId: number): Promise<Product> {
    const response = await this.apiManager.get<unknown>(endpoints.products.byId(productId));
    const parsed = productSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid product response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }

  async searchProducts(query: string): Promise<ProductsResponse> {
    const response = await this.apiManager.get<unknown>(endpoints.products.search(query));
    const parsed = productsResponseSchema.safeParse(response.data);

    if (!parsed.success) {
      throw new ApiError('Invalid products search response', {
        kind: 'unexpected',
        method: response.request.method,
        url: response.request.url,
        cause: parsed.error
      });
    }

    return parsed.data;
  }
}
