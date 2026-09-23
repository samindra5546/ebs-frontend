// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import {
  FIELD_ROW_GUTTER,
  FIELDSET_STYLE,
  FULL_SECTION,
  HALF_SECTION
} from '@accounting/pages/reports/FilterComponents/reportFilterLayout';
import {
  isDetailsReport,
  REPORT_TYPES,
  REPORT_TYPE_OPTIONS
} from '@accounting/utils/activityReportColumns';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';

/**
 * Filter for the Employee Activity Report.
 *
 * A dedicated component rather than another branch inside
 * ActivityReportFilter: that one is driven by an `isSupplier` BOOLEAN, so every
 * field is written twice (once per side) and a third party type cannot be
 * expressed without turning each of those pairs into a three-way. Payment Mode
 * and Group here mirror the Supplier/Customer cascade, keyed on
 * postingKeyTypes.Employee (6) instead of Vendor(1)/Customer(2).
 */
const validationSchema = yup
  .object()
  .shape({
    // Never sent to the API - it selects which ENDPOINT runs. See the field
    // definition below.
    reportType: yup.mixed(),
    paymentModeIds: yup.mixed(),
    reconGlIds: yup
      .array()
      .nullable()
      .min(1, 'Select at least one option')
      .default([]),
    groupId: yup.mixed().nullable(),
    accountIds: yup
      .array()
      .nullable()
      .min(1, 'Select at least one option')
      .default([]),
    isIgnoreZero: yup.mixed(),
    fromDate: yup.string().required('From Date is required'),
    toDate: yup.string().required('To Date is required')
  })
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values?.fromDate) > new Date(values?.toDate))
  );

const INITIAL_VALUES = {
  isIgnoreZero: true,
  reportType: REPORT_TYPES.SUMMARY
};

const EmployeeBalanceFilter = ({
  setFields,
  filteringParams,
  reconGlOptions = [],
  onPaymentModeChange
}) => {
  const multiSelectClearAllRef = useRef(null);

  const [selectedGroup, setSelectedGroup] = useState(null);
  // accountIds needs to behave differently depending on WHY it's being
  // recomputed, not just "restore from filteringParams" - see the identical
  // flags in ActivityReportFilter.jsx (Supplier/Customer Activity Report),
  // which this mirrors:
  //   - Group change -> select every employee in the newly picked group.
  //   - Clear -> empty selection (same as Recon GL, which `reset()` already
  //     empties directly).
  //   - anything else (mount, a real Preview submit) -> restore exactly what
  //     filteringParams says, or select-all when there's nothing to restore.
  // Without these, both actions fall back to filtering the NEW employee list
  // by the OLD submitted `accountIds` - wrong (or accidentally right) either
  // way. Only one is ever true at a time; both clear once a fresh Preview
  // submit provides new filteringParams to restore from instead.
  const [groupOverrideActive, setGroupOverrideActive] = useState(false);
  const [clearActive, setClearActive] = useState(false);

  useEffect(() => {
    setGroupOverrideActive(false);
    setClearActive(false);
  }, [filteringParams]);

  //--------------- Payment Mode (Account Sub Types) ---------------
  const { data: PaymentModeData } = useGET(API.GetDropdownForAccountSubTypes);
  const PaymentModeDropDown = useMemo(
    () =>
      PaymentModeData?.data?.map((item) => ({
        label: `${item?.name}`,
        value: item?.id
      })) ?? [],
    [PaymentModeData]
  );
  //--------------- Payment Mode (Account Sub Types) ---------------

  //--------------- Group (partnerType = Employee) ---------------
  const { data: GrDropDown } = useGET(
    `${API.PARTNER_GROUP_DROPDOWN}?partnerType=${postingKeyTypes.Employee}`,
    null,
    true
  );
  const GroupsDropDown =
    GrDropDown?.data?.length > 0
      ? GrDropDown?.data?.map((gr) => ({
          name: `${gr.name}`,
          id: gr.id
        }))
      : [];

  const employeeListURL = selectedGroup
    ? `${API.EMPLOYEE_DD}?groupIds=${selectedGroup}`
    : API.EMPLOYEE_DD;
  //--------------- Group (partnerType = Employee) ---------------

  const { data: employeeList } = useGET(employeeListURL, null, true);

  const employeeOptions = useMemo(
    () =>
      employeeList?.data?.map((item) => ({
        label: item?.code ? `${item?.name} (${item?.code})` : item?.name,
        value: item?.id
      })) ?? [],
    [employeeList]
  );

  // Section grouping and widths are shared with the other three Activity
  // Report filters - see reportFilterLayout.js for why the fields are split
  // this way and why the two half sections must stay adjacent.
  const sections = useMemo(
    () => [
      {
        name: 'reportOptions',
        title: 'Report Options',
        showLegend: true,
        ...HALF_SECTION,
        fields: [
          // Summary vs Details (Debit/Credit split). Picked here but NEVER
          // sent: the two views are two different endpoints, so the page reads
          // this off the submitted form and swaps the endpoint instead of
          // adding a payload key - see EmployeeWiseBalance's `reportType`.
          {
            type: 'radioGroup',
            name: 'reportType',
            options: REPORT_TYPE_OPTIONS,
            dataLabel: 'label',
            dataValue: 'value'
          },
          {
            type: 'checkbox',
            name: 'isIgnoreZero',
            text: 'Ignore Zero Balance'
          }
        ]
      },
      {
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
            options: reconGlOptions,
            required: true,
            floatingLabel: true
          },
          {
            type: 'searchableDropdown',
            name: 'groupId',
            label: 'Group',
            options: GroupsDropDown,
            floatingLabel: true,
            isClearable: true
          },
          {
            type: 'searchableMultiselectDropdown',
            name: 'accountIds',
            label: 'Employees',
            options: employeeOptions,
            required: true,
            floatingLabel: true
          }
        ]
      }
    ],
    [reconGlOptions, employeeOptions, PaymentModeDropDown, GroupsDropDown]
  );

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
    defaultValues: INITIAL_VALUES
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

  // Recon GL / dates / isIgnoreZero restoration - its OWN effect, scoped to
  // ONLY reconGlOptions (which changes when Payment Mode changes). This used
  // to live in the same effect as the accountIds restoration below, sharing
  // employeeOptions as a dependency too - so picking a Group (which changes
  // employeeOptions) re-ran this block and reset Recon GL back to whatever
  // `filteringParams` said, silently discarding any manual Recon GL edit the
  // user had made since the last Preview. Group changes have nothing to do
  // with Recon GL - keeping this effect scoped to its own dependency stops
  // that cross-talk in both directions (a Payment Mode change no longer
  // touches accountIds either, see the effect below). Mirrors
  // ActivityReportFilter.jsx's identical split.
  //
  //  - arriving WITH filters (drilled in from the summary report, or a browser
  //    refresh that preserved location.state) - restore exactly those, mapping
  //    the stored id arrays back onto full option objects, which is the shape
  //    the multiselect holds;
  //  - arriving clean - preselect every option, so the report is one click from
  //    running instead of making the user tick a list first.
  useEffect(() => {
    if (!isEmptyObject(filteringParams)) {
      setValue(
        'reconGlIds',
        reconGlOptions?.filter((item) =>
          filteringParams?.reconGlIds?.includes(item?.value)
        ) ?? []
      );
      setValue('isIgnoreZero', filteringParams?.isIgnoreZero);
      setValue('fromDate', filteringParams?.fromDate);
      setValue('toDate', filteringParams?.toDate);
      return;
    }

    setValue('reconGlIds', reconGlOptions);
    clearErrors('reconGlIds');
    // filteringParams is deliberately NOT a dependency here - it never
    // carries paymentModeIds (same as ActivityReportFilter's setQuery), so
    // re-running this effect after every submit would wipe the just-selected
    // Payment Mode back to []. Only the async-loaded option list should
    // retrigger the restore/preselect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reconGlOptions, PaymentModeDropDown]);

  // accountIds (Employees) restoration - see the `groupOverrideActive`/
  // `clearActive` comment above the state declaration. Scoped to ONLY
  // employeeOptions (which changes on a Group change), so a Payment Mode
  // change (reconGlOptions/PaymentModeDropDown) can no longer touch it.
  useEffect(() => {
    if (!isEmptyObject(filteringParams)) {
      let commonAccountIds;
      if (clearActive) {
        commonAccountIds = [];
      } else if (groupOverrideActive) {
        commonAccountIds = employeeOptions ?? [];
      } else {
        commonAccountIds =
          employeeOptions?.filter((item) =>
            filteringParams?.accountIds?.includes(item?.value)
          ) ?? [];
      }
      setValue('accountIds', commonAccountIds);
      return;
    }

    setValue('accountIds', employeeOptions);
    clearErrors('accountIds');
  }, [employeeOptions]);

  const handleFormReset = () => {
    reset({ ...INITIAL_VALUES });
    setSelectedGroup(null);
    setGroupOverrideActive(false);
    setClearActive(true);
    onPaymentModeChange?.([]);
    multiSelectClearAllRef.current?.clearAll();
  };

  const submitForm = (data) => {
    setFields({
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    });
  };

  const handleGroupChange = (data) => {
    setSelectedGroup(data?.id);
    setGroupOverrideActive(true);
    setClearActive(false);
  };

  const handlePaymentModeChange = (data) => {
    onPaymentModeChange?.(data?.map((item) => item?.value) ?? []);
  };

  return (
    <form onSubmit={handleSubmit(submitForm)}>
      <Row>
        {sections?.map((section) => (
          <Col key={section?.name} {...(section?.col ?? FULL_SECTION.col)}>
            <fieldset
              className={`${section?.showLegend ? 'border rounded' : null}`}
              style={section?.showLegend ? FIELDSET_STYLE : undefined}>
              {section?.showLegend && (
                <legend className="float-none w-auto fs-4 fw-bold mb-1">
                  {section?.title}
                </legend>
              )}
              <Row className={FIELD_ROW_GUTTER}>
                {visibleFields(section?.fields)?.map((field) => (
                  <Col
                    key={field?.name}
                    {...(section?.fieldCol ?? FULL_SECTION.fieldCol)}>
                    <CommonInputFields
                      errors={errors}
                      control={control}
                      type={field?.type}
                      name={field?.name}
                      label={field?.label}
                      required={field?.required}
                      floatingLabel={field?.floatingLabel}
                      noBottomMargin
                      {...(field?.type === 'datePicker' && { canEdit: true })}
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
                        options:
                          field?.options?.length > 0 ? field?.options : [],
                        onChangeHandler: handleGroupChange
                      })}
                      {...(field?.type === 'searchableMultiselectDropdown' && {
                        options:
                          field?.options?.length > 0 ? field?.options : [],
                        ...(field?.name === 'paymentModeIds' && {
                          onChangeCustom: handlePaymentModeChange
                        })
                      })}
                    />
                  </Col>
                ))}
              </Row>
            </fieldset>
          </Col>
        ))}
      </Row>

      {/* The from/to comparison is a schema-level .test(), so its message
          lands on the root path rather than on either date field - it has to
          be rendered explicitly or it never appears. */}
      {errors?.['']?.message && (
        <p className="text-danger m-0 ps-2 text-center">
          {errors?.['']?.message}
        </p>
      )}

      <div className="d-flex align-items-center justify-content-center gap-3 mt-3">
        <Button type="button" variant="danger" onClick={handleFormReset}>
          {FORM_TEXTS.CLEAR}
        </Button>
        <Button type="submit" variant="success">
          {FORM_TEXTS.PREVIEW}
        </Button>
      </div>
    </form>
  );
};

export default EmployeeBalanceFilter;
