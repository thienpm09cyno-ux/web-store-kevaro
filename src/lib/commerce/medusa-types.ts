import { z } from "zod";

const metadataSchema = z
  .record(z.string(), z.unknown())
  .nullish()
  .transform((value) => value ?? {});

const medusaImageSchema = z
  .object({
    id: z.string(),
    url: z.string().min(1),
    metadata: metadataSchema,
  })
  .passthrough();

export const medusaCollectionSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    handle: z.string(),
    metadata: metadataSchema,
  })
  .passthrough();

const medusaProductTagSchema = z
  .object({
    id: z.string(),
    value: z.string(),
    metadata: metadataSchema,
  })
  .passthrough();

const medusaCategorySchema = z
  .object({
    id: z.string(),
    name: z.string(),
    handle: z.string(),
  })
  .passthrough();

const medusaOptionValueSchema = z
  .object({
    id: z.string(),
    value: z.string(),
    metadata: metadataSchema,
  })
  .passthrough();

const medusaProductOptionSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    values: z.array(medusaOptionValueSchema).default([]),
  })
  .passthrough();

const medusaVariantOptionSchema = z
  .object({
    id: z.string(),
    option_id: z.string(),
    value: z.string(),
  })
  .passthrough();

const medusaCalculatedPriceSchema = z
  .object({
    calculated_amount: z.number(),
    original_amount: z.number().nullish(),
    currency_code: z.string(),
  })
  .passthrough();

const medusaProductVariantSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    sku: z.string().nullish(),
    thumbnail: z.string().nullish(),
    inventory_quantity: z.number().nullish(),
    allow_backorder: z.boolean().nullish(),
    manage_inventory: z.boolean().nullish(),
    options: z.array(medusaVariantOptionSchema).default([]),
    calculated_price: medusaCalculatedPriceSchema.nullish(),
  })
  .passthrough();

export const medusaStoreProductSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    handle: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    subtitle: z.string().nullish(),
    description: z.string().nullish(),
    thumbnail: z.string().nullish(),
    images: z.array(medusaImageSchema).default([]),
    collection: medusaCollectionSchema.nullish(),
    categories: z.array(medusaCategorySchema).default([]),
    tags: z.array(medusaProductTagSchema).default([]),
    options: z.array(medusaProductOptionSchema).default([]),
    variants: z.array(medusaProductVariantSchema).default([]),
    metadata: metadataSchema,
  })
  .passthrough();

export const medusaStoreProductsResponseSchema = z
  .object({
    products: z.array(medusaStoreProductSchema),
    count: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
  })
  .passthrough();

export const medusaStoreCollectionsResponseSchema = z
  .object({
    collections: z.array(medusaCollectionSchema),
    count: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
  })
  .passthrough();

const medusaCartProductSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    handle: z.string(),
    thumbnail: z.string().nullish(),
    metadata: metadataSchema,
    images: z.array(medusaImageSchema).default([]),
    options: z.array(medusaProductOptionSchema).default([]),
  })
  .passthrough();

const medusaCartVariantSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    sku: z.string().nullish(),
    options: z.array(medusaVariantOptionSchema).default([]),
  })
  .passthrough();

const medusaCartLineItemSchema = z
  .object({
    id: z.string(),
    variant_id: z.string(),
    product_id: z.string(),
    product_handle: z.string().nullish(),
    product_title: z.string().nullish(),
    title: z.string(),
    thumbnail: z.string().nullish(),
    variant_sku: z.string().nullish(),
    variant_title: z.string().nullish(),
    quantity: z.number().int().positive(),
    unit_price: z.number().nonnegative(),
    compare_at_unit_price: z.number().nonnegative().nullish(),
    product: medusaCartProductSchema.nullish(),
    variant: medusaCartVariantSchema.nullish(),
  })
  .passthrough();

const medusaCartAddressSchema = z
  .object({
    first_name: z.string().nullish(),
    last_name: z.string().nullish(),
    phone: z.string().nullish(),
    address_1: z.string().nullish(),
    address_2: z.string().nullish(),
    city: z.string().nullish(),
    province: z.string().nullish(),
    country_code: z.string().nullish(),
    postal_code: z.string().nullish(),
  })
  .passthrough();

const medusaCartShippingMethodSchema = z
  .object({
    id: z.string(),
    shipping_option_id: z.string().nullish(),
    name: z.string(),
    amount: z.number().nonnegative(),
  })
  .passthrough();

const medusaPaymentSessionSchema = z
  .object({
    id: z.string(),
    provider_id: z.string(),
    status: z.string(),
    data: metadataSchema,
  })
  .passthrough();

const medusaPaymentCollectionSchema = z
  .object({
    id: z.string(),
    payment_sessions: z.array(medusaPaymentSessionSchema).default([]),
  })
  .passthrough();

const medusaCartSchema = z
  .object({
    id: z.string(),
    currency_code: z.string(),
    email: z.string().nullish(),
    region_id: z.string().nullish(),
    shipping_address: medusaCartAddressSchema.nullish(),
    shipping_methods: z
      .array(medusaCartShippingMethodSchema)
      .default([]),
    payment_collection: medusaPaymentCollectionSchema.nullish(),
    subtotal: z.number().nonnegative().nullish(),
    shipping_total: z.number().nonnegative().nullish(),
    tax_total: z.number().nonnegative().nullish(),
    total: z.number().nonnegative().nullish(),
    items: z.array(medusaCartLineItemSchema).default([]),
  })
  .passthrough();

const medusaShippingOptionSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    price_type: z.enum(["flat", "calculated"]),
    amount: z.number().nonnegative().nullish(),
  })
  .passthrough();

export const medusaStoreShippingOptionsResponseSchema = z
  .object({
    shipping_options: z.array(medusaShippingOptionSchema),
  })
  .passthrough();

export const medusaStoreCartResponseSchema = z
  .object({
    cart: medusaCartSchema,
  })
  .passthrough();

export const medusaStorePaymentCollectionResponseSchema = z
  .object({
    payment_collection: medusaPaymentCollectionSchema,
  })
  .passthrough();

const medusaOrderSchema = z
  .object({
    id: z.string(),
    display_id: z.number().int().nonnegative(),
    status: z.string(),
    currency_code: z.string(),
    total: z.number().nonnegative(),
    subtotal: z.number().nonnegative().nullish(),
    shipping_total: z.number().nonnegative().nullish(),
    tax_total: z.number().nonnegative().nullish(),
    email: z.string().nullish(),
    created_at: z.string().nullish(),
    items: z
      .array(
        z
          .object({
            id: z.string(),
            title: z.string(),
            variant_title: z.string().nullish(),
            thumbnail: z.string().nullish(),
            quantity: z.number().int().positive(),
            unit_price: z.number().nonnegative(),
            total: z.number().nonnegative().nullish(),
            product_id: z.string().nullish(),
            variant_id: z.string().nullish(),
            product: z
              .object({
                handle: z.string().nullish(),
              })
              .nullish(),
          })
          .passthrough(),
      )
      .default([]),
    shipping_address: medusaCartAddressSchema.nullish(),
    shipping_methods: z
      .array(medusaCartShippingMethodSchema)
      .default([]),
    payment_collections: z
      .array(
        z
          .object({
            status: z.string(),
          })
          .passthrough(),
      )
      .default([]),
  })
  .passthrough();

export const medusaStoreOrderResponseSchema = z
  .object({
    order: medusaOrderSchema,
  })
  .passthrough();

export const medusaStoreOrdersResponseSchema = z
  .object({
    orders: z.array(medusaOrderSchema),
    count: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
  })
  .passthrough();

export const medusaAuthTokenResponseSchema = z
  .object({
    token: z.string().min(1),
  })
  .passthrough();

const medusaCustomerAddressSchema = z
  .object({
    id: z.string(),
    address_name: z.string().nullish(),
    company: z.string().nullish(),
    first_name: z.string().nullish(),
    last_name: z.string().nullish(),
    address_1: z.string().nullish(),
    address_2: z.string().nullish(),
    city: z.string().nullish(),
    province: z.string().nullish(),
    postal_code: z.string().nullish(),
    country_code: z.string().nullish(),
    phone: z.string().nullish(),
    is_default_shipping: z.boolean().nullish(),
    is_default_billing: z.boolean().nullish(),
  })
  .passthrough();

const medusaCustomerSchema = z
  .object({
    id: z.string(),
    email: z.string(),
    first_name: z.string().nullish(),
    last_name: z.string().nullish(),
    phone: z.string().nullish(),
    company_name: z.string().nullish(),
    has_account: z.boolean(),
    created_at: z.string(),
    addresses: z.array(medusaCustomerAddressSchema).default([]),
  })
  .passthrough();

export const medusaStoreCustomerResponseSchema = z
  .object({
    customer: medusaCustomerSchema,
  })
  .passthrough();

export const medusaStoreDeleteAddressResponseSchema = z
  .object({
    id: z.string(),
    object: z.literal("address"),
    deleted: z.literal(true),
    parent: medusaCustomerSchema,
  })
  .passthrough();

export const medusaSuccessResponseSchema = z
  .object({
    success: z.literal(true),
  })
  .passthrough();

export const medusaEmptyResponseSchema = z.null();

export const medusaStoreCompleteCartResponseSchema = z
  .object({
    type: z.literal("order"),
    order: medusaOrderSchema,
  })
  .passthrough();

export const medusaStoreDeleteLineItemResponseSchema = z
  .object({
    id: z.string(),
    object: z.literal("line-item"),
    deleted: z.literal(true),
    parent: medusaCartSchema,
  })
  .passthrough();

const medusaStoreRegionSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    currency_code: z.string(),
  })
  .passthrough();

export const medusaStoreRegionsResponseSchema = z
  .object({
    regions: z.array(medusaStoreRegionSchema),
    count: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
  })
  .passthrough();

export type MedusaStoreProduct = z.infer<typeof medusaStoreProductSchema>;
export type MedusaStoreCollection = z.infer<
  typeof medusaCollectionSchema
>;
export type MedusaStoreProductOption = MedusaStoreProduct["options"][number];
export type MedusaStoreProductVariant =
  MedusaStoreProduct["variants"][number];
export type MedusaStoreCart = z.infer<typeof medusaCartSchema>;
export type MedusaStoreCartLineItem = z.infer<
  typeof medusaCartLineItemSchema
>;
export type MedusaStoreOrder = z.infer<typeof medusaOrderSchema>;
export type MedusaStoreCustomer = z.infer<typeof medusaCustomerSchema>;
export type MedusaStoreCustomerAddress = z.infer<
  typeof medusaCustomerAddressSchema
>;
