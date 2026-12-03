# RUI Style Migration Log

Working log for the styling refactor that moves the RUI's colors, spacing,
font sizes and layout rules into `src/styles/tokens.css` and named classes,
without changing how the RUI looks or behaves. The convention it follows is
written up in `STYLEGUIDE.md`.

Line numbers in this log are the **pre-change** line numbers (the `-` side
of `git diff`), unless an entry says otherwise. Paths are relative to
`src/` unless they start with `tools/` or `public/`.

## Starting numbers (Step 2, before any source edit)

- `tools/control-inventory.baseline.json` written from 115 tracked .js
  files: 4,402 events (elements, JSX text, and strings in child
  expressions). 114 files balance cleanly. `Nepi_IF_Selector.js` does not:
  it is already truncated in `renderControls()` (see Decisions needed), and
  the baseline records it as it is.
- Inline `style=` attributes: **850** in 88 of 115 files. Step 1 reported
  865 from a regex; 13 of those were inside comments and 2 were
  `const style = {` declarations in `Nav.js`.
- `Styles.Create` blocks: 20 in 19 files.
- `element.style` assignments (dirty-input marking and similar): 55 in 12
  files.
- `python3 tools/style_check.py`: **FAIL, 133 problems** -- 132 color
  literals outside `tokens.css` (93 white dividers -- a 94th,
  `NepiSystemDevice.js:1268`, is commented out -- 4 black dividers, 1
  `#999999` divider, the 12 hue literals in `Styles.js`, 6 in
  `AsyncToggle.css`, 5 in `ListBox.css`, `#aaa` in `Nepi_IF_Control.js`,
  `'white'`/`'black'` in `NepiMgrScripts.js` and `NepiDevicePTX-ImageViewer.js`,
  `'red'`/`'black'` in `Utilities.js`, canvas `'red'` in
  `Nepi_IF_ImageViewer.js`, `'purple'` in `NepiSystemSetup.js`) and 1
  for `styles/tokens.css` not existing yet.

Reference CSS read (download only, never installed or copied into the repo):
the npm tarballs of `typography` 0.16.17, `typography-normalize` 0.14.0,
`rc-slider` 8.6.9, `rc-tooltip` 3.7.3, `react-toggle` 4.0.2 and
`react-circular-progressbar` 1.0.0, each matching its `package-lock.json`
integrity hash. Findings are under Specificity exceptions.

## Progress

One line per tracked file in `src/`. "Not reached by the core build" means
`index.js` does not import it in this checkout; those files are expected to
compile once app and driver components are copied in, and get the same
treatment as the rest.

- `AdjustmentWidgets.js` -- done (Step 5): row/label/control are the shared `nepi-adjustment` classes, parts in AdjustmentWidgets.css; slider style picked at runtime became modifier classes; handleStyle/trackStyle/railStyle left unchanged (not style/className props)
- `AngleAdjustment.js` -- done (Step 5): AngleAdjustment.css [not reached by the core build]
- `App.js` -- skipped: no styling to convert
- `AsyncToggle.js` -- skipped: no styling to convert
- `Background.js` -- done (Step 7): background-repeat/attachment/size, height, margin and padding moved to Background.css; the image URL (a webpack asset import) stays inline
- `BooleanIndicator.js` -- done (Step 5): BooleanIndicator.css, rules qualified with `.nepi-button`
- `Button.js` -- done (Step 5): Button.css; pressed look is the `nepi-button--pressed` modifier driven by a `pressed` flag, handlers and buttonDownAction/buttonUpAction calls unchanged; ButtonMenu adds `nepi-button-menu__item` to each child instead of replacing its style; caller className and style still apply
- `ColoredIndicator.js` -- done (Step 5): ColoredIndicator.css, qualified with `.nepi-button`; indicator_color stays inline (live data)
- `Columns.js` -- done (Step 5): Columns.css; the `0 8px` gutter is now `calc(var(--nepi-space-regular) / 2)`, the same 8px the `.raw / 2` arithmetic produced; alignColumns and a Column's style stay inline
- `ComponentRegistry.js` -- skipped: must not be edited (prompt); no styling in it [not reached by the core build]
- `DragList.js` -- done (Step 5): DragList.css; width prop and react-beautiful-dnd drag style stay inline [not reached by the core build]
- `EmptyClass.js` -- skipped: no styling to convert [not reached by the core build]
- `EnableAdjustment.js` -- done (Step 5): EnableAdjustment.css; the Toggle's no-op style prop and its one Styles.Create entry left unchanged [not reached by the core build]
- `HorizontalDivider.js` -- done (Step 5): HorizontalDivider.css
- `Input.js` -- done (Step 5): `nepi-input` / `nepi-input--disabled` (Input.css); precedence kept exactly: caller style inline, disabled background over a caller background, backgroundOverride over both
- `Label.js` -- done (Step 5): `nepi-label`, `__title`, `__title--right`, `__content` (Label.css); marginLeft and labelStyle stay inline on top
- `ListBox.js` -- done (Step 5): classes renamed `ListBox`/`selected` -> `nepi-listbox`, `nepi-listbox__item`, `nepi-listbox__item--selected`
- `MainMenuDeploy.js` -- skipped: no styling to convert
- `MainMenuDevelop.js` -- skipped: no styling to convert
- `Nav.js` -- done (Step 5): Nav.css; two Styles.Create entries kept only to feed the no-op SubNavMenu style prop (see Decisions needed); `Column style={{ flex: 3 }}` stays inline as a one-off layout parameter; labelStyle props unchanged (not a style/className prop)
- `NepiApps.js` -- skipped: no styling to convert [not reached by the core build]
- `NepiDashboard.js` -- done (Step 7): spacer and 2 scroll boxes to shared classes; their one-off heights (71px, 0px) stay inline; unused Styles import removed
- `NepiDataNavPoseViewer.js` -- done (Step 7): flex row to the shared class; 3 lone cell widths stay inline; unused Styles import removed [not reached by the core build]
- `NepiDeviceIDX-Controls.js` -- done (Step 7): divider and scroll box to shared classes; the one-off 50px height and 11 lone input widths stay inline; unused Styles import removed
- `NepiDeviceIDX.js` -- done (Step 7): page row to nepi-flex-row; the 75% / 2% / 23% cell widths stay inline (layout parameters)
- `NepiDeviceLSX-Controls.js` -- done (Step 7): 2 dividers to the shared class; unused Styles import removed
- `NepiDeviceLSX.js` -- done (Step 7): page row to nepi-flex-row; the 75% / 2% / 23% cell widths stay inline (layout parameters)
- `NepiDeviceNPX-Controls.js` -- skipped: no styling to convert [not reached by the core build]
- `NepiDeviceNPX.js` -- done (Step 7): page row to nepi-flex-row; the 75% / 2% / 23% cell widths stay inline (layout parameters)
- `NepiDevicePTX-Controls.js` -- done (Step 7): dividers and the pan/tilt pairs (headings, first and second values) to shared classes; `<Label style>` and 2 AsyncToggle justifyContent no-ops left unchanged; unused Styles import removed
- `NepiDevicePTX-ImageViewer.js` -- done (Step 7): jog row in NepiDevicePTX-ImageViewer.css; the Column flex weight (0.05) and the range input width stay inline (layout parameters)
- `NepiDevicePTX.js` -- done (Step 7): page row to nepi-flex-row; the 73% / 2% / 25% cell widths stay inline (layout parameters)
- `NepiDeviceRBX-Controls.js` -- done (Step 7): dividers and field labels to shared classes; the motor-speed warning to nepi-warning-text--strong (utilities.css); the out-of-sync dimming (picked at runtime) to the nepi-rbx-controls__unsynced class in NepiDeviceRBX-Controls.css; 14 lone input widths stay inline; unused Styles import removed
- `NepiDeviceRBX-Info.js` -- done (Step 7): dividers, field labels and scroll boxes (2 one-line) to shared classes; the one-off 600px height stays inline; edited/sent colors to inputModified / inputText
- `NepiDeviceRBX.js` -- done (Step 7): dividers and field labels to shared classes; sent color to inputText; lone input widths stay inline
- `NepiDeviceSVX-Controls.js` -- done (Step 7): dividers and 7 single value boxes to shared classes (nepi-pair__first, the first column of the two-column value layout); the slider cell keeps its one-off 60% width inline over nepi-pair__first; unused Styles import removed
- `NepiDeviceSVX-ImageViewer.js` -- skipped: no styling to convert
- `NepiDeviceSVX.js` -- done (Step 7): page row to nepi-flex-row; the 73% / 2% / 25% cell widths stay inline (layout parameters)
- `NepiMgrAiDetector.js` -- done (Step 7): dividers, spacers, field label, flex rows, scroll box and both pick lists (images: --selected / --active; classes: chosen take --active) to shared classes; the one-off 50px box height and a 60px pre height stay inline; unused Styles import removed
- `NepiMgrHelp.js` -- done (Step 7): the three help links use nepi-mgr-help__link (NepiMgrHelp.css); Styles.Create and its import removed [not reached by the core build]
- `NepiMgrScripts.js` -- done (Step 7): field label and flex row to shared classes; the 2 ListBox style props are no-ops (ListBox ignores style) and stay unchanged with a style-check-ignore comment; 14 lone cell widths stay inline
- `NepiSystemAdmin.js` -- done (Step 7): 2 flex rows to the shared class; 6 lone cell widths stay inline
- `NepiSystemAiModels.js` -- done (Step 7): dividers, field labels, scroll boxes and the framework and model pick lists (--selected / --active, same conditions) to shared classes; the one-off 20px box height stays inline; unused Styles import removed
- `NepiSystemApps.js` -- done (Step 7): dividers, spacers, field labels, scroll boxes and the app pick list (--selected / --active, same conditions) to shared classes; unused Styles import removed
- `NepiSystemConnect.js` -- done (Step 7): the read-only comms-order list to the pick-list classes with --readonly modifiers (header, arrow, items) and the topics pick list (chosen take --active); the SSH key box to nepi-scroll-box plus NepiSystemConnect.css; unused Styles import removed [not reached by the core build]
- `NepiSystemData.js` -- done (Step 7): spacer, page row and 2 scroll boxes to shared classes; the one-off heights (34px, 19px) and the 73% / 2% / 25% cell widths stay inline; unused Styles import removed
- `NepiSystemDevice.js` -- done (Step 7): dividers, scroll boxes (4 one-line) and the timezone pick list (current zone takes --active) to shared classes; the 2 clock-skew boxes add nepi-warning-text; the license link in NepiSystemDevice.css (Styles.Create removed); edited/sent colors to inputModified / inputText (the passphrase box uses the same marking); the one-off 31px and 75px heights stay inline
- `NepiSystemDrivers.js` -- done (Step 7): dividers, spacer, field labels, scroll boxes and the driver pick list (--selected / --active, same conditions) to shared classes; unused Styles import removed
- `NepiSystemNavPose.js` -- done (Step 7): dividers (one blend), field labels, flex rows and the Max/Avg pair to shared classes; frame list items reuse the pick-list item classes; frame editor, component rows and topic config in NepiSystemNavPose.css; the transform editor copy uses Nepi_IF_Transform.css; status-dot colors moved to statusOk / statusPending where defined, with the undefined yellow and grey keys left exactly as they were; 16 lone widths, the runtime dot color and the line-346 grey style stay inline
- `NepiSystemSetup.js` -- done (Step 7): divider, field labels and flex rows to shared classes; the subnet and gateway boxes keep their purple until a valid entry is committed, now Styles.vars.color.inputUnvalidated, and their committed color is inputText; lone cell widths stay inline
- `NepiSystemSoftware.js` -- done (Step 7): the stale A/B file-system warning (red, bold, picked at runtime) is now the nepi-warning-text / --strong classes on the two Inputs; the 100% widths stay inline; unused Styles import removed
- `Nepi_IF_Admin.js` -- done (Step 6): edited/unedited text-box colors now Styles.vars.color.inputModified / inputText (same values); no inline style attributes
- `Nepi_IF_AdminConfig.js` -- done (Step 6): divider and flex row to shared classes; 5 lone cell widths stay inline (layout parameters); unused Styles import removed
- `Nepi_IF_AdminDeviceNames.js` -- done (Step 6): divider and flex row to shared classes; edited/sent text-box colors to inputModified / inputText; 6 lone cell widths stay inline
- `Nepi_IF_AdminEnable.js` -- done (Step 6): divider to shared class; edited/sent text-box colors to inputModified / inputText
- `Nepi_IF_AdminManagers.js` -- done (Step 6): dividers, spacer, field labels, flex row, scroll boxes and the manager pick list to shared classes (item state as --selected / --active modifiers, same conditions in the same order); 5 lone cell widths stay inline; unused Styles import removed
- `Nepi_IF_AdminModes.js` -- done (Step 6): divider and flex row to shared classes; 5 lone cell widths stay inline; unused Styles import removed
- `Nepi_IF_AdminUser.js` -- done (Step 6): dividers and flex rows to shared classes; 4 lone cell widths stay inline; unused Styles import removed
- `Nepi_IF_AppSelector.js` -- done (Step 6): 18 field labels, flex row and the app pick list to shared classes; the selected app is blue, so it takes --active (same condition); the "Connecting" placeholder text takes nepi-pick-list__text--pending; the runtime column widths and one 3% gutter stay inline; unused Styles import removed
- `Nepi_IF_Apps.js` -- done (Step 6): 2 field labels to the shared class
- `Nepi_IF_Config.js` -- done (Step 6): divider to the shared class; unused Styles import removed
- `Nepi_IF_ConnectData.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectIDX.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectLSX.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectMotor.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectNPX.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectNavPose.js` -- done (Step 6): 2 dividers to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_ConnectPTX.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectRBX.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_ConnectTargets.js` -- done (Step 6): 2 dividers to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Control.js` -- done (Step 6): spacer and the multi-select pick list to shared classes (chosen options take --active, same condition); the grouped-control row in Nepi_IF_Control.css; ROW_LABEL_WIDTH, input_width and 3 lone 100% input widths stay inline; unused Styles import removed
- `Nepi_IF_Controls.js` -- done (Step 6): the control-group row moved to Nepi_IF_Controls.css; unused Styles import removed
- `Nepi_IF_Data.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_Datum.js` -- done (Step 6): nothing to convert -- its 6 inline styles are lone 100% input widths (layout parameters, allowed inline) [not reached by the core build]
- `Nepi_IF_DeviceInfo.js` -- done (Step 6): device-name box edited/sent colors to inputModified / inputText; no inline style attributes
- `Nepi_IF_IDX-Controls.js` -- done (Step 6): divider to the shared class; 3 lone input widths stay inline; unused Styles import removed [not reached by the core build]
- `Nepi_IF_IDX-Data.js` -- done (Step 6): nothing to convert -- its 7 inline styles are lone input widths (layout parameters) [not reached by the core build]
- `Nepi_IF_ImageViewer.js` -- done (Step 6): 7 dividers, 5 flex rows and 2 scroll boxes to shared classes; tools row and canvas in Nepi_IF_ImageViewer.css (Styles.Create removed); canvas fillStyle reads Styles.values.color.canvasText; overlay box edited color to inputModified; `<div style={{ align: 'left' }}>` left as is (no-op: align is not a CSS property); 30 lone widths stay inline
- `Nepi_IF_ImageViewerSelector.js` -- done (Step 6): spacer, 2 flex rows and the image pick list to shared classes (--selected / --active, same conditions); 6 lone cell widths stay inline; unused Styles import removed
- `Nepi_IF_ImageViewersSelector.js` -- done (Step 6): 3 dividers and 3 flex rows to shared classes; 7 lone and 6 runtime (colFlexSize_*) cell widths stay inline; unused Styles import removed [not reached by the core build]
- `Nepi_IF_LSX-Controls.js` -- done (Step 6): 2 dividers to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_LSX-Data.js` -- done (Step 6): divider to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Messages.js` -- done (Step 6): field label and scroll box to shared classes; the one-off 1000px box height stays inline on nepi-scroll-box
- `Nepi_IF_MessagesSelector.js` -- done (Step 6): 2 field labels, spacer and flex row to shared classes; 3 lone cell widths stay inline; unused Styles import removed
- `Nepi_IF_Motor-Controls.js` -- done (Step 6): divider and the Direction pair to shared classes; the right-hand cell keeps its one-off 50% width inline over nepi-pair__heading--end; `<Label style>` no-op left unchanged; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Motor-Data.js` -- done (Step 6): divider to the shared class; `<Label style>` no-op left unchanged; unused Styles import removed [not reached by the core build]
- `Nepi_IF_NPX-Controls.js` -- done (Step 6): 2 dividers to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_NPX-Data.js` -- done (Step 6): 2 dividers to the shared class; `<Label style>` no-op left unchanged; unused Styles import removed [not reached by the core build]
- `Nepi_IF_NavPose.js` -- done (Steps 6-7): dividers, field labels and the 8 single value boxes (nepi-pair__first: a row with one value uses the first column of the two-column value layout) to shared classes; column headings in Nepi_IF_NavPose.css; edited/sent colors to inputModified / inputText; 5 lone 80% input widths stay inline
- `Nepi_IF_PTX-Controls.js` -- done (Step 6): dividers and the pan/tilt pairs (headings, first and second values) to shared classes; `<Label style>` and the 2 AsyncToggle justifyContent no-ops left unchanged; unused Styles import removed [not reached by the core build]
- `Nepi_IF_PTX-Data.js` -- done (Step 6): divider and the pan/tilt pairs to shared classes; `<Label style>` no-op left unchanged; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Pointcloud-Controls.js` -- done (Step 6): 2 dividers to the shared class; the wrapping help text in Nepi_IF_Pointcloud-Controls.css; 3 lone 100% input widths stay inline; unused Styles import removed
- `Nepi_IF_Predict.js` -- done (Step 6): the black divider to nepi-divider--blend and 4 flex rows to shared classes; 12 lone cell widths stay inline; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Process.js` -- done (Step 6): the #999999 divider to nepi-divider--muted; unused Styles import removed [not reached by the core build]
- `Nepi_IF_RBX-Controls.js` -- done (Step 6): 2 dividers to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_RBX-Data.js` -- done (Step 6): divider to the shared class; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Reset.js` -- skipped: no styling to convert [not reached by the core build]
- `Nepi_IF_SaveData.js` -- done (Step 6): dividers, field label, flex rows, scroll boxes and the data-product pick list to shared classes (chosen products take --active, same condition); the one-off 400px box height stays inline on nepi-scroll-box; edited/sent colors to inputModified / inputText; 15 lone cell widths stay inline
- `Nepi_IF_Selector.js` -- done (Step 6): spacer and the pick list to shared classes (--selected / --active, same conditions); the file is already broken mid-JSX (see Decisions needed) and was converted around it, untouched [not reached by the core build]
- `Nepi_IF_Settings.js` -- done (Step 6): divider and the settings scroll box to shared classes; its runtime height (settingsHeightStr) stays inline; unused Styles import removed
- `Nepi_IF_TimeSeries.js` -- done (Step 6): the black divider to nepi-divider--blend and 4 flex rows to shared classes; 12 lone cell widths stay inline; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Tracking.js` -- done (Step 6): the black divider to nepi-divider--blend and 4 flex rows to shared classes; 12 lone cell widths stay inline; unused Styles import removed [not reached by the core build]
- `Nepi_IF_Transform.js` -- done (Step 6): divider and field label to shared classes; the transform editor (owner copy) in Nepi_IF_Transform.css, which NepiSystemNavPose.js will import for its copy; no inline styles left; unused Styles import removed
- `Nepi_SDK.js` -- skipped: must not be edited (prompt). Its one divider (line 85, `borderTop: "1px solid #ffffff"`) stays inline; style_check reports it as a protected line (see Decisions needed) [not reached by the core build]
- `Page.js` -- done (Steps 3, 5): typography.js reads Styles.values; container is `nepi-page` (Page.css)
- `PageLock.js` -- skipped: no styling to convert [not reached by the core build]
- `RangeAdjustment.js` -- done (Step 5): RangeAdjustment.css; handleStyle left unchanged (not a style/className prop)
- `RangeAdjustmentAbs.js` -- done (Step 5): a copy of RangeAdjustment, so it imports RangeAdjustment.css and uses the same classes; handleStyle left unchanged [not reached by the core build]
- `Section.js` -- done (Step 5): `nepi-section`, `nepi-section__title` (Section.css)
- `Select.js` -- done (Step 5): Select and Option share one rule (Select.css); unused menuContainer style dropped with Styles.Create
- `Store.js` -- skipped: must not be edited (prompt); no styling in it
- `Styles.js` -- done (Step 3): rewritten as the bridge to tokens.css -- Styles.vars (var() references, new .color mirror of the semantic tokens, legacy .colors keys pointing at palette tokens, sizes keep .raw) and Styles.values (literals for typography.js and canvas), built from one row table. grey and yellow stay undefined; Styles.Create kept for compatibility
- `Theme.js` -- skipped: typography.js theme, out of scope; no styling to convert
- `Utilities.js` -- done (Step 7): every element.style color now names a semantic token -- edited (inputModified), sent (inputText), invalid nested float (inputInvalid, the same #ff0000 the old CSS red keyword gave) -- and rgbToIindicatorColor text is indicatorText; setElementStyleModified / clearElementStyleModified changed only the token they reference
- `index.js` -- done (Steps 3-4): imports styles/tokens.css, styles/layout.css and styles/utilities.css, in that order, ahead of Store and App; the react-toggle and react-circular-progressbar imports keep their place
- `AsyncToggle.css` -- done (Step 3): the six react-toggle literals now come from the --nepi-color-toggle-* tokens; header comment updated to say where they live
- `ListBox.css` -- done (Steps 3, 5): tokens; selectors renamed with ListBox.js; header comment added. File name kept: nepi_app_onvif_mgr imports ./ListBox.css by path
- `Scripts.css` -- done (Step 5): global `.ListBox` rule renamed `.nepi-listbox` so it still applies; comment added saying it is global

## Visual deltas

The default is zero visual change. Each instance below is one of the three
allowed kinds.

### (a) Exact duplicates merged into one token

No visible change: each value below is identical to the token that now
supplies it.

- `Styles.js:31-42` -- the 12 hue literals (`default_dark`, `default_light`,
  `default_highlight`, `black`, `white`, `orange`, `grey0`, `grey1`, `grey2`,
  `blue`, `green`, `red`) became palette tokens; `Styles.vars.colors.*` now
  returns `var(--nepi-palette-*)`. `default_dark`/`black` share
  `--nepi-palette-black` and `default_light`/`white` share
  `--nepi-palette-white`, as their values were already identical.
- `Page.js:35` -- typography `*` color: `Styles.vars.colors.white`
  (`#ffffff`) -> `Styles.values.color.text` (`#ffffff`). typography.js
  still receives the literal, so its generated CSS is byte-identical.
- `Page.js:29-30` -- `baseFontSize`/`baseLineHeight`: `Styles.vars.*` ->
  `Styles.values.*`, the same `String` objects (`15px`, `1.5em`, with
  `.raw`) as before.
- `AsyncToggle.css:48,56` -- `#4D4D4D` -> `--nepi-color-toggle-track-off` /
  `--nepi-color-toggle-thumb-border-off` (`#4d4d4d`).
- `AsyncToggle.css:52` -- `#000000` -> `--nepi-color-toggle-track-off-hover`,
  which points at `--nepi-palette-black`: react-toggle's hover literal is the
  same value as the NEPI black.
- `AsyncToggle.css:69,77` -- `#19AB27` -> `--nepi-color-toggle-track-on` /
  `--nepi-color-toggle-thumb-border-on`; `:73` `#128D15` ->
  `--nepi-color-toggle-track-on-hover`.
- `ListBox.css:23` -- `1px solid #ccc` -> `--nepi-border-width` (1px) and
  `--nepi-color-listbox-border` (`#cccccc`, the same color written in full).
- `ListBox.css:25` `#000` -> `--nepi-color-listbox-bg` (black); `:31,37`
  `#fff` -> `--nepi-color-listbox-text` / `-selected-text` (white); `:36`
  `#007bff` -> `--nepi-color-listbox-selected-bg`.
- `Nepi_IF_Control.js:674` -- `color: '#aaa'` -> `--nepi-color-control-group-label` (`#aaaaaa`); `:669` `gap: 4` (4px) -> `--nepi-space-xs` (4px).
- `Nepi_IF_Controls.js:229` -- `gap: 8` (8px) -> `--nepi-space-small` (8px).
- `Nepi_IF_Transform.js:358,365,369` -- `marginTop: '4px'` -> `--nepi-space-xs` (4px); `:366,367` `gap: '8px'` -> `--nepi-space-small` (8px).
- `NepiDevicePTX-ImageViewer.js:247` -- jog-speed caption `color: 'white'` -> `--nepi-color-text` (`#ffffff`); `:246` `paddingRight: '8px'` -> `--nepi-space-small` (8px).
- `NepiSystemNavPose.js:281,301,619` -- `gap: '4px'` -> `--nepi-space-xs`; `:619,676,704,722,814,820,824` `marginTop: '4px'` -> `--nepi-space-xs`; `:821,822` `gap: '8px'` -> `--nepi-space-small`.
- `NepiSystemSetup.js:169,210` -- `el.style.color = "purple"` -> `Styles.vars.color.inputUnvalidated` (`--nepi-palette-purple`, `#800080`, the CSS purple).
- `Utilities.js:624` -- `'red'` (CSS red, `#ff0000`) -> `Styles.vars.color.inputInvalid` (`--nepi-palette-red-bright`, `#ff0000`); `'black'` -> `Styles.vars.color.inputText` (`#000000`).

### (b) Near-duplicate sizes folded onto the scale

Spacing within 2px of a step and font sizes within 1px of a step (computed
at the 15px base) were moved onto that step.

- `Nepi_IF_Control.js:674` -- group label `fontSize: 11` (11px) -> `--nepi-font-size-small` (12px): +1px.
- `Nepi_IF_Transform.js:313` -- field column `gap: '2px'` -> `--nepi-space-xs` (4px): +2px.
- `Nepi_IF_Transform.js:314,325` -- field rows `gap: '3px'` -> `--nepi-space-xs` (4px): +1px.
- `Nepi_IF_Transform.js:315,369` -- field label and Clear Transform `fontSize: '0.75em'` (11.25px at the base) -> `--nepi-font-size-small` (12px): +0.75px.
- `Nepi_IF_Transform.js:341,358` -- description and expander `fontSize: '0.8em'` (12px at the base) -> `--nepi-font-size-small` (12px): no change at the base; an em size followed its parent, the token does not.
- `NepiDevicePTX-ImageViewer.js:247` -- jog-speed caption `fontSize: '11px'` -> `--nepi-font-size-small` (12px): +1px; `marginBottom: '2px'` -> `--nepi-space-xs` (4px): +2px.
- `NepiSystemNavPose.js:282,677,706,723` -- captions `fontSize: '0.85em'` (12.75px at the base) -> `--nepi-font-size-small` (12px): -0.75px.
- `NepiSystemNavPose.js:302,306,313` -- New / Copy / Delete buttons `padding: '2px 0'` -> `var(--nepi-space-xs) 0`: +2px top and bottom; `fontSize: '0.8em'` -> `--nepi-font-size-small` (no change at the base).
- `NepiSystemNavPose.js:341` -- frame list items `marginBottom: "2px"` -> `--nepi-space-xs` (4px): +2px between items.
- `NepiSystemNavPose.js:669` -- component status `fontSize: '0.8em'` -> `--nepi-font-size-small` (no change at the base); `marginTop: '2px'` -> `--nepi-space-xs`: +2px.
- `NepiSystemNavPose.js:780-824` -- the transform editor copy takes the same folds as `Nepi_IF_Transform.js` (gaps 2px and 3px -> 4px; 0.75em and 0.8em -> 12px).

### (c) Styling-mechanism quirks that disappear

- `Button.js:96-104` -- before: when a caller's `style.backgroundColor`
  changed, `componentDidUpdate` replaced the whole inline style with
  `props.style`, so the button lost its base padding, `border: none`,
  cursor, text alignment, text color and control background until the next
  mouse-down or mouse-up. After: the base look is a class and persists. The
  pressed look is still dropped on a background change, as it was.
- `Button.js:51-56, 62-94` -- before: the caller's `style` was copied into
  state at construction and refreshed only on mouse-down, mouse-up or a
  background change, so any other change to it (a new width, say) reached
  the button only on its next press. After: `style` applies on every render.
- `Button.js:129-133` (ButtonMenu) -- before: each child's `style` was
  replaced with `{ marginLeft }`. After: `nepi-button-menu__item` is added to
  the child's own className and its style is left alone. No current call
  site changes: none of the 142 ButtonMenu children (140 Buttons, a Label
  that ignores both props, and a conditional Button) passes a style or
  className.
- `Styles.Create` (Label, Section, Button, Select, Input, the indicators, the
  adjustment widgets, Nav, Page) ran each block through inline-style-prefixer,
  which can add vendor-prefixed copies of some declarations; the classes
  carry the standard properties only. No visible effect is expected in the
  browsers the RUI targets (not verified: inline-style-prefixer was not one
  of the reference packages read).

## Off-scale values

Values too far from a scale step to fold. Each is kept exactly as it is,
defined once, and listed here for the redesign.

- `--nepi-space-offscale-6: 6px` (tokens.css) -- gaps and margins in the
  NavPose frame editor. 6px is exactly halfway between `xs` (4px) and
  `small` (8px), so there is no single nearest step to fold onto.
- `--nepi-font-size-offscale-tiny: 0.7em` (tokens.css) -- the "Invert"
  captions in the transform editors: 10.5px at the 15px base, 1.5px from
  `small` (12px), outside the 1px folding tolerance.
- Used by `Nepi_IF_Transform.css`: `nepi-transform__fields--first` (`Nepi_IF_Transform.js:366`, `marginBottom: '6px'`) -> `--nepi-space-offscale-6`; `nepi-transform__field-label--invert` (`:326`, `fontSize: '0.7em'`) -> `--nepi-font-size-offscale-tiny`.
- Used by `NepiSystemNavPose.css`: `nepi-system-navpose__caption--spaced` (`NepiSystemNavPose.js:677`, `marginRight: '6px'`) and `nepi-system-navpose__toggle-row` (`:705,722`, `gap: '6px'`) -> `--nepi-space-offscale-6`; the transform editor copy (`:800,821`) uses the same two off-scale tokens as `Nepi_IF_Transform.css`.

## Specificity exceptions

Places where a stylesheet rule could out-rank a class, and what was done.

How the cascade works here (verified against the downloaded sources):
typography.js 0.16.17 emits typography-normalize 0.14.0 followed by its own
rules, and `<TypographyStyle>` renders that `<style>` inside `#root`, after
the bundled stylesheet. So at **equal** specificity typography and
normalize win over any class. The rules at or above class specificity are
normalize's `[hidden]` (display:none), `[type=checkbox]`/`[type=radio]`
(padding, box-sizing) and `[type=search]` at (0,1,0), and typography's
`li *:last-child`, `p *:last-child`, `blockquote *:last-child`
(margin-bottom:0), `th/td:first-child`, `th/td:last-child` (padding) and
`abbr[title]` at (0,1,1). Every other typography and normalize rule is
element-level or `*`, which a class outranks. Every selector in the
react-toggle, rc-slider, rc-tooltip and react-circular-progressbar
stylesheets is class-scoped, so they can only meet a NEPI class on their
own elements.

- Elements with a `hidden` attribute: none of the 13 styled ones sets
  `display`, so no class here can collide with `[hidden]`. Their lone
  widths and margins stay inline as layout parameters; the one with fixed
  styles ("Clear Transform") moves to a class, which outranks nothing it
  needs to.
- Nested `<body>` elements in pick lists (14): the only rules that match
  them are typography's and normalize's `body` (0,0,1) and `*`, so the
  class `nepi-pick-list__text` (0,1,0) wins on specificity alone. Proven,
  so converted.
- `.nepi-select.nepi-pick-list__arrow--readonly` (layout.css): two classes,
  so the read-only arrow's background outranks Select's own background
  whatever order the two stylesheets load in.
- `.nepi-input.nepi-warning-text` (utilities.css): two classes, so the
  warning color outranks Input's own text color, as the inline color did.
- `.nepi-button.nepi-boolean-indicator*` and `.nepi-button.nepi-colored-indicator`:
  the indicators render a Button, and their background and cursor used to
  be merged over Button's base inline. Two-class selectors reproduce that
  order without depending on stylesheet order.
- `.nepi-input.nepi-input--disabled`: two classes, so a class a caller adds
  cannot outrank the read-only background, matching the old inline order.
  Input.js also drops a caller's inline `backgroundColor` while disabled, for
  the same reason (the AdjustmentWidgets and RangeAdjustment value boxes
  depend on this: their white background was always overridden).
- Disabled sliders (`AdjustmentWidgets.css`, `RangeAdjustment.css`):
  rc-slider 8.6.9 sets `.rc-slider-disabled { background-color: #e9e9e9 }`
  at (0,1,0), with no `!important`. The disabled modifier is written with
  two classes, (0,2,0), so it wins regardless of order. Proven from the
  rc-slider source, so converted rather than kept inline.
- ListBox: `.ListBox li` (0,1,1) and `.ListBox li.selected` (0,2,1) became
  single classes (0,1,0). Still above every typography `li` rule (at most
  (0,0,2)); the selected modifier follows the item rule in the same file.
- `.nepi-button.nepi-system-navpose__frame-button` (NepiSystemNavPose.css):
  two classes, so the New / Copy / Delete buttons' padding outranks
  Button's own, as their inline style did.
- No element in the tracked sources sits in a `<p>`, `<td>`, `<th>` or
  `<blockquote>`, and the one styled element that is a last child inside an
  `<li>` (the Nav submenu link) sets no bottom margin.

## Decisions needed

Items found during the migration that this task deliberately did not
change.

**Style props that do nothing today, left unchanged** (decision 2):
- `<Label style={{fontWeight: 'bold'}}>` -- Label reads `labelStyle`, not
  `style`: `NepiDevicePTX-Controls.js:753`, `Nepi_IF_Motor-Controls.js:352`,
  `Nepi_IF_Motor-Data.js:219`, `Nepi_IF_NPX-Data.js:153`,
  `Nepi_IF_PTX-Controls.js:398`, `Nepi_IF_PTX-Data.js:165`. If those
  captions were meant to be bold, the fix is `labelStyle` (a visible change).
- `<AsyncToggle style={{justifyContent: "flex-left"/"flex-right"}}>` --
  react-toggle passes `style` to its hidden checkbox, and `flex-left` is not
  a valid value anyway: `NepiDevicePTX-Controls.js:541,544`,
  `Nepi_IF_PTX-Controls.js:446,449`.
- `EnableAdjustment.js:199` `<Toggle style={styles.toggle}>` -- the same
  hidden-checkbox path; its one `Styles.Create` entry is kept for it.
- `Nav.js:154` `<SubNavMenu style={style}>` -- SubNavMenu never reads it;
  Nav.js keeps the two `Styles.Create` entries that build it.
- `Nav.js:174` `<div style={styles.root}>` -- `styles.root` was never
  defined, so this has always rendered no style.
- `NepiMgrScripts.js:130,141` `<ListBox style={{ color: 'black',
  backgroundColor: 'white' }}>` -- ListBox ignores `style`; the scripts lists
  render in the ListBox colors (white on black). Left as is with a
  style-check-ignore comment.
- `Nepi_IF_ImageViewer.js:2902` `<div style={{ align: 'left' }}>` --
  `align` is not a CSS property, so this style has never done anything.
  Left unchanged.
- `Nepi_IF_ImageViewer.js:601-603` -- the canvas `fillStyle` (now
  `Styles.values.color.canvasText`) and `font = "50px Arial"` are set on
  every frame but nothing draws text, so neither has a visible effect. The
  font literal is canvas configuration, not CSS, and was left as is.

**Nepi_SDK.js keeps one inline divider:** the prompt rules out editing
`Nepi_SDK.js`, so its divider (line 85, `borderTop: "1px solid #ffffff"`)
stays inline, and it cannot carry a style-check-ignore comment either.
`tools/style_check.py` lists that exact line in `PROTECTED_LINES` and
reports it on every run; any other literal in the file, or any change to
that line, fails the check. Convert it to `className="nepi-divider"` when
the file may be edited, then delete the entry.

**Pre-existing breaks, left as they are** (decision 3):
- `Nepi_IF_Selector.js:384-404` -- `renderControls()` opens
  `<React.Fragment>` and `<Section>` and never closes them, so the file
  cannot compile as it stands (the baseline records it this way). It also
  renders `<NepiAppPTAutoControls>` (line 388) without importing it, and
  `src/nepi_rui/CLAUDE.md` notes a `<Toggle>` at line 193 with neither
  `Toggle` nor `Label` imported. Not reached by the core build.
- `NepiDataNavPoseViewer.js:31` imports `./Nepi_IF_NavPoseData`, which does
  not exist. Not reached by the core build.
- `NepiSystemConnect.js:174` calls `qr.toCanvas(...)` while
  `var qr = require("qrcode")` (line 33) is commented out. Not reached by
  the core build.

**Values the code asks for that never existed** (left undefined):
- `NepiSystemNavPose.js:346` `color: Styles.vars.colors.grey` and
  `:594-595` `Styles.vars.colors.yellow` / `.grey` in the status-dot color.
  These elements render the typography text color (white) and a status
  dot with no background. Intent unknown.
- `AdjustmentWidgets.js:102-103` `Styles.vars.spacing.none` -- the
  invisible slider has no left/right margin because this is undefined.

**Other observations:**
- `NepiSystemNavPose.js:989` -- the Pub Rate Input's `flex: 1` has never
  applied: the Input sits in a Label's content div, which is not a flex
  container. Left inline as it was.

**Props other than style/className that carry styling** (hard constraint:
not changed, so they still use the hue-named `Styles.vars.colors.*` keys):
`handleStyle`/`trackStyle`/`railStyle` in `AdjustmentWidgets.js:318-326`,
`handleStyle` in `RangeAdjustment.js:240` and `RangeAdjustmentAbs.js:211`,
and Nav's two `labelStyle` banners (`Nav.js:214,221`). The redesign can move
these to semantic tokens when it is allowed to touch those props.

**Dead declarations kept for fidelity:** the white background on the
slider and range value boxes (`AdjustmentWidgets.css`,
`RangeAdjustment.css`) never shows, because those Inputs are always
disabled and the read-only background wins, as it did before.

**For the redesign (out of scope here):**
- Google Fonts: `Page.js` renders react-typography's `<GoogleFont>`, which
  links Roboto from fonts.googleapis.com. On a device without internet that
  request fails and text falls back to the next family in `Theme.js`
  (sans-serif) -- at odds with the platform's no-cloud-dependency rule.
  Bundling the font would make the look the same offline.
- typography.js's `*` color rule (`Page.js` `overrideStyles`) sets white on
  every element, so color never inherits: any element that needs another
  color must set it itself (this is why the pick-list text, Nav's active
  label and Input carry their own color). Replacing it with an inherited
  body color is a deliberate visual change that needs a pass over every
  component.
- Third-party skins keep their own colors: react-toggle (AsyncToggle.css
  mirrors its literals through tokens), rc-slider (some handle/track/rail
  colors come from JS props), rc-tooltip's bootstrap theme, and
  react-circular-progressbar's stylesheet, which `index.js` imports although
  no tracked component uses it.
- Float-to-flex: the two-column value layout (`nepi-pair__*`) still floats.
  288 lone widths and heights stay inline as per-layout parameters (cell
  widths in flex rows, the 80% and 100% input widths in Label rows, one-off
  box heights); a layout change can start in `layout.css`, but those
  numbers live in each file.
- `public/index.html` sets `<body style="background-color:#000000">`, a
  literal outside `src/` (style_check does not read `public/`); it is what
  shows before the stylesheet loads.
- The pick-list item text is a nested `<body>` element (14 places), which
  is not valid HTML; it works only because React creates it through DOM
  calls. Changing it to a `<span>` is an element change, so it was not done.
- The em font sizes folded under (b) -- 0.75em, 0.8em and 0.85em in the
  transform editors and on the NavPose page -- now come from px tokens, so
  they no longer scale with a parent's font size.
- `--active` (blue) means "on, included or current" in most pick lists,
  and also marks the single chosen item where the old code used blue for
  that (app selector, timezone list, NavPose frames). A separate "chosen"
  state may be wanted.

**Scripts.css is global:** its `.nepi-listbox` rule (formerly `.ListBox`)
gives every ListBox in the RUI `height: 60vh`, `flex: 1`, `width: 100%` and
`margin: 0`, not only the Scripts page's. Its `.Scripts` class is not used
by any tracked file.

## Verification (Step 9)

Nothing here is compiled; these checks stand in for the build until it runs
in the container.

- `python3 tools/control_inventory.py --check`: 115 files checked, 115
  match the baseline, 0 differ (run after every file in Steps 3-7 as well).
- `python3 tools/style_check.py`: PASS, 0 problems across 115 .js and 35
  .css files. 64 lines allowed: the 59 literal rows in `Styles.js`, the 4
  no-op literals in `NepiMgrScripts.js`, and the protected `Nepi_SDK.js`
  divider. Every stylesheet is imported, every stylesheet import resolves,
  and every token, `Styles.vars.color` key and `nepi-` class used exists.
  Inline style attributes: 850 -> 339, all of them runtime values, one-off
  layout parameters or the no-ops listed above.
- Diff review of `src/nepi_rui`: 646 JS hunks. 545 differ only in
  `style`/`className` attributes, style or stylesheet imports, or comments;
  the other 101 were read one by one and are all style-only (style objects
  removed, class computations, token references in `element.style`, canvas
  and typography values). The ternary conditions in the new runtime
  className expressions were compared with the old style conditions, file
  by file: unchanged. No whitespace-only hunks. No hunk needed reverting.
- No file outside `rui-app` changed; `package.json`, `package-lock.json`,
  `config-overrides.js` and `public/` are untouched. New files exist only
  in `src/styles/`, beside their components (29 stylesheets), in `tools/`,
  and as `STYLEGUIDE.md` and this log.

# Second run: preparing the redesign

The second run removed what stood in the redesign's way without changing
the look: the nepi_apps components moved onto the same tokens and classes,
typography.js gave way to `src/styles/base.css`, Roboto is bundled, the
third-party controls' colors are tokens, and a hidden style guide page
shows every token and shared component. The deltas allowed are the first
run's three kinds plus (d), a bundled font file that may differ slightly
from what Google Fonts served.

Line numbers below are the second run's **pre-change** line numbers (the
copy of the tree in `~/rui-prep-snapshot` taken before its first edit).
nepi_apps paths are relative to `src/nepi_apps`.

## nepi_apps components

`build_nepi_rui.sh` copies no app files. Each app's `CMakeLists.txt`
installs its whole `rui/` folder, with no file filter, flat into
`rui-app/src` (`install(DIRECTORY rui/ DESTINATION .../rui-app/src)`, run by
`catkin build` from `build_nepi_code.sh`), and `build_nepi_rui.sh` rsyncs
nepi_rui over it without `--delete`. So a `.css` file in an app's `rui/`
folder is installed beside the component, and app-only rules live in a
stylesheet there, named after the component. Its name must be unique in
that flat folder; `style_check.py --root` fails on a clash.

### Starting numbers

- `rui_control_inventory.baseline.json` written from the 6 app components
  before any edit: 273 events, every file balanced, no warnings.
- Inline `style=` attributes: **74** (NavSim 19, FilePubDepthmap 15,
  OnvifMgr 14, FilePubImg 12, FilePubVid 12, ImageViewer 2).
- Color literals: **37** (NavSim 22, OnvifMgr 5, FilePubDepthmap 4,
  FilePubImg 2, FilePubVid 2, ImageViewer 2), plus 8 legacy
  `Styles.vars.colors.*` uses (`grey0`, `black`, `red`).

### Progress

- `nepi_app_file_pub_img/rui/NepiAppFilePubImg.js` -- done: 2 dividers to `nepi-divider`; the folder selector to `nepi-pick-list__header` / `__arrow` / `__text` (the same three classes the RUI's own pick lists use); the bold "Select Folder" caption to `nepi-field-label`; the page row to `nepi-flex-row`; the one-line file box to `nepi-scroll-box nepi-scroll-box--line` and the folder box to `nepi-scroll-box` with its one-off 50px height inline; the 70% / 3% / 27% cell widths stay inline; unused Styles import removed
- `nepi_app_file_pub_vid/rui/NepiAppFilePubVid.js` -- done: the same conversions as FilePubImg
- `nepi_app_file_pub_depthmap/rui/NepiAppFilePubDepthmap.js` -- done: the same conversions as FilePubImg, plus 2 more dividers and the folder-settings box (`nepi-scroll-box`, 50px inline)
- `nepi_app_image_viewer/rui/NepiAppImageViewer.js` -- done: 2 dividers to `nepi-divider` (both in sections that are not mounted today); unused Styles import removed
- `nepi_app_onvif_mgr/rui/NepiAppOnvifMgr.js` -- done: divider and the two bold captions to shared classes; the unsent-edit look of the 4 configuration boxes (red and bold) and of Apply Changes (red), picked at runtime from the same `selectedDeviceConfigModified` condition, is now `nepi-app-onvif-mgr__config` / `--modified` and `nepi-app-onvif-mgr__apply` / `--modified` in the new `NepiAppOnvifMgr.css`, each rule naming its primitive's class to outrank its text color; the two ListBox `style` props are no-ops (ListBox ignores style) and stay as they were with a style-check-ignore comment, as in `NepiMgrScripts.js`; 8 lone 100% widths stay inline; Styles import replaced by the stylesheet import
- `nepi_app_nav_sim/rui/NepiAppNavSim.js` -- done: everything moved to the new `NepiAppNavSim.css`: the Simulator and Instance rows, captions, the two native selects, the + / x buttons (two-class rule to outrank Button's padding), the rename box's font size, the status dot (linked / active / off modifiers, same condition as the old `dotColor`), the GPS state readouts (linked / active / idle modifiers, same conditions) and the section divider; the rename box's 70px width stays inline; Styles import replaced by the stylesheet import

After: **24** inline style attributes, all one-off layout parameters (10
widths in the file publishers' rows and the rename box, 4 one-off box
heights, 8 lone 100% input widths) or the 2 ListBox no-ops; **0** failing
color literals (the 4 left are the ListBox no-ops, allowed by their ignore
comments).

### Tokens added

All for NepiAppNavSim.js; the other apps needed only existing tokens.

- Palette, at their exact values: `--nepi-palette-grey-150: #dddddd`
  (`#ddd`), `--nepi-palette-grey-650: #555555` (`#555`),
  `--nepi-palette-grey-850: #333333` (`#333`), `--nepi-palette-orange:
  #ff9900` and `--nepi-palette-green-bright: #00cc44`. `#aaa` and `#999` were
  already in the palette (`grey-450`, `grey-500`).
- Roles, each with its `Styles.vars.color` row: `text-caption`,
  `text-readout`, `divider-subtle`, `select-compact-bg` / `-text` /
  `-border`, and `status-linked`, `status-active`, `status-idle`,
  `status-disabled`.
- Off-scale: `--nepi-space-offscale-1` (1px) and
  `--nepi-line-height-offscale-1` (1), the + / x buttons' padding and line
  height; the existing `--nepi-space-offscale-6` covers the 6px gaps,
  margins and select padding.

### Visual deltas

(a) Exact duplicates merged into one token:

- Dividers `borderTop: "1px solid #ffffff"` with medium / xs margins ->
  `nepi-divider` (the same declarations): `NepiAppFilePubImg.js:260,277`,
  `NepiAppFilePubVid.js:243,260`, `NepiAppFilePubDepthmap.js:289,298,522,526`,
  `NepiAppImageViewer.js:250,273`, `NepiAppOnvifMgr.js:532`.
- Folder selector header `Styles.vars.colors.grey0` (`#e1e6e9`) ->
  `--nepi-color-pick-list-bg` (`#e1e6e9`); arrow `width: "10px"` ->
  `--nepi-pick-list-arrow-width` (10px); item text `Styles.vars.colors.black`
  -> `--nepi-color-pick-list-text` (`#000000`): FilePubImg `:384,385,390`,
  FilePubVid `:361,362,367`, FilePubDepthmap `:501,502,507`.
- One-line boxes `height: "25px"` -> `--nepi-scroll-box-height-line` (25px):
  FilePubImg `:252`, FilePubVid `:235`, FilePubDepthmap `:284`.
- `fontWeight: 'bold'` captions -> `nepi-field-label`: FilePubImg `:380`,
  FilePubVid `:357`, FilePubDepthmap `:497`, OnvifMgr `:479,533`.
- `NepiAppOnvifMgr.js:442` -- `Styles.vars.colors.red` (`#a52a2a`) /
  `.black` (`#000000`) -> `--nepi-color-input-modified` (`#a52a2a`) /
  `--nepi-color-input-text` (`#000000`); weights `bold` / `normal` kept.
- `NepiAppNavSim.js:399,431` -- `#333` / `#ddd` / `#555` ->
  `--nepi-color-select-compact-bg` / `-text` / `-border` (`#333333`,
  `#dddddd`, `#555555`: the same colors written in full); `fontSize: 12` ->
  `--nepi-font-size-small` (12px); `borderRadius: 3` stays `3px` in the
  stylesheet.
- `NepiAppNavSim.js:404,436` -- `gap: 6` and `:436` `marginBottom: 6` ->
  `--nepi-space-offscale-6`; `:404` `marginBottom: 8` -> `--nepi-space-small`.
- `NepiAppNavSim.js:457,464` -- `padding: '1px 8px'` ->
  `--nepi-space-offscale-1` / `--nepi-space-small`; `fontSize: 15` ->
  `--nepi-font-size-regular`; `lineHeight: 1` -> `--nepi-line-height-offscale-1`.
- `NepiAppNavSim.js:489` -- `fontSize: 12` -> `--nepi-font-size-small`.
- `NepiAppNavSim.js:507,513,521,525,531,535` -- `fontSize: 12` ->
  `--nepi-font-size-small`; `#ddd` -> `--nepi-color-text-readout`; `#00cc44`
  -> `--nepi-color-status-linked`; `#ff9900` -> `--nepi-color-status-active`;
  `#999` -> `--nepi-color-status-idle` (`#999999`).
- `NepiAppNavSim.js:567,573-576` -- the dot's `#00cc44` / `#ff9900` / `#555`
  -> `status-linked` / `status-active` / `status-disabled`; `marginLeft: 8`
  -> `--nepi-space-small`; size 10px and `borderRadius: '50%'` stay literal
  in the stylesheet.
- `NepiAppNavSim.js:578-580` -- divider `1px solid #555` with small / xs
  margins -> `--nepi-border-width`, `--nepi-color-divider-subtle`,
  `--nepi-space-small`, `--nepi-space-xs`.

(b) Near-duplicate sizes folded onto the scale (the first run's limits):

- `NepiAppNavSim.js:405,437,466,606` -- captions `fontSize: 11` ->
  `--nepi-font-size-small` (12px): +1px.
- `NepiAppNavSim.js:401,433` -- selects `padding: '2px 6px'` ->
  `var(--nepi-space-xs) var(--nepi-space-offscale-6)`: +2px top and bottom,
  so each select is 4px taller.

(c) Styling-mechanism quirks:

- `NepiAppOnvifMgr.js:632` (Apply Changes) -- the first run's ButtonMenu
  change reaches this button. The old ButtonMenu replaced each child's style
  with `{ marginLeft }`, which threw away `style={{color: config_text_color}}`,
  so the label showed Button's own text color (black). The new ButtonMenu
  keeps the child's style, so the label shows `config_text_color`: the
  edited-input red (`#a52a2a`) whenever the button is visible (it is hidden
  until an edit is unsent). This run keeps that red and moves it into
  `nepi-app-onvif-mgr__apply--modified`. The first run's log counted only
  the RUI's own ButtonMenu children, so it did not list this one.

No `hidden` element in the app components carries a class that sets
`display`, so none of the new classes can collide with `[hidden]`
(see base.css below).

## base.css replaces typography.js

The target was the CSS typography.js generated in the running RUI, which
the human captured into `tools/reference/typography-generated.css` (8,052
bytes). A reconstruction from typography.js 0.16.17's own source, made
before the capture arrived, matched it byte for byte, so the collision
findings below were made against the real rules.

### Structure

`src/styles/base.css` holds the captured CSS rule for rule, in the same
order, with every selector and selector group exactly as captured: the 39
normalize.css v4.1.1 rules, then typography.js's 51. Only formatting and
values changed: one declaration per line, colors through semantic tokens,
and the sizes a redesign tunes through tokens. `index.js` imports it right
after `tokens.css`. `Page.js` no longer renders `TypographyStyle` or
`GoogleFont`, and the typography configuration and the `Theme` and `Styles`
imports went with them (listed in `tools/control-inventory.expected.json`).

### Tokens added

- Colors (palette and role, each role with its `Styles.vars.color` row):
  `body-text` (`hsla(0,0%,0%,0.8)`, the body element's own color),
  `link-bg` (`transparent`), `mark-bg` (`#ff0`, written `#ffff00`),
  `mark-text` (`#000`, the existing black), `button-focus-ring`
  (`ButtonText`), `fieldset-border` (`silver`, written `#c0c0c0`), `hr`
  (`hsla(0,0%,0%,0.2)`), `abbr-underline` (`hsla(0,0%,0%,0.5)`) and
  `table-rule` (`hsla(0,0%,0%,0.12)`). The `*` rule's `#ffffff` is the
  existing `--nepi-color-text`.
- Sizes, at the exact values typography.js emitted: `--nepi-font-size-root`
  (93.75%, the 15px base), `--nepi-font-size-h1` to `-h6` (1.5rem,
  1.27542rem, 1.17608rem, 1rem, 0.92211rem, 0.88547rem),
  `--nepi-line-height-heading` (1.1), `--nepi-font-size-code` (0.85rem),
  `--nepi-font-size-table` (1rem), `--nepi-line-height-rhythm` (1.5rem),
  `--nepi-space-block` (0.75rem), `--nepi-space-block-indent` (1.5rem) and
  `--nepi-space-cell-x` / `-y` (1rem, 0.75rem). The base line height is the
  existing `--nepi-line-height-regular` (1.5em), the same token Page.js fed
  to typography.js.

normalize.css's own reset values (`2em`, `.67em 0`, `40px`, ...) stay
literal: they are the reset, not the design.

`Styles.values` keeps only `.color` (read by the image viewer's canvas);
its `colors`, `pageWidth`, `spacing`, `fontSize` and `lineHeights` groups
had no reader once Page.js stopped configuring typography.js, and were
removed. The row tables are unchanged, so `Styles.vars` and
`style_check.py`'s comparison are unaffected.

### Collisions

typography.js's `<style>` sat inside `#root`, after the bundled stylesheet,
so at equal specificity it beat every class. base.css loads first, so at
equal specificity a class now wins. Checked rule by rule:

- typography.js's own rules are all element-level or `*` except
  `blockquote/li/p *:last-child`, `abbr[title]` and the `th`/`td`
  `:first-child`/`:last-child` rules at (0,1,1). No `nepi-` selector is at
  (0,1,1) (175 selectors: 150 at (0,1,0), the rest at (0,2,0) or more), so
  none of these can tie.
- normalize.css's rules at (0,1,0) are `[hidden]` (display),
  `[type=checkbox]`/`[type=radio]` (box-sizing, padding), `[type=search]`
  and `[type=reset]`/`[type=submit]` (appearance, outline-offset). 43
  single-class `nepi-` rules set one of those properties (28 `display`, 15
  `padding` or a side of it; none sets box-sizing, appearance or
  outline-offset). Of the 203 JSX
  elements with a `hidden` attribute (RUI and apps), 199 have no class,
  and the other 4 (`nepi-image-viewer__tools-end`, `__tools-item`,
  `nepi-transform__clear`, Onvif's Apply Changes) carry classes that set no
  `display`; no JSX element is a checkbox, radio, search, reset or submit
  input. react-toggle's own hidden checkbox carries no `nepi-` class, and
  its `padding: 0` equals normalize's.

**0 collisions, so nothing needed a specificity change.**

### Comparison

A one-off script (session scratchpad, not in the repo) parsed the capture
and base.css, resolved every `var()` through tokens.css, and compared rule
by rule: selector, then each declaration's property and value, normalizing
only whitespace and a color's spelling (`#ff0` = `#ffff00`, `silver` =
`#c0c0c0`). Result: 90 rules and 360 declarations in both, 74 of them
through tokens, **0 differences**. The script was also run against three
deliberately broken copies (a wrong heading token, a split selector group,
a dropped declaration) and reported each one.

### Visual deltas

(a) Exact duplicates: every color above is the captured value; `#ff0`,
`#000` and `silver` are written `#ffff00`, `#000000` and `#c0c0c0`, the
same colors.

(c) Styling-mechanism quirks:

- When the rules apply. typography.js's `<style>` existed only while React
  had a Page mounted, so the page drew unstyled until the app's first
  render, and the tag was removed and re-added whenever App switched from
  the Connecting page to a main menu. base.css is in the bundle and applies
  from the first paint. Visible, if at all, only while the page loads.
- How the rules are delivered. typography.js wrote its CSS into the page
  as is; base.css goes through the build's CSS pipeline like every other
  stylesheet (autoprefixer, and css-loader's minimize, which runs cssnano).
  cssnano rewrites values into equivalent forms (`hsla()` to `rgba()`,
  merged margin longhands, reduced `calc()`). The result should compute to
  the same values; that is not verified here, because nothing is built in
  this run. "Verify in the container" in the final report lists the
  computed-style spot checks.

## Roboto bundled

`src/assets/fonts/` holds Roboto weights 400 and 700 (the two typography.js
asked Google Fonts for), normal style, latin and latin-ext subsets, woff2
only, copied byte for byte from `@fontsource/roboto` 5.3.0 (Google Fonts'
Roboto v51, last modified 2026-02-19), with the package's `LICENSE` (SIL
Open Font License 1.1):

| File | Bytes |
|---|---|
| `roboto-latin-400-normal.woff2` | 21,884 |
| `roboto-latin-ext-400-normal.woff2` | 15,040 |
| `roboto-latin-700-normal.woff2` | 22,240 |
| `roboto-latin-ext-700-normal.woff2` | 15,196 |
| `LICENSE` | 4,512 |

`src/styles/fonts.css` declares the four faces under the family name
`Roboto`, with the package's own `unicode-range` values and no
`font-display`, and `index.js` imports it first. Nothing in the RUI or the
app components requests `fonts.googleapis.com` or `fonts.gstatic.com` any
more: `Page.js` no longer renders `GoogleFont`, nothing imports `Theme.js`
(whose `googleFonts` entry is now inert), and `public/index.html` never
linked a font.

### Visual deltas

(d) Bundled font:

- The bundled files are Roboto v51. Google Fonts serves its current
  version, so the files a device fetched before may have been a slightly
  different version; glyph shapes and metrics could differ by a little.
- Only latin and latin-ext are bundled. Google's CSS also covered other
  scripts (Cyrillic, Greek, Vietnamese and others); text in those scripts
  now falls back to `sans-serif`. The RUI's own text and ROS names are
  latin.
- On a device without internet the text is now Roboto instead of the
  `sans-serif` fallback. That is the point of this change.

## Third-party controls on tokens

`src/styles/third-party.css`, imported in `index.js` after the third-party
stylesheets, repeats every react-toggle 4.0.2, rc-slider 8.6.9 and
rc-tooltip 3.7.3 rule that sets a color, re-declaring it from a token whose
value is the library's own: 9 react-toggle rules, 23 rc-slider rules (the
slider and the value bubble over a dragged handle) and 14 rc-tooltip rules.

- **Specificity.** Each selector is the library's with its last class
  written twice (`.rc-slider-rail.rc-slider-rail`): one class more than the
  rule it overrides, so it wins whatever order the bundle loads them in.
- **Cascade kept.** Every library declaration of a re-declared property on
  the same element is repeated, in the library's order, including the two
  that are not colors (`box-shadow: unset` on a click-focused handle,
  `box-shadow: none` on disabled handles and dots), so the libraries' rules
  still beat each other exactly as before. A one-off script (scratchpad)
  checked all 46 rules against the downloaded stylesheets: every one present,
  in order, with the same value once tokens resolve.
- **Not scoped.** rc-tooltip draws its popups outside the RUI's root, so
  nothing is scoped under a page class.
- **react-circular-progressbar** is not covered: nothing renders a
  CircularProgressbar. `index.js` still imports its stylesheet (cleanup for
  an environment with npm).

### Tokens added

- Palette, at the libraries' values: `grey-25` `#fafafa`, `grey-75`
  `#e9e9e9`, `grey-175` `#d9d9d9`, `grey-580` `#6c6c6c`, `grey-600`
  `#666666`, `grey-825` `#373737`, `blue-azure` `#0099e0`, `blue-sky`
  `#57c5f7`, `blue-sky-light` `#96dbfa`, `blue-ice` `#abe2fb`,
  `black-alpha-17` `rgba(0, 0, 0, 0.17)`. Shared values reuse NEPI entries:
  `#fff` (white), `#999` (grey-500), `#ccc` (grey-200), `#000000` (black)
  and `transparent` (also standing for `rgba(0, 0, 0, 0)`).
- Roles, each with its `Styles.vars.color` row: `toggle-bg`,
  `toggle-tap-highlight`, `toggle-thumb`, `toggle-focus-ring`,
  `toggle-press-ring` (beside the six existing toggle roles AsyncToggle.css
  already used); 22 `slider-*` roles (rail, track, handle background and
  borders, focus ring, press glow, marks, step, dots, rc-slider's own
  disabled colors, the value bubble and its arrow); and `tooltip-text`,
  `tooltip-bg`, `tooltip-shadow`, `tooltip-arrow-clear`.

### Collisions resolved

Raising the library rules by one class made two NEPI overrides tie with
them, and third-party.css, loading later, would then have won:

- `AsyncToggle.css:73` -- the pending-off hover rule
  (`.nepi-async-toggle--pending-off .react-toggle:hover:not(.react-toggle--disabled) .react-toggle-track`,
  (0,5,0)) tied third-party.css's hover rule (0,5,0); a pending-off toggle
  under the mouse would have shown the off-hover color. Fixed by writing
  `.react-toggle-track` twice, (0,6,0). Every other AsyncToggle rule already
  outranks its copy (checked one by one: (0,4,0) over (0,3,0), (0,6,0) over
  (0,5,0), (0,3,0) over (0,2,0)).
- `AdjustmentWidgets.css:34` and `RangeAdjustment.css:34` -- the disabled
  slider and range rows (two classes, (0,2,0)) tied
  `.rc-slider-disabled.rc-slider-disabled`; a disabled row would have shown
  rc-slider's `#e9e9e9` instead of black. Fixed by writing the modifier
  twice, (0,3,0).

### Style props switched

Values inside `*Style` props moved from legacy hue keys to semantic tokens
of the same value:

- `AdjustmentWidgets.js:253-255` -- the invisible slider's `handleStyle`,
  `trackStyle` and `railStyle`: `Styles.vars.colors.default_dark` ->
  `Styles.vars.color.pageBg` (`#000000`): drawn in the page color so it does
  not show.
- `AdjustmentWidgets.js:262`, `RangeAdjustment.js:200`,
  `RangeAdjustmentAbs.js:172` -- a disabled slider's `handleStyle`:
  `default_dark` -> `Styles.vars.color.sliderDisabledBg` (`#000000`), the
  disabled row's own background.
- `Nav.js:185` -- the UNLICENSED banner's `labelStyle`:
  `Styles.vars.colors.red` -> `Styles.vars.color.textWarning` (`#a52a2a`).
- `Nav.js:46` -- not a prop: the `activeNavItem` entry of the `Styles.Create`
  block that feeds SubNavMenu's no-op style. `Styles.vars.colors.blue` ->
  `Styles.vars.color.navActive` (`#00a5ed`), so no legacy key is read
  anywhere but the two undefined ones in `NepiSystemNavPose.js`.

### Visual deltas

(a) Exact duplicates only: every token holds the library's value (written
in lowercase, `#fff` as `#ffffff`, `rgba(0, 0, 0, 0)` as `transparent`),
and every switched prop value is the same color. react-toggle writes its
tap highlight twice (`rgba(0,0,0,0)`, then `transparent`); third-party.css
repeats only the second, the one that applies.

## Style guide page

`src/StyleGuide.js` and `src/StyleGuide.css`, at `/styleguide`. `App.js`
renders it before its ROS connection check (`if (this.props.location.pathname
=== "/styleguide")`), so it works with or without a connection; no menu
links to it. `App.js` imports it last, after every page, so the stylesheets
it brings in keep their place in the bundle: all of them except its own
`StyleGuide.css` are already imported by the pages above it, so the CSS
order of the rest of the RUI is unchanged. Listed in
`tools/control-inventory.expected.json`.

Sections, each a Section:

- **Colors.** Every `--nepi-color-*` token as a swatch, with its name, its
  computed value and the palette token it points at, in the tokens.css
  groups. The palette follows as its own group. Values are read from the
  document when the page mounts (the `:root` rule's declarations and
  `getComputedStyle`), never written in the page; the group list names only
  each group's first token, so a token added inside a group shows in it.
- **Sizes.** Every spacing token as a bar, every font size as sample text,
  every line height as an outlined two-line sample, then the layout tokens.
- **Type.** h1 to h6, body text, `<small>`, caption text, `<pre>`, a plain
  link and the license-link style.
- **Controls.** Button (normal, pressed, disabled, ButtonMenu); Input
  (normal and following the Editable Input Box Pattern, edited, disabled,
  warning text); Select; toggles (on, off, pending on, pending off,
  disabled); sliders (normal with the value bubble on drag, disabled).
- **Indicators.** BooleanIndicator on and off, ColoredIndicator, and the
  NavPose status dots (connected, connecting).
- **Layout.** Label (and aligned right), the field label, Section, the
  dividers (plain, muted, blend, spacer, HorizontalDivider), a scroll box,
  and Nav items (normal, current).
- **Lists and tooltips.** A pick list (header, normal, selected, active and
  pending items), the read-only pick list, ListBox, and a tooltip.

Real primitives with fixed sample props: Page, Section, Label, Input,
Button, ButtonMenu, Select, Option, HorizontalDivider, BooleanIndicator,
ColoredIndicator, ListBox, AsyncToggle (on, off and disabled; clicking one
shows the pending look, then the thumb returns after 3 s because nothing
confirms), rc-slider, rc-tooltip and react-toggle.

Static markup with the same classes, each with a comment naming what it
mirrors: the pressed Button; the edited Input (Input with the inline color
and weight `setElementStyleModified` sets); both pending AsyncToggle states;
both sliders (SliderAdjustment needs the ROS store, so the page builds its
row, classes and handle around rc-slider); the NavPose status dots; the pick
lists (nested `<body>` items, as the real ones render); the Nav items.

Why it is safe on a deployed device: it imports nothing that reaches the
MobX store, ROS or the network (`Utilities.js`, used for the edited-input
marking, imports only React, Select and Styles); every control changes only
the page's own React state; it shows no device data; and it is reachable
only by typing its address.

`style_check.py` reads its list of .js files from the control-inventory
baseline, so it does not check a file the baseline does not list, such as
`StyleGuide.js`. Its literal, palette and name checks were run on the file
directly: 0 problems (see Decisions needed).

No visual delta: the page is new and nothing else renders it.

## Tools extended

- `tools/control_inventory.py`:
  - `--root` and `--baseline` run it on another folder of RUI components
    (every `*/rui/*.js` under the root) against that folder's own
    baseline; the default, for rui-app, is unchanged;
  - attributes whose names end in `Style` are ignored on both sides of a
    comparison, as `style` and `className` are (the rui-app baseline was
    not regenerated);
  - .js files the baseline does not list print as NEW, for information;
  - deliberate control changes are read from
    `tools/control-inventory.expected.json` and print as EXPECTED; only
    unexpected differences fail.
- `tools/style_check.py`: `--root` checks the app components and their
  stylesheets against rui-app's tokens and classes, and fails when two
  files would land on one name in the flat install.
- `src/nepi_apps/rui_control_inventory.baseline.json` written from the 6
  app components before any edit to them.

## Documentation

- `src/nepi_rui/CLAUDE.md`:
  - new Styling Pattern section, after the Editable Input Box Pattern;
  - the Toggle Pattern's sentence that credited `build_nepi_rui.sh` with
    copying app components now says they arrive through each app's
    CMakeLists install rule, run by catkin;
  - a 2026-10 decision-log line.
- `STYLEGUIDE.md`: brought up to date: fonts.css, base.css, third-party.css,
  app stylesheets, the new tokens, the specificity notes after base.css,
  the tools' new options and the expected-differences file, the style guide
  page, and "Changing the look".
- `REDESIGN_INPUTS.md`: new; the palette and roles with where each is
  used, the contrast and target-size audits, focus visibility, every open
  decision from both runs with options, the brand inputs needed, and the
  screenshots to take before the redesign.

## Decisions needed (second run)

Resolved from the first run's list:
- Google Fonts: Roboto is bundled.
- The third-party skins: their colors are tokens.
- The props that carry styling: their values are semantic tokens.

Everything else on that list is still open and is carried into
`REDESIGN_INPUTS.md` section 5, with options and a recommendation each,
together with what this run found:

- The Onvif app's Apply Changes label turned red with the first run's
  ButtonMenu change (delta (c) above). Keep it, or set it back to the
  control text color.
- The nav sim app's native selects, dark select colors and status colors
  differ from the rest of the RUI; the redesign can unify them.
- `--nepi-font-size-root` (93.75%) and `--nepi-font-size-regular` (15px)
  must change together.
- base.css keeps typography.js's rules for elements the RUI never renders
  (tables, `hr`, `abbr`, `mark`, `fieldset`, headings).
- `--nepi-color-body-text` reaches only `<body>` elements; it goes with the
  `*` color decision.
- Contrast below WCAG AA (6 text pairs, 11 non-text comparisons), targets
  below 24px (the sliders, ListBox items, nav links, the nav sim + / x
  buttons, the transform editor's text actions), no RUI focus style, click
  targets that cannot take focus, and a disabled Button that looks enabled.
- `style_check.py` checks only the .js files a baseline lists, so a new
  file such as `StyleGuide.js` is unchecked until it is listed.
- Only latin and latin-ext Roboto are bundled.
- base.css now goes through the build's CSS minifier (to verify in the
  container).
- react-toggle draws its check and cross icons white from its JavaScript,
  out of the tokens' reach.
- Cleanup that needs npm: remove typography, react-typography, `Theme.js`
  and react-circular-progressbar (whose stylesheet `index.js` still
  imports, though nothing renders one).

## Verification (second run)

Nothing is compiled; these checks stand in for the build until it runs in
the container.

- `python3 tools/control_inventory.py --check` (rui-app): 115 files
  checked, 113 match the baseline, 2 differ only as expected (`App.js`: the
  style guide branch; `Page.js`: TypographyStyle and GoogleFont removed),
  0 differ; `StyleGuide.js` NEW.
- `python3 tools/style_check.py` (rui-app): PASS, 0 problems, 115 .js and
  39 .css files. The 113 allowed lines are the `Styles.js` row literals,
  the 4 `NepiMgrScripts.js` no-ops and the protected `Nepi_SDK.js` divider.
  339 inline style attributes, as after the first run.
- `--root ../../../../nepi_apps` inventory: 6 files, 0 differ.
- `--root ../../../../nepi_apps` style check: PASS, 0 problems, 6 .js and 2
  .css files, no flat-install name clash; 4 allowed lines (the Onvif
  ListBox no-ops).
- `StyleGuide.js`, which the baseline does not list: style_check's literal,
  palette and name checks run on it directly, 0 problems. Its scan is
  balanced with no JSX errors or warnings.
- Re-read: every edited region of every changed file, for broken JSX,
  unbalanced brackets and imports. A `Styles` import was removed only where
  nothing else in the file uses Styles. Both tool scripts parse.
- Diff review against `~/rui-prep-snapshot` (taken before the first edit,
  so the first run's uncommitted edits are not counted): every hunk is
  `style` or `className`, a style-only variable or comment, a stylesheet
  import, a `*Style` prop value, a `Styles.Create` value, or one of the
  three permitted changes (Page.js, App.js, the `*Style` values). No hunk
  needed reverting, and nothing from the first run was touched.
- Tokens: all 90 pre-existing tokens keep their values; 91 were added.
- New files exist only where the task allowed them:
  - in rui-app: `src/styles/` (`base.css`, `fonts.css`, `third-party.css`),
    `src/assets/fonts/`, `src/StyleGuide.js`, `src/StyleGuide.css`,
    `tools/control-inventory.expected.json` and `REDESIGN_INPUTS.md`;
  - in nepi_apps: the two app stylesheets in their `rui/` folders and
    `rui_control_inventory.baseline.json`;
  - the human's capture moved from `tools/refrence/` to the named
    `tools/reference/`, content unchanged.

  Outside rui-app, only `src/nepi_rui/CLAUDE.md` changed.

# Direction A restyle

The third run restyles the RUI to Direction A, the refined dark console
defined in `tools/reference/direction-a-spec.txt`. Unlike the first two
runs, it changes how every page looks, on purpose; it still changes no
control. Line numbers are this run's **pre-change** lines (the copy of the
tree in `../rui-restyle-snapshot`, beside the workspace root, taken before
its first edit). nepi_apps paths are relative to `src/nepi_apps`.

The spec was not at its named path when the run started; its full text came
with the request and was written there verbatim.

## Progress

- Step 1, audit: done. Snapshot in `../rui-restyle-snapshot` (196 files).
- Step 2, tools: done. `tools/contrast_check.py` and
  `tools/contrast-pairs.json` (the spec's 62 pairs); `style_check.py` now
  checks every .js under `src/` except installed nepi_apps components.
- Step 3, tokens: done. `tokens.css` and `Styles.js` to the spec.
- Step 4, base and layout: done.
- Step 5, primitives and third-party controls: done.
- Step 6, pages and remaining decisions: done.
- Step 7, nepi_apps components: done.
- Step 8, style guide page: done.
- Step 9, documentation: done.
- Step 10, verify: done.

## What looks different, by area

Everything below is a deliberate visible change. No control was added,
removed, moved, renamed or rewired: the control inventory is at 0
unexpected differences in both repos.

### Everywhere

- The page is `#0B0F14` (ink-950), the text `#E6EDF3` (ink-100).
  `public/index.html` paints the same color before any CSS loads, with a
  comment naming `--nepi-color-page-bg` (decision 14).
- Color inherits: base.css's `*` rule no longer colors every element; `body`
  sets the text color and form controls inherit it (decisions 11, 12).
- Font sizes are in rem from the root size (decision 22): small 0.8rem,
  label 0.9rem, regular 1rem, medium 1.2rem, large 1.5rem, xl 2rem, xxl
  2.4rem. Roboto 500 is bundled for the medium weight (nav items, buttons,
  section titles, list headers).
- Keyboard focus shows a 2px blue ring, offset 2px, on everything that can
  take focus (`:focus-visible`).
- Links in text are blue and underlined.

### Header and navigation (every page)

- The header band is the page color; the rule under it (HorizontalDivider)
  now sits right at the band's bottom edge instead of 24px below it, and
  is `#222C38`.
- The powered-by logo is set off from the NEPI logo by a 1px line and 16px
  of space.
- Nav items are 44px tall, uppercase, medium weight, at the label size, in
  muted text; the current page is full text color with a 2px blue
  underline resting on the rule. Hover brightens the text.
- Submenus open as a dark popover (border, 8px radius, shadow, 4px
  padding) with 32px items; hover fills an item; the current page in a
  submenu is blue.
- The UNLICENSED and EDUCATION banners are red pills -- a dark red fill, a
  deeper red border and soft red text, bold, small, tracked 0.04em -- at the
  start of their row.

### Cards, labels and value pairs (every page)

- A Section is a card: `#121922` fill, 1px border, 10px radius, 20px
  padding. Its title is small, medium weight, uppercase, tracked 0.08em,
  muted, 16px above the content. Cards in a row are 16px apart.
- Label captions are muted (`field-label`) at the label size, centered on
  their control.
- Value pairs (pan/tilt, max/avg) are flex rows: two columns at 45% with
  the space between, top-aligned, instead of floats (decision 13).

### Controls (every page)

- Buttons: 40px tall, 16px side padding, 1px border, 6px radius, dark fill,
  medium weight. Hover lightens the fill and border; pressed fills blue with
  dark text; disabled is dim with dim text and a not-allowed cursor
  (decision 27).
- Inputs: 34px tall, 10px side padding, 1px border, 6px radius, near-black
  fill, tabular numbers. Focus is a blue border with a 3px halo. Read-only
  boxes are a lighter slate with their own border.
- Edited, not sent: amber text, bold, and now an amber border too.
  Not-yet-valid subnet and gateway entries (System > Setup): amber text and
  border. Invalid float entries: red text and border.
- Selects: like buttons with 12px padding and regular weight; the native
  list opens dark. Focus like Input; disabled like Button.
- Options rendered inside pick-list items are plain item text (see Pick
  lists).

### Toggles (react-toggle and AsyncToggle, every page)

- Off is an outlined track (2px ring, no fill) with a grey thumb; on is a
  blue track with a dark thumb. The check and cross icons are gone
  (decision 31). Hover lightens either track; keyboard focus rings the
  thumb; pressing glows.
- A pending AsyncToggle keeps the whole confirmed look -- track, ring and
  thumb color -- and only the thumb moves early.

### Sliders and tooltips (adjustment rows, settings, PTX, IDX)

- The rail is 4px, rounded, in a 24px-tall hit area; the track is blue;
  the 16px handle is light with a blue border and a 24px hit area. Hover,
  focus and drag brighten the border and add a glow; keyboard focus adds
  the ring. Marks sit under the hit area, muted, the active ones bright.
- Disabled sliders: dim track and handle on the card (no grey band behind
  the row).
- The value bubble and hover tooltips are dark popovers with a border,
  6px radius and a shadow, fully opaque (rc-tooltip's theme drew them at
  0.9).

### Pick lists (Apps, Drivers, AI Models, Admin managers, image viewer and
generic selectors, AI detector, Save Data, Connect, Device timezone, the app
selector, NavPose frames, the file publishers)

- The header is a dark bar: small, medium weight, uppercase, tracked,
  muted, 8px radius; the arrow inside it matches. The list below it is a
  separate rounded box 2px under the header (there is no element around
  the two, so they cannot be one container as the spec draws it).
- Items are 32px or taller, left-aligned, 4px radius, 2px apart. Each has
  an 8px marker slot before its name, so names align.
- On (active, included, current): a green dot in the marker slot. Selected
  (the item whose settings are shown): a blue tint and a 1px blue outline.
  An item can now be both; before, selected replaced on (decision 17).
- The app selector's chosen app and the NavPose frame list's chosen frame
  now show as selected (they used the on look).
- The Connecting placeholder is muted italic. The read-only comms order
  list (Connect) is slate with its own border.
- The file publishers' folder rows (nepi_apps) take the item look; they
  had no class before.
- Clicking anywhere inside an item now selects it. Most items hold an
  `<option>` whose value the click handler reads; it is stretched over the
  item's padding and marker slot, so only the 1px border is outside it
  (before, a 4px ring around each item did nothing when clicked).

### ListBox and DragList (Scripts, Onvif, Connect)

- ListBox: a dark box with a border, 8px radius and 4px padding; rows 32px,
  monospace, at the label size; the selected row has a blue tint and
  outline. The Scripts page's 60vh height applies only to the Scripts page
  (decision 18).
- DragList: the same box with control-colored rows that show a grab
  cursor.

### Scroll boxes and logs (Dashboard, Data, Drivers, Admin, image viewer,
RBX info, Save Data, Messages, file publishers)

- Dark boxes with a 1px border, 8px radius and 12px by 16px padding, in the
  code font and size. The box's inline height is its content height, so
  each box is 26px taller than its inline height (padding and border); the
  one-line status boxes are 35px.
- Empty boxes used as spacers (Dashboard 71px and 0px, Data 34px and 19px)
  keep exactly their inline height and draw nothing.
- Warning text, in a scroll box or a read-only box (System > Software's
  stale A/B warning), is soft red (`#FF8A8A`).

### Indicators

- BooleanIndicator (Dashboard, Onvif, device pages): on is a 14px green
  dot with a soft halo; off is a 2px grey ring. They sit 10px in from the
  end of their row.
- ColoredIndicator keeps its live color, with dark text.
- `nepi-indicator` (new, layout.css) draws on, off, pending (a 4px amber
  ring) and error (a red rounded square) for pages that draw their own dot.

### Page by page

- **Dashboard**: cards, indicators and scroll boxes as above; its spacer
  boxes keep their heights.
- **System > Device**: the timezone list's current zone shows the on dot;
  the license link stays blue at the medium size.
- **System > Setup and Admin**: unvalidated and edited boxes get matching
  borders; manager lists can show on and selected together.
- **System > Apps, Drivers, AI Models**: pick lists as above.
- **NavPose**: each component's status dot is a 14px indicator: connected
  on, connecting or available pending, unavailable an off ring (before,
  available and unavailable drew no dot at all, because they read hue keys
  that never existed). "None" under the frame list is muted (it used the
  default text color for the same reason) (decision 8). The frame list is
  a pick-list body box and the chosen frame is selected. New, Copy and
  Delete are 32px buttons; a disabled one shows Button's disabled look
  instead of being dimmed to 40%. Pub Rate lost a `flex: 1` that never
  applied (decision 10).
- **Transform editors** (Nepi_IF_Transform and the NavPose copy): the
  "Transform" expander and Clear Transform are at least 24px tall; the
  expander brightens on hover; Clear Transform is red (`#FF6B6B`), medium
  weight. Value boxes keep the 34px height with 6px side padding.
- **PTX pages and connect components**: the jog rows (under the image, and
  in the controls panel) use 32px buttons, 8px apart; the native jog-speed
  slider is 24px tall; the image viewer's vertical tilt slider has a 24px
  wide hit area.
- **Image viewer** (and every page that embeds it): the tools row's buttons
  (Reset Orientation, Reset Position, Reset, Snapshot) are 32px and centered
  in the row.
- **Scripts**: ListBoxes as above, still 60vh tall.
- **Connect**: the comms order list is the slate read-only list; the data
  source list shows on dots.
- **Nav sim app** (nepi_apps): the Simulator and Instance selects have the
  Select look on the select-compact roles; + and x are 40px Buttons at
  least 24px wide; the header dot is on (client connected, or GPS bound to
  mavros), pending (running with nothing linked) or off (disabled); its
  captions and readouts stay small; the rename box is small text (decision
  21).
- **Onvif app** (nepi_apps): an edited configuration box gets the amber
  border as well as the amber text; Apply Changes stays amber while an edit
  is unsent (decision 20).
- **/styleguide**: rebuilt for Direction A (Step 8).

## Layout cases

Where a Direction A size would crowd a row, the size used instead:

| Row | Spec size | Used | Where set |
|---|---|---|---|
| Image viewer tools row buttons | 40px tall, 16px padding | 32px tall, 12px padding, no top margin | `Nepi_IF_ImageViewer.css` |
| PTX image viewer jog buttons (five in half a row) | 40px, 16px padding, 16px apart | 32px, 8px padding, 8px apart | `NepiDevicePTX-ImageViewer.css` |
| PTX controls jog buttons (Nepi_IF_PTX-Controls) | 40px, 16px padding, 16px apart | 32px, 12px padding, 8px apart | `Nepi_IF_PTX-Controls.css` (new), `className="nepi-ptx-controls__jog"` on its ButtonMenu |
| NavPose frame editor New / Copy / Delete | 40px, 16px padding | 32px, no side padding, small text | `NepiSystemNavPose.css` |
| Transform editor value boxes (70px wide) | 10px side padding | 6px side padding, 34px kept | `Nepi_IF_Transform.css` |
| One-line scroll box | -- | 35px (25px line + 4px padding + border) | `layout.css` |

Larger targets, not smaller: the vertical tilt slider is 24px wide; the
native jog-speed range input is 24px tall; the transform actions are 24px
tall; the nav sim + and x buttons are at least 24px wide.

## Caller overrides

A caller's inline style still applies on top of every primitive. The only
callers that used legacy `Styles.vars.colors` hue keys were in
`NepiSystemNavPose.js`, and both keys had never existed:

| Where | Before | After |
|---|---|---|
| NavPose "None" label | `Styles.vars.colors.grey` | `Styles.vars.color.textMuted` |
| NavPose status dot, available | inline `Styles.vars.colors.yellow` | `nepi-indicator--pending` (the class replaces the inline color) |
| NavPose status dot, unavailable | inline `Styles.vars.colors.grey` | `nepi-indicator--off` |
| NavPose status dot, connected / connecting | inline `statusOk` / `statusPending` | `nepi-indicator--on` / `--pending` |

The disabled slider handles (`AdjustmentWidgets.js`, `RangeAdjustment.js`,
`RangeAdjustmentAbs.js`) point their `handleStyle` at
`sliderDisabledHandleBg`. No other caller passes a color.

## Spec notes

- The spec's comment on `--nepi-color-section-title` says weight 600; its
  component and type sections say medium (500). 500 is used (Section titles
  and list headers), and only 500 is bundled.
- Pick lists: the spec draws the header and list as one bordered container;
  the markup has no element around them, so they are two rounded boxes 2px
  apart, the list box chosen with `.nepi-pick-list__header + div`.
- The spec's "transparent 1px border" on items is drawn as a border in the
  item's own fill color, so a state can recolor it.
- `--nepi-scroll-box-height-line` stays 25px; the spec does not list it.
- NavPose's available state is not in the spec. It read
  `Styles.vars.colors.yellow` (amber, by intent), so it takes the pending
  look with connecting; the status text under each dot tells them apart.
- Decision 5's canvas: only `fillStyle` and `font` were removed, as the
  decision names them; `textAlign` stays. `--nepi-color-canvas-text` stays
  (the spec lists it as set but unused).
- `Nepi_SDK.js` still imports `Styles` after its divider became a class:
  only the divider may change in that file.
- `.nepi-select__option` carries colors only. Pick-list items render
  Options outside any select, and Select.css's control look (40px, border,
  centered) would otherwise draw a control inside every item.
- The page rule under the nav (HorizontalDivider) lost its 24px top margin
  so it reads as the band's bottom border, as the spec draws it; the band
  and the page share a color.

## Decisions

`REDESIGN_INPUTS.md` section 5 has a Direction A column. In short:

- Resolved: 1, 2, 3, 4, 5, 6, 8, 9 (already), 10, 11, 12, 13, 14, 17, 18,
  19, 20, 21, 22, 24, 25, 27, 28, 31, and the focus half of 26.
- Kept: 16 (accepted), 23 (base.css keeps the reset), 29 (latin and
  latin-ext only).
- Deferred, separate tasks: 7 (the three broken files), 15 (nested body
  elements), keyboard access (26), 30 (container check), 32 (npm cleanup).

## Verification (Step 10)

- The five checks, from rui-app:
  - `control_inventory.py --check`: 115 files, 113 match, 2 differ only as
    expected (App.js adds StyleGuide; Page.js drops TypographyStyle and
    GoogleFont, both from the first run), 0 unexpected; StyleGuide.js new;
  - `style_check.py`: PASS, 0 problems, 116 .js and 40 .css files;
  - nepi_apps inventory (`--root`, `--baseline`): 6 files, 6 match;
  - nepi_apps style check (`--root`): PASS, 0 problems, 0 name clashes;
  - `contrast_check.py`: PASS, 62 of 62 pairs; lowest control-border and
    status-off on surface, 3.24:1 (needs 3:1).
- `diff -ru` against `../rui-restyle-snapshot`: every JS change is a
  `style` or `className` value, a style-only computation (Label's pair
  modifier, the invisible slider's colors, Nav's dead style objects), a
  border-color line beside an existing text-color line, or one of the
  dead-styling deletions (decisions 1-6, 10); no handler, state, topic,
  label, id or element changed. No baseline changed.
- Every CSS file has balanced braces and parentheses and no declaration
  missing its semicolon.
- New files, all where the task allows: `tools/contrast_check.py`,
  `tools/contrast-pairs.json`, `tools/reference/direction-a-spec.txt`,
  `src/Nepi_IF_PTX-Controls.css`, and the two Roboto 500 woff2 files in
  `src/assets/fonts/`.
- Not possible here (no Node): a build or parse check. Those, and the
  browser checks, are in the final report's container list.
