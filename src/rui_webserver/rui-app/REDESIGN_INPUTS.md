# RUI redesign inputs

Facts and open choices for the RUI's visual redesign, gathered while the
styling was moved onto tokens (`STYLE_MIGRATION_LOG.md` records how). This
document proposes no palette or look. It records what the RUI draws today,
where that falls short of WCAG 2.2 AA, and what has to be decided or
supplied before a new look is designed.

All values are from `src/styles/tokens.css` as of 2026-10-06, before the
Direction A restyle. Contrast ratios are computed (WCAG 2.x relative
luminance); target sizes are estimates from the CSS, not measurements, and
are marked so. The style guide page at `/styleguide` shows every token and
shared component in the browser.

**Since then:** the Direction A restyle replaced the palette and roles
(26 palette entries, 130 roles), and resolved most of the decisions in
section 5; sections 1 to 4 below record the RUI as it was before it, and
each of sections 2 to 4 ends with what changed. The spec is
`tools/reference/direction-a-spec.txt`.

## 1. Palette and roles

43 palette tokens (raw values) and 97 semantic roles. Components use only
the roles; several roles share a palette value on purpose, so the redesign
can separate them. "Used in" lists the files that name a role (in CSS as
`var(--nepi-color-...)`, in JavaScript as `Styles.vars.color.*` or
`Styles.values.color.*`), leaving out `tokens.css`, `Styles.js` and the style
guide page. App files (`NepiAppNavSim.*`, `NepiAppOnvifMgr.*`) live in
nepi_apps.

### Palette

| Palette token | Value | Roles that point at it |
|---|---|---|
| `black` | `#000000` | `page-bg`, `divider-blend`, `control-text`, `input-text`, `indicator-text`, `pick-list-text`, `listbox-bg`, `slider-disabled-bg`, `mark-text`, `toggle-track-off-hover` |
| `white` | `#ffffff` | `text`, `divider`, `input-bg`, `listbox-text`, `listbox-selected-text`, `slider-handle-bg`, `slider-dot-bg`, `slider-disabled-handle-bg`, `slider-tooltip-text`, `tooltip-text` |
| `grey-100` | `#e1e6e9` | `text-subtle`, `control-bg`, `pick-list-bg` |
| `grey-150` | `#dddddd` | `text-readout`, `select-compact-text` |
| `grey-200` | `#cccccc` | `listbox-border`, `slider-disabled-track`, `slider-disabled-handle-border` |
| `grey-400` | `#a5abb4` | `text-muted`, `page-rule`, `border`, `status-off` |
| `grey-450` | `#aaaaaa` | `control-group-label`, `text-caption` |
| `grey-500` | `#999999` | `divider-muted`, `status-idle`, `slider-mark-text` |
| `grey-650` | `#555555` | `divider-subtle`, `select-compact-border`, `status-disabled` |
| `grey-700` | `#4d4d4d` | `toggle-track-off`, `toggle-thumb-border-off` |
| `grey-800` | `#3e4043` | `nav-menu-bg` |
| `grey-850` | `#333333` | `select-compact-bg` |
| `blue` | `#00a5ed` | `link`, `nav-active`, `control-bg-pressed`, `pick-list-active-bg`, `pick-list-pending-text` |
| `blue-dark` | `#007bff` | `listbox-selected-bg` |
| `blue-pale` | `#b1d0ee` | (none) |
| `yellow` | `#ffd000` | `input-disabled-bg`, `status-pending`, `pick-list-readonly-bg` |
| `orange` | `#ff9900` | `status-active` |
| `green` | `#228b22` | `status-ok`, `pick-list-selected-bg` |
| `green-vivid` | `#19ab27` | `toggle-track-on`, `toggle-thumb-border-on` |
| `green-vivid-dark` | `#128d15` | `toggle-track-on-hover` |
| `green-bright` | `#00cc44` | `status-linked` |
| `red` | `#a52a2a` | `text-warning`, `text-danger`, `input-modified` |
| `red-bright` | `#ff0000` | `canvas-text`, `input-invalid` |
| `purple` | `#800080` | `input-unvalidated` |
| `grey-300` | `#c0c0c0` | `fieldset-border` |
| `yellow-bright` | `#ffff00` | `mark-bg` |
| `black-alpha-80` | `hsla(0,0%,0%,0.8)` | `body-text` |
| `black-alpha-50` | `hsla(0,0%,0%,0.5)` | `abbr-underline` |
| `black-alpha-20` | `hsla(0,0%,0%,0.2)` | `hr` |
| `black-alpha-12` | `hsla(0,0%,0%,0.12)` | `table-rule` |
| `transparent` | `transparent` | `slider-tap-highlight`, `slider-step-bg`, `slider-tooltip-arrow-clear`, `tooltip-arrow-clear`, `link-bg`, `toggle-bg`, `toggle-tap-highlight` |
| `system-button-text` | `ButtonText` | `button-focus-ring` |
| `grey-25` | `#fafafa` | `toggle-thumb` |
| `grey-75` | `#e9e9e9` | `slider-rail`, `slider-dot-border`, `slider-disabled-default-bg` |
| `grey-175` | `#d9d9d9` | `slider-tooltip-shadow` |
| `grey-580` | `#6c6c6c` | `slider-tooltip-bg` |
| `grey-600` | `#666666` | `slider-mark-text-active` |
| `grey-825` | `#373737` | `tooltip-bg` |
| `blue-azure` | `#0099e0` | `toggle-focus-ring`, `toggle-press-ring` |
| `blue-sky` | `#57c5f7` | `slider-handle-border-active`, `slider-handle-press-glow` |
| `blue-sky-light` | `#96dbfa` | `slider-handle-border`, `slider-handle-focus-ring`, `slider-dot-border-active` |
| `blue-ice` | `#abe2fb` | `slider-track` |
| `black-alpha-17` | `rgba(0, 0, 0, 0.17)` | `tooltip-shadow` |

### Roles

| Role | Value | Palette | Used in |
|---|---|---|---|
| `page-bg` | `#000000` | `black` | AdjustmentWidgets.js, Page.css |
| `text` | `#ffffff` | `white` | NepiDevicePTX-ImageViewer.css, base.css |
| `text-muted` | `#a5abb4` | `grey-400` | NepiSystemNavPose.css, Nepi_IF_Transform.css |
| `text-subtle` | `#e1e6e9` | `grey-100` | NepiSystemNavPose.css |
| `text-warning` | `#a52a2a` | `red` | Nav.js, utilities.css |
| `text-danger` | `#a52a2a` | `red` | Nepi_IF_Transform.css |
| `control-group-label` | `#aaaaaa` | `grey-450` | Nepi_IF_Control.css |
| `text-caption` | `#aaaaaa` | `grey-450` | NepiAppNavSim.css |
| `text-readout` | `#dddddd` | `grey-150` | NepiAppNavSim.css |
| `link` | `#00a5ed` | `blue` | NepiMgrHelp.css, NepiSystemDevice.css |
| `canvas-text` | `#ff0000` | `red-bright` | Nepi_IF_ImageViewer.js |
| `nav-active` | `#00a5ed` | `blue` | Nav.css, Nav.js |
| `nav-menu-bg` | `#3e4043` | `grey-800` | Nav.css |
| `page-rule` | `#a5abb4` | `grey-400` | HorizontalDivider.css |
| `border` | `#a5abb4` | `grey-400` | DragList.css, Section.css |
| `divider` | `#ffffff` | `white` | layout.css |
| `divider-muted` | `#999999` | `grey-500` | layout.css |
| `divider-blend` | `#000000` | `black` | layout.css |
| `divider-subtle` | `#555555` | `grey-650` | NepiAppNavSim.css |
| `control-bg` | `#e1e6e9` | `grey-100` | Button.css, DragList.css, Select.css |
| `control-text` | `#000000` | `black` | Button.css, DragList.css, Select.css |
| `control-bg-pressed` | `#00a5ed` | `blue` | Button.css |
| `select-compact-bg` | `#333333` | `grey-850` | NepiAppNavSim.css |
| `select-compact-text` | `#dddddd` | `grey-150` | NepiAppNavSim.css |
| `select-compact-border` | `#555555` | `grey-650` | NepiAppNavSim.css |
| `input-text` | `#000000` | `black` | Input.css, NepiAppOnvifMgr.css, NepiDeviceRBX-Info.js, NepiDeviceRBX.js, NepiSystemDevice.js, NepiSystemSetup.js, Nepi_IF_Admin.js, Nepi_IF_AdminDeviceNames.js, Nepi_IF_AdminEnable.js, Nepi_IF_DeviceInfo.js, Nepi_IF_NavPose.js, Nepi_IF_SaveData.js, Utilities.js |
| `input-bg` | `#ffffff` | `white` | AdjustmentWidgets.css, RangeAdjustment.css |
| `input-disabled-bg` | `#ffd000` | `yellow` | Input.css |
| `input-modified` | `#a52a2a` | `red` | NepiAppOnvifMgr.css, NepiDeviceRBX-Info.js, NepiSystemDevice.js, Nepi_IF_Admin.js, Nepi_IF_AdminDeviceNames.js, Nepi_IF_AdminEnable.js, Nepi_IF_DeviceInfo.js, Nepi_IF_ImageViewer.js, Nepi_IF_NavPose.js, Nepi_IF_SaveData.js, Utilities.js |
| `input-unvalidated` | `#800080` | `purple` | NepiSystemSetup.js |
| `input-invalid` | `#ff0000` | `red-bright` | Utilities.js |
| `status-ok` | `#228b22` | `green` | BooleanIndicator.css, NepiSystemNavPose.js |
| `status-off` | `#a5abb4` | `grey-400` | BooleanIndicator.css |
| `status-pending` | `#ffd000` | `yellow` | NepiSystemNavPose.js |
| `indicator-text` | `#000000` | `black` | Utilities.js |
| `status-linked` | `#00cc44` | `green-bright` | NepiAppNavSim.css |
| `status-active` | `#ff9900` | `orange` | NepiAppNavSim.css |
| `status-idle` | `#999999` | `grey-500` | NepiAppNavSim.css |
| `status-disabled` | `#555555` | `grey-650` | NepiAppNavSim.css |
| `pick-list-bg` | `#e1e6e9` | `grey-100` | layout.css |
| `pick-list-text` | `#000000` | `black` | layout.css |
| `pick-list-selected-bg` | `#228b22` | `green` | layout.css |
| `pick-list-active-bg` | `#00a5ed` | `blue` | layout.css |
| `pick-list-pending-text` | `#00a5ed` | `blue` | layout.css |
| `pick-list-readonly-bg` | `#ffd000` | `yellow` | layout.css |
| `listbox-bg` | `#000000` | `black` | ListBox.css |
| `listbox-text` | `#ffffff` | `white` | ListBox.css |
| `listbox-border` | `#cccccc` | `grey-200` | ListBox.css |
| `listbox-selected-bg` | `#007bff` | `blue-dark` | ListBox.css |
| `listbox-selected-text` | `#ffffff` | `white` | ListBox.css |
| `slider-disabled-bg` | `#000000` | `black` | AdjustmentWidgets.css, AdjustmentWidgets.js, RangeAdjustment.css, RangeAdjustment.js, RangeAdjustmentAbs.js |
| `slider-tap-highlight` | `transparent` | `transparent` | third-party.css |
| `slider-rail` | `#e9e9e9` | `grey-75` | third-party.css |
| `slider-track` | `#abe2fb` | `blue-ice` | third-party.css |
| `slider-handle-bg` | `#ffffff` | `white` | third-party.css |
| `slider-handle-border` | `#96dbfa` | `blue-sky-light` | third-party.css |
| `slider-handle-border-active` | `#57c5f7` | `blue-sky` | third-party.css |
| `slider-handle-focus-ring` | `#96dbfa` | `blue-sky-light` | third-party.css |
| `slider-handle-press-glow` | `#57c5f7` | `blue-sky` | third-party.css |
| `slider-mark-text` | `#999999` | `grey-500` | third-party.css |
| `slider-mark-text-active` | `#666666` | `grey-600` | third-party.css |
| `slider-step-bg` | `transparent` | `transparent` | third-party.css |
| `slider-dot-bg` | `#ffffff` | `white` | third-party.css |
| `slider-dot-border` | `#e9e9e9` | `grey-75` | third-party.css |
| `slider-dot-border-active` | `#96dbfa` | `blue-sky-light` | third-party.css |
| `slider-disabled-default-bg` | `#e9e9e9` | `grey-75` | third-party.css |
| `slider-disabled-track` | `#cccccc` | `grey-200` | third-party.css |
| `slider-disabled-handle-border` | `#cccccc` | `grey-200` | third-party.css |
| `slider-disabled-handle-bg` | `#ffffff` | `white` | third-party.css |
| `slider-tooltip-text` | `#ffffff` | `white` | third-party.css |
| `slider-tooltip-bg` | `#6c6c6c` | `grey-580` | third-party.css |
| `slider-tooltip-shadow` | `#d9d9d9` | `grey-175` | third-party.css |
| `slider-tooltip-arrow-clear` | `transparent` | `transparent` | third-party.css |
| `tooltip-text` | `#ffffff` | `white` | third-party.css |
| `tooltip-bg` | `#373737` | `grey-825` | third-party.css |
| `tooltip-shadow` | `rgba(0, 0, 0, 0.17)` | `black-alpha-17` | third-party.css |
| `tooltip-arrow-clear` | `transparent` | `transparent` | third-party.css |
| `body-text` | `hsla(0,0%,0%,0.8)` | `black-alpha-80` | base.css |
| `link-bg` | `transparent` | `transparent` | base.css |
| `mark-bg` | `#ffff00` | `yellow-bright` | base.css |
| `mark-text` | `#000000` | `black` | base.css |
| `button-focus-ring` | `ButtonText` | `system-button-text` | base.css |
| `fieldset-border` | `#c0c0c0` | `grey-300` | base.css |
| `hr` | `hsla(0,0%,0%,0.2)` | `black-alpha-20` | base.css |
| `abbr-underline` | `hsla(0,0%,0%,0.5)` | `black-alpha-50` | base.css |
| `table-rule` | `hsla(0,0%,0%,0.12)` | `black-alpha-12` | base.css |
| `toggle-track-off` | `#4d4d4d` | `grey-700` | AsyncToggle.css, third-party.css |
| `toggle-track-off-hover` | `#000000` | `black` | AsyncToggle.css, third-party.css |
| `toggle-track-on` | `#19ab27` | `green-vivid` | AsyncToggle.css, third-party.css |
| `toggle-track-on-hover` | `#128d15` | `green-vivid-dark` | AsyncToggle.css, third-party.css |
| `toggle-thumb-border-off` | `#4d4d4d` | `grey-700` | AsyncToggle.css, third-party.css |
| `toggle-thumb-border-on` | `#19ab27` | `green-vivid` | AsyncToggle.css, third-party.css |
| `toggle-bg` | `transparent` | `transparent` | third-party.css |
| `toggle-tap-highlight` | `transparent` | `transparent` | third-party.css |
| `toggle-thumb` | `#fafafa` | `grey-25` | third-party.css |
| `toggle-focus-ring` | `#0099e0` | `blue-azure` | third-party.css |
| `toggle-press-ring` | `#0099e0` | `blue-azure` | third-party.css |

## 2. Contrast audit

**Method.** Every pair of foreground and background colors the RUI
actually draws, found by reading where each role is used. Text needs 4.5:1.
No text in the RUI is large in the WCAG sense (24px, or 18.66px bold): the
biggest is the 18px bold license banner and the 18px license link, so every
text pair is held to 4.5:1. Non-text elements (borders, dividers, control
boundaries, indicators, focus marks, slider tracks) need 3:1 against what
is next to them. A few non-text rows compare one state's color with the
other state's, because there the color is what tells the states apart.

Not covered: the ColoredIndicator (its color is live data, and nothing in
the RUI renders one today apart from the style guide), the browser's own
focus ring, disabled and placeholder colors, and images.

**Headline: 6 of 35 text pairs are below 4.5:1, and 11 of 37 non-text
comparisons are below 3:1 (3 of those 11 compare two states).**

### Text (4.5:1)

| Foreground | Background | Ratio | Needs | Result | Where |
|---|---|---|---|---|---|
| `text` #ffffff | `page-bg` #000000 | 21.00:1 | 4.5:1 | pass | Body text, Section titles, labels, field labels, nav items |
| `text-muted` #a5abb4 | `page-bg` #000000 | 9.08:1 | 4.5:1 | pass | Transform editor captions and its Transform expander |
| `text-subtle` #e1e6e9 | `page-bg` #000000 | 16.70:1 | 4.5:1 | pass | NavPose frame editor captions |
| `text-warning` #a52a2a | `page-bg` #000000 | 2.96:1 | 4.5:1 | **below** | Motor speed warning (RBX), clock-skew boxes, UNLICENSED banner (18px bold) |
| `text-warning` #a52a2a | `input-disabled-bg` #ffd000 | 4.82:1 | 4.5:1 | pass | Stale A/B file-system warning (bold, read-only Input) |
| `text-danger` #a52a2a | `page-bg` #000000 | 2.96:1 | 4.5:1 | **below** | Clear Transform (12px) |
| `control-group-label` #aaaaaa | `page-bg` #000000 | 9.04:1 | 4.5:1 | pass | Label beside a row of grouped controls (12px) |
| `text-caption` #aaaaaa | `page-bg` #000000 | 9.04:1 | 4.5:1 | pass | Nav sim app captions and port readout (12px) |
| `text-readout` #dddddd | `page-bg` #000000 | 15.46:1 | 4.5:1 | pass | Nav sim app GPS values (12px) |
| `link` #00a5ed | `page-bg` #000000 | 7.60:1 | 4.5:1 | pass | Help links, license link (18px) |
| `nav-active` #00a5ed | `page-bg` #000000 | 7.60:1 | 4.5:1 | pass | Current page in the nav bar (bold) |
| `text` #ffffff | `nav-menu-bg` #3e4043 | 10.40:1 | 4.5:1 | pass | Nav submenu items |
| `nav-active` #00a5ed | `nav-menu-bg` #3e4043 | 3.77:1 | 4.5:1 | **below** | Current item in a nav submenu (bold) |
| `control-text` #000000 | `control-bg` #e1e6e9 | 16.70:1 | 4.5:1 | pass | Button, Select, Option, DragList items |
| `control-text` #000000 | `control-bg-pressed` #00a5ed | 7.60:1 | 4.5:1 | pass | Button while pressed |
| `input-modified` #a52a2a | `control-bg` #e1e6e9 | 5.63:1 | 4.5:1 | pass | Onvif app Apply Changes |
| `input-text` #000000 | `input-bg` #ffffff | 21.00:1 | 4.5:1 | pass | Editable Input (the browser's white field) |
| `input-text` #000000 | `input-disabled-bg` #ffd000 | 14.27:1 | 4.5:1 | pass | Read-only (disabled) Input |
| `input-modified` #a52a2a | `input-bg` #ffffff | 7.08:1 | 4.5:1 | pass | Edited Input, not sent (bold) |
| `input-modified` #a52a2a | `input-disabled-bg` #ffd000 | 4.82:1 | 4.5:1 | pass | Onvif app UUID box while read-only and edited (bold) |
| `input-unvalidated` #800080 | `input-bg` #ffffff | 9.42:1 | 4.5:1 | pass | Subnet and gateway boxes before a valid entry |
| `input-invalid` #ff0000 | `input-bg` #ffffff | 4.00:1 | 4.5:1 | **below** | Non-numeric nested float field |
| `pick-list-text` #000000 | `pick-list-bg` #e1e6e9 | 16.70:1 | 4.5:1 | pass | Pick list item |
| `pick-list-text` #000000 | `pick-list-selected-bg` #228b22 | 4.78:1 | 4.5:1 | pass | Selected pick list item |
| `pick-list-text` #000000 | `pick-list-active-bg` #00a5ed | 7.60:1 | 4.5:1 | pass | Active pick list item |
| `pick-list-text` #000000 | `pick-list-readonly-bg` #ffd000 | 14.27:1 | 4.5:1 | pass | Read-only pick list item |
| `pick-list-pending-text` #00a5ed | `pick-list-bg` #e1e6e9 | 2.20:1 | 4.5:1 | **below** | "Connecting" placeholder item |
| `listbox-text` #ffffff | `listbox-bg` #000000 | 21.00:1 | 4.5:1 | pass | ListBox item |
| `listbox-selected-text` #ffffff | `listbox-selected-bg` #007bff | 3.98:1 | 4.5:1 | **below** | Selected ListBox item |
| `select-compact-text` #dddddd | `select-compact-bg` #333333 | 9.30:1 | 4.5:1 | pass | Nav sim app selects (12px) |
| `status-linked` #00cc44 | `page-bg` #000000 | 9.72:1 | 4.5:1 | pass | Nav sim app Mavros Node, bound (12px) |
| `status-active` #ff9900 | `page-bg` #000000 | 9.81:1 | 4.5:1 | pass | Nav sim app Moving: yes (12px) |
| `status-idle` #999999 | `page-bg` #000000 | 7.37:1 | 4.5:1 | pass | Nav sim app not bound / not moving (12px) |
| `slider-tooltip-text` #ffffff | `slider-tooltip-bg` #6c6c6c | 5.25:1 | 4.5:1 | pass | Value bubble over a dragged slider handle (12px) |
| `tooltip-text` #ffffff | `tooltip-bg` #373737 | 11.90:1 | 4.5:1 | pass | Hover tooltips (12px) |

### Non-text (3:1)

| Foreground | Background | Ratio | Needs | Result | Where |
|---|---|---|---|---|---|
| `border` #a5abb4 | `page-bg` #000000 | 9.08:1 | 3:1 | pass | Section border |
| `divider` #ffffff | `page-bg` #000000 | 21.00:1 | 3:1 | pass | Divider between groups of controls |
| `divider-muted` #999999 | `page-bg` #000000 | 7.37:1 | 3:1 | pass | Divider above the process selector |
| `divider-subtle` #555555 | `page-bg` #000000 | 2.82:1 | 3:1 | **below** | Nav sim app section divider |
| `page-rule` #a5abb4 | `page-bg` #000000 | 9.08:1 | 3:1 | pass | Rule under the nav bar |
| `listbox-border` #cccccc | `page-bg` #000000 | 13.08:1 | 3:1 | pass | ListBox border |
| `control-bg` #e1e6e9 | `page-bg` #000000 | 16.70:1 | 3:1 | pass | Button, Select and pick list header against the page |
| `control-bg-pressed` #00a5ed | `page-bg` #000000 | 7.60:1 | 3:1 | pass | Pressed Button against the page |
| `input-bg` #ffffff | `page-bg` #000000 | 21.00:1 | 3:1 | pass | Editable Input field against the page |
| `input-disabled-bg` #ffd000 | `page-bg` #000000 | 14.27:1 | 3:1 | pass | Read-only Input field against the page |
| `status-ok` #228b22 | `page-bg` #000000 | 4.78:1 | 3:1 | pass | BooleanIndicator on; NavPose dot connected |
| `status-off` #a5abb4 | `page-bg` #000000 | 9.08:1 | 3:1 | pass | BooleanIndicator off |
| `status-ok` #228b22 | `status-off` #a5abb4 | 1.90:1 | 3:1 | **below** | BooleanIndicator on against off (the two states) |
| `status-pending` #ffd000 | `page-bg` #000000 | 14.27:1 | 3:1 | pass | NavPose dot connecting |
| `status-linked` #00cc44 | `page-bg` #000000 | 9.72:1 | 3:1 | pass | Nav sim dot linked |
| `status-active` #ff9900 | `page-bg` #000000 | 9.81:1 | 3:1 | pass | Nav sim dot running, nothing linked |
| `status-disabled` #555555 | `page-bg` #000000 | 2.82:1 | 3:1 | **below** | Nav sim dot disabled |
| `pick-list-selected-bg` #228b22 | `page-bg` #000000 | 4.78:1 | 3:1 | pass | Selected pick list item against the page |
| `pick-list-active-bg` #00a5ed | `page-bg` #000000 | 7.60:1 | 3:1 | pass | Active pick list item against the page |
| `pick-list-selected-bg` #228b22 | `pick-list-bg` #e1e6e9 | 3.49:1 | 3:1 | pass | Selected item against an unselected one |
| `pick-list-active-bg` #00a5ed | `pick-list-bg` #e1e6e9 | 2.20:1 | 3:1 | **below** | Active item against an unselected one |
| `select-compact-border` #555555 | `page-bg` #000000 | 2.82:1 | 3:1 | **below** | Nav sim select border against the page |
| `select-compact-border` #555555 | `select-compact-bg` #333333 | 1.69:1 | 3:1 | **below** | Nav sim select border against its fill |
| `toggle-track-off` #4d4d4d | `page-bg` #000000 | 2.48:1 | 3:1 | **below** | Toggle track, off |
| `toggle-track-on` #19ab27 | `page-bg` #000000 | 6.90:1 | 3:1 | pass | Toggle track, on |
| `toggle-track-on` #19ab27 | `toggle-track-off` #4d4d4d | 2.78:1 | 3:1 | **below** | Toggle on against off (color is the confirmed state) |
| `toggle-thumb` #fafafa | `toggle-track-off` #4d4d4d | 8.10:1 | 3:1 | pass | Toggle thumb on the off track |
| `toggle-thumb` #fafafa | `toggle-track-on` #19ab27 | 2.92:1 | 3:1 | **below** | Toggle thumb on the on track |
| `toggle-focus-ring` #0099e0 | `page-bg` #000000 | 6.63:1 | 3:1 | pass | Toggle focus ring |
| `slider-rail` #e9e9e9 | `page-bg` #000000 | 17.30:1 | 3:1 | pass | Slider rail |
| `slider-track` #abe2fb | `page-bg` #000000 | 15.00:1 | 3:1 | pass | Slider track (the filled part) |
| `slider-track` #abe2fb | `slider-rail` #e9e9e9 | 1.15:1 | 3:1 | **below** | Slider track against its rail |
| `slider-handle-border` #96dbfa | `page-bg` #000000 | 13.81:1 | 3:1 | pass | Slider handle border |
| `slider-handle-focus-ring` #96dbfa | `page-bg` #000000 | 13.81:1 | 3:1 | pass | Slider handle focus ring |
| `slider-rail` #e9e9e9 | `slider-disabled-bg` #000000 | 17.30:1 | 3:1 | pass | Slider rail on a disabled row |
| `slider-disabled-track` #cccccc | `slider-rail` #e9e9e9 | 1.32:1 | 3:1 | **below** | Disabled slider track against its rail |
| `slider-disabled-handle-border` #cccccc | `slider-disabled-bg` #000000 | 13.08:1 | 3:1 | pass | Disabled slider handle border |

The toggle's check and cross icons are white, drawn by react-toggle's
JavaScript (an inline `fill`), so no stylesheet or token reaches them:

| Graphic | Background | Ratio | Needs | Result |
|---|---|---|---|---|
| toggle icons (#ffffff, react-toggle JS) | `toggle-track-off` #4d4d4d | 8.45:1 | 3:1 | pass |
| toggle icons (#ffffff, react-toggle JS) | `toggle-track-on` #19ab27 | 3.05:1 | 3:1 | pass |

**After Direction A.** `tools/contrast_check.py` checks the 62 pairs in
`tools/contrast-pairs.json` (40 text, 22 non-text), the spec's list, which
covers every row above and the states Direction A added (focus rings,
indicator shapes, selected outlines, edited borders). All 62 pass. The
five lowest are `control-border` on `surface` and `status-off` on
`surface` (both 3.24:1, needing 3:1), `control-border` on `page-bg`
(3.52:1), `slider-track` on `slider-rail` (4.72:1), and the lowest text
pair, `nav-active` on `nav-menu-bg` (6.10:1, needing 4.5:1). Run it after
any palette change.

## 3. Target sizes (estimates)

Threshold: 24 by 24 CSS pixels (WCAG 2.2, 2.5.8 Target Size, Minimum).
These are estimates from the CSS, not measurements:

- `html` sets `font: 93.75%/1.5em`, so the root size is 15px and the line
  height computes to a fixed 22.5px that every element inherits unless it
  sets its own. `button`, `input`, `select` and `textarea` take it too
  (normalize's `font: inherit`).
- Chrome's defaults are assumed for what the RUI does not set: a text
  input's 1px by 2px padding and 2px border. A select's height comes from
  its font metrics, not its line height, so selects are given as a range.
- Text widths assume about 0.55em per character.

| Control | Size, W x H (px, estimated) | From | Result |
|---|---|---|---|
| Button (Button.css), one-word label | text + 16 x 30.5 | 22.5 line + 4px padding top and bottom; 8px each side | pass |
| Nav sim app + / x buttons | about 25 x 17 | line height 1 at 15px + 1px padding top and bottom | **below** (height) |
| NavPose New / Copy / Delete | a third of the row x 30.5 | 22.5 line + 4px padding top and bottom | pass |
| Select (Select.css) | text + 16 + arrow x 25 to 30.5 | font metrics or 22.5 line, + 4px padding top and bottom | pass |
| Pick list header (whole bar is the target) | full width x 25 to 30.5 | the Select inside it | pass |
| Pick list arrow on its own | 10 x 25 to 30.5 | `--nepi-pick-list-arrow-width` | the header around it is the target |
| Nav sim app selects (12px) | text + 12 + arrow x 24 to 32.5 | 12px metrics or 22.5 line, + 4px padding and 1px border, top and bottom | at or near the threshold |
| Input | layout width x 28.5 | 22.5 line + 1px padding + 2px border, top and bottom | pass |
| Toggle (react-toggle, AsyncToggle) | 50 x 24 | react-toggle's track | pass (exactly 24) |
| Slider: whole control | layout width x 14 | rc-slider's 14px height, padding included | **below** (height) |
| Slider and range handles | 14 x 14 | rc-slider's handle | **below** |
| Pick list item | full width x 30.5 | 22.5 line + 4px padding top and bottom | pass |
| ListBox / IndexedListBox item | full width x 22.5 | 22.5 line, no padding | **below** (height) |
| Nav page link | text x 22.5 | 22.5 line, no padding | **below** (height) |
| Nav submenu link | text x 22.5 | 22.5 line, no padding | **below** (height) |
| Transform expander and Clear Transform (12px text) | full width x 22.5 | 22.5 line, no padding | **below** (height) |
| Help and license links | text x 22.5 | 22.5 line | below; exempt only where a link sits inside a sentence |

**After Direction A** (from the CSS, not measured): Button and Select are
at least 40px tall (`--nepi-size-control`), Input 34px, pick-list items and
ListBox items 32px, nav page links 44px and submenu links 32px. Slider
controls are 24px tall with the rail centered, and each 16px handle has a
24px hit area. The transform editor's expander and Clear Transform reach
24px through padding, and the nav sim's + and x buttons are at least 24px
wide. In the dense rows (the image viewer's tools row, the two PTX jog
rows, the NavPose frame editor) buttons are 32px tall. The native range
input (PTX jog speed) is 24px tall. Every row in the table now passes.

## 4. Focus visibility

- **No RUI stylesheet defines a focus style, and none removes the
  browser's.** base.css keeps normalize.css's `a:active, a:hover {
  outline-width: 0 }`, which affects only hover and press. No element sets
  `tabIndex`.
- **Browser's default ring only:** Button, Input, Select, Nav page links,
  text links, and DragList items (react-beautiful-dnd makes them focusable).
  Whether that ring is visible enough depends on the browser.
- **The library's own ring:** react-toggle's thumb
  (`--nepi-color-toggle-focus-ring`), and the rc-slider handle
  (`--nepi-color-slider-handle-focus-ring`). The slider drops its ring after
  a mouse click (rc-slider's click-focused state).
- **No focus style at all, because they cannot take focus** (click handlers
  on `div`, `li` or `body` elements, no `tabIndex`, so no keyboard access
  either):
  - every pick list's header and items;
  - ListBox and IndexedListBox items;
  - the Nav submenu trigger (opens on mouse hover only);
  - the transform editor's expander and Clear Transform.
- **A disabled Button looks the same as an enabled one.** Button.css's
  color and background override the browser's disabled look. Only the
  NavPose frame buttons dim when disabled (`opacity: 0.4`).

**After Direction A.** base.css draws a 2px `focus-ring` outline, offset
2px, on `:focus-visible` for every focusable element. Input and Select
draw focus as a `focus-ring` border and a 3px `focus-halo` instead; a
toggle shows a 2px ring on its thumb; a slider handle shows a ring and a
glow on keyboard focus. A disabled Button has its own look
(`control-disabled-*`), and the NavPose frame buttons no longer dim on top
of it. The elements that cannot take focus still cannot: keyboard access
is a separate task (decision 26).

## 5. Decisions needed

From both migration runs. The last column is what the Direction A restyle
(`tools/reference/direction-a-spec.txt`) did with each; `STYLE_MIGRATION_LOG.md`
has the details.

| # | Decision | Options | Recommendation | Direction A |
|---|---|---|---|---|
| 1 | `<Label style={{fontWeight: 'bold'}}>` does nothing: Label reads `labelStyle` (6 places in the PTX, Motor and NPX components) | switch to `labelStyle` (those captions turn bold); delete the prop; leave it | Decide per screen; the authors evidently meant bold. | **Resolved**: the six props deleted; those captions are standard labels. |
| 2 | `style` on `<AsyncToggle>` and on EnableAdjustment's `<Toggle>` reaches only the hidden checkbox (5 places) | delete; leave | Delete: no visible effect. | **Resolved**: deleted (four AsyncToggles in the two PTX controls files, EnableAdjustment's Toggle and its `Styles.Create`). |
| 3 | Nav's SubNavMenu never reads its `style` prop, and `styles.root` was never defined | delete the dead code; wire them up | Delete. | **Resolved**: deleted. |
| 4 | `NepiMgrScripts.js` and `NepiAppOnvifMgr.js` pass `style` to ListBox, which ignores it (lists render white on black) | delete; give ListBox a light variant | Delete: the lists have always rendered in ListBox colors. | **Resolved**: deleted in both files, with their ignore comments. |
| 5 | Dead styling: `{ align: 'left' }` in Nepi_IF_ImageViewer, the canvas `fillStyle`/`font` that nothing draws with, the white background on slider and range value boxes that never shows | delete; leave | Delete. | **Resolved**: deleted; no code draws text on that canvas (`fillText`/`strokeText` appear nowhere). Its `textAlign` line stays. |
| 6 | `Nepi_SDK.js` keeps one inline divider (style_check lists it as protected) | convert to `nepi-divider` when the file may be edited; leave | Convert, then drop its `PROTECTED_LINES` entry. | **Resolved**: `nepi-divider`; `PROTECTED_LINES` is empty. |
| 7 | Pre-existing breaks: `Nepi_IF_Selector.js` is truncated mid-JSX; `NepiDataNavPoseViewer.js` imports a missing file; `NepiSystemConnect.js` calls an undefined `qr` | fix in a functional change; leave | Fix before those files are built. | Deferred: a separate task. |
| 8 | `NepiSystemNavPose.js` reads `Styles.vars.colors.grey` and `.yellow`, which never existed: one status dot state has no color, and a "None" label takes the default text color | map them to status roles; add roles; delete | Add the intended state colors as status roles. | **Resolved**: indicator looks -- connected on, connecting and available pending, unavailable off; "None" in `text-muted`. |
| 9 | `Styles.vars.spacing.none` (AdjustmentWidgets) never existed | use 0; delete | Use 0. | **Resolved**: 0 (it was already gone). |
| 10 | NavPose's Pub Rate Input `flex: 1` never applies | delete; make the cell a flex row | Delete unless a flex row is wanted. | **Resolved**: deleted. |
| 11 | Text color is set on every element (base.css `*` rule), so color never inherits | keep; let color inherit from `body` (a pass over components that rely on it) | Inherit from `body` in the redesign, then remove the color rules that only undo `*`. | **Resolved**: the `*` color rule is gone; `body` sets `text` and form controls inherit. |
| 12 | The body element's own color (`--nepi-color-body-text`, 80% black) shows only on nested `<body>` items with no class | resolve with 11 | Resolve with 11. | **Resolved** with 11: `body-text` is `text`. |
| 13 | Two-column value pairs still float (`nepi-pair__*`); 288 one-off widths and heights stay inline | keep; move to flex or grid in layout.css | Move the pattern to flex in layout.css; change per-page widths page by page. | **Resolved**: flex in layout.css (Label adds `nepi-label__content--pair` when its children are pair cells); per-page widths stay. |
| 14 | `public/index.html` paints `<body style="background-color:#000000">` before any CSS loads | keep the literal; inline a `<style>` with the same value | Keep it, and change it by hand whenever `--nepi-color-page-bg` changes. | **Resolved**: `#0B0F14`, with a comment naming the token. |
| 15 | Pick-list items are nested `<body>` elements (not valid HTML) | change to `<span>` (an element change); leave | Change in a functional change; give `nepi-pick-list__text` the font settings `body` supplies. | Deferred: a separate task (base.css's body rule still gives the nested elements their font settings). |
| 16 | em sizes in the transform editors and NavPose page became px tokens, so they no longer follow their parent | accept; restore em | Accept. | Kept: accepted. |
| 17 | `--active` (blue) means both "on" and "the one chosen" in different pick lists | keep; add a separate chosen state and role | Add a chosen state in the redesign. | **Resolved**: the selected modifier where active meant chosen (app selector, NavPose frames); eight lists let an item be on and selected at once. |
| 18 | `Scripts.css`'s `.nepi-listbox` rule is global (60vh tall, full width, for every ListBox) | scope it to the Scripts page; leave | Scope it. | **Resolved**: scoped to `.nepi-mgr-scripts`. |
| 19 | Off-scale tokens: `space-offscale-6`, `font-size-offscale-tiny`, `space-offscale-1`, `line-height-offscale-1` | fold each onto the scale; keep | Fold in the redesign. | **Resolved**: folded onto `space-small`, `font-size-small`, `space-xs` and `line-height-small`. |
| 20 | The Onvif app's Apply Changes label is now red while an edit is unsent (it was black before ButtonMenu changed) | keep red; set it back to the control text color | Keep: it matches the edited boxes. | **Resolved**: kept, now amber (`input-modified`). |
| 21 | The nav sim app uses native selects with its own dark colors, and status colors unlike the rest of the RUI (green `#00cc44` vs `#228b22`; orange vs yellow) | keep; move to Select and the shared status roles | Unify in the redesign. | **Resolved**: Select look on the `select-compact` roles; shared status colors; indicator looks for the dots. |
| 22 | Two base sizes must move together: `--nepi-font-size-root` (93.75%) and `--nepi-font-size-regular` (15px) | keep both; derive the scale from the root in rem | Pick one source in the redesign (root size, rest in rem). | **Resolved**: the root size is the one source; every font size is in rem. |
| 23 | base.css keeps typography.js's rules for elements the RUI does not render (tables, `hr`, `abbr`, `mark`, `fieldset`, headings) | keep as the reset; trim | Keep until the redesign rewrites base.css. | Kept: base.css keeps the reset. |
| 24 | Contrast below WCAG AA (section 2): warning and danger red on black, the active item in a nav submenu, invalid input red, the pick-list placeholder, the selected ListBox item; the nav sim grey `#555` divider, dot and select border; the off toggle track and on/off track pair; the thumb on the on track; the slider track against its rail; on/off and active/inactive state pairs | fix in the new palette | Fix every one in the new palette. | **Resolved**: all 62 pairs in `tools/contrast-pairs.json` pass (`tools/contrast_check.py`). |
| 25 | Targets below 24 px (section 3): slider and handles, ListBox items, nav links, the nav sim + / x buttons, the transform editor's text actions | enlarge; keep | Enlarge in the redesign. | **Resolved**: see section 3, after Direction A. |
| 26 | Focus: no RUI focus style; pick lists, ListBox items, the nav submenu and the transform editor's actions cannot be focused at all | add a `:focus-visible` style and token; make them keyboard-reachable (a behavior change, separate task) | Add a focus style in the redesign; plan keyboard access separately. | **Half resolved**: the focus style is in; keyboard access is deferred (a behavior change). |
| 27 | A disabled Button looks enabled | add a disabled modifier and tokens; leave | Add one. | **Resolved**: a disabled look in Button.css. |
| 28 | `style_check.py` checks only the .js files the inventory baseline lists, so a new file (StyleGuide.js today) is not checked | also check every .js under `src/` except installed app copies; keep | Extend the check; until then, run its checks on new files by hand. | **Resolved**: `style_check.py` checks every .js under `src/` except installed app copies. |
| 29 | Only latin and latin-ext Roboto are bundled | add Cyrillic, Greek or Vietnamese files; keep | Add them only if device or topic names need them. | Kept: latin and latin-ext (500 added for Direction A's medium weight). |
| 30 | base.css now goes through the build's CSS minifier, which may rewrite values into equivalent forms (not verified here) | verify computed styles in the container | Verify, per the final report's container checks. | Deferred: a container check (final report). |
| 31 | react-toggle's check and cross icons are white SVG fills in its JavaScript; the tokens do not reach them | pass the `icons` prop; keep | Pass `icons` if the redesign changes them. | **Resolved**: hidden with CSS. |
| 32 | Packages still installed but unused: typography, react-typography; `Theme.js` unused; react-circular-progressbar's stylesheet imported but no component renders one | remove (needs npm); keep | Remove in the next dependency change. | Deferred: the next dependency change. |

## 6. Brand inputs needed

Direction A supplied the colors (the ink ramp, brand blue, green, amber and
red), kept the RUI dark, and kept Roboto, adding weight 500; readouts use
tabular numbers rather than a monospace face. The logo files are still
open. The list as it was:

- **Brand colors**, as hex values:
  - primary: `TBD`
  - secondary: `TBD`
  - accent: `TBD`
  - neutrals (dark ground, raised surface, text): `TBD`
  - status (ok, pending or warning, error, off): `TBD`
  - focus ring: `TBD`
  - whether the RUI stays dark: `TBD`
- **Logo files**:
  - the logo and "powered by NEPI" mark today are `src/assets/logo.webp` and `src/assets/powered_by_nepi.webp`;
  - needed: SVG masters for dark and light grounds, `TBD`;
  - the minimum size and clear space, `TBD`.
- **Font**:
  - today Roboto 400 and 700, bundled (SIL OFL), with sans-serif as fallback;
  - choice: keep Roboto or `TBD`, the weights, and whether readouts get a monospace face, `TBD`;
  - any font must be licensed for bundling, because the RUI must not fetch fonts from the internet.

## 7. Screenshots to take before the redesign

Take these on a device before any redesign change lands, for comparison
afterwards. They follow the style guide's sections; take `/styleguide` itself
too, once this preparation is deployed.

- **Colors and type**:
  - the Connecting screen (no ROS connection);
  - the Dashboard;
  - a page showing the UNLICENSED banner, and one showing the EDUCATION banner.
- **Controls**:
  - System > Admin and System > Setup, including a subnet box with an invalid entry (purple);
  - the System device page with the clock-skew warning showing;
  - System > Software with the stale A/B file-system warning;
  - a device page with toggles, including one clicked on a slow link (pending);
  - the PTX and IDX controls (sliders, normal and disabled, with a value bubble while dragging);
  - an edited input before Enter (any Editable Input Box).
- **Indicators**:
  - the Onvif app (BooleanIndicators);
  - the NavPose page (status dots, connected and connecting);
  - the nav sim app with an instance linked, running and disabled.
- **Layout**:
  - any page with Sections and Labels;
  - Predict, TimeSeries or Tracking (blend divider);
  - Process (muted divider);
  - the Apps page (scroll boxes);
  - the nav bar with the Help submenu open.
- **Lists and tooltips**:
  - the Apps, Drivers and AI Models pick lists (a selected and an active item);
  - the Devices selector while an app is still connecting (pending placeholder);
  - the Connect page (read-only comms order list);
  - the Scripts page and the Onvif app (ListBox, with a selected row);
  - a hover tooltip on an adjustment label.
- **App components**:
  - the file publishers (image, video, depthmap) with the folder list open;
  - the image viewer;
  - the nav sim app for each simulator kind, and GPS with Advanced Options open;
  - the Onvif app with an unsent edit.
- **Transform editor**: expanded, on the NavPose page and in a component that embeds it.
