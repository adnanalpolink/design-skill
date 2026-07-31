# Review Report — orbital

**Score:** 3/10 · ROUGH
**Target:** index.html (with css/tokens.css and css/app.css)
**Files read:** 6 — index.html, css/tokens.css, css/app.css, js/app.js, package.json, dashboard.html
**Verified by:** flow driven in a real browser (Playwright, Chromium) against a python http.server bound to port 4183, root confirmed by sentinel fetch — filled the email field, clicked submit, tabbed the whole page, and read the DOM back after each step

## TL;DR

The page is tidy and renders cleanly on a desktop, which is the only reason it is not a 2. Everything under that surface is unfinished: the primary conversion action changes nothing measurable when clicked, all eight focusable elements report `outline-style: none` when focused, and nothing on the page says what orbital does. `package.json:5` says it is satellite tasking and imagery delivery for ground teams; the page says "Built for scale, designed for humans". Character and states are the dimensions driving the number.

## Register and work pattern

**Register: voice.** This is a marketing surface where the reaction on arrival is the deliverable. Expression is allowed to lead, which makes the total absence of a point of view a bigger failure here than it would be on `dashboard.html`.

**Work patterns:** `lead` (hero), `lead` support (features), `sequence` (how it works), `comparison` (pricing), `lead` (signup). Three of the five zones render as the same even three-column grid, so three different jobs are being done by one component.

**Primary flow reviewed:** land on the page → work out what orbital is and whether it is for me → take the conversion action (hero CTA or the email form at index.html:109-112).

## Dimensions

| Dimension | Score | What would move it |
|---|---|---|
| Clarity of purpose | 2 | Name the category in the first sentence. A reader who reaches the footer still does not know this is satellite imagery. The nouns exist in `package.json:5` and `dashboard.html:59-89` and none of them appear here. |
| Hierarchy | 3 | One focal object instead of a gradient. Measured at 1280px, six feature cards are all exactly 341x210px and three sections are 516px tall to the pixel — nothing is ranked above anything. Give the strongest feature real space and demote the rest. |
| Craft | 4 | The spacing scale is consistent and the markup is clean, but `h2` and `h3` both compute to 20px (a 1.00 ratio, 1.3 is the floor) and 17 distinct hex literals are hardcoded while the token file they duplicate is referenced almost nowhere. Migrate the literals onto the tokens and separate the two heading steps. |
| Character | 1 | Any single decision that could only belong to this product. Right now the hue is Tailwind indigo-500 unmodified (tokens.css:3), the hero is a 135° two-hue gradient, and the icons are 🚀🔒✨. Nothing here was chosen; it was defaulted to. |
| States and edges | 1 | Give the email form a focus ring, an error message, a pending state, and a confirmation. Observed: filled `ops@example.com`, clicked submit, and `document.body.innerText.length` was 1269 before and 1269 after — the interface did not react at all. |
| Accessibility | 2 | Restore focus rings (all 8 tab stops report `outline-style: none`), stack the layout under 640px (547px of content in a 390px viewport), lift `#9CA3AF` body copy off 2.54:1, and give the nav links a 44px hit area instead of the measured 19px. |

Overall is the honest weighted read, not the mean. Character at 1 and states at 1 are what hold it at 3: a marketing page whose entire job is to make an impression and convert has no impression and no conversion path. Craft at 4 and a clean desktop render are what keep it off 2.

## Walkthrough

| Stage | Reads as | Note |
|---|---|---|
| arrive | breaks | Nothing in the first screen names the product category. The largest element by area is a gradient. Cover the logo and the answer to "what is this" is "software". |
| promise | breaks | "Seamlessly integrate with your existing workflow", "Built for scale", "Powerful yet simple" (index.html:25, 35). No claim on the page is checkable, so none can be believed or disbelieved. |
| act | breaks | Two hero buttons of near-identical size — measured 178x48 and 182x48 — sit side by side and both point at `href="#"` (index.html:27-28). Neither is obviously first, and neither goes anywhere. |
| respond | breaks | Filled the email field with a valid address and clicked submit. `.signup` outerHTML length 195 before and 195 after; body text length 1269 before and 1269 after. The button does not even lose focus visibly, because `outline-style` reads `none` while it is focused. |
| wait | unverified | No asynchronous path exists on this page to exercise. `onsubmit="return false;"` (index.html:109) and the `preventDefault` at js/app.js:21 mean nothing is ever in flight, so the wait state could not be reached and is not counted as passing. |
| succeed | breaks | There is no success state. Submitting a valid address produces no confirmation, no message, and no DOM change. A visitor cannot tell whether they signed up. |
| fail | breaks | Submitted `not-an-email`: `input.validity.valid` reads `false`, but there is no in-page error message (body text length unchanged at 1269) and no `aria-invalid` attribute. Whether the browser's own validation bubble appeared was not captured, so the only claim made here is that the page itself says nothing. |
| resolve | breaks | After the action there is no next step and no path back. The footer (index.html:117) is a copyright line with no links. |

## Priority issues

### P0 — The page never says what the product is

Seven of eight story stages break, and `arrive` and `promise` are why. `package.json:5` describes orbital as "Satellite tasking and imagery delivery for ground teams". `dashboard.html:59-89` is full of the real vocabulary: capture IDs, targets named Rotterdam Port and Suez North Approach, satellites OR-1 through OR-3, area in km², a downlink queue, delivered and failed statuses. `js/app.js:1` even comments "Data arrives from the tasking API". The landing page in front of all of that describes a generic B2B platform. This is not a copy-polish problem; the page is currently advertising a company that does not exist.

**Fix:** `/design deslop` — rebuild the copy from the product nouns already in the repository, and mark anything not in the repository as `[NEEDS: ...]` rather than inventing it.

### P1 — The conversion action is decorative

The one thing this page exists to do is capture a signup, and the signup does nothing. Both hero CTAs are `href="#"`. The email form has no focus ring, no validation message, no pending state and no confirmation, and was observed producing zero DOM change on a valid submit. Between that and the invisible focus on all 8 tab stops, a keyboard user cannot complete the flow and a mouse user cannot tell whether they did.

**Fix:** `/design interaction` — the nine control states and the five view states, starting with focus and error.

### P2 — Three jobs, one component

The features zone, the "how it works" sequence and the pricing comparison all render as `repeat(3, 1fr)` of identical cards. A sequence in an even grid destroys the order it exists to convey. A pricing comparison with no broken-out recommendation gives the reader no help choosing, which is the entire job of that zone.

**Fix:** `/design relayout` after deslop, if the structural work needs to go further than deslop takes it.

## Inspected, not flagged

Things a treatment mode should leave alone:

- The spacing scale in `tokens.css:30-36` is coherent and the page applies it consistently. The problem is that everything is 96px, not that the scale is wrong.
- The markup is genuinely clean: semantic `nav`/`header`/`section`/`footer`, no div soup, no duplicate ids, every in-page anchor resolves, every local asset exists (`verify_static.py`, 20 checks).
- `js/app.js` is honest, small, and reads well. It is not the problem.
- The 1120px container and 640px hero paragraph measure are reasonable; the hero paragraph computes to 640px at 18px, roughly 66ch, inside the 60-76ch target.
- `contrast.py --css` confirms all 12 colour tokens are inside the sRGB gamut. The values are safe; the pairings and the wiring are not.
- **Unverified:** hover and active appearance of any control (read from source only, not exercised); whether the browser's native validation bubble renders on invalid submit; anything behind `fetch('/api/captures')` (js/app.js:5), since no API server exists.

## Next

`/design deslop` — it is the only mode that addresses the P0, and it will pull the P2 structure work with it.
