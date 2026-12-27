import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 border-transparent text-base font-bold whitespace-nowrap transition-[color,background-color,border-color,scale] duration-150 ease-out outline-none select-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-3 focus-visible:outline-current active:not-aria-[haspopup]:scale-[0.96] disabled:pointer-events-none disabled:opacity-55 aria-disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        // On white.
        default: "bg-primary text-primary-foreground hover:bg-[#b30f1a] focus-visible:outline-ring",
        brand: "bg-brand text-white hover:bg-[#00366d] focus-visible:outline-ring",
        outline: "border-brand bg-background text-brand hover:bg-mist focus-visible:outline-ring aria-expanded:bg-mist",
        secondary: "bg-mist text-ink hover:bg-[#d5e5f7] focus-visible:outline-ring",
        ghost: "text-ink hover:bg-hover aria-expanded:bg-hover focus-visible:outline-ring",
        destructive: "border-destructive/40 bg-background text-destructive hover:bg-destructive/8 focus-visible:outline-destructive",
        link: "h-auto! border-0 px-0! text-brand underline decoration-2 underline-offset-4 hover:decoration-4",
        // On a coloured sheet.
        spark: "bg-spark text-ink hover:bg-[#ffc94f] focus-visible:outline-white",
        sheet: "border-white/80 text-white hover:border-white hover:bg-white hover:text-ink",
      },
      size: {
        default: "h-12 gap-2 px-5",
        sm: "h-10 gap-1.5 px-3.5 text-[0.95rem] [&_svg:not([class*='size-'])]:size-4",
        lg: "h-14 gap-2.5 px-7 text-lg",
        icon: "size-12",
        "icon-sm": "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
