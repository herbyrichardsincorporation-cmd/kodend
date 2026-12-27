import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { useMutation } from "convex/react"
import type { FunctionReturnType } from "convex/server"
import { toast } from "sonner"
import { api } from "../../../convex/_generated/api"
import { NEW, useFiche } from "./address"
import { PhotoField, Thumb, useSendFile } from "./file-field"
import { FormBox } from "./form-box"
import { AddButton, Empty, List, Loaded, RowTools, Section, Tag } from "./parts"
import { AreaField, TextField, useForm } from "@/components/forms/fields"
import { dayOf, longDate } from "@/lib/dates"

type Post = FunctionReturnType<typeof api.posts.all>[number]

export function Posts() {
  const query = useQuery(convexQuery(api.posts.all, {}))
  const { fiche, open, close } = useFiche()
  const setVisible = useMutation(api.posts.setVisible)
  const remove = useMutation(api.posts.remove)
  return (
    <Section title="Actualités" intro={fiche ? undefined : "Vos nouvelles, la plus récente en premier."}>
      <Loaded query={query}>
        {(posts) => {
          const edited = posts.find((p) => p.id === fiche)
          if (edited || fiche === NEW) return <PostForm post={edited} onClose={close} />
          return (
            <>
              <AddButton onClick={() => open(NEW)}>Écrire une actualité</AddButton>
              {posts.length === 0 && <Empty>Aucune actualité pour l'instant. Écrivez la première, avec un titre et quelques phrases.</Empty>}
              {posts.length > 0 && (
                <List>
                  {posts.map((p) => (
                    <li key={p.id} className="py-5">
                      <div className="flex gap-4">
                        <div className="min-w-0 grow">
                          <h2 className="text-xl leading-snug font-bold wrap-anywhere text-brand">{p.title}</h2>
                          <p>{longDate(p.date)}</p>
                          {p.visible ? (
                            <Link to="/actualites/$slug" params={{ slug: p.slug }} className="inline-flex min-h-11 items-center rounded-md font-bold text-brand underline underline-offset-4">
                              Voir la page
                            </Link>
                          ) : (
                            <Tag>Caché du site</Tag>
                          )}
                        </div>
                        {p.photo && <Thumb src={p.photo} className="aspect-3/2 w-24 self-start rounded-lg sm:w-36" />}
                      </div>
                      <p className="mt-1 wrap-anywhere text-muted-foreground">{p.summary}</p>
                      <RowTools
                        row={p}
                        name={p.title}
                        ask={`Supprimer « ${p.title} »\u00a0?`}
                        note="Sa page sera effacée du site. Les liens déjà partagés ne marcheront plus."
                        onShow={(visible) => setVisible({ id: p.id, visible })}
                        onEdit={() => open(p.id)}
                        remove={() => remove({ id: p.id })}
                      />
                    </li>
                  ))}
                </List>
              )}
            </>
          )
        }}
      </Loaded>
    </Section>
  )
}

function PostForm({ post, onClose }: { post?: Post; onClose: () => void }) {
  const save = useMutation(api.posts.save)
  const send = useSendFile()
  const [photo, setPhoto] = useState<File | null>()
  const kit = useForm({
    check: (v) => [v.title.trim().length < 3 && "BAD_TITLE", v.summary.trim().length < 3 && "BAD_SUMMARY", v.body.trim().length < 3 && "BAD_BODY", !v.date && "BAD_DATE"],
    send: async (v) => {
      await save({ id: post?.id, title: v.title, summary: v.summary, body: v.body, date: v.date, photo: await send(photo) })
      toast.success("C'est enregistré.")
      onClose()
    },
  })
  const { errors } = kit
  return (
    <FormBox title={post ? "Modifier l'actualité" : "Écrire une actualité"} kit={kit} submit="Enregistrer" sending={!!photo} onClose={onClose}>
      <TextField name="title" label="Titre" autoComplete="off" maxLength={120} defaultValue={post?.title} error={errors.title} />
      <AreaField name="summary" label="Résumé" hint="Une ou deux phrases, montrées dans la liste des actualités." maxLength={240} className="[&_textarea]:min-h-20" defaultValue={post?.summary} error={errors.summary} />
      <AreaField name="body" label="Texte" hint="Laissez une ligne vide pour commencer un nouveau paragraphe." maxLength={12_000} className="[&_textarea]:min-h-64" defaultValue={post?.body} error={errors.body} />
      <TextField name="date" type="date" label="Date" className="sm:max-w-60" defaultValue={post?.date ?? dayOf(Date.now())} error={errors.date} />
      <PhotoField current={post?.photo} shape="aspect-3/2 w-36 rounded-lg" error={errors.photo} file={photo} onPick={setPhoto} />
    </FormBox>
  )
}
