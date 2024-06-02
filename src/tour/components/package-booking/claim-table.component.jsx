import React from 'react';
import { Table } from 'react-bootstrap';
import TableEmptyMessage from '../common/table/TableEmptyMessage';
import TableLoaderSkeleton from '../common/table/TableLoaderSkeleton';

export const ClaimTable = ({
  tableData,
  claimAmount,
  setClaimAmount = () => {},
  clientPaymentFetchLoading
}) => {
  return (
    <div className="mt-3">
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" style={{ width: '24%' }}>
              Total Service Amount
            </th>
            <th scope="col" style={{ width: '24%' }}>
              Total Paid
            </th>
            <th scope="col" style={{ width: '24%' }}>
              Total Due
            </th>
            <th scope="col" className="text-center" style={{ width: '24%' }}>
              Claim Amount
            </th>
          </tr>
        </thead>

        {clientPaymentFetchLoading ? (
          <TableLoaderSkeleton rowCount={1} />
        ) : (
          <tbody>
            {![tableData]?.length ? (
              <TableEmptyMessage />
            ) : (
              tableData?.map((item, idx) => {
                const { totalServiceAmount, totalPaid, totalDue } = item || {};
                return (
                  <tr key={idx}>
                    <td>{totalServiceAmount}</td>
                    <td>{totalPaid}</td>
                    <td>{totalDue}</td>
                    <td>
                      <input
                        className="form-control"
                        type="number"
                        step={1}
                        placeholder="Enter claim amount"
                        value={claimAmount}
                        onChange={(e) => setClaimAmount(e.currentTarget.value)}
                      />
                      {claimAmount > tableData[0]?.totalDue ? (
                        <p className="text-danger m-0">
                          Claim amount must not exceed total due
                        </p>
                      ) : null}
                      {claimAmount && claimAmount <= 0 ? (
                        <p className="text-danger m-0">
                          A valid claim amount is required
                        </p>
                      ) : null}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>
    </div>
  );
};

