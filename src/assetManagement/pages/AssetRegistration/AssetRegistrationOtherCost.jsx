// --- third-party packages ---
import React, { useEffect, useMemo } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button, Form } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { BsArrowLeft } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import usePost from '@assetManagement/hooks/use-post.hook';
import useFilteredGlOptions from '@assetManagement/hooks/useFilteredGlOptions';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';
import formatAmountInput from '@assetManagement/Utils/formatAmountInput';
import {
  GL_FILTERS,
  glPlaceholder
} from '@assetManagement/Utils/glAccountFilters';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonInputFields from '@accounting/components/common/CommonInputFields';
import CommonTable from '@accounting/components/common/CommonTable';
import { notifySuccess } from '@accounting/utils/customToast';
import useLoadingToast from '@accounting/utils/useLoadingToast';

// --- local ---
import assetRegistrationOtherCostSchema from './assetRegistrationOtherCostSchema';

const COST_GL_FILTERS = {
  installationGlId: GL_FILTERS.expense,
  carryingGlId: GL_FILTERS.expense,
  otherCostGlId: GL_FILTERS.expense
};

const AssetRegistrationOtherCost = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const assetId = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU } = BREADCRUMB_TEXT.assetRegistration;

  // Units + cost totals both come from this single GET - nothing here is
  // mock data.
  const { data: costRes, isLoading: costLoading } = useGET(
    `${API.ASSET_REGISTRATION_GET_ASSET_DETAIL_COST}/${assetId}`,
    null,
    Boolean(assetId)
  );
  const INFO = costRes?.data ?? {};
  const units = INFO.units ?? [];

  const { getOptions: getGlOptions, isLoading: isGlLoading } =
    useFilteredGlOptions(COST_GL_FILTERS);

  const {
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    getValues,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(assetRegistrationOtherCostSchema),
    defaultValues: {
      installationGlId: '',
      carryingGlId: '',
      otherCostGlId: '',
      totalInstallationCost: 0,
      totalCarryingCost: 0,
      totalOtherCost: 0
    }
  });
  useEffect(() => {
    if (!costRes?.data) return;

    reset({
      installationGlId: INFO.installationGlId ?? '',
      carryingGlId: INFO.carryingGlId ?? '',
      otherCostGlId: INFO.otherCostGlId ?? ''
    });

    units.forEach((unit) => {
      setValue(`location_${unit.unitId}`, unit.location ?? '');
      setValue(`installationCost_${unit.unitId}`, unit.installationCost ?? '');
      setValue(`carryingCost_${unit.unitId}`, unit.carryingCost ?? '');
      setValue(`otherCost_${unit.unitId}`, unit.otherCost ?? '');
      setValue(`remarks_${unit.unitId}`, unit.remarks ?? '');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [costRes]);

  const sumOf = (values) =>
    values.reduce((total, value) => total + (Number(value) || 0), 0);

  const installationValues = watch(
    units.map((unit) => `installationCost_${unit.unitId}`)
  );
  const carryingValues = watch(
    units.map((unit) => `carryingCost_${unit.unitId}`)
  );
  const otherValues = watch(units.map((unit) => `otherCost_${unit.unitId}`));

  const totalInstallationCost = useMemo(
    () => sumOf(installationValues),
    [installationValues]
  );
  const totalCarryingCost = useMemo(
    () => sumOf(carryingValues),
    [carryingValues]
  );
  const totalOtherCost = useMemo(() => sumOf(otherValues), [otherValues]);

  // Hidden, hydrating fields - `assetRegistrationOtherCostSchema`'s `.when()`
  // reads these to conditionally require the matching GL field.
  useEffect(() => {
    setValue('totalInstallationCost', totalInstallationCost);
  }, [totalInstallationCost, setValue]);
  useEffect(() => {
    setValue('totalCarryingCost', totalCarryingCost);
  }, [totalCarryingCost, setValue]);
  useEffect(() => {
    setValue('totalOtherCost', totalOtherCost);
  }, [totalOtherCost, setValue]);

  const totalCost = useMemo(
    () => totalInstallationCost + totalCarryingCost + totalOtherCost,
    [totalInstallationCost, totalCarryingCost, totalOtherCost]
  );

  const unitHeadings = [
    { label: 'Asset ID', key: 'unitCode' },
    {
      label: 'Location',
      key: 'location',
      render: (_value, unit) => (
        <div style={{ maxWidth: '10rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            name={`location_${unit.unitId}`}
          />
        </div>
      )
    },
    {
      label: 'Asset Unit Price',
      key: 'unitCost',
      render: (value) => (
        <div style={{ maxWidth: '14rem' }}>
          <Form.Control value={value ?? ''} disabled readOnly />
        </div>
      )
    },
    {
      label: 'Cost of Installation',
      key: 'installationCost',
      render: (_value, unit) => (
        <div style={{ maxWidth: '14rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            style={{ textAlign: 'right' }}
            name={`installationCost_${unit.unitId}`}
            disabled={Number(unit.installationCost) > 0}
            onChangeCustom={formatAmountInput}
          />
        </div>
      )
    },
    {
      label: 'Carrying Cost',
      key: 'carryingCost',
      render: (_value, unit) => (
        <div style={{ maxWidth: '14rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            style={{ textAlign: 'right' }}
            name={`carryingCost_${unit.unitId}`}
            disabled={Number(unit.carryingCost) > 0}
            onChangeCustom={formatAmountInput}
          />
        </div>
      )
    },
    {
      label: 'Other Cost',
      key: 'otherCost',
      render: (_value, unit) => (
        <div style={{ maxWidth: '14rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            style={{ textAlign: 'right' }}
            name={`otherCost_${unit.unitId}`}
            disabled={Number(unit.otherCost) > 0}
            onChangeCustom={formatAmountInput}
          />
        </div>
      )
    },
    {
      label: 'Remarks',
      key: 'remarks',
      render: (_value, unit) => (
        <div style={{ maxWidth: '16rem' }}>
          <CommonInputFields
            control={control}
            noBottomMargin
            type="text"
            name={`remarks_${unit.unitId}`}
          />
        </div>
      )
    }
  ];

  const onSaveSuccess = (message) => {
    notifySuccess(message || 'Asset cost updated successfully');
    navigate(-1);
  };

  const { mutate: SaveAssetDetailCost, isLoading: saveInProgress } = usePost(
    API.ASSET_REGISTRATION_SAVE_ASSET_DETAIL_COST,
    onSaveSuccess
  );

  useLoadingToast(saveInProgress, 'Saving...');

  const onSubmit = (data) => {
    const payload = {
      assetId,
      transDate: new Date().toISOString(),
      installationGlId: data.installationGlId || null,
      carryingGlId: data.carryingGlId || null,
      otherCostGlId: data.otherCostGlId || null,
      assetDetailCost: units.map((unit) => ({
        assetDetailsId: unit.unitId,
        location: getValues(`location_${unit.unitId}`) || '',
        installationCost: Number(
          getValues(`installationCost_${unit.unitId}`) || 0
        ),
        carryingCost: Number(getValues(`carryingCost_${unit.unitId}`) || 0),
        otherCost: Number(getValues(`otherCost_${unit.unitId}`) || 0),
        remarks: getValues(`remarks_${unit.unitId}`) || ''
      }))
    };
    // console.log("🚀 ~ onSubmit ~ payload:", payload)

    SaveAssetDetailCost(payload);
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={['Other Cost']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
                <h4 className="card-title mb-0">Update Other Cost</h4>
                <small className="text-muted">
                  Editing: {INFO.assetCode} — {INFO.assetName}
                </small>
              </div>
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
                  <div className="col-lg-3 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4">Total Installation Cost</h5>
                      <Form.Group className="mb-3">
                        <Form.Control
                          value={totalInstallationCost.toFixed(2)}
                          disabled
                          readOnly
                        />
                      </Form.Group>
                      <CommonInputFields
                        control={control}
                        errors={errors}
                        name="installationGlId"
                        type="searchableDropdown"
                        floatingLabel
                        label="GL Name & Code"
                        options={getGlOptions(
                          'installationGlId',
                          watch('installationGlId')
                        )}
                        labelKey="displayLabel"
                        valueKey="id"
                        placeholder={glPlaceholder(
                          isGlLoading,
                          getGlOptions(
                            'installationGlId',
                            watch('installationGlId')
                          )
                        )}
                        required={totalInstallationCost > 0}
                        readOnly={!(totalInstallationCost > 0)}
                      />
                    </div>
                  </div>

                  <div className="col-lg-3 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4">Total Carrying Cost</h5>
                      <Form.Group className="mb-3">
                        <Form.Control
                          value={totalCarryingCost.toFixed(2)}
                          disabled
                          readOnly
                        />
                      </Form.Group>
                      <CommonInputFields
                        control={control}
                        errors={errors}
                        name="carryingGlId"
                        type="searchableDropdown"
                        floatingLabel
                        label="GL Name & Code"
                        options={getGlOptions(
                          'carryingGlId',
                          watch('carryingGlId')
                        )}
                        labelKey="displayLabel"
                        valueKey="id"
                        placeholder={glPlaceholder(
                          isGlLoading,
                          getGlOptions('carryingGlId', watch('carryingGlId'))
                        )}
                        required={totalCarryingCost > 0}
                        readOnly={!(totalCarryingCost > 0)}
                      />
                    </div>
                  </div>

                  <div className="col-lg-3 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4">Total Other Cost</h5>
                      <Form.Group className="mb-3">
                        <Form.Control
                          value={totalOtherCost.toFixed(2)}
                          disabled
                          readOnly
                        />
                      </Form.Group>
                      <CommonInputFields
                        control={control}
                        errors={errors}
                        name="otherCostGlId"
                        type="searchableDropdown"
                        floatingLabel
                        label="GL Name & Code"
                        options={getGlOptions(
                          'otherCostGlId',
                          watch('otherCostGlId')
                        )}
                        labelKey="displayLabel"
                        valueKey="id"
                        placeholder={glPlaceholder(
                          isGlLoading,
                          getGlOptions('otherCostGlId', watch('otherCostGlId'))
                        )}
                        required={totalOtherCost > 0}
                        readOnly={!(totalOtherCost > 0)}
                      />
                    </div>
                  </div>

                  <div className="col-lg-3 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-4"> All Total Cost (auto)</h5>
                      <Form.Group className="mb-3">
                        <Form.Control
                          value={totalCost.toFixed(2)}
                          disabled
                          readOnly
                        />
                      </Form.Group>
                    </div>
                  </div>
                </div>

                <div className="border rounded p-3">
                  <h5 className="mb-4">
                    Update Individual Units — {INFO.assetName}
                  </h5>

                  <CommonTable
                    headings={unitHeadings}
                    data={units}
                    isLoading={costLoading}
                    page={1}
                    size={units.length || 1}
                    disablePagination
                  />
                </div>

                <div className="d-flex justify-content-center gap-3 mt-4">
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => navigate(-1)}
                    disabled={saveInProgress}>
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

export default AssetRegistrationOtherCost;
