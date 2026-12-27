import { Mark } from "@/components/site/mark"
import { ButtonLink } from "@/components/site/button-link"
import { Button } from "@/components/ui/button"

function Message({ title, body, retry }: { title: string; body: string; retry?: boolean }) {
  return (
    <main className="grid min-h-dvh content-center justify-items-start bg-brand px-[8vw] py-16 text-white">
      <Mark className="text-lg" />
      <h1 className="cut cut-2 mt-10 max-w-[16ch]">{title}</h1>
      <p className="mt-4 max-w-md text-xl">{body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {retry && (
          <Button variant="spark" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        )}
        <ButtonLink variant={retry ? "sheet" : "spark"} to="/">
          Aller à l'accueil
        </ButtonLink>
      </div>
    </main>
  )
}

export const NotFoundPage = () => <Message title="Cette page n'existe pas" body="L'adresse a peut-être changé. Repartez de l'accueil." />
export const ErrorPage = () => <Message retry title="La page ne s'ouvre pas" body="Vérifiez votre connexion, puis réessayez." />
