import React from 'react';
import { Table } from 'react-bootstrap';
import * as yup from 'yup';
import PermissionWrapper from '../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import TextInputController from '../../../../../common/components/FormComponents/TextInputController';
import useValidatedForm from '../../../../../common/hooks/useValidatedForm';
import { GroupFareComponentCode } from '../../../../../constants/PermissionComponentCode';
import CustomLoading from '../../../../../flight/components/SharedLayouts/CustomLoading';
import useGroupFareCreate from '../../../../hooks/useGroupFareCreate';

const BOOKING_CANCELED_STATUS = 3;

const PaymentClaimForm = ({
  bookingInfo = {},
  bookingInfoLoading = false,
  bookingInfoRefetch = () => {},
  paymentHistoryRefetch = () => {}
}) => {
  const claimCreateSchema = yup
    .object()
    .shape({
      claimAmount: yup
        .number()
        .typeError('The field cannot be left blank.')
        .min(1, 'The field cannot be less than 1.')
        .max(
          bookingInfo?.totalDueAmount,
          'The field cannot be more than total due amount.'
        )
        .max(99999999, 'The field cannot be more than 8 digit.')
        .required('The field cannot be left blank.')
    })
    .required();

  const { control, handleSubmit, reset } = useValidatedForm(claimCreateSchema);

  const { mutate: claimCreateMutation, isLoading: claimCreateMutationLoading } =
    useGroupFareCreate({
      endpoint: '/api/Booking/PaymentClaimAdd',
      onSuccess: () => {
        bookingInfoRefetch();
        paymentHistoryRefetch();
        reset();
      }
    });

  const onFormSubmit = (data) => {
    const payload = {
      bookingId: bookingInfo?.id,
      claimAmount: data.claimAmount
    };

    claimCreateMutation(payload);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4 className="card-title">Group Fare Payment Claim</h4>
      </div>
      <div className="card-body">
        {bookingInfoLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <div>
            <form onSubmit={handleSubmit(onFormSubmit)}>
              <Table
                responsive
                className="primary-table-bordered table-bordered mt-2">
                <thead className="thead-primary">
                  <tr>
                    <th scope="col" className="w-25">
                      Total Service Amount
                    </th>
                    <th scope="col" className="w-25">
                      Total Paid
                    </th>
                    <th scope="col" className="w-25">
                      Total Due
                    </th>
                    <th scope="col" className="w-25">
                      Claim Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{bookingInfo?.netInvoiceAmount}</td>
                    <td>{bookingInfo?.totalPaidAmount}</td>
                    <td>{bookingInfo?.totalDueAmount}</td>
                    <td>
                      <PermissionWrapper
                        componentCode={
                          GroupFareComponentCode.GFPaymentClaimAdd
                        }>
                        <TextInputController
                          control={control}
                          name="claimAmount"
                          type="number"
                        />
                      </PermissionWrapper>
                    </td>
                  </tr>
                </tbody>
              </Table>
              <PermissionWrapper
                componentCode={GroupFareComponentCode.GFPaymentClaimAdd}>
                <div className="d-flex justify-content-end">
                  <div className="d-flex gap-3">
                    <button
                      className="btn btn-primary"
                      type="submit"
                      disabled={
                        claimCreateMutationLoading ||
                        bookingInfo?.bookingStatus === BOOKING_CANCELED_STATUS
                      }>
                      Save
                    </button>
                    <button
                      className="btn btn-danger"
                      type="button"
                      disabled={
                        bookingInfo?.bookingStatus === BOOKING_CANCELED_STATUS
                      }
                      onClick={() => reset()}>
                      Reset
                    </button>
                  </div>
                </div>
              </PermissionWrapper>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentClaimForm;
