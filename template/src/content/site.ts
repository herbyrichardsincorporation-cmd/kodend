/** What the site says about itself. `kodend new` fills the name and the address; the rest is yours. */
export const SITE = "https://mon-projet.workers.dev"

export const ORG = {
  name: "Mon projet",
  // One sentence: what it is, for whom, where.
  description: "Décrivez ici le projet en une phrase.",
  // Empty until the real one is known: the site then hides it.
  email: "" as string,
} as const

/** Search engines stay out until the owner says the site is ready. */
export const INDEXABLE = false as boolean

export const tel = (phone: string) => `tel:${phone.replace(/\s/g, "")}`

/** Title of a page, as the tab and the search engines show it. */
export const title = (page: string) => `${page} · ${ORG.name}`
