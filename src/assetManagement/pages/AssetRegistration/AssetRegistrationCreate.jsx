import React, { useEffect, useMemo, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import { BsArrowLeft, BsFiletypePdf, BsPrinter } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import ASSET_TYPE_OPTIONS from '../../Utils/asset_type';
import ASSET_STATUS_OPTIONS from '../../Utils/asset_status';
import assetRegistrationAddSchema from './assetRegistrationAddSchema';

import { notifyError, notifySuccess } from '../../../accounting/utils/customToast';
import useLoadingToast from '../../../accounting/utils/useLoadingToast';

//CRUD HOOKS
import { API } from '../../api/endPoint';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';
import useGET from '../../hooks/use-get.hook';
import useAccountingGET from '../../../accounting/hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import assetManagementAxiosInstance from '../../Utils/assetManagementAxiosInstance';
import CommonModal from '../../../accounting/components/common/CommonModal';
import InvoiceCommonDetails from '../../../accounting/components/invoice/InvoiceCommonDetails';
import CommonTooltip from '../../../accounting/components/common/CommonTooltip';
import transactionPDFMaker from '../../../accounting/components/pdf/transactionPDFMaker';
import { getSCEIndicator } from '../../../accounting/utils/constants';
import { useUserContext } from '../../../context/UserProvider';
import { getActiveBranch } from '../../../utilities/localStorage';

const nameCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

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
  depreciationMethodName: ''
};


const ReadOnlyField = ({ label, value, placeholder }) => (
  <Form.Group className="mb-3">
    <Form.Label className="fs-5 w-100">{label}</Form.Label>
    <Form.Control value={value ?? ''} placeholder={placeholder} disabled readOnly />
  </Form.Group>
);

const AssetRegistrationCreate = () => {
  const navigate = useNavigate();
  const { userData } = useUserContext();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.assetRegistration;

  const [selectedAssetType, setSelectedAssetType] = useState('');
  const [glInfo, setGlInfo] = useState(EMPTY_GL_INFO);
  const [depreciationInfo, setDepreciationInfo] = useState(
    EMPTY_DEPRECIATION_INFO
  );
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  const { data: assetGroupRes, isFetching: assetGroupLoading } = useGET(
    API.ASSET_REGISTRATION_ASSET_GROUP_DROPDOWN,
    { assetType: selectedAssetType },
    Boolean(selectedAssetType)
  );

  const { data: paymentModeRes } = useGET(
    API.ASSET_REGISTRATION_PAYMENT_MODE_DROPDOWN,
    null,
    true
  );
  const paymentModeOptions = paymentModeRes?.data ?? [];
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    true
  );
  const supplierOptions = supplierRes?.data ?? [];

  const { data: glCodeRes } = useAccountingGET(
    `${ACCOUNTING_API.GlCode}?getAll=true&isActive=true`,
    null,
    true
  );
  const paymentGlOptions = useMemo(
    () =>
      (glCodeRes?.data ?? []).map((gl) => ({
        ...gl,
        displayLabel: nameCode(gl.accName, gl.accountNo)
      })),
    [glCodeRes]
  );

 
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
      currentStatus: 1,
      costPricePerUnit: '',
      costOfPurchase: '',
      tds: '',
      vds: '',
      salvageValue: '',
      dateOfAcquisition: '',
      supplierId: '',
      purchaseOrderOrInvoiceNo: '',
      purchaseDate: '',
      warrantyExpiryDate: '',
      paymentAmount: '',
      paymentMode: '',
      depreciationStartDate: '',
      paymentGlId: ''
    }
  });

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
    } catch {
      notifyError('Failed to load GL Name & Code for this Asset Group');
      setGlInfo(EMPTY_GL_INFO);
    }
  };

  const fetchDepreciationByGroup = async (assetGroupId) => {
    try {
      const response = await assetManagementAxiosInstance.get(
        `${API.ASSET_REGISTRATION_DEPRECIATION_BY_GROUP}/${assetGroupId}`
      );
      const detail = response?.data?.data ?? {};
      setDepreciationInfo({
        depreciationMethodId: detail?.depreciationMethodId ?? '',
        depreciationMethodName: detail?.depreciationMethodName ?? ''
      });
    } catch {
      notifyError('Failed to load Depreciation Method for this Asset Group');
      setDepreciationInfo(EMPTY_DEPRECIATION_INFO);
    }
  };

  const handleAssetTypeChange = (option) => {
    setSelectedAssetType(option?.value ?? '');
    setValue('assetGroupId', '');
    setGlInfo(EMPTY_GL_INFO);
    setDepreciationInfo(EMPTY_DEPRECIATION_INFO);
  };

  const handleAssetGroupChange = (option) => {
    if (!option?.id) {
      setGlInfo(EMPTY_GL_INFO);
      setDepreciationInfo(EMPTY_DEPRECIATION_INFO);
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
    setSelectedSupplier(null);
  };


  const numberOfAsset = watch('numberOfAsset');
  const costPricePerUnit = watch('costPricePerUnit');

  useEffect(() => {
    if (numberOfAsset === '' || costPricePerUnit === '') return;

    const qty = Number(numberOfAsset);
    const price = Number(costPricePerUnit);
    if (Number.isNaN(qty) || Number.isNaN(price)) return;

    setValue('costOfPurchase', qty * price, { shouldValidate: true });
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

  const toIsoOrNull = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return date.toString() !== 'Invalid Date' ? date.toISOString() : null;
  };

  const toNumberOrNull = (value) => {
    if (value === '' || value === null || value === undefined) return null;
    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  };

  const toValueOrNull = (value) =>
    value === '' || value === undefined ? null : value;

  const onSubmit = (data) => {
    const payload = {
      assetName: data.assetName?.trim(),
      assetCodePrefix: data.assetCodePrefix?.trim(),
      numberOfAsset: data.numberOfAsset === '' ? 1 : Number(data.numberOfAsset),
      serialOrModelNo: data.serialOrModelNo,
      assetType: toNumberOrNull(data.assetType),
      assetGroupId: toValueOrNull(data.assetGroupId),
      brand: data.brand,
      model: data.model,
      specification: data.specification,
      remarks: data.remarks,
      currentStatus: toNumberOrNull(data.currentStatus),
      costPricePerUnit: Number(data.costPricePerUnit),
      costOfPurchase: Number(data.costOfPurchase),
      tds: Number(data.tds),
      vds: Number(data.vds),
      salvageValue: Number(data.salvageValue),
      paymentMode: toNumberOrNull(data.paymentMode),
      dateOfAcquisition: toIsoOrNull(data.dateOfAcquisition),
      depreciationStartDate: toIsoOrNull(data.depreciationStartDate),
      supplierId: toValueOrNull(data.supplierId),
      purchaseOrderOrInvoiceNo: data.purchaseOrderOrInvoiceNo,
      purchaseDate: toIsoOrNull(data.purchaseDate),
      warrantyExpiryDate: toIsoOrNull(data.warrantyExpiryDate),
      paymentAmount: Number(data.paymentAmount),
      paymentGlId: toValueOrNull(data.paymentGlId)
    };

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

  const basicInfoFields = [
    {
      label: 'Asset Name',
      name: 'assetName',
      type: 'text',
      placeholder: 'Enter Asset Name',
      required: true
    },
    {
      label: 'Asset Code',
      name: 'assetCodePrefix',
      type: 'text',
      placeholder: 'Enter Asset Code',
      required: true,
      maxLength: 3
    },
    {
      label: 'Number of Asset',
      name: 'numberOfAsset',
      type: 'quantityStepper',
      min: 1,
      placeholder: 'Enter Number of Asset'
    },
    {
      label: 'Asset Serial No / Model No',
      name: 'serialOrModelNo',
      type: 'text',
      placeholder: 'Enter Serial No / Model No'
    },
    {
      label: 'Model',
      name: 'model',
      type: 'text',
      placeholder: 'Enter Model'
    },
    {
      label: 'Specification',
      name: 'specification',
      type: 'textarea',
      placeholder: 'Enter Specification',
      maxLength: 255
    },
    {
      label: 'Asset Type',
      name: 'assetType',
      type: 'dropdown',
      options: ASSET_TYPE_OPTIONS,
      dataLabel: 'label',
      dataValue: 'value',
      placeholder: 'Select',
      required: true,
      getSelectedValue: handleAssetTypeChange
    },
    {
      label: 'Brand',
      name: 'brand',
      type: 'text',
      placeholder: 'Enter Brand'
    },
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'dropdown',
      options: assetGroupOptions,
      dataLabel: 'assetGroupName',
      dataValue: 'id',
      placeholder: selectedAssetType
        ? assetGroupLoading
          ? 'Loading...'
          : 'Select group'
        : 'Select asset type first',
      required: true,
      disabled: !selectedAssetType,
      getSelectedValue: handleAssetGroupChange
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'textarea',
      placeholder: 'Enter Remarks',
      maxLength: 255
    },
    {
      label: 'Current Status',
      name: 'currentStatus',
      type: 'dropdown',
      options: ASSET_STATUS_OPTIONS,
      dataLabel: 'label',
      dataValue: 'value',
      placeholder: 'Select'
    }
  ];

  const financialInfoFields = [
    {
      label: 'Cost Price per Unit',
      name: 'costPricePerUnit',
      type: 'number',
      placeholder: 'Enter Cost Price per Unit',
      required: true
    },
    {
      label: 'Cost of Purchase',
      name: 'costOfPurchase',
      type: 'number',
      placeholder: 'Cost of Purchase',
      required: true,
      disabled: true
    },
    {
      label: 'TDS',
      name: 'tds',
      type: 'number',
      placeholder: 'Enter TDS'
    },
    {
      label: 'VDS',
      name: 'vds',
      type: 'number',
      placeholder: 'Enter VDS'
    },
    {
      label: 'Salvage Value / Per Asset',
      name: 'salvageValue',
      type: 'number',
      placeholder: 'Enter Salvage Value / Per Asset'
    },
    {
      label: 'Date of Acquisition',
      name: 'dateOfAcquisition',
      type: 'datePicker',
      required: true
    }
  ];

  const purchaseInfoFields = [
    {
      label: 'Supplier',
      name: 'supplierId',
      type: 'dropdown',
      options: supplierOptions,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select',
      required: true,
      getSelectedValue: handleSupplierChange
    },
    {
      label: 'Purchase Order No / Invoice No',
      name: 'purchaseOrderOrInvoiceNo',
      type: 'text',
      placeholder: 'Enter Purchase Order No / Invoice No'
    },
    {
      label: 'Purchase Date',
      name: 'purchaseDate',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Warranty Expiry Date',
      name: 'warrantyExpiryDate',
      type: 'datePicker'
    },
    {
      label: 'Payment Amount',
      name: 'paymentAmount',
      type: 'number',
      placeholder: 'Enter Payment Amount'
    },
    {
      label: 'Payment Mode',
      name: 'paymentMode',
      type: 'dropdown',
      options: paymentModeOptions,
      dataLabel: 'name',
      dataValue: 'value',
      placeholder: 'Select'
    },
    {
      label: 'GL Name & Code',
      name: 'paymentGlId',
      type: 'searchableDropdown',
      options: paymentGlOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      placeholder: 'Select'
    }
  ];

  const depreciationStartDateField = {
    label: 'Depreciation Start Date',
    name: 'depreciationStartDate',
    type: 'datePicker'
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
                  {/* Basic Info */}
                  <div className="col-lg-6 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4">Basic Info</h5>
                      {basicInfoFields.map(renderField)}
                      <ReadOnlyField
                        label="GL Name & Code"
                        value={glInfo.glNameAndCode}
                        placeholder="Select Asset Group to auto-fill"
                      />
                    </div>
                  </div>

                  {/* Financial Info + Purchase Info */}
                  <div className="col-lg-6 mb-3">
                    <div className="border rounded p-3 mb-3">
                      <h5 className="mb-4">Financial Info</h5>
                      {financialInfoFields.map(renderField)}
                    </div>

                    <div className="border rounded p-3">
                      <h5 className="mb-4">Purchase Info</h5>
                      {purchaseInfoFields.map(renderField)}
                    </div>
                  </div>
                </div>

                {/* Depreciation */}
                <div className="row">
                  <div className="col-lg-12 mb-3">
                    <div className="border rounded p-3">
                      <h5 className="mb-4">Depreciation</h5>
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

      <CommonModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        size="xl"
        title="Voucher Preview"
        showCloseButton>
        <div className="d-flex justify-content-end mb-3 gap-3">
          <CommonTooltip text={'Print'}>
            <button
              type="button"
              onClick={() => handleExport(true)}
              className={`btn btn-success shadow sharp`}
              disabled={inProgress}>
              <BsPrinter className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'PDF'}>
            <button
              type="button"
              onClick={() => handleExport(false)}
              className={`btn btn-success shadow sharp`}
              disabled={inProgress}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>
        </div>

        <InvoiceCommonDetails
          isReport
          genParticularValue={PREVIEW_NARRATION}
          voucherInfo={getPreviewVoucherInfo()}
          cModuleWiseTransactionDetails={getPreviewRows()}
        />

        <div className="d-flex justify-content-center gap-3 mb-3">
          <Button
            type="button"
            variant="danger"
            onClick={() => setShowPreview(false)}
            disabled={inProgress}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="success"
            onClick={handleConfirmSubmit}
            disabled={inProgress}>
            Submit
          </Button>
        </div>
      </CommonModal>
    </>
  );
};

export default AssetRegistrationCreate;
