import React, { Fragment } from 'react';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import TextInputController from '../../../../common/components/FormComponents/TextInputController';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useQuery } from '@tanstack/react-query';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import useFlightCreate from '../../../hooks/useFlightCreate';
import { saveConfirmation } from '../../../helpers/swalConfirmations';
import { getCurrentDate } from '../../../../utilities/dateFormatter';

const PaymentReceivedDetails = ({
  serviceId = '',
  bookingOrRequestID = '',
  refetch
}) => {
  const {
    mutate: paymentReceivedDetailsMutate,
    isLoading: paymentReceivedDetailsLoading
  } = useFlightCreate({
    endpoint: '/api/PaymentReceive/PaymentReceiveAdd',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
    }
  });
  //.........getting payment Method Data.........//
  const { data: { data: paymentMethodData = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);
  const paymentMethodIds = paymentMethodData?.map((item) => `${item.id}`);

  // schema
  const schema = yup.object().shape({
    paymentMethodId: yup
      .mixed()
      .oneOf(paymentMethodIds, 'Choose one payment method')
      .required('This is required'),
    paymentAmount: yup
      .string()
      .required('The field cannot be left blank.')
      .matches(
        /^(?=.*\d)\d{1,16}(?:\.\d{1,2})?$/,
        'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
      ),
    paymentDate: yup.string().required('This is required')
  });

  // Hook Form Initalize
  const { control, handleSubmit, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(schema)
  });

  const onSubmit = (data) => {
    saveConfirmation().then((result) => {
      if (result.isConfirmed) {
        paymentReceivedDetailsMutate({
          ...data,
          serviceId,
          bookingOrRequestID
        });
      }
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4>Payment Details</h4>
      </div>
      <div className="card-body ">
        <form className="form-group row" onSubmit={handleSubmit(onSubmit)}>
          {/* Payment Mode  */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="input-paymentMethodId">
                Payment Mode
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <SelectInputController
                  control={control}
                  name="paymentMethodId"
                  id="paymentMethodId"
                  options={paymentMethodData}
                  placeholder="Select Service"
                />
              </div>
            </div>
          </div>
          {/* Payment Date  */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="input-paymentDate">
                Payment Date
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <DatePickerController
                  control={control}
                  name="paymentDate"
                  placeholder="Select Date"
                  dateOnly
                  max={getCurrentDate()}
                />
              </div>
            </div>
          </div>

          {/* Receive Amount  */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="input-paymentAmount">
                Receive Amount
                <span className="text-danger">&nbsp;*</span>
              </label>
              <div className="col-lg-12">
                <TextInputController
                  control={control}
                  name="paymentAmount"
                  type="number"
                  placeholder="Enter payment amount"
                />
              </div>
            </div>
          </div>

          {/* TXN Reference   */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="input-transactionReferenceNumber">
                TXN Reference
              </label>
              <div className="col-lg-12">
                <TextInputController
                  control={control}
                  name="transactionReferenceNumber"
                  placeholder="Enter TXN number"
                />
              </div>
            </div>
          </div>
          {/* Remarks  */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="input-remarks">
                Remarks
              </label>
              <div className="col-lg-12">
                <TextInputController
                  control={control}
                  name="remarks"
                  placeholder="Remarks"
                />
              </div>
            </div>
          </div>
          {/* Attachment   */}
          <div className="col-xl-4">
            <div className="form-group mb-3 row">
              <label
                className="col-lg-12 col-form-label"
                htmlFor="val-Attachment">
                Attachment
              </label>
              <div className="col-lg-12">
                <Controller
                  control={control}
                  name="attachmentPath"
                  defaultValue={null}
                  render={({ field, fieldState: { error } }) => {
                    return (
                      <Fragment>
                        <input
                          type="file"
                          className="form-control"
                          id="val-Attachment"
                          onChange={(e) => field.onChange(e.target.files[0])}
                        />
                        {!!error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </Fragment>
                    );
                  }}
                />
              </div>
            </div>
          </div>
          {/* action button  */}
          <div className="col-xl-12">
            <div className="form-group d-flex gap-2 mb-3 align-items-end">
              <button type="submit" className="btn btn-primary">
                {paymentReceivedDetailsLoading ? 'Submiting...' : 'Submit'}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  reset();
                }}>
                Reset
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentReceivedDetails;
