import React, { useState } from 'react';
import PageTitle from '../../../admin/Components/SharedLayouts/PageTitle';
import { Fragment } from 'react';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import MultiSelectController from '../../../admin/Components/Common/TripDetailsInputs/MultiSelectController';
import { Controller, useForm } from 'react-hook-form';
import { useTourPost, useTourQuery } from '../../tour-api/tourQueryClient';
import { convertArraToString } from './convertArraytoString';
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
  const [selectedDate, setSelectedDate] = useState('');
  const [packageType, setPackageType] = useState('');
  const [locationName, setLocationName] = useState(null);
  const [packageName, setPackageName] = useState(null);
  const [categoryName, setCategoryName] = useState(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isBookingDate, setIsBookingDate] = useState('');

  const { control, handleSubmit, reset, setValue, setFocus, register } =
    useForm({
      mode: 'all'
      // resolver: yupResolver(dynamicMarkupSchema)
    });

  // get all packge mode list
  const { refetch: packageModeListRefetch, data: packageModeList } =
    useTourQuery(
      ['package-mode-list'],
      `/tourPackages/packageModes`,

      {
        onSuccess: ({ data }) => {
          // rollbackPageByRecords(data?.totalElements);
        }
      }
    );
  const packageModeListOptions = packageModeList?.map((item) => ({
    label: item?.displayName,
    value: item?.name
  }));

  // get all used location list
  const { refetch, data: allUsedLocationList } = useTourQuery(
    ['used-location-list'],
    `/locations/locationUsedDropdown`,

    {
      onSuccess: ({ data }) => {
        // rollbackPageByRecords(data?.totalElements);
      }
    }
  );
  // get all packages name list
  const { refetch: packagesNameRefetch, data: packagesName } = useTourQuery(
    ['package-name-list'],
    `/tourPackages/packageNameDropdown`,

    {
      onSuccess: ({ data }) => {
        // console.log({ data });
        // rollbackPageByRecords(data?.totalElements);
      }
    }
  );
  // get all packages category dropdown
  const { refetch: packagesCategoryRefetch, data: packagesCategory } =
    useTourQuery(
      ['package-category-list'],
      `/tourPackages/categoryDropdown`,

      {
        onSuccess: ({ data }) => {
          // rollbackPageByRecords(data?.totalElements);
        }
      }
    );

  // report create mutation
  const { mutate: tourDetailReportMutate } = useTourPost(
    `tourReports/packageDetailsReport?fromDate=${fromDate}&toDate=${toDate}&isBookingDate=${isBookingDate}&tourPackageIds=${packageName}&locationIds=${locationName}&packageCategoryIds=${categoryName}&packageType=${packageType}`,

    {
      onSuccess: (data) => {
        setLocationSetupId(data?.data?.id);
      }
    }
  );

  const onSubmit = (data) => {
    const idLocationName = convertArraToString(data?.reportLocationList);
    const idPackageName = convertArraToString(data?.reportPackageList);
    const idCategoryName = convertArraToString(data?.reportCategoryList);
    setFromDate(data?.fromDate);
    setToDate(data?.toDate);
    setIsBookingDate(data?.isBookingDate);
    setPackageName(idPackageName);
    setLocationName(idLocationName);
    setCategoryName(idCategoryName);
    setPackageType(data?.packageModeList);

    data['reportLocationList'] = idLocationName;
    data['reportPackageList'] = idPackageName;
    data['reportCategoryList'] = idCategoryName;
    setValue('reportLocationList', idLocationName);
    setValue('reportPackageList', idPackageName);
    setValue('reportCategoryList', idCategoryName);

    console.log({ data });

    tourDetailReportMutate();
  };

  console.log({ locationName });

  return (
    <div>
      <PageTitle activeMenu="Tour Package" motherMenu="Reports" />

      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Fragment>
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Package Inquiry Info</h4>
            </div>

            <div
              onChange={() => console.log('first')}
              className="col-lg-12 d-flex justify-content-center align-items-center my-5">
              <p className="d-inline-block mb-0 ">
                <input
                  type="radio"
                  checked
                  value={2}
                  className=" align-middle"
                  // {...register('inquiryStatus', {
                  // 	valueAsNumber: true
                  // })}
                />
                <span className="px-2">Tour Package Details Report</span>
              </p>
              <p className="d-inline-block mb-0 mx-3">
                <input
                  type="radio"
                  value={5}
                  className="align-middle"
                  // {...register('inquiryStatus', {
                  // 	valueAsNumber: true
                  // })}
                />
                <span className="px-2">Tour Package Summary Report</span>
              </p>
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
                  <label
                    htmlFor="packageModeList"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Package Type
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Select
                      placeholder={'Select a Package Type'}
                      {...register('packageModeList')}
                      options={packageModeList ? packageModeListOptions : []}
                      onChange={(e) => {
                        console.log(e);
                        // setSelectedInquiryId(e.value)
                        // setValue('tourInquiryId', e.value)
                        setValue('packageModeList', e.value);
                      }}
                      // onInputChange={handleInputChange}
                      styles={customReactSelectStyles}
                    />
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
                  <label
                    htmlFor="reportLocationList"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Location
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <MultiSelectController
                      control={control}
                      listFieldName="reportLocationList"
                      listOptions={
                        allUsedLocationList ? allUsedLocationList : []
                      }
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
                  <label
                    htmlFor="reportPackageList"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Package Name
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <MultiSelectController
                      control={control}
                      listFieldName="reportPackageList"
                      listOptions={packagesName ? packagesName : []}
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
                  <label
                    htmlFor="reportCategoryList"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    Package Category
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <MultiSelectController
                      control={control}
                      listFieldName="reportCategoryList"
                      listOptions={packagesCategory ? packagesCategory : []}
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
                        checked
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
                  <label
                    htmlFor="fromDate"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    From
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Controller
                      control={control}
                      name="fromDate"
                      // defaultValue={getCurrentDate}
                      render={({ field, fieldState: { error } }) => (
                        <>
                          <input
                            id="val-validFrom"
                            type="date"
                            // min={getCurrentDateTime}
                            className="form-control"
                            {...field}
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {errors?.nextReminderDate?.message}
                            </p>
                          )} */}
                        </>
                      )}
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
                  <label
                    htmlFor="toDate"
                    className="col-md-4 col-lg-4 col-sm-6 col-form-label">
                    To
                    <span className="text-danger ps-1">*</span>
                  </label>
                  <div className="col-lg-8">
                    <Controller
                      control={control}
                      name="toDate"
                      render={({ field, fieldState: { error } }) => (
                        <>
                          <input
                            // onChange={(date) => {
                            //   console.log(date);
                            // }}
                            id="val-validFrom"
                            type="date"
                            // min={getCurrentDateTime}
                            className="form-control"
                            {...field}
                          />
                          {/* {errors && (
                            <p className="text-danger m-0">
                              {errors?.nextReminderDate?.message}
                            </p>
                          )} */}
                        </>
                      )}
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
          </div>
        </Fragment>
        <button onSubmit={handleSubmit}> hubcs </button>
      </form>
    </div>
  );
};

export default TourPackageReport;
