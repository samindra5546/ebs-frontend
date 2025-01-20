import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import {
  reportDateFormatter,
  timeFormatter
} from '../../utilities/dateFormatter';
import { formatNum } from '../../utilities/helperUtils';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { commaDate, commaText, commaTime } from '../helpers/utilities';
import ReportFilter from './ReportFilter';
import dummyData from "./dummyData.json";

function IssueReissueReport() {
  const { page, size } = useUrlPagination();

  const title = 'Issue Reissue Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download exel/CSV file handler
  // const reportDownloadHandler = (downloadType, searchQuery) => {
  //   downloadExcelCsvFileGet({
  //     apiEndoint: `/api/Report/write-endpoint-here?Type=${downloadType}&${searchQuery}`,
  //     fileName: 'IssueReissueReport',
  //     type: downloadType
  //   });
  // };

  //getting report data
  // const {
  //   mutate,
  //   isLoading: allDataLoading,
  //   data: { data: allData } = {}
  // } = useMutation(() =>
  //   flightAPI.get(
  //     `/api/Report/write-endpoint-here?PageNumber=${page}&PageSize=${size}&${apiUrl}`
  //   )
  // );

  // useEffect(() => {
  //   !!apiUrl && mutate();
  // }, [page, size, mutate]);

  // useEffect(() => {
  //   setClickedRowIndex(null);
  // }, [allData?.data?.data]);

  // const passengerLength = allData?.data?.data?.map((data) => data.passengerInfoList.length);
  const allDataLoading = false;
  const passengerLength = [dummyData]?.map(
    (data) => data?.passengerDetails?.length
  );
  console.log('d.data: ', dummyData);
  console.log('pas: ', dummyData?.passengerDetails);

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

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">Issue Reissue Report Filter</h4>
              </div>
              <div className="card-body">
                <ReportFilter
                  searchFields={searchFields}
                  // reportDownloadHandler={reportDownloadHandler}
                  setApiUrl={setApiUrl}
                  // mutate={mutate}
                />
              </div>
              {/* new filter end  */}
              {/* {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />} */}
              {dummyData && apiUrl && (
                <div className="card-body">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr
                        className="text-white bg-primary"
                        style={{
                          whiteSpace: 'nowrap',
                          fontWeight: 'bold'
                        }}>
                        <td></td>
                        <td colSpan={2}>Sales Details</td>
                        <td colSpan={4}>User Info</td>
                        <td colSpan={14}>Ticket Info</td>
                        <td colSpan={6}>Passenger Info</td>
                        <td colSpan={13}>Flight Info</td>
                        <td rowSpan={3}>Base Fare</td>
                        <td rowSpan={3}>Tax</td>
                        <td colSpan={14}>Purchase</td>
                        <td colSpan={27}>Sales</td>
                      </tr>
                      <tr>
                        <th rowSpan={2}>SL</th>
                        <th rowSpan={2}>Document ID</th>
                        <th rowSpan={2}>Invoice Type</th>
                        <th rowSpan={2}>User ID</th>
                        <th rowSpan={2}>User Name</th>
                        <th rowSpan={2}>User Mobile</th>
                        <th rowSpan={2}>User Email</th>
                        <th rowSpan={2}>Booking ID</th>
                        <th colSpan={3}>Posting Info</th>
                        <th colSpan={2}>Booking Date &amp; Time</th>
                        <th colSpan={2}>Issue Date &amp; Time</th>
                        <th rowSpan={2}>Trip Type</th>
                        <th colSpan={2}>Supplier Info</th>
                        <th rowSpan={2}>Supplier PNR</th>
                        <th rowSpan={2}>Airline PNR</th>
                        <th rowSpan={2}>Ticket Count</th>
                        <th rowSpan={2}>E-Ticket Number</th>
                        <th rowSpan={2}>Name</th>
                        <th rowSpan={2}>Mobile</th>
                        <th rowSpan={2}>Email</th>
                        <th rowSpan={2}>Type</th>
                        <th rowSpan={2}>Passport/Docs</th>
                        <th rowSpan={2}>Route</th>
                        <th rowSpan={2}>Category</th>
                        <th rowSpan={2}>Stops Over</th>
                        <th rowSpan={2}>Segment Count</th>
                        <th rowSpan={2}>Total Segment</th>
                        <th colSpan={2}>All Departures</th>
                        <th colSpan={2}>All Arrivals</th>
                        <th rowSpan={2}>Carrier</th>
                        <th rowSpan={2}>Cabin Class</th>
                        <th rowSpan={2}>RBD</th>
                        <th rowSpan={2}>Ticket Status</th>
                        <th rowSpan={2}>Price Adjustment</th>
                        <th rowSpan={2}>Penalty</th>
                        <th rowSpan={2}>AIT</th>
                        <th rowSpan={2}>Airline Commission</th>
                        <th colSpan={7}>Ancillary Services</th>
                        <th rowSpan={2}>Gateway charge</th>
                        <th rowSpan={2}>EMI Charge</th>
                        <th rowSpan={2}>Purchase Price</th>
                        <th rowSpan={2}>Price Adjustment</th>
                        <th rowSpan={2}>Penalty</th>
                        <th rowSpan={2}>AIT</th>
                        <th colSpan={7}>Ancillary Services</th>

                        <th rowSpan={2}>Dynamic Discount Code</th>
                        <th rowSpan={2}>Dynamic Discount Amount</th>
                        <th rowSpan={2}>Coupon Discount Code</th>
                        <th rowSpan={2}>Coupon Discount Amount</th>
                        <th rowSpan={2}>Special Coupon Code</th>
                        <th rowSpan={2}>Special Coupon Amount</th>

                        <th rowSpan={2}>Markup Amount</th>
                        <th rowSpan={2}>Service Charge Amount (re-issue)</th>
                        <th rowSpan={2}>Other Charges</th>
                        <th rowSpan={2}>Convenience Fee</th>
                        <th rowSpan={2}>EMI Charge</th>
                        <th rowSpan={2}>Sales Amount</th>

                        <th rowSpan={2}>Transaction ID</th>
                        <th rowSpan={2}>Transaction Date</th>
                        <th rowSpan={2}>Gateway Card</th>
                        <th rowSpan={2}>No/Mobile No</th>
                        <th rowSpan={2}>Transaction Amount</th>
                      </tr>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>User</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Supplier Name</th>
                        <th>Supplier Type</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Baggage</th>
                        <th>Meals/Food</th>
                        <th>Seat</th>
                        <th>Wheel Chair</th>
                        <th>Insurance Fee</th>
                        <th>Baggage protection</th>
                        <th>ESIM Services</th>
                        <th>Baggage</th>
                        <th>Meals/Food</th>
                        <th>Seat</th>
                        <th>Wheel Chair</th>
                        <th>Insurance Fee</th>
                        <th>Baggage protection</th>
                        <th>ESIM Services</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {/* {!allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )} */}
                        <tbody>
                          {[dummyData]?.map((data, i) => (
                            <Fragment key={i + 1}>
                              <tr
                                onClick={() => handleClick(i)}
                                className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {(page - 1) * size + (i + 1)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.documentId}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.documentType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userId}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userMobile}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userEmail}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.bookingId}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {reportDateFormatter(data?.postingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {timeFormatter(data?.postingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.postingUserName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {reportDateFormatter(data?.bookingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {timeFormatter(data?.bookingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {reportDateFormatter(data?.issueDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {timeFormatter(data?.issueDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.tripType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data.supplierName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data.supplierType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data.supplierPnr}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data.airlinePnr}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data.ticketCount}
                                </td>
                              </tr>
                              {data?.passengerDetails?.map(
                                (passenger, index) => (
                                  <tr
                                    key={index + 1}
                                    onClick={() => handleClick(i)}
                                    className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                    <>
                                      <td>{passenger.eTicketNumber}</td>
                                      <td>{passenger.passengerName}</td>
                                      <td>{passenger.passengerMobile}</td>
                                      <td>{passenger.passengerEmail}</td>
                                      <td>{passenger.passengerType}</td>
                                      <td>{passenger.passengerPassport}</td>

                                      {passenger?.segmentDetails?.length >
                                        0 && (
                                        <SegmentDetailsViewer
                                          segmentDetails={
                                            passenger?.segmentDetails
                                          }
                                        />
                                      )}
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {commaDate(data?.departureDate)}
                                      </td>
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {commaTime(data?.departureDate)}
                                      </td>
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {commaDate(data?.arrivalDate)}
                                      </td>
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {commaTime(data?.arrivalDate)}
                                      </td>
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {data?.carrier}
                                      </td>
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {data?.cabinClass}
                                      </td>
                                      <td rowSpan={passengerLength[i] + 1}>
                                        {data?.rbd}
                                      </td>
                                      <td>{passenger.ticketStatus}</td>
                                      <td className="text-end">
                                        {formatNum(passenger.subTotalPerTicket)}
                                      </td>
                                      <td
                                        rowSpan={passengerLength[i] + 1}
                                        className="text-end">
                                        {formatNum(data.subTotalPNR)}
                                      </td>
                                    </>
                                  </tr>
                                )
                              )}
                            </Fragment>
                          ))}
                        </tbody>
                      </>
                    )}
                  </Table>

                  {/* <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  /> */}
                </div>
              )}
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
}

function SegmentDetailsViewer({ segmentDetails }) {
  return segmentDetails?.map((segment, segmentIndex) => (
    <Fragment key={segmentIndex}>
      <tr className="d-flex flex-column" rowSpan={segmentDetails?.length}>
        <td>{commaText(segment?.routeDetails)}</td>
      </tr>
      <tr className="d-flex flex-column" rowSpan={segmentDetails?.length}>
        <td>{segment?.category}</td>
      </tr>
      <tr className="d-flex flex-column" rowSpan={segmentDetails?.length}>
        <td>{segment?.routeDetails}</td>
      </tr>
      <tr className="d-flex flex-column" rowSpan={segmentDetails?.length}>
        <td>{segment?.stopsover}</td>
      </tr>
      <tr className="d-flex flex-column" rowSpan={segmentDetails?.length}>
        <td>{segment?.segmentCount}</td>
      </tr>
    </Fragment>
  ));
}

export default IssueReissueReport;










