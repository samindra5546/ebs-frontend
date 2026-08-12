import React, { useEffect } from 'react';
import { Button, Col, Row, Tab, Tabs } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
// import { notifyError } from '@accounting/utils/customToast';
import { getActiveBranch } from '@/utilities/localStorage';
import { useUserContext } from '@/context/UserProvider';
import useDynamicCurrencyOptions, {
  toReportPayloadCurrency
} from '@accounting/hooks/useDynamicCurrencyOptions';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';

import { yupResolver } from '@hookform/resolvers/yup';
import { BSvalidationSchema, ISvalidationSchema } from './Validation';
import useBranches from '../useBranches';

const { CLEAR, GEN_REP } = FORM_TEXTS;

const CreateFinancialReport = ({
  BSfields = [],
  ISfields = [],
  currentForm = '',
  setCurrentForm,
  setFields,
  filtering,
  dimensionFields = [],
  dimensionLoading = false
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
  const { isActiveBranchConsolidated } = useBranches();

  //#region ----- Balance Sheet Form Setup -----
  const {
    handleSubmit: handleSubmitBS,
    setValue: setValueBS,
    reset: resetBS,
    control: controlBS,
    watch: watchBS,
    formState: { errors: errorsBS }
  } = useForm({
    resolver: yupResolver(BSvalidationSchema),
    defaultValues: {
      currentToDate: '',
      previousToDate: '',

      isIgnoreClosingYear: false,
      isIgnoreZero: true,

      reportType: 'BS',
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const { currencyOptions: bsCurrencyOptions } = useDynamicCurrencyOptions({
    watch: watchBS,
    setValue: setValueBS
  });

  const setBSinitialValue = () => {
    setValueBS('currentToDate', '');
    setValueBS('previousToDate', '');
    setValueBS('reportType', 'BS');
    setValueBS('isIgnoreZero', true);
    setValueBS('isIgnoreClosingYear', false);
    setValueBS(
      'currencyCode',
      isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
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
  //#endregion

  //#region ----- Income Statement Form Setup -----
  const {
    handleSubmit: handleSubmitIS,
    setValue: setValueIS,
    reset: resetIS,
    control: controlIS,
    watch: watchIS,
    formState: { errors: errorsIS }
  } = useForm({
    resolver: yupResolver(ISvalidationSchema),
    defaultValues: {
      currentToDate: '',
      currentFromDate: '',
      previousToDate: '',
      previousFromDate: '',

      isIgnoreClosingYear: false,
      isIgnoreZero: true,
      reportType: 'IS',

      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const { currencyOptions: isCurrencyOptions } = useDynamicCurrencyOptions({
    watch: watchIS,
    setValue: setValueIS
  });

  //dynamic dimensions for the Income Statement "Others" section
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const clearChildren = (parentId) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);
    children?.forEach((child) => {
      setValueIS(`dimension_${child?.id}`, null);
      clearChildren(child?.id);
    });
  };

  const searchableDropdownHandler = async (dimension, value) => {
    clearChildren(dimension?.id);
    if (!value?.id) return;
    const children = dimensionFields?.filter(
      (d) => d?.parentId === dimension?.id
    );
    await Promise.all(
      children?.map((child) => ensureOptions(child?.id, value?.id))
    );
  };

  const setISinitialValue = () => {
    setValueIS('currentToDate', '');
    setValueIS('currentFromDate', '');
    setValueIS('previousToDate', '');
    setValueIS('previousFromDate', '');

    setValueIS('isIgnoreZero', true);
    setValueIS('isIgnoreClosingYear', false);

    setValueIS('reportType', 'IS');

    setValueIS(
      'currencyCode',
      isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase()
    );
    setValueIS(
      'branchIds',
      isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    );
  };
  //#endregion

  const prepareParams = (data) => {
    if (data?.reportType === 'IS') {
      const dimensionData = dimensionResolver(data)?.[0];

      return {
        currentToDate: formatDate(data?.currentToDate) ?? '',
        currentFromDate: formatDate(data?.currentFromDate) ?? '',
        previousToDate: formatDate(data?.previousToDate) ?? '',
        previousFromDate: formatDate(data?.previousFromDate) ?? '',

        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero,

        dimensionItem: Object.keys(dimensionData ?? {}).length
          ? JSON.stringify({ ...dimensionData })
          : null,

        // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
        currencyCode: toReportPayloadCurrency(
          data?.currencyCode,
          activeBranch?.currencyCode
        ),
        branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
      };
    } else {
      return {
        currentToDate: formatDate(data?.currentToDate) ?? '',
        previousToDate: formatDate(data?.previousToDate) ?? '',

        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero,

        // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
        currencyCode: toReportPayloadCurrency(
          data?.currencyCode,
          activeBranch?.currencyCode
        ),
        branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
      };
    }
  };

  const _handleSubmit = (data) => {
    const preparedData = prepareParams(data);
    setFields({ ...preparedData, reportType: data?.reportType });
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

        break;
      case 'BS':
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

                  <Row>
                    {item?.options
                      ?.filter((field) =>
                        field?.name === 'branchIds'
                          ? isActiveBranchConsolidated
                          : true
                      )
                      ?.map((field, index) => (
                        <Col
                          key={index}
                          lg={6}
                          xl={4}
                          {...(field?.type === 'datePicker' && {
                            xl: 6
                          })}>
                          <CommonInputFields
                            name={field?.name}
                            label={field?.label}
                            type={field?.type}
                            errors={errorsBS}
                            control={controlBS}
                            placeholder={field?.placeholder}
                            required={field?.isRequired}
                            {...(field?.type === 'datePicker' && {
                              canEdit: true
                            })}
                            {...(field?.type === 'checkbox' && {
                              text: field?.text
                            })}
                            {...(field?.type === 'radioGroup' && {
                              options: bsCurrencyOptions,
                              dataLabel: field?.dataLabel,
                              dataValue: field?.dataValue
                            })}
                            {...(field?.type ===
                              'searchableMultiselectDropdown' && {
                              options: field?.options,
                              disabled: !isActiveBranchConsolidated
                              // onChangeCustom: (data) =>
                              //     console.log(data)
                            })}
                          />
                        </Col>
                      ))}
                  </Row>
                </fieldset>
              </Col>
            ))}
          </Row>

          {errorsBS?.['']?.message && (
            <p className="text-danger m-0 pb-2 text-center">
              {errorsBS?.['']?.message}
            </p>
          )}

          <div className="d-flex align-items-center justify-content-center gap-3">
            <Button
              type="reset"
              variant="danger"
              onClick={() => {
                resetBS();
                setBSinitialValue();
              }}>
              {CLEAR}
            </Button>

            <Button type="submit" variant="success">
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
                <Col key={index} xl={item?.name === 'Others' ? 12 : 6}>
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

                    <Row>
                      {/* Static fields */}
                      {item?.options
                        ?.filter((field) =>
                          field?.isDynamic
                            ? false
                            : field?.name === 'branchIds'
                              ? isActiveBranchConsolidated
                              : true
                        )
                        ?.map((field, index) => (
                          <Col
                            key={index}
                            xl={field?.type === 'checkbox' ? 3 : 6}
                            {...(field?.type === 'checkbox' && { lg: 6 })}
                            {...(field?.type === 'searchableDropdown' && {
                              xl: 4,
                              md: 6
                            })}>
                            <CommonInputFields
                              name={field?.name}
                              label={field?.label}
                              type={field?.type}
                              errors={errorsIS}
                              control={controlIS}
                              placeholder={field?.placeholder}
                              required={field?.isRequired}
                              {...(field?.type === 'datePicker' && {
                                canEdit: true
                              })}
                              {...(field?.type === 'checkbox' && {
                                text: field?.text
                              })}
                              {...(field?.type === 'radioGroup' && {
                                options: isCurrencyOptions,
                                dataLabel: field?.dataLabel,
                                dataValue: field?.dataValue
                              })}
                              {...(field?.type ===
                                'searchableMultiselectDropdown' && {
                                options: field?.options,
                                disabled: !isActiveBranchConsolidated
                              })}
                            />
                          </Col>
                        ))}

                      {/* Dynamic dimension fields — skeleton while loading */}
                      {item?.containsDimensions &&
                        (dimensionLoading ? (
                          <InputLoaderSkeleton
                            count={dimensionFields?.length || 4}
                            xl={4}
                            lg={6}
                          />
                        ) : (
                          dimensionFields?.map((field, index) => (
                            <Col key={index} xl={4} md={6}>
                              <CommonInputFields
                                name={field?.name}
                                label={field?.label}
                                type={field?.type}
                                errors={errorsIS}
                                control={controlIS}
                                isClearable
                                options={getOptions(
                                  field?.id,
                                  watchIS(`dimension_${field?.parentId}`)
                                )}
                                onChangeHandler={(data) =>
                                  searchableDropdownHandler(field, data)
                                }
                              />
                            </Col>
                          ))
                        ))}
                    </Row>
                  </fieldset>
                </Col>
              ))}
            </Row>

            {errorsIS?.['']?.message && (
              <p className="text-danger m-0 pb-2 text-center">
                {errorsIS?.['']?.message}
              </p>
            )}

            <div className="d-flex align-items-center justify-content-center gap-3">
              <Button
                type="reset"
                variant="danger"
                onClick={() => {
                  resetIS();
                  setISinitialValue();
                }}>
                {CLEAR}
              </Button>

              <Button type="submit" variant="success">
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
