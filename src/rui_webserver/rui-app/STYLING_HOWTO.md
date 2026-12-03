# Changing the RUI's Styling

A practical guide to how the RUI frontend is styled and how to change it:
which file to edit for a given change, the exact steps, and how to check the
result. It is the how-to companion to [STYLEGUIDE.md](STYLEGUIDE.md), which
holds the full rules (naming, specificity, what each tool checks). When this
guide and STYLEGUIDE.md disagree, STYLEGUIDE.md wins.

All paths below are relative to this folder,
`src/nepi_rui/src/rui_webserver/rui-app/`.

---

## 1. How the styling works

Every visual value lives in one file, [src/styles/tokens.css](src/styles/tokens.css),
as a CSS custom property. Everything else refers to those properties by
name. A color passes through two tiers on its way to the screen:

```
src/styles/tokens.css
  --nepi-palette-brand-blue: #00aceb;                        palette: the raw value
          |
          v
  --nepi-color-focus-ring: var(--nepi-palette-brand-blue);   role: what it is for
          |
          +--> Button.css, Input.css, base.css, ...          var(--nepi-color-focus-ring)
          +--> src/Styles.js  colorRows.focusRing            a literal copy, for JavaScript
```

- **Palette** (`--nepi-palette-*`) holds the raw values, named for what they
  are: `ink-950` through `ink-100` (darkest to lightest neutrals),
  `brand-blue`, `green`, `amber`, `red`, and a few tints and translucent
  glows. Only `tokens.css` and `Styles.js` may use palette names.
- **Roles** (`--nepi-color-*`) say what a color is for:
  `--nepi-color-control-bg`, `--nepi-color-input-modified`,
  `--nepi-color-status-ok`. Each points at a palette entry and has a comment
  saying where it is used. Every stylesheet and component uses roles, never
  palette names.

Spacing, type, radii, control heights and layout widths are tokens in the
same file, without the two tiers (`--nepi-space-regular: 16px`).

### The files

| File | Holds |
|---|---|
| [src/styles/tokens.css](src/styles/tokens.css) | Every color, size, font size, radius and shadow |
| [src/styles/base.css](src/styles/base.css) | How bare elements (`body`, `h1`, `a`, `input`) look before any class applies, and the `:focus-visible` ring |
| [src/styles/layout.css](src/styles/layout.css) | Shared patterns: dividers, value pairs, scroll boxes, pick lists, status indicators, adjustment rows |
| [src/styles/utilities.css](src/styles/utilities.css) | Single-purpose helpers (`nepi-warning-text`) |
| [src/styles/third-party.css](src/styles/third-party.css) | Colors for react-toggle, rc-slider and rc-tooltip, on tokens |
| [src/styles/fonts.css](src/styles/fonts.css) | The bundled Roboto faces (files in `src/assets/fonts/`) |
| `src/<Component>.css` | One component's own styles, beside its `.js` (`Button.css` beside `Button.js`) |
| [src/Styles.js](src/Styles.js) | JavaScript access to the tokens, with a literal copy of each color |
| [src/StyleGuide.js](src/StyleGuide.js) | The `/styleguide` page: every token and shared component in every state |

[src/index.js](src/index.js) loads the shared sheets in this order:
`fonts.css`, `tokens.css`, `base.css`, `layout.css`, `utilities.css`, then
the third-party library sheets, then `third-party.css`. Component
stylesheets load when their component is imported.

### Class names

Classes use a `nepi-` prefix and BEM structure, named for the role, not the
look:

- a block: `nepi-section`
- an element inside it: `nepi-section__title`
- a state or variant: `nepi-button--pressed`, `nepi-indicator--error`

### What Styles.js is for

JavaScript cannot read a CSS file, so [src/Styles.js](src/Styles.js) gives
code two ways to reach the tokens:

- `Styles.vars.color.<role>` returns `"var(--nepi-color-...)"`. Use it for
  inline styles that must stay inline. It follows `tokens.css`
  automatically.
- `Styles.values.color.<role>` returns the literal (`"#00aceb"`), for
  things that cannot use `var()`, such as canvas drawing. **Nothing reads
  it today.**

Because of that second form, every color role has a row in `Styles.js`
holding its literal value, and some size tokens do too.
`tools/style_check.py` fails whenever a row disagrees with `tokens.css`. A
stale row does not change anything on screen today, but the check fails
and the next canvas consumer would draw the old color. So whenever a token
value changes, update its row.

---

## 2. Where do I make my change?

| I want to... | Edit | Also update |
|---|---|---|
| Change a color everywhere it appears (e.g. the brand blue) | the **palette** entry in `tokens.css` | Every `Styles.js` row holding the old value ([recipe 4.1](#41-change-a-color-everywhere-it-appears)) |
| Change the color of one kind of thing (section titles, card background, pressed buttons) | the **role** in `tokens.css`: point it at a different palette entry | That role's `Styles.js` row ([recipe 4.2](#42-change-the-color-of-one-kind-of-thing)) |
| Make all text bigger or smaller | `--nepi-font-size-root` in `tokens.css` | Nothing ([recipe 4.3](#43-change-text-size-spacing-or-control-size)) |
| Change spacing, a font size or a control height | the `--nepi-space-*`, `--nepi-font-size-*` or `--nepi-size-*` token | The `Styles.js` row if it has one ([recipe 4.3](#43-change-text-size-spacing-or-control-size)) |
| Change corner rounding, border width or shadows | `--nepi-radius-*`, `--nepi-border-width`, `--nepi-shadow-popover` | Nothing |
| Change how one component looks (Button, Section, Nav) | that component's `.css` beside its `.js` | Nothing, if you use only tokens ([recipe 4.4](#44-change-how-one-component-looks)) |
| Change a pattern used across many pages (pick lists, dividers, indicators) | [src/styles/layout.css](src/styles/layout.css) | Nothing |
| Change toggle, slider or tooltip colors | their roles in `tokens.css` (`--nepi-color-toggle-*`, `-slider-*`, `-tooltip-*`) | Their `Styles.js` rows |
| Add a color that does not exist yet | `tokens.css`: palette entry (if new) and role | `Styles.js` row, contrast pair ([recipe 4.5](#45-add-a-new-color)) |
| Style a new component | a new `.css` beside it | `/styleguide` if it is shared ([recipe 4.6](#46-style-a-new-component)) |
| Style a component in a nepi_apps app | a `.css` in the app's `rui/` folder | ([recipe 4.7](#47-style-a-nepi_apps-component)) |
| Change the font | `fonts.css`, `src/assets/fonts/`, `base.css` | ([recipe 4.8](#48-change-the-font)) |
| Change the page background | `--nepi-color-page-bg` (or `ink-950`) | `public/index.html` by hand ([recipe 4.1](#41-change-a-color-everywhere-it-appears)) |

---

## 3. The workflow

### 3.1 Record the checks before you start

The checks do not all pass right now (see [section 5](#5-the-checks)), so
save their output first. After your edit you can then confirm you added no
new failures:

```bash
cd src/nepi_rui/src/rui_webserver/rui-app
python3 tools/style_check.py > /tmp/style_before.txt
python3 tools/control_inventory.py --check > /tmp/inventory_before.txt
python3 tools/contrast_check.py > /tmp/contrast_before.txt
```

The tools need only Python 3 (standard library), not Node, so they run on
any machine.

### 3.2 Try the value live first (optional, fast)

Because every color and size is a custom property on `:root`, you can try a
new value in the browser before touching a file:

1. Open the RUI (or `http://<device-ip>:5003/styleguide`) in Chrome or
   Chromium.
2. Open DevTools (F12), select the `<html>` element in the Elements panel,
   and find the `:root` rule from `tokens.css` in the Styles pane.
3. Edit a value, e.g. `--nepi-palette-brand-blue`. The page updates live.

Once you like it, copy the value into `tokens.css`. DevTools edits are
thrown away on reload.

### 3.3 Edit, build, look

1. Make the edit, using the recipes below.
2. On the device, build and deploy the RUI with `ruibld`. It runs
   `build_nepi_rui.sh` from `$NEPI_BUILD_REPO_FOLDER`
   (`${NEPI_STORAGE}/nepi_src/<repo name>`), which rsyncs that checkout's
   `src/nepi_rui` to `/opt/nepi/nepi_rui` and runs `npm run build`.
   - The default is a debuggable dev build (~24 s).
   - `RUI_RELEASE=1 ruibld` makes a minified build (~15 s).
   - If you edited a different checkout, copy or commit your change into
     that folder first, or the build will not include it.
3. Reload `http://<device-ip>:5003/`. Check `/styleguide` first: it shows
   every token and shared component in every state, and works without a
   ROS connection. No menu links to it; type the path.
4. Check the real pages your change touches.

For quicker iteration, `npm start` in the deployed `rui-app` folder runs a
hot-reload dev server on port 3006 (see `src/nepi_rui/CLAUDE.md`).

### 3.4 Run the checks again and compare

```bash
python3 tools/style_check.py | diff /tmp/style_before.txt -
python3 tools/control_inventory.py --check | diff /tmp/inventory_before.txt -
python3 tools/contrast_check.py | diff /tmp/contrast_before.txt -
```

A styling-only change should leave the control inventory unchanged. If you
touched nepi_apps components, run the `--root` checks too
([section 5](#5-the-checks)).

---

## 4. Recipes

### 4.1 Change a color everywhere it appears

**Worked example:** change the brand blue from `#00aceb` to `#2f80ed`. This
was rehearsed on a copy of the tree; the outputs below are real.

**Step 1: change the palette entry** in `src/styles/tokens.css`:

```css
--nepi-palette-brand-blue: #2f80ed;
```

Look at the neighbours too. `brand-blue` has a hover step
(`--nepi-palette-brand-blue-light`), a dark selected tint
(`--nepi-palette-brand-blue-tint`), and a translucent glow
(`--nepi-palette-brand-blue-alpha-30: rgba(0, 172, 235, 0.3)`). These are
separate values. To keep them in the same hue, change them too. No tool
will tell you they are related.

**Step 2: update Styles.js.** `style_check.py` lists every row that
disagrees:

```
Styles.js rows against tokens.css: 15
  src/Styles.js:99: --nepi-color-link is "#00aceb" in Styles.js but "#2f80ed" in src/styles/tokens.css
  src/Styles.js:105: --nepi-color-nav-active is "#00aceb" in Styles.js but "#2f80ed" in src/styles/tokens.css
  ...
  src/Styles.js:229: --nepi-palette-brand-blue is "#00aceb" in Styles.js but "#2f80ed" in src/styles/tokens.css
```

A search-and-replace on the literal fixes them all. Values are lowercase in
both files. If you changed the glow, replace its `rgba(...)` the same way:

```bash
sed -i 's/"#00aceb"/"#2f80ed"/g' src/Styles.js
sed -i 's/rgba(0, 172, 235, 0.3)/rgba(47, 128, 237, 0.3)/g' src/Styles.js src/styles/tokens.css
```

**Step 3: check contrast.** A new color can make text unreadable somewhere
you did not look. This example fails:

```
FAIL    4.09:1 (needs 4.5)  text     nav-active on nav-menu-bg -- current submenu item
contrast check: FAIL (62 pairs; 61 pass, 1 below threshold, 0 not checkable)
```

You have two fixes:

- choose a lighter value;
- or point that one role (`--nepi-color-nav-active`) at a different
  palette entry ([recipe 4.2](#42-change-the-color-of-one-kind-of-thing)).

**Step 4: the page background.** If the value you changed is the page
background (`--nepi-color-page-bg`, which is `ink-950`), also edit
`public/index.html` by hand. It paints the background before any CSS loads,
to avoid a white flash:

```html
<body style="background-color:#0B0F14">
```

**Step 5: the spec.** `tools/reference/direction-a-spec.txt` records the
current look's values and their contrast ratios. After a deliberate change,
update the line there or add a note, so the next person knows the change
was on purpose.

### 4.2 Change the color of one kind of thing

To change one kind of thing without affecting anything else that shares its
palette value, point its **role** at a different palette entry. Several
roles share a palette value on purpose so they can split later.

**Worked example:** make section titles grey instead of white.

1. In `tokens.css`, repoint the role:
   ```css
   --nepi-color-section-title: var(--nepi-palette-ink-400);
   ```
2. In `Styles.js`, set that role's row to the new literal (`ink-400` is
   `#9aa8b6`):
   ```js
   sectionTitle: ["--nepi-color-section-title", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
   ```
3. Run `contrast_check.py`. Here it passes:
   `PASS 7.28:1 (needs 4.5) text section-title on surface`.

To find which role draws something, inspect the element in DevTools and
read the `var(--nepi-color-...)` in its rule. You can also search the
comments in `tokens.css`, which say where each role is used.

Keep to the color meanings, which the whole UI relies on:

- red is a problem;
- amber is not committed yet or pending;
- green is on or linked;
- blue is current, selected, focused or pressed.

Making "pressed" green, for example, would read as "on".

### 4.3 Change text size, spacing or control size

| Token | What it controls | Has a `Styles.js` row? |
|---|---|---|
| `--nepi-font-size-root` (93.75% = 15px) | The size of **all** text: every font size is in `rem` | No |
| `--nepi-font-size-small` / `-label` / `-regular` / `-medium` / `-large` / `-xl` / `-xxl` | One step of the type scale | Yes, `fontSizeRows` |
| `--nepi-font-size-h1` ... `-h6`, `-code` | Headings and monospace text (base.css) | No |
| `--nepi-space-xs` ... `-xl`, `--nepi-space-card` | Margins and padding | Yes, `spacingRows` (not `-card`) |
| `--nepi-line-height-small` / `-regular` / `-xl` | Line heights | Yes, `lineHeightRows` |
| `--nepi-size-control` (40px), `-readout` (34px), `-item` (32px) | Button and Select, Input, and list item heights | No |
| `--nepi-page-width` | Maximum page width | Yes, `pageWidthRow` |
| `--nepi-radius-*`, `--nepi-border-width`, `--nepi-shadow-popover` | Rounding, borders, shadows | No |

Where a row exists, `style_check.py` names it when it drifts:

```
src/Styles.js:240: --nepi-space-regular is "16px" in Styles.js but "20px" in src/styles/tokens.css
```

Notes:

- **Scale all text at once** with `--nepi-font-size-root`. Spacing and
  control heights are in `px`, so they stay put; check that labels still
  fit their controls.
- **Never shrink a target below 24px** (`--nepi-size-target-min`); this is
  an accessibility floor.
- **Dense rows set their own smaller sizes.** The image viewer's tools
  row, the PTX jog rows and the NavPose frame editor bring controls down to
  32px in their own stylesheets. After changing a control height, check
  those pages too:
  - `Nepi_IF_ImageViewer.css`
  - `NepiDevicePTX-ImageViewer.css`
  - `Nepi_IF_PTX-Controls.css`
  - `NepiSystemNavPose.css`

### 4.4 Change how one component looks

Open the stylesheet beside the component and edit it. Each opens with a
comment explaining its states. For example,
[src/Section.css](src/Section.css) draws the cards:

```css
.nepi-section__title {
  color: var(--nepi-color-section-title);
  font-size: var(--nepi-font-size-regular);
  font-weight: var(--nepi-font-weight-medium);
  /* Delete the next two lines for sentence-case titles. */
  text-transform: uppercase;
  letter-spacing: var(--nepi-tracking-caps);
  margin-bottom: var(--nepi-space-regular);
}
```

Rules for the edit:

- **Use tokens, not literals.** `color: #fff` in a stylesheet fails
  `style_check.py`. If no token fits, add one
  ([recipe 4.5](#45-add-a-new-color)).
- **States are modifier classes** (`.nepi-button--pressed`), plus
  `:hover`, `:disabled` and `:focus-visible`. Keep a visible focus style:
  never write `outline: none` without drawing focus another way.
- **State shows by shape as well as color**, so it still reads for
  color-blind operators. Examples: an "on" indicator is a filled dot and
  "off" is a ring; a selected pick-list item has an outline as well as a
  tint. Keep the shape difference when you restyle.

The shared primitives are `Page`, `Section`, `Label`, `Button`, `Select`,
`Input`, `Columns`, `HorizontalDivider`, `Nav`, `BooleanIndicator`,
`ColoredIndicator`, `ListBox`, `DragList` and `AsyncToggle`, plus the
adjustment widgets (`AdjustmentWidgets`, `AngleAdjustment`,
`EnableAdjustment`, `RangeAdjustment`). A change there shows on every page.

### 4.5 Add a new color

1. In `tokens.css`, add a palette entry if the value is new. Then add a
   role pointing at it, in the group it belongs to, with a one-line comment
   saying where it is used:
   ```css
   /* The badge on a device that needs calibration (NepiDeviceIDX.js). */
   --nepi-color-calibration-badge: var(--nepi-palette-amber);
   ```
2. In `Styles.js`, add a `colorRows` entry. The key is the role name in
   camelCase, and the value is the literal:
   ```js
   calibrationBadge: ["--nepi-color-calibration-badge", "#f5b841"], // style-check-ignore: mirrors tokens.css
   ```
   `style_check.py` fails until this row exists and matches.
3. If the role colors text or a control's edge against a background, add
   the pair to `tools/contrast-pairs.json`. Use `"kind": "text"` for text
   (needs 4.5:1) and `"non-text"` for boundaries and indicators (needs
   3:1):
   ```json
   {"kind": "non-text", "foreground": "calibration-badge", "background": "surface", "where": "calibration badge on a card"}
   ```
4. Use it as `var(--nepi-color-calibration-badge)` in CSS, or
   `Styles.vars.color.calibrationBadge` in an inline style.

The `/styleguide` page shows the new role automatically within its group.
Only a whole new group needs an entry in `COLOR_GROUPS` in `StyleGuide.js`.

### 4.6 Style a new component

Put a stylesheet beside the component, named after it, and import it:

```css
/* MyPanel.css, beside MyPanel.js: tokens only, one modifier per state */
.nepi-my-panel__status {
  color: var(--nepi-color-text-muted);
  margin-top: var(--nepi-space-xs);
}

.nepi-my-panel__status--error {
  color: var(--nepi-color-text-warning);
}
```

```jsx
// MyPanel.js
import "./MyPanel.css"

<div className={failed ? "nepi-my-panel__status nepi-my-panel__status--error" : "nepi-my-panel__status"}>
  {status_text}
</div>
```

- **Reuse before you write.** Check `layout.css` first: dividers
  (`nepi-divider`), field captions (`nepi-field-label`), two-column values
  (`nepi-pair__*`), scroll boxes (`nepi-scroll-box`), indicators
  (`nepi-indicator--on/--off/--pending/--error`), and pick lists
  (`nepi-pick-list__*`). A pattern used in three or more places belongs in
  `layout.css`.
- **Write class names out in full**, with the condition inside the
  `className` attribute as above. `style_check.py` cannot see a name built
  from pieces (`"nepi-my-panel__" + state`). The control inventory flags
  class strings moved into a variable.
- **Inline `style` is only for** values computed at runtime (a color from
  live data, a width from props) and one-off layout values (one cell's
  width). Use `Styles.vars` for those:
  `style={{ color: Styles.vars.color.statusOk }}`.
- **If the component is shared**, add it to `/styleguide`
  (`StyleGuide.js`) in each of its states.

### 4.7 Style a nepi_apps component

App components in `nepi_apps/<app>/rui/` are installed flat into this
`src/` folder at build time, so they use the same tokens and classes.

- Put the stylesheet in the app's `rui/` folder, named after the component
  (`NepiAppNavSim.css`), with classes named after it
  (`nepi-app-nav-sim__dot--linked`).
- **The basename must be unique** across every RUI and app file. A clash
  silently overwrites the other file at install time.
- A color the RUI lacks still goes into **this** repo's `tokens.css` and
  `Styles.js` ([recipe 4.5](#45-add-a-new-color)), never into the app.
- Run the `--root` checks in [section 5](#5-the-checks).

### 4.8 Change the font

The RUI runs on devices with no internet, so fonts are bundled, never
linked from Google Fonts or any CDN.

1. Add the `.woff2` files to `src/assets/fonts/`, with their license file.
2. Add `@font-face` rules to [src/styles/fonts.css](src/styles/fonts.css),
   following the Roboto ones.
3. Change the `font-family` stack in [src/styles/base.css](src/styles/base.css).
   Search for `Roboto`.
4. Check the font weights the UI uses (400, 500, 700) are all bundled.

---

## 5. The checks

Run from `rui-app`:

| Command | What it catches |
|---|---|
| `python3 tools/style_check.py` | Color literals outside `tokens.css`, `Styles.js` rows that disagree with `tokens.css`, palette names used outside `tokens.css`, misspelled tokens or `nepi-` classes |
| `python3 tools/contrast_check.py` | Any text below 4.5:1 or control boundary below 3:1, for every pair in `tools/contrast-pairs.json` |
| `python3 tools/control_inventory.py --check` | A control, label or string that moved, appeared or vanished. A styling change must not move any. |
| `python3 tools/style_check.py --root ../../../../nepi_apps` | The same style checks for nepi_apps components, plus filename clashes |
| `python3 tools/control_inventory.py --check --root ../../../../nepi_apps --baseline ../../../../nepi_apps/rui_control_inventory.baseline.json` | The same inventory check for nepi_apps |

Do not regenerate a control inventory baseline as part of a styling
change. The baseline is the record that no control moved. A deliberate
control change is listed in `tools/control-inventory.expected.json`
instead.

To mark a line that must keep a literal color, end it with a
`// style-check-ignore: <reason>` comment.

**Current state (2026-11-24):**

| Check | Result | Cause |
|---|---|---|
| `contrast_check.py` | Passes | All 62 pairs pass |
| `style_check.py` | Fails, 36 problems | Hardcoded colors: 31 color names in `Nepi_IF_Messages.js`'s message colors, and five `#ffffff` in `Nepi_IF_AdminDebug.js`, `Nepi_IF_MessagesSelector.js` and `Nepi_IF_NavPose.js` |
| `control_inventory.py --check` | 28 files differ | Functional changes since the baseline, not styling |

This is why [3.1](#31-record-the-checks-before-you-start) says to record
before and compare after.

---

## 6. When a change does not show up

- **A caller's inline `style` wins over your class.** Primitives apply
  their own class first and the caller's `style` on top. Look for a
  `style={{...}}` at the call site.
- **Your class loses to a primitive's rule.** Raise specificity by naming
  both classes: `.nepi-input.nepi-warning-text`, not `.nepi-warning-text`.
  Do not rely on stylesheet load order.
- **Edited and invalid inputs are colored inline** by
  `setElementStyleModified` and its siblings in `Utilities.js`, so
  `Input.css` cannot override them. Change `--nepi-color-input-modified`
  or `--nepi-color-input-invalid` instead.
- **A `style` prop on a toggle does nothing visible.** react-toggle and
  AsyncToggle pass `style` to a hidden checkbox. Style them through the
  `--nepi-color-toggle-*` tokens or `AsyncToggle.css`.
- **A tooltip rule scoped under a page class never applies.** rc-tooltip
  draws its popups outside the RUI's root element.
- **A library color will not change from your stylesheet.**
  `third-party.css` writes each library rule one class more specific than
  the library's own, so an override must outrank that too (see
  `AsyncToggle.css`).
- **Pick-list items break when restyled.** Never give
  `.nepi-select__option` a size, border or padding. The click handlers
  depend on it filling its item.
- **An element with a `hidden` attribute shows up.** A class that sets
  `display` overrides `hidden`. Do not put one on such an element.
- **The change is not on the device at all.** Make sure `ruibld` finished
  and you reloaded the page. `ruibld` builds from `$NEPI_BUILD_REPO_FOLDER`,
  not from wherever you edited; run `echo $NEPI_BUILD_REPO_FOLDER` to see
  which checkout that is.

---

## 7. Further reading

- [STYLEGUIDE.md](STYLEGUIDE.md): the full rules (tokens, naming,
  specificity, the tools in depth, the style guide page).
- [tools/reference/direction-a-spec.txt](tools/reference/direction-a-spec.txt):
  the current look ("Direction A"), every value and its contrast ratio.
- [STYLE_MIGRATION_LOG.md](STYLE_MIGRATION_LOG.md): what changed on each
  page during the restyle, including the dense-row size exceptions.
- [REDESIGN_INPUTS.md](REDESIGN_INPUTS.md): the audits the restyle started
  from, and design decisions still open.
- `src/nepi_rui/CLAUDE.md`, "Styling Pattern": the short authoritative
  version of the rules.
