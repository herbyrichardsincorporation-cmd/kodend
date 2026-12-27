import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { requireAdmin } from "./lib/access"
import { block, door, email, line, phone } from "./lib/clean"

/** A message from the contact page: no account needed. */
export const send = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    topic: v.string(),
    message: v.string(),
    door: v.object({ key: v.string(), ip: v.string() }),
  },
  handler: async (ctx, args) => {
    await door(ctx, "request", args.door)
    await ctx.db.insert("requests", {
      name: line(args.name, "BAD_NAME", 3, 80),
      email: email(args.email),
      phone: phone(args.phone),
      topic: line(args.topic, "BAD_TOPIC", 2, 60),
      message: block(args.message, "BAD_MESSAGE", 10, 3000),
      status: "new",
      createdAt: Date.now(),
    })
  },
})

export const all = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    const by = (status: "new" | "done", n: number) =>
      ctx.db.query("requests").withIndex("by_status", (q) => q.eq("status", status)).order("desc").take(n)
    const [fresh, treated] = await Promise.all([by("new", 200), by("done", 120)])
    return { fresh, treated }
  },
})

/** Marks a message as answered, or puts it back. */
export const setDone = mutation({
  args: { id: v.id("requests"), done: v.boolean() },
  handler: async (ctx, { id, done }) => {
    await requireAdmin(ctx)
    if (!(await ctx.db.get(id))) throw new ConvexError("GONE")
    await ctx.db.patch(id, { status: done ? "done" : "new" })
  },
})

export const remove = mutation({
  args: { id: v.id("requests") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx)
    await ctx.db.delete(id)
  },
})
