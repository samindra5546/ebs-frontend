import React from 'react'

const DotterHeader = ({ headerText }) => {
    return (
        <div className="booking-header-container break-avoid mx-4">
            <p className="booking-header-text">{headerText}</p>
        </div>
    )
}

export default DotterHeader