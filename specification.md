# Professional website — specification
Personal professional website for Marci Talbot.

Data files are the only files edited regularly by the author.
The renderer (`index.html`) fetches them at load time.

## Data files

- `entities.json` — named entities used for consistent inline hyperlinks across all pages
- `experience.json` — experience entries (education, employment, projects)
- `digitalfootprint.json` — anywhere I appear on the web outside this website

## Deployment

GitHub Pages. No build step.

---

## Pages

- About me
- My experience
- Digital footprint
- Entities

---

## Entities page

No page heading (the nav already names the page).  
Note: "Named entities referenced across this website."

**Categories:** `institution` `department` `degree` `group` `people` `programme` `role` `organisation`

- Keys are kebab-case and unique across all categories.
- Do not display the internal entity keys.
- Display as a flat vertical list, grouped by category.
- Start the `about` information on a newline and use a smaller grey font.
- Include the short name in styling - use a different font to differentiate

**Inline links (`[[key]]` syntax):**  
In any `descriptor` or `details` field, `[[key]]` renders as a hyperlink.  
Anchor text: `short` if present, else `name`. Opens in a new tab. Always underlined.

---

## About me page

Heading: "About me" (the only page with a heading).  
Body text (render `[[key]]` links as above):

> I am currently a PhD student in the [[kcl-informatics]] at [[kcl]], funded by [[drive-health]].
>
> I am supervised by [[tim-neate]], and co-supervised by [[seray-ibrahim]].
>
> I previously graduated from [[imperial]] with a first class honours in [[design-engineering]] from the [[dyson-school]].

---

## Experience page

No page heading (the nav already names the page).

### Views
Two views: "Chronological" and "By type" - use segmented control style (content-width, no gaps between segments).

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
- Sticky (follows scroll). Two states: off (default) / on.
- When on, show `details` fields in addition to `descriptor`.
- Details text has a left bar in the entry's first-tag colour.
- Toggle in place — no re-render.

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

---

## Digital footprint page

No page heading (the nav already names the page).  
Note: "Other places I pop up outside this website."

Format external links as: `fndhope.org ↗`

---

## Visual design

### Layout
- The left edge of the first nav item must be flush with the left edge of the page content — no extra padding or margin offsetting either side.
- Nav active item: flat grey fill with a thin darker grey 1px border to give a subtle inset look. No underline.
- Keep everything flat: no drop shadows, inner shadows, gradients or 3D effects anywhere (nav, buttons, chips, toggles).

### Typography
- Headings: Lora
- Body / UI: `system-ui`
- Do not use DM Sans.
- Site name: Lora, larger than page headings.
- Notes (small asides at the top of a page): small, muted, italic, not headings.
- Use sentence case for all page headings and section headings.
- All inline hyperlinks are underlined.

### Colour
Background: `#FDFDFC`

Palette (for reference and tag colours):
```
salmon_red: #e99b95
coral:      #F1A081
peach:      #F6C788
sage_green: #B0D8A8
teal_green: #A1D0C2
mint:       #B3E2D5
sky_blue:   #C1DCEA
mid_blue:   #9EC2DF
pink:       #ECB3D0
links:      #4d75a2
```

- Use palette colours for experience tag chips. Avoid colours too similar to the accent colour.
- Tag colours run red → blue in tag order: `education` salmon_red, `research` coral, `teaching` peach, `volunteering` sage_green, `industry` teal_green, `enterprise` sky_blue, `coursework` mid_blue.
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
- Solid lines separate list items. Dashed lines mark structural boundaries (under the nav, under the sticky detail toggle).

### Style
Minimal and clean, but with a bit of fun — human-made and slightly scrappy. Prioritize symmetry, alignment of elements and good use of white space and spacing.

---

## Other

I want information to be cached, if the user refreshes a page the show detail toggle, and filtering will remain active and the page will remain in the same scroll spot.

## Output

Keep HTML, CSS, and JS in separate files. Prioritise simplicity and readability so styling and layout are easy to tweak later.

Deliver:
- Reasoning steps
- Design decisions
- `index.html`
- `style.css`
- `script.js`