import React from 'react';
import locationIcon from "../../../../icons/BookingDetailsInvoice/location.svg";
import logo from "../../../../icons/BookingDetailsInvoice/logo.svg";
import mail from "../../../../icons/BookingDetailsInvoice/mail.svg";
import phone from "../../../../icons/BookingDetailsInvoice/phone.svg";
const ContactInformation = ({ props = {} }) => {
    const { companyName, companyMobile, companyEmail, companyAddress
    } = props;
    return (
        <>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={logo} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    {companyName}
                </span>
            </div>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={locationIcon} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    {companyAddress}
                </span>
            </div>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={phone} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    {companyMobile}
                </span>
            </div>
            <div className='contact-information'>
                <p className='contact-information-icon'>
                    <img src={mail} alt="" width={8} height={8} />
                </p>
                <span className='contact-information-description'>
                    <a href='mailto: reservation@firsttrip.com' style={{ color: "rgb(61, 61, 61)" }} >{companyEmail}</a>
                </span>
            </div>
        </>
    )
}

export default ContactInformation