import { useMemo, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Centralises cross-report navigation state (allFilters / stepCounter / goBackRoute).
 *
 * @param {string} myFilterKey  The allFilters key that belongs to the calling report.
 *
 * State source: location.state only. The browser's history API preserves location.state
 * across same-tab refreshes, so no sessionStorage fallback is needed. A fresh sidebar
 * click sets location.state to null, giving an empty starting state as expected.
 */

export function useReportNavigation(myFilterKey) {
  const location = useLocation();
  const navigate = useNavigate();

  // Freeze state at mount — intentionally not reactive to location.state changes.
  // location.state is preserved by the browser on refresh; null on a fresh sidebar click.
  const locationStateRef = useRef(
    location.state?.allFilters ? location.state : {}
  );

  const rawAllFilters = locationStateRef.current?.allFilters;
  const stepCounter = locationStateRef.current?.stepCounter ?? 0;
  const goBackRoute = locationStateRef.current?.goBackRoute ?? [];
  const rawMyFilters = rawAllFilters?.[myFilterKey];
  const rowIdentity = rawMyFilters?.rowIdentity;

  // Memoize so that callers can safely use myFilters as a useEffect dependency.
  // rawMyFilters is derived from the frozen locationStateRef so it never changes
  // reference after mount — the memo only ever computes once.
  const myFilters = useMemo(() => {
    const { rowIdentity: _r, ...rest } = rawMyFilters ?? {};
    return rest;
  }, [rawMyFilters]);

  // ----- Dimension resolution ------------------------------------------------
  // Parse dimensionItem JSON synchronously — no API calls here.
  // dimensionItem shape: { [dimId: GUID]: { id: selectedItemId: GUID } }
  // The filter component's own useDimensionOptions handles loading display options;
  // keeping option-fetching there avoids duplicate network requests.
  const resolvedDimensions = useMemo(() => {
    const rawMeta = myFilters?.dimensionItem;
    if (!rawMeta) return {};
    let parsedMeta;
    try {
      parsedMeta = JSON.parse(rawMeta);
    } catch {
      return {};
    }
    const resolved = {};
    Object.entries(parsedMeta).forEach(([dimId, entry]) => {
      if (entry?.id != null) resolved[`dimension_${dimId}`] = entry.id;
    });
    return resolved;
  }, [myFilters?.dimensionItem]);

  /**
   * Navigate forward to a new report, pushing the current page onto the stack.
   *
   * @param {string} targetRoute       Destination pathname (e.g. '/general-ledger-report')
   * @param {object} opts
   * @param {string} opts.targetFilterKey  allFilters key for the destination report
   * @param {object} opts.targetFilters    Filter values to pre-populate in the destination
   * @param {object} [opts.selfFilters]    Current report's query params to save before leaving.
   *                                       Merged over rawMyFilters — pass the full params state.
   * @param {*}      [opts.selfRowIdentity] Stored as rowIdentity in this report's allFilters
   *                                       entry so the table row is highlighted on return.
   */
  const navigateTo = (
    targetRoute,
    { targetFilterKey, targetFilters, selfFilters, selfRowIdentity }
  ) => {
    if (
      process.env.NODE_ENV === 'development' &&
      targetFilterKey === myFilterKey
    ) {
      console.warn(
        `useReportNavigation: targetFilterKey "${targetFilterKey}" equals myFilterKey — ` +
          'selfRowIdentity merge skipped to avoid overwriting self.'
      );
    }

    const hasSelfUpdate =
      selfFilters !== undefined || selfRowIdentity !== undefined;
    const updatedSelfFilter = hasSelfUpdate
      ? {
          ...(selfFilters ?? rawMyFilters ?? {}),
          ...(selfRowIdentity !== undefined
            ? { rowIdentity: selfRowIdentity }
            : {})
        }
      : undefined;

    const newState = {
      allFilters: {
        ...rawAllFilters,
        [targetFilterKey]: targetFilters,
        ...(hasSelfUpdate && targetFilterKey !== myFilterKey
          ? { [myFilterKey]: updatedSelfFilter }
          : {})
      },
      stepCounter: stepCounter + 1,
      goBackRoute: [...goBackRoute, location.pathname]
    };

    navigate(targetRoute, { state: newState });
  };

  /**
   * Navigate back to the previous report in the stack.
   * No-op when already at the root (stepCounter === 0).
   */
  const goBack = () => {
    if (stepCounter === 0) return;
    const prev = goBackRoute?.[stepCounter - 1];
    if (!prev) return;

    const previousState = {
      allFilters: rawAllFilters,
      stepCounter: stepCounter - 1,
      goBackRoute: goBackRoute.slice(0, -1)
    };

    navigate(prev, { state: previousState });
  };

  return {
    myFilters,
    resolvedDimensions,
    rowIdentity,
    allFilters: rawAllFilters,
    isDeepNavigation: stepCounter > 0,
    navigateTo,
    goBack
  };
}

export default useReportNavigation;

