// --- third-party packages ---
import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Nav } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdSearch } from 'react-icons/md';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { RESOLVE_PANEL_STYLE } from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import { useDebounce } from '@/shared/hooks/useDebounce';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  AMOUNT_TOLERANCE,
  BUCKET,
  PICK_LIST_QUERY_OPTIONS,
  PICK_PAGE_SIZE,
  REMARK_MAX,
  failureDetailsOf,
  isWithinTolerance,
  sumAmounts,
  toAmount
} from '../utils/topUpRun';

const SIDE = { TOPUP: 'topup', BANK: 'bank' };

/**
 * How each side looks wherever a line appears - the picked column, the
 * candidate list, the tabs and the totals (QA, 2026-11-26: top-ups and
 * statement lines were indistinguishable while matching). The colour is a
 * second cue only: the picked column also groups the lines under a text
 * heading, and the tab names the side.
 */
const SIDE_LOOK = {
  [SIDE.TOPUP]: {
    heading: 'Top-ups',
    empty: 'No top-up picked.',
    color: 'var(--primary)'
  },
  [SIDE.BANK]: {
    heading: 'Statement lines',
    empty: 'No statement line picked.',
    color: 'var(--warning)'
  }
};

/** A bar on the card's left edge, inside its border and rounded corners. */
const sideAccentOf = (side) =>
  SIDE_LOOK[side]
    ? { boxShadow: `inset 0.3rem 0 0 ${SIDE_LOOK[side].color}` }
    : null;

const SideDot = ({ side }) => (
  <span
    aria-hidden="true"
    className="d-inline-block rounded-circle flex-shrink-0"
    style={{
      width: '0.5rem',
      height: '0.5rem',
      backgroundColor: SIDE_LOOK[side]?.color
    }}
  />
);

const CANDIDATE_SOURCE = { CURRENT: 1, CARRIED: 2, SUGGESTED: 3 };

const CARRIED_NOTE =
  'A match using a line from an earlier reconciliation lands in Found to Match.';

const TOPUP_TAB = {
  side: SIDE.TOPUP,
  endpoint: API.TOPUP_RUN_TOPUP_CANDIDATES,
  emptyText: 'No top-ups to pick.',
  placeholder: 'Search by reference or agent...'
};

const BANK_TAB = {
  side: SIDE.BANK,
  endpoint: API.TOPUP_RUN_BANK_CANDIDATES,
  emptyText: 'No statement lines to pick.',
  placeholder: 'Search by reference or description...'
};

const APPROVED_TOPUPS = {
  ...TOPUP_TAB,
  isCarried: false,
  source: CANDIDATE_SOURCE.CURRENT,
  description:
    'Accepted top-ups of this reconciliation without a manual decision.'
};

const SUGGESTED_TAB = {
  key: 'suggested',
  label: 'Suggested',
  source: CANDIDATE_SOURCE.SUGGESTED,
  isSuggested: true
};

const TABS_BY_BUCKET = {
  [BUCKET.BANK_FINDING]: [
    {
      ...TOPUP_TAB,
      ...SUGGESTED_TAB,
      emptyText:
        'The matcher suggested no top-ups for this line - look in the other tabs.',
      description:
        'Top-ups the matcher found for this statement line, from this and earlier reconciliations.'
    },
    { ...APPROVED_TOPUPS, key: 'approved', label: 'Approved Top-ups' },
    {
      ...TOPUP_TAB,
      key: 'hold',
      label: 'Previous Hold Top-ups',
      isCarried: true,
      source: CANDIDATE_SOURCE.CARRIED,
      emptyText: 'No previous Hold top-ups to pick.',
      description: `Top-ups on Hold from earlier reconciliations. ${CARRIED_NOTE}`
    }
  ],
  [BUCKET.TOPUP_FINDING]: [
    {
      ...BANK_TAB,
      ...SUGGESTED_TAB,
      emptyText:
        'The matcher suggested no statement lines for this top-up - look in the other tabs.',
      description:
        'Statement lines the matcher found for this top-up, from this and earlier reconciliations.'
    },
    {
      ...BANK_TAB,
      key: 'statement',
      label: 'Bank Statement Lines',
      isCarried: false,
      source: CANDIDATE_SOURCE.CURRENT,
      description:
        'Deposit lines of this reconciliation without a manual decision.'
    },
    {
      ...BANK_TAB,
      key: 'suspense',
      label: 'Suspense GL',
      isCarried: true,
      source: CANDIDATE_SOURCE.CARRIED,
      emptyText: 'No Suspense lines to pick.',
      description: `Statement lines in Suspense from earlier reconciliations. ${CARRIED_NOTE}`
    }
  ]
};

const DEFAULT_TABS = [
  {
    ...TOPUP_TAB,
    key: 'topup',
    label: 'Top-up Lines',
    description: `Accepted top-ups without a manual decision, including top-ups on Hold from earlier reconciliations. ${CARRIED_NOTE}`
  },
  {
    ...BANK_TAB,
    key: 'bank',
    label: 'Statement Lines',
    description: `Deposit lines without a manual decision, including Suspense lines from earlier reconciliations. ${CARRIED_NOTE}`
  }
];

const tabsFor = (bucket, row) => {
  if (TABS_BY_BUCKET[bucket]) return TABS_BY_BUCKET[bucket];
  if (bucket !== BUCKET.MISMATCHED) return DEFAULT_TABS;
  const difference = toAmount(row?.difference);
  if (difference < 0)
    return DEFAULT_TABS.filter((tab) => tab.side === SIDE.BANK);
  if (difference > 0)
    return DEFAULT_TABS.filter((tab) => tab.side === SIDE.TOPUP);
  return DEFAULT_TABS;
};

const MATCH_SCHEMA = yup.object({
  remark: yup
    .string()
    .trim()
    .max(REMARK_MAX, `Remark must be at most ${REMARK_MAX} characters`)
    .required('Remark is required')
});

const LIST_STYLE = {
  height: 'max(12rem, calc(100vh - 36rem))',
  overflowY: 'auto',
  overflowX: 'hidden'
};

const SKELETON_ROW_COUNT = 6;
const SKELETON_LINE_STYLE = { height: '0.75rem', opacity: 0.2 };

const SELECTED_STYLE = {
  ...RESOLVE_PANEL_STYLE,
  // The whole shorthand, not borderColor: React warns when a re-render swaps
  // between a `border` and a `border` + `borderColor` style (on unticking).
  border: '1px solid var(--success)',
  backgroundColor: 'color-mix(in srgb, var(--success) 12%, var(--card-bg))'
};

const CarriedBadge = ({ line }) =>
  line?.isCarried ? (
    <span className="odoo-badge odoo-badge--info ms-1">
      Earlier reconciliation
    </span>
  ) : null;

export const TopUpLineSummary = ({ line }) => (
  <>
    <div className="d-flex justify-content-between gap-2">
      <span className="fs-12 text-muted">
        {[line?.depositReference, formatDateWithTime12H(line?.createdOn)]
          .filter(Boolean)
          .join(' · ')}
        <CarriedBadge line={line} />
      </span>
      <span className="fw-semibold text-nowrap">
        {amountFormatter(line?.topUpAmount)}
      </span>
    </div>
    <div className="fs-12 text-break">
      {[line?.agencyCode, line?.agentName].filter(Boolean).join(' - ')}
    </div>
    <div className="fs-12 text-muted text-break">
      Admin Ref. {line?.adminReference || '-'} · Requested{' '}
      {amountFormatter(line?.requestedAmount)} · Charge{' '}
      {amountFormatter(line?.chargeAmount)}
    </div>
  </>
);

export const BankLineSummary = ({ line }) => (
  <>
    <div className="d-flex justify-content-between gap-2">
      <span className="fs-12 text-muted">
        {[
          line?.bankName,
          line?.bankAccountNo,
          dateFormatter(line?.transactionDate)
        ]
          .filter(Boolean)
          .join(' · ')}
        <CarriedBadge line={line} />
      </span>
      <span className="fw-semibold text-nowrap">
        {amountFormatter(line?.amount)}
      </span>
    </div>
    <div className="fs-12 text-break">Ref. {line?.reference || '-'}</div>
    {line?.description && (
      <div className="fs-12 text-muted text-break">{line.description}</div>
    )}
  </>
);

const togglePick = (item, checked) => (previous) => {
  const next = new Map(previous);
  if (checked) next.set(String(item.id), item);
  else next.delete(String(item.id));
  return next;
};

const PickRowSkeleton = () => (
  <div
    className="d-flex gap-2 rounded p-2 mb-1 placeholder-glow"
    style={RESOLVE_PANEL_STYLE}
    aria-hidden="true">
    <span
      className="placeholder bg-secondary rounded flex-shrink-0 mt-1"
      style={{ width: '1rem', height: '1rem', opacity: 0.2 }}
    />
    <div className="flex-grow-1 d-flex flex-column gap-2">
      <div className="d-flex justify-content-between gap-2">
        <span
          className="placeholder bg-secondary rounded col-5"
          style={SKELETON_LINE_STYLE}
        />
        <span
          className="placeholder bg-secondary rounded col-2"
          style={SKELETON_LINE_STYLE}
        />
      </div>
      <span
        className="placeholder bg-secondary rounded col-7"
        style={SKELETON_LINE_STYLE}
      />
      <span
        className="placeholder bg-secondary rounded col-9"
        style={SKELETON_LINE_STYLE}
      />
    </div>
  </div>
);

const PickRow = ({ side, checked, disabled, onChange, children }) => (
  <label
    className="d-flex gap-2 rounded p-2 ps-3 mb-1"
    style={{
      ...(checked ? SELECTED_STYLE : RESOLVE_PANEL_STYLE),
      ...sideAccentOf(side),
      cursor: disabled ? 'not-allowed' : 'pointer'
    }}>
    <input
      type="checkbox"
      className="form-check-input mt-1 flex-shrink-0"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
    />
    <div className="flex-grow-1" style={{ minWidth: 0 }}>
      {children}
    </div>
  </label>
);

/** One side of the picked column: a text heading, then that side's cards. */
const PickedGroup = ({ side, lines, disabled, onRemove, renderLine }) => (
  <section className="mt-2" data-testid={`topup-match-picked-${side}`}>
    <div className="d-flex align-items-center gap-2 fs-12 fw-semibold mb-1">
      <SideDot side={side} />
      {SIDE_LOOK[side].heading} ({lines.length})
    </div>
    {lines.length ? (
      lines.map((line) => (
        <PickRow
          key={line.id}
          side={side}
          checked={true}
          disabled={disabled}
          onChange={() => onRemove(line)}>
          {renderLine(line)}
        </PickRow>
      ))
    ) : (
      <p className="fs-12 text-muted mb-0">{SIDE_LOOK[side].empty}</p>
    )}
  </section>
);

const candidateParams = (search, source, rowId) => {
  const params = {
    ...(search ? { search } : {}),
    ...(source ? { source } : {}),
    ...(rowId ? { rowId } : {})
  };
  return Object.keys(params).length ? params : null;
};

const CandidateList = ({
  runId,
  side,
  endpoint,
  source,
  rowId,
  picks,
  onPick,
  disabled,
  renderLine,
  emptyText,
  placeholder
}) => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(PICK_PAGE_SIZE);
  const [input, setInput] = useState('');
  const search = useDebounce(input.trim(), 500);

  const { data, isFetching } = useGET(
    `${endpoint}?runId=${runId}&pageNumber=${page}&pageSize=${size}`,
    candidateParams(search, source, rowId),
    Boolean(runId),
    PICK_LIST_QUERY_OPTIONS
  );
  const pageData = data?.data ?? null;
  const items = pageData?.data ?? [];

  return (
    <>
      <div className="position-relative mb-2">
        <MdSearch
          className="position-absolute text-muted"
          size="1.1rem"
          style={{ left: '0.65rem', top: '50%', transform: 'translateY(-50%)' }}
          aria-hidden="true"
        />
        <input
          type="search"
          className="form-control form-control-sm ps-5"
          placeholder={placeholder}
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            setPage(1);
          }}
        />
      </div>
      <div
        style={{
          ...LIST_STYLE,
          opacity: isFetching && pageData ? 0.6 : 1
        }}
        aria-busy={isFetching}>
        {!pageData &&
          Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
            <PickRowSkeleton key={index} />
          ))}
        {pageData && !items.length && (
          <p className="fs-12 text-muted mb-0">{emptyText}</p>
        )}
        {items.map((item) => (
          <PickRow
            key={item.id}
            side={side}
            checked={picks.has(String(item.id))}
            disabled={disabled}
            onChange={(checked) => onPick(item, checked)}>
            {renderLine(item)}
          </PickRow>
        ))}
      </div>
      <BankLinesPager
        page={page}
        setPage={setPage}
        size={size}
        setSize={setSize}
        totalRecords={pageData?.totalRecords}
        totalPages={pageData?.totalPages}
      />
    </>
  );
};

const toMap = (lines) =>
  new Map(
    (lines ?? [])
      .filter((line) => line?.id)
      .map((line) => [String(line.id), line])
  );

const TopUpMatchModal = ({ runId, row, bucket, onClose, onDone }) => {
  const tabs = tabsFor(bucket, row);
  const [activeKey, setActiveKey] = useState(tabs[0].key);
  const activeTab = tabs.find((tab) => tab.key === activeKey) ?? tabs[0];
  const [topUpPicks, setTopUpPicks] = useState(() => toMap(row?.topUpLines));
  const [bankPicks, setBankPicks] = useState(() => toMap(row?.bankLines));
  const [failure, setFailure] = useState(null);

  const topUps = [...topUpPicks.values()];
  const bankLines = [...bankPicks.values()];
  const topUpTotal = sumAmounts(topUps, (line) => line?.topUpAmount);
  const bankTotal = sumAmounts(bankLines, (line) => line?.amount);
  const difference = Math.round((bankTotal - topUpTotal) * 100) / 100;
  const isManyToMany = topUps.length > 1 && bankLines.length > 1;
  const hasBothSides = topUps.length > 0 && bankLines.length > 0;
  const isBalanced = hasBothSides && isWithinTolerance(bankTotal, topUpTotal);
  const canMatch = isBalanced && !isManyToMany;

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(MATCH_SCHEMA),
    defaultValues: { remark: '' }
  });

  const { mutate: match, isLoading: saving } = usePost(
    API.TOPUP_RUN_MATCH,
    (message, data) => {
      notifySuccess(message || 'Lines matched');
      onClose();
      onDone?.(data);
    },
    (error) => setFailure(failureDetailsOf(error?.response?.data))
  );

  const onSubmit = (values) => {
    if (!canMatch) return;
    setFailure(null);
    match({
      runId,
      topUpLineIds: topUps.map((line) => line.id),
      bankLineIds: bankLines.map((line) => line.id),
      remark: values.remark.trim()
    });
  };

  let hint =
    'Balanced - the statement deposit total equals the top-up amount total.';
  if (!hasBothSides) hint = 'Tick at least one top-up and one statement line.';
  else if (isManyToMany)
    hint =
      'Match one statement line with several top-ups, or one top-up with several statement lines - not several with several.';
  else if (!isBalanced)
    hint = `The statement deposit total must equal the top-up amount total (difference up to ${AMOUNT_TOLERANCE}).`;

  const pickedCount = (tab) =>
    !tab.isSuggested &&
    (tab.side === SIDE.TOPUP ? topUps : bankLines).filter(
      (line) =>
        typeof tab.isCarried !== 'boolean' ||
        Boolean(line?.isCarried) === tab.isCarried
    ).length;

  return (
    <CommonModal
      show={true}
      onClose={saving ? undefined : onClose}
      size="xl"
      dialogClassName="modal-widest"
      title="Match Top-ups with Statement Lines"
      showCloseButton={!saving}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="row g-3">
          <div className="col-12 col-lg-4 col-xxl-3">
            <div className="rounded p-2 fs-12" style={RESOLVE_PANEL_STYLE}>
              <div className="d-flex justify-content-between gap-2">
                <span className="d-flex align-items-center gap-2 text-muted">
                  <SideDot side={SIDE.TOPUP} />
                  Top-up amount ({topUps.length})
                </span>
                <span className="fw-semibold">
                  {amountFormatter(topUpTotal)}
                </span>
              </div>
              <div className="d-flex justify-content-between gap-2">
                <span className="d-flex align-items-center gap-2 text-muted">
                  <SideDot side={SIDE.BANK} />
                  Statement deposit ({bankLines.length})
                </span>
                <span className="fw-semibold">
                  {amountFormatter(bankTotal)}
                </span>
              </div>
              <div
                className="d-flex justify-content-between gap-2 pt-1 mt-1"
                style={{ borderTop: '1px solid var(--border-color)' }}>
                <span className="fw-semibold">Difference</span>
                <span
                  className={`fw-bold ${isBalanced ? 'text-success' : 'text-danger'}`}>
                  {amountFormatter(difference)}
                </span>
              </div>
            </div>
            <p
              className={`fs-12 mt-2 mb-2 ${canMatch ? 'text-success' : 'text-muted'}`}>
              {hint}
            </p>

            <PickedGroup
              side={SIDE.TOPUP}
              lines={topUps}
              disabled={saving}
              onRemove={(line) => setTopUpPicks(togglePick(line, false))}
              renderLine={(line) => <TopUpLineSummary line={line} />}
            />
            <PickedGroup
              side={SIDE.BANK}
              lines={bankLines}
              disabled={saving}
              onRemove={(line) => setBankPicks(togglePick(line, false))}
              renderLine={(line) => <BankLineSummary line={line} />}
            />
          </div>

          <div className="col-12 col-lg-8 col-xxl-9">
            <Nav
              variant="tabs"
              activeKey={activeTab.key}
              onSelect={(key) => key && setActiveKey(key)}
              className="mb-2">
              {tabs.map((tab) => (
                <Nav.Item key={tab.key}>
                  <Nav.Link
                    eventKey={tab.key}
                    className="d-flex align-items-center gap-2"
                    data-testid={`topup-match-tab-${tab.key}`}>
                    <SideDot side={tab.side} />
                    {tab.label}
                    {pickedCount(tab) > 0 && (
                      <span className="badge bg-secondary ms-2">
                        {pickedCount(tab)} picked
                      </span>
                    )}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
            <p
              className="fs-12 text-muted mb-2 text-truncate"
              title={activeTab.description}>
              {activeTab.description}
            </p>
            <CandidateList
              key={activeTab.key}
              runId={runId}
              side={activeTab.side}
              endpoint={activeTab.endpoint}
              source={activeTab.source}
              rowId={activeTab.isSuggested ? row?.id : undefined}
              picks={activeTab.side === SIDE.TOPUP ? topUpPicks : bankPicks}
              onPick={(item, checked) =>
                activeTab.side === SIDE.TOPUP
                  ? setTopUpPicks(togglePick(item, checked))
                  : setBankPicks(togglePick(item, checked))
              }
              disabled={saving}
              renderLine={(item) =>
                activeTab.side === SIDE.TOPUP ? (
                  <TopUpLineSummary line={item} />
                ) : (
                  <BankLineSummary line={item} />
                )
              }
              emptyText={activeTab.emptyText}
              placeholder={activeTab.placeholder}
            />
          </div>
        </div>

        <div className="mt-3">
          <CommonInputFields
            name="remark"
            label="Reason"
            type="textarea"
            rows={2}
            maxLength={REMARK_MAX}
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
            data-testid="topup-match-submit"
            variant="primary"
            disabled={saving || !canMatch}>
            {saving ? 'Matching...' : 'Match'}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default TopUpMatchModal;
