import React, { forwardRef } from 'react';


import BookingDetailsHeader from './BookingDetailsHeader';
import BookingDetailsInfo from './BookingDetailsInfo';
import CustomerDetailsCard from './CustomerDetailsCard';
import DotterHeader from './DotterHeader';
import ListView from './ListView';
import PaymentDetailsCard from './PaymentDetailsCard';

const initialList = [
    "Visit Gulmarg, Pahalgam, and Sonmarg hill stations",
    "Enjoy a shikara ride on Dal Lake or sail on a traditional Kashmiri boat in Srinagar.",
    "Stay in a houseboat.",
    "Visit the Amarnath Cave.",
    "Gulmarg: Enjoy skiing and snowboarding in winter or take a gondola ride in summer.",
    "Pahalgam: Go trekking or fishing in Lidder River.",
    "Sonmarg: Explore Thajiwas Glacier or take a pony ride.",
    "Dal Lake: Take a shikara ride or stay in a houseboat.",
    "Amarnath Cave: Visit the holy cave and pay your respects to Lord Shiva",
]



const BookingDetailsInvoiceCopy = (props, ref) => {

    return (
        <div className="bg-white container booking-invoice-container pt-4 mb-5" ref={ref}>
            <BookingDetailsHeader />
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