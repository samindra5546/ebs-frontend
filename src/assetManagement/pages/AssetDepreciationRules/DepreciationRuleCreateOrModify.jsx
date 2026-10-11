// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsCalculator,
  BsJournalText,
  BsListCheck
} from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import ReadOnlyField from '../AssetRegistration/components/ReadOnlyField';
import { toGlRows } from './depreciationRule.config';
import depreciationRuleManagementAddSchema from './depreciationRuleManagementAddSchema';

const DEFAULT_VALUES = {
  ruleName: '',
  assetGroupId: '',
  financialYearId: '',
  depreciationMethodId: '',
  methodFormula: '',
  depreciationRate: ''
};

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="border rounded p-3 h-100">
    <div className="d-flex align-items-center gap-2 mb-4">
      <span
        className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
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

const DepreciationRuleCreateOrModify = () => {
  const navigate = useNavigate();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } =
    BREADCRUMB_TEXT.depreciationRuleManagement;

  const { data: assetGroupRes, isLoading: assetGroupLoading } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    true
  );
  const { data: financialYearRes, isLoading: financialYearLoading } = useGET(
    API.FINANCIAL_YEAR_DROPDOWN,
    null,
    true
  );
  const { data: methodRes, isLoading: methodLoading } = useGET(
    API.DEPRECIATION_METHOD_DROPDOWN,
    null,
    true
  );

  const assetGroupOptions = assetGroupRes?.data ?? [];
  const financialYearOptions = financialYearRes?.data ?? [];
  const methodOptions = methodRes?.data ?? [];

  const [selectedAssetGroupId, setSelectedAssetGroupId] = useState('');
  const [formula, setFormula] = useState('');

  const { data: groupDetailRes, isLoading: groupDetailLoading } = useGET(
    `${API.ASSET_GROUP_GET}/${selectedAssetGroupId}`,
    null,
    Boolean(selectedAssetGroupId)
  );
  const glRows = useMemo(
    () => toGlRows(groupDetailRes?.data ?? {}),
    [groupDetailRes]
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(depreciationRuleManagementAddSchema),
    defaultValues: DEFAULT_VALUES
  });

  const handleAssetGroupChange = (option) => {
    setSelectedAssetGroupId(option?.id ?? '');
  };

  const handleMethodChange = (option) => {
    const nextFormula = option?.formula ?? '';
    setFormula(nextFormula);
    setValue('methodFormula', nextFormula);
  };

  const onSuccess = (message) => {
    notifySuccess(message || 'Depreciation rule created successfully');
    navigate(-1);
  };

  const { mutate: addRule, isLoading: inProgress } = usePost(
    API.ADD_DEPRECIATION_RULE,
    onSuccess
  );

  useLoadingToast(inProgress, 'Submitting...');

  const onSubmit = (data) => {
    addRule({
      ruleName: data.ruleName?.trim(),
      assetGroupId: data.assetGroupId,
      financialYearId: data.financialYearId,
      depreciationMethodId: data.depreciationMethodId,
      depreciationRate: Number(data.depreciationRate)
    });
  };

  const fnClear = () => {
    reset(DEFAULT_VALUES);
    setSelectedAssetGroupId('');
    setFormula('');
  };

  const ruleDetailsFields = [
    {
      label: 'Rule Name',
      name: 'ruleName',
      type: 'text',
      placeholder: 'e.g. SLM Laptop Depreciation',
      required: true,
      maxLength: 200
    },
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'searchableDropdown',
      options: assetGroupOptions,
      labelKey: 'assetGroupName',
      valueKey: 'id',
      isLoading: assetGroupLoading,
      isClearable: true,
      placeholder: assetGroupLoading ? 'Loading...' : 'Search asset group',
      required: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleAssetGroupChange
    },
    {
      label: 'Financial Year',
      name: 'financialYearId',
      type: 'searchableDropdown',
      options: financialYearOptions,
      labelKey: 'name',
      valueKey: 'id',
      isLoading: financialYearLoading,
      isClearable: true,
      placeholder: financialYearLoading
        ? 'Loading...'
        : 'Select financial year',
      required: true,
      optionMaxWidth: '100%'
    }
  ];

  const methodField = {
    label: 'Method',
    name: 'depreciationMethodId',
    type: 'searchableDropdown',
    options: methodOptions,
    labelKey: 'name',
    valueKey: 'id',
    isLoading: methodLoading,
    isClearable: true,
    placeholder: methodLoading ? 'Loading...' : 'Select method',
    required: true,
    optionMaxWidth: '100%',
    onChangeHandler: handleMethodChange
  };

  const depreciationRateField = {
    label: 'Depreciation Rate (in %)',
    name: 'depreciationRate',
    type: 'number',
    placeholder: 'Enter Depreciation Rate (in %)',
    required: true
  };

  const renderField = (field) => (
    <CommonInputFields
      key={field.name}
      control={control}
      errors={errors}
      floatingLabel
      {...field}
    />
  );

  const renderAccountingSettings = () => {
    if (!selectedAssetGroupId) {
      return (
        <div className="text-muted py-3">
          Select an Asset Group to see the GL accounts it posts to.
        </div>
      );
    }
    if (groupDetailLoading) {
      return (
        <div className="d-flex justify-content-center py-4">
          <Spinner animation="border" size="sm" />
        </div>
      );
    }
    return (
      <div className="row">
        {glRows.map(({ label, value }) => (
          <div className="col-md-6 col-xl-4" key={label}>
            <ReadOnlyField label={label} value={value} placeholder="-" />
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[CREATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Create Asset Depreciation Rule</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">
                  <div className="col-lg-6 mb-3">
                    <SectionCard
                      icon={<BsListCheck size={18} />}
                      title="Rule Details"
                      subtitle="Name the rule and choose where it applies">
                      {ruleDetailsFields.map(renderField)}
                    </SectionCard>
                  </div>

                  <div className="col-lg-6 mb-3">
                    <SectionCard
                      icon={<BsCalculator size={18} />}
                      title="Depreciation Method"
                      subtitle="How the depreciation is calculated">
                      {renderField(methodField)}
                      {renderField(depreciationRateField)}
                      {formula && (
                        <div
                          className="rounded border p-3"
                          style={{ background: 'var(--table-row-muted-bg)' }}>
                          <div className="text-muted small mb-1">
                            Calculation Formula
                          </div>
                          <div className="fw-bold text-break">{formula}</div>
                        </div>
                      )}
                    </SectionCard>
                  </div>
                </div>

                <div className="mb-3">
                  <SectionCard
                    icon={<BsJournalText size={18} />}
                    title="Accounting Settings"
                    subtitle="GL accounts from the selected asset group (view only)">
                    {renderAccountingSettings()}
                  </SectionCard>
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={fnClear}
                    disabled={inProgress}>
                    Reset
                  </Button>
                  <Button type="submit" variant="success" disabled={inProgress}>
                    Submit
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DepreciationRuleCreateOrModify;
