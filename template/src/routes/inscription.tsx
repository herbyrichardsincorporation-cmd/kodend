import { createFileRoute, redirect } from "@tanstack/react-router"
import { AuthPage } from "@/components/auth/auth-page"
import { safePath } from "@/components/auth/auth-ui"
import { title } from "@/content/site"

export const Route = createFileRoute("/inscription")({
  validateSearch: (s: Record<string, unknown>): { suite?: string } => ({ suite: safePath(s.suite) }),
  beforeLoad: ({ context, search }) => {
    if (context.isAuthenticated) throw redirect({ href: search.suite ?? "/compte" })
  },
  head: () => ({ meta: [{ title: title("Créer un compte") }, { name: "robots", content: "noindex" }] }),
  component: SignUp,
})

function SignUp() {
  const { suite } = Route.useSearch()
  return <AuthPage mode="up" next={suite ?? "/compte"} />
}
