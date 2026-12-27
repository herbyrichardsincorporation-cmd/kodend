import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { useMutation } from "convex/react"
import { ChevronDownIcon, CopyIcon } from "lucide-react"
import { toast } from "sonner"
import { api } from "../../../convex/_generated/api"
import { AskButton, Loaded, Tag, act } from "./parts"
import { FormError, Submit, TextField, useForm } from "@/components/forms/fields"
import { Button } from "@/components/ui/button"
import { ORG } from "@/content/site"
import { copy } from "@/lib/copy"

/** "Continuer avec Google": how to get the two codes, where to paste them, and how to turn it off. */
export function Google() {
  const ways = useQuery(convexQuery(api.auth.ways, {}))
  return (
    <section aria-labelledby="google" className="mt-12 max-w-xl border-t pt-8">
      <h2 id="google" className="cut cut-3 text-brand">
        Connexion avec Google
      </h2>
      <p className="mt-2 text-muted-foreground">Les visiteurs entrent avec leur compte Google, sans mot de passe à retenir. Google demande d'abord deux codes, à créer une seule fois.</p>
      <Loaded query={ways}>{({ google }) => (google ? <On /> : <Steps />)}</Loaded>
      <Codes />
    </section>
  )
}

function On() {
  const remove = useMutation(api.site.removeGoogle)
  return (
    <div className="mt-5">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Tag>Activée</Tag> Le bouton « Continuer avec Google » est sur la page de connexion.
      </p>
      <AskButton
        variant="destructive"
        className="mt-4 max-sm:w-full"
        title={"Désactiver la connexion avec Google\u00a0?"}
        note="Les deux codes seront effacés. Les personnes qui ont créé leur compte avec Google ne pourront plus entrer tant que vous ne les remettez pas."
        action="Désactiver"
        onConfirm={() => void act(remove({}), "La connexion avec Google est désactivée.")}
      >
        Désactiver
      </AskButton>
      <details className="group mt-6">
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-md font-bold text-brand [&::-webkit-details-marker]:hidden">
          <ChevronDownIcon aria-hidden className="size-5 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
          Revoir les étapes
        </summary>
        <Guide />
      </details>
    </div>
  )
}

const Steps = () => (
  <div className="mt-5">
    <p>
      <Tag>Désactivée</Tag>
    </p>
    <Guide />
  </div>
)

function Guide() {
  // The address people really use is only known in the browser.
  const [origin, setOrigin] = useState("")
  useEffect(() => setOrigin(window.location.origin), [])
  const address = origin && `${origin}/api/auth/callback/google`
  return (
    <>
      <ol className="mt-5 list-decimal space-y-4 pl-6 *:pl-1 marker:font-bold marker:text-brand">
        <li>
          Ouvrez{" "}
          <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="font-bold text-brand underline underline-offset-4">
            Google Cloud Console
          </a>{" "}
          avec le compte Google du projet.
        </li>
        <li>
          En haut, ouvrez la liste des projets et choisissez <b>Nouveau projet</b>. Donnez-lui le nom {ORG.name}.
        </li>
        <li>
          Dans le menu <b>API et services</b>, ouvrez <b>Écran de consentement OAuth</b>. Écrivez le nom {ORG.name} et votre e-mail, puis choisissez <b>Externe</b>.
        </li>
        <li>
          Au même endroit, choisissez <b>Publier l'application</b>. Sans cela, presque personne ne pourra entrer avec Google.
        </li>
        <li>
          Ouvrez <b>Identifiants</b>, puis <b>Créer des identifiants</b> et <b>ID client OAuth</b>. Pour le type, choisissez <b>Application Web</b>.
        </li>
        <li>
          Sous <b>URI de redirection autorisés</b>, ajoutez exactement cette adresse, puis créez&nbsp;:
          <span className="mt-2 block min-h-12 rounded-lg bg-muted px-3.5 py-2.5 font-bold break-all">{address}</span>
          <Button variant="outline" className="mt-2" disabled={!address} onClick={() => void copy(address, "L'adresse est copiée.")}>
            <CopyIcon /> Copier l'adresse
          </Button>
        </li>
        <li>Google montre alors deux codes. Copiez-les tout de suite ici&nbsp;: le deuxième n'est montré qu'une fois.</li>
      </ol>
      <p className="mt-4 text-muted-foreground">Google change parfois un mot de ses menus. Cherchez alors le plus proche.</p>
    </>
  )
}

function Codes() {
  const save = useMutation(api.site.setGoogle)
  const { errors, failure, busy, form } = useForm({
    send: async (v, element) => {
      await save({ clientId: v.clientId, clientSecret: v.clientSecret })
      element.reset()
      toast.success("Les codes Google sont enregistrés.")
    },
  })
  return (
    <form {...form} autoComplete="off" className="mt-8 grid gap-5">
      <TextField name="clientId" label="Client ID" hint="Le premier code, aussi appelé ID client." autoComplete="off" autoCapitalize="none" spellCheck={false} error={errors.clientId} />
      <TextField name="clientSecret" type="password" label="Client secret" hint="Le deuxième code. Une fois enregistré, personne ne peut le relire ici." autoComplete="off" error={errors.clientSecret} />
      <FormError>{failure}</FormError>
      <Submit busy={busy} className="w-fit">
        Enregistrer les codes
      </Submit>
    </form>
  )
}
