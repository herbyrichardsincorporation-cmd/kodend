import { ConvexError } from "convex/values"
import type { GenericMutationCtx, GenericQueryCtx } from "convex/server"
import type { DataModel } from "../_generated/dataModel"
import { authComponent } from "../auth"

type Ctx = GenericQueryCtx<DataModel>

export async function profileOf(ctx: Ctx, userId: string) {
  return ctx.db.query("profiles").withIndex("by_user", (q) => q.eq("userId", userId)).unique()
}

/** The signed-in person's profile, or null when signed out or not set up yet. */
export async function currentProfile(ctx: Ctx) {
  const user = await authComponent.safeGetAuthUser(ctx)
  return user ? profileOf(ctx, String(user._id)) : null
}

/** The signed-in person's profile, made on their first visit. */
export async function requireProfile(ctx: GenericMutationCtx<DataModel>) {
  const user = await authComponent.safeGetAuthUser(ctx)
  if (!user) throw new ConvexError("NOT_SIGNED_IN")
  const userId = String(user._id)
  const found = await profileOf(ctx, userId)
  const verified = user.emailVerified
  if (found) {
    if (found.verified !== verified) await ctx.db.patch(found._id, { verified })
    return found
  }
  const id = await ctx.db.insert("profiles", {
    userId,
    name: user.name.trim().slice(0, 80) || user.email,
    email: user.email,
    role: "member",
    verified,
    createdAt: Date.now(),
  })
  return (await ctx.db.get(id))!
}

export async function requireAdmin(ctx: Ctx) {
  const profile = await currentProfile(ctx)
  if (profile?.role !== "admin") throw new ConvexError("FORBIDDEN")
  return profile
}
