import React, { useState, useEffect } from 'react';
// import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row, Tabs, Tab } from 'react-bootstrap';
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

const CreateFinancialReport = ({
  BSfields = [],
  ISfields = [],
  currentForm = '',
  setCurrentForm,
  setFields,
  filtering
}) => {
  // const { userData } = useUserContext();
  // const [isDisable, setIsDisable] = useState(false);

  // const { data: branchData } = useGET(API.Branchdropdownyear);

  // const filterFields = fields;
  // const bsFilterArr = [3, 4, 6, 7];
  // const BS_filterFields = filterFields.filter((item) =>
  // bsFilterArr.includes(item.id)
  // );
  // const IS_filterFields = filterFields.filter((item) => item.id !== 7);

  // console.log(BS_filterFields);
  // console.log(IS_filterFields);

  // const {
  // register,
  // handleSubmit,
  // setValue,
  // getValues,
  // setFocus,
  // reset,
  // clearErrors,
  // control,
  // watch,
  // formState: { errors }
  // } = useForm({
  // // resolver: yupResolver(FinancialReportValidationSchema),
  // // defaultValues: {
  // // dateFilter: 'vd',
  // // reportType: 'BS',
  // // isIgnoreZero: false,
  // // isIgnoreClosingYear: false,
  // // branchId: 2
  // // // branchId: userData?.branchId || '',
  // // // branchName: userData?.branchName || '',
  // // // fromDate: new Date(),
  // // // toDate: new Date()
  // // // currentToDate: new Date()
  // // }
  // });

  const {
    register: registerBS,
    handleSubmit: handleSubmitBS,
    setValue: setValueBS,
    getValues: getValuesBS,
    setFocus: setFocusBS,
    reset: resetBS,
    clearErrors: clearErrorsBS,
    control: controlBS,
    watch: watchBS,
    formState: { errors: errorsBS }
  } = useForm();

  const {
    register: registerIS,
    handleSubmit: handleSubmitIS,
    setValue: setValueIS,
    getValues: getValuesIS,
    setFocus: setFocusIS,
    reset: resetIS,
    clearErrors: clearErrorsIS,
    control: controlIS,
    watch: watchIS,
    formState: { errors: errorsIS }
  } = useForm();

  const prepareParams = (data) => {
    if (data?.reportType === 'IS') {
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
    } else {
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
    }
  };

  const _handleSubmit = (data) => {
    // console.log(data);
    const preparedData = prepareParams(data);

    if (preparedData?.reportType === 'BS' && !preparedData?.currentToDate) {
      notifyError('Current year as on date is required');
      return;
    }
    if (
      preparedData?.reportType === 'IS' &&
      (!preparedData?.currentToDate || !preparedData?.currentFromDate)
    ) {
      notifyError('Current year date is required');
      return;
    }
    setFields(preparedData);

    //--------------------------------------------------------------------------------------------

    // const { fromDate, toDate, ...filteredWithOutFromDateAndToDate } = data;

    // console.log(filteredWithOutFromDateAndToDate);

    // const searchParams = new URLSearchParams({
    // ...filteredWithOutFromDateAndToDate
    // // fromDate: dateFormatter(data?.fromDate),
    // // toDate: dateFormatter(data?.toDate)
    // });

    // const previewUrl = `/financial-report/preview?${searchParams.toString()}`;

    // let existingWindow = null;
    // if (data?.reportType === 'BS')
    // existingWindow = window.open(previewUrl, 'financialReportPreviewBS');
    // else existingWindow = window.open(previewUrl, 'financialReportPreviewIS');

    // if (existingWindow) existingWindow.focus();
  };

  // const getSelectedValue = (obj) => {
  // console.log(obj)
  // setValue('branchName', obj?.name ?? '');
  // setValue('branchId', obj?.id ?? '');

  // if (obj?.name) {
  // setIsDisable(false);
  // } else {
  // setIsDisable(true);
  // }
  // };

  // custom drop-down-label maker
  // const fnCustomLabel = (label) => {
  // const fLabel = `${label.name} - ${label.code}`;
  // return fLabel;
  // };

  // side-effects
  // useEffect(() => {
  // if (branchData) {
  // const defaultBranch = branchData?.data?.[0];
  // getSelectedValue(defaultBranch);
  // }
  // }, [branchData]);

  // useEffect(() => {
  // console.log('report type')
  // setValue('currentToDate', '');
  // setValue('previousToDate', '');
  // setValue('currentFromDate', '');
  // setValue('previousFromDate', '');
  // }, [watch('reportType')]);

  const setISinitialValue = () => {
    setValueIS('dateFilter', 'vd');
    setValueIS('reportType', 'IS');
    setValueIS('isIgnoreZero', false);
    setValueIS('isIgnoreClosingYear', false);
    setValueIS('branchId', 2);
  };

  const setBSinitialValue = () => {
    setValueBS('dateFilter', 'vd');
    setValueBS('reportType', 'BS');
    setValueBS('isIgnoreZero', false);
    setValueBS('isIgnoreClosingYear', false);
    setValueBS('branchId', 2);
  };

  useEffect(() => {
    switch (filtering?.reportType) {
      case 'IS':
        setValueIS('branchId', filtering?.branchId);
        setValueIS('accType', filtering?.accType);
        setValueIS('dateFilter', filtering?.dateFilter);
        setValueIS('currentToDate', filtering?.currentToDate);
        setValueIS('currentFromDate', filtering?.currentFromDate);
        setValueIS('previousToDate', filtering?.previousToDate);
        setValueIS('previousFromDate', filtering?.previousFromDate);
        setValueIS('reportType', filtering?.reportType);
        setValueIS('isIgnoreClosingYear', filtering?.isIgnoreClosingYear);
        setValueIS('isIgnoreZero', filtering?.isIgnoreZero);

        break;
      case 'BS':
        setValueBS('branchId', filtering?.branchId);
        setValueBS('accType', filtering?.accType);
        setValueBS('dateFilter', 'vd');
        setValueBS('currentToDate', filtering?.currentToDate);
        setValueBS('reportType', 'BS');
        setValueBS('isIgnoreClosingYear', false);
        setValueBS('isIgnoreZero', filtering?.isIgnoreZero);
        setValueBS('previousToDate', filtering?.previousToDate);

        break;

      default:
        setBSinitialValue();
        break;
    }
  }, [filtering]);

  const handleFormChange = (form) => {
    setCurrentForm(form);
    resetBS();
    resetIS();
    form === 'IS' ? setISinitialValue() : setBSinitialValue();
  };

  return (
    <div className="card-body">
      <Tabs
        defaultActiveKey={currentForm || 'BS'}
        id="financial-statement"
        className="mb-3"
        style={{ fontWeight: 'bold', fontSize: '15px' }}
        onSelect={(form) => handleFormChange(form)}>
        <Tab eventKey="BS" title="Balance Sheet">
          <form onSubmit={handleSubmitBS(_handleSubmit)}>
            <Row>
              {BSfields.map((item, index) => (
                <Col key={index} lg={item?.name === 'dateRange' ? 12 : 6}>
                  <fieldset
                    key={item?.index}
                    className="border border-2 rounded"
                    style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                    <legend className="float-none w-auto fs-4 fw-bold">
                      {item?.title}
                    </legend>

                    <>
                      {item?.name === 'dateRange' && (
                        <div className="row">
                          {item?.options?.map((field, index) => (
                            <div key={index} className="col-6">
                              <div className="form-group row mb-3">
                                <label
                                  className="col-lg-4 col-form-label fs-5"
                                  htmlFor="val-validFrom">
                                  {field?.label}
                                  {field?.name === 'currentToDate' && (
                                    <span className="text-danger">&nbsp;*</span>
                                  )}
                                </label>
                                <div className="col-lg-8">
                                  <AccDatePickerController
                                    control={controlBS}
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
                      )}

                      {item?.name === 'Others' && (
                        <div className="row">
                          {item?.options?.map(
                            (field, index) =>
                              field?.name === 'isIgnoreZero' && (
                                <div key={index} className="col-md-6">
                                  <CommonInputFields
                                    errors={errorsBS}
                                    type={field?.type}
                                    name={field?.name}
                                    control={controlBS}
                                    {...field}
                                  />
                                </div>
                              )
                          )}
                        </div>
                      )}
                    </>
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
                  resetBS();
                  setBSinitialValue();

                  // if (userData?.branchId) {
                  // setIsDisable(false);
                  // } else {
                  // setIsDisable(true);
                  // }
                }}>
                {CLEAR}
              </button>
            </div>
          </form>
        </Tab>

        <Tab eventKey="IS" title="Income Statement">
          <div className="form-validation ">
            <form onSubmit={handleSubmitIS(_handleSubmit)}>
              <Row>
                {ISfields.map((item, index) => (
                  <Col key={index} lg={item?.name === 'Others' ? 12 : 6}>
                    <fieldset
                      key={item?.index}
                      className="border border-2 rounded"
                      style={{ marginBottom: '2%', paddingLeft: '2%' }}>
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {item?.title}
                      </legend>

                      {item?.name === 'dateRange' ? (
                        <div className="row">
                          {item?.options?.map((field, index) => (
                            <div key={index}>
                              <div className="form-group row mb-3">
                                <label
                                  className="col-lg-4 col-form-label fs-5"
                                  htmlFor="val-validFrom">
                                  {field?.label}
                                  {(field?.name === 'currentToDate' ||
                                    field?.name === 'currentFromDate') && (
                                    <span className="text-danger">&nbsp;*</span>
                                  )}
                                </label>
                                <div className="col-lg-8">
                                  <AccDatePickerController
                                    control={controlIS}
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
                                errors={errorsIS}
                                type={field?.type}
                                name={field?.name}
                                control={controlIS}
                                {...field}
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div key={index}>
                          <CommonInputFields
                            errors={errorsIS}
                            control={controlIS}
                            type={item?.type}
                            name={item.name}
                            {...item}
                          />
                        </div>
                      )}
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
                    resetIS();
                    setISinitialValue();

                    // if (userData?.branchId) {
                    // setIsDisable(false);
                    // } else {
                    // setIsDisable(true);
                    // }
                  }}>
                  {CLEAR}
                </button>
              </div>
            </form>
          </div>
        </Tab>
      </Tabs>

      {/* <div className="form-validation ">
</div> */}
    </div>
  );
};

export default CreateFinancialReport;

