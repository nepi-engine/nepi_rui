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
import React from "react"

import "./Label.css"

// Common labelStyle options:  color, fontFamily, fontSize, fontStyle, fontWeight, padding, margin, textAlign, letterSpacing, lineHeight, textAlign, textDecorationLine

{/* <YourComponent 
  label="Username" 
  labelStyle={{
    paddingTop: '10px',
    paddingBottom: '10px',
    paddingLeft: '5px',
    paddingRight: '5px'
  }} 
/> */}

const Label = ({ marginLeft, title, children, alignRight, labelStyle}) => {
    const titleClass = alignRight? "nepi-label__title nepi-label__title--right" : "nepi-label__title"
    // Value pairs (a child with a nepi-pair__ class) lay out as a flex row.
    const isPair = React.Children.toArray(children).some(child =>
      child && child.props && typeof child.props.className === "string" && /(^|\s)nepi-pair__/.test(child.props.className))
    const contentClass = isPair ? "nepi-label__content nepi-label__content--pair" : "nepi-label__content"
  return (
    <div className="nepi-label" style={{ marginLeft: marginLeft }}>
      <label className={titleClass} style={labelStyle}>{title}</label>
      <div className={contentClass}>{children}</div>
    </div>
  )
}

export default Label
