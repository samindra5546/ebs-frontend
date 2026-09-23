// --- third-party packages ---
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import useGET from '@accounting/hooks/use-get.hook';
import {
  isDetailsReport,
  REPORT_TYPES,
  REPORT_TYPE_OPTIONS
} from '@accounting/utils/activityReportColumns';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';

// --- local ---
import {
  FIELD_ROW_GUTTER,
  FIELDSET_STYLE,
  FULL_SECTION,
  HALF_SECTION
} from './reportFilterLayout';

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

  // Section grouping and widths are shared with the other three Activity
  // Report filters - see reportFilterLayout.js for why the fields are split
  // this way and why the two half sections must stay adjacent.
  //
  // `generateValidationSchema` below walks these same sections to build the
  // yup shape, so regrouping must never add or drop a field - only move it.
  const sections = [
    {
      id: 1,
      name: 'reportOptions',
      title: 'Report Options',
      showLegend: true,
      ...HALF_SECTION,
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
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
          // required: true,
          // floatingLabel: true
        }
      ]
    },
    {
      id: 2,
      name: 'dateRange',
      title: 'Date Range',
      showLegend: true,
      ...HALF_SECTION,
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
    },
    {
      id: 3,
      name: 'accountSelection',
      title: 'Account Selection',
      showLegend: true,
      ...FULL_SECTION,
      fields: [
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
            ])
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

  /**
   * Payment Mode narrows the GL list, and only the DETAILS view reads a
   * narrowed GL list - the summary view aggregates every GL regardless. Left
   * on screen for Summary it is a control that visibly does nothing, which is
   * what users were reading as a bug.
   */
  const isDetailsView = isDetailsReport(watch('reportType'));

  const visibleFields = (fields = []) =>
    fields.filter((field) => field?.name !== 'paymentModeIds' || isDetailsView);

  /**
   * Switching back to Summary drops the selection AND the GL query param.
   *
   * Hiding the field is not enough on its own: RHF keeps the value of an
   * unmounted field, so a stale `paymentModeIds` would survive into the next
   * submit, and `onPaymentModeChange` is what actually strips
   * `&accountSubTypes=` from the recon-GL request - without it the GL list
   * stays filtered by a Payment Mode the user can no longer see or change.
   *
   * Guarded on something actually being selected, so this cannot fire on
   * mount (Summary is the default) and re-render the parent for nothing.
   */
  useEffect(() => {
    if (isDetailsView) return;
    if (!getValues('paymentModeIds')?.length) return;

    setValue('paymentModeIds', []);
    onPaymentModeChange?.([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDetailsView]);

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
            <Row className={FIELD_ROW_GUTTER}>
              {visibleFields(section?.fields)?.map((field) => (
                <Col
                  key={field?.name}
                  {...(section?.fieldCol ?? FULL_SECTION.fieldCol)}>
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
                    // Was `field?.noBottomMargin`, which no field ever set, so
                    // every field kept its mb-3 on top of the row gutter.
                    // Spacing comes from FIELD_ROW_GUTTER alone now.
                    noBottomMargin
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
            // Width comes from the section's own shape now (HALF_SECTION /
            // FULL_SECTION). The old `section?.expand` override went with it -
            // no section ever set it.
            <Col key={section?.name} {...(section?.col ?? FULL_SECTION.col)}>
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
                  style={section?.showLegend ? FIELDSET_STYLE : undefined}>
                  {section?.showLegend && (
                    <legend className="float-none w-auto fs-4 fw-bold mb-1">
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
