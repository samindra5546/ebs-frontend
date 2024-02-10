import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import React, { Fragment, useEffect } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import Select from 'react-select';
import * as yup from 'yup';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import { getCurrentDateTime } from '../../../utilities/dateFormatter';
import { formatNum } from '../../../utilities/helperUtils';
import { validateDate } from '../../../utilities/validationUtils';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../components/SharedLayouts/TableLoaderSkeleton';
import { downloadExcelCsvFile } from '../../helpers/downloadExelCsvFile';
import useFlightCreate from '../../hooks/useFlightCreate';

const RBDWiseSalesReport = () => {
  //.........getting sector Type data.........//
  const { data: { data: sectorsData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //.........getting data low to high Type data.........//
  const { data: { data: lowToHighData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFilterTypes'
  ]);

  // POST search mutation
  const {
    mutate: allRBDReportsDataMutate,
    isLoading: allRBDReportsDataLoading,
    data: { data: allRBDReportsData = {} } = {},
    reset: queryReset
  } = useFlightCreate({
    endpoint: '/api/Report/GetRBDWiseSalesReport',
    onSuccess: () => {}
  });

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, donwloadPayload) => {
    downloadExcelCsvFile({
      payload: { ...donwloadPayload, type: downloadType },
      apiEndoint: '/api/Report/GetRBDWiseSalesReportExport',
      fileName: 'RBD_WiseSalesReports',
      type: downloadType
    });
  };

  const filter_schema = yup.object({
    fromDate: validateDate().required('From date is required'),
    toDate: validateDate()
      .required('To date is required')
      .min(yup.ref('fromDate'), 'To date must be greater than from date')
  });

  //  Hook form for  validation  and  form  handling //
  const { handleSubmit, reset, control, watch, setValue } = useForm({
    mode: 'all',
    resolver: yupResolver(filter_schema)
  });

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DD 00:00'),
    toDate: moment().format('YYYY-MM-DD 23:59')
  };

  useEffect(() => {
    if (typeof defaultValues === 'object') {
      Object.entries(defaultValues)?.map(([key, value]) => {
        setValue(key, value);
      });
    }
  }, []);

  //onSubmit
  const onSubmit = (data, e) => {
    const {
      fromDate = '',
      toDate = '',
      tripTypeIds = [],
      flightTypeIds = [],
      supplierIds = [],
      filterTypeId = null
    } = data;

    const payload = {
      pageNumber: 1,
      pageSize: 1,
      fromDate,
      toDate,
      tripTypeIds: tripTypeIds.map((item) => item.id),
      flightTypeIds: flightTypeIds.map((item) => item.id),
      supplierIds: supplierIds.map((item) => item.id),
      filterTypeId:
        filterTypeId !== undefined && filterTypeId !== null
          ? parseInt(filterTypeId)
          : null
    };

    if (fromDate && toDate) {
      const submitter = e?.nativeEvent?.submitter;

      if (submitter?.name === 'excel') {
        reportDonwloadhandler('excel', payload);
        return;
      }

      if (submitter?.name === 'csv') {
        reportDonwloadhandler('csv', payload);
        return;
      }

      allRBDReportsDataMutate(payload);
    }
  };

  const totalSalesAmount = allRBDReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainSalesAmount = data?.salesAmount;
      return sum + mainSalesAmount;
    },
    0
  );
  const totalSalesContribution = allRBDReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainSalesContribution = data?.salesContribution;
      return sum + mainSalesContribution;
    },
    0
  );
  const totalNumberOfTicket = allRBDReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainnumberOfTicket = data?.numberOfTicket;
      return sum + mainnumberOfTicket;
    },
    0
  );
  const totalSumOfTicketCount = allRBDReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainsumOfTicketCount = data?.sumOfTicketCount;
      return sum + mainsumOfTicketCount;
    },
    0
  );
  const grandTotalSegment = allRBDReportsData?.data?.data?.reduce(
    (sum, data) => {
      const maintotalSegment = data?.totalSegment;
      return sum + maintotalSegment;
    },
    0
  );

  return (
    <div>
      <PageTitle
        activeMenu={'RBD Wise Sales Reports'}
        motherMenu={'Sales Reports'}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header ">
              <h4 className="card-title">RBD Wise Sales Filter</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    {/* from date  */}
                    <div className="col-xl-3">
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
                    <div className="col-xl-3">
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
                    {/* sector / flighType  */}
                    <div className="col-xl-3">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="flightTypeIds">
                          Sector
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={'flightTypeIds'}
                            defaultValue={[]}
                            render={({ field }) => (
                              <Select
                                isMulti
                                menuShouldScrollIntoView
                                inputId={field?.name}
                                options={sectorsData}
                                getOptionLabel={(option) => option?.name}
                                getOptionValue={(option) => option?.id}
                                classNamePrefix="select"
                                placeholder="Select one or more"
                                {...field}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    {/* high/log // filterType  */}
                    <div className="col-xl-3">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="filterTypeId">
                          High/Low
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={'filterTypeId'}
                            defaultValue={[]}
                            render={({ field }) => (
                              <Select
                                menuShouldScrollIntoView
                                isClearable
                                inputId={'filterTypeId'}
                                options={lowToHighData}
                                getOptionLabel={(option) => option?.name}
                                getOptionValue={(option) => option?.id}
                                classNamePrefix="select"
                                placeholder="Select one or more"
                                value={
                                  field?.value === 0 || field?.value === 1
                                    ? {
                                        id: field?.value,
                                        name: lowToHighData?.find(
                                          (o) => o?.id === field?.value
                                        )?.name
                                      }
                                    : null
                                }
                                onChange={(value) => {
                                  field.onChange(value?.id);
                                }}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    {/* action button  */}
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-12  d-flex align-items-center flex-wrap gap-2 ">
                        <button
                          type="submit"
                          name="view"
                          className="btn btn-primary px-3"
                          disabled={allRBDReportsDataLoading}>
                          <FaEye style={{ fontSize: '17px', marginTop: -3 }} />
                          {allRBDReportsDataLoading ? ' Viewing...' : ' View'}
                        </button>
                        <button
                          type="submit"
                          name="excel"
                          className="btn btn-success px-3">
                          <MdFileDownload
                            style={{ fontSize: '18px', marginTop: -3 }}
                          />{' '}
                          Excel
                        </button>
                        <button
                          type="submit"
                          name="csv"
                          className="btn btn-success px-3">
                          <MdFileDownload
                            style={{ fontSize: '18px', marginTop: -3 }}
                          />
                          CSV
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger px-3"
                          onClick={() => {
                            queryReset();
                            reset({ ...defaultValues });
                          }}>
                          Reset
                        </button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {allRBDReportsData?.data?.data && (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered">
                  <thead className="thead-primary text-center">
                    <tr style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                      <th>Carrier</th>
                      <th>Cabin Class</th>
                      <th>RBD</th>
                      <th>Route</th>
                      <th>Sales</th>
                      <th>Sales Contribution</th>
                      <th>Number of Ticket</th>
                      <th>Sum of Ticket Count</th>
                      <th>Total Segment</th>
                    </tr>
                  </thead>
                  {allRBDReportsDataLoading ? (
                    <TableLoaderSkeleton />
                  ) : (
                    <tbody>
                      {allRBDReportsData?.data?.data?.length === 0 && (
                        <TableEmptyMessage />
                      )}
                      {allRBDReportsData?.data?.data?.map((data, i) => (
                        <Fragment key={i}>
                          <>
                            <tr className="fw-bold fs-5">
                              <td>{data?.airlinesCode}</td>
                              <td></td>
                              <td></td>
                              <td></td>
                              <td>{formatNum(data?.salesAmount)}</td>
                              <td>{data?.salesContribution?.toFixed(2)}%</td>
                              <td>{formatNum(data?.numberOfTicket)}</td>
                              <td>{data?.sumOfTicketCount?.toFixed(2)}%</td>
                              <td>{formatNum(data?.totalSegment)}</td>
                            </tr>
                            {data?.detailsListByCabinClass.map(
                              (details, idx) => (
                                <Fragment key={idx}>
                                  <>
                                    <tr className="fw-bold">
                                      <td></td>
                                      <td>{details.cabinClass}</td>
                                      <td></td>
                                      <td></td>
                                      <td>
                                        {details.salesAmount?.toLocaleString(
                                          'en-US',
                                          {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                          }
                                        )}
                                      </td>
                                      <td>
                                        {details.salesContribution?.toFixed(2)}%
                                      </td>
                                      <td>
                                        {details.numberOfTicket?.toLocaleString(
                                          'en-US',
                                          {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                          }
                                        )}
                                      </td>
                                      <td>
                                        {details.sumOfTicketCount?.toFixed(2)}%
                                      </td>
                                      <td>
                                        {details.totalSegment?.toLocaleString(
                                          'en-US',
                                          {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                          }
                                        )}
                                      </td>
                                    </tr>
                                    {details?.detailsListByRBD?.map((d, id) => (
                                      <Fragment key={id}>
                                        <>
                                          <tr>
                                            <td></td>
                                            <td></td>
                                            <td>{d.rbd}</td>
                                            <td></td>
                                            <td>
                                              {d.salesAmount?.toLocaleString(
                                                'en-US',
                                                {
                                                  minimumFractionDigits: 2,
                                                  maximumFractionDigits: 2
                                                }
                                              )}
                                            </td>
                                            <td>{d.salesContribution}%</td>
                                            <td>
                                              {d.numberOfTicket?.toLocaleString(
                                                'en-US',
                                                {
                                                  minimumFractionDigits: 2,
                                                  maximumFractionDigits: 2
                                                }
                                              )}
                                            </td>
                                            <td>{d.sumOfTicketCount}%</td>
                                            <td>
                                              {d.totalSegment?.toLocaleString(
                                                'en-US',
                                                {
                                                  minimumFractionDigits: 2,
                                                  maximumFractionDigits: 2
                                                }
                                              )}
                                            </td>
                                          </tr>
                                          {d.detailsListByRoute?.map(
                                            (route, ind) => (
                                              <Fragment key={ind}>
                                                <>
                                                  <tr>
                                                    <td></td>
                                                    <td></td>
                                                    <td></td>
                                                    <td>{route.route}</td>
                                                    <td>
                                                      {route.salesAmount?.toLocaleString(
                                                        'en-US',
                                                        {
                                                          minimumFractionDigits: 2,
                                                          maximumFractionDigits: 2
                                                        }
                                                      )}
                                                    </td>
                                                    <td>
                                                      {route.salesContribution}%
                                                    </td>
                                                    <td>
                                                      {route.numberOfTicket?.toLocaleString(
                                                        'en-US',
                                                        {
                                                          minimumFractionDigits: 2,
                                                          maximumFractionDigits: 2
                                                        }
                                                      )}
                                                    </td>
                                                    <td>
                                                      {route.sumOfTicketCount}%
                                                    </td>
                                                    <td>
                                                      {route.totalSegment?.toLocaleString(
                                                        'en-US',
                                                        {
                                                          minimumFractionDigits: 2,
                                                          maximumFractionDigits: 2
                                                        }
                                                      )}
                                                    </td>
                                                  </tr>
                                                </>
                                              </Fragment>
                                            )
                                          )}
                                        </>
                                      </Fragment>
                                    ))}
                                  </>
                                </Fragment>
                              )
                            )}
                          </>
                        </Fragment>
                      ))}
                      {!!allRBDReportsData?.data?.data?.length && (
                        <tr className="fw-bold">
                          <td></td>
                          <td colSpan={2} className="text-end">
                            Total Result:
                          </td>
                          <td></td>
                          <td>
                            {totalSalesAmount?.toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </td>
                          <td>{Math.round(totalSalesContribution)}%</td>
                          <td>
                            {totalNumberOfTicket?.toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </td>
                          <td>{Math.round(totalSumOfTicketCount)}%</td>
                          <td>
                            {grandTotalSegment?.toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  )}
                </Table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RBDWiseSalesReport;

