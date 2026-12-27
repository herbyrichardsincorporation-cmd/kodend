import { useEffect, useId, useRef, useState } from "react"
import { useHydrated } from "@tanstack/react-router"
import { CircleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { FieldDescription, FieldError, FieldLabel, Field as UiField } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { codeText, errorCode, errorText } from "@/lib/errors"
import { cn } from "@/lib/utils"

type Shared = { label: string; hint?: string; error?: string; optional?: boolean; className?: string }

/** A label, its control, and a hint or an error under it. */
function Frame({ id, label, hint, error, optional, className, children }: Shared & { id: string; children: React.ReactNode }) {
  return (
    <UiField data-invalid={!!error || undefined} className={cn("min-w-0", className)}>
      <FieldLabel htmlFor={id}>
        <span>
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (facultatif)</span>}
        </span>
      </FieldLabel>
      {children}
      {error ? <FieldError id={`${id}-note`}>{error}</FieldError> : hint && <FieldDescription id={`${id}-note`}>{hint}</FieldDescription>}
    </UiField>
  )
}

const wire = (id: string, { hint, error, optional }: Shared) => ({
  id,
  "aria-invalid": !!error || undefined,
  "aria-describedby": hint || error ? `${id}-note` : undefined,
  "aria-required": !optional || undefined,
})

export function TextField({ label, hint, error, optional, className, ...props }: Shared & Omit<React.ComponentProps<"input">, "className">) {
  const id = useId()
  const shared = { label, hint, error, optional, className }
  return (
    <Frame id={id} {...shared}>
      <Input {...wire(id, shared)} {...props} />
    </Frame>
  )
}

export function AreaField({ label, hint, error, optional, className, ...props }: Shared & Omit<React.ComponentProps<"textarea">, "className">) {
  const id = useId()
  const shared = { label, hint, error, optional, className }
  return (
    <Frame id={id} {...shared}>
      <Textarea {...wire(id, shared)} {...props} />
    </Frame>
  )
}

/** A choice is its own words, or a value and its words. Without `empty` there is always one chosen. */
type Choice = string | readonly [value: string, words: string]

export function SelectField({ label, hint, error, optional, className, choices, empty = "Choisir", ...props }: Shared & Omit<React.ComponentProps<"select">, "className" | "size"> & { choices: ReadonlyArray<Choice>; empty?: string | null }) {
  const id = useId()
  const shared = { label, hint, error, optional, className }
  return (
    <Frame id={id} {...shared}>
      <NativeSelect {...wire(id, shared)} defaultValue="" {...props}>
        {empty !== null && <NativeSelectOption value="">{empty}</NativeSelectOption>}
        {choices.map((c) => {
          const [value, words] = typeof c === "string" ? [c, c] : c
          return (
            <NativeSelectOption key={value} value={value}>
              {words}
            </NativeSelectOption>
          )
        })}
      </NativeSelect>
    </Frame>
  )
}

export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertDescription className="text-destructive">{children}</AlertDescription>
    </Alert>
  )
}

/**
 * The button of a form: the same width while it works. It waits for the page to
 * be awake: before that the browser would send the form itself, and lose it.
 */
export function Submit({ busy, children, className, ...props }: React.ComponentProps<typeof Button> & { busy: boolean }) {
  const awake = useHydrated()
  const [long, setLong] = useState(false)
  useEffect(() => {
    if (!busy) return setLong(false)
    const timer = setTimeout(() => setLong(true), 5000)
    return () => clearTimeout(timer)
  }, [busy])
  return (
    <>
      <Button type="submit" disabled={!awake} aria-disabled={busy || undefined} className={cn("relative max-sm:w-full", !awake && "disabled:opacity-100", className)} {...props}>
        <span className={cn("inline-flex items-center gap-2", busy && "invisible")}>{children}</span>
        {busy && (
          <span className="absolute inset-0 grid place-items-center">
            <Spinner className="size-5" />
          </span>
        )}
      </Button>
      <p role="status" className="empty:hidden">
        {long && "C'est long\u00a0: le réseau est peut-être coupé. Gardez cette page ouverte."}
      </p>
    </>
  )
}

/** Which field each server answer is about. */
const FIELD: Record<string, string> = {
  BAD_NAME: "name",
  BAD_EMAIL: "email",
  BAD_PHONE: "phone",
  BAD_CONTACT: "contact",
  BAD_COMMUNE: "commune",
  BAD_TOPIC: "topic",
  BAD_ORG: "organisation",
  BAD_AVAILABILITY: "availability",
  BAD_MESSAGE: "message",
  BAD_ROLE: "role",
  BAD_BIO: "bio",
  BAD_TITLE: "title",
  BAD_SUMMARY: "summary",
  BAD_BODY: "body",
  BAD_NOTE: "note",
  BAD_PLACE: "place",
  BAD_DATE: "date",
  BAD_TIME: "time",
  BAD_KIND: "kind",
  NO_NETWORK: "network",
  NO_LINK: "link",
  BAD_LINK: "link",
  BAD_CLIENT_ID: "clientId",
  BAD_CLIENT_SECRET: "clientSecret",
  BAD_AMOUNT: "amount",
  BAD_GOAL: "goal",
  BAD_WAY: "way",
  BAD_REFERENCE: "reference",
  CAMPAIGN_OVER: "campaign",
  NO_WAY_KIND: "kind",
  BAD_HOLDER: "holder",
  BAD_NUMBER: "number",
  BAD_URL: "number",
  BAD_SERVICE: "note",
  BAD_PHOTO: "photo",
  BAD_PDF: "file",
  TOO_HEAVY: "photo",
  NO_FILE: "file",
  PASSWORD_TOO_SHORT: "password",
  PASSWORD_TOO_LONG: "password",
  INVALID_PASSWORD: "current",
}

type Values = Record<string, string>

/**
 * Sends a form once, and puts each problem under its own field. `check` gives
 * the codes known before sending (same codes as the server). The first field
 * with a problem takes the focus.
 */
export function useForm({ check, send }: { check?: (v: Values) => Array<string | false | undefined>; send: (v: Values, form: HTMLFormElement) => Promise<unknown> }) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [failure, setFailure] = useState<string>()
  const [busy, setBusy] = useState(false)
  const running = useRef(false)

  const show = (form: HTMLFormElement, found: Record<string, string>) => {
    setErrors(found)
    const first = Array.from(form.elements).find((el) => "name" in el && found[(el as HTMLInputElement).name])
    if (first instanceof HTMLElement) first.focus()
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (running.current) return
    const form = e.currentTarget
    const values: Values = {}
    for (const [k, val] of new FormData(form)) if (typeof val === "string") values[k] = val
    const codes = (check?.(values) ?? []).filter((c): c is string => !!c)
    setFailure(undefined)
    if (codes.length) return show(form, Object.fromEntries(codes.map((c) => [FIELD[c] ?? c, codeText(c)])))
    setErrors({})
    running.current = true
    setBusy(true)
    try {
      await send(values, form)
    } catch (error) {
      const field = FIELD[errorCode(error)]
      if (field && form.elements.namedItem(field)) show(form, { [field]: errorText(error) })
      else setFailure(errorText(error))
    }
    running.current = false
    setBusy(false)
  }

  // A field that is being corrected is no longer red.
  function onInput(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name
    if (name && errors[name]) setErrors(({ [name]: _, ...rest }) => rest)
  }

  return { errors, failure, busy, form: { onSubmit, onInput, noValidate: true, method: "post" as const } }
}

export const validEmail = (s = "") => s.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())
export const validPhone = (s = "") => s.replace(/\D/g, "").length >= 8
