// --- third-party packages ---
import React from 'react';
import { Spinner } from 'react-bootstrap';
import { BsArrowLeft } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { getEnumName, nameWithCode } from './AssetDisposal.config';
import useDisposalEnumOptions from './useDisposalEnumOptions';

const PropRow = ({ label, value }) => (
  <div className="row py-2 border-bottom align-items-center">
    <div className="col-5 fs-5 text-muted">{label}</div>
    <div className="col-7 fs-5 fw-semibold text-break">
      {value === 0 || value ? value : '-'}
    </div>
  </div>
);

const unitCodesOf = (info) => {
  const units =
    info?.assetRegistrationDetails ??
    info?.details ??
    info?.units ??
    info?.assetRegistrationDetailIds ??
    [];
  return units
    .map((unit) =>
      typeof unit === 'string'
        ? unit
        : (unit?.unitCode ?? unit?.assetCode ?? unit?.code ?? unit?.id)
    )
    .filter(Boolean);
};

const AssetDisposalDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetDisposal;

  const methodOptions = useDisposalEnumOptions(
    API.ASSET_DISPOSAL_METHOD_DROPDOWN,
    hasViewPermission
  );
  const paymentTypeOptions = useDisposalEnumOptions(
    API.ASSET_SALE_PAYMENT_TYPE_DROPDOWN,
    hasViewPermission
  );

  const { data, isLoading } = useGET(
    `${API.ASSET_DISPOSAL_GET}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = data?.data ?? rowInfo;
  const unitCodes = unitCodesOf(info);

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
              <h4 className="card-title">Asset Disposal Details</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">
              {!hasViewPermission ? (
                <UnauthorizedError />
              ) : !id ? (
                <div className="text-center text-muted py-5">
                  No disposal selected. Go back to the list and choose one.
                </div>
              ) : isLoading ? (
                <div className="d-flex justify-content-center py-5">
                  <Spinner animation="border" />
                </div>
              ) : (
                <div className="row">
                  <div className="col-lg-6 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-3">Asset</h5>
                      <PropRow
                        label="Asset"
                        value={nameWithCode(
                          info?.assetName ?? info?.assetRegistrationName,
                          info?.assetCode
                        )}
                      />
                      <PropRow
                        label="Asset Group"
                        value={info?.assetGroupName}
                      />
                      <PropRow
                        label="Asset Codes"
                        value={
                          unitCodes.length > 0 && (
                            <div className="d-flex flex-wrap gap-1">
                              {unitCodes.map((code) => (
                                <span
                                  key={code}
                                  className="border rounded px-2 py-1 small">
                                  {code}
                                </span>
                              ))}
                            </div>
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="col-lg-6 mb-3">
                    <div className="border rounded p-3 h-100">
                      <h5 className="mb-3">Disposal</h5>
                      <PropRow
                        label="Disposal Date"
                        value={formatDate(info?.disposalDate)}
                      />
                      <PropRow
                        label="Disposal Method"
                        value={
                          info?.disposalMethodName ||
                          getEnumName(methodOptions, info?.disposalMethod)
                        }
                      />
                      <PropRow
                        label="Payment Type"
                        value={
                          info?.paymentTypeName ||
                          getEnumName(paymentTypeOptions, info?.paymentType)
                        }
                      />
                      <PropRow
                        label="Sale / Recovery Value"
                        value={amountFormatter(Number(info?.saleValue) || 0)}
                      />
                      <PropRow
                        label="Customer"
                        value={nameWithCode(
                          info?.customerName,
                          info?.customerCode
                        )}
                      />
                      <PropRow
                        label="Voucher No"
                        value={info?.voucherNo ?? info?.transNo}
                      />
                      <PropRow
                        label="Disposal Reason"
                        value={info?.disposalReason}
                      />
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

export default AssetDisposalDetails;
