---
name: kodend
description: "KODEND, an AI software factory: takes an idea to a live site or app through eight stations (idea, plan, design, build, check, trial, launch, memory), starting from the KODEND starter. Use when the user types /kodend, says \"nouveau site\", \"nouvelle app\", \"lance l'usine\", \"crée-moi un site pour X\", or asks to save everything or move to another machine."
argument-hint: "[project name or idea]"
---

The owner may not be technical. Reply in their language, in simple words, one question at a time, your recommendation first. The factory lives in `~/kodend` (public), their skills, rules and locked keys in `~/coffre` (private), and their notes in `~/brain` when they have one; without a brain, skip every brain step.

If the request is to save everything, run `kodend save` and say in plain words what each ✗ means. If it is to change machine, give the `restore` line of `~/kodend/README.md`. For the keys, the owner runs `kodend vault save` in their own terminal: never ask for that password, never type it.

`~/kodend/MANIFESTO.md` is the spirit of the factory: use it to choose between two ways of building (the owner keeps their code and data, honest offers, few steps). It is about KODEND: never put its politics on a client's or a project's site unless the owner asks.

For a project, read `~/brain/projects/<name>/About.md` when it exists and resume at the first station not finished. Work through the stations in order. Two need the owner's yes: 2 and 7. Never skip 5.

1. **Idea.** Follow the `misyon` skill for the mission, unless the project already has a `Mission.md`. Then fill `PRODUCT.md` from it and from what the owner says: mission, audience, offer and income, strategy, one to three UN sustainable development goals with a number to follow, engagement (how the impact on people is measured), what must exist on day one. Ask only for what is missing. Nothing is invented.
2. **Plan.** Show five lines: pages, what visitors can do, what the owner manages, what waits for later, what it costs each month. Wait for the yes.
3. **Design.** Propose two or three directions as pictures, not words, and build the chosen one. Use the `impeccable` or `taste-skill:design-taste-frontend` skill when installed. Real photos and facts only. The green and gold of the starter must be gone. Write `DESIGN.md`.
4. **Build.** When there is no code yet, run `kodend new "<Name>"`, then work in `~/<name>` and follow its `AGENTS.md`. Something already solved in another project is copied from there and adapted: read `~/brain/projects/kodend/files/reuse.md` when it exists.
5. **Check.** Typecheck, lint, production build, then every page and every form in a real browser at 360 and 1440 px, with the test database. When these skills are installed, run `audit-safety` on anything that touches money, accounts or personal data, and `break-ui` on the main pages. Fix, then check again.
6. **Trial.** Private GitHub repository and a `workers.dev` address hidden from Google, each after the owner's yes. Send the link and a phone picture.
7. **Launch.** Read [references/launch.md](references/launch.md). Name what goes online and where, and wait for the yes, every time.
8. **Memory.** Update `About.md`, `Roadmap.md` and the journal in the brain. A lesson about launching goes in `references/launch.md`, a part already built in the brain's `reuse.md`, a part that will serve again in `~/kodend/template`, tested. `~/kodend` is public: nothing personal, no client, no key goes there, and publishing a change needs the owner's yes. A new project joins the list with `kodend add`. Then run `kodend save`.

End each station with what is done, the next station, and the one thing needed from the owner, if any.
