import { env } from "cloudflare:workers"
import { createServerFn } from "@tanstack/react-start"
import { getRequestHeader } from "@tanstack/react-start/server"
import { ConvexHttpClient } from "convex/browser"
import { ConvexError } from "convex/values"
import type { FunctionArgs } from "convex/server"
import { api } from "../../convex/_generated/api"
import { convexUrl } from "./convex"

/**
 * The forms open to strangers pass through the Worker, the only one who knows
 * the visitor's internet address: Convex limits each address, not everybody.
 */
const door = () => ({ key: env.EDGE_SECRET, ip: getRequestHeader("cf-connecting-ip") ?? "local" })

/** The code of what is wrong travels as a value: an error would lose it on the way. */
async function answer(work: Promise<unknown>): Promise<{ code?: string }> {
  try {
    await work
    return {}
  } catch (error) {
    if (error instanceof ConvexError) return { code: String(error.data) }
    console.error("A form could not be saved", error)
    return { code: "UNKNOWN" }
  }
}

type Request = Omit<FunctionArgs<typeof api.requests.send>, "door">
export const sendRequest = createServerFn({ method: "POST" })
  .validator((data: Request) => data)
  .handler(({ data }) => answer(new ConvexHttpClient(convexUrl).mutation(api.requests.send, { ...data, door: door() })))

/** Turns an answer back into an error for the form, with its code. */
export async function settled(work: Promise<{ code?: string }>) {
  const { code } = await work
  if (code) throw new ConvexError(code)
}
