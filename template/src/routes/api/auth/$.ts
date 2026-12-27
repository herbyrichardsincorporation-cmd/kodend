import { env } from "cloudflare:workers"
import { createFileRoute } from "@tanstack/react-router"
import { handler } from "@/lib/auth-server"

/** Forwards sign-in calls to Convex with the visitor's address, for the rate limits. */
function forward(request: Request) {
  const headers = new Headers(request.headers)
  headers.set("x-edge-ip", request.headers.get("cf-connecting-ip") ?? "")
  headers.set("x-edge-key", env.EDGE_SECRET)
  return handler(new Request(request, { headers }))
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => forward(request),
      POST: ({ request }) => forward(request),
    },
  },
})
