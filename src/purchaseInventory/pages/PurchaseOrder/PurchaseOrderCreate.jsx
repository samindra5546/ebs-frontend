import React from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Tab, Tabs } from 'react-bootstrap';
import { useFieldArray, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { BsArrowLeft } from 'react-icons/bs';
import { MdAddCircle, MdOutlineEmail, MdRemoveCircle } from 'react-icons/md';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import CommonTable from '../../../accounting/components/common/CommonTable';
import useGET from '../../../accounting/hooks/use-get.hook';
import usePost from '../../../accounting/hooks/use-post.hook';
import amountFormatter from '../../../accounting/utils/other-text';
import { API as ACCOUNTING_API } from '../../../accounting/api/endpoints';
import {
  allowOnlyNumber,
  handleDecimalInputs
} from '../../../accounting/utils/commonFunc';
import {
  notifyError,
  notifySuccess
} from '../../../accounting/utils/customToast';

import { API as PURCHASE_INVENTORY_API } from '../../api/purchaseInventoryEndPoints';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import purchaseOrderCreateSchema from './purchaseOrderCreateSchema';

const EMPTY_ITEM = {
  productId: '',
  description: '',
  quantity: 1,
  uomId: '',
  unitPrice: '',
  discountPercent: ''
};

const PurchaseOrderCreate = () => {
  const navigate = useNavigate();

  const { MOTHER_MENU, ACTIVE_MENU, CREATE } = BREADCRUMB_TEXT.purchaseOrder;

  const { data: supplierRes } = useGET(ACCOUNTING_API.SUPPLIER_DD, null, true);
  const supplierOptions = supplierRes?.data ?? [];

  const { data: currencyRes } = useGET(
    ACCOUNTING_API.GetDropdownForGlobalCurrencies,
    null,
    true
  );
  const currencyOptions = (currencyRes?.data ?? []).map((c) => {
    const code = c?.code ?? c?.currencyCode ?? c?.isoCode ?? '';
    const name = c?.currencyName ?? c?.name ?? c?.title ?? '';
    return {
      ...c,
      displayLabel: name ? `${name} (${code})` : code
    };
  });

  const { data: uomRes } = useGET(
    PURCHASE_INVENTORY_API.DROPDOWN_UOM,
    null,
    true
  );
  const uomOptions = uomRes?.data ?? [];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(purchaseOrderCreateSchema),
    defaultValues: {
      placeOfDeliveryId: '',
      requisitionNo: '',
      rfqNo: '',
      supplierId: '',
      departmentId: '',
      dateOrdered: '',
      expectedArrivalDate: '',
      currencyId: '',
      remarks: '',
      costHead: '',
      budgetBalance: '',
      discountPercent: '',
      otherCost: '',
      items: [EMPTY_ITEM],
      terms: {
        isTemplate: false,
        templateName: '',
        deliveryDays: '',
        partialDelivery: '',
        deliveryMode: '',
        contactPersonPlant: '',
        transportCost: '',
        paymentMode: '',
        paymentTerm: '',
        workCompletionPeriod: '',
        scopeOfService: '',
        serviceLocation: '',
        vatStatus: '',
        vatPercent: '',
        vatAmount: '',
        aitStatus: '',
        aitPercent: '',
        aitAmount: '',
        guaranteeWarranty: '',
        liquidatedDamages: '',
        replacementPolicy: '',
        poCancellationRights: '',
        othersTerms: ''
      }
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  const watchItems = watch('items');
  const watchDiscountPercent = watch('discountPercent');
  const watchOtherCost = watch('otherCost');

  const getItemSubtotal = (index) => {
    const quantity = Number(watchItems?.[index]?.quantity ?? 0);
    const unitPrice = Number(watchItems?.[index]?.unitPrice ?? 0);
    const discountPercent = Number(watchItems?.[index]?.discountPercent ?? 0);

    const gross = quantity * unitPrice;
    const discountAmount = (gross * discountPercent) / 100;
    return { discountAmount, subtotal: gross - discountAmount };
  };

  // Total Value = sum of every line's subtotal (after its own row-level discount).
  const getTotalValue = () =>
    (watchItems ?? []).reduce(
      (sum, _row, index) => sum + getItemSubtotal(index).subtotal,
      0
    );

  // Overall discount applies on top of Total Value, Other Cost is added after.
  const getOverallDiscountAmount = () =>
    (getTotalValue() * Number(watchDiscountPercent ?? 0)) / 100;

  const getGrandTotal = () =>
    getTotalValue() - getOverallDiscountAmount() + Number(watchOtherCost ?? 0);

  const fnClear = () => reset();

  const onSaveSuccess = (message) => {
    notifySuccess(message || 'Purchase Order created successfully');
    navigate(-1);
  };

  const onSaveError = (error) => {
    notifyError(
      error?.response?.data?.message || 'Failed to create Purchase Order'
    );
  };

  const { mutate: addPurchaseOrder, isLoading: saveInProgress } = usePost(
    PURCHASE_INVENTORY_API.PURCHASE_ORDER_ADD,
    onSaveSuccess,
    onSaveError
  );

  const toIsoOrNull = (value) => {
    if (!value) return null;
    const date = new Date(value);
    return date.toString() !== 'Invalid Date' ? date.toISOString() : null;
  };

  const emptyToNull = (value) => (value === '' || value === undefined ? null : value);

  const onSubmit = (data) => {
    const payload = {
      placeOfDeliveryId: emptyToNull(data.placeOfDeliveryId),
      requisitionNo: emptyToNull(data.requisitionNo),
      rfqNo: emptyToNull(data.rfqNo),
      supplierId: emptyToNull(data.supplierId),
      departmentId: emptyToNull(data.departmentId),
      dateOrdered: toIsoOrNull(data.dateOrdered),
      expectedArrivalDate: toIsoOrNull(data.expectedArrivalDate),
      currencyId: emptyToNull(data.currencyId),
      remarks: emptyToNull(data.remarks),
      costHead: emptyToNull(data.costHead),
      budgetBalance: Number(data.budgetBalance) || 0,
      items: (data.items ?? []).map((item, index) => {
        const { discountAmount, subtotal } = getItemSubtotal(index);
        return {
          productId: emptyToNull(item.productId),
          productName: null,
          description: emptyToNull(item.description),
          quantity: Number(item.quantity) || 0,
          uomId: emptyToNull(item.uomId),
          uomName:
            uomOptions.find((u) => u?.id === item.uomId)?.name ?? null,
          unitPrice: Number(item.unitPrice) || 0,
          discountPercent: Number(item.discountPercent) || 0,
          discountAmount,
          subtotal
        };
      }),
      terms: {
        ...Object.fromEntries(
          Object.entries(data.terms ?? {}).map(([key, value]) => [
            key,
            emptyToNull(value)
          ])
        ),
        partialDelivery: Number(data.terms?.partialDelivery) || 0,
        transportCost: Number(data.terms?.transportCost) || 0,
        vatStatus: Number(data.terms?.vatStatus) || 0,
        vatPercent: Number(data.terms?.vatPercent) || 0,
        vatAmount: Number(data.terms?.vatAmount) || 0,
        aitStatus: Number(data.terms?.aitStatus) || 0,
        aitPercent: Number(data.terms?.aitPercent) || 0,
        aitAmount: Number(data.terms?.aitAmount) || 0
      }
    };

    addPurchaseOrder(payload);
  };

  const headerFields = [
    {
      label: 'Vendor Name',
      name: 'supplierId',
      type: 'searchableDropdown',
      options: supplierOptions,
      placeholder: 'Select Vendor',
      required: true
    },
    {
      label: 'Requisition No',
      name: 'requisitionNo',
      type: 'text',
      placeholder: 'Enter Requisition No'
    },
    {
      label: 'Place of Delivery',
      name: 'placeOfDeliveryId',
      type: 'searchableDropdown',
      asyncOptionsUrl: PURCHASE_INVENTORY_API.DROPDOWN_WAREHOUSE,
      placeholder: 'Select Place of Delivery',
      required: true
    },
    {
      label: 'RFQ',
      name: 'rfqNo',
      type: 'text',
      placeholder: 'Enter RFQ No'
    },
    {
      label: 'Department',
      name: 'departmentId',
      type: 'dropdown',
      options: [],
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Department'
    },
    {
      label: 'Date Ordered',
      name: 'dateOrdered',
      type: 'datePicker',
      required: true
    },
    {
      label: 'Expected Arrival Date',
      name: 'expectedArrivalDate',
      type: 'datePicker'
    },
    {
      label: 'Cost Head',
      name: 'costHead',
      type: 'text',
      placeholder: 'Enter Cost Head'
    },
    {
      label: 'Currency',
      name: 'currencyId',
      type: 'searchableDropdown',
      options: currencyOptions,
      labelKey: 'displayLabel',
      valueKey: 'id',
      placeholder: 'Select Currency',
      required: true
    },
    {
      label: 'Budget Balance',
      name: 'budgetBalance',
      type: 'number',
      placeholder: 'Enter Budget Balance',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'textarea',
      placeholder: 'Enter Remarks',
      maxLength: 255,
      fullWidth: true
    }
  ];

  const termsFields = [
    { label: 'Template Name', name: 'terms.templateName', type: 'text' },
    { label: 'Delivery Days', name: 'terms.deliveryDays', type: 'text' },
    {
      label: 'Partial Delivery',
      name: 'terms.partialDelivery',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    { label: 'Delivery Mode', name: 'terms.deliveryMode', type: 'text' },
    {
      label: 'Contact Person (Plant)',
      name: 'terms.contactPersonPlant',
      type: 'text'
    },
    {
      label: 'Transport Cost',
      name: 'terms.transportCost',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    { label: 'Payment Mode', name: 'terms.paymentMode', type: 'text' },
    { label: 'Payment Term', name: 'terms.paymentTerm', type: 'text' },
    {
      label: 'Work Completion Period',
      name: 'terms.workCompletionPeriod',
      type: 'text'
    },
    {
      label: 'Service Location',
      name: 'terms.serviceLocation',
      type: 'text'
    },
    {
      label: 'VAT Status',
      name: 'terms.vatStatus',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'VAT %',
      name: 'terms.vatPercent',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'VAT Amount',
      name: 'terms.vatAmount',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'AIT Status',
      name: 'terms.aitStatus',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'AIT %',
      name: 'terms.aitPercent',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'AIT Amount',
      name: 'terms.aitAmount',
      type: 'number',
      onKeyPress: allowOnlyNumber,
      onChangeCustom: handleDecimalInputs
    },
    {
      label: 'Guarantee / Warranty',
      name: 'terms.guaranteeWarranty',
      type: 'text'
    },
    {
      label: 'Liquidated Damages',
      name: 'terms.liquidatedDamages',
      type: 'text'
    },
    {
      label: 'Replacement Policy',
      name: 'terms.replacementPolicy',
      type: 'text'
    },
    {
      label: 'PO Cancellation Rights',
      name: 'terms.poCancellationRights',
      type: 'text'
    },
    {
      label: 'Scope of Service',
      name: 'terms.scopeOfService',
      type: 'textarea',
      fullWidth: true
    },
    {
      label: 'Other Terms',
      name: 'terms.othersTerms',
      type: 'textarea',
      fullWidth: true
    }
  ];

  const renderField = (field) => {
    const { fullWidth, ...fieldProps } = field;
    return (
      <div
        className={fullWidth ? 'col-lg-12' : 'col-lg-6'}
        key={field.name}>
        <CommonInputFields
          control={control}
          errors={errors}
          floatingLabel
          {...fieldProps}
        />
      </div>
    );
  };

  const getRowIndex = (row) => fields.findIndex((f) => f.id === row.id);

  const itemHeadings = [
    {
      label: 'Product',
      key: 'productId',
      style: { minWidth: '180px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name={`items.${getRowIndex(row)}.productId`}
          options={[]}
          placeholder="Select Product"
        />
      )
    },
    {
      label: 'Description',
      key: 'description',
      style: { minWidth: '160px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          errors={errors}
          type="text"
          name={`items.${getRowIndex(row)}.description`}
        />
      )
    },
    {
      label: 'Quantity',
      key: 'quantity',
      style: { minWidth: '100px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          errors={errors}
          type="quantityStepper"
          name={`items.${getRowIndex(row)}.quantity`}
          min={1}
        />
      )
    },
    {
      label: 'UOM',
      key: 'uomId',
      style: { minWidth: '140px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          errors={errors}
          type="searchableDropdown"
          name={`items.${getRowIndex(row)}.uomId`}
          options={uomOptions}
          labelKey="name"
          valueKey="id"
          placeholder="Select"
        />
      )
    },
    {
      label: 'Unit Price',
      key: 'unitPrice',
      style: { minWidth: '110px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          errors={errors}
          type="number"
          name={`items.${getRowIndex(row)}.unitPrice`}
          placeholder="0.00"
          onKeyPress={allowOnlyNumber}
          onChangeCustom={handleDecimalInputs}
        />
      )
    },
    {
      label: 'Discount %',
      key: 'discountPercent',
      style: { minWidth: '100px' },
      render: (_value, row) => (
        <CommonInputFields
          control={control}
          errors={errors}
          type="number"
          name={`items.${getRowIndex(row)}.discountPercent`}
          placeholder="0.00"
          onKeyPress={allowOnlyNumber}
          onChangeCustom={handleDecimalInputs}
        />
      )
    },
    {
      label: 'Discount Amt',
      key: 'discountAmount',
      className: 'text-end',
      render: (_value, row) =>
        amountFormatter(getItemSubtotal(getRowIndex(row)).discountAmount)
    },
    {
      label: 'Subtotal',
      key: 'subtotal',
      className: 'text-end',
      render: (_value, row) =>
        amountFormatter(getItemSubtotal(getRowIndex(row)).subtotal)
    }
  ];

  const iconCenterStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%'
  };

  const itemActionIcons = [
    {
      icon: (
        <span style={iconCenterStyle}>
          <MdAddCircle size={16} color="white" />
        </span>
      ),
      handler: () => append(EMPTY_ITEM),
      bgColor: 'btn-success',
      tooltip: 'Add'
    },
    {
      icon: (
        <span style={iconCenterStyle}>
          <MdRemoveCircle size={16} color="white" />
        </span>
      ),
      handler: (row) => remove(getRowIndex(row)),
      bgColor: 'btn-danger',
      tooltip: 'Remove',
      disableHandler: () => fields.length < 2
    }
  ];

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
              <h4 className="card-title">Purchase Order / New</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="row">{headerFields.map(renderField)}</div>

                <Tabs defaultActiveKey="products" className="mb-3 mt-3">
                  <Tab eventKey="products" title="Products">
                    <CommonTable
                      headings={itemHeadings}
                      data={fields}
                      isLoading={false}
                      actionIcons={itemActionIcons}
                      page={0}
                      size={0}
                      disablePagination
                      hasScrollAnimation={false}
                    />

                    <div className="d-flex justify-content-end">
                      <div style={{ minWidth: '320px' }}>
                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <span>
                            Total Value <span className="text-danger">*</span>
                          </span>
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
                            />
                          </div>
                        </div>

                        <div className="d-flex justify-content-between align-items-center py-1 gap-3">
                          <span>Discount Amount</span>
                          <input
                            type="text"
                            className="form-control text-end"
                            style={{ maxWidth: '160px' }}
                            value={amountFormatter(getOverallDiscountAmount())}
                            disabled
                            readOnly
                          />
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
                          <strong>
                            Grand Total Value{' '}
                            <span className="text-danger">*</span>
                          </strong>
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
                    <div className="row mt-3">
                      {termsFields.map(renderField)}
                    </div>
                  </Tab>
                </Tabs>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant="secondary"
                    className="d-inline-flex align-items-center gap-2">
                    <MdOutlineEmail size={18} /> Send by Email
                  </Button>
                  <Button type="button" variant="secondary">
                    Confirm Order
                  </Button>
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

export default PurchaseOrderCreate;
