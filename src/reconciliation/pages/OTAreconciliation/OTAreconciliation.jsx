// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { runFailureAlert } from '@reconciliation/Utils/alerts';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import {
  reconciliationRunConfirmation,
  supplierChangeConfirmation
} from '@reconciliation/Utils/confirmations';

// --- other modules ---
import MultiVoucherAttachment from '@accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useDebounce } from '@/shared/hooks/useDebounce';

// --- local ---
import UploadSummaryCard from './UploadSummaryCard';

/**
 * Statement files only: Excel, CSV and TXT.
 *
 * A NARROWING of the project-wide allowlist in
 * `constants/allowedFileTypes.js` - that one also permits png/jpeg/pdf, none
 * of which a GDS or BSP statement is. Narrow freely here, never widen: the
 * central list is what keeps `.svg` (XML that can carry `<script>`) out of
 * every uploader in the app. `.txt` was added THERE, not invented here, for
 * exactly that reason.
 *
 * `.csv` is listed under three MIME types on purpose. Systems disagree about
 * which one they report for a CSV - Windows/Excel installs commonly send
 * `application/vnd.ms-excel`, others `text/csv` or `text/plain` - and
 * react-dropzone matches on the reported MIME, so naming only one silently
 * rejects a share of real files.
 */
const STATEMENT_FILE_TYPES = {
  'application/vnd.ms-excel': ['.xls', '.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ],
  'text/csv': ['.csv'],
  'text/plain': ['.txt', '.csv']
};

/** Prompt wording for the above - the component's default mentions Image. */
const STATEMENT_FILE_TYPE_LABEL = 'Excel / CSV / TXT';

/**
 * Keeps each dropzone a modest band rather than a tall panel.
 *
 * MultiVoucherAttachment takes no `aspectRatioInfo` (unlike requisition's
 * CustomAttachment, which forces a square and is what made this fill the
 * card), so a height cap is all that is needed.
 */
const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

const REMARKS_MAX_LENGTH = 500;

/**
 * How long the uploaded-statement probe waits after the last date keystroke.
 *
 * Long enough that typing a full date is one request, short enough that the
 * run buttons do not feel stuck after picking from the calendar.
 */
const PROBE_DEBOUNCE_MS = 600;

/**
 * BSP is required only for a supplier whose `requiresBspFile` is true, and
 * that flag lives on the fetched supplier row rather than in form state - so
 * it reaches yup as RHF form CONTEXT.
 *
 * Two details that matter, both learned the hard way on the voucher date rule
 * (.claude/memory/voucher-date-defaults.md):
 *  - the context goes on `useForm({ context })`, NOT `yupResolver(schema,
 *    { context })`. @hookform/resolvers does
 *    `Object.assign({ abortEarly: false }, options, { context: <RHF context> })`,
 *    so a resolver-level context is overwritten and silently ignored.
 *  - RHF refreshes `control._options` on every render, so the flag stays
 *    current as the selection changes instead of being frozen at mount.
 *
 * The test fails OPEN when the context is absent, so a still-loading supplier
 * list can never demand a file the form has no reason to want.
 */
const otaReconciliationSchema = yup
  .object()
  .shape({
    supplierCode: yup.string().trim().required('Supplier is required'),
    // `mixed`, not `date` - AccDatePickerController hands back a Date object,
    // and `yup.date()` would additionally try to cast whatever else arrives.
    issueDateFrom: yup.mixed().required('From Date is required'),
    issueDateTo: yup.mixed().required('To Date is required'),
    remarks: yup
      .string()
      .trim()
      .max(REMARKS_MAX_LENGTH, `Maximum ${REMARKS_MAX_LENGTH} characters`),
    // MultiVoucherAttachment stores an ARRAY of wrapped attachments, so
    // "picked a file" is a length check, not a truthiness one.
    file: yup
      .array()
      .min(1, 'GDS file is required')
      .required('GDS file is required'),
    bspFile: yup
      .array()
      .test(
        'bsp-required-for-supplier',
        'BSP file is required',
        function (value) {
          if (!this.options?.context?.requiresBspFile) return true;
          return (value?.length ?? 0) > 0;
        }
      )
  })
  .test(
    'dateRange',
    '"From Date" is later than "To Date"',
    (values) =>
      !(values?.issueDateFrom && values?.issueDateTo) ||
      new Date(values.issueDateFrom) <= new Date(values.issueDateTo)
  );

const INITIAL_VALUES = {
  supplierCode: '',
  issueDateFrom: null,
  issueDateTo: null,
  remarks: '',
  // CustomAttachment/MultiVoucherAttachment store arrays, so these start as []
  // rather than null.
  file: [],
  bspFile: []
};

/** The raw File out of one attachment field. */
const firstFile = (attachments) => attachments?.[0]?.file ?? null;

/**
 * OTA Reconciliation - route `ota-reconciliation`.
 *
 * A reconciliation workspace, not a list screen: pick the supplier and period,
 * attach its statement files, submit. No filter panel, and no
 * `CommonCardHeader` (that is list-screen chrome - filter/add/export - none of
 * which applies). The results DataTable goes in the marked slot at the bottom
 * once its endpoint exists.
 */
const OTAreconciliation = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { TITLE_TEXT, OTA_RECONCILIATION_TITLE_TEXT } =
    BREADCRUMB_TEXT.otaReconciliation;

  const { data: suppliersResponse, isFetching: suppliersLoading } = useGET(
    API.SUPPORTED_SUPPLIERS,
    null,
    hasViewPermission
  );

  /**
   * `supplierCode` is both the value AND the label.
   *
   * The response ships `supplierId: null` and `supplierName: null` - the code
   * is the only field that actually carries data, so it is the identity. The
   * name is still preferred for the label when a row happens to have one, so
   * this keeps working unchanged if the backend starts populating it.
   */
  const supplierOptions = useMemo(
    () =>
      (suppliersResponse?.data ?? [])
        .filter((item) => item?.supplierCode)
        .map((item) => ({
          ...item,
          id: item?.supplierCode,
          name: item?.supplierName
            ? `${item.supplierName} (${item.supplierCode})`
            : item.supplierCode
        })),
    [suppliersResponse]
  );

  /**
   * The picked supplier code, mirrored in local state.
   *
   * It cannot come from `watch('supplierCode')`: `requiresBspFile` is derived
   * from it and has to be known BEFORE `useForm` so it can go in the resolver
   * context - and `watch` needs the control that `useForm` returns. So the
   * change handler settles both this and the form field together.
   */
  const [selectedSupplierCode, setSelectedSupplierCode] = useState('');

  const selectedSupplier = useMemo(
    () =>
      supplierOptions.find((item) => item?.id === selectedSupplierCode) ?? null,
    [supplierOptions, selectedSupplierCode]
  );

  const requiresBspFile = !!selectedSupplier?.requiresBspFile;

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    trigger,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(otaReconciliationSchema),
    defaultValues: INITIAL_VALUES,
    context: { requiresBspFile }
  });

  /**
   * The supplier the form is currently settled on.
   *
   * A ref, not state: it exists only so a declined confirmation can put the
   * dropdown back, and re-rendering on it would be pointless churn.
   */
  const settledSupplierRef = useRef('');

  const clearStatementFiles = () => {
    setValue('file', [], { shouldDirty: true });
    setValue('bspFile', [], { shouldDirty: true });
  };

  /**
   * What the last upload reported, for the summary card.
   *
   * The response body is the only record of it - the form is reset straight
   * after, so nothing else on screen can be derived from it afterwards.
   */
  const [uploadSummary, setUploadSummary] = useState(null);

  const resetForm = () => {
    reset(INITIAL_VALUES);
    settledSupplierRef.current = '';
    setSelectedSupplierCode('');
  };

  /**
   * `usePost` hands the callback `(message, data)` - it calls
   * `onSuccessCallback(response?.data?.message, response?.data?.data)` - so
   * the counts arrive here already unwrapped from the envelope.
   */
  /**
   * Is there already an uploaded statement for this supplier and period?
   *
   * `StatementUpload/GetAll` takes the same three params the run does, so it
   * doubles as a pre-flight check: any row back means something has been
   * uploaded for that window. `pageSize: 1` because only the count matters.
   *
   * Deliberately NOT filtered by `status`. The Uploaded Statement list pins
   * status 2, but what 2 MEANS is still unconfirmed (see ENUM_UPLOAD_STATUSES),
   * and a probe that is too strict would hide the run buttons while a
   * perfectly good statement sits there. Permissive here, with the server as
   * the real guard, fails in the recoverable direction.
   *
   * ⚠ This is a HINT, not proof. It matches upload HEADERS, while the run
   * checks statement LINES - so a period only partly covered (uploaded 23 Aug,
   * running 23-25 Aug) can pass this and still fail server-side. Whether the
   * endpoint's date filter is overlap or containment is also unconfirmed. That
   * is why the buttons are gated but the STATEMENT_MISSING error path is kept.
   */
  const issueDateFrom = watch('issueDateFrom');
  const issueDateTo = watch('issueDateTo');

  /**
   * The probe's dates, debounced - the date fields are `canEdit`, so they can
   * be TYPED, and rsuite commits a new value on every keystroke that happens
   * to parse.
   *
   * rsuite's DatePicker gates only the calendar-select path behind its own
   * validity check; `handleInputChange` then calls `updateValue` regardless,
   * which fires `onChange` whenever the value differs. So typing "2026-08-24"
   * walks through 2026-08-02, 2026-08-24 (and any other prefix that parses),
   * and each one is a distinct `probeParams` object - i.e. a distinct React
   * Query key, i.e. its own GET. Debouncing collapses that burst into the one
   * request for the date the user actually stopped on.
   *
   * Debounced on the FORMATTED string rather than the Date object: two Date
   * instances for the same day are never `===`, so a value-identical re-render
   * would still look like a change and re-fire the query.
   */
  const probeDateFrom = useDebounce(
    formatDate(issueDateFrom) || '',
    PROBE_DEBOUNCE_MS
  );
  const probeDateTo = useDebounce(
    formatDate(issueDateTo) || '',
    PROBE_DEBOUNCE_MS
  );

  const probeParams = useMemo(
    () => ({
      supplierCode: selectedSupplierCode || undefined,
      issueDateFrom: probeDateFrom || undefined,
      issueDateTo: probeDateTo || undefined,
      pageNumber: 1,
      pageSize: 1
    }),
    [selectedSupplierCode, probeDateFrom, probeDateTo]
  );

  /**
   * An inverted range is excluded too. It can only ever come back empty, so
   * asking is a wasted round trip - and the schema is already reporting the
   * ordering at root level, which is the message the user should be reading.
   * A plain `<=` is safe on these: `formatDate` emits `yyyy-MM-dd`, which
   * sorts lexicographically.
   */
  const datesInProbeOrder =
    !(probeDateFrom && probeDateTo) || probeDateFrom <= probeDateTo;

  const canProbe = Boolean(
    probeParams.supplierCode &&
    probeParams.issueDateFrom &&
    probeParams.issueDateTo &&
    datesInProbeOrder
  );

  const {
    data: statementProbe,
    isFetching: probing,
    refetch: refetchProbe
  } = useGET(API.STATEMENT_UPLOAD_LIST, probeParams, canProbe);

  const hasUploadedStatement =
    (statementProbe?.data?.totalRecords ?? 0) > 0 ||
    (statementProbe?.data?.data?.length ?? 0) > 0;

  /** Why the run buttons are unavailable, or null when they are. */
  const runBlockedReason = !datesInProbeOrder
    ? '"From Date" is later than "To Date"'
    : !canProbe
      ? 'Select a supplier and both dates first'
      : probing
        ? 'Checking for an uploaded statement...'
        : !hasUploadedStatement
          ? 'No statement uploaded for this supplier and period yet - upload one first'
          : null;

  /**
   * Keeps the supplier and period, clearing only the files.
   *
   * A full reset would defeat the flow this screen is for: the run needs the
   * same supplier and dates that were just uploaded, so wiping them would
   * force the user to re-pick both before the buttons could light up. The
   * files DO go - they have been consumed, and leaving them invites a
   * duplicate upload.
   *
   * `refetchProbe` is what actually enables the run buttons: the statement
   * that now exists is the precondition they are gated on.
   */
  const onSuccess = (message, data) => {
    notifySuccess(message || 'Statement uploaded successfully');
    setUploadSummary(data ?? null);
    clearStatementFiles();
    if (canProbe) refetchProbe();
  };

  const { mutate: uploadStatement, isLoading: uploading } = usePost(
    API.UPLOAD_STATEMENT,
    onSuccess,
    undefined,
    // multipart - the two files travel with the fields in one request.
    true
  );

  /**
   * Which run is in flight, so only the button that was pressed reads as busy.
   * `null` when idle; otherwise `true`/`false` mirroring the `dryRun` sent.
   */
  const [runningDryRun, setRunningDryRun] = useState(null);

  const onRunSuccess = (message) => {
    notifySuccess(
      message ||
        (runningDryRun ? 'Dry run completed' : 'Reconciliation completed')
    );
    setRunningDryRun(null);
  };

  /**
   * The failure message, held until the loading dialog has actually closed.
   *
   * It is NOT shown straight from `onError`. `useLoadingSwal` closes its
   * dialog from an effect that fires once `running` flips false - which
   * happens AFTER this callback - and `Swal.close()` closes whatever dialog is
   * currently open. Opening the error here would get it dismissed a tick
   * later by the loader tearing itself down, so the request would appear to
   * fail silently.
   */
  const [runError, setRunError] = useState(null);

  const { mutate: startRun, isLoading: running } = usePost(
    API.RECONCILIATION_RUN,
    onRunSuccess,
    (error) => {
      // Clear the in-flight marker too, or the button stays disabled.
      setRunningDryRun(null);
      setRunError({
        message:
          error?.response?.data?.message ||
          'Could not start the reconciliation',
        details: error?.response?.data?.details ?? null
      });
    }
  );

  /**
   * Runs reconciliation for the selected supplier and period.
   *
   * Validated with `trigger` on just the three fields the run needs, NOT
   * `handleSubmit`: the form's resolver also requires the GDS file, which a
   * run has no use for - submitting through it would refuse to run until a
   * file was attached.
   *
   * The date-order rule is re-checked by hand because it is a ROOT-level
   * schema test (path ''), so naming the two date fields in `trigger` does
   * not evaluate it.
   *
   * `supplierId`/`supplierCode`/`supplierName` all come off the selected
   * supplier row - `supplierId` is omitted when null, for the same reason as
   * in the upload payload.
   */
  const runReconciliation = async (dryRun) => {
    const fieldsValid = await trigger([
      'supplierCode',
      'issueDateFrom',
      'issueDateTo'
    ]);
    if (!fieldsValid) return;

    const values = getValues();

    const datesInOrder =
      !(values?.issueDateFrom && values?.issueDateTo) ||
      new Date(values.issueDateFrom) <= new Date(values.issueDateTo);

    if (!datesInOrder) {
      notifyError('"From Date" is later than "To Date"');
      return;
    }

    const payload = {
      ...(selectedSupplier?.supplierId
        ? { supplierId: selectedSupplier.supplierId }
        : {}),
      supplierCode: values?.supplierCode ?? null,
      supplierName: selectedSupplier?.supplierName ?? null,
      issueDateFrom: formatDate(values?.issueDateFrom),
      issueDateTo: formatDate(values?.issueDateTo),
      remarks: values?.remarks?.trim() || null,
      dryRun
    };

    // A dry run writes nothing, so there is nothing to confirm - prompting
    // for it would just train the user to click through the prompt that does
    // matter.
    if (dryRun) {
      setRunningDryRun(true);
      startRun(payload);
      return;
    }

    const result = await reconciliationRunConfirmation({
      supplierCode: values?.supplierCode
    });
    if (!result?.isConfirmed) return;

    setRunningDryRun(false);
    startRun(payload);
  };

  /**
   * Blocking loader for the upload, the same hook the activity reports use.
   *
   * Driven declaratively off the mutation's own flag rather than paired
   * `Swal.fire()`/`Swal.close()` calls, so a rejected request or an unmounted
   * page can never leave the dialog stuck open.
   */
  useLoadingSwal(
    uploading || running,
    uploading
      ? 'Uploading Statement'
      : runningDryRun
        ? 'Running Dry Run'
        : 'Running Reconciliation'
  );

  /**
   * Shows the held failure once the loader is gone.
   *
   * Declared AFTER `useLoadingSwal` on purpose: effects run in declaration
   * order, so the loader's close has already happened by the time this opens
   * the error dialog. Swapping the two lines would silently reintroduce the
   * dismissal race described on `runError`.
   */
  useEffect(() => {
    if (running || !runError) return;

    runFailureAlert(runError);
    setRunError(null);

    // The precondition may have changed under us - re-check so the buttons
    // reflect what the server just told us.
    if (canProbe) refetchProbe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, runError]);

  /**
   * Changing supplier discards both statement files, so it asks first - but
   * only when there is actually something to lose.
   *
   * Why they must be cleared at all: a statement belongs to the supplier it
   * was uploaded for, so carrying one across would submit the wrong file. It
   * also closes the specific hole in the conditional field - switching from a
   * `requiresBspFile` supplier to one without unmounts the BSP input while its
   * value stays in form state, an invisible file that would still go out with
   * the request.
   *
   * On decline the previous supplier is written back. The controller has
   * ALREADY committed the new value by this point
   * (AccReactSelectInputController calls RHF's own onChange before this
   * handler), so reverting means setting it again - there is nothing to
   * intercept.
   */
  const handleSupplierChange = (option) => {
    const nextCode = option?.id ?? null;
    const previousCode = settledSupplierRef.current;

    const hasPickedFiles =
      (getValues('file')?.length ?? 0) > 0 ||
      (getValues('bspFile')?.length ?? 0) > 0;

    const settle = (code) => {
      settledSupplierRef.current = code;
      setSelectedSupplierCode(code ?? '');
    };

    if (!hasPickedFiles) {
      settle(nextCode);
      return;
    }

    supplierChangeConfirmation().then((result) => {
      if (result?.isConfirmed) {
        clearStatementFiles();
        settle(nextCode);
        return;
      }

      setValue('supplierCode', previousCode, { shouldDirty: true });
    });
  };

  /**
   * One multipart request: the fields plus the file(s).
   *
   * BSP is appended only when the supplier requires it - the field is
   * unmounted otherwise, and sending an empty part would have the backend
   * process a file that was never chosen.
   *
   * ⚠ The part names below are assumed from the form's own field names; they
   * have not been confirmed against `StatementUpload/upload`.
   */
  const onSubmit = (formData) => {
    // The previous run's counts must not sit under a fresh upload as though
    // they described it.
    setUploadSummary(null);

    const payload = new FormData();

    payload.append('supplierCode', formData?.supplierCode ?? '');

    /**
     * `supplierId` comes off the SELECTED SUPPLIER ROW, not form state - the
     * form only ever stores the code, since that is the option's value.
     *
     * Appended only when it actually has one. Two reasons:
     *  - `SupportedSuppliers` ships `supplierId: null` in the sample, and
     *    `FormData.append` stringifies null to the literal "null" - a value a
     *    Guid binder rejects as malformed rather than reading as absent.
     *  - an empty string is no safer for a nullable Guid. Omitting the key is
     *    the one form that reliably reads as "not supplied" - same guard as
     *    the accounting module's dimensionItem
     *    (.claude/memory/api-payload-guards.md).
     *
     * So if the backend requires it, the fix is for SupportedSuppliers to
     * populate it - not for this to send "null".
     *
     * ⚠ CONFIRMED 2026-09-22: `StatementUpload/upload` now rejects the request
     * with `'Supplier Id' must not be empty` (FluentValidation `NotEmpty()`),
     * so the field IS required while its only source still returns null. This
     * is a backend contract gap, not something to paper over here - sending
     * the CODE in a Guid field would either 400 again or, worse, bind to the
     * wrong supplier. Owner decision (2026-09-22): SupportedSuppliers is to
     * populate `supplierId`, and this guard then starts sending it unchanged.
     *
     * One thing to re-check if it still fails afterwards: `supplierOptions`
     * above does `{ ...item, id: item.supplierCode }`, so a row carrying its
     * GUID under `id` rather than `supplierId` would have it CLOBBERED by that
     * override before it ever reaches here.
     */
    if (selectedSupplier?.supplierId) {
      payload.append('supplierId', selectedSupplier.supplierId);
    }

    payload.append('issueDateFrom', formatDate(formData?.issueDateFrom) ?? '');
    payload.append('issueDateTo', formatDate(formData?.issueDateTo) ?? '');
    payload.append('remarks', formData?.remarks?.trim() ?? '');

    const gds = firstFile(formData?.file);
    if (gds) payload.append('file', gds);

    if (requiresBspFile) {
      const bsp = firstFile(formData?.bspFile);
      if (bsp) payload.append('bspFile', bsp);
    }

    uploadStatement(payload);
  };

  if (!hasViewPermission) {
    return (
      <>
        <AccPageTitle
          motherMenu={TITLE_TEXT}
          activeMenu={OTA_RECONCILIATION_TITLE_TEXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={OTA_RECONCILIATION_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* One row, and each field sized to what it holds rather
                    than to an even split: a date needs far less room than a
                    supplier name, and Remarks takes the slack instead of
                    spanning the card on a line of its own. Gutters are g-2
                    (0.5rem) with `noBottomMargin` on every field, so vertical
                    spacing comes from one place instead of a margin and a
                    gutter stacking up. */}
                <div className="row g-2">
                  <div className="col-12 col-md-6 col-xl-3">
                    <CommonInputFields
                      name="supplierCode"
                      label="Supplier"
                      type="searchableDropdown"
                      options={supplierOptions}
                      labelKey="name"
                      valueKey="id"
                      onChangeHandler={handleSupplierChange}
                      isLoading={suppliersLoading}
                      isClearable={true}
                      optionMaxWidth="400px"
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>

                  <div className="col-6 col-md-3 col-xl-2">
                    <CommonInputFields
                      name="issueDateFrom"
                      label="From Date"
                      type="datePicker"
                      canEdit
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>

                  <div className="col-6 col-md-3 col-xl-2">
                    <CommonInputFields
                      name="issueDateTo"
                      label="To Date"
                      type="datePicker"
                      canEdit
                      // Cannot precede From Date - the schema also checks the
                      // pair, since this only constrains the calendar and a
                      // typed date bypasses it.
                      min={getValues('issueDateFrom') ?? undefined}
                      required={true}
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>

                  <div className="col-12 col-xl-5">
                    <CommonInputFields
                      name="remarks"
                      label="Remarks"
                      type="textarea"
                      // One row: it lines up with the inputs beside it and
                      // still scrolls for a longer note.
                      rows={1}
                      maxLength={REMARKS_MAX_LENGTH}
                      placeholder="Enter remarks"
                      floatingLabel
                      noBottomMargin
                      errors={errors}
                      control={control}
                    />
                  </div>
                </div>

                {/* The from/to comparison is a schema-level .test(), so its
                    message lands on the ROOT path rather than on either date
                    field - it has to be rendered explicitly or it never
                    appears. */}
                {errors?.['']?.message && (
                  <p className="text-danger m-0 mt-2 text-center">
                    {errors?.['']?.message}
                  </p>
                )}

                {/* Uploads appear only once a supplier is picked - until then
                    there is nothing to say which statement format applies.
                    Each sits in its own half-width column so the pair reads as
                    two fields rather than one panel filling the card. */}
                {selectedSupplier && (
                  <div className="row mt-2 g-2">
                    <div className="col-12 col-md-6 col-xl-4">
                      <Label label="Upload GDS File" required={true} />
                      <MultiVoucherAttachment
                        control={control}
                        name="file"
                        fileType={STATEMENT_FILE_TYPES}
                        // One statement per field, enforced two ways:
                        // `isMultipleFileUploadAllowed` stops multi-select in
                        // the dialog, `maxFiles` caps what the field can hold -
                        // without it two separate drops still accumulate two
                        // files, since onDrop appends.
                        isMultipleFileUploadAllowed={false}
                        maxFiles={1}
                        fileTypeLabel={STATEMENT_FILE_TYPE_LABEL}
                        customStyle={DROPZONE_STYLE}
                      />
                      {errors?.file?.message && (
                        <small className="text-danger">
                          {errors.file.message}
                        </small>
                      )}
                    </div>

                    {/* BSP is per-supplier, straight off `requiresBspFile`. */}
                    {requiresBspFile && (
                      <div className="col-12 col-md-6 col-xl-4">
                        <Label label="Upload BSP File" required={true} />
                        <MultiVoucherAttachment
                          control={control}
                          name="bspFile"
                          fileType={STATEMENT_FILE_TYPES}
                          isMultipleFileUploadAllowed={false}
                          maxFiles={1}
                          fileTypeLabel={STATEMENT_FILE_TYPE_LABEL}
                          customStyle={DROPZONE_STYLE}
                        />
                        {errors?.bspFile?.message && (
                          <small className="text-danger">
                            {errors.bspFile.message}
                          </small>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="d-flex justify-content-end gap-3 mt-3">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={uploading}
                    onClick={() => {
                      resetForm();
                      setUploadSummary(null);
                    }}>
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={uploading || running || !hasAddPermission}>
                    {uploading ? 'Uploading...' : 'Upload'}
                  </Button>

                  {/* Two buttons for one endpoint, differing only in `dryRun`.
                      Separate rather than a checkbox beside one button: these
                      do materially different things - one previews, one
                      writes - and a flag next to a single "Run" reads as a
                      setting rather than as the choice it is.
                      `type="button"` on BOTH, so neither submits the upload
                      form they sit inside. */}
                  <Button
                    type="button"
                    variant="outline-primary"
                    disabled={
                      uploading ||
                      running ||
                      !hasAddPermission ||
                      Boolean(runBlockedReason)
                    }
                    onClick={() => runReconciliation(true)}
                    // Says WHY it is unavailable when it is - a disabled
                    // button with no explanation is the thing that generates
                    // support questions.
                    title={
                      runBlockedReason ??
                      'Reports what would happen - writes nothing'
                    }>
                    {running && runningDryRun ? 'Running...' : 'Dry Run'}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={
                      uploading ||
                      running ||
                      !hasAddPermission ||
                      Boolean(runBlockedReason)
                    }
                    onClick={() => runReconciliation(false)}
                    title={runBlockedReason ?? undefined}>
                    {running && runningDryRun === false
                      ? 'Running...'
                      : 'Run Reconciliation'}
                  </Button>
                </div>

                {/* On screen as well as in the tooltip: a hover-only
                    explanation is invisible on touch and easy to miss. */}
                {runBlockedReason && hasAddPermission && (
                  <p className="text-muted fs-12 text-end m-0 mt-1">
                    {runBlockedReason}
                  </p>
                )}
              </form>

              <UploadSummaryCard
                summary={uploadSummary}
                onDismiss={() => setUploadSummary(null)}
              />

              {/* Reconciliation results DataTable goes here - see the module's
                  api/endPoint.js once the endpoint is known. */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OTAreconciliation;
