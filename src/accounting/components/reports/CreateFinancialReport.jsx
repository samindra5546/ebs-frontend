import React, { useEffect } from 'react';
import { Button, Col, Row, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import formatDate from '../../utils/formatDate';
import { FORM_TEXTS } from '../../utils/formText';
import CommonInputFields from '../common/CommonInputFields';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import { getActiveBranch } from '../../../utilities/localStorage';
import { useUserContext } from '../../../context/UserProvider';

const { CLEAR, GEN_REP } = FORM_TEXTS;

const CreateFinancialReport = ({
  BSfields = [],
  ISfields = [],
  currentForm = '',
  setCurrentForm,
  setFields,
  filtering
}) => {
  const { userData } = useUserContext();
  const availableBranches =
    userData?.userBranches
      ?.filter((b) => b?.branchTypeName === 'OperationalBranch')
      ?.map((b) => ({
        label: b?.branchName,
        value: b?.branchId,
        branchCurrency: b?.currencyCode
      })) ?? [];

  const activeBranch = getActiveBranch();
  const isActiveBranchConsolidated =
    activeBranch?.branchTypeName === 'ConsolidateBranch';

  const {
    handleSubmit: handleSubmitBS,
    setValue: setValueBS,
    reset: resetBS,
    control: controlBS,
    formState: { errors: errorsBS, isDirty: isDirtyBS }
  } = useForm({
    defaultValues: {
      // branchId: 2,
      // accType: '',
      // dateFilter: 'vd',

      currentToDate: '',
      isIgnoreClosingYear: false,
      isIgnoreZero: true,
      previousToDate: '',
      reportType: 'BS',
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode,
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const {
    handleSubmit: handleSubmitIS,
    setValue: setValueIS,
    reset: resetIS,
    control: controlIS,
    formState: { errors: errorsIS, isDirty: isDirtyIS }
  } = useForm({
    defaultValues: {
      // branchId: 2,
      // dateFilter: 'vd',
      
      currentToDate: '',
      currentFromDate: '',
      isIgnoreClosingYear: false,
      isIgnoreZero: true,
      previousToDate: '',
      previousFromDate: '',
      reportType: 'IS',
      profitCenterId: null,
      financialCenterId: null,
      businessCenterId: null,
      departmentSetupId: null
    }
  });

  const prepareParams = (data) => {
    if (data?.reportType === 'IS') {
      return {
        branchId: data?.branchId,
        accType: data?.accType,
        // dateFilter: data?.dateFilter,
        currentToDate: formatDate(data?.currentToDate) ?? '',
        currentFromDate: formatDate(data?.currentFromDate) ?? '',
        previousToDate: formatDate(data?.previousToDate) ?? '',
        previousFromDate: formatDate(data?.previousFromDate) ?? '',
        reportType: data?.reportType,
        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero,
        profitCenterId: data?.profitCenterId ?? null,
        financialCenterId: data?.financialCenterId ?? null,
        businessCenterId: data?.businessCenterId ?? null,
        departmentSetupId: data?.departmentSetupId ?? null
      };
    } else {
      return {
        // branchId: data?.branchId,
        // accType: data?.accType,
        // dateFilter: data?.dateFilter,

        currentToDate: formatDate(data?.currentToDate) ?? '',
        previousToDate: formatDate(data?.previousToDate) ?? '',
        reportType: data?.reportType,
        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero,
        currencyCode: data?.currencyCode,
        branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
      };
    }
  };

  const _handleSubmit = (data) => {
    const preparedData = prepareParams(data);

    if (preparedData?.reportType === 'BS' && !preparedData?.currentToDate) {
      notifyError('Current year as on date is required');
      return;
    }

    if (
      preparedData?.reportType === 'BS' &&
      new Date(preparedData?.previousToDate) >=
        new Date(preparedData?.currentToDate)
    ) {
      notifyError('Comparative Year as on date must be less than current year');
      return;
    }

    if (
      preparedData?.reportType === 'IS' &&
      new Date(preparedData?.currentFromDate) >
        new Date(preparedData?.currentToDate)
    ) {
      notifyError('Current Year "From Date" is greater than "To Date"');
      return;
    }

    if (
      preparedData?.reportType === 'IS' &&
      new Date(preparedData?.previousFromDate) >
        new Date(preparedData?.previousToDate)
    ) {
      notifyError('Comparative Year "From Date" is greater than "To Date"');
      return;
    }

    if (
      (preparedData?.reportType === 'IS' &&
        new Date(preparedData?.previousFromDate) >=
          new Date(preparedData?.currentFromDate)) ||
      new Date(preparedData?.previousToDate) >=
        new Date(preparedData?.currentFromDate)
    ) {
      notifyError(
        '"Comparative Year Dates" must be less than Current Year "From Date"'
      );
      return;
    }

    if (
      preparedData?.reportType === 'IS' &&
      (!preparedData?.currentToDate || !preparedData?.currentFromDate)
    ) {
      notifyError('Current year dates are required');
      return;
    }

    setFields(preparedData);
  };

  const setISinitialValue = () => {
    // setValueIS('dateFilter', 'vd', { shouldDirty: true });
    setValueIS('reportType', 'IS', { shouldDirty: true });
    setValueIS('isIgnoreZero', true, { shouldDirty: true });
    setValueIS('isIgnoreClosingYear', false, { shouldDirty: true });
    setValueIS('branchId', 2, { shouldDirty: true });
  };

  const setBSinitialValue = () => {
    // setValueBS('dateFilter', 'vd', { shouldDirty: true });
    // setValueBS('branchId', 2, { shouldDirty: true });

    setValueBS('reportType', 'BS', { shouldDirty: true });
    setValueBS('isIgnoreZero', true, { shouldDirty: true });
    setValueBS('isIgnoreClosingYear', false, { shouldDirty: true });
    setValueBS(
      'currencyCode',
      isActiveBranchConsolidated ? 'bdt' : activeBranch?.currencyCode,
      {
        shouldDirty: true
      }
    );
    setValueBS(
      'branchIds',
      isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }],
      {
        shouldDirty: true
      }
    );
  };

  useEffect(() => {
    switch (filtering?.reportType) {
      case 'IS':
        setValueIS('branchId', filtering?.branchId || 2, {
          shouldDirty: true
        });
        setValueIS('accType', filtering?.accType || '', { shouldDirty: true });
        // setValueIS('dateFilter', filtering?.dateFilter || '', {
        //   shouldDirty: true
        // });
        setValueIS('currentToDate', filtering?.currentToDate || '', {
          shouldDirty: true
        });
        setValueIS('currentFromDate', filtering?.currentFromDate || '', {
          shouldDirty: true
        });
        setValueIS('previousToDate', filtering?.previousToDate || '', {
          shouldDirty: true
        });
        setValueIS('previousFromDate', filtering?.previousFromDate || '', {
          shouldDirty: true
        });
        setValueIS('reportType', filtering?.reportType || '', {
          shouldDirty: true
        });
        setValueIS('isIgnoreClosingYear', !!filtering?.isIgnoreClosingYear, {
          shouldDirty: true
        });
        setValueIS('isIgnoreZero', !!filtering?.isIgnoreZero, {
          shouldDirty: true
        });
        setValueIS('profitCenterId', filtering?.profitCenterId || null, {
          shouldDirty: true
        });
        setValueIS('financialCenterId', filtering?.financialCenterId || null, {
          shouldDirty: true
        });
        setValueIS('businessCenterId', filtering?.businessCenterId || null, {
          shouldDirty: true
        });
        setValueIS('departmentSetupId', filtering?.departmentSetupId || null, {
          shouldDirty: true
        });

        break;
      case 'BS':
        // setValueBS('branchId', filtering?.branchId || 2, {
        //   shouldDirty: true
        // });
        // setValueBS('accType', filtering?.accType || '', { shouldDirty: true });
        // setValueBS('dateFilter', 'vd', { shouldDirty: true });

        setValueBS('currentToDate', filtering?.currentToDate || '', {
          shouldDirty: true
        });
        setValueBS('reportType', 'BS', { shouldDirty: true });
        setValueBS('isIgnoreClosingYear', false, { shouldDirty: true });
        setValueBS('isIgnoreZero', !!filtering?.isIgnoreZero, {
          shouldDirty: true
        });
        setValueBS('previousToDate', filtering?.previousToDate || '', {
          shouldDirty: true
        });
        setValueBS('currencyCode', activeBranch?.currencyCode, {
          shouldDirty: true
        });
        setValueBS(
          'branchIds',
          isActiveBranchConsolidated
            ? availableBranches
            : [
                {
                  label: activeBranch?.branchName,
                  value: activeBranch?.branchId
                }
              ],
          {
            shouldDirty: true
          }
        );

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
    <Tabs
      defaultActiveKey={currentForm || 'BS'}
      id="financial-statement"
      className="mb-3"
      style={{ fontWeight: 'bold', fontSize: '15px' }}
      onSelect={(form) => handleFormChange(form)}>
      <Tab eventKey="BS" title="Balance Sheet">
        <form onSubmit={handleSubmitBS(_handleSubmit)}>
          <Row>
            {BSfields.map((item) => (
              <Col key={item?.id} sm={12}>
                <fieldset
                  // key={item?.index}
                  className="border border-2 rounded"
                  style={{
                    marginBottom: '1rem',
                    paddingLeft: '1rem',
                    paddingRight: '1rem'
                  }}>
                  <legend className="float-none w-auto fs-4 fw-bold">
                    {item?.title}
                  </legend>

                  <>
                    {item?.name === 'dateRange' && (
                      <Row>
                        {item?.options?.map((field, index) => (
                          <Col lg={6} key={index}>
                            <CommonInputFields
                              control={controlBS}
                              type={'datePicker'}
                              name={field?.name}
                              label={field?.label}
                              canEdit={true}
                              required={!!(field?.name === 'currentToDate')}
                              onDateSelect={(e) =>
                                setValueBS(field?.name, e || '', {
                                  shouldDirty: true
                                })
                              }
                            />
                          </Col>
                        ))}
                      </Row>
                    )}

                    {item?.name === 'Others' && (
                      <Row>
                        {item?.options?.map((field, index) => (
                          <Col key={index} lg={6} xl={4}>
                            <CommonInputFields
                              errors={errorsBS}
                              type={field?.type}
                              name={field?.name}
                              control={controlBS}
                              {...field}
                              {...(field?.type === 'radioGroup' && {
                                options: isActiveBranchConsolidated
                                  ? field?.options?.filter((op) => op?.code > 1)
                                  : field?.options,
                                dataLabel: field?.dataLabel,
                                dataValue: field?.dataValue
                              })}
                              {...(field?.type ===
                                'searchableMultiselectDropdown' && {
                                // labelKey: field?.dataLabel,
                                // valueKey: field?.dataValue,
                                options: field?.options,
                                disabled: !isActiveBranchConsolidated
                              })}
                            />
                          </Col>
                        ))}
                      </Row>
                    )}
                  </>
                </fieldset>
              </Col>
            ))}
          </Row>

          <div className="d-flex align-items-center justify-content-center gap-3">
            <Button
              type="reset"
              variant="danger"
              onClick={() => {
                resetBS();
                setBSinitialValue();
              }}
              disabled={!isDirtyBS}>
              {CLEAR}
            </Button>

            <Button type="submit" variant="success" disabled={!isDirtyBS}>
              {GEN_REP}
            </Button>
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
                    style={{
                      marginBottom: '1rem',
                      paddingLeft: '1rem',
                      paddingRight: '1rem'
                    }}>
                    <legend className="float-none w-auto fs-4 fw-bold">
                      {item?.title}
                    </legend>

                    {item?.name === 'dateRange' ? (
                      <>
                        {item?.options?.map((field, index) => (
                          <CommonInputFields
                            key={index}
                            control={controlIS}
                            type={'datePicker'}
                            name={field?.name}
                            label={field?.label}
                            canEdit={true}
                            required={
                              !!(
                                field?.name === 'currentToDate' ||
                                field?.name === 'currentFromDate'
                              )
                            }
                            onDateSelect={(e) =>
                              setValueIS(field?.name, e || '', {
                                shouldDirty: true
                              })
                            }
                          />
                        ))}
                      </>
                    ) : item?.name === 'Others' ? (
                      <>
                        <div className="row">
                          {item?.options
                            ?.filter((field) => field?.type == 'checkbox')
                            ?.map((field, index) => (
                              <div
                                key={index}
                                className="col-lg-6 col-xl-4 col-xxl-4">
                                <CommonInputFields
                                  errors={errorsIS}
                                  type={field?.type}
                                  name={field?.name}
                                  control={controlIS}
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
                        <div className="row">
                          {item?.options
                            ?.filter((field) => field?.type !== 'checkbox')
                            ?.map((field, index) => (
                              <div
                                key={index}
                                className="col-lg-6 col-xl-3 col-xxl-3">
                                <CommonInputFields
                                  errors={errorsIS}
                                  type={field?.type}
                                  name={field?.name}
                                  control={controlIS}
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
                      </>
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

            <div className="d-flex align-items-center justify-content-center gap-3">
              <Button
                type="reset"
                variant="danger"
                onClick={() => {
                  resetIS();
                  setISinitialValue();
                }}
                disabled={!isDirtyIS}>
                {CLEAR}
              </Button>

              <Button type="submit" variant="success" disabled={!isDirtyIS}>
                {GEN_REP}
              </Button>
            </div>
          </form>
        </div>
      </Tab>
    </Tabs>
  );
};

export default CreateFinancialReport;

