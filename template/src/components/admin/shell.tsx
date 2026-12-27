import { useEffect, useRef, useState } from "react"
import { Link, useRouter } from "@tanstack/react-router"
import { ChevronRightIcon, LogOutIcon } from "lucide-react"
import { toast } from "sonner"
import { TABS } from "./address"
import type { Tab } from "./address"
import { useRequests } from "./requests"
import { HoverPlate } from "@/components/site/hover-plate"
import { Mark } from "@/components/site/mark"
import { Button, buttonVariants } from "@/components/ui/button"
import { useFluidHover, useRegisterFluidHoverItem } from "@/hooks/use-fluid-hover"
import { authClient } from "@/lib/auth-client"
import { ORG } from "@/content/site"
import { UNKNOWN } from "@/lib/errors"
import { cn } from "@/lib/utils"

export function AdminHeader() {
  async function leave() {
    const { error } = await authClient.signOut().catch((e: unknown) => ({ error: e }))
    if (error) toast.error(UNKNOWN)
    else window.location.assign("/")
  }
  return (
    <header className="border-b bg-background">
      <a href="#contenu" className="absolute top-2 left-2 z-50 -translate-y-24 rounded-lg bg-spark px-4 py-3 font-bold text-ink focus:translate-y-0">
        Aller au contenu
      </a>
      <div className="wrap flex h-16 items-center gap-1 sm:gap-3">
        <Link to="/" aria-label={`${ORG.name}, accueil du site`} className="mr-auto flex min-h-11 items-center rounded-md text-base whitespace-nowrap text-brand">
          <Mark />
        </Link>
        <Link to="/" className={cn(buttonVariants({ variant: "ghost" }), "px-2 sm:px-4")}>
          Voir le site
        </Link>
        <Button variant="ghost" onClick={() => void leave()} aria-label="Se déconnecter" title="Se déconnecter" className="-mr-3 max-sm:size-12 max-sm:px-0">
          <LogOutIcon />
          <span className="max-sm:hidden">Se déconnecter</span>
        </Button>
      </div>
    </header>
  )
}

/** The parts of the admin: a strip that slides sideways on a phone, a column on a computer. */
export function AdminNav({ tab }: { tab: Tab }) {
  const requests = useRequests().data?.fresh.length ?? 0
  const strip = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLUListElement>(null)
  const hover = useFluidHover(box)
  const router = useRouter()
  const [more, setMore] = useState({ before: false, after: true })

  // Is there something hidden on either side?
  const look = () => {
    const el = strip.current
    if (el) setMore({ before: el.scrollLeft > 8, after: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 })
  }
  useEffect(() => {
    const centre = (behavior: ScrollBehavior) => {
      const el = strip.current
      const open = el?.querySelector<HTMLElement>("[aria-current=page]")
      if (!el || !open) return
      const place = open.getBoundingClientRect()
      el.scrollBy({ left: place.left - el.getBoundingClientRect().left - (el.clientWidth - place.width) / 2, behavior })
      look()
    }
    centre("auto")
    window.addEventListener("resize", look)
    // The router puts every scrolled box back where it was once the page has settled: the strip too.
    const stop = router.subscribe("onRendered", () => centre("instant"))
    return () => {
      window.removeEventListener("resize", look)
      stop()
    }
  }, [router, tab, requests])

  return (
    <nav aria-label="Administration" className="sticky top-0 z-30 border-b bg-background lg:top-6 lg:self-start lg:border-0">
      <div
        ref={strip}
        onScroll={look}
        data-before={more.before || undefined}
        data-after={more.after || undefined}
        className="overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth [--l:0px] [--r:0px] [scrollbar-width:none] max-lg:[mask-image:linear-gradient(to_right,transparent,#000_var(--l),#000_calc(100%-var(--r)),transparent_calc(100%-var(--r)/2))] data-after:[--r:4.5rem] data-before:[--l:2.5rem] lg:overflow-visible"
      >
        <ul ref={box} {...hover.handlers} className="relative flex w-max px-2 py-1 sm:px-6 lg:w-full lg:flex-col lg:gap-1 lg:p-0">
          <HoverPlate hover={hover} className="rounded-lg bg-hover" />
          {(Object.keys(TABS) as Array<Tab>).map((t, i) => (
            <NavItem key={t} index={i} register={hover.registerItem} tab={t} open={t === tab} waiting={t === "demandes" ? requests : 0} />
          ))}
        </ul>
      </div>
      {more.after && <ChevronRightIcon aria-hidden className="pointer-events-none absolute top-1/2 right-2 size-6 -translate-y-1/2 text-brand lg:hidden" />}
    </nav>
  )
}

function NavItem({ index, register, tab, open, waiting }: { index: number; register: ReturnType<typeof useFluidHover>["registerItem"]; tab: Tab; open: boolean; waiting: number }) {
  const ref = useRef<HTMLLIElement>(null)
  useRegisterFluidHoverItem(register, index, ref)
  return (
    <li ref={ref} className="relative">
      <Link
        to="/admin"
        search={{ onglet: tab }}
        preload={false}
        onClick={() => window.scrollTo(0, 0)}
        aria-current={open ? "page" : undefined}
        className="relative flex h-12 items-center gap-2 rounded-lg px-3.5 font-bold whitespace-nowrap text-ink focus-visible:-outline-offset-3 aria-[current=page]:bg-brand aria-[current=page]:text-white"
      >
        {TABS[tab]}
        {waiting > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-signal px-1.5 text-sm text-white tabular-nums lg:ml-auto">
            <span className="sr-only">, </span>
            {waiting}
            <span className="sr-only"> en attente</span>
          </span>
        )}
      </Link>
    </li>
  )
}
