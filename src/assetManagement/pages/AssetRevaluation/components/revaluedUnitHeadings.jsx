// --- third-party packages ---
import React from 'react';

// --- @assetManagement module ---
import { nameWithCode } from '@assetManagement/Utils/assetCommon';

// --- local ---
import {
  enumLabel,
  formatAmountOrDash,
  toAmountOrNull
} from '../AssetRevaluation.config';

const INCREASE_COLOR = '#1f9d63';
const DECREASE_COLOR = '#e04552';

const hasValue = (value) => value === 0 || Boolean(value);

const changeColor = (before, after) => {
  const delta = (toAmountOrNull(after) ?? 0) - (toAmountOrNull(before) ?? 0);
  if (delta > 0) return INCREASE_COLOR;
  if (delta < 0) return DECREASE_COLOR;
  return undefined;
};

const afterCell = (before, after) => (
  <span className="fw-semibold" style={{ color: changeColor(before, after) }}>
    {formatAmountOrDash(after)}
  </span>
);

const getRevaluedUnitHeadings = ({
  units = [],
  typeOptions = [],
  basisOptions = []
} = {}) => [
  {
    label: 'Unit Code',
    key: 'unitCode',
    render: (value, unit) => value || unit?.assetCode || '-'
  },
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, unit) => nameWithCode(value, unit?.assetCode) || '-'
  },
  {
    label: 'Revaluation Type',
    key: 'revaluationType',
    render: (value, unit) =>
      enumLabel(typeOptions, value, unit?.revaluationTypeName)
  },
  {
    label: 'Basis',
    key: 'valuationBasis',
    render: (value, unit) =>
      enumLabel(basisOptions, value, unit?.valuationBasisName)
  },
  {
    label: 'Amount',
    key: 'revaluationAmount',
    className: 'text-end',
    render: (value, unit) => (
      <span
        className="fw-semibold"
        style={{
          color: changeColor(unit?.totalCostBefore, unit?.totalCostAfter)
        }}>
        {formatAmountOrDash(value)}
      </span>
    )
  },
  {
    label: 'Cost Before',
    key: 'totalCostBefore',
    className: 'text-end',
    render: (value) => formatAmountOrDash(value)
  },
  {
    label: 'Cost After',
    key: 'totalCostAfter',
    className: 'text-end',
    render: (value, unit) => afterCell(unit?.totalCostBefore, value)
  },
  ...((units ?? []).some((unit) => hasValue(unit?.accumulatedDepreciation))
    ? [
        {
          label: 'Accumulated Depreciation',
          key: 'accumulatedDepreciation',
          className: 'text-end',
          render: (value) => formatAmountOrDash(value)
        }
      ]
    : []),
  {
    label: 'Book Value Before',
    key: 'writtenDownValueBefore',
    className: 'text-end',
    render: (value) => formatAmountOrDash(value)
  },
  {
    label: 'Book Value After',
    key: 'writtenDownValueAfter',
    className: 'text-end',
    render: (value, unit) => afterCell(unit?.writtenDownValueBefore, value)
  }
];

export default getRevaluedUnitHeadings;
