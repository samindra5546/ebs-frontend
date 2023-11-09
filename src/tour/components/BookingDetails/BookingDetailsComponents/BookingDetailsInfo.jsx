import React from 'react';

const BookingDetailsInfo = ({ props = {} }) => {
    const { packageId, bookingDate, lastUpdated, bookingId } = props.data;
    return (
        <div className='row booking-info justify-content-between px-3'>
            <div className='col-7'>
                <div className='info-container'>
                    <div className='row gap-2 booking-info-row'>
                        <p className='col-3 fw-bold booking-info-col'>Booking Date</p>
                        <p className='col-4 booking-info-col' >{bookingDate}</p>
                    </div>
                    <div className='row gap-2 booking-info-row' >
                        <p className='col-3 fw-bold booking-info-col'>Last Updated</p>
                        <p className='col-4 booking-info-col'>{lastUpdated}</p>
                    </div>
                </div>
            </div>
            <div className='col-5 '>
                <div className="info-container justify-content-end">
                    <div className='row gap-2 booking-info-row '>
                        <p className='col-3 fw-bold booking-info-col'>Booking ID</p>
                        <p className='col-4 booking-info-col' style={{ marginLeft: "2px" }}>{bookingId}</p>
                    </div>
                    <div className='row gap-2 booking-info-row' >
                        <p className='col-3 fw-bold booking-info-col '>Package ID</p>
                        <p className='col-4 booking-info-col'>{packageId}</p>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default BookingDetailsInfo