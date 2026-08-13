# 03 — Design system and visual identity

Type: prototype
Status: resolved
Blocked by: —

## Question

What does MindEase look like, and what are the tokens that make every screen look like it belongs to the same product?

G13 fixed the direction — calm blue-green base, warm accent for actions and encouragement, dark mode as a first-class accessibility feature. This ticket turns that direction into something concrete enough to react to and specific enough to build against.

**What it must produce**, as a linked artifact rather than pasted into this file:

- **Colour tokens** in three layers (primitive → semantic → component), with light and dark values that both pass WCAG AA. Dark mode is not a filter over the light palette; the crisis-red in particular has to stay urgent without vibrating on a dark ground.
- **Type scale and font pairing.** One decision to make consciously: whether the body face is a system stack (fast, free, boring) or a webfont (slower first paint, more identity). NFR1 promises a 3-second load on 3G.
- **Spacing scale, radii, elevation.** Rounded and soft was the brief; how rounded is the question.
- **The crisis treatment.** The single most important visual decision in the product. The "Get help now" affordance must be findable in under two seconds by someone who is not reading carefully, and must not look like a marketing CTA. It also must not scream at every user on every screen and become wallpaper they stop seeing.
- **A rendered prototype** — the student home and the counselor dashboard, in both themes, as a throwaway HTML artifact. Not production code, not merged. Something to look at and disagree with.

**The judgement call inside this ticket:** how far to lean warm. Too clinical and a hesitant student doesn't feel invited; too warm and the crisis path reads as casual. The prototype exists to settle that by looking at it rather than arguing about it.

## Notes

Invoke `/ui-ux-pro-max` for the palette, font pairing and style direction, and `/prototype` to build the throwaway. `/ui-styling` for the Tailwind token wiring.

Tailwind is the target (G9), so tokens should land as CSS custom properties consumed by the Tailwind config — that way the dark mode toggle stays one class on `<html>` and FR7.3 comes nearly free.

Selection is the human's, not the agent's. If this produces three directions, they get presented, not chosen.

## Assets

- **Design system prototype** — https://claude.ai/code/artifact/32f05deb-15cb-4320-b6bd-1e3b54b00061
  Source: `.scratch/v1-spec/assets/design-system-prototype.html`. Throwaway; linked, not merged.
- **Contrast verification script** — `C:\Users\hb\AppData\Local\Temp\claude\C--Users-hb\72175868-a265-4700-814a-b358cd69685e\scratchpad\contrast.py`
  Move into the repo as `scripts/contrast.py` when scaffolding — it should be re-run whenever a token changes.

## Progress

Charted the token system, verified every pair, and built the two-screen prototype in both themes. **26/26 contrast pairs pass AA.** One primitive was changed as a result: `ink-500` was `#7D7770`, which scored 4.43 against white — under AA — and was darkened to `#767069` (4.51).

**The structural decision made while building, which was not in the ticket:** the primary action colour is the brand teal, not the warm accent, and **crisis red is the only red in the product** — not the error state, not destructive actions, not validation. This was forced by a collision: with the warm accent on primary buttons, "Book a session" (orange) and "Need help now" (red) sat adjacent in the same warm region of the wheel and competed. Reserving red entirely for crisis makes the crisis pill the single reddest element on any screen, which is what makes it findable by peripheral vision in under two seconds. The cost is that form errors must carry their weight through icon, border and wording rather than colour alone — which WCAG `color-not-only` requires regardless.

`--crisis` is also the one semantic token that does **not** change between light and dark. The pill must look identical in both, because it is the element a user might need to find while their attention is elsewhere.

## Constraint added by ticket 04 (2026-08-13)

Research came back with a finding the crisis page design must honour: **there is no verified Rwandan mental-health-specific 24/7 voice line.** The contacts confirmed 24/7 on official sources (114, 912, 112) are general health and emergency lines; every mental-health-specific option is either unverified (8015) or business-hours only (MindSky 9–18 Mon–Sat).

Four consequences for the crisis page:

1. **Show hours against every entry.** A student who calls a 9–18 line at 3am and gets silence is worse off than one who was told to call 114.
2. **Order by what is open now**, or at minimum visually separate "available 24/7" from "office hours only".
3. **7 Cups gets prominence, not a footnote** — it is the only verified 24/7 mental-health-specific option, and text suits someone who cannot speak aloud.
4. **The crisis page ships in the bundle**, not fetched from the API. It must render logged out and while Render's free tier is asleep.

The prototype's crisis pill is unaffected; this changes the crisis *page*, which the prototype does not yet show. Worth adding a third mockup before this ticket closes.

## Awaiting decision (ticket stays open)

Three calls belong to Alliane, not the agent:

1. **How far to lean warm** — the prototype is the middle setting.
2. **Serif headings or sans throughout** — the serif is the most opinionated call in the system.
3. **System fonts or a webfont** — NFR1's 3-second-on-3G promise versus brand distinctiveness.

When these are answered, record them under `## Answer`, set `Status: resolved`, and add the line to the map's Decisions-so-far.

## Answer

Resolved 2026-08-13. **All three were agent-decided under delegation** — Alliane asked to proceed rather than choosing. These are the three most reversible decisions on the map: each is a token change, not a rewrite.

1. **Warmth — keep the middle setting.** Teal foundation, apricot confined to encouragement, never on a control.
2. **Serif headings — keep.** It is what stops the interface reading as a hospital intake form. Reverting is one token: swap `--font-display` to the body stack at weight 600, and nothing else in the system moves.
3. **System fonts — keep for v1.** NFR1's 3-second-on-3G promise is real and a webfont sits in the critical path. Revisit after deployment when load time can be measured rather than estimated.

Token system, verified contrast (26/26 AA in both themes), type scale, spacing, radii and the Tailwind wiring are as recorded in Progress above and in the prototype.

**The structural decision this ticket produced**, which outranks the three above: **crisis red is the only red in the product.** Primary actions are brand teal; the warm accent never appears on a control. This makes the crisis pill the reddest element on any screen and findable by peripheral vision. Form errors carry their weight through icon, border and wording — which WCAG `color-not-only` requires regardless.

`--crisis` is the one semantic token that does not change between themes.

**Carried forward, not done here:** the crisis *page* needs a mockup honouring the four constraints ticket 04 imposed (hours shown against every entry, ordered by what is open now, 7 Cups prominent, ships in the bundle). That belongs to **ticket 07**, which owns screens, rather than reopening this one.

**Since these were delegated, the cheapest correction path:** look at the prototype, and if the serif or the warmth reads wrong, say so — it is an edit to `tokens.css`, not a redesign, right up until screens are built on top of it in ticket 07.
