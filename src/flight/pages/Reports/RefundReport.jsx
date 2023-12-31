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
import { commaText } from '../../helpers/utilities';
import moment from 'moment';

const RefundReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const [apiUrl, setApiUrl] = useState('');

  const [downloadTypes] = useState([
    { id: 'excel', name: 'Excel' },
    { id: 'csv', name: 'CSV' }
  ]);

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFileGet({
      apiEndoint: `/api/Report/GetRefundReportExport?Type=${downloadType}&${apiUrl}`,
      fileName: 'RefundReport',
      type: downloadType
    });
  };

  //getting report data
  const { isLoading: allDataLoading, data: allData } = useQuery(
    [
      `/api/Report/GetRefundReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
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
    watch,
    control,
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
      <PageTitle activeMenu="Refund Report" motherMenu="Reports" />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* new filter start  */}
            <div className="card-header ">
              <h4 className="card-title">Refund Report Filter</h4>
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
            {/* new filter end  */}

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
                        <td colSpan={3}>Route</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={3}>Refund Posting Date &amp; Time</td>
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
                        <th>Departure City</th>
                        <th>Arrival City</th>
                        <th>Details</th>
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
                        <th>Offer Discount</th>
                        <th>Special Discount</th>
                        <th>Public Net Fare</th>
                        <th>Refunded Price</th>
                        <th>Public Refund Penalty</th>
                        <th>FirstTrip Service Charge for Refund</th>
                        <th> Other Charges for Refund</th>
                        <th>Total Refund Value</th>
                        <th>Refund Type</th>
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
                              <td>{data?.departureCity}</td>
                              <td>{data?.arrivalCity}</td>
                              <td className="text-pre">
                                {commaText(data?.route)}
                              </td>
                              <td className="text-pre">
                                {dateFormatter(data?.departureDate)}
                              </td>
                              <td className="text-pre">
                                {timeFormatter(data?.departureDate)}
                              </td>
                              <td className="text-pre">
                                {dateFormatter(data?.arrivalDate)}
                              </td>
                              <td className="text-pre">
                                {timeFormatter(data?.arrivalDate)}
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
                              <td>
                                {data?.base?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.tax?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.publicGrossFare?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.addOns?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.offerDiscount?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.specialDiscount?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.publicNetFare?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.refundPrice?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>
                                {data?.publicRefundPenalty?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.firstTripServiceChargeforRefund?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.otherChargesforRefund?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>
                                {data?.totalRefundValue?.toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </td>
                              <td>{data?.refundType}</td>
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

export default RefundReport;
