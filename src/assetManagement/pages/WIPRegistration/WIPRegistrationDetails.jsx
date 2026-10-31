// --- third-party packages ---
import React, { useState } from 'react';
import { Spinner } from 'react-bootstrap';
import { BsArrowLeft, BsBoxSeam } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- local ---
import {
  CostAdditionHistory,
  countBreakdowns,
  getCostAdditions,
  WIPInfoPanel
} from './components/WIPReadOnlyInfo';
import WIPToAssetModal from './components/WIPToAssetModal';

const WIPRegistrationDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.wipRegistration;

  const { data, isLoading, refetch } = useGET(
    `${API.WIP_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = data?.data ?? rowInfo;
  const costAdditions = getCostAdditions(info);

  const canRegisterAsset =
    hasAddPermission && !isLoading && info?.isCompleted === false;

  const handleRegistered = () => {
    setShowRegisterModal(false);
    refetch();
  };

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No WIP selected. Go back to the list and choose one.
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" />
        </div>
      );
    }

    return (
      <>
        <WIPInfoPanel info={info} />
        <h5 className="mb-3">
          {`Cost Additions (${costAdditions.length}) · Breakdown Lines (${countBreakdowns(costAdditions)})`}
        </h5>
        <CostAdditionHistory costAdditions={costAdditions} />
      </>
    );
  };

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
              <h4 className="card-title">Renovation Details</h4>
              <div className="d-flex gap-2">
                {canRegisterAsset && (
                  <button
                    type="button"
                    className="btn btn-success btn-sm d-inline-flex align-items-center gap-2"
                    onClick={() => setShowRegisterModal(true)}>
                    <BsBoxSeam size={16} /> Asset Registration
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                  onClick={() => navigate(-1)}>
                  <BsArrowLeft size={18} /> Back to List
                </button>
              </div>
            </div>

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>

      <WIPToAssetModal
        show={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onSuccess={handleRegistered}
        info={info}
      />
    </>
  );
};

export default WIPRegistrationDetails;
