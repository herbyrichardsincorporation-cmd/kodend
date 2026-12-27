import { ConvexError } from "convex/values"
import type { GenericMutationCtx } from "convex/server"
import type { DataModel, Id } from "../_generated/dataModel"

/** Far too long: refused before any pattern runs on it, or a wall of spaces could hold the server. */
const huge = (raw: string, max: number) => raw.length > max * 2 + 200

/** One tidy line of text, within its limits. */
export function line(raw: string, code: string, min: number, max: number) {
  if (huge(raw, max)) throw new ConvexError(code)
  const text = raw.trim().replace(/\s+/g, " ")
  if (text.length < min || text.length > max) throw new ConvexError(code)
  return text
}

/** Several lines: spaces at the ends of lines and extra blank lines go. */
export function block(raw: string, code: string, min: number, max: number) {
  if (huge(raw, max)) throw new ConvexError(code)
  const text = raw.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
  if (text.length < min || text.length > max) throw new ConvexError(code)
  return text
}

export const isEmail = (s: string) => s.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)

export function email(raw: string) {
  const text = raw.trim().toLowerCase()
  if (!isEmail(text)) throw new ConvexError("BAD_EMAIL")
  return text
}

/** A phone from Haiti or elsewhere; empty is allowed. */
export function phone(raw: string) {
  if (raw.length > 40) throw new ConvexError("BAD_PHONE")
  const text = raw.trim()
  if (!text) return ""
  const digits = text.replace(/\D/g, "")
  if (digits.length < 8 || digits.length > 15 || !/^[+\d\s().-]+$/.test(text)) throw new ConvexError("BAD_PHONE")
  const local = digits.replace(/^509/, "")
  return local.length === 8 ? `+509 ${local.slice(0, 4)} ${local.slice(4)}` : `+${digits}`
}

export function day(raw: string) {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? Date.parse(`${raw}T12:00:00Z`) : NaN
  // "2026-02-31" reads as March: refuse a day that does not exist.
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== raw) throw new ConvexError("BAD_DATE")
  return raw
}

const MB = 1024 * 1024

/** Checks a file that was just sent. One that does not fit is refused; files.sweep removes it later. */
export async function checkFile(ctx: GenericMutationCtx<DataModel>, id: Id<"_storage">, kind: "photo" | "document") {
  const file = await ctx.db.system.get("_storage", id)
  if (!file) throw new ConvexError("NO_FILE")
  const type = file.contentType ?? ""
  const good = kind === "photo" ? /^image\/(jpeg|png|webp|avif)$/.test(type) : type === "application/pdf"
  if (!good) throw new ConvexError(kind === "photo" ? "BAD_PHOTO" : "BAD_PDF")
  if (file.size > (kind === "photo" ? 6 : 20) * MB) throw new ConvexError("TOO_HEAVY")
  return id
}

/** Lets something happen `max` times in `minutes`, then says to wait. */
export async function gate(ctx: GenericMutationCtx<DataModel>, key: string, max: number, minutes: number) {
  const now = Date.now()
  const row = await ctx.db.query("gates").withIndex("by_key", (q) => q.eq("key", key)).unique()
  if (!row) return void (await ctx.db.insert("gates", { key, count: 1, since: now }))
  if (now - row.since > minutes * 60_000) return ctx.db.patch(row._id, { count: 1, since: now })
  if (row.count >= max) throw new ConvexError("TOO_MANY")
  await ctx.db.patch(row._id, { count: row.count + 1 })
}

/** Deletes a file, when it is still there: a row must never get stuck on a lost one. */
export async function drop(ctx: GenericMutationCtx<DataModel>, id: Id<"_storage"> | undefined) {
  if (id && (await ctx.db.system.get("_storage", id))) await ctx.storage.delete(id)
}

/**
 * The forms open to strangers go through the Worker, which knows the visitor's
 * internet address and proves itself with the secret. The limit is per address,
 * wide enough for a workshop on one Wi-Fi; the ceiling for the whole site is
 * only there against a flood.
 */
export async function door(ctx: GenericMutationCtx<DataModel>, what: string, { key, ip }: { key: string; ip: string }) {
  if (!process.env.EDGE_SECRET || key !== process.env.EDGE_SECRET) throw new ConvexError("FORBIDDEN")
  await gate(ctx, `${what}:${ip.slice(0, 64)}`, 40, 10)
  await gate(ctx, what, 1000, 10)
}
