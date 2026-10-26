// --- third-party packages ---
import React, { useEffect, useId, useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import InputLoaderSkeleton from '@accounting/components/common/InputLoaderSkeleton';
import useDimensionOptions from '@accounting/components/DynamicDimensions/useDimensionOptions';
import {
  dimensionResolver,
  reverseDimensionItem
} from '@accounting/components/GLmodule/Helpers365/initialConfiguration';
import useGET from '@accounting/hooks/use-get.hook';
import useDynamicCurrencyOptions from '@accounting/hooks/useDynamicCurrencyOptions';
// import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import useBranches from '../useBranches';
import styles from './Forms.module.scss';

const Forms = ({
  sections,
  setFields = () => null,
  currentType = null,
  initialFormValue = {},
  accountTypeList = [],
  dimensionFields = [],
  dimensionLoading = false
}) => {
  const formInstanceId = useId();

  const generateValidationSchema = (sections) => {
    const schemaFields = {};

    sections.forEach((section) => {
      section?.fields?.forEach((field) => {
        if (field?.required) {
          switch (field.type) {
            case 'text':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'radioGroup':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'searchableDropdown':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'datePicker':
              schemaFields[field.name] = yup
                // .date()
                .string()
                .required(`${field.label} is required`);
              break;
            case 'searchableMultiselectDropdown':
              schemaFields[field.name] = yup
                .array()
                .nullable()
                .min(1, 'Select at least one option')
                .default([]);
              // .required('This field is required');
              break;
            default:
              schemaFields[field.name] = yup.mixed();
          }
        }
        // else {
        //   schemaFields[field.name] = yup.mixed();
        // }
      });
    });

    return yup
      .object()
      .shape(schemaFields)
      .test(
        'dateValidation',
        '"From Date" is greater than "To Date"',
        (values) => !(new Date(values.fromDate) > new Date(values.toDate))
      );
  };

  //currency and branch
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

  //validation
  const validationSchema = generateValidationSchema(sections);

  const {
    handleSubmit,
    control,
    register,
    reset,
    setValue,
    clearErrors,
    getValues,
    watch,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      isWithRectifyingEntries: false,
      isWithUnposted: false
    }
  });

  //dynamic currency
  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

  // ---------- Branch-scoped GL list (General Ledger tab only) ----------
  //
  // This fetch lives here rather than in GeneralLedgerReportFilter because the
  // Branches multiselect it depends on is part of THIS form - the parent has no
  // `watch` to follow it with. `branchIds` is the only scoping the lookup gets
  // (no `getAll`): sending it alone returns the full branch-scoped list.
  const isGlTab = parseInt(currentType) === postingKeyTypes.GL;

  const selectedBranches = watch('branchIds');

  // The consolidate branch is a roll-up, not a place vouchers are booked, so it
  // must never reach the GL lookup. `availableBranches` already excludes it from
  // the multiselect's own options - this is a belt-and-braces guard.
  const consolidatedBranchId = isActiveBranchConsolidated
    ? activeBranch?.branchId
    : null;

  const branchIdsQuery = useMemo(
    () =>
      (Array.isArray(selectedBranches) ? selectedBranches : [])
        ?.map((branch) => branch?.value)
        ?.filter(
          (branchId) =>
            Boolean(branchId) &&
            String(branchId) !== String(consolidatedBranchId)
        )
        ?.join(','),
    [selectedBranches, consolidatedBranchId]
  );

  const {
    data: branchWiseGLs,
    isFetching: glLoading,
    isSuccess: glLoaded
  } = useGET(
    `${API.GlCode}?branchIds=${branchIdsQuery}`,
    null,
    isGlTab && !!branchIdsQuery
  );

  // Same option shape the parent used to build, so handleSearchableDropdown's
  // `data?.name` / `data?.number` reads are unchanged - only the `code` label
  // gains a branch prefix, and only when consolidated (on a single branch every
  // row would carry the identical prefix, which is pure noise). Joined from the
  // parts actually present, so a row missing `branchName` degrades to
  // "(number) - name" instead of rendering a dangling separator.
  const glOptions = useMemo(
    () =>
      branchWiseGLs?.data?.map((item) => ({
        code: [
          isActiveBranchConsolidated ? item?.branchName : null,
          item?.accountNo ? `(${item?.accountNo})` : null,
          item?.accName
        ]
          ?.filter(Boolean)
          ?.join(' - '),
        name: `${item?.accName}`,
        id: item?.id,
        number: item?.accountNo
      })) ?? [],
    [branchWiseGLs, isActiveBranchConsolidated]
  );

  // Narrowing the branch selection can drop the account that is currently
  // picked. Without this it stays in form state - the dropdown renders blank
  // (its value no longer resolves to an option) while the payload still carries
  // the old chartOfAccountId. Gated on a settled, successful load so it can
  // never fire against a stale or in-flight list. Clears the two mirrored
  // display fields too, since handleSearchableDropdown is bypassed here.
  const selectedChartOfAccountId = watch('chartOfAccountId');

  useEffect(() => {
    if (!isGlTab || !glLoaded || glLoading || !selectedChartOfAccountId) return;

    const stillAvailable = glOptions?.some(
      (gl) => String(gl?.id) === String(selectedChartOfAccountId)
    );

    if (!stillAvailable) {
      setValue('chartOfAccountId', null, { shouldDirty: true });
      setValue('chartOfAccountName', '', { shouldDirty: true });
      setValue('chartOfAccountNumber', '', { shouldDirty: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glOptions, glLoaded, glLoading, selectedChartOfAccountId, isGlTab]);

  //dynamic dimensions (Other Information)
  const { getOptions, ensureOptions } = useDimensionOptions({
    dimensions: dimensionFields
  });

  const resolvedDimensions = useMemo(() => {
    if (!initialFormValue?.dimensionItem) return {};
    try {
      const parsed =
        typeof initialFormValue.dimensionItem === 'string'
          ? JSON.parse(initialFormValue.dimensionItem)
          : initialFormValue.dimensionItem;
      return Object.fromEntries(
        Object.entries(parsed ?? {}).map(([dimId, obj]) => [
          `dimension_${dimId}`,
          obj?.id ?? null
        ])
      );
    } catch {
      return {};
    }
  }, [initialFormValue?.dimensionItem]);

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

  const endpointMap = {
    Vendor: `${API.SUPPLIER_DD}?hasReconGL=true&active=true`,
    Customer: `${API.CUSTOMER_DD}?hasReconGL=true&active=true`,
    Bank: `${API.DROPDOWN_ACCOUNT}`,
    // Branch-scoped on exactly the same rule as the Account Number & Name
    // lookup above: `branchIds` replaces `getAll`, and `null` until a branch is
    // resolved, which leaves the query disabled. `isActive=true` is kept - that
    // is this field's own pre-existing filter, unrelated to branch scoping.
    // The other account types are not branch-scoped and are untouched -
    // `branchIds` is a GetByGLCode param; the party dropdowns don't accept it.
    GL: branchIdsQuery
      ? `${API.GlCode}?isActive=true&branchIds=${branchIdsQuery}`
      : null,
    Employee: `${API.EMPLOYEE_DD}?hasReconGL=true&active=true`,
    // Feeder was missing: selecting it in Account Type fell through to
    // `undefined`, which disables the query, so Opposite GL / Sub GL silently
    // rendered an empty list with nothing to explain why. Same drift class
    // `Helpers365/reconDropdownUrl.js` was created to end (Employee had the
    // identical hole there) - that map treats Feeder as a first-class party
    // type, and Feeder/Dropdown takes the same hasReconGL/active params as
    // Vendor/Customer/Employee.
    //
    // `Gateway` (reconGlTypes 5) stays absent on purpose - it has no dropdown
    // endpoint at all, which is why reconDropdownUrl.js omits it too.
    Feeder: `${API.FEEDER_DD}?hasReconGL=true&active=true`
  };

  const accountType = watch('accountType');
  const oppositeAccountIds = watch('oppositeAccountIds');

  useEffect(() => {
    trigger('oppositeAccountIds');
  }, [accountType, trigger, oppositeAccountIds]);

  const endpoint = accountType ? endpointMap[accountType] : null;

  const {
    data: { data: oppositeAccounts = [] } = {},
    isFetching: oppositeAccountsLoading
  } = useGET(endpoint, {}, !!endpoint);

  const oppositeAccountOptions = oppositeAccounts
    ?.map((acc) => {
      if (accountType === 'GL') {
        // Branch prefix only when consolidated, same as every other
        // branch-scoped GL list here - on a single branch every row would carry
        // the identical prefix. The `name(number)` core is left as it was so
        // this dropdown stays internally consistent with its Vendor / Customer
        // / Bank / Employee variants, which are not branch-scoped.
        return {
          name: [
            isActiveBranchConsolidated ? acc?.branchName : null,
            `${acc.accName}(${acc.accountNo})`
          ]
            ?.filter(Boolean)
            ?.join(' - '),
          id: acc.id
        };
      }
      return {
        name: `${acc.name}(${acc.code})`,
        id: acc.id
      };
    })
    ?.map((i) => ({
      label: i.name,
      value: i.id
    }));

  useEffect(() => {
    register('oppositeAccountIds');
    register('documentTypeIds');
    // register("reconGlIds");
  }, [register]);

  useEffect(() => {
    if (
      // !isEmptyObject(initialFormValue) &&
      initialFormValue?.fromDate &&
      parseInt(currentType) > 0
      // parseInt(initialFormValue?.incomingType) > 0
    ) {
      const allDocumentTypes = sections
        ?.filter((sec) => sec?.name === 'generalInfo')?.[0]
        ?.fields?.filter(
          (field) => field?.name === 'documentTypeIds'
        )?.[0]?.options;

      const allIndicatorTypes = sections
        ?.flatMap((sec) => sec?.fields ?? [])
        ?.filter((field) => field?.name === 'reconGlIds')?.[0]?.options;

      const initialFormValues = {
        ...initialFormValue,
        ...resolvedDimensions,
        isWithRectifyingEntries:
          initialFormValue?.isWithRectifyingEntries ?? false,
        ...(allDocumentTypes?.length > 0
          ? { documentTypeIds: allDocumentTypes }
          : {}),
        ...(allIndicatorTypes?.length > 0 &&
        !(initialFormValue?.reconGlIds?.length > 0)
          ? { reconGlIds: allIndicatorTypes }
          : {})
      };

      reset(initialFormValues);
      clearErrors();
    } else {
      if (getValues()?.fromDate) return;

      const allDocumentTypes = sections
        ?.filter((sec) => sec?.name === 'generalInfo')?.[0]
        ?.fields?.filter(
          (field) => field?.name === 'documentTypeIds'
        )?.[0]?.options;

      const allIndicatorTypes = sections
        ?.flatMap((sec) => sec?.fields ?? [])
        ?.filter((field) => field?.name === 'reconGlIds')?.[0]?.options;

      const initialFormValues = {
        ...initialFormValue,
        ...resolvedDimensions,
        currencyCode: isActiveBranchConsolidated
          ? 'bdt'
          : activeBranch?.currencyCode?.toLowerCase(),
        branchIds: isActiveBranchConsolidated
          ? availableBranches
          : [
              { label: activeBranch?.branchName, value: activeBranch?.branchId }
            ],
        isWithRectifyingEntries:
          initialFormValue?.isWithRectifyingEntries ?? false,
        ...(allDocumentTypes?.length > 0
          ? { documentTypeIds: allDocumentTypes }
          : {}),
        ...(allIndicatorTypes?.length > 0
          ? { reconGlIds: allIndicatorTypes }
          : {})
      };

      reset(initialFormValues);
    }
  }, [initialFormValue]);

  // Loads child options for restored dimensions. Re-runs when `dimensionFields`
  // arrive: after a page reload they are still loading at mount. ensureOptions
  // is cached, so re-runs are free.
  useEffect(() => {
    if (!Object.keys(resolvedDimensions).length) return;
    dimensionFields.forEach((field) => {
      if (!field.parentId) return;
      const parentValue = resolvedDimensions[`dimension_${field.parentId}`];
      if (!parentValue) return;
      ensureOptions(field.id, parentValue);
    });
  }, [resolvedDimensions, dimensionFields, ensureOptions]);

  const handleFormReset = () => {
    reset();
  };

  const submitForm = (data) => {
    const mergedFormValues = {
      ...initialFormValue,
      ...data,
      referenceCode: data?.referenceCode || '',
      accountType: accountTypeList.find(
        (item) => item.code === data.accountType
      )?.id,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      // Branch base currency => null ("as booked"); see toReportPayloadCurrency.
      currencyCode: toPayloadCurrency(data?.currencyCode),
      // documentTypeIds: data?.documentTypeIds?.map((item) => item?.value),
      // reconGlIds: data?.reconGlIds?.map((item) => item?.value),
      oppositeAccountId:
        data?.oppositeAccountId?.value ?? data?.oppositeAccountId,
      isWithUnposted: !!data?.isWithUnposted,
      filteringAccountType: currentType
    };

    const dimensionData = dimensionResolver(data)?.[0];

    const filterFields = Object.fromEntries(
      Object.entries(mergedFormValues).filter(
        ([key]) => !key.startsWith('dimension')
      )
    );

    setFields({
      ...filterFields,
      dimensionItem: Object.keys(dimensionData ?? {}).length
        ? JSON.stringify({ ...dimensionData })
        : null
    });
  };

  const handleSearchableDropdown = (data, field) => {
    if (field?.name === 'chartOfAccountId') {
      setValue('chartOfAccountName', data?.name || '', { shouldDirty: true });
      setValue('chartOfAccountNumber', data?.number || '', {
        shouldDirty: true
      });
      clearErrors('chartOfAccountName');
    }

    if (field?.name === 'customerId') {
      setValue('customerName', data?.name || '', { shouldDirty: true });
      setValue('accountNumber', data?.number || '', { shouldDirty: true });
      clearErrors('customerName');
    }

    if (field?.name === 'supplierId') {
      setValue('supplierName', data?.name || '', { shouldDirty: true });
      setValue('accountNumber', data?.number || '', { shouldDirty: true });
      clearErrors('supplierName');
    }

    if (field?.name === 'employeeId') {
      setValue('employeeName', data?.name || '', { shouldDirty: true });
      setValue('accountNumber', data?.number || '', { shouldDirty: true });
      clearErrors('employeeName');
    }

    if (field?.name === 'feederId') {
      setValue('feederName', data?.name || '', { shouldDirty: true });
      setValue('accountNumber', data?.number || '', { shouldDirty: true });
      clearErrors('feederName');
    }

    if (field?.name === 'bankAccountId') {
      setValue('accName', data?.bankAccountName || '', { shouldDirty: true });
      setValue('accNumber', data?.number || '', { shouldDirty: true });
      clearErrors('accName');
    }

    if (field?.name === 'accountType') {
      const section = sections.find(
        (section) => section.name === 'generalInfo'
      );
      if (!data) {
        setValue('oppositeAccountIds', null);
        section.fields.find(
          (field) => field.name === 'oppositeAccountIds'
        ).required = false;
      }
      if (data) {
        section.fields.find(
          (field) => field.name === 'oppositeAccountIds'
        ).required = true;
      }
    }
  };

  useEffect(() => {
    if (accountType) {
      setValue('oppositeAccountIds', null); // reset selection
    }
  }, [accountType, setValue]);

  return (
    <form onSubmit={handleSubmit(submitForm)}>
      <div className="d-flex flex-column gap-1">
        {sections?.map((section) => {
          const dynamicInputFields = (
            <div
              className="grid gap-3"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))'
              }}>
              {section.fields
                ?.filter((field) => field?.type !== 'checkbox')
                ?.filter((field) =>
                  field?.name === 'branchIds'
                    ? isActiveBranchConsolidated
                    : true
                )
                ?.map((field) => {
                  if (field?.name === 'oppositeAccountIds')
                    return {
                      ...field,
                      options: oppositeAccountOptions,
                      isLoading: oppositeAccountsLoading
                    };

                  // Branch-scoped, so its options and loading state are owned
                  // here rather than by the parent's section config.
                  // `readOnly` only while there is nothing to show - a
                  // background refetch over React Query's cached result keeps
                  // the list usable instead of greying out a field that is
                  // displaying correct data.
                  if (isGlTab && field?.name === 'chartOfAccountId')
                    return {
                      ...field,
                      options: glOptions,
                      isLoading: glLoading,
                      readOnly: glLoading && !glOptions?.length
                    };

                  return field;
                })
                ?.map((field) => {
                  const inputField = (
                    <CommonInputFields
                      key={field?.name}
                      errors={errors}
                      control={control}
                      type={field?.type}
                      name={field?.name}
                      label={field?.label}
                      labelCol={field?.labelCol}
                      placeholder={field?.placeholder}
                      disabled={field?.disabled}
                      required={field?.required}
                      floatingLabel={field?.floatingLabel}
                      noBottomMargin
                      {...(field?.type === 'datePicker' && {
                        readOnly: field?.disabled,
                        canEdit: true
                        // min: field?.name === 'toDate' ? new Date(fromDate) : ''
                      })}
                      {...(field?.type === 'radioGroup' && {
                        options: currencyOptions,
                        dataLabel: field?.dataLabel,
                        dataValue: field?.dataValue
                      })}
                      {...(field?.type === 'searchableDropdown' && {
                        isClearable: true,
                        labelKey: field?.dataLabel,
                        valueKey: field?.dataValue,
                        optionMaxWidth: '400px',
                        isLoading: field?.isLoading,
                        readOnly: field?.readOnly,
                        ...(field?.isDynamic
                          ? {
                              options: getOptions(
                                field?.id,
                                watch(`dimension_${field?.parentId}`)
                              ),
                              onChangeHandler: (data) =>
                                searchableDropdownHandler(field, data)
                            }
                          : {
                              options: field?.options,
                              onChangeHandler: (data) =>
                                handleSearchableDropdown(data, field)
                            })
                      })}
                      {...(field?.type === 'searchableMultiselectDropdown' && {
                        options:
                          field?.options?.length > 0 ? field?.options : [],
                        isLoading: field?.isLoading
                        // onChangeCustom: (data) =>
                        //   handleSearchableMultiselectDropdown(data, field)
                      })}
                      {...(field?.type === 'booleanRadio' && {
                        trueLabel: field?.trueLabel,
                        falseLabel: field?.falseLabel
                      })}
                    />
                  );

                  return field?.spanTwoColumns ? (
                    <div key={field?.name} className={styles.spanTwoColumns}>
                      {inputField}
                    </div>
                  ) : (
                    inputField
                  );
                })}
              {section.fields?.some((field) => field?.type === 'checkbox') && (
                <div className={styles.checkboxRow}>
                  {section.fields
                    .filter((field) => field?.type === 'checkbox')
                    .map((field) => (
                      <Row key={field?.name} className="align-items-center">
                        <Col xs={4} />
                        <Col xs={8}>
                          <CommonInputFields
                            type="checkbox"
                            id={`${field?.name}-${formInstanceId}`}
                            name={field?.name}
                            text={field?.text}
                            control={control}
                            errors={errors}
                            floatingLabel
                            noBottomMargin
                          />
                        </Col>
                      </Row>
                    ))}
                </div>
              )}
            </div>
          );

          const sectionContent = section?.containsDimensions ? (
            dimensionLoading ? (
              <InputLoaderSkeleton
                count={dimensionFields?.length || 4}
                lg={6}
                xl={4}
              />
            ) : (
              dynamicInputFields
            )
          ) : (
            dynamicInputFields
          );

          return (
            <div key={section?.name}>
              {section?.isAccordion ? (
                <Accordion defaultActiveKey={['0']}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">{section?.title}</span>
                    </AccordionHeader>
                    <AccordionBody>{sectionContent}</AccordionBody>
                  </AccordionItem>
                </Accordion>
              ) : (
                <fieldset
                  className={
                    section?.showLegend ? 'border border-2 rounded' : undefined
                  }
                  style={
                    section?.showLegend
                      ? { padding: '0 0.5rem 0.5rem 0.825rem' }
                      : undefined
                  }>
                  {section?.showLegend && (
                    <legend className="float-none w-auto fs-4 fw-bold mb-0">
                      {section?.title}
                    </legend>
                  )}
                  {sectionContent}
                </fieldset>
              )}
            </div>
          );
        })}
      </div>

      {errors?.['']?.message && (
        <p className="text-danger text-center">{errors?.['']?.message}</p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3 mt-3">
        <Button variant="danger" onClick={handleFormReset}>
          Clear
        </Button>

        <Button type="submit" variant="success">
          Preview
        </Button>
      </div>
    </form>
  );
};

export default Forms;
