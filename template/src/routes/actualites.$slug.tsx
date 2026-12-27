import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { convexQuery } from "@convex-dev/react-query"
import { ArrowLeftIcon } from "lucide-react"
import { api } from "../../convex/_generated/api"
import { Page } from "@/components/site/page"
import { title } from "@/content/site"
import { longDate } from "@/lib/dates"

export const Route = createFileRoute("/actualites/$slug")({
  loader: async ({ context, params }) => {
    const post = await context.queryClient.ensureQueryData(convexQuery(api.posts.bySlug, { slug: params.slug }))
    if (!post) throw notFound()
    return post
  },
  head: ({ loaderData: p }) => ({
    meta: p
      ? [
          { title: title(p.title) },
          { name: "description", content: p.summary },
          { property: "og:title", content: p.title },
          { property: "og:description", content: p.summary },
          { property: "og:type", content: "article" },
          ...(p.photo ? [{ property: "og:image", content: p.photo }] : []),
        ]
      : [],
  }),
  component: Post,
})

function Post() {
  const p = Route.useLoaderData()
  return (
    <Page>
      <article className="wrap region">
        <div className="mx-auto max-w-[44rem]">
          <Link to="/actualites" className="inline-flex min-h-11 items-center gap-2 font-bold text-brand underline-offset-4 hover:underline">
            <ArrowLeftIcon aria-hidden className="size-5" /> Toutes les nouvelles
          </Link>
          <h1 className="cut cut-2 mt-4 text-brand">{p.title}</h1>
          <p className="mt-4 text-muted-foreground">{longDate(p.date)}</p>
          <p className="mt-6 text-xl font-bold">{p.summary}</p>
        </div>
        {p.photo && <img src={p.photo} alt="" className="mx-auto mt-10 aspect-3/2 w-full max-w-[60rem] rounded-xl object-cover" />}
        <div className="mx-auto mt-10 grid max-w-[44rem] gap-5 text-lg">
          {p.body.split(/\n\n+/).map((text, i) => (
            <p key={i} className="whitespace-pre-line">
              {text}
            </p>
          ))}
        </div>
      </article>
    </Page>
  )
}
