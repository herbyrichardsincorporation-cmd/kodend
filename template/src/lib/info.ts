import { convexQuery } from "@convex-dev/react-query"
import { useQuery } from "@tanstack/react-query"
import { api } from "../../convex/_generated/api"
import type { Network } from "../../convex/lib/settings"

/** The links to the networks, and which pages have something to show. Loaded by the root route. */
export const infoQuery = () => convexQuery(api.site.info, {})
const NOTHING: { socials: Partial<Record<Network, string>>; has: { posts: boolean } } = { socials: {}, has: { posts: false } }
export const useInfo = () => useQuery(infoQuery()).data ?? NOTHING

/** The signed-in person, or null; undefined while loading. */
export const useMe = () => useQuery(convexQuery(api.me.get, {})).data
