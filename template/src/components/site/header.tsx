import { useRef, useState } from "react"
import { Link, useRouteContext } from "@tanstack/react-router"
import { MenuIcon, UserRoundIcon } from "lucide-react"
import { HoverPlate } from "@/components/site/hover-plate"
import { Mark } from "@/components/site/mark"
import { Socials } from "@/components/site/socials"
import { ButtonLink } from "@/components/site/button-link"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useFluidHover, useRegisterFluidHoverItem } from "@/hooks/use-fluid-hover"
import { ORG } from "@/content/site"
import { useInfo } from "@/lib/info"

/** The pages of the menu. One without anything to show stays out of it. */
export function usePages() {
  const { has } = useInfo()
  return [
    { to: "/actualites", label: "Actualités", on: has.posts },
    { to: "/contact", label: "Contact", on: true },
  ].flatMap(({ on, ...page }) => (on ? [page] : []))
}

export function Header() {
  const pages = usePages()
  const { isAuthenticated } = useRouteContext({ from: "__root__" })
  const account = isAuthenticated ? "Mon compte" : "Se connecter"
  return (
    <header className="sticky top-0 z-40 bg-background shadow-[0_1px_0_var(--border)]">
      <a href="#contenu" className="absolute top-2 left-2 z-50 -translate-y-24 rounded-lg bg-spark px-4 py-3 font-bold text-ink focus:translate-y-0">
        Aller au contenu
      </a>
      <div className="wrap flex h-16 items-center gap-2 lg:h-20">
        <Link to="/" aria-label={`${ORG.name}, accueil`} className="mr-auto inline-flex min-h-12 items-center rounded-md text-[1.05rem] text-brand lg:text-lg">
          <Mark />
        </Link>
        <DesktopNav pages={pages} />
        <ButtonLink variant="ghost" size="icon" className="max-md:hidden" to={isAuthenticated ? "/compte" : "/connexion"} aria-label={account} title={account}>
          <UserRoundIcon />
        </ButtonLink>
        <PhoneMenu pages={pages} account={account} signedIn={isAuthenticated} />
      </div>
    </header>
  )
}

type Pages = ReturnType<typeof usePages>

/** On a phone the pages are in the drawer. One highlight for the whole menu: it glides from word to word under the pointer. */
function DesktopNav({ pages }: { pages: Pages }) {
  const box = useRef<HTMLUListElement>(null)
  const hover = useFluidHover(box, { axis: "x" })
  return (
    <nav aria-label="Menu principal" className="max-md:hidden">
      <ul ref={box} {...hover.handlers} className="relative flex">
        <HoverPlate hover={hover} className="rounded-lg bg-hover" />
        {pages.map((p, i) => (
          <NavItem key={p.to} index={i} register={hover.registerItem} {...p} />
        ))}
      </ul>
    </nav>
  )
}

function NavItem({ index, register, to, label }: Pages[number] & { index: number; register: ReturnType<typeof useFluidHover>["registerItem"] }) {
  const ref = useRef<HTMLLIElement>(null)
  useRegisterFluidHoverItem(register, index, ref)
  return (
    <li ref={ref} className="relative">
      <Link
        to={to}
        className="relative flex h-12 items-center rounded-lg px-3.5 font-bold text-ink"
        activeProps={{ className: "text-signal! after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.75 after:rounded-full after:bg-signal" }}
      >
        {label}
      </Link>
    </li>
  )
}

function PhoneMenu({ pages, account, signedIn }: { pages: Pages; account: string; signedIn: boolean }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="-mr-3 md:hidden" aria-label="Ouvrir le menu" />}>
        <MenuIcon className="size-7!" />
      </SheetTrigger>
      <SheetContent className="w-[min(24rem,88vw)]! gap-0 overflow-y-auto overscroll-contain border-0! bg-brand text-base text-white" showCloseButton={false}>
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <SheetTitle className="text-white">Menu</SheetTitle>
          <SheetClose render={<Button variant="sheet" size="sm" />}>Fermer</SheetClose>
        </div>
        <nav aria-label="Menu" className="px-5 pt-2">
          <ul>
            {[{ to: "/", label: "Accueil" }, ...pages].map((p) => (
              <li key={p.to}>
                <Link to={p.to} onClick={close} activeOptions={{ exact: p.to === "/" }} className="cut cut-3 flex min-h-13 items-center text-white" activeProps={{ className: "text-spark!" }}>
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 grid gap-3 px-5">
          <ButtonLink variant="sheet" to={signedIn ? "/compte" : "/connexion"} onClick={close}>
            <UserRoundIcon /> {account}
          </ButtonLink>
        </div>
        <Socials className="mx-5 mt-8" />
        {/* The end of a long menu stays clear of the edge of the screen. */}
        <div aria-hidden className="h-8 shrink-0" />
      </SheetContent>
    </Sheet>
  )
}
