# 08 — API surface

Type: grilling
Status: resolved
Blocked by: 01, 02

## Question

What endpoints does the MindEase API expose, what does each return, and who is allowed to call it?

**Endpoint inventory**, grouped: auth (register, login, logout, me), counselors (list, detail, availability read), availability (counselor create/update/delete), bookings (create, list-mine, cancel), admin (create counselor, list users). The ticket's job is to make that list exact — path, method, request shape, response shape, and the authorisation rule for each.

**The authorisation rule is the point.** Every endpoint needs one written sentence: who can call this, and which rows can they see. `GET /api/bookings` means something different for a student (mine), a counselor (mine as counselor), and an admin (all) — and "the same endpoint branching on role" versus "three separate endpoints" is a real design decision with a real security consequence. The rule that must hold everywhere: no endpoint returns a row because the caller supplied its id.

**Booking creation is the interesting one.** It has to validate the slot exists, is in the future, is still free, and belongs to the counselor named — and it has to lose gracefully when two students race. What does the loser see? "That slot was just taken, here are the next three" is a design answer, not just an error code.

**Error shape.** One consistent envelope, chosen once. Validation errors need enough structure for the frontend to attach messages to fields.

**Pagination.** Almost certainly not needed at this scale. Decide explicitly and note it, rather than discovering in v2 that nothing paginates.

**Dates on the wire.** ISO 8601 UTC strings, following whatever ticket 01 settled for timezones. Getting this inconsistent between endpoints is the most common way a booking app shows the wrong time.

## Notes

Output is a written endpoint table that ticket 10 can sprint-plan against and that implementation can build to without re-deciding anything.

Blocked by **01** (there is nothing to expose until entities exist) and **02** (the authorisation rules cannot be written before the auth mechanism is chosen).

## Answer

Resolved 2026-08-13. Agent-decided under delegation. All paths are relative — the Vercel rewrite and the Vite dev proxy (tickets 02, 06) mean the browser never sees an absolute API host.

### The rule every row below obeys

**No endpoint returns a row because the caller supplied its id.** The caller's identity comes from the session cookie; a path parameter is used to *look up* a row, never to *authorise* it. `GET /api/bookings/:id` loads the booking, then checks the caller is its student or its counselor, then answers or 404s.

### Endpoints

| Method | Path | Who | Notes |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | public | Students only. Rejects non-`@alustudent.com`. Sets cookie, returns the user. |
| `POST` | `/api/auth/login` | public | Rate limited: 10 / 15 min per IP **and** per account. |
| `POST` | `/api/auth/logout` | any auth | Overwrites the cookie with an expired one. |
| `GET` | `/api/auth/me` | any auth | User, role, `mustChangePassword`, and the counselor profile if there is one. |
| `POST` | `/api/auth/change-password` | any auth | Requires the current password even when `mustChangePassword` is set. |
| `GET` | `/api/counselors` | any auth | **Verified only** (`verifiedAt` not null). Never returns emails. |
| `GET` | `/api/counselors/:id` | any auth | Same projection as the list. |
| `GET` | `/api/counselors/:id/slots?from&to` | student | `OPEN` and future only. Window capped at 8 weeks. |
| `GET` | `/api/me/slots?from&to` | counselor | Own slots including `BOOKED`, with the booking's topic and urgent flag. |
| `POST` | `/api/me/slots` | counselor, verified | `{ startsAt: string[], repeatWeeks?: 1–4 }`. Bulk create; duplicates are skipped, not errors. |
| `DELETE` | `/api/me/slots/:id` | counselor, owner | Only when `OPEN`. Deleting a booked slot is not a cancellation and is refused. |
| `POST` | `/api/bookings` | student | `{ slotId, topic, isUrgent, mode?, locationOrLink? }`. The transaction from ticket 01. |
| `GET` | `/api/bookings/mine` | student | Own bookings, upcoming first. |
| `GET` | `/api/counselor/schedule?date` | counselor | The G7 query — urgent first, then time. |
| `GET` | `/api/bookings/:id` | student owner or its counselor | Load, then authorise. |
| `POST` | `/api/bookings/:id/cancel` | either party | `{ reason? }` — required from a counselor, optional from a student. Returns the slot to `OPEN`. |
| `POST` | `/api/admin/counselors` | admin | Creates user + profile, returns `tempPassword` **once**. |
| `POST` | `/api/admin/counselors/:id/verify` | admin | Sets `verifiedAt`. Until then the counselor cannot publish slots. |
| `GET` | `/api/admin/users` | admin | Id, name, email, role, created. No booking data. |

### Why the booking list is two endpoints, not one

The ticket flagged this as a real choice with a real security consequence. `GET /api/bookings` branching on role is DRY and one forgotten `if` away from a student reading a counselor's whole day.

**Decision: separate paths** — `/api/bookings/mine` and `/api/counselor/schedule`. The authorisation rule becomes structural and visible in the route table, where it can be reviewed at a glance, instead of living inside a handler. Slight duplication, much smaller blast radius. The admin never gets a booking-listing endpoint at all: admins manage accounts, not sessions, which is a privacy decision as much as a scope one.

### Booking creation — the interesting one

Validates in order: slot exists → slot is in the future → caller is under the 2-booking limit → the conditional `UPDATE Slot SET status='BOOKED' WHERE id=? AND status='OPEN'` → insert the Booking. All in one transaction; zero rows affected on the update means the race was lost and everything rolls back.

`mode` and `locationOrLink` default from the counselor's profile if the request omits them, so the common path is a two-field submit.

**The loser of a race gets a design answer, not an error code:**

```json
409 { "error": {
  "code": "SLOT_TAKEN",
  "message": "That time was just taken.",
  "alternatives": [
    { "id": "slt_…", "startsAt": "2026-08-20T08:00:00Z" },
    { "id": "slt_…", "startsAt": "2026-08-20T09:00:00Z" },
    { "id": "slt_…", "startsAt": "2026-08-21T07:00:00Z" }
  ]
}}
```

The next three open slots for the same counselor ship **with the error**, so the UI can offer them without a second round-trip. A student who just lost a slot should be one tap from another, not back at the calendar.

Same shape for the booking limit — the error carries `nextAvailableAfter` so the copy can say *when*, per ticket 01:

```json
409 { "error": {
  "code": "BOOKING_LIMIT_REACHED",
  "message": "You have 2 sessions booked. You can book another once one of them has happened.",
  "nextAvailableAfter": "2026-08-20T08:00:00Z"
}}
```

### Error envelope

```json
{ "error": { "code": "…", "message": "…", "fields": { "email": "…" } } }
```

Codes: `VALIDATION_ERROR` 400 · `UNAUTHENTICATED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 · `SLOT_TAKEN` 409 · `BOOKING_LIMIT_REACHED` 409 · `RATE_LIMITED` 429 · `SERVER_ERROR` 500.

`fields` is what lets the frontend attach messages to inputs rather than dumping a summary at the top — ticket 07 depends on it existing.

**403 vs 404:** when a caller asks for a row that exists but is not theirs, answer **404**. A 403 confirms the booking exists, which is itself a small leak on a health record.

### Dates

**ISO 8601 UTC with an explicit `Z`, on every field, in both directions.** No local times, no offsets, no epoch numbers. The client formats to Africa/Kigali for display (ticket 01, Q4). Mixed date formats between endpoints is the most common way a booking app shows someone the wrong time, and it is entirely preventable by deciding once.

### Pagination

**None in v1, deliberately.** Slot queries are bounded by a required date window capped at 8 weeks; `/api/bookings/mine` is bounded by the 2-booking limit plus history that will not exceed a few dozen rows in the project's lifetime; `/api/admin/users` is bounded by ALU's ~820 students.

Recorded so that v2 knows it was a decision. The first thing that breaks this is a mood-tracking history endpoint, which is v2's problem.
