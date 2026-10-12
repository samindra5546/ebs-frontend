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

// --- local ---
import {
  ExistingBreakdownTable,
  WIPInfoPanel
} from './components/WIPReadOnlyInfo';

const WIPRegistrationDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.wipRegistration;

  const { data, isLoading } = useGET(
    `${API.WIP_REGISTRATION_GET}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = data?.data ?? rowInfo;
  const breakdowns = info?.breakdowns ?? [];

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
        <h5 className="mb-3">Cost Breakdown ({breakdowns.length})</h5>
        <ExistingBreakdownTable breakdowns={breakdowns} />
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
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WIPRegistrationDetails;
