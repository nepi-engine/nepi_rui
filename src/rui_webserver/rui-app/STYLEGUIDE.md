# RUI Style Guide

How the RUI frontend is styled, and how to add to it without changing how
it looks. The look is Direction A, the refined dark console defined in
`tools/reference/direction-a-spec.txt`; "Direction A rules" below has the
rules every new piece must follow. If you are here to change the look,
read "Changing the look" at the end first. To see every token and shared
component, open `/styleguide` on a running RUI.

## Where styles live

| What | Where |
|---|---|
| Every color, spacing step, font size, line height and shared dimension | `src/styles/tokens.css` |
| The bundled Roboto font faces | `src/styles/fonts.css`, files in `src/assets/fonts/` |
| What every element looks like before a class applies (it replaced typography.js) | `src/styles/base.css` |
| Patterns used across many files: dividers, rows, value pairs, scroll boxes, pick lists, status indicators, adjustment rows | `src/styles/layout.css` |
| A few single-purpose helpers (warning text) | `src/styles/utilities.css` |
| react-toggle, rc-slider and rc-tooltip colors, on tokens | `src/styles/third-party.css` |
| One component's own styles | a stylesheet beside it, named after it: `Button.css` next to `Button.js` |
| An app component's own styles | a stylesheet in the app's `rui/` folder in nepi_apps, named after it: `NepiAppNavSim.css` |
| JavaScript access to the tokens | `src/Styles.js` |
| Every token and shared component, rendered | the `/styleguide` page (`src/StyleGuide.js`) |
| The color pairs that must meet WCAG AA contrast | `tools/contrast-pairs.json`, checked by `tools/contrast_check.py` |

`index.js` imports `fonts.css`, `tokens.css`, `base.css`, `layout.css` and
`utilities.css` before anything else, so every component stylesheet loads
after them. It imports `third-party.css` last, after the third-party
stylesheets. A component imports its own stylesheet at the top:
`import "./Button.css"`.

Why it is split this way: with every value in one file and every recurring
pattern behind one class name, a redesign is mostly an edit to `tokens.css`
and a handful of stylesheets, not to a hundred components.

## Tokens

Colors come in two tiers:

- `--nepi-palette-*` -- raw values, named by what they are: the ink ramp
  from `--nepi-palette-ink-950` (`#0b0f14`, the page) to `-ink-100`
  (`#e6edf3`, text), the brand blue and its tints, green, amber and red,
  and a few translucent values for halos and shadows. Only `tokens.css`
  uses these.
- `--nepi-color-*` -- roles, each pointing at a palette value and
  commented with where it is used: `--nepi-color-control-bg`,
  `--nepi-color-input-modified`, `--nepi-color-pick-list-selected-bg`.
  Everything outside `tokens.css` uses roles. Several roles share a palette
  value on purpose (`--nepi-color-status-linked` is `status-ok`'s green),
  so one can move later without touching the others.

The roles include component tokens for the third-party controls
(`--nepi-color-toggle-*`, `--nepi-color-slider-*`, `--nepi-color-tooltip-*`),
holding those libraries' own colors, and the colors base.css draws with
(`--nepi-color-body-text`, `--nepi-color-hr`, ...).

Sizes:

- spacing: `--nepi-space-xs` (4px) through `--nepi-space-xl` (56px), plus
  `--nepi-space-card` (20px, a Section's padding);
- type: font sizes in rem, from `--nepi-font-size-small` (0.8rem) through
  `--nepi-font-size-label` (0.9rem, labels, buttons and inputs) and
  `--nepi-font-size-regular` (1rem) to `--nepi-font-size-xxl` (2.4rem), so
  the whole scale follows the root size; weights `--nepi-font-weight-regular`
  (400), `-medium` (500) and `-bold` (700); `--nepi-tracking-caps` for
  uppercase titles; `--nepi-line-height-small/regular/xl`;
- shape: `--nepi-radius-card`, `-popover`, `-control`, `-item` and `-pill`,
  and `--nepi-shadow-popover`;
- control sizes: `--nepi-size-readout` (34px, Input), `--nepi-size-control`
  (40px, Button and Select), `--nepi-size-item` (32px, list items),
  `--nepi-size-target-min` (24px, the smallest target),
  `--nepi-size-nav-target` (44px), `--nepi-size-indicator` (14px) and
  `--nepi-size-marker` (8px);
- focus and halos: `--nepi-focus-ring-width`, `--nepi-focus-ring-offset`,
  `--nepi-focus-halo-width` (Input and Select) and `--nepi-halo-width`
  (an on indicator);
- layout: `--nepi-page-width`, `--nepi-border-width`, `--nepi-pair-width`,
  the scroll-box heights.

"Base type and rhythm" holds the values base.css uses, exactly as
typography.js derived them:
- the root size `--nepi-font-size-root` (93.75%, the 15px base);
- the heading sizes `--nepi-font-size-h1` to `-h6` and
  `--nepi-line-height-heading`;
- the code and table sizes, `--nepi-line-height-rhythm` (one 22.5px line);
- the block spacing `--nepi-space-block` and `--nepi-space-block-indent`,
  and the table cell padding.

The base line height is `--nepi-line-height-regular`.

To add a token:

1. Add it to `tokens.css` with a one-line comment saying where it is used.
   A new color needs a palette entry (unless the value is already there)
   and a role pointing at it.
2. A `--nepi-color-*` token also needs a row in `colorRows` in `Styles.js`:
   the key is the token name in camelCase (`--nepi-color-input-bg` ->
   `inputBg`), the value its literal. `tools/style_check.py` fails until the
   row exists and matches.
3. Use it as `var(--nepi-color-...)` in CSS, or `Styles.vars.color.<key>` in
   JavaScript.
4. If the role colors text or a control boundary drawn on a background,
   add the pair to `tools/contrast-pairs.json` and run
   `tools/contrast_check.py`.

## Class names

Prefix `nepi-`, BEM structure: block `nepi-section`, element
`nepi-section__title`, modifier `nepi-button--pressed`. Name a class for
its role, not its look: `nepi-field-label`, not `nepi-bold`. Examples from
the code:

- `nepi-divider`, `nepi-divider--blend` -- the rule between groups of
  controls, and one drawn in the page color (layout.css)
- `nepi-pair__first`, `nepi-pair__second`, `nepi-pair__heading` -- the
  two-column value layout used for pan and tilt (layout.css)
- `nepi-pick-list__item`, `nepi-pick-list__item--active`,
  `nepi-pick-list__item--selected` -- the expanding selectors on the Apps,
  Drivers and AI Models pages: an on item and the item whose settings are
  shown (layout.css)
- `nepi-indicator`, `nepi-indicator--pending` -- a status dot drawn by a
  page (layout.css)
- `nepi-transform__field-label--invert` -- the "Invert" caption in the
  transform editor (Nepi_IF_Transform.css)
- `nepi-app-nav-sim__dot--linked` -- an app component's own class, named
  after the component (NepiAppNavSim.css, in nepi_apps)

A pattern earns a shared class in `layout.css` (or `utilities.css`, for a
single-purpose helper) when the same declarations appear in three or more
places. Anything else belongs in the component's own stylesheet. When a
component is a copy of another (RangeAdjustmentAbs of RangeAdjustment, the
transform editor in NepiSystemNavPose), the copy imports the original's
stylesheet and uses its classes.

A style picked at runtime from a fixed set of states gets one modifier per
state, chosen in the JSX with the same condition as before. Two states that
can hold at once get both modifiers:

```jsx
<div className={(app.props.value === selected_app) ?
    ((active_app_list.includes(app.props.value)) ? "nepi-pick-list__item nepi-pick-list__item--active nepi-pick-list__item--selected" : "nepi-pick-list__item nepi-pick-list__item--selected") :
    (active_app_list.includes(app.props.value)) ? "nepi-pick-list__item nepi-pick-list__item--active" : "nepi-pick-list__item"}>
```

Put the condition in the `className` attribute itself. The control
inventory ignores `className`, but it records class strings held in a
variable as text, so moving them into a variable shows up as a control
difference.

Write class names out in full. `tools/style_check.py` fails on a `nepi-`
class that no stylesheet defines, and it cannot see a name assembled from
pieces.

## When inline style is allowed

Only for:

- values computed at runtime -- a width from props, a color from live data
  (`ColoredIndicator`'s `indicator_color`), react-beautiful-dnd's drag
  styles;
- one-off layout parameters -- a single cell's width or a box's height:
  `<pre className="nepi-scroll-box" style={{ height: "400px" }}>`.

Inline values use `Styles.vars` wherever a token exists, and so do
`element.style` assignments (the edited-input marking in `Utilities.js`
uses `Styles.vars.color.inputModified` and `inputText`), and so do the
style props of components (`handleStyle`, `trackStyle`, `railStyle`,
`labelStyle`). Everything else is a class.

`Styles.vars` gives `var()` references; `Styles.values.color` gives the
literal colors, for the few places that cannot use `var()`: canvas drawing,
SVG presentation attributes, arithmetic or string comparison (nothing uses
it today). `Styles.values` has no size groups any more; nothing read them
once typography.js went. `Styles.vars.colors` keeps the old hue-named keys
(`grey0`, `blue`, ...), now pointing at the Direction A palette, so older
code still works; new code uses `Styles.vars.color`, and a hue key in a
caller's inline style is pointed at the role with the same meaning when
the file is next touched. `Styles.Create` is kept for old code only -- do
not add to it.

## How primitives take style overrides

Every primitive with a style prop -- Button, Select, Option, Input,
Column, BooleanIndicator, ColoredIndicator, Label's `labelStyle` -- applies
its own class first and the caller's style inline on top, so the caller's
style wins exactly as it always did. Most also merge a caller's
`className` into their own. Input keeps its read-only background over a
caller's background while disabled, and its `backgroundOverride` prop beats
both.

When a class (rather than a style prop) has to override a primitive's own
rule, name both classes, so specificity decides rather than the order the
stylesheets happen to load in: `.nepi-button.nepi-boolean-indicator`,
`.nepi-input.nepi-warning-text`, `.nepi-select.nepi-pick-list__arrow--readonly`,
`.nepi-input.nepi-app-onvif-mgr__config--modified`.

## Specificity notes

- base.css (normalize.css followed by what typography.js generated) loads
  right after tokens.css, before every other stylesheet. A class beats its
  element rules, and where a base.css rule and a class have the same
  specificity, the class now wins, because it loads later. (typography.js
  used to load last and win those ties.) That makes these base.css rules
  matter:
  - `[hidden] { display: none }` -- a class that sets `display` would
    beat it and show an element that has a `hidden` attribute. Never put a
    display-setting class on an element with `hidden`. None does today;
  - `[type=checkbox]`, `[type=radio]` set `padding` and `box-sizing`, and
    a single class would beat them;
  - `li *:last-child`, `p *:last-child` and `blockquote *:last-child` set
    `margin-bottom: 0`, and `th`/`td` `:first-child`/`:last-child` set
    padding. These are one element more specific than a single class, so
    they still win over it.
- Color inherits. base.css sets the text color once, on `body`
  (`--nepi-color-body-text`, the same value as `--nepi-color-text`), and
  form controls, which do not inherit color in browsers, are told to
  (`button, input, optgroup, select, textarea { color: inherit }`); each
  primitive then sets its own. Coloring a container colors the text inside
  it. (Before Direction A, a `*` rule colored every element and nothing
  inherited.)
- Pick-list items render `<option>` elements (Select.js's `Option`) outside
  any `<select>`, inside a nested `<body>`, and their click handlers read
  `event.target.value`. `.nepi-select__option` therefore carries only
  colors, and layout.css draws an option inside an item as plain text
  stretched over the item's padding, so a click anywhere in the item lands
  on the option. Never give `.nepi-select__option` a size, border or
  padding of its own.
- react-toggle, rc-slider, rc-tooltip and react-circular-progressbar style
  only their own classes. third-party.css repeats each of their color rules
  with the last class written twice, one class more specific, so its tokens
  win whatever the load order. A NEPI rule that overrides a library color
  must therefore outrank third-party.css too:
  - AsyncToggle.css's pending-state rules do;
  - the disabled slider and range rows write their modifier twice, three
    classes, to beat `.rc-slider-disabled.rc-slider-disabled`.
- rc-tooltip draws its popups in a `<div>` appended to `<body>`, outside the
  RUI's root, so a rule scoped under a page class never reaches them.
- react-toggle hands its `style` prop to its hidden checkbox: a `style` on
  `<Toggle>` or `<AsyncToggle>` has no visible effect. Its check and cross
  icons are hidden in third-party.css.

## Direction A rules

The spec in `tools/reference/direction-a-spec.txt` has every value; these
are the rules a new piece has to follow.

- **State shows by shape as well as color**, so it reads without color:
  - indicators (`nepi-indicator` and BooleanIndicator): on is a filled dot
    with a halo, off a thin ring, pending a thick ring, error a filled
    square;
  - toggles: off is an outlined track, on a filled one. An AsyncToggle
    waiting for confirmation keeps the whole confirmed look; only the thumb
    moves early;
  - pick lists: an on item (active, included or current) has a dot before
    its name; the selected item (the one whose settings are shown) has a
    tint and an outline. An item can be both.
- **Color has one meaning each.** Red is a problem (invalid, danger,
  warning). Amber is not committed yet (edited, unvalidated) or pending.
  Green is on or linked. Blue is current, selected, focused or pressed.
- **Focus is always visible.** base.css draws a 2px `--nepi-color-focus-ring`
  outline on `:focus-visible` for everything. Input and Select draw focus as
  their border plus a 3px halo instead; a toggle draws a ring on its thumb;
  a slider handle takes a ring and a glow. Never set `outline: none`
  without drawing focus some other way.
- **Every target is at least 24 by 24px** (`--nepi-size-target-min`).
  Where the visible part must be smaller (a slider handle), enlarge the hit
  area with padding or a pseudo-element. Buttons and Selects are 40px tall
  and Inputs 34px; where those sizes do not fit (the dense rows: the image
  viewer's tools row, the two PTX jog rows, the NavPose frame editor), a
  page stylesheet brings them down to the item height (32px), never below
  24px, and says so in a comment.
- **Contrast meets WCAG AA**: 4.5:1 for text, 3:1 for control boundaries,
  indicators and focus marks. `tools/contrast_check.py` checks every pair
  in `tools/contrast-pairs.json`; a new role that draws text or a boundary
  gets a pair there.
- **Edited inputs show it in text and border.** Code that colors an input's
  text for a state (`setElementStyleModified`, the subnet checks in
  NepiSystemSetup) sets the border color with the same token in the same
  place, and clears both together.

## App components (nepi_apps)

Each app's `CMakeLists.txt` installs its whole `rui/` folder flat into this
`src/` folder (`catkin build`, from `build_nepi_code.sh`), so an app
component styles itself the same way an RUI component does:

- import `Styles from "./Styles"` only if it needs `Styles.vars`, and use
  the `nepi-` classes in `layout.css` and `utilities.css`: `nepi-divider`,
  `nepi-field-label`, `nepi-pick-list__*`, and so on;
- for values that must stay inline, use `Styles.vars.color.*` and the size
  tokens -- never a color literal. A color the RUI does not have yet gets a
  palette entry and a role in `tokens.css`, here in nepi_rui, like any
  other;
- put the component's own styles in a stylesheet in the app's `rui/`
  folder, named after the component (`NepiAppOnvifMgr.css`), with classes
  named after it (`nepi-app-onvif-mgr__...`). Basenames share one folder
  with every RUI and app file, so a name that is already taken silently
  replaces the other file; `style_check.py --root` fails on that.

## The three tools

All are Python 3.6+, standard library only. Run them from `rui-app`.

- `python3 tools/control_inventory.py --check` compares every JSX element,
  attribute, JSX text, visible string, bracket balance and tag nesting with
  `tools/control-inventory.baseline.json`, and prints every difference.
  `style` and `className`, and every attribute whose name ends in `Style`
  (`handleStyle`, `labelStyle`, ...), are ignored on both sides. Run it after
  every styling edit: a styling change must leave it at "0 differ".
  - Deliberate control changes are listed in
    `tools/control-inventory.expected.json`, element by element with a
    reason. A difference that matches an entry prints as EXPECTED, and only
    unexpected ones fail.
  - A .js file the baseline does not list prints as NEW and is not checked.
  - Never regenerate the baseline as part of a styling change; it is the
    record that the controls did not move. (`--write` refuses to overwrite
    it without `--force`.)
  - `--root ../../../../nepi_apps --baseline
    ../../../../nepi_apps/rui_control_inventory.baseline.json` runs the same
    check on every `*/rui/*.js` in nepi_apps against its own baseline. The
    expected-differences file is not read there, so it must say "0 differ".
- `python3 tools/style_check.py` fails on any of these: a color literal
  outside `tokens.css`, a `Styles.js` row that disagrees with `tokens.css`,
  a semantic token without its `Styles.vars.color` row, a palette token used
  outside `tokens.css`, or a token, color key or `nepi-` class that does not
  exist. It also lists the inline styles left in each file, for
  information. A line that must keep a literal ends with a comment of the
  form `style-check-ignore: <reason>`. Run it before committing styling
  work.
  - It checks every .js file under `src/` except the nepi_apps components
    catkin installs there (a file whose header names the nepi_apps repo),
    so a new file is checked from the start.
  - `--root ../../../../nepi_apps` checks the app components and their
    stylesheets against this rui-app's tokens and classes, resolves their
    stylesheet imports the way the flat install does, and fails when two
    files would land on the same name in `src/`.

- `python3 tools/contrast_check.py` resolves every role in `tokens.css` to
  its value and checks each pair in `tools/contrast-pairs.json` against
  WCAG 2.x AA (4.5:1 text, 3:1 non-text). A transparent background is
  checked against `--nepi-color-surface`, and a translucent color is
  composited over what it sits on. It exits 1 on any pair below its
  threshold or any role it cannot resolve.

None replaces a build: they check what the build cannot see (controls
moving, literals, typos in names, contrast), not that the code compiles.

## The style guide page

`/styleguide` renders `src/StyleGuide.js`, before App's ROS connection
check, so it works with or without a connection; no menu links to it. It
shows:

- every token: color swatches in the tokens.css groups, with each value read
  from the document when the page loads, and the size, weight, radius,
  shadow and control-size scales drawn at size;
- headings, body text, field labels, warning text and links;
- the header band: page links, the current page, an open submenu, the
  license banners and the rule under the band;
- every shared component in every state the spec names, including
  keyboard focus, a pending toggle each way, and a pick-list item that is
  on and selected at once.

States that need the ROS store, live data or interaction (focus, an open
submenu, a toggle waiting for confirmation) are drawn as static markup with
the same classes, each commented with the component it mirrors; the focus
looks are mirrored by `nepi-style-guide__focus-ring` and `__focus-halo` in
StyleGuide.css.

When you add a shared component or a state, add it to the page. When you
add a group to `tokens.css`, add its first token to `COLOR_GROUPS` in
`StyleGuide.js`; a token added inside an existing group appears on its own.

## Changing the look

Direction A is the current look; `tools/reference/direction-a-spec.txt`
defines it, and `STYLE_MIGRATION_LOG.md` ("Direction A restyle") records
what changed on each page. `REDESIGN_INPUTS.md` has the audits it started
from and the decisions it resolved or left open. A further change of look
edits, in this order:

1. `src/styles/tokens.css` -- the palette and the roles that point at it
   (including the third-party and base element roles), the spacing, type,
   shape, control-size and layout scales, and the base type and rhythm.
2. `src/Styles.js` -- the `colorRows` and size rows, to match any changed
   value (`tools/style_check.py` names every row that no longer matches).
3. `src/styles/base.css` if the base element styles themselves change (the
   `*` color rule, the font stack); `src/styles/fonts.css` and
   `src/assets/fonts/` if the font changes. Bundle any new font, with its
   license; the RUI must not load fonts from the internet.
4. `src/styles/layout.css` and `src/styles/utilities.css` -- the shared
   patterns (value pairs are flex rows since Direction A).
5. The primitives' stylesheets: `Page.css`, `Section.css`, `Label.css`,
   `Button.css`, `Select.css`, `Input.css`, `Columns.css`,
   `HorizontalDivider.css`, `Nav.css`, `BooleanIndicator.css`,
   `ColoredIndicator.css`, `ListBox.css`, `DragList.css`, `AsyncToggle.css`,
   and the adjustment widgets' (`AdjustmentWidgets.css`,
   `AngleAdjustment.css`, `EnableAdjustment.css`, `RangeAdjustment.css`).
   `third-party.css` changes only if a library rule needs a new property;
   its colors come from tokens.
6. The app components' stylesheets in nepi_apps (`NepiAppNavSim.css`,
   `NepiAppOnvifMgr.css`).

Component stylesheets beyond those (`Nepi_IF_Transform.css`,
`NepiSystemNavPose.css`, the dense-row rules in `Nepi_IF_ImageViewer.css`,
`NepiDevicePTX-ImageViewer.css` and `Nepi_IF_PTX-Controls.css`, and the
rest) change only where a component's own layout does, or where a new size
would crowd a row. `public/index.html` paints the page background before
any CSS loads; change it by hand if `--nepi-color-page-bg` changes (it
says so in a comment).

Then:

1. Check `/styleguide`.
2. Run the inventory and style checks for rui-app and with `--root` for
   nepi_apps; both inventory checks must still show no unexpected
   difference.
3. Run `tools/contrast_check.py`; every pair must pass.
