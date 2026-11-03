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

// Default for the details report's ViewType - matches VIEW_TYPE_OPTIONS in
// FinancialReport.jsx, which supplies the dropdown's choices.
const DEFAULT_VIEW_TYPE = 'Monthly';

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
      isWithUnposted: false,
      // Balance Sheet only: which of the two BS reports to run, and (details
      // only) the ViewType the month-wise endpoint expects.
      reportView: 'summary',
      // Pre-selected rather than left empty: View Type is required on the
      // details report, and Monthly is the default the endpoint's own sample
      // uses. Saves a mandatory click for the common case.
      viewType: DEFAULT_VIEW_TYPE,

      reportType: 'BS',
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  // Details adds a pageable month-wise table and needs a ViewType; summary is
  // the existing report and has neither.
  const isBSDetails = watchBS('reportView') === 'details';

  // Switching to Details hides Comparative Year, so drop any date already typed
  // there. Left behind it would still reach the payload and still be checked by
  // the schema's "comparative must be before current" rule - failing submit
  // against a field the user can no longer see, let alone correct.
  //
  // On the radio's own callback rather than an effect: it fires only on user
  // interaction, so returning from a saved filter can't wipe a valid date.
  const handleBSReportViewChange = (value) => {
    if (value === 'details') setValueBS('previousToDate', '');
  };

  const { currencyOptions: bsCurrencyOptions } = useDynamicCurrencyOptions({
    watch: watchBS,
    setValue: setValueBS
  });

  const setBSinitialValue = () => {
    setValueBS('currentToDate', '');
    setValueBS('previousToDate', '');
    setValueBS('reportType', 'BS');
    setValueBS('isIgnoreZero', true);
    setValueBS('reportView', 'summary');
    setValueBS('viewType', DEFAULT_VIEW_TYPE);
    setValueBS('isIgnoreClosingYear', false);
    setValueBS('isWithUnposted', false);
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
      isWithUnposted: false,
      reportType: 'IS',
      reportView: 'summary',
      viewType: DEFAULT_VIEW_TYPE,

      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? availableBranches
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const isISDetails = watchIS('reportView') === 'details';

  // Details has no comparative column, so its dates would otherwise linger in
  // state - reaching the payload and still being range-checked by the schema
  // against inputs the user can no longer see. Same reasoning as the Balance
  // Sheet's handler, and likewise on the radio's own callback so returning to a
  // saved filter cannot wipe valid dates.
  const handleISReportViewChange = (value) => {
    if (value !== 'details') return;
    setValueIS('previousFromDate', '');
    setValueIS('previousToDate', '');
  };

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
    setValueIS('isWithUnposted', false);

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
    setValueIS('reportView', 'summary');
    setValueIS('viewType', DEFAULT_VIEW_TYPE);
  };
  //#endregion

  const prepareParams = (data) => {
    // Hoisted above the branch: both reports carry dimensions now (Balance
    // Sheet's Others fieldset gained them), and a `const` inside the IS block
    // was not in scope for the BS one.
    const dimensionData = dimensionResolver(data)?.[0];

    if (data?.reportType === 'IS') {
      const isDetails = data?.reportView === 'details';

      return {
        currentToDate: formatDate(data?.currentToDate) ?? '',
        currentFromDate: formatDate(data?.currentFromDate) ?? '',
        // Comparative Year is summary-only - the details report has no column
        // for it, so the keys are omitted rather than sent empty.
        ...(isDetails
          ? {}
          : {
              previousToDate: formatDate(data?.previousToDate) ?? '',
              previousFromDate: formatDate(data?.previousFromDate) ?? ''
            }),

        // Picks the endpoint in FinancialReportPreview.
        reportView: data?.reportView ?? 'summary',
        ...(isDetails && { ViewType: data?.viewType || null }),

        isIgnoreClosingYear: data?.isIgnoreClosingYear,
        isIgnoreZero: data?.isIgnoreZero,
        // Summary-only; omitted on the details report.
        ...(!isDetails && { isWithUnposted: !!data?.isWithUnposted }),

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
      const isDetails = data?.reportView === 'details';

      return {
        currentToDate: formatDate(data?.currentToDate) ?? '',
        // Comparative Year is a summary-only concept - the details report has
        // no column to put it in, so the key is omitted rather than sent empty.
        ...(isDetails
          ? {}
          : { previousToDate: formatDate(data?.previousToDate) ?? '' }),

        // `isIgnoreClosingYear` is Income Statement only - BSfields has no
        // Ignore Year Closing checkbox, so the Balance Sheet could only ever
        // have sent the untouched default. Omitted rather than sent as a
        // hardcoded false.
        isIgnoreZero: data?.isIgnoreZero,
        // Summary-only; omitted on the details report.
        ...(!isDetails && { isWithUnposted: !!data?.isWithUnposted }),

        // The Balance Sheet now has two reports; the preview picks its endpoint
        // from this. Summary keeps the existing shape exactly.
        reportView: data?.reportView ?? 'summary',

        dimensionItem: Object.keys(dimensionData ?? {}).length
          ? JSON.stringify({ ...dimensionData })
          : null,

        // `ViewType` (Monthly | Actual) is a details-only query param on
        // BalanceSheetMonthWiseDetails - omitted entirely on summary rather
        // than sent empty.
        ...(isDetails && { ViewType: data?.viewType || null }),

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
        setValueIS('isWithUnposted', !!filtering?.isWithUnposted, {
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
        setValueBS('isWithUnposted', !!filtering?.isWithUnposted, {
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
                      ?.filter((field) => {
                        if (field?.name === 'branchIds')
                          return isActiveBranchConsolidated;
                        if (field?.name === 'viewType') return isBSDetails;
                        if (field?.summaryOnly) return !isBSDetails;
                        if (field?.name === 'previousToDate')
                          return !isBSDetails;
                        return true;
                      })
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
                              // Only the Currency radio is fed from the dynamic
                              // reporting-currency list; Report Type declares
                              // its own options and must not inherit them.
                              options:
                                field?.name === 'currencyCode'
                                  ? bsCurrencyOptions
                                  : field?.options,
                              dataLabel: field?.dataLabel ?? 'label',
                              dataValue: field?.dataValue ?? 'value',
                              ...(field?.name === 'reportView' && {
                                onChangeCallback: handleBSReportViewChange
                              })
                            })}
                            {...(field?.type === 'searchableDropdown' && {
                              // This branch was missing: every field type here
                              // forwards its own props, so without it a
                              // searchableDropdown reached the control with no
                              // `options` and rendered an empty list.
                              options: field?.options,
                              labelKey: field?.labelKey ?? 'name',
                              valueKey: field?.valueKey ?? 'id',
                              isClearable: field?.isClearable ?? false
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
                              errors={errorsBS}
                              control={controlBS}
                              isClearable
                              options={getOptions(
                                field?.id,
                                watchBS(`dimension_${field?.parentId}`)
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
              {ISfields.filter(
                // The details report has no comparative column, so the whole
                // fieldset goes rather than just its inputs.
                (item) => !(isISDetails && item?.name === 'comparativeYear')
              ).map((item, index) => (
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
                        ?.filter((field) => {
                          if (field?.isDynamic) return false;
                          if (field?.name === 'branchIds')
                            return isActiveBranchConsolidated;
                          // ViewType belongs to the details report only.
                          if (field?.name === 'viewType') return isISDetails;
                          if (field?.summaryOnly) return !isISDetails;
                          return true;
                        })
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
                                // Only the Currency radio is fed from the
                                // dynamic reporting-currency list; Report Type
                                // declares its own options and must not inherit
                                // them.
                                options:
                                  field?.name === 'currencyCode'
                                    ? isCurrencyOptions
                                    : field?.options,
                                dataLabel: field?.dataLabel ?? 'label',
                                dataValue: field?.dataValue ?? 'value',
                                ...(field?.name === 'reportView' && {
                                  onChangeCallback: handleISReportViewChange
                                })
                              })}
                              {...(field?.type === 'searchableDropdown' && {
                                // Same missing branch the BS renderer had: a
                                // searchableDropdown reached the control with no
                                // `options` and rendered an empty list.
                                options: field?.options,
                                labelKey: field?.labelKey ?? 'name',
                                valueKey: field?.valueKey ?? 'id',
                                isClearable: field?.isClearable ?? false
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
