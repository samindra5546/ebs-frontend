import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import React, { Fragment, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  CustomAdvanceSelect,
  CustomSelect
} from '../../../shared/hook-form-components';
import CustomDatePicker from '../hook-form-components/CustomDatePicker';
import ReportTable from './ReportTable';

const TourPackageReport = () => {
  const [detailsReportData, setDetailsReportData] = useState('');
  const [summaryReportData, setSummaryReportData] = useState('');
  const isDownloadDisabledRef = useRef(true);

  const tourReportSchema = yup
    .object({
      packageModeList: yup.mixed().nullable(),
      fromDate: yup
        .date()
        .required('Select a start date')
        .typeError('Please provide a valid start date'),
      toDate: yup
        .date()
        .required('Select an end date')
        .typeError('Please provide a valid end date')
    })
    .required();

  const initialValues = {
    reportType: 1,
    fromDate: '',
    toDate: '',
    isBookingDate: true,
    tourPackageIds: '',
    locationIds: '',
    packageCategoryIds: '',
    packageType: ''
  };

  const { control, handleSubmit, reset, register, getValues } = useForm({
    mode: 'all',
    defaultValues: initialValues,
    resolver: yupResolver(tourReportSchema)
  });

  const [fromDate, toDate] = useWatch({
    name: ['fromDate', 'toDate'],
    control: control
  });

  // get all packge mode list
  const { refetch: packageModeListRefetch, data: packageModeList } =
    useGetQuery(
      ['package-mode-list'],
      `/tourPackages/packageModes`,

      {
        select: (res) =>
          res?.map((entry) => ({
            id: entry?.name,
            value: entry?.name,
            label: entry?.displayName
          }))
      }
    );

  // get all used location list
  const { refetch, data: allUsedLocationList } = useGetQuery(
    ['used-location-list'],
    `/locations/locationUsedDropdown`,

    {
      select: (res) =>
        res?.map((entry) => ({
          id: entry?.id,
          value: entry?.id,
          label: entry?.displayName
        }))
    }
  );
  // get all packages name list
  const { refetch: packagesNameRefetch, data: packagesName } = useGetQuery(
    ['package-name-list'],
    `/tourPackages/packageNameDropdown`,

    {
      select: (res) =>
        res?.map((entry) => ({
          id: entry?.id,
          value: entry?.id,
          label: entry?.displayName
        }))
    }
  );
  // get all packages category dropdown
  const { refetch: packagesCategoryRefetch, data: packagesCategory } =
    useGetQuery(
      ['package-category-list'],
      `/tourPackages/categoryDropdown`,

      {
        select: (res) =>
          res?.map((entry) => ({
            id: entry?.id,
            value: entry?.id,
            label: entry?.displayName
          }))
      }
    );
  // detail report create mutation
  const { mutate: tourDetailReportMutate, isLoading: detailReportLoading } =
    usePostMutation(
      `/tourReports/packageDetailsReport`,

      {
        onSuccess: (data) => {
          setDetailsReportData(data?.data);
        }
      }
    );
  // summary report create mutation
  const { mutate: tourSummaryReportMutate, isLoading: summaryReportLoading } =
    usePostMutation(
      `/tourReports/packageDetailsSummaryReport`,

      {
        onSuccess: (data) => {
          setSummaryReportData(data?.data);
        }
      }
    );
  // Details Report Excel download
  const {
    mutate: detailReportExcelMutate,
    isLoading: detailReportExcelLoading
  } = usePostFileMutation(`/tourReports/detailsReport/exportExcel`);
  // Summary Report Excel Download
  const {
    mutate: summaryReportExcelMutate,
    isLoading: summaryReportExcelLoading
  } = usePostFileMutation(`/tourReports/summaryReport/exportExcel`);

  const formattedDate = (x) => {
    return moment.utc(x).local().format('YYYY-MM-DD');
  };

  // Calculate min and max based on selected dates
  const minFromDate = toDate
    ? moment(toDate).subtract(90, 'days').toDate()
    : null;
  const minToDate = fromDate ? moment(fromDate).toDate() : null;
  const maxFromDate = toDate ? moment(toDate).toDate() : null;
  const maxToDate = fromDate ? moment(fromDate).add(90, 'days').toDate() : null;

  const createRequestBody = (data) => {
    const reportPackageList = data?.reportPackageList
      ?.map((item) => item.id)
      .join();
    const reportLocationList = data?.reportLocationList
      ?.map((item) => item.id)
      .join();
    const reportCategoryList = data?.reportCategoryList
      ?.map((item) => item.id)
      .join();

    const reqBody = {
      fromDate: formattedDate(data?.fromDate),
      toDate: formattedDate(moment(data?.toDate).add(1, 'days').toDate()),
      isBookingDate: data?.isBookingDate,
      tourPackageIds: reportPackageList,
      locationIds: reportLocationList,
      packageCategoryIds: reportCategoryList,
      packageType: data?.packageModeList?.id
    };

    return reqBody;
  };

  const onSubmit = (data) => {
    const reqBody = createRequestBody(data);

    getValues('reportType') == '1'
      ? tourDetailReportMutate(reqBody)
      : tourSummaryReportMutate(reqBody);
    isDownloadDisabledRef.current = false;
  };

  const exportToExcel = () => {
    const data = getValues();
    const reqBody = createRequestBody(data);

    getValues('reportType') == '1'
      ? detailReportExcelMutate(reqBody)
      : summaryReportExcelMutate(reqBody);
    isDownloadDisabledRef.current = true;
  };

  return (
    <div>
      <PageTitle activeMenu="Tour Package" motherMenu="Reports" />

      <div>
        <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
          <Fragment>
            <div className="card">
              <AppCardHeader title="Package Inquiry Info" />

              <div className="col-lg-12 d-flex justify-content-center align-items-center my-5">
                <div>
                  <div className="form-check form-check-inline cursor-pointer">
                    <input
                      className="form-check-input me-0"
                      type="radio"
                      value={1}
                      {...register('reportType')}
                      defaultChecked
                      id="inlineRadio1"
                    />
                    <label className="form-check-label" htmlFor="inlineRadio1">
                      Tour Package Details Report
                    </label>
                  </div>
                  <div className="form-check form-check-inline cursor-pointer">
                    <input
                      className="form-check-input me-0"
                      type="radio"
                      value={2}
                      {...register('reportType')}
                      id="inlineRadio2"
                    />
                    <label className="form-check-label" htmlFor="inlineRadio2">
                      Tour Package Summary Report
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </Fragment>
          <Fragment>
            <div className="card">
              <div className="card-body">
                <h4>Report Filtering Criteria</h4>
              </div>

              <div className="row mb-3">
                <div className="col-xl-6">
                  <div className="form-group mb-3 mx-3 row">
                    <div className="col-lg-10">
                      <CustomAdvanceSelect
                        control={control}
                        name="packageModeList"
                        label="Package Type"
                        options={packageModeList}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 mx-3 row">
                    <div className="col-lg-10">
                      <CustomSelect
                        control={control}
                        // defaultValue={stepOneData?.packageTag}
                        name="reportLocationList"
                        label="Location"
                        options={allUsedLocationList}
                        // isRequired
                        isMultiSelect
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-xl-6">
                  <div className="form-group mb-3 mx-3 row">
                    <div className="col-lg-10">
                      <CustomSelect
                        control={control}
                        // defaultValue={stepOneData?.packageTag}
                        name="reportPackageList"
                        label="Package name"
                        options={packagesName}
                        // isRequired
                        isMultiSelect
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mb-3 mx-3 row">
                    <div className="col-lg-10">
                      <CustomSelect
                        control={control}
                        // defaultValue={stepOneData?.packageTag}
                        name="reportCategoryList"
                        label="Category name"
                        options={packagesCategory}
                        // isRequired
                        isMultiSelect
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="row mb-4">
                <div className="col-xl-6">
                  <div className="form-group mx-3 row">
                    <label
                      htmlFor="inquiry_list"
                      className="col-lg-4 col-sm-6 col-form-label form-label fw-bolder text-black-50">
                      Date Range
                      <span className="text-danger ps-1">*</span>
                    </label>
                    <div className="col-lg-6 d-flex align-items-center p-0 ms-sm-3">
                      <p className="d-inline-block mb-0 ">
                        <input
                          type="radio"
                          defaultChecked
                          value={true}
                          className="form-check-input me-0"
                          {...register('isBookingDate')}
                        />
                        <span className="px-2">Booking Date</span>
                      </p>
                      <p className="d-inline-block mb-0 mx-3">
                        <input
                          type="radio"
                          value={false}
                          className="form-check-input me-0 "
                          {...register('isBookingDate')}
                        />
                        <span className="px-2">Journey Date</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-xl-6">
                  <div className="form-group mx-3 row">
                    <div className="col-lg-10">
                      <CustomDatePicker
                        isRequired
                        labelCls="col-lg-4"
                        fieldCls="col-lg-8"
                        label="From"
                        dateOnly
                        id="fromDate"
                        name={'fromDate'}
                        control={control}
                        min={minFromDate}
                        max={maxFromDate}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-xl-6">
                  <div className="form-group mx-3 row">
                    <div className="col-lg-10">
                      <CustomDatePicker
                        isRequired
                        labelCls="col-lg-4"
                        fieldCls="col-lg-8"
                        label="To"
                        dateOnly
                        id="toDate"
                        name={'toDate'}
                        control={control}
                        min={minToDate}
                        max={maxToDate}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="d-flex justify-content-center gap-3 card-body">
                <button
                  className="btn btn-success"
                  type="button"
                  disabled={isDownloadDisabledRef.current}
                  onClick={() => {
                    exportToExcel();
                  }}>
                  {detailReportExcelLoading || summaryReportExcelLoading
                    ? 'Downloading...'
                    : 'Download'}
                </button>
                <button className="btn btn-primary" type="submit">
                  Search
                </button>
                <button
                  className="btn btn-info"
                  type="button"
                  onClick={() => {
                    reset();
                  }}>
                  Reset
                </button>
              </div>
            </div>
          </Fragment>
        </form>
      </div>
      <Fragment>
        <div className="card">
          <ReportTable
            isLoading={summaryReportLoading || detailReportLoading}
            reportValue={getValues('reportType')}
            data={
              getValues('reportType') == '1'
                ? detailsReportData
                : summaryReportData
            }
          />
        </div>
      </Fragment>
    </div>
  );
};

export default TourPackageReport;
