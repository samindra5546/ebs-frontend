import React from 'react';
import FirstTripLogo from "../../../../../images/ticket/FirstTrip_Ticket_Logo.png";

const BookingDetailsCopy = ({ ticketData = {} }, ref) => {
    return (
        <div className="p-4 ticket-invoice-container" ref={ref}>
            {/* Booking Details header  */}
            <div className='row border border-2 justify-content-between ticket-top-header-container break-avoid'>
                <div className="col-3 brand-logo-container">
                    <div className="brand-logo">
                        <img src={FirstTripLogo} alt="brand-logo" />
                    </div>
                </div>
                <div>
                    <h1>Booking Details</h1>
                </div>
                <div></div>
            </div>
        </div>
    )
}

export default BookingDetailsCopy