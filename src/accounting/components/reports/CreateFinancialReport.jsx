import React, { useState, useEffect } from 'react';
// import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// import { useUserContext } from '../../../context/UserProvider';
// import { dateFormatter } from '../../../utilities/dateFormatter';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
// import FinancialReportValidationSchema from '../centralconfiguration/validation/financialReportValidationSchema';
import CommonInputFields from '../common/CommonInputFields';
// import useGET from '../../hooks/use-get.hook';
// import { API } from '../../api/endpoints';
import AccDatePickerController from '../common/AccDatePickerController';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';

const { CLEAR, PREVIEW } = FORM_TEXTS;

const CreateFinancialReport = ({ fields, setFields, filtering }) => {
  // const { userData } = useUserContext();
  // const [isDisable, setIsDisable] = useState(false);

  // const { data: branchData } = useGET(API.Branchdropdownyear);

  const filterFields = fields;
  const bsFilterArr = [3, 4, 6, 7];
  const BS_filterFields = filterFields.filter((item) =>
    bsFilterArr.includes(item.id)
  );
  const IS_filterFields = filterFields.filter((item) => item.id !== 7);
  // console.log(BS_filterFields);
  // console.log(IS_filterFields);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    // resolver: yupResolver(FinancialReportValidationSchema),
    // defaultValues: {
    //   dateFilter: 'vd',
    //   reportType: 'BS',
    //   isIgnoreZero: false,
    //   isIgnoreClosingYear: false,
    //   branchId: 2
    //   // branchId: userData?.branchId || '',
    //   // branchName: userData?.branchName || '',
    //   // fromDate: new Date(),
    //   // toDate: new Date()
    //   // currentToDate: new Date()
    // }
  });

  const prepareParams = (data) => {
    switch (data?.reportType) {
      case 'IS':
        return {
          branchId: data?.branchId,
          accType: data?.accType,
          dateFilter: data?.dateFilter,
          currentToDate: formatDate(data?.currentToDate) ?? '',
          currentFromDate: formatDate(data?.currentFromDate) ?? '',
          previousToDate: formatDate(data?.previousToDate) ?? '',
          previousFromDate: formatDate(data?.previousFromDate) ?? '',
          reportType: data?.reportType,
          isIgnoreClosingYear: data?.isIgnoreClosingYear,
          isIgnoreZero: data?.isIgnoreZero
        };
      case 'BS':
        return {
          branchId: data?.branchId,
          accType: data?.accType,
          dateFilter: data?.dateFilter,
          currentToDate: formatDate(data?.currentToDate) ?? '',
          reportType: data?.reportType,
          isIgnoreClosingYear: data?.isIgnoreClosingYear,
          isIgnoreZero: data?.isIgnoreZero,
          previousToDate: formatDate(data?.previousToDate) ?? ''
        };

      default:
        return {};
    }
  };

  const _handleSubmit = (data) => {
    const preparedData = prepareParams(data);

    if (preparedData?.reportType === 'BS' && !preparedData?.currentToDate) {
      notifyError('Current year as on date is required');
      return;
    }
    setFields(preparedData);

    // const { fromDate, toDate, ...filteredWithOutFromDateAndToDate } = data;

    // console.log(filteredWithOutFromDateAndToDate);

    // const searchParams = new URLSearchParams({
    //   ...filteredWithOutFromDateAndToDate
    //   // fromDate: dateFormatter(data?.fromDate),
    //   // toDate: dateFormatter(data?.toDate)
    // });

    // const previewUrl = `/financial-report/preview?${searchParams.toString()}`;

    // let existingWindow = null;
    // if (data?.reportType === 'BS')
    //   existingWindow = window.open(previewUrl, 'financialReportPreviewBS');
    // else existingWindow = window.open(previewUrl, 'financialReportPreviewIS');

    // if (existingWindow) existingWindow.focus();
  };

  // const getSelectedValue = (obj) => {
  //   console.log(obj)
  //   setValue('branchName', obj?.name ?? '');
  //   setValue('branchId', obj?.id ?? '');

  //   if (obj?.name) {
  //     setIsDisable(false);
  //   } else {
  //     setIsDisable(true);
  //   }
  // };

  // custom drop-down-label maker
  // const fnCustomLabel = (label) => {
  //   const fLabel = `${label.name} - ${label.code}`;
  //   return fLabel;
  // };

  // side-effects
  // useEffect(() => {
  //   if (branchData) {
  //     const defaultBranch = branchData?.data?.[0];
  //     getSelectedValue(defaultBranch);
  //   }
  // }, [branchData]);

  // useEffect(() => {
  //   console.log('report type')
  // setValue('currentToDate', '');
  // setValue('previousToDate', '');
  // setValue('currentFromDate', '');
  // setValue('previousFromDate', '');
  // }, [watch('reportType')]);

  useEffect(() => {
    switch (filtering?.reportType) {
      case 'IS':
        setValue('branchId', filtering?.branchId);
        setValue('accType', filtering?.accType);
        setValue('dateFilter', filtering?.dateFilter);
        setValue('currentToDate', filtering?.currentToDate);
        setValue('currentFromDate', filtering?.currentFromDate);
        setValue('previousToDate', filtering?.previousToDate);
        setValue('previousFromDate', filtering?.previousFromDate);
        setValue('reportType', filtering?.reportType);
        setValue('isIgnoreClosingYear', filtering?.isIgnoreClosingYear);
        setValue('isIgnoreZero', filtering?.isIgnoreZero);

        break;
      case 'BS':
        setValue('branchId', filtering?.branchId);
        setValue('accType', filtering?.accType);
        setValue('dateFilter', filtering?.dateFilter);
        setValue('currentToDate', filtering?.currentToDate);
        setValue('reportType', filtering?.reportType);
        setValue('isIgnoreClosingYear', filtering?.isIgnoreClosingYear);
        setValue('isIgnoreZero', filtering?.isIgnoreZero);
        setValue('previousToDate', filtering?.previousToDate);

        break;

      default:
        setValue('dateFilter', 'vd');
        setValue('reportType', 'BS');
        setValue('isIgnoreZero', false);
        setValue('isIgnoreClosingYear', false);
        setValue('branchId', 2);
        break;
    }
  }, [filtering]);

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {watch('reportType') === 'BS'
              ? BS_filterFields.map((item, index) => (
                  <Col
                    key={index}
                    lg={
                      item?.name === 'BranchSelection' ||
                      item?.name === 'dateRange_BS' ||
                      item?.name === 'dateFilter'
                        ? 12
                        : 6
                    }>
                    <fieldset
                      key={item?.index}
                      className="border border-2 rounded"
                      style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      {item?.name === 'dateRange_BS' ? (
                        <div className="row">
                          {item?.options?.map((field, index) => (
                            <div key={index} className="col-6">
                              <div className="form-group row mb-3">
                                <label
                                  className="col-lg-4 col-form-label"
                                  htmlFor="val-validFrom">
                                  {field?.label}
                                  {field?.name === 'currentToDate' && (
                                    <span className="text-danger">&nbsp;*</span>
                                  )}
                                </label>
                                <div className="col-lg-8">
                                  <AccDatePickerController
                                    control={control}
                                    name={field?.name}
                                    dateOnly
                                    canEdit
                                  />{' '}
                                  {/* {errors?.[field?.name]?.message} */}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : item?.name === 'Others' ? (
                        <div className="row">
                          {item?.options?.map(
                            (field, index) =>
                              field?.name === 'isIgnoreZero' && (
                                <div key={index} className="col-md-6">
                                  <CommonInputFields
                                    errors={errors}
                                    type={field?.type}
                                    name={field?.name}
                                    control={control}
                                    {...field}
                                  />
                                </div>
                              )
                          )}
                        </div>
                      ) : (
                        <div key={index}>
                          <CommonInputFields
                            errors={errors}
                            control={control}
                            type={item?.type}
                            name={item.name}
                            {...item}
                          />
                        </div>
                      )}
                    </fieldset>
                  </Col>
                ))
              : IS_filterFields.map((item, index) => (
                  <Col
                    key={index}
                    lg={
                      item?.name === 'BranchSelection' ||
                      item?.name === 'dateFilter'
                        ? 12
                        : 6
                    }>
                    <fieldset
                      key={item?.index}
                      className="border border-2 rounded"
                      style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      {
                        // item?.name === 'BranchSelection' ? (
                        //   // Render content for 'BranchSelection'
                        //   <div className="row">
                        //     {item?.options?.map((field, index) => (
                        //       <div key={index} className="col-md-6">
                        //         <CommonInputFields
                        //           label={field?.label}
                        //           errors={errors}
                        //           type={field?.type}
                        //           name={field?.name}
                        //           required={true}
                        //           control={control}
                        //           {...field}
                        //           {...(field?.type === 'dropdown'
                        //             ? { getSelectedValue, fnCustomLabel }
                        //             : {})}
                        //         />
                        //       </div>
                        //     ))}
                        //   </div>
                        // ) :

                        item?.name === 'dateRange_IS' ? (
                          <div className="row">
                            {item?.options?.map((field, index) => (
                              <div key={index}>
                                <div className="form-group row mb-3">
                                  <label
                                    className="col-lg-4 col-form-label"
                                    htmlFor="val-validFrom">
                                    {field?.label}
                                    {/* <span className="text-danger">&nbsp;*</span> */}
                                  </label>
                                  <div className="col-lg-8">
                                    <AccDatePickerController
                                      control={control}
                                      name={field?.name}
                                      dateOnly
                                      canEdit
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : item?.name === 'Others' ? (
                          <div className="row">
                            {item?.options?.map((field, index) => (
                              <div key={index} className="col-md-6">
                                <CommonInputFields
                                  errors={errors}
                                  type={field?.type}
                                  name={field?.name}
                                  control={control}
                                  {...field}
                                />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div key={index}>
                            <CommonInputFields
                              errors={errors}
                              control={control}
                              type={item?.type}
                              name={item.name}
                              {...item}
                            />
                          </div>
                        )
                      }
                    </fieldset>
                  </Col>
                ))}
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              // disabled={isDisable}
            >
              {PREVIEW}
            </Button>

            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                reset();

                // if (userData?.branchId) {
                //   setIsDisable(false);
                // } else {
                //   setIsDisable(true);
                // }
              }}>
              {CLEAR}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateFinancialReport;

