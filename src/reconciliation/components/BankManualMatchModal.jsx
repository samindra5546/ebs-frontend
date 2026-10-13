// --- third-party packages ---
import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import {
  isGlOnlyLine,
  LineSummary
} from '@reconciliation/components/BankFindingResolveModal';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import useRunLinesByIds from '@reconciliation/hooks/use-run-lines-by-ids.hook';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';
import {
  RESOLVE_PANEL_STYLE,
  RESOLVE_TEXT_MAX,
  trimmedText
} from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

/**
 * A manual match overrides the matching engine, so it says why - required by
 * MatchFindingsRequestDto too (1-1000).
 */
const MATCH_SCHEMA = yup.object({
  remark: trimmedText('Remark', { required: true })
});

/** Amounts are fixed-decimal strings; compared in whole poisha. */
const toPoisha = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? 0 : Math.round(Math.abs(number) * 100);
};

const LIST_STYLE = {
  maxHeight: '24rem',
  overflowY: 'auto',
  overflowX: 'hidden'
};

const SELECTED_STYLE = {
  ...RESOLVE_PANEL_STYLE,
  borderColor: 'var(--success)',
  backgroundColor: 'color-mix(in srgb, var(--success) 12%, var(--card-bg))'
};

/**
 * Match a findings line with lines from the other side (user, 2026-10-12):
 * a bank-side line (no GL entry) with GL-side lines, or a GL-side line (not
 * on the statement) with bank-side lines.
 *
 * The candidates are the line's `possibleMatchLineIds` - other lines of the
 * same run, loaded with `POST BankReconciliationRun/LinesByIds { runId, ids }`
 * (useRunLinesByIds, 2026-10-12). An id the answer does not include is
 * counted and said, not hidden.
 *
 * Side by side: the line (left) with the running totals, the suggestions
 * (right) to pick. The picked lines must add up EXACTLY to the line's amount
 * before Match is enabled - "select lines to match the balance". A resolved
 * suggestion is shown but cannot be picked.
 *
 * Sends `BankReconciliationResolution/MatchFindings` (2026-10-13) - exactly
 * `{ bankRunLineId, glRunLineIds, remark }`, ONE bank line with one or more
 * GL lines:
 *  - from a bank line: that line + the ticked GL entries (checkboxes);
 *  - from a GL entry: the ONE bank line picked (radio buttons - the DTO has a
 *    single bank line) + this GL entry. A bank line that needs several GL
 *    entries is matched from Findings - Bank Side.
 * A refusal is shown inside the modal; any answer refreshes the run
 * (onResolved).
 */
const BankManualMatchModal = ({ line, runId, onClose, onResolved }) => {
  const isGlSource = isGlOnlyLine(line);
  const sourceLabel = isGlSource ? 'GL entry' : 'Bank line';
  const candidateNoun = isGlSource
    ? { one: 'bank line', many: 'bank lines' }
    : { one: 'GL entry', many: 'GL entries' };

  const suggestedIds = useMemo(
    () =>
      (Array.isArray(line?.possibleMatchLineIds)
        ? line.possibleMatchLineIds
        : []
      ).map(String),
    [line]
  );

  const {
    lines: suggestedLines,
    hasAnswer: candidatesLoaded,
    isFetching: loadingCandidates,
    isError: candidatesFailed,
    refetch: retryCandidates
  } = useRunLinesByIds(runId, suggestedIds);

  const { directionNames } = useBankLineEnums(true);

  /** The suggested lines, in the order the backend suggested them. */
  const candidates = useMemo(() => {
    const byId = new Map(
      suggestedLines.map((item) => [String(item?.id), item])
    );
    return suggestedIds
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((item) => ({
        ...item,
        directionName:
          directionNames.get(String(item?.direction)) ??
          (item?.direction != null ? String(item.direction) : '')
      }));
  }, [suggestedLines, suggestedIds, directionNames]);

  const missingCount = candidatesLoaded
    ? suggestedIds.length - candidates.length
    : 0;

  const [selectedIds, setSelectedIds] = useState(() => new Set());

  /** A GL entry matches ONE bank line, so picking one replaces the other. */
  const toggle = (id, checked) =>
    setSelectedIds((previous) => {
      if (isGlSource) return new Set([id]);
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  const lineAmount = toPoisha(line?.amount);
  const selectedTotal = candidates
    .filter((item) => selectedIds.has(String(item.id)))
    .reduce((sum, item) => sum + toPoisha(item?.amount), 0);
  const difference = lineAmount - selectedTotal;
  const isBalanced = selectedIds.size > 0 && difference === 0;

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(MATCH_SCHEMA),
    defaultValues: { remark: '' }
  });

  const [failure, setFailure] = useState(null);

  const onSuccess = (message) => {
    notifySuccess(message || 'Lines matched');
    onResolved?.([line.id, ...selectedIds]);
    onClose();
  };

  const onError = (error) => {
    setFailure(toFailureDetails(error?.response?.data));
    // A refusal can mean the screen is stale - refresh the run, and the
    // suggestions (one may have been matched elsewhere meanwhile).
    onResolved?.([]);
    retryCandidates();
  };

  const { mutate: match, isLoading: saving } = usePost(
    API.BANK_RECON_RESOLVE_MATCH_FINDINGS,
    onSuccess,
    onError
  );

  /** Exactly the three keys MatchFindingsRequestDto declares. */
  const onSubmit = (values) => {
    if (!isBalanced) return;
    setFailure(null);
    const picked = [...selectedIds];
    match({
      bankRunLineId: isGlSource ? picked[0] : line.id,
      glRunLineIds: isGlSource ? [line.id] : picked,
      remark: values.remark.trim()
    });
  };

  const renderCandidates = () => {
    if (loadingCandidates && !candidatesLoaded) {
      return <p className="fs-12 text-muted mb-0">Loading possible matches…</p>;
    }
    if (candidatesFailed && !candidatesLoaded) {
      return (
        <p className="fs-12 text-danger mb-0">
          The possible matches could not be loaded.{' '}
          <button
            type="button"
            className="btn btn-link p-0 align-baseline fs-12"
            onClick={() => retryCandidates()}>
            Retry
          </button>
        </p>
      );
    }
    if (!candidates.length) {
      return (
        <p className="fs-12 text-muted mb-0">
          None of the suggested {candidateNoun.many} could be found.
        </p>
      );
    }

    return (
      <div style={LIST_STYLE} data-testid="bank-match-candidates">
        {candidates.map((item) => {
          const id = String(item.id);
          const isSelected = selectedIds.has(id);
          const isBlocked = Boolean(item?.isResolved);
          return (
            <label
              key={id}
              className="d-flex gap-2 rounded p-2 mb-1"
              style={{
                ...(isSelected ? SELECTED_STYLE : RESOLVE_PANEL_STYLE),
                cursor: isBlocked || saving ? 'not-allowed' : 'pointer',
                opacity: isBlocked ? 0.6 : 1
              }}
              data-testid="bank-match-candidate">
              <input
                // One bank line per match, so a choice from a GL entry.
                type={isGlSource ? 'radio' : 'checkbox'}
                name={isGlSource ? 'bank-match-choice' : undefined}
                className="form-check-input mt-1 flex-shrink-0"
                checked={isSelected}
                disabled={isBlocked || saving}
                onChange={(event) => toggle(id, event.target.checked)}
                aria-label={`Match with ${item?.glLines?.[0]?.transNo ?? `row ${item?.rowOrder ?? ''}`}`}
              />
              <div className="flex-grow-1" style={{ minWidth: 0 }}>
                <LineSummary line={item} />
                {isBlocked && (
                  <div className="fs-12 text-muted">Already resolved</div>
                )}
              </div>
            </label>
          );
        })}
      </div>
    );
  };

  return (
    <CommonModal
      show={true}
      onClose={saving ? undefined : onClose}
      size="xl"
      title={
        isGlSource
          ? 'Possible Match with Bank Lines'
          : 'Possible Match with GL Entries'
      }
      showCloseButton={!saving}
      testId="bank-match-modal">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="row g-3">
          <div className="col-12 col-lg-5">
            <div className="fs-12 fw-semibold mb-1">{sourceLabel}</div>
            <div className="rounded p-2" style={RESOLVE_PANEL_STYLE}>
              <LineSummary line={line} />
            </div>

            <div
              className="rounded p-2 mt-2 fs-12"
              style={RESOLVE_PANEL_STYLE}
              data-testid="bank-match-totals">
              <div className="d-flex justify-content-between gap-2">
                <span className="text-muted">{sourceLabel} amount</span>
                <span className="fw-semibold">
                  {amountFormatter(lineAmount / 100)}
                </span>
              </div>
              <div className="d-flex justify-content-between gap-2">
                <span className="text-muted">
                  Selected ({selectedIds.size})
                </span>
                <span className="fw-semibold">
                  {amountFormatter(selectedTotal / 100)}
                </span>
              </div>
              <div
                className="d-flex justify-content-between gap-2 pt-1 mt-1"
                style={{ borderTop: '1px solid var(--border-color)' }}>
                <span className="fw-semibold">Difference</span>
                <span
                  className={`fw-bold ${isBalanced ? 'text-success' : 'text-danger'}`}
                  data-testid="bank-match-difference">
                  {amountFormatter(difference / 100)}
                </span>
              </div>
            </div>
            <p className="fs-12 text-muted mt-2 mb-0">
              {isBalanced &&
                'Balanced - the selected lines add up to this amount.'}
              {!isBalanced &&
                (isGlSource
                  ? 'Pick the bank line of this amount. A bank line that needs several GL entries is matched from Findings - Bank Side.'
                  : `Tick ${candidateNoun.many} whose total equals this amount.`)}
            </p>
          </div>

          <div className="col-12 col-lg-7">
            <div className="d-flex justify-content-between gap-2 mb-1">
              <span className="fs-12 fw-semibold">
                Possible matches - {candidateNoun.many}
              </span>
              <span className="fs-12 text-muted">
                {suggestedIds.length} suggested
              </span>
            </div>
            {renderCandidates()}
            {missingCount > 0 && (
              <p
                className="fs-12 text-muted mt-1 mb-0"
                data-testid="bank-match-missing">
                {missingCount} suggested{' '}
                {missingCount === 1 ? candidateNoun.one : candidateNoun.many}{' '}
                {missingCount === 1 ? 'was' : 'were'} not found.
              </p>
            )}
          </div>
        </div>

        <div className="mt-3">
          <CommonInputFields
            name="remark"
            label="Remark"
            type="textarea"
            rows={2}
            maxLength={RESOLVE_TEXT_MAX}
            placeholder="Why do these lines belong together?"
            required={true}
            disabled={saving}
            floatingLabel
            noBottomMargin
            errors={errors}
            control={control}
          />
        </div>

        <ResolveFailureAlert
          failure={failure}
          fallback="The lines could not be matched."
        />

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button
            type="button"
            variant="outline-secondary"
            disabled={saving}
            onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={saving || !isBalanced}
            data-testid="bank-match-submit">
            {saving
              ? 'Matching...'
              : `Match${selectedIds.size ? ` (${selectedIds.size})` : ''}`}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default BankManualMatchModal;
