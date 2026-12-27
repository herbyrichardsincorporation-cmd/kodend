import { ConvexError, v } from "convex/values"
import { mutation, query } from "./_generated/server"
import type { QueryCtx } from "./_generated/server"
import type { Doc } from "./_generated/dataModel"
import { requireAdmin } from "./lib/access"
import { block, checkFile, day, drop, line } from "./lib/clean"

const shown = async (ctx: QueryCtx, p: Doc<"posts">) => ({
  id: p._id,
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  date: p.date,
  photo: p.photo ? await ctx.storage.getUrl(p.photo) : null,
})
export type PostCard = Awaited<ReturnType<typeof shown>>

export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("posts").withIndex("by_date").order("desc").filter((q) => q.eq(q.field("visible"), true)).take(60)
    return Promise.all(rows.map((p) => shown(ctx, p)))
  },
})

export const bySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const p = await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", slug)).unique()
    return p?.visible ? { ...(await shown(ctx, p)), body: p.body } : null
  },
})

export const all = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx)
    const rows = await ctx.db.query("posts").withIndex("by_date").order("desc").take(100)
    return Promise.all(rows.map(async (p) => ({ ...(await shown(ctx, p)), body: p.body, visible: p.visible })))
  },
})

/** "L'art du Nord" becomes "l-art-du-nord". */
const slugOf = (title: string) =>
  title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "") || "article"

export const save = mutation({
  args: {
    id: v.optional(v.id("posts")),
    title: v.string(),
    summary: v.string(),
    body: v.string(),
    date: v.string(),
    photo: v.optional(v.union(v.id("_storage"), v.null())), // a new one, or null to take it away
  },
  handler: async (ctx, { id, photo, ...args }) => {
    await requireAdmin(ctx)
    const fields = {
      title: line(args.title, "BAD_TITLE", 3, 120),
      summary: line(args.summary, "BAD_SUMMARY", 3, 240),
      body: block(args.body, "BAD_BODY", 3, 12_000),
      date: day(args.date),
      ...(photo === undefined ? {} : { photo: photo ? await checkFile(ctx, photo, "photo") : undefined }),
    }
    if (id) {
      const before = await ctx.db.get(id)
      if (!before) throw new ConvexError("GONE")
      if (photo !== undefined && photo !== before.photo) await drop(ctx, before.photo)
      return ctx.db.patch(id, fields) // the address stays, so shared links keep working
    }
    const base = slugOf(fields.title)
    let slug = base
    for (let i = 2; await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", slug)).unique(); i++) slug = `${base}-${i}`
    await ctx.db.insert("posts", { ...fields, slug, visible: true })
  },
})

export const setVisible = mutation({
  args: { id: v.id("posts"), visible: v.boolean() },
  handler: async (ctx, { id, visible }) => {
    await requireAdmin(ctx)
    await ctx.db.patch(id, { visible })
  },
})

export const remove = mutation({
  args: { id: v.id("posts") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx)
    const row = await ctx.db.get(id)
    if (!row) return
    await drop(ctx, row.photo)
    await ctx.db.delete(id)
  },
})
