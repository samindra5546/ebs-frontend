import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FORM_TEXTS } from '../../utils/formText';
import CommonInputFields from '../common/CommonInputFields';
import { API } from '../../api/endpoints';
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
      setValue('profitCenterId', parseInt(filtering?.profitCenterId) || null, {
        shouldDirty: true
      });
      setValue(
        'financialCenterId',
        parseInt(filtering?.financialCenterId) || null,
        {
          shouldDirty: true
        }
      );
      setValue(
        'businessCenterId',
        parseInt(filtering?.businessCenterId) || null,
        {
          shouldDirty: true
        }
      );
      setValue(
        'departmentSetupId',
        parseInt(filtering?.departmentSetupId) || null,
        {
          shouldDirty: true
        }
      );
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
            <Col key={item.id} lg={item?.name === 'center' ? 12 : 6}>
              <fieldset
                className="border border-2 rounded"
                style={{
                  marginBottom: '1rem',
                  paddingLeft: '1rem',
                  paddingRight: '1rem',
                  paddingBottom: '1rem'
                }}>
                <legend className="float-none w-auto fs-4 fw-bold">
                  {item?.title}
                </legend>

                <div
                  className="grid gap-3"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))'
                  }}>
                  {item?.options?.map((field) => (
                    <div key={field.name}>
                      <>
                        {field?.name === 'accountNumber' ? (
                          <div className="position-relative">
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
                              floatingLabel={true}
                              noBottomMargin={true}
                            />

                            <Button
                              className="position-absolute p-2"
                              variant="outline-primary"
                              style={{
                                right: 0,
                                bottom: errors?.accountNumber ? '18px' : 0
                              }}>
                              <BiSearch
                                size={25}
                                onClick={() => {
                                  setShowModal(true);
                                }}
                              />
                            </Button>
                          </div>
                        ) : (
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            floatingLabel={true}
                            required={field?.required}
                            placeholder={field?.placeholder}
                            disabled={field?.disabled}
                            noBottomMargin={true}
                            {...(field?.type === 'searchableDropdown' && {
                              labelKey: field?.dataLabel,
                              valueKey: field?.dataValue,
                              options: field?.options,
                              isClearable: true,
                              optionMaxWidth: '400px'
                              // floatingLabel: false
                            })}
                            {...(field?.type === 'datePicker' && {
                              canEdit: true
                            })}
                          />
                        )}
                      </>
                    </div>
                  ))}
                </div>
              </fieldset>
            </Col>
          ))}
        </Row>

        {errors?.['']?.message && (
          <p className="text-danger text-center">{errors?.['']?.message}</p>
        )}

        <div className="d-flex justify-content-center gap-3">
          <Button
            type="button"
            variant="danger"
            onClick={() => reset()}
            disabled={!isDirty}>
            {CLEAR}
          </Button>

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

