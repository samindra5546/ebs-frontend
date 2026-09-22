// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FaPlay } from 'react-icons/fa';
import { MdUploadFile } from 'react-icons/md';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import RunBucketTabs from '@reconciliation/components/RunBucketTabs';
import RunSummaryCard, {
  hasStoredRun
} from '@reconciliation/components/RunSummaryCard';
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

// --- local ---
import ExistingStatementPanel from './ExistingStatementPanel';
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

/**
 * Where the user is in the flow.
 *
 * `idle`   - nothing checked yet; only Check is offered.
 * `decide` - a statement already covers this period, so the user picks
 *            between reusing it and uploading a new one.
 * `upload` - the file fields and the Upload button.
 * `ready`  - a statement is in place, so the run buttons are live.
 *
 * A plain step rather than several booleans: the states are mutually
 * exclusive, and three booleans would allow combinations that mean nothing
 * (deciding AND ready).
 */
const STEP = {
  IDLE: 'idle',
  DECIDE: 'decide',
  UPLOAD: 'upload',
  READY: 'ready'
};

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

  /**
   * Has the user pressed Check for the CURRENT supplier and period?
   *
   * This is what gates the request - so nothing is asked until it is pressed,
   * and editing any of the three inputs takes it back down (see the reset
   * effect further down). It is also why the probe dates need no debounce.
   *
   * Declared up here with the other page state rather than beside the query
   * that uses it: `resetForm` below closes over all three, and a `const` read
   * from a closure defined ABOVE its declaration is a TDZ trap waiting for
   * someone to call it during render.
   */
  const [isChecked, setIsChecked] = useState(false);
  const [flowStep, setFlowStep] = useState(STEP.IDLE);

  /** The last run's response - dry or committed, same body either way. */
  const [runSummary, setRunSummary] = useState(null);

  const resetForm = () => {
    reset(INITIAL_VALUES);
    settledSupplierRef.current = '';
    setSelectedSupplierCode('');
    // `setSelectedSupplierCode('')` already trips the reset effect, but only
    // if the supplier was set - clearing an untouched form would otherwise
    // leave a run result on screen.
    setFlowStep(STEP.IDLE);
    setIsChecked(false);
    setUploadSummary(null);
    setRunSummary(null);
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
   * The dates as `yyyy-MM-dd`, which is both what the request wants and a
   * STABLE dependency - the raw values are Date objects, and rsuite hands back
   * a new instance on every keystroke, so a value-identical edit would still
   * read as a change everywhere these are used.
   *
   * These are deliberately NOT debounced. They were, while the check ran
   * automatically off the form: the date fields are `canEdit`, and rsuite's
   * `handleInputChange` calls `updateValue` for every typed prefix that
   * happens to parse, so each one became a distinct React Query key and its
   * own GET. Making the check an explicit button (`isChecked` below) removes
   * that at the source - nothing fires until it is pressed - and a debounce on
   * top would now be actively wrong, since it could leave the request one
   * keystroke behind what the user typed before clicking Check.
   */
  const probeDateFrom = formatDate(issueDateFrom) || '';
  const probeDateTo = formatDate(issueDateTo) || '';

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
  } = useGET(API.STATEMENT_UPLOAD_LIST, probeParams, canProbe && isChecked);

  /**
   * The most recent upload covering this period, or null.
   *
   * The check asks for `pageSize: 1`, so this is one row and `totalRecords`
   * is the only way to know whether there are others.
   */
  const existingStatement = statementProbe?.data?.data?.[0] ?? null;
  const existingStatementCount = statementProbe?.data?.totalRecords ?? 0;

  const hasUploadedStatement =
    Boolean(existingStatement) || existingStatementCount > 0;

  /**
   * `supplierId` for both payloads.
   *
   * `SupportedSuppliers` ships it as null, but a statement row from the check
   * carries a real one for the SAME supplierCode - so once a period has been
   * checked and something was found, the id is known. Still omitted rather
   * than faked when neither source has it; see the note on the upload payload.
   */
  const resolvedSupplierId =
    selectedSupplier?.supplierId || existingStatement?.supplierId || null;

  /**
   * Editing any of the three inputs invalidates whatever was checked, and
   * everything downstream of it - an upload summary or a run result for the
   * previous period must not sit under the new one as though it described it.
   *
   * Keyed on the FORMATTED dates, so it fires when the day actually changes
   * rather than on every keystroke that produces a new Date instance.
   */
  useEffect(() => {
    setIsChecked(false);
    setFlowStep(STEP.IDLE);
    setUploadSummary(null);
    setRunSummary(null);
  }, [selectedSupplierCode, probeDateFrom, probeDateTo]);

  /**
   * Moves off `idle` once the check has actually answered.
   *
   * Only ever advances FROM idle: `refetchProbe` also runs after an upload and
   * after a failed run, and without this guard either would drag the user back
   * to the decision panel they have already answered.
   */
  useEffect(() => {
    if (!isChecked || probing || !statementProbe) return;

    setFlowStep((current) =>
      current === STEP.IDLE
        ? hasUploadedStatement
          ? STEP.DECIDE
          : STEP.UPLOAD
        : current
    );
  }, [isChecked, probing, statementProbe, hasUploadedStatement]);

  /** Why Check is unavailable, or null when it is not. */
  const checkBlockedReason = !datesInProbeOrder
    ? '"From Date" is later than "To Date"'
    : !canProbe
      ? 'Select a supplier and both dates first'
      : null;

  /** Why the run buttons are unavailable, or null when they are. */
  const runBlockedReason = probing
    ? 'Checking for an uploaded statement...'
    : !hasUploadedStatement
      ? 'No statement uploaded for this supplier and period yet - upload one first'
      : null;

  /**
   * Runs the pre-flight check.
   *
   * Validated with `trigger` on just the three fields it needs, NOT
   * `handleSubmit` - the form's resolver also requires the GDS file, which is
   * exactly what this check exists to find out whether the user still needs.
   */
  const handleCheck = async () => {
    const fieldsValid = await trigger([
      'supplierCode',
      'issueDateFrom',
      'issueDateTo'
    ]);
    if (!fieldsValid) return;

    if (!datesInProbeOrder) {
      notifyError('"From Date" is later than "To Date"');
      return;
    }

    // Pressing it again on unchanged inputs would otherwise be a no-op, since
    // the query is already enabled and its key has not moved.
    if (isChecked) {
      refetchProbe();
      return;
    }

    setIsChecked(true);
  };

  /**
   * Back to attaching a file, from either card footer.
   *
   * Drops the run result on the way. It described the statement being
   * REPLACED, so leaving it up puts a finished run's figures on screen beside
   * an empty dropzone - accurate about the past, and misread as describing
   * whatever is about to be uploaded. The upload summary is deliberately left
   * alone: it describes the file currently in place, which is the thing the
   * user is deciding whether to replace.
   */
  const goToUploadStep = () => {
    setRunSummary(null);
    setFlowStep(STEP.UPLOAD);
  };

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
    // The statement now exists, which is the run's precondition - so the user
    // lands on the run buttons rather than having to press Check again.
    setFlowStep(STEP.READY);
    if (canProbe && isChecked) refetchProbe();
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

  const onRunSuccess = (message, data) => {
    notifySuccess(
      message ||
        (runningDryRun ? 'Dry run completed' : 'Reconciliation completed')
    );
    setRunningDryRun(null);
    // The response body is the whole result - the summary card and, for a
    // committed run, the bucket tables are both driven off it.
    setRunSummary(data ?? null);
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
   * `supplierId` comes from `resolvedSupplierId` (the selected supplier row,
   * falling back to the checked statement's own id) and is omitted when
   * neither has one - same reason as in the upload payload.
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
      ...(resolvedSupplierId ? { supplierId: resolvedSupplierId } : {}),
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
    // Cleared at the point of LAUNCH, not before the confirmation - declining
    // the prompt must leave the previous result exactly where it was.
    if (dryRun) {
      setRunSummary(null);
      setRunningDryRun(true);
      startRun(payload);
      return;
    }

    const result = await reconciliationRunConfirmation({
      supplierCode: values?.supplierCode
    });
    if (!result?.isConfirmed) return;

    setRunSummary(null);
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

                {/* Uploads appear only once the check says a file is needed -
                    either nothing covers this period, or the user chose to
                    replace what does. Before that there is nothing to say
                    which statement format applies, and offering the dropzone
                    invites an upload the period may not need. Each sits in its
                    own half-width column so the pair reads as two fields
                    rather than one panel filling the card. */}
                {selectedSupplier && flowStep === STEP.UPLOAD && (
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

                <div className="d-flex flex-wrap justify-content-end gap-3 mt-3">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={uploading || running}
                    onClick={resetForm}>
                    Clear
                  </Button>

                  {/* The entry point for the whole flow: it answers whether a
                      statement already covers this period, and everything
                      below is a consequence of that answer. `type="button"`,
                      so it never submits the upload form it sits inside.

                      Hidden once the answer is "attach a file": Check and
                      Upload side by side read as two ways to submit the same
                      form, and the check has already been made - pressing it
                      again would do nothing visible. It comes straight back if
                      the supplier or either date is edited, since that resets
                      the flow to `idle`. */}
                  {flowStep !== STEP.UPLOAD && (
                    <Button
                      type="button"
                      variant="success"
                      disabled={
                        uploading ||
                        running ||
                        probing ||
                        !hasViewPermission ||
                        Boolean(checkBlockedReason)
                      }
                      onClick={handleCheck}
                      // Says WHY it is unavailable when it is - a disabled
                      // button with no explanation is the thing that generates
                      // support questions.
                      title={
                        checkBlockedReason ??
                        'Check whether a statement is already uploaded for this period'
                      }>
                      {probing ? 'Checking...' : 'Check'}
                    </Button>
                  )}

                  {/* Upload is offered only on the upload step - i.e. once the
                      check has established a file is actually wanted. */}
                  {flowStep === STEP.UPLOAD && (
                    <>
                      {/* The way back, and the only one: hiding Check took
                          away the button that LOOKED like it, and Clear throws
                          out the supplier and dates too. Offered only when
                          there is actually something to go back to - i.e. the
                          user got here from the decision panel. */}
                      {existingStatement && (
                        <Button
                          type="button"
                          variant="outline-secondary"
                          disabled={uploading || running}
                          onClick={() => setFlowStep(STEP.DECIDE)}>
                          Use Existing File
                        </Button>
                      )}
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={uploading || running || !hasAddPermission}>
                        {uploading ? 'Uploading...' : 'Upload'}
                      </Button>
                    </>
                  )}

                  {/* The run buttons are NOT here - they live in the
                      statement card below, next to the file they will run
                      against. Up here nothing says which statement they
                      mean. */}
                </div>

                {/* On screen as well as in the tooltip: a hover-only
                    explanation is invisible on touch and easy to miss. */}
                {flowStep !== STEP.UPLOAD &&
                  checkBlockedReason &&
                  hasViewPermission && (
                    <p className="text-muted fs-12 text-end m-0 mt-1">
                      {checkBlockedReason}
                    </p>
                  )}

                {/* Nothing covers this period, so the check sent the user
                    straight to the upload fields - said out loud, since
                    otherwise pressing Check just makes two dropzones appear
                    with no explanation. */}
                {flowStep === STEP.UPLOAD && !hasUploadedStatement && (
                  <p className="fs-12 m-0 mt-1">
                    No statement is uploaded for this supplier and period yet -
                    attach one to continue.
                  </p>
                )}
              </form>

              {/* One card, two footers. On `decide` it asks which file to
                  use; on `ready` it becomes the launcher for the file it just
                  described. Same card either way, so the answer to "run
                  against what?" never leaves the screen. */}
              {(flowStep === STEP.DECIDE || flowStep === STEP.READY) && (
                <ExistingStatementPanel
                  title={
                    flowStep === STEP.DECIDE
                      ? 'A statement is already uploaded for this period'
                      : 'Ready to reconcile'
                  }
                  statement={existingStatement}
                  totalRecords={existingStatementCount}
                  supplierLabel={selectedSupplier?.name}
                  dateRangeLabel={[probeDateFrom, probeDateTo]
                    .filter(Boolean)
                    .join('  to  ')}>
                  {flowStep === STEP.DECIDE ? (
                    <div className="d-flex flex-wrap justify-content-end gap-2">
                      <Button
                        type="button"
                        variant="outline-primary"
                        disabled={uploading || running}
                        onClick={goToUploadStep}>
                        <MdUploadFile className="me-1" size="1.1rem" />
                        Upload New File
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        disabled={uploading || running}
                        onClick={() => setFlowStep(STEP.READY)}>
                        Continue With This File
                      </Button>
                    </div>
                  ) : (
                    <>
                      {/* Two buttons for one endpoint, differing only in
                          `dryRun`. Separate rather than a checkbox beside one
                          button: these do materially different things - one
                          previews, one writes - and a flag next to a single
                          "Run" reads as a setting rather than as the choice it
                          is. Yellow vs red carries the same distinction at a
                          glance. `type="button"` on all three, so none of them
                          submits the upload form. */}
                      <div className="d-flex flex-wrap justify-content-end gap-2">
                        {/* Kept so the decision stays reversible - without it
                            the only way back to the dropzones is Clear, which
                            throws away the supplier and dates too. */}
                        <Button
                          type="button"
                          variant="outline-secondary"
                          disabled={uploading || running}
                          onClick={goToUploadStep}>
                          <MdUploadFile className="me-1" size="1.1rem" />
                          Upload New File
                        </Button>
                        <Button
                          type="button"
                          variant="warning"
                          disabled={
                            uploading ||
                            running ||
                            !hasAddPermission ||
                            Boolean(runBlockedReason)
                          }
                          onClick={() => runReconciliation(true)}
                          title={
                            runBlockedReason ??
                            'Reports what would happen - writes nothing'
                          }>
                          <FaPlay className="me-2" size="0.75em" />
                          {running && runningDryRun ? 'Running...' : 'Dry Run'}
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          disabled={
                            uploading ||
                            running ||
                            !hasAddPermission ||
                            Boolean(runBlockedReason)
                          }
                          onClick={() => runReconciliation(false)}
                          title={
                            runBlockedReason ??
                            'Reconciles and SAVES the result to the database'
                          }>
                          <FaPlay className="me-2" size="0.75em" />
                          {running && runningDryRun === false
                            ? 'Running...'
                            : 'Run Reconciliation'}
                        </Button>
                      </div>

                      {runBlockedReason && hasAddPermission && (
                        <p className="text-muted fs-12 text-end m-0 mt-2">
                          {runBlockedReason}
                        </p>
                      )}
                    </>
                  )}
                </ExistingStatementPanel>
              )}

              <UploadSummaryCard
                summary={uploadSummary}
                onDismiss={() => setUploadSummary(null)}
              />

              <RunSummaryCard
                summary={runSummary}
                supplierLabel={selectedSupplier?.name}
                onDismiss={() => setRunSummary(null)}
              />

              {/* Lines exist only for a COMMITTED run - a dry run writes
                  nothing, so its `reconciliationRunId` is the empty Guid and
                  there is no `ReconciliationRun/Get/{id}` to read. */}
              {hasStoredRun(runSummary) ? (
                <RunBucketTabs
                  runId={runSummary.reconciliationRunId}
                  runSummary={runSummary}
                />
              ) : (
                runSummary && (
                  <p className="text-muted fs-12 mt-3 mb-0">
                    This was a dry run, so no lines were stored. Use Run
                    Reconciliation to commit the result and browse it by bucket.
                  </p>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OTAreconciliation;
