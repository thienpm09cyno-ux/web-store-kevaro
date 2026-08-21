import type {
  CommerceCategory,
  CommerceCollection,
  CommerceImage,
  CommerceInventoryStatus,
  CommerceProduct,
  CommerceProductColor,
  CommerceProductColorValue,
  CommerceProductOption,
  CommerceProductSize,
  CommerceVariant,
  RawStoreCategory,
  RawStoreCollection,
  RawStoreImage,
  RawStoreProduct,
  RawStoreProductOption,
  RawStoreProductVariant,
} from "@/lib/commerce/types";
import type {
  MedusaStoreCollection,
  MedusaStoreProduct,
  MedusaStoreProductOption,
  MedusaStoreProductVariant,
} from "@/lib/commerce/medusa-types";

const DEFAULT_SHIPPING_SUMMARY =
  "Ships from the United States in 2-4 business days. Returns accepted within 30 days on unworn pieces with original tags attached.";

const PRODUCT_SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"];

const productSizeCollator = new Intl.Collator("en-US", {
  numeric: true,
  sensitivity: "base",
});

export function compareProductSizes(
  a: CommerceProductSize,
  b: CommerceProductSize,
) {
  const normalizedA = a.trim().toUpperCase();
  const normalizedB = b.trim().toUpperCase();
  const indexA = PRODUCT_SIZE_ORDER.indexOf(normalizedA);
  const indexB = PRODUCT_SIZE_ORDER.indexOf(normalizedB);

  if (indexA !== -1 || indexB !== -1) {
    return (
      (indexA === -1 ? Number.POSITIVE_INFINITY : indexA) -
      (indexB === -1 ? Number.POSITIVE_INFINITY : indexB)
    );
  }

  return productSizeCollator.compare(a, b);
}

export function sortProductSizes(
  sizes: readonly CommerceProductSize[],
) {
  return [...sizes].sort(compareProductSizes);
}

function mapRawImage(image: RawStoreImage): CommerceImage {
  return {
    id: image.id,
    url: image.url,
    alt: image.metadata.alt,
    label: image.metadata.label,
    color: image.metadata.color,
  };
}

export function mapRawCollection(
  collection: RawStoreCollection,
): CommerceCollection {
  return {
    id: collection.id,
    title: collection.title,
    handle: collection.handle,
    description: collection.description,
    thumbnail: collection.metadata.thumbnail,
    metadata: {
      alt: collection.metadata.alt,
      href: collection.metadata.href,
      product_count: 0,
    },
  };
}

function mapRawCategory(category: RawStoreCategory): CommerceCategory {
  return {
    id: category.id,
    name: category.name,
    handle: category.handle,
  };
}

function mapRawOption(option: RawStoreProductOption): CommerceProductOption {
  return {
    id: option.id,
    title: option.title,
    values: option.values.map((value) => ({
      id: value.id,
      value: value.value,
      label: value.metadata?.display_value ?? value.value,
    })),
  };
}

function getVariantOption(
  variant: RawStoreProductVariant,
  options: RawStoreProductOption[],
  title: RawStoreProductOption["title"],
) {
  const option = options.find((candidate) => candidate.title === title);

  if (!option) {
    return null;
  }

  return (
    variant.options.find(
      (candidate) => candidate.option_id === option.id,
    )?.value ?? null
  );
}

function mapRawVariant(
  variant: RawStoreProductVariant,
  options: RawStoreProductOption[],
): CommerceVariant {
  const size = getVariantOption(variant, options, "Size");
  const color = getVariantOption(variant, options, "Color");

  if (!size || !color) {
    throw new Error(`Variant ${variant.id} is missing Color or Size options.`);
  }

  return {
    variant_id: variant.id,
    sku: variant.sku,
    size: size as CommerceProductSize,
    color: color as CommerceProductColorValue,
    price: variant.calculated_price.calculated_amount,
    compare_at_price: variant.calculated_price.original_amount,
    inventory_quantity: variant.inventory_quantity,
    title: variant.title,
    thumbnail: variant.thumbnail,
  };
}

export function mapRawProduct(product: RawStoreProduct): CommerceProduct {
  const variants = product.variants.map((variant) =>
    mapRawVariant(variant, product.options),
  );
  const firstVariant = variants[0];

  if (!firstVariant) {
    throw new Error(`Product ${product.id} must include at least one variant.`);
  }

  return {
    id: product.id,
    title: product.title,
    handle: product.handle,
    created_at: product.created_at,
    updated_at: product.updated_at,
    description: product.description,
    thumbnail: product.thumbnail,
    images: product.images.map(mapRawImage),
    collection: product.collection
      ? mapRawCollection(product.collection)
      : null,
    categories: product.categories.map(mapRawCategory),
    tags: [],
    variants,
    options: product.options.map(mapRawOption),
    price: firstVariant.price,
    compare_at_price: firstVariant.compare_at_price,
    inventory_quantity: variants.reduce(
      (total, variant) => total + variant.inventory_quantity,
      0,
    ),
    currency_code: product.variants[0].calculated_price.currency_code,
    metadata: product.metadata,
  };
}

function getMetadataString(
  metadata: Record<string, unknown>,
  key: string,
) {
  const value = metadata[key];

  return typeof value === "string" ? value : undefined;
}

function getMetadataNumber(
  metadata: Record<string, unknown>,
  key: string,
) {
  const value = metadata[key];

  return typeof value === "number" ? value : undefined;
}

function getMetadataBoolean(
  metadata: Record<string, unknown>,
  key: string,
) {
  return metadata[key] === true;
}

function getMetadataStringArray(
  metadata: Record<string, unknown>,
  key: string,
) {
  const value = metadata[key];

  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function getMetadataDetailSections(
  metadata: Record<string, unknown>,
): CommerceProduct["metadata"]["detail_sections"] {
  const value = metadata.detail_sections;

  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!item || typeof item !== "object") {
      return [];
    }

    const title = Reflect.get(item, "title");
    const content = Reflect.get(item, "content");

    return typeof title === "string" && typeof content === "string"
      ? [{ title, content }]
      : [];
  });
}

function getMetadataReviewSummary(
  metadata: Record<string, unknown>,
): CommerceProduct["metadata"]["review_summary"] {
  const summary = metadata.review_summary;
  const summaryRecord =
    summary && typeof summary === "object" ? summary : null;
  const reviews =
    (summaryRecord
      ? Reflect.get(summaryRecord, "sample_reviews")
      : undefined) ?? metadata.reviews;
  const sampleReviews = Array.isArray(reviews)
    ? reviews.flatMap((review) => {
        if (!review || typeof review !== "object") {
          return [];
        }

        const quote = Reflect.get(review, "quote");
        const author =
          Reflect.get(review, "author") ?? Reflect.get(review, "name");
        const context =
          Reflect.get(review, "context") ??
          Reflect.get(review, "location");

        return typeof quote === "string" &&
          typeof author === "string"
          ? [
              {
                quote,
                author,
                context:
                  typeof context === "string" ? context : undefined,
              },
            ]
          : [];
      })
    : [];
  const averageRating =
    (summaryRecord
      ? Reflect.get(summaryRecord, "average_rating")
      : undefined) ?? getMetadataNumber(metadata, "rating");
  const reviewCount =
    (summaryRecord
      ? Reflect.get(summaryRecord, "review_count")
      : undefined) ?? getMetadataNumber(metadata, "review_count");

  if (
    typeof averageRating !== "number" &&
    typeof reviewCount !== "number" &&
    sampleReviews.length === 0
  ) {
    return undefined;
  }

  return {
    average_rating:
      typeof averageRating === "number" ? averageRating : 0,
    review_count:
      typeof reviewCount === "number"
        ? reviewCount
        : sampleReviews.length,
    sample_reviews: sampleReviews,
  };
}

function normalizeOptionTitle(title: string) {
  const normalizedTitle = title.trim().toLowerCase();

  if (normalizedTitle === "color" || normalizedTitle === "colour") {
    return "Color";
  }

  if (normalizedTitle === "size") {
    return "Size";
  }

  return title.trim();
}

function normalizeOptionValue(title: string, value: string) {
  if (normalizeOptionTitle(title) !== "Color") {
    return value.trim();
  }

  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapMedusaOption(
  option: MedusaStoreProductOption,
): CommerceProductOption {
  const title = normalizeOptionTitle(option.title);

  return {
    id: option.id,
    title,
    values: option.values.map((value) => ({
      id: value.id,
      value: normalizeOptionValue(title, value.value),
      label: value.value,
    })),
  };
}

function getMedusaVariantOption(
  variant: MedusaStoreProductVariant,
  options: MedusaStoreProductOption[],
  title: "Color" | "Size",
) {
  const option = options.find(
    (candidate) => normalizeOptionTitle(candidate.title) === title,
  );
  const variantOption = option
    ? variant.options.find(
        (candidate) => candidate.option_id === option.id,
      )
    : undefined;

  return variantOption
    ? normalizeOptionValue(title, variantOption.value)
    : null;
}

function mapMedusaVariant(
  variant: MedusaStoreProductVariant,
  options: MedusaStoreProductOption[],
): CommerceVariant {
  const size = getMedusaVariantOption(variant, options, "Size");
  const color = getMedusaVariantOption(variant, options, "Color");
  const calculatedPrice = variant.calculated_price;

  if (
    !calculatedPrice ||
    calculatedPrice.currency_code.toUpperCase() !== "USD"
  ) {
    throw new Error(
      `Medusa variant ${variant.id} does not have a calculated USD price.`,
    );
  }

  return {
    variant_id: variant.id,
    sku: variant.sku ?? variant.id,
    size,
    color,
    price: calculatedPrice.calculated_amount,
    compare_at_price: calculatedPrice.original_amount ?? undefined,
    inventory_quantity:
      variant.inventory_quantity ??
      (variant.manage_inventory === false ? 1 : 0),
    title: variant.title,
    thumbnail: variant.thumbnail ?? undefined,
  };
}

function mapMedusaImages(product: MedusaStoreProduct) {
  const images = product.images.map((image, index) => ({
    id: image.id,
    url: image.url,
    alt:
      getMetadataString(image.metadata, "alt") ??
      `${product.title} product image.`,
    label:
      getMetadataString(image.metadata, "label") ??
      `Image ${index + 1}`,
    color: getMetadataString(image.metadata, "color")
      ? normalizeOptionValue(
          "Color",
          getMetadataString(image.metadata, "color") ?? "",
        )
      : undefined,
  }));

  if (
    product.thumbnail &&
    !images.some((image) => image.url === product.thumbnail)
  ) {
    images.unshift({
      id: `${product.id}_thumbnail`,
      url: product.thumbnail,
      alt:
        getMetadataString(product.metadata, "alt") ??
        `${product.title} product image.`,
      label: "Front",
      color: undefined,
    });
  }

  return images;
}

function getMedusaInventoryStatus(
  product: MedusaStoreProduct,
  inventoryQuantity: number,
): CommerceInventoryStatus {
  if (inventoryQuantity > 5) {
    return "in-stock";
  }

  if (inventoryQuantity > 0) {
    return "low-stock";
  }

  if (product.variants.some((variant) => variant.allow_backorder)) {
    return "preorder";
  }

  return "out-of-stock";
}

function getFitSummary(product: MedusaStoreProduct) {
  const metadataFit = getMetadataString(product.metadata, "fit_summary");

  if (metadataFit) {
    return metadataFit;
  }

  const fitSection = getMetadataDetailSections(product.metadata).find(
    (section) =>
      section.title.trim().toLocaleLowerCase("en-US").includes("fit"),
  );

  if (fitSection) {
    return fitSection.content;
  }

  return "Designed for an easy everyday fit. Check the Size Guide against a garment you already own.";
}

function normalizeTaxonomyValue(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function hasMedusaProductTag(
  product: MedusaStoreProduct,
  values: string[],
) {
  const normalizedValues = new Set(values.map(normalizeTaxonomyValue));

  return product.tags.some((tag) =>
    normalizedValues.has(normalizeTaxonomyValue(tag.value)),
  );
}

function hasMedusaCollectionHandle(
  product: MedusaStoreProduct,
  handles: string[],
) {
  if (!product.collection) {
    return false;
  }

  const normalizedHandles = new Set(
    handles.map(normalizeTaxonomyValue),
  );

  return normalizedHandles.has(
    normalizeTaxonomyValue(product.collection.handle),
  );
}

export function mapMedusaCollection(
  collection: MedusaStoreCollection,
  products: CommerceProduct[],
): CommerceCollection {
  const collectionProducts = products.filter(
    (product) => product.collection?.id === collection.id,
  );
  const firstProduct = collectionProducts[0];

  return {
    id: collection.id,
    title: collection.title,
    handle: collection.handle,
    description:
      getMetadataString(collection.metadata, "description") ??
      `Explore ${collection.title} from KEVARO Apparel.`,
    thumbnail:
      getMetadataString(collection.metadata, "thumbnail") ??
      firstProduct?.thumbnail ??
      null,
    metadata: {
      alt:
        getMetadataString(collection.metadata, "alt") ??
        `${collection.title} collection.`,
      href:
        getMetadataString(collection.metadata, "href") ??
        `/shop?collection=${collection.handle}`,
      product_count: collectionProducts.length,
    },
  };
}

export function mapMedusaProduct(
  product: MedusaStoreProduct,
): CommerceProduct {
  const variants = product.variants.map((variant) =>
    mapMedusaVariant(variant, product.options),
  );
  const firstVariant = variants[0];
  const images = mapMedusaImages(product);
  const thumbnail = product.thumbnail ?? images[0]?.url;

  if (!firstVariant) {
    throw new Error(
      `Medusa product ${product.id} must include a priced variant.`,
    );
  }

  if (!thumbnail || images.length === 0) {
    throw new Error(
      `Medusa product ${product.id} must include a product image.`,
    );
  }

  const inventoryQuantity = variants.reduce(
    (total, variant) => total + variant.inventory_quantity,
    0,
  );
  const shortDescription =
    getMetadataString(product.metadata, "short_description") ??
    product.subtitle ??
    product.description ??
    product.title;

  return {
    id: product.id,
    title: product.title,
    handle: product.handle,
    created_at: product.created_at,
    updated_at: product.updated_at,
    description: product.description ?? shortDescription,
    thumbnail,
    images,
    collection: product.collection
      ? {
          id: product.collection.id,
          title: product.collection.title,
          handle: product.collection.handle,
          description:
            getMetadataString(
              product.collection.metadata,
              "description",
            ) ?? "",
          thumbnail:
            getMetadataString(
              product.collection.metadata,
              "thumbnail",
            ) ?? thumbnail,
          metadata: {
            alt:
              getMetadataString(
                product.collection.metadata,
                "alt",
              ) ?? `${product.collection.title} collection.`,
            href:
              getMetadataString(
                product.collection.metadata,
                "href",
              ) ?? `/shop?collection=${product.collection.handle}`,
            product_count: 1,
          },
        }
      : null,
    categories: product.categories.map((category) => ({
      id: category.id,
      name: category.name,
      handle: category.handle,
    })),
    tags: product.tags.map((tag) => ({
      id: tag.id,
      value: tag.value,
    })),
    variants,
    options: product.options.map(mapMedusaOption),
    price: firstVariant.price,
    compare_at_price: firstVariant.compare_at_price,
    inventory_quantity: inventoryQuantity,
    currency_code: "USD",
    metadata: {
      short_description: shortDescription,
      alt:
        getMetadataString(product.metadata, "alt") ??
        `${product.title} product image.`,
      display_sku: firstVariant.sku,
      fit_summary: getFitSummary(product),
      materials: getMetadataStringArray(
        product.metadata,
        "materials",
      ),
      care_instructions: getMetadataStringArray(
        product.metadata,
        "care_instructions",
      ),
      shipping_summary:
        getMetadataString(product.metadata, "shipping_summary") ??
        DEFAULT_SHIPPING_SUMMARY,
      inventory_status: getMedusaInventoryStatus(
        product,
        inventoryQuantity,
      ),
      highlights: getMetadataStringArray(
        product.metadata,
        "highlights",
      ),
      detail_sections: getMetadataDetailSections(product.metadata),
      related_handles: getMetadataStringArray(
        product.metadata,
        "related_handles",
      ),
      featured:
        getMetadataBoolean(product.metadata, "featured") ||
        hasMedusaProductTag(product, ["featured"]),
      best_seller:
        getMetadataBoolean(product.metadata, "best_seller") ||
        hasMedusaProductTag(product, ["best seller", "best sellers"]) ||
        hasMedusaCollectionHandle(product, [
          "best seller",
          "best sellers",
        ]),
      new_arrival:
        getMetadataBoolean(product.metadata, "new_arrival") ||
        hasMedusaProductTag(product, [
          "new",
          "new arrival",
          "new arrivals",
        ]) ||
        hasMedusaCollectionHandle(product, [
          "new arrival",
          "new arrivals",
        ]),
      rating: getMetadataNumber(product.metadata, "rating"),
      review_count: getMetadataNumber(
        product.metadata,
        "review_count",
      ),
      review_summary: getMetadataReviewSummary(product.metadata),
    },
  };
}

export function getProductColors(
  product: CommerceProduct,
): CommerceProductColor[] {
  const colorOption = product.options.find(
    (option) => normalizeOptionTitle(option.title) === "Color",
  );

  return (
    colorOption?.values.map((value) => ({
      name: value.label,
      value: value.value as CommerceProductColorValue,
      image: product.images.find((image) => image.color === value.value)?.url,
    })) ?? []
  );
}

export function getProductSizes(
  product: CommerceProduct,
): CommerceProductSize[] {
  const sizeOption = product.options.find(
    (option) => normalizeOptionTitle(option.title) === "Size",
  );

  return (
    sortProductSizes(
      sizeOption?.values.map(
        (value) => value.value as CommerceProductSize,
      ) ?? [],
    )
  );
}

export function findProductVariant(
  product: CommerceProduct,
  color: CommerceProductColorValue | null,
  size: CommerceProductSize | null,
): CommerceVariant | undefined {
  return product.variants.find(
    (variant) => variant.color === color && variant.size === size,
  );
}

export function getInventoryStatusLabel(
  status: CommerceInventoryStatus,
) {
  switch (status) {
    case "in-stock":
      return "In stock";
    case "low-stock":
      return "Low stock";
    case "out-of-stock":
      return "Out of stock";
    case "preorder":
      return "Preorder";
  }
}

export function formatProductPrice(
  price: number,
  currency: string = "USD",
) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}
