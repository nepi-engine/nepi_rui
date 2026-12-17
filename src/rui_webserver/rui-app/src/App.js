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
import { Route, Switch, withRouter } from "react-router-dom"
import { observer, inject } from "mobx-react"



import Page from "./Page"
import Nav from "./Nav"
import HorizontalDivider from "./HorizontalDivider"
//import PageLock from "./PageLock"


import Background from "./Background"



import MainMenuDeploy from "./MainMenuDeploy"
import MainMenuSetup from "./MainMenuSetup"
import MainMenuDevelop from "./MainMenuDevelop"
// Imported last, so the stylesheets it brings in keep their place in the
// bundle: all but its own StyleGuide.css are imported by the pages above.
import StyleGuide from "./StyleGuide"



//const IS_LOCAL = window.location.hostname === "localhost"

@inject("ros")
@withRouter
@observer
class App extends Component {

  componentDidMount() {
    this.props.ros.checkROSConnection()
  }

  render() {
    // The hidden style guide page. Checked before the ROS connection, so it
    // renders with or without one. No menu links to it.
    if (this.props.location.pathname === "/styleguide") {
      return (
        <StyleGuide />
      )
    }

    const systemMgrStatus = this.props.ros.systemMgrStatus
    const systemRunMode = this.props.ros.systemRunMode

    if (systemMgrStatus == null) {

      // Until connected, every URL shows the connecting screen, so a reload
      // on any page shows the logo and lands back on that page once
      // connected. The nav item takes the current URL so it stays current.
      const current_path = this.props.location.pathname
      return (
      <Page>
        <Nav
          connected={false}
          pages={[
            { path: current_path, label: "Connecting" },
          ]}
        />
        <HorizontalDivider />
        <Switch>
          <Route component={Background} />
          
        </Switch>
      </Page>
      )
    }
    else if (systemRunMode === 'develop'){
      return (
      <React.Fragment>
        <MainMenuDevelop/>
      </React.Fragment>
      )
    }
    else if (systemRunMode === 'setup'){
      return (
      <React.Fragment>
        <MainMenuSetup/>
      </React.Fragment>
      )
    }
    else {
      return (
      <React.Fragment>
        <MainMenuDeploy/>
      </React.Fragment>
      )
    }
  }
}

export default App
