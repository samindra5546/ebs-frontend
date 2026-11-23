// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// --- local ---
import FormatFormPage from '../components/FormatFormPage';
import useTopUpLookup from '../hooks/use-top-up-lookup.hook';
import {
  BANK_MFS_COLUMN_ROLES,
  BANK_MFS_DEFAULT_VALUES,
  BANK_MFS_FORMAT_PATH,
  BANK_MFS_SAMPLE_COLUMNS,
  bankMfsFigures,
  bankMfsFormatSchema,
  toBankMfsFormValues,
  toBankMfsPayload,
  toBankMfsPreviewBody
} from './bankMfsFormatConfig';

const BankMfsFormatForm = () => {
  const { options: bankOptions, loading: banksLoading } = useTopUpLookup(
    API.TOPUP_LOOKUP_BANKS
  );

  return (
    <FormatFormPage
      breadcrumb={BREADCRUMB_TEXT.topUpBankMfsFormat}
      listPath={BANK_MFS_FORMAT_PATH}
      getEndpoint={API.TOPUP_BANK_MFS_FORMAT_GET}
      saveEndpoint={API.TOPUP_BANK_MFS_FORMAT_SAVE}
      previewEndpoint={API.TOPUP_BANK_MFS_FORMAT_PREVIEW}
      schema={bankMfsFormatSchema}
      defaultValues={BANK_MFS_DEFAULT_VALUES}
      roles={BANK_MFS_COLUMN_ROLES}
      toFormValues={toBankMfsFormValues}
      toSavePayload={toBankMfsPayload}
      toPreviewBody={toBankMfsPreviewBody}
      emptyText="Select the bank or MFS, attach a sample statement and press Preview"
      savedLabel="The saved settings are shown above. Attach a sample statement and press Preview to check them against a file."
      figuresOf={bankMfsFigures}
      sampleColumns={BANK_MFS_SAMPLE_COLUMNS}
      sampleFlagKey="isDeposit"
      sampleFlagLabel="withdrawals and rows whose status is not accepted"
      renderSelector={({ fieldProps }) => (
        <CommonInputFields
          name="bankId"
          label="Bank / MFS"
          type="searchableDropdown"
          options={bankOptions}
          labelKey="name"
          valueKey="id"
          isLoading={banksLoading}
          isClearable={true}
          optionMaxWidth="400px"
          required={true}
          {...fieldProps}
        />
      )}
      dateRoleKey="dateColumn"
      extraSettings={(values) => [
        {
          name: 'statusValues',
          label: 'Accepted Status Values',
          placeholder: 'e.g. Success',
          hint: 'Separate several with ; - set a Status column first',
          disabled: !values?.statusColumn?.trim(),
          required: Boolean(values?.statusColumn?.trim())
        }
      ]}
    />
  );
};

export default BankMfsFormatForm;
