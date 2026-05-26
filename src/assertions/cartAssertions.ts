import type { Cart, CartsResponse } from '../types/cart.types';
import { assertNonEmptyArray, assertPositiveNumber } from './responseAssertions';

export const CART_ASSERTIONS_MODULE = 'cartAssertions' as const;

export const assertCartProductsAreValid = (cart: Cart): void => {
  cart.products.forEach((product) => {
    assertPositiveNumber(product.id, 'Cart product id must be positive');
    assertPositiveNumber(product.quantity, 'Cart product quantity must be positive');
  });
};

export const assertCartHasRequiredFields = (cart: Cart): void => {
  assertPositiveNumber(cart.id, 'Cart id must be positive');
  assertPositiveNumber(cart.userId, 'Cart userId must be positive');
  assertCartProductsAreValid(cart);
};

export const assertCartsResponseIsValid = (cartsResponse: CartsResponse): void => {
  cartsResponse.carts.forEach(assertCartHasRequiredFields);
};

export const assertCartsResponseHasCarts = (cartsResponse: CartsResponse): void => {
  assertCartsResponseIsValid(cartsResponse);
  assertNonEmptyArray(cartsResponse.carts, 'Expected user carts to contain at least one cart');
};
