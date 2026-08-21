import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const paypalConfigured = Boolean(
  process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET
)

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  modules: [
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          ...(paypalConfigured
            ? [
                {
                  resolve: "./src/modules/paypal-payment",
                  id: "paypal",
                  options: {
                    clientId: process.env.PAYPAL_CLIENT_ID,
                    clientSecret: process.env.PAYPAL_CLIENT_SECRET,
                    environment:
                      process.env.PAYPAL_ENVIRONMENT === "live"
                        ? "live"
                        : "sandbox",
                    webhookId: process.env.PAYPAL_WEBHOOK_ID,
                  },
                },
              ]
            : []),
        ],
      },
    },
  ],
})
