import { httpRouter } from "convex/server"
import type { GenericCtx } from "@convex-dev/better-auth"
import type { DataModel } from "./_generated/dataModel"
import { authComponent, createAuth } from "./auth"

/**
 * Visitors reach Convex through the Worker, which passes their address with a
 * shared secret. Without the secret the header is dropped, so it cannot be
 * faked to get around the sign-in rate limits.
 */
function trustedRequest(request: Request) {
  const headers = new Headers(request.headers)
  const secret = process.env.EDGE_SECRET
  if (!secret || headers.get("x-edge-key") !== secret) headers.delete("x-edge-ip")
  headers.delete("x-edge-key")
  return new Request(request, { headers })
}

const http = httpRouter()
authComponent.registerRoutes(http, (ctx: GenericCtx<DataModel>) => {
  const auth = createAuth(ctx)
  return { ...auth, handler: (request: Request) => auth.handler(trustedRequest(request)) }
})

export default http
