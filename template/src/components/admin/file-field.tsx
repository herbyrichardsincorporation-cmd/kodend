import { useEffect, useId, useRef, useState } from "react"
import { useMutation } from "convex/react"
import { ImageIcon } from "lucide-react"
import { api } from "../../../convex/_generated/api"
import type { Id } from "../../../convex/_generated/dataModel"
import { Button, buttonVariants } from "@/components/ui/button"
import { FieldDescription, FieldError, FieldLabel, Field as UiField } from "@/components/ui/field"
import { codeText } from "@/lib/errors"
import { uploadFile } from "@/lib/upload"
import { cn } from "@/lib/utils"

const MB = 1024 * 1024

type Props = {
  name: string
  label: string
  optional?: boolean
  hint?: string
  error?: string
  accept: string
  button: string
  /** The code of what is wrong with a file, if anything. */
  check: (file: File) => Promise<string | undefined> | string | undefined
  onPick: (file: File) => void
  children?: React.ReactNode
}

/** Chooses a file, and refuses at once one that cannot be used. */
export function FileField({ name, label, optional, hint, error, accept, button, check, onPick, children }: Props) {
  const id = useId()
  // What is wrong with the last file chosen, "" when it is fine. It wins over an older answer of the server.
  const [problem, setProblem] = useState<string>()
  useEffect(() => setProblem(undefined), [error])
  const wrong = problem ?? error
  return (
    <UiField data-invalid={!!wrong || undefined}>
      <FieldLabel htmlFor={id}>
        <span>
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (facultatif)</span>}
        </span>
      </FieldLabel>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        {children}
        <label className={cn(buttonVariants({ variant: "outline" }), "relative has-focus-visible:outline-3 has-focus-visible:outline-solid has-focus-visible:outline-offset-3 has-focus-visible:outline-ring")}>
          {button}
          <input
            id={id}
            name={name}
            type="file"
            accept={accept}
            aria-invalid={!!wrong || undefined}
            aria-describedby={wrong || hint ? `${id}-note` : undefined}
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              // Emptied, so that choosing the same file again is seen too.
              e.target.value = ""
              if (!file) return
              const code = await check(file)
              setProblem(code ? codeText(code) : "")
              if (!code) onPick(file)
            }}
          />
        </label>
      </div>
      {wrong ? <FieldError id={`${id}-note`}>{wrong}</FieldError> : hint && <FieldDescription id={`${id}-note`}>{hint}</FieldDescription>}
    </UiField>
  )
}

const checkPhoto = (f: File) => (!/^image\/(jpeg|png|webp|avif)$/.test(f.type) ? "BAD_PHOTO" : f.size > 25 * MB ? "TOO_HEAVY" : undefined)

/** The photo as the site will crop it, and the buttons to choose it or take it away. `shape` is the crop; `file` is null once taken away. */
export function PhotoField({ current, shape, hint, error, file, onPick }: { current?: string | null; shape: string; hint?: string; error?: string; file?: File | null; onPick: (file: File | null | undefined) => void }) {
  const [preview, setPreview] = useState<string>()
  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const src = file === null ? null : file ? preview : current
  return (
    <FileField
      name="photo"
      label="Photo"
      optional
      hint={hint}
      error={error}
      accept="image/jpeg,image/png,image/webp,image/avif"
      button={src ? "Changer la photo" : "Choisir une photo"}
      check={checkPhoto}
      onPick={onPick}
    >
      <Thumb src={src} className={cn("w-28", shape)} />
      {src && (
        <Button variant="ghost" className="order-last text-destructive" onClick={() => onPick(current ? null : undefined)}>
          Enlever la photo
        </Button>
      )}
    </FileField>
  )
}

/** A photo in its crop, or the empty place for one. */
export function Thumb({ src, className }: { src?: string | null; className?: string }) {
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden bg-mist text-brand", className)}>
      {src ? <img src={src} alt="" className="size-full object-cover" /> : <ImageIcon aria-hidden className="size-6" />}
    </span>
  )
}

export async function checkPdf(f: File) {
  if (f.size > 20 * MB) return "TOO_HEAVY"
  // Read from the file itself: Android often gives a PDF without its type.
  return (await f.slice(0, 1024).text()).includes("%PDF-") ? undefined : "BAD_PDF"
}

/** "1,2 Mo" */
export const weight = (bytes: number) => (bytes < MB ? `${Math.max(1, Math.round(bytes / 1024))} Ko` : `${(bytes / MB).toFixed(1).replace(".", ",")} Mo`)

/** Sends the chosen file and gives its id. When saving fails after that, trying again does not send it twice. */
export function useSendFile() {
  const getUrl = useMutation(api.site.uploadUrl)
  const sent = useRef<{ file: File; id: Id<"_storage"> }>(null)
  return async <T extends File | null | undefined>(file: T) => {
    if (!file) return file as Exclude<T, File>
    if (sent.current?.file !== file) sent.current = { file, id: await uploadFile(() => getUrl({}), file) }
    return sent.current.id
  }
}
