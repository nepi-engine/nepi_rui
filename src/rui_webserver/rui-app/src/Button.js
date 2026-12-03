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

import "./Button.css"

class Button extends Component {
  constructor(props) {
    super(props)
  
    // Only the pressed look is state; everything else renders from props.
    this.state = {
      pressed: false
    }

    this.onButtonDown = this.onButtonDown.bind(this)
    this.onButtonUp = this.onButtonUp.bind(this)
  }

  onButtonDown() {
    this.setState({
      pressed: true
    })
    if ( this.props.buttonDownAction !== null)
    {
      if (typeof this.props.buttonDownAction === 'function')
      {
        (this.props.buttonDownAction())
      }
  }
  }

  onButtonUp() {
    this.setState({
      pressed: false
    })
    if (this.props.buttonUpAction !== null)
    {
      if (typeof this.props.buttonUpAction === 'function')
      {
        (this.props.buttonUpAction())
      }
    }
  }

  // A new background from the caller drops the pressed look, as replacing
  // the whole inline style used to.
  componentDidUpdate(prevProps, prevState, snapshot) {
    const prevBg = prevProps.style && prevProps.style.backgroundColor
    const nextBg = this.props.style && this.props.style.backgroundColor
    if (prevBg !== nextBg) {
      this.setState({
        pressed: false
      })
    }
  }

  render (){
    const { children, className, style } = this.props
    const actualClass = "nepi-button" + (this.state.pressed ? " nepi-button--pressed" : "") + (className ? " " + className : "")
    return (
      <button {...this.props} className={actualClass} style={style} onMouseDown={this.onButtonDown} onMouseUp={this.onButtonUp}>
        {children}
      </button>
    )
  }
}

export default Button

const ButtonMenu = props => {
  const { style, children, className } = props
  const buttons = React.Children.toArray(children).filter(child => child)

  const actualClass = "nepi-button-menu" + (className ? " " + className : "")

  // Each child gets the item class added to its own; it used to have its
  // style replaced instead.
  return (
    <div {...props} className={actualClass} style={style}>
      {buttons.map((button, index) =>
        // Merge, don't replace -- a button that sets its own style (e.g. a
        // selected-state backgroundColor) would have that style silently
        // discarded if this clone overwrote `style` outright.
        React.cloneElement(button, {
          className: button.props.className ? button.props.className + " nepi-button-menu__item" : "nepi-button-menu__item"
        })
      )}
    </div>
  )
}

export { ButtonMenu }
