import { internalMutation } from "./_generated/server"

const DAY = 24 * 3600_000

/**
 * Removes the files nothing uses: a photo sent and then given up, or one the
 * server refused. Files of the last day stay, a form may still be open.
 */
export const sweep = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Every table that keeps a file is listed here: one left out would lose its files.
    const posts = await ctx.db.query("posts").collect()
    const used = new Set(posts.map((p) => p.photo))
    const old = await ctx.db.system
      .query("_storage")
      .withIndex("by_creation_time", (q) => q.lt("_creationTime", Date.now() - DAY))
      .take(4000)
    for (const file of old) if (!used.has(file._id)) await ctx.storage.delete(file._id)
  },
})
