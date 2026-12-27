import handler from "@tanstack/react-start/server-entry"

/** Browser hardening sent on every answer. */
const SECURITY: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
}

export default {
  async fetch(request: Request, ...rest: Array<unknown>) {
    const response = await (handler.fetch as (r: Request, ...a: Array<unknown>) => Promise<Response>)(request, ...rest)
    const headers = new Headers(response.headers)
    for (const [name, value] of Object.entries(SECURITY)) headers.set(name, value)
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  },
}
