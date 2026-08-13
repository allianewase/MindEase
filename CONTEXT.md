# MindEase — domain glossary

The canonical vocabulary for MindEase. Glossary only: no implementation detail, no schema, no decisions. Decisions live in the wayfinder map at `.scratch/v1-spec/map.md` and its tickets.

## Counselor

A trained professional who holds sessions with students. **Not** a doctor and **not** a mentor — MindEase makes no claim of clinical qualification or prescribing authority, and equally does not present counselors as fellow students.

The word is fixed. Earlier drafts used "advisor" (SRS FR4), "mentor" and "doctor" interchangeably; those are retired. A Counselor account can only be created by an Admin, never by self-registration, because the title carries a duty of care that must be verified before anyone acts on it.

## Student

A member of the ALU community who books sessions. Self-registers with an ALU email address. Sees only their own data.

## Admin

Creates and verifies Counselor accounts, and manages users. Not a clinical role.

## Slot

A single bookable 45-minute opening in one Counselor's calendar, at a fixed start time. A Slot is created by the Counselor and exists whether or not anyone books it.

Slots are concrete records, not computed from a recurring rule. "Every Tuesday at 10" is not a thing MindEase stores — it is four separate Slots that happened to be created together.

## Booking

The record created when a Student takes a Slot. One Booking per Slot at a time.

**`Booking` is the only word for this concept.** "Appointment" and "session record" are retired from the domain language. Human-facing copy may still say "your session" — that is interface wording, not a domain term, and it names the event rather than the record.

## Session

The 45 minutes that actually happen between a Student and a Counselor. Deliberately **not** a stored entity — MindEase records that a Booking existed and whether it completed, and holds nothing about what was said. See *Session notes*.

## Topic

A Student's reason for booking, chosen from a fixed list. Never free text. A Topic tells a Counselor what area to prepare for and nothing more.

## Urgent

A flag a Student may set on their own Booking to say this cannot wait. Self-declared: MindEase does not assess or score risk, and no algorithm sets this. It raises the Booking to the top of the Counselor's day.

Distinct from **Crisis**.

## Crisis

Immediate danger, handled entirely outside MindEase by external emergency services and helplines. The crisis path is a set of static contacts reachable at all times, logged in or not. MindEase never handles a Crisis itself — it hands off, and says so plainly.

## Session notes

Clinical records of what was discussed. **MindEase does not have these**, by decision rather than omission. Named here so the absence is deliberate and stays that way: notes carry retention, subject-access and safeguarding obligations the project cannot meet.

## Availability

The set of a Counselor's currently open Slots. A derived view, not a stored entity.

## Caseload

Deliberately **not** a MindEase concept. A Counselor's "students to check on" is derived from who has an upcoming Booking with them; there is no assignment of students to counselors.
