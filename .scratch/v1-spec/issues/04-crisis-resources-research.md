# 04 — Verified crisis resources for Rwanda and ALU

Type: research
Status: resolved
Blocked by: —

## Question

What are the **real, currently-working** crisis and mental health contact points that MindEase's crisis page will list?

This is the only ticket on the map whose answer must come from outside the working directory, and it is the ticket with the highest cost of being wrong. A placeholder phone number on a crisis page is worse than no crisis page, because it converts someone's decision to reach out into a dead line.

**What to find, with a source for each:**

- **Rwanda national mental health / suicide prevention line** — number, hours (24/7 or not), languages, cost to the caller. Rwanda Biomedical Centre's mental health division and the national health line are the places to start.
- **Emergency services** for Rwanda — police and ambulance, and which one to call for a psychiatric emergency.
- **ALU's own counseling / wellbeing provision** — whether the Kigali campus has an in-house counselor or wellbeing office, contact route, and hours. If it does not, that is itself a finding worth recording, because it changes what the crisis page can honestly promise.
- **Nearest hospital with a psychiatric unit** to ALU Kigali — CARAES Ndera is the likely answer; confirm.
- **An international text/chat fallback** that works from Rwanda for students who cannot or will not speak on a phone.

**For each result, record:** the number or URL, what it actually is, hours, language, and the source you verified it against, with a date. Anything you could not confirm gets recorded as unconfirmed rather than quietly included.

**Also answer:** is there any contact here that is *not* 24/7? If so, the crisis page needs a design answer for 3am, and that constraint goes back to ticket 03.

## Notes

AFK. Resolvable by a `/research` subagent, or inline with web search.

The written output belongs in the spec, not in this file — link it. But the numbers themselves are the deliverable, and they should be re-verified before the app is shown to any real student, because this is the kind of fact that rots.

**A finding that would change the map:** if it turns out no reliable Rwandan crisis line exists, "crisis support" in v1 may have to mean something different — routing to a named counselor rather than a hotline — and that reopens G6.

## Answer

Researched 2026-08-13 by desk research only. **Not one of these numbers has been dialled.** That limitation is the most important sentence in this ticket — see "What this research cannot do" below.

### Tier A — confirmed on official government or hospital sources

| Contact | What it is | Hours | Source |
| --- | --- | --- | --- |
| **114** | Rwanda health call centre (RBC / Ministry of Health). Listed by MoH as its emergency contact. Route for a mental health crisis. | Stated 24/7 | `moh.gov.rw` footer, "Emergency: 114 or 912" |
| **912** | Ambulance / SAMU | 24/7 | `moh.gov.rw`; Rwanda National Police |
| **112** | All emergencies (police) | 24/7 | Rwanda National Police |
| **2575** | CARAES Ndera Neuropsychiatric Hospital, toll free | Not stated | `nderahospital.rw` |
| **+250 788 827 364** / **+250 781 447 928** | CARAES Ndera direct lines | Not stated | `nderahospital.rw` |
| **ndera.hospital@moh.gov.rw** | CARAES Ndera email | — | `nderahospital.rw` |

CARAES Ndera is the national neuropsychiatric referral hospital, Ndera Sector, Gasabo District — roughly 17km from Kigali city centre. It is the right answer for "nearest hospital with a psychiatric unit" to ALU Kigali.

### Tier B — reported by credible press and helpline directories, NOT confirmed on an official source

| Contact | What it is | Hours | Confidence |
| --- | --- | --- | --- |
| **8015** | Rwanda's first dedicated suicide prevention helpline, run by the "Mental Health First" initiative (founder Samuel Munderere). Reported free, confidential, 24/7. | Reported 24/7 | **Medium-low.** Reported by The New Times and helpline aggregators. Launch coverage appears to date from ~2021 and I found **no confirmation on any 2026 government page**. A five-year-old NGO helpline may no longer be staffed. |
| **+250 788 304 782** | MindSky Rwanda — youth mental health and suicide prevention, aimed at adolescents and young adults | **9:00–18:00, Mon–Sat** | Medium. Aggregator listing only. |

### Tier C — non-phone fallback, for students who cannot or will not call

| Contact | What it is |
| --- | --- |
| **7cups.com** | Free, anonymous text chat with trained volunteer listeners, 24/7, operating in 189+ countries. Web-based, so it works from Rwanda without a local number. The best fit for a student who does not want to speak aloud in a shared room. |
| **befrienders.org** | Global directory of 349 emotional support centres; useful as a "find help where you are" link for ALU's non-Rwandan students. |

### ALU's own provision — **not verified, and this is a gap**

ALU does operate a **Wellness Center** staffed by qualified counsellors, described as part of Student Life, and ALU has a published safeguarding policy. But **no public contact route, email, phone or hours could be found** for it. The ALU Rwanda campus address is Kigali Heights, 2nd floor, KG 7 Ave, Kigali.

This matters more than it looks. If MindEase's crisis page says "contact ALU's Wellness Center" without a working route, it fails in exactly the way this ticket exists to prevent. Alliane is a student there and can settle this in a day — it is the single highest-value follow-up on this ticket.

### The finding that changes the design

The ticket asked: *is there any contact here that is not 24/7?*

**Yes, and it is worse than that.** Sorting by what is actually verified:

- The contacts confirmed 24/7 on official sources — **114, 912, 112** — are *general* health and emergency lines, not mental-health-specific.
- Every **mental-health-specific** option is either unverified (8015) or explicitly **business hours only** (MindSky 9–18 Mon–Sat; ALU Wellness Center presumably term-time office hours).

So for a distressed ALU student at 3am, the honest set is: a general health line, an ambulance, the police, and an international text chat. **There is no verified Rwandan mental-health-specific 24/7 voice line.**

This does not reopen G6 — a crisis page is still the right v1 answer, and 114/912 are real, staffed, and appropriate. But it constrains the design in a way ticket 03 must honour:

1. The crisis page **must show hours against every entry**. A student who calls a 9–18 line at 3am and gets nothing is worse off than one who was told to call 114.
2. It should **order entries by what is open now**, or at minimum visually separate "available 24/7" from "available in office hours".
3. **7 Cups earns a prominent place**, not a footnote — it is the only verified 24/7 mental-health-specific option, and text suits someone who cannot speak freely.
4. The page must work **logged out and offline-ish** — these are static facts and should be in the bundle, not fetched from the sleeping Render backend.

### What this research cannot do

Desk research establishes that these numbers were published. It cannot establish that they ring, that anyone answers, or that they answer in Kinyarwanda, French and English. **8015 in particular should be treated as unproven until dialled.**

`findahelpline.com` returned HTTP 403 to automated fetching, so its Rwanda listing was only read through search-result summaries rather than directly — a second-hand source, noted as such.

This is why ticket **11 — Verify every crisis contact by calling it** now exists. No crisis number ships to a real student before that ticket closes.

**These facts rot.** Re-verify before any real student sees the app, and put a "last verified" date on the crisis page itself so the staleness is visible rather than invisible.

### Sources

- [Rwanda Ministry of Health](https://www.moh.gov.rw/news-detail/rwanda-celebrates-suicide-prevention-day) — 114 / 912
- [Ndera Neuropsychiatric Teaching Hospital](https://www.nderahospital.rw/overview) — 2575 and direct lines
- [Rwanda National Police emergency numbers](https://x.com/Rwandapolice/status/1075397406345314304) — 112 / 912 / 111 / 116
- [The New Times — new suicide prevention helpline](https://www.newtimes.co.rw/article/189315/News/new-suicide-prevention-helpline-how-it-works) — 8015
- [Find A Helpline — Rwanda](https://findahelpline.com/rw) — 8015, MindSky (read via search summaries; direct fetch 403)
- [7 Cups](https://www.7cups.com/) — free 24/7 anonymous text chat
- [Befrienders Worldwide](https://befrienders.org/) — global centre directory
- [ALU — study at ALU](https://www.alueducation.com/home/study-at-alu/) — Wellness Center exists; no contact route published
