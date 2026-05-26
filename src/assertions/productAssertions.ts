import type { Product } from '../types/product.types';
import {
  assertNonEmptyArray,
  assertNonEmptyString,
  assertNonNegativeNumber,
  assertPositiveNumber
} from './responseAssertions';

export const PRODUCT_ASSERTIONS_MODULE = 'productAssertions' as const;

export const assertProductHasRequiredFields = (product: Product): void => {
  assertPositiveNumber(product.id, 'Product id must be positive');
  assertNonEmptyString(product.title, 'Product title is required');
};

export const assertProductPriceIsValid = (product: Product): void => {
  assertNonNegativeNumber(product.price, 'Product price must be non-negative');
};

export const assertProductsListIsNotEmpty = (products: readonly Product[]): void => {
  assertNonEmptyArray(products, 'Products list must not be empty');
  products.forEach((product) => {
    assertProductHasRequiredFields(product);
    assertProductPriceIsValid(product);
  });
};
