import { useEffect, useRef, useState } from "react"
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"
import { NEW, opener } from "./address"
import { FormError } from "@/components/forms/fields"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { errorText } from "@/lib/errors"
import { cn } from "@/lib/utils"

const TITLE = "titre-admin"

/** Where the focus goes when what held it has left the page. */
export const toTitle = () => document.getElementById(TITLE)?.focus({ preventScroll: true })

/** One part of the admin: its name, a line about it, and what it holds. */
export function Section({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={TITLE} className="max-w-3xl">
      <h1 id={TITLE} tabIndex={-1} className="cut cut-2 text-brand outline-none">
        {title}
      </h1>
      {intro && <p className="mt-3 max-w-xl text-muted-foreground">{intro}</p>}
      {children}
    </section>
  )
}

/** `fiche` is the form it opens, in a part that has several. */
export function AddButton({ fiche = NEW, children, ...props }: { fiche?: string; onClick: () => void; variant?: "outline"; children: React.ReactNode }) {
  return (
    <Button id={opener(fiche)} className="mt-6 h-auto min-h-12 whitespace-normal max-sm:w-full" {...props}>
      <PlusIcon /> {children}
    </Button>
  )
}

export const List = ({ children }: { children: React.ReactNode }) => <ul className="mt-6 divide-y border-y">{children}</ul>

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="mt-6 border-y py-8 text-lg">{children}</p>

export const Tag = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-block rounded-md bg-mist px-2 py-0.5 text-[0.95rem] font-bold whitespace-nowrap text-ink">{children}</span>
)

/** Shows what a query brought, or why there is nothing yet. */
export function Loaded<T>({ query, children }: { query: { data: T | undefined; error: unknown }; children: (data: T) => React.ReactNode }) {
  if (query.data !== undefined) return children(query.data)
  if (query.error)
    return (
      <div className="mt-6">
        <FormError>La liste ne s'ouvre pas. Vérifiez votre connexion, puis rechargez la page.</FormError>
      </div>
    )
  return <Wait />
}

export const Wait = () => (
  <p className="flex items-center gap-3 py-8 text-muted-foreground">
    <Spinner className="size-5" /> Un instant…
  </p>
)

/** Makes a change that has no form: says when it is done, or why it is not. */
export async function act(work: Promise<unknown>, done?: string) {
  try {
    await work
    if (done) toast.success(done)
  } catch (error) {
    toast.error(errorText(error))
  }
}

type Question = { title: string; note?: string; action: string; keep?: string; onConfirm: () => void }

/** The question asked before something that cannot be undone. The button says what will happen. */
export function Ask({ open, onOpenChange, title, note, action, keep = "Annuler", onConfirm }: Question & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const since = useRef(0)
  useEffect(() => {
    if (open) since.current = Date.now()
  }, [open])
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl leading-snug font-bold wrap-anywhere">{title}</AlertDialogTitle>
          {note && <AlertDialogDescription>{note}</AlertDialogDescription>}
        </AlertDialogHeader>
        <AlertDialogFooter
          className="m-0 border-0 bg-transparent p-0"
          // The second tap of a double tap falls here, sometimes right on the answer: it is not one.
          onClickCapture={(e) => {
            if (Date.now() - since.current > 400) return
            e.preventDefault()
            e.stopPropagation()
          }}
        >
          <AlertDialogCancel>{keep}</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              // First: closing also answers "stay" to a page change that is waiting.
              onConfirm()
              onOpenChange(false)
            }}
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** A button that asks before acting. */
export function AskButton({ title, note, action, onConfirm, ...props }: Question & Omit<React.ComponentProps<typeof Button>, "title" | "onClick">) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button {...props} onClick={() => setOpen(true)} />
      <Ask open={open} onOpenChange={setOpen} title={title} note={note} action={action} onConfirm={onConfirm} />
    </>
  )
}

/** Deletes a row. The row and its button are then gone, so the focus goes to the title. */
export function DeleteButton({ title, note, remove }: { title: string; note?: string; remove: () => Promise<unknown> }) {
  return (
    <AskButton
      variant="ghost"
      className="text-destructive"
      title={title}
      note={note}
      action="Supprimer"
      onConfirm={() => void act(remove().then(toTitle), "C'est supprimé.")}
    >
      <Trash2Icon /> Supprimer
    </AskButton>
  )
}

/** A switch big enough for a thumb. */
export function BigSwitch({ label, className, ...props }: Omit<React.ComponentProps<typeof Switch>, "className"> & { label: string; className?: string }) {
  return (
    <label className={cn("flex min-h-11 w-fit cursor-pointer items-center gap-3 font-bold", className)}>
      <Switch className="data-[size=default]:h-7 data-[size=default]:w-12 data-checked:bg-brand *:data-[slot=switch-thumb]:size-6!" {...props} />
      {label}
    </label>
  )
}

type Row = { id: string; visible: boolean }

/** What can be done with any row: show it or hide it, change it, delete it. */
export function RowTools({ row, name, ask, note, onShow, onEdit, remove }: { row: Row; name: string; ask: string; note?: string; onShow: (visible: boolean) => Promise<unknown>; onEdit: () => void; remove: () => Promise<unknown> }) {
  // The switch moves under the finger, before the answer comes back.
  const [wanted, setWanted] = useState<boolean>()
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
      <BigSwitch
        label="Visible sur le site"
        aria-label={`Visible sur le site : ${name}`}
        checked={wanted ?? row.visible}
        onCheckedChange={(on) => {
          setWanted(on)
          void act(onShow(on)).then(() => setWanted(undefined))
        }}
      />
      <div className="-ml-4 flex flex-wrap">
        <Button id={opener(row.id)} variant="ghost" onClick={onEdit} className="px-4 text-brand">
          <PencilIcon /> Modifier
        </Button>
        <DeleteButton title={ask} note={note} remove={remove} />
      </div>
    </div>
  )
}
