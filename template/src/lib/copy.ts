import { toast } from "sonner"

/** Copies a text, and says so. */
export async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(done)
  } catch {
    toast.error("La copie n'a pas marché. Sélectionnez le texte et copiez-le à la main.")
  }
}
