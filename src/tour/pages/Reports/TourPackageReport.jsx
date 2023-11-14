import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { Controller, useForm } from 'react-hook-form';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import ReportTable from './ReportTable';
import FileSaver from 'file-saver';

import TourPageTitle from '$tour/components/common/TourPageTitle';
import FormLabel from '../../components/common/FormLabel';
import {
  CustomInput,
  CustomSelect
} from '../../components/hook-form-components';
// import {
//   getCurrentDate,
//   getCurrentDateTime
// } from '../../../utils/dateFormatter';

const TourPackageReport = () => {
  const [detailsReportData, setDetailsReportData] = useState('');
  const [summaryReportData, setSummaryReportData] = useState('');

  const tourReportSchema = yup
    .object({
      packageModeList: yup.mixed().required('Select a package type'),
      fromDate: yup.date().required('Select a start date'),
      toDate: yup
        .date()
        .required('Select an end date')
        .min(yup.ref('fromDate'), 'End date must be after start date')
    })
    .required();

  const { control, handleSubmit, reset, setValue, register, getValues } =
    useForm({
      mode: 'all',
      resolver: yupResolver(tourReportSchema)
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

  //
  // SUMMARY
  const { mutate: summaryReportExcelMutate } = useTourPost(
    `/tourReports/summaryReport/exportExcel`,
    {
      onSuccess: async (data) => {
        console.log(
          '🚀 ~ file: TourPackageReport.jsx:94 ~ onSuccess: ~ data:',
          data
        );

        const { data: response, headers } = data;
        let filename = headers['content-disposition']
          ?.split('filename=')[1]
          ?.split('.')[0];
        console.log(
          '🚀 ~ file: TourPackageReport.jsx:96 ~ onSuccess: ~ filename:',
          filename
        );
        // let extension = headers['content-disposition']
        //   .split('.')[1]
        //   .split(';')[0];

        try {
          // const blob = new Blob([response], {
          //   type: 'application/octet-stream'
          // });
          // var file = new File([response], 'ok');

          // // Use FileSaver to save the blob as a file
          // FileSaver.saveAs(file);

          console.log('File saved successfully');
        } catch (error) {
          console.error('Error saving file:', error);
        }
      }
    }
    // { enabled: false }
  );

  //
  //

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
        setDetailsReportData(data?.data);
      }
    }
  );

  // summary report create mutation
  const { mutate: tourSummaryReportMutate } = useTourPost(
    `tourReports/packageDetailsSummaryReport`,

    {
      onSuccess: (data) => {
        setSummaryReportData(data?.data);
      }
    }
  );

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

    // console.log({ fromdate });

    summaryReportExcelMutate(reqBody);

    // getValues('reportType') == '1'
    //   ? tourDetailReportMutate(reqBody)
    //   : tourSummaryReportMutate(reqBody);
  };

  const exportToExcel = () => {
    summaryReportExcelRefetch();
  };

  return (
    <div>
      <TourPageTitle activeMenu="Tour Package" motherMenu="Reports" />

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
            <div className="row mb-4">
              <div className="col-xl-6">
                <div className="form-group mx-3 row">
                  <label
                    htmlFor="inquiry_list"
                    className="col-md-4 col-lg-5 col-sm-6 col-form-label form-label fw-bold text-black-50">
                    Date Range
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-6 d-flex align-items-center p-0">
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
                  <div className="col-xl-4">
                    <FormLabel title="From" />
                  </div>
                  <div className="col-xl-6">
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
                <div className="form-group mx-3 row">
                  <div className="col-lg-4">
                    <FormLabel title="To" />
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
