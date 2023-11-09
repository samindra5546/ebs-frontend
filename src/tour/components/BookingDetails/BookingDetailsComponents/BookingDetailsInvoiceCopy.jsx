import React, { forwardRef } from 'react';


import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetailsCard from './CustomerDetailsCard';
import DotterHeader from './DotterHeader';
import ListView from './ListView';
import PaymentDetailsCard from './PaymentDetailsCard';



const BookingDetailsInvoiceCopy = (props, ref) => {

    return (
        <div className="bg-white container booking-invoice-container pt-4 mb-5" ref={ref}>
            <BookingDetailsHeader props={props?.data} />
            <BookingDetailsInfo props={props?.data} />
            <div className='customer-details'>
                <DotterHeader headerText="Customer Details" />
                <CustomerDetailsCard props={props?.data} />
                <DotterHeader headerText="Payment Details" />
                <PaymentDetailsCard props={props?.data} />
            </div>
            {/* <ListView title={"Payment Instruction"} list={initialList} /> */}
            <ListView htmlContent={props?.data?.data?.tourDescription} title={"Tour Description"} />
            <ListView htmlContent={props?.data?.data?.policies} title={"Policies"} />
            {/*<ListView title={"Remarks"} list={initialList} />
            <ListView title={"Policies"} list={initialList} /> */}
        </div>
    )
}

export default forwardRef(BookingDetailsInvoiceCopy)