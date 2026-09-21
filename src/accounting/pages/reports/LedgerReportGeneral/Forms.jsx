// --- third-party packages ---
import React, { useEffect, useMemo } from 'react';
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
import formatDate from '@accounting/utils/formatDate';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';

// --- local ---
import useBranches from '../useBranches';
import styles from './Forms.module.css';

const Forms = ({
  sections,
  setFields = () => null,
  currentType = null,
  initialFormValue = {},
  accountTypeList = [],
  dimensionFields = [],
  dimensionLoading = false
}) => {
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
      isWithRectifyingEntries: false
    }
  });

  //dynamic currency
  const { currencyOptions, toPayloadCurrency } = useDynamicCurrencyOptions({
    watch,
    setValue
  });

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
    GL: `${API.GlCode}?isActive=true&getAll=true`,
    Employee: `${API.EMPLOYEE_DD}?hasReconGL=true&active=true`
  };

  const accountType = watch('accountType');
  const oppositeAccountIds = watch('oppositeAccountIds');

  useEffect(() => {
    trigger('oppositeAccountIds');
  }, [accountType, trigger, oppositeAccountIds]);

  const endpoint = accountType ? endpointMap[accountType] : null;

  const { data: { data: oppositeAccounts = [] } = {} } = useGET(
    endpoint,
    {},
    !!endpoint
  );
  const oppositeAccountOptions = oppositeAccounts
    ?.map((acc) => {
      if (accountType === 'GL') {
        return {
          name: `${acc.accName}(${acc.accountNo})`,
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

  useEffect(() => {
    if (!Object.keys(resolvedDimensions).length) return;
    dimensionFields.forEach((field) => {
      if (!field.parentId) return;
      const parentValue = resolvedDimensions[`dimension_${field.parentId}`];
      if (!parentValue) return;
      ensureOptions(field.id, parentValue);
    });
  }, [resolvedDimensions]);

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
                ?.filter((field) =>
                  field?.name === 'branchIds'
                    ? isActiveBranchConsolidated
                    : true
                )
                ?.map((field) =>
                  field.name === 'oppositeAccountIds'
                    ? { ...field, options: oppositeAccountOptions }
                    : field
                )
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
