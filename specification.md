# Professional website — specification

Nov 29, 2026 · @Marci

## Overview

Personal professional website for Marci Talbot.

Data files are the only files edited regularly by the author. The renderer (`index.html`) fetches them at load time.

**Data files**

- `entities.json` — named entities used for consistent inline hyperlinks across all pages
- `experience.json` — experience entries (education, employment, projects)
- `digitalfootprint.json` — anywhere I appear on the web outside this website

**Deployment:** GitHub Pages. No build step.

**Pages**

- About me
- My experience
- Digital footprint
- Entities

Only the About me page has a page heading. All other pages rely on the nav label alone.

## Data schemas

### `entities.json`

A JSON object keyed by category. Each category is an object of entity records keyed by kebab-case id. Keys must be unique across all categories.

Top-level keys beginning with `_` (e.g. `_comment`) are ignored by the renderer.

**Entity record fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | string | yes | Full display name |
| `url` | string | yes | URL the entity links to |
| `short` | string | no | Abbreviated name; used as link anchor text when present |
| `about` | string | no | One-line description shown on the Entities page in smaller grey text |

**Categories:** `institution` `department` `degree` `group` `people` `programme` `role` `organisation`

Example:

```json
{
  "institution": {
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

A JSON array of footprint items.

**Item fields**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `date` | string | yes | `YYYY-MM` |
| `title` | string | yes | Title of the item |
| `descriptor` | string | no | Short description. Supports `[[key]]` links and inline formatting |
| `links` | object\[\] | no | Array of `{ "url": string, "label": string }` link objects |

Example:

```json
[
  {
    "date": "2024-03",
    "title": "Guest lecture at KCL",
    "descriptor": "Invited talk on accessibility research at [[kcl]].",
    "links": [
      { "url": "https://example.com", "label": "Slides" }
    ]
  }
]
```

## Field formatting

Applies to `descriptor`, `details`, and `digitalfootprint.json` descriptor fields.

### `[[key]]` links

In any `descriptor` or `details` field, `[[key]]` renders as a hyperlink. The key must exist in `entities.json`; an unrecognised key is left as literal text.

- Anchor text: `short` if present, else `name`
- Opens in a new tab
- Always underlined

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
"details": "I completed a range of modules: Computing 1 (**88%**), Data Science (**86%**).
 While here I also gained teaching experience."
```

### Emoji

Emoji are supported anywhere in `title`, `descriptor`, or `details` fields and are rendered as-is.

## Entities page

Note: "Named entities referenced across this website."

- Display as a flat vertical list, grouped by category.
- Do not display the internal entity keys.
- `name` is the linked display text.
- `short` name is shown inline after the name in a differentiated font (Lora serif, small italic) where present.
- `about` is shown below on a new line in a smaller grey font.

### `[[key]]` links in other pages

See **Field formatting** for the full `[[key]]` syntax. Any key added to `entities.json` immediately becomes available for use in `[[key]]` links across all pages — no renderer changes needed.

## About me page

Heading: "About me".

Body text (render `[[key]]` links as per Field formatting):

> I am currently a PhD student in the \[\[kcl-informatics\]\] at \[\[kcl\]\], funded by \[\[drive-health\]\].
>
> I am supervised by \[\[tim-neate\]\], and co-supervised by \[\[seray-ibrahim\]\].
>
> I previously graduated from \[\[imperial\]\] with a first class honours in \[\[design-engineering\]\] from the \[\[dyson-school\]\].

## Experience page

### Views

Two views: "Chronological" and "By type" — use segmented control style (content-width, no gaps between segments). Colours should be: background colour when not filled, and a 1px grey outline #BDBDB7 and when selected use #ECECEA

### Tags / filters

Tags: `education` `research` `teaching` `volunteering` `industry` `enterprise` `coursework`

- One toggle button per tag.
- Default on: `education` `research` `teaching` `volunteering` `industry`
- Default off: `enterprise` `coursework`
- An entry is visible if **at least one** of its tags is toggled on (OR relationship).
- If all tags are off, display: "No entries match the current filters."
- Include "All on" and "All off" controls, on the same line as the tag toggles.
- In "By type" view, assign each entry to its **first** tag only (no duplicates).

### Tags on entries

- **Chronological view:** every entry shows its tag chip(s), so entries can be told apart at a glance.
- **By type view:** entries do **not** show tag chips. Instead, each group has a section heading carrying that tag's palette colour as a coloured accent.

### Detail toggle

- Sticky (follows scroll). Two states: off (default on first visit) / on.
- When on, show `details` fields in addition to `descriptor`.
- Details text has a left bar in the entry's first-tag colour.
- Toggle in place — no re-render.
- Subsequent visits restore the cached state (see **Session state**).

### Sorting (applies within every view and group)

1. Ongoing entries first, sorted by start date descending.
2. Then completed entries, sorted by start date descending.

### Duration

- Months between `start` and `end` (use current date if ongoing). Minimum 1.
- Format: `Nmo` if under 12 months; `Nyr` or `Nyr Nmo` at 12+.
- Shown inline in the date column.
- Start date and end date are stacked (one above the other) to avoid overflow.

### Organisation display

- In the entry subheading: plain text, no hyperlink.
- In `descriptor` and `details` fields: hyperlinked via `[[key]]` syntax.

## Digital footprint page

Note: "Other places I pop up outside this website."

Entries are sorted by date descending.

Format external links as: `fndhope.org ↗`

## Visual design

### Layout

- The left edge of the first nav item must be flush with the left edge of the page content — no extra padding or margin offsetting either side.
- Nav active item: flat grey fill `#ECECEA` with a thin darker grey `#BDBDB7` 1px border to give a subtle inset look. No underline.
- Keep everything flat: no drop shadows, inner shadows, gradients or 3D effects anywhere (nav, buttons, chips, toggles).

The toggle should use the link colour when on - use a rectanglular design (and a show details note)

### Typography

- Headings: Lora
- Body / UI: `system-ui`
- Do not use DM Sans.
- Site name: Lora, larger than page headings.
- Notes (small asides at the top of a page): small, muted, italic, not headings.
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

- Use palette colours for experience tag chips. Avoid colours too similar to the accent colour.
- Tag colours run red to blue in tag order: `education` salmon\_red, `research` coral, `teaching` peach, `volunteering` sage\_green, `industry` teal\_green, `enterprise` sky\_blue, `coursework` mid\_blue.
- Links: subtle colour (not black, not bold).
- One UI accent only: a subtle blue (selected segment, detail toggle on-state). Tag colours are the only other colour.
- Do not use black as a fill colour anywhere.
- Flat colour only: no gradients, shadows or bevels.

### Tag chips

- Straight edges, no border-radius, no shadow of any kind.
- Small size.
- On state: clearly shaded with the tag's palette colour.
- Off state: subtly visible (e.g. low-opacity or greyed out).
- Hover: a small playful tilt (disabled under reduced motion).

### Separator lines

- A separator sits **between** adjacent items only.
- Never before the first item in a group.
- Never after the last item in a group.
- Two separators must never be adjacent (nothing visible between them).
- Solid lines separate list items. Dashed lines mark structural boundaries (under the nav).

### Style

Minimal and clean, but with a bit of fun — human-made and slightly scrappy. Prioritise symmetry, alignment of elements and good use of white space and spacing.

## Session state

All UI state is persisted in `sessionStorage` under a single key (`marci-state`) so a page refresh restores exactly where the user left off.

What is saved:

| Key | What it stores |
| --- | --- |
| `page` | Current page (hash) |
| `view` | Chrono or by-type |
| `tags` | Array of active tag strings |
| `detailOn` | Boolean — detail toggle state |
| `scroll` | `window.scrollY` at time of last scroll event |

**First visit defaults** (no saved state): detail toggle off; default tags on (`education` `research` `teaching` `volunteering` `industry`); view chrono; About me page.

Scroll position is restored after the first animation frame to avoid conflicting with the browser's own scroll restoration.

## Accessibility

Please prioritise accessibility - e.g. colours, screen-reader compatibility
A large amount of the audience will likely have various disabilities e.g. Motor Disabilities, FND, and potentially Aphasia or RSI - so please help keep accessible.

We also want the html and CSS to feel interpretable for developers.

## Output

Keep HTML, CSS, and JS in separate files. Prioritise simplicity and readability so styling and layout are easy to tweak later.

Deliver:

- Reasoning steps
- Design decisions
- `index.html`
- `style.css`
- `script.js`