// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import usePost from '@reconciliation/hooks/use-post.hook';
import {
  RESOLUTION,
  groupTotalsDiffer
} from '@reconciliation/Utils/bankReconLines';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';

// --- other modules ---
// PARKED (CreateVouchers): restore with the account picker below.
// import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
// PARKED (CreateVouchers): restore with the account picker below.
// import useAccountingGET from '@accounting/hooks/use-get.hook';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

/** Every resolution DTO caps reason/remark at 1000 characters (Swagger). */
const TEXT_MAX = 1000;

const ENDPOINT_BY_RESOLUTION = {
  [RESOLUTION.CHOOSE_GL]: API.BANK_RECON_RESOLVE_CHOOSE_GL,
  [RESOLUTION.RECTIFY]: API.BANK_RECON_RESOLVE_RECTIFY,
  [RESOLUTION.ACCEPT_GROUP]: API.BANK_RECON_RESOLVE_ACCEPT_GROUP
  // PARKED (CreateVouchers) - see BankRunPairedLines: the line is sent to Batch
  // Voucher instead until the backend confirms what this endpoint posts.
  // [RESOLUTION.CREATE_VOUCHERS]: API.BANK_RECON_RESOLVE_CREATE_VOUCHERS
};

const COPY = {
  [RESOLUTION.CHOOSE_GL]: {
    title: 'Choose GL Entry',
    submit: 'Choose This Entry'
  },
  [RESOLUTION.RECTIFY]: { title: 'Rectify Mismatch', submit: 'Rectify' },
  [RESOLUTION.ACCEPT_GROUP]: { title: 'Accept Group', submit: 'Accept Group' }
  // PARKED (CreateVouchers):
  // [RESOLUTION.CREATE_VOUCHERS]: {
  //   title: 'Create Voucher',
  //   submit: 'Create Voucher'
  // }
};

/**
 * Posting accounts for CreateVouchers: active, transaction-allowed GLs - the
 * same list the asset module uses for its GL pickers. An ACCOUNTING endpoint,
 * so it goes through accounting's useGET (that service's axios instance), not
 * reconciliation's.
 */
// PARKED (CreateVouchers):
// const POSTING_GL_URL = `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true&allowedTransaction=true`;

/** The boxes inside the modal - theme tokens, so dark mode reads too. */
const PANEL_STYLE = {
  backgroundColor: 'var(--table-row-muted-bg)',
  border: '1px solid var(--border-color)'
};

const trimmedText = (label, { required }) => {
  let schema = yup
    .string()
    .trim()
    .max(TEXT_MAX, `${label} must be at most ${TEXT_MAX} characters`);
  if (required) schema = schema.required(`${label} is required`);
  return schema;
};

/** One schema per resolution: only the fields that request sends. */
const schemaFor = (resolution) => {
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
      return yup.object({ reason: trimmedText('Reason', { required: true }) });
    case RESOLUTION.ACCEPT_GROUP:
      return yup.object({ remark: trimmedText('Remark', { required: true }) });
    // PARKED (CreateVouchers):
    // case RESOLUTION.CREATE_VOUCHERS:
    //   return yup.object({
    //     chartOfAccountId: yup.string().required('Choose an account'),
    //     remark: trimmedText('Remark', { required: false })
    //   });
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

/** Bank total vs GL total for the line's group, with the gap if any. */
const GroupTotals = ({ line }) => {
  const glLines = Array.isArray(line?.glLines) ? line.glLines : [];
  const bankCount = line?.groupLineCount ?? 1;
  const glCount = line?.groupGlCount ?? glLines.length;
  const bankTotal =
    line?.groupBankTotal ?? Math.abs(parseFloat(line?.amount) || 0);
  const glTotal =
    line?.groupGlTotal ??
    glLines.reduce(
      (sum, gl) => sum + Math.abs(parseFloat(gl?.drCrAmount) || 0),
      0
    );
  const gap = Math.abs(
    Math.abs(parseFloat(bankTotal) || 0) - Math.abs(parseFloat(glTotal) || 0)
  );

  return (
    <div className="d-flex flex-wrap gap-3 fs-12">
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
 * `resolutionFor`): pick one of several GL candidates, rectify, accept a
 * group, or create a voucher.
 *
 * Mounted only while open, so every opening starts from a clean form.
 *
 * A refusal is shown INSIDE the modal rather than as a SweetAlert: a dialog
 * on top of a Bootstrap modal fights it for focus, and the user needs the
 * form still in front of them to act on the reason.
 */
const BankResolveLineModal = ({ line, resolution, onClose, onResolved }) => {
  const copy = COPY[resolution] ?? { title: 'Resolve', submit: 'Resolve' };
  const glLines = useMemo(
    () => (Array.isArray(line?.glLines) ? line.glLines : []),
    [line]
  );

  /**
   * The auto-filled reason for ChooseGlEntry: the backend's own description
   * of the mismatch. It seeds the read-only Reason field, but the payload is
   * built from THIS value, never read back from the input.
   */
  const autoReason = (line?.mismatchDescription ?? '').slice(0, TEXT_MAX);

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schemaFor(resolution)),
    defaultValues: {
      runLineGlId: '',
      reverseOthers: undefined,
      reason: '',
      remark: '',
      // chartOfAccountId: '', // PARKED (CreateVouchers)
      // Display only - not in any schema, not in any payload.
      reasonDisplay: autoReason
    }
  });

  const chosenGlId = useWatch({ control, name: 'runLineGlId' });

  const [failure, setFailure] = useState(null);

  const onSuccess = (message) => {
    notifySuccess(message || 'The line was resolved');
    onResolved?.();
    onClose();
  };

  const onError = (error) =>
    setFailure(toFailureDetails(error?.response?.data));

  const { mutate: resolve, isLoading: saving } = usePost(
    ENDPOINT_BY_RESOLUTION[resolution],
    onSuccess,
    onError
  );

  /*
   * PARKED (CreateVouchers) - 2026-10-07. Open question for the backend: does
   * `CreateVouchers` post the WHOLE line or only the gap between the bank and
   * GL totals? (The singular `CreateVoucher` takes a `differenceOnly` flag.)
   * Until that is answered, BankRunPairedLines sends the user to Batch
   * Voucher to post it by hand and this flow is not reachable. Restore every
   * block marked PARKED (CreateVouchers) together.
   */
  // const isCreateVouchers = resolution === RESOLUTION.CREATE_VOUCHERS;
  //
  // const { data: glResponse, isFetching: glLoading } = useAccountingGET(
  //   POSTING_GL_URL,
  //   null,
  //   isCreateVouchers
  // );
  //
  // /**
  //  * Recon GLs are left out: they need a supplier / customer / employee party,
  //  * and CreateVouchers has no field to carry one - a voucher against one
  //  * would be incomplete.
  //  */
  // const accountOptions = useMemo(
  //   () =>
  //     (Array.isArray(glResponse?.data) ? glResponse.data : [])
  //       .filter((gl) => gl?.id && !gl?.isReconGL)
  //       .map((gl) => ({
  //         id: gl.id,
  //         name: `${gl?.accName ?? ''} (${gl?.accountNo ?? ''})`
  //       })),
  //   [glResponse]
  // );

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
      case RESOLUTION.RECTIFY:
        return { runLineId: line.id, reason: values.reason.trim() };
      case RESOLUTION.ACCEPT_GROUP:
        return { runLineId: line.id, remark: values.remark.trim() };
      // PARKED (CreateVouchers):
      // case RESOLUTION.CREATE_VOUCHERS: {
      //   const remark = values.remark?.trim();
      //   return {
      //     runLineIds: [line.id],
      //     chartOfAccountId: values.chartOfAccountId,
      //     ...(remark ? { remark } : {})
      //   };
      // }
      default:
        return null;
    }
  };

  const onSubmit = (values) => {
    const payload = buildPayload(values);
    if (!payload) return;
    setFailure(null);
    resolve(payload);
  };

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
        {/* The bank line being resolved, and why it is a mismatch. */}
        <div className="rounded p-2 mb-3" style={PANEL_STYLE}>
          <div className="fs-12 text-muted">
            Bank line ·{' '}
            {[
              line?.rowOrder != null ? `Row ${line.rowOrder}` : '',
              dateFormatter(line?.bankTransactionDate)
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
          <div className="fw-semibold">
            {amountFormatter(line?.amount)}
            <span className="text-muted fw-normal ms-2">
              {line?.bankDescription}
            </span>
          </div>
          {line?.bankReference && (
            <div className="fs-12 text-muted">Ref. {line.bankReference}</div>
          )}
          {line?.mismatchDescription && (
            <div className="fs-12 fw-semibold mt-1">
              {line.mismatchDescription}
            </div>
          )}
        </div>

        {/* PARKED (CreateVouchers): was `ACCEPT_GROUP || CREATE_VOUCHERS`. */}
        {resolution === RESOLUTION.ACCEPT_GROUP && (
          <div className="mb-3">
            <GroupTotals line={line} />
          </div>
        )}

        {resolution === RESOLUTION.CHOOSE_GL ? (
          <fieldset className="mb-3">
            <legend className="fs-6 fw-semibold mb-2">
              GL entry to match <span className="text-danger">*</span>
            </legend>
            {/* One Controller for the whole list: each candidate's card is
                the label of its radio, so the entire card is clickable. */}
            <Controller
              name="runLineGlId"
              control={control}
              render={({ field }) => (
                <div
                  className="d-flex flex-column gap-2"
                  role="radiogroup"
                  aria-label="GL entry to match">
                  {glLines.map((gl) => (
                    <label
                      key={gl.id}
                      htmlFor={`gl-${gl.id}`}
                      className="rounded p-2 d-flex gap-2 align-items-start"
                      style={{
                        ...PANEL_STYLE,
                        cursor: saving ? 'default' : 'pointer',
                        ...(field.value === gl.id
                          ? { borderColor: 'var(--primary)' }
                          : {})
                      }}>
                      <Form.Check
                        type="radio"
                        id={`gl-${gl.id}`}
                        name={field.name}
                        className="mt-1"
                        checked={field.value === gl.id}
                        disabled={saving}
                        onChange={() => field.onChange(gl.id)}
                        onBlur={field.onBlur}
                      />
                      <span>
                        <GlEntrySummary gl={gl} />
                      </span>
                    </label>
                  ))}
                </div>
              )}
            />
            {errors?.runLineGlId?.message && (
              <small className="text-danger">
                {errors.runLineGlId.message}
              </small>
            )}
          </fieldset>
        ) : (
          glLines.length > 0 && (
            <div className="mb-3">
              <div className="fs-12 fw-semibold mb-1">
                GL {glLines.length === 1 ? 'entry' : 'entries'}
              </div>
              <div className="d-flex flex-column gap-1">
                {glLines.map((gl) => (
                  <div key={gl.id} className="rounded p-2" style={PANEL_STYLE}>
                    <GlEntrySummary gl={gl} />
                  </div>
                ))}
              </div>
            </div>
          )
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

          {resolution === RESOLUTION.RECTIFY && (
            <CommonInputFields
              name="reason"
              label="Reason"
              type="textarea"
              rows={3}
              maxLength={TEXT_MAX}
              placeholder="Why is this line being rectified?"
              required={true}
              disabled={saving}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
            />
          )}

          {/* PARKED (CreateVouchers) - the account picker:
          {isCreateVouchers && (
            <CommonInputFields
              name="chartOfAccountId"
              label="Account"
              type="searchableDropdown"
              options={accountOptions}
              labelKey="name"
              valueKey="id"
              isLoading={glLoading}
              isClearable={true}
              optionMaxWidth="500px"
              required={true}
              disabled={saving}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
            />
          )} */}

          {resolution !== RESOLUTION.RECTIFY && (
            <CommonInputFields
              name="remark"
              label="Remark"
              type="textarea"
              rows={3}
              maxLength={TEXT_MAX}
              placeholder="Add a remark"
              // PARKED (CreateVouchers): was `resolution !== RESOLUTION.CREATE_VOUCHERS`
              // (its remark was optional); every reachable case requires one.
              required={true}
              disabled={saving}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
            />
          )}
        </div>

        {failure && (
          <div className="alert alert-danger mt-3 mb-0 py-2 px-3 fs-12">
            <div className="fw-semibold">
              {failure.message || 'The line could not be resolved.'}
            </div>
            {[...failure.failures, ...failure.warnings].length > 0 && (
              <ul className="mb-0 ps-3">
                {[...failure.failures, ...failure.warnings].map(
                  (text, index) => (
                    // Server text as React text nodes - never markup.
                    <li key={index}>{text}</li>
                  )
                )}
              </ul>
            )}
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button
            type="button"
            variant="outline-secondary"
            disabled={saving}
            onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : copy.submit}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default BankResolveLineModal;
