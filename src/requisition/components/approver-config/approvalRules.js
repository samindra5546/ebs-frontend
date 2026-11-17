// Approver amount rules: what each saved approver's `threshold` /
// `minValue` / `maxValue` means, said in words, and which approvers a
// requisition of a given amount reaches. Pure, no React - shared by the
// configuration builder (where the rules are set) and the configuration list
// (where they are read).
//
// Meaning, as the builder's own hint puts it: an approver with a threshold is
// required "only above an amount, or within an amount range"; an approver
// without one is required for every requisition. Steps run in `sequence`
// order and a step whose rule does not match the amount is skipped.

export const THRESHOLD_TYPE = {
  ALWAYS: 'always',
  ABOVE: 'above',
  BETWEEN: 'between'
};

// Backend `threshold` enum. ASSUMED 1/2/3 - the sample payload only showed 1;
// confirm the real numbers with the backend and change them here only.
// (A later list response matched it: a 500 - 10,000 approver came back as 3.)
export const THRESHOLD_CODE = {
  [THRESHOLD_TYPE.ALWAYS]: 1,
  [THRESHOLD_TYPE.ABOVE]: 2,
  [THRESHOLD_TYPE.BETWEEN]: 3
};

export const thresholdTypeOf = (code) =>
  Object.keys(THRESHOLD_CODE).find((k) => THRESHOLD_CODE[k] === code) ??
  THRESHOLD_TYPE.ALWAYS;

const toAmount = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

// `{ type, min, max }` of one saved user row. A row whose amounts are missing
// for its type reads as ALWAYS, the same way the builder hydrates it.
export const approvalRuleOf = (user) => {
  const type = thresholdTypeOf(user?.threshold);
  const min = toAmount(user?.minValue);
  const max = toAmount(user?.maxValue);
  if (type === THRESHOLD_TYPE.ABOVE && min !== null)
    return { type, min, max: null };
  if (type === THRESHOLD_TYPE.BETWEEN && min !== null && max !== null)
    return { type, min, max };
  return { type: THRESHOLD_TYPE.ALWAYS, min: null, max: null };
};

// Same grouping as the backend's own `thresholdLabel` ("10,000").
export const formatAmount = (value) =>
  Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 });

// Short form for a chip: "Any amount" / "Above 100,000" / "500 – 10,000".
export const ruleShortLabel = (rule) => {
  if (rule.type === THRESHOLD_TYPE.ABOVE)
    return `Above ${formatAmount(rule.min)}`;
  if (rule.type === THRESHOLD_TYPE.BETWEEN)
    return `${formatAmount(rule.min)} – ${formatAmount(rule.max)}`;
  return 'Any amount';
};

// Sentence form for a tooltip / the detail table.
export const ruleSentence = (rule) => {
  if (rule.type === THRESHOLD_TYPE.ABOVE)
    return `Only requisitions above ${formatAmount(rule.min)}`;
  if (rule.type === THRESHOLD_TYPE.BETWEEN)
    return `Only requisitions from ${formatAmount(rule.min)} to ${formatAmount(rule.max)}`;
  return 'Every requisition, any amount';
};

// ASSUMED edges: "Above" is strict (the backend label reads "> 100,000"),
// a range includes both ends.
export const ruleApplies = (rule, amount) => {
  if (rule.type === THRESHOLD_TYPE.ABOVE) return amount > rule.min;
  if (rule.type === THRESHOLD_TYPE.BETWEEN)
    return amount >= rule.min && amount <= rule.max;
  return true;
};

export const sortBySequence = (users) =>
  [...(users ?? [])].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

export const userDisplayName = (user) =>
  user?.employeeName || user?.userName || '';

// Users in sequence order as `{ ...user, step, rule }`. `step` is the
// position - the number the list shows - not the raw `sequence`, which may
// have gaps.
export const toSteps = (users) =>
  sortBySequence(users).map((user, i) => ({
    ...user,
    step: i + 1,
    rule: approvalRuleOf(user)
  }));

// The configuration read the other way round: for each amount band, the
// approvers a requisition in that band goes to, in sequence order.
//
// Bands are cut at every amount any rule mentions and each band is judged at
// a point strictly inside it, so the result does not depend on how exactly a
// boundary amount is treated. Neighbouring bands with the same approvers are
// merged. A band with no approver is returned with an empty `approvers` list -
// that is a gap in the configuration, worth showing.
//
// Returns [{ key, label, approvers: [{ ...user, step, rule }] }].
export const buildAmountBands = (users) => {
  const steps = toSteps(users);

  const cuts = [
    ...new Set(
      steps.flatMap(({ rule }) =>
        rule.type === THRESHOLD_TYPE.ALWAYS
          ? []
          : [rule.min, rule.max].filter((v) => v !== null && v > 0)
      )
    )
  ].sort((a, b) => a - b);

  if (!cuts.length)
    return steps.length
      ? [{ key: 'any', label: 'Any amount', from: 0, to: null, approvers: steps }]
      : [];

  // [from, to) pairs; `to: null` is open-ended.
  const ranges = [
    { from: 0, to: cuts[0] },
    ...cuts.map((from, i) => ({ from, to: cuts[i + 1] ?? null }))
  ];

  const bands = ranges.map(({ from, to }) => {
    const probe = to === null ? from + 1 : (from + to) / 2;
    return {
      from,
      to,
      approvers: steps.filter(({ rule }) => ruleApplies(rule, probe))
    };
  });

  const sameApprovers = (a, b) =>
    a.approvers.length === b.approvers.length &&
    a.approvers.every((s, i) => s === b.approvers[i]);

  const merged = bands.reduce((acc, band) => {
    const last = acc[acc.length - 1];
    if (last && sameApprovers(last, band)) {
      last.to = band.to;
      return acc;
    }
    return [...acc, { ...band }];
  }, []);

  return merged.map((band) => ({
    ...band,
    key: `${band.from}-${band.to ?? 'up'}`,
    label:
      band.to === null
        ? band.from === 0
          ? 'Any amount'
          : `Above ${formatAmount(band.from)}`
        : band.from === 0
          ? `Up to ${formatAmount(band.to)}`
          : `${formatAmount(band.from)} – ${formatAmount(band.to)}`
  }));
};
