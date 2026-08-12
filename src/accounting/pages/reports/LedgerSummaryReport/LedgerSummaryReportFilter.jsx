import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BiSearch } from 'react-icons/bi';
import { useLocation } from 'react-router-dom';
import { API } from '@accounting/api/endpoints.js';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions.js';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration.js';
import LedgerReportSchema from '@accounting/components/centralconfiguration/validation/ledger-report-validation-schema.js';
import CommonInputFields from '@accounting/components/common/CommonInputFields.jsx';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton.jsx';
import SearchModal from '@accounting/components/common/SearchModal.jsx';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions.js';
import { isEmptyObject } from '@accounting/utils/commonFunc.js';
import { FORM_TEXTS } from '@accounting/utils/formText.js';
import formatDate from '@accounting/utils/formatDate.js';
import { getPreselectedBranchArrOptions } from '../transactionHelper.js';
import useBranches from '../useBranches.js';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const LedgerSummaryReportFilter = ({
  fields,
  setFields,
  filtering,
  setSpecialParams,
  dimensionFields = [],
  dimensionLoading = false,
  resolvedDimensions = {}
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

  const location = useLocation();
  const locationState = useRef(location.state ?? {});

  const glSummaryReportPageFilterBranchIds =
    locationState.current?.allFilters?.glSummaryReportPageFilter?.branchIds;

  const { isActiveBranchConsolidated, activeBranch, operationalBranchesOnly } =
    useBranches();

  const preSelectedBranches = getPreselectedBranchArrOptions(
    glSummaryReportPageFilterBranchIds,
    operationalBranchesOnly
  );

  useEffect(() => {
    if (!isEmptyObject(filtering)) {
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
      setValue('fromDate', filtering?.fromDate || '', { shouldDirty: true });
      setValue('toDate', filtering?.toDate || '', { shouldDirty: true });
      setValue('isIgnoreClosingYear', filtering?.isIgnoreClosingYear || false, {
        shouldDirty: true
      });
      setValue('isIgnoreZero', filtering?.isIgnoreZero || false, {
        shouldDirty: true
      });
      setValue(
        'isWithRectifyingEntries',
        filtering?.isWithRectifyingEntries || false,
        { shouldDirty: true }
      );
      // Only restore a currency that actually arrived. The branch base currency
      // now leaves as `null` (see toReportPayloadCurrency) and withoutEmptyValues
      // strips it from the navigation envelope, so an incoming filter legitimately
      // has no currencyCode - the old `|| ''` blanked the radio in that case, and
      // Currency is required. Leaving it untouched keeps the branch-currency
      // default, which is exactly what the null meant.
      if (filtering?.currencyCode) {
        setValue('currencyCode', filtering.currencyCode, {
          shouldDirty: true
        });
      }
      if (preSelectedBranches?.length > 0) {
        setValue('branchIds', preSelectedBranches, { shouldDirty: true });
      }
    }
    // Apply dimension option objects resolved from dimensionItem by useReportNavigation
    Object.entries(resolvedDimensions).forEach(([key, value]) =>
      setValue(key, value, { shouldDirty: true })
    );
  }, [filtering, resolvedDimensions]);

  // Load child dimension options in this component's useDimensionOptions cache when
  // dimensions are restored from dimensionItem — setValue bypasses the onChangeHandler
  // that normally triggers cascade loading, so options must be loaded explicitly.
  useEffect(() => {
    if (!Object.keys(resolvedDimensions).length) return;
    dimensionFields.forEach((dim) => {
      if (!dim.parentId) return;
      const parentItemId = resolvedDimensions[`dimension_${dim.parentId}`];
      if (parentItemId) ensureOptions(dim.id, parentItemId);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedDimensions]);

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
      isWithRectifyingEntries: false,
      fromDate: '',
      toDate: '',
      currencyCode: isActiveBranchConsolidated
        ? 'bdt'
        : activeBranch?.currencyCode?.toLowerCase(),
      branchIds: isActiveBranchConsolidated
        ? operationalBranchesOnly
        : [{ label: activeBranch?.branchName, value: activeBranch?.branchId }]
    }
  });

  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  const { getOptions, ensureOptions, optionsMap } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const clearChildren = (parentId) => {
    const children = dimensionFields?.filter((d) => d?.parentId === parentId);

    children?.forEach((child) => {
      setValue(`dimension_${child?.id}`, null);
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

  const _handleSubmit = (data) => {
    const filterFields = {
      chartOfAccountId: data?.chartOfAccountId,
      isIgnoreClosingYear: data?.isIgnoreClosingYear,
      isIgnoreZero: data?.isIgnoreZero,
      isWithRectifyingEntries: data?.isWithRectifyingEntries,
      // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
      currencyCode: toPayloadCurrency(data?.currencyCode),
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
    };

    const dimensionData = dimensionResolver(data)?.[0];

    const filteredData = Object.fromEntries(
      Object?.entries(filterFields)?.filter(
        ([key]) => !key?.startsWith('dimension')
      )
    );

    const payload = {
      ...filteredData,
      accountNumber: data?.accountNumber,
      accountName: data?.accountName,
      dimensionItem: Object.keys(dimensionData ?? {}).length
        ? JSON.stringify({ ...dimensionData })
        : null
    };
    setFields(payload);
  };

  const getSelectedValueParentGlName = (obj) => {
    if (isEmptyObject(obj)) {
      setValue('accountName', '');
      setValue('accTypeId', null);
      setValue('chartOfAccountId', null);
      return;
    }

    setValue('accountName', obj?.accName || '');
    setValue('accountNo', obj?.accountNo || '');
    setValue('accTypeId', obj?.accTypeId || '');
    setValue('chartOfAccountId', obj?.id || '');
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

                {/* Static fields — CSS grid, always ready */}
                <div
                  className="grid gap-3"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))'
                  }}>
                  {item?.options
                    ?.filter((field) =>
                      field?.isDynamic
                        ? false
                        : field?.name === 'branchIds'
                          ? isActiveBranchConsolidated
                          : true
                    )
                    ?.map((field) => (
                      <div key={field.name}>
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
                            {/* <Button
                              className="position-absolute p-2"
                              variant="outline-success"
                              style={{
                                right: 0,
                                bottom: errors?.accountNumber ? '18px' : 0
                              }}>
                              <BiSearch
                                size={25}
                                onClick={() => setShowModal(true)}
                              />
                            </Button> */}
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
                            })}
                            {...(field?.type === 'datePicker' && {
                              canEdit: true
                            })}
                            {...(field?.type === 'radioGroup' && {
                              options:
                                field?.name === 'currencyCode'
                                  ? currencyOptions
                                  : field?.options,
                              dataLabel: 'label',
                              dataValue: 'value'
                            })}
                            {...(field?.type ===
                              'searchableMultiselectDropdown' && {
                              options: field?.options,
                              disabled: !isActiveBranchConsolidated
                            })}
                            {...(field?.type === 'booleanRadio' && {
                              trueLabel: field?.trueLabel,
                              falseLabel: field?.falseLabel
                            })}
                          />
                        )}
                      </div>
                    ))}
                </div>

                {/* Dynamic dimension fields — skeleton while loading */}
                {item?.containsDimensions &&
                  (dimensionLoading ? (
                    <InputLoaderSkeleton
                      count={dimensionFields?.length || 4}
                      lg={6}
                      xl={4}
                    />
                  ) : (
                    <div
                      className="grid gap-3 mt-2"
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          'repeat(auto-fit, minmax(220px, 1fr))'
                      }}>
                      {dimensionFields?.map((field) => (
                        <div key={field?.name}>
                          <CommonInputFields
                            label={field?.label}
                            errors={errors}
                            type={field?.type}
                            name={field?.name}
                            control={control}
                            floatingLabel={true}
                            noBottomMargin={true}
                            isClearable
                            optionMaxWidth="400px"
                            options={getOptions(
                              field?.id,
                              watch(`dimension_${field?.parentId}`)
                            )}
                            onChangeHandler={(data) =>
                              searchableDropdownHandler(field, data)
                            }
                          />
                        </div>
                      ))}
                    </div>
                  ))}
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

          <Button type="submit" variant="success" disabled={!isDirty}>
            {GEN_REP}
          </Button>
        </div>
      </form>

      {/* <SearchModal
        show={showModal}
        onClose={handleCloseModal}
        size={'lg'}
        criteria={GLType}
        getItemFromParentGlTable={getItemFromParentGlTable}
      /> */}
    </>
  );
};

export default LedgerSummaryReportFilter;
