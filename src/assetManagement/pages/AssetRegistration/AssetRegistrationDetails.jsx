import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BsArrowLeft } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import ASSET_TYPE_OPTIONS from '../../Utils/asset_type';
import ASSET_STATUS_OPTIONS from '../../Utils/asset_status';
import formatDate from '../../../accounting/utils/formatDate';

import { API } from '../../api/endPoint';
import useGET from '../../hooks/use-get.hook';

// A single label/value line inside a details card.
const PropRow = ({ label, value }) => (
  <div className="row py-2 border-bottom align-items-center">
    <div className="col-5 fs-5 text-muted">{label}</div>
    <div className="col-7 fs-5 fw-semibold text-break">
      {value === 0 || value ? value : '-'}
    </div>
  </div>
);

const optionLabel = (options, value) =>
  options.find((option) => option.value === value)?.label ?? value;

const AssetRegistrationDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const id = location.state?.data?.id;

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetRegistration;

  const { data: assetRes } = useGET(
    `${API.ASSET_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id)
  );
  const INFO = assetRes?.data ?? {};

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[VIEW]}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Asset Registration Details</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              <div className="row">
                {/* Basic Info */}
                <div className="col-lg-6 mb-3">
                  <div className="border rounded p-3 h-100">
                    <h5 className="mb-4">Basic Info</h5>
                    <PropRow label="Asset Name" value={INFO.assetName} />
                    <PropRow label="Asset Code" value={INFO.assetCode} />
                    <PropRow
                      label="Number of Asset"
                      value={INFO.numberOfAsset}
                    />
                    <PropRow
                      label="Asset Serial No / Model No"
                      value={INFO.serialOrModelNo}
                    />
                    <PropRow label="Model" value={INFO.model} />
                    <PropRow
                      label="Specification"
                      value={INFO.specification}
                    />
                    <PropRow
                      label="Asset Type"
                      value={optionLabel(ASSET_TYPE_OPTIONS, INFO.assetType)}
                    />
                    <PropRow label="Brand" value={INFO.brand} />
                    <PropRow
                      label="Asset Group"
                      value={INFO.assetGroupName}
                    />
                    <PropRow label="Remarks" value={INFO.remarks} />
                    <PropRow
                      label="Current Status"
                      value={optionLabel(
                        ASSET_STATUS_OPTIONS,
                        INFO.currentStatus
                      )}
                    />
                    <PropRow
                      label="GL Name & Code"
                      value={INFO.glNameAndCode}
                    />
                  </div>
                </div>

                {/* Financial Info + Purchase Info */}
                <div className="col-lg-6 mb-3">
                  <div className="border rounded p-3 mb-3">
                    <h5 className="mb-4">Financial Info</h5>
                    <PropRow
                      label="Cost Price per Unit"
                      value={INFO.costPricePerUnit}
                    />
                    <PropRow
                      label="Cost of Purchase"
                      value={INFO.costOfPurchase}
                    />
                    <PropRow label="TDS" value={INFO.tds} />
                    <PropRow label="VDS" value={INFO.vds} />
                    <PropRow
                      label="Salvage Value / Per Asset"
                      value={INFO.salvageValue}
                    />
                    <PropRow
                      label="Date of Acquisition"
                      value={formatDate(INFO.dateOfAcquisition)}
                    />
                  </div>

                  <div className="border rounded p-3">
                    <h5 className="mb-4">Purchase Info</h5>
                    <PropRow label="Supplier" value={INFO.supplierName} />
                    <PropRow
                      label="Purchase Order No / Invoice No"
                      value={INFO.purchaseOrderOrInvoiceNo}
                    />
                    <PropRow
                      label="Purchase Date"
                      value={formatDate(INFO.purchaseDate)}
                    />
                    <PropRow
                      label="Warranty Expiry Date"
                      value={formatDate(INFO.warrantyExpiryDate)}
                    />
                    <PropRow
                      label="Payment Amount"
                      value={INFO.paymentAmount}
                    />
                    <PropRow label="Payment Mode" value={INFO.paymentMode} />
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
                        <PropRow
                          label="Depreciation Method"
                          value={INFO.depreciationMethodName}
                        />
                      </div>
                      <div className="col-lg-6">
                        <PropRow
                          label="Depreciation Start Date"
                          value={formatDate(INFO.depreciationStartDate)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cost & Posting Summary */}
              <div className="row">
                <div className="col-lg-12 mb-3">
                  <div className="border rounded p-3">
                    <h5 className="mb-4">Cost & Posting Summary</h5>
                    <div className="row">
                      <div className="col-lg-6">
                        <PropRow
                          label="Total Installation Cost"
                          value={INFO.totalInstallationCost}
                        />
                        <PropRow
                          label="Total Carrying Cost"
                          value={INFO.totalCarryingCost}
                        />
                        <PropRow
                          label="Total Other Cost"
                          value={INFO.totalOtherCost}
                        />
                        <PropRow
                          label="Total Cost"
                          value={INFO.totalCost}
                        />
                      </div>
                      <div className="col-lg-6">
                        <PropRow
                          label="Voucher Document Number"
                          value={INFO.voucherDocumentNumber}
                        />
                        {INFO.otherCostVoucherDocumentNumber && (
                          <PropRow
                            label="Other Cost Voucher Document Number"
                            value={INFO.otherCostVoucherDocumentNumber}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Units */}
              {Boolean(INFO.units?.length) && (
                <div className="row">
                  <div className="col-lg-12">
                    <div className="border rounded p-3">
                      <h5 className="mb-4">Units</h5>
                      <div className="table-responsive">
                        <table className="table table-bordered mb-0">
                          <thead>
                            <tr>
                              <th>Unit Code</th>
                              <th>Serial / Model No</th>
                              <th>Location</th>
                              <th>Unit Cost</th>
                              <th>Installation Cost</th>
                              <th>Carrying Cost</th>
                              <th>Other Cost</th>
                              <th>Salvage Value</th>
                              <th>Accumulated Depreciation</th>
                              <th>Status</th>
                              <th>Remarks</th>
                            </tr>
                          </thead>
                          <tbody>
                            {INFO.units.map((unit) => (
                              <tr key={unit.id}>
                                <td>{unit.unitCode || '-'}</td>
                                <td>{unit.serialOrModelNo || '-'}</td>
                                <td>{unit.location || '-'}</td>
                                <td>{unit.unitCost ?? '-'}</td>
                                <td>{unit.installationCost ?? '-'}</td>
                                <td>{unit.carryingCost ?? '-'}</td>
                                <td>{unit.otherCost ?? '-'}</td>
                                <td>{unit.salvageValue ?? '-'}</td>
                                <td>{unit.accumulatedDepreciation ?? '-'}</td>
                                <td>
                                  {optionLabel(
                                    ASSET_STATUS_OPTIONS,
                                    unit.currentStatus
                                  )}
                                </td>
                                <td>{unit.remarks || '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetRegistrationDetails;
