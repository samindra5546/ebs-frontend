// --- third-party packages ---
import React, { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';

// --- @accounting module ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import { dimensionResolver } from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { FORM_TEXTS } from '@accounting/utils/formText';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import { getPreselectedBranchArrOptions } from '../transactionHelper';
import useBranches from '../useBranches';
import TrialBalanceReportSchema from './trialBalanceValidationSchema';

const { GEN_REP, CLEAR } = FORM_TEXTS;

const TrialBalanceReportFilter = ({
  fields,
  setFields,
  filtering = {},
  dimensionFields = [],
  dimensionLoading = false,
  resolvedDimensions = {}
}) => {
  const { operationalBranchesOnly, activeBranch, isActiveBranchConsolidated } =
    useBranches();

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(TrialBalanceReportSchema),
    defaultValues: {
      accType: '',
      reportType: 'summary',
      isIgnoreZero: true,
      isIgnoreClosingYear: false,
      isWithUnposted: false,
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

  const { getOptions, ensureOptions } = useDimensionOptions({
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

  useEffect(() => {
    if (!isEmptyObject(filtering)) {
      Object.entries(filtering).forEach(([key, value]) => {
        if (key === 'branchIds') {
          setValue(
            key,
            getPreselectedBranchArrOptions(value, operationalBranchesOnly)
          );
        } else setValue(key, value);
      });
    }
    // Apply dimension option objects resolved from dimensionItem by useReportNavigation
    Object.entries(resolvedDimensions).forEach(([key, value]) =>
      setValue(key, value)
    );
  }, [filtering, resolvedDimensions]);

  // When dimensions are restored from navigation dimensionItem, the filter's own
  // useDimensionOptions instance needs child options loaded — setValue bypasses
  // the onChangeHandler that normally triggers cascade loading.
  // `dimensionFields` is a dependency on purpose: after a page reload they are
  // still loading at mount, so a mount-only run found nothing to load and the
  // restored children showed blank. ensureOptions is cached, so re-runs are free.
  useEffect(() => {
    if (!Object.keys(resolvedDimensions).length) return;
    // orderedDimensions is parent-before-child, so iterating dimensionFields in order
    // ensures each parent's itemId is available before its children are loaded.
    dimensionFields.forEach((dim) => {
      if (!dim.parentId) return; // roots are preloaded automatically
      const parentItemId = resolvedDimensions[`dimension_${dim.parentId}`];
      if (parentItemId) ensureOptions(dim.id, parentItemId);
    });
  }, [resolvedDimensions, dimensionFields, ensureOptions]);

  const handleReset = () => reset();

  const _handleSubmit = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
      currencyCode: toPayloadCurrency(data?.currencyCode),
      branchIds: data?.branchIds?.map((b) => b?.value)?.join(',')
    };
    const dimensionData = dimensionResolver(data)?.[0];

    const filteredData = Object.fromEntries(
      Object.entries(filterFields).filter(
        ([key]) => !key.startsWith('dimension')
      )
    );
    // Summary-only option: a value ticked before switching to Details must
    // not reach the details request.
    if (data?.reportType !== 'summary') delete filteredData.isWithUnposted;

    const payload = {
      ...filteredData,
      dimensionItem: Object.keys(dimensionData ?? {}).length
        ? JSON.stringify({ ...dimensionData })
        : null
    };

    // console.log(payload)
    setFields(payload);
  };

  return (
    <form onSubmit={handleSubmit(_handleSubmit)}>
      <Row>
        {fields.map((item, index) => (
          <Col key={index} md={12} xl={item?.colExpand}>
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
                {/* Static fields — always render immediately */}
                {item?.options
                  ?.filter((field) =>
                    field?.isDynamic
                      ? false
                      : field?.summaryOnly
                        ? watch('reportType') === 'summary'
                        : field?.name === 'branchIds'
                          ? isActiveBranchConsolidated
                          : true
                  )
                  ?.map((field, index) => (
                    <Col
                      key={index}
                      lg={field?.type === 'checkbox' ? 4 : 6}
                      xl={
                        field?.type === 'searchableDropdown' ||
                        field?.type === 'checkbox'
                          ? 4
                          : 6
                      }>
                      <CommonInputFields
                        name={field?.name}
                        label={field?.label}
                        type={field?.type}
                        errors={errors}
                        control={control}
                        placeholder={field?.placeholder}
                        required={field?.required}
                        {...(field?.type === 'checkbox' && {
                          text: field?.text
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
                        {...(field?.type === 'searchableDropdown' && {
                          isClearable: true,
                          optionMaxWidth: '300px',
                          options: field?.options
                        })}
                      />
                    </Col>
                  ))}

                {/* Dynamic dimension fields — skeleton while loading */}
                {item?.containsDimensions &&
                  (dimensionLoading ? (
                    <InputLoaderSkeleton
                      count={dimensionFields?.length || 4}
                      lg={6}
                      xl={4}
                    />
                  ) : (
                    item?.options
                      ?.filter((f) => f?.isDynamic)
                      ?.map((field, index) => (
                        <Col key={index} lg={6} xl={4}>
                          <CommonInputFields
                            name={field?.name}
                            label={field?.label}
                            type={field?.type}
                            errors={errors}
                            control={control}
                            placeholder={field?.placeholder}
                            required={field?.required}
                            isClearable
                            optionMaxWidth="300px"
                            options={getOptions(
                              field?.id,
                              watch(`dimension_${field?.parentId}`)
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

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex justify-content-center gap-3">
        <Button type="button" variant="danger" onClick={handleReset}>
          {CLEAR}
        </Button>

        <Button type="submit" variant="success">
          {GEN_REP}
        </Button>
      </div>
    </form>
  );
};

export default TrialBalanceReportFilter;
