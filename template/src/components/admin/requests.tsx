import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { useMutation } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { CheckIcon, ChevronDownIcon, MailIcon, PhoneIcon, Undo2Icon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { api } from "../../../convex/_generated/api"
import { DeleteButton, Empty, Loaded, Section, act, toTitle } from "./parts"
import { Button, buttonVariants } from "@/components/ui/button"
import { tel } from "@/content/site"
import { dayOf, longDate } from "@/lib/dates"
import { cn } from "@/lib/utils"

type Request = FunctionReturnType<typeof api.requests.all>["fresh"][number]

export const useRequests = () => useQuery(convexQuery(api.requests.all, {}))

export function Requests() {
  const query = useRequests()
  return (
    <Section title="Messages" intro="Les messages envoyés depuis le site arrivent ici. Appelez ou écrivez à la personne, puis dites ce qui est fait.">
      <Loaded query={query}>
        {({ fresh, treated }) => (
          <>
            {fresh.length === 0 ? (
              <Empty>Aucun message n'attend votre réponse.</Empty>
            ) : (
              <ul className="mt-6 divide-y border-y">
                <AnimatePresence initial={false}>
                  {fresh.map((r) => (
                    <motion.li key={r._id} layout="position" exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="py-6">
                      <Details r={r} />
                      <Answer r={r} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
            {treated.length > 0 && (
              <details className="group mt-8">
                <summary className="flex min-h-12 w-fit cursor-pointer list-none items-center gap-2 rounded-md font-bold text-brand [&::-webkit-details-marker]:hidden">
                  <ChevronDownIcon aria-hidden className="size-5 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
                  Messages déjà traités ({treated.length})
                </summary>
                <ul className="mt-2 divide-y border-y">
                  {treated.map((r) => (
                    <li key={r._id} className="py-6">
                      <Details r={r} />
                      <Treated r={r} />
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
      </Loaded>
    </Section>
  )
}

/** Who wrote, about what, and their words. */
function Details({ r }: { r: Request }) {
  const facts = [
    ["Sujet", r.topic],
    ["Téléphone", r.phone],
    ["E-mail", r.email],
  ].filter(([, value]) => value)
  return (
    <>
      <h2 className="cut cut-3 wrap-anywhere text-brand">{r.name}</h2>
      <p className="mt-2">{longDate(dayOf(r.createdAt))}</p>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
        {facts.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-bold wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {r.message && <p className="mt-4 text-lg leading-normal wrap-anywhere whitespace-pre-line">{r.message}</p>}
    </>
  )
}

/** To reach the person, then to say how it ended. */
function Answer({ r }: { r: Request }) {
  const setDone = useMutation(api.requests.setDone)
  return (
    <div className="mt-5 flex flex-wrap gap-3 max-sm:*:grow max-sm:*:basis-[calc(50%-0.375rem)]">
      {r.phone && (
        <a href={tel(r.phone)} className={cn(buttonVariants({ variant: "outline" }))}>
          <PhoneIcon /> Appeler
        </a>
      )}
      <a href={`mailto:${r.email}`} className={cn(buttonVariants({ variant: "outline" }))}>
        <MailIcon /> Écrire
      </a>
        <Button onClick={() => void act(setDone({ id: r._id, done: true }).then(toTitle), "C'est noté. Le message est rangé plus bas.")}>
          <CheckIcon /> C'est fait
        </Button>
    </div>
  )
}

function Treated({ r }: { r: Request }) {
  const setDone = useMutation(api.requests.setDone)
  const remove = useMutation(api.requests.remove)
  return (
    <div className="mt-3 -ml-4 flex flex-wrap">
        <Button variant="ghost" className="px-4 text-brand" onClick={() => void act(setDone({ id: r._id, done: false }).then(toTitle), "Le message est revenu en haut.")}>
          <Undo2Icon /> Remettre à faire
        </Button>
      <DeleteButton
        title={`Supprimer le message de ${r.name}\u00a0?`}
        note="Il disparaîtra pour toute l'équipe."
        remove={() => remove({ id: r._id })}
      />
    </div>
  )
}
