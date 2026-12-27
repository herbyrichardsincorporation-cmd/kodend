import { v } from "convex/values"
import { internalMutation, mutation, query } from "./_generated/server"
import { authComponent } from "./auth"
import { line } from "./lib/clean"
import { profileOf, requireProfile } from "./lib/access"

/** The signed-in person, as the pages need it. */
export const get = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx)
    if (!user) return null
    const userId = String(user._id)
    const profile = await profileOf(ctx, userId)
    return {
      name: profile?.name ?? user.name,
      email: user.email,
      admin: profile?.role === "admin",
    }
  },
})

/** Makes the profile on the first visit to the account page. */
export const ensure = mutation({
  args: {},
  handler: async (ctx) => {
    await requireProfile(ctx)
  },
})

export const rename = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const me = await requireProfile(ctx)
    await ctx.db.patch(me._id, { name: line(args.name, "BAD_NAME", 3, 80) })
  },
})

/** Run from the command line: npx convex run me:setRole '{"email":"…","role":"admin"}' */
export const setRole = internalMutation({
  args: { email: v.string(), role: v.union(v.literal("member"), v.literal("admin")) },
  handler: async (ctx, { email, role }) => {
    const found = (await ctx.db.query("profiles").collect()).filter((p) => p.email.toLowerCase() === email.toLowerCase())
    if (found.length !== 1) throw new Error(`${found.length} profiles with that email`)
    await ctx.db.patch(found[0]._id, { role })
  },
})
