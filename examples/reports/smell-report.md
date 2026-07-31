# Smell Report — orbital

**Score:** 0/10 · OVERPOWERING
**Target:** index.html (with css/tokens.css and css/app.css)
**Files read:** 6 — index.html, css/tokens.css, css/app.css, js/app.js, package.json, dashboard.html
**Verified by:** rendered in a real browser (Playwright, Chromium) against a python http.server bound to port 4183, root confirmed by sentinel fetch; computed values read back from `getComputedStyle`

## TL;DR

All ten tells are present, which is the worst possible result and is rare. The page sells "orbital", and `package.json:5` says orbital is *satellite tasking and imagery delivery for ground teams* — but nothing in index.html mentions satellites, tasking, imagery, ground stations, or capture. The product's own dashboard is full of real nouns (Rotterdam Port, OR-3, Area km², downlink queue) and the landing page in front of it says "Built for scale, designed for humans". This is not a page that needs a restyle; it is a page describing a different, imaginary company.

## Work patterns named first

Scoring depends on this, so it comes before the table.

| Zone | Lines | Pattern | Verdict |
|---|---|---|---|
| Hero | index.html:22-30 | **lead** | Fails. No focal object at all — the biggest thing on screen is a gradient. |
| "Everything you need" | index.html:32-55 | **lead** support, dressed as a catalogue | Three peers, nothing ranked. Not a genuine catalogue — nobody scans three items to find one. Tell 3 scores. |
| "How it works" | index.html:57-79 | **sequence** | Order is the meaning, but it is rendered as an even grid, which is on the sequence pattern's forbidden list. Tell 3 scores. |
| "Simple pricing" | index.html:81-103 | **comparison** | No deliberate winner, no parallel rows, no shared units to read across. Tell 3 scores. |
| Signup | index.html:105-114 | **lead** (single action) | The one zone whose pattern is arguably satisfied. |

No zone is a genuine `catalogue`, so the uniform-cells exemption in `ten-tells.md` does not apply anywhere on this page.

## Heuristic scores

| # | Heuristic | Score | Key finding |
|---|---|---|---|
| 1 | tech gradient | 0 | app.css:46 → tokens.css:7, `linear-gradient(135deg, #6366F1 0%, #A855F7 100%)` as the entire hero field; computed back from the browser as `linear-gradient(135deg, rgb(99,102,241) 0%, rgb(168,85,247) 100%)`. Second gradient on the headline word, app.css:68-73. Third on the dashboard KPI tiles, app.css:167-168. |
| 2 | generic tech hue | 0 | tokens.css:3, `--primary: #6366F1` — Tailwind indigo-500, unmodified. tokens.css:6 `--accent: #A855F7` is purple-500. Named in `ten-tells.md` as the exact literal to look for. |
| 3 | feature tile grid | 0 | index.html:37-53, 61-77, 85-101. Three `.features` grids, all `repeat(3, 1fr)` (app.css:113-117). Measured in the browser at 1280px: **six cards, every one 341x210px**. Not one pixel distinguishes any card from any other. |
| 4 | accent rail | 0 | app.css:120, `border-left: 4px solid #6366F1` on `.card` — measured as `rgb(99,102,241) 4px` on all nine outer cards including the three pricing cards, where a left rail on the recommended plan would have been the one place it meant something. |
| 5 | centered stack | 0 | app.css:48 `.hero { text-align: center }`, app.css:99 `.section { text-align: center }`, app.css:124 `.card { text-align: center }`. Computed `text-align: center` on all five top-level sections. Card *body copy* is centered too, which is the version of this that hurts reading. No element anywhere breaks the axis. |
| 6 | glass and glow | 0 | app.css:52-54, hero badge is `rgba(255,255,255,0.18)` fill over `rgba(255,255,255,0.3)` hairline border on a coloured field. app.css:95 `.btn--ghost` is the same recipe. tokens.css:39 `--shadow: 0 10px 30px rgba(0,0,0,0.08)` is applied to every card and every panel, so all nine cards float at identical elevation and elevation signals nothing. |
| 7 | keyword iconography | 0 | index.html:39 🚀 over "Lightning fast", index.html:44 🔒 over "Enterprise secure", index.html:49 ✨ over "AI powered". Each is the literal noun of the heading directly beneath it. index.html:63,68,73 are 1️⃣2️⃣3️⃣ over Connect/Configure/Launch — number emoji restating a number. |
| 8 | vague copy | 0 | index.html:24 "The powerful platform built for modern teams"; index.html:25 "Seamlessly integrate with your existing workflow… Built for scale, designed for humans"; index.html:34 "Everything you need"; index.html:35 "Powerful yet simple"; index.html:41 "Blazing fast performance that scales". Cover test: the answer to "what does this company do" is "software". `package.json:5` says the real answer is satellite tasking and imagery delivery, and no word of that appears on the page. Also index.html:108 "Join thousands of teams already using orbital" — a volume claim with nothing behind it. |
| 9 | badge and emoji chrome | 0 | index.html:23 `✨ Now with AI` — a pill badge, containing an emoji, above the headline, linked to nothing. index.html:24 `<span class="grad">` puts gradient text on exactly one word. Both live in the first viewport, where `ten-tells.md` says to weight double. |
| 10 | flat rhythm | 0 | app.css:49 and app.css:99, `padding: 96px` on the hero and on every section. Measured section heights at 1280px: **516, 516, 516, 505, 351** — three consecutive sections identical to the pixel. Every section heading is `--text-2xl` (app.css:100). No section is denser, quieter, or louder than its neighbours. There is no peak. |

**0/10. Ten of ten tells present.**

## Priority issues

### P0 — The first viewport belongs to no product, and specifically not to this one

Six tells stack above the fold: the gradient field (1), indigo-500 (2), the centered stack (5), the frosted badge (6), the emoji-and-gradient-word chrome (9), and copy that could be pasted onto any B2B SaaS site without editing (8). `ten-tells.md` says to weight the first screen twice, and this is why. But the specific failure is sharper than genericness: the repository contains a real product with real nouns — `package.json:5` "satellite tasking and imagery delivery for ground teams", `dashboard.html:59-89` with capture IDs, targets like Rotterdam Port and Suez North Approach, satellites OR-1/OR-2/OR-3, area in km², a downlink queue, a delivered/failed status — and the landing page uses none of it. The specifics were not missing. They were three files away.

This is an identity failure, not a cluster of cleanups. The fix is a new lane, not a patch.

**Fix:** `/design deslop` — start from the product nouns in `package.json` and `dashboard.html`, not from the palette.

### P1 — Three sections, three different jobs, one identical grid

"Everything you need" is a `lead` support zone, "How it works" is a `sequence`, and "Simple pricing" is a `comparison`. All three render as `repeat(3, 1fr)` of 341x210px cards with a 4px indigo left rail. A sequence in an even grid destroys the order it exists to convey; a comparison with no broken-out winner is a shrug. Tells 3, 4 and 10 all trace back to this one decision to stamp the same component three times.

**Fix:** `/design deslop`, then `/design relayout` if the structural work needs to go further.

### P2 — Decoration is applied uniformly, so none of it can signal anything

The 4px left rail is on all nine cards. The soft shadow is on all nine cards. The frosted-glass recipe is on both the badge and the ghost button. Elevation, colour and rail are three separate signalling channels, and all three are spent on wallpaper. Meanwhile the pricing section — the one place on the page where "this one is recommended" needs saying — has no signal available, because they are all already in use.

**Fix:** `/design deslop` — give each channel a job or delete it.

## Inspected, not flagged

- `js/app.js` is not part of the smell surface; it is honest, plain code and its comment at line 1 names the real domain ("Data arrives from the tasking API").
- `dashboard.html` was read for product vocabulary only. It has its own tells (gradient KPI tiles at app.css:167, decorative colour on data) but it is not the target of this report.
- The signup zone (index.html:105-114) is the only zone whose work pattern is roughly right: one field, one action, no competing element.
- **Unverified:** whether any of this copy was written deliberately or generated. Scoring treats it the same either way.

## Next

`/design deslop`. Structure and substance before surface — the palette is the least of it.
