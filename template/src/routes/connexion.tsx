import { createFileRoute, redirect } from "@tanstack/react-router"
import { AuthPage } from "@/components/auth/auth-page"
import { safePath } from "@/components/auth/auth-ui"
import { title } from "@/content/site"
import { codeText } from "@/lib/errors"

export const Route = createFileRoute("/connexion")({
  // `error` comes back from Google when the person could not be signed in.
  validateSearch: (s: Record<string, unknown>): { suite?: string; error?: string } => ({ suite: safePath(s.suite), error: typeof s.error === "string" ? s.error : undefined }),
  beforeLoad: ({ context, search }) => {
    if (context.isAuthenticated) throw redirect({ href: search.suite ?? "/compte" })
  },
  head: () => ({ meta: [{ title: title("Se connecter") }, { name: "robots", content: "noindex" }] }),
  component: SignIn,
})

function SignIn() {
  const { suite, error } = Route.useSearch()
  return <AuthPage mode="in" next={suite ?? "/compte"} problem={error && codeText(error)} />
}
