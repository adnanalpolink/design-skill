# Checkup Report — orbital

**Score:** 3/10 · UNSAFE TO SHIP
**Target:** index.html (plus css/tokens.css and css/app.css, which it owns and shares with dashboard.html)
**Files read:** 6 — index.html, css/tokens.css, css/app.css, js/app.js, package.json, dashboard.html
**Verified by:** rendered in a real browser (Playwright, Chromium) against a python http.server bound to port 4183, root confirmed by a sentinel file fetched over HTTP; plus `contrast.py` and `verify_static.py` from the skill's scripts directory

## TL;DR

Four criticals, and they are not cosmetic: the focus ring is removed globally with no replacement, the page overflows its viewport by 157px at 390px wide, the body-support text sits at 2.54:1 against white, and the token file is decorative — `--primary` is referenced zero times while `#6366F1` is pasted raw three times. Fix the token layer first, because every colour repair after it is otherwise N separate edits. Nothing here is safe to keep building on until focus and overflow are back.

## Vitals

| Vital | Status | Observed |
|---|---|---|
| Contrast | critical | Section subheads and card body `#9CA3AF` on `#FFFFFF` = **2.54:1, needs 4.5:1** (app.css:107, app.css:127, app.css:148, app.css:156). Hero paragraph white at 0.9 opacity over the hero gradient computes to **3.95:1 at the indigo end, 3.49:1 at the violet end, needs 4.5:1** (app.css:74 over app.css:46). Gradient headline word "powerful" computes **2.91:1 (`#FDE68A`) and 1.91:1 (`#FCA5A5`) against the gradient midpoint `#7E76F4`, needs 3:1 at 48px** (app.css:68-73, index.html:24). White on the primary button `#6366F1` = **4.47:1, needs 4.5:1** (app.css:93). |
| Focus visibility | critical | `outline: none` on `a, button, input, select, textarea` with no replacement rule anywhere (app.css:13-19). Grep for `:focus-visible` across all files returns nothing. Focused the hero button in the browser and read back `outline-style: none`, `box-shadow: none` — the ring is genuinely invisible, not just absent from source. |
| Touch targets | critical | Nav links measured **52x19, 80x19, 42x19, 67x19 px; minimum is 44x44** (index.html:15-18, styled app.css:36-41 — font-size only, no padding). Buttons measure 48px tall and pass. |
| Responsive integrity | critical | At a 390px viewport the document `scrollWidth` measures **547px against a 390px viewport — 157px of horizontal overflow**. `.features` computes to `159.4px 164.0px 151.4px`, still three columns, because `grid-template-columns: repeat(3, 1fr)` has no breakpoint (app.css:113-117). There is no `@media` rule in any file in the project. |
| Type hierarchy | warning | `h2` and `h3` both compute to **20px — a 1.00 ratio, minimum is 1.3** (app.css:100 and app.css:105, sourced from tokens.css:24 `--text-2xl: 20px` and tokens.css:23 `--text-xl: 20px`, which are the same value under two names). Body 16px to h2 20px is **1.25, still under 1.3**. Signup input is **14px, minimum is 16px** or mobile Safari zooms the page on focus (app.css:141). |
| Color system | critical | **17 distinct hex literals and 3 distinct rgba literals** across app.css, index.html, dashboard.html. The token layer exists but is not consumed: `var(--primary)` **0 references** against `#6366F1` **3 raw**; `var(--gray-400)` **0** against `#9CA3AF` **8 raw**; `var(--gray-200)` **0** against `#E5E7EB` **9 raw**; `var(--gray-900)` **0** against `#111827` **6 raw**. `contrast.py --css css/tokens.css` reports 12 colour tokens, **0 out of gamut**, so the values themselves are fine — the wiring is not. |
| Control states | critical | The primary conversion control (index.html:109-112) has no focus ring (see above), no disabled, no loading, no error, and no success state. `onsubmit="return false;"` means pressing "Get started" produces no observable change at all. `.btn--primary` has a hover (app.css:94); `.btn--ghost` has none (app.css:95), so one of the two hero buttons is inert on hover. `transition` computes to `all` with no duration, so every state change is instantaneous. |
| View states | n/a | index.html has no data-driven region. The captures table that needs empty/loading/error lives in dashboard.html:57 and js/app.js:4-17, outside this target. |
| Motion | warning | Nothing on index.html animates and no layout property is animated, so there is no violation on this page. But the stylesheet it loads ships `@keyframes spin` with **no `prefers-reduced-motion` guard** (app.css:212-213); `verify_static.py` flags it. index.html is clean by omission, not by design. |
| Dark mode | n/a | Not implemented. No `prefers-color-scheme` rule exists in any file. |

Statuses scored: 4 critical (0 each), 2 warning (0.5 each), 2 n/a (1 each), 0 healthy. Total 3.0, rounded down to **3/10**. Two or more criticals forces UNSAFE TO SHIP regardless of the number.

What a 7 would look like: token layer actually consumed, focus rings restored, no horizontal overflow at 390px, and body-support text at or above 4.5:1. Type and motion could stay as warnings and the score would still reach 7.

## Priority issues

Ordered by dependency first, then severity. The dead token layer is not the most severe finding, but it comes first because the contrast repair below is one edit if tokens are live and roughly twenty if they are not.

### P0 — The token file looks like a system and is not one

`tokens.css` declares 12 colour tokens; `app.css` consumes almost none of them. `--primary` has zero `var()` references while `#6366F1` is pasted raw at app.css:42, app.css:93 and app.css:120. `--gray-400` has zero references while `#9CA3AF` appears eight times. Anyone changing the brand colour by editing `tokens.css` will change nothing visible and will believe they did. Every colour fix below multiplies by the number of raw literals until this is repaired.

**Fix:** `/design tokenize` — migrate the raw literals onto the existing tokens before touching any colour value.

### P1 — Keyboard users cannot see where they are

`app.css:13-19` removes the outline from every interactive element on the site and never replaces it. Confirmed in the browser: focusing the hero CTA leaves `outline-style: none` and `box-shadow: none`. There are 8 focusable elements on index.html and the focus position is invisible on all of them. A keyboard or switch user cannot operate this page. Compounding it, the nav links measure 19px tall against a 44px minimum, so the same elements are also the hardest to hit with a thumb.

**Fix:** `/design interaction` — add a `:focus-visible` ring and give the nav links real padding.

### P2 — The page does not fit a phone

At 390px the document measures 547px wide, so 157px of the page is off-screen and the reader has to pan horizontally through every section. The cause is a single unconditional `repeat(3, 1fr)` at app.css:113 with no `@media` anywhere in the project. Card content compresses to 151-164px columns rather than stacking.

**Fix:** `/design responsive` — recompose the grid rather than shrinking it.

### P3 — Support text is unreadable and the primary button misses by a hair

`#9CA3AF` on white is 2.54:1 and it carries every section subhead, every card description, the input placeholder and the footer — roughly half the words on the page. Needs 4.5:1. The hero paragraph computes to 3.95:1 at best against its own background, and the gradient word in the headline falls to 1.91:1 against the middle of the hero gradient where 3:1 is the floor for 48px type. White on `#6366F1` at 4.47:1 misses the 4.5:1 threshold by 0.03.

**Fix:** `/design recolor` — after tokenize, so it is one edit per token.

## Inspected, not flagged

- `contrast.py --css css/tokens.css`: 12 colour tokens, **0 out of gamut**. The palette is sRGB-safe; the problem is which pairs it is used in, not the values.
- `verify_static.py .`: 20 checks, 4 failing. Nothing dangling — braces balance, every `var()` resolves, every local asset exists, every in-page anchor resolves, every JS id lookup resolves, no duplicate ids. The four failures are the placeholder-as-label pair, the focus ring, and the unguarded animation, all already counted above.
- Body text `#374151` on white measures 10.31:1 and nav links `#6B7280` on white measure 4.83:1. Both pass.
- The dashboard's status chips `#16A34A` / `#DC2626` are a **deuteranopia risk — separability distance 0.109, marginal** per `contrast.py --cvd`. Not counted against index.html because they do not appear on it, but they will bite on dashboard.html.
- **Unverified:** hover and active appearance of `.btn--ghost` and the nav links were not exercised in the browser; read from source only. Print styles, screen readers, and any state behind `js/app.js`'s `fetch('/api/captures')` were not reachable — there is no API server.

## Next

`/design tokenize` to make the token layer real, then `/design recolor` and `/design responsive`. Run `/design smell` alongside: the vitals above say the page is broken, not that it is anonymous, and it is also anonymous.
