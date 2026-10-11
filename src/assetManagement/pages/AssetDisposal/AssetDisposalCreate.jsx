// --- third-party packages ---
import { useMemo, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCheckLg,
  BsFileEarmarkText
} from 'react-icons/bs';
import { MdOutlineDeleteSweep } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import useGroupPartyOptions, {
  GROUP_PARTY
} from '@assetManagement/hooks/useGroupPartyOptions';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { getActiveBranch } from '@/utilities/localStorage';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import {
  buildDisposalPayload,
  findEnumValueByName,
  normalizePreviewVouchers,
  toRegistrationOptions,
  toUnitOptions
} from './AssetDisposal.config';
import assetDisposalSchema from './assetDisposalSchema';
import AssetDisposalVoucherPreviewModal from './components/AssetDisposalVoucherPreviewModal';
import useDisposalEnumOptions from './useDisposalEnumOptions';

const buildDefaultValues = () => ({
  assetGroupId: '',
  assetRegistrationId: '',
  assetRegistrationDetailIds: [],
  disposalDate: new Date(),
  disposalMethod: '',
  paymentType: '',
  saleValue: '',
  customerId: '',
  customerName: '',
  customerCode: '',
  disposalReason: ''
});

const DISPOSAL_DETAIL_FIELDS = [
  'disposalDate',
  'disposalMethod',
  'paymentType',
  'saleValue',
  'disposalReason'
];

const StepBadge = ({ number, done }) => (
  <span
    className="d-inline-flex align-items-center justify-content-center rounded-circle fw-semibold flex-shrink-0"
    style={{
      width: '2rem',
      height: '2rem',
      background: done ? 'var(--primary)' : 'var(--card-bg)',
      color: done ? 'var(--on-primary)' : 'var(--primary)',
      border: '2px solid var(--primary)'
    }}>
    {done ? <BsCheckLg size={16} /> : number}
  </span>
);

const StepSection = ({ number, title, subtitle, done, children }) => (
  <div className="border rounded p-3 mb-3">
    <div className="d-flex align-items-center gap-3 mb-4">
      <StepBadge number={number} done={done} />
      <div>
        <h5 className="mb-0">{title}</h5>
        {subtitle && <small className="text-muted">{subtitle}</small>}
      </div>
    </div>
    {children}
  </div>
);

const AssetDisposalCreate = () => {
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.assetDisposal;

  const [previewVoucher, setPreviewVoucher] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const methodOptions = useDisposalEnumOptions(
    API.ASSET_DISPOSAL_METHOD_DROPDOWN,
    hasAddPermission
  );
  const paymentTypeOptions = useDisposalEnumOptions(
    API.ASSET_SALE_PAYMENT_TYPE_DROPDOWN,
    hasAddPermission
  );

  const saleMethodValue = findEnumValueByName(methodOptions, 'sale');
  const creditPaymentValue = findEnumValueByName(paymentTypeOptions, 'credit');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetDisposalSchema),
    defaultValues: buildDefaultValues(),
    context: { saleMethodValue, creditPaymentValue }
  });

  const assetGroupId = watch('assetGroupId');
  const assetRegistrationId = watch('assetRegistrationId');
  const selectedUnits = watch('assetRegistrationDetailIds');
  const disposalMethod = watch('disposalMethod');
  const paymentType = watch('paymentType');

  const isSale =
    saleMethodValue !== undefined &&
    String(disposalMethod) === String(saleMethodValue);
  const isCreditSale =
    isSale &&
    creditPaymentValue !== undefined &&
    String(paymentType) === String(creditPaymentValue);
  const isAssetStepDone = selectedUnits?.length > 0;

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasAddPermission
  );
  const assetGroupOptions = assetGroupRes?.data ?? [];

  const { data: registrationRes, isLoading: registrationLoading } = useGET(
    API.DISPOSABLE_ASSET_REGISTRATION_DROPDOWN,
    { assetGroupId },
    Boolean(assetGroupId) && hasAddPermission
  );
  const registrationOptions = useMemo(
    () => toRegistrationOptions(registrationRes?.data),
    [registrationRes]
  );

  const { data: unitRes, isLoading: unitLoading } = useGET(
    API.DISPOSABLE_ASSET_UNIT_DROPDOWN,
    { assetRegistrationId },
    Boolean(assetRegistrationId) && hasAddPermission
  );
  const unitOptions = useMemo(() => toUnitOptions(unitRes?.data), [unitRes]);

  const {
    options: customerOptions,
    isLoading: customerLoading,
    placeholder: customerPlaceholder
  } = useGroupPartyOptions(GROUP_PARTY.CUSTOMER, assetGroupId, {
    groupEnabled: hasAddPermission && isCreditSale
  });

  const clearCustomer = () => {
    setValue('customerId', '');
    setValue('customerName', '');
    setValue('customerCode', '');
    clearErrors('customerId');
  };

  const clearDisposalDetails = () => {
    const defaults = buildDefaultValues();
    DISPOSAL_DETAIL_FIELDS.forEach((name) => setValue(name, defaults[name]));
    clearCustomer();
    clearErrors(DISPOSAL_DETAIL_FIELDS);
  };

  const handleAssetGroupChange = () => {
    setValue('assetRegistrationId', '');
    setValue('assetRegistrationDetailIds', []);
    clearDisposalDetails();
  };

  const handleRegistrationChange = () => {
    setValue('assetRegistrationDetailIds', []);
    clearDisposalDetails();
  };

  const handleMethodChange = (option) => {
    const nextIsSale =
      saleMethodValue !== undefined &&
      String(option?.value) === String(saleMethodValue);
    if (nextIsSale) return;
    setValue('paymentType', '');
    setValue('saleValue', '');
    clearCustomer();
    clearErrors(['paymentType', 'saleValue']);
  };

  const handlePaymentTypeChange = (option) => {
    const nextIsCredit =
      creditPaymentValue !== undefined &&
      String(option?.value) === String(creditPaymentValue);
    if (!nextIsCredit) clearCustomer();
  };

  const handleCustomerChange = (option) => {
    setValue('customerName', option?.customerName ?? '');
    setValue('customerCode', option?.customerCode ?? '');
  };

  const fnClear = () => {
    reset(buildDefaultValues());
    setPreviewVoucher(null);
    setPendingPayload(null);
  };

  const onPreviewSuccess = (_message, data) => {
    setPreviewVoucher(normalizePreviewVouchers(data)[0] ?? null);
    setShowPreview(true);
  };

  const { mutate: previewDisposal, isLoading: previewInProgress } = usePost(
    API.ASSET_DISPOSAL_PREVIEW,
    onPreviewSuccess
  );

  const onSubmitSuccess = (message) => {
    notifySuccess(message || 'Asset disposed successfully');
    setShowPreview(false);
    navigate(-1);
  };

  const { mutate: submitDisposal, isLoading: submitInProgress } = usePost(
    API.ASSET_DISPOSAL_SUBMIT,
    onSubmitSuccess
  );

  useLoadingToast(previewInProgress, 'Generating preview...');
  useLoadingToast(submitInProgress, 'Submitting...');

  const onPreview = (data) => {
    const payload = buildDisposalPayload(data, { isSale, isCreditSale });
    setPendingPayload(payload);
    previewDisposal(payload);
  };

  const handleConfirmSubmit = () => {
    if (pendingPayload) submitDisposal(pendingPayload);
  };

  const assetFields = [
    {
      label: 'Asset Group',
      name: 'assetGroupId',
      type: 'searchableDropdown',
      options: assetGroupOptions,
      labelKey: 'assetGroupName',
      valueKey: 'id',
      isClearable: true,
      placeholder: 'Select Asset Group',
      required: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleAssetGroupChange
    },
    {
      label: 'Asset Registration',
      name: 'assetRegistrationId',
      type: 'searchableDropdown',
      options: registrationOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      isLoading: Boolean(assetGroupId) && registrationLoading,
      readOnly: !assetGroupId,
      placeholder: !assetGroupId
        ? 'Select asset group first'
        : registrationLoading
          ? 'Loading...'
          : registrationOptions.length
            ? 'Search asset registration'
            : 'No disposable asset in this group',
      required: true,
      isClearable: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleRegistrationChange
    },
    {
      label: 'Asset',
      name: 'assetRegistrationDetailIds',
      type: 'searchableMultiselectDropdown',
      options: unitOptions,
      disabled: !assetRegistrationId,
      isLoading: Boolean(assetRegistrationId) && unitLoading,
      overrideStrings: {
        selectSomeItems: !assetRegistrationId
          ? 'Select asset registration first'
          : 'Select Asset',
        allItemsAreSelected: 'All assets are selected',
        noOptions: 'No disposable unit found'
      },
      required: true
    }
  ];

  const disposalFields = [
    {
      label: 'Disposal Date',
      name: 'disposalDate',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Disposal Method',
      name: 'disposalMethod',
      type: 'searchableDropdown',
      options: methodOptions,
      labelKey: 'name',
      valueKey: 'value',
      isClearable: true,
      placeholder: 'Select Disposal Method',
      required: true,
      optionMaxWidth: '100%',
      onChangeHandler: handleMethodChange
    },
    ...(isSale
      ? [
          {
            label: 'Payment Type',
            name: 'paymentType',
            type: 'searchableDropdown',
            options: paymentTypeOptions,
            labelKey: 'name',
            valueKey: 'value',
            isClearable: true,
            placeholder: 'Select Payment Type',
            required: true,
            optionMaxWidth: '100%',
            onChangeHandler: handlePaymentTypeChange
          },
          {
            label: 'Sale / Recovery Value',
            name: 'saleValue',
            type: 'text',
            placeholder: '0.00',
            required: true,
            style: { textAlign: 'right' },
            onChangeCustom: formatAmountInput
          }
        ]
      : []),
    ...(isCreditSale
      ? [
          {
            label: 'Customer',
            name: 'customerId',
            type: 'searchableDropdown',
            options: customerOptions,
            labelKey: 'displayLabel',
            valueKey: 'customerId',
            isLoading: customerLoading,
            isClearable: true,
            placeholder: customerPlaceholder,
            required: true,
            optionMaxWidth: '100%',
            onChangeHandler: handleCustomerChange
          }
        ]
      : [])
  ];

  const reasonField = {
    label: 'Disposal Reason',
    name: 'disposalReason',
    type: 'textarea',
    placeholder: 'Reason for disposal',
    required: true,
    maxLength: 1000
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

  const inProgress = previewInProgress || submitInProgress;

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
              <h4 className="card-title">Create Asset Disposal</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              {!hasAddPermission ? (
                <UnauthorizedError />
              ) : (
                <form onSubmit={handleSubmit(onPreview)}>
                  <StepSection
                    number={1}
                    title="Select Asset"
                    subtitle="Pick the asset group, the asset registration and the assets to dispose"
                    done={isAssetStepDone}>
                    <div className="row">
                      {assetFields.map((field) => (
                        <div className="col-lg-4 col-md-6" key={field.name}>
                          {renderField(field)}
                        </div>
                      ))}
                    </div>
                    {isAssetStepDone && (
                      <div className="d-flex align-items-center gap-2 text-muted small">
                        <BsBoxSeam />
                        {`${selectedUnits.length} unit${selectedUnits.length > 1 ? 's' : ''} selected for disposal`}
                      </div>
                    )}
                  </StepSection>

                  <StepSection
                    number={2}
                    title="Disposal Details"
                    subtitle={
                      isAssetStepDone
                        ? 'How, when and why the asset is disposed'
                        : 'Complete step 1 to continue'
                    }
                    done={false}>
                    {isAssetStepDone ? (
                      <>
                        <div className="row">
                          {disposalFields.map((field) => (
                            <div className="col-md-6" key={field.name}>
                              {renderField(field)}
                            </div>
                          ))}
                          <div className="col-12">
                            {renderField(reasonField)}
                          </div>
                        </div>

                        <div
                          className="d-flex align-items-start gap-2 rounded border p-2 small"
                          style={{ background: 'var(--table-row-muted-bg)' }}>
                          <BsFileEarmarkText className="mt-1 flex-shrink-0" />
                          <span>
                            On submit, the system will automatically create a{' '}
                            <strong>Journal Voucher in Unposted state</strong>{' '}
                            for the disposal. You can review and post it from
                            the Voucher List.
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="d-flex align-items-center gap-2 text-muted py-3">
                        <MdOutlineDeleteSweep size={22} />
                        Select at least one Asset to enter the disposal details.
                      </div>
                    )}
                  </StepSection>

                  <div className="d-flex justify-content-center gap-3 mt-4">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={fnClear}
                      disabled={inProgress}>
                      Clear
                    </Button>
                    <Button
                      type="submit"
                      variant="success"
                      disabled={inProgress || !isAssetStepDone}>
                      Preview
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <AssetDisposalVoucherPreviewModal
        show={showPreview}
        onClose={() => setShowPreview(false)}
        voucher={previewVoucher}
        currencyCode={getActiveBranch()?.currencyCode ?? ''}
        userName={userData?.userName ?? ''}
        onConfirm={handleConfirmSubmit}
        inProgress={submitInProgress}
        canSubmit={hasAddPermission}
      />
    </>
  );
};

export default AssetDisposalCreate;
