import { useEffect, useId, useRef, useState } from "react"
import { useBlocker } from "@tanstack/react-router"
import { Ask } from "./parts"
import { FormError, Submit } from "@/components/forms/fields"
import type { useForm } from "@/components/forms/fields"
import { Button } from "@/components/ui/button"

type Props = {
  title: string
  kit: ReturnType<typeof useForm>
  submit: string
  /** Shown while a file is on its way: on a slow line it can take minutes. */
  sending?: boolean
  onClose: () => void
  children: React.ReactNode
}

/** A form that opens in place of its list. Leaving it with words typed in asks first. */
export function FormBox({ title, kit, submit, sending, onClose, children }: Props) {
  const id = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const typed = useRef(false)
  const [leaving, setLeaving] = useState(false)
  const block = useBlocker({ shouldBlockFn: () => typed.current, enableBeforeUnload: () => typed.current, withResolver: true })

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <form
      {...kit.form}
      onInput={(e) => {
        typed.current = true
        kit.form.onInput(e)
      }}
      aria-labelledby={id}
      autoComplete="off"
      className="mt-6 max-w-xl border-t pt-6 duration-200 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
    >
      <h2 ref={heading} id={id} tabIndex={-1} className="cut cut-3 text-brand outline-none">
        {title}
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-6">
        {children}
        <FormError>{kit.failure}</FormError>
        <div className="flex flex-wrap gap-x-3 gap-y-2">
          <Submit busy={kit.busy}>{submit}</Submit>
          <Button variant="ghost" className="max-sm:w-full" onClick={() => (typed.current ? setLeaving(true) : onClose())}>
            Annuler
          </Button>
        </div>
        <p role="status" className="empty:hidden">
          {kit.busy && sending && "Le fichier part. Gardez cette page ouverte."}
        </p>
      </div>
      <Ask
        open={leaving || block.status === "blocked"}
        onOpenChange={(open) => {
          if (open) return
          setLeaving(false)
          block.reset?.()
        }}
        title={"Quitter sans enregistrer\u00a0?"}
        note="Ce que vous avez écrit sera perdu."
        keep="Continuer à écrire"
        action="Quitter sans enregistrer"
        onConfirm={() => (block.status === "blocked" ? block.proceed() : onClose())}
      />
    </form>
  )
}
