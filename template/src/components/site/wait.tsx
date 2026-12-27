import { ButtonLink } from "@/components/site/button-link"
import { Spinner } from "@/components/ui/spinner"

export const Wait = () => (
  <p className="flex items-center gap-3 py-8 text-muted-foreground">
    <Spinner className="size-5" /> Un instant…
  </p>
)

/** The session ended while the page was open. */
export const SignedOut = ({ next }: { next: string }) => (
  <div>
    <h2 className="cut cut-3 text-brand">Vous n'êtes plus connecté</h2>
    <p className="mt-3 text-lg">Connectez-vous de nouveau pour continuer.</p>
    <ButtonLink to="/connexion" search={{ suite: next }} reloadDocument className="mt-6">
      Me connecter
    </ButtonLink>
  </div>
)
