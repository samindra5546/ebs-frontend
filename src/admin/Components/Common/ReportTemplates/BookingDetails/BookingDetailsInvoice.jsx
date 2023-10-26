import React, { forwardRef, useEffect, useState } from 'react';


import axios from 'axios';
import { BASE_URL } from '../../../../../helper/API';
import { getAccessToken } from '../../../../../helper/localStorage';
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

const getData = async (apiEndpont) => {
    const res = await axios.get(apiEndpont, {
        baseURL: BASE_URL,
        headers: {
            Authorization: `Bearer ${getAccessToken()}`
        },
        timeout: 3000,
    });
    console.log(res);
    return res.json();
}

const BookingDetailsInvoiceCopy = (props, ref) => {
    const [data, setData] = useState({});

    useEffect(() => {
        setData(getData(`/api/v1/tourBookings/6`))
    }, [])

    console.log(data)
    return (
        <div className="bg-white container booking-invoice-container pt-4 mb-5" ref={ref}>
            <BookingDetailsHeader />
            <BookingDetailsInfo />
            <div className='customer-details'>
                <DotterHeader headerText="Customer Details" />
                <CustomerDetailsCard />
                <DotterHeader headerText="Payment Details" />
                <PaymentDetailsCard />
            </div>
            <ListView title={"Payment Instruction"} list={initialList} />
            <ListView title={"Tour Description"} list={initialList} />
            <ListView title={"Remarks"} list={initialList} />
            <ListView title={"Policies"} list={initialList} />
        </div>
    )
}

export default forwardRef(BookingDetailsInvoiceCopy)