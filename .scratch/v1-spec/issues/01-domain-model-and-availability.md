# 01 — Domain model and how availability is represented

Type: grilling
Status: resolved
Blocked by: —

## Question

What are the entities of MindEase v1, what does each own, and — the hard part — **how is a counselor's availability represented in the database?**

The sub-questions that make this the first ticket on the map:

**Availability representation.** A counselor says "I'm free Tuesdays 10:00–16:00 for 45-minute sessions." Is that stored as (a) a recurring weekly rule, with bookable slots computed on read; (b) concrete slot rows generated ahead of time for the next N weeks; or (c) a rule plus materialised exception rows for one-off changes? Each has a different failure mode: (a) makes "I'm away next Tuesday" awkward, (b) makes "change my hours" a bulk mutation, (c) is correct and is more work.

**Collision safety.** G4 says a booking is instantly confirmed. Two students clicking the same slot within the same second must not both succeed. What makes that impossible — a unique constraint, a transaction, both? This is the one piece of logic in v1 that is genuinely easy to get wrong and genuinely user-visible when it is.

**Timezones.** ALU spans campuses and students travel. Is everything Africa/Kigali, or is the stored instant UTC with display in the viewer's zone? Committing to "just use local time" now is the kind of decision that is cheap today and expensive in week 3.

**Cancellation.** Both sides can cancel. Is a cancelled booking deleted, or does it keep a row with a status and a reason? Does cancelling free the slot for someone else, and is there a cutoff (no cancelling 2 hours before)?

**The `topic` enum.** G10 fixed it to a closed list. Confirm the exact members, and decide whether "other" without free text is actually useful to a counselor preparing for a session.

**Entity inventory.** At minimum: `User` (with role), `CounselorProfile`, availability (shape per above), `Booking`. Are counselor profiles a separate table or columns on `User`? Does the admin role need any table of its own in v1, or is it just a role value?

## Notes

Invoke `/domain-modeling` alongside `/grilling`. The output this ticket owes the map is a written entity list with fields and relationships, plus the Prisma schema sketch — enough that ticket 08 can define endpoints against it without re-litigating anything.

Watch the v1→v2 seam noted in the map's fog: assessments and mood entries are coming in v2, and it is worth 10 minutes deciding whether `User` should anticipate them — but no more than 10 minutes.

## Progress — provisional, ticket stays claimed

Grilled 2026-08-13. Alliane said "continue" rather than answering, so the questions were split by whose decision each actually is. **Two are still hers and the model below is provisional until they land.**

Glossary written to `CONTEXT.md` at the repo root.

### Settled from the SRS, not by the agent

**The professional is a Counselor.** The SRS already says so (§2.3, §5.5); "doctor", "mentor" and "advisor" appeared in conversation and in FR4 but not in the specification's own definitions. Inconsistency surfaced, resolved by the existing document.

**`Booking` is the single term** for the record. "Appointment" and "session record" retired. Agent's call — low stakes, reversible.

### Agent defaults applied (technical, reversible)

| Q | Decision | Why |
| --- | --- | --- |
| Q2 | **45 minutes, global constant** | No one has asked for variable duration; a constant removes duration from every calculation in the booking path |
| Q3 | **Concrete `Slot` rows, no recurring rules.** A "repeat weekly ×4" action just creates four rows | Booking becomes a state change on one row; "I'm away next Tuesday" is deleting a row, not modelling an exception. Recurring rules are a v2 convenience |
| Q4 | **Store UTC instants, always display Africa/Kigali** | Rwanda is UTC+2 year-round, no DST — a constant offset. Sessions are campus-bound, so campus time is the correct frame even for a travelling student |
| Q7 | **Seven topics**, `OTHER` retained | Removing "something else" would force a distressed student to mis-file or abandon the booking |

### Still Alliane's — the model is provisional on these

- **Q5 — cancellation cutoff.** Assumed: **no cutoff for students**, reason required from counselors, optional from students, and cancelling frees the slot. This is a values call about whether a student who cannot face a session an hour before gets punished or trapped.
- **Q6 — how many upcoming bookings a student may hold.** Assumed: **max 2**. This rations scarce help among distressed people. The error copy matters more than the number: it must read "here's when you can book again", never "you've had enough".

### The collision fix that breaks cancellation

Worth recording because it nearly went in unexamined.

The natural way to make instant-confirm booking race-safe (G4) is a unique constraint on `Booking.slotId`: two students click the same slot, one insert wins, the loser gets a constraint violation. Clean, one line of schema.

**It is wrong**, and Q5 is why. If cancelling frees the slot, a second Booking legitimately needs to reference that same Slot — and the unique constraint forbids it. Cancel-and-rebook would fail with an opaque database error. The two requirements are in direct conflict and it would not have shown up until someone cancelled in week 2.

The fix — a conditional update inside a transaction:

```sql
UPDATE Slot SET status = 'BOOKED' WHERE id = ? AND status = 'OPEN';
-- 0 rows affected  → you lost the race, roll back
-- 1 row affected   → the slot is yours, insert the Booking
```

Atomic on both SQLite and Postgres, needs no special isolation level, and survives cancel-and-rebook because `Slot.status` returns to `OPEN` while old Booking rows keep their history. Prisma's partial-unique-index support is not portable enough to express the alternative.

**The loser's experience is a design requirement, not an error code:** "That time was just taken — here are the next three with Dr. Uwase." Ticket 07 owns the screen; the API contract for it belongs to ticket 08.

### Schema sketch

```prisma
enum Role          { STUDENT COUNSELOR ADMIN }
enum SlotStatus    { OPEN BOOKED }
enum BookingStatus { BOOKED CANCELLED COMPLETED }
enum SessionMode   { IN_PERSON VIDEO PHONE }
enum Topic {
  ACADEMIC_STRESS ANXIETY LOW_MOOD RELATIONSHIPS
  FINANCIAL ADJUSTING_TO_UNIVERSITY OTHER
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  fullName     String
  role         Role     @default(STUDENT)
  createdAt    DateTime @default(now())

  counselorProfile CounselorProfile?
  bookings         Booking[] @relation("StudentBookings")
  cancellations    Booking[] @relation("CancelledBy")
}

model CounselorProfile {
  id              String      @id @default(cuid())
  userId          String      @unique
  user            User        @relation(fields: [userId], references: [id])
  bio             String
  photoUrl        String?
  specialisms     String      // comma-separated in v1; a join table is v2
  verifiedAt      DateTime?   // null = created but not yet verified
  defaultMode     SessionMode @default(IN_PERSON)
  defaultLocation String?

  slots Slot[]
}

model Slot {
  id          String           @id @default(cuid())
  counselorId String
  counselor   CounselorProfile @relation(fields: [counselorId], references: [id])
  startsAt    DateTime         // UTC instant; duration is the global 45-min constant
  status      SlotStatus       @default(OPEN)
  createdAt   DateTime         @default(now())

  bookings Booking[]

  @@unique([counselorId, startsAt])   // a counselor cannot double-list one time
  @@index([counselorId, startsAt])
}

model Booking {
  id       String @id @default(cuid())
  slotId   String
  slot     Slot   @relation(fields: [slotId], references: [id])
  studentId String
  student  User   @relation("StudentBookings", fields: [studentId], references: [id])

  topic           Topic
  isUrgent        Boolean       @default(false)
  mode            SessionMode
  locationOrLink  String?
  status          BookingStatus @default(BOOKED)

  cancelledById      String?
  cancelledBy        User?     @relation("CancelledBy", fields: [cancelledById], references: [id])
  cancellationReason String?
  cancelledAt        DateTime?

  createdAt DateTime @default(now())

  @@index([studentId, status])
  @@index([slotId])
}
```

Note the deliberate absences: no `SessionNote`, no free-text field a student can write into, no `Assignment` table linking students to counselors. Each is a decision (G10, G7), not an oversight, and `CONTEXT.md` names all three so they stay absent.

`Slot.startsAt` has no `endsAt` — duration is the global constant from Q2. If Q2 ever becomes per-counselor, this is where it changes.

### The counselor's "students to check on" (G7)

Not a stored concept. One query:

```
bookings where slot.counselorId = me
           and slot.startsAt   >= now
           and status           = BOOKED
    order by isUrgent desc, slot.startsAt asc
```

Urgent-first ordering is why the dashboard mockup in ticket 03 puts the flagged student at 09:00 with a stripe — the sort is the feature, not the badge.

### v1 → v2 seam

Ten minutes spent, as instructed, and the answer is **change nothing**. Assessments and mood entries in v2 both hang off `User.id`, which already exists. There is nothing to anticipate, and adding a nullable `riskScore` now would be exactly the premature accommodation the map's fog note warns about.

## Answer

Resolved 2026-08-13. Alliane delegated the two held decisions after being asked three times to proceed; both are **agent-decided** and flagged here so they can be overturned deliberately rather than discovered later.

**Q5 — cancellation.** No cutoff for students. A Booking keeps its row with `status`, `cancelledBy`, `cancellationReason` and `cancelledAt`; cancelling returns the Slot to `OPEN`. Reason required from Counselors, optional from Students.
*Overturn by:* adding a cutoff check in the cancel handler. Nothing in the schema changes — the decision is one guard clause, which is why it was safe to default.

**Q6 — booking limit.** Maximum **2** upcoming Bookings per Student, counted as `status = BOOKED and slot.startsAt >= now`.
*Overturn by:* changing one constant. The copy is the part that matters and it is specified, not left to implementation: *"You have 2 sessions booked. You can book another once one of them has happened — and if you need help before then, [Need help now]."* Never "limit reached".

Everything else stands as recorded in Progress above: Counselor as the term (from the SRS), `Booking` as the single record name, 45-minute global constant, concrete Slots with no recurring rules, UTC stored / Kigali displayed, seven topics with `OTHER` retained, `CounselorProfile` as a separate table, and no schema changes for the v1→v2 seam.

**The finding that earns its place:** a unique constraint on `Booking.slotId` — the obvious race fix — is incompatible with cancel-and-rebook. Use the conditional `UPDATE ... WHERE status = 'OPEN'` inside a transaction. Full reasoning above.

Glossary at `CONTEXT.md`. Schema sketch above is the contract ticket 08 builds endpoints against.

### Amendment from ticket 05 (2026-08-13)

Account deletion anonymises past Bookings rather than deleting them, so the counsellor's record that a session happened survives while the student's identity does not. Two changes to the schema above:

```prisma
model Booking {
  studentId      String?  // nullable — null once the student deletes their account
  student        User?    @relation("StudentBookings", fields: [studentId], references: [id])
  studentDeleted Boolean  @default(false)
  ...
}
```

Future Bookings are hard-deleted on account deletion and their Slots returned to `OPEN`; past ones keep the row with `studentId = null` and `studentDeleted = true`.

**Consequence for ticket 08:** `/api/counselor/schedule` and `/api/bookings/:id` must render a null student as "Student (account deleted)" rather than crashing on a missing name. Cheap now, a migration later.
