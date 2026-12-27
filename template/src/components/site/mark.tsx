import { ORG } from "@/content/site"
import { cn } from "@/lib/utils"

/** The name of the project, until its real logo takes this place. */
export function Mark({ className }: { className?: string }) {
  return <span className={cn("cut", className)}>{ORG.name}</span>
}
