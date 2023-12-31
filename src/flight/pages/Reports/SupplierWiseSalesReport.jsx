import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import PageTitle from '../../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../components/SharedLayouts/TableLoaderSkeleton';
import { downloadExcelCsvFile } from '../../helpers/downloadExelCsvFile';
import useFlightCreate from '../../hooks/useFlightCreate';
import { getCurrentDateTime } from '../../../utilities/dateFormatter';

const SupplierWiseSalesReport = () => {
  const [downloadTypes] = useState([
    { id: 'excel', name: 'Excel' },
    { id: 'csv', name: 'CSV' }
  ]);
  const [donwloadPayload, setDonwloadPayload] = useState({});

  //.........getting sector Type data.........//
  const { data: { data: sectorsData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //.........getting routes Type data.........//
  const { data: { data: routesData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForTripTypes'
  ]);

  //.........getting Suppliers Type data.........//
  const { data: { data: suppliersData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliers'
  ]);

  //.........getting data low to high Type data.........//
  const { data: { data: lowToHighData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFilterTypes'
  ]);

  // POST search mutation
  const {
    mutate: allSuppliersReportsDataMutate,
    isLoading: allSuppliersReportsDataLoading,
    data: { data: allSuppliersReportsData = {} } = {},
    reset: queryReset
  } = useFlightCreate({
    endpoint: '/api/Report/GetSupplierWiseSalesReportN',
    onSuccess: () => {}
  });

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType) => {
    downloadExcelCsvFile({
      payload: { ...donwloadPayload, type: downloadType },
      apiEndoint: '/api/Report/GetSupplierWiseSalesReportNExport',
      fileName: 'Suppliers_WiseSalesReports',
      type: downloadType
    });
  };

  const filter_schema = yup.object({
    fromDate: yup.string().trim().required('From date is required'),
    toDate: yup.string().trim().required('To date is required')
  });

  //  Hook form for  validation  and  form  handling //
  const { register, handleSubmit, reset, control, watch } = useForm({
    mode: 'all',
    resolver: yupResolver(filter_schema)
  });

  //onSubmit
  const onSubmit = (data) => {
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
        filterTypeId === 0 || filterTypeId === 1 ? parseInt(filterTypeId) : null
    };

    if (fromDate && toDate) {
      setDonwloadPayload(payload);
      allSuppliersReportsDataMutate(payload);
    }
  };

  const fromDate = watch('fromDate');

  const totalSalesAmount = allSuppliersReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainSalesAmount = data?.salesAmount;
      return sum + mainSalesAmount;
    },
    0
  );
  const totalSalesContribution = allSuppliersReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainSalesContribution = data?.salesContribution;
      return sum + mainSalesContribution;
    },
    0
  );
  const totalNumberOfTicket = allSuppliersReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainnumberOfTicket = data?.numberOfTicket;
      return sum + mainnumberOfTicket;
    },
    0
  );
  const totalSumOfTicketCount = allSuppliersReportsData?.data?.data?.reduce(
    (sum, data) => {
      const mainsumOfTicketCount = data?.sumOfTicketCount;
      return sum + mainsumOfTicketCount;
    },
    0
  );
  const grandTotalSegment = allSuppliersReportsData?.data?.data?.reduce(
    (sum, data) => {
      const maintotalSegment = data?.totalSegment;
      return sum + maintotalSegment;
    },
    0
  );

  return (
    <div>
      <PageTitle
        activeMenu={'Supplier Wise Sales Report'}
        motherMenu={'Sales Reports'}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header ">
              <h4 className="card-title">Supplier Wise Sales Filter</h4>
              <div className="form-group  d-flex gap-2">
                <div className="">
                  <select
                    className="form-select"
                    id="downloadType"
                    name="downloadType"
                    disabled={!allSuppliersReportsData?.data?.data}
                    {...register('type')}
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
                            min={fromDate}
                          />
                        </div>
                      </div>
                    </div>
                    {/* Suppliers   */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="supplierIds">
                          Suppliers
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={'supplierIds'}
                            defaultValue={[]}
                            render={({ field }) => (
                              <Select
                                isMulti
                                menuShouldScrollIntoView
                                inputId={field?.name}
                                options={suppliersData}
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
                    {/* sector / flighType  */}
                    <div className="col-xl-4">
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
                    {/* route /tripType  */}
                    <div className="col-xl-4">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-12 col-form-label"
                          htmlFor="tripTypeIds">
                          Route Type
                        </label>
                        <div className="col-lg-12">
                          <Controller
                            control={control}
                            name={'tripTypeIds'}
                            defaultValue={[]}
                            render={({ field }) => (
                              <Select
                                isMulti
                                menuShouldScrollIntoView
                                inputId={field?.name}
                                options={routesData}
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
                    <div className="col-xl-4">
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
                      <div className="col-lg-12  d-flex justify-content-center align-items-center flex-wrap  gap-1 ">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={allSuppliersReportsDataLoading}>
                          {allSuppliersReportsDataLoading
                            ? 'Searching...'
                            : 'Search'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            queryReset();
                            reset();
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

        {allSuppliersReportsData?.data?.data && (
          <div className="col-lg-12">
            <div className="card">
              <div className="card-body">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered">
                  <thead className="thead-primary text-center">
                    <tr style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>
                      <th>Supplier</th>
                      <th>Carrier</th>
                      <th>Route</th>
                      <th>Sales</th>
                      <th>Sales Contribution</th>
                      <th>Number of Ticket</th>
                      <th>Sum of Ticket Count</th>
                      <th>Total Segment</th>
                    </tr>
                  </thead>
                  {allSuppliersReportsDataLoading ? (
                    <TableLoaderSkeleton />
                  ) : (
                    <tbody>
                      {allSuppliersReportsData?.data?.data?.length === 0 && (
                        <TableEmptyMessage />
                      )}
                      {allSuppliersReportsData?.data?.data?.map((data, i) => (
                        <Fragment key={i}>
                          <>
                            <tr className="fw-bold">
                              <td>{data?.supplierName}</td>
                              <td></td>
                              <td></td>
                              <td>
                                {data?.salesAmount?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>{data?.salesContribution?.toFixed(2)}%</td>
                              <td>
                                {data?.numberOfTicket?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                              <td>{data?.sumOfTicketCount?.toFixed(2)}%</td>
                              <td>
                                {data?.totalSegment?.toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}
                              </td>
                            </tr>
                            {data?.detailsListByCode.map((details, idx) => (
                              <Fragment key={idx}>
                                <>
                                  <tr>
                                    <td></td>
                                    <td>{details.airlinesCode}</td>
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
                                  {details?.detailsListByRoute?.map((d, id) => (
                                    <Fragment key={id}>
                                      <>
                                        <tr>
                                          <td></td>
                                          <td></td>
                                          <td>{d.route}</td>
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
                                      </>
                                    </Fragment>
                                  ))}
                                </>
                              </Fragment>
                            ))}
                          </>
                        </Fragment>
                      ))}
                      {!!allSuppliersReportsData?.data?.data?.length && (
                        <tr className="fw-bold">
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

export default SupplierWiseSalesReport;

