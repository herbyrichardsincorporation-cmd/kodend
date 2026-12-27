import { useEffect, useRef, useState } from "react"
import { useMutation } from "convex/react"
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { api } from "../../../convex/_generated/api"
import { NETWORKS } from "../../../convex/lib/settings"
import type { Network } from "../../../convex/lib/settings"
import { AskButton, List, act, toTitle } from "./parts"
import { FormError, SelectField, Submit, TextField, useForm } from "@/components/forms/fields"
import { NETWORK_ICONS, NetworkIcon } from "@/components/site/network-icon"
import { Button } from "@/components/ui/button"

const EXAMPLE: Record<Network, string> = {
  facebook: "facebook.com/…",
  x: "x.com/…",
  whatsapp: "3712 3456",
  youtube: "youtube.com/@…",
  instagram: "instagram.com/…",
  tiktok: "tiktok.com/@…",
}

const field = (network?: Network) =>
  ({
    name: "link",
    label: network === "whatsapp" ? "Numéro ou lien WhatsApp" : "Lien de votre page",
    placeholder: network && EXAMPLE[network],
    inputMode: network === "whatsapp" ? "text" : "url",
    autoComplete: "off",
    autoCapitalize: "none",
    spellCheck: false,
  }) as const

const noLink = (v: Record<string, string>) => !v.link.trim() && "NO_LINK"

/** The networks of the menu: the ones already there, then a form to add another. */
export function Networks({ socials }: { socials: Partial<Record<Network, string>> }) {
  const free = NETWORKS.filter((n) => !socials[n])
  return (
    <>
      {free.length < NETWORKS.length && (
        <List>
          {NETWORKS.map((n) => socials[n] && <Row key={n} network={n} link={socials[n]} />)}
        </List>
      )}
      {free.length > 0 && <Add free={free} />}
    </>
  )
}

function Row({ network, link }: { network: Network; link: string }) {
  const remove = useMutation(api.site.removeSocial)
  const { name } = NETWORK_ICONS[network]
  const [editing, setEditing] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const was = useRef(false)

  // The form gives the focus back to the button that opened it.
  useEffect(() => {
    if (was.current && !editing) opener.current?.focus()
    was.current = editing
  }, [editing])

  return (
    <li className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 py-5">
      <NetworkIcon network={network} className="mt-0.5 size-7 text-brand" />
      <div>
        <h3 className="text-lg leading-snug font-bold text-brand">{name}</h3>
        {editing ? (
          <Edit network={network} link={link} onClose={() => setEditing(false)} />
        ) : (
          <>
            <a href={link} target="_blank" rel="noreferrer" className="inline-block py-1 break-all text-muted-foreground underline underline-offset-4">
              {link.replace(/^https:\/\/(www\.)?/, "")}
            </a>
            <div className="mt-1 -ml-4 flex flex-wrap">
              <Button ref={opener} variant="ghost" className="px-4 text-brand" aria-label={`Modifier le lien ${name}`} onClick={() => setEditing(true)}>
                <PencilIcon /> Modifier
              </Button>
              <AskButton
                variant="ghost"
                className="text-destructive"
                aria-label={`Enlever ${name}`}
                title={`Enlever ${name} du menu\u00a0?`}
                note="Son icône disparaît du menu. Vous pourrez l'ajouter de nouveau."
                action="Enlever"
                onConfirm={() => void act(remove({ network }).then(toTitle), `${name} n'est plus dans le menu.`)}
              >
                <Trash2Icon /> Enlever
              </AskButton>
            </div>
          </>
        )}
      </div>
    </li>
  )
}

function Edit({ network, link, onClose }: { network: Network; link: string; onClose: () => void }) {
  const save = useMutation(api.site.setSocial)
  const { errors, failure, busy, form } = useForm({
    check: (v) => [noLink(v)],
    send: async (v) => {
      await save({ network, link: v.link })
      toast.success("Le lien est enregistré.")
      onClose()
    },
  })
  return (
    <form {...form} className="mt-3 grid max-w-xl gap-4">
      <TextField {...field(network)} autoFocus defaultValue={link} error={errors.link} />
      <FormError>{failure}</FormError>
      <div className="flex flex-wrap gap-x-3 gap-y-2">
        <Submit busy={busy}>Enregistrer</Submit>
        <Button variant="ghost" className="max-sm:w-full" onClick={onClose}>
          Annuler
        </Button>
      </div>
    </form>
  )
}

function Add({ free }: { free: ReadonlyArray<Network> }) {
  const save = useMutation(api.site.setSocial)
  const [name, setName] = useState("")
  const network = free.find((n) => NETWORK_ICONS[n].name === name)
  const { errors, failure, busy, form } = useForm({
    check: (v) => [!network && "NO_NETWORK", noLink(v)],
    send: async (v, element) => {
      if (!network) return
      await save({ network, link: v.link })
      element.reset()
      setName("")
      toast.success(`${name} est dans le menu.`)
      // With the last one the form leaves the page.
      if (free.length === 1) toTitle()
    },
  })
  return (
    <form {...form} aria-labelledby="ajouter-reseau" className="mt-8 grid max-w-xl gap-5">
      <h3 id="ajouter-reseau" className="text-lg font-bold">
        Ajouter un réseau
      </h3>
      <SelectField name="network" label="Réseau" choices={free.map((n) => NETWORK_ICONS[n].name)} value={network ? name : ""} defaultValue={undefined} onChange={(e) => setName(e.target.value)} error={errors.network} />
      <TextField {...field(network)} error={errors.link} />
      <FormError>{failure}</FormError>
      <Submit busy={busy} className="w-fit">
        <PlusIcon /> Ajouter
      </Submit>
    </form>
  )
}
