import { ConvexError, v } from "convex/values"
import { internal } from "./_generated/api"
import { action, internalMutation, internalQuery, mutation, query } from "./_generated/server"
import type { ActionCtx } from "./_generated/server"
import type { Doc, Id } from "./_generated/dataModel"
import { createAuth } from "./auth"
import { requireAdmin } from "./lib/access"

const MOST = 1000

/** The accounts: the team first, then the newest. */
export const all = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    const [admins, latest] = await Promise.all([
      ctx.db.query("profiles").withIndex("by_role", (q) => q.eq("role", "admin")).collect(),
      ctx.db.query("profiles").order("desc").take(MOST),
    ])
    const rows = [...new Map([...admins, ...latest].map((p) => [p._id, p])).values()]
    const people = rows
      .map((p) => ({ id: p._id, name: p.name, email: p.email, verified: !!p.verified, admin: p.role === "admin", createdAt: p.createdAt }))
      .sort((a, b) => Number(b.admin) - Number(a.admin) || b.createdAt - a.createdAt)
    return { people, cut: latest.length === MOST }
  },
})

/** Gives or takes back access to the admin. There is always one administrator left. */
export const setAdmin = mutation({
  args: { id: v.id("profiles"), admin: v.boolean() },
  handler: async (ctx, { id, admin }) => {
    const me = await requireAdmin(ctx)
    if (me._id === id && !admin) throw new ConvexError("NOT_YOURSELF")
    if (!(await ctx.db.get(id))) throw new ConvexError("GONE")
    await ctx.db.patch(id, { role: admin ? "admin" : "member" })
  },
})

// ------------------------------------------------------------------ sign-in, kept by Better Auth

/** The account an administrator acts on, with who they are checked first. */
export const target = internalQuery({
  args: { id: v.id("profiles") },
  handler: async (ctx, { id }): Promise<{ row: Doc<"profiles">; mine: boolean }> => {
    const me = await requireAdmin(ctx)
    const row = await ctx.db.get(id)
    if (!row) throw new ConvexError("GONE")
    return { row, mine: row._id === me._id }
  },
})

async function reach(ctx: ActionCtx, id: Id<"profiles">) {
  const { row, mine }: { row: Doc<"profiles">; mine: boolean } = await ctx.runQuery(internal.people.target, { id })
  if (mine) throw new ConvexError("NOT_YOURSELF")
  const auth = await createAuth(ctx).$context
  return { row, auth }
}

/** Letters and digits that are never taken for one another, read easily on the phone. */
const SIGNS = "abcdefghjkmnpqrstuvwxyz23456789"
const word = (n: number) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => SIGNS[x % SIGNS.length]).join("")

/**
 * For someone who forgot their password: a new one, shown once to the
 * administrator, who gives it to the person. Every open session closes.
 */
export const newPassword = action({
  args: { id: v.id("profiles") },
  handler: async (ctx, { id }): Promise<string> => {
    const { row, auth } = await reach(ctx, id)
    const accounts = await auth.internalAdapter.findAccounts(row.userId)
    if (!accounts.some((a) => a.providerId === "credential")) throw new ConvexError("GOOGLE_ONLY")
    const password = `${word(4)}-${word(4)}-${word(4)}`
    await auth.internalAdapter.updatePassword(row.userId, await auth.password.hash(password))
    await auth.internalAdapter.deleteUserSessions(row.userId)
    return password
  },
})

/** Erases someone: their account, their sessions and their profile. */
export const remove = action({
  args: { id: v.id("profiles") },
  handler: async (ctx, { id }): Promise<void> => {
    const { row, auth } = await reach(ctx, id)
    // An administrator first loses the access: nobody erases the team by mistake.
    if (row.role === "admin") throw new ConvexError("STILL_ADMIN")
    await auth.internalAdapter.deleteUserSessions(row.userId)
    await auth.internalAdapter.deleteAccounts(row.userId)
    await auth.internalAdapter.deleteUser(row.userId)
    await ctx.runMutation(internal.people.forget, { userId: row.userId })
  },
})

export const forget = internalMutation({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const profile = await ctx.db.query("profiles").withIndex("by_user", (q) => q.eq("userId", userId)).unique()
    if (profile) await ctx.db.delete(profile._id)
  },
})
