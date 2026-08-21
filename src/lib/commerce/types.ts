export const COMMERCE_CART_MIN_QUANTITY = 1;
export const COMMERCE_CART_MAX_QUANTITY = 10;

export type CommerceCurrencyCode = "USD";

export type CommerceProductCategory = string;

export type CommerceProductSize = string;

export type CommerceProductColorValue = string;

export type CommerceInventoryStatus =
  | "in-stock"
  | "low-stock"
  | "out-of-stock"
  | "preorder";

export type CommerceProductColor = {
  name: string;
  value: CommerceProductColorValue;
  image?: string;
};

export type CommerceImage = {
  id: string;
  url: string;
  alt: string;
  label: string;
  color?: CommerceProductColorValue;
};

export type CommerceProductOptionValue = {
  id: string;
  value: string;
  label: string;
};

export type CommerceProductOption = {
  id: string;
  title: string;
  values: CommerceProductOptionValue[];
};

export type CommerceProductTag = {
  id: string;
  value: string;
};

export type CommerceVariant = {
  variant_id: string;
  sku: string;
  size: CommerceProductSize | null;
  color: CommerceProductColorValue | null;
  price: number;
  compare_at_price?: number;
  inventory_quantity: number;
  title: string;
  thumbnail?: string;
};

export type CommerceProductDetailSection = {
  title: string;
  content: string;
};

export type CommerceProductReview = {
  quote: string;
  author: string;
  context?: string;
};

export type CommerceReviewSummary = {
  average_rating: number;
  review_count: number;
  sample_reviews: CommerceProductReview[];
};

export type CommerceProductMetadata = {
  short_description: string;
  alt: string;
  display_sku: string;
  fit_summary: string;
  materials: string[];
  care_instructions: string[];
  shipping_summary: string;
  inventory_status: CommerceInventoryStatus;
  highlights: string[];
  detail_sections: CommerceProductDetailSection[];
  related_handles: string[];
  featured: boolean;
  best_seller: boolean;
  new_arrival: boolean;
  rating?: number;
  review_count?: number;
  review_summary?: CommerceReviewSummary;
};

export type CommerceCollectionMetadata = {
  alt: string;
  href: string;
  product_count?: number;
};

export type CommerceCollection = {
  id: string;
  title: string;
  handle: string;
  description: string;
  thumbnail: string | null;
  metadata: CommerceCollectionMetadata;
};

export type CommerceCategory = {
  id: string;
  name: string;
  handle: CommerceProductCategory;
};

export type CommerceProduct = {
  id: string;
  title: string;
  handle: string;
  created_at: string;
  updated_at: string;
  description: string;
  thumbnail: string;
  images: CommerceImage[];
  collection: CommerceCollection | null;
  categories: CommerceCategory[];
  tags: CommerceProductTag[];
  variants: CommerceVariant[];
  options: CommerceProductOption[];
  price: number;
  compare_at_price?: number;
  inventory_quantity: number;
  currency_code: CommerceCurrencyCode;
  metadata: CommerceProductMetadata;
};

export type RawStoreImage = {
  id: string;
  url: string;
  metadata: {
    alt: string;
    label: string;
    color?: CommerceProductColorValue;
  };
};

export type RawStoreCollection = {
  id: string;
  title: string;
  handle: string;
  description: string;
  metadata: {
    thumbnail: string;
    alt: string;
    href: string;
  };
};

export type RawStoreCategory = {
  id: string;
  name: string;
  handle: CommerceProductCategory;
};

export type RawStoreProductOptionValue = {
  id: string;
  value: string;
  metadata?: {
    display_value?: string;
  };
};

export type RawStoreProductOption = {
  id: string;
  title: "Color" | "Size";
  values: RawStoreProductOptionValue[];
};

export type RawStoreProductVariantOption = {
  id: string;
  option_id: string;
  value: string;
};

export type RawStoreCalculatedPrice = {
  calculated_amount: number;
  original_amount?: number;
  currency_code: CommerceCurrencyCode;
};

export type RawStoreProductVariant = {
  id: string;
  title: string;
  sku: string;
  inventory_quantity: number;
  thumbnail?: string;
  options: RawStoreProductVariantOption[];
  calculated_price: RawStoreCalculatedPrice;
};

export type RawStoreProduct = {
  id: string;
  title: string;
  handle: string;
  created_at: string;
  updated_at: string;
  description: string;
  thumbnail: string;
  images: RawStoreImage[];
  collection: RawStoreCollection | null;
  categories: RawStoreCategory[];
  variants: RawStoreProductVariant[];
  options: RawStoreProductOption[];
  metadata: CommerceProductMetadata;
};

export type CommerceProductsListParams = {
  q?: string;
  ids?: string[];
  handles?: string[];
  featured?: boolean;
  best_seller?: boolean;
  new_arrival?: boolean;
  limit?: number;
  offset?: number;
};

export type CommerceProductsListResponse = {
  products: CommerceProduct[];
  count: number;
  limit: number;
  offset: number;
};

export type CommerceCollectionsListResponse = {
  collections: CommerceCollection[];
  count: number;
};

export type CommerceCartLineItem = {
  id: string;
  variant_id: string;
  product_id: string;
  product_handle: string;
  title: string;
  thumbnail: string;
  alt: string;
  sku: string;
  size: CommerceProductSize | null;
  color: CommerceProductColor | null;
  unit_price: number;
  compare_at_unit_price?: number;
  quantity: number;
  currency_code: CommerceCurrencyCode;
};

export type CommerceCartTotals = {
  subtotal: number;
  shipping_total: number;
  tax_total: number;
  total: number;
  total_quantity: number;
  currency_code: CommerceCurrencyCode;
};

export type CommerceShippingAddress = {
  first_name: string;
  last_name: string;
  phone: string;
  address_1: string;
  address_2: string;
  city: string;
  province: string;
  country_code: string;
  postal_code: string;
};

export type CommerceShippingOption = {
  id: string;
  name: string;
  price_type: "flat" | "calculated";
  amount: number | null;
};

export type CommerceShippingMethod = {
  id: string;
  shipping_option_id: string | null;
  name: string;
  amount: number;
};

export type CommercePaymentSession = {
  id: string;
  provider_id: string;
  status: string;
  data: Record<string, unknown>;
};

export type CommerceCart = {
  cart_id: string;
  line_items: CommerceCartLineItem[];
  totals: CommerceCartTotals;
  email: string | null;
  shipping_address: CommerceShippingAddress | null;
  shipping_methods: CommerceShippingMethod[];
  payment_collection_id: string | null;
  payment_session_provider_ids: string[];
  payment_sessions: CommercePaymentSession[];
};

export type CommerceOrder = {
  id: string;
  display_id: number;
  status: string;
  total: number;
  currency_code: CommerceCurrencyCode;
  subtotal: number;
  shipping_total: number;
  tax_total: number;
  email: string | null;
  created_at: string | null;
  line_items: CommerceOrderLineItem[];
  shipping_address: CommerceShippingAddress | null;
  shipping_methods: CommerceShippingMethod[];
  payment_status: string | null;
};

export type CommerceOrderLineItem = {
  id: string;
  title: string;
  variant_title: string | null;
  thumbnail: string | null;
  quantity: number;
  unit_price: number;
  total: number;
  product_handle: string | null;
};

export type CommerceCustomerAddress = CommerceShippingAddress & {
  id: string;
  address_name: string;
  company: string;
  is_default_shipping: boolean;
  is_default_billing: boolean;
};

export type CommerceCustomer = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  company_name: string;
  has_account: boolean;
  created_at: string;
  addresses: CommerceCustomerAddress[];
};

export type CommerceCustomerProfileInput = {
  first_name: string;
  last_name: string;
  phone: string;
  company_name: string;
};

export type CommerceCustomerAddressInput = Omit<
  CommerceCustomerAddress,
  "id"
>;

export type CommerceOrdersListResponse = {
  orders: CommerceOrder[];
  count: number;
  offset: number;
  limit: number;
};

export type CommerceAddCartItemInput = {
  variant_id: string;
  quantity: number;
};

export type CommerceUpdateCartInput = {
  email: string;
  shipping_address: CommerceShippingAddress;
};

export type CommerceProductsService = {
  list: (
    params?: CommerceProductsListParams,
  ) => Promise<CommerceProductsListResponse>;
  retrieve: (handle: string) => Promise<CommerceProduct | null>;
};

export type CommerceCollectionsService = {
  list: () => Promise<CommerceCollectionsListResponse>;
  retrieve: (handle: string) => Promise<CommerceCollection | null>;
};

export type CommerceCartService = {
  create: () => Promise<CommerceCart>;
  retrieve: (cartId: string) => Promise<CommerceCart | null>;
  addItem: (
    cart: CommerceCart,
    input: CommerceAddCartItemInput,
  ) => Promise<CommerceCart>;
  removeItem: (
    cart: CommerceCart,
    lineItemId: string,
  ) => Promise<CommerceCart>;
  updateItem: (
    cart: CommerceCart,
    lineItemId: string,
    quantity: number,
  ) => Promise<CommerceCart>;
  clear: (cart: CommerceCart) => Promise<CommerceCart>;
  updateDetails: (
    cartId: string,
    input: CommerceUpdateCartInput,
  ) => Promise<CommerceCart>;
  listShippingOptions: (
    cartId: string,
  ) => Promise<CommerceShippingOption[]>;
  addShippingMethod: (
    cartId: string,
    optionId: string,
  ) => Promise<CommerceCart>;
  placeOrder: (cart: CommerceCart) => Promise<CommerceOrder>;
};

export type CommerceOrdersService = {
  retrieve: (orderId: string) => Promise<CommerceOrder | null>;
  listForCustomer: (
    authToken: string,
  ) => Promise<CommerceOrdersListResponse>;
  retrieveForCustomer: (
    authToken: string,
    orderId: string,
  ) => Promise<CommerceOrder | null>;
};

export type CommerceClient = {
  products: CommerceProductsService;
  collections: CommerceCollectionsService;
  cart: CommerceCartService;
  orders: CommerceOrdersService;
};
