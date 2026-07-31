# Examples

A real before and after. Nothing here is mocked up for the README.

## What this is

`before/` is a deliberately generic static site for a fictional satellite-tasking
product called *orbital*. It was built as a test fixture, so the defects in it are
planted and known:

| Planted defect | Where |
|---|---|
| Indigo `#6366F1` as the brand color | `css/tokens.css:3` |
| 135deg two-hue gradient hero | `css/tokens.css:7`, `css/app.css` |
| `text-align: center` on every section | `css/app.css` |
| Three identical card grids, one per section | `index.html` |
| Emoji as feature icons | `index.html` |
| Vague copy that fits any product | `index.html` |
| Accent rail on every card | `css/app.css` |
| Pill badge chrome | `index.html` |
| Card nested inside a card | `index.html` pricing |
| `outline: none` on all controls, no replacement | `css/app.css:13-19` |
| Form inputs at 14px (triggers iOS Safari zoom) | `css/app.css`, `dashboard.html` |
| Icon buttons at 32x32 | `css/app.css` |
| `--text-xl` and `--text-2xl` both 20px | `css/tokens.css` |
| Body text at 2.54:1 contrast | `#9CA3AF` on white |
| Gradient fill on KPI tiles | `css/app.css` |
| Numeric column left-aligned | `css/app.css` `td.num` |
| No empty, loading or error state anywhere | `js/app.js` |
| Unguarded spin animation | `css/app.css` |
| 12 color tokens, 10 of them never referenced | `css/tokens.css` |

The fixes were **not** scripted. Each `after-` directory is the unedited output of
one agent run against `before/`.

## Directories

| Path | What produced it |
|---|---|
| `before/` | the fixture |
| `after-landing/` | `/design deslop index.html` |
| `after-dashboard/` | freeform: *"the dashboard page looks like every other admin template ive seen and theres no loading or empty state anywhere. can you make it feel production ready"* |
| `reports/` | the three audits `deslop` generated before it touched anything |

## Viewing them

They are static files with no build step.

```bash
cd examples/before        && python -m http.server 8000   # then open localhost:8000
cd examples/after-landing && python -m http.server 8001
```

The reports in `reports/` open directly in a browser. Start with `smell-report.html`,
which scored the fixture **0/10 OVERPOWERING** with all ten generic tells present.

## Reading the after

Two things are worth looking for, because they are what the skill adds over an
agent working unaided.

**The comments explain the decision, not the code.** The hero in `after-landing`
opens with:

```html
<!-- Work pattern: lead. One focal object (the capture table) against a reading
     edge on the left. The field is flat, not a gradient, because the capture
     record is the subject and a gradient behind it would compete with it. -->
```

**The gaps are marked, not filled.** Search `after-landing/index.html` for
`NEEDS:` and you will find 17 of them. The page needed concrete numbers, the real
ones were not in the repository, so the skill marked every gap rather than
inventing a plausible figure. That is rule 4, and it is the behavior that most
separated this skill from an unaided run in testing.

## A caveat about the dashboard example

`after-dashboard/` ships with fixture data and says so on screen ("Demo data — API
not connected"). Its five view states are driven by a marked `?state=` switch,
because there is no backend to fail. That switch is a demo affordance for
exercising the states, not something you would ship. The run flagged it as such.
