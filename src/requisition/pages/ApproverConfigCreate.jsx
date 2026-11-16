// --- third-party packages ---
import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import ApproverConfigBuilder from '@requisition/components/approver-config/ApproverConfigBuilder';
import usePost from '@requisition/hooks/usePost';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import { REQUISITION_CONFIG } from '@requisition/utils/routePathName';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import { notifySuccess, notifyWarning } from '@accounting/utils/customToast';

// Serves both /notify-approver-config/create and /update. The update route
// gets the saved list row through router state (no ids in the URL).
const ApproverConfigCreate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const savedRow = location.state?.data ?? null;
  const isUpdate = location.pathname.endsWith('/update');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ONE endpoint for create and update: { addItems, deleteIds }.
  const { mutateAsync: saveMapping } = usePost({
    endpoint: API.REQUISITION_CONFIG_MAPPING,
    onSuccess: () => null,
    onError: () => null
  });

  const {
    REQUISITION_TITLE__TXT,
    REQUISITION_CONFIG: CONFIG_TEXT,
    REQUISITION_CONFIG_CREATE,
    REQUISITION_CONFIG_UPDATE
  } = BREADCRUMB_TEXT;
  const title = isUpdate
    ? REQUISITION_CONFIG_UPDATE
    : REQUISITION_CONFIG_CREATE;

  // A refresh drops router state; there is nothing to edit then.
  if (isUpdate && !savedRow) {
    return <Navigate to={`/${REQUISITION_CONFIG}`} replace />;
  }

  const handleSave = async (payload) => {
    if (!payload.addItems.length && !payload.deleteIds.length) {
      notifyWarning('No changes to save');
      return;
    }

    setIsSubmitting(true);
    try {
      await saveMapping(payload);
      notifySuccess(
        isUpdate
          ? 'Configuration updated successfully'
          : 'Configuration saved successfully'
      );
      navigate(-1);
    } catch (err) {
      // Same dialog the hooks use.
      errorMessageHandler(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={CONFIG_TEXT}
        subMenus={[title]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title mb-0">{title}</h4>
            </div>
            <ApproverConfigBuilder
              initialData={isUpdate ? savedRow : null}
              onCancel={() => navigate(-1)}
              onSave={handleSave}
              isSaving={isSubmitting}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ApproverConfigCreate;
