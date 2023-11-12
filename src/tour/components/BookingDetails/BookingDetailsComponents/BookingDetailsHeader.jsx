import React from 'react';
import ContactInformation from './ContactInformation';

const BookingDetailsHeader = ({ data = {} }) => {
    console.log(data);
    const { companyLogoUrl } = data
    return (
        <div className='row align-items-center justify-content-between px-4'>
            <div className='col'>
                <img src={companyLogoUrl} alt="brand-logo" width={150} height={60} />
            </div>
            <div className='col'>
                <h3 className='header-tag'>Booking Details</h3>
            </div>
            <div className='col row gap-1'>
                <ContactInformation data={data} />
            </div>
        </div>
    )
}

export default BookingDetailsHeader