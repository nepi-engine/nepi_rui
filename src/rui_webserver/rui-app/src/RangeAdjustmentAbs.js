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
import React, { Component } from "react"
import { inject } from "mobx-react"
import Slider from "rc-slider"
import Tooltip from "rc-tooltip"

import Styles from "./Styles"
import Input from "./Input"

// This "handle" is for adding a tooltip to the slider
// Range is a double ended slider
import "rc-slider/assets/index.css"
import "rc-tooltip/assets/bootstrap.css"
// A copy of RangeAdjustment, so it shares that component's stylesheet.
import "./RangeAdjustment.css"
const handle = props => {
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
const createSliderWithTooltip = Slider.createSliderWithTooltip
const Range = createSliderWithTooltip(Slider.Range)
const Handle = Slider.Handle

@inject("ros")
class RangeAdjustmentAbs extends Component {
  constructor(props) {
    super(props)

    var { title, min, max, min_limit, max_limit} = this.props
    if (min > max) {
      // initalized invalid
      min = max-1
    }

    //const limit_range = max_limit - min_limit
    const min_str = parseFloat(min.toString()).toFixed(1) + (this.props.unit? this.props.unit : "")
    const max_str = parseFloat(max.toString()).toFixed(1) + (this.props.unit? this.props.unit : "")

    this.state = {
      title: title,
      // min and max values used by slider
      min: min,
      min_limit: min_limit,
      max: max,
      max_limit: max_limit,
      // input min and max for input UI element (report range in meters)
      input_min: min_str,
      input_max: max_str
    }

    this.onSliderChange = this.onSliderChange.bind(this)
    this.onSliderAfterChange = this.onSliderAfterChange.bind(this)
    this.update = this.update.bind(this)
    this.updateTextBoxVals = this.updateTextBoxVals.bind(this)
    this.sendUpdate = this.sendUpdate.bind(this)
  }

  // Function for updating state when values change
  update(min, max) {
    //if (min >= this.state.min_limit && min <= this.state.max_limit && max > max) {

      this.setState({
        min: min,
        max: max,
      })
      this.updateTextBoxVals(min, max) // sets input_min and input_max
    //}
  }

  updateTextBoxVals(min, max) {
    const min_str = parseFloat(min.toString()).toFixed(1) + (this.props.unit? this.props.unit : "")
    const max_str = parseFloat(max.toString()).toFixed(1) + (this.props.unit? this.props.unit : "")

    this.setState({
      input_min: min_str,
      input_max: max_str
    })
  }

  // Lifecycle function called right after component updates.
  // The params of this component can be changed so we need to
  // react when that happens.
  componentDidUpdate(prevProps, prevState, snapshot) {
    // create local constants out of new(current) props values
    const { min, max, disabled } = this.props

    // this tests to see of a Status3DX message updated our values
    if (
      prevProps.min !== min ||
      prevProps.max !== max ||
      (!disabled && prevProps.disabled)
    ) {
      this.setState({
        min: min,
        max: max,

      })
      this.updateTextBoxVals(min, max)
    }

    // this zeros out values if we go from enabled to disabled
    // this prop is used when we are not tracking a 3DX Sensor
    // disabled grays out all the inputs and makes them uneditable
    if (disabled && prevProps.disabled !== disabled) {
      this.setState({
        min: 0,
        max: 0,
        min_limit: 0,
        max_limit: 0,
        input_min: 0,
        input_max: 0
      })
    }
  }

  // Handler for slider changing the values
  onSliderChange(values) {
    this.update(values[0], values[1])
    this.sendUpdate(values[0], values[1], true)
  }

  // Handler for when slider is released (mouse up)
  onSliderAfterChange(values) {
    this.sendUpdate(values[0], values[1])
  }

  // Function for publishing values through rosbridge
  sendUpdate(min, max, throttle = false) {
    this.props.ros.publishRangeWindow(this.props.topic, min, max, throttle)
  }

  render() {
    return (
      <div className="nepi-adjustment">
        <Tooltip placement="bottomRight" overlay={this.props.tooltip}>
          <label className="nepi-adjustment__label">{this.state.title}</label>
        </Tooltip>
        <Range
          className={this.props.disabled? "nepi-adjustment__control nepi-range-adjustment__range nepi-range-adjustment__range--disabled" : "nepi-adjustment__control nepi-range-adjustment__range"}
          value={[this.state.min, this.state.max]}
          onChange={this.onSliderChange}
          onAfterChange={this.onSliderAfterChange}
          disabled={this.props.disabled}
          handleStyle={this.props.disabled? {backgroundColor: Styles.vars.color.sliderDisabledHandleBg} : {}}
          count={1}
          min={this.state.min_limit}
          max={this.state.max_limit}
          step={1}
          pushable={0.1}
          handle={handle}
        />
        <Tooltip placement="top" overlay="min">
          <Input
            className="nepi-range-adjustment__min"
            value={this.state.input_min}
            disabled={true}
          />
        </Tooltip>
        <Tooltip placement="top" overlay="max">
          <Input
            className="nepi-range-adjustment__max"
            value={this.state.input_max}
            disabled={true}
          />
        </Tooltip>
      </div>
    )
  }
}

export default RangeAdjustmentAbs
