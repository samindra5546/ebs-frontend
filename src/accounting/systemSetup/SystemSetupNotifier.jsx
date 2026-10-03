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
import { getWarningFreeRoutes, isWarningFreePath } from './setupStatusResolver';
import { SYSTEM_SETUP_CONFIG } from './systemSetupConfig';
import { useSystemSetupStatus } from './SystemSetupStatusProvider';

// ============================================================
// The "setup incomplete" warning - informs, never blocks.
// ============================================================
// Fires once per page visit (per pathname change, NOT per location.key: URL
// pagination pushes ?page=N on every pager click and would re-toast each time)
// on any route outside the warning-free list. Waits for fresh data whenever
// the visit follows a setup route, so finishing a step and moving on never
// shows a warning about the step just finished.
// ============================================================

const { warning, statusPage } = SYSTEM_SETUP_CONFIG;

const TOAST_ID = 'system-setup-incomplete';
const SWAL_SEEN_KEY = 'system-setup-warning-seen';
const MAX_LISTED_STEPS = 3;
const WARNING_FREE_ROUTES = getWarningFreeRoutes(SYSTEM_SETUP_CONFIG);

const numberedTitle = (step) => `${step.number}. ${step.title}`;

const listTitles = (steps) => {
  const titles = steps.map((step) => step.title);
  if (titles.length <= MAX_LISTED_STEPS) return titles.join(', ');
  const hidden = titles.length - MAX_LISTED_STEPS;
  return `${titles.slice(0, MAX_LISTED_STEPS).join(', ')} and ${hidden} more`;
};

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

// Rendered by the ToastContainer in ThemeContext, which sits OUTSIDE the
// router and UserProvider: no hooks in here, everything arrives as props.
const SetupWarningToast = ({ summary, onOpenStatus }) => (
  <div data-testid="setup-warning-toast">
    <div className="fw-semibold">System setup is incomplete</div>
    <div className="small mt-1">
      {summary.incompleteSteps.length} of {summary.total} required steps
      pending: {listTitles(summary.incompleteSteps)}.
    </div>
    {summary.nextStep && (
      <div className="small mt-1">Next: {numberedTitle(summary.nextStep)}</div>
    )}
    <button
      type="button"
      className="btn btn-warning btn-sm mt-2"
      data-testid="setup-warning-open-status"
      onClick={onOpenStatus}>
      View setup status
    </button>
  </div>
);

const SystemSetupNotifier = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { summary, isResolved, isFetching, lastSettledAt, refresh } =
    useSystemSetupStatus();

  const previousPathRef = useRef(null);
  // { path, notBefore }: a visit still owed a verdict, and the earliest
  // settle time its data may come from.
  const pendingVisitRef = useRef(null);

  const openStatusPage = useCallback(() => {
    toast.dismiss(TOAST_ID);
    navigate(`/${statusPage.path}`);
  }, [navigate]);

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

  const showSweetAlert = async () => {
    toast.dismiss(TOAST_ID);
    const items = summary.incompleteSteps
      .map((step) => `<li>${escapeHtml(numberedTitle(step))}</li>`)
      .join('');

    const { isConfirmed } = await Swal.fire({
      icon: 'warning',
      title: 'System setup is incomplete',
      html: `<p>${summary.incompleteSteps.length} of ${summary.total} required steps are not done yet. Transactions need all of them in place.</p><ul style="text-align:left;display:inline-block;margin:0">${items}</ul>`,
      showCancelButton: true,
      confirmButtonText: 'View setup status',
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
      void showSweetAlert();
      return;
    }

    showToast();
  };

  // Register each page visit, refreshing first when the data may be stale.
  useEffect(() => {
    const previousPath = previousPathRef.current;
    if (previousPath === pathname) return; // StrictMode's second run
    previousPathRef.current = pathname;

    if (!warning.enabled) return;

    if (isWarningFreePath(pathname, WARNING_FREE_ROUTES)) {
      pendingVisitRef.current = null;
      toast.dismiss(TOAST_ID);
      return;
    }

    // Setup routes are the only place the status can change, so leaving one
    // always re-checks; otherwise re-check once the last answer is stale.
    const leftSetupRoute =
      previousPath !== null &&
      isWarningFreePath(previousPath, WARNING_FREE_ROUTES);
    const isStale =
      lastSettledAt > 0 &&
      Date.now() - lastSettledAt > SYSTEM_SETUP_CONFIG.refresh.staleAfterMs;
    const needsFreshData = leftSetupRoute || isStale;

    // Stamped BEFORE the refresh starts, so only an answer to this refresh
    // can satisfy it. allSettled never rejects; the effect below waits.
    pendingVisitRef.current = {
      path: pathname,
      notBefore: needsFreshData ? Date.now() : 0
    };
    if (needsFreshData) void refresh();
  }, [pathname]);

  // Deliver the verdict once the data for this visit is in.
  useEffect(() => {
    const pending = pendingVisitRef.current;
    if (pending?.path !== pathname) return;
    if (!isResolved || isFetching || lastSettledAt < pending.notBefore) return;
    pendingVisitRef.current = null;

    // Unverified steps are not in incompleteSteps, so a failed check stays
    // silent instead of telling every user the system is broken.
    if (!summary.incompleteSteps.length) {
      toast.dismiss(TOAST_ID);
      return;
    }

    showWarning();
  }, [pathname, isResolved, isFetching, lastSettledAt, summary]);

  // Logging out unmounts this; don't leave a "View setup status" toast on the
  // login page.
  useEffect(() => () => toast.dismiss(TOAST_ID), []);

  return null;
};

export default SystemSetupNotifier;
