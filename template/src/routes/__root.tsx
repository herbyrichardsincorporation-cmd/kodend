/// <reference types="vite/client" />
import { useEffect } from "react"
import { HeadContent, Outlet, Scripts, createRootRouteWithContext, useRouter } from "@tanstack/react-router"
import type { QueryClient } from "@tanstack/react-query"
import type { ConvexQueryClient } from "@convex-dev/react-query"
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react"
import { Toaster } from "@/components/ui/sonner"
import { authClient } from "@/lib/auth-client"
import { fetchAuthToken } from "@/lib/auth-token"
import { infoQuery } from "@/lib/info"
import { INDEXABLE, ORG, SITE } from "@/content/site"
import appCss from "../styles.css?url"

export const Route = createRootRouteWithContext<{ queryClient: QueryClient; convexQueryClient: ConvexQueryClient }>()({
  beforeLoad: async ({ context }) => {
    const token = await fetchAuthToken()
    if (token) context.convexQueryClient.serverHttpClient?.setAuth(token)
    return { token, isAuthenticated: !!token }
  },
  // The menu and the network links are there from the first paint. A page never waits on them to work.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(infoQuery()).catch(() => null)
  },
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: ORG.name },
      { name: "description", content: ORG.description },
      { name: "theme-color", content: "#ffffff" },
      ...(INDEXABLE ? [] : [{ name: "robots", content: "noindex" }]),
      { property: "og:title", content: ORG.name },
      { property: "og:description", content: ORG.description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: ORG.name },
      { property: "og:locale", content: "fr_HT" },
      { property: "og:url", content: SITE + (matches.at(-1)?.pathname.replace(/(.)\/$/, "$1") ?? "/") },
      // Add public/og.jpg (1200 x 630) and its og:image line here once the project has a real picture.
    ],
    links: [
      { rel: "preload", href: "/fonts/commissioner-text.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "preload", href: "/fonts/commissioner-display.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  component: Root,
  shellComponent: Document,
})

/** After a link inside the site, the focus goes to the new page: a screen reader reads it, and Tab starts there. */
function useFocusOnPage() {
  const router = useRouter()
  useEffect(
    () =>
      router.subscribe("onRendered", ({ fromLocation, pathChanged, toLocation }) => {
        if (fromLocation && pathChanged && !toLocation.hash) document.getElementById("contenu")?.focus({ preventScroll: true })
      }),
    [router]
  )
}

function Root() {
  useFocusOnPage()
  const { convexQueryClient, token } = Route.useRouteContext()
  return (
    <ConvexBetterAuthProvider client={convexQueryClient.convexClient} authClient={authClient} initialToken={token}>
      <Outlet />
      <Toaster position="top-center" />
    </ConvexBetterAuthProvider>
  )
}

function Document({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = Route.useRouteContext()
  return (
    <html lang="fr" data-member={isAuthenticated ? "" : undefined} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
