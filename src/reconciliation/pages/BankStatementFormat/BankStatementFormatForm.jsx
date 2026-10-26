// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Accordion, Button } from 'react-bootstrap';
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
import DateFormatGuide from './DateFormatGuide';
import { suggestDateFormats } from './dateFormats';
import { dateColumnSamples, isPreviewPassed } from './formatPreview';
import FormatPreviewResult from './FormatPreviewResult';
import {
  COLUMN_ROLES,
  CSV_DELIMITER_OPTIONS,
  FORMAT_DEFAULT_VALUES,
  FORMAT_FILE_TYPE_LABEL,
  FORMAT_FILE_TYPES,
  formatSchema,
  previewSignature,
  settingsSignature,
  toFormatPayload,
  toFormValues,
  toPreviewParams,
  wholeNumberInput
} from './formatSettings';

const LIST_PATH = '/bank-statement-format';
const MORE_OPTIONS_KEY = 'more-options';
const FORM_ID = 'bank-statement-format-form';

/** Keeps the dropzone a modest band rather than a tall panel. */
const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

/** Two fields across from sm up - the form column is the narrower one. */
const FIELD_COL = 'col-12 col-sm-6';

/**
 * `digits` marks a whole-number field: a text input cleaned to at most that
 * many digits as it is typed (wholeNumberInput) - never `type: 'number'`,
 * which takes a "-" and so a negative row.
 */
const ROW_FIELDS = [
  {
    name: 'headerRowNumber',
    label: 'Header Row',
    digits: 4,
    required: true,
    hint: 'The row with the column headers'
  },
  {
    name: 'dataStartRowNumber',
    label: 'Data Starts at Row',
    digits: 4,
    required: true,
    hint: 'The first transaction row'
  }
];

const toColumnField = (role) => ({
  name: role.field,
  label: `${role.label} Column`,
  required: role.required
});
/**
 * The columns in view: the four required ones plus Balance and Reference
 * (user, 2026-10-26). The rest wait in "More options".
 */
const COLUMNS_IN_VIEW = new Set(['balanceColumn', 'referenceColumn']);
const isColumnInView = (role) =>
  role.required || COLUMNS_IN_VIEW.has(role.field);

const COLUMN_FIELDS_IN_VIEW =
  COLUMN_ROLES.filter(isColumnInView).map(toColumnField);
const MORE_COLUMN_FIELDS = COLUMN_ROLES.filter(
  (role) => !isColumnInView(role)
).map(toColumnField);

/** In view, not in "More options" (user, 2026-10-26) - a wrong one skips every row. */
const DATE_FORMATS_FIELD = {
  name: 'dateFormats',
  label: 'Date Formats',
  placeholder: 'e.g. dd-MMM-yyyy'
};

const REFERENCE_PATTERN_FIELD = {
  name: 'referencePattern',
  label: 'Reference Pattern',
  placeholder: 'Optional regular expression',
  hint: 'Up to 300 characters'
};

const SHEET_INDEX_FIELD = {
  name: 'sheetIndex',
  label: 'Sheet Index',
  digits: 2,
  required: true,
  hint: '0 is the first sheet'
};

const CSV_COUNT_FIELDS = [
  { name: 'csvHeadColumnCount', label: 'Head Column Count', digits: 3 },
  { name: 'csvTailColumnCount', label: 'Tail Column Count', digits: 3 }
];

/** Every field inside "More options" - it opens when one has an error. */
const MORE_OPTION_NAMES = [
  ...MORE_COLUMN_FIELDS.map((field) => field.name),
  REFERENCE_PATTERN_FIELD.name,
  SHEET_INDEX_FIELD.name,
  'csvDelimiter',
  ...CSV_COUNT_FIELDS.map((field) => field.name)
];

const hasText = (value) =>
  value !== null && value !== undefined && String(value).trim() !== '';

/**
 * What is set inside "More options", one line - so a closed section still
 * says what it holds (a balance column, say) without being opened.
 */
const moreOptionsSummary = (values) => {
  const parts = MORE_COLUMN_FIELDS.filter((f) => hasText(values?.[f.name])).map(
    (f) => `${f.label.replace(/ Column$/, '')}: ${values[f.name]}`
  );
  if (hasText(values?.referencePattern))
    parts.push(`Reference pattern: ${values.referencePattern}`);
  if (hasText(values?.sheetIndex) && Number(values.sheetIndex) !== 0)
    parts.push(`Sheet ${values.sheetIndex}`);
  const delimiter = CSV_DELIMITER_OPTIONS.find(
    (option) => option.id === values?.csvDelimiter
  );
  if (hasText(values?.csvDelimiter))
    parts.push(`Delimiter: ${delimiter?.name ?? values.csvDelimiter}`);
  return parts.join(' · ');
};

/**
 * A field's explanation, muted. Not CommonInputFields' `helpingText`: in the
 * floating-label layout that renders `text-danger`, so a hint reads as an
 * error.
 */
const FieldHint = ({ name, children }) => (
  <small
    className="text-muted d-block fs-12"
    data-testid={`field-${name}-hint`}>
    {children}
  </small>
);

const SectionTitle = ({ title, note }) => (
  <div className="mt-4 mb-2">
    <h5 className="fw-bold mb-0">{title}</h5>
    {note && <div className="text-muted fs-12">{note}</div>}
  </div>
);

/** Before the first preview: what pressing it will show. */
const PreviewEmptyState = () => (
  <div
    className="rounded p-4 text-center text-muted"
    style={{ border: '1px dashed var(--border-color)' }}
    data-testid="bank-statement-format-preview-empty">
    <MdUploadFile size={32} className="mb-2" aria-hidden="true" />
    <div className="fw-semibold">
      Attach a sample statement and press Preview
    </div>
    <div className="fs-12">
      You will see whether the file reads, which columns were found, and the
      file itself - pick headers from it instead of typing them.
    </div>
  </div>
);

/**
 * New / Edit Bank Statement Format - routes `bank-statement-format/create`
 * and `bank-statement-format/:id/edit` (the "New" button and the list's Edit
 * action).
 *
 * Two columns: the format on the left - only what is required in view,
 * everything else in a closed "More options" - and the sample file with its
 * preview on the right, so the verdict sits beside the fields it is about.
 * The preview (`BankStatementFormat/Preview`) also feeds fixes back: a
 * suggested header, a header picked from the file grid, a row number made
 * the header row.
 *
 * Save (`BankStatementFormat/Save`, create AND update):
 *  - create: only once a preview has passed, and while the form still
 *    matches it;
 *  - edit: straight away while the reading settings are as saved (Active
 *    changed, say); change how the file is read and it needs a passing
 *    preview first, like create.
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
    formState: { errors, submitCount, isSubmitted }
  } = useForm({
    resolver: yupResolver(formatSchema),
    defaultValues: FORMAT_DEFAULT_VALUES
  });

  /**
   * The saved format goes into the form ONCE per id - a later refetch of the
   * same record must not wipe what the user has typed since.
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

  /** A saved delimiter outside the usual four still shows as itself. */
  const delimiterOptions = useMemo(() => {
    const saved = savedFormat?.csvDelimiter;
    if (!saved || CSV_DELIMITER_OPTIONS.some((option) => option.id === saved))
      return CSV_DELIMITER_OPTIONS;
    return [...CSV_DELIMITER_OPTIONS, { id: saved, name: `"${saved}"` }];
  }, [savedFormat]);

  /** "More options" - closed by default (user, 2026-10-26). */
  const [moreOpen, setMoreOpen] = useState(false);

  // Opens on a validation error inside it - closed, the error is invisible
  // and Preview just looks like it did nothing. `submitCount` re-opens it on
  // every failed attempt, so closing it again still sticks until the next.
  const hasMoreOptionError = MORE_OPTION_NAMES.some((name) => errors?.[name]);
  useEffect(() => {
    if (hasMoreOptionError) setMoreOpen(true);
  }, [hasMoreOptionError, submitCount]);

  /**
   * The last preview: `{ ok, message, failures, warnings, data }` plus what
   * it ran on - `signature` (to tell whether the form has changed since) and
   * `values` (the validated values Save sends). The ref carries the latter
   * from the click to the response.
   */
  const [previewResult, setPreviewResult] = useState(null);
  const pendingPreviewRef = useRef(null);
  const previewResultRef = useRef(null);

  /** Why the last Save was refused, shown at the top of the preview side. */
  const [saveFailure, setSaveFailure] = useState(null);

  const onPreviewSuccess = (message, data) => {
    const details = toFailureDetails({ message, data });
    setPreviewResult({
      ...pendingPreviewRef.current,
      ...details,
      ok: isPreviewPassed(data, details.failures),
      data
    });
  };

  // A refusal still carries the read (`data.columns`, `topRows`) - keep it,
  // it is what shows the user what went wrong.
  const onPreviewError = (error) => {
    const body = error?.response?.data;
    setPreviewResult({
      ...pendingPreviewRef.current,
      ...toFailureDetails(body),
      ok: false,
      data: body?.data ?? null
    });
  };

  const { mutate: runPreview, isLoading: previewing } = usePost(
    API.BANK_STATEMENT_FORMAT_PREVIEW,
    onPreviewSuccess,
    onPreviewError,
    true, // multipart - the sample file travels in the body
    undefined,
    true // withQueryParams - the format settings travel in the query string
  );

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

  // On a narrow screen the preview sits under the form - bring its verdict
  // up. Side by side it is already in view, and scrolling would only push
  // the header's Preview / Save off screen, so then it is left alone.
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

  /**
   * The sample file's dates (from the column the preview matched as Date)
   * and the formats that read them - highlighted in DateFormatGuide.
   */
  const dateSamples = useMemo(
    () =>
      dateColumnSamples(
        previewResult?.data,
        previewResult?.values?.dataStartRowNumber
      ),
    [previewResult]
  );
  const dateMatches = useMemo(
    () => suggestDateFormats(dateSamples),
    [dateSamples]
  );

  const savedSettings = useMemo(
    () => (savedFormat ? settingsSignature(toFormValues(savedFormat)) : null),
    [savedFormat]
  );
  const isUnchangedEdit =
    isEdit &&
    Boolean(savedSettings) &&
    savedSettings === settingsSignature(currentValues);

  const canSaveNow =
    canSave && !saving && (isPassedPreviewCurrent || isUnchangedEdit);

  /** Why Save is off, in one line beside it. */
  const saveHint = (() => {
    if (canSaveNow) return null;
    if (!previewResult)
      return isEdit
        ? 'You changed how the file is read - preview it to save.'
        : 'Preview a sample statement to enable Save.';
    if (!isPreviewCurrent) return 'Settings changed - preview again to save.';
    if (!previewResult.ok)
      return 'Fix what the preview found, then preview again.';
    return null;
  })();

  const saveLabel = isEdit ? 'Update' : 'Save';

  const handlePreview = handleSubmit((values) => {
    const file = values?.file?.[0]?.file;
    if (!file) return;

    setSaveFailure(null);
    setPreviewResult(null);
    // The loading dialog hands focus back to whatever had it when it opened -
    // the Preview button in the header - and focusing that scrolls the page
    // back up to it, away from the verdict. Nothing focused, nothing to jump to.
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
    // Signed from the RAW form values, the same reading the live comparison
    // uses; `values` are the schema-cast ones, which is what Save sends.
    pendingPreviewRef.current = {
      signature: previewSignature(getValues()),
      values
    };

    const body = new FormData();
    body.append('file', file);
    runPreview({ body, params: toPreviewParams(values) });
  });

  /**
   * Sends what was previewed - identical to the form, or Save would be off -
   * or, for an edit that left the reading settings alone, the saved format.
   * Either way with the current Active choice, which a preview does not test.
   */
  const handleSave = () => {
    if (!canSaveNow) return;
    const source = isPassedPreviewCurrent
      ? previewResult.values
      : toFormValues(savedFormat);
    setSaveFailure(null);
    saveFormat(
      toFormatPayload(
        { ...source, isActive: getValues('isActive') },
        isEdit ? (savedFormat?.id ?? id) : null
      )
    );
  };

  /** A fix from the preview: a suggested header, or one picked in the grid. */
  const applyFromPreview = (field, value) => {
    setValue(field, value, { shouldDirty: true, shouldValidate: isSubmitted });
  };

  /**
   * A row number clicked in the grid: the header there, and the data from
   * the very next row - the usual layout, and predictable whichever way the
   * header moved. A gap row in between is set by hand in the field.
   */
  const setHeaderRow = (rowNumber) => {
    const options = { shouldDirty: true, shouldValidate: isSubmitted };
    setValue('headerRowNumber', rowNumber, options);
    setValue('dataStartRowNumber', rowNumber + 1, options);
  };

  const selectSheet = (index) =>
    setValue('sheetIndex', index, { shouldDirty: true });

  /**
   * "Edit Date Formats" from the preview: focus that field - opening "More
   * options" first, and waiting for it to expand, when it lives in there.
   */
  const editOption = (name) => {
    const focus = () =>
      document.querySelector(`[data-testid="field-${name}"] input`)?.focus();
    if (!MORE_OPTION_NAMES.includes(name)) {
      focus();
      return;
    }
    setMoreOpen(true);
    setTimeout(focus, 350);
  };

  const renderField = (field, extra = {}) => (
    <div className={FIELD_COL} key={field.name}>
      <CommonInputFields
        name={field.name}
        label={field.label}
        type={field.type ?? 'text'}
        placeholder={field.placeholder}
        required={field.required}
        {...(field.digits && {
          inputMode: 'numeric',
          onChangeCustom: wholeNumberInput(field.digits)
        })}
        floatingLabel
        noBottomMargin
        errors={errors}
        control={control}
        {...extra}
      />
      {field.hint && <FieldHint name={field.name}>{field.hint}</FieldHint>}
    </div>
  );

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

  const summary = moreOptionsSummary(currentValues);

  return (
    <>
      {pageTitle}

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            {/* Actions in the header: always in view, however long the
                preview below grows. */}
            <div className="card-header border-bottom d-flex flex-wrap align-items-center gap-2">
              <h4 className="card-title mb-0 me-auto">
                {isEdit
                  ? BANK_STATEMENT_FORMAT_UPDATE
                  : BANK_STATEMENT_FORMAT_CREATE}
              </h4>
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

            <div className="card-body">
              <form id={FORM_ID} onSubmit={handlePreview} noValidate>
                <div className="row g-4">
                  {/* ---- The format ---- */}
                  <div className="col-12 col-xl-5">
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

                    <SectionTitle title="Rows" />
                    <div className="row g-3">
                      {ROW_FIELDS.map((field) => renderField(field))}
                      <div className="col-12">
                        <CommonInputFields
                          name="isNewestFirst"
                          type="checkbox"
                          text="Rows are listed newest first"
                          errors={errors}
                          control={control}
                        />
                      </div>
                    </div>

                    <SectionTitle
                      title="Columns"
                      note="The header text for each, exactly as in the file - or pick it from the file in the preview."
                    />
                    <div className="row g-3">
                      {COLUMN_FIELDS_IN_VIEW.map((field) => renderField(field))}
                    </div>

                    <SectionTitle title="Dates" />
                    <div className="row g-3">
                      {/* The guide is an (i) beside the input, opening on
                          hover (user, 2026-10-26) - not a panel under it. */}
                      <div className={FIELD_COL}>
                        <div className="d-flex align-items-end gap-2">
                          <div className="flex-grow-1" style={{ minWidth: 0 }}>
                            <CommonInputFields
                              name={DATE_FORMATS_FIELD.name}
                              label={DATE_FORMATS_FIELD.label}
                              type="text"
                              placeholder={DATE_FORMATS_FIELD.placeholder}
                              floatingLabel
                              noBottomMargin
                              errors={errors}
                              control={control}
                            />
                          </div>
                          <DateFormatGuide
                            value={currentValues?.dateFormats}
                            matches={dateMatches}
                            sample={dateSamples[0]}
                            onPick={(format) =>
                              applyFromPreview('dateFormats', format)
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <Accordion
                      activeKey={moreOpen ? MORE_OPTIONS_KEY : null}
                      onSelect={(key) => setMoreOpen(key === MORE_OPTIONS_KEY)}
                      className="mt-4"
                      data-testid="bank-statement-format-more-options">
                      <Accordion.Item eventKey={MORE_OPTIONS_KEY}>
                        <Accordion.Header>
                          <span
                            className="d-flex flex-column"
                            style={{ minWidth: 0 }}>
                            <span className="fw-bold">More options</span>
                            <span
                              className="text-muted fs-12 text-truncate"
                              data-testid="bank-statement-format-more-summary">
                              {summary ||
                                'Cheque number and value date columns, reference pattern, sheet, CSV'}
                            </span>
                          </span>
                        </Accordion.Header>
                        <Accordion.Body>
                          <div className="fw-semibold mb-2">More columns</div>
                          <div className="row g-3">
                            {MORE_COLUMN_FIELDS.map((field) =>
                              renderField(field)
                            )}
                          </div>

                          <div className="fw-semibold mt-4 mb-2">Parsing</div>
                          <div className="row g-3">
                            {renderField(REFERENCE_PATTERN_FIELD)}
                          </div>

                          <div className="fw-semibold mt-4 mb-2">
                            Excel
                            <span className="text-muted fw-normal fs-12 ms-2">
                              Excel files only
                            </span>
                          </div>
                          <div className="row g-3">
                            {renderField(SHEET_INDEX_FIELD)}
                          </div>

                          <div className="fw-semibold mt-4 mb-2">
                            CSV
                            <span className="text-muted fw-normal fs-12 ms-2">
                              CSV files only
                            </span>
                          </div>
                          <div className="row g-3">
                            {renderField(
                              { name: 'csvDelimiter', label: 'Delimiter' },
                              {
                                type: 'searchableDropdown',
                                options: delimiterOptions,
                                labelKey: 'name',
                                valueKey: 'id',
                                isClearable: true,
                                placeholder: 'Default'
                              }
                            )}
                            {CSV_COUNT_FIELDS.map((field) =>
                              renderField(field)
                            )}
                          </div>
                        </Accordion.Body>
                      </Accordion.Item>
                    </Accordion>
                  </div>

                  {/* ---- The sample file, and what Preview made of it ---- */}
                  <div className="col-12 col-xl-7">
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

                    <div className="mt-3">
                      {previewResult ? (
                        <FormatPreviewResult
                          ref={previewResultRef}
                          result={previewResult}
                          isStale={!isPreviewCurrent}
                          values={currentValues}
                          onApply={applyFromPreview}
                          onSetHeaderRow={setHeaderRow}
                          onSelectSheet={selectSheet}
                          onEditOption={editOption}
                        />
                      ) : (
                        <PreviewEmptyState />
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankStatementFormatForm;
