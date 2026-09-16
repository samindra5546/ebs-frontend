// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useGET from '@accounting/hooks/use-get.hook';
import {
  REPORT_TYPES,
  REPORT_TYPE_OPTIONS
} from '@accounting/utils/activityReportColumns';
import { isEmptyObject } from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';
import { FORM_TEXTS } from '@accounting/utils/formText';

/**
 * Filter for the Feeder Activity Report.
 *
 * A direct port of `EmployeeBalanceFilter` - a dedicated component rather than
 * another branch inside ActivityReportFilter, which is driven by an
 * `isSupplier` BOOLEAN and so writes every field twice. Payment Mode and Group
 * mirror the Supplier/Customer/Employee cascade, keyed on
 * postingKeyTypes.Feeder (7).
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

/**
 * The two section shapes, each pairing a section's own width with the field
 * grid that suits it.
 *
 * They travel together deliberately: a field grid only makes sense relative to
 * how wide its section is. Four-across fields inside a half-width section would
 * be a quarter of a quarter of the viewport, and two-across fields inside a
 * full-width one leave the empty right half this layout exists to remove.
 */

/** Shares its row with the other half section from lg up; stacks below that. */
const HALF_SECTION = {
  col: { xs: 12, lg: 6 },
  fieldCol: { xs: 12, sm: 6 }
};

/** Owns its row at every width, so its fields get the wider four-across grid. */
const FULL_SECTION = {
  col: { xs: 12 },
  fieldCol: { xs: 12, md: 6, lg: 4, xl: 3 }
};

/**
 * Fieldset chrome, tightened from the other Activity Report filters' uniform
 * 0.825rem box.
 *
 * The bottom is the smallest of the four: each field already ends in its own
 * gutter row (see FIELD_ROW_GUTTER), so an equal pad there read as a band of
 * dead space under a single row of controls - which is most sections here.
 */
const FIELDSET_STYLE = {
  padding: '0.25rem 0.75rem 0.5rem',
  marginBottom: '0.75rem'
};

/**
 * `g-2` (0.5rem) rather than Bootstrap's default 1.5rem.
 *
 * It sets the gap BETWEEN controls and, as gutter-y, the gap between wrapped
 * rows - which is why the fields below can drop their own `mb-3`: spacing comes
 * from one place instead of a margin and a gutter stacking up.
 */
const FIELD_ROW_GUTTER = 'g-2';

const FeederBalanceFilter = ({
  setFields,
  filteringParams,
  reconGlOptions = [],
  onPaymentModeChange
}) => {
  const multiSelectClearAllRef = useRef(null);

  const [selectedGroup, setSelectedGroup] = useState(null);
  // accountIds needs to behave differently depending on WHY it's being
  // recomputed, not just "restore from filteringParams" - identical flags to
  // EmployeeBalanceFilter / ActivityReportFilter:
  //   - Group change -> select every feeder in the newly picked group.
  //   - Clear -> empty selection (same as Recon GL, which `reset()` already
  //     empties directly).
  //   - anything else (mount, a real Preview submit) -> restore exactly what
  //     filteringParams says, or select-all when there's nothing to restore.
  // Without these, both actions fall back to filtering the NEW feeder list by
  // the OLD submitted `accountIds` - wrong (or accidentally right) either way.
  // Only one is ever true at a time; both clear once a fresh Preview submit
  // provides new filteringParams to restore from instead.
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

  //--------------- Group (partnerType = Feeder) ---------------
  const { data: GrDropDown } = useGET(
    `${API.PARTNER_GROUP_DROPDOWN}?partnerType=${postingKeyTypes.Feeder}`,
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

  const feederListURL = selectedGroup
    ? `${API.FEEDER_DD}?groupIds=${selectedGroup}`
    : API.FEEDER_DD;
  //--------------- Group (partnerType = Feeder) ---------------

  const { data: feederList } = useGET(feederListURL, null, true);

  const feederOptions = useMemo(
    () =>
      feederList?.data?.map((item) => ({
        label: item?.code ? `${item?.name} (${item?.code})` : item?.name,
        value: item?.id
      })) ?? [],
    [feederList]
  );

  /**
   * Three sections grouped by what their fields DO: how the report runs, over
   * what period, and over which accounts.
   *
   * Report Options and Date Range are both small - two fields each - so they
   * share one row from lg up and Account Selection takes the next on its own.
   * Giving all three a full row left most of two of them empty on a wide
   * screen. Order follows that pairing: the two halves have to be adjacent to
   * sit side by side.
   *
   * Report Type and Ignore Zero Balance are report BEHAVIOUR - neither picks an
   * account, and Report Type does not even reach the payload (it swaps the
   * endpoint). Keeping them beside the dropdowns made them read as just two
   * more filters.
   *
   * Payment Mode sits with GL / Group / Party because it is a selection too,
   * and specifically a cascade INTO Recon GL - it narrows that list, so
   * separating them would hide the relationship.
   *
   * NOTE: this is a deliberate deviation - Supplier/Customer
   * (ActivityReportFilter.jsx) and Employee (EmployeeBalanceFilter.jsx) still
   * use the older "General Selection" + "Date Range" two-up layout. Port this
   * shape over if the same grouping is wanted there.
   */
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
          // adding a payload key - see FeederWiseBalance's `reportType`.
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
            label: 'Recon GL',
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
            label: 'Feeders',
            options: feederOptions,
            required: true,
            floatingLabel: true
          }
        ]
      }
    ],
    [reconGlOptions, feederOptions, PaymentModeDropDown, GroupsDropDown]
  );

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: INITIAL_VALUES
  });

  // Recon GL / dates / isIgnoreZero restoration - its OWN effect, scoped to
  // ONLY reconGlOptions (which changes when Payment Mode changes). Sharing one
  // effect with the accountIds restoration below made a Group change reset
  // Recon GL back to whatever `filteringParams` said, silently discarding a
  // manual Recon GL edit. Keeping them split stops that cross-talk in both
  // directions.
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
    // filteringParams is deliberately NOT a dependency here - it never carries
    // paymentModeIds, so re-running this effect after every submit would wipe
    // the just-selected Payment Mode back to []. Only the async-loaded option
    // list should retrigger the restore/preselect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reconGlOptions, PaymentModeDropDown]);

  // accountIds (Feeders) restoration - see the `groupOverrideActive`/
  // `clearActive` comment above the state declaration. Scoped to ONLY
  // feederOptions (which changes on a Group change), so a Payment Mode change
  // (reconGlOptions/PaymentModeDropDown) can no longer touch it.
  useEffect(() => {
    if (!isEmptyObject(filteringParams)) {
      let commonAccountIds;
      if (clearActive) {
        commonAccountIds = [];
      } else if (groupOverrideActive) {
        commonAccountIds = feederOptions ?? [];
      } else {
        commonAccountIds =
          feederOptions?.filter((item) =>
            filteringParams?.accountIds?.includes(item?.value)
          ) ?? [];
      }
      setValue('accountIds', commonAccountIds);
      return;
    }

    setValue('accountIds', feederOptions);
    clearErrors('accountIds');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feederOptions]);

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
                {section?.fields?.map((field) => (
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

export default FeederBalanceFilter;
