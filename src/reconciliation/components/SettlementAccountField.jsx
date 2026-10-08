// --- @reconciliation module ---
import useSettlementAccounts from '@reconciliation/hooks/use-settlement-accounts.hook';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

/**
 * The account a bank run's voucher is posted against - CreateVoucher (a
 * Mismatched line's gap) and CreateVouchers (bank-side findings). The user
 * picks it from the run's settlement accounts (user, 2026-10-08), so the
 * list is loaded only while this field is on screen.
 *
 * Bound to the form's `chartOfAccountId`; the schema makes it required.
 */
const SettlementAccountField = ({ run, control, errors, disabled }) => {
  const { settlementAccountOptions, settlementAccountsLoading } =
    useSettlementAccounts(run?.bankAccountId);

  return (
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
      disabled={disabled}
      floatingLabel
      noBottomMargin
      errors={errors}
      control={control}
    />
  );
};

export default SettlementAccountField;
