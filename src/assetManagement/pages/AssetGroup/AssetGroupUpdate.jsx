// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsArrowLeft, BsBoxSeam, BsJournalText } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePut from '@assetManagement/hooks/use-put.hook';
import useFilteredGlOptions from '@assetManagement/hooks/useFilteredGlOptions';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import {
  GL_FILTERS,
  glNameCode,
  glPlaceholder
} from '@assetManagement/Utils/glAccountFilters';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import assetGroupUpdateSchema, {
  ASSET_GROUP_CODE_MAX_LENGTH,
  GL_FIELDS
} from './assetGroupUpdateSchema';

const ASSET_TYPE_OPTIONS = [
  { label: 'Tangible', value: 1 },
  { label: 'Intangible', value: 2 }
];

const GL_FIELD_FILTERS = {
  depreciationExpenseAccId: GL_FILTERS.depreciationExpense,
  accumulatedDepreciationAccId: GL_FILTERS.accumulatedDepreciation,
  gainLossAccId: GL_FILTERS.gainLoss,
  revaluationReserveAccId: GL_FILTERS.revaluationReserve,
  payableGLId: GL_FILTERS.payable,
  expenseAccId: GL_FILTERS.expense,
  receivableAccId: GL_FILTERS.receivable,
  cashAccId: GL_FILTERS.cash
};

const DEPRECIATION_GL_KEYS = [
  'depreciationExpenseAccId',
  'accumulatedDepreciationAccId',
  'gainLossAccId',
  'revaluationReserveAccId'
];

const buildFormValues = (info = {}) => ({
  assetGroupCode: info?.assetGroupCode ?? '',
  assetGroupName: info?.assetGroupName ?? '',
  assetType: info?.assetType ?? null,
  isActive: info?.isActive ?? true,
  description: info?.description ?? '',
  ...Object.fromEntries(GL_FIELDS.map(({ key }) => [key, info?.[key] ?? null]))
});

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="border rounded p-3 mb-3">
    <div className="d-flex align-items-center gap-2 mb-4">
      <span
        className="d-inline-flex align-items-center justify-content-center rounded"
        style={{
          width: '2.25rem',
          height: '2.25rem',
          background: 'var(--primary)',
          color: 'var(--on-primary)'
        }}>
        {icon}
      </span>
      <div>
        <h5 className="mb-0">{title}</h5>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
    </div>
    {children}
  </div>
);

const AssetGroupUpdate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasUpdatePermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, UPDATE } = BREADCRUMB_TEXT.assetGroup;

  const { data: groupRes, isLoading: groupLoading } = useGET(
    `${API.ASSET_GROUP_GET}/${id}`,
    null,
    Boolean(id) && hasUpdatePermission
  );
  const info = useMemo(
    () => ({ ...rowInfo, ...(groupRes?.data ?? {}) }),
    [rowInfo, groupRes]
  );

  const { getOptions: getGlOptions, isLoading: isGlLoading } =
    useFilteredGlOptions(GL_FIELD_FILTERS);

  const formValues = useMemo(() => buildFormValues(info), [info]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetGroupUpdateSchema),
    values: formValues
  });

  const onSuccess = (message) => {
    notifySuccess(message || 'Asset group updated successfully');
    navigate(-1);
  };

  const { mutate: updateAssetGroup, isLoading: updateInProgress } = usePut(
    API.UPDATE_ASSET_GROUP,
    onSuccess
  );

  useLoadingToast(updateInProgress, 'Updating...');

  const onSubmit = (data) => {
    updateAssetGroup(
      withoutEmptyValues({
        id,
        assetGroupCode: data.assetGroupCode?.trim(),
        assetGroupName: data.assetGroupName?.trim(),
        isActive: Boolean(data.isActive),
        assetType: Number(data.assetType) || null,
        description: data.description?.trim(),
        ...Object.fromEntries(
          GL_FIELDS.map(({ key }) => [key, data[key] ?? null])
        )
      })
    );
  };

  const groupFields = [
    {
      label: 'Asset Group Code',
      name: 'assetGroupCode',
      type: 'text',
      placeholder: 'Enter Code',
      required: true,
      maxLength: ASSET_GROUP_CODE_MAX_LENGTH
    },
    {
      label: 'Asset Group Name',
      name: 'assetGroupName',
      type: 'text',
      placeholder: 'Enter Name',
      required: true,
      maxLength: 200
    },
    {
      label: 'Asset Type',
      name: 'assetType',
      type: 'searchableDropdown',
      options: ASSET_TYPE_OPTIONS,
      labelKey: 'label',
      valueKey: 'value',
      placeholder: 'Select Type',
      required: true
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status'
    }
  ];

  const descriptionField = {
    label: 'Description',
    name: 'description',
    type: 'textarea',
    placeholder: 'Description',
    maxLength: 500
  };

  const glField = ({ key, label }) => {
    const options = getGlOptions(key, info?.[key]);
    return {
      label,
      name: key,
      type: 'searchableDropdown',
      options,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: isGlLoading,
      isClearable: true,
      placeholder: glPlaceholder(isGlLoading, options),
      required: true,
      optionMaxWidth: '100%'
    };
  };

  const depreciationGlFields = GL_FIELDS.filter(({ key }) =>
    DEPRECIATION_GL_KEYS.includes(key)
  ).map(glField);
  const transactionGlFields = GL_FIELDS.filter(
    ({ key }) => !DEPRECIATION_GL_KEYS.includes(key)
  ).map(glField);

  const renderField = (field) => (
    <CommonInputFields
      key={field.name}
      control={control}
      errors={errors}
      floatingLabel
      {...field}
    />
  );

  const renderBody = () => {
    if (!hasUpdatePermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No asset group selected. Go back to the list and choose one to update.
        </div>
      );
    }
    if (groupLoading) {
      return (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" />
        </div>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <SectionCard
          icon={<BsBoxSeam size={18} />}
          title="Asset Group"
          subtitle={
            glNameCode(info?.assetGlName, info?.assetGlAccNo)
              ? `Fixed Asset GL: ${glNameCode(info?.assetGlName, info?.assetGlAccNo)}`
              : 'Code, name, type and status'
          }>
          <div className="row">
            {groupFields.map((field) => (
              <div className="col-md-6 col-xl-3" key={field.name}>
                {renderField(field)}
              </div>
            ))}
            <div className="col-12">{renderField(descriptionField)}</div>
          </div>
        </SectionCard>

        <SectionCard
          icon={<BsJournalText size={18} />}
          title="Depreciation GLs"
          subtitle="Accounts used for depreciation, disposal and revaluation">
          <div className="row">
            {depreciationGlFields.map((field) => (
              <div className="col-md-6 col-xl-3" key={field.name}>
                {renderField(field)}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          icon={<BsJournalText size={18} />}
          title="Transaction GLs"
          subtitle="Accounts used for purchase, sale and payment">
          <div className="row">
            {transactionGlFields.map((field) => (
              <div className="col-md-6 col-xl-3" key={field.name}>
                {renderField(field)}
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="d-flex justify-content-center gap-3 mt-4">
          <Button
            type="button"
            variant="danger"
            onClick={() => reset(formValues)}
            disabled={updateInProgress}>
            Reset
          </Button>
          <Button type="submit" variant="success" disabled={updateInProgress}>
            Update
          </Button>
        </div>
      </form>
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[UPDATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Update Asset Group</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetGroupUpdate;
