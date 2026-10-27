// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCalculator,
  BsCart3,
  BsCashCoin
} from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import SectionCard from '@assetManagement/components/SectionCard';
import useGET from '@assetManagement/hooks/use-get.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import usePost from '@assetManagement/hooks/use-post.hook';
import assetManagementAxiosInstance from '@assetManagement/Utils/assetManagementAxiosInstance';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';
import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { getSCEIndicator } from '@accounting/utils/constants';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import assetRegistrationAddSchema from './assetRegistrationAddSchema';
import AssetNameSelect from './components/AssetNameSelect';
import AssetRegistrationVoucherPreviewModal from './components/AssetRegistrationVoucherPreviewModal';
import ReadOnlyField from './components/ReadOnlyField';
import {
  buildBasicInfoFields,
  buildFinancialInfoFields,
  buildPurchaseInfoFields,
  depreciationStartDateField
} from './utils/assetRegistrationFields';
import {
  buildDepreciationMethodFields,
  EDITABLE_METHOD_FIELD_NAMES
} from './utils/depreciationMethodFields';

// Only used by the commented-out paymentGlOptions block below.
// const nameCode = (name, code) =>
//   name && code ? `${name} (${code})` : name || code || '';

const PREVIEW_NARRATION = 'Capitalization of newly registered fixed asset';

const EMPTY_GL_INFO = {
  glCode: '',
  glName: '',
  glNameAndCode: '',
  payableGlCode: '',
  payableGlName: '',
  payableGlNameAndCode: ''
};
const EMPTY_DEPRECIATION_INFO = {
  depreciationMethodId: '',
  depreciationMethodName: '',
  depreciationMethodCode: '',
  depreciationRate: ''
};

const AssetRegistrationCreate = () => {
  const navigate = useNavigate();
  const { userData } = useUserContext();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } =
    BREADCRUMB_TEXT.assetRegistration;

  const [selectedAssetType, setSelectedAssetType] = useState('');
  const [glInfo, setGlInfo] = useState(EMPTY_GL_INFO);
  const [depreciationInfo, setDepreciationInfo] = useState(
    EMPTY_DEPRECIATION_INFO
  );
  const [selectedAssetGroupId, setSelectedAssetGroupId] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  const { data: assetGroupRes, isLoading: assetGroupQueryLoading } = useGET(
    API.ASSET_REGISTRATION_ASSET_GROUP_DROPDOWN,
    { assetType: selectedAssetType },
    Boolean(selectedAssetType)
  );
  const assetGroupLoading =
    Boolean(selectedAssetType) && assetGroupQueryLoading;

  // Payment Mode field is commented out in buildPurchaseInfoFields - the
  // dropdown fetch would otherwise fire on every visit for nothing.
  // const { data: paymentModeRes } = useGET(
  //   API.ASSET_REGISTRATION_PAYMENT_MODE_DROPDOWN,
  //   null,
  //   true
  // );
  // const paymentModeOptions = paymentModeRes?.data ?? [];
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: assetNameRes, isLoading: assetNameQueryLoading } = useGET(
    API.ASSET_REGISTRATION_ASSET_NAME_DROPDOWN,
    { assetGroupId: selectedAssetGroupId },
    Boolean(selectedAssetGroupId)
  );
  const assetNameLoading =
    Boolean(selectedAssetGroupId) && assetNameQueryLoading;
  const assetNameOptions = assetNameRes?.data ?? [];

  const {
    reconGlId: payableGlId,
    options: supplierOptions,
    isLoading: supplierLoading,
    placeholder: supplierPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.SUPPLIER, selectedAssetGroupId);

  // GL Name & Code field is commented out in buildPurchaseInfoFields - this
  // pulled the whole unpaginated chart of accounts on every visit for nothing.
  // const { data: glCodeRes } = useAccountingGET(
  //   `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`,
  //   null,
  //   true
  // );
  // const paymentGlOptions = useMemo(
  //   () =>
  //     (glCodeRes?.data ?? []).map((gl) => ({
  //       ...gl,
  //       displayLabel: nameCode(gl.accName, gl.accountNo)
  //     })),
  //   [glCodeRes]
  // );

  const activeBranch = getActiveBranch();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetRegistrationAddSchema),
    defaultValues: {
      assetName: '',
      assetCodePrefix: '',
      numberOfAsset: 1,
      serialOrModelNo: '',
      model: '',
      specification: '',
      assetType: '',
      brand: '',
      assetGroupId: '',
      remarks: '',
      costPricePerUnit: '',
      costOfPurchase: '',
      tds: '',
      vds: '',
      salvageValue: '',
      usefulLife: '',
      depreciationMethodCode: '',
      dateOfAcquisition: '',
      supplierId: '',
      purchaseOrderOrInvoiceNo: '',
      purchaseDate: '',
      warrantyExpiryDate: '',
      // paymentAmount: '',
      // paymentMode: '',
      depreciationStartDate: ''
      // paymentGlId: ''
    }
  });

  const applyAssetCode = (assetGroupCode) => {
    const code = assetGroupCode ?? '';
    setValue('assetCodePrefix', code, code ? { shouldValidate: true } : {});
  };

  const fetchGlByGroup = async (assetGroupId) => {
    try {
      const response = await assetManagementAxiosInstance.get(
        `${API.ASSET_REGISTRATION_GL_BY_GROUP}/${assetGroupId}`
      );
      const detail = response?.data?.data ?? {};
      setGlInfo({
        glCode: detail?.glCode ?? '',
        glName: detail?.glName ?? '',
        glNameAndCode: detail?.glNameAndCode ?? '',
        payableGlCode: detail?.payableGlCode ?? '',
        payableGlName: detail?.payableGlName ?? '',
        payableGlNameAndCode: detail?.payableGlNameAndCode ?? ''
      });
      applyAssetCode(detail?.assetGroupCode);
    } catch {
      notifyError('Failed to load Asset GL Name & Code for this Asset Group');
      setGlInfo(EMPTY_GL_INFO);
      applyAssetCode('');
    }
  };

  const applyMethodCode = (code) => {
    setValue('depreciationMethodCode', code ?? '');
    EDITABLE_METHOD_FIELD_NAMES.forEach((name) => setValue(name, ''));
  };

  const clearDepreciationMethod = () => {
    setDepreciationInfo(EMPTY_DEPRECIATION_INFO);
    applyMethodCode('');
  };

  const fetchDepreciationByGroup = async (assetGroupId) => {
    try {
      const response = await assetManagementAxiosInstance.get(
        `${API.ASSET_REGISTRATION_DEPRECIATION_BY_GROUP}/${assetGroupId}`
      );
      const detail = response?.data?.data ?? {};
      setDepreciationInfo({
        depreciationMethodId: detail?.depreciationMethodId ?? '',
        depreciationMethodName: detail?.depreciationMethodName ?? '',
        depreciationMethodCode: detail?.depreciationMethodCode ?? '',
        depreciationRate: detail?.depreciationRate ?? ''
      });
      applyMethodCode(detail?.depreciationMethodCode ?? '');
    } catch {
      notifyError('Failed to load Depreciation Method for this Asset Group');
      clearDepreciationMethod();
    }
  };

  const clearGlInfo = () => {
    setGlInfo(EMPTY_GL_INFO);
    applyAssetCode('');
  };

  const clearSupplier = () => {
    setValue('supplierId', '');
    setSelectedSupplier(null);
  };

  const handleAssetTypeChange = (option) => {
    setSelectedAssetType(option?.value ?? '');
    setValue('assetGroupId', '');
    setValue('assetName', '');
    setSelectedAssetGroupId('');
    clearSupplier();
    clearGlInfo();
    clearDepreciationMethod();
  };

  const handleAssetGroupChange = (option) => {
    setSelectedAssetGroupId(option?.id ?? '');
    setValue('assetName', '');
    clearSupplier();
    if (!option?.id) {
      clearGlInfo();
      clearDepreciationMethod();
      return;
    }
    fetchGlByGroup(option.id);
    fetchDepreciationByGroup(option.id);
  };

  const handleSupplierChange = (option) => {
    setSelectedSupplier(option ?? null);
  };

  const fnClear = () => {
    reset();
    setSelectedAssetType('');
    setGlInfo(EMPTY_GL_INFO);
    setDepreciationInfo(EMPTY_DEPRECIATION_INFO);
    setSelectedAssetGroupId('');
    setSelectedSupplier(null);
  };

  const numberOfAsset = watch('numberOfAsset');
  const costPricePerUnit = watch('costPricePerUnit');

  useEffect(() => {
    if (costPricePerUnit === '') return;

    const qty = numberOfAsset === '' ? 1 : Number(numberOfAsset);
    const price = Number(costPricePerUnit);
    if (Number.isNaN(qty) || Number.isNaN(price)) return;

    setValue('costOfPurchase', Math.round(qty * price * 100) / 100, {
      shouldValidate: true
    });
  }, [numberOfAsset, costPricePerUnit, setValue]);

  const onSuccess = (message, _data, statusCode) => {
    const isSuccess =
      statusCode == null || (statusCode >= 200 && statusCode < 300);
    if (isSuccess) {
      notifySuccess(message || 'Asset registered successfully');
      setShowPreview(false);
      navigate(-1);
    } else {
      notifyError(message || 'Failed to register asset');
    }
  };

  const { mutate: RegisterAsset, isLoading: inProgress } = usePost(
    API.ASSET_REGISTRATION_REGISTER,
    onSuccess
  );

  useLoadingToast(inProgress, 'Submitting...');

  // Anchors to the picked calendar date (not `.toISOString()`, which shifts
  // the date backward whenever local time is ahead of UTC - e.g. BDT is
  // UTC+6, so a local midnight pick would otherwise serialize to 18:00 the
  // previous day and read back as the wrong date).
  const toIsoOrNull = (value) => {
    if (!value) return null;
    const date = new Date(value);
    if (date.toString() === 'Invalid Date') return null;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T00:00:00.000Z`;
  };

  const toNumberOrNull = (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  };

  const toValueOrNull = (value) =>
    value === '' || value === undefined ? null : value;

  const toIntegerOrNull = (value) => {
    const num = toNumberOrNull(value);
    return num === null ? null : Math.trunc(num);
  };

  const onSubmit = (data) => {
    const payload = withoutEmptyValues({
      assetName: data.assetName?.trim(),
      // assetCodePrefix: data.assetCodePrefix?.trim(),
      numberOfAsset: data.numberOfAsset === '' ? 1 : Number(data.numberOfAsset),
      serialOrModelNo: data.serialOrModelNo,
      assetType: toNumberOrNull(data.assetType),
      assetGroupId: toValueOrNull(data.assetGroupId),
      brand: data.brand,
      model: data.model,
      specification: data.specification,
      remarks: data.remarks,
      costPricePerUnit: Number(data.costPricePerUnit),
      costOfPurchase: Number(data.costOfPurchase),
      tds: toNumberOrNull(data.tds),
      vds: toNumberOrNull(data.vds),
      salvageValue: toNumberOrNull(data.salvageValue),
      usefulLife: toIntegerOrNull(data.usefulLife),
      // paymentMode: toNumberOrNull(data.paymentMode),
      dateOfAcquisition: toIsoOrNull(data.dateOfAcquisition),
      depreciationStartDate: toIsoOrNull(data.depreciationStartDate),
      supplierId: toValueOrNull(data.supplierId),
      purchaseOrderOrInvoiceNo: data.purchaseOrderOrInvoiceNo,
      purchaseDate: toIsoOrNull(data.purchaseDate),
      warrantyExpiryDate: toIsoOrNull(data.warrantyExpiryDate)
      // paymentAmount: Number(data.paymentAmount),
      // paymentGlId: toValueOrNull(data.paymentGlId)
    });

    setPendingPayload(payload);
    setShowPreview(true);
  };

  const handleConfirmSubmit = () => {
    if (pendingPayload) RegisterAsset(pendingPayload);
  };

  const getPreviewRows = () => [
    {
      chartOfAccountNo: glInfo.glCode,
      chartofAccountName: glInfo.glName,
      drCrAmount: pendingPayload?.costOfPurchase ?? 0,
      accountParticular: 'Asset Acquisition'
    },
    {
      chartOfAccountNo: glInfo.payableGlCode,
      chartofAccountName: glInfo.payableGlName,
      drCrAmount: -(pendingPayload?.costOfPurchase ?? 0),
      accountParticular: 'Payable to supplier',
      postingKeyType: 1,
      supplierName: selectedSupplier?.name ?? '',
      supplierCode: selectedSupplier?.code ?? ''
    }
  ];

  const getPreviewVoucherInfo = () => ({
    transNo: 'XX-XX-XXX-XXXX',
    transDate: new Date(),
    voucherCategoryName: 'Journal Entry',
    postingStatus: false,
    totalDrCrAmount: pendingPayload?.costOfPurchase ?? 0,
    currencyInformationCode: activeBranch?.currencyCode ?? '',
    currencyInformationSymbol: '',
    genParticular: PREVIEW_NARRATION,
    entryUser: userData?.userName ?? '',
    entryDate: new Date(),
    postingUser: '',
    postingDate: ''
  });

  const handleExport = (isPrint) => {
    const voucherDetails = getPreviewRows().map((row) => ({
      accNo: row.chartOfAccountNo,
      chartofAccountName: row.chartofAccountName,
      indicator: getSCEIndicator(row),
      accountParticular: row.accountParticular,
      drAmount: row.drCrAmount > 0 ? row.drCrAmount : 0,
      crAmount: row.drCrAmount < 0 ? Math.abs(row.drCrAmount) : 0
    }));

    const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
      voucherDetails,
      voucherInfo: getPreviewVoucherInfo()
    });

    isPrint
      ? printPDFprint(docDef)
      : printPDF(docDef, 'Asset Registration Voucher');
  };

  const basicInfoFields = buildBasicInfoFields({
    assetGroupOptions,
    selectedAssetType,
    assetGroupLoading,
    selectedAssetGroupId,
    assetNameOptions,
    assetNameLoading,
    handleAssetTypeChange,
    handleAssetGroupChange
  });

  const financialInfoFields = buildFinancialInfoFields();

  const purchaseInfoFields = buildPurchaseInfoFields({
    supplierOptions,
    supplierLoading,
    supplierPlaceholder,
    hasPayableGl: Boolean(payableGlId),
    handleSupplierChange
    // paymentModeOptions,
    // paymentGlOptions
  });

  const depreciationMethodFields = buildDepreciationMethodFields(
    depreciationInfo.depreciationMethodCode
  );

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
        subMenus={[CREATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Create Asset Registration</h4>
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
                      icon={<BsBoxSeam size={18} />}
                      title="Basic Info"
                      subtitle="Identify the asset and the group it belongs to">
                      {basicInfoFields.map(renderField)}
                      <ReadOnlyField
                        label="Asset GL Name & Code"
                        value={glInfo.glNameAndCode}
                        placeholder="Select Asset Group to auto-fill"
                      />
                      <ReadOnlyField
                        label="Payable GL Name & Code"
                        value={glInfo.payableGlNameAndCode}
                        placeholder="Select Asset Group to auto-fill"
                      />
                    </SectionCard>
                  </div>

                  <div className="col-lg-6 mb-3 d-flex flex-column gap-3">
                    <SectionCard
                      icon={<BsCashCoin size={18} />}
                      title="Financial Info"
                      subtitle="Cost and tax deductions"
                      className="">
                      {financialInfoFields.map(renderField)}
                    </SectionCard>

                    <SectionCard
                      icon={<BsCart3 size={18} />}
                      title="Purchase Info"
                      subtitle="Supplier list follows the asset group's payable GL"
                      className="flex-grow-1">
                      {purchaseInfoFields.map(renderField)}
                    </SectionCard>
                  </div>
                </div>

                <div className="mb-3">
                  <SectionCard
                    icon={<BsCalculator size={18} />}
                    title="Depreciation"
                    subtitle="Method comes from the selected asset group">
                    <div className="row">
                      <div className="col-lg-6">
                        <ReadOnlyField
                          label="Depreciation Method"
                          value={depreciationInfo.depreciationMethodName}
                          placeholder="Select Asset Group to auto-fill"
                        />
                      </div>
                      <div className="col-lg-6">
                        {renderField(depreciationStartDateField)}
                      </div>
                      {depreciationMethodFields.map((field) => (
                        <div className="col-lg-6" key={field.name}>
                          {field.readOnly ? (
                            <ReadOnlyField
                              label={field.label}
                              value={depreciationInfo[field.name]}
                              placeholder="Select Asset Group to auto-fill"
                            />
                          ) : (
                            renderField(field)
                          )}
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={fnClear}
                    disabled={inProgress}>
                    Clear
                  </Button>
                  <Button type="submit" variant="success" disabled={inProgress}>
                    Preview
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <AssetRegistrationVoucherPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        rows={getPreviewRows()}
        voucherInfo={getPreviewVoucherInfo()}
        narration={PREVIEW_NARRATION}
        onExport={handleExport}
        onConfirm={handleConfirmSubmit}
        inProgress={inProgress}
      />
    </>
  );
};

export default AssetRegistrationCreate;
