import { Link, createFileRoute } from "@tanstack/react-router"
import { Page, PageHead } from "@/components/site/page"
import { ORG, title } from "@/content/site"

export const Route = createFileRoute("/confidentialite")({
  head: () => ({ meta: [{ title: title("Vos données") }, { name: "description", content: "Ce que ce site garde sur vous, pourquoi, et comment le faire effacer." }] }),
  component: Privacy,
})

const PARTS = [
  ["Ce que nous gardons", "Ce que vous écrivez vous-même : votre nom, votre e-mail, votre téléphone et votre message quand vous remplissez un formulaire ; votre nom et votre e-mail quand vous créez un compte. Le mot de passe est chiffré : personne ne peut le lire. Quand vous envoyez un formulaire, le site garde aussi votre adresse internet (IP), pour arrêter les envois en trop grand nombre. Quand vous vous connectez, il garde votre adresse internet et le type de votre appareil, pour protéger les comptes."],
  ["Pourquoi", "Pour vous répondre et faire marcher votre compte. Rien d'autre."],
  ["Qui peut les voir", "L'équipe. Nous ne vendons rien et ne donnons rien à des annonceurs. Le site et ses données sont hébergés par Cloudflare et Convex. Si vous vous connectez avec Google, Google nous donne votre nom, votre e-mail et votre photo."],
  ["Les cookies", "Un seul type : celui qui garde votre compte ouvert. Pas de publicité, pas de suivi."],
] as const

function Privacy() {
  return (
    <Page>
      <PageHead title="Vos données" intro="Ce que ce site garde sur vous, et pourquoi." />
      <div className="wrap region grid gap-10">
        {PARTS.map(([name, text]) => (
          <section key={name} className="max-w-[44rem]">
            <h2 className="cut cut-3 text-brand">{name}</h2>
            <p className="mt-3 text-lg">{text}</p>
          </section>
        ))}
        <section className="max-w-[44rem]">
          <h2 className="cut cut-3 text-brand">Les corriger ou les effacer</h2>
          <p className="mt-3 text-lg">
            <Link to="/contact" className="font-bold text-brand underline underline-offset-4">
              Écrivez-nous
            </Link>
            {ORG.email && ` ou envoyez un e-mail à ${ORG.email}`} : l'équipe corrige ou efface vos informations.
          </p>
        </section>
      </div>
    </Page>
  )
}
