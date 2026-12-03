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
import { observer, inject } from "mobx-react"

import Section from "./Section"
//import EnableAdjustment from "./EnableAdjustment"
import Toggle from "react-toggle"
import Label from "./Label"
import Button, { ButtonMenu } from "./Button"
import { Column, Columns } from "./Columns"
import Styles from "./Styles"
import Input from "./Input"


@inject("ros")
@observer

// NEPI Device Info Interface
class NepiIFDeviceInfo extends Component {
  constructor(props) {
    super(props)

    // these states track the values through Status messages
    this.state = {
      show_advanced_options: false,
      device_name: "",
      serial_num: "",
      hw_version: "",
      sw_version: "",
      identifier: "",

      listener: null,

      disabled: false,
    }

    this.updateListener = this.updateListener.bind(this)
    this.statusListener = this.statusListener.bind(this)

    this.getShowAdvSet = this.getShowAdvSet.bind(this)
    this.getDeviceName = this.getDeviceName.bind(this)
    this.getSerialNum = this.getSerialNum.bind(this)

    this.onUpdateInputDeviceNameValue = this.onUpdateInputDeviceNameValue.bind(this)
    this.onKeySaveInputDeviceNameValue = this.onKeySaveInputDeviceNameValue.bind(this)

  }

  // Callback for handling ROS Status messages
  statusListener(message) {
    this.setState({
      device_name: message.device_name,
      serial_num: message.serial_num,
      hw_version: message.hw_version,
      sw_version: message.sw_version,
      identifier: message.identifier

    })
  }

  // Function for configuring and subscribing to Status
  updateListener() {
    const {setupStatusListener} = this.props.ros
    const { deviceNamespace, status_topic, status_msg_type } = this.props
    if (this.state.listener) {
      this.state.listener.unsubscribe()
    }
    var listener = setupStatusListener(
      deviceNamespace + status_topic,
      status_msg_type,
      this.statusListener
    )
    this.setState({ listener: listener, disabled: false })

  }

  // Subscribe on mount when the namespace is already set. componentDidUpdate
  // below only reacts to the namespace CHANGING after mount, so a page that
  // mounts this component with its namespace in place (e.g. NepiDeviceRBX.js,
  // which renders it only once a device is selected) would otherwise never
  // subscribe, and the device name would stay blank.
  componentDidMount() {
    if (this.props.deviceNamespace != null) {
      this.updateListener()
    }
  }

  // Lifecycle method called when compnent updates.
  // Used to track changes in the topic
  componentDidUpdate(prevProps, prevState, snapshot) {
    const { deviceNamespace } = this.props
    if (prevProps.deviceNamespace !== deviceNamespace && deviceNamespace != null) {
      this.updateListener()
    } else if (deviceNamespace == null){
      this.setState({ disabled: true })
    }
  }


  // Lifecycle method called just before the component umounts.
  componentWillUnmount() {
    if (this.state.listener) {
      this.state.listener.unsubscribe()
    }
  }

  getShowAdvSet() {
    const show = this.state.show_advanced_options
    return show
  }


  getDeviceName() {
    const device_name = this.state.device_name
    return device_name
  }

  getSerialNum() {
    const serial_num = this.state.serial_num
    return serial_num
  }

  onUpdateInputDeviceNameValue(event) {
    this.setState({ device_name: event.target.value })
    document.getElementById("input_device_name").style.color = Styles.vars.color.inputModified
    document.getElementById("input_device_name").style.borderColor = Styles.vars.color.inputModified
    this.render()
  }

  onKeySaveInputDeviceNameValue(event) {
    const {sendStringMsg}  = this.props.ros
    const device_name_update_topic = this.props.deviceNamespace + this.props.name_update_topic
    const BAD_NAME_CHAR_LIST = [" ","/","'","-","$","#"]
    if(event.key === 'Enter'){
      const value = event.target.value
      var good_name = true
      for(let ind = 0; ind < BAD_NAME_CHAR_LIST.length; ind++) {
        if (value.indexOf(BAD_NAME_CHAR_LIST[ind]) !== -1){
          good_name = false
        }
      }
      if (good_name === true){
        sendStringMsg(device_name_update_topic,value)
      }
      document.getElementById("input_device_name").style.color = Styles.vars.color.inputText
      document.getElementById("input_device_name").style.borderColor = ""
    }
  }


  render() {
    const {sendTriggerMsg}  = this.props.ros
    const device_name_reset_topic = this.props.deviceNamespace + this.props.name_reset_topic
    const device_picked = this.state.device_name !== ""

    return (
      <Section title={"Device Name"}>
        <Columns>

          <Column>
            <div align={"left"} textAlign={"center"}>
              <Label title={"Device_Name"}>
                <Input disabled value={this.getDeviceName()} />
              </Label>
            </div>
          </Column>
          <Column>
          </Column>
          <Column>

          <div hidden={(device_picked === false)}>
            <div align={"left"} textAlign={"center"}>
              <Label title={"Show Advanced Options"}>
                <Toggle
                  checked={this.getShowAdvSet() === true}
                  onClick={() => {this.setState({show_advanced_options:this.getShowAdvSet() === false})}}
                />
              </Label>
            </div>
            </div>


            <div align={"left"} textAlign={"left"}  hidden={!this.state.show_advanced_options}>


            <Label title={"Update Device Name"}>
            <Input id="input_device_name" 
                value={this.state.device_name} 
                onChange={this.onUpdateInputDeviceNameValue} 
                onKeyDown= {this.onKeySaveInputDeviceNameValue} />
            </Label>
              <ButtonMenu>
                <Button onClick={() => sendTriggerMsg(device_name_reset_topic)}>{"Reset Device Name"}</Button>
              </ButtonMenu>
            </div>

          </Column>

        </Columns>
      </Section>
    )
  }

}
export default NepiIFDeviceInfo
