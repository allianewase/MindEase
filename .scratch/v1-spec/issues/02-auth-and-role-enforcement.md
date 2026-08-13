# 02 — Auth mechanism and role enforcement

Type: grilling
Status: resolved
Blocked by: —

## Question

How does a user prove who they are, and how does the server stop a student reading another student's bookings?

**Session mechanism.** JWT in `localStorage`, JWT in an httpOnly cookie, or a server-side session? The frontend and backend are on different origins (Vercel and Render, per G11), which makes cookies a CORS-and-`SameSite` problem — that constraint should drive the answer rather than being discovered in week 2.

**Password handling.** Hashing choice and cost factor. Password rules — and specifically, whether a minimum-length rule is the whole policy, since anything more elaborate is theatre.

**Role enforcement.** Three roles exist (student, counselor, admin). Where is the check — middleware per route, a guard per handler, or row-level filtering in the query? SRS §5.5 requires students see only their own data. The failure to design for is not "a student sees the admin page" (cosmetic) but "a student fetches `/api/bookings/<someone-else's-id>` and the server answers" (a health-data breach).

**Counselor creation.** G8 says admins create counselor accounts. What does that actually mean on day one, when no admin exists? Options: a seed script that creates the first admin from env vars; a one-time bootstrap route; a manually-inserted row. And how does a newly-created counselor receive their password without an email service?

**The ALU domain check.** Which domains count as valid student emails, and is the check server-side only or duplicated in the UI for a better error message? Confirm the actual domain string(s) — do not guess them.

**Logout, expiry, refresh.** Token lifetime, and whether v1 has refresh tokens at all. A 7-day token with no refresh is a legitimate answer for this scope if it is a decision rather than an oversight.

## Notes

The output this ticket owes the map: the chosen mechanism, the middleware shape, the seeding story for the first admin, and an explicit list of what is knowingly weaker than production-grade (no email verification, no 2FA, no rate limiting — or rate limiting, if the grill decides login brute-forcing matters here).

## Answer

Resolved 2026-08-13. Agent-decided under delegation; the deployment-topology decision below is the one worth reading before it gets built on.

### The problem the ticket predicted, and it is worse than "fiddly"

G11 puts the frontend on Vercel and the API on Render — **different registrable domains**. A session cookie across those origins must be `SameSite=None; Secure`, which makes it a **third-party cookie**. Safari's Intelligent Tracking Prevention blocks those outright, and Chrome and Firefox are both restricting them further.

That is not a configuration annoyance. It means **login silently fails on iPhone**, on a product whose users are university students, most of whom will open it on a phone. It would have been found in week 3, on a real device, after the architecture was set.

Three ways out:

| Option | Cost |
| --- | --- |
| **JWT in `localStorage`** | Dodges cookies entirely, but any XSS on the page reads the token and it is a health-data application. Wrong trade here. |
| **Custom domain** — `app.mindease.rw` + `api.mindease.rw` | Same site, so `SameSite=Lax` works. Costs a domain purchase and DNS setup. |
| **Vercel rewrite proxy** — the frontend proxies `/api/*` to the Render service | The browser only ever sees one origin. |

**Decision: the Vercel rewrite proxy.**

```json
// vercel.json
{ "rewrites": [
    { "source": "/api/:path*", "destination": "https://mindease-api.onrender.com/api/:path*" }
] }
```

Everything falls out of it: the cookie is first-party with `SameSite=Lax`, Safari is a non-issue, and **CORS disappears entirely** — no preflights, no `credentials: 'include'`, no origin allowlist to maintain. The frontend calls `/api/bookings` as a relative path and never knows the API is somewhere else.

The cost is one extra network hop, and that it hides the client/server split the SRS describes — worth one sentence in the report explaining that the separation is real and the proxy is a browser-security measure, not a merge.

### Session mechanism

- **JWT in an httpOnly, Secure, `SameSite=Lax` cookie.** Not readable by JavaScript, so an XSS bug cannot exfiltrate the session.
- **7-day expiry, no refresh tokens.** A deliberate simplification: refresh-token rotation is a day of work and a class of bugs, and a 7-day session on a student wellbeing app is a reasonable exposure. Logout clears the cookie server-side by overwriting it with an expired one.
- Payload carries `sub` (user id) and `role`. **Both are re-read from the database on every request** — a role change or a deleted account must take effect immediately, and a trusted role claim in a 7-day token would not.

### Passwords

- **bcrypt, cost factor 12.** Well-supported in Node, no native build step; argon2id is better in the abstract and not worth the deployment friction here.
- **Minimum 12 characters, no composition rules.** Per NIST 800-63B — mandatory symbols and digits push people toward `Password1!` and are theatre.
- No password reset flow in v1 (that needs an email service). An admin can reset. **Recorded as a known gap.**

### Role enforcement

Two layers, and the second is the one that matters.

1. `requireAuth` then `requireRole('COUNSELOR')` as middleware — cheap, catches the obvious.
2. **Every query is scoped by the authenticated user's id, taken from the token and never from the request.** The rule, written so it can be checked in review: *no endpoint returns a row because the caller supplied its id.* `GET /api/bookings/:id` loads the booking and then verifies the caller is its student or its counselor — it does not trust `:id`.

The failure this prevents is not a student seeing an admin page. It is a student fetching another student's booking and reading their name, topic and urgent flag — a health-data breach, and the single most likely serious bug in this codebase.

### Bootstrapping accounts

The chicken-and-egg from the ticket: G8 says admins create counselors, and on day one no admin exists.

- **Seed script** (`npm run seed`) creates the first admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars. Idempotent — does nothing if that email already exists. No bootstrap HTTP route, which would be a permanent open door.
- **Counselor creation:** the admin fills in name, email and profile; the server generates a random temporary password and **returns it once in the response, displayed on screen for the admin to hand over in person.** No email service required, and it matches how this would actually happen at a small campus.
- Counselor is forced to change it on first login (`mustChangePassword` boolean on `User`).
- `verifiedAt` stays null until the admin confirms credentials. **A counselor with `verifiedAt = null` cannot publish slots** — this is what SRS §5.5's "professional counselor verification" actually means in code.

### Email domains

- Students: **`@alustudent.com`**, checked server-side, with the client duplicating the check only for a friendlier error.
- Counselors/admins are created by an admin, so no domain restriction — they will likely be `@alueducation.com`.

**Confidence note:** `alustudent.com` was confirmed via third-party email-lookup services (ContactOut, NeverBounce), not from ALU directly. Alliane holds an ALU address and can confirm in seconds. **Getting this wrong blocks every student signup**, so put the domain list in config, not in a hardcoded string.

### Rate limiting — in, not out

`express-rate-limit` on `/api/auth/login`: 10 attempts per 15 minutes per IP, plus a per-account counter so distributed attempts on one account still trip.

The ticket asked whether this earns its place in a 3-week build. It does. Students reuse passwords, and an account here exposes someone's counselling history. Roughly twenty minutes of work.

### Known gaps — for SRS v1.2's known-gaps section

1. **No email verification.** Anyone who knows the domain format can register as a student under someone else's name. Mitigated only by the domain check.
2. **No password reset.** Admin-only.
3. **No 2FA.**
4. **7-day sessions, no refresh or revocation list.** A stolen cookie is valid until expiry.
5. **The developer can read the production database.** True of every student project, almost never disclosed — ticket 05 decides whether to disclose it.

None of these is a surprise; all are consequences of a 3-week solo scope. They belong in the report as stated limitations, which reads as engineering judgement rather than oversight.
