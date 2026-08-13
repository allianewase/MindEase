# 06 — Repo layout, tooling, and environments

Type: grilling
Status: resolved
Blocked by: —

## Question

One repo or two, what lives where, and what does `npm run dev` do on day one?

G9 fixed the stack (Vite + React + TS + Tailwind / Express + TS + Prisma / SQLite → Postgres). This ticket settles the shape around it, and it is worth a real decision because getting it wrong costs a day in week 1 and every day after.

**Repo shape.** A single repo with `apps/web` and `apps/api`, or two separate repos? Single is simpler to hand in and to point a marker at; it makes the Vercel and Render deploy configs slightly fiddlier because each needs a root directory.

**Shared types.** The frontend needs the API's types. Options: a shared package, generating types from the Prisma schema, or duplicating a small `types.ts` in both. Duplication is the boring answer and might be the right one for three weeks — but it should be chosen, not defaulted into.

**Dev experience.** One command that starts both, or two terminals? Whether to bother with a runner like `concurrently`.

**Database in dev.** SQLite file committed or gitignored, and how seed data gets in. Whether Prisma migrations are used from day one or `db push` until the schema settles — the latter is faster now and creates a migration-history problem at deploy time, so decide which pain you want.

**Environment variables.** What the api and web each need, and what the `.env.example` contains. Concrete values wait on ticket 09.

**GitHub setup.** G12 commits to a Projects board and issues. Which GitHub account owns this repo — note that this machine has multiple `gh` identities and past projects have needed an explicit `gh auth switch` before pushing. Confirm the right one before the first push rather than after a failed one.

**Lint, format, CI.** Whether a solo 3-week build earns ESLint + Prettier + a GitHub Action, or whether that time is better spent on the product. There is a real argument either way and a marker looking for engineering practice may reward the former.

## Notes

The output is a directory tree, a list of npm scripts, an `.env.example` shape, and the git/GitHub answer — enough that scaffolding is mechanical when implementation starts.

No scaffolding happens in this ticket. Deciding the tree is the work; creating it is implementation.

## Answer

Resolved 2026-08-13. Agent-decided under delegation.

### Tree

```
mindease/
├── CONTEXT.md                 # domain glossary
├── package.json               # npm workspaces, root scripts only
├── vercel.json                # /api/* rewrite → Render (see ticket 02)
├── .env.example
├── .github/workflows/ci.yml
├── scripts/contrast.py        # re-run when a design token changes
├── docs/
│   ├── SRS-v1.2.md
│   └── sprint-log.md
├── packages/shared/
│   └── src/index.ts           # enums + wire types, imported by both apps
└── apps/
    ├── api/
    │   ├── prisma/{schema.prisma,migrations/,seed.ts}
    │   └── src/{index.ts,middleware/,routes/,lib/}
    └── web/
        └── src/{main.tsx,routes/,components/,lib/,styles/tokens.css}
```

**One repo, npm workspaces.** One thing to hand in, one place a marker looks. Vercel and Render each get a root directory setting, which is a field in a form, not a problem.

### Shared types — a real package, not duplication

`packages/shared` holds the enums (`Topic`, `SessionMode`, `BookingStatus`, `SlotStatus`, `Role`) and the wire-shape interfaces. Both apps import it.

The ticket floated duplicating a small `types.ts` as the boring, correct answer for three weeks. **Rejected**, for one specific reason: in a booking app the status enums are the thing that drifts, and drift between client and server on `BookingStatus` produces a UI that renders a cancelled session as confirmed. That is a silent, user-visible, health-relevant bug. Twenty minutes of workspace setup buys it away permanently.

Plain TypeScript source with `"main": "src/index.ts"` — no build step. `tsx` handles it on the API side, Vite transpiles it on the web side.

### The dev proxy mirrors production — deliberately

Vite dev server proxies `/api/*` to `localhost:4000`; Vercel rewrites `/api/*` to Render. **The frontend uses relative `/api/...` paths in both environments and never knows the difference.**

```js
// apps/web/vite.config.ts
server: { proxy: { '/api': 'http://localhost:4000' } }
```

This is worth more than it looks. Auth cookies, relative paths and same-origin behaviour are identical in dev and prod, which removes the classic "works locally, breaks deployed" failure that would otherwise land in week 3 — precisely when there is no time for it.

### Scripts

```
npm run dev        # concurrently: api (tsx watch, :4000) + web (vite, :5173)
npm run db:migrate # prisma migrate dev
npm run db:seed    # first admin + fake counselors + demo bookings
npm run db:studio  # prisma studio
npm run typecheck  # tsc --noEmit across workspaces
npm run build
```

### Database in dev

**SQLite, file gitignored.** `prisma/migrations/` **is committed**, and `prisma migrate dev` is used from day one — not `db push`.

The ticket asked which pain to take. `db push` is faster for the first three days and then leaves no migration history, so the first Postgres deploy has nothing to run and the schema has to be reconstructed by hand under deadline. Migrations from the start cost a few seconds per schema change and make deployment a non-event.

One caveat to know before it bites: **SQLite and Postgres do not share a migration history.** Generate migrations against a local Postgres (Docker or a second free Neon branch) if you want the committed SQL to be what production actually runs. If that is too much friction, use Neon for dev too and drop SQLite — simpler, at the cost of needing a network connection to code.

### Environment

```
# apps/api/.env
DATABASE_URL=          # SQLite file in dev; Neon pooled URL in prod
DIRECT_URL=            # Neon direct URL — migrations only
JWT_SECRET=            # openssl rand -base64 32
ADMIN_EMAIL=
ADMIN_PASSWORD=        # seed script only; change after first login
NODE_ENV=
PORT=4000
```

Web needs no env vars — relative `/api` paths make an API base URL unnecessary. That is a small but real benefit of the proxy decision.

### GitHub — check the identity before the first push

This machine carries multiple `gh` identities, and past projects on it have needed an explicit `gh auth switch` before push or pull would work. **Confirm the account first**, then create the repo:

```
gh auth status          # which account is active right now
gh auth switch --user <the one that should own mindease>
```

Also on record: HTTPS to github.com has been blocked on at least one network used from this machine, and SSH was the workaround. If `git push` hangs rather than failing, that is the cause — switch the remote to SSH rather than debugging git.

Projects board and issues per G12.

### Lint, format, CI — yes, minimally

Prettier with defaults, ESLint with `@typescript-eslint/recommended`, and one GitHub Action running `typecheck` and `build` on push.

The ticket asked whether a solo 3-week build earns this. It does, for two reasons: a marker assessing engineering practice looks for exactly this and it is an afternoon, and a green/red signal on every push catches the broken build before it reaches the deploy you are relying on for the demo. What is **not** earned is a test job in CI until ticket-fog "testing strategy" decides there are tests worth running.

### Amendment from sprint 1 (2026-08-13)

**The dev API port is 4100, not 4000.** Port 4000 is occupied by the afrizone server on this machine, and the first smoke test silently hit *that* service instead — it answered `{"service":"afrizone-server"}` to a request meant for MindEase. Changed in `apps/api/.env`, `.env.example`, `src/lib/env.ts` and the Vite proxy target. Production is unaffected: Render injects `PORT`.

**Postgres in dev too, not SQLite.** G9 said SQLite locally. Now that Neon exists, one provider and one migration history beats a dual-dialect setup where the committed SQL is not what production runs. Cost: a network connection is needed to run the database locally, which matters given HTTPS has been blocked on at least one network used from this machine.

**`packages/shared` needs a build step.** With ESM, the API cannot import raw TypeScript from a workspace at runtime. The package now compiles to `dist/` with declarations, and `npm run dev` / `build` / `typecheck` all run `build:shared` first.

### Render web service — exact settings

Added 2026-08-13. The npm-workspaces layout above is why these are not the defaults Render suggests.

| Field | Value |
| --- | --- |
| Repository | `allianewase/MindEase` |
| Name | `mindease-api` → yields `https://mindease-api.onrender.com` |
| Region | **Frankfurt (EU Central)** — nearest Render region to Kigali (~6,000km; Singapore is ~7,500km) |
| Branch | `main` |
| **Root Directory** | **leave blank** |
| Runtime | Node |
| Build Command | `npm ci && npx prisma generate --schema apps/api/prisma/schema.prisma && npm run build -w apps/api` |
| Pre-Deploy Command | `npx prisma migrate deploy --schema apps/api/prisma/schema.prisma` |
| Start Command | `npm run start -w apps/api` |
| Instance Type | Free |
| Health Check Path | `/api/health` |

**Root Directory must stay blank**, which is the counter-intuitive one. Setting it to `apps/api` makes Render run `npm ci` inside that folder, where there is no lockfile — npm workspaces install from the repo root and the `-w` flag targets the workspace. Setting it to `apps/api` produces an install failure whose message does not mention workspaces.

**Environment variables:** `DATABASE_URL` (Neon **pooled**), `DIRECT_URL` (Neon **direct** — migrations only), `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`. Do **not** set `PORT` — Render injects it, and the app must call `app.listen(process.env.PORT)`. Hardcoding 4000 means the service starts, passes no health check, and is killed as unresponsive.

**Add a `/api/health` route** returning 200 with no database call. Render pings it to decide the service is alive; if the health check touches a sleeping Neon database, a slow database read looks like a dead service.

**Ordering:** Neon must exist before the env vars can be filled. Creating the service before that is still useful if the goal is to claim the URL — Render assigns it at creation and the failed build costs nothing.
