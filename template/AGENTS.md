<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

<!-- prettier-ignore -->
If your user has no Convex account, `npx convex dev` runs a backend on this
machine only. To put the app online without an account, follow
`node_modules/convex/docs/auth.md`.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->

# Mon projet

Read `PRODUCT.md` (what is true) and `DESIGN.md` (the look) first. Made from the KODEND starter: TanStack Start, React 19, Tailwind v4, shadcn on Base UI, Convex, Better Auth, Cloudflare Workers.

- Name, address, description, visibility on Google: `src/content/site.ts`. The five colours: `src/styles.css`.
- Ready: accounts, `/admin` (messages, news, people, networks, Google sign-in), contact form, privacy page.
- Each public Convex function checks access itself (`convex/lib/access.ts`). Forms open to strangers go through the Worker (`src/lib/send.ts`, `door` in `convex/lib/clean.ts`).
- A new table with files must be listed in `convex/files.ts`, or the daily sweep deletes its files.
- `npm run typecheck && npm run lint` before any commit. `npm run build` once first: it writes the Cloudflare types.
- `EDGE_SECRET` is the same in `.dev.vars` or on the Worker, and in Convex. Convex also needs `SITE_URL` and `BETTER_AUTH_SECRET`.
- First administrator: `npx convex run me:setRole '{"email":"…","role":"admin"}'`, with `--prod` on the live site.
