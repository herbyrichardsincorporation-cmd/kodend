import type { GenericMutationCtx, GenericQueryCtx } from "convex/server"
import type { DataModel } from "../_generated/dataModel"

/** The networks the menu can link to, in the order they are shown. */
export const NETWORKS = ["facebook", "x", "whatsapp", "youtube", "instagram", "tiktok"] as const
export type Network = (typeof NETWORKS)[number]

type Key = Network | "googleClientId" | "googleClientSecret"

export async function readSetting(ctx: GenericQueryCtx<DataModel>, key: Key) {
  return (await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", key)).unique())?.value ?? null
}

/** Saves a value; an empty one removes it. */
export async function writeSetting(ctx: GenericMutationCtx<DataModel>, key: Key, value: string) {
  const row = await ctx.db.query("settings").withIndex("by_key", (q) => q.eq("key", key)).unique()
  if (!value) {
    if (row) await ctx.db.delete(row._id)
  } else if (row) await ctx.db.patch(row._id, { value })
  else await ctx.db.insert("settings", { key, value })
}

const HOSTS: Record<Network, Array<string>> = {
  facebook: ["facebook.com", "fb.com", "fb.me"],
  instagram: ["instagram.com"],
  whatsapp: ["wa.me", "whatsapp.com"],
  youtube: ["youtube.com", "youtu.be"],
  tiktok: ["tiktok.com"],
  x: ["x.com", "twitter.com"],
}

/** The link as we keep it, or null when it does not lead to a page of that network. */
export function networkLink(network: Network, raw: string) {
  const text = raw.trim()
  if (text.length > 500) return null
  // On WhatsApp people know a number, not an address. Eight digits are a number of Haiti.
  if (network === "whatsapp" && /^[+\d\s().-]+$/.test(text)) {
    const digits = text.replace(/\D/g, "").replace(/^00/, "")
    if (digits.length < 8 || digits.length > 15) return null
    return `https://wa.me/${digits.length === 8 ? "509" : ""}${digits}`
  }
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
    const host = url.hostname.toLowerCase()
    if (!HOSTS[network].some((h) => host === h || host.endsWith(`.${h}`))) return null
    // The front page of a network is nobody's page.
    if (url.pathname === "/" && !url.search) return null
    url.protocol = "https:"
    url.username = url.password = url.port = ""
    return url.toString()
  } catch {
    return null
  }
}
