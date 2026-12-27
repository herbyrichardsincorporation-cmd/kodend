import { createFileRoute } from "@tanstack/react-router"
import { RequestForm } from "@/components/forms/request-form"
import { Page, PageHead } from "@/components/site/page"
import { ORG, title } from "@/content/site"

export const Route = createFileRoute("/contact")({
  // The sign-in page brings here someone who lost their password.
  validateSearch: (s: Record<string, unknown>): { sujet?: "mot-de-passe" } => ({ sujet: s.sujet === "mot-de-passe" ? s.sujet : undefined }),
  head: () => ({ meta: [{ title: title("Contact") }, { name: "description", content: `Écrire à ${ORG.name}.` }] }),
  component: Contact,
})

function Contact() {
  const { sujet } = Route.useSearch()
  return (
    <Page>
      <PageHead title="Écrivez-nous" intro="Une question, une idée, un projet : nous vous lisons." />
      <div className="wrap region">
        <RequestForm topic={sujet && "Mot de passe oublié"} />
      </div>
    </Page>
  )
}
