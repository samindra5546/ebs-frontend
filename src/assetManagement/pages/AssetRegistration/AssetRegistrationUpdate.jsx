import React from 'react';
import { Button } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLocation, useNavigate } from 'react-router-dom';
import { BsArrowLeft } from 'react-icons/bs';

import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import ASSET_STATUS_OPTIONS from '@assetManagement/Utils/asset_status';
import assetRegistrationUpdateSchema from './assetRegistrationUpdateSchema';

import { notifySuccess } from '@accounting/utils/customToast';

//CRUD HOOKS
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePut from '@assetManagement/hooks/use-put.hook';

const AssetRegistrationUpdate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const id = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetRegistration;

  const { data: assetRes } = useGET(
    `${API.ASSET_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = assetRes?.data ?? {};

  // The API can return a date-time string with no timezone offset (e.g.
  // "2026-07-10T00:00:00"), which is ambiguous to parse (`new Date(...)`'s
  // interpretation of an unzoned date-time is environment-dependent enough
  // to drift a day). Read the calendar date directly out of the string
  // instead of trusting Date-parsing on it.
  const parseDateOnly = (value) => {
    if (!value) return '';
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    return new Date(Number(year), Number(month) - 1, Number(day));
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
      currentStatus: INFO.currentStatus ?? '',
      salvageValue: INFO.salvageValue ?? '',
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

  const toValueOrNull = (value) =>
    value === '' || value === undefined ? null : value;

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

  const onSubmit = (data) => {
    const payload = {
      id,
      assetName: data.assetName?.trim(),
      serialOrModelNo: toValueOrNull(data.serialOrModelNo),
      brand: toValueOrNull(data.brand),
      model: toValueOrNull(data.model),
      specification: toValueOrNull(data.specification),
      remarks: toValueOrNull(data.remarks),
      currentStatus: toValueOrNull(data.currentStatus),
      salvageValue:
        data.salvageValue === '' ? null : Number(data.salvageValue),
      purchaseOrderOrInvoiceNo: toValueOrNull(data.purchaseOrderOrInvoiceNo),
      purchaseDate: toIsoOrNull(data.purchaseDate)
    };

    UpdateAsset(payload);
  };

  const fields = [
    {
      label: 'Asset Name',
      name: 'assetName',
      type: 'text',
      placeholder: 'Enter Asset Name',
      required: true
    },
    {
      label: 'Asset Serial No / Model No',
      name: 'serialOrModelNo',
      type: 'text',
      placeholder: 'Enter Serial No / Model No'
    },
    {
      label: 'Brand',
      name: 'brand',
      type: 'text',
      placeholder: 'Enter Brand'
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
      placeholder: 'Enter Specification'
    },
    {
      label: 'Remarks',
      name: 'remarks',
      type: 'textarea',
      placeholder: 'Enter Remarks'
    },
    {
      label: 'Current Status',
      name: 'currentStatus',
      type: 'dropdown',
      options: ASSET_STATUS_OPTIONS,
      dataLabel: 'label',
      dataValue: 'value',
      placeholder: 'Select'
    },
    {
      label: 'Salvage Value / Per Asset',
      name: 'salvageValue',
      type: 'number',
      placeholder: 'Enter Salvage Value / Per Asset'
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
    }
  ];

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
                <div className="row">
                  <div className="col-lg-6">{fields.slice(0, 5).map(renderField)}</div>
                  <div className="col-lg-6">{fields.slice(5).map(renderField)}</div>
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="submit"
                    variant="success"
                    disabled={inProgress}>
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
