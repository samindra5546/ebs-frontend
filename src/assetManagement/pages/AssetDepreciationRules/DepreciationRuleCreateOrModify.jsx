import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import { BsArrowLeft } from 'react-icons/bs';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import depreciationRuleManagementAddSchema from './depreciationRuleManagementAddSchema';
import {
  DEPRECIATION_METHOD_VARIABLE_FIELDS,
  getActiveVariableFields,
  isVariableFieldActive
} from './depreciationMethodVariableFields';

import { notifyError, notifySuccess } from '@accounting/utils/customToast';

//CRUD HOOKS
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';

const EMPTY_ACCOUNTS = {
  depreciationExpense: '',
  accumulatedDepreciation: '',
  gainLoss: '',
  revaluationReserve: ''
};

// "Account Name (Account Code)" — empty when the name is null so the field
// can be hidden entirely.
const formatAccount = (name, code) => {
  if (!name) return '';
  return code ? `${name} (${code})` : name;
};

// Read-only display of the Asset-Group-derived account names. Kept out of
// RHF/payload — informational only, hidden when the backend returns null.
const ReadOnlyField = ({ label, value }) => (
  <Form.Group className="mb-3">
    <Form.Label className="fs-5 w-100">
      <span>{label}</span>
      <span className="text-danger"> *</span>
    </Form.Label>
    <Form.Control value={value ?? ''} disabled readOnly />
  </Form.Group>
);

const DepreciationRuleCreateOrModify = () => {
  const navigate = useNavigate();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } =
    BREADCRUMB_TEXT.depreciationRuleManagement;

  // Dropdown sources — all fetched on the ASSET base URL (CommonInputFields'
  // asyncOptionsUrl would use the accounting instance, so we fetch here and
  // pass the results as static options).
  const { data: assetGroupRes } = useGET(API.ASSET_GROUP_DROPDOWN, null, true);
  const { data: fiscalYearRes } = useGET(
    API.FINANCIAL_YEAR_DROPDOWN,
    null,
    true
  );
  const { data: postingTypeRes } = useGET(
    API.POSTING_TYPE_DROPDOWN,
    null,
    true
  );
  const { data: methodRes } = useGET(
    API.DEPRECIATION_METHOD_DROPDOWN,
    null,
    true
  );

  const assetGroupOptions = assetGroupRes?.data ?? [];
  const fiscalYearOptions = fiscalYearRes?.data ?? [];
  const postingTypeOptions = postingTypeRes?.data ?? [];
  const methodOptions = methodRes?.data ?? [];

  const [accountInfo, setAccountInfo] = useState(EMPTY_ACCOUNTS);
  const [formula, setFormula] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(depreciationRuleManagementAddSchema),
    defaultValues: {
      ruleCode: '',
      ruleName: '',
      assetGroupId: '',
      fiscalYearId: '',
      depreciationMethodId: '',
      methodFormula: '',
      postingType: '',
      usefulLife: '',
      depreciationRate: '',
      residualValue: '',
      isActive: true
    }
  });

  const fetchAssetGroupAccounts = async (assetGroupId) => {
    if (!assetGroupId) {
      setAccountInfo(EMPTY_ACCOUNTS);
      return;
    }
    try {
      const response = await assetManagementAxiosInstance.get(
        `${API.ASSET_GROUP_GET}/${assetGroupId}`
      );
      const detail = response?.data?.data ?? {};
      setAccountInfo({
        depreciationExpense: formatAccount(
          detail?.depreciationExpenseAccName,
          detail?.depreciationExpenseAccCode
        ),
        accumulatedDepreciation: formatAccount(
          detail?.accumulatedDepreciationAccName,
          detail?.accumulatedDepreciationAccCode
        ),
        gainLoss: formatAccount(
          detail?.gainLossAccName,
          detail?.gainLossAccCode
        ),
        revaluationReserve: formatAccount(
          detail?.revaluationReserveAccName,
          detail?.revaluationReserveAccCode
        )
      });
    } catch {
      notifyError('Failed to load asset group accounts');
      setAccountInfo(EMPTY_ACCOUNTS);
    }
  };

  const handleAssetGroupChange = (option) => {
    fetchAssetGroupAccounts(option?.id);
  };

  const handleMethodChange = (option) => {
    const nextFormula = option?.formula ?? '';
    setFormula(nextFormula);
    setValue('methodFormula', nextFormula);

    // Clear out any variable field that's no longer active for the newly
    // selected method's formula, so a stale value (e.g. Useful Life left over
    // from Straight Line) can't linger and get submitted once Reducing
    // Balance is selected instead.
    const variableFieldNames = DEPRECIATION_METHOD_VARIABLE_FIELDS.map(
      ({ name }) => name
    );
    variableFieldNames.forEach((name) => {
      if (!isVariableFieldActive(name, nextFormula)) {
        setValue(name, '');
      }
    });

    // methodFormula changing flips which variable field's yup .when() branch
    // is active, but RHF doesn't auto-revalidate dependents of a field set
    // via setValue — trigger both explicitly so the error state (e.g. "Useful
    // Life is required" disappearing, "Depreciation Rate is required"
    // appearing) updates immediately instead of waiting for the next submit.
    trigger(variableFieldNames);
  };

  // The backend wraps errors in an HTTP 200 (e.g. { statusCode: 404, ... }),
  // so branch on the body statusCode: 2xx → green + navigate back, otherwise
  // treat it as a failure and show red. A missing statusCode is assumed OK
  // since axios only reaches here on a 2xx HTTP response.
  const onSuccess = (message, _data, statusCode) => {
    const isSuccess =
      statusCode == null || (statusCode >= 200 && statusCode < 300);
    if (isSuccess) {
      notifySuccess(message || 'Depreciation rule created successfully');
      navigate(-1);
    } else {
      notifyError(message || 'Failed to create depreciation rule');
    }
  };

  const { mutate: AddRule, isLoading: inProgress } = usePost(
    API.ADD_DEPRECIATION_RULE,
    onSuccess
  );

  // Only the variable field(s) actually active for the selected method's
  // formula get a real value — the rest go in as null rather than whatever
  // stale number happens to still sit in that RHF field.
  const buildVariableFieldsPayload = (data) =>
    DEPRECIATION_METHOD_VARIABLE_FIELDS.reduce((acc, { name }) => {
      acc[name] = isVariableFieldActive(name, data.methodFormula)
        ? Number(data[name])
        : null;
      return acc;
    }, {});

  const onSubmit = (data) => {
    const payload = {
      ruleName: data.ruleName?.trim(),
      assetGroupId: data.assetGroupId,
      fiscalYearId: data.fiscalYearId,
      depreciationMethodId: data.depreciationMethodId,
      postingType: Number(data.postingType),
      ...buildVariableFieldsPayload(data),
      residualValue: Number(data.residualValue),
      isActive: !!data.isActive
    };

    const ruleCode = data.ruleCode?.trim();
    AddRule({ ...(ruleCode ? { ruleCode } : {}), ...payload });
  };

  const fnClear = () => {
    reset({
      ruleCode: '',
      ruleName: '',
      assetGroupId: '',
      fiscalYearId: '',
      depreciationMethodId: '',
      methodFormula: '',
      postingType: '',
      usefulLife: '',
      depreciationRate: '',
      residualValue: '',
      isActive: true
    });
    setAccountInfo(EMPTY_ACCOUNTS);
    setFormula('');
  };

  const ruleDetailsFields = [
    {
      label: 'Rule Code',
      name: 'ruleCode',
      type: 'text',
      placeholder: 'Enter Rule Code'
    },
    {
      label: 'Rule Name',
      name: 'ruleName',
      type: 'text',
      placeholder: 'e.g. SLM Laptop Depreciation',
      required: true
    },
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'dropdown',
      options: assetGroupOptions,
      dataLabel: 'assetGroupName',
      dataValue: 'id',
      placeholder: 'Select group',
      required: true,
      getSelectedValue: handleAssetGroupChange
    },
    {
      label: 'Fiscal Year',
      name: 'fiscalYearId',
      type: 'dropdown',
      options: fiscalYearOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select fiscal year',
      required: true
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status'
    }
  ];

  const postingTypeField = {
    label: 'Posting Type',
    name: 'postingType',
    type: 'dropdown',
    options: postingTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select',
    required: true
  };

  const methodField = {
    label: 'Method',
    name: 'depreciationMethodId',
    type: 'dropdown',
    options: methodOptions,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Select method',
    required: true,
    getSelectedValue: handleMethodChange
  };

  // Which variable field(s) render depends entirely on the selected method's
  // formula (see depreciationMethodVariableFields.js) — e.g. Useful Life for
  // Straight Line, Depreciation Rate (in %) for Reducing Balance. A future
  // method automatically gets the right field as long as its formula reuses
  // an existing token.
  const activeVariableFields = getActiveVariableFields(formula).map(
    (field) => ({
      label: field.label,
      name: field.name,
      type: 'number',
      placeholder: field.placeholder,
      required: true,
      className: 'text-start'
    })
  );

  const residualValueField = {
    label: 'Residual Value',
    name: 'residualValue',
    type: 'number',
    placeholder: 'Enter Residual Value',
    required: true,
    className: 'text-start'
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
                  {/* Rule Details */}
                  <div className="col-lg-6 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4">Rule Details</h5>
                      {ruleDetailsFields.map(renderField)}
                    </div>
                  </div>

                  {/* Accounting Settings */}
                  <div className="col-lg-6 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4">Accounting Settings</h5>
                      {accountInfo.depreciationExpense && (
                        <ReadOnlyField
                          label="Depreciation Expense Account"
                          value={accountInfo.depreciationExpense}
                        />
                      )}
                      {accountInfo.accumulatedDepreciation && (
                        <ReadOnlyField
                          label="Accumulated Depreciation Account"
                          value={accountInfo.accumulatedDepreciation}
                        />
                      )}
                      {accountInfo.gainLoss && (
                        <ReadOnlyField
                          label="Gain/Loss Account"
                          value={accountInfo.gainLoss}
                        />
                      )}
                      {accountInfo.revaluationReserve && (
                        <ReadOnlyField
                          label="Revaluation Reserve Account"
                          value={accountInfo.revaluationReserve}
                        />
                      )}
                      {renderField(postingTypeField)}
                    </div>
                  </div>
                </div>

                {/* Depreciation Method */}
                <div className="row">
                  <div className="col-lg-12 mb-3">
                    <div className="border rounded p-3">
                      <h5 className="mb-4">Depreciation Method</h5>
                      <div className="row">
                        <div className="col-lg-6">
                          {renderField(methodField)}
                        </div>
                      </div>

                      {formula && (
                        <div className="py-2">
                          <strong className="d-block mb-1">
                            Calculation Formula
                          </strong>
                          <span className="fw-bold">{formula}</span>
                        </div>
                      )}

                      <div className="row">
                        {activeVariableFields.map((field) => (
                          <div className="col-lg-6" key={field.name}>
                            {renderField(field)}
                          </div>
                        ))}
                        <div className="col-lg-6">
                          {renderField(residualValueField)}
                        </div>
                      </div>
                    </div>
                  </div>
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

