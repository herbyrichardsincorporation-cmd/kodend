import { useEffect, useRef, useState } from "react"
import { AreaField, FormError, SelectField, Submit, TextField, useForm, validEmail, validPhone } from "./fields"
import { Button } from "@/components/ui/button"
import { sendRequest, settled } from "@/lib/send"

export const SUBJECTS = ["Une question", "Un projet", "Mot de passe oublié", "Autre chose"] as const

export function RequestForm({ topic }: { topic?: (typeof SUBJECTS)[number] }) {
  const [sent, setSent] = useState(false)
  const { errors, failure, busy, form } = useForm({
    check: (v) => [
      v.name.trim().length < 3 && "BAD_NAME",
      !validEmail(v.email) && "BAD_EMAIL",
      !!v.phone && !validPhone(v.phone) && "BAD_PHONE",
      !v.topic && "BAD_TOPIC",
      v.message.trim().length < 10 && "BAD_MESSAGE",
    ],
    send: async (v) => {
      await settled(sendRequest({ data: { name: v.name, email: v.email, phone: v.phone, topic: v.topic, message: v.message } }))
      setSent(true)
    },
  })
  if (sent) return <Sent fresh text="Merci ! Votre message est arrivé. L'équipe vous répondra." again={() => setSent(false)} />
  return (
    <form {...form} className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <TextField name="name" label="Nom et prénom" autoComplete="name" maxLength={80} error={errors.name} className="sm:col-span-2" />
      <TextField name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} label="E-mail" error={errors.email} />
      <TextField name="phone" type="tel" inputMode="tel" autoComplete="tel" label="Téléphone" optional error={errors.phone} />
      <SelectField name="topic" label="Sujet" choices={SUBJECTS} defaultValue={topic} error={errors.topic} className="sm:col-span-2" />
      <AreaField name="message" label="Votre message" rows={5} maxLength={3000} error={errors.message} className="sm:col-span-2" />
      <div className="grid gap-4 sm:col-span-2">
        <FormError>{failure}</FormError>
        <Submit busy={busy} className="sm:justify-self-start">
          Envoyer
        </Submit>
      </div>
    </form>
  )
}

/**
 * What the visitor reads once it is sent. The form was taller, so the page is
 * brought back to these words; not when the answer was there on arrival.
 */
export function Sent({ text, fresh, again }: { text: string; fresh?: boolean; again?: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!fresh) return
    box.current?.focus({ preventScroll: true })
    box.current?.scrollIntoView({ block: "center" })
  }, [fresh])
  return (
    <div ref={box} tabIndex={-1} role="status" className="self-start rounded-xl bg-mist p-6 outline-none sm:p-8">
      <p className="cut cut-3 text-brand">{text}</p>
      {again && (
        <Button variant="outline" className="mt-6" onClick={again}>
          Écrire autre chose
        </Button>
      )}
    </div>
  )
}
