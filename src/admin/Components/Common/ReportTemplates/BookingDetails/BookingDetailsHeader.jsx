import React from 'react';
import FirstTripLogo from "../../../../../images/ticket/FirstTrip_Ticket_Logo.png";
import ContactInformation from './ContactInformation';

const BookingDetailsHeader = () => {
    return (
        <div className='row align-items-center justify-content-between '>
            <div className='col'>
                <img src={FirstTripLogo} alt="brand-logo" width={130} height={55} />
            </div>
            <div className='col'>
                <h2 className='header-tag'>Booking Details</h2>
            </div>
            <div className='col row gap-1'>
                <ContactInformation />
            </div>
        </div>
    )
}

export default BookingDetailsHeader