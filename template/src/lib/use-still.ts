import { useSyncExternalStore } from "react"

const QUERY = "(prefers-reduced-motion: reduce)"
const listen = (call: () => void) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener("change", call)
  return () => media.removeEventListener("change", call)
}

/** Does the person ask for less movement on their device. */
export const useStill = () => useSyncExternalStore(listen, () => window.matchMedia(QUERY).matches, () => false)
