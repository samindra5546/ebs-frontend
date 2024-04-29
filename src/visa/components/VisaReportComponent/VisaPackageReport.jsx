import moment from 'moment';
import React, { Fragment, useRef, useState } from 'react';
import { useWatch } from 'react-hook-form';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostFileMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import PageTitle from '../../../shared/components/Pagetitle';
import {
  CustomDatePicker,
  CustomSelect
} from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import ReportTable from './ReportTable';

const VisaPackageReport = () => {
  const [detailsReportData, setDetailsReportData] = useState('');
  const [summaryReportData, setSummaryReportData] = useState('');
  const isDownloadDisabledRef = useRef(true);

  const visaReportSchema = yup.object({
    isBookingDate: yup.boolean(),
    reportType: yup.number().required(),
    countryId: yup.string(),
    visaPackageId: yup.string(),
    fromDate: yup
      .date()
      .required('Select a start date')
      .typeError('Please provide a valid start date'),
    toDate: yup
      .date()
      .when('isBookingDate', {
        is: true,
        then: () =>
          yup
            .date()
            .required('Select an end date')
            .min(yup.ref('fromDate'), 'End date must be after start date')
            .max(new Date(), 'End date cannot be in the future')
            .typeError('Please provide a valid end date'),
        otherwise: () =>
          yup
            .date()
            .required('Select an end date')
            .min(yup.ref('fromDate'), 'End date must be after start date')
            .typeError('Please provide a valid end date')
      })
      .required()
  });

  const initialValues = {
    reportType: 1,
    fromDate: '',
    toDate: '',
    isBookingDate: true,
    countryId: '',
    visaPackageId: ''
  };

  const { control, handleSubmit, reset, setValue, register, getValues } =
    useHookForm({
      defaultValues: initialValues,
      schema: visaReportSchema
    });

  const [fromDate, toDate] = useWatch({
    name: ['fromDate', 'toDate'],
    control: control
  });

  // get all country name list
  const { refetch: packagesNameRefetch, data: reportCountryList } = useGetQuery(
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
  const { refetch: packagesRefetch, data: packagesNameList } = useGetQuery(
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
  const { mutate: visaDetailReportMutate, isLoading: detailReportLoading } =
    usePostMutation(
      `/visaReport/visaBookingDetailsReport`,

      {
        onSuccess: (data) => {
          setDetailsReportData(data?.data);
        }
      }
    );
  // summary report create mutation
  const { mutate: visaSummaryReportMutate, isLoading: summaryReportLoading } =
    usePostMutation(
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
  } = usePostFileMutation(`/visaReport/visaBookingDetailsReportExcel`);
  // Summary Report Excel Download
  const {
    mutate: summaryReportExcelMutate,
    isLoading: summaryReportExcelLoading
  } = usePostFileMutation(`/visaReport/visaBookingSummaryReportExcel`);

  const formattedDate = (date) => {
    // Get the time zone offset in minutes
    const offset = new Date().getTimezoneOffset();

    // Add the offset to the UTC date
    const adjustedDate = moment.utc(date).add(offset, 'minutes');

    // Format the adjusted date
    return adjustedDate.format('YYYY-MM-DD');
  };
  // Calculate min and max based on selected dates
  const minFromDate = toDate
    ? moment(toDate).subtract(3, 'months').toDate()
    : null;
  const minToDate = fromDate ? moment(fromDate).toDate() : null;
  const maxFromDate = toDate ? moment(toDate).toDate() : null;
  const maxToDate = fromDate
    ? moment(fromDate).add(3, 'months').toDate()
    : null;

  const createRequestBody = (data) => {
    const packagesNameList = data?.packagesNameList
      ?.map((item) => item.id)
      .join();
    const reportCountryList = data?.reportCountryList
      ?.map((item) => item.id)
      .join();

    const reqBody = {
      fromDate: formattedDate(data?.fromDate),
      toDate: formattedDate(moment(data?.toDate).add(1, 'days').toDate()),
      isBookingDate: data?.isBookingDate,
      countryId: reportCountryList,
      visaPackageId: packagesNameList
    };

    return reqBody;
  };

  const onSearch = (data) => {
   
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

  return (
    <div>
      <PageTitle activeMenu="Visa Package" motherMenu="Reports" />
      <div>
        <form className="form-valide" onSubmit={handleSubmit(onSearch)}>
          <Fragment>
            <div className="card">
              <AppCardHeader title="Visa Package Report" />

              <div className="col-lg-12 d-flex justify-content-center align-items-center my-5 ps-5">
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
              <AppCardHeader title="Report Filtering Criteria" />

              <div className="card-body">
                <div className="row mb-3">
                  <div className="col-lg-6 ">
                    <div className="form-group mx-3 row mb-3">
                      <CustomSelect
                        control={control}
                        labelCls="col-lg-4"
                        fieldCls="col-lg-8"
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
                  <div className="col-lg-6">
                    <div className="form-group mx-3 row mb-3">
                      <CustomSelect
                        control={control}
                        labelCls="col-lg-4"
                        fieldCls="col-lg-8"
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
                <div className="row mb-4">
                  <div className="col-lg-6 mb-3">
                    <div className="form-group mx-3 row ">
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
                        autoComplete="off"
                      />
                    </div>
                  </div>
                  <div className="col-lg-6 mb-3">
                    <div className="form-group mx-3 row">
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
                        autoComplete="off"
                      />
                    </div>
                  </div>
                </div>
                <div className="row mb-4">
                  <div className="col-lg-6">
                    <div className="form-group mx-3 row">
                      <label
                        htmlFor="inquiry_list"
                        className="col-lg-4 col-md-4 col-sm-6 col-form-label form-label fw-bolder text-black-50">
                        Date Range
                        <span className="text-danger ps-1">*</span>
                      </label>
                      <div className="col-lg-8 d-flex align-items-center ">
                        <p className="d-flex align-items-center m-0">
                          <input
                            type="radio"
                            defaultChecked
                            value={true}
                            className="form-check-input m-0"
                            {...register('isBookingDate')}
                          />
                          <span className="px-2">Booking Date</span>
                        </p>
                        <p className="d-flex align-items-center m-0">
                          <input
                            type="radio"
                            value={false}
                            className="form-check-input m-0 "
                            {...register('isBookingDate')}
                          />
                          <span className="px-2">Estimated Journey Date</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-center gap-3 py-3">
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
                    type="reset"
                    onClick={(e) => {
                      reset();
                    }}>
                    Reset
                  </button>
                </div>
              </div>
            </div>
          </Fragment>
        </form>
      </div>

      <Fragment>
        <ReportTable
          isLoading={summaryReportLoading || detailReportLoading}
          reportValue={getValues('reportType')}
          data={
            getValues('reportType') == '1'
              ? detailsReportData
              : summaryReportData
          }
        />
      </Fragment>
    </div>
  );
};

export default VisaPackageReport;

