import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import {
  dateFormatter,
  getCurrentDateTime,
  timeFormatter
} from '../../../utilities/dateFormatter';
import TablePagination from '../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../components/SharedLayouts/TableLoaderSkeleton';
import { downloadExcelCsvFileGet } from '../../helpers/downloadExelCsvFile';
import { commaDate, commaText, commaTime } from '../../helpers/utilities';
import moment from 'moment';

const TicketIssueReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const title = 'Ticket Issue Report';
  const [apiUrl, setApiUrl] = useState('');

  const [downloadTypes] = useState([
    { id: 'excel', name: 'Excel' },
    { id: 'csv', name: 'CSV' }
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetTicketIssueReportExport?Type=${downloadType}&${apiUrl}`,
      fileName: 'TicketIssueReport',
      type: downloadType
    });
  };

  //getting report data
  const {
    isLoading: allDataLoading,
    data: allData,
    refetch
  } = useQuery(
    [
      `/api/Report/GetTicketIssueReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
    ],
    {
      enabled: !!apiUrl,
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const filter_schema = yup.object({
    fromDate: yup
      .string()
      .required('From date is required')
      .test('minToday', 'From date can not gretaer than today', (value) => {
        return moment(value).isSameOrBefore(moment(), 'day');
      }),
    toDate: yup
      .string()
      .required('To date is required')
      .test(
        'minFromDate',
        'To date can not gretaer than from date',
        (value, schema) => {
          if (!schema?.parent?.fromDate) return true;
          return moment(value).isSameOrAfter(moment(schema?.parent?.fromDate));
        }
      )
  });

  //  Hook form for  validation  and  form  handling //
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(filter_schema)
  });

  //onSubmit
  const onSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (searchQuery) {
      setApiUrl(searchQuery);
    }
  };

  const paxLength = allData?.data?.data?.map((data) => data.paxInfoList.length);

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header">
              <h4 className="card-title">Ticket Issue Report Filter</h4>
              <div className="form-group  d-flex gap-2">
                <div className="">
                  <select
                    className="form-select"
                    id="downloadType"
                    name="downloadType"
                    disabled={!allData?.data?.data}
                    value={''}
                    onChange={(e) => {
                      reportDonwloadhandler(e.target.value);
                    }}>
                    <option value={''} hidden>
                      Download As
                    </option>
                    {downloadTypes?.map(({ name = '', id = '' }) => (
                      <option value={id} key={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    {/* from date  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="fromDate">
                          From Date
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-12">
                          <DatePickerController
                            name="fromDate"
                            control={control}
                            max={getCurrentDateTime()}
                          />
                        </div>
                      </div>
                    </div>
                    {/* To date  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="toDate ">
                          To Date
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-12">
                          <DatePickerController
                            name="toDate"
                            control={control}
                            min={watch('fromDate')}
                            max={getCurrentDateTime()}
                          />
                        </div>
                      </div>
                    </div>
                    {/* Booking ID   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="bookingId">
                          Booking ID
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="bookingId"
                            name="bookingId"
                            placeholder="Enter Booking ID"
                            {...register('bookingId')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bookingId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* User ID   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="userId">
                          User ID
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="userId"
                            name="userId"
                            placeholder="Enter User ID"
                            {...register('userId')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.userId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Ticket Number   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="ticketNumber">
                          Ticket Number
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="ticketNumber"
                            name="ticketNumber"
                            placeholder="Enter Ticket Number"
                            {...register('ticketNumber')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.ticketNumber?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Airline PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="airlinePNR">
                          Airline PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="airlinePNR"
                            name="airlinePNR"
                            placeholder="Enter Airline PNR"
                            {...register('airlinePNR')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.airlinePNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Supplier PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="supplierPNR">
                          Supplier PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="supplierPNR"
                            name="supplierPNR"
                            placeholder="Enter Supplier PNR"
                            {...register('supplierPNR')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.supplierPNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* action button  */}
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-12  d-flex justify-content-center align-items-center flex-wrap  gap-1 ">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={apiUrl && allDataLoading}
                          onClick={() => allData?.data?.data && refetch()}>
                          {apiUrl && allDataLoading ? 'Searching...' : 'Search'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            reset();
                            setApiUrl('');
                          }}>
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
            {/* new filter end  */}
            <div className="card-body">
              {allData?.data?.data && apiUrl && (
                <Fragment>
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                        <td rowSpan={3}>SL</td>
                        <td colSpan={2}>Sales Details</td>
                        <td colSpan={4}>User Info</td>
                        <td colSpan={14}>Ticket Info</td>
                        <td colSpan={6}>Passenger Info</td>
                        <td colSpan={15}>Flight Info</td>
                      </tr>
                      <tr>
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
                        <th rowSpan={2}>Sub Total Per Ticket</th>
                        <th rowSpan={2}>Sub Total PNR</th>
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
                              <td rowSpan={paxLength[i] + 1}>
                                {(page - 1) * size + (i + 1)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.documentId}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.documentType}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userCode}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userName}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userMobile}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.userEmail}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.bookingId}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {dateFormatter(data?.postingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {timeFormatter(data?.postingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>{data?.user}</td>
                              <td rowSpan={paxLength[i] + 1}>
                                {dateFormatter(data?.bookingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {timeFormatter(data?.bookingDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {dateFormatter(data?.issueDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {timeFormatter(data?.issueDate)}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data?.tripType}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.supplierName}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.supplierType}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.supplierPNR}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.airlinePNR}
                              </td>
                              <td rowSpan={paxLength[i] + 1}>
                                {data.ticketCount}
                              </td>
                            </tr>
                            {data.paxInfoList.map((pax, index) => (
                              <tr key={index}>
                                {index === 0 ? (
                                  <>
                                    <td>{pax.ticketNumber}</td>
                                    <td>{pax.paxName}</td>
                                    <td>{pax.paxMobile}</td>
                                    <td>{pax.paxEmail}</td>
                                    <td>{pax.paxType}</td>
                                    <td>{pax.paxPassport}</td>
                                    <td
                                      rowSpan={paxLength[i] + 1}
                                      className="text-pre">
                                      {commaText(data?.routeDetails)}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.category}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.stopsOver}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.segmentCount}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.totalSegment}
                                    </td>
                                    <td
                                      rowSpan={paxLength[i] + 1}
                                      className="text-pre">
                                      {commaDate(data?.departureDate)}
                                    </td>
                                    <td
                                      rowSpan={paxLength[i] + 1}
                                      className="text-pre">
                                      {commaTime(data?.departureDate)}
                                    </td>
                                    <td
                                      rowSpan={paxLength[i] + 1}
                                      className="text-pre">
                                      {commaDate(data?.arrivalDate)}
                                    </td>
                                    <td
                                      rowSpan={paxLength[i] + 1}
                                      className="text-pre">
                                      {commaTime(data?.arrivalDate)}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.carrier}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.cabinClass}
                                    </td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data?.rbd}
                                    </td>
                                    <td>{pax.ticketStatus}</td>
                                    <td>{pax.subTotalPerTicket}</td>
                                    <td rowSpan={paxLength[i] + 1}>
                                      {data.subTotalPNR}
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td>{pax.ticketNumber}</td>
                                    <td>{pax.paxName}</td>
                                    <td>{pax.paxMobile}</td>
                                    <td>{pax.paxEmail}</td>
                                    <td>{pax.paxType}</td>
                                    <td>{pax.paxPassport}</td>
                                    <td>{pax.ticketStatus}</td>
                                    <td>{pax.subTotalPerTicket}</td>
                                  </>
                                )}
                              </tr>
                            ))}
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

export default TicketIssueReport;
