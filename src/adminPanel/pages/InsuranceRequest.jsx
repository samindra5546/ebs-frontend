import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { convertToTitleCase } from '../../utilities/helperUtils';
import InsuranceRequestTable from '../components/AdminPanel/InsuranceRequestTable';

const InsuranceRequest = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const [status, setStatus] = useState(2);

  //.........getting Transaction Posting Status Data.........//
  const { data: { data: transactionPostingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInsuranceRequestStatus'
  ]);

  const {
    data: { data: paymentTransactionData = {} } = {},
    isLoading: paymentTransactionLoading,
    refetch: refetchPaymentTransaction
  } = useQuery(
    [
      `/api/Insurance/GetAllTravelInsuranceRequest?PageNumber=${page}&PageSize=${size}&bookingId=${searchParam}`
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      }
    }
  );
  return (
    <>
      <PageTitle activeMenu="Insurance Request" motherMenu="Payment" />
      <div className="card">
        <div className="card-header d-flex justify-content-between gap-2">
          <h4 className="card-title">Insurance Request List</h4>
          <div className="d-flex gap-2 align-items-center flex-wrap">
            <div>
              <select
                className="form-select"
                id="val-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}>
                {transactionPostingStatusData?.length ? (
                  transactionPostingStatusData.map(
                    ({ name = '', id = 0, hidden = false }) => (
                      <option value={id} key={id} hidden={hidden}>
                        {convertToTitleCase(name)}
                      </option>
                    )
                  )
                ) : (
                  <option value="" disabled className="text-center">
                    No options available
                  </option>
                )}
              </select>
            </div>
            <TableSearchBar placeholderText={'Enter booking id'} />
          </div>
        </div>

        <div className="card-body table-container">
          <InsuranceRequestTable
            data={paymentTransactionData}
            dataLoading={paymentTransactionLoading}
            page={page}
            setPage={setPage}
            size={size}
            setSize={setSize}
            refetch={refetchPaymentTransaction}
          />
        </div>
      </div>
    </>
  );
};

export default InsuranceRequest;
