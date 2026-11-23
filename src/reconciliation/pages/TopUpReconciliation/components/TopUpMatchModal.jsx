// --- third-party packages ---
import { useState } from 'react';
import { Button, Nav } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { MdSearch } from 'react-icons/md';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import { RESOLVE_PANEL_STYLE } from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';
import { useDebounce } from '@/shared/hooks/useDebounce';

// --- local ---
import {
  AMOUNT_TOLERANCE,
  PICK_LIST_QUERY_OPTIONS,
  PICK_PAGE_SIZE,
  REMARK_MAX,
  failureDetailsOf,
  isWithinTolerance,
  sumAmounts
} from '../utils/topUpRun';

const TAB = { TOPUP: 'topup', BANK: 'bank' };

const MATCH_SCHEMA = yup.object({
  remark: yup
    .string()
    .trim()
    .max(REMARK_MAX, `Remark must be at most ${REMARK_MAX} characters`)
    .required('Remark is required')
});

const LIST_STYLE = {
  maxHeight: 'calc(100vh - 26rem)',
  minHeight: '12rem',
  overflowY: 'auto',
  overflowX: 'hidden'
};

const SELECTED_STYLE = {
  ...RESOLVE_PANEL_STYLE,
  borderColor: 'var(--success)',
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

const PickRow = ({ checked, disabled, onChange, children }) => (
  <label
    className="d-flex gap-2 rounded p-2 mb-1"
    style={{
      ...(checked ? SELECTED_STYLE : RESOLVE_PANEL_STYLE),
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

const CandidateList = ({
  runId,
  endpoint,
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
    search ? { search } : null,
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
      <div style={LIST_STYLE}>
        {isFetching && !pageData && (
          <p className="fs-12 text-muted mb-0">Loading…</p>
        )}
        {pageData && !items.length && (
          <p className="fs-12 text-muted mb-0">{emptyText}</p>
        )}
        {items.map((item) => (
          <PickRow
            key={item.id}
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

const TopUpMatchModal = ({
  runId,
  row,
  startTab = TAB.TOPUP,
  onClose,
  onDone
}) => {
  const [activeTab, setActiveTab] = useState(startTab);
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

  const tabs = [
    { key: TAB.TOPUP, label: 'Top-up Lines', count: topUps.length },
    { key: TAB.BANK, label: 'Statement Lines', count: bankLines.length }
  ];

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
                <span className="text-muted">
                  Top-up amount ({topUps.length})
                </span>
                <span className="fw-semibold">
                  {amountFormatter(topUpTotal)}
                </span>
              </div>
              <div className="d-flex justify-content-between gap-2">
                <span className="text-muted">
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

            {[
              ...topUps.map((line) => ({ line, kind: 'topup' })),
              ...bankLines.map((line) => ({ line, kind: 'bank' }))
            ].map(({ line, kind }) => (
              <PickRow
                key={`${kind}-${line.id}`}
                checked={true}
                disabled={saving}
                onChange={() =>
                  kind === 'topup'
                    ? setTopUpPicks(togglePick(line, false))
                    : setBankPicks(togglePick(line, false))
                }>
                {kind === 'topup' ? (
                  <TopUpLineSummary line={line} />
                ) : (
                  <BankLineSummary line={line} />
                )}
              </PickRow>
            ))}
          </div>

          <div className="col-12 col-lg-8 col-xxl-9">
            <Nav
              variant="tabs"
              activeKey={activeTab}
              onSelect={(key) => key && setActiveTab(key)}
              className="mb-2">
              {tabs.map((tab) => (
                <Nav.Item key={tab.key}>
                  <Nav.Link
                    eventKey={tab.key}
                    data-testid={`topup-match-tab-${tab.key}`}>
                    {tab.label}
                    {tab.count > 0 && (
                      <span className="badge bg-secondary ms-2">
                        {tab.count} picked
                      </span>
                    )}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
            <p className="fs-12 text-muted mb-2">
              {activeTab === TAB.TOPUP
                ? 'Accepted top-ups without a manual decision, including top-ups on Hold from earlier reconciliations.'
                : 'Deposit lines without a manual decision, including Suspense lines from earlier reconciliations.'}{' '}
              A match using a line from an earlier reconciliation lands in
              Previously Matched.
            </p>
            {activeTab === TAB.TOPUP ? (
              <CandidateList
                runId={runId}
                endpoint={API.TOPUP_RUN_TOPUP_CANDIDATES}
                picks={topUpPicks}
                onPick={(item, checked) =>
                  setTopUpPicks(togglePick(item, checked))
                }
                disabled={saving}
                renderLine={(item) => <TopUpLineSummary line={item} />}
                emptyText="No top-ups to pick."
                placeholder="Search by reference or agent..."
              />
            ) : (
              <CandidateList
                runId={runId}
                endpoint={API.TOPUP_RUN_BANK_CANDIDATES}
                picks={bankPicks}
                onPick={(item, checked) =>
                  setBankPicks(togglePick(item, checked))
                }
                disabled={saving}
                renderLine={(item) => <BankLineSummary line={item} />}
                emptyText="No statement lines to pick."
                placeholder="Search by reference or description..."
              />
            )}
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
