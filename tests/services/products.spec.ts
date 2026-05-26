import { describe, expect, it } from 'vitest';
import { PRODUCT_SERVICE_NAME, ProductService } from '../../src/services/productService';

describe('ProductService', () => {
  it('exposes the product service boundary', () => {
    expect(PRODUCT_SERVICE_NAME).toBe('ProductService');
  });

  it('gets products', async () => {
    const productService = new ProductService();

    const response = await productService.getProducts();

    expect(response.products.length).toBeGreaterThan(0);
    expect(response.total).toBeGreaterThan(0);
    expect(response.products[0]).toMatchObject({
      id: expect.any(Number),
      title: expect.any(String),
      price: expect.any(Number)
    });
  });

  it('gets a product by id', async () => {
    const productService = new ProductService();

    const product = await productService.getProductById(1);

    expect(product.id).toBe(1);
    expect(product.title).toEqual(expect.any(String));
    expect(product.price).toEqual(expect.any(Number));
    expect(product.category).toEqual(expect.any(String));
  });
});
