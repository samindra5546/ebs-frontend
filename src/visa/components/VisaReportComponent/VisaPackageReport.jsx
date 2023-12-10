import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useRef, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import ReportTable from './ReportTable';
import {
  CustomInput,
  CustomSelect
} from '../../../tour/components/hook-form-components';
import {
  useVisaPost,
  useVisaPostFile,
  useVisaQuery
} from '../../visa-api/visaQueryClient';
import FormLabel from '../../../tour/components/common/FormLabel';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import moment from 'moment';

const VisaPackageReport = () => {
  const [detailsReportData, setDetailsReportData] = useState('');
  const [summaryReportData, setSummaryReportData] = useState('');
  const isDownloadDisabledRef = useRef(true);

  const visaReportSchema = yup
    .object({
      // packagesNameList: yup.mixed().required('Select a package type'),
      // reportCountryList: yup.mixed().required('Select a Country type'),
      fromDate: yup
        .date()
        .required('Select a start date')
        .typeError('Please provide a valid start date'),
      toDate: yup
        .date()
        .required('Select an end date')
        .min(yup.ref('fromDate'), 'End date must be after start date')
        .typeError('Please provide a valid end date')
    })
    .required();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    register,
    getValues,
    clearErrors
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaReportSchema)
  });

  // get all country name list
  const { refetch: packagesNameRefetch, data: reportCountryList } =
    useVisaQuery(
      ['country-name-list'],
      `/visaReport/usedCountryNameDropdown`,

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
  const { refetch: packagesRefetch, data: packagesNameList } = useVisaQuery(
    ['package-list'],
    `/visaReport/packageNameDropdown`,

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
  const { mutate: visaDetailReportMutate } = useVisaPost(
    `/visaReport/visaBookingDetailsReport`,

    {
      onSuccess: (data) => {
        setDetailsReportData(data?.data);
      }
    }
  );

  // summary report create mutation
  const { mutate: visaSummaryReportMutate } = useVisaPost(
    `/visaReport/visaBookingSummaryReport`,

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
  } = useVisaPostFile(`/visaReport/visaBookingDetailsReportExcel`);
  // Summary Report Excel Download
  const {
    mutate: summaryReportExcelMutate,
    isLoading: summaryReportExcelLoading
  } = useVisaPostFile(`/visaReport/visaBookingSummaryReportExcel`);

  const formattedDate = (x) => {
    return moment.utc(x).local().format('YYYY-MM-DDTHH:mm:ss.SSS');
  };
  //

  const createRequestBody = (data) => {
    const packagesNameList = data?.packagesNameList
      ?.map((item) => item.id)
      .join();
    const reportCountryList = data?.reportCountryList
      ?.map((item) => item.id)
      .join();

    const reqBody = {
      fromDate: formattedDate(data?.fromDate),
      toDate: formattedDate(data?.toDate),
      isBookingDate: data?.isBookingDate,
      countryId: reportCountryList,
      visaPackageId: packagesNameList
    };

    return reqBody;
  };

  const onSubmit = (data) => {
    const reqBody = createRequestBody(data);

    getValues('reportType') == '1'
      ? visaDetailReportMutate(reqBody)
      : visaSummaryReportMutate(reqBody);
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

  const handleReset = () => {
    const fieldsToReset = [
      'packageModeList',
      'toDate',
      'fromDate',
      'reportPackageList',
      'reportCategoryList',
      'reportLocationList'
    ]; // Add your field names
    fieldsToReset.forEach((field) => setValue(field, ''));
    clearErrors();
  };

  return (
    <div>
      <TourPageTitle activeMenu="Visa Package" motherMenu="Reports" />

      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Fragment>
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Package Inquiry Info</h4>
            </div>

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
                    Visa Package Details Report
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
                    Visa Package Summary Report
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
                    <CustomSelect
                      control={control}
                      // defaultValue={stepOneData?.packageTag}
                      name="reportCountryList"
                      label="Country"
                      options={reportCountryList}
                      // isRequired
                      isMultiSelect
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <div className="col-lg-10">
                    <CustomSelect
                      control={control}
                      // defaultValue={stepOneData?.packageTag}
                      name="packagesNameList"
                      label="Visa Package name"
                      options={packagesNameList}
                      // isRequired
                      isMultiSelect
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
            </div>
            <div className="row mb-4">
              <div className="col-xl-6">
                <div className="form-group mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-sm-6 col-form-label form-label fw-bolder text-black-50">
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
                      <span className="px-2">Estimated Journey Date</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6">
                <div className="form-group mx-3 row">
                  <div className="col-xl-4">
                    <FormLabel title="From" />
                    <span className="text-danger fs-4 fw-bold ps-1">*</span>
                  </div>
                  <div className="col-xl-6">
                    <CustomInput
                      control={control}
                      name="fromDate"
                      type="date"
                      hideLabel
                      isRequired
                      // isRequired = {true}
                    />
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mx-3 row">
                  <div className="col-lg-4">
                    <FormLabel title="To" />
                    <span className="text-danger fs-4 fw-bold ps-1">*</span>
                  </div>
                  <div className="col-xl-6">
                    {' '}
                    <CustomInput
                      // defaultValue={stepOneData?.packageStartDate}
                      control={control}
                      name="toDate"
                      type="date"
                      hideLabel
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
                  handleReset();
                }}>
                Reset
              </button>
            </div>
          </div>
        </Fragment>

        <Fragment>
          <div className="card">
            <ReportTable
              reportValue={getValues('reportType')}
              exportToExcel={exportToExcel}
              data={
                getValues('reportType') == '1'
                  ? detailsReportData
                  : summaryReportData
              }
            />
          </div>
        </Fragment>
      </form>
    </div>
  );
};

export default VisaPackageReport;
