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

import "./Input.css"

const Input = props => {
  const { style, children, disabled, backgroundOverride, type, className } = props

  // The caller's style goes inline, as before. While disabled, its
  // background gives way to the read-only one from Input.css, and
  // backgroundOverride beats both: the same order the inline styles had.
  const callerStyle = (disabled && style && style.backgroundColor !== undefined) ? { ...style, backgroundColor: undefined } : style
  const actualStyle = backgroundOverride? { ...callerStyle, backgroundColor: backgroundOverride } : callerStyle
  const actualClass = "nepi-input" + (disabled ? " nepi-input--disabled" : "") + (className ? " " + className : "")

  const actualType = type? type : "text"

  return (
    <input {...props} className={actualClass} style={actualStyle} type={actualType}>
      {children}
    </input>
  )
}

Input.defaultProps = {
  disabled: false,
  backgroundOverride: null
}

export default Input
