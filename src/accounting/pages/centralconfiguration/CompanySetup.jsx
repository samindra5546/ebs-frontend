import { Fragment, useState } from 'react';
import { Button } from 'react-bootstrap';
import { MdModeEditOutline } from 'react-icons/md';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { defaultConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateOrUpdateCompany } from '../../components/centralconfiguration';
import AccPageTitle from '../../components/common/AccPageTitle';
import Loading from '../../components/common/Loading';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

const { CONFIG_TITLE_TXT, COMPANY_TXT } = BREADCRUMB_TEXT.config;

export const CompanySetup = () => {
  const { hasViewPermission } = useAccessPermission();

  const { data, isLoading, refetch } = useGET(
    API.getallCompany,
    {},
    hasViewPermission
  );

  const { data: currencyRes, isLoading: currencyLoading } = useGET(
    API.GetDropdownForGlobalCurrencies,
    {},
    hasViewPermission
  );

  const { data: countryRes, isLoading: countryLoading } = useGET(
    API.Country_DD,
    {},
    hasViewPermission
  );

  const { refetch: checkTransactionExist } = useGET(
    API.IsModuleWiseTransactionDetailsExist,
    {},
    false
  );

  const company = data?.data?.[0] || null;
  const title = company ? CRUD_ACTION_TYPE.UPDATE : '';

  const [viewMode, setViewMode] = useState(true);
  const effectiveViewMode = company ? viewMode : false;

  const [currencyLocked, setCurrencyLocked] = useState(false);

  const [formKey, setFormKey] = useState(0);

  const handleDone = () => {
    setViewMode(true);
    setFormKey((k) => k + 1);
  };

  const handleEditClick = () => {
    defaultConfirmation(
      'Do you want to update the company information?',
      'Yes',
      'Cancel'
    ).then(async (result) => {
      if (!result.isConfirmed) return;

      const { data: txnExistRes } = await checkTransactionExist();
      setCurrencyLocked(!!txnExistRes?.data);

      setViewMode(false);
    });
  };

  return (
    <Fragment>
      <AccPageTitle activeMenu={COMPANY_TXT} motherMenu={CONFIG_TITLE_TXT} />

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header border-bottom d-flex justify-content-between align-items-center">
              <h4 className="card-title mb-0">
                {company ? 'Company Information' : 'Company Setup'}
              </h4>

              {hasViewPermission && company && effectiveViewMode && (
                <Button
                  variant="primary"
                  size="sm"
                  className="d-inline-flex align-items-center gap-1"
                  onClick={handleEditClick}>
                  <MdModeEditOutline size={18} /> Edit
                </Button>
              )}
            </div>

            {!hasViewPermission ? (
              <div className="card-body">
                <UnauthorizedError />
              </div>
            ) : isLoading ? (
              <div className="card-body">
                <Loading />
              </div>
            ) : (
              <CreateOrUpdateCompany
                
              key={`${company?.id || 'new'}-${formKey}`}
                editItem={company || {}}
                title={title}
                refetch={refetch}
                viewMode={effectiveViewMode}
                onDone={handleDone}
                currencyRes={currencyRes}
                currencyLoading={currencyLoading}
                countryRes={countryRes}
                countryLoading={countryLoading}
                currencyLocked={false}
              />
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default CompanySetup;

