// --- local ---
import { SETUP_SECTION, SYSTEM_SETUP_CONFIG } from './systemSetupConfig';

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
  // Not done, and a prerequisite is still pending/blocked.
  BLOCKED: 'blocked',
  // Could not be verified (request failed, section missing, unknown shape).
  // Never counted as missing and never warned about.
  UNKNOWN: 'unknown',
  LOADING: 'loading'
};

const INCOMPLETE = new Set([SETUP_STEP_STATUS.PENDING, SETUP_STEP_STATUS.BLOCKED]);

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

export const isWarningFreePath = (pathname, warningFreeRoutes) =>
  warningFreeRoutes.has(routeSegment(pathname));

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
      ...own
    };
  });

  // Second pass: an incomplete step with an outstanding prerequisite is
  // BLOCKED rather than PENDING. Only known-incomplete prerequisites block;
  // an unverified one does not, and disabled steps are absent from `byKey`,
  // so depending on one is treated as satisfied.
  const byKey = new Map(resolved.map((step) => [step.key, step]));

  return resolved.map((step) => {
    if (step.status !== SETUP_STEP_STATUS.PENDING) return step;

    const waitingOn = (step.dependsOn ?? [])
      .map((key) => byKey.get(key))
      .filter((dependency) => dependency && INCOMPLETE.has(dependency.status))
      .map(({ key, title, number }) => ({ key, title, number }));

    return waitingOn.length
      ? { ...step, status: SETUP_STEP_STATUS.BLOCKED, waitingOn }
      : step;
  });
};

export const summarizeSetupSteps = (steps = []) => {
  const required = steps.filter((step) => step.required);
  const countOf = (status) =>
    required.filter((step) => step.status === status).length;

  const completed = countOf(SETUP_STEP_STATUS.COMPLETE);
  const incompleteSteps = required.filter((step) => INCOMPLETE.has(step.status));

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
    incompleteSteps,
    // The first step the user can act on right now. A dependency cycle can
    // leave everything blocked, so fall back to the first incomplete one.
    nextStep:
      incompleteSteps.find((step) => step.status === SETUP_STEP_STATUS.PENDING) ??
      incompleteSteps[0] ??
      null,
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

  steps.forEach((step) =>
    (step?.dependsOn ?? []).forEach((key) => {
      if (!keys.has(key)) {
        problems.push(`Step "${step?.key}" depends on unknown step "${key}".`);
      }
    })
  );

  // Cycle check (depth-first, white/grey/black).
  const byKey = new Map(steps.map((step) => [step?.key, step]));
  const state = new Map();
  const visit = (key, path) => {
    if (state.get(key) === 'done') return;
    if (state.get(key) === 'visiting') {
      problems.push(`Dependency cycle: ${[...path, key].join(' -> ')}.`);
      return;
    }
    state.set(key, 'visiting');
    (byKey.get(key)?.dependsOn ?? []).forEach((next) => {
      if (byKey.has(next)) visit(next, [...path, key]);
    });
    state.set(key, 'done');
  };
  steps.forEach((step) => visit(step?.key, []));

  return problems;
};
