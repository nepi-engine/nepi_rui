/*
#
# Copyright (c) 2024 Numurus <https://www.numurus.com>.
#
# This file is part of nepi rui (nepi_rui) repo
# (see https://github.com/nepi-engine/nepi_rui)
#
# License: NEPI RUI repo source-code and NEPI Images that use this source-code
# are licensed under the "Numurus Software License",
# which can be found at: <https://numurus.com/wp-content/uploads/Numurus-Software-License-Terms.pdf>
#
# Redistributions in source code must retain this top-level comment block.
# Plagiarizing this software to sidestep the license obligations is illegal.
#
# Contact Information:
# ====================
# - mailto:nepi@numurus.com
#
 */
// The JavaScript bridge to styles/tokens.css. tokens.css is the source of
// truth for every color, spacing, font size, line height and page width in
// the RUI; this file only lets JavaScript reach those tokens, two ways:
//
//   Styles.vars    var(--nepi-...) references. Use them for the inline styles
//                  that stay inline (values computed at runtime, one-off
//                  layout parameters) and for element.style assignments. The
//                  browser resolves them against tokens.css, so a token edit
//                  reaches these elements too.
//                    .color    semantic colors, one key per --nepi-color-*
//                              token in camelCase. New code uses these.
//                    .colors   the original hue-named keys, kept so code
//                              outside these repos keeps working. Each points
//                              at the nearest Direction A palette entry
//                              (black to ink-950, white to ink-100, blue to
//                              brand-blue, ...), so it follows the new look
//                              but has no meaning of its own: new code uses
//                              .color. grey and yellow were never defined and
//                              still are not.
//                    .spacing, .fontSize, .lineHeights, .pageWidth
//                              sizes, which keep their number as .raw.
//                              Font sizes are in rem, so .raw is in rem.
//
//   Styles.values  The literal colors behind the same .color keys, for the
//                  few consumers that cannot take var(): canvas drawing
//                  today (Nepi_IF_ImageViewer.js), and SVG presentation
//                  attributes, arithmetic or string comparison if they come.
//                  It has only .color: nothing reads a literal size any more
//                  since typography.js was replaced by styles/base.css. Add a
//                  group back here if a new consumer needs one.
//
// Both are built from the rows below. Every literal must equal its token
// in tokens.css: tools/style_check.py fails if one drifts, or if a
// --nepi-color-* token has no row here. To add a token, add it to
// tokens.css first, then its row here.
//
// Styles.Create stays exported for compatibility. Do not route new
// declarations through it: it passes values through inline-style-prefixer,
// which turns some values (display: flex, position: sticky) into arrays that
// React 16 cannot apply. New declarations go in a stylesheet.
import { prefix } from "inline-style-prefixer"

export const Create = function(rules) {
  const styles = {}
  for (var k in rules) {
    styles[k] = prefix(rules[k])
  }
  return styles
}

const unitString = function(unit) {
  return function(value) {
    const str = new String(`${value}${unit}`) // eslint-disable-line
    str["raw"] = value
    return str
  }
}

export const em = unitString("em")
export const px = unitString("px")

// Each row is [token, literal] for a color, or [token, number, unit] for a
// size, where token is the custom property in tokens.css.

// Styles.vars.color / Styles.values.color: one row per --nepi-color-* token.
const colorRows = {
  pageBg: ["--nepi-color-page-bg", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  surface: ["--nepi-color-surface", "#121922"], // style-check-ignore: mirrors tokens.css
  headerBg: ["--nepi-color-header-bg", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  text: ["--nepi-color-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  textMuted: ["--nepi-color-text-muted", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  textSubtle: ["--nepi-color-text-subtle", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  fieldLabel: ["--nepi-color-field-label", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  sectionTitle: ["--nepi-color-section-title", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  textWarning: ["--nepi-color-text-warning", "#ff8a8a"], // style-check-ignore: mirrors tokens.css
  textDanger: ["--nepi-color-text-danger", "#ff6b6b"], // style-check-ignore: mirrors tokens.css
  controlGroupLabel: ["--nepi-color-control-group-label", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  textCaption: ["--nepi-color-text-caption", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  textReadout: ["--nepi-color-text-readout", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  link: ["--nepi-color-link", "#00aceb"], // style-check-ignore: mirrors tokens.css
  canvasText: ["--nepi-color-canvas-text", "#ff6b6b"], // style-check-ignore: mirrors tokens.css
  warningBg: ["--nepi-color-warning-bg", "#2a1517"], // style-check-ignore: mirrors tokens.css
  warningBorder: ["--nepi-color-warning-border", "#5c2626"], // style-check-ignore: mirrors tokens.css
  navText: ["--nepi-color-nav-text", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  navTextActive: ["--nepi-color-nav-text-active", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  navActive: ["--nepi-color-nav-active", "#00aceb"], // style-check-ignore: mirrors tokens.css
  navMenuBg: ["--nepi-color-nav-menu-bg", "#1a2330"], // style-check-ignore: mirrors tokens.css
  pageRule: ["--nepi-color-page-rule", "#222c38"], // style-check-ignore: mirrors tokens.css
  border: ["--nepi-color-border", "#2a3646"], // style-check-ignore: mirrors tokens.css
  divider: ["--nepi-color-divider", "#222c38"], // style-check-ignore: mirrors tokens.css
  dividerMuted: ["--nepi-color-divider-muted", "#222c38"], // style-check-ignore: mirrors tokens.css
  dividerBlend: ["--nepi-color-divider-blend", "transparent"], // style-check-ignore: mirrors tokens.css
  dividerSubtle: ["--nepi-color-divider-subtle", "#222c38"], // style-check-ignore: mirrors tokens.css
  focusRing: ["--nepi-color-focus-ring", "#00aceb"], // style-check-ignore: mirrors tokens.css
  focusHalo: ["--nepi-color-focus-halo", "rgba(0, 172, 235, 0.3)"], // style-check-ignore: mirrors tokens.css
  controlBg: ["--nepi-color-control-bg", "#1a2330"], // style-check-ignore: mirrors tokens.css
  controlText: ["--nepi-color-control-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  controlBorder: ["--nepi-color-control-border", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  controlBgHover: ["--nepi-color-control-bg-hover", "#222c38"], // style-check-ignore: mirrors tokens.css
  controlBorderHover: ["--nepi-color-control-border-hover", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  controlBgPressed: ["--nepi-color-control-bg-pressed", "#00aceb"], // style-check-ignore: mirrors tokens.css
  controlTextPressed: ["--nepi-color-control-text-pressed", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  controlDisabledBg: ["--nepi-color-control-disabled-bg", "#121922"], // style-check-ignore: mirrors tokens.css
  controlDisabledText: ["--nepi-color-control-disabled-text", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  controlDisabledBorder: ["--nepi-color-control-disabled-border", "#2a3646"], // style-check-ignore: mirrors tokens.css
  selectCompactBg: ["--nepi-color-select-compact-bg", "#1a2330"], // style-check-ignore: mirrors tokens.css
  selectCompactText: ["--nepi-color-select-compact-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  selectCompactBorder: ["--nepi-color-select-compact-border", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  inputText: ["--nepi-color-input-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  inputBg: ["--nepi-color-input-bg", "#0d1319"], // style-check-ignore: mirrors tokens.css
  inputDisabledBg: ["--nepi-color-input-disabled-bg", "#1f2a37"], // style-check-ignore: mirrors tokens.css
  inputDisabledBorder: ["--nepi-color-input-disabled-border", "#3a4757"], // style-check-ignore: mirrors tokens.css
  inputModified: ["--nepi-color-input-modified", "#f5b841"], // style-check-ignore: mirrors tokens.css
  inputUnvalidated: ["--nepi-color-input-unvalidated", "#f5b841"], // style-check-ignore: mirrors tokens.css
  inputInvalid: ["--nepi-color-input-invalid", "#ff6b6b"], // style-check-ignore: mirrors tokens.css
  statusOk: ["--nepi-color-status-ok", "#34c77b"], // style-check-ignore: mirrors tokens.css
  statusOkHalo: ["--nepi-color-status-ok-halo", "rgba(52, 199, 123, 0.18)"], // style-check-ignore: mirrors tokens.css
  statusOff: ["--nepi-color-status-off", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  statusPending: ["--nepi-color-status-pending", "#f5b841"], // style-check-ignore: mirrors tokens.css
  statusError: ["--nepi-color-status-error", "#ff6b6b"], // style-check-ignore: mirrors tokens.css
  statusErrorHalo: ["--nepi-color-status-error-halo", "rgba(255, 107, 107, 0.18)"], // style-check-ignore: mirrors tokens.css
  indicatorText: ["--nepi-color-indicator-text", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  statusLinked: ["--nepi-color-status-linked", "#34c77b"], // style-check-ignore: mirrors tokens.css
  statusActive: ["--nepi-color-status-active", "#f5b841"], // style-check-ignore: mirrors tokens.css
  statusIdle: ["--nepi-color-status-idle", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  statusDisabled: ["--nepi-color-status-disabled", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  pickListHeaderBg: ["--nepi-color-pick-list-header-bg", "#1a2330"], // style-check-ignore: mirrors tokens.css
  pickListHeaderText: ["--nepi-color-pick-list-header-text", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  pickListBg: ["--nepi-color-pick-list-bg", "#0d1319"], // style-check-ignore: mirrors tokens.css
  pickListText: ["--nepi-color-pick-list-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  pickListSelectedBg: ["--nepi-color-pick-list-selected-bg", "#0e3a52"], // style-check-ignore: mirrors tokens.css
  pickListSelectedBorder: ["--nepi-color-pick-list-selected-border", "#00aceb"], // style-check-ignore: mirrors tokens.css
  pickListActiveBg: ["--nepi-color-pick-list-active-bg", "#0d1319"], // style-check-ignore: mirrors tokens.css
  pickListActiveMarker: ["--nepi-color-pick-list-active-marker", "#34c77b"], // style-check-ignore: mirrors tokens.css
  pickListPendingText: ["--nepi-color-pick-list-pending-text", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  pickListReadonlyBg: ["--nepi-color-pick-list-readonly-bg", "#1f2a37"], // style-check-ignore: mirrors tokens.css
  pickListReadonlyBorder: ["--nepi-color-pick-list-readonly-border", "#3a4757"], // style-check-ignore: mirrors tokens.css
  listboxBg: ["--nepi-color-listbox-bg", "#0d1319"], // style-check-ignore: mirrors tokens.css
  listboxText: ["--nepi-color-listbox-text", "#c9d4de"], // style-check-ignore: mirrors tokens.css
  listboxBorder: ["--nepi-color-listbox-border", "#2a3646"], // style-check-ignore: mirrors tokens.css
  listboxSelectedBg: ["--nepi-color-listbox-selected-bg", "#0e3a52"], // style-check-ignore: mirrors tokens.css
  listboxSelectedText: ["--nepi-color-listbox-selected-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  listboxSelectedBorder: ["--nepi-color-listbox-selected-border", "#00aceb"], // style-check-ignore: mirrors tokens.css
  scrollBoxBg: ["--nepi-color-scroll-box-bg", "#0d1319"], // style-check-ignore: mirrors tokens.css
  scrollBoxBorder: ["--nepi-color-scroll-box-border", "#222c38"], // style-check-ignore: mirrors tokens.css
  scrollBoxText: ["--nepi-color-scroll-box-text", "#c9d4de"], // style-check-ignore: mirrors tokens.css
  sliderDisabledBg: ["--nepi-color-slider-disabled-bg", "transparent"], // style-check-ignore: mirrors tokens.css
  sliderTapHighlight: ["--nepi-color-slider-tap-highlight", "transparent"], // style-check-ignore: mirrors tokens.css
  sliderRail: ["--nepi-color-slider-rail", "#2a3646"], // style-check-ignore: mirrors tokens.css
  sliderTrack: ["--nepi-color-slider-track", "#00aceb"], // style-check-ignore: mirrors tokens.css
  sliderHandleBg: ["--nepi-color-slider-handle-bg", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  sliderHandleBorder: ["--nepi-color-slider-handle-border", "#00aceb"], // style-check-ignore: mirrors tokens.css
  sliderHandleBorderActive: ["--nepi-color-slider-handle-border-active", "#5ccbf3"], // style-check-ignore: mirrors tokens.css
  sliderHandleFocusRing: ["--nepi-color-slider-handle-focus-ring", "#00aceb"], // style-check-ignore: mirrors tokens.css
  sliderHandlePressGlow: ["--nepi-color-slider-handle-press-glow", "rgba(0, 172, 235, 0.3)"], // style-check-ignore: mirrors tokens.css
  sliderMarkText: ["--nepi-color-slider-mark-text", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  sliderMarkTextActive: ["--nepi-color-slider-mark-text-active", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  sliderStepBg: ["--nepi-color-slider-step-bg", "transparent"], // style-check-ignore: mirrors tokens.css
  sliderDotBg: ["--nepi-color-slider-dot-bg", "#121922"], // style-check-ignore: mirrors tokens.css
  sliderDotBorder: ["--nepi-color-slider-dot-border", "#2a3646"], // style-check-ignore: mirrors tokens.css
  sliderDotBorderActive: ["--nepi-color-slider-dot-border-active", "#00aceb"], // style-check-ignore: mirrors tokens.css
  sliderDisabledDefaultBg: ["--nepi-color-slider-disabled-default-bg", "transparent"], // style-check-ignore: mirrors tokens.css
  sliderDisabledTrack: ["--nepi-color-slider-disabled-track", "#3a4757"], // style-check-ignore: mirrors tokens.css
  sliderDisabledHandleBorder: ["--nepi-color-slider-disabled-handle-border", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  sliderDisabledHandleBg: ["--nepi-color-slider-disabled-handle-bg", "#3a4757"], // style-check-ignore: mirrors tokens.css
  sliderTooltipText: ["--nepi-color-slider-tooltip-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  sliderTooltipBg: ["--nepi-color-slider-tooltip-bg", "#1a2330"], // style-check-ignore: mirrors tokens.css
  sliderTooltipShadow: ["--nepi-color-slider-tooltip-shadow", "rgba(0, 0, 0, 0.4)"], // style-check-ignore: mirrors tokens.css
  sliderTooltipArrowClear: ["--nepi-color-slider-tooltip-arrow-clear", "transparent"], // style-check-ignore: mirrors tokens.css
  tooltipText: ["--nepi-color-tooltip-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  tooltipBg: ["--nepi-color-tooltip-bg", "#1a2330"], // style-check-ignore: mirrors tokens.css
  tooltipBorder: ["--nepi-color-tooltip-border", "#2a3646"], // style-check-ignore: mirrors tokens.css
  tooltipShadow: ["--nepi-color-tooltip-shadow", "rgba(0, 0, 0, 0.4)"], // style-check-ignore: mirrors tokens.css
  tooltipArrowClear: ["--nepi-color-tooltip-arrow-clear", "transparent"], // style-check-ignore: mirrors tokens.css
  bodyText: ["--nepi-color-body-text", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  linkBg: ["--nepi-color-link-bg", "transparent"], // style-check-ignore: mirrors tokens.css
  markBg: ["--nepi-color-mark-bg", "#f5b841"], // style-check-ignore: mirrors tokens.css
  markText: ["--nepi-color-mark-text", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  buttonFocusRing: ["--nepi-color-button-focus-ring", "#00aceb"], // style-check-ignore: mirrors tokens.css
  fieldsetBorder: ["--nepi-color-fieldset-border", "#2a3646"], // style-check-ignore: mirrors tokens.css
  hr: ["--nepi-color-hr", "#222c38"], // style-check-ignore: mirrors tokens.css
  abbrUnderline: ["--nepi-color-abbr-underline", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  tableRule: ["--nepi-color-table-rule", "#222c38"], // style-check-ignore: mirrors tokens.css
  toggleTrackOff: ["--nepi-color-toggle-track-off", "transparent"], // style-check-ignore: mirrors tokens.css
  toggleTrackOffBorder: ["--nepi-color-toggle-track-off-border", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  toggleTrackOffHover: ["--nepi-color-toggle-track-off-hover", "#1a2330"], // style-check-ignore: mirrors tokens.css
  toggleTrackOn: ["--nepi-color-toggle-track-on", "#00aceb"], // style-check-ignore: mirrors tokens.css
  toggleTrackOnHover: ["--nepi-color-toggle-track-on-hover", "#5ccbf3"], // style-check-ignore: mirrors tokens.css
  toggleThumbBorderOff: ["--nepi-color-toggle-thumb-border-off", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  toggleThumbBorderOn: ["--nepi-color-toggle-thumb-border-on", "#00aceb"], // style-check-ignore: mirrors tokens.css
  toggleBg: ["--nepi-color-toggle-bg", "transparent"], // style-check-ignore: mirrors tokens.css
  toggleTapHighlight: ["--nepi-color-toggle-tap-highlight", "transparent"], // style-check-ignore: mirrors tokens.css
  toggleThumb: ["--nepi-color-toggle-thumb", "#9aa8b6"], // style-check-ignore: mirrors tokens.css
  toggleThumbOn: ["--nepi-color-toggle-thumb-on", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  toggleFocusRing: ["--nepi-color-toggle-focus-ring", "#00aceb"], // style-check-ignore: mirrors tokens.css
  togglePressRing: ["--nepi-color-toggle-press-ring", "rgba(0, 172, 235, 0.3)"] // style-check-ignore: mirrors tokens.css
}

// Styles.vars.colors: the original hue-named keys.
const legacyColorRows = {
  default_dark: ["--nepi-palette-ink-950", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  default_light: ["--nepi-palette-ink-100", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  default_highlight: ["--nepi-palette-brand-blue-tint", "#0e3a52"], // style-check-ignore: mirrors tokens.css
  black: ["--nepi-palette-ink-950", "#0b0f14"], // style-check-ignore: mirrors tokens.css
  white: ["--nepi-palette-ink-100", "#e6edf3"], // style-check-ignore: mirrors tokens.css
  orange: ["--nepi-palette-amber", "#f5b841"], // style-check-ignore: mirrors tokens.css
  grey0: ["--nepi-palette-ink-850", "#1a2330"], // style-check-ignore: mirrors tokens.css
  grey1: ["--nepi-palette-ink-600", "#5b6b7d"], // style-check-ignore: mirrors tokens.css
  grey2: ["--nepi-palette-ink-775", "#222c38"], // style-check-ignore: mirrors tokens.css
  blue: ["--nepi-palette-brand-blue", "#00aceb"], // style-check-ignore: mirrors tokens.css
  green: ["--nepi-palette-green", "#34c77b"], // style-check-ignore: mirrors tokens.css
  red: ["--nepi-palette-red", "#ff6b6b"] // style-check-ignore: mirrors tokens.css
}

//export const pageWidth = px(1080)
const pageWidthRow = ["--nepi-page-width", 1920, "px"]

const spacingRows = {
  xs: ["--nepi-space-xs", 4, "px"],
  small: ["--nepi-space-small", 8, "px"],
  regular: ["--nepi-space-regular", 16, "px"],
  medium: ["--nepi-space-medium", 24, "px"],
  large: ["--nepi-space-large", 38, "px"],
  xl: ["--nepi-space-xl", 56, "px"]
}

const fontSizeRows = {
  small: ["--nepi-font-size-small", 0.8, "rem"],
  label: ["--nepi-font-size-label", 0.9, "rem"],
  regular: ["--nepi-font-size-regular", 1, "rem"],
  medium: ["--nepi-font-size-medium", 1.2, "rem"],
  large: ["--nepi-font-size-large", 1.5, "rem"],
  xl: ["--nepi-font-size-xl", 2, "rem"],
  xxl: ["--nepi-font-size-xxl", 2.4, "rem"]
}

const lineHeightRows = {
  regular: ["--nepi-line-height-regular", 1.5, "em"],
  small: ["--nepi-line-height-small", 1.25, "em"],
  xl: ["--nepi-line-height-xl", 3, "em"]
}

// A var() reference to the row's token. Sizes also carry .raw.
const tokenVar = function(row) {
  if (row.length === 3) {
    const str = new String(`var(${row[0]})`) // eslint-disable-line
    str["raw"] = row[1]
    return str
  }
  return `var(${row[0]})`
}

// The row's literal value, in the same form the old exports had.
const tokenValue = function(row) {
  return row.length === 3 ? unitString(row[2])(row[1]) : row[1]
}

const mapRows = function(rows, build) {
  const out = {}
  for (var k in rows) {
    out[k] = build(rows[k])
  }
  return out
}

const vars = {
  color: mapRows(colorRows, tokenVar),
  colors: mapRows(legacyColorRows, tokenVar),
  pageWidth: tokenVar(pageWidthRow),
  spacing: mapRows(spacingRows, tokenVar),
  fontSize: mapRows(fontSizeRows, tokenVar),
  lineHeights: mapRows(lineHeightRows, tokenVar)
}

const values = {
  color: mapRows(colorRows, tokenValue)
}

export const colors = vars.colors
export const pageWidth = vars.pageWidth
export const spacing = vars.spacing
export const fontSize = vars.fontSize
export const lineHeights = vars.lineHeights

export default {
  Create,
  vars,
  values
}
