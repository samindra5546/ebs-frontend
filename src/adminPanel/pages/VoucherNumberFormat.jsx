import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdModeEditOutline } from 'react-icons/md';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useUserContext } from '@/context/UserProvider';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../accounting/api/endpoints';
import CommonInputFields from '../../accounting/components/common/CommonInputFields';
import CommonTable from '../../accounting/components/common/CommonTable';
import useGET from '../../accounting/hooks/use-get.hook';
import usePatch from '../../accounting/hooks/use-patch.hook';
import { notifyError, notifySuccess } from '../../accounting/utils/customToast';

// Sequence Number and Voucher Type are mandatory parts of the voucher
// number - always included, never uncheckable. Financial Year and Branch
// Code are optional add-ons, off by default.
const SEQUENCE_NUMBER_ID = 'sequenceNumber';
const VOUCHER_TYPE_ID = 'voucherType';
const FINANCIAL_YEAR_ID = 'financialYear';
const BRANCH_CODE_ID = 'branchCode';
const MANDATORY_IDS = [SEQUENCE_NUMBER_ID, VOUCHER_TYPE_ID];

// Fallback segment list shown the first time this setting is configured -
// mirrors the shape the backend is expected to persist/return for
// GetVoucherNumberFormat (an ordered array of segments).
const DEFAULT_SEGMENTS = [
  { id: SEQUENCE_NUMBER_ID, label: 'Sequence Number', length: 4, enabled: true },
  { id: FINANCIAL_YEAR_ID, label: 'Date Format', length: 2, format: '', enabled: false },
  { id: VOUCHER_TYPE_ID, label: 'Voucher Type', length: 2, enabled: true },
  { id: BRANCH_CODE_ID, label: 'Branch Code', length: 3, enabled: false }
];

// This page's internal segment ids <-> the backend's PascalCase `name`,
// used both when parsing GetVoucherNumberFormat's response and when
// building the PATCH payload. Financial Year is "DateFormat", not
// "FinancialYear".
const API_NAME_BY_ID = {
  [SEQUENCE_NUMBER_ID]: 'SequenceNumber',
  [FINANCIAL_YEAR_ID]: 'DateFormat',
  [VOUCHER_TYPE_ID]: 'VoucherType',
  [BRANCH_CODE_ID]: 'BranchCode'
};
const ID_BY_API_NAME = Object.fromEntries(
  Object.entries(API_NAME_BY_ID).map(([id, name]) => [name, id])
);

// Display labels for hydrating a row from the API - the API's own segment
// objects have no `label`, only a PascalCase `name`.
const LABELS_BY_ID = {
  [SEQUENCE_NUMBER_ID]: 'Sequence Number',
  [FINANCIAL_YEAR_ID]: 'Date Format',
  [VOUCHER_TYPE_ID]: 'Voucher Type',
  [BRANCH_CODE_ID]: 'Branch Code'
};

// Per-segment length bounds. Sequence Number is the only segment with a
// fixed business-required range (4-6 digits) - everything else just needs a
// positive length.
const LENGTH_CONSTRAINTS = {
  [SEQUENCE_NUMBER_ID]: { min: 4, max: 6 }
};

const getLengthBounds = (id) => LENGTH_CONSTRAINTS[id] ?? { min: 1, max: undefined };

// Voucher Type and Branch Code are always fixed-width codes - their length
// is never user-editable, in view mode or edit mode.
const LOCKED_LENGTHS = {
  [VOUCHER_TYPE_ID]: 2,
  [BRANCH_CODE_ID]: 3
};

// The whole voucher number (all enabled segments concatenated) has to stay
// within a sane range - short enough to be readable, long enough to be
// meaningfully unique.
const TOTAL_LENGTH_MIN = 7;
const TOTAL_LENGTH_MAX = 22;

// A row's real length isn't always `row.length` as typed - locked segments
// (Voucher Type) and Financial Year (derived from its picked format code)
// override it. Used by both the total-length check and the preview string,
// so they can never disagree about what a segment actually contributes.
const getEffectiveLength = (row) => {
  if (LOCKED_LENGTHS[row?.id] !== undefined) return LOCKED_LENGTHS[row.id];
  if (row?.id === FINANCIAL_YEAR_ID) return row?.format?.length ?? (Number(row?.length) || 0);
  return Number(row?.length) || 0;
};

// Preview placeholder text per segment: Voucher Type shows a literal 'X'
// per character (it's an alphabetic code, not a number), Financial Year
// shows its actual picked format code (that code IS the date pattern, so
// it doubles as its own preview), everything else is zero-padded.
const getPreviewSegmentText = (row) => {
  const length = getEffectiveLength(row);
  if (row?.id === VOUCHER_TYPE_ID) return 'X'.repeat(length);
  if (row?.id === FINANCIAL_YEAR_ID) return row?.format || '0'.repeat(length);
  return '0'.repeat(length);
};

// GetVoucherNumberFormat returns `{ id, preview, length, voucherNumberFormat: [...] }`.
// Each item in that array is `{ id, name, length, format, isActive, order }`
// - map it back to this page's internal row shape. Financial Year's
// `format` comes back as a JSON string of the whole picked option
// (`'{"code":"yy","name":"Year (2 digit)"}'`) - unwrap it to just the code,
// which is all this page's own state needs (the name is re-looked-up from
// `formatOptions` when building the display/submit format again).
const mapApiSegmentToRow = (segment) => {
  const internalId = ID_BY_API_NAME[segment?.name] ?? segment?.name;
  const isFinancialYear = internalId === FINANCIAL_YEAR_ID;

  let format = '';
  if (isFinancialYear && segment?.format) {
    try {
      format = JSON.parse(segment.format)?.code ?? '';
    } catch {
      // Backend sent a raw code string instead of the JSON envelope - use it as-is.
      format = segment.format;
    }
  }

  return {
    id: internalId,
    apiId: segment?.id ?? null,
    label: LABELS_BY_ID[internalId] ?? segment?.name,
    length: segment?.length,
    ...(isFinancialYear ? { format } : {}),
    enabled: !!segment?.isActive
  };
};

const VoucherNumberFormat = () => {
  const { companyInfo } = useUserContext();
  // Branch Code only makes sense when the company actually has multiple
  // branches - the whole row is hidden (not just disabled) when it doesn't,
  // and it never reaches the preview, total length, or submit payload.
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  const { data, isLoading, refetch } = useGET(
    API.GetVoucherNumberFormat,
    null,
    true
  );

  // Guard against a non-array response (e.g. an error/placeholder payload
  // from a not-yet-implemented endpoint) so `segments` can never end up as
  // something CommonTable/useFieldArray can't work with. The real response
  // is nested - `{ id, preview, length, voucherNumberFormat: [...] }` - not
  // a flat array under `data`, so read the inner array and sort by `order`
  // before mapping (the backend isn't guaranteed to return them pre-sorted).
  //
  // Memoized on `data` alone: react-query keeps the same `data` reference
  // across renders until it actually refetches, but `.map(mapApiSegmentToRow)`
  // builds brand-new objects every call - without this memo, `savedSegments`
  // would be a NEW array on every render even though nothing changed, which
  // fed a `useEffect([savedSegments, replace])` below that then fired on
  // every render and force-`replace()`d the field array back to the loaded
  // order - silently undoing a drag-reorder the instant it happened.
  const { savedSegments, savedRecordId } = useMemo(() => {
    const voucherNumberFormatResponse = data?.data ?? null;
    const segments = Array.isArray(voucherNumberFormatResponse?.voucherNumberFormat)
      ? [...voucherNumberFormatResponse.voucherNumberFormat]
          .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))
          .map(mapApiSegmentToRow)
      : null;
    return {
      savedSegments: segments,
      // The whole-record id - round-tripped on save so the backend updates
      // the existing record instead of creating a new one.
      savedRecordId: voucherNumberFormatResponse?.id ?? null
    };
  }, [data]);

  const { data: formatDropdownData } = useGET(API.VoucherNumberFormatDropdown, null, true);
  const formatOptions = Array.isArray(formatDropdownData?.data) ? formatDropdownData.data : [];

  const [viewMode, setViewMode] = useState(true);
  const effectiveViewMode = savedSegments?.length ? viewMode : false;

  const { control, handleSubmit, getValues, setValue } = useForm({
    mode: 'onChange',
    defaultValues: { segments: savedSegments?.length ? savedSegments : DEFAULT_SEGMENTS }
  });


  const { fields, replace } = useFieldArray({ control, name: 'segments', keyName: 'fieldKey' });
  // Rows actually shown/reordered in the table - Branch Code is hidden
  // entirely (not just disabled) when the company isn't multi-branch.
  const visibleFields = fields.filter((field) => isMultiBranch || field.id !== BRANCH_CODE_ID);

  useEffect(() => {
    if (savedSegments?.length) replace(savedSegments);
  }, [savedSegments, replace]);

  // Sequence Number and Voucher Type are mandatory - force their `enabled`
  // back to true regardless of whatever the loaded/saved data says (guards
  // against stale/bad saved data, not just the checkbox being disabled).
  // Runs whenever the row set/order changes (mount, load, reorder, cancel) -
  // not on every keystroke, since `fields` doesn't change for those.
  useEffect(() => {
    fields.forEach((field, index) => {
      if (MANDATORY_IDS.includes(field.id) && getValues(`segments.${index}.enabled`) !== true) {
        setValue(`segments.${index}.enabled`, true);
      }
    });
  }, [fields, getValues, setValue]);

  // Live (not just the point-in-time `fields` snapshot) so both the total
  // and the preview react to every keystroke, format pick, include-toggle,
  // and drag-reorder - `replace()` (used by both reorder and cancel) updates
  // this too, since it's the same underlying RHF store.
  const watchedSegments = useWatch({ control, name: 'segments' }) ?? [];
  const includedSegments = watchedSegments.filter(
    (row) => row?.enabled && (isMultiBranch || row?.id !== BRANCH_CODE_ID)
  );
  // Total is the ACTUAL voucher number's character count - the rendered
  // preview string itself, hyphens included - not just a sum of segment
  // lengths, so it matches what the real voucher number will look like.
  const voucherPreview = includedSegments.map(getPreviewSegmentText).join('-');
  const totalLength = voucherPreview.length;
  const isTotalLengthInvalid =
    totalLength < TOTAL_LENGTH_MIN || totalLength > TOTAL_LENGTH_MAX;

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    setViewMode(true);
  };

  const { mutate: saveVoucherNumberFormat, isLoading: isSaving } = usePatch(
    API.PatchVoucherNumberFormat,
    onSuccess
  );

  const handleEditClick = () => setViewMode(false);

  const handleCancel = () => {
    replace(savedSegments?.length ? savedSegments : DEFAULT_SEGMENTS);
    setViewMode(true);
  };


  const handleReorder = (reorderedRows) => {
    const liveValues = getValues('segments');
    const liveById = new Map(fields.map((field, index) => [field.id, liveValues[index]]));
    const reordered = reorderedRows.map((row) => liveById.get(row.id) ?? row);
    // Rows hidden from the table (Branch Code when not multi-branch) never
    // reach `reorderedRows` - keep them in form state (appended at the end,
    // their order doesn't matter since they're excluded from the payload
    // anyway) instead of dropping them on every drag.
    const reorderedIds = new Set(reorderedRows.map((row) => row.id));
    const hidden = fields
      .filter((field) => !reorderedIds.has(field.id))
      .map((field) => liveById.get(field.id) ?? field);
    replace([...reordered, ...hidden]);
  };

  // Financial Year's API `format` is a JSON string of the whole picked
  // option (`{"code":"yy","name":"Year (2 digit)"}`), not just the code -
  // look the picked code back up in `formatOptions` for its name. Every
  // other segment's `format` is its zero-padded/`X`-padded preview text
  // (same helper the live preview uses, so they can't disagree).
  const buildApiFormat = (row) => {
    if (row.id !== FINANCIAL_YEAR_ID) return getPreviewSegmentText(row);
    if (!row.format) return '';
    const selected = formatOptions.find((opt) => opt.code === row.format);
    return JSON.stringify({ code: row.format, name: selected?.name ?? '' });
  };

  const onSubmit = (formValues) => {
    // Branch Code never goes out when the company isn't multi-branch -
    // dropped before the preview is even built, not just marked inactive.
    const submittableSegments = formValues.segments.filter(
      (row) => isMultiBranch || row?.id !== BRANCH_CODE_ID
    );

    const submitPreview = submittableSegments
      .filter((row) => row?.enabled)
      .map(getPreviewSegmentText)
      .join('-');

    if (submitPreview.length < TOTAL_LENGTH_MIN || submitPreview.length > TOTAL_LENGTH_MAX) {
      notifyError(
        `Total length of the voucher number must be between ${TOTAL_LENGTH_MIN} and ${TOTAL_LENGTH_MAX} (currently ${submitPreview.length}).`
      );
      return;
    }

    saveVoucherNumberFormat({
      // Round-trip the whole-record id when updating an existing setup -
      // omitted entirely on first-time save so the backend creates one.
      ...(savedRecordId ? { id: savedRecordId } : {}),
      preview: submitPreview,
      length: submitPreview.length,
      voucherNumberFormat: submittableSegments.map((row, index) => ({
        // Round-trip each segment's own id too - omitted for a segment
        // that's never been saved before (e.g. Branch Code just turned on).
        ...(row.apiId ? { id: row.apiId } : {}),
        name: API_NAME_BY_ID[row.id] ?? row.id,
        length: getEffectiveLength(row),
        format: buildApiFormat(row),
        isActive: !!row.enabled,
        order: index + 1
      }))
    });
  };

  const headings = [
    {
      label: 'Include',
      key: 'enabled',
      className: 'text-center',
      style: { width: '6rem' },
      render: (_, item) => {
        const index = fields.findIndex((field) => field.id === item.id);
        // Sequence Number and Voucher Type are mandatory - always checked,
        // never toggleable. The effect above already forces the underlying
        // value to true; this just locks the control itself.
        const isMandatory = MANDATORY_IDS.includes(item.id);
        return (
          <CommonInputFields
            type="checkbox"
            name={`segments.${index}.enabled`}
            control={control}
            errors={{}}
            disabled={effectiveViewMode || isMandatory}
            noBottomMargin
          />
        );
      }
    },
    {
      label: 'Label',
      key: 'label',
      style: { width: '10rem' },
      render: (_, item) => {
        // Financial Year has no free-text label to edit - it's a dropdown
        // of format codes (yy / yyyy / mm-yy / ...) from
        // VoucherNumberFormatDropdown. Picking one also drives the Length
        // column (below) via `getSelectedValue`.
        if (item.id === FINANCIAL_YEAR_ID) {
          const index = fields.findIndex((field) => field.id === item.id);

          if (effectiveViewMode) {
            const selected = formatOptions.find((opt) => opt.code === item.format);
            return <span>{selected?.name ?? item.label}</span>;
          }

          // Only pickable once its own "Include" checkbox is checked - reads
          // the live watched value (not `item.enabled`) so it flips the
          // instant the checkbox is toggled, not just after a reorder/replace.
          const isFinancialYearIncluded = !!watchedSegments[index]?.enabled;

          return (
            <div className="d-flex align-items-center gap-2">
              <span className="text-nowrap">{item.label}</span>
              <div className="flex-grow-1">
                <CommonInputFields
                  type="searchableDropdown"
                  name={`segments.${index}.format`}
                  control={control}
                  errors={{}}
                  readOnly={!isFinancialYearIncluded}
                  asyncOptionsUrl={API.VoucherNumberFormatDropdown}
                  labelKey="name"
                  valueKey="code"
                  placeholder="--- Select Format ---"
                  onChangeHandler={(option) =>
                    setValue(`segments.${index}.length`, option?.code?.length ?? 0, {
                      shouldValidate: true
                    })
                  }
                  noBottomMargin
                />
              </div>
            </div>
          );
        }

        return item.label;
      }
    },
    {
      label: 'Length',
      key: 'length',
      className: 'text-center',
      style: { width: '9rem' },
      render: (_, item) => {
        // Voucher Type's length is fixed - a disabled input always showing 2.
        if (LOCKED_LENGTHS[item.id] !== undefined) {
          return (
            <input
              type="number"
              className="form-control form-control-sm text-center"
              value={LOCKED_LENGTHS[item.id]}
              disabled
              readOnly
            />
          );
        }

       
        if (item.id === FINANCIAL_YEAR_ID) {
          const index = fields.findIndex((field) => field.id === item.id);
          return (
            <Controller
              name={`segments.${index}.length`}
              control={control}
              render={({ field }) => (
                <input
                  type="number"
                  className="form-control form-control-sm text-center"
                  value={field.value ?? ''}
                  disabled
                  readOnly
                />
              )}
            />
          );
        }

        if (effectiveViewMode) return <span>{item.length}</span>;

        const index = fields.findIndex((field) => field.id === item.id);
        const { min, max } = getLengthBounds(item.id);

        return (
          <Controller
            name={`segments.${index}.length`}
            control={control}
            rules={{
              validate: (value) => {
                if (value === '' || value === null || value === undefined) {
                  return 'Length is required';
                }
                const numeric = Number(value);
                if (Number.isNaN(numeric)) return 'Length must be a number';
                if (numeric < min || (max != null && numeric > max)) {
                  return max != null
                    ? `Value must be ${min}-${max}`
                    : `Value must be at least ${min}`;
                }
                return true;
              }
            }}
            render={({ field, fieldState }) => (
              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  className={`form-control form-control-sm text-center${
                    fieldState.error ? ' is-invalid' : ''
                  }`}
                  value={field.value ?? ''}
                  onChange={(e) => {
                    // Same restriction as the batch-voucher Dr/Cr amount
                    // fields (Voucher365.jsx's handleAmountInput): a plain
                    // character filter on a text input, not type="number" -
                    // strips anything that isn't a digit (so '-', 'e', '.'
                    // etc. can never even land in the field), which is what
                    // actually stops it going negative. `type="number"`
                    // alone still lets the browser accept a leading '-'.
                    e.target.value = e.target.value.replace(/[^\d]/g, '');
                    field.onChange(e.target.value);
                  }}
                  onBlur={field.onBlur}
                />
                {fieldState.error && (
                  <div className="text-danger small mt-1">
                    {fieldState.error.message}
                  </div>
                )}
              </div>
            )}
          />
        );
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Voucher Number Format" motherMenu="System Config" />

      <div className="card">
        <div className="card-header border-bottom d-flex justify-content-between align-items-center">
          <h4 className="card-title mb-0">Voucher Number Format</h4>

          {effectiveViewMode && (
            <Button
              variant="success"
              size="sm"
              className="d-inline-flex align-items-center gap-1"
              onClick={handleEditClick}>
              <MdModeEditOutline size={18} /> Edit
            </Button>
          )}
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)}>
            <CommonTable
              headings={headings}
              data={{ data: visibleFields }}
              isLoading={isLoading}
              page={1}
              size={visibleFields.length || 1}
              disablePagination
              enableRowReorder={!effectiveViewMode}
              onReorder={handleReorder}
              rowIdKey="id"
            />

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-3 mt-3 border-top">
            

              <div>
                <span className="fw-semibold">Voucher Preview: </span>
                <span
                  className="font-monospace fw-bold"
                  style={{
                    fontSize: '1.25rem',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '0.375rem',
                    background: 'var(--rgba-primary-1)',
                    color: 'var(--primary)'
                  }}>
                  {voucherPreview || '-'}
                </span>
              </div>

              <div>
                <span className="fw-semibold">Total Length: </span>
                <span className={isTotalLengthInvalid ? 'text-danger fw-semibold' : ''}>
                  {totalLength}
                </span>
                {isTotalLengthInvalid && (
                  <div className="text-danger small">
                    Total length must be between {TOTAL_LENGTH_MIN} and {TOTAL_LENGTH_MAX}.
                  </div>
                )}
              </div>
            </div>

            {!effectiveViewMode && (
              <div className="d-flex align-items-center justify-content-end gap-3 pt-3 mt-3 border-top">
                {savedSegments?.length > 0 && (
                  <Button
                    variant="outline-secondary"
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}>
                    Cancel
                  </Button>
                )}

                <Button
                  type="submit"
                  variant="success"
                  disabled={isSaving || isTotalLengthInvalid}>
                  {savedSegments?.length > 0 ? 'Update' : 'Save'}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </Fragment>
  );
};

export default VoucherNumberFormat;
