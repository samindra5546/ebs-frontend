// --- @accounting module ---
import formatTransaction from '@accounting/pages/reports/transactionHelper';
import { ChartOfAccounts } from '@accounting/utils/constants';

const DEBIT_NATURE = [ChartOfAccounts.Asset, ChartOfAccounts.Expense];
const CREDIT_NATURE = [
  ChartOfAccounts.Liability,
  ChartOfAccounts.Equity,
  ChartOfAccounts.Income
];

export default function CurrentBalance({ watch, base }) {
  const accTypeId = parseInt(watch(`${base}.currentAccTypeId`));
  const currentBalance = watch(`${base}.currentBalance`);
  const drAmount = watch(`${base}.drAmount`);
  const crAmount = watch(`${base}.crAmount`);

  if (!accTypeId) return null;

  const balance =
    (parseFloat(currentBalance) || 0) +
    ((parseFloat(drAmount) || 0) - (parseFloat(crAmount) || 0));

  const { amount, transactionType } = formatTransaction(accTypeId, balance);

  const isAgainstNature =
    (DEBIT_NATURE.includes(accTypeId) && transactionType === 'Cr.') ||
    (CREDIT_NATURE.includes(accTypeId) && transactionType === 'Dr.');

  return (
    <div
      className={isAgainstNature ? 'text-danger' : 'text-muted'}
      style={{ fontSize: '0.65rem', paddingLeft: '0.875rem' }}
      data-testid="voucher-row-current-balance">
      C.B. : {amount ?? 0} {transactionType}
    </div>
  );
}
