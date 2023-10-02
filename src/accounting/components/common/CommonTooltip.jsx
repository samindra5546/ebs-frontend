import React from 'react'
import '../../../index.css'

const CommonTooltip = ({ text, placement, children }) => {
  return (
    <div className="position-relative">
      {children}
      <div className={`tooltip custom-tooltip-${placement || 'top'}`}>
        {text}
      </div>
    </div>
  )
}

export default CommonTooltip
