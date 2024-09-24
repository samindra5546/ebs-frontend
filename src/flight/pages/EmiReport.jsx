import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { reportDateFormatter } from '../../utilities/dateFormatter';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import ReportFilter from './ReportFilter';

const EmiReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const title = 'EMI Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetEmiReportExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'EmiReport',
      type: downloadType
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [`/api/Report/GetEmiReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`],
    {
      enabled: !!apiUrl,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  useEffect(() => {
    setClickedRowIndex(null);
  }, [allData?.data?.data]);

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'toDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999)
      }
    },
    {
      name: 'bankInfo',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          { id: 1, label: 'DBBL' },
          { id: 2, label: 'BKASH' }
        ]
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">EMI Report Filter</h4>
              </div>
              <div className="card-body">
                <ReportFilter
                  searchFields={searchFields}
                  reportDonwloadhandler={reportDonwloadhandler}
                  apiUrl={apiUrl}
                  setApiUrl={setApiUrl}
                />
              </div>
              {/* new filter end  */}
              {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
              {!allData?.data?.data && !apiUrl && (
                <div className="card-body">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr>
                        <th>SL No.</th>
                        <th>Transaction Date</th>
                        <th>Card Number</th>
                        <th>Cardholder Name</th>
                        <th>Tenure</th>
                        <th>Transaction Amount</th>
                        <th>Approval Code</th>
                        <th>Order ID</th>
                        <th>Mobile No</th>
                        <th>EMI Charge to</th>
                        <th>Issuing Bank</th>
                        <th>Merchant Name</th>
                        <th>Merchant Address</th>
                        <th>Remarks (if any)</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        <tbody>
                          {allData?.data?.data?.map((data, i) => (
                            <Fragment key={i + 1}>
                              <tr
                                onClick={() => handleClick(i)}
                                className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                <td>{(page - 1) * size + (i + 1)}</td>
                                <td>
                                  {reportDateFormatter(data?.transactionDate)}
                                </td>
                                <td>{data?.cardNumber}</td>
                                <td>{data?.cardholderName}</td>
                                <td>{data?.tenure}</td>
                                <td>{data?.transactionAmount}</td>
                                <td>{data?.approvalCode}</td>
                                <td>{data?.orderId}</td>
                                <td>{data?.mobileNo}</td>
                                <td>{data?.emiChargeTo}</td>
                                <td>{data?.issuingBank}</td>
                                <td>{data?.merchantName}</td>
                                <td>{data?.merchantAddress}</td>
                                <td>{data?.remarks}</td>
                              </tr>
                            </Fragment>
                          ))}
                        </tbody>
                      </>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default EmiReport;
