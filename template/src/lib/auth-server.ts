import { convexBetterAuthReactStart } from "@convex-dev/better-auth/react-start"
import { convexSiteUrl, convexUrl } from "./convex"

export const { handler, getToken, fetchAuthQuery } = convexBetterAuthReactStart(
  {
    convexUrl,
    convexSiteUrl,
  }
)
