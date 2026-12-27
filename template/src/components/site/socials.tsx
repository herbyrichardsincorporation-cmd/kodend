import { NETWORK_ICONS, NetworkIcon } from "./network-icon"
import { NETWORKS } from "../../../convex/lib/settings"
import { useInfo } from "@/lib/info"
import { cn } from "@/lib/utils"

/** The networks the team has added in the admin, in the phone menu only. Nothing at all while there is none. */
export function Socials({ className }: { className?: string }) {
  const { socials } = useInfo()
  const shown = NETWORKS.filter((n) => socials[n])
  if (!shown.length) return null
  return (
    <ul aria-label="Nos pages sur les réseaux" className={cn("grid grid-cols-6", className)}>
      {shown.map((n) => (
        <li key={n}>
          <a
            href={socials[n]}
            target="_blank"
            rel="noreferrer"
            aria-label={`${NETWORK_ICONS[n].name}, nouvelle fenêtre`}
            className="grid h-12 place-items-center rounded-lg text-white transition-colors duration-150 hover:text-spark active:text-spark"
          >
            <NetworkIcon network={n} className="size-7" />
          </a>
        </li>
      ))}
    </ul>
  )
}
