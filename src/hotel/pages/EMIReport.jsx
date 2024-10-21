import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { formatNum } from '../../utilities/helperUtils';
import TablePagination from '../../shared/components/table/CustomTablePaginations';
import CustomLoading from '../../shared/components/CustomLoading';
import PageTitle from '../../shared/components/Pagetitle';

import TableEmptyMessage from '../../shared/components/table/TableEmptyMessage';
import TableLoaderSkeleton from '../../shared/components/table/TableLoaderSkeleton';
// import { downloadExcelCsvFileGet } from '../helpers/downloadExelCsvFile';
import ReportFilter from './ReportFilter';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../shared/api/Mutations';
import { exportToExcelCsv } from '../../utilities/exportPdfUtils';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
const exampleJSON = [
  {
    id: 1,
    name: 'bank asia'
  },
  {
    id: 2,
    name: 'ab bank'
  }
];
const EMIReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    exportToExcelCsv({
      apiEndoint: `/api/v1/admin/generalReport/couponReport?Type=${downloadType}&${searchQuery}`,
      fileName: 'CouponReport',
      type: downloadType
    });
  };

  const { data = [] } = useGetQuery([
    '/api/CommonDropdown/DropdownForBankInfo'
  ]);

  const {
    mutate: postCouponReport,
    isLoading: allDataLoading,
    data: allData
  } = usePostMutation(`api/v1/admin/generalReport/couponReport`, {
    onSuccess: (response) => {
      console.log('Data received:', response);
      // Do something with the response, e.g., display success message
    },
    onError: (error) => {
      console.error('Error occurred:', error);
      // Handle the error, e.g., display an error message
    }
  });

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
      label: 'Bank',
      name: 'bankInfoId',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: exampleJSON
      }
    }
  ];
  const tableRef = useRef(null);

  return (
    <Fragment>
      <PageTitle activeMenu={'EMI-Report'} motherMenu="General-Reports" />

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
                postCouponReport={postCouponReport}
                isBank={true}
              />
            </div>
            {/* new filter end  */}
            {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
            {allData?.data && (
              <div className="card-body">
                <Table
                  ref={tableRef}
                  responsive
                  className="primary-table-bordered table-bordered">
                  <thead className="thead-primary">
                    {/* <tr>
                      <th colSpan={2}></th>
                      <th colSpan={3} className="text-center">
                        Booking
                      </th>
                      <th colSpan={3} className="text-center">
                        Ticket
                      </th>
                      <th colSpan={4}></th>
                    </tr> */}
                    <tr>
                      <th>SL No.</th>
                      <th>Coupon Type</th>
                      <th className="text-end">Coupon Code</th>
                      <th className="text-end">Booking Count</th>
                      <th className="text-end">Coupon Discount Amount</th>
                      <th className="text-end">
                        Special Coupon Discount Amount
                      </th>
                      {/* <th className="text-end">International</th>
                      <th className="text-end">Total</th>
                      <th className="text-end">Total Discount</th>
                      <th className="text-end">GMV</th>
                      <th className="text-end">Total Received</th>
                      <th className="text-end">Profit Or Loss</th> */}
                    </tr>
                  </thead>
                  {allDataLoading ? (
                    <TableLoaderSkeleton />
                  ) : (
                    <>
                      {allData?.data?.content?.length === 0 && (
                        <TableEmptyMessage />
                      )}
                      <tbody>
                        {allData?.data?.content?.map((data, i) => (
                          <Fragment key={i + 1}>
                            <tr
                              onClick={() => handleClick(i)}
                              className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                              <td>{(page - 1) * size + (i + 1)}</td>
                              <td>{data?.couponType}</td>
                              <td className="text-end">{data?.code}</td>
                              <td className="text-end">{data?.bookingCount}</td>
                              <td className="text-end">
                                {data?.couponDiscountAmount}
                              </td>
                              <td className="text-end">
                                {data?.specialCouponDiscountAmount}
                              </td>
                              {/*
                              <td className="text-end">
                                {data?.totalTicketInternational}
                              </td>
                              <td className="text-end">{data?.totalTicket}</td>
                              <td className="text-end">
                                {formatNum(data?.totalDiscount)}
                              </td>
                              <td className="text-end">
                                {formatNum(data?.gmv)}
                              </td>
                              <td className="text-end">
                                {formatNum(data?.totalReceived)}
                              </td>
                              <td className="text-end">
                                {formatNum(data?.profitOrLoss)}
                              </td> */}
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
    </Fragment>
  );
};
export default EMIReport;

