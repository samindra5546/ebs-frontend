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
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import assetRegistrationUpdateSchema from './assetRegistrationUpdateSchema';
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

  const parseDateOnly = (value) => {
    if (!value) return '';
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    return new Date(Number(year), Number(month) - 1, Number(day));
  };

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
      salvageValue: toFormNumber(INFO.salvageValue),
      usefulLife: toFormNumber(INFO.usefulLife),
      depreciationRate: toFormNumber(INFO.depreciationRate),
      purchaseOrderOrInvoiceNo: INFO.purchaseOrderOrInvoiceNo ?? '',
      purchaseDate: parseDateOnly(INFO.purchaseDate)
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

  const toIsoOrNull = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (date.toString() === 'Invalid Date') return null;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T00:00:00.000Z`;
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
      purchaseDate: toIsoOrNull(data.purchaseDate),
      ...(hasStoredValue('salvageValue') && {
        salvageValue: toNumberOrNull(data.salvageValue)
      }),
      ...(hasStoredValue('usefulLife') && {
        usefulLife: toIntegerOrNull(data.usefulLife)
      }),
      ...(hasStoredValue('depreciationRate') && {
        depreciationRate: toNumberOrNull(data.depreciationRate)
      })
    };

    UpdateAsset(payload);
  };

  const detailFields = [
    {
      label: 'Asset Name',
      name: 'assetName',
      type: 'text',
      placeholder: 'Enter Asset Name',
      required: true,
      maxLength: 200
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
    },
    {
      label: 'Purchase Date',
      name: 'purchaseDate',
      type: 'datePicker',
      required: true
    }
  ];

  const depreciationFields = [
    {
      label: 'Salvage Value / Per Asset',
      name: 'salvageValue',
      type: 'number',
      placeholder: 'Enter Salvage Value / Per Asset'
    },
    {
      label: 'Useful Life',
      name: 'usefulLife',
      type: 'number',
      placeholder: 'Enter Useful Life'
    },
    {
      label: 'Depreciation Rate (in %)',
      name: 'depreciationRate',
      type: 'number',
      placeholder: 'Enter Depreciation Rate (in %)'
    }
  ].filter((field) => hasStoredValue(field.name));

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
                      subtitle="Purchase reference and date"
                      className="">
                      {purchaseFields.map(renderField)}
                    </SectionCard>

                    {depreciationFields.length > 0 && (
                      <SectionCard
                        icon={<BsCalculator size={18} />}
                        title="Depreciation"
                        subtitle="Values used by the depreciation method"
                        className="flex-grow-1">
                        {depreciationFields.map(renderField)}
                      </SectionCard>
                    )}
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
