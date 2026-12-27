import { useEffect } from "react"
import { Link, createFileRoute, redirect, useHydrated } from "@tanstack/react-router"
import { convexQuery } from "@convex-dev/react-query"
import { useConvexAuth, useMutation } from "convex/react"
import { MotionConfig } from "motion/react"
import { api } from "../../convex/_generated/api"
import { readSearch, useAddress } from "@/components/admin/address"
import type { Tab } from "@/components/admin/address"
import { People } from "@/components/admin/people"
import { Posts } from "@/components/admin/posts"
import { Requests } from "@/components/admin/requests"
import { Settings } from "@/components/admin/settings"
import { Wait } from "@/components/admin/parts"
import { AdminHeader, AdminNav } from "@/components/admin/shell"
import { buttonVariants } from "@/components/ui/button"
import { title } from "@/content/site"
import { useMe } from "@/lib/info"
import { cn } from "@/lib/utils"

const SECTIONS: Record<Tab, () => React.ReactNode> = {
  demandes: Requests,
  actualites: Posts,
  reglages: Settings,
  comptes: People,
}

export const Route = createFileRoute("/admin")({
  validateSearch: readSearch,
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated) throw redirect({ to: "/connexion", search: { suite: "/admin" } })
  },
  // Who is it, from the first paint. When this fails the page asks again by itself.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(convexQuery(api.me.get, {})).catch(() => null)
  },
  head: () => ({ meta: [{ title: title("Administration") }, { name: "robots", content: "noindex" }] }),
  component: Admin,
})

function Admin() {
  const me = useMe()
  const { isAuthenticated } = useConvexAuth()
  const ensure = useMutation(api.me.ensure)

  // The team can only give access to someone who has a profile: it is made on arrival.
  useEffect(() => {
    if (isAuthenticated) void ensure({}).catch(() => null)
  }, [isAuthenticated, ensure])

  return (
    <MotionConfig reducedMotion="user">
      <AdminHeader />
      {me?.admin ? (
        <Desk />
      ) : (
        <main id="contenu" tabIndex={-1} className="wrap py-14 outline-none">
          {me === undefined ? (
            <Wait />
          ) : (
            <NotTeam email={me?.email} />
          )}
        </main>
      )}
    </MotionConfig>
  )
}

function Desk() {
  const { onglet: tab = "demandes" } = useAddress()
  const Open = SECTIONS[tab]
  // Before the page is awake a form would send itself through the address, with the Google secret in it.
  const awake = useHydrated()
  return (
    <div className="lg:wrap lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-x-14 lg:pt-10">
      <AdminNav tab={tab} />
      <main id="contenu" tabIndex={-1} className="max-lg:wrap pt-8 pb-24 outline-none lg:pt-0">
        {awake ? <Open key={tab} /> : <Wait />}
      </main>
    </div>
  )
}

/** Signed in, but not in the team; or the session ended while the page was open. */
function NotTeam({ email }: { email?: string }) {
  return (
    <>
      <h1 className="cut cut-2 text-brand">{email ? "Cette page est pour l'équipe" : "Vous n'êtes plus connecté"}</h1>
      <p className="mt-4 max-w-md text-lg">
        {email ? (
          <>
            Vous êtes connecté avec <b className="wrap-anywhere">{email}</b>. L'équipe peut vous donner l'accès&nbsp;: écrivez-lui en donnant cette adresse.
          </>
        ) : (
          "Connectez-vous de nouveau pour ouvrir l'administration."
        )}
      </p>
      {email ? (
        <Link to="/contact" className={cn(buttonVariants(), "mt-6")}>
          Écrire à l'équipe
        </Link>
      ) : (
        <Link to="/connexion" search={{ suite: "/admin" }} className={cn(buttonVariants(), "mt-6")}>
          Me connecter
        </Link>
      )}
    </>
  )
}
