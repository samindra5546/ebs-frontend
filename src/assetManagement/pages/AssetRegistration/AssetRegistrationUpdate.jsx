// --- third-party packages ---
import React, { useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCalculator,
  BsCart3,
  BsInfoCircle
} from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import SectionCard from '@assetManagement/components/SectionCard';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePut from '@assetManagement/hooks/use-put.hook';
import ASSET_TYPE_OPTIONS from '@assetManagement/Utils/asset_type';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import assetRegistrationUpdateSchema from './assetRegistrationUpdateSchema';
import AssetNameSelect from './components/AssetNameSelect';
import ReadOnlyField from './components/ReadOnlyField';

const assetTypeLabel = (value) =>
  ASSET_TYPE_OPTIONS.find((option) => String(option.value) === String(value))
    ?.label ??
  value ??
  '';

const nameWithCode = (name, code) => {
  if (!name) return code ?? '';
  return code ? `${name} (${code})` : name;
};

const AssetRegistrationUpdate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetRegistration;

  const { data: assetRes } = useGET(
    `${API.ASSET_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = useMemo(
    () => ({ ...rowInfo, ...(assetRes?.data ?? {}) }),
    [rowInfo, assetRes]
  );

  const assetGroupId = INFO.assetGroupId;
  const { data: assetNameRes, isLoading: assetNameQueryLoading } = useGET(
    API.ASSET_REGISTRATION_ASSET_NAME_DROPDOWN,
    { assetGroupId },
    Boolean(assetGroupId)
  );
  const assetNameLoading = Boolean(assetGroupId) && assetNameQueryLoading;

  const toFormNumber = (value) => {
    if (value === null || value === undefined || value === '') return '';
    const num = Number(value);
    return Number.isNaN(num) ? '' : num;
  };

  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetRegistrationUpdateSchema),
    values: {
      assetName: INFO.assetName ?? '',
      serialOrModelNo: INFO.serialOrModelNo ?? '',
      brand: INFO.brand ?? '',
      model: INFO.model ?? '',
      specification: INFO.specification ?? '',
      remarks: INFO.remarks ?? '',
      usefulLife: toFormNumber(INFO.usefulLife),
      purchaseOrderOrInvoiceNo: INFO.purchaseOrderOrInvoiceNo ?? ''
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message || 'Asset updated successfully');
    navigate(-1);
  };

  const { mutate: UpdateAsset, isLoading: inProgress } = usePut(
    API.ASSET_REGISTRATION_UPDATE,
    onSuccess
  );

  useLoadingToast(inProgress, 'Updating...');

  const toValueOrNull = (value) =>
    value === '' || value === undefined ? null : value;

  const toNumberOrNull = (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  };

  const toIntegerOrNull = (value) => {
    const num = toNumberOrNull(value);
    return num === null ? null : Math.trunc(num);
  };

  const hasStoredValue = (name) => {
    const value = INFO[name];
    return value !== null && value !== undefined && value !== '';
  };

  const onSubmit = (data) => {
    const payload = {
      id,
      assetName: data.assetName?.trim(),
      serialOrModelNo: toValueOrNull(data.serialOrModelNo),
      brand: toValueOrNull(data.brand),
      model: toValueOrNull(data.model),
      specification: toValueOrNull(data.specification),
      remarks: toValueOrNull(data.remarks),
      purchaseOrderOrInvoiceNo: toValueOrNull(data.purchaseOrderOrInvoiceNo),
      ...(hasStoredValue('usefulLife') && {
        usefulLife: toIntegerOrNull(data.usefulLife)
      })
    };

    UpdateAsset(payload);
  };

  const detailFields = [
    {
      label: 'Asset Name',
      name: 'assetName',
      type: 'assetNameSelect',
      names: assetNameRes?.data ?? [],
      isLoading: assetNameLoading,
      placeholder: assetNameLoading
        ? 'Loading...'
        : 'Select or type an asset name',
      required: true
    },
    {
      label: 'Asset Serial No / Model No',
      name: 'serialOrModelNo',
      type: 'text',
      placeholder: 'Enter Serial No / Model No',
      maxLength: 100
    },
    {
      label: 'Model',
      name: 'model',
      type: 'text',
      placeholder: 'Enter Model',
      maxLength: 100
    },
    {
      label: 'Brand',
      name: 'brand',
      type: 'text',
      placeholder: 'Enter Brand',
      maxLength: 100
    },
    {
      label: 'Specification',
      name: 'specification',
      type: 'textarea',
      placeholder: 'Enter Specification',
      maxLength: 1000
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'textarea',
      placeholder: 'Enter Remarks',
      maxLength: 1000
    }
  ];

  const purchaseFields = [
    {
      label: 'Purchase Order No / Invoice No',
      name: 'purchaseOrderOrInvoiceNo',
      type: 'text',
      placeholder: 'Enter Purchase Order No / Invoice No',
      maxLength: 100
    }
  ];

  const depreciationFields = [
    {
      label: 'Useful Life',
      name: 'usefulLife',
      type: 'number',
      placeholder: 'Enter Useful Life'
    }
  ].filter((field) => hasStoredValue(field.name));

  const renderField = (field) =>
    field.type === 'assetNameSelect' ? (
      <AssetNameSelect
        key={field.name}
        control={control}
        errors={errors}
        {...field}
      />
    ) : (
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
        subMenus={['Update']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Update Asset Registration</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-3">
                  <SectionCard
                    icon={<BsInfoCircle size={18} />}
                    title="Asset Info"
                    subtitle="Set at registration (view only)"
                    className="">
                    <div className="row">
                      <div className="col-md-4">
                        <ReadOnlyField
                          label="Asset Code"
                          value={INFO.assetCode}
                          placeholder="-"
                        />
                      </div>
                      <div className="col-md-4">
                        <ReadOnlyField
                          label="Asset Type"
                          value={assetTypeLabel(INFO.assetType)}
                          placeholder="-"
                        />
                      </div>
                      <div className="col-md-4">
                        <ReadOnlyField
                          label="Asset Group"
                          value={nameWithCode(
                            INFO.assetGroupName,
                            INFO.assetGroupCode
                          )}
                          placeholder="-"
                        />
                      </div>
                    </div>
                  </SectionCard>
                </div>

                <div className="row">
                  <div className="col-lg-6 mb-3">
                    <SectionCard
                      icon={<BsBoxSeam size={18} />}
                      title="Asset Details"
                      subtitle="Descriptive details of the asset">
                      {detailFields.map(renderField)}
                    </SectionCard>
                  </div>

                  <div className="col-lg-6 mb-3 d-flex flex-column gap-3">
                    <SectionCard
                      icon={<BsCart3 size={18} />}
                      title="Purchase Info"
                      subtitle="Purchase reference"
                      className="">
                      <ReadOnlyField
                        label="Purchase Date"
                        value={formatDate(INFO.purchaseDate)}
                        placeholder="-"
                      />
                      {purchaseFields.map(renderField)}
                    </SectionCard>

                    <SectionCard
                      icon={<BsCalculator size={18} />}
                      title="Depreciation"
                      subtitle="Values used by the depreciation method"
                      className="flex-grow-1">
                      <ReadOnlyField
                        label="Depreciation Method"
                        value={INFO.depreciationMethodName}
                        placeholder="-"
                      />
                      <ReadOnlyField
                        label="Salvage Value / Per Asset"
                        value={
                          hasStoredValue('salvageValue')
                            ? amountFormatter(Number(INFO.salvageValue))
                            : ''
                        }
                        placeholder="-"
                      />
                      {depreciationFields.map(renderField)}
                      {hasStoredValue('depreciationRate') && (
                        <ReadOnlyField
                          label="Depreciation Rate (in %)"
                          value={INFO.depreciationRate}
                          placeholder="-"
                        />
                      )}
                    </SectionCard>
                  </div>
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button type="submit" variant="success" disabled={inProgress}>
                    Update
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

export default AssetRegistrationUpdate;
