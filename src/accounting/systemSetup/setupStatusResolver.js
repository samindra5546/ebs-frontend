// --- local ---
import {
  SETUP_SECTION,
  SETUP_SECTION_STATUS,
  SYSTEM_SETUP_CONFIG
} from './systemSetupConfig';

// ============================================================
// Pure status logic for the system setup feature - no React, no requests.
// Everything that decides "is this step done?" lives here, so the status page
// and the global warning can never disagree: both read the one model the
// provider builds with these functions.
// ============================================================

export const SETUP_STEP_STATUS = {
  COMPLETE: 'complete',
  // Not done, and nothing it depends on is outstanding - the user can act now.
  PENDING: 'pending',
  // Not done, and a prerequisite is unmet (pending, blocked or unverified).
  BLOCKED: 'blocked',
  // Could not be verified (non-200, section missing, unknown shape). The
  // checks are mandatory, so this counts as NOT done: it warns, it blocks
  // dependents and it trips strict gates.
  UNKNOWN: 'unknown',
  // Transient; nothing is decided while any step is still loading.
  LOADING: 'loading'
};

// Known not done.
const INCOMPLETE = new Set([SETUP_STEP_STATUS.PENDING, SETUP_STEP_STATUS.BLOCKED]);

// Not done or not verifiable - fails a prerequisite and earns a warning.
const UNMET = new Set([...INCOMPLETE, SETUP_STEP_STATUS.UNKNOWN]);

// The backend uses the all-zero GUID as "nothing saved" (VoucherNumberFormat
// ships it as `id` even when configured), so it can't count as a value.
const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

export const hasValue = (value) => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed !== '' && trimmed !== EMPTY_GUID;
  }
  if (Array.isArray(value)) return value.length > 0;
  return true;
};

// Only "Configured" has been observed. Compared case-insensitively, and
// "Completed"/"Complete" accepted too, so a cosmetic backend rename does not
// flip every section to pending.
const CONFIGURED_STATUSES = new Set(['configured', 'completed', 'complete']);

export const isConfiguredStatus = (status) =>
  CONFIGURED_STATUSES.has(String(status ?? '').trim().toLowerCase());

/** `'/fiscal-year/x'` -> `'fiscal-year'`, matching how routes are authorized. */
export const routeSegment = (route = '') =>
  String(route).split('/').find(Boolean) ?? '';

export const getEnabledSteps = (config = SYSTEM_SETUP_CONFIG) =>
  (config?.steps ?? []).filter((step) => step?.enabled);

/**
 * Routes that never get the warning: every enabled step's routes, the status
 * page, and `warning.extraExcludedRoutes`. Compared on the first path segment,
 * the same way UserProvider authorizes a route - so `/fiscal-year` is free but
 * `/fiscal-year-closing` is not.
 */
export const getWarningFreeRoutes = (config = SYSTEM_SETUP_CONFIG) =>
  new Set(
    [
      config?.statusPage?.path,
      ...getEnabledSteps(config).flatMap((step) => step?.routes ?? []),
      ...(config?.warning?.extraExcludedRoutes ?? [])
    ]
      .map(routeSegment)
      .filter(Boolean)
  );

/** Routes of enabled steps that carry a `strictDependsOn` gate. */
export const getStrictlyGatedRoutes = (config = SYSTEM_SETUP_CONFIG) =>
  new Set(
    getEnabledSteps(config)
      .filter((step) => step?.strictDependsOn?.length)
      .flatMap((step) => step?.routes ?? [])
      .map(routeSegment)
      .filter(Boolean)
  );

/** Is `pathname` (by first segment) in a set built by the two getters above? */
export const isPathInRoutes = (pathname, routeSet) =>
  routeSet.has(routeSegment(pathname));

// Paginated list endpoints are not uniform: CommonTable consumers get
// `{ data: rows, totalPages, totalRecords }`, others nest one level deeper
// (`{ data: { data: rows, totalRecords } }`, as CommonSetup's own dimension
// items do). Swagger documents no response bodies, so accept both.
const finiteOrNull = (value) =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const findRows = (payload) => {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return null;
};

export const readRecordCount = (payload) => {
  const total =
    finiteOrNull(payload?.totalRecords) ??
    finiteOrNull(payload?.data?.totalRecords);
  if (total !== null) return { total, hasRecords: total > 0 };

  const rows = findRows(payload);
  // hasRecords null = the response had neither a total nor rows: the shape is
  // unknown, which must read as "unverified", not as "no records".
  return { total: null, hasRecords: rows ? rows.length > 0 : null };
};

const toDetailRows = (rows) =>
  (rows ?? []).filter(
    (row) => row && hasValue(row.label) && hasValue(row.value)
  );

// `describe` is display-only; a throw in it must not take the whole model down.
const safeDescribe = (step, data, section) => {
  try {
    return toDetailRows(step?.describe?.(data, section));
  } catch {
    return [];
  }
};

const missingRequiredFields = (requiredFields, data) =>
  (requiredFields ?? [])
    .filter((field) =>
      field?.isPresent ? !field.isPresent(data) : !hasValue(data?.[field?.key])
    )
    .map((field) => field?.label);

const resolveBackendStep = (step, section) => {
  const sectionName = step?.source?.section;

  if (!section) {
    return {
      status: SETUP_STEP_STATUS.UNKNOWN,
      problems: [`The setup status service did not report "${sectionName}".`]
    };
  }

  const data = step?.selectData ? step.selectData(section?.data) : section?.data;
  const base = {
    backendStatus: section?.status ?? null,
    isLocked: Boolean(section?.isLocked),
    details: safeDescribe(step, data, section)
  };

  if (!isConfiguredStatus(section?.status)) {
    const reportedStatus = section?.status ? ` (status: ${section.status})` : '';
    return {
      ...base,
      status: SETUP_STEP_STATUS.PENDING,
      problems: [section?.message || `Not configured yet${reportedStatus}.`]
    };
  }

  // requiredFields need the section's saved values. `Status` (unlike
  // `StatusAndData`) sends `data: null`, so skip rather than call every field
  // missing if the provider is ever pointed at it.
  const missingFields =
    data === null || data === undefined
      ? []
      : missingRequiredFields(step?.requiredFields, data);

  let checkProblems = [];
  try {
    checkProblems = (step?.check?.(data, section) ?? []).filter(Boolean);
  } catch {
    checkProblems = [];
  }

  const problems = [
    ...(missingFields.length ? [`Missing: ${missingFields.join(', ')}.`] : []),
    ...checkProblems
  ];

  return {
    ...base,
    missingFields,
    problems,
    status: problems.length
      ? SETUP_STEP_STATUS.PENDING
      : SETUP_STEP_STATUS.COMPLETE
  };
};

// A query that has never produced data is LOADING until it fails, then
// UNKNOWN. Once it has data, a later failed refresh keeps the last good answer
// instead of flipping the step to "unverified" (React Query v4 keeps `data`
// alongside `isError`) - otherwise one network blip would flap the warning.
const pendingQueryState = (query, failureMessage) => {
  if (query?.data !== undefined) return null;
  if (query?.isError) {
    return { status: SETUP_STEP_STATUS.UNKNOWN, problems: [failureMessage] };
  }
  return { status: SETUP_STEP_STATUS.LOADING };
};

// Dimension items are linked parent -> child only once the item mapping
// (`/dimension-item-mapping`) is set up. Without it every dimension's items are
// independent and the dimension dropdowns render flat instead of cascading -
// applied in useCompanyDimensions, read here because it is the same response.
//
// Only an explicit NotConfigured means flat. A failed request, a missing
// section, `Error` or an unrecognised status all keep the items LINKED, the
// behaviour from before this rule: a cascade on an unmapped company only
// leaves the child dropdowns empty (dimensions are optional), while a flat form
// on a mapped company would let users save combinations the mapping forbids.
export const resolveDimensionMapping = (statusQuery) => {
  // Same rule as pendingQueryState: a failed refresh keeps the last answer.
  if (statusQuery?.data === undefined) {
    return { isKnown: Boolean(statusQuery?.isError), isLinked: true };
  }

  const sections = statusQuery.data?.data?.sections;
  const section = (Array.isArray(sections) ? sections : []).find(
    (entry) => entry?.section === SETUP_SECTION.CompanyDimensionItemsMapping
  );
  const status = String(section?.status ?? '').trim().toLowerCase();

  return {
    isKnown: true,
    isLinked: status !== SETUP_SECTION_STATUS.NotConfigured.toLowerCase()
  };
};

const resolveProbeStep = (step, probe) => {
  const source = step?.source ?? {};

  const notReady = pendingQueryState(
    probe,
    'Could not be checked - the request failed.'
  );
  if (notReady) return notReady;

  if (source.evaluate) {
    try {
      const { isComplete, problems = [] } = source.evaluate(probe.data) ?? {};
      return {
        status: isComplete ? SETUP_STEP_STATUS.COMPLETE : SETUP_STEP_STATUS.PENDING,
        problems: isComplete ? [] : problems
      };
    } catch {
      return { status: SETUP_STEP_STATUS.UNKNOWN, problems: ['Could not be evaluated.'] };
    }
  }

  const { total, hasRecords } = readRecordCount(probe.data);

  if (hasRecords === null) {
    return {
      status: SETUP_STEP_STATUS.UNKNOWN,
      problems: ['Could not be checked - unrecognised response.']
    };
  }

  return {
    count: total,
    details: toDetailRows([
      {
        label: source.countLabel ?? 'Records',
        value: total ?? (hasRecords ? 'At least one' : 'None')
      }
    ]),
    status: hasRecords ? SETUP_STEP_STATUS.COMPLETE : SETUP_STEP_STATUS.PENDING,
    problems: hasRecords ? [] : [source.emptyMessage ?? 'No records found yet.']
  };
};

const sourceLabelOf = (step) =>
  step?.source?.type === 'backend'
    ? `CommonSetup · ${step.source.section}`
    : String(step?.source?.endpoint ?? '').replace(/\?$/, '');

/**
 * Build the per-step model.
 *
 * @param {object}   args
 * @param {object}   args.config        SYSTEM_SETUP_CONFIG
 * @param {object}   args.statusQuery   React Query result for StatusAndData
 * @param {object}   args.probeResults  { [stepKey]: React Query result }
 */
export const resolveSetupSteps = ({
  config = SYSTEM_SETUP_CONFIG,
  statusQuery,
  probeResults = {}
}) => {
  const sections = new Map(
    (statusQuery?.data?.data?.sections ?? []).map((section) => [
      section?.section,
      section
    ])
  );

  const statusNotReady = pendingQueryState(
    statusQuery,
    'Could not be checked - the setup status request failed.'
  );

  const resolved = getEnabledSteps(config).map((step, index) => {
    const own =
      step?.source?.type === 'backend'
        ? (statusNotReady ??
          resolveBackendStep(step, sections.get(step.source.section)))
        : resolveProbeStep(step, probeResults[step?.key]);

    return {
      ...step,
      number: index + 1,
      primaryRoute: routeSegment(step?.routes?.[0]),
      sourceLabel: sourceLabelOf(step),
      backendStatus: null,
      isLocked: false,
      count: null,
      details: [],
      missingFields: [],
      problems: [],
      waitingOn: [],
      strictBlockers: [],
      ...own
    };
  });

  // Second pass, over the first pass's own statuses (PENDING and BLOCKED are
  // both unmet, so a chain needs no fixed-point loop). Disabled steps are
  // absent from `byKey`, so depending on one counts as met.
  const byKey = new Map(resolved.map((step) => [step.key, step]));

  return resolved.map((step) => {
    const strictKeys = new Set(step.strictDependsOn ?? []);
    const unmet = [...new Set([...(step.dependsOn ?? []), ...strictKeys])]
      .map((key) => byKey.get(key))
      .filter((dependency) => dependency && UNMET.has(dependency.status))
      .map((dependency) => ({
        key: dependency.key,
        title: dependency.title,
        number: dependency.number,
        primaryRoute: dependency.primaryRoute,
        status: dependency.status,
        problems: dependency.problems,
        strict: strictKeys.has(dependency.key)
      }));

    // Gate input - independent of this step's own status: a step already
    // complete is still blocked while the thing its data hangs off is not.
    const withBlockers = {
      ...step,
      strictBlockers: unmet.filter((prerequisite) => prerequisite.strict)
    };

    return step.status === SETUP_STEP_STATUS.PENDING && unmet.length
      ? { ...withBlockers, status: SETUP_STEP_STATUS.BLOCKED, waitingOn: unmet }
      : withBlockers;
  });
};

/** The enabled step that owns `pathname` (first segment), if any. */
export const findStepForPath = (steps, pathname) => {
  const segment = routeSegment(pathname);
  if (!segment) return null;
  return (
    steps.find((step) =>
      (step.routes ?? []).some((route) => routeSegment(route) === segment)
    ) ?? null
  );
};

export const summarizeSetupSteps = (steps = []) => {
  const required = steps.filter((step) => step.required);
  const countOf = (status) =>
    required.filter((step) => step.status === status).length;

  const completed = countOf(SETUP_STEP_STATUS.COMPLETE);
  const firstWith = (status) =>
    required.find((step) => step.status === status) ?? null;

  return {
    total: required.length,
    completed,
    pending: countOf(SETUP_STEP_STATUS.PENDING),
    blocked: countOf(SETUP_STEP_STATUS.BLOCKED),
    unknown: countOf(SETUP_STEP_STATUS.UNKNOWN),
    loading: countOf(SETUP_STEP_STATUS.LOADING),
    percent: required.length
      ? Math.round((completed / required.length) * 100)
      : 100,
    // Known not done (pending + blocked).
    incompleteSteps: required.filter((step) => INCOMPLETE.has(step.status)),
    // Checks that did not succeed.
    unverifiedSteps: required.filter(
      (step) => step.status === SETUP_STEP_STATUS.UNKNOWN
    ),
    // Everything the toast reports: not done OR not verifiable, in order.
    attentionSteps: required.filter((step) => UNMET.has(step.status)),
    // The first step the user can act on: something to do, else a check to
    // re-run, else (a dependency cycle) the first blocked one.
    nextStep:
      firstWith(SETUP_STEP_STATUS.PENDING) ??
      firstWith(SETUP_STEP_STATUS.UNKNOWN) ??
      firstWith(SETUP_STEP_STATUS.BLOCKED),
    isReady: completed === required.length
  };
};

/**
 * Catches the mistakes an edit to systemSetupConfig.js can make. Returns a list
 * of problems; empty means valid. Run once in development (see the provider).
 */
export const validateSetupConfig = (config = SYSTEM_SETUP_CONFIG) => {
  const problems = [];
  const steps = config?.steps ?? [];
  const keys = new Set();
  const sections = new Set(Object.values(SETUP_SECTION));

  steps.forEach((step, index) => {
    const label = step?.key ? `"${step.key}"` : `#${index + 1}`;

    if (!step?.key) problems.push(`Step ${label} has no key.`);
    else if (keys.has(step.key)) problems.push(`Duplicate step key ${label}.`);
    keys.add(step?.key);

    if (!step?.routes?.length) problems.push(`Step ${label} has no routes.`);

    if (step?.source?.type === 'backend') {
      if (!sections.has(step.source.section)) {
        problems.push(
          `Step ${label} reads unknown backend section "${step.source.section}".`
        );
      }
    } else if (step?.source?.type === 'probe') {
      if (!step.source.endpoint) problems.push(`Step ${label} probe has no endpoint.`);
    } else {
      problems.push(`Step ${label} needs source.type 'backend' or 'probe'.`);
    }
  });

  const prerequisitesOf = (step) => [
    ...(step?.dependsOn ?? []),
    ...(step?.strictDependsOn ?? [])
  ];

  steps.forEach((step) => {
    prerequisitesOf(step).forEach((key) => {
      if (!keys.has(key)) {
        problems.push(`Step "${step?.key}" depends on unknown step "${key}".`);
      }
    });
    if (step?.strictDependsOn?.length && !step?.strictReason) {
      problems.push(`Step "${step?.key}" has strictDependsOn but no strictReason.`);
    }
  });

  // Cycle check (depth-first, white/grey/black) over both kinds of dependency.
  const byKey = new Map(steps.map((step) => [step?.key, step]));
  const state = new Map();
  const visit = (key, path) => {
    if (state.get(key) === 'done') return;
    if (state.get(key) === 'visiting') {
      problems.push(`Dependency cycle: ${[...path, key].join(' -> ')}.`);
      return;
    }
    state.set(key, 'visiting');
    prerequisitesOf(byKey.get(key)).forEach((next) => {
      if (byKey.has(next)) visit(next, [...path, key]);
    });
    state.set(key, 'done');
  };
  steps.forEach((step) => visit(step?.key, []));

  return problems;
};
