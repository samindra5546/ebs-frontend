// --- third-party packages ---
import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

// --- @accounting module ---
import { escapeHtml } from '@accounting/utils/other-text';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import {
  findStepForPath,
  getStrictlyGatedRoutes,
  getWarningFreeRoutes,
  isPathInRoutes,
  SETUP_STEP_STATUS
} from './setupStatusResolver';
import { SYSTEM_SETUP_CONFIG } from './systemSetupConfig';
import { useSystemSetupStatus } from './SystemSetupStatusProvider';

// ============================================================
// Two verdicts per page visit, each taken on fresh-enough data:
//
//   1. WARNING (toast by default) - every route outside the warning-free
//      list, while any required step is not done OR could not be verified.
//      Informs, never blocks.
//   2. STRICT GATE - on a step's own page while one of its `strictDependsOn`
//      prerequisites is not complete: a SweetAlert with no close button, no
//      Escape and no outside click; its only buttons leave the page.
//
// A visit = a pathname change (NOT location.key: URL pagination pushes
// ?page=N on every pager click and would re-toast each time). Leaving a setup
// route always re-checks first, and so does entering a gated page, so
// finishing a step never earns a warning - or a gate - about that step.
// ============================================================

const { warning, statusPage } = SYSTEM_SETUP_CONFIG;

const TOAST_ID = 'system-setup-incomplete';
const SWAL_SEEN_KEY = 'system-setup-warning-seen';
const MAX_LISTED_STEPS = 3;
const WARNING_FREE_ROUTES = getWarningFreeRoutes(SYSTEM_SETUP_CONFIG);
const GATED_ROUTES = getStrictlyGatedRoutes(SYSTEM_SETUP_CONFIG);
const STATUS_PAGE_ROUTE = `/${statusPage.path}`;

const numberedTitle = (step) => `${step.number}. ${step.title}`;

const listTitles = (steps) => {
  const titles = steps.map((step) => step.title);
  if (titles.length <= MAX_LISTED_STEPS) return titles.join(', ');
  const hidden = titles.length - MAX_LISTED_STEPS;
  return `${titles.slice(0, MAX_LISTED_STEPS).join(', ')} and ${hidden} more`;
};

// What is not done first, then which checks failed - both are warnings now.
const warningCopy = ({ incompleteSteps, unverifiedSteps, total }) => ({
  title: incompleteSteps.length
    ? 'System setup is incomplete'
    : 'System setup could not be verified',
  lines: [
    incompleteSteps.length &&
      `${incompleteSteps.length} of ${total} required steps pending: ${listTitles(incompleteSteps)}.`,
    unverifiedSteps.length &&
      `${unverifiedSteps.length} could not be verified: ${listTitles(unverifiedSteps)}.`
  ].filter(Boolean)
});

// sessionStorage can be unavailable (privacy mode, blocked site data); the
// worst case is the "once" SweetAlert showing again, never a crash.
const wasSeen = (key) => {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};

const markSeen = (key) => {
  try {
    sessionStorage.setItem(key, '1');
  } catch {
    // Storage unavailable - see wasSeen.
  }
};

const asHtmlList = (items) =>
  `<ul style="text-align:left;display:inline-block;margin:0">${items
    .map((item) => `<li>${item}</li>`)
    .join('')}</ul>`;

// Rendered by the ToastContainer in ThemeContext, which sits OUTSIDE the
// router and UserProvider: no hooks in here, everything arrives as props.
const SetupWarningToast = ({ summary, onOpenStatus }) => {
  const { title, lines } = warningCopy(summary);

  return (
    <div data-testid="setup-warning-toast">
      <div className="fw-semibold">{title}</div>
      {lines.map((line) => (
        <div key={line} className="small mt-1">
          {line}
        </div>
      ))}
      {summary.nextStep && (
        <div className="small mt-1">Next: {numberedTitle(summary.nextStep)}</div>
      )}
      <button
        type="button"
        className="btn btn-warning btn-sm mt-2"
        data-testid="setup-warning-open-status"
        onClick={onOpenStatus}>
        View system health
      </button>
    </div>
  );
};

const SystemSetupNotifier = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { userData, isActionValidForUser } = useUserContext();
  const { steps, summary, isResolved, isFetching, lastSettledAt, refresh } =
    useSystemSetupStatus();

  const previousPathRef = useRef(null);
  // { path, notBefore, isGated, isWarnable }: a visit still owed a verdict,
  // and the earliest settle time its data may come from.
  const pendingVisitRef = useRef(null);
  // Id of the gate on screen (0 = none). An id, not a boolean: a gate closed
  // by navigation resolves late and must not clear the flag of a newer gate.
  const openGateIdRef = useRef(0);
  const gateSeqRef = useRef(0);

  const openStatusPage = useCallback(() => {
    toast.dismiss(TOAST_ID);
    navigate(STATUS_PAGE_ROUTE);
  }, [navigate]);

  // Programmatic close resolves Swal with no `dismiss` reason, which the gate
  // treats as "do nothing" - the navigation that closed it already happened.
  const closeGate = () => {
    if (!openGateIdRef.current) return;
    openGateIdRef.current = 0;
    Swal.close();
  };

  const showToast = () => {
    const render = (
      <SetupWarningToast summary={summary} onOpenStatus={openStatusPage} />
    );

    if (toast.isActive(TOAST_ID)) {
      toast.update(TOAST_ID, { render });
      return;
    }

    toast.warn(render, {
      toastId: TOAST_ID,
      autoClose: warning.toastAutoCloseMs,
      closeOnClick: false
    });
  };

  const showWarningSweetAlert = async () => {
    toast.dismiss(TOAST_ID);
    const { title } = warningCopy(summary);
    const items = summary.attentionSteps.map(
      (step) =>
        `${escapeHtml(numberedTitle(step))} - ${
          step.status === SETUP_STEP_STATUS.UNKNOWN
            ? 'could not be verified'
            : 'not done'
        }`
    );

    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title,
      html: `<p>${summary.attentionSteps.length} of ${summary.total} required steps need attention. Transactions need all of them in place.</p>${asHtmlList(items)}`,
      showCancelButton: true,
      confirmButtonText: 'View system health',
      cancelButtonText: 'Later',
      reverseButtons: true
    });

    if (isConfirmed) openStatusPage();
  };

  const showWarning = () => {
    const seenKey = `${SWAL_SEEN_KEY}:${userData?.id ?? ''}`;
    const wantsSweetAlert =
      warning.mode === 'swal' ||
      (warning.mode === 'swalOnceThenToast' && !wasSeen(seenKey));

    // Never replace a SweetAlert that is already open: Swal is a singleton,
    // and replacing someone's confirmation resolves it as dismissed.
    if (wantsSweetAlert && !Swal.isVisible()) {
      markSeen(seenKey);
      void showWarningSweetAlert();
      return;
    }

    showToast();
  };

  // Same shape as postedVoucherBlockedAlert: no close button, no Escape, no
  // outside click, backdrop kept. Its buttons only ever lead away.
  const showStrictGate = async (step) => {
    const [first] = step.strictBlockers;
    const canOpenFirst = isActionValidForUser(`/${first.primaryRoute}`);
    const items = step.strictBlockers.map(
      (blocker) =>
        `<b>${escapeHtml(numberedTitle(blocker))}</b> - ${escapeHtml(
          blocker.problems?.[0] ?? 'Not complete yet.'
        )}`
    );

    gateSeqRef.current += 1;
    const gateId = gateSeqRef.current;
    openGateIdRef.current = gateId;
    const result = await Swal.fire({
      icon: 'warning',
      title: `${step.title} is blocked`,
      html: `<p>${escapeHtml(step.strictReason ?? '')} Complete this first:</p>${asHtmlList(items)}`,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showCloseButton: false,
      showConfirmButton: canOpenFirst,
      confirmButtonText: `Open ${first.title}`,
      showCancelButton: true,
      cancelButtonText: 'View system health'
    });
    if (openGateIdRef.current === gateId) openGateIdRef.current = 0;

    if (result.isConfirmed) navigate(`/${first.primaryRoute}`);
    else if (result.dismiss === Swal.DismissReason.cancel) {
      navigate(STATUS_PAGE_ROUTE);
    }
  };

  // Register each page visit, refreshing first when the data may be stale.
  useEffect(() => {
    const previousPath = previousPathRef.current;
    if (previousPath === pathname) return; // StrictMode's second run
    previousPathRef.current = pathname;

    // A gate belongs to the page that raised it (browser Back while open).
    closeGate();

    const isGated = isPathInRoutes(pathname, GATED_ROUTES);
    const isWarnable =
      warning.enabled && !isPathInRoutes(pathname, WARNING_FREE_ROUTES);

    if (!isWarnable) toast.dismiss(TOAST_ID);
    if (!isGated && !isWarnable) {
      pendingVisitRef.current = null;
      return;
    }

    // Setup routes are the only place the status can change, so leaving one
    // always re-checks; a gate decides whether a page can be used at all, so
    // entering one never trusts an older answer (the first load is fresh).
    const leftSetupRoute =
      previousPath !== null && isPathInRoutes(previousPath, WARNING_FREE_ROUTES);
    const isStale =
      lastSettledAt > 0 &&
      Date.now() - lastSettledAt > SYSTEM_SETUP_CONFIG.refresh.staleAfterMs;
    const needsFreshData =
      leftSetupRoute || isStale || (isGated && previousPath !== null);

    // Stamped BEFORE the refresh starts, so only an answer to this refresh
    // can satisfy it. allSettled never rejects; the effect below waits.
    pendingVisitRef.current = {
      path: pathname,
      notBefore: needsFreshData ? Date.now() : 0,
      isGated,
      isWarnable
    };
    if (needsFreshData) void refresh();
  }, [pathname]);

  // Deliver the verdict once the data for this visit is in.
  useEffect(() => {
    const pending = pendingVisitRef.current;
    if (pending?.path !== pathname) return;
    if (!isResolved || isFetching || lastSettledAt < pending.notBefore) return;
    pendingVisitRef.current = null;

    if (pending.isGated) {
      const step = findStepForPath(steps, pathname);
      if (step?.strictBlockers?.length) {
        void showStrictGate(step);
        return;
      }
    }

    if (!pending.isWarnable) return;

    // Not done OR not verifiable - the checks are mandatory.
    if (!summary.attentionSteps.length) {
      toast.dismiss(TOAST_ID);
      return;
    }

    showWarning();
  }, [pathname, isResolved, isFetching, lastSettledAt, summary, steps]);

  // Logging out unmounts this; leave nothing behind on the login page.
  useEffect(
    () => () => {
      toast.dismiss(TOAST_ID);
      closeGate();
    },
    []
  );

  return null;
};

export default SystemSetupNotifier;
