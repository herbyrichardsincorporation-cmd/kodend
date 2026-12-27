import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  // One per account, next to the Better Auth user.
  profiles: defineTable({
    userId: v.string(),
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("member"), v.literal("admin")),
    // Google vouches for its addresses; one typed at sign-up is only a claim.
    verified: v.optional(v.boolean()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_role", ["role"]),

  posts: defineTable({
    slug: v.string(),
    title: v.string(),
    summary: v.string(),
    body: v.string(),
    photo: v.optional(v.id("_storage")),
    date: v.string(), // YYYY-MM-DD
    visible: v.boolean(),
  })
    .index("by_slug", ["slug"])
    .index("by_date", ["date"]),

  // What visitors send from the contact page.
  requests: defineTable({
    status: v.union(v.literal("new"), v.literal("done")),
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    topic: v.string(),
    message: v.string(),
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  // Links and keys the team types in the admin. Keys never leave the server.
  settings: defineTable({ key: v.string(), value: v.string() }).index("by_key", ["key"]),

  // How many times something was done in the last while, against abuse.
  gates: defineTable({ key: v.string(), count: v.number(), since: v.number() }).index("by_key", ["key"]),
})
