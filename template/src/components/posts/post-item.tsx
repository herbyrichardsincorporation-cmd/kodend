import { Link } from "@tanstack/react-router"
import type { PostCard } from "../../../convex/posts"
import { shortDate } from "@/lib/dates"

export function PostItem({ post, as: Title = "h2" }: { post: PostCard; as?: "h2" | "h3" }) {
  return (
    <li>
      <Link to="/actualites/$slug" params={{ slug: post.slug }} className="group block rounded-xl">
        {post.photo && (
          <img src={post.photo} alt="" loading="lazy" decoding="async" className="aspect-3/2 w-full rounded-xl object-cover" />
        )}
        <span className="mt-4 block text-[0.95rem] text-muted-foreground">{shortDate(post.date)}</span>
        <Title className="cut cut-3 mt-1 text-ink underline-offset-4 group-hover:underline">{post.title}</Title>
        <span className="mt-2 block">{post.summary}</span>
      </Link>
    </li>
  )
}
