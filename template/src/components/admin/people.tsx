import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { useAction, useMutation } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { CopyIcon } from "lucide-react"
import { api } from "../../../convex/_generated/api"
import { AskButton, List, Loaded, Section, Tag, act, toTitle } from "./parts"
import { Button } from "@/components/ui/button"
import { copy } from "@/lib/copy"
import { dayOf, longDate } from "@/lib/dates"
import { useMe } from "@/lib/info"

type Person = FunctionReturnType<typeof api.people.all>["people"][number]

/** The accounts of the site, and who may open this page. */
export function People() {
  const query = useQuery(convexQuery(api.people.all, {}))
  const me = useMe()
  return (
    <Section title="Comptes" intro="Les personnes qui ont un compte sur le site. Donnez l'accès à l'administration seulement à l'équipe.">
      <Loaded query={query}>
        {({ people, cut }) => (
          <>
            <List>
              {people.map((p) => (
                <Account key={p.id} person={p} mine={p.email === me?.email} />
              ))}
            </List>
            {cut && <p className="mt-6 text-muted-foreground">Seuls les 1000 comptes les plus récents sont affichés.</p>}
          </>
        )}
      </Loaded>
    </Section>
  )
}

function Account({ person: p, mine }: { person: Person; mine: boolean }) {
  const setAdmin = useMutation(api.people.setAdmin)
  const remove = useAction(api.people.remove)
  const newPassword = useAction(api.people.newPassword)
  const [password, setPassword] = useState<string>()
  const since = longDate(dayOf(p.createdAt))
  return (
    <li className="py-5">
      <h2 className="text-lg leading-snug font-bold wrap-anywhere text-brand">{p.name}</h2>
      <p className="wrap-anywhere text-muted-foreground">{p.email}</p>
      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        {p.admin && <Tag>Équipe</Tag>}
        <span className="text-muted-foreground">Compte créé le {since}</span>
      </p>
      {password && (
        <div role="status" className="mt-4 max-w-md rounded-lg bg-mist p-4">
          <p>
            Mot de passe provisoire de {p.name}&nbsp;: <b className="block text-xl whitespace-nowrap">{password}</b>
          </p>
          <p className="mt-1">Donnez-le de vive voix ou par téléphone. Il ne s'affichera plus. La personne pourra le changer dans son compte.</p>
          <Button variant="outline" size="sm" className="mt-3 h-11" onClick={() => void copy(password, "Le mot de passe est copié.")}>
            <CopyIcon /> Copier
          </Button>
        </div>
      )}
      {mine ? (
        <p className="mt-3 text-muted-foreground">C'est votre compte.</p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {p.admin ? (
            <AskButton
              variant="secondary"
              title={`Retirer l'accès de ${p.name}\u00a0?`}
              note="Cette personne ne pourra plus ouvrir l'administration. Son compte reste."
              action="Retirer l'accès"
              onConfirm={() => void act(setAdmin({ id: p.id, admin: false }), `${p.name} n'a plus accès à l'administration.`)}
            >
              Retirer l'accès
            </AskButton>
          ) : (
            <AskButton
              variant="outline"
              title={`Donner l'accès à ${p.name}\u00a0?`}
              note={
                (p.verified ? "" : `Personne n'a vérifié cet e-mail\u00a0: demandez d'abord à ${p.name}, de vive voix, si ce compte créé le ${since} est bien le sien. `) +
                "Avec l'accès, on peut lire les messages, changer le site et donner l'accès à d'autres."
              }
              action="Donner l'accès"
              onConfirm={() => void act(setAdmin({ id: p.id, admin: true }), `${p.name} a maintenant accès à l'administration.`)}
            >
              Donner l'accès
            </AskButton>
          )}
          <AskButton
            variant="ghost"
            title={`Un nouveau mot de passe pour ${p.name}\u00a0?`}
            note="L'ancien ne marchera plus. Le nouveau s'affichera une seule fois, pour que vous le donniez à la personne. Vérifiez d'abord que c'est bien elle qui le demande."
            action="Créer le mot de passe"
            onConfirm={() => void act(newPassword({ id: p.id }).then(setPassword))}
          >
            Nouveau mot de passe
          </AskButton>
          {!p.admin && (
            <AskButton
              variant="ghost"
              className="text-destructive"
              title={`Supprimer le compte de ${p.name}\u00a0?`}
              note="Son compte sera effacé pour toujours."
              action="Supprimer le compte"
              onConfirm={() => void act(remove({ id: p.id }).then(toTitle), `Le compte de ${p.name} est effacé.`)}
            >
              Supprimer le compte
            </AskButton>
          )}
        </div>
      )}
    </li>
  )
}
