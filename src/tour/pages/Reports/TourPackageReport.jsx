import React, { useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { Fragment } from 'react';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import MultiSelectController from '../../../admin/Components/Common/TripDetailsInputs/MultiSelectController';
import { Controller, useForm } from 'react-hook-form';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';
import ReportTable from './ReportTable';
import * as XLSX from 'xlsx';

import {
  CustomInput,
  CustomSelect
} from '../../components/hook-form-components';
import FormLabel from '../../components/common/FormLabel';
// import {
//   getCurrentDate,
//   getCurrentDateTime
// } from '../../../utils/dateFormatter';

//STYLE
const customReactSelectStyles = {
  control: (defaultStyles) => ({
    ...defaultStyles,
    padding: '0 !important',
    fontSize: '1rem',
    fontWeight: '400',
    lineHeight: '1.5',
    color: '#212529',
    backgroundColor: '#fff',
    border: '1px solid #9568ff !important',
    borderRadius: '0.625rem'
  })
};

const TourPackageReport = () => {
  const [detailsReportData, setDetailsReportData] = useState('');
  const [summaryReportData, setSummaryReportData] = useState('');
  const [isDetailsReport, setIsDetailsReport] = useState(true);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    register,
    getValues
  } = useForm({
    mode: 'all'
    // resolver: yupResolver(dynamicMarkupSchema)
  });

  // get all packge mode list
  const { refetch: packageModeListRefetch, data: packageModeList } =
    useTourQuery(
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
  const { refetch, data: allUsedLocationList } = useTourQuery(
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
  const { refetch: packagesNameRefetch, data: packagesName } = useTourQuery(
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
    useTourQuery(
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
  const { mutate: tourDetailReportMutate } = useTourPost(
    `tourReports/packageDetailsReport`,

    {
      onSuccess: (data) => {
        console.log(data?.data);

        setDetailsReportData(data?.data);
      }
    }
  );

  // summary report create mutation
  const { mutate: tourSummaryReportMutate } = useTourPost(
    `tourReports/packageDetailsSummaryReport`,

    {
      onSuccess: (data) => {
        console.log(data?.data);
        setSummaryReportData(data?.data);
      }
    }
  );

  // console.log({ isDetailsReport });

  const onSubmit = (data) => {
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
      fromDate: data?.fromDate,
      toDate: data?.toDate,
      isBookingDate: data?.isBookingDate,
      tourPackageIds: reportPackageList,
      locationIds: reportLocationList,
      packageCategoryIds: reportCategoryList,
      packageType: data?.packageModeList
    };

    // console.log({ data });

    getValues('reportType') == '1'
      ? tourDetailReportMutate(reqBody)
      : tourSummaryReportMutate(reqBody);
  };

  const exportToExcel = () => {
    // const exportData = modifiedData.map((row) => ({
    //   Parent: row.parent,
    //   'Column 1': row.col1,
    //   'Column 2': row.col2,
    //   'Column 3': row.col3
    // }));

    const ws = XLSX.utils.json_to_sheet(
      getValues('reportType') == '1'
        ? detailsReportData?.reportList
        : summaryReportData?.summaryReport
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet 1');
    XLSX.writeFile(
      wb,
      getValues('reportType') == '1'
        ? 'DetailReport.xlsx'
        : 'Summary Report.xlsx'
    );
  };

  return (
    <div>
      <PageTitle activeMenu="Tour Package" motherMenu="Reports" />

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
                    <CustomSelect
                      control={control}
                      name="packageModeList"
                      label="Package Type"
                      options={packageModeList}
                      isRequired
                    />

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>

                  {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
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

                    {/* {errors && (
									<p className="text-danger m-0">
										{errors?.inquiry_list?.message}
									</p>
								)} */}
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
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
                      name="reportCategoryList"
                      label="Category name"
                      options={packagesCategory}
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
            <div className="row">
              <div className="col-xl-12">
                <div className="form-group mb-3 mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-2 col-sm-6 col-form-label">
                    Date Range
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-6 d-flex align-items-center p-0">
                    <p className="d-inline-block mb-0 ">
                      <input
                        type="radio"
                        defaultChecked
                        value={true}
                        className=" align-middle"
                        {...register('isBookingDate')}
                      />
                      <span className="px-2">Booking Date</span>
                    </p>
                    <p className="d-inline-block mb-0 mx-3">
                      <input
                        type="radio"
                        value={false}
                        className="align-middle"
                        {...register('isBookingDate')}
                      />
                      <span className="px-2">Journey Date</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <div className="col-lg-5">
                    <FormLabel title="From" />
                    <CustomInput
                      control={control}
                      name="fromDate"
                      type="date"
                      hideLabel
                      // isRequired = {true}
                    />
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 mx-3 row">
                  <div className="col-lg-5">
                    <FormLabel title="To" />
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
            <div className="d-flex justify-content-center gap-2 card-body">
              <button className="btn btn-success" onClick={exportToExcel}>
                {' '}
                Download{' '}
              </button>
              <button className="btn btn-primary" onSubmit={handleSubmit}>
                {' '}
                Search{' '}
              </button>
              <button className="btn btn-info" onClick={() => reset()}>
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

export default TourPackageReport;
