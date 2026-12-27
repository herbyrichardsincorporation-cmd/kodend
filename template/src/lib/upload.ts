import type { Id } from "../../convex/_generated/dataModel"

/** The longest side a photo needs on any screen of the site. */
const LONGEST = 1200

/**
 * A phone's photo weighs several megabytes, and every visitor would download
 * it: it is made smaller before it leaves. Anything the browser cannot redraw
 * goes as it is.
 */
async function lighter(file: File): Promise<Blob> {
  try {
    const photo = await createImageBitmap(file)
    const scale = Math.min(1, LONGEST / Math.max(photo.width, photo.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(photo.width * scale)
    canvas.height = Math.round(photo.height * scale)
    canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height)
    const drawn = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.74))
    // Safari gives a PNG when asked for WebP: right for a cut-out, too heavy for a photo.
    let small = await drawn("image/webp")
    if (small?.type !== "image/webp" && file.type === "image/jpeg") small = await drawn("image/jpeg")
    return small && small.size < file.size ? small : file
  } catch {
    return file
  }
}

/** Sends one picture to Convex storage through a one-time upload URL. */
export async function uploadFile(getUrl: () => Promise<string>, file: File): Promise<Id<"_storage">> {
  const body = await lighter(file)
  const url = await getUrl()
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": body.type }, body })
  if (!res.ok) throw new Error("UPLOAD_FAILED")
  const saved: { storageId: Id<"_storage"> } = await res.json()
  return saved.storageId
}
