import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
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

const ReissueReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const [apiUrl, setApiUrl] = useState('');

  const [downloadTypes] = useState([
    { id: 'excel', name: 'Excel' },
    { id: 'csv', name: 'CSV' }
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetReissueReportExport?Type=${downloadType}&${apiUrl}`,
      fileName: 'ReIssueReport',
      type: downloadType
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [
      `/api/Report/GetReissueReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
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

  return (
    <Fragment>
      <PageTitle activeMenu="Reissue Report" motherMenu="Reports" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header ">
              <h4 className="card-title">ReIssue Report Filter</h4>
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

                    {/* Reissue Airline PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="reissueAirlinePNR">
                          Reissue Airline PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="reissueAirlinePNR"
                            name="reissueAirlinePNR"
                            placeholder="Enter ReissueAirline PNR"
                            {...register('reissueAirlinePNR')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.reissueAirlinePNR?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Reissue Supplier PNR   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="reissueSupplierPNR">
                          Reissue Supplier PNR
                        </label>
                        <div className="col-lg-12">
                          <input
                            type="text"
                            className="form-control"
                            id="reissueSupplierPNR"
                            name="reissueSupplierPNR"
                            placeholder="Enter Reissue Supplier PNR"
                            {...register('reissueSupplierPNR')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.reissueSupplierPNR?.message}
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
                          disabled={apiUrl && allDataLoading}>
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

            <div className="card-body">
              {allData?.data?.data && apiUrl && (
                <Fragment>
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                        <td colSpan={2}></td>
                        <td className="frozen-column"></td>
                        <td colSpan={4}></td>
                        <td colSpan={2}>Booking Date &amp; Time</td>
                        <td colSpan={2}>Issue Date &amp; Time</td>
                        <td></td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={12}></td>
                        <td colSpan={2}>Booking Date & Time</td>
                        <td colSpan={2}>Issue Date & Time</td>
                        <td colSpan={3}>Re-Issue Route</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th style={{ position: 'sticky', left: '0' }}>
                          User Name
                        </th>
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
                        <th>Trip Type</th>
                        <th>Carrier</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Public Gross Fare</th>
                        <th>Total Add-On Charge</th>
                        <th>Previous Sub-Total</th>
                        <th>Offer Discount</th>
                        <th>Special Discount</th>
                        <th>Public Net Fare</th>
                        <th>Reissue Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Departure City</th>
                        <th>Arrival City</th>
                        <th>Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Re-issue Type</th>
                        <th>Segment Count</th>
                        <th>Airline</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Re-issued Public Gross Fare</th>
                        <th>Reissued Add-ons</th>
                        <th>Reissued Sub-Total</th>
                        <th>Public Price Difference</th>
                        <th>Total Re-Issue Penalty</th>
                        <th>FirstTrip Service Charge for Re-Issue</th>
                        <th>Other Charges for Re-Issue</th>
                        <th>Re-Issue Invoice Amount</th>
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
                              <td className="frozen-column">
                                {data?.userName}
                              </td>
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
                              <td>{data?.tripType}</td>
                              <td>{data?.carrier}</td>
                              <td>{data?.supplier}</td>
                              <td>{data?.airLinePNR}</td>
                              <td>{data?.supplierPNR}</td>
                              <td>
                                {data?.publicGrossFare
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })}
                              </td>
                              <td>
                                {data?.totalAddOnCharge
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })}
                              </td>
                              <td>
                                {data?.previousSubTotal
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })}
                              </td>
                              <td>
                                {data?.offerDiscount
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })}
                              </td>
                              <td>
                                {data?.specialDiscount
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })}
                              </td>
                              <td>
                                {data?.publicNetFare
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })
                                  ?.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  })}
                              </td>
                              <td>{data?.reissueTicketNumber}</td>
                              <td>{dateFormatter(data?.reissueBookingDate)}</td>
                              <td>{timeFormatter(data?.reissueBookingDate)}</td>
                              <td>{dateFormatter(data?.reissueIssueDate)}</td>
                              <td>{timeFormatter(data?.reissueIssueDate)}</td>
                              <td>{data?.reissueDepartureCity}</td>
                              <td>{data?.reissueArrivalCity}</td>
                              <td>{data?.reissueRouteDetails}</td>
                              <td>
                                {dateFormatter(data?.reissueDepartureDate)}
                              </td>
                              <td>
                                {timeFormatter(data?.reissueDepartureDate)}
                              </td>
                              <td>{dateFormatter(data?.reissueArrivalDate)}</td>
                              <td>{timeFormatter(data?.reissueArrivalDate)}</td>
                              <td>{data?.reissueTripType}</td>
                              <td>{data?.reissueSegmentCount}</td>
                              <td>{data?.reissueAirline}</td>
                              <td>{data?.reissueSupplier}</td>
                              <td>{data?.reissueAirLinePNR}</td>
                              <td>{data?.reissueSupplierPNR}</td>
                              <td>
                                {data?.reissuedPublicGrossFare?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.reissuedAddOns?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.reissuedSubTotal?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.publicPriceDifference?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.totalReIssuePenalty?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.firstTripServiceChargeforReIssue?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.otherChargesforReIssue?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.reIssueInvoiceAmount?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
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

export default ReissueReport;
