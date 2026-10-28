// --- third-party packages ---
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankRunBucketTabs from '@reconciliation/components/BankRunBucketTabs';
import BankRunSummaryCard, {
  bankRunIdOf
} from '@reconciliation/components/BankRunSummaryCard';
import useBankAccountOptions from '@reconciliation/hooks/use-bank-account-options.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import useRefreshRun from '@reconciliation/hooks/use-refresh-run.hook';
import {
  bankRunFailureAlert,
  bankStatementUploadFailureAlert
} from '@reconciliation/Utils/alerts';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';
import { bankReconciliationRunConfirmation } from '@reconciliation/Utils/confirmations';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';

// --- other modules ---
import MultiVoucherAttachment from '@accounting/components/GLmodule/Helpers365/MultiVoucherAttachment';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import Loading from '@accounting/components/common/Loading';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import useLoadingSwal from '@accounting/utils/useLoadingSwal';
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

// --- local ---
import BankUploadSummaryCard from './BankUploadSummaryCard';

/**
 * Statement files: xlsx, xls and csv - what `BankReconciliationEnum/FileKinds`
 * lists (Xlsx, Xls, Html, Csv). No `.txt`, unlike OTA: it is not a kind the
 * bank importer reads.
 *
 * The fourth kind, "HTML table", needs no `.html` entry: it is detected from
 * CONTENT, and bank portals ship it as an `.xls` (City Bank's export is one) -
 * so `.xls` already admits it. `.html` itself stays out: it is not in the
 * project-wide allowlist (`constants/allowedFileTypes.js`), which is the one
 * place a new type may be added.
 *
 * `.csv` sits under three MIME types because systems disagree on which one a
 * CSV reports, and react-dropzone matches on the reported MIME - see OTA
 * Reconciliation's STATEMENT_FILE_TYPES.
 */
const STATEMENT_FILE_TYPES = {
  'application/vnd.ms-excel': ['.xls', '.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx'
  ],
  'text/csv': ['.csv'],
  'text/plain': ['.csv']
};

const STATEMENT_FILE_TYPE_LABEL = 'Excel / CSV';

/** Keeps the dropzone a modest band rather than a tall panel. */
const DROPZONE_STYLE = { minHeight: '5rem', maxHeight: '7rem' };

const bankReconciliationSchema = yup
  .object()
  .shape({
    bankAccountId: yup.string().trim().required('Bank account is required'),
    // `mixed`, not `date` - AccDatePickerController hands back a Date object.
    statementDateFrom: yup.mixed().required('From Date is required'),
    statementDateTo: yup.mixed().required('To Date is required'),
    // MultiVoucherAttachment stores an ARRAY, so "picked a file" is a length
    // check, not a truthiness one.
    file: yup
      .array()
      .min(1, 'Statement file is required')
      .required('Statement file is required')
  })
  .test(
    'dateRange',
    '"From Date" is later than "To Date"',
    (values) =>
      !(values?.statementDateFrom && values?.statementDateTo) ||
      new Date(values.statementDateFrom) <= new Date(values.statementDateTo)
  );

/**
 * The read-only GL box beside the Bank Account field - shaped like a field
 * (same label, 33px like the Odoo fields) so the two line up on one row.
 */
const GL_BOX_STYLE = {
  minHeight: '33px',
  backgroundColor: 'var(--table-row-muted-bg)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--odoo-radius, 4px)'
};
/** The values in it - explicit, or they inherit a dim grey in dark mode. */
const GL_VALUE_STYLE = { color: 'var(--text-main)' };

/**
 * The GL account the selected bank account posts to (user, 2026-10-25) -
 * `chartOfAccountCode` / `chartOfAccountName` from the BankAccounts lookup
 * row already in hand, so no extra request. The code (e.g. 10011102005), not
 * `chartOfAccountNo` (100111020000059) - user, 2026-10-27. Read-only, and not part of the form:
 * nothing here is sent with the upload. Server text renders as text nodes.
 *
 * Always rendered, with a placeholder until an account is picked, so the
 * dates below never jump when the GL appears.
 */
const BankAccountGlInfo = ({ account }) => {
  const glCode = account?.chartOfAccountCode;
  const glName = account?.chartOfAccountName;

  let content = (
    <span className="text-muted">Shown once a bank account is selected</span>
  );
  if (account && (glCode || glName)) {
    content = (
      <>
        <span className="fw-semibold" style={GL_VALUE_STYLE}>
          {glCode || '-'}
        </span>
        <span className="text-muted" aria-hidden="true">
          ·
        </span>
        <span className="text-break" style={GL_VALUE_STYLE}>
          {glName || '-'}
        </span>
      </>
    );
  } else if (account) {
    content = (
      <span className="text-warning fw-semibold">
        No GL account is linked to this bank account.
      </span>
    );
  }

  return (
    <>
      <Label label="GL Account" />
      <div
        className="d-flex flex-wrap align-items-center gap-2 px-2 py-1"
        style={GL_BOX_STYLE}
        data-testid="bank-upload-gl-account">
        {content}
      </div>
    </>
  );
};

const INITIAL_VALUES = {
  bankAccountId: '',
  statementDateFrom: null,
  statementDateTo: null,
  file: []
};

/**
 * Bank Reconciliation - route `bank-reconciliation`.
 *
 * Pick a bank account and the statement period, attach the statement (one
 * file), upload - then, from the upload's summary card, Run Reconciliation
 * (`BankReconciliationRun/Start`) on that statement. The run's result shows
 * below the card. Same workspace layout as OTA Reconciliation, without its
 * check step.
 *
 * `BankStatementUpload/Upload` takes bankCode, statementDateFrom,
 * statementDateTo and bankAccountId as QUERY params and only the file in the
 * multipart body (per Swagger), so the request goes through `usePost`'s
 * `withQueryParams` mode.
 */
const BankReconciliation = () => {
  // Upload is Add (0002); Run has its own code, Run Recon (7100) - it was
  // gated on Add too until 2026-10-11.
  //
  // Add also OPENS the page (user, 2026-10-12) - it was View. This page is a
  // workspace, not a list: View alone gave a form whose one action was
  // disabled, and a role with Add but no View was shut out. View (0001) is
  // not used here.
  const { hasAddPermission } = useAccessPermission();
  const { hasPermission: hasRunPermission } = useAccessPermission(
    AccountingComponentCode.RunReconciliation
  );

  const navigate = useNavigate();

  const { TITLE_TEXT, BANK_RECONCILIATION_TITLE_TEXT, UPLOAD_STATEMENT } =
    BREADCRUMB_TEXT.bankReconciliation;

  const { bankAccountOptions, bankAccountsLoading } =
    useBankAccountOptions(hasAddPermission);

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(bankReconciliationSchema),
    defaultValues: INITIAL_VALUES
  });

  const selectedBankAccountId = watch('bankAccountId');

  const selectedBankAccount = useMemo(
    () =>
      bankAccountOptions.find((item) => item?.id === selectedBankAccountId) ??
      null,
    [bankAccountOptions, selectedBankAccountId]
  );

  /**
   * What the last upload reported. The form's file is cleared straight after,
   * so the response is the only record of it.
   */
  const [uploadSummary, setUploadSummary] = useState(null);

  /**
   * The account and period the summarised statement was uploaded FOR - a
   * snapshot taken at submit, not the live form. The run must reconcile the
   * statement on the terms it was uploaded with, and the form stays editable
   * (for the next upload) while the card is on screen; reading the live form
   * at Run time would let an edit there silently change what this run does.
   *
   * The ref carries it from submit to the success callback; the state is what
   * renders.
   */
  const pendingUploadContextRef = useRef(null);
  const [uploadContext, setUploadContext] = useState(null);

  /**
   * The run started from the current upload: its id (to load the stored
   * record) and the raw Start response (for the outcome figures only it
   * reports - see `startOutcome`).
   */
  const [startedRun, setStartedRun] = useState(null);

  const clearRun = () => setStartedRun(null);

  const clearUploadResult = () => {
    setUploadSummary(null);
    setUploadContext(null);
    clearRun();
  };

  const resetForm = () => {
    reset(INITIAL_VALUES);
    clearUploadResult();
  };

  /**
   * A refused upload's or run's reasons, held until the loading dialog has
   * closed. `{ alert, details }` - the alert to show and what to show in it.
   *
   * NOT shown straight from the error callback: `useLoadingSwal` closes its
   * dialog from an effect that runs once the request flag flips false - AFTER
   * that callback - and `Swal.close()` closes whatever dialog is open. Opening
   * the alert in the callback would get it dismissed a tick later, so the
   * refusal would flash and vanish. Same race as OTA Reconciliation's
   * `runError`.
   */
  const [pendingFailure, setPendingFailure] = useState(null);

  /**
   * Keeps the account and period, clears only the file - it has been
   * consumed, and leaving it invites a duplicate upload.
   *
   * The result carries an `imported` flag. The backend reports a refusal as a
   * 400 today, but a 200 that says `imported: false` is routed to the same
   * failure dialog rather than celebrated as a success.
   */
  const onSuccess = (message, data) => {
    if (data?.imported === false) {
      setPendingFailure({
        alert: bankStatementUploadFailureAlert,
        details: toFailureDetails({ message, data })
      });
      return;
    }

    notifySuccess(message || 'Bank statement uploaded successfully');
    // A new statement starts fresh: the previous upload's run (its result
    // panel, and `hasRun`, which hides Run Reconciliation) belongs to that
    // upload. "Upload another" used to clear it, and is commented out
    // (2026-10-10) - without this the new statement could not be run.
    clearRun();
    setUploadSummary(data ?? null);
    setUploadContext(pendingUploadContextRef.current);
    setValue('file', [], { shouldDirty: true });
  };

  /**
   * The form is left exactly as it was - the file included - so the user can
   * fix whatever the reasons name (a different file, a different period) and
   * try again without re-entering anything.
   */
  const onError = (error) => {
    setPendingFailure({
      alert: bankStatementUploadFailureAlert,
      details: toFailureDetails(error?.response?.data)
    });
  };

  const { mutate: uploadStatement, isLoading: uploading } = usePost(
    API.BANK_STATEMENT_UPLOAD,
    onSuccess,
    onError,
    true, // multipart - the file travels in the body
    undefined,
    true // withQueryParams - the four fields travel in the query string
  );

  const onRunSuccess = (message, data) => {
    notifySuccess(message || 'Bank reconciliation run completed');
    setStartedRun({ id: bankRunIdOf(data), raw: data ?? null });
  };

  const onRunError = (error) => {
    setPendingFailure({
      alert: bankRunFailureAlert,
      details: toFailureDetails(error?.response?.data)
    });
  };

  const { mutate: startRun, isLoading: running } = usePost(
    API.BANK_RECON_RUN_START,
    onRunSuccess,
    onRunError
  );

  /**
   * The stored run, always loaded by id - even though Start answers with
   * figures of its own.
   *
   * Start's body is NOT the record the card is built on (confirmed
   * 2026-10-04): the money is nested under `balance`, and it has no
   * `canSubmit`/`submitBlockedReason`, `bankAccountId`, `createdDate`, lookup months
   * or workflow fields. Rendering it directly would drop the "Cannot submit
   * yet" reason and blank half the facts. `BankReconciliationRun/Get/{runId}` is
   * what Bank Run Details reads, so both screens show the same thing.
   */
  const startedRunId = startedRun?.id ?? null;

  const { data: startedRunResponse, isFetching: loadingStartedRun } = useGET(
    `${API.BANK_RECON_RUN_GET}/${startedRunId}`,
    null,
    Boolean(startedRunId)
  );

  const startedRunRecord = startedRunResponse?.data ?? null;

  const refreshStartedRun = useRefreshRun(
    startedRunId,
    uploadContext?.bankAccountId
  );

  /**
   * Re-Run on the result's card (a draft only, 2026-10-14): the answer is a
   * new run, which replaces this one on screen - with what Start reported
   * about it. The same id back means it was re-done in place: refresh it.
   */
  const handleRerun = (newRunId, data) => {
    setStartedRun({ id: newRunId ?? startedRunId, raw: data ?? null });
    if (!newRunId || newRunId === startedRunId) refreshStartedRun();
  };

  /**
   * What THIS Start did, which the stored record does not say: carried items
   * opened/closed and earlier draft runs replaced. Only Start reports them,
   * so they ride along with the record as extra facts. A replaced draft is
   * also called out - it is why an earlier draft run for the account is no
   * longer in Run History.
   */
  const startOutcome = useMemo(() => {
    const raw = startedRun?.raw;
    if (!raw) return { facts: [], notice: null };

    const count = (value) =>
      typeof value === 'number' ? value.toLocaleString() : '-';

    const replaced = raw?.replacedDraftRuns;

    return {
      facts: [
        {
          label: 'Carried Items Opened',
          value: count(raw?.carriedItemsOpened)
        },
        {
          label: 'Carried Items Closed',
          value: count(raw?.carriedItemsClosed)
        },
        { label: 'Replaced Draft Runs', value: count(replaced) }
      ],
      notice:
        typeof replaced === 'number' && replaced > 0
          ? `This run replaced ${replaced.toLocaleString()} earlier draft run${replaced === 1 ? '' : 's'}.`
          : null
    };
  }, [startedRun]);

  useLoadingSwal(
    uploading || running,
    uploading ? 'Uploading Bank Statement' : 'Running Bank Reconciliation'
  );

  /**
   * Shows the held refusal once the loader is gone.
   *
   * Declared AFTER `useLoadingSwal` on purpose: effects run in declaration
   * order, so the loader has already closed by the time this opens the alert.
   * Swapping the two would reintroduce the dismissal race on `pendingFailure`.
   */
  useEffect(() => {
    if (uploading || running || !pendingFailure) return;

    pendingFailure.alert(pendingFailure.details);
    setPendingFailure(null);
  }, [uploading, running, pendingFailure]);

  /**
   * Starts reconciliation on the summarised statement.
   *
   * The payload is exactly the four keys Swagger's
   * BankReconciliationRunRequestDto declares - it is
   * `additionalProperties: false`. The period is the upload's own date range
   * (`yyyy-MM-dd`, snapshotted at submit), falling back to the dates the
   * upload result echoes; a period that is still missing is omitted rather
   * than sent as '' (both are optional, and '' would not bind as a date).
   */
  const handleRun = async () => {
    const bankStatementUploadId = uploadSummary?.bankStatementUploadId;
    const bankAccountId = uploadContext?.bankAccountId;
    if (!bankStatementUploadId || !bankAccountId) return;

    const periodFrom =
      uploadContext?.periodFrom || formatDate(uploadSummary?.statementDateFrom);
    const periodTo =
      uploadContext?.periodTo || formatDate(uploadSummary?.statementDateTo);

    const { isConfirmed } = await bankReconciliationRunConfirmation({
      bankAccountLabel: uploadContext?.bankAccountLabel,
      periodLabel: [periodFrom, periodTo]
        .map((value) => dateFormatter(value))
        .filter(Boolean)
        .join(' to ')
    });
    if (!isConfirmed) return;

    clearRun();
    startRun({
      bankAccountId,
      bankStatementUploadId,
      ...(periodFrom ? { periodFrom } : {}),
      ...(periodTo ? { periodTo } : {})
    });
  };

  const onSubmit = (formData) => {
    /**
     * `bankCode` is the selected account's `bankShortName`. Required by the
     * endpoint, so a row without one is stopped here with a reason instead of
     * coming back as a 400.
     */
    const bankCode = selectedBankAccount?.bankShortName?.trim();
    if (!bankCode) {
      notifyError(
        'The selected bank account has no bank short name - set one on the bank first'
      );
      return;
    }

    const file = formData?.file?.[0]?.file ?? null;
    if (!file) return;

    // A previous upload's figures - and the run started from it - must not
    // sit under a new one as though they described it.
    clearUploadResult();

    pendingUploadContextRef.current = {
      bankAccountId: formData?.bankAccountId,
      bankAccountLabel: selectedBankAccount?.name ?? '',
      periodFrom: formatDate(formData?.statementDateFrom),
      periodTo: formatDate(formData?.statementDateTo)
    };

    const body = new FormData();
    body.append('file', file);

    uploadStatement({
      body,
      params: {
        bankCode,
        // `yyyy-MM-dd`, read from the local calendar - an ISO string would
        // shift the day for anyone east of UTC.
        statementDateFrom: formatDate(formData?.statementDateFrom),
        statementDateTo: formatDate(formData?.statementDateTo),
        bankAccountId: formData?.bankAccountId
      }
    });
  };

  /**
   * The run started from this upload: the record once it is known, a spinner
   * while it is fetched, and - if Start answered with neither a record nor an
   * id - a pointer to Run History instead of an empty space.
   */
  const renderRunResult = () => {
    if (startedRunRecord) {
      const runId = bankRunIdOf(startedRunRecord) ?? startedRunId;
      return (
        <>
          <BankRunSummaryCard
            className="mt-4 p-3"
            run={startedRunRecord}
            extraFacts={startOutcome.facts}
            notice={startOutcome.notice}
            // A cancelled run's result goes, and Run Reconciliation comes back
            // for the statement (user, 2026-10-12).
            onCancelled={clearRun}
            onRerun={handleRerun}
            actions={
              <>
                {/* {bankRunIdOf(startedRunRecord) && (
                  <Button
                    type="button"
                    variant="outline-primary"
                    size="sm"
                    onClick={() =>
                      navigate(
                        `/bank-run-history/${bankRunIdOf(startedRunRecord)}/details`
                      )
                    }>
                    Open Run Details
                  </Button>
                )} */}
                <Button
                  type="button"
                  variant="outline-secondary"
                  size="sm"
                  onClick={clearRun}>
                  Dismiss
                </Button>
              </>
            }
          />

          {/* Lines need the run's id; without one there is nothing to page. */}
          {runId && <BankRunBucketTabs runId={runId} run={startedRunRecord} />}
        </>
      );
    }

    if (loadingStartedRun) {
      return (
        <div className="mt-4">
          <Loading />
        </div>
      );
    }

    return (
      <div className="d-flex flex-wrap align-items-center gap-2 mt-3">
        <span className="text-muted fs-12">
          The reconciliation run was started, but its result could not be loaded
          here.
        </span>
        <Button
          type="button"
          variant="outline-primary"
          size="sm"
          onClick={() => navigate('/bank-run-history')}>
          Open Run History
        </Button>
      </div>
    );
  };

  if (!hasAddPermission) {
    return (
      <>
        <AccPageTitle
          motherMenu={TITLE_TEXT}
          activeMenu={BANK_RECONCILIATION_TITLE_TEXT}
        />
        <UnauthorizedError />
      </>
    );
  }

  return (
    <>
      <AccPageTitle
        motherMenu={TITLE_TEXT}
        activeMenu={BANK_RECONCILIATION_TITLE_TEXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header border-bottom">
              <h4 className="card-title mb-0">{UPLOAD_STATEMENT}</h4>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* Left block, a 2 x 2 grid (user, 2026-10-25):
                      Bank Account | GL Account
                      From Date    | To Date
                    with Upload Statement beside the block (md+) or under it.
                    Where the block is too narrow for two across - phone, and
                    md where it is half the card - Bank Account and GL Account
                    stack; the dates always stay side by side. */}
                <div className="row g-2">
                  <div className="col-12 col-md-6 col-xl-8">
                    <div className="row g-2">
                      <div className="col-12 col-sm-6 col-md-12 col-lg-6">
                        <CommonInputFields
                          name="bankAccountId"
                          label="Bank Account"
                          type="searchableDropdown"
                          options={bankAccountOptions}
                          labelKey="name"
                          valueKey="id"
                          isLoading={bankAccountsLoading}
                          isClearable={true}
                          optionMaxWidth="400px"
                          required={true}
                          floatingLabel
                          noBottomMargin
                          errors={errors}
                          control={control}
                        />
                      </div>

                      {/* The selected account's GL, read-only (user,
                          2026-10-25). */}
                      <div className="col-12 col-sm-6 col-md-12 col-lg-6">
                        <BankAccountGlInfo account={selectedBankAccount} />
                      </div>

                      <div className="col-6">
                        <CommonInputFields
                          name="statementDateFrom"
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

                      <div className="col-6">
                        <CommonInputFields
                          name="statementDateTo"
                          label="To Date"
                          type="datePicker"
                          canEdit
                          // Calendar-only guard; a typed date bypasses it, so
                          // the schema checks the pair as well.
                          min={getValues('statementDateFrom') ?? undefined}
                          required={true}
                          floatingLabel
                          noBottomMargin
                          errors={errors}
                          control={control}
                        />
                      </div>
                    </div>

                    {/* The from/to comparison is a schema-level .test(), so
                        its message lands on the ROOT path rather than on
                        either date field - it has to be rendered explicitly,
                        here under the dates it is about. */}
                    {errors?.['']?.message && (
                      <p className="text-danger m-0 mt-2">
                        {errors?.['']?.message}
                      </p>
                    )}
                  </div>

                  <div className="col-12 col-md-6 col-xl-4">
                    <Label label="Upload Statement" required={true} />
                    <MultiVoucherAttachment
                      control={control}
                      name="file"
                      fileType={STATEMENT_FILE_TYPES}
                      // One statement per upload, enforced two ways: no
                      // multi-select in the dialog, and a cap on what the
                      // field holds (two separate drops would otherwise
                      // accumulate, since onDrop appends).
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
                </div>

                <div className="d-flex flex-wrap justify-content-end gap-3 mt-3">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={uploading || running}
                    onClick={resetForm}>
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={uploading || running || !hasAddPermission}>
                    {uploading ? 'Uploading...' : 'Upload'}
                  </Button>
                </div>
              </form>

              {/* The snapshot's label, not the live dropdown - the card
                  describes the account the statement was uploaded FOR. */}
              <BankUploadSummaryCard
                summary={uploadSummary}
                bankAccountLabel={uploadContext?.bankAccountLabel}
                onDismiss={clearUploadResult}
                onRun={hasRunPermission ? handleRun : undefined}
                running={running}
                hasRun={Boolean(startedRun)}
              />

              {startedRun && renderRunResult()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankReconciliation;
