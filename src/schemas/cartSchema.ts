import { z } from 'zod';

export const addCartProductSchema = z.object({
  id: z.number().int().positive(),
  quantity: z.number().int().positive()
});

export const addCartRequestSchema = z.object({
  userId: z.number().int().positive(),
  products: z.array(addCartProductSchema).min(1)
});

export const cartProductSchema = z.object({
  id: z.number().int().positive(),
  quantity: z.number().int().positive(),
  title: z.string().optional(),
  price: z.number().nonnegative().optional(),
  total: z.number().nonnegative().optional(),
  discountedTotal: z.number().nonnegative().optional()
}).passthrough();

export const cartSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  products: z.array(cartProductSchema),
  total: z.number().nonnegative().optional(),
  discountedTotal: z.number().nonnegative().optional(),
  totalProducts: z.number().int().nonnegative().optional(),
  totalQuantity: z.number().int().nonnegative().optional()
}).passthrough();

export const cartsResponseSchema = z.object({
  carts: z.array(cartSchema),
  total: z.number().int().nonnegative(),
  skip: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative()
}).passthrough();

export type Cart = z.infer<typeof cartSchema>;
export type CartProduct = z.infer<typeof cartProductSchema>;
export type CartsResponse = z.infer<typeof cartsResponseSchema>;
export type AddCartRequest = z.infer<typeof addCartRequestSchema>;
