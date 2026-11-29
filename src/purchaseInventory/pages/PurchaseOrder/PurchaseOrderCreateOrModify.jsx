// --- third-party packages ---
import React, { useEffect, useRef, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API as PURCHASE_INVENTORY_API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import {
  emptyToNull,
  parseDateOnly,
  toDateOrNull,
  toNumber
} from '@purchaseInventory/Utils/documentFormHelpers';
import purchaseInventoryAxiosInstance from '@purchaseInventory/Utils/purchaseInventoryAxiosInstance';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields, {
  Label
} from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import amountFormatter, {
  checkForConfirmation
} from '@accounting/utils/other-text';
import { API as REQUISITION_API } from '@requisition/api/endpoints';
import CustomAttachment from '@requisition/components/custom/CustomAttachment';
import useRequisitionGET from '@requisition/hooks/useGet';
import { productDisplayName } from '@requisition/utils/requisitionProduct';

// --- local ---
import PurchaseOrderAttachmentList from './PurchaseOrderAttachmentList';
import purchaseOrderCreateSchema from './purchaseOrderCreateSchema';
import {
  EMPTY_ITEM,
  EMPTY_TERMS,
  TERMS_ENUM_KEYS,
  TERMS_NUMBER_KEYS,
  TERMS_TEXT_KEYS,
  getHeaderFields,
  getItemHeadings,
  getTermsFields
} from './purchaseOrderSetup.constants';
import { isPurchaseOrderEditable } from './purchaseOrderStatus';

const buildEmptyForm = () => ({
  poNo: '',
  placeOfDeliveryId: '',
  placeOfDeliveryCode: '',
  placeOfDelivery: '',
  deliveryAddress: '',
  requisitionId: '',
  requisitionNo: '',
  rfqId: '',
  rfqNo: '',
  supplierId: '',
  csId: '',
  contactPerson: '',
  dateOrdered: '',
  expectedArrivalDate: '',
  currencyId: '',
  remarks: '',
  costHeadId: '',
  costHeadCode: '',
  costHead: '',
  budgetBalance: '',
  discountPercent: '',
  discountAmount: '',
  otherCost: '',
  files: [],
  items: [EMPTY_ITEM],
  terms: EMPTY_TERMS
});

const TAB_SECTION_TITLE = {
  products: 'Purchase Order Products',
  terms: 'Terms & Condition'
};

const PURCHASE_REQUISITION_PARAMS = { requisitionType: 1 };

const BOTTOM_SECTION_HEIGHT = '9rem';

const TOTALS_INPUT_STYLE = { maxWidth: '160px' };
const TOTALS_CELL_STYLE = { maxWidth: '160px', width: '100%' };

const withSavedOption = (options, savedValue, key, savedOption) =>
  savedValue && !options.some((option) => option?.[key] === savedValue)
    ? [...options, savedOption]
    : options;

const PurchaseOrderCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeItemTab, setActiveItemTab] = useState('products');

  const MODE = location.state?.mode;
  const isUpdating = MODE === 'update';
  const rowId = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE } =
    BREADCRUMB_TEXT.purchaseOrder;

  const { data: poDetailRes, refetch: refetchPurchaseOrder } = useGET(
    `${PURCHASE_INVENTORY_API.PURCHASE_ORDER_GET}/${rowId}`,
    null,
    isUpdating && Boolean(rowId),
    // noCache: every visit loads the PO from the API. A cached copy from the
    // last visit would fill the form first and show stale values.
    true
  );
  const INFO = poDetailRes?.data ?? {};

  const canSubmitForApproval =
    !isUpdating ||
    isPurchaseOrderEditable(INFO.status ?? location.state?.data?.status);

  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    true
  );
  const supplierOptions = supplierRes?.data ?? [];

  const { data: deliveryModeRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_DELIVERY_MODE,
    null,
    true
  );
  const deliveryModeOptions = deliveryModeRes?.data ?? [];

  const { data: partialDeliveryRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_PARTIAL_DELIVERY,
    null,
    true
  );
  const partialDeliveryOptions = partialDeliveryRes?.data ?? [];

  const { data: paymentModeRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_PAYMENT_MODE,
    null,
    true
  );
  const paymentModeOptions = paymentModeRes?.data ?? [];

  const { data: transportCostRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_TRANSPORT_COST,
    null,
    true
  );
  const transportCostOptions = transportCostRes?.data ?? [];

  const { data: vatStatusRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_VAT_STATUS,
    null,
    true
  );
  const vatStatusOptions = vatStatusRes?.data ?? [];

  const { data: aitStatusRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_AIT_STATUS,
    null,
    true
  );
  const aitStatusOptions = aitStatusRes?.data ?? [];

  const { data: currencyRes } = useAccountingGET(
    ACCOUNTING_API.DropdownForCurrency,
    null,
    true
  );
  const currencyOptions = (currencyRes?.data ?? []).map((c) => ({
    ...c,
    displayLabel: c?.code ?? c?.name
  }));

  const { data: uomRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_UOM,
    null,
    true
  );
  const uomOptions = uomRes?.data ?? [];

  const { data: productRes, isFetching: productLoading } = useGET(
    PURCHASE_INVENTORY_API.PRODUCT_DROPDOWN,
    null,
    true
  );
  const productOptions = (productRes?.data ?? []).map((option) => ({
    ...option,
    displayLabel: option?.sku
      ? `${option.sku} · ${option?.productName ?? ''}`
      : option?.productName
  }));

  // Fetched here rather than through the field's asyncOptionsUrl: the shared
  // select controller fetches with accounting's hook, which would skip the
  // purchase inventory base URL and its X-Department-Id header.
  const { data: placeOfDeliveryRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_PLACE_OF_DELIVERY,
    null,
    true
  );
  const placeOfDeliveryOptions = placeOfDeliveryRes?.data ?? [];

  const { data: requisitionRes } = useRequisitionGET({
    apiEndpoint: REQUISITION_API.GET_APPROVED_REQUISITION_DROPDOWN__URL,
    queryParams: PURCHASE_REQUISITION_PARAMS
  });
  const requisitionOptions = withSavedOption(
    (requisitionRes?.data ?? []).map((option) => ({
      id: option?.id,
      code: option?.code || option?.requisitionCode || option?.name
    })),
    INFO.requisitionNo,
    'code',
    { id: INFO.requisitionId, code: INFO.requisitionNo }
  );

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(purchaseOrderCreateSchema),
    context: { vatStatusOptions, aitStatusOptions },
    defaultValues: buildEmptyForm(),
    values: isUpdating
      ? {
          poNo: INFO.poNo ?? '',
          placeOfDeliveryId: INFO.placeOfDeliveryId ?? '',
          placeOfDeliveryCode: INFO.placeOfDeliveryCode ?? '',
          placeOfDelivery: INFO.placeOfDelivery ?? '',
          deliveryAddress: INFO.deliveryAddress ?? '',
          requisitionId: INFO.requisitionId ?? '',
          requisitionNo: INFO.requisitionNo ?? '',
          rfqId: INFO.rfqId ?? '',
          rfqNo: INFO.rfqNo ?? '',
          supplierId: INFO.supplierId ?? '',
          csId: INFO.csId ?? '',
          contactPerson: INFO.contactPerson ?? '',
          dateOrdered: parseDateOnly(INFO.dateOrdered),
          expectedArrivalDate: parseDateOnly(INFO.expectedArrivalDate),
          currencyId: INFO.currencyId ?? '',
          remarks: INFO.remarks ?? '',
          costHeadId: INFO.costHeadId ?? '',
          costHeadCode: INFO.costHeadCode ?? '',
          costHead: INFO.costHead ?? '',
          budgetBalance: INFO.budgetBalance ?? '',
          discountPercent:
            Number(INFO.discountPercent) > 0 ? INFO.discountPercent : '',
          discountAmount: INFO.discountAmount ?? '',
          otherCost: INFO.otherCost ?? '',
          files: [],
          items:
            INFO.items?.length > 0
              ? INFO.items.map((item) => ({
                  id: item.id ?? null,
                  productId: item.productId ?? '',
                  productLabel: productDisplayName(
                    item.productName ?? item.description,
                    item.itemCode ?? item.sku
                  ),
                  productSearch: '',
                  description: item.description ?? '',
                  specification: item.specification || item.description || '',
                  quantity: item.quantity ?? 1,
                  uomId: item.uomId ?? '',
                  uomName: item.uomName ?? '',
                  unitPrice: item.unitPrice ?? '',
                  discountPercent: item.discountPercent ?? ''
                }))
              : [EMPTY_ITEM],
          terms: {
            ...EMPTY_TERMS,
            ...Object.fromEntries(
              Object.entries(INFO.terms ?? {}).map(([key, value]) => [
                key,
                value ?? ''
              ])
            )
          }
        }
      : undefined
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'items'
  });
  const watchPlaceOfDeliveryId = watch('placeOfDeliveryId');
  const watchRequisitionNo = watch('requisitionNo');
  const watchDateOrdered = watch('dateOrdered');
  const watchSupplierId = watch('supplierId');
  const watchCurrencyId = watch('currencyId');

  const { data: csRes } = useGET(
    PURCHASE_INVENTORY_API.PURCHASE_ORDER_CS_DROPDOWN,
    { supplierId: watchSupplierId },
    Boolean(watchSupplierId)
  );
  const csOptions = withSavedOption(
    (csRes?.data ?? []).map((option) => ({
      ...option,
      displayLabel: option?.csNo ?? option?.code ?? option?.name
    })),
    INFO.csId,
    'id',
    { id: INFO.csId, displayLabel: INFO.csNo ?? INFO.csId }
  );

  const getNextDay = (date) => {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay;
  };

  const minExpectedArrivalDate = watchDateOrdered
    ? getNextDay(watchDateOrdered)
    : undefined;

  const watchExpectedArrivalDate = watch('expectedArrivalDate');

  useEffect(() => {
    if (!watchDateOrdered || !watchExpectedArrivalDate) return;

    const startOfDateOrdered = new Date(watchDateOrdered);
    startOfDateOrdered.setHours(0, 0, 0, 0);

    const startOfExpectedArrival = new Date(watchExpectedArrivalDate);
    startOfExpectedArrival.setHours(0, 0, 0, 0);

    if (startOfExpectedArrival <= startOfDateOrdered) {
      setValue('expectedArrivalDate', getNextDay(watchDateOrdered));
    }
  }, [watchDateOrdered]);

  const isStatusExcluded = (statusId, options) =>
    options
      .find((option) => option?.id === statusId)
      ?.name?.trim()
      .toLowerCase() === 'excluded';

  const watchVatStatus = watch('terms.vatStatus');
  const watchAitStatus = watch('terms.aitStatus');
  const isVatExcluded = isStatusExcluded(watchVatStatus, vatStatusOptions);
  const isAitExcluded = isStatusExcluded(watchAitStatus, aitStatusOptions);

  // The percent is cleared only when the USER changes the status to something
  // other than "Excluded" (see the handlers below) - never by an effect, which
  // could wipe a saved VAT % / AIT % while the page was still loading.
  const isExcludedOption = (option) =>
    option?.name?.trim().toLowerCase() === 'excluded';
  const handleVatStatusChange = (option) => {
    if (!isExcludedOption(option)) setValue('terms.vatPercent', '');
  };
  const handleAitStatusChange = (option) => {
    if (!isExcludedOption(option)) setValue('terms.aitPercent', '');
  };

  const { data: financialYearRes } = useAccountingGET(
    ACCOUNTING_API.GetFinancialYearByDate,
    { Date: formatDate(watchDateOrdered) },
    Boolean(watchDateOrdered)
  );
  const financialYearId = financialYearRes?.data?.id ?? '';

  const { data: budgetHeadRes } = useAccountingGET(
    ACCOUNTING_API.GET_BUDGET_HEAD_DROPDOWN,
    { FinancialYearId: financialYearId },
    Boolean(financialYearId)
  );
  const budgetHeadOptions = budgetHeadRes?.data ?? [];

  const handleCostHeadChange = (option) => {
    setValue('costHeadCode', option?.budgetCode ?? '');
    setValue('costHead', option?.budgetHeadName ?? '');
    setValue('budgetBalance', option?.totalAmount ?? '');
  };

  const isFilledFromCsRef = useRef(false);

  // Set while the product rows came from a CS: they are shown read-only
  // (disabled cells, no add / remove). Null = rows are the user's own.
  // `lockedFields`: names of the header / terms fields the CS filled with a
  // value - those are shown disabled; a field the CS left empty stays editable.
  const [csFill, setCsFill] = useState(null);
  const isItemsLocked = Boolean(csFill);

  const CS_LOCKED_HEADER_KEYS = [
    'rfqNo',
    'requisitionNo',
    'contactPerson',
    'placeOfDeliveryId',
    'placeOfDeliveryCode',
    'deliveryAddress',
    'currencyId',
    'expectedArrivalDate'
  ];
  const buildCsFill = (source) => {
    const hasText = (value) =>
      value !== null && value !== undefined && value !== '';
    const lockedFields = new Set();
    CS_LOCKED_HEADER_KEYS.forEach((key) => {
      if (hasText(source?.[key])) lockedFields.add(key);
    });
    [...TERMS_TEXT_KEYS, ...TERMS_ENUM_KEYS].forEach((key) => {
      if (hasText(source?.terms?.[key])) lockedFields.add(`terms.${key}`);
    });
    TERMS_NUMBER_KEYS.forEach((key) => {
      if (toNumber(source?.terms?.[key]) > 0) lockedFields.add(`terms.${key}`);
    });
    return { csNo: source?.csNo ?? null, lockedFields };
  };

  useEffect(() => {
    if (isUpdating && INFO.csId) {
      isFilledFromCsRef.current = true;
      setCsFill(buildCsFill(INFO));
    }
  }, [isUpdating, INFO.csId, INFO.csNo]);

  const resetCsFilledForm = (csId = '') => {
    reset(
      {
        ...buildEmptyForm(),
        poNo: getValues('poNo'),
        supplierId: getValues('supplierId'),
        dateOrdered: getValues('dateOrdered'),
        files: getValues('files'),
        csId,
        terms: { ...EMPTY_TERMS, id: getValues('terms.id') ?? null }
      },
      { keepDefaultValues: true }
    );
    isFilledFromCsRef.current = false;
    setCsFill(null);
  };

  const handleSupplierChange = () => {
    if (isFilledFromCsRef.current) resetCsFilledForm();
    else setValue('csId', '');
  };

  const setIfPresent = (name, value) => {
    if (value !== null && value !== undefined && value !== '') {
      setValue(name, value);
    }
  };

  const positiveOrEmpty = (value) =>
    toNumber(value) > 0 ? toNumber(value) : '';

  const TERMS_PREFILL_KEYS = [
    ...TERMS_TEXT_KEYS,
    ...TERMS_ENUM_KEYS,
    ...TERMS_NUMBER_KEYS
  ];

  const applyCsPrefill = (prefill) => {
    if (!prefill) return;

    isFilledFromCsRef.current = true;

    setIfPresent('placeOfDeliveryId', prefill.placeOfDeliveryId);
    setIfPresent('placeOfDeliveryCode', prefill.placeOfDeliveryCode);
    setIfPresent('placeOfDelivery', prefill.placeOfDelivery);
    setIfPresent('deliveryAddress', prefill.deliveryAddress);
    setValue('rfqId', prefill.rfqId ?? '');
    setValue('rfqNo', prefill.rfqNo ?? '');
    setIfPresent('requisitionId', prefill.requisitionId);
    setIfPresent('requisitionNo', prefill.requisitionNo);
    setIfPresent('currencyId', prefill.currencyId);
    setIfPresent('contactPerson', prefill.contactPerson);
    setIfPresent('remarks', prefill.remarks);
    setIfPresent('costHeadId', prefill.costHeadId);
    setIfPresent('costHeadCode', prefill.costHeadCode);
    setIfPresent('costHead', prefill.costHead);
    if (prefill.expectedArrivalDate) {
      setValue(
        'expectedArrivalDate',
        parseDateOnly(prefill.expectedArrivalDate)
      );
    }
    setValue('discountPercent', positiveOrEmpty(prefill.discountPercent));
    setValue('discountAmount', positiveOrEmpty(prefill.discountAmount));
    setValue('otherCost', positiveOrEmpty(prefill.otherCost));

    if (prefill.terms) {
      TERMS_PREFILL_KEYS.forEach((key) => {
        const value = prefill.terms[key];
        setValue(
          `terms.${key}`,
          // Delivery Charge is a read-only total under the Products table:
          // a CS value of 0 is shown as 0, not left blank.
          key === 'deliveryCharge'
            ? value === null || value === undefined || value === ''
              ? ''
              : toNumber(value)
            : TERMS_NUMBER_KEYS.includes(key)
              ? positiveOrEmpty(value)
              : (value ?? '')
        );
      });
    }

    if (!prefill.items?.length) return;

    setCsFill(buildCsFill(prefill));
    replace(
      prefill.items.map((item) => ({
        ...EMPTY_ITEM,
        productId: item?.productId ?? '',
        productLabel: productDisplayName(item?.productName, item?.itemCode),
        description: item?.description ?? item?.productName ?? '',
        specification: item?.specification || item?.description || '',
        quantity: toNumber(item?.quantity) || 1,
        uomId: item?.uomId ?? '',
        uomName: item?.uomName ?? '',
        unitPrice: toNumber(item?.unitPrice),
        discountPercent: positiveOrEmpty(item?.discountPercent)
      }))
    );
  };

  const { mutate: prefillFromCs, isLoading: prefillInProgress } = useMutation(
    (params) =>
      purchaseInventoryAxiosInstance.get(
        PURCHASE_INVENTORY_API.PURCHASE_ORDER_PREFILL_FROM_CS,
        { params }
      ),
    {
      onSuccess: (response, params) => {
        const isStillSelected =
          getValues('csId') === params.csId &&
          getValues('supplierId') === params.supplierId;
        if (isStillSelected) applyCsPrefill(response?.data?.data);
      },
      onError: (error) =>
        notifyError(
          error?.response?.data?.message || 'Failed to load items from the CS'
        )
    }
  );

  const handleCsChange = async (option) => {
    if (isFilledFromCsRef.current) resetCsFilledForm(option?.id ?? '');

    const supplierId = watch('supplierId');
    if (!option?.id || !supplierId) return;

    const hasEnteredItems = (watch('items') ?? []).some(
      (item) => item?.productId
    );
    if (hasEnteredItems) {
      const confirmed = await checkForConfirmation({
        msg: 'The items already entered will be replaced by the items of the selected CS.',
        isWarning: true
      });
      if (!confirmed) return;
    }

    prefillFromCs({ csId: option.id, supplierId });
  };

  const handleRequisitionChange = (option) =>
    setValue('requisitionId', option?.id ?? '');

  const watchItems = watch('items');
  const watchDiscountPercent = watch('discountPercent');
  const watchDiscountAmount = watch('discountAmount');
  const watchOtherCost = watch('otherCost');
  const watchVatPercent = watch('terms.vatPercent');
  const watchAitPercent = watch('terms.aitPercent');
  const watchDeliveryCharge = watch('terms.deliveryCharge');

  const isDiscountPercentGiven = Number(watchDiscountPercent) > 0;
  const isDiscountAmountGiven = Number(watchDiscountAmount) > 0;

  const getItemSubtotal = (index) => {
    const quantity = Number(watchItems?.[index]?.quantity ?? 0);
    const unitPrice = Number(watchItems?.[index]?.unitPrice ?? 0);
    const discountPercent = Number(watchItems?.[index]?.discountPercent ?? 0);

    const gross = quantity * unitPrice;
    const discountAmount = (gross * discountPercent) / 100;
    return {
      unitPrice,
      discountPercent,
      gross,
      discountAmount,
      subtotal: gross - discountAmount
    };
  };

  const sumItems = (key) =>
    (watchItems ?? []).reduce(
      (sum, _row, index) => sum + getItemSubtotal(index)[key],
      0
    );

  const totalValue = sumItems('gross');
  const lineDiscount = sumItems('discountAmount');
  const totalAfterLineDiscount = sumItems('subtotal');

  const additionalDiscount = isDiscountPercentGiven
    ? (totalAfterLineDiscount * Number(watchDiscountPercent)) / 100
    : toNumber(watchDiscountAmount);

  const taxableAmount = totalAfterLineDiscount - additionalDiscount;
  const vatAmount = (taxableAmount * toNumber(watchVatPercent)) / 100;
  const aitAmount = (taxableAmount * toNumber(watchAitPercent)) / 100;

  const netPayable =
    taxableAmount +
    vatAmount +
    aitAmount +
    toNumber(watchOtherCost) +
    toNumber(watchDeliveryCharge);

  const selectedCurrencyCode = currencyOptions.find(
    (option) => option?.id === watchCurrencyId
  )?.code;
  const netPayableInWords = convertAmountToWords(
    netPayable,
    resolveCurrencyCode(selectedCurrencyCode)
  );

  const handlePlaceOfDeliveryChange = (option) => {
    setValue('placeOfDeliveryCode', option?.code ?? '');
    setValue('placeOfDelivery', option?.name ?? '');
    setValue('deliveryAddress', option?.address ?? '');
  };

  const fnClear = () => {
    reset();
    isFilledFromCsRef.current = Boolean(isUpdating && INFO.csId);
    setCsFill(isUpdating && INFO.csId ? buildCsFill(INFO) : null);
  };

  const [saving, setSaving] = useState(false);

  const buildTermsPayload = (terms = {}) => ({
    ...Object.fromEntries(
      TERMS_TEXT_KEYS.map((key) => [key, emptyToNull(terms?.[key])])
    ),
    ...Object.fromEntries(
      TERMS_ENUM_KEYS.map((key) => [key, emptyToNull(terms?.[key])])
    ),
    ...Object.fromEntries(
      TERMS_NUMBER_KEYS.map((key) => [key, toNumber(terms?.[key])])
    )
  });

  const submitPurchaseOrder = async (data, sendForApproval) => {
    if (!productLoading) {
      const activeProductIds = new Set(
        productOptions.map((option) => option?.id)
      );
      const deletedProductCount = (data.items ?? []).filter(
        (item) => item?.productId && !activeProductIds.has(item.productId)
      ).length;

      if (deletedProductCount > 0) {
        notifyError(
          `${deletedProductCount} product${deletedProductCount > 1 ? 's' : ''} in this Purchase Order ${deletedProductCount > 1 ? 'have' : 'has'} been deleted or deactivated. Please select a new product or remove the row for a valid product before saving.`
        );
        return;
      }
    }

    const payload = {
      ...(isUpdating ? { id: rowId } : {}),
      placeOfDeliveryId: emptyToNull(data.placeOfDeliveryId),
      placeOfDeliveryCode: emptyToNull(data.placeOfDeliveryCode),
      placeOfDelivery: emptyToNull(data.placeOfDelivery),
      deliveryAddress: emptyToNull(data.deliveryAddress),
      requisitionId: emptyToNull(data.requisitionId),
      requisitionNo: emptyToNull(data.requisitionNo),
      rfqId: emptyToNull(data.rfqId),
      rfqNo: emptyToNull(data.rfqNo),
      supplierId: emptyToNull(data.supplierId),
      csId: emptyToNull(data.csId),
      contactPerson: emptyToNull(data.contactPerson?.trim()),
      dateOrdered: toDateOrNull(data.dateOrdered),
      expectedArrivalDate: toDateOrNull(data.expectedArrivalDate),
      currencyId: emptyToNull(data.currencyId),
      remarks: emptyToNull(data.remarks),
      costHeadId: emptyToNull(data.costHeadId),
      budgetBalance: toNumber(data.budgetBalance),
      discountPercent: isDiscountPercentGiven
        ? Number(data.discountPercent)
        : 0,
      discountAmount: additionalDiscount,
      otherCost: toNumber(data.otherCost),
      items: (data.items ?? []).map((item, index) => ({
        slNo: index + 1,
        productId: emptyToNull(item.productId),
        description: emptyToNull(item.description),
        quantity: toNumber(item.quantity),
        uomId: emptyToNull(item.uomId),
        unitPrice: toNumber(item.unitPrice),
        discountPercent: toNumber(item.discountPercent)
      })),
      terms: buildTermsPayload(data.terms),
      sendForApproval
    };

    setSaving(true);
    let savedId = rowId;
    try {
      if (isUpdating) {
        await purchaseInventoryAxiosInstance.put(
          PURCHASE_INVENTORY_API.PURCHASE_ORDER_UPDATE,
          payload
        );
      } else {
        const response = await purchaseInventoryAxiosInstance.post(
          PURCHASE_INVENTORY_API.PURCHASE_ORDER_ADD,
          payload
        );
        savedId = response?.data?.data?.id ?? response?.data?.data;
      }
    } catch (error) {
      setSaving(false);
      notifyError(
        error?.response?.data?.message ||
          (isUpdating
            ? 'Failed to update Purchase Order'
            : 'Failed to create Purchase Order')
      );
      return;
    }

    const files = Array.from(data?.files ?? []);
    if (files.length > 0) {
      try {
        if (!savedId || typeof savedId !== 'string') {
          throw new Error('The server did not return the Purchase Order id.');
        }
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));
        await purchaseInventoryAxiosInstance.post(
          `${PURCHASE_INVENTORY_API.UPLOAD_PURCHASE_ORDER_ATTACHMENTS}/${savedId}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      } catch (error) {
        notifyError(
          `Purchase Order saved, but the attachments were not uploaded. ${
            error?.response?.data?.message ?? error?.message ?? ''
          }`
        );
        setSaving(false);
        navigate(-1);
        return;
      }
    }

    setSaving(false);
    notifySuccess(
      sendForApproval
        ? 'Purchase Order submitted for approval'
        : isUpdating
          ? 'Purchase Order updated successfully'
          : 'Purchase Order created successfully'
    );
    navigate(-1);
  };

  const collectErrorMessages = (node) => {
    if (!node || typeof node !== 'object') return [];
    if (typeof node.message === 'string' && node.message) return [node.message];
    return Object.entries(node)
      .filter(([key]) => key !== 'ref')
      .flatMap(([, value]) => collectErrorMessages(value));
  };

  const handleInvalid = (formErrors) => {
    if (formErrors?.terms && !formErrors?.items) setActiveItemTab('terms');
    else if (formErrors?.items) setActiveItemTab('products');

    const messages = [...new Set(collectErrorMessages(formErrors))];
    if (messages.length > 0) {
      notifyError(`Please fix the following: ${messages.join(', ')}`);
    }
  };

  const handleSave = handleSubmit(
    (data) => submitPurchaseOrder(data, false),
    handleInvalid
  );
  const handleSubmitForApproval = handleSubmit(
    (data) => submitPurchaseOrder(data, true),
    handleInvalid
  );

  const PLACE_OF_DELIVERY_DEPENDENT_FIELDS = [
    'placeOfDeliveryCode',
    'deliveryAddress'
  ];

  // A value that came from the CS is shown, not editable. The searchable
  // dropdown only honours `readOnly`; the other controls honour `disabled`.
  const lockCsFields = (fieldList) =>
    csFill
      ? fieldList.map((field) =>
          csFill.lockedFields.has(field.name)
            ? {
                ...field,
                disabled: true,
                readOnly: true,
                isClearable: false,
                // The CS's requisition may not be in the approved list.
                ...(field.name === 'requisitionNo' &&
                watchRequisitionNo &&
                !field.options?.some(
                  (option) => option?.code === watchRequisitionNo
                )
                  ? {
                      options: [
                        ...(field.options ?? []),
                        { id: '', code: watchRequisitionNo }
                      ]
                    }
                  : {})
              }
            : field
        )
      : fieldList;

  const headerFields = getHeaderFields({
    supplierOptions,
    csOptions,
    requisitionOptions,
    currencyOptions,
    budgetHeadOptions,
    placeOfDeliveryOptions,
    onSupplierChange: handleSupplierChange,
    onCsChange: handleCsChange,
    onRequisitionChange: handleRequisitionChange,
    onPlaceOfDeliveryChange: handlePlaceOfDeliveryChange,
    onCostHeadChange: handleCostHeadChange,
    minExpectedArrivalDate,
    hasSupplier: Boolean(watchSupplierId)
  }).filter(
    (field) =>
      watchPlaceOfDeliveryId ||
      !PLACE_OF_DELIVERY_DEPENDENT_FIELDS.includes(field.name)
  );
  const lockedHeaderFields = lockCsFields(headerFields);

  const termsFields = getTermsFields({
    deliveryModeOptions,
    partialDeliveryOptions,
    paymentModeOptions,
    transportCostOptions,
    vatStatusOptions,
    aitStatusOptions,
    isVatExcluded,
    isAitExcluded,
    onVatStatusChange: handleVatStatusChange,
    onAitStatusChange: handleAitStatusChange
  });
  const lockedTermsFields = lockCsFields(termsFields);

  const renderField = (field) => {
    const { fullWidth, colClassName, ...fieldProps } = field;
    return (
      <div
        className={
          colClassName ??
          (fullWidth ? 'col-lg-12' : 'col-12 col-md-6 col-lg-4 col-xl-3')
        }
        key={field.name}>
        <CommonInputFields
          control={control}
          errors={errors}
          {...fieldProps}
          nestedData={field.name?.includes('.')}
          floatingLabel
        />
      </div>
    );
  };

  const getRowIndex = (row) => fields.findIndex((f) => f.id === row.id);

  const itemHeadings = getItemHeadings({
    control,
    errors,
    uomOptions,
    getRowIndex,
    getItemSubtotal,
    setValue,
    append,
    remove,
    fields,
    isLocked: isItemsLocked
  });

  const renderReadOnlyTotal = (label, value, bold = false) => (
    <div className="d-flex justify-content-between align-items-center py-1 gap-3">
      {bold ? <strong>{label}</strong> : <span>{label}</span>}
      <input
        type="text"
        className={`form-control text-end${bold ? ' fw-bold' : ''}`}
        style={TOTALS_INPUT_STYLE}
        value={amountFormatter(value)}
        disabled
        readOnly
      />
    </div>
  );

  const renderTotalInput = (label, name, disabled = false) => (
    <div className="d-flex justify-content-between align-items-center py-1 gap-3">
      <span>{label}</span>
      <div style={TOTALS_CELL_STYLE}>
        <CommonInputFields
          control={control}
          errors={errors}
          type="number"
          name={name}
          onKeyPress={allowOnlyNumber}
          onChangeCustom={handleDecimalInputs}
          nestedData={name.includes('.')}
          noBottomMargin
          disabled={disabled}
        />
      </div>
    </div>
  );

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[isUpdating ? UPDATE : CREATE]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                Purchase Order / {isUpdating ? 'Update' : 'New'}
              </h4>
            </div>

            <div className="card-body">
              <form onSubmit={(e) => e.preventDefault()}>
                <SectionTitle>Purchase Order Information</SectionTitle>
                <div className="row g-3 mb-4">
                  {lockedHeaderFields.map(renderField)}
                </div>

                <SectionTitle className="mt-4">
                  {TAB_SECTION_TITLE[activeItemTab]}
                </SectionTitle>
                <Tabs
                  activeKey={activeItemTab}
                  onSelect={(key) => setActiveItemTab(key)}
                  className="mb-4"
                  style={{ borderBottom: 'none' }}>
                  <Tab eventKey="products" title="Products">
                    {isItemsLocked && (
                      <small className="d-block text-muted mb-2">
                        Loaded from {csFill?.csNo ?? 'the selected CS'} ·{' '}
                        {fields.length} line(s)
                      </small>
                    )}
                    {/* CommonTable keys rows by index, so row 0's cells would
                        survive the swap between the editable and locked
                        columns and keep a stale value (the first CS item's
                        Specification stayed blank). The key remounts every
                        cell against the replaced rows. */}
                    <CommonTable
                      key={`items-${isItemsLocked ? (csFill?.csNo ?? 'cs') : 'manual'}`}
                      headings={itemHeadings}
                      data={fields}
                      isLoading={false}
                      page={0}
                      size={0}
                      hasScrollAnimation={false}
                    />

                    <div className="d-flex justify-content-end">
                      <div style={{ minWidth: '320px' }}>
                        {renderReadOnlyTotal('Total Value', totalValue)}
                        {/* Line Discount, Additional Discount % / Amount hidden for now (not deleted):
                        {renderReadOnlyTotal('Line Discount', lineDiscount)}
                        {renderTotalInput(
                          'Additional Discount %',
                          'discountPercent',
                          isDiscountAmountGiven
                        )}
                        {isDiscountPercentGiven
                          ? renderReadOnlyTotal(
                              'Additional Discount Amount',
                              additionalDiscount
                            )
                          : renderTotalInput(
                              'Additional Discount Amount',
                              'discountAmount'
                            )}
                        */}
                        {renderReadOnlyTotal(
                          'VAT %',
                          toNumber(watchVatPercent)
                        )}
                        {renderReadOnlyTotal('VAT Amount', vatAmount)}
                        {renderReadOnlyTotal(
                          'AIT %',
                          toNumber(watchAitPercent)
                        )}
                        {renderReadOnlyTotal('AIT Amount', aitAmount)}
                        {/* Other Cost hidden for now (not deleted):
                        {renderTotalInput('Other Cost', 'otherCost')}
                        */}
                        {/* Always read-only: the value comes from the CS (terms.deliveryCharge
                            in the PrefillFromCs response) and cannot be edited. */}
                        {renderTotalInput(
                          'Delivery Charge',
                          'terms.deliveryCharge',
                          true
                        )}
                        <hr className="my-2" />
                        {renderReadOnlyTotal('Net Payable', netPayable, true)}
                        {netPayableInWords && (
                          <small className="d-block text-end text-muted">
                            {netPayableInWords}
                          </small>
                        )}
                      </div>
                    </div>
                  </Tab>

                  <Tab eventKey="terms" title="Terms & Condition">
                    <div className="row g-3 mb-4">
                      {lockedTermsFields.map(renderField)}
                    </div>
                  </Tab>
                </Tabs>

                <div className="row g-3 mt-2 mb-4">
                  <div className="col-12 col-lg-6">
                    <CommonInputFields
                      control={control}
                      errors={errors}
                      label="Remarks"
                      name="remarks"
                      type="textarea"
                      floatingLabel
                      noBottomMargin
                      placeholder="Enter Remarks"
                      maxLength={255}
                      style={{
                        height: BOTTOM_SECTION_HEIGHT,
                        resize: 'vertical'
                      }}
                    />
                  </div>
                  <div className="col-12 col-lg-6">
                    <Label label="Attachment" />
                    <CustomAttachment
                      control={control}
                      multiple
                      registerName="files"
                      customStyle={{
                        width: '100%',
                        height: BOTTOM_SECTION_HEIGHT,
                        maxHeight: 'none',
                        aspectRatio: 'auto'
                      }}
                    />
                    {isUpdating && (
                      <PurchaseOrderAttachmentList
                        attachments={INFO.attachments}
                        canDelete
                        onDeleted={refetchPurchaseOrder}
                      />
                    )}
                  </div>
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={fnClear}
                    disabled={saving || prefillInProgress}>
                    Clear
                  </Button>
                  <Button
                    type="button"
                    variant="success"
                    onClick={handleSave}
                    disabled={saving || prefillInProgress}>
                    Save
                  </Button>
                  {canSubmitForApproval && (
                    <Button
                      type="button"
                      variant="success"
                      onClick={handleSubmitForApproval}
                      disabled={saving || prefillInProgress}>
                      Submit for Approval
                    </Button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PurchaseOrderCreateOrModify;
