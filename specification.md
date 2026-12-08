# Professional website — specification

Nov 29, 2026 · @Marci
Last updated: Dec 2, 2026

## Overview

Personal professional website for Marci Talbot.

Data files are the main files edited regularly by the author. The renderer (`index.html`) fetches them at load time.

**Data files**

- `entities.json` — named entities used for consistent inline hyperlinks across all pages
- `experience.json` — experience entries (education, employment, projects)
- `digitalfootprint.json` — anywhere I appear on the web outside this website
- `about.json` — About me page body text

**Deployment:** GitHub Pages. No build step.

**Pages**

- About me
- My experience
- Digital footprint
- Entities

Only the About me page has a page heading. All other pages rely on the nav label alone.

---

## Last updated date

A "Last updated" date is displayed in the footer of every page. It is set manually in a `meta` object at the top of one of the data files (TBD — author's preference) or as a standalone field in `about.json`. Format: `2 Dec 2026` (day month year, no leading zero, no comma). Label: `Last updated`.

The footer sits below the page content, separated by a dashed line, in small muted text.

---

## Data schemas

### `about.json`

A JSON object with a `paragraphs` array and an optional `meta` object.

**Fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `paragraphs` | string[] | yes | Each string is rendered as a separate `<p>` on the About me page |
| `meta.lastUpdated` | string | no | `YYYY-MM-DD` — rendered in the footer as `D Mon YYYY` (e.g. `2 Dec 2026`) |

To update the About me page, edit `about.json` directly. All `[[key]]` references must exist in `entities.json`.

---

### `entities.json`

A JSON object keyed by category. Each category is an object of entity records keyed by kebab-case id. Keys must be unique across all categories.

Top-level keys beginning with `_` (e.g. `_comment`) are ignored by the renderer.

**Category keys** are plural (e.g. `institutions`, `organisations`). The renderer reads whatever keys are present in the file and displays them under a human-readable heading; a `CATEGORY_LABELS` map in the renderer converts known plural keys to display names. To add a new category, add its plural key to the file and a matching entry to `CATEGORY_LABELS` in `script.js`.

No separator lines between entity items or between entity sections. The spacing between items provides sufficient visual separation.

**Entity record fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | string | yes | Full display name |
| `url` | string | yes | URL the entity links to |
| `short` | string | no | Abbreviated name; used as link anchor text when present |
| `about` | string | no | One-line description; shown on the Entities page and as a tooltip on hover |

Example:

```json
{
  "institutions": {
    "kcl": { "name": "King's College London", "short": "KCL", "url": "https://kcl.ac.uk", "about": "Russell Group university in central London" }
  }
}
```

---

### `experience.json`

A JSON object with a single `entries` array.

**Entry fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Kebab-case unique identifier |
| `title` | string | yes | Role or entry title |
| `tags` | string\[\] | yes | One or more tags from the allowed set; first tag determines type group and colour |
| `orgs` | string\[\] | no | Entity keys of associated organisations (displayed as plain text in the subheading) |
| `start` | string | yes | `YYYY-MM` |
| `end` | string | yes | `YYYY-MM` or `"ongoing"` |
| `descriptor` | string | no | Short summary sentence(s). Supports `[[key]]` links and inline formatting |
| `details` | string | no | Extended detail shown when the detail toggle is on. Supports `[[key]]` links, inline formatting, and `\n` line breaks |

**Allowed tags:** `education` `research` `teaching` `volunteering` `industry` `enterprise` `coursework`

Example:

```json
{
  "entries": [
    {
      "id": "imperial-meng",
      "title": "Design Engineering (MEng)",
      "tags": ["education"],
      "orgs": ["imperial", "dyson-school"],
      "start": "2021-10",
      "end": "2026-10",
      "descriptor": "Four-year integrated master's at the [[dyson-school]], [[imperial]].",
      "details": "Graduated with First Class Honours.\n Completed modules include Computing 1 (**88%**) and Data Science (**86%**)."
    }
  ]
}
```

---

### `digitalfootprint.json`

A JSON array of footprint items. Each item has an `id` field (kebab-case, used internally) in addition to the display fields below. The renderer reads dates from the `date` field only — the `id` is not parsed for date information.

Links are displayed as a vertical list (one per line), not horizontal.

**Item fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string | yes | Kebab-case unique identifier (not displayed) |
| `date` | string | yes | `YYYY-MM` — used for sorting; displayed as `Mon YYYY` (e.g. `Oct 2026`) |
| `title` | string | yes | Title of the item |
| `descriptor` | string | no | Short description. Supports `[[key]]` links and inline formatting |
| `links` | object\[\] | no | Array of `{ "url": string, "label": string }` link objects |

Example:

```json
[
  {
    "id": "2024-03-kcl-lecture",
    "date": "2024-03",
    "title": "Guest lecture at KCL",
    "descriptor": "Invited talk on accessibility research at [[kcl]].",
    "links": [
      { "url": "https://example.com", "label": "Slides" }
    ]
  }
]
```

---

## Field formatting

Applies to `descriptor`, `details`, `about.json` paragraphs, and `digitalfootprint.json` descriptor fields.

### `[[key]]` links

In any supported field, `[[key]]` renders as a hyperlink. The key must exist in `entities.json`; an unrecognised key is left as literal text.

- Anchor text: `short` if present, else `name`
- Opens in a new tab
- Always underlined
- If the entity has an `about` field, it is shown as a native tooltip (`title` attribute) on the link

For a `[[key]]` link to render, the key must be present in `entities.json`. If a key is missing, add it there first — no renderer changes needed.

### Inline formatting (`markdownLite`)

A lightweight subset of Markdown is supported in `descriptor` and `details` fields:

| Syntax | Output |
| --- | --- |
| `**bold**` | **bold** |
| `*italic*` | *italic* |
| `[[key]]` | hyperlink (see above) |

**Gotcha — asterisks in grade notation:** `A*` clashes with the italic syntax. Wrap grades in bold (`**88%, A***`) or leave them unformatted. The italic pattern requires a non-space character on both sides of the asterisks, so a trailing lone `*` is usually safe, but be careful with consecutive grade references.

### Line breaks

In `details` fields, `\n` (a JSON newline character) renders as a paragraph break (`<br>` in HTML). Use it to separate distinct blocks of information — for example, a module list from a personal note.

Example:

```json
"details": "I completed a range of modules: Computing 1 (**88%**), Data Science (**86%**).\n While here I also gained teaching experience."
```

### Emoji

Emoji are supported anywhere in `title`, `descriptor`, or `details` fields and are rendered as-is.

---

## About me page

Heading: "About me".

Body text is loaded from `about.json`. Each string in the `paragraphs` array is rendered as a separate paragraph. Supports `[[key]]` links and `markdownLite` inline formatting.

---

## Experience page

### Views

Two views: "By type" and "Chronological" — in that order — segmented control, content-width, no gaps between segments. Unselected: page background, 1px outline `#BDBDB7`. Selected: `#ECECEA` fill, 1px outline `#BDBDB7`. Flat; no radius.

### Tags / filters

Tags: `education` `research` `teaching` `volunteering` `industry` `enterprise` `coursework`

- One toggle button per tag.
- Default on: `education` `research` `teaching` `volunteering` `industry`
- Default off: `enterprise` `coursework`
- An entry is visible if **at least one** of its tags is toggled on (OR relationship).
- If all tags are off, display: "No entries match the current filters."
- Include "All on" and "All off" controls, on the same line as the tag toggles.
- In "By type" view, assign each entry to its **first** tag only (no duplicates).

Tag chips in the filter row are identical in size and padding to the entry tag chips shown in Chronological view.

### Tag chip visibility

- **Chronological view:** every entry shows its tag chip(s), placed immediately after the title and org subheading, before the descriptor and details.
- **By type view:** entries do not show tag chips; each type group has a section heading with an accent bar (see **Section heading accent bar** in Visual design).

### Detail toggle

- Sits below the filter row in the DOM (after the "All on" "All off" controls).
- Sticky: `position: sticky; top: 0` — pins to the top of the viewport as the user scrolls down.
- Two states: off (default on first visit) / on.
- When on, show `details` fields in addition to `descriptor`.
- Details text has a left bar in the entry's first-tag colour (see **Detail left bar** in Visual design).
- Toggle in place — no re-render.
- Subsequent visits restore the cached state (see **Session state**).

### Layout stability

Controls (view switcher, tag filters, detail toggle) must not cause the main content area to shift when they change state. Specifically:

- Toggling tags or switching views must not change the vertical position of the controls themselves.
- The detail toggle expanding/collapsing details must not shift the sticky toggle bar.
- The entry list container should maintain its top position relative to the controls at all times.

### Sorting (applies within every view and group)

1. Ongoing entries first, sorted by start date descending.
2. Then completed entries, sorted by start date descending.

### Duration

- Months between `start` and `end` (use current date if ongoing). Minimum 1.
- Format: `Nmo` if under 12 months; `Nyr` or `Nyr Nmo` at 12+.
- Shown inline in the date column.
- Start date and end date are stacked (one above the other) to avoid overflow.

### Entry layout

Two-column layout per entry (desktop):

| Column | Width | Content |
| --- | --- | --- |
| Date | ~120px, fixed | Start date, end date (stacked vertically), duration below both |
| Content | Remaining width | Title, org subheading, tag chips (chrono only), descriptor, details (if toggled) |

Date column text: muted grey, `system-ui`, small. Duration sits on a third line below the stacked dates.

### Mobile layout (≤ 540px)

On narrow viewports the two-column entry layout collapses to a single column:

- Date information moves **above** the content block, not beside it.
- Start date, end date and duration are displayed inline on one line, separated by · dots: `Oct 2021 · Oct 2026 · 5yr`.
- All other entry content (title, org, chips, descriptor, details) follows below in full width.
- The view switcher and filter row wrap naturally; no horizontal scrolling.
- Tag chips wrap onto multiple lines as needed.

### Organisation display

- In the entry subheading: plain text, no hyperlink.
- In `descriptor` and `details` fields: hyperlinked via `[[key]]` syntax.

---

## Digital footprint page

Note: "Other places I pop up outside this website."

Entries are sorted by date descending, using the `date` field. The `id` field is not used for sorting or display.

Dates are displayed as `Mon YYYY` (e.g. `Oct 2026`), converted from the `YYYY-MM` stored value.

Links are displayed as a vertical list (one per line), not horizontal.

Format external links as: `fndhope.org ↗`

---

## Entities page

Each entity is displayed as a block with:

1. Entity name (linked) — and `short` label beside it if present
2. `about` text on the line below, in smaller muted text

The `about` text sits **below** the name line, not beside it. It is not right-aligned. Full layout per entity row:

```
[linked name]  [short label if present]
[about text, smaller and muted]
```

Section headings on the Entities page have **no accent bar** and **no left indent** — they align flush with the left edge of the content area, the same as entity names below them.

No separator lines between entity items or between entity sections.

### Entity hover tooltip

When hovering over (or focusing) any entity link — on the Entities page or inline `[[key]]` links anywhere on the site — if the entity has an `about` field, a custom tooltip is shown.

- **Trigger:** hover or keyboard focus. Dismissed on mouse-out or blur.
- **Position:** below the link by default; flips above if the tooltip would overflow the bottom of the viewport.
- **Shape:** max-width `180px` so text wraps to 2–3 lines, giving a roughly square feel rather than a long horizontal strip.
- **Style:** page background (`#f9f9f9`), 1px solid border (`#BDBDB7`), flat (no shadow, no border-radius). Text in the `entity about` size and colour (small, muted). Consistent with the site's flat aesthetic.
- **Accessibility:** the tooltip element has `role="tooltip"` and is linked to the anchor via `aria-describedby`. It is not shown to screen readers as a tooltip if the `about` text is already visible on the page (i.e. on the Entities page itself — only apply `aria-describedby` for inline `[[key]]` links elsewhere).
- No animation.

---

## Error / offline state

If any data file fails to load (network error, 404, or JSON parse failure), the renderer displays a styled error state in place of the page content. The error state must:

- Replace only the main content area, not the nav or header.
- Display a short, friendly message: "Couldn't load the page content. Check your connection and refresh to try again."
- Include a **Refresh** button that calls `window.location.reload()`.
- Use the site's existing typography and colour palette — no red text or browser-default styling.
- Be accessible: the message is in a `role="alert"` region so screen readers announce it.

If only some files fail, the error state is still shown for the whole page (partial data is not rendered).

---

## Visual design

### Layout

- Nav: each item has equal left and right padding. The left edge of the first nav item's **border box** is flush with the left edge of the page content — achieved by aligning the nav with the content area, not by zeroing the first item's left padding.
- Nav active item: flat grey fill `#ECECEA` with a thin darker grey `#BDBDB7` 1px border to give a subtle inset look. No underline.
- Nav hover (inactive items): no change to background colour and no change to text colour. No link colour on hover anywhere in the nav or view-control buttons.
- Keep everything flat: no drop shadows, inner shadows, gradients or 3D effects anywhere (nav, buttons, chips, toggles).

### Footer

- Sits below all page content
- Contains the "Last updated" date in small muted text.
- No other content.

### Section heading accent bar

A vertical bar to the left of each type-group section heading in By-type view on the **Experience page only**.

- Width: 4px. Height: matches the heading cap-height (~1em).
- Colour: the first tag's palette colour for that group.
- No border-radius. Flush left; heading text sits 10–12px to its right.
- Not shown in Chronological view.
- Not shown on the Entities page.

### Detail toggle control

A two-cell rectangular toggle followed by the label "Show details".

- Sits below the filter row; sticky to the top of the viewport on scroll.
- Overall shape: a single rectangle divided into two equal cells by a centre line; no border-radius, no shadow.
- When the switch is on, the rectangle is filled with the link colour `#4d75a2`; when off, it is filled with light grey `#ECECEA`.
- Border: 1px solid `#4d75a2` on the whole rectangle at all times.
- Label "Show details" sits to the right of the rectangle, in body text.
- The entire control (rectangle + label) is the click/tap target.
- Disabled under reduced motion: no transition animation.

### Tag chips

- Identical size and padding whether used as filter buttons or as entry display chips.
- Straight edges, no border-radius, no border, no shadow.
- Small size (`0.85rem`).
- On state (filter) / display state (entry): filled with the tag's palette colour. Dark body text.
- Off state (filter): light grey fill (`#ECECEA`), muted grey text.
- Hover (filter buttons only): a small playful tilt (disabled under reduced motion).

### Typography

| Role | Font | Size | Weight | Style |
| --- | --- | --- | --- | --- |
| Site name | Lora | `1.75rem` | 500 | — |
| Page heading (About me) | Lora | `1.4rem` | 500 | — |
| Section heading (By type, Entities) | Lora | `1.3rem` | 500 | — |
| Entry title | system-ui | `1rem` | 600 | — |
| Body / descriptor | system-ui | `0.85rem` | 400 | — |
| Org subheading | system-ui | `0.85rem` | 400 | — |
| Page note (aside) | system-ui | `0.85rem` | 400 | italic |
| Date column | system-ui | `0.8rem` | 400 | — |
| Tag chips / filter chips | system-ui | `0.75rem` | 400 | — |
| Entity `about` text | system-ui | `0.8rem` | 400 | — |
| Entity name (linked) | system-ui | `0.9rem` | 400 | — |
| Entity `short` label | Lora | `0.82rem` | 400 | italic |
| Footer | system-ui | `0.8rem` | 400 | — |

Line height: `1.6` for body text; `1.3` for headings.

- Do not use DM Sans.
- Use sentence case for all page headings and section headings.
- All inline hyperlinks are underlined.

### Colour

```
Background: #f9f9f9
```

Palette (for reference and tag colours):

```
salmon_red: #e99b95
coral:      #F1A081
peach:      #F6C788
sage_green: #B0D8A8
teal_green: #A1D0C2
mint:       #B3E2D5   (unassigned — reserved for future use)
sky_blue:   #C1DCEA
mid_blue:   #9EC2DF
pink:       #ECB3D0   (unassigned — reserved for future use)
links:      #4d75a2
```

- Tag colours run red to blue in tag order: `education` salmon_red, `research` coral, `teaching` peach, `volunteering` sage_green, `industry` teal_green, `enterprise` sky_blue, `coursework` mid_blue.
- Links: subtle colour (`#4d75a2`), not black, not bold.
- One UI accent only: a subtle blue (selected segment, detail toggle on-state). Tag colours are the only other colour.
- Do not use black as a fill colour anywhere.
- Flat colour only: no gradients, shadows or bevels.

### Separator lines

- A separator sits **between** adjacent items only.
- Never before the first item in a group.
- Never after the last item in a group.
- Two separators must never be adjacent (nothing visible between them).
- Solid lines separate list items. A dashed line is ONLY used below the nav.
- No separator lines on the Entities page (between items or sections).

### Style

Minimal and clean, but with a bit of fun — human-made and slightly scrappy. Prioritise symmetry, alignment of elements and good use of white space and spacing. Prioritise simplicity and accessibility.

---

## Session state

All UI state is persisted in `sessionStorage` under a single key (`marci-state`) so a page refresh restores exactly where the user left off.

| Key | What it stores |
| --- | --- |
| `page` | Current page (hash) |
| `view` | `bytype` or `chrono` |
| `tags` | Array of active tag strings |
| `detailOn` | Boolean — detail toggle state |
| `scroll` | `window.scrollY` at time of last scroll event |

**First visit defaults** (no saved state): detail toggle off; default tags on (`education` `research` `teaching` `volunteering` `industry`); view `bytype`; About me page.

**Scroll behaviour:**

- Scroll position is saved continuously and restored after the first animation frame on page refresh, to avoid conflicting with the browser's own scroll restoration.
- Navigating to a different page (clicking a nav item) resets scroll to 0.

---

## Accessibility

Please prioritise accessibility — e.g. colours, screen-reader compatibility.
A large amount of the audience will likely have various disabilities e.g. Motor Disabilities, FND, and potentially Aphasia or RSI — so please help keep accessible.

We also want the HTML and CSS to feel accessible and interpretable for developers — especially since many people with accessibility needs may depend on accessible code.

### Code readability and editability

This is a first-class requirement, not an afterthought. The site may be inspected by a developers who may have accessibility needs, so the code must be as easy to read, navigate and edit as possible — minimising the effort needed to make a change.

**Principles:**

- **One thing per place.** Each concern lives in one file and one place within that file. Colours in CSS variables. Layout in CSS. Behaviour in JS. No inline styles except where dynamically set by JS (e.g. tag colours). No logic in HTML.
- **Named, not magic.** Every colour, size and z-index is a named CSS custom property (`--tag-education`, `--border`, etc.), not a raw value scattered across the file. A designer should be able to retheme the site by editing the `:root` block alone.
- **Short functions.** JS functions do one thing and are short enough to read in one screen. No functions longer than ~30 lines. Shared logic is extracted and named clearly.
- **Comments at boundaries.** Each logical section in every file has a short comment header (e.g. `/* --- Tag chips --- */`). Comments explain *why*, not *what*. No redundant comments that just restate the code.
- **Generous whitespace.** Blank lines between rules in CSS, between functions in JS. Never cramped.
- **Predictable structure.** CSS follows a consistent top-to-bottom order: reset → variables → global → layout → components → pages → responsive. JS follows: constants → state → data fetching → rendering helpers → page renderers → event wiring → boot.
- **No cleverness.** Prefer explicit, readable code over clever one-liners. A developer returning after six months should be able to understand any line without decoding it.
- **Minimal dependencies.** No frameworks, no build tools, no npm. Vanilla HTML, CSS and JS only. The fewer moving parts, the easier it is to edit a single file and see the result.

---

## Output

Keep HTML, CSS, and JS in separate files. Prioritise simplicity and readability so styling and layout are easy to tweak later.

Deliver:

- Implementation notes table: a record of every place the spec was silent and a judgment call was made, in the format:

| Area | Decision made | What to specify instead |
| --- | --- | --- |
| ... | ... | ... |


- `index.html`
- `style.css`
- `script.js`
