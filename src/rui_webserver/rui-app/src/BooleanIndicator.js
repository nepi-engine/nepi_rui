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

import Button from "./Button"

import "./BooleanIndicator.css"

const BooleanIndicator = props => {
  const { value, style, className } = props

  const actualClass = (value ? "nepi-boolean-indicator nepi-boolean-indicator--on" : "nepi-boolean-indicator nepi-boolean-indicator--off") + (className ? " " + className : "")

  return (
    <Button {...props} className={actualClass} style={style} disabled>
      {" "}
    </Button>
  )
}

export default BooleanIndicator
