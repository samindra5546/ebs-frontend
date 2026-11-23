// --- third-party packages ---
import { useWatch } from 'react-hook-form';
import { MdInfoOutline } from 'react-icons/md';

// --- local ---
import { describeRows, planReferenceCopy } from './bankReference';
import useBankReferenceSync from './useBankReferenceSync';

const noteText = (plan) => {
  if (!plan.canCopy)
    return `Bank reference is not copied: this voucher has more than one bank account (${describeRows(
      plan.bankRowIndexes
    )}), so each keeps its own reference.`;

  const kind = plan.isBank ? 'the bank reference' : 'the reference';
  const where = describeRows(plan.sourceIndexes);
  const source = plan.reference
    ? `${kind} of ${where} ("${plan.reference}")`
    : `${kind} of ${where}`;
  const targets = describeRows(plan.emptyRowIndexes);
  const emptyField =
    plan.emptyRowIndexes.length === 1
      ? 'Reference is'
      : 'Reference fields are';
  return `On submit, ${source} will be copied to ${targets}, whose ${emptyField} empty.`;
};

/**
 * One line under a voucher's row table saying what submit will do with the
 * references (see bankReference.js) - the bank reference copy, or, in a voucher
 * with no bank account, the copy of its one reference. Renders nothing when
 * there is nothing to copy.
 *
 * Also keeps the duplicate-reference errors current on both rows
 * (useBankReferenceSync) - it lives here because this is the one component
 * that already watches the voucher's rows, and watching them here means only
 * this line re-renders as the user types (batch can show up to 50 of these).
 */
export default function BankReferenceNote({
  control,
  name,
  countBankLedgers,
  trigger
}) {
  const rows = useWatch({ control, name });
  useBankReferenceSync({ control, name, rows, countBankLedgers, trigger });
  const plan = planReferenceCopy(rows, countBankLedgers);
  if (!plan) return null;

  return (
    <div
      role="note"
      className="d-flex align-items-start gap-1 small text-muted mt-1 px-1"
      data-testid="bank-reference-note">
      <MdInfoOutline
        aria-hidden="true"
        style={{ flexShrink: 0, marginTop: '0.15em', color: 'var(--info)' }}
      />
      <span>{noteText(plan)}</span>
    </div>
  );
}
