// --- other modules ---
import { getActiveBranch } from '@/utilities/localStorage';

/**
 * The currency a screen should display in when the record itself does not say.
 *
 * Replaces a hardcoded 'BDT' default. That default was a guess, silently wrong
 * for any branch that does not transact in Taka, and nothing on screen
 * contradicted it - the amount-in-words would read "Taka" beside a header
 * showing no currency at all. The active branch is the best available answer,
 * and it is already the established source for exactly this: the branch's
 * `currencyCode` is read in ~40 places, including AssetRegistrationCreate and
 * DepreciationSchedulerInfo, which already feed it into this very component.
 *
 * Read at CALL time rather than module load, since the active branch changes
 * while the app is running.
 *
 * The branch carries a currency CODE and no symbol at all - which is why the
 * symbol is derived from the code (currencyCatalog.js) instead of being
 * threaded around as a second, independently-settable value.
 */
export const resolveCurrencyCode = (code) =>
  (code || getActiveBranch()?.currencyCode || '').toUpperCase();
