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
import { Link } from "react-router-dom"

import { Columns, Column } from "./Columns"
import Label from "./Label"

import logo from "./assets/logo.webp"
import powered_by_nepi from "./assets/powered_by_nepi.webp"

import "./Nav.css"


class SubNavMenu extends Component {
  constructor(props) {
    super(props)

    this.state = {
      showMenu: false,
      top: 0,
      left: 0
    }

    this.showMenu = this.showMenu.bind(this)
    this.closeMenu = this.closeMenu.bind(this)
  }

  showMenu(event) {
    event.preventDefault()
    this.setState({ showMenu: true }, () => {
      document.addEventListener("click", this.closeMenu)
    })
  }

  closeMenu() {
    this.setState({ showMenu: false }, () => {
      document.removeEventListener("click", this.closeMenu)
    })
  }

  render() {
    const { active, subItems } = this.props

    var subitemActive = false
    for (const sub in subItems) {
      if (subItems[sub].path === window.location.pathname) {
        subitemActive = true
        break
      }
    }
    
    const itemClass = "nepi-nav__item nepi-nav__item--menu"
    const activeItemClass = "nepi-nav__item nepi-nav__item--menu nepi-nav__item--active"

    return (

      <div className={(active || subitemActive)? activeItemClass : itemClass} onMouseEnter={this.showMenu} onMouseLeave={this.closeMenu}>
        <div className={(active || subitemActive)? "nepi-nav__label--active" : undefined}>{this.props.label}</div>
        {this.state.showMenu ? (
          <ul className="nepi-nav__submenu">
            {subItems.map(({ path, label }) => {
              return (
                <li>
                  <Link className={(path === window.location.pathname)? activeItemClass : itemClass} to={path}>
                    {" "}
                    {label}{" "}
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    )
  }
}

const NavItem = ({ active, label, path, subItems }) => {
  this.subMenu = new SubNavMenu()
  return (
    <React.Fragment>
      {subItems ? (
        <SubNavMenu label={label} subItems={subItems} />
      ) : (
        <Link className={active ? "nepi-nav__item nepi-nav__item--active" : "nepi-nav__item"} to={path}>
          {label}
        </Link>
      )}
    </React.Fragment>
  )
}

NavItem.defaultProps = {
  active: false
}

class Nav extends Component {
  
  render() {
    const { pages, unlicensed, license_type} = this.props
    const connected = (this.props.connected !== undefined) ? this.props.connected : true
    return (
      <div className="nepi-nav">
        <Columns>
          <Column>


          {(connected === true)?
            <Columns alignColumns={"flex-end" /* Bottom-justified logo images */}>
                <Column>
                  <div className="nepi-nav__logo">
                    <img src={logo} alt={""} height={"auto"}/>
                  </div>
                </Column>
                <Column>
                  <div className="nepi-nav__logo nepi-nav__logo--powered-by">
                    <img src={powered_by_nepi} alt={""} height={"auto"}/>
                  </div>
                </Column>
            </Columns>
          : null }


          </Column>
          <Column style={{ flex: 3 }}>
            {pages.map(({ path, label, subItems }) => {
              return (
                <NavItem
                  active={path === window.location.pathname}
                  path={path}
                  label={label}
                  key={label}
                  subItems={subItems}
                />
              )
            })}
          </Column>
        </Columns>


        {(unlicensed === true && connected === true)?
          <Label
            title={"UNLICENSED - DEMO USE ONLY"}
          />
          : null
        }
        {((license_type === "education" || license_type === "Education") && connected === true) ?
          <Label
            title={"EDUCATION LICENSE"}
          />
          : null
        }



      </div>
    )
  }
}

export default Nav
