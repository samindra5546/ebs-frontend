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
import ReportTable from './ReportTable';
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
  const [reportData, setReportData] = useState('');
  const [isDetailsReport, setIsDetailsReport] = useState(true);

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
        select: (res) =>
          res?.map((entry) => ({
            id: entry?.name,
            value: entry?.name,
            label: entry?.displayName
          }))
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

  // report create mutation
  const { mutate: tourDetailReportMutate } = useTourPost(
    `tourReports/packageDetailsReport`,

    {
      onSuccess: (data) => {
        console.log(data?.data);
        setReportData(data?.data);
      }
    }
  );

  console.log({ reportData });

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
    // const idCategoryName = convertArraToString(data?.reportCategoryList);
    // setFromDate(data?.fromDate);
    // setToDate(data?.toDate);
    // setIsBookingDate(data?.isBookingDate);
    // setPackageName(idPackageName);
    // setLocationName(idLocationName);
    // setCategoryName(idCategoryName);
    // setPackageType(data?.packageModeList);

    // data['reportLocationList'] = idLocationName;
    // data['reportPackageList'] = idPackageName;
    // data['reportCategoryList'] = idCategoryName;
    // setValue('reportLocationList', idLocationName);
    // setValue('reportPackageList', idPackageName);
    // setValue('reportCategoryList', idCategoryName);

    console.log({ data });

    tourDetailReportMutate(reqBody);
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
              <Controller
                name="isBookingDate"
                control={control}
                // defaultValue={stepFourDefaultData?.isDiscountInPercentage}
                render={({ field: { value, onChange } }) => (
                  <div>
                    <div className="form-check form-check-inline cursor-pointer">
                      <input
                        className="form-check-input me-0"
                        type="radio"
                        checked={value === false}
                        onChange={() => {
                          onChange(false);
                          trigger();
                        }}
                        id="inlineRadio1"
                      />
                      <label
                        className="form-check-label"
                        htmlFor="inlineRadio1">
                        Tour Package Details Report
                      </label>
                    </div>
                    <div className="form-check form-check-inline cursor-pointer">
                      <input
                        className="form-check-input me-0"
                        type="radio"
                        checked={value === true}
                        onChange={() => {
                          onChange(true);
                          trigger();
                        }}
                        id="inlineRadio2"
                      />
                      <label
                        className="form-check-label"
                        htmlFor="inlineRadio2">
                        Tour Package Summary Report
                      </label>
                    </div>
                  </div>
                )}
              />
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
                  <div className="col-lg-8">
                    <CustomSelect
                      control={control}
                      // defaultValue={stepOneData?.packageTag}
                      name="packageModeList"
                      label="Package Type"
                      options={packageModeList}
                      // isRequired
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
                  <div className="col-lg-8">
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
                      // defaultValue={stepOneData?.packageStartDate}
                      control={control}
                      name="fromDate"
                      type="date"
                      hideLabel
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
            <div className="d-flex justify-content-end card-body">
              <button className="btn btn-primary" onSubmit={handleSubmit}>
                {' '}
                Search{' '}
              </button>
            </div>
          </div>
        </Fragment>

        <Fragment>
          <div className="card">
            <ReportTable data={reportData} />
          </div>
        </Fragment>
      </form>
    </div>
  );
};

export default TourPackageReport;
