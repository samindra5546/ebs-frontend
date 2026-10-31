// --- third-party packages ---
import * as yup from 'yup';

export const GL_FIELDS = [
  { key: 'depreciationExpenseAccId', label: 'Depreciation Expense GL' },
  { key: 'accumulatedDepreciationAccId', label: 'Accumulated Depreciation GL' },
  { key: 'gainLossAccId', label: 'Gain/Loss GL' },
  { key: 'revaluationReserveAccId', label: 'Revaluation Reserve GL' },
  { key: 'payableGLId', label: 'Payable GL' },
  { key: 'expenseAccId', label: 'Expense GL' },
  { key: 'receivableAccId', label: 'Receivable GL' },
  { key: 'cashAccId', label: 'Cash GL' },
  { key: 'renovationAccId', label: 'WIP GL' }
];

const requiredSelect = (label) =>
  yup
    .mixed()
    .test(
      'required',
      `${label} is required`,
      (value) => value !== undefined && value !== null && value !== ''
    );

const assetGroupUpdateSchema = yup
  .object(
    Object.fromEntries(
      GL_FIELDS.map(({ key, label }) => [key, requiredSelect(label)])
    )
  )
  .required();

export default assetGroupUpdateSchema;
