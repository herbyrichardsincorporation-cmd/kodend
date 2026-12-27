import { betterAuth } from "better-auth/minimal"
import { createClient } from "@convex-dev/better-auth"
import type { GenericCtx } from "@convex-dev/better-auth"
import { convex } from "@convex-dev/better-auth/plugins"
import authConfig from "./auth.config"
import { components, internal } from "./_generated/api"
import { internalQuery, query } from "./_generated/server"
import { readSetting } from "./lib/settings"
import type { DataModel } from "./_generated/dataModel"

export const authComponent = createClient<DataModel>(components.betterAuth)

type GoogleKeys = { clientId: string; clientSecret: string } | null

export const googleKeys = internalQuery({
  args: {},
  handler: async (ctx): Promise<GoogleKeys> => {
    const [clientId, clientSecret] = await Promise.all([readSetting(ctx, "googleClientId"), readSetting(ctx, "googleClientSecret")])
    return clientId && clientSecret ? { clientId, clientSecret } : null
  },
})

/**
 * The Google keys are typed by the team in the admin and read here on each
 * sign-in. Better Auth also starts up with an empty context, without a
 * database: Google is simply off there.
 */
async function google(ctx: GenericCtx<DataModel>) {
  const off = { enabled: false, clientId: "", clientSecret: "" }
  if (!("runQuery" in ctx)) return off
  const keys: GoogleKeys = await ctx.runQuery(internal.auth.googleKeys, {})
  return keys ? { ...keys, prompt: "select_account" as const } : off
}

export const createAuth = (ctx: GenericCtx<DataModel>) =>
  betterAuth({
    baseURL: process.env.SITE_URL!,
    database: authComponent.adapter(ctx),
    emailAndPassword: { enabled: true, requireEmailVerification: false, minPasswordLength: 8 },
    socialProviders: { google: () => google(ctx) },
    // Nobody proves they own the address typed at sign-up, so a Google account
    // never takes over a password account that uses the same one.
    account: { accountLinking: { enabled: false } },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: {
        "/convex/token": false,
        "/get-session": false,
        "/sign-in/email": { window: 60, max: 8 },
        // A whole workshop may sign up on one Wi-Fi.
        "/sign-up/email": { window: 300, max: 20 },
      },
    },
    advanced: { ipAddress: { ipAddressHeaders: ["x-edge-ip", "x-forwarded-for"] } },
    plugins: [convex({ authConfig })],
  })

/** Which ways to sign in are ready, for the sign-in page. */
export const ways = query({
  args: {},
  handler: async (ctx) => ({
    google: !!(await readSetting(ctx, "googleClientId")) && !!(await readSetting(ctx, "googleClientSecret")),
  }),
})
