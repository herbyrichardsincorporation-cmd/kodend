import { useEffect, useRef } from "react"
import { useLocation, useNavigate, useRouter, useSearch } from "@tanstack/react-router"

export const TABS = {
  demandes: "Messages",
  actualites: "Actualités",
  reglages: "Réglages",
  comptes: "Comptes",
} as const
export type Tab = keyof typeof TABS

/** `onglet` is the open tab, `fiche` the open form: "nouveau" or a row. The phone's back button then closes the form first. */
export type AdminSearch = { onglet?: Tab; fiche?: string }

export const readSearch = (s: Record<string, unknown>): AdminSearch => ({
  ...(typeof s.onglet === "string" && s.onglet in TABS && { onglet: s.onglet as Tab }),
  ...(typeof s.fiche === "string" && { fiche: s.fiche }),
})

/**
 * The address as it is right now. Route.useSearch() alone would wait for the
 * session check that the root route makes at each change, a second or more on
 * a slow phone.
 */
export function useAddress(): AdminSearch {
  const settled = useSearch({ from: "/admin" })
  const now = useLocation({ select: (l) => (l.pathname === "/admin" ? readSearch(l.search) : null), structuralSharing: true })
  return now ?? settled
}

export const NEW = "nouveau"
/** The button that opens a form carries this id, and takes the focus back when the form closes. */
export const opener = (fiche: string) => `ouvrir-${fiche}`

/** Which form is open in this section, and how to open and close it. */
export function useFiche() {
  const { onglet, fiche } = useAddress()
  const router = useRouter()
  const navigate = useNavigate()
  const last = useRef(fiche)

  useEffect(() => {
    if (last.current && !fiche) document.getElementById(opener(last.current))?.focus()
    last.current = fiche
  }, [fiche])

  return {
    fiche,
    open: (id: string) => void navigate({ to: "/admin", search: { onglet, fiche: id }, resetScroll: false }),
    close: () => {
      if (router.history.canGoBack()) router.history.back({ ignoreBlocker: true })
      else void navigate({ to: "/admin", search: { onglet }, replace: true, ignoreBlocker: true })
    },
  }
}
