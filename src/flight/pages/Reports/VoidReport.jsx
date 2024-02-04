import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import {
  dateFormatter,
  getCurrentDateTime,
  timeFormatter
} from '../../../utilities/dateFormatter';
import { convertToTitleCase, formatNum } from '../../../utilities/helperUtils';
import TablePagination from '../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../components/SharedLayouts/TableLoaderSkeleton';
import { downloadExcelCsvFileGet } from '../../helpers/downloadExelCsvFile';
import { commaDate, commaText, commaTime } from '../../helpers/utilities';
import ReportFilter from './ReportFilter';

const VoidReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const [apiUrl, setApiUrl] = useState('');

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, apiUrl) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetVoidReportExport?Type=${downloadType}&${apiUrl}`,
      fileName: 'VoidReport',
      type: downloadType
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [`/api/Report/GetVoidReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`],
    {
      enabled: !!apiUrl,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: getCurrentDateTime()
      }
    },
    {
      name: 'toDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: moment().format('YYYY-MM-DD 23:59')
      }
    },
    {
      name: 'bookingId'
    },
    {
      name: 'userId'
    },
    {
      name: 'ticketNumber'
    },
    {
      name: 'airlinePNR'
    },
    {
      name: 'supplierPNR'
    }
  ];
  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={'Void Report'} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header ">
              <h4 className="card-title">Void Report Filter</h4>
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

            <div className="card-body">
              {allData?.data?.data && apiUrl && (
                <Fragment>
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr
                        className="text-white"
                        style={{
                          whiteSpace: 'nowrap',
                          fontWeight: 'bold',
                          backgroundColor: '#824dff'
                        }}>
                        <td colSpan={2}></td>
                        <td></td>
                        <td colSpan={4}></td>
                        <td colSpan={2}>Booking Date &amp; Date</td>
                        <td colSpan={2}>Issue Date &amp; Date</td>
                        <td></td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={3}>Refund Posting Date &amp; Time</td>
                        <td colSpan={24}></td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th>User Name</th>
                        <th>Booking ID</th>
                        <th>Pax Name</th>
                        <th>Pax Type</th>
                        <th>Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Route Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Admin User</th>
                        <th>Segment</th>
                        <th>Trip Type</th>
                        <th>Category</th>
                        <th>Refund Route</th>
                        <th>Refund Segment</th>
                        <th>Airline</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Public Base Fare</th>
                        <th>Tax</th>
                        <th>Public Gross Fare</th>
                        <th>Add-Ons</th>
                        <th>Convenience Charge</th>
                        <th>Dynamic Discount</th>
                        <th>Coupon Discount</th>
                        <th>Special Coupon Discount</th>
                        <th>Public Net Fare</th>
                        <th>Refunded Price</th>
                        <th>Public Refund Penalty</th>
                        <th>FirstTrip Service Charge for Refund</th>
                        <th> Other Charges for Refund</th>
                        <th>Total Refund Value</th>
                        <th>Ticket Status</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <tbody>
                        {allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        {allData?.data?.data?.map((data, i) => (
                          <Fragment key={i}>
                            <tr>
                              <td>{(page - 1) * size + (i + 1)}</td>
                              <td>{data?.userCode}</td>
                              <td>{data?.userName}</td>
                              <td>{data?.bookingId}</td>
                              <td>{data?.leadPax}</td>
                              <td>{data?.paxType}</td>
                              <td>{data?.ticketNumber}</td>
                              <td>{dateFormatter(data?.bookingDate)}</td>
                              <td>{timeFormatter(data?.bookingDate)}</td>
                              <td>{dateFormatter(data?.issueDate)}</td>
                              <td>{timeFormatter(data?.issueDate)}</td>
                              <td className="text-pre">
                                {commaText(data?.route)}
                              </td>
                              <td className="text-pre">
                                {commaDate(data?.departureDate)}
                              </td>
                              <td className="text-pre">
                                {commaTime(data?.departureDate)}
                              </td>
                              <td className="text-pre">
                                {commaDate(data?.arrivalDate)}
                              </td>
                              <td className="text-pre">
                                {commaTime(data?.arrivalDate)}
                              </td>
                              <td>{dateFormatter(data?.refundPostingDate)}</td>
                              <td>{timeFormatter(data?.refundPostingDate)}</td>
                              <td>{data?.adminUser}</td>
                              <td>{data?.segment}</td>
                              <td>{data?.tripType}</td>
                              <td>{data?.category}</td>
                              <td>{data?.refundRoute}</td>
                              <td>{data?.refundSegment}</td>
                              <td>{data?.airline}</td>
                              <td>{data?.supplier}</td>
                              <td>{data?.airLinePNR}</td>
                              <td>{data?.supplierPNR}</td>
                              <td>{formatNum(data?.publicBaseFare)}</td>
                              <td>{formatNum(data?.tax)}</td>
                              <td>{formatNum(data?.publicGrossFare)}</td>
                              <td>{formatNum(data?.addOns)}</td>
                              <td>{formatNum(data?.convenienceCharge)}</td>
                              <td>{formatNum(data?.dynamicDiscount)}</td>
                              <td>{formatNum(data?.couponDiscount)}</td>
                              <td>{formatNum(data?.specialCouponDiscount)}</td>
                              <td>{formatNum(data?.publicNetFare)}</td>
                              <td>{formatNum(data?.refundPrice)}</td>
                              <td>{formatNum(data?.publicRefundPenalty)}</td>
                              <td>
                                {formatNum(
                                  data?.firstTripServiceChargeforRefund
                                )}
                              </td>
                              <td>{formatNum(data?.otherChargesforRefund)}</td>
                              <td>{formatNum(data?.totalRefundValue)}</td>
                              <td>{convertToTitleCase(data?.ticketStatus)}</td>
                            </tr>
                          </Fragment>
                        ))}
                      </tbody>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  />
                </Fragment>
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default VoidReport;
