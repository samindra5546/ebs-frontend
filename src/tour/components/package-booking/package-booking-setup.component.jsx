import { useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../shared/components/Pagetitle';
import { SupplierSettlement } from '../common/supplier-settlement/supplier-settlement.component';
import { BookingFormBody } from './booking-form-body.component';
import { BookingFormHead } from './booking-form-head.component';
import { BookingPayment } from './booking-payment.component';
import { BOOKED_PACKAGES_LIST } from '../../constants/constants';

export const PackageBookingSetup = () => {
  const { state, key } = useLocation();
  const navigate = useNavigate();

  const inquiryId = state?.inquiryId;
  const bookingId = state?.bookingId;
  const listPath = state?.path;

  useEffect(() => {
    if (!inquiryId && !bookingId) {
      navigate(BOOKED_PACKAGES_LIST);
    }
  }, [inquiryId, bookingId, navigate]);
  return (
    <BookingForm
      key={key}
      inquiryId={inquiryId}
      bookingId={bookingId}
      listPath={listPath}
    />
  );
};

const BookingForm = ({ inquiryId, bookingId, listPath }) => {
  const [fetchedFormData, setFetchedFormData] = useState();

  const [selectedBooking, setSelectedBooking] = useState();
  const [selectedPackage, setSelectedPackage] = useState(); // value from api response, or from booking form input

  const activeMenu = bookingId ? 'Booked Package Update:' : 'Package Booking';
  const relatedParentPath = bookingId ? '/booked-booking-update' : null;

  return (
    <div>
      <PageTitle
        motherMenu="Holiday Package"
        activeMenu={activeMenu}
        path={relatedParentPath}
      />

      <BookingFormHead
        inquiryId={inquiryId}
        bookingId={bookingId}
        setSelectedPackage={setSelectedPackage}
        setFetchedFormData={setFetchedFormData}
        setSelectedBooking={setSelectedBooking}
      />

      {inquiryId || bookingId ? (
        <div>
          <Tabs defaultActiveKey="setup" className="custom-tab border-0 ps-2">
            <Tab title="Booking" eventKey="setup">
              <BookingFormBody
                inquiryId={inquiryId}
                bookingId={bookingId}
                setSelectedPackage={setSelectedPackage}
                fetchedFormData={fetchedFormData}
                listPath={listPath}
              />
            </Tab>

            <Tab
              title="Payment Registry & History"
              eventKey="payment"
              disabled={!bookingId || !selectedPackage?.id}
              mountOnEnter>
              <BookingPayment
                bookingInfo={selectedBooking}
                selectedPackage={selectedPackage}
              />
            </Tab>
            <Tab
              title="Supplier Settlement"
              eventKey="settlement"
              disabled={fetchedFormData?.paymentStatus !== 'Full Payment'}
              mountOnEnter>
              <SupplierSettlement
                bookingId={bookingId}
                bookingNumber={fetchedFormData?.bookingNumber}
                bookingDate={fetchedFormData?.bookingDate}
                bookingStatus={fetchedFormData?.bookingStatus}
                paymentStatus={fetchedFormData?.paymentStatus}
                totalAmount={fetchedFormData?.packageNetPrice}
              />
            </Tab>
          </Tabs>
        </div>
      ) : (
        <div className="card alert alert-warning" role="alert">
          <p className="m-0">
            Provide <strong>Inquiry ID or Booking ID</strong> to create new
            booking or update existing one
          </p>
        </div>
      )}
    </div>
  );
};

