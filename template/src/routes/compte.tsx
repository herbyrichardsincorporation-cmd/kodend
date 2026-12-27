import { useEffect, useState } from "react"
import { createFileRoute, redirect } from "@tanstack/react-router"
import { useMutation } from "convex/react"
import { toast } from "sonner"
import { api } from "../../convex/_generated/api"
import { FormError, Submit, TextField, useForm } from "@/components/forms/fields"
import { Page } from "@/components/site/page"
import { SignedOut, Wait } from "@/components/site/wait"
import { ButtonLink } from "@/components/site/button-link"
import { Button } from "@/components/ui/button"
import { title } from "@/content/site"
import { authClient } from "@/lib/auth-client"
import { useMe } from "@/lib/info"

export const Route = createFileRoute("/compte")({
  beforeLoad: ({ context }) => {
    if (!context.isAuthenticated) throw redirect({ to: "/connexion", search: { suite: "/compte" } })
  },
  head: () => ({ meta: [{ title: title("Mon compte") }, { name: "robots", content: "noindex" }] }),
  component: Account,
})

function Account() {
  const me = useMe()
  const ensure = useMutation(api.me.ensure)
  const ready = !!me
  useEffect(() => {
    if (ready) void ensure().catch(() => {})
  }, [ready, ensure])
  return (
    <Page>
      <div className="wrap region min-h-[70vh]">
        {me === undefined && <Wait />}
        {me === null && <SignedOut next="/compte" />}
        {me && (
          <>
            <h1 className="cut cut-2 text-brand">Bonjour {me.name.split(" ")[0]}</h1>
            <div className="mt-10">
              <div>
                <h2 className="cut cut-3">Mes informations</h2>
                <Name key={me.name} name={me.name} />
                <p className="mt-6">
                  <span className="block font-bold">E-mail</span>
                  <span className="break-all">{me.email}</span>
                </p>
                <Password />
                <div className="mt-8 flex flex-wrap gap-3">
                  {me.admin && (
                    <ButtonLink variant="brand" to="/admin">
                      Gérer le site
                    </ButtonLink>
                  )}
                  <SignOut />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Page>
  )
}

function Name({ name }: { name: string }) {
  const rename = useMutation(api.me.rename)
  const { errors, failure, busy, form } = useForm({
    check: (v) => [v.name.trim().length < 3 && "BAD_NAME"],
    send: async (v) => {
      await rename({ name: v.name })
      toast.success("Nom enregistré")
    },
  })
  return (
    <form {...form} className="mt-5 grid max-w-md gap-4">
      <TextField name="name" label="Nom et prénom" autoComplete="name" maxLength={80} defaultValue={name} error={errors.name} />
      <FormError>{failure}</FormError>
      <Submit busy={busy} variant="secondary" className="sm:justify-self-start">
        Enregistrer le nom
      </Submit>
    </form>
  )
}

/** Changing the password: the provisional one the team gave, for instance. */
function Password() {
  const [open, setOpen] = useState(false)
  const { errors, failure, busy, form } = useForm({
    check: (v) => [!v.current && "INVALID_PASSWORD", v.password.length < 8 && "PASSWORD_TOO_SHORT"],
    send: async (v) => {
      const { error } = await authClient.changePassword({ currentPassword: v.current, newPassword: v.password, revokeOtherSessions: true })
      if (error) throw { code: error.status === 429 ? "TOO_MANY" : error.code === "CREDENTIAL_ACCOUNT_NOT_FOUND" ? "NO_PASSWORD_HERE" : (error.code ?? "") }
      toast.success("Mot de passe changé")
      setOpen(false)
    },
  })
  if (!open)
    return (
      <Button variant="secondary" className="mt-6" onClick={() => setOpen(true)}>
        Changer mon mot de passe
      </Button>
    )
  return (
    <form {...form} className="mt-6 grid max-w-md gap-4 border-t-2 border-border pt-6">
      <TextField name="current" type="password" autoComplete="current-password" autoFocus maxLength={128} label="Mot de passe actuel" error={errors.current} />
      <TextField name="password" type="password" autoComplete="new-password" maxLength={128} label="Nouveau mot de passe" hint="8 caractères ou plus." error={errors.password} />
      <FormError>{failure}</FormError>
      <div className="flex flex-wrap gap-3">
        <Submit busy={busy}>Changer</Submit>
        <Button variant="ghost" className="max-sm:w-full" onClick={() => setOpen(false)}>
          Annuler
        </Button>
      </div>
    </form>
  )
}

function SignOut() {
  const [busy, setBusy] = useState(false)
  async function go() {
    setBusy(true)
    try {
      const { error } = await authClient.signOut()
      if (error) throw error
      window.location.assign("/")
    } catch {
      setBusy(false)
      toast.error("La déconnexion n'a pas marché. Réessayez.")
    }
  }
  return (
    <Button variant="outline" disabled={busy} onClick={() => void go()}>
      Me déconnecter
    </Button>
  )
}
