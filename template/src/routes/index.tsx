import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { api } from "../../convex/_generated/api"
import { PostItem } from "@/components/posts/post-item"
import { ButtonLink } from "@/components/site/button-link"
import { Page, PageHead } from "@/components/site/page"
import { ORG } from "@/content/site"

const posts = () => convexQuery(api.posts.list, {})

export const Route = createFileRoute("/")({
  // Without the database the page still opens, simply without what comes from it.
  loader: ({ context }) => context.queryClient.ensureQueryData(posts()).then(() => null, () => null),
  component: Home,
})

/** A bare start: the real home page is designed for each project, from its own content. */
function Home() {
  const latest = (useQuery(posts()).data ?? []).slice(0, 3)
  return (
    <Page>
      <PageHead title={ORG.name} intro={ORG.description}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink variant="spark" to="/contact">
            Nous écrire
          </ButtonLink>
        </div>
      </PageHead>
      {latest.length > 0 && (
        <section className="wrap region">
          <h2 className="cut cut-2 text-brand">Actualités</h2>
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p) => (
              <PostItem key={p.id} post={p} as="h3" />
            ))}
          </ul>
        </section>
      )}
    </Page>
  )
}
