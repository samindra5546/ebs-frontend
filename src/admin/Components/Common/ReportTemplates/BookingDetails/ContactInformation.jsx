import React from 'react';
import locationIcon from "../../../../../icons/BookingDetailsInvoice/location.svg";
import logo from "../../../../../icons/BookingDetailsInvoice/logo.svg";
import mail from "../../../../../icons/BookingDetailsInvoice/mail.svg";
import phone from "../../../../../icons/BookingDetailsInvoice/phone.svg";
const ContactInformation = () => {
    return (
        <>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={logo} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    FirstTrip LTD - WC
                </span>
            </div>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={locationIcon} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    Sharif Plaza (Level-3), 39 Kemal
                    Ataturk Avenue, Banani, Dhaka 1213
                </span>
            </div>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={phone} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    01777707577
                </span>
            </div>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={mail} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    <a href='mailto: reservation@firsttrip.com' style={{ color: "rgb(61, 61, 61)" }} >reservation@firsttrip.com</a>
                </span>
            </div>
        </>
    )
}

export default ContactInformation