import React, { useState } from 'react';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import TransactionReportFilter from '../../../components/reports/TransactionFilter/TransactionReportFilter';
import TransactionReportsTable from '../../../components/reports/TransactionReports/TransactionReportsTable';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';
import { useQuery } from '@tanstack/react-query';

const TransactionReports = () => {
  const { REPORT_TITLE_TXT, TRANSACTION_TXT } = BREADCRUMB_TEXT.report;
  const [query, setQuery] = useState('');

  const { page, size, setPage, setSize, rollbackPageByRecords } =
    useAccUrlPagination();

  // getting All data
  const {
    isLoading: transactionReportsLoading,
    data: transactionReportsData = {}
  } = useQuery(
    [
      `/api/Report/TransactionSummary?PageNumber=${page}&PageSize=${size}&${query}`,
      query
    ],

    {
      cacheTime: 0,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  return (
    <>
      <PageTitle
        activeMenu={TRANSACTION_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRANSACTION_TXT}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Transaction Report</h4>
            </div>
            <div className="card-body">
              <TransactionReportFilter setQuery={setQuery} />
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Transaction List</h4>
            </div>
            <div className="card-body">
              {transactionReportsData?.data ? (
                <TransactionReportsTable
                  data={transactionReportsData?.data}
                  dataLoading={transactionReportsLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                />
              ) : (
                <div className="alert alert-info" role="alert">
                  <p className="m-0 text-success text-center fs-5">
                    Please filter to view <strong>transaction</strong> data
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransactionReports;
