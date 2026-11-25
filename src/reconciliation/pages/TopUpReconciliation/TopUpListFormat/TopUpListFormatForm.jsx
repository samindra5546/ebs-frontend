// --- third-party packages ---
import { useEffect, useMemo, useState } from 'react';
import { useWatch } from 'react-hook-form';

// --- @reconciliation module ---
import { API } from '@reconciliation/api/endPoint';
import useGET from '@reconciliation/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@reconciliation/Utils/breadcrumbText';

// --- other modules ---
import CommonInputFields from '@accounting/components/common/CommonInputFields';

// --- local ---
import FormatFormPage from '../components/FormatFormPage';
import useTopUpEnum from '../hooks/use-top-up-enum.hook';
import { ENUM_QUERY_OPTIONS } from '../utils/topUpRun';
import {
  TOPUP_LIST_DEFAULT_VALUES,
  TOPUP_LIST_FORMAT_PATH,
  TOPUP_LIST_FORMAT_TYPE,
  TOPUP_LIST_SAMPLE_COLUMNS,
  toListRoles,
  topUpListFigures,
  topUpListFormatSchema,
  toTopUpListFormValues,
  toTopUpListPayload,
  toTopUpListPreviewBody
} from './topUpListFormatConfig';

const FormatTypeWatcher = ({ control, onChange }) => {
  const formatType = useWatch({ control, name: 'formatType' });
  useEffect(() => {
    onChange(Number(formatType) || TOPUP_LIST_FORMAT_TYPE);
  }, [formatType, onChange]);
  return null;
};

const TopUpListFormatForm = () => {
  const { options: formatTypeOptions } = useTopUpEnum('FormatTypes');
  const [formatType, setFormatType] = useState(TOPUP_LIST_FORMAT_TYPE);

  const { data: fieldsResponse, isFetching: fieldsLoading } = useGET(
    `${API.TOPUP_LIST_FORMAT_FIELDS}?formatType=${formatType}`,
    null,
    true,
    ENUM_QUERY_OPTIONS
  );

  const roles = useMemo(
    () => toListRoles(fieldsResponse?.data),
    [fieldsResponse]
  );

  return (
    <FormatFormPage
      breadcrumb={BREADCRUMB_TEXT.topUpListFormat}
      listPath={TOPUP_LIST_FORMAT_PATH}
      getEndpoint={API.TOPUP_LIST_FORMAT_GET}
      saveEndpoint={API.TOPUP_LIST_FORMAT_SAVE}
      previewEndpoint={API.TOPUP_LIST_FORMAT_PREVIEW}
      schema={topUpListFormatSchema}
      defaultValues={TOPUP_LIST_DEFAULT_VALUES}
      roles={roles}
      rolesLoading={fieldsLoading && !roles.length}
      toFormValues={toTopUpListFormValues}
      toSavePayload={toTopUpListPayload}
      toPreviewBody={toTopUpListPreviewBody}
      emptyText="Attach a sample top-up list and press Preview"
      savedLabel="The saved settings are shown above. Attach a sample top-up list and press Preview to check them against a file."
      figuresOf={topUpListFigures}
      sampleColumns={TOPUP_LIST_SAMPLE_COLUMNS}
      sampleFlagKey="isAccepted"
      sampleFlagLabel="top-ups whose status is not accepted"
      renderSelector={({ fieldProps }) => (
        <div className="d-flex flex-column gap-3">
          <FormatTypeWatcher
            control={fieldProps.control}
            onChange={setFormatType}
          />
          <CommonInputFields
            name="formatType"
            label="Reconciliation Type"
            type="searchableDropdown"
            options={formatTypeOptions}
            labelKey="name"
            valueKey="id"
            required={true}
            {...fieldProps}
          />
          <CommonInputFields
            name="name"
            label="Name"
            type="text"
            placeholder="Optional"
            {...fieldProps}
          />
        </div>
      )}
      dateRoleKey="columns.CreatedOn"
      extraSettings={(values) => [
        {
          name: 'statusValues',
          label: 'Accepted Status Values',
          placeholder: 'e.g. Completed',
          hint: 'Separate several with ; - set a Status column first',
          disabled: !values?.columns?.Status?.trim(),
          required: Boolean(values?.columns?.Status?.trim())
        }
      ]}
    />
  );
};

export default TopUpListFormatForm;
