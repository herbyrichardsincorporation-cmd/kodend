import { Link } from "@tanstack/react-router"
import { FormError } from "@/components/forms/fields"
import { Mark } from "@/components/site/mark"
import { ORG } from "@/content/site"
import { SignForm } from "@/components/auth/auth-ui"

/** Sign in or sign up: the form on its white sheet, under the blue one. */
export function AuthPage({ mode, next, problem }: { mode: "in" | "up"; next: string; problem?: string }) {
  return (
    <div className="flex min-h-dvh flex-col bg-mist">
      <header className="bg-brand text-white">
        <div className="mx-auto max-w-md px-5 pt-8 pb-10">
          <Link to="/" aria-label={`${ORG.name}, accueil`} className="inline-flex min-h-12 items-center rounded-md">
            <Mark />
          </Link>
          <h1 className="cut cut-2 mt-8">{mode === "up" ? "Créer un compte" : "Se connecter"}</h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-20 pb-16">
        {problem && (
          <div className="mb-6">
            <FormError>{problem}</FormError>
          </div>
        )}
        <SignForm mode={mode} next={next} />
        {mode === "in" && (
          <p className="mt-4 text-muted-foreground">
            Mot de passe oublié&nbsp;?{" "}
            <Link to="/contact" search={{ sujet: "mot-de-passe" }} className="font-bold text-brand underline underline-offset-4">
              Demandez-en un nouveau à l'équipe
            </Link>
          </p>
        )}
      </main>
    </div>
  )
}
