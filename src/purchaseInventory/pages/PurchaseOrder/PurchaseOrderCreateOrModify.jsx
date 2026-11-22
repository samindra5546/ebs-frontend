// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { BsArrowLeft } from 'react-icons/bs';
import { MdOutlineEmail } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API as PURCHASE_INVENTORY_API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import usePost from '@purchaseInventory/hooks/use-post.hook';
import usePut from '@purchaseInventory/hooks/use-put.hook';
import useDocumentWorkflowAction from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';

// --- other modules ---
import SectionTitle from '@/common/components/SectionTitle';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '@accounting/utils/commonFunc';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import purchaseOrderCreateSchema from './purchaseOrderCreateSchema';
import {
  EMPTY_ITEM,
  EMPTY_TERMS,
  getHeaderFields,
  getTermsFields,
  getItemHeadings
} from './purchaseOrderSetup.constants';
import { PURCHASE_ORDER_STATUS } from './purchaseOrderStatus';

const TAB_SECTION_TITLE = {
  products: 'Purchase Order Products',
  terms: 'Terms & Condition'
};

const PurchaseOrderCreateOrModify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeItemTab, setActiveItemTab] = useState('products');

  const MODE = location.state?.mode;
  const isUpdating = MODE === 'update';
  const rowId = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, CREATE, UPDATE } =
    BREADCRUMB_TEXT.purchaseOrder;

  const { data: poDetailRes } = useGET(
    `${PURCHASE_INVENTORY_API.PURCHASE_ORDER_GET}/${rowId}`,
    null,
    isUpdating && Boolean(rowId)
  );
  const INFO = poDetailRes?.data ?? {};

  const { data: supplierRes } = useAccountingGET(ACCOUNTING_API.SUPPLIER_DD, null, true);
  const supplierOptions = supplierRes?.data ?? [];

  const { data: departmentRes } = useAccountingGET(
    ACCOUNTING_API.GetDropdownForDepartmentSetup,
    null,
    true
  );
  const departmentOptions = departmentRes?.data ?? [];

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

  const parseDateOnly = (value) => {
    if (!value) return '';
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    return new Date(Number(year), Number(month) - 1, Number(day));
  };

  const { data: productRes, isFetching: productLoading } = useGET(
    PURCHASE_INVENTORY_API.PRODUCT_DROPDOWN,
    null,
    true
  );
  const productOptions = productRes?.data ?? [];

  // Fetched here rather than through the field's asyncOptionsUrl: the shared
  // select controller fetches with accounting's hook, which would skip the
  // purchase inventory base URL and its X-Department-Id header.
  const { data: placeOfDeliveryRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_PLACE_OF_DELIVERY,
    null,
    true
  );
  const placeOfDeliveryOptions = placeOfDeliveryRes?.data ?? [];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(purchaseOrderCreateSchema),
    context: { vatStatusOptions, aitStatusOptions },
    defaultValues: {
      placeOfDeliveryId: '',
      placeOfDeliveryCode: '',
      placeOfDelivery: '',
      deliveryAddress: '',
      requisitionNo: '',
      rfqNo: '',
      supplierId: '',
      departmentId: '',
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
      items: [EMPTY_ITEM],
      terms: EMPTY_TERMS
    },
    values: isUpdating
      ? {
          placeOfDeliveryId: INFO.placeOfDeliveryId ?? '',
          placeOfDeliveryCode: INFO.placeOfDeliveryCode ?? '',
          placeOfDelivery: INFO.placeOfDelivery ?? '',
          deliveryAddress: INFO.deliveryAddress ?? '',
          requisitionNo: INFO.requisitionNo ?? '',
          rfqNo: INFO.rfqNo ?? '',
          supplierId: INFO.supplierId ?? '',
          departmentId: INFO.departmentId ?? '',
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
          items:
            INFO.items?.length > 0
              ? INFO.items.map((item) => ({
                  id: item.id ?? null,
                  productId: item.productId ?? '',
                  description: item.description ?? '',
                  quantity: item.quantity ?? 1,
                  uomId: item.uomId ?? '',
                  uomName: item.uomName ?? '',
                  unitPrice: item.unitPrice ?? '',
                  discountPercent: item.discountPercent ?? ''
                }))
              : [EMPTY_ITEM],
          terms: {
            ...EMPTY_TERMS,
            ...(INFO.terms ?? {})
          }
        }
      : undefined
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const watchPlaceOfDeliveryId = watch('placeOfDeliveryId');
  const watchDateOrdered = watch('dateOrdered');

  const getNextDay = (date) => {
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay;
  };

  // Expected Arrival Date must be strictly after Date of Order - the day
  // Date of Order itself is picked on (and everything before it) is disabled.
  const minExpectedArrivalDate = watchDateOrdered
    ? getNextDay(watchDateOrdered)
    : undefined;

  const watchExpectedArrivalDate = watch('expectedArrivalDate');

  // Expected Arrival Date is optional - it should never be auto-filled just
  // because Date of Order was picked. Only correct it when a value already
  // set by the user becomes invalid (on/before the new Date of Order).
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
  // %/Amount fields are only enabled when their status is "Excluded" -
  // disabled for every other status (Included, Not Applicable, none selected, ...).
  const isVatExcluded = isStatusExcluded(watchVatStatus, vatStatusOptions);
  const isAitExcluded = isStatusExcluded(watchAitStatus, aitStatusOptions);

  // Clear VAT %/Amount the moment they become disabled (status changed away
  // from "Excluded") - otherwise a value carried over from a previous
  // "Excluded" selection (or from update-mode hydration) stays visible in the
  // now-disabled field instead of reading as empty.
  useEffect(() => {
    if (!isVatExcluded) {
      setValue('terms.vatPercent', '');
      setValue('terms.vatAmount', '');
    }
  }, [isVatExcluded]);

  useEffect(() => {
    if (!isAitExcluded) {
      setValue('terms.aitPercent', '');
      setValue('terms.aitAmount', '');
    }
  }, [isAitExcluded]);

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

  const watchItems = watch('items');
  const watchDiscountPercent = watch('discountPercent');
  const watchDiscountAmount = watch('discountAmount');
  const watchOtherCost = watch('otherCost');

  const isDiscountPercentGiven = Number(watchDiscountPercent) > 0;
  const isDiscountAmountGiven = Number(watchDiscountAmount) > 0;

  const getItemSubtotal = (index) => {
    const quantity = Number(watchItems?.[index]?.quantity ?? 0);
    const unitPrice = Number(watchItems?.[index]?.unitPrice ?? 0);
    const discountPercent = Number(watchItems?.[index]?.discountPercent ?? 0);

    const gross = quantity * unitPrice;
    const discountAmount = (gross * discountPercent) / 100;
    return { discountAmount, subtotal: gross - discountAmount };
  };

  const getTotalValue = () =>
    (watchItems ?? []).reduce(
      (sum, _row, index) => sum + getItemSubtotal(index).subtotal,
      0
    );

  const getOverallDiscountAmount = () =>
    isDiscountPercentGiven
      ? (getTotalValue() * Number(watchDiscountPercent)) / 100
      : Number(watchDiscountAmount) || 0;

  const getGrandTotal = () =>
    getTotalValue() - getOverallDiscountAmount() + Number(watchOtherCost ?? 0);

  const handlePlaceOfDeliveryChange = (option) => {
    setValue('placeOfDeliveryCode', option?.code ?? '');
    setValue('placeOfDelivery', option?.name ?? '');
    setValue('deliveryAddress', option?.address ?? '');
  };

  const fnClear = () => reset();

  const onSaveSuccess = (message) => {
    notifySuccess(
      message ||
        (isUpdating
          ? 'Purchase Order updated successfully'
          : 'Purchase Order created successfully')
    );
    navigate(-1);
  };

  const onSaveError = (error) => {
    notifyError(
      error?.response?.data?.message ||
        (isUpdating
          ? 'Failed to update Purchase Order'
          : 'Failed to create Purchase Order')
    );
  };

  const { mutate: addPurchaseOrder, isLoading: addInProgress } = usePost(
    PURCHASE_INVENTORY_API.PURCHASE_ORDER_ADD,
    onSaveSuccess,
    onSaveError
  );

  const { mutate: updatePurchaseOrder, isLoading: updateInProgress } = usePut(
    PURCHASE_INVENTORY_API.PURCHASE_ORDER_UPDATE,
    onSaveSuccess,
    false,
    { onError: onSaveError }
  );

  const saveInProgress = addInProgress || updateInProgress;

  /**
   * POST ChangeStatus/{id} with { status: 3 } — the same endpoint the list page
   * drives from its status chip, reached here via the "Confirm Order" button.
   */
  const { run: confirmOrder, isLoading: confirmInProgress } =
    useDocumentWorkflowAction({
      endpoint: PURCHASE_INVENTORY_API.PURCHASE_ORDER_CHANGE_STATUS,
      actionLabel: 'confirm',
      pastTenseLabel: 'confirmed',
      documentLabel: 'Purchase Order',
      body: { status: PURCHASE_ORDER_STATUS.CONFIRMED },
      // The status shown on this screen is stale now, so go back to the list.
      onSuccess: () => navigate(-1)
    });

  const handleConfirmOrder = () =>
    confirmOrder({ id: rowId, documentNo: INFO?.poNo });

  // Only an existing, not-yet-confirmed order can be confirmed — there is no id
  // to act on before the first save.
  const canConfirmOrder =
    isUpdating &&
    Boolean(rowId) &&
    INFO?.status !== PURCHASE_ORDER_STATUS.CONFIRMED;

  const toIsoOrNull = (value) => {
    const formatted = formatDate(value);
    return formatted || null;
  };

  const emptyToNull = (value) =>
    value === '' || value === undefined ? null : value;

  const onSubmit = (data) => {

  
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
      departmentId: emptyToNull(data.departmentId),
      dateOrdered: toIsoOrNull(data.dateOrdered),
      expectedArrivalDate: toIsoOrNull(data.expectedArrivalDate),
      currencyId: emptyToNull(data.currencyId),
      remarks: emptyToNull(data.remarks),
      costHeadId: emptyToNull(data.costHeadId),
      budgetBalance: Number(data.budgetBalance) || 0,
      discountPercent: isDiscountPercentGiven
        ? Number(data.discountPercent)
        : 0,
      discountAmount: getOverallDiscountAmount(),
      otherCost: Number(data.otherCost) || 0,
      items: (data.items ?? []).map((item, index) => {
        const { discountAmount, subtotal } = getItemSubtotal(index);
        return {
          ...(isUpdating ? { id: item.id ?? null } : {}),
          productId: emptyToNull(item.productId),
          description: emptyToNull(item.description),
          quantity: Number(item.quantity) || 0,
          uomId: emptyToNull(item.uomId),
          uomName: emptyToNull(item.uomName),
          unitPrice: Number(item.unitPrice) || 0,
          discountPercent: Number(item.discountPercent) || 0,
          discountAmount,
          subtotal
        };
      }),
      terms: {
        ...(isUpdating ? { id: data.terms?.id ?? null } : {}),
        ...Object.fromEntries(
          Object.entries(data.terms ?? {})
            .filter(([key]) => key !== 'id' && key !== 'isTemplate')
            .map(([key, value]) => [key, emptyToNull(value)])
        ),
        partialDelivery: emptyToNull(data.terms?.partialDelivery),
        partialDeliveryName:
          partialDeliveryOptions.find(
            (o) => o?.id === data.terms?.partialDelivery
          )?.name ?? null,
        deliveryMode: emptyToNull(data.terms?.deliveryMode),
        deliveryModeName:
          deliveryModeOptions.find((o) => o?.id === data.terms?.deliveryMode)
            ?.name ?? null,
        transportCost: emptyToNull(data.terms?.transportCost),
        transportCostName:
          transportCostOptions.find((o) => o?.id === data.terms?.transportCost)
            ?.name ?? null,
        paymentMode: emptyToNull(data.terms?.paymentMode),
        paymentModeName:
          paymentModeOptions.find((o) => o?.id === data.terms?.paymentMode)
            ?.name ?? null,
        vatStatus: emptyToNull(data.terms?.vatStatus),
        vatStatusName:
          vatStatusOptions.find((o) => o?.id === data.terms?.vatStatus)?.name ??
          null,
        vatPercent: Number(data.terms?.vatPercent) || 0,
        vatAmount: Number(data.terms?.vatAmount) || 0,
        aitStatus: emptyToNull(data.terms?.aitStatus),
        aitStatusName:
          aitStatusOptions.find((o) => o?.id === data.terms?.aitStatus)?.name ??
          null,
        aitPercent: Number(data.terms?.aitPercent) || 0,
        aitAmount: Number(data.terms?.aitAmount) || 0
      }
    };

    if (isUpdating) {
      updatePurchaseOrder(payload);
    } else {
      addPurchaseOrder(payload);
    }
  };

  const PLACE_OF_DELIVERY_DEPENDENT_FIELDS = [
    'placeOfDeliveryCode',
    'deliveryAddress'
  ];

  const headerFields = getHeaderFields({
    supplierOptions,
    currencyOptions,
    departmentOptions,
    budgetHeadOptions,
    placeOfDeliveryOptions,
    onPlaceOfDeliveryChange: handlePlaceOfDeliveryChange,
    onCostHeadChange: handleCostHeadChange,
    minExpectedArrivalDate
  }).filter(
    (field) =>
      watchPlaceOfDeliveryId ||
      !PLACE_OF_DELIVERY_DEPENDENT_FIELDS.includes(field.name)
  );

  const termsFields = getTermsFields({
    deliveryModeOptions,
    partialDeliveryOptions,
    paymentModeOptions,
    transportCostOptions,
    vatStatusOptions,
    aitStatusOptions,
    isVatExcluded,
    isAitExcluded
  });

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
    productOptions,
    productLoading,
    getRowIndex,
    getItemSubtotal,
    setValue,
    append,
    remove,
    fields,
    watchItems
  });

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[isUpdating ? UPDATE : CREATE]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">
                Purchase Order / {isUpdating ? 'Update' : 'New'}
              </h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <SectionTitle>Purchase Order Information</SectionTitle>
                <div className="row g-3 mb-4">{headerFields.map(renderField)}</div>

                <SectionTitle className="mt-4">
                  {TAB_SECTION_TITLE[activeItemTab]}
                </SectionTitle>
                <Tabs
                  activeKey={activeItemTab}
                  onSelect={(key) => setActiveItemTab(key)}
                  className="mb-4"
                  style={{ borderBottom: 'none' }}>
                  <Tab eventKey="products" title="Products">
                    <div >
                      <CommonTable
                        headings={itemHeadings}
                        data={fields}
                        isLoading={false}
                        page={0}
                        size={0}
                        disablePagination
                        hasScrollAnimation={false}
                      />
                    </div>

                    <div className="d-flex justify-content-end">
                      <div style={{ minWidth: '320px' }}>
                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <span>Total Value</span>
                          <input
                            type="text"
                            className="form-control text-end"
                            style={{ maxWidth: '160px' }}
                            value={amountFormatter(getTotalValue())}
                            disabled
                            readOnly
                          />
                        </div>

                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <span>Discount %</span>
                          <div style={{ maxWidth: '160px', width: '100%' }}>
                            <CommonInputFields
                              control={control}
                              errors={errors}
                              type="number"
                              name="discountPercent"
                              onKeyPress={allowOnlyNumber}
                              onChangeCustom={handleDecimalInputs}
                              noBottomMargin
                              disabled={isDiscountAmountGiven}
                            />
                          </div>
                        </div>

                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <span>Discount Amount</span>
                          {isDiscountPercentGiven ? (
                            <input
                              type="text"
                              className="form-control text-end"
                              style={{ maxWidth: '160px' }}
                              value={amountFormatter(
                                getOverallDiscountAmount()
                              )}
                              disabled
                              readOnly
                            />
                          ) : (
                            <div style={{ maxWidth: '160px', width: '100%' }}>
                              <CommonInputFields
                                control={control}
                                errors={errors}
                                type="number"
                                name="discountAmount"
                                onKeyPress={allowOnlyNumber}
                                onChangeCustom={handleDecimalInputs}
                                noBottomMargin
                              />
                            </div>
                          )}
                        </div>

                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <span>Other Cost</span>
                          <div style={{ maxWidth: '160px', width: '100%' }}>
                            <CommonInputFields
                              control={control}
                              errors={errors}
                              type="number"
                              name="otherCost"
                              onKeyPress={allowOnlyNumber}
                              onChangeCustom={handleDecimalInputs}
                              noBottomMargin
                            />
                          </div>
                        </div>

                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <strong>Grand Total Value</strong>
                          <input
                            type="text"
                            className="form-control text-end fw-bold"
                            style={{ maxWidth: '160px' }}
                            value={amountFormatter(getGrandTotal())}
                            disabled
                            readOnly
                          />
                        </div>
                      </div>
                    </div>
                  </Tab>

                  <Tab eventKey="terms" title="Terms & Condition">
                    <div className="row g-3 mb-4">
                      {termsFields.map(renderField)}
                    </div>
                  </Tab>
                </Tabs>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  {/* <Button
                    type="button"
                    variant="secondary"
                    className="d-inline-flex align-items-center gap-2">
                    <MdOutlineEmail size={18} /> Send by Email
                  </Button> */}
                  {canConfirmOrder && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={handleConfirmOrder}
                      disabled={confirmInProgress || saveInProgress}>
                      Confirm Order
                    </Button>
                  )}
                  <Button type="button" variant="danger" onClick={fnClear}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="success"
                    disabled={saveInProgress}>
                    Save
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

export default PurchaseOrderCreateOrModify;
