// --- third-party packages ---
import * as yup from 'yup';

export const ASSET_GROUP_CODE_MAX_LENGTH = 3;

export const GL_FIELDS = [
  { key: 'depreciationExpenseAccId', label: 'Depreciation Expense GL' },
  { key: 'accumulatedDepreciationAccId', label: 'Accumulated Depreciation GL' },
  { key: 'gainLossAccId', label: 'Gain/Loss GL' },
  { key: 'revaluationReserveAccId', label: 'Revaluation Reserve GL' },
  { key: 'payableGLId', label: 'Payable GL' },
  { key: 'expenseAccId', label: 'Expense GL' },
  { key: 'receivableAccId', label: 'Receivable GL' },
  { key: 'cashAccId', label: 'Cash GL' }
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
  .object({
    assetGroupCode: yup
      .string()
      .trim()
      .required('Asset Group Code is required')
      .max(
        ASSET_GROUP_CODE_MAX_LENGTH,
        `Asset Group Code must be at most ${ASSET_GROUP_CODE_MAX_LENGTH} characters`
      ),
    assetGroupName: yup
      .string()
      .trim()
      .required('Asset Group Name is required')
      .max(200, 'Asset Group Name must be at most 200 characters'),
    assetType: requiredSelect('Asset Type'),
    isActive: yup.boolean(),
    description: yup
      .string()
      .nullable()
      .max(500, 'Description must be at most 500 characters'),
    ...Object.fromEntries(
      GL_FIELDS.map(({ key, label }) => [key, requiredSelect(label)])
    )
  })
  .required();

export default assetGroupUpdateSchema;
