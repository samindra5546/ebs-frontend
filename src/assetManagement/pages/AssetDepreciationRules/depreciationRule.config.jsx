export const formatAccount = (name, code) => {
  if (!name) return '';
  return code ? `${name} (${code})` : name;
};

const GL_DISPLAY_FIELDS = [
  { label: 'Fixed Asset GL', name: 'assetGlName', no: 'assetGlAccNo' },
  {
    label: 'Depreciation Expense GL',
    name: 'depreciationExpenseAccName',
    no: 'depreciationExpenseAccNo'
  },
  {
    label: 'Accumulated Depreciation GL',
    name: 'accumulatedDepreciationAccName',
    no: 'accumulatedDepreciationAccNo'
  },
  { label: 'Gain/Loss GL', name: 'gainLossAccName', no: 'gainLossAccNo' },
  {
    label: 'Revaluation Reserve GL',
    name: 'revaluationReserveAccName',
    no: 'revaluationReserveAccNo'
  },
  { label: 'Payable GL', name: 'payableGLName', no: 'payableGLNo' },
  { label: 'Expense GL', name: 'expenseAccName', no: 'expenseAccNo' },
  { label: 'Receivable GL', name: 'receivableAccName', no: 'receivableAccNo' },
  { label: 'Cash GL', name: 'cashAccName', no: 'cashAccNo' }
];

export const toGlRows = (detail = {}) =>
  GL_DISPLAY_FIELDS.map(({ label, name, no }) => ({
    label,
    value: formatAccount(detail?.[name], detail?.[no])
  }));
