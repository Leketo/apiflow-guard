export interface CartProduct {
  readonly id: number;
  readonly quantity: number;
  readonly title?: string;
  readonly price?: number;
  readonly total?: number;
  readonly discountedTotal?: number;
}

export interface Cart {
  readonly id: number;
  readonly userId: number;
  readonly products: readonly CartProduct[];
  readonly total?: number;
  readonly discountedTotal?: number;
  readonly totalProducts?: number;
  readonly totalQuantity?: number;
}

export interface CartsResponse {
  readonly carts: readonly Cart[];
  readonly total: number;
  readonly skip: number;
  readonly limit: number;
}

export interface AddCartProduct {
  readonly id: number;
  readonly quantity: number;
}

export interface AddCartRequest {
  readonly userId: number;
  readonly products: readonly AddCartProduct[];
}
