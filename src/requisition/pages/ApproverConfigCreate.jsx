// --- third-party packages ---
import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import ApproverConfigBuilder from '@requisition/components/approver-config/ApproverConfigBuilder';
import usePost from '@requisition/hooks/usePost';
import usePut from '@requisition/hooks/usePut';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import { REQUISITION_CONFIG } from '@requisition/utils/routePathName';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import errorMessageHandler from '@accounting/hooks/errorMessageHandler';
import { notifySuccess } from '@accounting/utils/customToast';

// Serves both /notify-approver-config/create and /update. The update route
// gets the saved list row through router state (no ids in the URL).
const ApproverConfigCreate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const savedRow = location.state?.data ?? null;
  const isUpdate = location.pathname.endsWith('/update');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const { mutateAsync: addConfig } = usePost({
    endpoint: API.ADD_REQUISITION_CONFIG,
    onSuccess: () => null,
    onError: () => null
  });
  const { mutateAsync: updateConfig } = usePut({
    endpoint: API.UPDATE_REQUISITION_CONFIG,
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

  // Rows with an `id` are saved records -> one PUT each (the Update schema is a
  // single user). Rows without are new users -> one POST with all of them.
  const handleSave = async (rows) => {
    const existing = rows.filter((r) => r.id);
    const added = rows.filter((r) => !r.id);

    setIsSubmitting(true);
    try {
      const results = await Promise.allSettled([
        ...existing.map((r) => updateConfig(r)),
        ...(added.length > 0 ? [addConfig(added)] : [])
      ]);

      const failed = results.filter((r) => r.status === 'rejected');
      if (failed.length > 0) {
        // Same dialog the hooks use; show the first failure only.
        errorMessageHandler(failed[0].reason);
        if (failed.length === results.length) return;
      }

      notifySuccess(
        failed.length > 0
          ? 'Some changes were saved, others failed'
          : isUpdate
            ? 'Configuration updated successfully'
            : 'Configuration saved successfully'
      );
      if (failed.length === 0) navigate(-1);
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
