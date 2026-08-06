import { Fragment, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdModeEditOutline } from 'react-icons/md';

import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API } from '@accounting/api/endpoints';
import { CreateOrUpdateGlSettings } from '@accounting/components/centralconfiguration';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import Loading from '@accounting/components/common/Loading';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { checkForConfirmation } from '@accounting/utils/other-text';

const { CONFIG_TITLE_TXT, GL_SETTINGS_TXT } = BREADCRUMB_TEXT.config;

export const GLSettings = () => {
  const { hasViewPermission } = useAccessPermission();

  const { data, isLoading, refetch } = useGET(
    API.GetGlSetting,
    {},
    hasViewPermission
  );

  const glSetting = data?.data || null;

  const [viewMode, setViewMode] = useState(true);
  const effectiveViewMode = glSetting ? viewMode : false;

  const [formKey, setFormKey] = useState(0);

  const handleDone = () => {
    setViewMode(true);
    setFormKey((k) => k + 1);
  };

  const handleEditClick = async () => {
    const confirmed = await checkForConfirmation({
      msg: 'Do you want to update the GL settings?',
      confirmButtonText: 'Yes'
    });
    if (confirmed) setViewMode(false);
  };

  const renderCardBody = () => {
    if (!hasViewPermission) {
      return (
        <div className="card-body">
          <UnauthorizedError />
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="card-body">
          <Loading />
        </div>
      );
    }

    return (
      <CreateOrUpdateGlSettings
        key={`${glSetting ? 'existing' : 'new'}-${formKey}`}
        editItem={glSetting || {}}
        isEdit={!!glSetting}
        refetch={refetch}
        viewMode={effectiveViewMode}
        onDone={handleDone}
      />
    );
  };

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={GL_SETTINGS_TXT}
        motherMenu={CONFIG_TITLE_TXT}
      />

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header border-bottom d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">
                {glSetting ? 'GL Settings' : 'GL Settings Setup'}
              </h4>

              {hasViewPermission && glSetting && effectiveViewMode && (
                <Button
                  variant="success"
                  size="sm"
                  className="d-inline-flex align-items-center gap-1"
                  onClick={handleEditClick}>
                  <MdModeEditOutline size={18} /> Edit
                </Button>
              )}
            </div>

            {renderCardBody()}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default GLSettings;
