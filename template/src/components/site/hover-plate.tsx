import type { useFluidHover } from "@/hooks/use-fluid-hover"
import { cn } from "@/lib/utils"

/**
 * The one highlight of a list, gliding from item to item under the pointer.
 * Fluid Functionalism's own highlight runs on Motion, 55 KB that the public
 * pages would load for this alone: here it is a CSS transition on the same hook.
 */
export function HoverPlate({ hover, className }: { hover: Pick<ReturnType<typeof useFluidHover>, "activeIndex" | "itemRects" | "isMeasured">; className?: string }) {
  const rect = hover.isMeasured && hover.activeIndex !== null ? hover.itemRects[hover.activeIndex] : undefined
  // Gone when nothing is under the pointer, so that it comes back in place instead of crossing the list.
  if (!rect) return null
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute top-0 left-0 animate-in duration-150 ease-out fade-in-0 [transition:transform_150ms,width_150ms,height_150ms] motion-reduce:[transition:none]", className)}
      style={{ transform: `translate(${rect.left}px, ${rect.top}px)`, width: rect.width, height: rect.height }}
    />
  )
}
