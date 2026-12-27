import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { api } from "../../../convex/_generated/api"
import { FormError, Submit, TextField, useForm, validEmail } from "@/components/forms/fields"
import { Button } from "@/components/ui/button"
import { FieldSeparator } from "@/components/ui/field"
import { authClient } from "@/lib/auth-client"
import { errorCode, errorText } from "@/lib/errors"

/**
 * Only paths on this site are followed after signing in. Browsers drop tabs and
 * line breaks from an address, so "/<tab>/other.site" would lead elsewhere.
 */
// eslint-disable-next-line no-control-regex
export const safePath = (s: unknown) => (typeof s === "string" && /^\/(?!\/)[^\u0000-\u001f\u007f\\]*$/.test(s) ? s : undefined)

/** Shown once the Google keys are saved in the admin. */
function Google({ next }: { next: string }) {
  const { data: ways } = useQuery(convexQuery(api.auth.ways, {}))
  const [failure, setFailure] = useState<string>()
  if (!ways?.google) return null
  async function go() {
    setFailure(undefined)
    try {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: `/connexion?suite=${encodeURIComponent(next)}` })
      if (error) setFailure(errorText(error))
    } catch (e) {
      setFailure(errorText(e))
    }
  }
  return (
    <div className="grid gap-5">
      <Button type="button" variant="outline" className="w-full" onClick={() => void go()}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
          <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.8-3.8h-4v3.1A12 12 0 0 0 12 24Z" />
          <path fill="#FBBC05" d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
          <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.2 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
        </svg>
        Continuer avec Google
      </Button>
      <FormError>{failure}</FormError>
      <FieldSeparator className="*:data-[slot=field-separator-content]:bg-transparent [&_[data-slot=separator]]:hidden *:data-[slot=field-separator-content]:font-bold">ou avec un e-mail</FieldSeparator>
    </div>
  )
}

/** Sign in or make an account, then go on to `next`. A full load lets the server read the new session. */
export function SignForm({ mode, next }: { mode: "in" | "up"; next: string }) {
  const { errors, failure, busy, form } = useForm({
    check: (v) => [
      mode === "up" && v.name.trim().length < 3 && "BAD_NAME",
      !validEmail(v.email) && "BAD_EMAIL",
      v.password.length < (mode === "up" ? 8 : 1) && "PASSWORD_TOO_SHORT",
    ],
    send: async (v) => {
      const email = v.email.trim()
      const { error } = mode === "up" ? await authClient.signUp.email({ name: v.name.trim(), email, password: v.password }) : await authClient.signIn.email({ email, password: v.password })
      if (error) throw { code: error.status === 429 ? "TOO_MANY" : errorCode(error) }
      window.location.assign(next)
      // The page is leaving: keep the button busy until it has.
      await new Promise(() => {})
    },
  })
  return (
    <div className="grid gap-6">
      <Google next={next} />
      <form {...form} className="grid gap-5">
        {mode === "up" && <TextField name="name" label="Nom et prénom" autoComplete="name" maxLength={80} error={errors.name} />}
        <TextField name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} label="E-mail" error={errors.email} />
        <TextField
          name="password"
          type="password"
          autoComplete={mode === "up" ? "new-password" : "current-password"}
          label="Mot de passe"
          maxLength={128}
          hint={mode === "up" ? "8 caractères ou plus." : undefined}
          error={errors.password && (mode === "up" ? errors.password : "Écrivez votre mot de passe.")}
        />
        <FormError>{failure}</FormError>
        <Submit busy={busy} className="w-full">
          {mode === "up" ? "Créer mon compte" : "Me connecter"}
        </Submit>
      </form>
      <p className="text-muted-foreground">
        {mode === "up" ? "Vous avez déjà un compte ? " : "Pas encore de compte ? "}
        <Link to={mode === "up" ? "/connexion" : "/inscription"} search={{ suite: next }} className="font-bold text-brand underline underline-offset-4">
          {mode === "up" ? "Connectez-vous" : "Créez-en un"}
        </Link>
      </p>
    </div>
  )
}
