// --- third-party packages ---
import { useMemo } from 'react';

// --- other modules ---
import {
  buildReconDropdownUrl,
  hasReconDropdown
} from '@accounting/components/GLmodule/Helpers365/reconDropdownUrl';
import useGET from '@accounting/hooks/use-get.hook';
import { reconGlTypes } from '@accounting/utils/constants';

/** What one sub ledger entry is, by the account's `reconGLFor`. */
const PARTY_LABEL = {
  [reconGlTypes.Vendor]: 'supplier',
  [reconGlTypes.Customer]: 'customer',
  [reconGlTypes.Bank]: 'bank account',
  [reconGlTypes.Employee]: 'employee',
  [reconGlTypes.Feeder]: 'feeder'
};

/**
 * Does a settlement account need a sub ledger? Only a recon GL whose party
 * type has a list - the same map voucher entry uses, so the two screens can
 * never disagree on which types have one.
 */
export const needsSubLedger = (account) =>
  Boolean(account?.isReconGL) && hasReconDropdown(account?.reconGLFor);

/**
 * The sub ledgers under a settlement account (`SettlementAccounts` row with
 * `isReconGL` / `reconGLFor`, 2026-10-10): its suppliers, customers, bank
 * accounts, employees or feeders, from the same accounting dropdowns voucher
 * entry's Sub Ledger field uses (reconDropdownUrl.js).
 *
 * Those lists live on the ACCOUNTING service, so this goes through
 * accounting's useGET - a deliberate cross-module lookup, which
 * reconciliationAxiosInstance allows. Checked on dev (2026-10-10): every type
 * answers from the bank reconciliation routes, as `{ id, name, code }`; some
 * recon GLs have nothing mapped and answer 204 or an empty list.
 *
 * Each option is the row with `name` as "Name (Code)", like voucher entry.
 * `subLedgerEmpty` is true only once the list has ARRIVED empty - an
 * in-flight or failed request has no options either, and neither means
 * "nothing is mapped".
 */
const useSubLedgerOptions = (account) => {
  const url = needsSubLedger(account)
    ? buildReconDropdownUrl(account.reconGLFor, account.chartOfAccountId)
    : null;

  const { data, isFetching, isSuccess, isError, refetch } = useGET(
    url,
    null,
    Boolean(url)
  );

  const subLedgerOptions = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : [])
        .filter((item) => item?.id)
        .map((item) => ({
          ...item,
          name: item?.code ? `${item?.name} (${item.code})` : item?.name
        })),
    [data]
  );

  return {
    subLedgerOptions,
    subLedgerLoading: isFetching,
    subLedgerEmpty:
      Boolean(url) && isSuccess && !isFetching && !subLedgerOptions.length,
    subLedgerFailed: Boolean(url) && isError && !isFetching,
    retrySubLedger: refetch,
    partyLabel: PARTY_LABEL[parseInt(account?.reconGLFor)] ?? 'sub ledger'
  };
};

export default useSubLedgerOptions;
