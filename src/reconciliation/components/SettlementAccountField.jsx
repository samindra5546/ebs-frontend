// --- third-party packages ---
import { useMemo } from 'react';
import { useWatch } from 'react-hook-form';

// --- @reconciliation module ---
import useGlLinesByReference from '@reconciliation/hooks/use-gl-lines-by-reference.hook';
import useSettlementAccounts from '@reconciliation/hooks/use-settlement-accounts.hook';
import useSubLedgerOptions, {
  needsSubLedger
} from '@reconciliation/hooks/use-sub-ledger-options.hook';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

/** GUIDs compared regardless of case - two endpoints, one account. */
const sameId = (id) => String(id ?? '').toLowerCase();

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
 * Renders sibling fields, so it belongs in a flex column with a gap.
 *
 * `suggestFrom` (`{ lineId, reference }`, user 2026-11-24 - passed by EVERY
 * Create Voucher: after Rectify, the gap voucher, the bank side's) adds a
 * "Suggested" dropdown above GL Account: the GL lines under that reference
 * (GlLinesByReference). `null` (no reference) renders no dropdown. Picking one
 * fills GL Account - and Sub Ledger when the line names one - and GL Account
 * stays free for any other pick. It is bound to `suggestedGlLineId`, a
 * display-only field: no schema reads it and settlementAccountPayload never
 * sends it.
 *
 * `withSubLedger={false}` - for a request that cannot carry a sub ledger
 * (RectifyAndCreate's DTO has no `subGlId`, 2026-11-25): accounts that need
 * one are left out of the list, and so out of the suggestions too, rather
 * than letting the user pick a party that would never be sent.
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
  disabled,
  suggestFrom = null,
  withSubLedger = true
}) => {
  const { settlementAccountOptions: allAccounts, settlementAccountsLoading } =
    useSettlementAccounts(run?.bankAccountId);

  const settlementAccountOptions = useMemo(
    () =>
      withSubLedger
        ? allAccounts
        : allAccounts.filter((option) => !needsSubLedger(option)),
    [allAccounts, withSubLedger]
  );

  const {
    suggestions,
    suggestionsEnabled,
    suggestionsLoading,
    suggestionsLoaded,
    suggestionsFailed,
    retrySuggestions
  } = useGlLinesByReference(suggestFrom ?? {});

  /**
   * Only the GL lines whose account a voucher can be posted against - one of
   * the settlement accounts. That leaves out the lines on the run's own bank
   * GL (not a settlement account: "A transaction cannot be settled against
   * the bank account itself") and any line that names no account.
   */
  const suggestionOptions = useMemo(() => {
    const settlementIds = new Set(
      settlementAccountOptions.map((option) => sameId(option.id))
    );
    return suggestions.filter(
      (suggestion) =>
        suggestion.chartOfAccountId &&
        settlementIds.has(sameId(suggestion.chartOfAccountId))
    );
  }, [suggestions, settlementAccountOptions]);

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
    // A suggestion no longer describes an account picked by hand.
    if (suggestFrom) setValue('suggestedGlLineId', '');
  };

  /**
   * A suggestion fills the account exactly as picking it by hand would -
   * whether a sub ledger is needed is read off the SETTLEMENT account, the
   * same source as onAccountChange - plus the line's own sub ledger when it
   * names one. Clearing the suggestion leaves the account as it is.
   */
  const onSuggestionChange = (suggestion) => {
    if (!suggestion?.chartOfAccountId) return;
    const settlementAccount = settlementAccountOptions.find(
      (option) => sameId(option.id) === sameId(suggestion.chartOfAccountId)
    );
    const subLedgerRequired = needsSubLedger(settlementAccount);
    setValue('chartOfAccountId', settlementAccount?.id ?? '');
    setValue('subLedgerRequired', subLedgerRequired);
    setValue(
      'subGlId',
      subLedgerRequired && suggestion.subGlId ? String(suggestion.subGlId) : ''
    );
    clearErrors(['chartOfAccountId', 'subGlId']);
  };

  /** Rows came back, but none is posted to an account a voucher can use. */
  const noUsableSuggestion =
    suggestionsLoaded &&
    !settlementAccountsLoading &&
    !suggestionOptions.length;

  return (
    <>
      {suggestionsEnabled && (
        <div>
          {!noUsableSuggestion && (
            <CommonInputFields
              name="suggestedGlLineId"
              label={`Suggested from reference ${suggestFrom.reference}`}
              type="searchableDropdown"
              options={suggestionOptions}
              labelKey="name"
              valueKey="id"
              isLoading={suggestionsLoading || settlementAccountsLoading}
              isClearable={true}
              optionMaxWidth="100%"
              placeholder="Pick a GL line to use its account"
              readOnly={disabled || suggestionsFailed}
              onChangeHandler={onSuggestionChange}
              floatingLabel
              noBottomMargin
              errors={errors}
              control={control}
              testId="bank-gl-line-suggestion"
            />
          )}
          {noUsableSuggestion && (
            <small
              className="text-muted d-block"
              data-testid="bank-gl-line-suggestion-empty">
              {suggestions.length
                ? `None of the ${suggestions.length} GL lines under reference ${suggestFrom.reference} is posted to an account a voucher can use - choose the account below.`
                : `No GL lines found under reference ${suggestFrom.reference} - choose the account below.`}
            </small>
          )}
          {suggestionsFailed && (
            <small className="text-danger d-block mt-1">
              The suggestions could not be loaded.{' '}
              <button
                type="button"
                className="btn btn-link p-0 align-baseline fs-12"
                disabled={disabled}
                onClick={() => retrySuggestions()}>
                Retry
              </button>
            </small>
          )}
        </div>
      )}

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
