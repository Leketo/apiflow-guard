export interface Product {
  readonly id: number;
  readonly title: string;
  readonly price: number;
  readonly category?: string;
  readonly description?: string;
  readonly stock?: number;
}

export interface ProductsResponse {
  readonly products: readonly Product[];
  readonly total: number;
  readonly skip: number;
  readonly limit: number;
}
