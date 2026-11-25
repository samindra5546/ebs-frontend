// --- third-party packages ---
import { useMemo, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import CreatedVoucherNo from '@reconciliation/components/CreatedVoucherNo';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import ResolveStepTimeline, {
  STEP_STATE
} from '@reconciliation/components/ResolveStepTimeline';
import SettlementAccountField from '@reconciliation/components/SettlementAccountField';
import usePost from '@reconciliation/hooks/use-post.hook';
import { createdVouchersAlert } from '@reconciliation/Utils/alerts';
import {
  RESOLUTION,
  groupTotalsDiffer,
  lineReferenceOf,
  rectifyTransMasterIdsOf
} from '@reconciliation/Utils/bankReconLines';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';
import {
  RESOLVE_PANEL_STYLE,
  RESOLVE_TEXT_MAX,
  SETTLEMENT_ACCOUNT_DEFAULTS,
  SETTLEMENT_ACCOUNT_SCHEMA,
  settlementAccountPayload,
  trimmedText
} from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

const ENDPOINT_BY_RESOLUTION = {
  [RESOLUTION.CHOOSE_GL]: API.BANK_RECON_RESOLVE_CHOOSE_GL,
  [RESOLUTION.RECTIFY]: API.BANK_RECON_RESOLVE_RECTIFY,
  [RESOLUTION.ACCEPT_GROUP]: API.BANK_RECON_RESOLVE_ACCEPT_GROUP,
  [RESOLUTION.CREATE_VOUCHER]: API.BANK_RECON_RESOLVE_CREATE_VOUCHER,
  [RESOLUTION.RECTIFY_AND_CREATE]: API.BANK_RECON_RESOLVE_RECTIFY_AND_CREATE
};

const COPY = {
  [RESOLUTION.CHOOSE_GL]: {
    title: 'Choose GL Entry',
    submit: 'Choose This Entry'
  },
  [RESOLUTION.RECTIFY]: { title: 'Rectify Mismatch', submit: 'Rectify' },
  [RESOLUTION.ACCEPT_GROUP]: { title: 'Accept Group', submit: 'Accept Group' },
  [RESOLUTION.CREATE_VOUCHER]: {
    title: 'Create Voucher for the Gap',
    submit: 'Create Voucher'
  },
  [RESOLUTION.RECTIFY_AND_CREATE]: {
    title: 'Rectify & Create Voucher',
    submit: 'Rectify & Create Voucher'
  }
};

/**
 * One schema per resolution: only the fields that request sends.
 * `voucherCreated` - the gap voucher already exists, so only the AcceptGroup
 * step is left and there is no account to choose.
 * `rectified` - the line is rectified, so only its voucher is left.
 */
const schemaFor = (
  resolution,
  { voucherCreated = false, rectified = false, choosesRectifyGl = false } = {}
) => {
  switch (resolution) {
    case RESOLUTION.CHOOSE_GL:
      return yup.object({
        runLineGlId: yup.string().required('Choose one GL entry'),
        // Deliberately no default: reversing vouchers is a ledger change,
        // so the user states it every time rather than inheriting a guess.
        reverseOthers: yup
          .boolean()
          .typeError('Choose Yes or No')
          .required('Choose Yes or No'),
        remark: trimmedText('Remark', { required: true })
      });
    case RESOLUTION.RECTIFY:
      // Two user steps (user, 2026-10-10). Step 1 (Rectify): reason required.
      // Step 2 (the voucher for the difference): an account (+ its sub
      // ledger for a recon GL), remark optional as the CreateVoucher DTO
      // allows.
      return rectified
        ? yup.object({
            ...SETTLEMENT_ACCOUNT_SCHEMA,
            remark: trimmedText('Remark', { required: false })
          })
        : yup.object({
            // The GL entry Rectify reverses - its transNo is sent (user,
            // 2026-11-24). Only asked when the line has an entry to reverse.
            ...(choosesRectifyGl
              ? {
                  rectifyGlId: yup
                    .string()
                    .required('Choose the GL entry to reverse')
                }
              : {}),
            reason: trimmedText('Reason', { required: true })
          });
    case RESOLUTION.ACCEPT_GROUP:
      return yup.object({ remark: trimmedText('Remark', { required: true }) });
    case RESOLUTION.CREATE_VOUCHER:
      // Two user steps. Step 1 (the voucher): an account to post against
      // (+ its sub ledger for a recon GL), remark optional as the
      // CreateVoucher DTO allows. Step 2 (Accept Group): remark mandatory,
      // the user's rule for every AcceptGroup.
      return voucherCreated
        ? yup.object({ remark: trimmedText('Remark', { required: true }) })
        : yup.object({
            ...SETTLEMENT_ACCOUNT_SCHEMA,
            remark: trimmedText('Remark', { required: false })
          });
    case RESOLUTION.RECTIFY_AND_CREATE:
      // One request (user, 2026-11-25): an account to post against; reason
      // and remark optional, as RectifyAndCreateRequestDto has them. The
      // account list leaves out sub-ledger accounts (the DTO has no
      // subGlId), so SETTLEMENT_ACCOUNT_SCHEMA's sub ledger rule never fires.
      return yup.object({
        ...SETTLEMENT_ACCOUNT_SCHEMA,
        reason: trimmedText('Reason', { required: false }),
        remark: trimmedText('Remark', { required: false })
      });
    default:
      return yup.object({});
  }
};

/** A GL entry's signed amount, as "1,000.00 Dr" / "56.00 Cr". */
const glAmountLabel = (gl) => {
  const amount = parseFloat(gl?.drCrAmount);
  if (Number.isNaN(amount)) return '';
  // Positive = GL debit, negative = GL credit (see BankRunPairedLines).
  return `${amountFormatter(Math.abs(amount))} ${amount >= 0 ? 'Dr' : 'Cr'}`;
};

/** The GL entry as two lines: number · date · amount, then its narration. */
const GlEntrySummary = ({ gl }) => (
  <>
    <div className="fw-semibold">
      {[gl?.transNo, dateFormatter(gl?.transDate), glAmountLabel(gl)]
        .filter(Boolean)
        .join(' · ')}
    </div>
    {gl?.genParticular && (
      <div className="fs-12 text-muted text-break">{gl.genParticular}</div>
    )}
  </>
);

/** Why a GL entry cannot be picked for Rectify. */
const unpickableNote = (gl) => {
  if (!gl?.isReversed) return 'No voucher number - cannot be reversed here.';
  return gl?.reversalTransNo
    ? `Already reversed by ${gl.reversalTransNo}.`
    : 'Already reversed.';
};

/**
 * The line's GL entries as radio cards - each card is the label of its radio,
 * so the whole card is clickable. One Controller for the list. Entries in
 * `disabledIds` are shown but cannot be picked.
 */
const GlEntryChoice = ({
  name,
  legend,
  glLines,
  control,
  errors,
  saving,
  disabledIds = null,
  hint = null
}) => (
  <fieldset className="mb-3">
    <legend className="fs-6 fw-semibold mb-2">
      {legend} <span className="text-danger">*</span>
    </legend>
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div
          className="d-flex flex-column gap-2"
          role="radiogroup"
          aria-label={legend}>
          {glLines.map((gl) => {
            const unavailable = saving || Boolean(disabledIds?.has(gl.id));
            return (
              <label
                key={gl.id}
                htmlFor={`${name}-${gl.id}`}
                className="rounded p-2 d-flex gap-2 align-items-start"
                style={{
                  ...RESOLVE_PANEL_STYLE,
                  cursor: unavailable ? 'default' : 'pointer',
                  ...(disabledIds?.has(gl.id) ? { opacity: 0.6 } : {}),
                  ...(field.value === gl.id
                    ? { borderColor: 'var(--primary)' }
                    : {})
                }}>
                <Form.Check
                  type="radio"
                  id={`${name}-${gl.id}`}
                  name={field.name}
                  className="mt-1"
                  checked={field.value === gl.id}
                  disabled={unavailable}
                  onChange={() => field.onChange(gl.id)}
                  onBlur={field.onBlur}
                />
                <span>
                  <GlEntrySummary gl={gl} />
                  {disabledIds?.has(gl.id) && (
                    <div className="fs-12 text-muted">{unpickableNote(gl)}</div>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      )}
    />
    {hint && <small className="text-muted d-block mt-1">{hint}</small>}
    {errors?.[name]?.message && (
      <small className="text-danger">{errors[name].message}</small>
    )}
  </fieldset>
);

/**
 * The line's group: how many bank lines and GL entries, their totals, and the
 * gap between them. From the group fields the backend sends; when absent,
 * from the line's own amount against its GL entries. Absolute values - the GL
 * amount carries a sign for its side, the bank amount does not.
 */
const groupFigures = (line) => {
  const glLines = Array.isArray(line?.glLines) ? line.glLines : [];
  const bankTotal =
    line?.groupBankTotal ?? Math.abs(parseFloat(line?.amount) || 0);
  const glTotal =
    line?.groupGlTotal ??
    glLines.reduce(
      (sum, gl) => sum + Math.abs(parseFloat(gl?.drCrAmount) || 0),
      0
    );
  return {
    bankCount: line?.groupLineCount ?? 1,
    glCount: line?.groupGlCount ?? glLines.length,
    bankTotal,
    glTotal,
    gap: Math.abs(
      Math.abs(parseFloat(bankTotal) || 0) - Math.abs(parseFloat(glTotal) || 0)
    )
  };
};

/**
 * The gap CreateVoucher posts, as an amount: the GROUP's gap, once (backend,
 * 2026-10-10 - a group resolves as one, any member naming it). This replaced
 * the 2026-10-08 answer that each bank line of a group posts its own share,
 * which is why no figure used to be shown for a group of several lines.
 * `differenceOnly: true` keeps it to the gap - 1.00 for 10.00 against 9.00,
 * not the 10.00, which the UI says outright.
 */
const groupGapLabel = (line) => amountFormatter(groupFigures(line).gap);

/**
 * The gap voucher's number from CreateVoucher's answer - `data` is that line's
 * entry (`{ runLineId, created, createdVoucherNo, ... }`, 2026-10-10), read
 * from a one-entry array the same way in case it comes back as one.
 */
const createdVoucherNoFrom = (data, lineId) => {
  const entry = Array.isArray(data)
    ? (data.find((item) => item?.runLineId === lineId) ?? data[0])
    : data;
  return entry?.createdVoucherNo ?? '';
};

/** Step 1's note that the voucher step will offer suggestions. */
const ReferenceSuggestionNote = ({ reference }) => (
  <>
    {' '}
    - the GL lines under reference{' '}
    <span className="fw-semibold">{reference}</span> are offered as suggestions
  </>
);

/** " (45,000.00)" after "the line's full amount" - nothing when unknown. */
const RectifyAmount = ({ amount }) =>
  amount ? (
    <>
      {' '}
      (<span className="fw-semibold">{amount}</span>)
    </>
  ) : null;

/** Step 2's hint, when the suggestion dropdown is shown. */
const PICK_SUGGESTION_TEXT =
  " - pick a GL line under its reference to use that line's account, or any account below";

/**
 * The reference Rectify answers with - `data.reference` (confirmed from a real
 * answer, 2026-11-24: `{ id, rowOrder, amount, reference, bucket,
 * resolvedAction: "Rectified", ... }`). The other names are a fallback only;
 * `null` keeps the line's own.
 */
const rectifiedReferenceOf = (data) => {
  const entry = Array.isArray(data) ? data[0] : data;
  const reference =
    entry?.reference ?? entry?.normalizedReference ?? entry?.referenceCode;
  return typeof reference === 'string' && reference.trim()
    ? reference.trim()
    : null;
};

/** Bank total vs GL total for the line's group, with the gap if any. */
/**
 * Why a GL entry is NOT in RectifyAndCreate's request - nothing when it is.
 */
const NotReversedNote = ({ gl, sentIds }) => {
  if (sentIds.includes(String(gl?.transactionMasterId))) return null;
  const why = gl?.isReversed
    ? `Already reversed${gl?.reversalTransNo ? ` by ${gl.reversalTransNo}` : ''} - not reversed again.`
    : 'No voucher to reverse - left as it is.';
  return <div className="fs-12 text-muted mt-1">{why}</div>;
};

const GroupTotals = ({ line }) => {
  const { bankCount, glCount, bankTotal, glTotal, gap } = groupFigures(line);

  return (
    <div className="d-flex flex-wrap gap-3 fs-12">
      {/* With several bank lines these are the GROUP's figures - said so,
          since a line's own voucher does not post the group gap. */}
      {bankCount > 1 && <span className="fw-semibold">Group totals:</span>}
      <span>
        Bank: <span className="fw-semibold">{bankCount}</span> line
        {bankCount === 1 ? '' : 's'} ·{' '}
        <span className="fw-semibold">{amountFormatter(bankTotal)}</span>
      </span>
      <span>
        GL: <span className="fw-semibold">{glCount}</span>{' '}
        {glCount === 1 ? 'entry' : 'entries'} ·{' '}
        <span className="fw-semibold">{amountFormatter(glTotal)}</span>
      </span>
      {groupTotalsDiffer(line) && (
        <span className="text-danger fw-semibold">
          Gap: {amountFormatter(gap)}
        </span>
      )}
    </div>
  );
};

/**
 * Resolves one Mismatched line, shaped by HOW it has to be resolved (see
 * `resolutionFor`): pick one of several GL candidates, rectify then create
 * the voucher for the difference, accept a group, or create the gap voucher
 * then accept the group.
 *
 * Mounted only while open, so every opening starts from a clean form. A
 * refusal is shown inside it (ResolveFailureAlert).
 */
const BankResolveLineModal = ({
  line,
  resolution,
  // The run record - its bank account scopes the settlement accounts
  // CreateVoucher can post against.
  run,
  // The step left when the line's first step is already done
  // (pendingStepFor) - the modal then opens on it.
  pendingStep = null,
  // A group's lines (reasons 4, 5, 6 - `{ key, lines }`): the modal then
  // resolves the whole group. `line` is its first member, the one sent.
  group = null,
  onClose,
  onResolved
}) => {
  const copy = COPY[resolution] ?? { title: 'Resolve', submit: 'Resolve' };

  /** The bank lines being resolved - the group's, or just this one. */
  const members = useMemo(
    () => (group?.lines?.length ? group.lines : [line]),
    [group, line]
  );
  const isGroup = Boolean(group?.lines?.length);

  // A group's GL entries come on ONE member only (the first) - the backend
  // does not repeat them - so they are taken from whichever carries them.
  const glLines = useMemo(
    () =>
      members.find(
        (member) => Array.isArray(member?.glLines) && member.glLines.length
      )?.glLines ?? [],
    [members]
  );

  /**
   * The entries Rectify can reverse: not already reversed, and with a voucher
   * number - Rectify names the entry by its transNo (user, 2026-11-24).
   */
  const unrectifiableGlIds = useMemo(
    () =>
      new Set(
        glLines
          .filter((gl) => gl?.isReversed || !gl?.transNo)
          .map((gl) => gl?.id)
      ),
    [glLines]
  );
  const rectifiableGlLines = glLines.filter(
    (gl) => !unrectifiableGlIds.has(gl?.id)
  );

  /**
   * The auto-filled reason for ChooseGlEntry: the backend's own description
   * of the mismatch. It seeds the read-only Reason field, but the payload is
   * built from THIS value, never read back from the input.
   */
  const autoReason = (line?.mismatchDescription ?? '').slice(
    0,
    RESOLVE_TEXT_MAX
  );

  const isCreateVoucher = resolution === RESOLUTION.CREATE_VOUCHER;

  /**
   * Has the gap voucher been created yet? CreateVoucher is step 1 of 2 and
   * AcceptGroup step 2 - if step 2 fails, re-sending step 1 would post a
   * SECOND voucher, so once step 1 has succeeded only step 2 is ever retried.
   * Seeded from the line's own `createdVoucherId` (the backend stamps it on
   * that line only - 2026-10-08), so reopening the modal for a line whose
   * voucher already exists goes straight to step 2.
   */
  // A group's voucher may be stamped on the member it was sent for only, so
  // ANY member carrying one counts.
  const [voucherCreated, setVoucherCreated] = useState(
    isCreateVoucher && members.some((member) => member?.createdVoucherId)
  );

  /**
   * The gap voucher's number, for the user to copy (user, 2026-10-10): from
   * CreateVoucher's answer, or - reopened on step 2 - the line's own
   * `createdVoucherNo`, which Lines rows carry beside `createdVoucherId`.
   */
  const [voucherNo, setVoucherNo] = useState(
    isCreateVoucher
      ? (members.find((member) => member?.createdVoucherNo)?.createdVoucherNo ??
          '')
      : ''
  );

  const gapAmount = groupGapLabel(line);

  const isRectify = resolution === RESOLUTION.RECTIFY;

  const isRectifyAndCreate = resolution === RESOLUTION.RECTIFY_AND_CREATE;

  /** The vouchers RectifyAndCreate reverses - every GL entry's, none kept. */
  const rectifyTransMasterIds = useMemo(
    () => rectifyTransMasterIdsOf(glLines),
    [glLines]
  );
  const nothingToRectify = isRectifyAndCreate && !rectifyTransMasterIds.length;

  /**
   * Has the line been rectified yet? Rectify is step 1 of 2 and CreateVoucher
   * for the difference step 2 (user, 2026-10-10) - once step 1 has succeeded
   * only step 2 is ever sent. Seeded from the table's pendingStep, so a line
   * already rectified opens straight on step 2.
   */
  const [rectified, setRectified] = useState(
    isRectify && pendingStep === RESOLUTION.CREATE_VOUCHER
  );

  /**
   * What Rectify's voucher posts: the line's FULL bank amount. Rectify
   * reverses the wrong GL entry, so nothing is left on the GL side to net off
   * - seen on dev 2026-10-10: row 37 (bank 170,000.00, GL 165,000.00) was
   * rectified ("The wrong GL entry 2401-09-26-JE-100 (165,000.00) was
   * reversed by 2522-09-26-JE-100. Post a voucher for 170,000.00 ...") and its
   * voucher 2523-09-26-JE-100 posted 170,000.00, not the 5,000.00 gap. The
   * same holds for Direction differs (the wrong-side entry is reversed).
   */
  const rectifyAmount =
    isRectify && line?.amount != null && line?.amount !== ''
      ? amountFormatter(line.amount)
      : null;

  /**
   * The reference the voucher's account suggestions are looked up by - EVERY
   * Create Voucher offers them (user, 2026-11-24). After Rectify it is
   * Rectify's answer once it arrives; otherwise - and when the modal reopens
   * on step 2 - the line's own (a group's: the member sent). No reference, no
   * suggestions.
   */
  const [reference, setReference] = useState(lineReferenceOf(line));

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    // Re-read on every render, so it follows `voucherCreated` / `rectified`.
    resolver: yupResolver(
      schemaFor(resolution, {
        voucherCreated,
        rectified,
        choosesRectifyGl: glLines.length > 0
      })
    ),
    defaultValues: {
      runLineGlId: '',
      // The GL entry Rectify reverses - picked for the user when it is the
      // only one that can be.
      rectifyGlId:
        rectifiableGlLines.length === 1 ? rectifiableGlLines[0].id : '',
      reverseOthers: undefined,
      ...SETTLEMENT_ACCOUNT_DEFAULTS,
      reason: '',
      remark: '',
      // Display only - not in any schema, not in any payload.
      reasonDisplay: autoReason,
      // The picked GL line suggestion (SettlementAccountField) - display
      // only too; the account it fills is `chartOfAccountId`.
      suggestedGlLineId: ''
    }
  });

  const chosenGlId = useWatch({ control, name: 'runLineGlId' });

  const [failure, setFailure] = useState(null);

  /** The remark AcceptGroup will carry - captured at submit. */
  const acceptRemarkRef = useRef('');

  const finish = (message, fallback) => {
    notifySuccess(message || fallback);
    onResolved?.();
    onClose();
  };

  /**
   * A two-step resolution is finished: the success dialog carries the
   * voucher's number to copy, like the voucher screens' popup. Opened a beat
   * after the modal closes, so the closing modal cannot pull focus back from
   * it. A toast when there is no number to show.
   *
   * @param number the voucher number
   * @param amount what the voucher was for ("Gap 537.00"), if known
   */
  const finishWithVoucher = (message, { fallback, number, amount = '' }) => {
    if (!number) {
      finish(message, fallback);
      return;
    }
    onResolved?.();
    onClose();
    setTimeout(
      () =>
        createdVouchersAlert({
          title: message || fallback,
          vouchers: [
            {
              voucherNo: number,
              detail: [
                line?.rowOrder != null ? `Row ${line.rowOrder}` : '',
                line?.bankReference ? `Ref. ${line.bankReference}` : '',
                amount
              ]
                .filter(Boolean)
                .join(' · ')
            }
          ]
        }),
      100
    );
  };

  /**
   * Step 2 of Create Voucher. Its failure is reported as such - the voucher
   * EXISTS at this point - and the run is refreshed so the screen reflects it.
   */
  const { mutate: acceptGroup, isLoading: accepting } = usePost(
    API.BANK_RECON_RESOLVE_ACCEPT_GROUP,
    (message) =>
      finishWithVoucher(message, {
        fallback: 'Voucher created and group accepted',
        number: voucherNo,
        amount: gapAmount ? `Gap ${gapAmount}` : ''
      }),
    (error) => {
      setFailure({
        ...toFailureDetails(error?.response?.data),
        afterVoucher: true
      });
      onResolved?.();
    }
  );

  const startAcceptGroup = () =>
    acceptGroup({ runLineId: line.id, remark: acceptRemarkRef.current });

  /**
   * Step 2 of Rectify: the voucher for the difference. Its failure is
   * reported as such - the line IS rectified at this point - and only this
   * step is retried.
   */
  const { mutate: createDifferenceVoucher, isLoading: creatingVoucher } =
    usePost(
      API.BANK_RECON_RESOLVE_CREATE_VOUCHER,
      (message, data) =>
        finishWithVoucher(message, {
          fallback: 'Voucher for the difference created',
          number: createdVoucherNoFrom(data, line.id),
          amount: rectifyAmount ? `Amount ${rectifyAmount}` : ''
        }),
      (error) => {
        setFailure({
          ...toFailureDetails(error?.response?.data),
          afterRectify: true
        });
        onResolved?.();
      }
    );

  const onSuccess = (message, data) => {
    /**
     * Create Voucher is two USER steps (user, 2026-10-07): the voucher is in,
     * and accepting the group is the user's call - NOT sent automatically.
     * The modal stays open on step 2; the run is refreshed now, since a
     * voucher was posted whatever the user decides next.
     */
    if (isCreateVoucher) {
      notifySuccess(message || 'Voucher for the gap created');
      setVoucherNo(createdVoucherNoFrom(data, line.id));
      setVoucherCreated(true);
      onResolved?.();
      return;
    }
    /**
     * Rectify is two user steps too (user, 2026-10-10): the line is
     * rectified, and the voucher for the difference comes next. The modal
     * stays open on step 2; the run is refreshed now, since the line changed.
     */
    if (isRectify) {
      notifySuccess(message || 'The line was rectified');
      setReference((current) => rectifiedReferenceOf(data) ?? current);
      setRectified(true);
      onResolved?.();
      return;
    }
    // One request did both (user, 2026-11-25) - nothing is left to do.
    if (isRectifyAndCreate) {
      finishWithVoucher(message, {
        fallback: 'GL entries reversed and voucher created',
        number: createdVoucherNoFrom(data, line.id),
        amount: `Amount ${amountFormatter(groupFigures(line).bankTotal)}`
      });
      return;
    }
    finish(message, 'The line was resolved');
  };

  const onError = (error) => {
    setFailure(toFailureDetails(error?.response?.data));
    // A refusal such as "That line has already been resolved." means the
    // screen is stale - refresh the run so the row shows its real state.
    onResolved?.();
  };

  const { mutate: resolve, isLoading: resolvingRequest } = usePost(
    ENDPOINT_BY_RESOLUTION[resolution],
    onSuccess,
    onError
  );

  const saving = resolvingRequest || accepting || creatingVoucher;

  /** Exactly the keys each DTO declares - they reject anything else. */
  const buildPayload = (values) => {
    switch (resolution) {
      case RESOLUTION.CHOOSE_GL:
        return {
          runLineId: line.id,
          runLineGlId: values.runLineGlId,
          reverseOthers: values.reverseOthers,
          reason: autoReason,
          remark: values.remark.trim()
        };
      case RESOLUTION.RECTIFY: {
        // The entry to reverse, by its voucher number (user, 2026-11-24) -
        // a reference shared by several entries is refused without it.
        const transNo = glLines.find(
          (gl) => gl?.id === values.rectifyGlId
        )?.transNo;
        return {
          runLineId: line.id,
          reason: values.reason.trim(),
          ...(transNo ? { transNo } : {})
        };
      }
      case RESOLUTION.ACCEPT_GROUP:
        return { runLineId: line.id, remark: values.remark.trim() };
      case RESOLUTION.CREATE_VOUCHER: {
        const remark = values.remark?.trim();
        return {
          runLineId: line.id,
          ...settlementAccountPayload(values),
          // The GAP only (backend, 2026-10-07) - never the whole line.
          differenceOnly: true,
          ...(remark ? { remark } : {})
        };
      }
      case RESOLUTION.RECTIFY_AND_CREATE: {
        const reason = values.reason?.trim();
        const remark = values.remark?.trim();
        // Exactly the DTO's keys: no subGlId, no differenceOnly.
        return {
          runLineId: line.id,
          rectifyTransMasterId: rectifyTransMasterIds,
          chartOfAccountId: values.chartOfAccountId,
          ...(reason ? { reason } : {}),
          ...(remark ? { remark } : {})
        };
      }
      default:
        return null;
    }
  };

  const onSubmit = (values) => {
    setFailure(null);

    // Already rectified - only the voucher is left. Never re-send Rectify.
    if (isRectify && rectified) {
      const remark = values.remark?.trim();
      createDifferenceVoucher({
        runLineId: line.id,
        ...settlementAccountPayload(values),
        // As for the gap voucher. After Rectify has reversed the wrong GL
        // entry, the difference IS the full bank amount - the request that
        // posted 2523-09-26-JE-100 for 170,000.00 (see rectifyAmount).
        differenceOnly: true,
        ...(remark ? { remark } : {})
      });
      return;
    }

    if (isCreateVoucher) {
      acceptRemarkRef.current = values.remark?.trim() ?? '';
      // The voucher already exists - only step 2 is left. Never re-post it.
      if (voucherCreated) {
        startAcceptGroup();
        return;
      }
    }

    const payload = buildPayload(values);
    if (!payload) return;
    resolve(payload);
  };

  /** What the submit button does next - and, while busy, which step runs. */
  let submitLabel = copy.submit;
  if (resolvingRequest) {
    submitLabel = 'Saving...';
    if (isCreateVoucher) submitLabel = 'Creating voucher...';
    if (isRectify) submitLabel = 'Rectifying...';
    if (isRectifyAndCreate) submitLabel = 'Rectifying and creating...';
  } else if (accepting) {
    submitLabel = 'Accepting group...';
  } else if (creatingVoucher) {
    submitLabel = 'Creating voucher...';
  } else if (isCreateVoucher && voucherCreated) {
    submitLabel = failure?.afterVoucher ? 'Retry Accept Group' : 'Accept Group';
  } else if (isRectify && rectified) {
    submitLabel = failure?.afterRectify
      ? 'Retry Create Voucher'
      : 'Create Voucher';
  }

  /** The other candidates, which "reverse others" would reverse. */
  const otherCandidates = glLines.filter((gl) => gl?.id !== chosenGlId);

  return (
    <CommonModal
      show={true}
      onClose={saving ? undefined : onClose}
      size="lg"
      title={copy.title}
      showCloseButton={!saving}
      testId="bank-resolve-modal">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* The bank line(s) being resolved, and why it is a mismatch. */}
        <div className="rounded p-2 mb-3" style={RESOLVE_PANEL_STYLE}>
          {isGroup && (
            <div className="fs-12 fw-semibold mb-1">
              Group {group.key} · {members.length} bank line
              {members.length === 1 ? '' : 's'}
            </div>
          )}
          {members.map((member) => (
            <div
              key={member?.id}
              className={isGroup && members.length > 1 ? 'mb-1' : ''}>
              <div className="fs-12 text-muted">
                Bank line ·{' '}
                {[
                  member?.rowOrder != null ? `Row ${member.rowOrder}` : '',
                  dateFormatter(member?.bankTransactionDate)
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
              <div className="fw-semibold">
                {amountFormatter(member?.amount)}
                <span className="text-muted fw-normal ms-2">
                  {member?.bankDescription}
                </span>
              </div>
              {member?.bankReference && (
                <div className="fs-12 text-muted">
                  Ref. {member.bankReference}
                </div>
              )}
            </div>
          ))}
          {line?.mismatchDescription && (
            <div className="fs-12 fw-semibold mt-1">
              {line.mismatchDescription}
            </div>
          )}
        </div>

        {(resolution === RESOLUTION.ACCEPT_GROUP ||
          resolution === RESOLUTION.CREATE_VOUCHER ||
          isRectifyAndCreate) && (
          <div className="mb-3">
            <GroupTotals line={line} />
            {/* One request resolves every member (backend, 2026-10-10). */}
            {/* Said where accepting is the next step, not before the gap
                voucher. */}
            {isGroup &&
              members.length > 1 &&
              (resolution === RESOLUTION.ACCEPT_GROUP || voucherCreated) && (
                <div className="fs-12 text-muted mt-1">
                  Accepting resolves{' '}
                  {members.length === 2 ? 'both' : `all ${members.length}`} bank
                  lines of this group at once - they move to Match.
                </div>
              )}
          </div>
        )}

        {resolution === RESOLUTION.CHOOSE_GL && (
          <GlEntryChoice
            name="runLineGlId"
            legend="GL entry to match"
            glLines={glLines}
            control={control}
            errors={errors}
            saving={saving}
          />
        )}
        {/* Rectify reverses ONE GL entry, named by its voucher number - the
            user picks it (user, 2026-11-24). Pre-picked when it is the only
            one that can be reversed. */}
        {isRectify && !rectified && glLines.length > 0 && (
          <GlEntryChoice
            name="rectifyGlId"
            legend="GL entry to reverse"
            glLines={glLines}
            control={control}
            errors={errors}
            saving={saving}
            disabledIds={unrectifiableGlIds}
            hint={
              rectifiableGlLines.length === 0
                ? 'None of these entries can be reversed here.'
                : null
            }
          />
        )}
        {/* Read-only everywhere else. */}
        {resolution !== RESOLUTION.CHOOSE_GL &&
          !(isRectify && !rectified) &&
          glLines.length > 0 && (
            <div className="mb-3">
              <div className="fs-12 fw-semibold mb-1">
                {isRectifyAndCreate
                  ? `GL ${glLines.length === 1 ? 'entry' : 'entries'} to reverse`
                  : `GL ${glLines.length === 1 ? 'entry' : 'entries'}`}
              </div>
              <div className="d-flex flex-column gap-1">
                {glLines.map((gl) => (
                  <div
                    key={gl.id}
                    className="rounded p-2"
                    style={RESOLVE_PANEL_STYLE}>
                    <GlEntrySummary gl={gl} />
                    {isRectifyAndCreate && (
                      <NotReversedNote
                        gl={gl}
                        sentIds={rectifyTransMasterIds}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        <div className="d-flex flex-column gap-3">
          {resolution === RESOLUTION.CHOOSE_GL && (
            <>
              <div>
                <CommonInputFields
                  name="reverseOthers"
                  label="Reverse the other entries?"
                  type="booleanRadio"
                  required={true}
                  disabled={saving}
                  // Label above, like every other field here - without it the
                  // layout falls back to a side-by-side, indented label.
                  floatingLabel
                  noBottomMargin
                  errors={errors}
                  control={control}
                />
                {/* Names what Yes would reverse, so the choice is concrete. */}
                {chosenGlId && otherCandidates.length > 0 && (
                  <small className="text-muted d-block mt-1">
                    Yes reverses{' '}
                    {otherCandidates
                      .map((gl) => gl?.transNo)
                      .filter(Boolean)
                      .join(', ')}
                    .
                  </small>
                )}
              </div>
              <CommonInputFields
                name="reasonDisplay"
                label="Reason"
                type="textarea"
                rows={2}
                disabled={true}
                floatingLabel
                noBottomMargin
                errors={errors}
                control={control}
              />
            </>
          )}

          {isRectify && !rectified && (
            <>
              <ResolveStepTimeline
                steps={[
                  {
                    key: 'rectify',
                    title: 'Rectify the line',
                    state: STEP_STATE.CURRENT,
                    children: 'The wrong GL entry you pick above is reversed.'
                  },
                  {
                    key: 'voucher',
                    title: 'Create the voucher',
                    state: STEP_STATE.UPCOMING,
                    children: (
                      <>
                        For the line&apos;s full amount
                        <RectifyAmount amount={rectifyAmount} /> against an
                        account you choose
                        {reference && (
                          <ReferenceSuggestionNote reference={reference} />
                        )}
                        .
                      </>
                    )
                  }
                ]}
              />
              <CommonInputFields
                name="reason"
                label="Reason"
                type="textarea"
                rows={3}
                maxLength={RESOLVE_TEXT_MAX}
                placeholder="Why is this line being rectified?"
                required={true}
                disabled={saving}
                floatingLabel
                noBottomMargin
                errors={errors}
                control={control}
              />
            </>
          )}

          {isRectify && rectified && (
            <>
              <ResolveStepTimeline
                steps={[
                  {
                    key: 'rectify',
                    title: 'Line rectified',
                    state: STEP_STATE.DONE,
                    children: 'Its wrong GL entry is reversed.'
                  },
                  {
                    key: 'voucher',
                    title: 'Create the voucher',
                    state: STEP_STATE.CURRENT,
                    children: (
                      <>
                        For the line&apos;s full amount
                        <RectifyAmount amount={rectifyAmount} /> against the
                        account you choose
                        {reference && PICK_SUGGESTION_TEXT} - or close and come
                        back to it later.
                      </>
                    )
                  }
                ]}
              />
              <SettlementAccountField
                run={run}
                control={control}
                errors={errors}
                setValue={setValue}
                clearErrors={clearErrors}
                disabled={saving}
                suggestFrom={reference ? { lineId: line.id, reference } : null}
              />
            </>
          )}

          {isCreateVoucher && voucherCreated && (
            <ResolveStepTimeline
              steps={[
                {
                  key: 'voucher',
                  title: 'Gap voucher posted',
                  state: STEP_STATE.DONE,
                  children: (
                    <>
                      {gapAmount
                        ? `The voucher for the ${gapAmount} gap is posted.`
                        : "The voucher for this line's gap is posted."}
                      {voucherNo && (
                        <div className="mt-1">
                          <CreatedVoucherNo voucherNo={voucherNo} />
                        </div>
                      )}
                    </>
                  )
                },
                {
                  key: 'accept',
                  title: 'Accept the group',
                  state: STEP_STATE.CURRENT,
                  children: `Accept the group to finish resolving ${
                    isGroup && members.length > 1 ? 'its lines' : 'this line'
                  }, or close and come back to it later.`
                }
              ]}
            />
          )}

          {isCreateVoucher && !voucherCreated && (
            <>
              {/* Says what will be posted, in numbers - the backend posts
                  the gap only, and the user should see that amount. */}
              <ResolveStepTimeline
                steps={[
                  {
                    key: 'voucher',
                    title: 'Post the gap voucher',
                    state: STEP_STATE.CURRENT,
                    children: (
                      <>
                        A voucher for the{' '}
                        <span className="fw-semibold">{gapAmount}</span> gap
                        only, against the account you choose - not the{' '}
                        {amountFormatter(groupFigures(line).bankTotal)} bank
                        total.
                        {isGroup &&
                          members.length > 1 &&
                          ` It covers ${members.length === 2 ? 'both' : `all ${members.length}`} bank lines of the group.`}
                      </>
                    )
                  },
                  {
                    key: 'accept',
                    title: 'Accept the group',
                    state: STEP_STATE.UPCOMING,
                    children: 'Accepting is refused until the gap is posted.'
                  }
                ]}
              />
              <SettlementAccountField
                run={run}
                control={control}
                errors={errors}
                setValue={setValue}
                clearErrors={clearErrors}
                disabled={saving}
                suggestFrom={reference ? { lineId: line.id, reference } : null}
              />
            </>
          )}

          {isRectifyAndCreate && (
            <>
              <div>
                <div className="fs-12 fw-semibold mb-1">
                  One request does both:
                </div>
                <ResolveStepTimeline
                  testId="bank-rectify-and-create-steps"
                  steps={[
                    {
                      key: 'reverse',
                      title: `Reverse ${rectifyTransMasterIds.length === 1 ? 'the GL voucher' : `the ${rectifyTransMasterIds.length} GL vouchers`}`,
                      state: STEP_STATE.PLANNED,
                      children: glLines.every((gl) =>
                        rectifyTransMasterIds.includes(
                          String(gl?.transactionMasterId)
                        )
                      )
                        ? 'Every GL entry under this reference, listed above.'
                        : 'The GL entries listed above, except those marked as not reversed.'
                    },
                    {
                      key: 'voucher',
                      title: 'Create the voucher',
                      state: STEP_STATE.PLANNED,
                      children: (
                        <>
                          Against the account you choose, so the GL matches the{' '}
                          <span className="fw-semibold">
                            {amountFormatter(groupFigures(line).bankTotal)}
                          </span>{' '}
                          bank line
                          {reference && (
                            <ReferenceSuggestionNote reference={reference} />
                          )}
                          .
                        </>
                      )
                    }
                  ]}
                />
                {nothingToRectify && (
                  <small
                    className="text-danger d-block mt-1"
                    data-testid="bank-rectify-and-create-empty">
                    None of these GL entries can be reversed here - each is
                    already reversed or has no voucher to reverse.
                  </small>
                )}
              </div>
              <SettlementAccountField
                run={run}
                control={control}
                errors={errors}
                setValue={setValue}
                clearErrors={clearErrors}
                disabled={saving}
                withSubLedger={false}
                suggestFrom={reference ? { lineId: line.id, reference } : null}
              />
              <CommonInputFields
                name="reason"
                label="Reason"
                type="textarea"
                rows={2}
                maxLength={RESOLVE_TEXT_MAX}
                placeholder="Why are these GL entries being reversed? (optional)"
                disabled={saving}
                floatingLabel
                noBottomMargin
                errors={errors}
                control={control}
              />
            </>
          )}

          {/* Rectify's own step takes a reason, not a remark. A remark is
              optional on either voucher step - the CreateVoucher DTO's rule
              - and on RectifyAndCreate. */}
          {!(isRectify && !rectified) && (
            <CommonInputFields
              name="remark"
              label="Remark"
              type="textarea"
              rows={3}
              maxLength={RESOLVE_TEXT_MAX}
              placeholder="Add a remark"
              required={
                !(isCreateVoucher && !voucherCreated) &&
                !isRectify &&
                !isRectifyAndCreate
              }
              disabled={saving}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
            />
          )}
        </div>

        <ResolveFailureAlert
          failure={failure}
          fallback="The line could not be resolved.">
          {failure?.afterVoucher && (
            <div className="fw-semibold">
              The voucher for the gap is already posted; accepting the group
              failed. Retry below - the voucher will not be posted again.
            </div>
          )}
          {failure?.afterRectify && (
            <div className="fw-semibold">
              The line is already rectified; creating its voucher failed. Retry
              below - the line will not be rectified again.
            </div>
          )}
        </ResolveFailureAlert>

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button
            type="button"
            variant="outline-secondary"
            disabled={saving}
            onClick={onClose}>
            {/* Not "Cancel" once step 1 is done - closing undoes nothing. */}
            {voucherCreated || rectified ? 'Close' : 'Cancel'}
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={saving || nothingToRectify}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default BankResolveLineModal;
