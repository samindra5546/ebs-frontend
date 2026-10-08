// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';

/** The account list does not change within a session - fetch it once. */
const LOOKUP_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/**
 * The accounts a bank run's voucher can be posted against, from
 * `BankReconciliationLookup/SettlementAccounts?bankAccountId=` - the user
 * picks one (user, 2026-10-08). Used by CreateVoucher (a Mismatched line's
 * gap) and CreateVouchers (bank-side findings).
 *
 * Each row is `{ chartOfAccountId, accountNo, accName }`. The list leaves out
 * the run's own bank GL and comes back whole without `search` (228 rows on
 * dev, 2026-10-08), so the dropdown searches it locally. `bankAccountId` is
 * required - without it the endpoint answers 400 - so no request goes out
 * until there is one.
 *
 * Each option is the row plus `id` (= chartOfAccountId) and `name`
 * ("Name (Number)"), for a dropdown with `valueKey="id"`.
 */
const useSettlementAccounts = (bankAccountId, condition = true) => {
  const { data, isFetching } = useGET(
    `${API.BANK_RECON_LOOKUP_SETTLEMENT_ACCOUNTS}?bankAccountId=${bankAccountId}`,
    null,
    condition && Boolean(bankAccountId),
    LOOKUP_QUERY_OPTIONS
  );

  const settlementAccountOptions = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : [])
        .filter((item) => item?.chartOfAccountId)
        .map((item) => {
          const name = item?.accName ?? '';
          const number = item?.accountNo ?? '';
          return {
            ...item,
            id: item.chartOfAccountId,
            name: name && number ? `${name} (${number})` : name || number
          };
        }),
    [data]
  );

  return {
    settlementAccountOptions,
    settlementAccountsLoading: isFetching
  };
};

export default useSettlementAccounts;
