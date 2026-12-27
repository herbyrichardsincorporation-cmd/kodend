import { createServerFn } from "@tanstack/react-start"
import { getRequestHeader } from "@tanstack/react-start/server"
import { getToken } from "./auth-server"

/** Session token for SSR. Visitors without a session cookie skip the round trip. */
export const fetchAuthToken = createServerFn({ method: "GET" }).handler(
  async () => {
    const cookie = getRequestHeader("cookie") ?? ""
    if (!cookie.includes("better-auth")) return null
    try {
      return (await getToken()) ?? null
    } catch (error) {
      console.error("Reading the session token failed", error)
      return null
    }
  }
)
