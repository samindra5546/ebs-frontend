import React, { Fragment, useState } from 'react';
import { CustomInput } from '../../../tour/components/hook-form-components';
import { ClaimTable } from '../../../tour/components/package-booking/claim-table.component';
import { PaymentHistoryTable } from '../../../tour/components/package-booking/payment-history-table.component';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { VisaBookingPaymentClaimTable } from './payment-claim-table';
import { VisaBookingPaymentHistoryTable } from './payment-history-table';
import { useVisaPost } from '../../visa-api/visaQueryClient';
import VisaBookingInvoiceModal from '../booking-details/VisaBookingDetailsInvoiceContainer';

const VisaBookingPaymentTabBody = ({
  paymentData,
  country,
  isPaymentsLoading,
  claimPayment
}) => {
  const [claimAmount, setClaimAmount] = useState('');
  const [claimAmountError, setClaimAmountError] = useState('');

  const [defaultState, setDefaultState] = useState({
    visaBookingId: paymentData?.claimGenerationBookingResponse?.id,
    inquiryNumber: paymentData?.claimGenerationBookingResponse?.inquiryNumber,
    country
  });
  const visaBookingPaymentSchema = yup.object().shape({
    inquiryNumber: yup.string().trim().required('Request ID is required'),
    country: yup.string().required('Country is required')
  });
  const {
    handleSubmit,
    setValue,
    control,
    getValues,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaBookingPaymentSchema),
    defaultValues: defaultState
  });

  const [rowId, setRowID] = useState(false);

  return (
    <Fragment>
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Payment Claim</h4>
        </div>
        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-lg-6">
                <CustomInput
                  control={control}
                  name="inquiryNumber"
                  label="Request ID"
                  placeholder="Request ID"
                  conditions={{ disabled: true, readOnly: true }}
                  isRequired
                />
              </div>
              <div className="col-lg-6">
                <CustomInput
                  control={control}
                  name="country"
                  label="Country Name"
                  placeholder="Country Name"
                  conditions={{ disabled: true, readOnly: true }}
                  isRequired
                />
              </div>
            </div>
            <VisaBookingPaymentClaimTable
              tableData={paymentData?.claimGenerationBookingResponse || []}
              claimAmount={claimAmount}
              setClaimAmount={setClaimAmount}
              claimAmountError={claimAmountError}
              setClaimAmountError={setClaimAmountError}
              clientPaymentFetchLoading={isPaymentsLoading}
            />
            <button
              className="btn btn-primary d-block"
              type="button"
              style={{ marginLeft: 'auto' }}
              onClick={() => claimPayment(claimAmount, claimAmountError)}
              disabled={false}>
              Save
            </button>
          </div>
        </div>
      </div>
      {!!paymentData && (
        <VisaBookingPaymentHistoryTable
          paymentData={paymentData}
          setRowID={setRowID}
        />
      )}
      {rowId ? (
        <VisaBookingInvoiceModal
          rowId={rowId}
          notificationArea="VISA_BOOKING_PAYMENT"
          bookingId={paymentData?.claimGenerationBookingResponse?.id}
          setShow={setRowID}
          show={rowId}
        />
      ) : null}
      {/* {false ? (
                <BookingInvoiceModal
                  bookingId={0}
                  setShow={() => {}}
                  show={false}
                />
              ) : null} */}
    </Fragment>
  );
};

export default VisaBookingPaymentTabBody;

