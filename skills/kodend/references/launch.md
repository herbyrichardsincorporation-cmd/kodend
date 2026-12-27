# Launch, and what went wrong before

Order: checks pass, commit, push, then
1. `npx convex deploy -y` when `convex/` changed.
2. `npx vite build` with the production addresses in `.env.production.local`. Check that the output names the production database and not the test one.
3. `npx cf deploy`.
4. Open the live pages on phone and computer sizes. New files can answer 404 for a few seconds: check again before worrying.

First launch only: `EDGE_SECRET` identical on the Worker and in Convex production; `SITE_URL` and `BETTER_AUTH_SECRET` in Convex production; the owner makes an account, then `npx convex run --prod me:setRole`.

Learned the hard way:
- Nothing may start a timer when the code loads (GSAP `registerPlugin` at the top of a file): Workers refuse it and every page fails. Try the production build locally first.
- Do not preview on port 4190: browsers block it. 4180 works.
- A production database is live: no test rows, no test accounts, no message to everybody.
- `INDEXABLE` in `src/content/site.ts` stays false until the owner says the site is ready for Google.
- Moving rows never look "stable" to a browser test: move the mouse or scroll by script.
