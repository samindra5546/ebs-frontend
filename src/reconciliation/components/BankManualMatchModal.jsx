// --- third-party packages ---
import { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Nav } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
// MdClose went with the Picked list's remove buttons, commented out
// 2026-10-28 (user).
// import { MdClose, MdSearch } from 'react-icons/md';
import { MdSearch } from 'react-icons/md';
import * as yup from 'yup';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import {
  isGlOnlyLine,
  LineSummary
} from '@reconciliation/components/BankFindingResolveModal';
import BankLinesPager from '@reconciliation/components/BankLinesPager';
import {
  RuleNote,
  SUGGESTION_RULE
} from '@reconciliation/components/BucketRuleNote';
import PossibleMatchBreakdown from '@reconciliation/components/PossibleMatchBreakdown';
import ResolveFailureAlert from '@reconciliation/components/ResolveFailureAlert';
import useBankLineEnums from '@reconciliation/hooks/use-bank-line-enums.hook';
import useGET from '@reconciliation/hooks/use-get.hook';
import usePost from '@reconciliation/hooks/use-post.hook';
import useRunLinesByIds from '@reconciliation/hooks/use-run-lines-by-ids.hook';
import { ENUM_QUERY_OPTIONS } from '@reconciliation/Utils/bankReconLines';
import {
  toEnumNameMap,
  toEnumOptions
} from '@reconciliation/Utils/enumOptions';
import { toFailureDetails } from '@reconciliation/Utils/failureDetails';
import {
  RESOLVE_PANEL_STYLE,
  RESOLVE_TEXT_MAX,
  trimmedText
} from '@reconciliation/Utils/resolveForm';

// --- other modules ---
import { useDebounce } from '@/shared/hooks/useDebounce';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonModal from '@accounting/components/common/CommonModal';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { notifySuccess } from '@accounting/utils/customToast';
import amountFormatter from '@accounting/utils/other-text';

/**
 * A manual match overrides the matching engine, so it says why - required by
 * MatchFindingsRequestDto too (1-1000).
 */
const MATCH_SCHEMA = yup.object({
  remark: trimmedText('Remark', { required: true })
});

/**
 * The three places to pick from (user, 2026-10-14). The third depends on the
 * direction: CARRIED (GL items carried from earlier runs) from a bank line,
 * AWAITING (bank lines marked Awaiting GL Entry) from a GL entry - see
 * carriedTabFor.
 */
const TAB = {
  SUGGESTED: 'suggested',
  FINDINGS: 'findings',
  CARRIED: 'carried',
  AWAITING: 'awaiting'
};

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 500;

/**
 * The two paged lists are read fresh for each opening and dropped when the
 * modal closes - `cacheTime: 0`, so useRefreshRun (which refetches every run
 * query holding data) does not keep re-reading them after later resolves.
 */
const PICK_LIST_QUERY_OPTIONS = { cacheTime: 0, keepPreviousData: true };

/** Amounts are fixed-decimal strings; compared in whole poisha. */
const toPoisha = (value) => {
  const number = parseFloat(value);
  return Number.isNaN(number) ? 0 : Math.round(Math.abs(number) * 100);
};

/** The lists take what the dialog's header, notes and form leave. */
const LIST_STYLE = {
  maxHeight: 'calc(100vh - 24rem)',
  minHeight: '12rem',
  overflowY: 'auto',
  overflowX: 'hidden'
};

const SELECTED_STYLE = {
  ...RESOLVE_PANEL_STYLE,
  // The whole shorthand, not borderColor: React warns when a re-render swaps
  // between a `border` and a `border` + `borderColor` style (on unticking).
  border: '1px solid var(--success)',
  backgroundColor: 'color-mix(in srgb, var(--success) 12%, var(--card-bg))'
};

/**
 * The GL side of the carried-items enum (`CarriedItemSides`), found by its
 * code or name - "GL side - waiting for the bank" (seen 2026-10-10). The
 * values are bare ints in Swagger, so they are not hardcoded. `null` when
 * neither reads as GL: the tab then lists every side, and says so.
 */
const sidesOf = (sidesResponse) =>
  Array.isArray(sidesResponse?.data) ? sidesResponse.data : [];

const sideMemberOf = (sidesResponse, pattern) =>
  sidesOf(sidesResponse).find(
    (item) =>
      pattern.test(String(item?.code ?? '')) ||
      pattern.test(String(item?.name ?? '').trim())
  );

const glSideValueOf = (sidesResponse) =>
  sideMemberOf(sidesResponse, /^gl/i)?.value ?? null;

/**
 * The bank side of the same enum - bank lines marked Awaiting GL Entry. Found
 * by a name or code starting with "bank"; failing that, the one member that
 * is not the GL side of a two-member enum. `null` when neither works.
 */
const bankSideValueOf = (sidesResponse) => {
  const named = sideMemberOf(sidesResponse, /^bank/i);
  if (named) return named.value ?? null;
  const glSide = glSideValueOf(sidesResponse);
  const others = sidesOf(sidesResponse).filter(
    (item) => glSide != null && item?.value !== glSide
  );
  return others.length === 1 ? (others[0].value ?? null) : null;
};

/**
 * What the third tab lists, by direction (user, 2026-11-29). A bank line
 * waits for a GL entry, so from a bank line it offers GL items carried from
 * earlier runs; a GL entry waits for a bank line, so from a GL entry it offers
 * bank lines marked Awaiting GL Entry. The latter replaced a Carried Items tab
 * that listed GL items from a GL entry too - a match nothing needs, since
 * "this bank line = this GL entry + an older GL item" is reachable from the
 * bank line's own modal.
 */
/**
 * The Awaiting GL Entry tab on a GL entry's Possible Match (2026-11-29).
 * SWITCHED OFF 2026-11-29 (user: "we will fix it later") - MatchFindings
 * cannot yet take a match whose only bank lines are earlier, awaiting ones
 * (`bankRunLineIds` minItems 1), and whether it accepts a bank-side carried
 * item in `carriedItemIds` is unconfirmed. `true` brings the tab back once the
 * backend does; `false` hides it and skips its request. The bank line's
 * Carried Items tab is not affected either way.
 */
const SHOW_AWAITING_GL_ENTRY_TAB = false;

const carriedTabFor = (isGlSource) => {
  if (isGlSource && !SHOW_AWAITING_GL_ENTRY_TAB) return null;
  return isGlSource
    ? {
        key: TAB.AWAITING,
        label: 'Awaiting GL Entry',
        hint: 'Bank lines of this bank account marked Awaiting GL Entry, still open',
        empty: 'No open bank lines awaiting a GL entry',
        search: 'Search awaiting bank lines',
        pickLabel: 'Match with awaiting bank line'
      }
    : {
        key: TAB.CARRIED,
        label: 'Carried Items',
        hint: 'GL entries carried from earlier runs of this bank account, still open',
        empty: 'No open GL items carried from earlier runs',
        search: 'Search carried items',
        pickLabel: 'Match with carried item'
      };
};

const sumOf = (items) =>
  [...items].reduce((total, item) => total + toPoisha(item?.amount), 0);

const togglePick = (item, checked) => (previous) => {
  const next = new Map(previous);
  if (checked) next.set(String(item.id), item);
  else next.delete(String(item.id));
  return next;
};

const dateRange = (from, to) =>
  [from, to]
    .map((value) => dateFormatter(value))
    .filter(Boolean)
    .join(' to ');

/** A carried item: type, origin period, age, amount and side, ref, remark. */
const CarriedItemSummary = ({ item }) => {
  const origin = dateRange(item?.originPeriodFrom, item?.originPeriodTo);
  return (
    <>
      <div className="d-flex justify-content-between gap-2">
        <span className="fs-12 text-muted">
          {[
            item?.itemTypeName,
            origin && `From ${origin}`,
            typeof item?.ageInDays === 'number' &&
              `${item.ageInDays} day${item.ageInDays === 1 ? '' : 's'} old`
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
        <span className="fw-semibold text-nowrap">
          {amountFormatter(item?.amount)}
          <span className="text-muted fw-normal ms-1">
            {item?.directionName}
          </span>
        </span>
      </div>
      <div className="fs-12 text-break">
        Ref. {item?.normalizedReference || '-'}
      </div>
      {item?.remark && (
        <div className="fs-12 text-muted text-break">{item.remark}</div>
      )}
    </>
  );
};

/** A search box over a server-searched list. */
const SearchBox = ({ value, onChange, placeholder, testId }) => (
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
      aria-label={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      data-testid={testId}
    />
  </div>
);

/**
 * One pickable entry - a tick-box with its summary. A resolved one is shown
 * but cannot be picked.
 */
const PickRow = ({
  checked,
  disabled,
  blockedNote,
  onChange,
  label,
  testId,
  children
}) => (
  <label
    className="d-flex gap-2 rounded p-2 mb-1"
    style={{
      ...(checked ? SELECTED_STYLE : RESOLVE_PANEL_STYLE),
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: blockedNote ? 0.6 : 1
    }}
    data-testid={testId}>
    <input
      type="checkbox"
      className="form-check-input mt-1 flex-shrink-0"
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
      aria-label={label}
    />
    <div className="flex-grow-1" style={{ minWidth: 0 }}>
      {children}
      {blockedNote && <div className="fs-12 text-muted">{blockedNote}</div>}
    </div>
  </label>
);

/** A run line's short name: voucher no. for a GL entry, row for a bank line. */
const lineName = (item) =>
  isGlOnlyLine(item)
    ? item?.glLines?.[0]?.transNo || 'GL entry'
    : `Row ${item?.rowOrder ?? ''}`.trim();

/**
 * Match a findings line with the other side (user, 2026-10-12; three tabs
 * 2026-10-14). As wide as the window, but a dialog (not fullscreen -
 * 2026-10-15): the line and the running totals on a narrow left
 * column, the places to pick from on the right:
 *
 *   1. Suggested     - the line's `possibleMatchLineIds`, loaded with
 *                      `POST BankReconciliationRun/LinesByIds { runId, ids }`;
 *   2. All Findings  - every open line of the OPPOSITE findings bucket of
 *                      this run (`Lines?runId&bucket=<opposite>&isResolved=
 *                      false`), searched and paged on the server;
 *   3. From a bank line: Carried Items - GL items carried from earlier runs
 *      (`CarriedItems?bankAccountId&side=<GL>&isClosed=false`).
 *      From a GL entry: Awaiting GL Entry - bank lines carried forward
 *      (`...&side=<Bank>&isClosed=false`, 2026-11-29). Both searched and
 *      paged; `excludeRunId=<this run>` is commented out since 2026-11-25.
 *
 * `BankReconciliationResolution/MatchFindings` -
 * `{ bankRunLineIds, glRunLineIds?, carriedItemIds?, remark }`:
 *  - from a bank line: that line + the GL lines ticked in tabs 1-2 + the
 *    carried GL items ticked in tab 3;
 *  - from a GL entry: the bank lines ticked in tabs 1-2 + this GL entry + the
 *    awaiting bank lines ticked in tab 3 (several bank lines - 2026-10-17).
 * `bankRunLineIds` needs at least one bank line of THIS run (swagger
 * minItems 1), so a GL entry matched with awaiting bank lines alone is held
 * back with a note until the backend accepts it. Whether the backend takes a
 * bank-side carried item in `carriedItemIds` at all is not confirmed.
 *
 * Picks survive switching tabs and pages (kept with their rows) and are listed
 * under the totals with a remove button. Match is enabled only when the bank
 * total equals the GL total exactly. Any answer refreshes the run.
 */
const BankManualMatchModal = ({
  line,
  run,
  runId,
  oppositeBucket,
  oppositeLabel = 'the other side',
  onClose,
  onResolved
}) => {
  const isGlSource = isGlOnlyLine(line);
  const carriedTab = carriedTabFor(isGlSource);
  const sourceLabel = isGlSource ? 'GL entry' : 'Bank line';
  const lineNoun = isGlSource
    ? { one: 'bank line', many: 'bank lines' }
    : { one: 'GL entry', many: 'GL entries' };

  const { directionNames } = useBankLineEnums(true);

  // --- 1. Suggested ---------------------------------------------------------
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
    hasAnswer: suggestedLoaded,
    isFetching: loadingSuggested,
    isError: suggestedFailed,
    refetch: retrySuggested
  } = useRunLinesByIds(runId, suggestedIds);

  // --- 2. All findings of the other side -------------------------------------
  const [findingsPage, setFindingsPage] = useState(DEFAULT_PAGE);
  const [findingsSize, setFindingsSize] = useState(DEFAULT_SIZE);
  const [findingsInput, setFindingsInput] = useState('');
  const findingsSearch = useDebounce(findingsInput.trim(), SEARCH_DEBOUNCE_MS);

  const { data: findingsResponse, isFetching: loadingFindings } = useGET(
    `${API.BANK_RECON_RUN_LINES}?runId=${runId}&bucket=${oppositeBucket}&isResolved=false&pageNumber=${findingsPage}&pageSize=${findingsSize}`,
    findingsSearch ? { search: findingsSearch } : null,
    Boolean(runId) && oppositeBucket != null,
    PICK_LIST_QUERY_OPTIONS
  );
  const findingsPageData = findingsResponse?.data ?? null;

  // --- 3. Carried forward: GL items, or bank lines Awaiting GL Entry -----------
  const [carriedPage, setCarriedPage] = useState(DEFAULT_PAGE);
  const [carriedSize, setCarriedSize] = useState(DEFAULT_SIZE);
  const [carriedInput, setCarriedInput] = useState('');
  const carriedSearch = useDebounce(carriedInput.trim(), SEARCH_DEBOUNCE_MS);

  const {
    data: sidesResponse,
    isSuccess: sidesLoaded,
    isError: sidesFailed
  } = useGET(
    API.BANK_RECON_ENUM_CARRIED_ITEM_SIDES,
    null,
    true,
    ENUM_QUERY_OPTIONS
  );
  const { data: typesResponse } = useGET(
    API.BANK_RECON_ENUM_CARRIED_ITEM_TYPES,
    null,
    true,
    ENUM_QUERY_OPTIONS
  );
  // The bank side from a GL entry (Awaiting GL Entry), the GL side otherwise.
  const carriedSide = isGlSource
    ? bankSideValueOf(sidesResponse)
    : glSideValueOf(sidesResponse);

  const { data: carriedResponse, isFetching: loadingCarried } = useGET(
    // excludeRunId COMMENTED OUT 2026-11-25 (user) - the Carried Items tab now
    // lists this run's carried items too. To restore, swap the two URL lines.
    // `${API.BANK_RECON_RUN_CARRIED_ITEMS}?bankAccountId=${run?.bankAccountId}&excludeRunId=${runId}&isClosed=false${carriedSide != null ? `&side=${carriedSide}` : ''}&pageNumber=${carriedPage}&pageSize=${carriedSize}`,
    `${API.BANK_RECON_RUN_CARRIED_ITEMS}?bankAccountId=${run?.bankAccountId}&isClosed=false${carriedSide != null ? `&side=${carriedSide}` : ''}&pageNumber=${carriedPage}&pageSize=${carriedSize}`,
    carriedSearch ? { search: carriedSearch } : null,
    // Wait for the sides enum, so the list is not read twice (all sides, then
    // one side); a failed enum still lets it load, unfiltered.
    Boolean(carriedTab) &&
      Boolean(run?.bankAccountId) &&
      Boolean(runId) &&
      (sidesLoaded || sidesFailed),
    PICK_LIST_QUERY_OPTIONS
  );
  const carriedPageData = carriedResponse?.data ?? null;

  /** Enum ints named into the rows, once per answer. */
  const { suggested, findings, carried } = useMemo(() => {
    const directionOf = (item) =>
      directionNames.get(String(item?.direction)) ??
      (item?.direction != null ? String(item.direction) : '');
    const typeNames = toEnumNameMap(toEnumOptions(typesResponse));
    const byId = new Map(
      suggestedLines.map((item) => [String(item?.id), item])
    );

    return {
      suggested: suggestedIds
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map((item) => ({ ...item, directionName: directionOf(item) })),
      findings: (findingsPageData?.data ?? []).map((item) => ({
        ...item,
        directionName: directionOf(item)
      })),
      carried: (carriedPageData?.data ?? []).map((item) => ({
        ...item,
        directionName: directionOf(item),
        itemTypeName:
          item?.itemType != null
            ? (typeNames.get(String(item.itemType)) ?? '')
            : ''
      }))
    };
  }, [
    suggestedLines,
    suggestedIds,
    findingsPageData,
    carriedPageData,
    typesResponse,
    directionNames
  ]);

  const missingCount = suggestedLoaded
    ? suggestedIds.length - suggested.length
    : 0;

  // --- Picks -------------------------------------------------------------------
  const [activeTab, setActiveTab] = useState(
    suggestedIds.length ? TAB.SUGGESTED : TAB.FINDINGS
  );

  /** Run lines picked in tabs 1-2, by id, kept with their rows. */
  const [linePicks, setLinePicks] = useState(() => new Map());
  /** Carried items picked in tab 3, by id. */
  const [carriedPicks, setCarriedPicks] = useState(() => new Map());

  const pickLine = (item, checked) => setLinePicks(togglePick(item, checked));
  const pickCarried = (item, checked) =>
    setCarriedPicks(togglePick(item, checked));

  // --- Totals: the bank side against the GL side ------------------------------
  const pickedLines = [...linePicks.values()];
  const carriedItems = [...carriedPicks.values()];
  /** Run lines only - what goes in bankRunLineIds / glRunLineIds. */
  const bankLines = isGlSource ? pickedLines : [line];
  const glLines = isGlSource ? [line] : pickedLines;
  // Tab 3 adds to the side it lists: awaiting bank lines to the bank total,
  // carried GL items to the GL total.
  const bankPieces = isGlSource ? [...bankLines, ...carriedItems] : bankLines;
  const glPieces = isGlSource ? glLines : [...glLines, ...carriedItems];

  const bankCount = bankPieces.length;
  const glCount = glPieces.length;
  const bankAmount = bankCount ? sumOf(bankPieces) : null;
  const glAmount = sumOf(glPieces);
  const difference = bankAmount == null ? null : bankAmount - glAmount;
  const isBalanced = bankCount > 0 && glCount > 0 && difference === 0;
  // The DTO's bankRunLineIds needs one bank line of this run (minItems 1): a
  // GL entry against awaiting bank lines alone would only come back as a 400.
  const needsRunBankLine = isGlSource && bankLines.length === 0;
  const canMatch = isBalanced && !needsRunBankLine;
  const pickCount = linePicks.size + carriedPicks.size;

  // --- Submit ------------------------------------------------------------------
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
    onResolved?.([line.id, ...linePicks.keys()]);
    onClose();
  };

  const onError = (error) => {
    setFailure(toFailureDetails(error?.response?.data));
    // A refusal can mean the screen is stale - refresh the run, and the
    // suggestions (one may have been matched elsewhere meanwhile).
    onResolved?.([]);
    retrySuggested();
  };

  const { mutate: match, isLoading: saving } = usePost(
    API.BANK_RECON_RESOLVE_MATCH_FINDINGS,
    onSuccess,
    onError
  );

  /** MatchFindingsRequestDto's keys; the two optional lists only when used. */
  const onSubmit = (values) => {
    if (!canMatch) return;
    setFailure(null);
    const glRunLineIds = glLines.map((item) => item.id);
    const carriedItemIds = [...carriedPicks.keys()];
    match({
      bankRunLineIds: bankLines.map((item) => item.id),
      ...(glRunLineIds.length ? { glRunLineIds } : {}),
      ...(carriedItemIds.length ? { carriedItemIds } : {}),
      remark: values.remark.trim()
    });
  };

  // --- Render ------------------------------------------------------------------
  const renderLinePicks = (items, testId) =>
    items.map((item) => {
      const id = String(item.id);
      return (
        <PickRow
          key={id}
          checked={linePicks.has(id)}
          disabled={Boolean(item?.isResolved) || saving}
          blockedNote={item?.isResolved ? 'Already resolved' : null}
          onChange={(checked) => pickLine(item, checked)}
          label={`Match with ${lineName(item)}`}
          testId={testId}>
          <LineSummary line={item} />
        </PickRow>
      );
    });

  const renderSuggested = () => {
    if (!suggestedIds.length) {
      return (
        <p className="fs-12 text-muted mb-0">
          The matcher suggested nothing for this line - look in the other two
          tabs.
        </p>
      );
    }
    if (loadingSuggested && !suggestedLoaded) {
      return <p className="fs-12 text-muted mb-0">Loading suggestions…</p>;
    }
    if (suggestedFailed && !suggestedLoaded) {
      return (
        <p className="fs-12 text-danger mb-0">
          The suggestions could not be loaded.{' '}
          <button
            type="button"
            className="btn btn-link p-0 align-baseline fs-12"
            onClick={() => retrySuggested()}>
            Retry
          </button>
        </p>
      );
    }
    return (
      <>
        <div style={LIST_STYLE} data-testid="bank-match-candidates">
          {suggested.length ? (
            renderLinePicks(suggested, 'bank-match-candidate')
          ) : (
            <p className="fs-12 text-muted mb-0">
              None of the suggested {lineNoun.many} could be found.
            </p>
          )}
        </div>
        {missingCount > 0 && (
          <p
            className="fs-12 text-muted mt-1 mb-0"
            data-testid="bank-match-missing">
            {missingCount} suggested{' '}
            {missingCount === 1 ? lineNoun.one : lineNoun.many}{' '}
            {missingCount === 1 ? 'was' : 'were'} not found.
          </p>
        )}
      </>
    );
  };

  const renderFindings = () => (
    <>
      <SearchBox
        value={findingsInput}
        onChange={(value) => {
          setFindingsInput(value);
          setFindingsPage(DEFAULT_PAGE);
        }}
        placeholder="Search by description, reference or voucher no..."
        testId="bank-match-findings-search"
      />
      <div style={LIST_STYLE} data-testid="bank-match-findings">
        {loadingFindings && !findingsPageData && (
          <p className="fs-12 text-muted mb-0">Loading…</p>
        )}
        {findingsPageData && !findings.length && (
          <p className="fs-12 text-muted mb-0">
            No open {lineNoun.many}
            {findingsSearch ? ' match the search' : ` in ${oppositeLabel}`}.
          </p>
        )}
        {renderLinePicks(findings, 'bank-match-finding')}
      </div>
      <BankLinesPager
        page={findingsPage}
        setPage={setFindingsPage}
        size={findingsSize}
        setSize={setFindingsSize}
        totalRecords={findingsPageData?.totalRecords}
        totalPages={findingsPageData?.totalPages}
      />
    </>
  );

  const renderCarried = () => (
    <>
      <SearchBox
        value={carriedInput}
        onChange={(value) => {
          setCarriedInput(value);
          setCarriedPage(DEFAULT_PAGE);
        }}
        placeholder={carriedTab?.search}
        testId="bank-match-carried-search"
      />
      <div style={LIST_STYLE} data-testid="bank-match-carried-list">
        {loadingCarried && !carriedPageData && (
          <p className="fs-12 text-muted mb-0">Loading…</p>
        )}
        {carriedPageData && !carried.length && (
          <p className="fs-12 text-muted mb-0">
            {carriedTab?.empty}
            {carriedSearch ? ' match the search' : ''}.
          </p>
        )}
        {carried.map((item) => {
          const id = String(item.id);
          return (
            <PickRow
              key={id}
              checked={carriedPicks.has(id)}
              disabled={saving}
              onChange={(checked) => pickCarried(item, checked)}
              label={`${carriedTab?.pickLabel} ${item?.normalizedReference ?? ''}`}
              testId="bank-match-carried">
              <CarriedItemSummary item={item} />
            </PickRow>
          );
        })}
      </div>
      <BankLinesPager
        page={carriedPage}
        setPage={setCarriedPage}
        size={carriedSize}
        setSize={setCarriedSize}
        totalRecords={carriedPageData?.totalRecords}
        totalPages={carriedPageData?.totalPages}
      />
    </>
  );

  const tabHint = {
    // Suggested shows its rule instead (RuleNote, SUGGESTION_RULE).
    [TAB.FINDINGS]: `Every open line in ${oppositeLabel} of this run.`,
    ...(carriedTab && {
      [carriedTab.key]: `${carriedTab.hint}${carriedSide == null ? ' (every side - the side could not be told apart)' : ''}.`
    })
  };

  const tabs = [
    { key: TAB.SUGGESTED, label: 'Suggested', count: suggestedIds.length },
    {
      key: TAB.FINDINGS,
      label: `All ${oppositeLabel}`,
      count: findingsPageData?.totalRecords
    },
    // Tab 3: Carried Items from a bank line, Awaiting GL Entry from a GL
    // entry (carriedTabFor; SHOW_AWAITING_GL_ENTRY_TAB hides the latter).
    carriedTab && {
      key: carriedTab.key,
      label: carriedTab.label,
      count: carriedPageData?.totalRecords
    }
  ].filter(Boolean);

  /*
   * Everything picked, across tabs and pages - with a way to undo each. Only
   * the Picked list below used it; commented out with it 2026-10-28 (user).
   *
   * const picked = [
   *   ...[...linePicks.values()].map((item) => ({
   *     key: `line-${item.id}`,
   *     name: lineName(item),
   *     amount: item?.amount,
   *     remove: () => pickLine(item, false)
   *   })),
   *   ...[...carriedPicks.values()].map((item) => ({
   *     key: `carried-${item.id}`,
   *     name: `Carried ${item?.normalizedReference || ''}`.trim(),
   *     amount: item?.amount,
   *     remove: () => pickCarried(item, false)
   *   }))
   * ];
   */

  return (
    <CommonModal
      show={true}
      onClose={saving ? undefined : onClose}
      // As wide as the window allows, but a dialog - fullscreen did not look
      // right (user, 2026-10-15).
      size="xl"
      dialogClassName="modal-widest"
      title={
        isGlSource
          ? 'Possible Match with Bank Lines'
          : 'Possible Match with GL Entries'
      }
      showCloseButton={!saving}
      testId="bank-match-modal">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="row g-3">
          <div className="col-12 col-lg-4 col-xxl-3">
            <div className="fs-12 fw-semibold mb-1">{sourceLabel}</div>
            <div className="rounded p-2" style={RESOLVE_PANEL_STYLE}>
              {/* The voucher no. can be copied, to look it up in Accounting
                  (user, 2026-10-28). */}
              <LineSummary line={line} copyVoucherNo />
            </div>

            {/* What the backend matched this line against, broken down by
                leg - for information, the same as the Possible Matches count
                opens (user, 2026-10-28). Only when the line carries a
                `possibleMatchDetail`. */}
            {line?.possibleMatchDetail && (
              <div
                className="rounded p-2 mt-2"
                style={RESOLVE_PANEL_STYLE}
                data-testid="bank-match-breakdown">
                <PossibleMatchBreakdown line={line} variant="compact" />
              </div>
            )}

            <div
              className="rounded p-2 mt-2 fs-12"
              style={RESOLVE_PANEL_STYLE}
              data-testid="bank-match-totals">
              <div className="d-flex justify-content-between gap-2">
                <span className="text-muted">
                  {isGlSource
                    ? `Bank total (${bankCount} line${bankCount === 1 ? '' : 's'})`
                    : 'Bank line amount'}
                </span>
                <span className="fw-semibold">
                  {bankAmount == null ? '-' : amountFormatter(bankAmount / 100)}
                </span>
              </div>
              <div className="d-flex justify-content-between gap-2">
                <span className="text-muted">
                  GL total ({glCount} item{glCount === 1 ? '' : 's'})
                </span>
                <span className="fw-semibold">
                  {amountFormatter(glAmount / 100)}
                </span>
              </div>
              <div
                className="d-flex justify-content-between gap-2 pt-1 mt-1"
                style={{ borderTop: '1px solid var(--border-color)' }}>
                <span className="fw-semibold">Difference</span>
                <span
                  className={`fw-bold ${isBalanced ? 'text-success' : 'text-danger'}`}
                  data-testid="bank-match-difference">
                  {difference == null ? '-' : amountFormatter(difference / 100)}
                </span>
              </div>
            </div>

            {needsRunBankLine && isBalanced && (
              <p
                className="fs-12 text-danger mt-2 mb-0"
                data-testid="bank-match-needs-run-line">
                Balanced, but a match needs at least one bank line of this run
                too - a GL entry cannot be matched with Awaiting GL Entry lines
                alone yet.
              </p>
            )}
            <p className="fs-12 text-muted mt-2 mb-2">
              {canMatch && 'Balanced - the bank total equals the GL total.'}
              {!isBalanced &&
                (isGlSource
                  ? `Tick bank lines (${carriedTab ? 'Suggested, All Findings or Awaiting GL Entry' : 'Suggested or All Findings'}) whose total equals this GL entry.`
                  : 'Tick GL entries (Suggested or All Findings) and/or earlier GL items (Carried Items) whose total equals this amount.')}{' '}
              {/* One set of picks behind both line tabs (2026-10-15). */}A line
              picked in one tab shows as picked in the others.
            </p>

            {/* The Picked list - commented out 2026-10-28 (user): not needed;
                the ticked lines on the right show what is picked, and the
                totals above add them up. Restore `picked` (above) and the
                MdClose import with it.
            {picked.length > 0 && (
              <div data-testid="bank-match-picked">
                <div className="fs-12 fw-semibold mb-1">
                  Picked ({picked.length})
                </div>
                {picked.map((pick) => (
                  <div
                    key={pick.key}
                    className="d-flex align-items-center justify-content-between gap-2 fs-12 rounded px-2 py-1 mb-1"
                    style={RESOLVE_PANEL_STYLE}>
                    <span className="text-break">{pick.name}</span>
                    <span className="d-flex align-items-center gap-2">
                      <span className="fw-semibold text-nowrap">
                        {amountFormatter(pick.amount)}
                      </span>
                      <button
                        type="button"
                        className="btn btn-link p-0"
                        style={{ color: 'inherit', lineHeight: 1 }}
                        disabled={saving}
                        onClick={pick.remove}
                        aria-label={`Remove ${pick.name}`}>
                        <MdClose />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
            )} */}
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
                    data-testid={`bank-match-tab-${tab.key}`}>
                    {tab.label}
                    {typeof tab.count === 'number' && (
                      <span className="badge bg-secondary ms-2">
                        {tab.count.toLocaleString()}
                      </span>
                    )}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
            {activeTab === TAB.SUGGESTED ? (
              <RuleNote
                title="How suggestions are picked:"
                rule={SUGGESTION_RULE}
                className="mb-2"
                testId="bank-match-suggest-rule"
              />
            ) : (
              <p className="fs-12 text-muted mb-2">{tabHint[activeTab]}</p>
            )}

            {activeTab === TAB.SUGGESTED && renderSuggested()}
            {activeTab === TAB.FINDINGS && renderFindings()}
            {carriedTab && activeTab === carriedTab.key && renderCarried()}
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
            disabled={saving || !canMatch}
            data-testid="bank-match-submit">
            {saving
              ? 'Matching...'
              : `Match${pickCount ? ` (${pickCount})` : ''}`}
          </Button>
        </div>
      </form>
    </CommonModal>
  );
};

export default BankManualMatchModal;
