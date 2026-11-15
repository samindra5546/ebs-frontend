// --- third-party packages ---
import React from 'react';
import { useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import ApproverConfigBuilder from '@requisition/components/approver-config/ApproverConfigBuilder';
import usePost from '@requisition/hooks/usePost';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';

// --- other modules ---
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { notifySuccess } from '@accounting/utils/customToast';

const ApproverConfigCreate = () => {
  const navigate = useNavigate();

  const { mutate: addConfig, isLoading: isSaving } = usePost({
    endpoint: API.ADD_REQUISITION_CONFIG,
    onSuccess: (message) => {
      notifySuccess(message);
      navigate(-1);
    }
  });
  const {
    REQUISITION_TITLE__TXT,
    REQUISITION_CONFIG,
    REQUISITION_CONFIG_CREATE
  } = BREADCRUMB_TEXT;

  return (
    <>
      <AccPageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_CONFIG}
        subMenus={[REQUISITION_CONFIG_CREATE]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title mb-0">{REQUISITION_CONFIG_CREATE}</h4>
            </div>
            <ApproverConfigBuilder
              onCancel={() => navigate(-1)}
              onSave={addConfig}
              isSaving={isSaving}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ApproverConfigCreate;
