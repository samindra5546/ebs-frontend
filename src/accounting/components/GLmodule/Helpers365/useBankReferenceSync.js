// --- third-party packages ---
import { useEffect, useRef } from 'react';
import get from 'lodash/get';
import { useFormState } from 'react-hook-form';

// --- local ---
import { cleanReference, findDuplicateBankReferences } from './bankReference';

/**
 * Keeps the "same reference on two bank rows" errors current on BOTH rows.
 *
 * `uniqueBankReferenceTest` raises the error on each duplicated row's own
 * `reference`, but RHF only sets/unsets errors at the field the user changed.
 * Edit row 3 and row 1's "Also used on row 3" would stay on screen (or a new
 * duplicate would show on row 3 only). This re-checks the other rows whenever
 * what the rule reads changes: which rows are bank rows and their references.
 *
 * Three gates, as in Voucher365's voucher-rule effect:
 * - only when that signature actually changed, so a failed submit flipping
 *   `isSubmitted` does not run the resolver once per voucher;
 * - only after the first submit - before it, the form validates nothing on
 *   change, and an error here would appear ahead of the user's own field;
 * - only rows that are duplicated now or already show a reference error. A new
 *   bank row with an empty Reference is NOT re-checked, so "Bank reference is
 *   required" never appears before the user has reached that field.
 */
export default function useBankReferenceSync({
  control,
  name,
  rows,
  countBankLedgers,
  trigger
}) {
  const { errors, isSubmitted } = useFormState({ control, name });
  const list = rows ?? [];

  const signature = list
    .map((row) =>
      countBankLedgers(row) ? `bank:${cleanReference(row?.reference)}` : '-'
    )
    .join('\u0001');
  const lastSignature = useRef(signature);

  useEffect(() => {
    if (lastSignature.current === signature) return;
    lastSignature.current = signature;
    if (!isSubmitted || !trigger) return;

    const duplicates = findDuplicateBankReferences(list, countBankLedgers);
    const paths = list
      .map((_, index) => `${name}.${index}.reference`)
      .filter((path, index) => duplicates.has(index) || get(errors, path));
    if (paths.length) trigger(paths);
  }, [signature, isSubmitted, list, errors, name, trigger, countBankLedgers]);
}
