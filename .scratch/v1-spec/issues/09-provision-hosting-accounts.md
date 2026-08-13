# 09 — Provision hosting accounts and capture the connection facts

Type: task
Status: resolved
Blocked by: —

## Question

Nothing to decide here. This is manual work that only Alliane can do, and it blocks the environment-configuration decisions in tickets 06 and 10 — the shape of `.env`, whether the Postgres connection needs a pooled URL, and what the deploy config actually looks like.

**Checklist:**

1. **Neon** — create an account, create a project (region: choose the one closest to Kigali; `eu-central-1` is likely the nearest available). Record the pooled and direct connection strings. Prisma migrations want the direct one; the running app wants the pooled one. Note which is which.
2. **Render** — create an account, confirm the free web service tier is available, and note the build/start command fields it expects for a TypeScript Express app.
3. **Vercel** — create an account and connect it to the GitHub account that will own this repo (see ticket 06 — confirm which `gh` identity first).
4. **GitHub** — create the repository, and create the Projects board that G12 commits to.
5. Record every secret somewhere that is **not** this repo. A `.env` that is gitignored, or a password manager. Not a scratch file, not a commit.

**Facts to capture in the answer**, because later tickets depend on them: the Neon connection string shape (redacted), the Render service URL, the Vercel project URL, the repo URL, and the GitHub account used.

**One thing to check while you're there:** whether Neon's free tier suspends the database after inactivity the way Render suspends the web service. If both sleep, the cold-start story is worse than the ~50s in G11, and that is a fact ticket 07 needs for its loading states.

## Notes

HITL — the agent cannot create these accounts. It can draft the `.env.example` from the shapes once the strings are known.

Do this early. It is the only ticket on the map whose blocker is a human filling in signup forms, and it is the one most likely to be discovered late.

## Answer

Closed 2026-08-13 — Alliane reported the accounts provisioned.

**The accounts exist. The facts do not yet.** This ticket's actual output was the connection facts later tickets depend on, and those were not captured. Recording that plainly rather than closing over it, because the gap surfaces at deploy time, which is the worst moment to find it.

### Update 2026-08-13 — what actually landed

**GitHub: confirmed and verified.**

- Repo: `https://github.com/allianewase/MindEase` — exists, **PUBLIC**, created 2026-04-06, **empty** (no commits, no default branch).
- Owning identity: **`allianewase`**, which is the currently active `gh` account. No switch needed for MindEase.
- **Trap:** `allia-wase` is also authenticated on this machine and other projects require switching to it. Switching for one of those breaks MindEase pushes until switched back. Check `gh auth status` before pushing if anything else has been touched in between.
- **Trap:** git HTTPS to github.com has been blocked on at least one network used from this machine. If `git push` hangs rather than erroring, switch the remote to SSH — do not debug git.

**Public repo consequence:** the **first commit must be `.gitignore`**, before any `.env` file exists. A Neon connection string or `JWT_SECRET` committed to a public repo is a rotate-everything event, and `git rm` does not remove it from history. GitHub secret scanning catches some formats and must not be relied on.

Also decide whether `.scratch/` — this map and its tickets — is published. It contains no secrets and is arguably good portfolio evidence of how the thing was planned. Just make it a choice.

**Render, Vercel, Neon: not yet captured, and probably not yet created.**

The links supplied were `dashboard.render.com`, `vercel.com/new` and the Neon org projects list — entry points, not resources. That reads as *accounts created, services not*. Which is a reasonable place to be, and it reshapes the sequencing:

- **A Render service URL does not exist until a service is created**, and creating one usefully needs code in the repo to build. Same for a Vercel project.
- **Neon is the exception** — a project can be created right now with no code, and it is the one that actually blocks work: it yields the pooled and direct connection strings that `.env.example` and Prisma need.

**This strengthens the ticket 10 recommendation to deploy in sprint 1**, not sprint 3. The Render and Vercel URLs are outputs of a first deploy, and every day that deploy is postponed is a day `vercel.json` carries a placeholder and the cold-start behaviour is unmeasured.

**Next concrete step:** create the Neon project now, capture region + both connection strings. Leave Render and Vercel until the first deploy, which sprint 1 should schedule.

### Update 2 — Neon, 2026-08-13

**No credentials are recorded in this file.** The connection string was supplied in chat with a live password; it must be rotated, and this repo is public.

Non-secret facts extracted:

| Fact | Value |
| --- | --- |
| Provider region | **`us-east-2`** — AWS Ohio |
| Endpoint | `ep-hidden-frost-ax051yj7` |
| Pooled host | `ep-…-pooler.c-4.us-east-2.aws.neon.tech` |
| Database | `neondb` |
| Role | `neondb_owner` |
| Required params | `sslmode=require&channel_binding=require` |

**`DIRECT_URL` is derivable:** it is the same string with **`-pooler` removed** from the hostname. Both go in Render's environment — `DATABASE_URL` pooled for the app, `DIRECT_URL` unpooled for `prisma migrate deploy`. Running migrations through the pooler fails in ways whose error text does not mention pooling.

#### Two problems, both cheap now and expensive later

**1. Region mismatch — the significant one.** Ticket 06 places the Render service in **Frankfurt** (Render's nearest region to Kigali, ~6,000km). Neon is in **Ohio**. Every query would cross the Atlantic — roughly 7,000km each way, on every request, several round trips per page load.

Recommendation: **recreate the Neon project in `eu-central-1` (Frankfurt)** while it is empty. Two regions on the same continent turns a ~100ms+ per-query penalty into single-digit milliseconds. Doing this after there is data and a deployed app is a migration under deadline pressure.

*Alternative if Neon has no Frankfurt option on the free tier:* move Render to Ohio instead and accept Kigali→Ohio latency for users while keeping the app-to-database hop short. Given every request pays the app↔database cost and only the initial page load pays the user↔app cost, **co-locating the two services matters more than either being near Kigali.**

**2. Credential exposure.** Rotate the `neondb_owner` password in the Neon console. Then, before the first commit exists, make `.gitignore` the first thing in the repo — a connection string committed to a public repo's history is not removable with `git rm`.

#### Still open from this ticket

- Does the Neon free tier **suspend on inactivity**? If it does, a cold start is two sleeping services in series, not just Render's ~50s — and ticket 07's cold-start state (currently unresolved) needs the real number.
- Render service URL and Vercel project URL — outputs of the first deploy.

### Still needed — no secrets

Do **not** paste passwords, the JWT secret, or a full connection string with credentials in it. Shapes and public URLs only:

1. **GitHub repo URL**, and which account owns it — this machine carries multiple `gh` identities and past projects have needed `gh auth switch` before push worked.
2. **Render service URL** — `https://<name>.onrender.com`. Ticket 02's `vercel.json` rewrite destination is literally this string.
3. **Vercel project URL.**
4. **Neon region**, and whether you got **both** a pooled and a direct connection string. Prisma migrations need the direct one, the running app needs the pooled one — using the pooled URL for migrations fails in a way whose error message does not say so.
5. **Does Neon's free tier suspend on inactivity?** If it does, the cold-start story is worse than G11's ~50s Render figure — two sleeping services in series — and ticket 07's loading states have to account for it.

### Dependent on the above

- Ticket 06's `.env.example` cannot be filled in beyond its shape.
- Ticket 02's `vercel.json` rewrite has a placeholder destination.
- Ticket 10 cannot decide whether deployment lands in sprint 1 without knowing what state these are in.

Secrets belong in a gitignored `.env` or a password manager — not in this file, not in a scratch file, not in a commit.
