import React from 'react';


import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetailsCard from './CustomerDetailsCard';
import DotterHeader from './DotterHeader';


const BookingDetailsCopy = ({ ticketData = {} }, ref) => {

    return (
        <div className="bg-white container booking-invoice-container" ref={ref}>
            {/* Booking Details header  */}
            <BookingDetailsHeader />
            <BookingDetailsInfo />
            <DotterHeader headerText="Customer Details" />
            <CustomerDetailsCard />
        </div>
    )
}

export default BookingDetailsCopy