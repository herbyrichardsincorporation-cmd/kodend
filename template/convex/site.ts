import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { requireAdmin } from "./lib/access"
import { NETWORKS, networkLink, readSetting, writeSetting } from "./lib/settings"
import type { Network } from "./lib/settings"

/** What every page needs: the links to the networks, and which pages have something to show. */
export const info = query({
  args: {},
  handler: async (ctx) => {
    const socials: Partial<Record<Network, string>> = {}
    for (const n of NETWORKS) {
      const link = await readSetting(ctx, n)
      if (link) socials[n] = link
    }
    const has = async (table: "posts") => !!(await ctx.db.query(table).filter((q) => q.eq(q.field("visible"), true)).first())
    return { socials, has: { posts: await has("posts") } }
  },
})

const network = v.union(...NETWORKS.map((n) => v.literal(n)))

export const setSocial = mutation({
  args: { network, link: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    const link = networkLink(args.network, args.link)
    if (!link) throw new ConvexError("BAD_LINK")
    await writeSetting(ctx, args.network, link)
  },
})

export const removeSocial = mutation({
  args: { network },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    await writeSetting(ctx, args.network, "")
  },
})

/** Turns "Continuer avec Google" on. The secret is written here and never sent back. */
export const setGoogle = mutation({
  args: { clientId: v.string(), clientSecret: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx)
    const [id, secret] = [args.clientId.trim(), args.clientSecret.trim()]
    if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) throw new ConvexError("BAD_CLIENT_ID")
    if (!/^[\w-]{20,80}$/.test(secret)) throw new ConvexError("BAD_CLIENT_SECRET")
    await writeSetting(ctx, "googleClientId", id)
    await writeSetting(ctx, "googleClientSecret", secret)
  },
})

export const removeGoogle = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    await writeSetting(ctx, "googleClientId", "")
    await writeSetting(ctx, "googleClientSecret", "")
  },
})

/** A one-time address to send one file to. */
export const uploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    return ctx.storage.generateUploadUrl()
  },
})
