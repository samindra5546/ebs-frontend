import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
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
import LedgerReportSchema from '../centralconfiguration/validation/ledger-report-validation-schema.js';
import { isEmptyObject } from '../../utils/commonFunc.js';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const CreateLedgerSummaryReport = ({
  fields,
  setFields,
  filtering,
  setSpecialParams
}) => {
  const [showModal, setShowModal] = useState(false);
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const getItemFromParentGlTable = (obj) => {
    if (!obj) return;
    setValue('accountNumber', obj?.accountNo || '', { shouldDirty: true });
    setValue('accountName', obj?.accName || '', { shouldDirty: true });
    setValue('chartOfAccountId', obj?.id || '', { shouldDirty: true });
    setValue('accTypeId', obj?.accTypeId || '', { shouldDirty: true });

    clearErrors('accountNumber');

    setSpecialParams({
      isReconGL: obj?.isReconGL,
      reconGLType: obj?.reconGLType,
      reconGLFor: obj?.reconGLFor,
      glIndicatorId: obj?.glIndicatorId,
      statementType: obj?.statementType === 2 ? 'BS' : 'IS'
    });
  };

  useEffect(() => {
    // console.log(filtering);
    if (filtering) {
      setValue('accTypeId', filtering?.accTypeId || '', { shouldDirty: true });
      setValue('accountName', filtering?.accountName || '', {
        shouldDirty: true
      });
      setValue('accountNumber', filtering?.accountNumber || '', {
        shouldDirty: true
      });
      setValue('chartOfAccountId', filtering?.chartOfAccountId || '', {
        shouldDirty: true
      });
      // setValue('dateFilter', filtering?.dateFilter || '', {
      //   shouldDirty: true
      // });
      setValue('fromDate', filtering?.fromDate || '', { shouldDirty: true });
      setValue('toDate', filtering?.toDate || '', { shouldDirty: true });
      setValue('isIgnoreClosingYear', filtering?.isIgnoreClosingYear || false, {
        shouldDirty: true
      });
      setValue('isIgnoreZero', filtering?.isIgnoreZero || false, {
        shouldDirty: true
      });
    }
  }, [filtering]);

  const initialDate = '';
  // const initialDate = new Date(new Date().setHours(0, 0, 0, 0));

  const {
    handleSubmit,
    setValue,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(LedgerReportSchema),
    defaultValues: {
      accTypeId: '',
      accountName: '',
      accountNumber: '',
      chartOfAccountId: '',
      isIgnoreZero: true,
      isIgnoreClosingYear: false,
      fromDate: '',
      toDate: '',
      businessCenterId: null,
      profitCenterId: null,
      financialCenterId: null,
      departmentSetupId: null
    }
  });

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);
  };

  // const fromDate = watch('fromDate');
  // const toDate = watch('toDate');

  // const handleDateChange = useCallback(() => {
  //   if (new Date(fromDate) > new Date(toDate)) {
  //     setValue('toDate', fromDate, { shouldDirty: true });
  //     clearErrors('toDate');
  //   }
  // }, [fromDate, toDate, setValue, clearErrors]);

  // useEffect(() => {
  //   handleDateChange();
  // }, [fromDate, handleDateChange]);

  const getSelectedValueParentGlName = (obj) => {
    if (isEmptyObject(obj)) return;
    setValue('accountName', obj?.accName || '', { shouldDirty: true });
    setValue('accTypeId', obj?.accTypeId || '', { shouldDirty: true });
    setValue('chartOfAccountId', obj?.id || '', { shouldDirty: true });
    clearErrors('accountName');

    setSpecialParams({
      isReconGL: obj?.isReconGL,
      reconGLType: obj?.reconGLType,
      reconGLFor: obj?.reconGLFor,
      reconGlId: obj?.id,
      statementType: obj?.statementType === 2 ? 'BS' : 'IS'
    });
  };

  const accountNumberValue = watch('accountNumber');
  useEffect(() => {
    if (!accountNumberValue) {
      setValue('accountName', '', { shouldDirty: true });
      setValue('accTypeId', '', { shouldDirty: true });
      setValue('chartOfAccountId', '', { shouldDirty: true });
    }
  }, [accountNumberValue]);

  const GLType = 'c';

  return (
    <>
      <form onSubmit={handleSubmit(_handleSubmit)}>
        <Row>
          {fields?.map((item, index) => (
            <Col
              key={item.id}
              sm={
                item?.name === 'GlDetails' || item?.name === 'DateRange' || item?.name === 'center'
                  ? 12
                  : 6
              }>
              <fieldset
                className="border border-2 rounded"
                style={{
                  marginBottom: '1rem',
                  paddingLeft: '1rem',
                  paddingRight: '1rem'
                }}>
                <legend className="float-none w-auto fs-4 fw-bold">
                  {item?.title}
                </legend>

                {item?.name === 'GlDetails' || item.name=== 'center'? (
                  <div className="row"> 
                    {item?.options?.map((field) => (
                      <div key={field.name} className="col-lg-6">
                        <div className="position-relative">
                          {field?.name === 'accountNumber' ? (
                            <>
                              <CommonInputFields
                                label={field?.label}
                                errors={errors}
                                type={field?.type}
                                name={field?.name}
                                control={control}
                                getSelectedValue={getSelectedValueParentGlName}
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
                              {...(field?.type === 'searchableDropdown' && {
                                labelKey: field?.dataLabel,
                                valueKey: field?.dataValue,
                                options: field?.options,
                                isClearable: true
                              })}
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : item?.name === 'DateRange' ? (
                  <div className="row">
                    {item?.options?.map((field) => (
                      <div key={field.name} className="col-lg-6">
                        <div className="form-group mb-3 row">
                          <label
                            className="col-4 col-form-label fs-5"
                            htmlFor="val-validFrom">
                            {field?.label}
                            <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-8">
                            <AccDatePickerController
                              control={control}
                              name={field?.name}
                              dateOnly
                              canEdit
                              // min={
                              //   field.name === 'toDate'
                              //     ? new Date(fromDate)
                              //     : ''
                              // }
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

        {errors?.['']?.message && (
          <p className="text-danger text-center">{errors?.['']?.message}</p>
        )}

        <div className="d-flex align-items-center justify-content-center gap-3">
          <button
            type="reset"
            className="btn btn-danger"
            onClick={() => reset()}
            disabled={!isDirty}>
            {CLEAR}
          </button>

          <Button type="submit" variant="primary" disabled={!isDirty}>
            {GEN_REP}
          </Button>
        </div>
      </form>

      <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        size={'lg'}
        criteria={GLType}
        getItemFromParentGlTable={getItemFromParentGlTable}
      />
    </>
  );
};

export default CreateLedgerSummaryReport;

