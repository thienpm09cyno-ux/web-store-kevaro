import { cartService } from "@/lib/commerce/cart";
import { collectionsService } from "@/lib/commerce/collections";
import { ordersService } from "@/lib/commerce/orders";
import { productsService } from "@/lib/commerce/products";
import type { CommerceClient } from "@/lib/commerce/types";

export const commerce: CommerceClient = {
  products: productsService,
  collections: collectionsService,
  cart: cartService,
  orders: ordersService,
};
