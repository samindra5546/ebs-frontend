import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState, useCallback } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// import { useUserContext } from '../../../context/UserProvider';
import { FORM_TEXTS } from '../../utils/formText';
import CommonInputFields from '../common/CommonInputFields';
// import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import AccDatePickerController from '../common/AccDatePickerController';
import formatDate from '../../utils/formatDate';
import { BiSearch } from 'react-icons/bi';
import SearchModal from '../common/SearchModal';
import LedgerReportSchema from '../centralconfiguration/validation/ledgerreport-validation-schema';

const { PREVIEW, CLEAR } = FORM_TEXTS;

const CreateLedgerSummaryReport = ({ fields, setFields, filtering }) => {
  // const { userData } = useUserContext();
  const [showModal, setShowModal] = useState(false);
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;
    clearErrors('accountNumber');
    setValue('accountNumber', obj?.accountNo);
    setValue('accountName', obj?.accName);
    setValue('chartOfAccountId', obj?.id);
    setValue('accTypeId', obj?.accTypeId);
  };
  // const [isDisable, setIsDisable] = useState(false);

  // const { data: branchData } = useGET(API.Branchdropdownyear);

  useEffect(() => {
    // console.log(filtering);
    if (filtering) {
      setValue('accTypeId', filtering?.accTypeId);
      setValue('accountName', filtering?.accountName);
      setValue('accountNumber', filtering?.accountNumber);
      setValue('chartOfAccountId', filtering?.chartOfAccountId);
      setValue('dateFilter', filtering?.dateFilter);
      setValue('fromDate', filtering?.fromDate);
      setValue('toDate', filtering?.toDate);
      setValue('isIgnoreClosingYear', filtering?.isIgnoreClosingYear);
      setValue('isIgnoreZero', filtering?.isIgnoreZero);
    }
  }, [filtering]);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(LedgerReportSchema),
    defaultValues: {
      dateFilter: 'vd',
      // accType: '',
      accountNumber: '',
      chartOfAccountId: '',
      // reportType: 'summary',
      isIgnoreZero: true,
      isIgnoreClosingYear: false,
      // branchId: userData?.branchId || '',
      // branchName: userData?.branchName || '',
      fromDate: new Date(),
      toDate: new Date()
    }
  });

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);

    // const searchParams = new URLSearchParams({
    //   ...data,
    //   fromDate: formatDate(data?.fromDate),
    //   toDate: formatDate(data?.toDate)
    // });

    // const previewUrl = `/trail-balance-report/preview?${searchParams.toString()}`;
    // const existingWindow = window.open(previewUrl, 'trialBalanceReportPreview2');
    // if (existingWindow) existingWindow.focus();
  };

  // const getSelectedValue = (obj) => {
  //   // setValue('branchName', obj?.name ?? '');
  //   // setValue('branchId', obj?.id ?? '');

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
  //   if (new Date(watch('fromDate')) > new Date(watch('toDate'))) {
  //     setValue('toDate', [watch('fromDate')]);
  //   }
  // }, [watch('fromDate')]);

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate);
      clearErrors('toDate');
    }
  }, [fromDate, toDate, setValue, clearErrors]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  const getSelectedValueParentGlName = (obj) => {
    if (!obj) {
      setValue('accountName', '');
      return;
    }
    setValue('accountName', obj?.accName);
    clearErrors('accountName');
    setValue('accTypeId', obj?.accTypeId);
    // setValue('accountNumber', obj?.accountNo);
    setValue('chartOfAccountId', obj?.id);
  };

  const GLType = 'c';
  // const GLType = watch('glType');

  return (
    <div className="card-body">
      <div className="card-body">
        <div className="form-validation ">
          <form onSubmit={handleSubmit(_handleSubmit)}>
            <Row>
              {fields?.map((item, index) => (
                <Col
                  key={item.id}
                  sm={
                    item?.name === 'GlDetails' || item?.name === 'DateRange'
                      ? 12
                      : 6
                  }>
                  <fieldset
                    className="border rounded"
                    style={{
                      marginBottom: '2%',
                      paddingLeft:
                        item?.name === 'GlDetails' || item?.name === 'DateRange'
                          ? '1%'
                          : '2%'
                    }}>
                    <legend className="float-none w-auto fs-4 fw-bold">
                      {item?.title}
                    </legend>

                    {item?.name === 'GlDetails' ? (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={field.name} className="col-md-6">
                            <div className="position-relative">
                              {field?.name === 'accountNumber' ? (
                                <>
                                  <CommonInputFields
                                    label={field?.label}
                                    errors={errors}
                                    type={field?.type}
                                    name={field?.name}
                                    control={control}
                                    getSelectedValue={
                                      getSelectedValueParentGlName
                                    }
                                    asyncOptionsUrl={
                                      GLType === 'p'
                                        ? `${API.ChartOfParentAccountGetByGLCodeAndTypeId}?isActive=true&glCode=`
                                        : `${API.GlCode}?glCode=`
                                    }
                                    dataLabel="accountNo"
                                    dataValue="accountNo"
                                    placeholder={field?.placeholder}
                                    onPasteAutoFill
                                    required={field?.required}
                                  />

                                  <Button
                                    className="position-absolute top-0 p-2"
                                    variant="outline-primary"
                                    style={{ right: 0 }}>
                                    <BiSearch
                                      size={25}
                                      onClick={() => {
                                        setShowModal(true);
                                      }}
                                    />
                                  </Button>
                                </>
                              ) : (
                                <CommonInputFields
                                  label={field?.label}
                                  disabled
                                  type={field?.type}
                                  name={field?.name}
                                  control={control}
                                  placeholder={'Select Account To Autofill'}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : item?.name === 'DateRange' ? (
                      <div className="row">
                        {item?.options?.map((field) => (
                          <div key={field.name} className="col-md-6">
                            <div className="form-group mb-3 row">
                              <label
                                className="col-lg-4 col-form-label"
                                htmlFor="val-validFrom">
                                {field?.label}
                                <span className="text-danger">&nbsp;*</span>
                              </label>
                              <div className="col-lg-8">
                                <AccDatePickerController
                                  control={control}
                                  name={field?.name}
                                  dateOnly
                                  canEdit
                                  min={
                                    field.name === 'toDate'
                                      ? new Date(fromDate)
                                      : ''
                                  }
                                />
                              </div>
                            </div>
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
                    )}
                  </fieldset>
                </Col>
              ))}
            </Row>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <Button type="submit" variant="primary" className="mt-2">
                {PREVIEW}
              </Button>

              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={() => {
                  reset({
                    accountNumber: '',
                    chartOfAccountId: ''
                  });
                }}>
                {CLEAR}
              </button>
            </div>
          </form>

          <SearchModal
            show={showModal}
            onClose={handleCloseModal}
            size={'lg'}
            criteria={GLType}
            getItemFromParentGlTable={getItemFromParentGlTable}
          />
        </div>
      </div>
    </div>
  );
};

export default CreateLedgerSummaryReport;

