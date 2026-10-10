// --- third-party packages ---
import { useMemo } from 'react';
import { useWatch } from 'react-hook-form';

// --- @reconciliation module ---
import useSettlementAccounts from '@reconciliation/hooks/use-settlement-accounts.hook';
import useSubLedgerOptions, {
  needsSubLedger
} from '@reconciliation/hooks/use-sub-ledger-options.hook';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

/**
 * The account a bank run's voucher is posted against - CreateVoucher (a
 * Mismatched line's gap) and CreateVouchers (bank-side findings) - and, when
 * that account is a recon GL, its Sub Ledger (user, 2026-10-10: "as we have
 * done in the voucher entry"). The user picks the account from the run's
 * settlement accounts (user, 2026-10-08), so the list is loaded only while
 * this field is on screen.
 *
 * Bound to the form's `chartOfAccountId` and `subGlId`; the rules and the
 * request keys are SETTLEMENT_ACCOUNT_SCHEMA / settlementAccountPayload in
 * Utils/resolveForm.js. Picking an account clears the sub ledger - it belonged
 * to the previous account's list - and records whether the new one needs one
 * (`subLedgerRequired`), which is what makes Sub Ledger required.
 *
 * Renders two siblings, so it belongs in a flex column with a gap.
 *
 * `readOnly`, not `disabled`: the searchable dropdown reads only `readOnly`,
 * so `disabled` left the account changeable while a request was in flight.
 */
const SettlementAccountField = ({
  run,
  control,
  errors,
  setValue,
  clearErrors,
  disabled
}) => {
  const { settlementAccountOptions, settlementAccountsLoading } =
    useSettlementAccounts(run?.bankAccountId);

  const chartOfAccountId = useWatch({ control, name: 'chartOfAccountId' });
  const account = useMemo(
    () =>
      settlementAccountOptions.find(
        (option) => option.id === chartOfAccountId
      ) ?? null,
    [settlementAccountOptions, chartOfAccountId]
  );

  const {
    subLedgerOptions,
    subLedgerLoading,
    subLedgerEmpty,
    subLedgerFailed,
    retrySubLedger,
    partyLabel
  } = useSubLedgerOptions(account);

  const onAccountChange = (option) => {
    setValue('subGlId', '');
    setValue('subLedgerRequired', needsSubLedger(option));
    // A "choose a sub ledger" message was about the previous account's list.
    clearErrors('subGlId');
  };

  return (
    <>
      <CommonInputFields
        name="chartOfAccountId"
        label="GL Account"
        type="searchableDropdown"
        options={settlementAccountOptions}
        labelKey="name"
        valueKey="id"
        isLoading={settlementAccountsLoading}
        isClearable={true}
        optionMaxWidth="500px"
        placeholder="Choose the account to post against"
        required={true}
        readOnly={disabled}
        onChangeHandler={onAccountChange}
        floatingLabel
        noBottomMargin
        errors={errors}
        control={control}
      />

      {needsSubLedger(account) && (
        <div>
          <CommonInputFields
            name="subGlId"
            label="Sub Ledger"
            type="searchableDropdown"
            options={subLedgerOptions}
            labelKey="name"
            valueKey="id"
            isLoading={subLedgerLoading}
            isClearable={true}
            optionMaxWidth="500px"
            placeholder={`Choose the ${partyLabel}`}
            required={true}
            readOnly={disabled || subLedgerEmpty}
            floatingLabel
            noBottomMargin
            errors={errors}
            control={control}
            testId="bank-sub-ledger"
          />
          {/* Without these the account is a dead end: Sub Ledger is required
              and has nothing to pick. Inline, not voucher entry's SweetAlert -
              a Swal over this Bootstrap modal fights it for focus. */}
          {subLedgerEmpty && (
            <small
              className="text-danger d-block mt-1"
              data-testid="bank-sub-ledger-empty">
              No {partyLabel} is mapped to this account. Pick a different
              account, or ask an administrator to map one.
            </small>
          )}
          {subLedgerFailed && (
            <small className="text-danger d-block mt-1">
              The {partyLabel} list could not be loaded.{' '}
              <button
                type="button"
                className="btn btn-link p-0 align-baseline fs-12"
                disabled={disabled}
                onClick={() => retrySubLedger()}>
                Retry
              </button>
            </small>
          )}
        </div>
      )}
    </>
  );
};

export default SettlementAccountField;
