import React, { forwardRef } from 'react';
import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetailsCard from './CustomerDetailsCard';
import DotterHeader from './DotterHeader';
import ListView from './ListView';
import PaymentDetailsCard from './PaymentDetailsCard';





const BookingDetailsInvoiceCopy = ({ data }, ref) => {
    const { tourDescription, policies } = data;


    return (
        <div className="bg-white  container booking-invoice-container pt-4 mb-5" ref={ref}>
            <BookingDetailsHeader data={data} />
            <BookingDetailsInfo data={data} />
            <div className='customer-details'>
                <DotterHeader headerText="Customer Details" />
                <CustomerDetailsCard data={data} />
                <DotterHeader headerText="Payment Details" />
                <PaymentDetailsCard props={data} />
            </div>

            <ListView htmlContent={tourDescription} title={"Tour Description"} />
            <ListView htmlContent={policies} title={"Policies"} />

        </div>
    )
}

export default forwardRef(BookingDetailsInvoiceCopy)