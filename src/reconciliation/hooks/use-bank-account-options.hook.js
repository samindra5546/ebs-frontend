// --- third-party packages ---
import { useMemo } from 'react';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';

/** The account list does not change within a session - fetch it once. */
const LOOKUP_QUERY_OPTIONS = { staleTime: Infinity, cacheTime: Infinity };

/**
 * One account as a dropdown label: "Name (No) - BANK".
 *
 * The account number is dropped when the name already contains it (a sample
 * row has `bankAccountNo: "Bkash"` and `bankAccountName: "Bkash A/C No..."`),
 * so it never reads twice.
 */
const toBankAccountLabel = (item) => {
  const name = item?.bankAccountName || '';
  const number = item?.bankAccountNo || '';
  const showNumber = number && !name.includes(number);

  const account = [name || number, showNumber ? `(${number})` : '']
    .filter(Boolean)
    .join(' ');
  const bank = item?.bankShortName || item?.bankName || '';

  return bank ? `${account} - ${bank}` : account;
};

/**
 * Bank accounts reconciliation can run for, from
 * `BankReconciliationLookup/BankAccounts` - shared by Bank Reconciliation,
 * Bank Uploaded and Bank Run History.
 *
 * Each option is the full row plus `id` (= `bankAccountId`) and `name` (the
 * label), so it fits both a form dropdown (`valueKey="id"`) and a
 * `CommonFilterFields` filter (`dataValue: 'id'`), and the upload can read
 * `bankShortName` straight off the selected option.
 *
 * `condition` gates the request, same as `useGET`'s third argument.
 */
const useBankAccountOptions = (condition = true) => {
  const { data, isFetching } = useGET(
    API.BANK_RECON_LOOKUP_BANK_ACCOUNTS,
    null,
    condition,
    LOOKUP_QUERY_OPTIONS
  );

  const bankAccountOptions = useMemo(
    () =>
      (data?.data ?? [])
        .filter((item) => item?.bankAccountId)
        .map((item) => ({
          ...item,
          id: item.bankAccountId,
          name: toBankAccountLabel(item)
        })),
    [data]
  );

  return { bankAccountOptions, bankAccountsLoading: isFetching };
};

export default useBankAccountOptions;
