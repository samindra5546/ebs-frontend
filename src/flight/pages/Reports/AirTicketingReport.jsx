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
import { formatNum } from '../../../utilities/helperUtils';
import TablePagination from '../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../components/SharedLayouts/TableLoaderSkeleton';
import { downloadExcelCsvFileGet } from '../../helpers/downloadExelCsvFile';
import { commaDate, commaText, commaTime } from '../../helpers/utilities';
import ReportFilter from './ReportFilter';

const AirTicketingReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const title = 'Air Ticketing Report';
  const [apiUrl, setApiUrl] = useState('');

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetAirTicketingReportExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'AirTicketingReport',
      type: downloadType
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [
      `/api/Report/GetAirTicketingReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
    ],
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
      <PageTitle motherMenu="Reports" activeMenu={title} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header ">
              <h4 className="card-title">Air Ticketing Report Filter</h4>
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
                        <td colSpan={2}></td>
                        <td colSpan={2}>Booking Date &amp; Time</td>
                        <td colSpan={2}>Issue Date &amp; Time</td>
                        <td colSpan={2}>Cancel Date &amp; Time</td>
                        <td colSpan={2}>Reissue Date &amp; Time</td>
                        <td colSpan={2}>Refund Date &amp; Time</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={9}></td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th>Pax Name</th>
                        <th>Booking ID</th>
                        <th>Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Route</th>
                        <th>Category</th>
                        <th>Supplier PNR</th>
                        <th>Airline PNR</th>
                        <th>Carrier</th>
                        <th>Public Base Fare</th>
                        <th>Tax</th>
                        <th>Public Gross Fare</th>
                        <th>Ticket Status</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <tbody>
                        {allData?.data?.data.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        {allData?.data?.data.map((data, i) => (
                          <Fragment key={i}>
                            <tr>
                              <td>{(page - 1) * size + (i + 1)}</td>
                              <td>{data?.userCode}</td>
                              <td>{data?.paxName}</td>
                              <td>{data?.bookingId}</td>
                              <td>{data?.ticketNumber}</td>
                              <td>{dateFormatter(data?.bookingDate)}</td>
                              <td>{timeFormatter(data?.bookingDate)}</td>
                              <td>{dateFormatter(data?.issueDate)}</td>
                              <td>{timeFormatter(data?.issueDate)}</td>
                              <td>{dateFormatter(data?.cancelationDate)}</td>
                              <td>{timeFormatter(data?.cancelationDate)}</td>
                              <td>{dateFormatter(data?.reissueDate)}</td>
                              <td>{timeFormatter(data?.reissueDate)}</td>
                              <td>{dateFormatter(data?.refundDate)}</td>
                              <td>{timeFormatter(data?.refundDate)}</td>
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
                              <td className="text-pre">
                                {commaText(data?.route)}
                              </td>
                              <td>{data?.category}</td>
                              <td>{data?.supplierPNR}</td>
                              <td>{data?.airLinePNR}</td>
                              <td>{data?.carrier}</td>
                              <td>{formatNum(data?.baseFare)}</td>
                              <td>{formatNum(data?.tax)}</td>
                              <td>{formatNum(data?.grossFare)}</td>
                              <td>{data?.ticketStatus}</td>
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

export default AirTicketingReport;
