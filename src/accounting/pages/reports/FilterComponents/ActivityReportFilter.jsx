import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import formatDate from '@accounting/utils/formatDate';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import {
  REPORT_TYPES,
  REPORT_TYPE_OPTIONS
} from '@accounting/utils/activityReportColumns';

const ActivityReportFilter = ({
  setFields,
  filteringParams,
  isSupplier = true,
  TransactionTypeDropDown = [],
  onPaymentModeChange
}) => {
  const multiSelectClearAllRef = useRef(null);

  const [selectedGroup, setSelectedGroup] = useState(null);
  // accountIds (Suppliers/Customers) needs to behave differently depending on
  // WHY it's being recomputed, not just "restore from filteringParams":
  //   - Group change -> select every account in the newly picked group.
  //   - Clear -> empty selection (same as Recon GL/Payment Mode, which
  //     `reset()` already empties directly).
  //   - anything else (mount, a real Preview submit) -> restore exactly what
  //     filteringParams says, or select-all when there's nothing to restore.
  // Without these flags, both actions fall back to filtering the NEW account
  // list by the OLD submitted `accountIds` - which happens to look right by
  // coincidence sometimes and silently wrong (or empty) otherwise. Only one
  // of the two is ever true at a time; both clear once a fresh Preview
  // submit provides new `filteringParams` to restore from instead.
  const [groupOverrideActive, setGroupOverrideActive] = useState(false);
  const [clearActive, setClearActive] = useState(false);

  useEffect(() => {
    setGroupOverrideActive(false);
    setClearActive(false);
  }, [filteringParams]);

  //--------------- Payment Mode (Account Sub Types) ---------------
  //#region
  const { data: PaymentModeData } = useGET(API.GetDropdownForAccountSubTypes);
  const PaymentModeDropDown = useMemo(() => {
    return (
      PaymentModeData?.data?.map((item) => ({
        label: `${item?.name}`,
        value: item?.id
      })) ?? []
    );
  }, [PaymentModeData]);
  //#endregion
  //--------------- Payment Mode (Account Sub Types) ---------------

  //--------------- only for Supplier ---------------
  //#region
  // const { data: GrDropDown } = useGET(API.SUPPLIER_GROUPS_DD, null, isSupplier);
  const { data: GrDropDown } = useGET(
    `${API.PARTNER_GROUP_DROPDOWN}?partnerType=${postingKeyTypes.Vendor}`,
    null,
    isSupplier
  );
  const GroupsDropDown =
    GrDropDown?.data?.length > 0
      ? GrDropDown?.data?.map((gr) => ({
          name: `${gr.name}`,
          id: gr.id
        }))
      : [];

  const supplierListURL = selectedGroup
    ? `${API.SUPPLIER_DD}?groupIds=${selectedGroup}`
    : `${API.SUPPLIER_DD}`;

  const { data: SuppliersList } = useGET(supplierListURL, null, isSupplier);
  const SuppliersDropDown = useMemo(() => {
    return (
      SuppliersList?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [SuppliersList]);
  //#endregion
  //--------------- only for Supplier ---------------

  //   --------------- only for Customer ---------------
  //#region
  const { data: CustomerGrDropDown } = useGET(
    `${API.PARTNER_GROUP_DROPDOWN}?partnerType=${postingKeyTypes.Customer}`,
    null,
    !isSupplier
  );
  const CustomerGroupsDropDown =
    CustomerGrDropDown?.data?.length > 0
      ? CustomerGrDropDown?.data?.map((gr) => ({
          name: `${gr.name}`,
          id: gr.id
        }))
      : [];

  const customerListURL = selectedGroup
    ? `${API.CUSTOMER_DD}?groupIds=${selectedGroup}`
    : `${API.CUSTOMER_DD}`;

  // const { data: CustomersList } = useGET(API.CUSTOMER_DD, null, !isSupplier);
  const { data: CustomersList } = useGET(customerListURL, null, !isSupplier);
  const CustomersDropDown = useMemo(() => {
    return (
      CustomersList?.data?.map((item) => ({
        //   CustomersList?.data?.slice(0, 10)?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [CustomersList]);
  //#endregion
  //--------------- only for Customer ---------------

  const sections = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      fields: [
        // Summary vs Details (Debit/Credit split). Picked here but NEVER sent:
        // the two views are two different endpoints, so the page reads this off
        // the submitted form and swaps the endpoint instead of adding a
        // payload key - see each report's `reportType` state.
        {
          type: 'radioGroup',
          name: 'reportType',
          // label: 'Report Type',
          options: REPORT_TYPE_OPTIONS,
          dataLabel: 'label',
          dataValue: 'value'
        },
        {
          type: 'searchableMultiselectDropdown',
          name: 'paymentModeIds',
          label: 'Payment Mode',
          options: PaymentModeDropDown,
          floatingLabel: true
        },
        {
          type: 'searchableMultiselectDropdown',
          name: 'reconGlIds',
          label: 'GL',
          required: true,
          options: TransactionTypeDropDown,
          floatingLabel: true
        },
        ...(isSupplier
          ? [
              {
                type: 'searchableDropdown',
                name: 'groupId',
                label: 'Group',
                //   required: true,
                options: GroupsDropDown,
                floatingLabel: true,
                isClearable: true
              },
              {
                type: 'searchableMultiselectDropdown',
                name: 'accountIds',
                label: 'Suppliers',
                options: SuppliersDropDown,
                required: true,
                floatingLabel: true
              }
            ]
          : [
              {
                type: 'searchableDropdown',
                name: 'groupId',
                label: 'Group',
                //   required: true,
                options: CustomerGroupsDropDown,
                floatingLabel: true,
                isClearable: true
              },
              {
                type: 'accCustomSearchableMultiselectDropdown',
                // type: 'searchableMultiselectDropdown',
                name: 'accountIds',
                label: 'Customers',
                options: CustomersDropDown,
                required: true,
                floatingLabel: true
              }
            ]),
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
          // required: true,
          // floatingLabel: true
        }
      ]
    },
    {
      id: 3,
      name: 'generalInfo3',
      title: 'Date Range',
      showLegend: true,
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
        }
      ]
    }
  ];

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
            case 'accCustomSearchableMultiselectDropdown':
              schemaFields[field.name] = yup
                .array()
                .nullable()
                .min(1, 'Select at least one option')
                .default([]);
              // .required('This field is required');
              break;
            default:
              schemaFields[field.name] = yup.mixed().nullable();
          }
        } else {
          schemaFields[field.name] = yup.mixed().nullable();
        }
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

  const validationSchema = generateValidationSchema(sections);
  const initialValues = {
    isIgnoreZero: true,
    reportType: REPORT_TYPES.SUMMARY
  };

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: initialValues
  });

  // Recon GL / dates / isIgnoreZero restoration - deliberately its OWN
  // effect, scoped to ONLY TransactionTypeDropDown (which changes when
  // Payment Mode changes). It used to live in the same effect as the
  // accountIds restoration below, sharing SuppliersDropDown/CustomersDropDown
  // as dependencies too - so picking a Group (which changes those) re-ran
  // this block and reset Recon GL back to whatever `filteringParams` said,
  // silently discarding any manual Recon GL edit the user had made since the
  // last Preview. Group changes have nothing to do with Recon GL - keeping
  // this effect scoped to its own dependency stops that cross-talk in both
  // directions (a Payment Mode change no longer touches accountIds either,
  // see the effect below).
  useEffect(() => {
    // Same `multiSelectDropdownFields` derivation the combined effect used
    // to use for its select-all fallback - kept as-is, just narrowed (via the
    // name filter) to the one field this effect owns.
    const multiSelectDropdownFields = sections
      ?.flatMap((section) => section?.fields)
      ?.filter(
        (field) =>
          (field?.type === 'searchableMultiselectDropdown' ||
            field?.type === 'accCustomSearchableMultiselectDropdown') &&
          field?.name === 'reconGlIds'
      );

    if (!isEmptyObject(filteringParams)) {
      const commonSPGL = TransactionTypeDropDown?.filter((item) =>
        filteringParams?.reconGlIds?.includes(item?.value)
      );
      setValue('reconGlIds', commonSPGL);
      setValue('isIgnoreZero', filteringParams?.isIgnoreZero);
      setValue('fromDate', filteringParams?.fromDate);
      setValue('toDate', filteringParams?.toDate);
    } else {
      for (let i = 0; i < multiSelectDropdownFields?.length; i++) {
        setValue(
          multiSelectDropdownFields[i]?.name,
          multiSelectDropdownFields[i]?.options
        );
        clearErrors(multiSelectDropdownFields[i]?.name);
      }
    }
  }, [TransactionTypeDropDown]);

  // accountIds (Suppliers/Customers) restoration - see the
  // `groupOverrideActive`/`clearActive` comment above the state declaration.
  //
  // accountIds is only manually restored here for Suppliers, whose field
  // (`searchableMultiselectDropdown`) is genuinely RHF-`Controller`-wired -
  // this effect IS its only source of truth. Customers use
  // `accCustomSearchableMultiselectDropdown` (AccCustomMultiselectController),
  // which is NOT RHF-controlled: it keeps its own internal `selectedItems`
  // state and syncs RHF itself via `onChangeCustom`, driven by the
  // `preselectedIds`/`isAllPreselected` props computed below in the JSX
  // (which already account for `groupOverrideActive`/`clearActive`).
  // Touching `accountIds` here for Customers would silently overwrite
  // whatever the child component just correctly set, even though the UI
  // (driven by the child's own state) keeps showing the real selection -
  // producing a submit-time "Select at least one option" that contradicts
  // what's on screen.
  useEffect(() => {
    if (!isSupplier) return;

    // Same `multiSelectDropdownFields` derivation the combined effect used
    // to use for its select-all fallback - kept as-is, just narrowed (via the
    // name filter) to the one field this effect owns.
    const multiSelectDropdownFields = sections
      ?.flatMap((section) => section?.fields)
      ?.filter(
        (field) =>
          (field?.type === 'searchableMultiselectDropdown' ||
            field?.type === 'accCustomSearchableMultiselectDropdown') &&
          field?.name === 'accountIds'
      );

    if (!isEmptyObject(filteringParams)) {
      let commonAccountIds;
      if (clearActive) {
        commonAccountIds = [];
      } else if (groupOverrideActive) {
        commonAccountIds = SuppliersDropDown ?? [];
      } else {
        commonAccountIds = SuppliersDropDown?.filter((item) =>
          filteringParams?.accountIds?.includes(item?.value)
        );
      }
      setValue('accountIds', commonAccountIds);
    } else {
      for (let i = 0; i < multiSelectDropdownFields?.length; i++) {
        setValue(
          multiSelectDropdownFields[i]?.name,
          multiSelectDropdownFields[i]?.options
        );
        clearErrors(multiSelectDropdownFields[i]?.name);
      }
    }
  }, [SuppliersDropDown, isSupplier]);

  const handleFormReset = () => {
    reset({ ...initialValues });
    setSelectedGroup(null);
    setGroupOverrideActive(false);
    setClearActive(true);
  };

  const submitForm = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);
  };

  const handleSearchableDropdown = (data, field) => {
    setSelectedGroup(data?.id);
    setGroupOverrideActive(true);
    setClearActive(false);
  };

  const handlePaymentModeChange = (data) => {
    onPaymentModeChange?.(data?.map((item) => item?.value) ?? []);
  };

  // const handleSearchableMultiselectDropdown = (data, field) => {
  //   console.log(data);
  //   // console.log(field);
  // };

  return (
    <form onSubmit={handleSubmit(submitForm)}>
      <Row>
        {sections?.map((section) => {
          const dynamicInputFields = (
            <Row>
              {section?.fields?.map((field) => (
                <Col
                  key={field?.name}
                  // xs={12} sm={12} lg={12} xl={12} xxl={12}
                  sm={12}
                  md={6}>
                  <CommonInputFields
                    // AccCustomMultiselectController (behind
                    // accCustomSearchableMultiselectDropdown) only computes
                    // its "select all"/preselection default ONCE per mount,
                    // internally - it doesn't re-apply that default when its
                    // options change later (e.g. narrowing CustomersDropDown
                    // after picking a Group). Since that component isn't
                    // RHF-controlled (no `control`/`name` wiring), setValue
                    // alone can't force its visible checkboxes to update.
                    // Forcing a remount via `key` on Group change/Clear makes
                    // it recompute its default selection fresh against the
                    // current option set + override flags, without touching
                    // the shared component. Only affects this field type -
                    // every other field's key is unchanged (`field?.name`,
                    // same as before), so Supplier's fields never remount
                    // from this.
                    key={
                      field?.type === 'accCustomSearchableMultiselectDropdown'
                        ? `${field?.name}-${selectedGroup ?? 'all'}-${
                            clearActive
                              ? 'clear'
                              : groupOverrideActive
                                ? 'reset'
                                : 'normal'
                          }`
                        : field?.name
                    }
                    errors={errors}
                    control={control}
                    type={field?.type}
                    name={field?.name}
                    label={field?.label}
                    placeholder={field?.placeholder}
                    disabled={field?.disabled}
                    required={field?.required}
                    floatingLabel={field?.floatingLabel}
                    noBottomMargin={field?.noBottomMargin}
                    {...(field?.type === 'datePicker' && {
                      readOnly: field?.disabled,
                      canEdit: true
                      // min:
                      //   field?.name === 'toDate' ? new Date(fromDate) : ''
                    })}
                    {...(field?.type === 'checkbox' && {
                      text: field?.text
                    })}
                    {...(field?.type === 'radioGroup' && {
                      options: field?.options,
                      dataLabel: field?.dataLabel,
                      dataValue: field?.dataValue
                    })}
                    {...(field?.type === 'searchableDropdown' && {
                      isClearable: field?.isClearable,
                      labelKey: field?.dataLabel,
                      valueKey: field?.dataValue,
                      optionMaxWidth: '400px',
                      options: field?.options?.length > 0 ? field?.options : [],
                      onChangeHandler: (data) =>
                        handleSearchableDropdown(data, field)
                    })}
                    {...(field?.type === 'searchableMultiselectDropdown' && {
                      options: field?.options?.length > 0 ? field?.options : [],
                      // : optionsDecider(field?.name),
                      // onChangeCustom: (data) =>
                      //   handleSearchableMultiselectDropdown(data, field)
                      ...(field?.name === 'paymentModeIds' && {
                        onChangeCustom: handlePaymentModeChange
                      })
                    })}
                    {...(field?.type ===
                      'accCustomSearchableMultiselectDropdown' && {
                      propOptions:
                        field?.options?.length > 0 ? field?.options : [],
                      ref: multiSelectClearAllRef,
                      dataValue: 'value',
                      dataLabel: 'label',
                      onChangeCustom: (data) => {
                        // console.log(data);
                        setValue('accountIds', data);
                      },
                      asyncUrl: `${API.CUSTOMER_DD}`,

                      ...(clearActive
                        ? { preselectedIds: [], isAllPreselected: false }
                        : !isEmptyObject(filteringParams) &&
                            !groupOverrideActive
                          ? {
                              preselectedIds:
                                CustomersDropDown?.filter((item) =>
                                  filteringParams?.accountIds?.includes(
                                    item?.value
                                  )
                                )?.map((item) => item?.value) || [],
                              isAllPreselected: false
                            }
                          : {
                              preselectedIds: [],
                              isAllPreselected: true
                            })
                    })}
                  />
                </Col>
              ))}
            </Row>
          );
          return (
            <Col
              key={section?.name}
              // xs={section?.expand || 12}
              // sm={section?.expand || 12}
              // lg={section?.expand || 6}
              // xl={section?.expand || 6}
              // xxl={section?.expand || 4}
              lg={section?.expand || 12}
              xl={section?.expand || 6}>
              {section?.isAccordion ? (
                <Accordion defaultActiveKey={['0']}>
                  <AccordionItem eventKey="0">
                    <AccordionHeader>
                      <span className="fs-5 fw-bold">{section?.title}</span>
                    </AccordionHeader>
                    <AccordionBody>{dynamicInputFields}</AccordionBody>
                  </AccordionItem>
                </Accordion>
              ) : (
                <fieldset
                  key={section?.name}
                  className={`${section?.showLegend ? 'border rounded' : null}`}
                  style={
                    section?.showLegend
                      ? {
                          padding: '0.825rem',
                          marginBottom: '0.825rem'
                        }
                      : undefined
                  }>
                  {section?.showLegend && (
                    <legend className="float-none w-auto fs-4 fw-bold">
                      {section?.title}
                    </legend>
                  )}
                  {dynamicInputFields}
                </fieldset>
              )}
            </Col>
          );
        })}
      </Row>

      {errors?.['']?.message && (
        <p className="text-danger m-0 ps-2 text-center">
          {errors?.['']?.message}
        </p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3 mt-3">
        <Button type="button" variant="danger" onClick={handleFormReset}>
          Clear
        </Button>

        <Button type="submit" variant="success">
          Preview
        </Button>
      </div>
    </form>
  );
};

export default ActivityReportFilter;
