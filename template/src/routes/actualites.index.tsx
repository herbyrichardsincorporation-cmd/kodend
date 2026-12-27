import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"
import { api } from "../../convex/_generated/api"
import { PostItem } from "@/components/posts/post-item"
import { Page, PageHead } from "@/components/site/page"
import { title } from "@/content/site"

const posts = () => convexQuery(api.posts.list, {})

export const Route = createFileRoute("/actualites/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(posts()).then(() => null, () => null),
  head: () => ({ meta: [{ title: title("Actualités") }, { name: "description", content: "Les dernières nouvelles." }] }),
  component: Posts,
})

function Posts() {
  const all = useQuery(posts()).data ?? []
  return (
    <Page>
      <PageHead title="Actualités" intro="Les dernières nouvelles." />
      <div className="wrap region">
        {all.length > 0 ? (
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {all.map((p) => (
              <PostItem key={p.id} post={p} />
            ))}
          </ul>
        ) : (
          <p className="text-xl">Rien à lire ici pour le moment.</p>
        )}
      </div>
    </Page>
  )
}
