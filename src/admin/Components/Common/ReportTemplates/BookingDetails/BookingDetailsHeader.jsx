import React from 'react';
import FirstTripLogo from "../../../../../images/ticket/FirstTrip_Ticket_Logo.png";
import ContactInformation from './ContactInformation';

const BookingDetailsHeader = () => {
    return (
        <div className='row align-items-center justify-content-between px-4'>
            <div className='col'>
                <img src={FirstTripLogo} alt="brand-logo" width={150} height={60} />
            </div>
            <div className='col'>
                <h3 className='header-tag'>Booking Details</h3>
            </div>
            <div className='col row gap-1'>
                <ContactInformation />
            </div>
        </div>
    )
}

export default BookingDetailsHeader