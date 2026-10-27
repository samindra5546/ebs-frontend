// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm, useWatch } from 'react-hook-form';
import { MdUploadFile } from 'react-icons/md';
import { useNavigate, useParams } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useLazyGet from '@reconciliation/hooks/use-lazy-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { noteStyle } from '@reconciliation/Utils/cancelBlocked';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';

// --- other modules ---
import MultiVoucherAttachment from '@accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';

// --- local ---
// 2026-10-27 (user): the typed-in reading settings are not rendered - see
// FormatSettingsFields.jsx. To bring them back, restore this import and the
// render marked below.
// import { suggestDateFormats } from './dateFormats';
// import FormatSettingsFields, { FieldHint } from './FormatSettingsFields';
import { FieldHint } from './FormatSettingsFields';
import {
  // dateColumnSamples,
  isPreviewPassed,
  toAdoptedSettings,
  toDateFormatState
} from './formatPreview';
import FormatPreviewResult from './FormatPreviewResult';
import FormatSettingsSummary from './FormatSettingsSummary';
import {
  COLUMN_ROLES,
  FORMAT_DEFAULT_VALUES,
  FORMAT_FILE_TYPE_LABEL,
  FORMAT_FILE_TYPES,
  formatSchema,
  previewSignature,
  READING_DEFAULT_VALUES,
  REQUIRED_COLUMN_FIELDS,
  settingsSignature,
  toFormatPayload,
  toFormValues,
  toPreviewParams
} from './formatSettings';

const LIST_PATH = '/bank-statement-format';
const FORM_ID = 'bank-statement-format-form';

/** Keeps the dropzone a modest band rather than a tall panel. */
const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

/** What an edit shows of the saved format before a file is previewed. */
const SAVED_SECTION_KEYS = ['layout', 'csv', 'columns', 'parsing'];

const COLUMN_FIELDS = new Set(COLUMN_ROLES.map((role) => role.field));

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

const sameHeader = (a, b) =>
  String(a ?? '')
    .trim()
    .toLowerCase() ===
  String(b ?? '')
    .trim()
    .toLowerCase();

/** One string per picked file, so a different file is noticed. */
const fileKeyOf = (values) => {
  const file = values?.file?.[0]?.file;
  return file ? `${file.name}|${file.size}|${file.lastModified}` : null;
};

/** Before the first preview: what pressing it will show. */
const PreviewEmptyState = () => (
  <div
    className="rounded p-4 text-center text-muted"
    style={{ border: '1px dashed var(--border-color)' }}
    data-testid="bank-statement-format-preview-empty">
    <MdUploadFile size={32} className="mb-2" aria-hidden="true" />
    <div className="fw-semibold">
      Select the bank, attach a sample statement and press Preview
    </div>
    <div className="fs-12">
      The header row, the columns and the date format are read from the file.
      You will see the file beside what was found - fix anything there.
    </div>
  </div>
);

/**
 * New / Edit Bank Statement Format - routes `bank-statement-format/create`
 * and `bank-statement-format/:id/edit` (the "New" button and the list's Edit
 * action).
 *
 * Redesigned 2026-10-27 (user): nothing is typed in. The user picks the bank,
 * attaches a sample statement and presses Preview (`BankStatementFormat/
 * Preview` - only those two are required, the bank by this page); what it
 * detects - header row,
 * columns, CSV settings, the date format - is taken into the form
 * (toAdoptedSettings) and previewed again with it in the same step, and the
 * file grid beside the status changes it. The
 * only choice left is the date format, and only when the dates read more
 * than one way. The Save payload is unchanged - same DTO, same keys.
 *
 * Save (`BankStatementFormat/Save`, create AND update) needs the bank, and:
 *  - create: a passing preview the form still matches (the date format may
 *    still be picked - it can only be one the preview offered), an answered
 *    date choice, the rows and the required columns;
 *  - edit: straight away while the reading settings are as saved (Active
 *    changed, say); otherwise the same as create.
 *
 * Add (0002) opens the create page, Update (0003) the edit page.
 */
const BankStatementFormatForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { hasAddPermission, hasUpdatePermission } = useAccessPermission();
  const canSave = isEdit ? hasUpdatePermission : hasAddPermission;

  const {
    TITLE_TEXT,
    BANK_STATEMENT_FORMAT_TITLE_TEXT,
    BANK_STATEMENT_FORMAT_CREATE,
    BANK_STATEMENT_FORMAT_UPDATE,
    CREATE,
    UPDATE
  } = BREADCRUMB_TEXT.bankStatementFormat;

  const {
    data: formatResponse,
    isLoading: loadingFormat,
    error: formatError,
    refetch: refetchFormat
  } = useLazyGet(
    `${API.BANK_STATEMENT_FORMAT_GET}/${id}`,
    isEdit && canSave ? id : null
  );
  const savedFormat = isEdit ? (formatResponse?.data ?? null) : null;

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(formatSchema),
    defaultValues: FORMAT_DEFAULT_VALUES
  });

  /**
   * The saved format goes into the form ONCE per id - a later refetch of the
   * same record must not wipe what the user has changed since.
   */
  const hydratedIdRef = useRef(null);
  useEffect(() => {
    if (!savedFormat || hydratedIdRef.current === id) return;
    hydratedIdRef.current = id;
    reset(toFormValues(savedFormat));
  }, [savedFormat, id, reset]);

  const currentValues = useWatch({ control });

  const { bankAccountOptions, bankAccountsLoading } =
    useBankAccountOptions(canSave);

  /**
   * One option per bank, from the reconciliation bank accounts. The code is
   * the account's `bankShortName` - exactly what a statement upload sends as
   * `bankCode` - so a format saved from here is the one an upload of that
   * bank's statement looks for. A saved format whose bank no current account
   * carries is kept as an option, so editing it still shows the bank.
   */
  const bankOptions = useMemo(() => {
    const byCode = new Map();
    bankAccountOptions.forEach((account) => {
      const code = account?.bankShortName?.trim();
      if (!code || byCode.has(code)) return;
      const bankName = account?.bankName?.trim() || code;
      byCode.set(code, { code, bankName, name: `${bankName} (${code})` });
    });

    const savedCode = savedFormat?.bankCode;
    if (savedCode && !byCode.has(savedCode)) {
      const bankName = savedFormat?.bankName || savedCode;
      byCode.set(savedCode, {
        code: savedCode,
        bankName,
        name: `${bankName} (${savedCode})`
      });
    }

    return [...byCode.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [bankAccountOptions, savedFormat]);

  /**
   * The last preview: `{ ok, message, failures, warnings, data }` plus
   * `values` - exactly what the request sent - and their `signature`, to tell
   * whether the form has changed since.
   */
  const [previewResult, setPreviewResult] = useState(null);
  const previewResultRef = useRef(null);
  /** From the click until the answer is shown - may span two requests. */
  const [previewing, setPreviewing] = useState(false);

  /**
   * Columns the user unmapped in the grid. A preview offers a header for
   * every unmapped column, so without this an unmapped column would come
   * straight back on the next one. Cleared with the reading settings.
   */
  const dismissedRef = useRef(new Set());

  /** Why the last Save was refused, shown above the buttons. */
  const [saveFailure, setSaveFailure] = useState(null);

  /** Back to "not detected yet" - the next preview reads the file afresh. */
  const resetReading = (keep = {}) => {
    Object.entries({ ...READING_DEFAULT_VALUES, ...keep }).forEach(
      ([name, value]) => setValue(name, value, { shouldDirty: true })
    );
    dismissedRef.current = new Set();
  };

  /**
   * A different sample file drops the preview of the old one. On create it
   * also forgets what was detected from it - a new file is usually a
   * different layout, so it is read afresh; on edit the saved format is what
   * is being tested, so it stays.
   */
  const fileKey = fileKeyOf(currentValues);
  const lastFileKeyRef = useRef(fileKey);
  useEffect(() => {
    if (lastFileKeyRef.current === fileKey) return;
    lastFileKeyRef.current = fileKey;
    setPreviewResult(null);
    if (!isEdit) resetReading();
    // resetReading only calls setValue - stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileKey, isEdit]);

  // Preview's answers are read here, so the page decides what follows one
  // (a second request, see handlePreview) - hence no callbacks. The empty
  // error handler also keeps usePost from toasting a refusal: its failures
  // are shown in the panel.
  const { mutateAsync: requestPreview } = usePost(
    API.BANK_STATEMENT_FORMAT_PREVIEW,
    () => {},
    () => {},
    true, // multipart - the sample file travels in the body
    undefined,
    true // withQueryParams - the format settings travel in the query string
  );

  /**
   * One Preview request with these (raw form) values, as the panel's
   * `{ ok, message, failures, warnings, data }`. A refusal still carries the
   * read (`data.columns`, `topRows`) - kept, it is what shows the user what
   * went wrong.
   */
  const fetchPreview = async (file, values) => {
    const body = new FormData();
    body.append('file', file);
    try {
      const response = await requestPreview({
        body,
        params: toPreviewParams(values)
      });
      const data = response?.data?.data;
      const details = toFailureDetails({
        message: response?.data?.message,
        data
      });
      return { ...details, ok: isPreviewPassed(data, details.failures), data };
    } catch (error) {
      const body = error?.response?.data;
      return { ...toFailureDetails(body), ok: false, data: body?.data ?? null };
    }
  };

  /** Puts what an answer detected into the form; returns the values after. */
  const adoptDetected = (data, sent) => {
    const adopted = toAdoptedSettings(data, sent, dismissedRef.current);
    Object.entries(adopted).forEach(([name, value]) =>
      setValue(name, value, { shouldDirty: true })
    );
    return { ...sent, ...adopted };
  };

  const onSaveSuccess = (message) => {
    notifySuccess(message || 'Bank statement format saved');
    navigate(LIST_PATH);
  };

  const onSaveError = (error) => {
    setSaveFailure(toFailureDetails(error?.response?.data));
  };

  const { mutate: saveFormat, isLoading: saving } = usePost(
    API.BANK_STATEMENT_FORMAT_SAVE,
    onSaveSuccess,
    onSaveError
  );

  useLoadingSwal(
    previewing || saving,
    previewing ? 'Previewing Statement' : 'Saving Bank Statement Format'
  );

  // Bring the preview's verdict up when the preview starts out of view (a
  // narrow screen, or a page scrolled down to the buttons at the bottom).
  // When it is already in view it is left alone - scrolling would only move
  // the page under the user.
  // Focus moves to the verdict either way - where a keyboard or
  // screen-reader user should land.
  //
  // Waits until the loading dialog is fully gone. The result lands while it
  // is still open, and sweetalert2's close (11.26) first calls
  // window.scrollTo(x, y) - which cancels a smooth scroll already running -
  // then removes `.swal2-container`, then restores focus 100ms later. So:
  // poll for the container to go, then let that 100ms pass.
  useEffect(() => {
    if (!previewResult || previewing) return undefined;
    let timer;
    const reveal = () => {
      const node = previewResultRef.current;
      if (!node) return;
      const { top } = node.getBoundingClientRect();
      if (top < 0 || top >= window.innerHeight * 0.75)
        node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      node
        .querySelector('[data-preview-verdict]')
        ?.focus({ preventScroll: true });
    };
    const whenDialogGone = () => {
      timer = document.querySelector('.swal2-container')
        ? setTimeout(whenDialogGone, 50)
        : setTimeout(reveal, 150);
    };
    whenDialogGone();
    return () => clearTimeout(timer);
  }, [previewResult, previewing]);

  const isPreviewCurrent =
    Boolean(previewResult?.signature) &&
    previewResult.signature === previewSignature(currentValues);
  const isPassedPreviewCurrent = Boolean(previewResult?.ok) && isPreviewCurrent;

  const dateState = previewResult
    ? toDateFormatState(
        previewResult.data?.dateFormat,
        currentValues?.dateFormats
      )
    : null;

  // Fed DateFormatGuide in FormatSettingsFields - not rendered since
  // 2026-10-27 (Preview's `dateFormat` replaced the client-side guess).
  // const dateSamples = useMemo(
  //   () =>
  //     dateColumnSamples(
  //       previewResult?.data,
  //       previewResult?.values?.dataStartRowNumber
  //     ),
  //   [previewResult]
  // );
  // const dateMatches = useMemo(
  //   () => suggestDateFormats(dateSamples),
  //   [dateSamples]
  // );

  const savedSettings = useMemo(
    () => (savedFormat ? settingsSignature(toFormValues(savedFormat)) : null),
    [savedFormat]
  );
  const isUnchangedEdit =
    isEdit &&
    Boolean(savedSettings) &&
    savedSettings === settingsSignature(currentValues);

  const hasBank = hasValue(currentValues?.bankCode);
  const hasRows =
    hasValue(currentValues?.headerRowNumber) &&
    hasValue(currentValues?.dataStartRowNumber);
  const hasRequiredColumns = REQUIRED_COLUMN_FIELDS.every((field) =>
    hasValue(currentValues?.[field])
  );
  const isPreviewReady =
    isPassedPreviewCurrent &&
    !dateState?.needsPick &&
    hasRows &&
    hasRequiredColumns;

  const canSaveNow =
    canSave && !saving && hasBank && (isUnchangedEdit || isPreviewReady);

  /** Why Save is off, in one line beside it. */
  const saveHint = (() => {
    if (canSaveNow) return null;
    if (!hasBank) return 'Select the bank to preview and save.';
    if (!previewResult)
      return isEdit
        ? 'Preview a sample statement to save the changes.'
        : 'Attach a sample statement and press Preview.';
    if (!isPreviewCurrent)
      return 'You changed the format - preview again to save.';
    if (!previewResult.ok)
      return 'Fix what the preview found, then preview again.';
    if (dateState?.needsPick) return 'Pick how the dates are written to save.';
    if (!hasRows) return 'Pick the header row in the file to save.';
    if (!hasRequiredColumns)
      return 'Map the required columns in the file to save.';
    return null;
  })();

  const saveLabel = isEdit ? 'Update' : 'Save';

  /**
   * Preview reads the file with what is SENT and only suggests the rest -
   * the first one of a new file sends no columns, so it answers "No date
   * column has been chosen yet" while offering every header. Showing that
   * beside the columns it detected (all green) told the user two things at
   * once, and only a second Preview reconciled them (user, 2026-10-27).
   * So when an answer detects something that changes how the file is read,
   * it is taken into the form and the file is previewed again with it, in
   * the same step - what is shown is always the read of what was sent, which
   * is what Save will send. One follow-up at most; anything a second answer
   * still changes leaves the preview marked as changed, never a loop.
   */
  const handlePreview = handleSubmit(async () => {
    const values = { ...getValues() };
    const file = values?.file?.[0]?.file;
    if (!file) return;

    setSaveFailure(null);
    setPreviewResult(null);
    // The loading dialog hands focus back to whatever had it when it opened -
    // the Preview button, under the preview - and focusing that scrolls the
    // page to it, away from the verdict. Nothing focused, nothing to jump to.
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();

    setPreviewing(true);
    try {
      let sent = values;
      let outcome = await fetchPreview(file, sent);
      const detected = adoptDetected(outcome.data, sent);
      if (settingsSignature(detected) !== settingsSignature(sent)) {
        sent = detected;
        outcome = await fetchPreview(file, sent);
        adoptDetected(outcome.data, sent);
      }
      setPreviewResult({
        ...outcome,
        values: sent,
        signature: previewSignature(sent)
      });
    } finally {
      setPreviewing(false);
    }
  });

  /**
   * The form's values - identical to the last preview but for a date format
   * it offered (or Save would be off), or, for an edit that left the reading
   * settings alone, the saved format's. Built key by key into the DTO.
   */
  const handleSave = () => {
    if (!canSaveNow) return;
    setSaveFailure(null);
    saveFormat(
      toFormatPayload(getValues(), isEdit ? (savedFormat?.id ?? id) : null)
    );
  };

  /** A column from the grid or a suggestion; '' unmaps it. */
  const applyFromPreview = (field, value) => {
    if (COLUMN_FIELDS.has(field)) {
      if (hasValue(value)) dismissedRef.current.delete(field);
      else dismissedRef.current.add(field);
    }
    setValue(field, value, { shouldDirty: true });
  };

  /**
   * A row made the header row in the grid: data from the very next row - the
   * usual layout ("First transaction row" in the same menu for a gap). Columns
   * mapped to headers the new row does not have are cleared, so the next
   * preview detects them from it rather than reporting them missing.
   */
  const setHeaderRow = (rowNumber, cells) => {
    const options = { shouldDirty: true };
    setValue('headerRowNumber', rowNumber, options);
    setValue('dataStartRowNumber', rowNumber + 1, options);
    COLUMN_ROLES.forEach(({ field }) => {
      const header = getValues(field);
      if (
        hasValue(header) &&
        !(cells ?? []).some((cell) => sameHeader(cell, header))
      )
        setValue(field, '', options);
    });
  };

  const setDataStart = (rowNumber) =>
    setValue('dataStartRowNumber', rowNumber, { shouldDirty: true });

  /** Another sheet is another table - read it afresh. */
  const selectSheet = (index) => {
    if ((Number(getValues('sheetIndex')) || 0) === index) return;
    resetReading({ sheetIndex: index });
  };

  /** One of Preview's own suggestions - needs no second preview. */
  const pickDateFormat = (format) =>
    setValue('dateFormats', format, { shouldDirty: true });

  const setNewestFirst = (checked) =>
    setValue('isNewestFirst', checked, { shouldDirty: true });

  // Opened the old date hint's "Edit Date Formats" - both gone 2026-10-27.
  // const editOption = (name) => { ... focus `field-<name>`, opening "More
  //   options" first when it lives there ... };

  const pageTitle = (
    <AccPageTitle
      motherMenu={TITLE_TEXT}
      activeMenu={BANK_STATEMENT_FORMAT_TITLE_TEXT}
      subMenus={[isEdit ? UPDATE : CREATE]}
      isBack={true}
    />
  );

  if (!canSave) {
    return (
      <>
        {pageTitle}
        <UnauthorizedError />
      </>
    );
  }

  if (isEdit && !savedFormat) {
    return (
      <>
        {pageTitle}
        <div className="card">
          <div className="card-body">
            {loadingFormat ? (
              <Loading />
            ) : (
              <div
                className="text-danger"
                data-testid="bank-statement-format-load-failed">
                {formatError?.message ||
                  'The bank statement format could not be loaded.'}{' '}
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="p-0 align-baseline"
                  onClick={() => refetchFormat()}>
                  Try again
                </Button>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  const renderBody = () => {
    if (previewResult)
      return (
        <FormatPreviewResult
          ref={previewResultRef}
          result={previewResult}
          isStale={!isPreviewCurrent}
          values={currentValues}
          onApply={applyFromPreview}
          onSetHeaderRow={setHeaderRow}
          onSetDataStart={setDataStart}
          onSelectSheet={selectSheet}
          onPickDateFormat={pickDateFormat}
          onSetNewestFirst={setNewestFirst}
        />
      );
    // An edit shows what is saved until a file is previewed against it.
    if (isEdit)
      return (
        <div data-testid="bank-statement-format-saved-settings">
          <div className="text-muted fs-12 mb-2">
            The saved settings. Attach a sample statement and press Preview to
            check them against a file - or to change them from it.
          </div>
          <FormatSettingsSummary
            format={currentValues}
            sectionKeys={SAVED_SECTION_KEYS}
          />
        </div>
      );
    return <PreviewEmptyState />;
  };

  return (
    <>
      {pageTitle}

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header border-bottom">
              <h4 className="card-title mb-0">
                {isEdit
                  ? BANK_STATEMENT_FORMAT_UPDATE
                  : BANK_STATEMENT_FORMAT_CREATE}
              </h4>
            </div>

            <div className="card-body">
              {/* The bank and the sample file - all there is to fill in. */}
              <form id={FORM_ID} onSubmit={handlePreview} noValidate>
                <div className="row g-3 align-items-start">
                  <div className="col-12 col-md-5 col-xl-4">
                    <CommonInputFields
                      name="bankCode"
                      label="Bank"
                      type="searchableDropdown"
                      options={bankOptions}
                      labelKey="name"
                      valueKey="code"
                      isLoading={bankAccountsLoading}
                      isClearable={true}
                      optionMaxWidth="400px"
                      onChangeHandler={(option) =>
                        setValue('bankName', option?.bankName ?? '', {
                          shouldDirty: true
                        })
                      }
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                    <FieldHint name="bankCode">
                      Banks with a reconciliation bank account
                    </FieldHint>
                    <div className="mt-2">
                      <CommonInputFields
                        name="isActive"
                        type="status"
                        errors={errors}
                        control={control}
                      />
                    </div>
                  </div>

                  <div className="col-12 col-md-7 col-xl-8">
                    <Label label="Sample Statement" required={true} />
                    <MultiVoucherAttachment
                      control={control}
                      name="file"
                      fileType={FORMAT_FILE_TYPES}
                      // One sample per preview: no multi-select, and a cap,
                      // since separate drops would otherwise accumulate.
                      isMultipleFileUploadAllowed={false}
                      maxFiles={1}
                      fileTypeLabel={FORMAT_FILE_TYPE_LABEL}
                      customStyle={DROPZONE_STYLE}
                    />
                    {errors?.file?.message && (
                      <small className="text-danger">
                        {errors.file.message}
                      </small>
                    )}
                  </div>
                </div>

                {/*
                  Not rendered since 2026-10-27 (user) - Preview detects these
                  and the file grid changes them; restore with the import above.
                  <FormatSettingsFields
                    control={control}
                    errors={errors}
                    submitCount={submitCount}
                    values={currentValues}
                    savedDelimiter={savedFormat?.csvDelimiter}
                    dateSamples={dateSamples}
                    dateMatches={dateMatches}
                    onPickDate={(format) => applyFromPreview('dateFormats', format)}
                  />
                */}
              </form>

              <div className="mt-4">{renderBody()}</div>

              {/* Why the last Save was refused - beside the button pressed. */}
              {saveFailure && (
                <div
                  className="rounded py-2 px-3 mt-3"
                  style={noteStyle('danger')}
                  data-testid="bank-statement-format-save-failed">
                  <div className="fw-bold">
                    {saveFailure.message ||
                      'The bank statement format could not be saved.'}
                  </div>
                  {saveFailure.failures.length > 0 && (
                    <ul className="mb-0 ps-3">
                      {saveFailure.failures.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Actions at the bottom (user, 2026-10-27), after the bank,
                  the file and the preview - in the order they are used. */}
              <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-4 pt-3 border-top">
                {saveHint && (
                  <span
                    className="text-muted fs-12"
                    data-testid="bank-statement-format-save-hint">
                    {saveHint}
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline-secondary"
                  disabled={previewing || saving}
                  onClick={() => navigate(LIST_PATH)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form={FORM_ID}
                  variant="secondary"
                  disabled={previewing || saving}
                  data-testid="bank-statement-format-preview-button">
                  {previewing ? 'Previewing...' : 'Preview'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={!canSaveNow}
                  onClick={handleSave}
                  data-testid="bank-statement-format-save-button">
                  {saving ? 'Saving...' : saveLabel}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankStatementFormatForm;
