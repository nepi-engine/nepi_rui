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
import {Link} from "react-router-dom"
import AsyncToggle from "./AsyncToggle"
import Input from "./Input"
import Section from "./Section"
import { Columns, Column } from "./Columns"
import Label from "./Label"
import Button, { ButtonMenu } from "./Button"
import Select, { Option } from "./Select"
import Styles from "./Styles"
import BooleanIndicator from "./BooleanIndicator"
import "./NepiSystemDevice.css"

import NepiIFAdmin from "./Nepi_IF_Admin"

function round(value, decimals = 0) {
  return value && Number(Math.round(value + "e" + decimals) + "e-" + decimals)
}

function styleTextEdited(text_box_element) {
  text_box_element.style.color = Styles.vars.color.inputModified
  text_box_element.style.borderColor = Styles.vars.color.inputModified
  text_box_element.style.fontWeight = "bold"
}

function styleTextUnedited(text_box_element) {
  text_box_element.style.color = Styles.vars.color.inputText
  text_box_element.style.borderColor = ""
  text_box_element.style.fontWeight = "normal"
}



const IS_LOCAL = window.location.hostname === "localhost"

// function roundWithSuffix(value, decimals, suffix) {
  // return value && (value.toFixed(decimals) + " " + suffix)
// }

@inject("ros")
@observer
class NepiSystemDevice extends Component {
  constructor(props) {
    super(props)

    this.state = {
      netMgrName: "network_mgr",
      netMgrNamespace: null,

      timeMgrName: "time_mgr",
      timeMgrNamespace: null,

      autoRate: this.props.ros.triggerAutoRateHz,
      autoRateUserEditing: false,
      ipAddrVal: "0.0.0.0/24",
      configSubsys: "All",

      selectedWifiNetwork: "",
      wifiClientSSID: "",
      wifiClientPassphrase: "",
      wifiAPSSIDEdited: false,
      wifiAPSSID: "",
      wifiAPPassphrase: "",
      tx_bandwidth_limit: (this.props.ros.bandwidth_usage_query_response !== null)? this.props.ros.bandwidth_usage_query_response.tx_limit_mbps : -1,
      tx_bandwidth_user_editing: false,
      

      netStatus: null,
      last_netStatus: null,
      wifi_client_connected: true,
      netListener: null,


      timeStatus: null,
      last_timeStatus: null,
      timeConnected: true,
      timeListener: null,
      timezones_list_viewable: false,

      updatedDeviceId: "",


    }

    this.getBaseNamespace = this.getBaseNamespace.bind(this)
    this.getNetMgrNamespace = this.getNetMgrNamespace.bind(this)
    this.getTimeMgrNamespace = this.getTimeMgrNamespace.bind(this)

    // this.onDeviceIdChange = this.onDeviceIdChange.bind(this)
    // this.onDeviceIdKey = this.onDeviceIdKey.bind(this)
    this.renderDeviceConfiguration = this.renderDeviceConfiguration.bind(this)


    this.onUpdateAutoRateText = this.onUpdateAutoRateText.bind(this)
    this.onKeyAutoRateText = this.onKeyAutoRateText.bind(this)
    this.onUpdateTXRateLimitText = this.onUpdateTXRateLimitText.bind(this)
    this.onKeyTXRateLimitText = this.onKeyTXRateLimitText.bind(this)

    this.onIPAddrValChange = this.onIPAddrValChange.bind(this)
    this.onAddButtonPressed = this.onAddButtonPressed.bind(this)
    this.onRemoveButtonPressed = this.onRemoveButtonPressed.bind(this)


    this.onConnectClientWifiButton = this.onConnectClientWifiButton.bind(this)
    this.createWifiNetworkOptions = this.createWifiNetworkOptions.bind(this)
    this.onWifiNetworkSelected = this.onWifiNetworkSelected.bind(this)
    this.onUpdateClientPassphraseText = this.onUpdateClientPassphraseText.bind(this)
    this.onKeyClientWifiPassphrase = this.onKeyClientWifiPassphrase.bind(this)
    this.onUpdateAPSSIDText = this.onUpdateAPSSIDText.bind(this)
    this.onUpdateAPPassphraseText = this.onUpdateAPPassphraseText.bind(this)
    this.onKeyAPWifi = this.onKeyAPWifi.bind(this)


    this.renderLicense = this.renderLicense.bind(this)
    this.renderLicenseRequestInfo = this.renderLicenseRequestInfo.bind(this)
    this.renderLicenseInfo = this.renderLicenseInfo.bind(this)
    this.renderNetworkMgr = this.renderNetworkMgr.bind(this)



    this.updateMgrNetStatusListener = this.updateMgrNetStatusListener.bind(this)
    this.netStatusListener = this.netStatusListener.bind(this)

    this.updateMgrTimeStatusListener = this.updateMgrTimeStatusListener.bind(this)
    this.timeStatusListener = this.timeStatusListener.bind(this)   
    this.toggleTimezonesListViewable = this.toggleTimezonesListViewable.bind(this)
  }


  getBaseNamespace(){
    const { namespacePrefix, deviceId} = this.props.ros
    var baseNamespace = null
    if (namespacePrefix !== null && deviceId !== null){
      baseNamespace = "/" + namespacePrefix + "/" + deviceId
    }
    return baseNamespace
  }

  getNetMgrNamespace(){
    const { namespacePrefix, deviceId} = this.props.ros
    var netMgrNamespace = null
    if (namespacePrefix !== null && deviceId !== null){
      netMgrNamespace = "/" + namespacePrefix + "/" + deviceId + "/" + this.state.netMgrName
    }
    return netMgrNamespace
  }



  // Callback for handling ROS Status messages
  netStatusListener(message) {
    this.setState({
      netStatus: message,
      wifi_client_connected: true
    })    
  }

  // Function for configuring and subscribing to Status
  updateMgrNetStatusListener() {
    const statusNamespace = this.getNetMgrNamespace() + '/status'
    if (this.state.netListener) {
      this.state.netListener.unsubscribe()
    }
    var netListener = this.props.ros.setupStatusListener(
          statusNamespace,
          "nepi_interfaces/MgrNetworkStatus",
          this.netStatusListener
        )
    this.setState({ netListener: netListener,
      needs_update: this.state.timeMgrNamespace != null})
  }

   async checkConnection() {
    const { namespacePrefix, deviceId} = this.props.ros
    if (namespacePrefix != null && deviceId != null) {
      this.setState({needs_update: true})
    }
    else {
      setTimeout(async () => {
        await this.checkConnection()
      }, 1000)
    }
  }


  getTimeMgrNamespace(){
    const { namespacePrefix, deviceId} = this.props.ros
    var timeMgrNamespace = null
    if (namespacePrefix !== null && deviceId !== null){
      timeMgrNamespace = "/" + namespacePrefix + "/" + deviceId + "/" + this.state.timeMgrName
    }
    return timeMgrNamespace
  }

 // Callback for handling ROS Status messages
 timeStatusListener(message) {
  this.setState({
    timeStatus: message,
    timeConnected: true
  })    
}

// Function for configuring and subscribing to Status
updateMgrTimeStatusListener() {
  const statusNamespace = this.getTimeMgrNamespace() + '/status'
  if (this.state.timeListener) {
    this.state.timeListener.unsubscribe()
  }
  var timeListener = this.props.ros.setupStatusListener(
        statusNamespace,
        "nepi_interfaces/MgrTimeStatus",
        this.timeStatusListener
      )
  this.setState({ timeListener: timeListener,
    needs_update: this.state.timeMgrNamespace != null})
}


  componentDidMount(){
    this.checkConnection()
  }

  // Lifecycle method called when compnent updates.
  // Used to track changes in the topic
  componentDidUpdate(prevProps, prevState, snapshot) {
    const nnamespace = this.getNetMgrNamespace()
    const nnamespace_updated = (prevState.netMgrNamespace !== nnamespace && nnamespace !== null)
    if (nnamespace_updated) {
      if (nnamespace.indexOf('null') === -1){
        this.setState({
          netMgrNamespace: nnamespace
        })
        this.updateMgrNetStatusListener()
      } 
    }
    const tnamespace = this.getTimeMgrNamespace()
    const tnamespace_updated = (prevState.timeMgrNamespace !== tnamespace && tnamespace !== null)
    if (tnamespace_updated) {
      if (tnamespace.indexOf('null') === -1){
        this.setState({
          timeMgrNamespace: tnamespace
        })
        this.updateMgrTimeStatusListener()
      } 
    }
    
  }

  // Lifecycle method called just before the component umounts.
  // Used to unsubscribe to Status message
  componentWillUnmount() {
    if (this.state.netListener) {
      this.state.netListener.unsubscribe()
      this.state.timeListener.unsubscribe()
    }
  }




  // async onDeviceIdChange(e) {
  //   this.setState({ updatedDeviceId: e.target.value })
  //   var device_id_textbox = document.getElementById(e.target.id)
  //   styleTextEdited(device_id_textbox)
  // }

  // async onDeviceIdKey(e) {
  //   const {setDeviceID} = this.props.ros
  //   if(e.key === 'Enter'){
  //     setDeviceID({newDeviceID: this.state.updatedDeviceId})
  //     var device_id_textbox = document.getElementById(e.target.id)
  //     styleTextUnedited(device_id_textbox)
  //   }
  // }



  renderDeviceConfiguration() {
    const { systemMgrStatus} = this.props.ros
    const {deviceId} = this.props.ros
    const { userRestricted} = this.props.ros
    const device_view_restricted = userRestricted.indexOf('MANAGER-DEVICE-VIEW') !== -1
    const device_controls_restricted = userRestricted.indexOf('MANAGER-DEVICE-VIEW') !== -1


    if (device_view_restricted === true ){

      return (
        <Columns>
          <Column>
  
          </Column>
        </Columns>
      )
    }
    else {

        return (

          <Section title={"System Settings"}>


                  <Columns>
                  <Column>

                        <Label title={"Device ID"}>
                        <Input
                          id={"device_id_update_text"}
                          value={deviceId }
                          disabled={true}
                        />
                      </Label>

                      <Label title={"Device Type"}>
                        <Input
                          id={"device_type"}
                          value={systemMgrStatus.hw_type}
                          disabled={true}
                        />
                      </Label>

                      <Label title={"Device Model"}>
                        <Input
                          id={"device_model"}
                          value={systemMgrStatus.hw_model}
                          disabled={true}
                        />
                      </Label>




                      </Column>
                      <Column>
    
                      <Label title={"Manages Network"}>
                        <BooleanIndicator value={systemMgrStatus.manages_network} />
                      </Label>

                      <Label title={"Manages Time"}>
                        <BooleanIndicator value={systemMgrStatus.manages_time} />
                      </Label>

                      <Label title={"Has Cuda"}>
                        <BooleanIndicator value={systemMgrStatus.has_cuda} />
                      </Label>
                      <Label title={"Has Hailo"}>
                        <BooleanIndicator value={systemMgrStatus.has_hailo} />
                      </Label>

                    </Column>
                      </Columns>


              { (device_controls_restricted === false) ?
                <NepiIFAdmin
                  title={"Advanced Settings"}
                  show_advanced_option={false}
                  show_admin_enable={true}
                  show_admin_config={true}
                  show_admin_modes={true}
                  make_section={false}
            />
            : null}   
                
          </Section>
        )
    }
  }





  renderLicense() {
    const {license_info} = this.props.ros
    const license_info_valid = license_info && ("licensed_components" in license_info) && ("nepi_base" in license_info["licensed_components"]) &&
      "commercial_license_type" in license_info["licensed_components"]["nepi_base"]

    const license_issue_date = license_info_valid && "issued_date" in license_info["licensed_components"]["nepi_base"]?
    license_info["licensed_components"]["nepi_base"]["issued_date"] : ""
 




      return (
        <div>
          <Label title={"Issue Date"}>
            <Input value={license_issue_date} disabled={true}/>
          </Label>
          {/*
          <Label title={"Issue Version"}>
            <Input value={license_issue_version} disabled={true}/>
          </Label>
          {license_expiration_date?
            <Label title={"Expiration Date"}>
              <Input value={license_expiration_date} disabled={true}/>
            </Label>
            : null
          }
          {license_expiration_version?
            <Label title={"Expiration Version"}>
              <Input value={license_expiration_version} disabled={true}/>
            </Label>
            : null
          }
        */}
        </div>
      )
    
  }

  renderLicenseRequestInfo() {
    const {onGenerateLicenseRequest} = this.props.ros


    return (
                <Columns>
                  <Column>
          
                  <pre className="nepi-scroll-box nepi-scroll-box--line">
                      {"No License Found. Valid for Demo use only"}
                    </pre>


                    <ButtonMenu>
                      <Button onClick={onGenerateLicenseRequest}>{"License Request"}</Button>
                    </ButtonMenu>


                      <div className="nepi-system-device__link-row">
                        <Link to={{ pathname: "license_request_instructions.html" }} target="_blank" className="nepi-system-device__link">
                          Open license request instructions
                        </Link>
                      </div>

                  </Column>
                </Columns>
    )
  }

  renderLicenseInfo() {
    const {license_key, hardware_key, license_type, license_valid, license_status} = this.props.ros

    const license_hw_key = license_key !== undefined ? license_key : hardware_key


    const license_info_valid = license_valid
  

    const { userRestricted} = this.props.ros
    const license_view_restricted = userRestricted.indexOf('MANAGER-LICENSE-VIEW') !== -1


    if (license_view_restricted === true ){

      return (
        <Columns>
          <Column>
  
          </Column>
        </Columns>
      )
    }
    else {

      return (
        <Section title={"NEPI License"}>
          <Label title={"H/W Key"}>
            <Input value={license_hw_key} disabled={true}/>
          </Label>

          <Label title={"Type"}>
            <Input value={license_type} disabled={true}/>
          </Label>

          {license_info_valid?
            <Label title={"Status"} >
              <Input value={license_status} disabled={true}/>
            </Label>
            : null
          }

          {license_info_valid && (license_type !== "Unlicensed")?
            this.renderLicense() :
                <Columns>
                  <Column>
          
                  <pre className="nepi-scroll-box nepi-scroll-box--line">
                      {"No License Found. Valid for Demo use only"}
                    </pre>


                  </Column>
                </Columns>
          }

        </Section>
      )
    }
  }



  getTimezoneOptions() {
    const {
      available_timezones
    } = this.props.ros
    var items = []

    if (available_timezones != null){
          for (var i = 0; i < available_timezones.length; i++) {
              if (available_timezones[i] !== 'None'){
                items.push(<Option value={available_timezones[i]}>{available_timezones[i]}</Option>)
              }
          }
    }
    return items
    }
  
  
    toggleTimezonesListViewable() {
      const viewable = (this.state.timezones_list_viewable === false)
      this.setState({timezones_list_viewable: viewable})
    }
  
  
    onToggleTimezoneSelection(event){
      const {
        setTimezone,
        //Unused available_timezones,
        timeStatusTimezoneDesc
      } = this.props.ros
      const timezoneSelection = event.target.value
      if (timezoneSelection !== timeStatusTimezoneDesc){
        setTimezone(timezoneSelection)
      }
    }



  renderTimeMgr() {
    const {
      sendBoolMsg,
      systemManagesTime,
      managers_running_list,
      userRestricted,
      ntp_sources,
      clockNTP,
      syncTime2Device,
      timeStatusTime,
      timeStatusTimeStr,
      timeStatusDateStr,
      timeStatusTimezoneDesc
    } = this.props.ros  

    const timezoneOptions = this.getTimezoneOptions()
    const baseNamespace = this.getBaseNamespace()
    //Unused const namespace = this.state.timeMgrNamespace

    var time_str = ""
    var date_str = ""
    var timezone = ""




    var clock_synced = false
    var auto_sync_clocks = false
    var auto_sync_timezones = false

    const timeStatus = this.state.timeStatus
    const timezones_list_viewable  = this.state.timezones_list_viewable

    const manager_running = managers_running_list.indexOf('MANAGER-TIME') !== -1
    const time_view_restricted = userRestricted.indexOf('MANAGER-TIME-VIEW') !== -1
    const time_controls_restricted = userRestricted.indexOf('MANAGER-TIME-CONTROL') !== -1

    if (timeStatusTime && timeStatus){

      clock_synced = timeStatus.clock_synced
      auto_sync_clocks = timeStatus.auto_sync_clocks
      auto_sync_timezones = timeStatus.auto_sync_timezones

      time_str = timeStatusTimeStr
      date_str = timeStatusDateStr
      timezone = timeStatusTimezoneDesc
    }

    if (manager_running === false || time_view_restricted === true){
      return (
  
        <Columns>
          <Column>
  
  
          </Column>
        </Columns>
      )
    }

    else{
    
        return (
          <Section title={"Time"}>
            <Label title={"Clock Synced"}>
              <BooleanIndicator value={clock_synced} />
            </Label>
            <Label title={"NTP Connected"}>
              <BooleanIndicator value={clockNTP} />
            </Label>
            <Label title={"Time"}>
              <Input disabled value={time_str} />
            </Label>
            <Label title={"Date"}>
              <Input disabled value={date_str} />
            </Label>
            <Label title={"Timezone"}>
              <Input disabled value={timezone} />
            </Label>


            {(IS_LOCAL === false && systemManagesTime === true && time_controls_restricted === false) &&

              <Columns>
              <Column>
                    <div className="nepi-divider"/>

                    <Label title={"Clock Sync Config"}>
                    </Label>

                      <Columns>
                      <Column>


                      <Label title={"Auto Sync Clocks"}>
                          <AsyncToggle checked={auto_sync_clocks} onClick={() => sendBoolMsg.bind(this)(baseNamespace + "/auto_sync_clocks",!auto_sync_clocks)} />
                        </Label>


                      <div hidden={auto_sync_clocks === true}>

                        <ButtonMenu>
                          <Button onClick={syncTime2Device}>{"Sync Clocks"}</Button>
                        </ButtonMenu>

                      </div>


                      </Column >
                      <Column>




                        <Label title={"Auto Sync Timezone"}>
                          <AsyncToggle checked={auto_sync_timezones} onClick={() => sendBoolMsg.bind(this)(baseNamespace + "/auto_sync_timezones",!auto_sync_timezones)} />
                        </Label>

                        <div hidden={auto_sync_timezones === false}>

                        <pre className="nepi-scroll-box" style={{ height: "31px" }}>
                          {""}
                        </pre>

                        </div>


                          <div hidden={auto_sync_timezones === true}>



                                <label align={"left"} textAlign={"left"}>
                                    {"Select Timezone"}
                                  </label>
                            


                                    <div onClick={this.toggleTimezonesListViewable} className="nepi-pick-list__header">
                                              <Select className="nepi-pick-list__arrow"/>
                                            </div>
                                            <div hidden={timezones_list_viewable === false}>
                                            {timezoneOptions.map( (Timezone) =>
                                            <div onClick={this.onToggleTimezoneSelection}
                                              className={(Timezone === timezone)? "nepi-pick-list__item nepi-pick-list__item--active" : "nepi-pick-list__item"}>
                                                <body timezone_name ={Timezone} className="nepi-pick-list__text">{Timezone}</body>
                                            </div>
                                            )}
                                      </div>

                                  
                            </div>

                      </Column>
                      </Columns>

                  </Column>
                  </Columns>

            }

              {(systemManagesTime === true && time_controls_restricted === false) &&

                <Columns>
                <Column>

                    <div className="nepi-divider"/>

                    <Label title={"NTP Config"}>
                    </Label>


                    <Label title={"NTP Addresses:"}>
                              <pre className="nepi-scroll-box nepi-scroll-box--line">
                                {'  ' + ntp_sources }
                              </pre>
                    </Label>

                </Column>
                  </Columns>

              }



            </Section>
          )
        }
  }




  createWifiNetworkOptions(wifiNetworks) {
    var network_options = []
    network_options.push(<Option>{"None"}</Option>)
    for (var i = 0; i < wifiNetworks.length; i++) {
      network_options.push(<Option>{wifiNetworks[i]}</Option>)
    }

    return network_options
  }


  onUpdateAutoRateText(e) {
    this.setState({autoRate: e.target.value});
    this.setState({autoRateUserEditing: true});
    styleTextEdited(document.getElementById(e.target.id))
  }

  onKeyAutoRateText(e) {
    const {onChangeTriggerRate, } = this.props.ros
    if(e.key === 'Enter'){
      this.setState({autoRateUserEditing: false});
      onChangeTriggerRate(this.state.autoRate)
      styleTextUnedited(document.getElementById(e.target.id))
    }
  }

  onUpdateTXRateLimitText(e) {
    this.setState({tx_bandwidth_limit: e.target.value});
    this.setState({tx_bandwidth_user_editing: true});
    var rate_limit_textbox = document.getElementById(e.target.id)
    styleTextEdited(rate_limit_textbox)
  }

  onKeyTXRateLimitText(e) {
    const {onChangeTXRateLimit} = this.props.ros
    if(e.key === 'Enter'){
      this.setState({tx_bandwidth_user_editing: false});
      onChangeTXRateLimit(this.state.tx_bandwidth_limit)
      var rate_limit_textbox = document.getElementById(e.target.id)
      styleTextUnedited(rate_limit_textbox)
    }
  }

  async onIPAddrValChange(e) {
    await this.setState({ipAddrVal: e.target.value})
  }

  async onAddButtonPressed() {
    const { addIPAddr } = this.props.ros
    const { ipAddrVal } = this.state

    addIPAddr(ipAddrVal)
  }

  async onRemoveButtonPressed() {
    const { removeIPAddr } = this.props.ros
    const { ipAddrVal } = this.state

    removeIPAddr(ipAddrVal)
  }


  renderNetworkMgr() {
    const {
      // onToggleDHCPEnabled,
      bandwidth_usage_query_response } = this.props.ros
    const { ipAddrVal } = this.state
    const base_namespace = this.getBaseNamespace()
    const netStatus = this.state.netStatus
    // const dhcp_enabled = (netStatus !== null)? netStatus.dhcp_enabled : false
    const wired_interfaces = (netStatus !== null)? netStatus.available_wired_interfaces : []
    const wired_interface = (netStatus !== null)? netStatus.selected_wired_interface : ''
    const primary_addr = (netStatus !== null)? netStatus.primary_ip_addr : ''
    const recovery_addr = (netStatus !== null)? netStatus.recovery_ip_addr : ''
    const managed_addrs = (netStatus !== null)? netStatus.managed_ip_addrs : []
    // const dhcp_addr = (netStatus !== null)? netStatus.dhcp_ip_addr : ''
    const internet_connected = (netStatus !== null)? netStatus.internet_connected : false
    const clock_skewed = (netStatus !== null)? netStatus.clock_skewed : false
    const message = clock_skewed === false ? "" : "Clock out of date. Sync Clock for Internet Connectivity"
    
    const { systemManagesNetwork, managers_running_list, userRestricted} = this.props.ros
    const manager_running = managers_running_list.indexOf('MANAGER-NETWORK') !== -1
    const network_view_restricted = userRestricted.indexOf('MANAGER-NETWORK-VIEW') !== -1
    const network_controls_restricted = userRestricted.indexOf('MANAGER-NETWORK-CONTROL') !== -1

    const systemMgrStatus = this.props.ros.systemMgrStatus
    const show_control = systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === true
    const hidden = systemMgrStatus.manages_network === false || systemMgrStatus.nepi_service_running === false
    const disabled = systemMgrStatus.manages_network === false || systemMgrStatus.nepi_service_running === false
    if (systemManagesNetwork === false || manager_running === false || network_view_restricted === true){

      return (
        <Columns>
          <Column>
  
          </Column>
        </Columns>
      )
    }
    else if (systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === false){

      return (
      <Section title={"Ethernet"}>

        {(systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === false) ?
          <label className="nepi-field-label" align={"left"} textAlign={"left"}>
            {'NEPI SERVICE NOT RUNNING. Start Nepi Service to enable Network Controls'}
          </label> 
        : null }

        </Section>
      )
    }
    else {
    return (
      <Section title={"Ethernet"}>

        {/* <Label title={"Wired Interface:"}>
                      <pre className="nepi-scroll-box nepi-scroll-box--line">
                        {'  ' + wired_interfaces }
                      </pre>
        </Label> */}

        <Label title={"Primary IP Address:"}>
                      <pre className="nepi-scroll-box nepi-scroll-box--line">
                        {'  ' + primary_addr }
                      </pre>
        </Label>

        {recovery_addr !== '' ?
          <Label title={"Recovery IP Address:"}>
                <pre className="nepi-scroll-box nepi-scroll-box--line">
                  {'  ' + recovery_addr }
                </pre>
          </Label>
      
        : null }

        <Label title={"IP Aliases"}>
          <pre className="nepi-scroll-box" style={{ height: "75px" }}>
            {'\n' + managed_addrs.join('\n')}
          </pre>
        </Label>        


          <Columns>
            <Column>

              <Label title={"Internet Connected"}>
                <BooleanIndicator value={internet_connected} />
              </Label>
              </Column>
          <Column>
                   <div hidden={hidden === true}>
                      <ButtonMenu>
                          <Button
                          onClick={() => this.props.ros.sendTriggerMsg(base_namespace + "/connect_internet")}>{"Connect Internet"}
                        </Button>
                    </ButtonMenu>
                  </div>

              </Column>
          </Columns>

          <Columns>
              <Column>

                  <div hidden={clock_skewed === false}> 

                            <pre className="nepi-scroll-box nepi-scroll-box--line nepi-warning-text">
                                {message}
                              </pre>

                  </div>

              </Column>
          </Columns>


          <div className="nepi-divider"/>

          <div hidden={ network_controls_restricted === true }> 

              <Columns>
                <Column>


                      <div className="nepi-divider"/>

                  {show_control=== true ?
                      <Label title={"Add/Remove IP Alias"}>
              
                        <Input value={ipAddrVal} 
                          onChange={ this.onIPAddrValChange} />
                      </Label>
                : null }


                  <div hidden={hidden === true}>
                      <ButtonMenu>
                        <Button onClick={this.onAddButtonPressed}>{"Add"}</Button>
                        <Button onClick={this.onRemoveButtonPressed}>{"Remove"}</Button>
                      </ButtonMenu>
                  </div>



{/* 
                        <div hidden={dhcp_enabled === true}> 

                                  <Label title={"DHCP Enable"}>
                                        <AsyncToggle
                                          checked={dhcp_enabled}
                                          onClick= {onToggleDHCPEnabled}
                                        />
                                      </Label>
                          
                          </div>


                        <div hidden={dhcp_enabled === false}>

                              <Columns>
                                  <Column>

                                      


                                            <Label title={"DHCP Enabled"}>
                                            <BooleanIndicator value={true} />
                                          </Label>



                                  </Column>
                                  <Column>


                                        <Label title={"DHCP IP Addresses"}>
                                          <pre style={{ height: "25px", overflowY: "auto" }}>
                                            {dhcp_addr}
                                          </pre>
                                        </Label>



                                    </Column>
                                </Columns>
                              </div> */}




                </Column>
                  <Column>



                <Label title={"TX Data Rate (Mbps)"}>
                        <Input disabled value={(bandwidth_usage_query_response !== null)? round(bandwidth_usage_query_response.tx_rate_mbps, 2) : -1.0} />
                      </Label>
                      <Label title={"RX Data Rate (Mbps)"}>
                        <Input disabled value={(bandwidth_usage_query_response !== null)? round(bandwidth_usage_query_response.rx_rate_mbps, 2) : -1.0} />
                      </Label>
                      <Label title={"TX Rate Limit (Mbps)"}>
                        <Input
                          disabled={disabled}
                          id="txRateLimit"
                          value={((this.state.tx_bandwidth_user_editing === true) || (bandwidth_usage_query_response === null))?
                            this.state.tx_bandwidth_limit : bandwidth_usage_query_response.tx_limit_mbps}
                          onChange={this.onUpdateTXRateLimitText}
                          onKeyDown={this.onKeyTXRateLimitText}
                        />
                      </Label>


              </Column>
              </Columns>

            </div>

            {this.renderWifiInfo()}

      </Section>
      )
    }
  }


  onWifiNetworkSelected(e) {
    var passphrase_textbox = document.getElementById("wifi_client_passphrase_textbox")
    if (e.target.value !== "" && e.target.value !== "None") {
      passphrase_textbox.style.color = Styles.vars.color.inputModified
      passphrase_textbox.style.borderColor = Styles.vars.color.inputModified
      passphrase_textbox.style.fontWeight = "bold"
    }
    else {
      passphrase_textbox.style.color = Styles.vars.color.inputText
      passphrase_textbox.style.borderColor = ""
      passphrase_textbox.style.fontWeight = "normal"  
    }

    this.setState({
      selectedWifiNetwork: e.target.value,
      wifiClientSSID: e.target.value, 
      wifiClientPassphrase: ""
    })
  }



  onConnectClientWifiButton() {
      const ssid = this.state.wifiClientSSID
      const passphrase = this.state.wifiClientPassphrase
      this.props.ros.onUpdateWifiClientCredentials(ssid, passphrase)
  }


  onUpdateClientPassphraseText(e) {
    this.setState({wifiClientPassphrase: e.target.value});
    var client_passphrase_textbox = document.getElementById("wifi_client_passphrase_textbox")
    styleTextEdited(client_passphrase_textbox)
  }

  onKeyClientWifiPassphrase(e) {
    if(e.key === 'Enter'){
      var client_passphrase_textbox = document.getElementById("wifi_client_passphrase_textbox")
      styleTextUnedited(client_passphrase_textbox)
      this.setState({ wifiClientPassphrase: e.target.value })
    }
  }




  onUpdateAPSSIDText(e) {
    this.setState({wifiAPSSID: e.target.value, wifiAPSSIDEdited: true});
    var ap_ssid_textbox = document.getElementById("wifi_ap_ssid_textbox")
    styleTextEdited(ap_ssid_textbox)
    var ap_passphrase_textbox = document.getElementById("wifi_ap_passphrase_textbox")
    styleTextEdited(ap_passphrase_textbox)
  }

  onUpdateAPPassphraseText(e) {
    this.setState({wifiAPPassphrase: e.target.value, wifiAPSSIDEdited: true});
    var ap_ssid_textbox = document.getElementById("wifi_ap_ssid_textbox")
    styleTextEdited(ap_ssid_textbox)
    var ap_passphrase_textbox = document.getElementById("wifi_ap_passphrase_textbox")
    styleTextEdited(ap_passphrase_textbox)
  }

  onKeyAPWifi(e) {
    const {onUpdateWifiAPCredentials} = this.props.ros
    if(e.key === 'Enter'){
      this.setState({wifiAPSSIDEdited: false})
      onUpdateWifiAPCredentials(this.state.wifiAPSSID, this.state.wifiAPPassphrase)
      // Reset style
      var ap_ssid_textbox = document.getElementById("wifi_ap_ssid_textbox")
      styleTextUnedited(ap_ssid_textbox)
      var ap_passphrase_textbox = document.getElementById("wifi_ap_passphrase_textbox")
      styleTextUnedited(ap_passphrase_textbox)
    }
  }





  renderWifiInfo() {
    const {
      // onToggleWifiAPEnabled,
      onToggleWifiClientEnabled, onRefreshWifiNetworks } = this.props.ros
    const { wifiClientSSID, wifiClientPassphrase,
            // wifiAPSSIDEdited, wifiAPSSID, wifiAPPassphrase,
            } = this.state

    const netStatus = this.state.netStatus
    const has_wifi = netStatus? netStatus.has_wifi : false
    const wifi_enabled = (netStatus !== null)? netStatus.wifi_client_enabled : false
    const wifi_client_ssid = (netStatus !== null)? netStatus.wifi_client_ssid : ""
    const wifi_client_passphrase = (netStatus !== null)? netStatus.wifi_client_passphrase : ""
    // const ap_ssid = (netStatus !== null)? netStatus.wifi_ap_ssid : ""
    // const ap_passphrase = (netStatus !== null)? netStatus.wifi_ap_passphrase : ""
    const available_networks = (netStatus !== null)? netStatus.available_networks : []

    const clock_skewed = (netStatus !== null)? netStatus.clock_skewed : false
    const message = clock_skewed === false ? "" : "Clock out of date. Sync Clock to Connect to Internet"
    const wifi_client_connected = (netStatus !== null)? netStatus.wifi_client_connected : false
    const connecting = (netStatus !== null)? netStatus.wifi_client_connecting : false

    
    const connect_text = (wifi_client_connected === true) ? "WiFi Connected" : (connecting === true ? "WiFi Connecting" : "WiFi Connected")
    const connect_value = (wifi_client_connected === true) ? true : connecting
    
    const { systemManagesNetwork, managers_running_list, userRestricted} = this.props.ros

    const manager_running = managers_running_list.indexOf('MANAGER-NETWORK') !== -1

    const network_view_restricted = userRestricted.indexOf('MANAGER-NETWORK-VIEW') !== -1
    const network_controls_restricted = userRestricted.indexOf('MANAGER-NETWORK-CONTROL') !== -1

    const systemMgrStatus = this.props.ros.systemMgrStatus
    const show_control = systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === true
    const hidden = systemMgrStatus.manages_network === false || systemMgrStatus.nepi_service_running === false
    const disabled = systemMgrStatus.manages_network === false || systemMgrStatus.nepi_service_running === false
   
    // Update on User Change
    var sel_wifi_ssid = 'None'
    var sel_passphrase = ''
    if (wifiClientSSID !== ''){
      if (available_networks.indexOf(wifiClientSSID) === -1){
        this.setState({wifiClientSSID:"",wifiClientPassphrase:""})
      }
      else {
        sel_wifi_ssid = wifiClientSSID 
        sel_passphrase = wifiClientPassphrase
      }
    }


    // Update On Manager Change
    if (netStatus !== null) {
      const last_response = this.state.last_netStatus
      if (last_response == null){
        this.setState({wifiClientSSID:wifi_client_ssid,wifiClientPassphrase:wifi_client_passphrase})
        this.setState({last_netStatus: netStatus})
      }
      else{
        if (last_response.wifi_client_ssid !== netStatus.wifi_client_ssid){
          sel_wifi_ssid = wifi_client_ssid
          this.setState({wifiClientSSID:wifi_client_ssid})
        }
        if (last_response.wifi_client_passphrase !== netStatus.wifi_client_passphrase){
          this.setState({wifiClientSSID:wifi_client_ssid,wifiClientPassphrase:wifi_client_passphrase})
        }
        if (last_response !== netStatus){
          this.setState({last_netStatus: netStatus})
        }
      }
    }

    
    if (systemManagesNetwork === false || has_wifi === false ||  manager_running === false || network_view_restricted === true  ){

      return (
        <Columns>
          <Column>
  
          </Column>
        </Columns>

      )

    }
    else if (systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === false){

      return (
      <Section title={"Ethernet"}>

        {(systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === false) ?
          <label className="nepi-field-label" align={"left"} textAlign={"left"}>
            {'NEPI SERVICE NOT RUNNING. Start Nepi Service to enable Network Controls'}
          </label> 
        : null }

        </Section>
      )
    }
    else {
    
        return (

      <Section title={"WiFi"}>

          <Columns>
          <Column>

            <div hidden={ network_controls_restricted === true }> 

          {(systemMgrStatus.manages_network === true && systemMgrStatus.nepi_service_running === false) ?
            <label className="nepi-field-label" align={"left"} textAlign={"left"}>
              {'NEPI SERVICE NOT RUNNING. Start Nepi Service to enable Network Controls'}
            </label> 
          : null }

            <div className="nepi-divider"/>

                <Columns>
                    <Column>
                    <div hidden={clock_skewed === false && wifi_enabled === true && hidden === false}> 

                        <pre className="nepi-scroll-box nepi-scroll-box--line nepi-warning-text">
                            {message}
                          </pre>

                    </div>

                  </Column>
                </Columns>


                  <Columns>
                    <Column>
                    
                      <Label title={"WiFi Enable"}>
                        <AsyncToggle
                          disabled={disabled}
                          checked={wifi_enabled}
                          onClick= {onToggleWifiClientEnabled}
                        />
                      </Label>
                   

                    </Column>
                    <Column>
              
            
                    </Column>
                  </Columns>



                  <div hidden={!wifi_enabled}>

                    <Columns>
                      <Column>

                        <Label title={"Selected Network"} >
                          <Select
                            disabled={disabled}
                            onChange={this.onWifiNetworkSelected}
                            value={sel_wifi_ssid}
                          >
                            {this.createWifiNetworkOptions(available_networks)}
                          </Select>
                        </Label>

                        <ButtonMenu>
                          <Button onClick={onRefreshWifiNetworks}>{"Refresh"}</Button>
                        </ButtonMenu>


                      </Column>
                      <Column>

                        <Label title={"Passphrase"} >
                          <Input 
                            disabled={disabled}
                            id={"wifi_client_passphrase_textbox"}
                            type={"password"}
                            value={sel_passphrase}
                            onChange={this.onUpdateClientPassphraseText} onKeyDown={this.onKeyClientWifiPassphrase}
                          />
                        </Label>

                        <ButtonMenu>
                        
                        <Button 
                          disabled={disabled}
                          onClick={this.onConnectClientWifiButton}>{"Connect"}</Button>
                        </ButtonMenu>


                        <Label title={connect_text}>
                        <BooleanIndicator value={connect_value} />
                      </Label>


            
                      </Column>
                    </Columns>
          

                  </div>

            </div>


           {/* <div hidden={ network_controls_restricted === true }> 

                <div style={{ borderTop: "1px solid #ffffff", marginTop: Styles.vars.spacing.medium, marginBottom: Styles.vars.spacing.xs }}/>
                <Columns>
                  <Column>
                    <Label title={"Access Point Enable"} >
                      <AsyncToggle
                        checked={(netStatus !== null)? netStatus.wifi_ap_enabled : false}
                        onClick= {onToggleWifiAPEnabled}
                      />
                    </Label>
                  </Column>
                  <Column/>
                </Columns>
                <Columns>
                  <Column>
                    <Label title={"Access Point"} >
                      <Input
                        id={"wifi_ap_ssid_textbox"} 
                        value={(wifiAPSSIDEdited === true)? wifiAPSSID : ap_ssid}
                        onChange={this.onUpdateAPSSIDText} onKeyDown={this.onKeyAPWifi}
                      />
                    </Label>
                  </Column>
                  <Column>
                    <Label title={"Passphrase"} >
                      <Input
                      id={"wifi_ap_passphrase_textbox"}                 
                        value={(wifiAPSSIDEdited === true)? wifiAPPassphrase : ap_passphrase}
                        onChange={this.onUpdateAPPassphraseText} onKeyDown={this.onKeyAPWifi}
                      />
                    </Label>
                  </Column>
                </Columns>

            </div> */}
        </Column>
        </Columns>
        
      </Section>
        )

      }
  }




  render() {
    //Unused const netStatus = this.state.netStatus
    
    return (
      <Columns>
        <Column>
          {this.renderDeviceConfiguration()}
          {this.renderLicenseInfo()}
          {<NepiIFAdmin
              title={"Advanced Settings"}
              show_advanced_option={false}
              show_admin_deploy_restrict={true}
              make_section={true}
        />}
        </Column>
        <Column>

          {this.renderNetworkMgr()}
          {this.renderTimeMgr()}
          
        </Column>
      </Columns>
    )
  }
}

export default NepiSystemDevice
