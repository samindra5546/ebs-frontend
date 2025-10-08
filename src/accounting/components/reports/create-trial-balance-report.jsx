import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useUserContext } from '../../../context/UserProvider';
// import { dateFormatter } from '../../../utilities/dateFormatter';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
import TrialBalanceReportSchema from '../centralconfiguration/validation/trialBalanceValidationSchema';
import AccDatePickerController from '../common/AccDatePickerController';
import CommonInputFields from '../common/CommonInputFields';
import { isEmptyObject } from '../../utils/commonFunc';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const CreateTrialBalanceReport = ({ fields, setFields, filtering = {} }) => {
  const { userData } = useUserContext();

  const [isDisable, setIsDisable] = useState(false);

  const { data: branchData } = useGET(API.Branchdropdownyear);

  const initialDate = '';
  // const initialDate = new Date(new Date().setHours(0, 0, 0, 0));

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(TrialBalanceReportSchema),
    defaultValues: {
      accType: '',
      branchId: branchData?.data?.[0]?.id || 2,
      branchName: branchData?.data?.[0]?.name || userData?.branchName || '',
      // dateFilter: 'vd',
      reportType: 'summary',
      isIgnoreZero: true,
      isIgnoreClosingYear: false,
      fromDate: initialDate,
      toDate: initialDate,
      profitCenterId: null,
      financialCenterId: null,
      businessCenterId: null,
      departmentSetupId: null
    }
  });

  useEffect(() => {
    !isEmptyObject(filtering) &&
      Object.entries(filtering).forEach(([key, value]) => {
        setValue(key, value);
      });
  }, [filtering]);

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      profitCenterId: data.profitCenterId ?? null,
      financialCenterId: data.financialCenterId ?? null,
      businessCenterId: data.businessCenterId ?? null,
      departmentSetupId: data.departmentSetupId ?? null,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);
  };

  // custom drop-down-label maker
  const fnCustomLabel = (label) => {
    const fLabel = `${label.name} - ${label.code}`;
    return fLabel;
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

  return (
    <form onSubmit={handleSubmit(_handleSubmit)}>
      <Row>
        {fields.map((item, index) => (
          <Col
            key={index}
            sm={
              item?.name === 'accType' || item?.name === 'reportType' ? 6 : 12
            }>
            <fieldset
              key={item?.index}
              className="border border-2 rounded"
              style={{
                marginBottom: '1rem',
                paddingLeft: '1rem',
                paddingRight: '1rem'
              }}>
              <legend className="float-none w-auto fs-4 fw-bold">
                {item?.title}
              </legend>

              {item?.name === 'DateRange' ? (
                <div className="row">
                  {item?.options?.map((field, index) => (
                    <div key={index} className="col-md-6">
                      {/* <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...field}
                            minDate={
                              field.name === 'toDate'
                                ? new Date(watch('fromDate'))
                                : ''
                            }
                          /> */}
                      <div className="row pb-3">
                        <label
                          className="col-lg-4 col-form-label fs-5"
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
              ) : item?.name === 'Others' ? (
                <>
                  <div className="row">
                    <div className="d-flex gap-4">
                      {item?.options
                        ?.filter((field) => field?.type === 'checkbox')
                        ?.map((field, index) => (
                          <div key={index}>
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
                  </div>
                  {/* {watch('reportType') === 'details' && ( */}
                  <div className="row d-flex">
                    {item?.options
                      ?.filter((field) => field?.type !== 'checkbox')
                      ?.map((field, index) => (
                        <div
                          key={index}
                          className="col-lg-6 col-xl-4 col-xxl-4">
                          <CommonInputFields
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            {...(field?.type === 'searchableDropdown' && {
                              isClearable: true
                              // onChangeHandler: (data) => {
                              //   console.log(data);
                              // }
                            })}
                            {...field}
                          />
                        </div>
                      ))}
                  </div>
                  {/* )} */}
                </>
              ) : (
                <div key={index}>
                  <CommonInputFields
                    errors={errors}
                    control={control}
                    type={item?.type}
                    name={item.name}
                    noBottomMargin={true}
                    {...item}
                  />
                </div>
              )}
            </fieldset>
          </Col>
        ))}
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger m-0 ps-2 text-center">
          {errors?.['']?.message}
        </p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3">
        <button
          type="reset"
          className="btn btn-danger mt-2"
          onClick={() => reset()}
          disabled={!isDirty}>
          {CLEAR}
        </button>

        <Button
          type="submit"
          variant="primary"
          className="mt-2"
          disabled={isDisable}
          // disabled={isDisable || !fromDate || !toDate}
        >
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default CreateTrialBalanceReport;

