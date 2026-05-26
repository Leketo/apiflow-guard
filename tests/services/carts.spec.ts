import { describe, expect, it } from 'vitest';
import { CART_SERVICE_NAME, CartService } from '../../src/services/cartService';

describe('CartService', () => {
  it('exposes the cart service boundary', () => {
    expect(CART_SERVICE_NAME).toBe('CartService');
  });

  it('gets carts by user id', async () => {
    const cartService = new CartService();

    const response = await cartService.getUserCarts(1);

    expect(response.carts.length).toBeGreaterThan(0);
    expect(response.carts[0]?.userId).toBe(1);
    expect(response.carts[0]?.products.length).toBeGreaterThan(0);
  });

  it('gets a cart by id', async () => {
    const cartService = new CartService();

    const cart = await cartService.getCartById(1);

    expect(cart.id).toBe(1);
    expect(cart.userId).toEqual(expect.any(Number));
    expect(cart.products.length).toBeGreaterThan(0);
    expect(cart.products[0]).toMatchObject({
      id: expect.any(Number),
      quantity: expect.any(Number)
    });
  });

  it('adds a cart through DummyJSON simulation', async () => {
    const cartService = new CartService();

    const cart = await cartService.addCart({
      userId: 1,
      products: [
        {
          id: 1,
          quantity: 2
        }
      ]
    });

    expect(cart.id).toEqual(expect.any(Number));
    expect(cart.userId).toBe(1);
    expect(cart.products.length).toBeGreaterThan(0);
    expect(cart.products[0]).toMatchObject({
      id: 1,
      quantity: 2
    });
  });
});
