import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ModuleRegistrationName,
  Modules,
} from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
  updateRegionsWorkflow,
} from "@medusajs/medusa/core-flows"

const SALES_CHANNEL_NAME = "KEVARO Web Store"
const STOCK_LOCATION_NAME = "KEVARO Warehouse"
const FULFILLMENT_SET_NAME = "KEVARO US delivery"
const SERVICE_ZONE_NAME = "United States"
const SHIPPING_PROFILE_NAME = "KEVARO Standard"
const SHIPPING_OPTION_NAME = "Standard Shipping"
const MANUAL_PAYMENT_PROVIDER_ID = "pp_system_default"
const PAYPAL_PAYMENT_PROVIDER_ID = "pp_paypal_paypal"
const FULFILLMENT_PROVIDER_ID = "manual_manual"

type EntityWithId = {
  id: string
}

type RegionRecord = EntityWithId & {
  name: string
  currency_code: string
  countries?: { iso_2: string }[]
  payment_providers?: EntityWithId[]
}

type SalesChannelRecord = EntityWithId & {
  name: string
}

type StockLocationRecord = EntityWithId & {
  name: string
  sales_channels?: EntityWithId[]
  fulfillment_providers?: EntityWithId[]
  fulfillment_sets?: EntityWithId[]
}

type ShippingProfileRecord = EntityWithId & {
  name: string
  type: string
}

type ProductRecord = EntityWithId & {
  title: string
  status: string
  shipping_profile?: EntityWithId | null
  sales_channels?: EntityWithId[]
}

type GeoZoneRecord = EntityWithId & {
  type: string
  country_code?: string | null
}

type ServiceZoneRecord = EntityWithId & {
  name: string
  geo_zones?: GeoZoneRecord[]
}

type FulfillmentSetRecord = EntityWithId & {
  name: string
  type: string
  service_zones?: ServiceZoneRecord[]
}

type ShippingOptionRecord = EntityWithId & {
  name: string
  provider_id: string
  service_zone_id: string
  shipping_profile_id: string
}

async function graph<T>(
  query: {
    graph: (input: {
      entity: string
      fields: string[]
    }) => Promise<{ data: unknown[] }>
  },
  entity: string,
  fields: string[]
): Promise<T[]> {
  const { data } = await query.graph({ entity, fields })

  return data as T[]
}

export default async function setupKevaroCheckout({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillmentModuleService = container.resolve(
    ModuleRegistrationName.FULFILLMENT
  )

  logger.info("Configuring KEVARO checkout...")

  const paymentProviders = await graph<EntityWithId>(
    query,
    "payment_provider",
    ["id"]
  )
  if (
    !paymentProviders.some(({ id }) => id === MANUAL_PAYMENT_PROVIDER_ID)
  ) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `Required payment provider ${MANUAL_PAYMENT_PROVIDER_ID} is not registered`
    )
  }
  const paypalPaymentProvider = paymentProviders.find(
    ({ id }) => id === PAYPAL_PAYMENT_PROVIDER_ID
  )
  const enabledPaymentProviderIds = [
    MANUAL_PAYMENT_PROVIDER_ID,
    ...(paypalPaymentProvider ? [PAYPAL_PAYMENT_PROVIDER_ID] : []),
  ]

  const fulfillmentProviders = await graph<EntityWithId>(
    query,
    "fulfillment_provider",
    ["id"]
  )
  if (!fulfillmentProviders.some(({ id }) => id === FULFILLMENT_PROVIDER_ID)) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `Required fulfillment provider ${FULFILLMENT_PROVIDER_ID} is not registered`
    )
  }

  const salesChannels = await graph<SalesChannelRecord>(
    query,
    "sales_channel",
    ["id", "name"]
  )
  const salesChannel = salesChannels.find(
    ({ name }) => name === SALES_CHANNEL_NAME
  )
  if (!salesChannel) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Sales channel "${SALES_CHANNEL_NAME}" was not found`
    )
  }

  let regions = await graph<RegionRecord>(query, "region", [
    "id",
    "name",
    "currency_code",
    "countries.iso_2",
    "payment_providers.id",
  ])
  let region = regions.find(
    ({ currency_code, countries }) =>
      currency_code === "usd" &&
      countries?.some(({ iso_2 }) => iso_2.toLowerCase() === "us")
  )

  if (!region) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "United States",
            currency_code: "usd",
            countries: ["us"],
            payment_providers: enabledPaymentProviderIds,
          },
        ],
      },
    })
    region = result[0]
    logger.info(`Created US region ${region.id}`)
  } else {
    const currentPaymentProviderIds =
      region.payment_providers?.map(({ id }) => id) ?? []
    const shouldUpdatePaymentProviders = enabledPaymentProviderIds.some(
      (providerId) => !currentPaymentProviderIds.includes(providerId)
    )

    if (shouldUpdatePaymentProviders) {
      await updateRegionsWorkflow(container).run({
        input: {
          selector: { id: region.id },
          update: {
            payment_providers: enabledPaymentProviderIds,
          },
        },
      })
      logger.info(`Enabled checkout payment providers for region ${region.id}`)
    }
  }

  if (!region) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      "US region could not be configured"
    )
  }

  const taxRegions = await graph<{ id: string; country_code: string }>(
    query,
    "tax_region",
    ["id", "country_code"]
  )
  if (
    !taxRegions.some(
      ({ country_code }) => country_code.toLowerCase() === "us"
    )
  ) {
    await createTaxRegionsWorkflow(container).run({
      input: [
        {
          country_code: "us",
          provider_id: "tp_system",
        },
      ],
    })
    logger.info("Created US tax region")
  }

  let stockLocations = await graph<StockLocationRecord>(
    query,
    "stock_location",
    [
      "id",
      "name",
      "sales_channels.id",
      "fulfillment_providers.id",
      "fulfillment_sets.id",
    ]
  )
  let stockLocation = stockLocations.find(
    ({ name }) => name === STOCK_LOCATION_NAME
  )

  if (!stockLocation) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: {
        locations: [
          {
            name: STOCK_LOCATION_NAME,
            address: {
              address_1: "KEVARO Warehouse",
              city: "New York",
              country_code: "US",
            },
          },
        ],
      },
    })
    stockLocation = {
      ...result[0],
      sales_channels: [],
      fulfillment_providers: [],
      fulfillment_sets: [],
    }
    logger.info(`Created stock location ${stockLocation.id}`)
  }

  if (
    !stockLocation.sales_channels?.some(({ id }) => id === salesChannel.id)
  ) {
    await linkSalesChannelsToStockLocationWorkflow(container).run({
      input: {
        id: stockLocation.id,
        add: [salesChannel.id],
      },
    })
    logger.info(`Linked stock location to sales channel ${salesChannel.id}`)
  }

  if (
    !stockLocation.fulfillment_providers?.some(
      ({ id }) => id === FULFILLMENT_PROVIDER_ID
    )
  ) {
    await link.create({
      [Modules.STOCK_LOCATION]: {
        stock_location_id: stockLocation.id,
      },
      [Modules.FULFILLMENT]: {
        fulfillment_provider_id: FULFILLMENT_PROVIDER_ID,
      },
    })
    logger.info("Linked manual fulfillment provider to stock location")
  }

  const products = await graph<ProductRecord>(query, "product", [
    "id",
    "title",
    "status",
    "shipping_profile.id",
    "sales_channels.id",
  ])
  const channelProducts = products.filter(
    ({ sales_channels }) =>
      sales_channels?.some(({ id }) => id === salesChannel.id)
  )
  if (!channelProducts.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `No products are linked to "${SALES_CHANNEL_NAME}"`
    )
  }

  let shippingProfiles = await graph<ShippingProfileRecord>(
    query,
    "shipping_profile",
    ["id", "name", "type"]
  )
  let shippingProfile =
    shippingProfiles.find(({ name }) => name === SHIPPING_PROFILE_NAME) ??
    shippingProfiles.find(({ id }) =>
      channelProducts.some(
        ({ shipping_profile }) => shipping_profile?.id === id
      )
    )

  if (!shippingProfile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: {
        data: [
          {
            name: SHIPPING_PROFILE_NAME,
            type: "default",
          },
        ],
      },
    })
    shippingProfile = result[0]
    logger.info(`Created shipping profile ${shippingProfile.id}`)
  }

  const productsNeedingProfile = channelProducts.filter(
    ({ shipping_profile }) => shipping_profile?.id !== shippingProfile.id
  )
  if (productsNeedingProfile.length) {
    await updateProductsWorkflow(container).run({
      input: {
        selector: {
          id: productsNeedingProfile.map(({ id }) => id),
        },
        update: {
          shipping_profile_id: shippingProfile.id,
        },
      },
    })
    logger.info(
      `Assigned shipping profile to ${productsNeedingProfile.length} product(s)`
    )
  }

  const fulfillmentSets = await graph<FulfillmentSetRecord>(
    query,
    "fulfillment_set",
    [
      "id",
      "name",
      "type",
      "service_zones.id",
      "service_zones.name",
      "service_zones.geo_zones.id",
      "service_zones.geo_zones.type",
      "service_zones.geo_zones.country_code",
    ]
  )
  let fulfillmentSet = fulfillmentSets.find(
    ({ name }) => name === FULFILLMENT_SET_NAME
  )

  if (!fulfillmentSet) {
    fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
      name: FULFILLMENT_SET_NAME,
      type: "shipping",
      service_zones: [
        {
          name: SERVICE_ZONE_NAME,
          geo_zones: [
            {
              type: "country",
              country_code: "us",
            },
          ],
        },
      ],
    })
    logger.info(`Created US fulfillment set ${fulfillmentSet.id}`)
  }

  let serviceZone = fulfillmentSet.service_zones?.find(({ geo_zones }) =>
    geo_zones?.some(
      ({ country_code }) => country_code?.toLowerCase() === "us"
    )
  )

  if (!serviceZone) {
    serviceZone = await fulfillmentModuleService.createServiceZones({
      name: SERVICE_ZONE_NAME,
      fulfillment_set_id: fulfillmentSet.id,
      geo_zones: [
        {
          type: "country",
          country_code: "us",
        },
      ],
    })
    logger.info(`Created US service zone ${serviceZone.id}`)
  }

  if (
    !stockLocation.fulfillment_sets?.some(
      ({ id }) => id === fulfillmentSet.id
    )
  ) {
    await link.create({
      [Modules.STOCK_LOCATION]: {
        stock_location_id: stockLocation.id,
      },
      [Modules.FULFILLMENT]: {
        fulfillment_set_id: fulfillmentSet.id,
      },
    })
    logger.info("Linked US fulfillment set to stock location")
  }

  const shippingOptions = await graph<ShippingOptionRecord>(
    query,
    "shipping_option",
    [
      "id",
      "name",
      "provider_id",
      "service_zone_id",
      "shipping_profile_id",
    ]
  )
  let shippingOption = shippingOptions.find(
    (option) =>
      option.name === SHIPPING_OPTION_NAME &&
      option.service_zone_id === serviceZone.id &&
      option.shipping_profile_id === shippingProfile.id
  )

  if (!shippingOption) {
    const { result } = await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: SHIPPING_OPTION_NAME,
          price_type: "flat",
          provider_id: FULFILLMENT_PROVIDER_ID,
          service_zone_id: serviceZone.id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: SHIPPING_OPTION_NAME,
            description: "Complimentary standard shipping",
            code: "kevaro-standard",
          },
          prices: [
            {
              region_id: region.id,
              amount: 0,
            },
          ],
          rules: [
            {
              attribute: "enabled_in_store",
              value: "true",
              operator: "eq",
            },
            {
              attribute: "is_return",
              value: "false",
              operator: "eq",
            },
          ],
        },
      ],
    })
    shippingOption = result[0]
    logger.info(`Created free shipping option ${shippingOption.id}`)
  }

  regions = await graph<RegionRecord>(query, "region", [
    "id",
    "name",
    "currency_code",
    "payment_providers.id",
  ])
  stockLocations = await graph<StockLocationRecord>(
    query,
    "stock_location",
    [
      "id",
      "name",
      "sales_channels.id",
      "fulfillment_providers.id",
      "fulfillment_sets.id",
    ]
  )
  shippingProfiles = await graph<ShippingProfileRecord>(
    query,
    "shipping_profile",
    ["id", "name", "type"]
  )

  const verifiedRegion = regions.find(({ id }) => id === region.id)
  const verifiedLocation = stockLocations.find(
    ({ id }) => id === stockLocation.id
  )
  const verifiedProfile = shippingProfiles.find(
    ({ id }) => id === shippingProfile.id
  )

  logger.info(
    JSON.stringify(
      {
        region: {
          id: verifiedRegion?.id,
          name: verifiedRegion?.name,
          currency_code: verifiedRegion?.currency_code,
          payment_provider_ids:
            verifiedRegion?.payment_providers?.map(({ id }) => id) ?? [],
          paypal_enabled: Boolean(paypalPaymentProvider),
        },
        sales_channel: {
          id: salesChannel.id,
          name: salesChannel.name,
        },
        stock_location: {
          id: verifiedLocation?.id,
          name: verifiedLocation?.name,
          sales_channel_ids:
            verifiedLocation?.sales_channels?.map(({ id }) => id) ?? [],
          fulfillment_provider_ids:
            verifiedLocation?.fulfillment_providers?.map(({ id }) => id) ?? [],
          fulfillment_set_ids:
            verifiedLocation?.fulfillment_sets?.map(({ id }) => id) ?? [],
        },
        shipping_profile: verifiedProfile,
        shipping_option: {
          id: shippingOption.id,
          name: shippingOption.name,
          amount: 0,
        },
        product_count: channelProducts.length,
      },
      null,
      2
    )
  )
  logger.info("KEVARO checkout configuration is ready")
}
