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
// The style guide page, at /styleguide. App.js renders it before its ROS
// connection check, and no menu links to it. It shows every token in
// styles/tokens.css and every shared component in every state the
// Direction A spec (tools/reference/direction-a-spec.txt) names, for
// checking the look against the design canvas before and after a styling
// change.
//
// It never uses the MobX store, ROS, the network or device data: its
// controls change nothing but this page's own state. Components that need
// the store (SliderAdjustment, for one) and states that only interaction or
// live data produce (focus, a pending toggle, an open submenu) are drawn as
// static markup with the same classes, each with a comment naming the
// component it mirrors.
//
// Token values are read from the document when the page mounts, never
// written here, so the page shows whatever tokens.css says today.
import React, { Component } from "react"
import Slider from "rc-slider"
import Tooltip from "rc-tooltip"
import Toggle from "react-toggle"

import Page from "./Page"
import Section from "./Section"
import Label from "./Label"
import Input from "./Input"
import Button, { ButtonMenu } from "./Button"
import Select, { Option } from "./Select"
import HorizontalDivider from "./HorizontalDivider"
import BooleanIndicator from "./BooleanIndicator"
import ColoredIndicator from "./ColoredIndicator"
import ListBox from "./ListBox"
import AsyncToggle from "./AsyncToggle"
import Styles from "./Styles"
import { setElementStyleModified, clearElementStyleModified } from "./Utilities"

import "rc-slider/assets/index.css"
import "rc-tooltip/assets/bootstrap.css"
import "./AdjustmentWidgets.css"
import "./Nav.css"
import "./NepiSystemNavPose.css"
import "./NepiSystemDevice.css"
import "./Nepi_IF_Transform.css"
import "./StyleGuide.css"

// The color groups, in tokens.css order. Each group starts at the token
// named here and runs to the next group's first token, so a token added
// inside a group shows up in it. Names only: values come from the document.
const COLOR_GROUPS = [
  ["Page, surfaces and text", "--nepi-color-page-bg"],
  ["Header and navigation", "--nepi-color-nav-text"],
  ["Borders and dividers", "--nepi-color-border"],
  ["Focus", "--nepi-color-focus-ring"],
  ["Controls", "--nepi-color-control-bg"],
  ["Inputs", "--nepi-color-input-text"],
  ["Status and indicators", "--nepi-color-status-ok"],
  ["Pick lists", "--nepi-color-pick-list-header-bg"],
  ["ListBox", "--nepi-color-listbox-bg"],
  ["Scroll boxes", "--nepi-color-scroll-box-bg"],
  ["Sliders", "--nepi-color-slider-disabled-bg"],
  ["rc-slider's own colors", "--nepi-color-slider-tap-highlight"],
  ["rc-tooltip's own colors", "--nepi-color-tooltip-text"],
  ["Base element styles", "--nepi-color-body-text"],
  ["Toggles", "--nepi-color-toggle-track-off"]
]

// The size groups: a title, the token name prefixes it takes, and how its
// samples are drawn. Every other non-color token is listed under Layout.
const SIZE_GROUPS = [
  ["Spacing", ["--nepi-space-"], "bar"],
  ["Font sizes", ["--nepi-font-size-"], "text"],
  ["Font weights and tracking", ["--nepi-font-weight-", "--nepi-tracking-"], "weight"],
  ["Line heights", ["--nepi-line-height-"], "lines"],
  ["Radii", ["--nepi-radius-"], "radius"],
  ["Shadows", ["--nepi-shadow-"], "shadow"],
  ["Control sizes", ["--nepi-size-"], "box"],
  ["Focus and halos", ["--nepi-focus-", "--nepi-halo-"], null]
]

// Every --nepi-* custom property declared on :root, in the order tokens.css
// declares them, with its declared value and its computed value.
const readTokens = function() {
  const tokens = []
  const seen = {}
  const rootStyle = window.getComputedStyle(document.documentElement)
  const sheets = document.styleSheets
  for (var s = 0; s < sheets.length; s++) {
    var rules = null
    try {
      rules = sheets[s].cssRules
    } catch (e) {
      // A stylesheet from another origin cannot be read; tokens.css is ours.
      rules = null
    }
    if (rules === null) {
      continue
    }
    for (var r = 0; r < rules.length; r++) {
      const rule = rules[r]
      if (rule.selectorText !== ":root" || !rule.style) {
        continue
      }
      for (var i = 0; i < rule.style.length; i++) {
        const name = rule.style[i]
        if (name.indexOf("--nepi-") !== 0 || seen[name] === true) {
          continue
        }
        seen[name] = true
        tokens.push({
          name: name,
          declared: rule.style.getPropertyValue(name).trim(),
          value: rootStyle.getPropertyValue(name).trim()
        })
      }
    }
  }
  return tokens
}

// Splits the tokens into the groups above, keeping tokens.css order.
const groupColors = function(tokens) {
  const groups = []
  var current = null
  tokens.forEach(token => {
    const start = COLOR_GROUPS.filter(g => g[1] === token.name)
    if (start.length > 0) {
      current = { title: start[0][0], tokens: [] }
      groups.push(current)
    }
    if (current === null) {
      current = { title: "Colors", tokens: [] }
      groups.push(current)
    }
    current.tokens.push(token)
  })
  return groups
}

const isColor = token => token.name.indexOf("--nepi-color-") === 0
const isPalette = token => token.name.indexOf("--nepi-palette-") === 0
const sizeGroupOf = function(token) {
  const hit = SIZE_GROUPS.filter(g => g[1].some(prefix => token.name.indexOf(prefix) === 0))
  return (hit.length > 0) ? hit[0] : ["Layout", [], null]
}

// The sample drawn beside a size token, by its group's kind.
const sizeSample = function(kind, token) {
  const value = `var(${token.name})`
  if (kind === "bar") {
    return <div className="nepi-style-guide__bar" style={{ width: value }} />
  }
  if (kind === "text") {
    return <div style={{ fontSize: value }}>{"Sample text 0123"}</div>
  }
  if (kind === "weight") {
    return (token.name.indexOf("--nepi-tracking-") === 0)
      ? <div className="nepi-style-guide__caps" style={{ letterSpacing: value }}>{"Section title"}</div>
      : <div style={{ fontWeight: value }}>{"Sample text 0123"}</div>
  }
  if (kind === "lines") {
    return (
      <div className="nepi-style-guide__lines" style={{ lineHeight: value }}>
        {"First line of the sample"}<br />{"Second line of the sample"}
      </div>
    )
  }
  if (kind === "radius") {
    return <div className="nepi-style-guide__box" style={{ borderRadius: value }} />
  }
  if (kind === "shadow") {
    return <div className="nepi-style-guide__box" style={{ boxShadow: value }} />
  }
  if (kind === "box") {
    return <div className="nepi-style-guide__box" style={{ width: value, height: value }} />
  }
  return null
}

// The handle SliderAdjustment draws: dragging it shows the value bubble.
const Handle = Slider.Handle
const sliderHandle = props => {
  const { value, dragging, index, ...restProps } = props
  return (
    <Tooltip
      prefixCls="rc-slider-tooltip"
      overlay={value}
      visible={dragging}
      placement="top"
      key={index}
    >
      <Handle value={value} {...restProps} />
    </Tooltip>
  )
}

const Swatch = ({ token }) => (
  <div className="nepi-style-guide__swatch">
    <div className="nepi-style-guide__chip" style={{ backgroundColor: `var(${token.name})` }} />
    <div className="nepi-style-guide__token-name">{token.name}</div>
    <div className="nepi-style-guide__token-value">{token.value}</div>
    {(token.declared !== token.value) ?
      <div className="nepi-style-guide__token-value">{token.declared}</div>
    : null}
  </div>
)

// One state of a component, captioned.
const State = ({ caption, children }) => (
  <div className="nepi-style-guide__state">
    <div>{children}</div>
    <div className="nepi-style-guide__caption">{caption}</div>
  </div>
)

class StyleGuide extends Component {
  constructor(props) {
    super(props)

    this.state = {
      tokens: [],
      inputValue: "Type, then press Enter",
      selectValue: "Second option",
      sliderValue: 40,
      markSliderValue: 50,
      verticalSliderValue: 30,
      listItem: "Second item"
    }
  }

  componentDidMount() {
    this.setState({ tokens: readTokens() })
  }

  renderColors() {
    const colors = this.state.tokens.filter(isColor)
    const palette = this.state.tokens.filter(isPalette)
    return (
      <React.Fragment>
        <Section title={"Colors: semantic tokens"}>
          <div className="nepi-style-guide__intro">
            {"Each swatch shows the token's computed value, and below it the palette token it points at."}
          </div>
          {groupColors(colors).map(group =>
            <div className="nepi-style-guide__group" key={group.title}>
              <label className="nepi-field-label">{group.title}</label>
              <div className="nepi-style-guide__swatches">
                {group.tokens.map(token => <Swatch token={token} key={token.name} />)}
              </div>
            </div>
          )}
        </Section>

        <Section title={"Colors: palette"}>
          <div className="nepi-style-guide__intro">
            {"Raw values. Only tokens.css uses these; everything else uses a semantic token."}
          </div>
          <div className="nepi-style-guide__swatches">
            {palette.map(token => <Swatch token={token} key={token.name} />)}
          </div>
        </Section>
      </React.Fragment>
    )
  }

  renderSizes() {
    const sizes = this.state.tokens.filter(token => !isColor(token) && !isPalette(token))
    const groups = SIZE_GROUPS.concat([["Layout", [], null]])
    return (
      <Section title={"Sizes"}>
        {groups.map(group =>
          <div className="nepi-style-guide__group" key={group[0]}>
            <label className="nepi-field-label">{group[0]}</label>
            {sizes.filter(token => sizeGroupOf(token)[0] === group[0]).map(token =>
              <div className="nepi-style-guide__size-row" key={token.name}>
                <div className="nepi-style-guide__size-name">
                  <div className="nepi-style-guide__token-name">{token.name}</div>
                  <div className="nepi-style-guide__token-value">{token.value}</div>
                </div>
                {sizeSample(group[2], token)}
              </div>
            )}
          </div>
        )}
      </Section>
    )
  }

  renderType() {
    return (
      <Section title={"Type"}>
        <div className="nepi-style-guide__intro">
          {"Headings are base.css element styles; the RUI's own pages use Section titles and field labels instead."}
        </div>
        <h1>{"Heading 1"}</h1>
        <h2>{"Heading 2"}</h2>
        <h3>{"Heading 3"}</h3>
        <h4>{"Heading 4"}</h4>
        <h5>{"Heading 5"}</h5>
        <h6>{"Heading 6"}</h6>
        <p>{"Body text. A paragraph at the base size and line height, long enough to wrap onto a second line where the column is narrow."}</p>
        <div><small>{"Small text: the small element."}</small></div>
        <div className="nepi-style-guide__caption">{"Caption text: the small font size in the muted text color."}</div>
        <pre>{"Preformatted text, as in the RUI's scroll boxes."}</pre>
        <div className="nepi-style-guide__states">
          <State caption={"A field label (nepi-field-label)"}>
            <label className="nepi-field-label">{"Field label"}</label>
          </State>
          <State caption={"Warning text (nepi-warning-text)"}>
            <div className="nepi-warning-text">{"Warning text"}</div>
          </State>
          <State caption={"A link in text: underlined, hover too"}>
            <a href="#links">{"Link text"}</a>
          </State>
          <State caption={"Help and license links (NepiSystemDevice.css)"}>
            <a className="nepi-system-device__link" href="#links">{"Link text"}</a>
          </State>
        </div>
      </Section>
    )
  }

  renderHeader() {
    return (
      <Section title={"Header and navigation"}>
        <div className="nepi-style-guide__intro">
          {"The header band and its page links, an open submenu, the license banners, and the rule under the band (HorizontalDivider)."}
        </div>
        <div className="nepi-style-guide__group">
          {/* Mirrors Nav's page links: a page, the current page, and an item that opens a submenu. */}
          <div className="nepi-nav">
            <span className="nepi-nav__item">{"Page"}</span>
            <span className="nepi-nav__item nepi-nav__item--active">{"Current page"}</span>
            <span className="nepi-nav__item nepi-nav__item--menu">{"Menu"}</span>
          </div>
          <HorizontalDivider />
        </div>

        <div className="nepi-style-guide__states">
          <State caption={"Submenu, open: an item and the current page"}>
            {/* Mirrors Nav's SubNavMenu while the mouse is over it, drawn in place instead of under its item. */}
            <div className="nepi-nav">
              <ul className="nepi-nav__submenu nepi-style-guide__static-menu">
                <li><span className="nepi-nav__item nepi-nav__item--menu">{"Submenu item"}</span></li>
                <li><span className="nepi-nav__item nepi-nav__item--menu nepi-nav__item--active">{"Current page"}</span></li>
              </ul>
            </div>
          </State>
          <State caption={"License banners"}>
            {/* Mirrors the UNLICENSED and EDUCATION Labels at the end of Nav. */}
            <div className="nepi-nav">
              <Label title={"UNLICENSED - DEMO USE ONLY"} />
              <Label title={"EDUCATION LICENSE"} />
            </div>
          </State>
        </div>
      </Section>
    )
  }

  renderControls() {
    return (
      <Section title={"Controls"}>
        <div className="nepi-style-guide__group">
          <label className="nepi-field-label">{"Button"}</label>
          <div className="nepi-style-guide__states">
            <State caption={"Normal (hover for the hover look)"}>
              <Button>{"Button"}</Button>
            </State>
            <State caption={"Pressed (mouse button held)"}>
              {/* Mirrors Button while the mouse button is held down on it. */}
              <button className="nepi-button nepi-button--pressed">{"Button"}</button>
            </State>
            <State caption={"Keyboard focus"}>
              {/* Mirrors base.css's :focus-visible ring. */}
              <button className="nepi-button nepi-style-guide__focus-ring">{"Button"}</button>
            </State>
            <State caption={"Disabled"}>
              <Button disabled>{"Button"}</Button>
            </State>
            <State caption={"ButtonMenu"}>
              <ButtonMenu>
                <Button>{"First"}</Button>
                <Button>{"Second"}</Button>
              </ButtonMenu>
            </State>
            <State caption={"In a dense row (32px: NavPose frame editor, jog rows, image viewer tools)"}>
              <Button className="nepi-system-navpose__frame-button">{"Dense"}</Button>
            </State>
          </div>
        </div>

        <div className="nepi-style-guide__group">
          <label className="nepi-field-label">{"Input"}</label>
          <div className="nepi-style-guide__states">
            <State caption={"Normal: type to mark it edited, Enter to clear the mark"}>
              <Input
                id={"StyleGuideInput"}
                value={this.state.inputValue}
                onChange={(e) => {
                  const el = document.getElementById("StyleGuideInput")
                  setElementStyleModified(el)
                  this.setState({ inputValue: e.target.value })
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const el = document.getElementById("StyleGuideInput")
                    clearElementStyleModified(el)
                  }
                }}
              />
            </State>
            <State caption={"Focus"}>
              {/* Mirrors Input's :focus-visible look: the border and a halo. */}
              <Input value={"Focused value"} readOnly className="nepi-style-guide__focus-halo" />
            </State>
            <State caption={"Edited, not sent"}>
              {/* Mirrors Input after setElementStyleModified (Utilities.js), which sets these inline. */}
              <Input
                value={"Edited value"}
                readOnly
                style={{ color: Styles.vars.color.inputModified, borderColor: Styles.vars.color.inputModified, fontWeight: "bold" }}
              />
            </State>
            <State caption={"Not yet validated (NepiSystemSetup)"}>
              {/* Mirrors a subnet or gateway box before a valid entry, which NepiSystemSetup.js colors inline. */}
              <Input
                value={"192.168.1"}
                readOnly
                style={{ color: Styles.vars.color.inputUnvalidated, borderColor: Styles.vars.color.inputUnvalidated, fontWeight: "bold" }}
              />
            </State>
            <State caption={"Invalid (Utilities)"}>
              {/* Mirrors a float box holding a value that is not a number, which Utilities.js colors inline. */}
              <Input
                value={"12.x"}
                readOnly
                style={{ color: Styles.vars.color.inputInvalid, borderColor: Styles.vars.color.inputInvalid }}
              />
            </State>
            <State caption={"Disabled (read-only)"}>
              <Input disabled value={"Read-only value"} />
            </State>
            <State caption={"Warning text in a read-only box"}>
              <Input disabled value={"Warning value"} className="nepi-warning-text nepi-warning-text--strong" />
            </State>
          </div>
        </div>

        <div className="nepi-style-guide__group">
          <label className="nepi-field-label">{"Select"}</label>
          <div className="nepi-style-guide__states">
            <State caption={"Select and Option (opens dark)"}>
              <Select value={this.state.selectValue} onChange={(e) => this.setState({ selectValue: e.target.value })}>
                <Option value={"First option"}>{"First option"}</Option>
                <Option value={"Second option"}>{"Second option"}</Option>
                <Option value={"Third option"}>{"Third option"}</Option>
              </Select>
            </State>
            <State caption={"Focus"}>
              {/* Mirrors Select's :focus-visible look: the border and a halo. */}
              <Select className="nepi-style-guide__focus-halo" value={"First option"} onChange={() => {}}>
                <Option value={"First option"}>{"First option"}</Option>
              </Select>
            </State>
            <State caption={"Disabled"}>
              <Select disabled value={"First option"} onChange={() => {}}>
                <Option value={"First option"}>{"First option"}</Option>
              </Select>
            </State>
          </div>
        </div>

        <div className="nepi-style-guide__group">
          <label className="nepi-field-label">{"Toggles"}</label>
          <div className="nepi-style-guide__states">
            <State caption={"On (click: the thumb moves, the look waits, the thumb returns after 3 s)"}>
              <AsyncToggle checked={true} onClick={() => {}} />
            </State>
            <State caption={"Off: an outlined track"}>
              <AsyncToggle checked={false} onClick={() => {}} />
            </State>
            <State caption={"Pending on: requested on, still off (the whole off look)"}>
              {/* Mirrors AsyncToggle while an ON request waits for its confirmation. */}
              <span className="nepi-async-toggle nepi-async-toggle--pending-on">
                <Toggle checked={true} />
              </span>
            </State>
            <State caption={"Pending off: requested off, still on (the whole on look)"}>
              {/* Mirrors AsyncToggle while an OFF request waits for its confirmation. */}
              <span className="nepi-async-toggle nepi-async-toggle--pending-off">
                <Toggle checked={false} />
              </span>
            </State>
            <State caption={"Keyboard focus: a ring on the thumb"}>
              {/* Mirrors react-toggle while it has focus (it adds react-toggle--focus to its root). */}
              <Toggle checked={false} className="react-toggle--focus" />
            </State>
            <State caption={"Disabled, on"}>
              <AsyncToggle checked={true} disabled={true} onClick={() => {}} />
            </State>
            <State caption={"Disabled, off"}>
              <AsyncToggle checked={false} disabled={true} onClick={() => {}} />
            </State>
          </div>
        </div>

        <div className="nepi-style-guide__group">
          <label className="nepi-field-label">{"Sliders"}</label>
          <div className="nepi-style-guide__panel">
            {/* Mirrors SliderAdjustment (AdjustmentWidgets.js), which needs the ROS store: the same row, classes and handle. */}
            <div className="nepi-adjustment">
              <Tooltip placement="bottomRight" overlay={"The label's tooltip"}>
                <label className="nepi-adjustment__label">{"Normal (hover, Tab or drag the handle)"}</label>
              </Tooltip>
              <Slider
                className="nepi-adjustment__control nepi-slider-adjustment__slider"
                value={this.state.sliderValue}
                onChange={(value) => this.setState({ sliderValue: value })}
                min={0}
                max={100}
                step={1}
                handle={sliderHandle}
                handleStyle={{}}
                trackStyle={{}}
                railStyle={{}}
              />
              <Input className="nepi-slider-adjustment__value" disabled={true} value={this.state.sliderValue} />
            </div>
            {/* Mirrors a disabled SliderAdjustment. */}
            <div className="nepi-adjustment">
              <label className="nepi-adjustment__label">{"Disabled"}</label>
              <Slider
                className="nepi-adjustment__control nepi-slider-adjustment__slider nepi-slider-adjustment__slider--disabled"
                disabled={true}
                value={60}
                min={0}
                max={100}
                step={1}
                handle={sliderHandle}
                handleStyle={{ backgroundColor: Styles.vars.color.sliderDisabledHandleBg }}
                trackStyle={{}}
                railStyle={{}}
              />
              <Input className="nepi-slider-adjustment__value" disabled={true} value={60} />
            </div>
            {/* An rc-slider with marks and dots, as some settings sliders draw them. */}
            <div className="nepi-adjustment nepi-style-guide__marks-row">
              <label className="nepi-adjustment__label">{"Marks and dots"}</label>
              <Slider
                className="nepi-adjustment__control nepi-slider-adjustment__slider"
                value={this.state.markSliderValue}
                onChange={(value) => this.setState({ markSliderValue: value })}
                min={0}
                max={100}
                step={25}
                dots={true}
                marks={{ 0: "0", 50: "50", 100: "100" }}
                handle={sliderHandle}
              />
            </div>
          </div>
          <div className="nepi-style-guide__states">
            <State caption={"Vertical (the PTX image viewer's tilt)"}>
              <Slider
                className="nepi-slider-adjustment__slider--vertical"
                vertical={true}
                style={{ height: 120 }}
                value={this.state.verticalSliderValue}
                onChange={(value) => this.setState({ verticalSliderValue: value })}
                min={0}
                max={100}
                step={1}
                handle={sliderHandle}
              />
            </State>
          </div>
        </div>
      </Section>
    )
  }

  renderIndicators() {
    return (
      <Section title={"Indicators"}>
        <div className="nepi-style-guide__intro">
          {"State shows by shape as well as color: on is a filled dot with a halo, off a thin ring, pending a thick ring, error a filled square."}
        </div>
        <div className="nepi-style-guide__states">
          <State caption={"BooleanIndicator on"}>
            <BooleanIndicator value={true} />
          </State>
          <State caption={"BooleanIndicator off"}>
            <BooleanIndicator value={false} />
          </State>
          <State caption={"On (nepi-indicator--on)"}>
            <span className="nepi-indicator nepi-indicator--on" />
          </State>
          <State caption={"Off (nepi-indicator--off)"}>
            <span className="nepi-indicator nepi-indicator--off" />
          </State>
          <State caption={"Pending (nepi-indicator--pending)"}>
            <span className="nepi-indicator nepi-indicator--pending" />
          </State>
          <State caption={"Error (nepi-indicator--error)"}>
            <span className="nepi-indicator nepi-indicator--error" />
          </State>
          <State caption={"ColoredIndicator (color from live data)"}>
            {/* A fixed sample in the shape Utilities.rgbToIindicatorColor returns. */}
            <ColoredIndicator indicator_color={{ backgroundColor: Styles.vars.color.statusOk, color: Styles.vars.color.indicatorText }} />
          </State>
        </div>
        <div className="nepi-style-guide__states">
          <State caption={"NavPose dot: connected"}>
            {/* Mirrors a NavPose component's status dot (NepiSystemNavPose.js). */}
            <div className="nepi-indicator nepi-indicator--on nepi-system-navpose__status-dot" />
          </State>
          <State caption={"NavPose dot: connecting or available"}>
            <div className="nepi-indicator nepi-indicator--pending nepi-system-navpose__status-dot" />
          </State>
          <State caption={"NavPose dot: unavailable"}>
            <div className="nepi-indicator nepi-indicator--off nepi-system-navpose__status-dot" />
          </State>
        </div>
        <div className="nepi-style-guide__caption">
          {"The nav sim app (nepi_apps) draws the same three looks in its own stylesheet: linked on, running without a client pending, disabled off."}
        </div>
      </Section>
    )
  }

  renderLayout() {
    return (
      <Section title={"Layout"}>
        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Label"}</label>
          <Label title={"Label title"}>
            <Input value={"Its control"} readOnly />
          </Label>
          <Label title={"Label title, aligned right"} alignRight={true}>
            <Input value={"Its control"} readOnly />
          </Label>
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Value pair: two columns, the space between them"}</label>
          <Label title={""}>
            <div className="nepi-pair__heading">{"Pan"}</div>
            <div className="nepi-pair__heading">{"Tilt"}</div>
          </Label>
          <Label title={"Two values"}>
            <Input className="nepi-pair__first" value={"12.5"} readOnly />
            <Input className="nepi-pair__second" value={"-4.0"} readOnly />
          </Label>
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Section"}</label>
          <Section title={"Section title"}>
            {"A Section is a card that groups related controls under its title."}
          </Section>
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Dividers"}</label>
          <div className="nepi-style-guide__caption">{"Divider (nepi-divider)"}</div>
          <div className="nepi-divider" />
          <div className="nepi-style-guide__caption">{"Muted divider (nepi-divider--muted): looks the same"}</div>
          <div className="nepi-divider nepi-divider--muted" />
          <div className="nepi-style-guide__caption">{"Blend divider (nepi-divider--blend): keeps its spacing, draws nothing"}</div>
          <div className="nepi-divider nepi-divider--blend" />
          <div className="nepi-style-guide__caption">{"Spacer (nepi-spacer)"}</div>
          <div className="nepi-spacer" />
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Scroll box"}</label>
          <pre className="nepi-scroll-box nepi-scroll-box--medium">
            {"First line\nSecond line\nThird line\nFourth line\nFifth line\nSixth line\nSeventh line\nEighth line\nNinth line\nTenth line"}
          </pre>
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Transform editor actions"}</label>
          {/* Mirrors the expander and Clear Transform in Nepi_IF_Transform.js and NepiSystemNavPose.js. */}
          <div className="nepi-transform__expander">{"Transform ▼"}</div>
          <div className="nepi-transform__clear">{"Clear Transform"}</div>
        </div>
      </Section>
    )
  }

  renderLists() {
    return (
      <Section title={"Lists and tooltips"}>
        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Pick list"}</label>
          {/* Mirrors the expanding selectors (NepiSystemApps.js and the other pick lists): the header, then the
              list body, with each item's nested <body> holding an Option, in each item state. */}
          <div className="nepi-pick-list__header">
            <Select className="nepi-pick-list__arrow" />
          </div>
          <div>
            <div className="nepi-pick-list__item">
              <body className="nepi-pick-list__text"><Option value={"Normal"}>{"Normal item (hover for the hover look)"}</Option></body>
            </div>
            <div className="nepi-pick-list__item nepi-pick-list__item--active">
              <body className="nepi-pick-list__text"><Option value={"On"}>{"On: active, included or current"}</Option></body>
            </div>
            <div className="nepi-pick-list__item nepi-pick-list__item--selected">
              <body className="nepi-pick-list__text"><Option value={"Selected"}>{"Selected: its settings are shown"}</Option></body>
            </div>
            <div className="nepi-pick-list__item nepi-pick-list__item--active nepi-pick-list__item--selected">
              <body className="nepi-pick-list__text"><Option value={"Both"}>{"On and selected"}</Option></body>
            </div>
            <div className="nepi-pick-list__item">
              <body className="nepi-pick-list__text nepi-pick-list__text--pending">{"Connecting"}</body>
            </div>
          </div>
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"Read-only pick list"}</label>
          {/* Mirrors the read-only comms order list (NepiSystemConnect.js). */}
          <div className="nepi-pick-list__header nepi-pick-list__header--readonly">
            <Select className="nepi-pick-list__arrow nepi-pick-list__arrow--readonly" />
          </div>
          <div>
            <div className="nepi-pick-list__item nepi-pick-list__item--readonly">
              <body className="nepi-pick-list__text">{"First read-only item"}</body>
            </div>
            <div className="nepi-pick-list__item nepi-pick-list__item--readonly">
              <body className="nepi-pick-list__text">{"Second read-only item"}</body>
            </div>
          </div>
        </div>

        <div className="nepi-style-guide__group nepi-style-guide__panel">
          <label className="nepi-field-label">{"ListBox: normal and selected rows"}</label>
          <ListBox
            items={["First item", "Second item", "Third item"]}
            selectedItem={this.state.listItem}
            onSelect={(item) => this.setState({ listItem: item })}
          />
        </div>

        <div className="nepi-style-guide__group">
          <label className="nepi-field-label">{"Tooltip"}</label>
          <div className="nepi-style-guide__states">
            <State caption={"Hover for the tooltip"}>
              <Tooltip placement="top" overlay={"Tooltip text"}>
                <span>{"Hover here"}</span>
              </Tooltip>
            </State>
          </div>
        </div>
      </Section>
    )
  }

  render() {
    return (
      <Page>
        <Section title={"Style guide"}>
          <div className="nepi-style-guide__intro">
            {"Every token and shared component in the RUI, in the Direction A look. Nothing on this page reads or sends device data; its controls only change this page."}
          </div>
        </Section>
        {this.renderColors()}
        {this.renderSizes()}
        {this.renderType()}
        {this.renderHeader()}
        {this.renderControls()}
        {this.renderIndicators()}
        {this.renderLayout()}
        {this.renderLists()}
      </Page>
    )
  }
}

export default StyleGuide
