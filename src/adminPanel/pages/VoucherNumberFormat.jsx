// --- third-party packages ---
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { MdModeEditOutline } from 'react-icons/md';

// --- other modules ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import { TableLoaderSkeleton } from '@accounting/components/common/DataTable/TableHelpers';
import useGET from '@accounting/hooks/use-get.hook';
import usePatch from '@accounting/hooks/use-patch.hook';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { useUserContext } from '@/context/UserProvider';
import { convertToTitleCase } from '@/utilities/helperUtils';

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
  {
    id: SEQUENCE_NUMBER_ID,
    label: 'Sequence Number',
    length: 4,
    useRange: false,
    enabled: true
  },
  {
    id: FINANCIAL_YEAR_ID,
    label: 'Date Format',
    length: 2,
    format: '',
    enabled: false
  },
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

// Per-segment length bounds. Sequence Number has a fixed minimum of 4 digits;
// its maximum is not a constant - it is whatever room the other included
// segments leave in the total (see getMaxSequenceLength). Everything else
// just needs a positive length.
const SEQUENCE_MIN_LENGTH = 4;

const getLengthBounds = (id, maxSequenceLength) =>
  id === SEQUENCE_NUMBER_ID
    ? { min: SEQUENCE_MIN_LENGTH, max: maxSequenceLength }
    : { min: 1, max: undefined };

// Voucher Type and Branch Code are always fixed-width codes - their length
// is never user-editable, in view mode or edit mode.
const LOCKED_LENGTHS = {
  [VOUCHER_TYPE_ID]: 2,
  [BRANCH_CODE_ID]: 3
};

// The whole voucher number (all enabled segments concatenated) must not be
// longer than this. There is deliberately no minimum - the Sequence Number's
// own 4-digit minimum is the only lower bound.
const TOTAL_LENGTH_MAX = 22;

// A segment longer than this is not previewed: rendering that many
// placeholder zeros overflows the page (and a mistyped huge length would make
// `'0'.repeat()` build an enormous string). Such a length is already invalid
// against the total-length limit, so nothing useful is lost.
const PREVIEW_MAX_SEGMENT_LENGTH = 100;

// Character count of the voucher number for these rows, computed from the
// lengths alone - same value as the rendered preview's length, without
// building the string.
const getVoucherNumberLength = (includedRows) =>
  includedRows.reduce((sum, row) => sum + getEffectiveLength(row), 0) +
  Math.max(includedRows.length - 1, 0);

// Largest Sequence Number the total can hold:
//   22 - (lengths of the other included segments) - separators
// Hyphens sit only BETWEEN segments, so N segments carry N-1 of them. A
// segment that is unticked, hidden, or has no length yet counts as 0 and adds
// no separator.
const getMaxSequenceLength = (includedRows) => {
  const others = includedRows.filter(
    (row) => row?.id !== SEQUENCE_NUMBER_ID && getEffectiveLength(row) > 0
  );
  const othersLength = others.reduce(
    (sum, row) => sum + getEffectiveLength(row),
    0
  );
  // others.length separators = (others + the sequence) - 1
  return TOTAL_LENGTH_MAX - othersLength - others.length;
};

// A row's real length isn't always `row.length` as typed - locked segments

const getEffectiveLength = (row) => {
  if (LOCKED_LENGTHS[row?.id] !== undefined) return LOCKED_LENGTHS[row.id];
  if (row?.id === FINANCIAL_YEAR_ID)
    return row?.format?.length ?? (Number(row?.length) || 0);
  return Number(row?.length) || 0;
};

// Preview placeholder text per segment: Voucher Type shows a literal 'X'
const getPreviewSegmentText = (row) => {
  const length = getEffectiveLength(row);
  if (row?.id === VOUCHER_TYPE_ID) return 'X'.repeat(length);
  if (row?.id === FINANCIAL_YEAR_ID) return row?.format || '0'.repeat(length);
  return '0'.repeat(length);
};

const mapApiSegmentToRow = (segment) => {
  const internalId = ID_BY_API_NAME[segment?.name] ?? segment?.name;
  const isFinancialYear = internalId === FINANCIAL_YEAR_ID;
  const isSequenceNumber = internalId === SEQUENCE_NUMBER_ID;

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
    ...(isSequenceNumber ? { useRange: !!segment?.useRange } : {}),
    enabled: !!segment?.isActive
  };
};

const VoucherNumberFormat = () => {
  const { companyInfo } = useUserContext();
  // Branch Code only makes sense when the company actually has multiple
  // branches - the whole row is hidden (not just disabled) when it doesn't,
  // and it never reaches the preview, total length, or submit payload.
  const isMultiBranch = Boolean(companyInfo?.isMultiBranch);

  const { data, isLoading, error, refetch } = useGET(
    API.GetVoucherNumberFormat,
    null,
    true
  );

  // Guard against a non-array response (e.g. an error/placeholder payload
  // from a not-yet-implemented endpoint) so `segments` can never end up as

  const { savedSegments, savedRecordId, savedPreview, savedLength } =
    useMemo(() => {
      const voucherNumberFormatResponse = data?.data ?? null;
      const segments = Array.isArray(
        voucherNumberFormatResponse?.voucherNumberFormat
      )
        ? [...voucherNumberFormatResponse.voucherNumberFormat]
            .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))
            .map(mapApiSegmentToRow)
        : null;
      return {
        savedSegments: segments,
        // The whole-record id - round-tripped on save so the backend updates
        // the existing record instead of creating a new one.
        savedRecordId: voucherNumberFormatResponse?.id ?? null,
        // The backend's own rendered preview string - shown as-is in view mode
        // instead of the client re-derived one.
        savedPreview: voucherNumberFormatResponse?.preview ?? null,
        // The backend's own total length - shown as-is in view mode instead of
        // the client re-derived one.
        savedLength: voucherNumberFormatResponse?.length ?? null
      };
    }, [data]);

  const { data: formatDropdownData } = useGET(
    API.VoucherNumberFormatDropdown,
    null,
    true
  );
  const formatOptions = Array.isArray(formatDropdownData?.data)
    ? formatDropdownData.data
    : [];

  const [viewMode, setViewMode] = useState(true);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const effectiveViewMode = savedSegments?.length ? viewMode : false;
  const showNotConfigured =
    !isLoading && !savedSegments?.length && !isSettingUp;

  const savedFormValues = useMemo(
    () => (savedSegments?.length ? { segments: savedSegments } : undefined),
    [savedSegments]
  );

  const { control, handleSubmit, getValues, setValue, reset, trigger } =
    useForm({
      mode: 'onChange',
      defaultValues: { segments: DEFAULT_SEGMENTS },
      values: savedFormValues
    });

  const { fields, replace } = useFieldArray({
    control,
    name: 'segments',
    keyName: 'fieldKey'
  });
  // Rows actually shown/reordered in the table - Branch Code is hidden
  // entirely (not just disabled) when the company isn't multi-branch.
  const visibleFields = fields.filter(
    (field) => isMultiBranch || field.id !== BRANCH_CODE_ID
  );

  // Sequence Number and Voucher Type are mandatory - force their `enabled`
  // back to true regardless of whatever the loaded/saved data says (guards
  // against stale/bad saved data, not just the checkbox being disabled).
  // Runs whenever the row set/order changes (mount, load, reorder, cancel) -
  // not on every keystroke, since `fields` doesn't change for those.
  useEffect(() => {
    fields.forEach((field, index) => {
      if (
        MANDATORY_IDS.includes(field.id) &&
        getValues(`segments.${index}.enabled`) !== true
      ) {
        setValue(`segments.${index}.enabled`, true);
      }
    });
  }, [fields, getValues, setValue]);

  // Live (not just the point-in-time `fields` snapshot) so both the total
  // and the preview react to every keystroke, format pick, include-toggle,
  // and drag-reorder - `replace()` (used by both reorder and cancel) updates
  // this too, since it's the same underlying RHF store.
  const watchedSegments = useWatch({ control, name: 'segments' }) ?? [];
  // Unticking Date Format clears its picked format and length, so re-ticking
  // starts from "nothing selected" instead of resurrecting the old pick.
  // Edit mode only - view mode must keep showing what was saved.
  const dateFormatIndex = watchedSegments.findIndex(
    (row) => row?.id === FINANCIAL_YEAR_ID
  );
  const isDateFormatEnabled = !!watchedSegments[dateFormatIndex]?.enabled;
  const hasDateFormatValue =
    !!watchedSegments[dateFormatIndex]?.format ||
    !!Number(watchedSegments[dateFormatIndex]?.length);
  // Ticked Date Format needs a picked format; unticked, it is not required.
  const isDateFormatMissing =
    !effectiveViewMode &&
    isDateFormatEnabled &&
    !watchedSegments[dateFormatIndex]?.format;
  useEffect(() => {
    if (effectiveViewMode || dateFormatIndex < 0) return;
    if (!isDateFormatEnabled && hasDateFormatValue) {
      setValue(`segments.${dateFormatIndex}.format`, '', { shouldDirty: true });
      setValue(`segments.${dateFormatIndex}.length`, 0, { shouldDirty: true });
    }
  }, [
    effectiveViewMode,
    dateFormatIndex,
    isDateFormatEnabled,
    hasDateFormatValue,
    setValue
  ]);

  const includedSegments = watchedSegments.filter(
    (row) => row?.enabled && (isMultiBranch || row?.id !== BRANCH_CODE_ID)
  );
  // Total is the ACTUAL voucher number's character count - the rendered
  // preview string itself, hyphens included - not just a sum of segment
  // lengths, so it matches what the real voucher number will look like.
  const maxSequenceLength = getMaxSequenceLength(includedSegments);
  const isPreviewSuppressed = includedSegments.some(
    (row) => getEffectiveLength(row) > PREVIEW_MAX_SEGMENT_LENGTH
  );
  const derivedPreview = isPreviewSuppressed
    ? ''
    : includedSegments.map(getPreviewSegmentText).join('-');
  // View mode shows the backend's own saved preview verbatim; edit mode
  // shows the live, re-derived one so it reacts to in-progress changes.
  const voucherPreview =
    effectiveViewMode && savedPreview ? savedPreview : derivedPreview;
  // Only trust the API's own total length while viewing an already-saved
  // format. Once there's no saved record (first-time setup) - or the user
  // is editing - the total must be recalculated live from the segments the
  // user is actively building, not a stale/absent API value.
  const totalLength =
    effectiveViewMode && savedLength != null
      ? savedLength
      : isPreviewSuppressed
        ? getVoucherNumberLength(includedSegments)
        : voucherPreview.length;
  const isTotalLengthInvalid = totalLength > TOTAL_LENGTH_MAX;

  // The sequence's max depends on OTHER rows, so RHF would not re-run its
  // validate on its own when one of them changes - re-check it whenever the
  // cap moves while editing.
  useEffect(() => {
    if (effectiveViewMode) return;
    const sequenceIndex = getValues('segments')?.findIndex(
      (row) => row?.id === SEQUENCE_NUMBER_ID
    );
    if (sequenceIndex >= 0) trigger(`segments.${sequenceIndex}.length`);
  }, [maxSequenceLength, effectiveViewMode, getValues, trigger]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    setViewMode(true);
    setIsSettingUp(false);
  };

  const { mutate: saveVoucherNumberFormat, isLoading: isSaving } = usePatch(
    API.PatchVoucherNumberFormat,
    onSuccess
  );

  const handleEditClick = () => setViewMode(false);

  const handleCancel = () => {
    reset({
      segments: savedSegments?.length ? savedSegments : DEFAULT_SEGMENTS
    });
    setViewMode(true);
    setIsSettingUp(false);
  };

  const handleReorder = (reorderedRows) => {
    const liveValues = getValues('segments');
    const liveById = new Map(
      fields.map((field, index) => [field.id, liveValues[index]])
    );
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

  // Financial Year's API `format` is just the picked option's own code
  // string (e.g. "YY") - not a JSON envelope, not the option's name.
  const buildApiFormat = (row) => {
    if (row.id !== FINANCIAL_YEAR_ID) return getPreviewSegmentText(row);
    return row.format || '';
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

    if (submitPreview.length > TOTAL_LENGTH_MAX) {
      notifyError(
        `Total length of the voucher number cannot be more than ${TOTAL_LENGTH_MAX} (currently ${submitPreview.length}).`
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
        ...(row.id === SEQUENCE_NUMBER_ID ? { useRange: !!row.useRange } : {}),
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
      style: { width: '8rem' },
      render: (_, item) => {
        // Financial Year has no free-text label to edit - it's a dropdown

        if (item.id === FINANCIAL_YEAR_ID) {
          const index = fields.findIndex((field) => field.id === item.id);

          if (effectiveViewMode) {
            const selected = formatOptions.find(
              (opt) => opt.code === item.format
            );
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
                    setValue(
                      `segments.${index}.length`,
                      option?.code?.length ?? 0,
                      {
                        shouldValidate: true
                      }
                    )
                  }
                  noBottomMargin
                />
                {isFinancialYearIncluded && !watchedSegments[index]?.format && (
                  <div className="text-danger small mt-1">
                    Date format is required
                  </div>
                )}
              </div>
            </div>
          );
        }

        if (item.id === SEQUENCE_NUMBER_ID) {
          const index = fields.findIndex((field) => field.id === item.id);

          return (
            <div className="d-flex align-items-center gap-4">
              <span className="text-nowrap">{item.label}</span>
              <CommonInputFields
                type="checkbox"
                name={`segments.${index}.useRange`}
                text="Use Customized Range"
                control={control}
                errors={{}}
                disabled={effectiveViewMode}
                noBottomMargin
              />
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
      style: { width: '7rem' },
      render: (_, item) => {
        const index = fields.findIndex((field) => field.id === item.id);
        const isLocked = LOCKED_LENGTHS[item.id] !== undefined;
        const isFinancialYear = item.id === FINANCIAL_YEAR_ID;
        const isEditableLength =
          !isLocked && !isFinancialYear && !effectiveViewMode;
        const { min, max } = getLengthBounds(item.id, maxSequenceLength);

        // Every row's length shares ONE array-index-keyed RHF path
        // (`segments.<index>.length`), and rows swap which index they sit at
        // on every reorder. A Controller that omits `rules` (or isn't
        // rendered as a Controller at all, as the locked rows used to be)
        // does NOT clear a previous mount's `validate` fn at that same
        // path - RHF's re-registration merges options rather than fully
        // replacing them - so whichever row last had real min/max rules at
        // this index leaves them behind for whatever row lands there next.
        // Always registering here, with an explicit `validate` (a real
        // no-op for locked/Financial Year rows, never just omitted),
        // guarantees every mount fully overwrites the previous one.
        return (
          <Controller
            name={`segments.${index}.length`}
            control={control}
            rules={{
              validate: (value) => {
                // The format dropdown has no `rules` support, so its
                // "required when ticked" check lives on this always-registered
                // sibling field - it still blocks submit like any other rule.
                if (isFinancialYear) {
                  const row = getValues(`segments.${index}`);
                  return row?.enabled && !row?.format
                    ? 'Date format is required'
                    : true;
                }
                if (!isEditableLength) return true;
                if (value === '' || value === null || value === undefined) {
                  return 'Length is required';
                }
                const numeric = Number(value);
                if (Number.isNaN(numeric)) return 'Length must be a number';
                if (max != null && max < min) {
                  return `No room for a ${min}-digit sequence - shorten the other segments`;
                }
                if (numeric < min || (max != null && numeric > max)) {
                  return max != null
                    ? `Value must be ${min}-${max}`
                    : `Value must be at least ${min}`;
                }
                return true;
              }
            }}
            render={({ field, fieldState }) => {
              if (isLocked) {
                return (
                  <input
                    type="number"
                    className="form-control form-control-sm text-center fs-5"
                    value={LOCKED_LENGTHS[item.id]}
                    disabled
                    readOnly
                  />
                );
              }

              if (isFinancialYear) {
                return (
                  <input
                    type="number"
                    className="form-control form-control-sm text-center fs-5"
                    // Blank until a format is picked, then the picked format's
                    // own length - never the stored default (2).
                    value={watchedSegments[index]?.format?.length || ''}
                    placeholder="-"
                    disabled
                    readOnly
                  />
                );
              }

              if (effectiveViewMode)
                return <span className="fs-5">{item.length}</span>;

              return (
                <div>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={`form-control form-control-sm text-center fs-5${
                      fieldState.error ? ' is-invalid' : ''
                    }`}
                    value={field.value ?? ''}
                    onChange={(e) => {
                      e.target.value = e.target.value.replace(/[^\d]/g, '');
                      field.onChange(e.target.value);
                    }}
                    onBlur={field.onBlur}
                  />
                  {item.id === SEQUENCE_NUMBER_ID && (
                    <div className="text-muted small mt-1">
                      Max = {Math.max(maxSequenceLength, 0)}
                    </div>
                  )}
                  {fieldState.error && (
                    <div className="text-danger small mt-1">
                      {fieldState.error.message}
                    </div>
                  )}
                </div>
              );
            }}
          />
        );
      }
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        activeMenu="Voucher Number Format"
        motherMenu="System Config"
      />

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
          {isLoading && (
            <table className="table mb-0">
              <TableLoaderSkeleton rowCount={4} />
            </table>
          )}
          {showNotConfigured && (
            <div className="odoo-nocontent">
              <span className="odoo-nocontent-cta">
                {convertToTitleCase(error?.message) ||
                  'Voucher number format is not configured yet.'}
              </span>
              <p className="odoo-nocontent-hint">
                Set up how voucher numbers are generated before creating
                vouchers.
              </p>
              <Button
                variant="primary"
                className="mt-2"
                onClick={() => setIsSettingUp(true)}>
                Configure Voucher Number Format
              </Button>
            </div>
          )}
          {!isLoading && !showNotConfigured && (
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

              <div className="d-flex flex-column gap-2 pt-5 mt-4">
                <div className="d-flex align-items-center gap-2">
                  <span className="fw-semibold fs-5">Voucher Preview : </span>
                  <span
                    className="font-monospace fw-bold"
                    style={{
                      fontSize: '1.8rem',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '0.375rem',
                      background: 'var(--rgba-primary-1)',
                      color: 'var(--primary)'
                    }}>
                    {voucherPreview || '-'}
                  </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                  <span className="fw-semibold fs-5">Total Length : </span>
                  <span
                    className={`fs-5 fw-bold${isTotalLengthInvalid ? ' text-danger' : ''}`}>
                    {totalLength}
                  </span>
                  <span>(with separators)</span>
                  {isTotalLengthInvalid && (
                    <div className="text-danger small">
                      Total length cannot be more than {TOTAL_LENGTH_MAX}.
                    </div>
                  )}
                </div>
              </div>

              {!effectiveViewMode && (
                <div className="d-flex align-items-center justify-content-end gap-3 pt-3 mt-3 border-top">
                  {(savedSegments?.length > 0 || isSettingUp) && (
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
                    disabled={
                      isSaving || isTotalLengthInvalid || isDateFormatMissing
                    }>
                    {savedSegments?.length > 0 ? 'Update' : 'Save'}
                  </Button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </Fragment>
  );
};

export default VoucherNumberFormat;
