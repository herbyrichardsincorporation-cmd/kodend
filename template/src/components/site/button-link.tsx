import { createLink } from "@tanstack/react-router"
import type { VariantProps } from "class-variance-authority"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = React.ComponentProps<"a"> & VariantProps<typeof buttonVariants>

/** A link to another address, with the look of a button. */
export function ButtonAnchor({ variant, size, className, ...props }: Props) {
  return <a {...props} className={cn(buttonVariants({ variant, size }), className)} />
}

/** The same for a page of the site. It stays a link: screen readers list it with the others. */
export const ButtonLink = createLink(ButtonAnchor)
