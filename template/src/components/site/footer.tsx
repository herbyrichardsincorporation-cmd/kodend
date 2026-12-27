import { Link } from "@tanstack/react-router"
import { Mark } from "@/components/site/mark"
import { ORG } from "@/content/site"

const link = "inline-flex min-h-11 items-center text-white/85 underline-offset-4 hover:text-white hover:underline"

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="wrap grid gap-8 py-12 sm:grid-cols-[1fr_auto]">
        <div>
          <Mark className="text-xl" />
          <p className="mt-3 max-w-sm text-white/85">{ORG.description}</p>
        </div>
        <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-10">
          <Link to="/" className={link}>Accueil</Link>
          <Link to="/contact" className={link}>Nous écrire</Link>
          <Link to="/actualites" className={link}>Actualités</Link>
          <Link to="/compte" className={link}>Mon compte</Link>
          <Link to="/confidentialite" className={link}>Vos données</Link>
        </nav>
      </div>
      <p className="wrap border-t border-white/20 py-5 text-[0.95rem] text-white/85">© {new Date().getFullYear()} {ORG.name}</p>
    </footer>
  )
}
