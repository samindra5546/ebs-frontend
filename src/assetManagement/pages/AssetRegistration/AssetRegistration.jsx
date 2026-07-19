import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdRemoveRedEye, MdModeEditOutline, MdAdd } from 'react-icons/md';
import { FaList } from 'react-icons/fa';
import { BsUpcScan } from 'react-icons/bs';

import AccPageTitle from '../../../accounting/components/common/AccPageTitle';
import CommonTable from '../../../accounting/components/common/CommonTable';
import CommonCardHeader from '../../../accounting/components/common/CommonCardHeader';
import CommonFilterFields from '../../../accounting/components/common/CommonFilterFields';
import LoadingButton from '../../../accounting/components/common/LoadingButton';
import useAccessPermission from '../../../accounting/hooks/useAccessPermission';

import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

//CRUD HOOKS
import { API } from '../../api/endPoint';
import { BREADCRUMB_TEXT } from '../../Utils/breadcrumbText';
import useGET from '../../hooks/use-get.hook';
import useIsSearching from '../../hooks/useIsSearching';
import { headings, getSearchFields } from './AssetRegistration.config';

const AssetRegistration = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.assetRegistration;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission
  );

  const assetGroupOptions = assetGroupRes?.data ?? [];

  const handleRegisterAsset = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleDetails = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  const handleUpdateAsset = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const handleUpdateIndividualAsset = (row) => {
    navigate('other-cost', { state: { data: row, mode: 'update' } });
  };

  // Barcode - icon only for now, no route wired yet.
  const handleShowBarcode = () => {};

  const actionIcons = [
    {
      icon: <MdRemoveRedEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-primary',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleUpdateAsset,
      bgColor: 'btn-warning',
      tooltip: 'Batch',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <FaList color="white" size={14} />,
      handler: handleUpdateIndividualAsset,
      bgColor: 'btn-info',
      tooltip: 'Individual',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <BsUpcScan color="white" size={14} />,
      handler: handleShowBarcode,
      bgColor: 'btn-secondary',
      tooltip: 'Barcode',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View
    }
  ];

  const searchFields = getSearchFields(assetGroupOptions);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.ASSET_REGISTRATION_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd
            />

            {!searchLayout && hasAddPermission && (
              <div className="d-flex justify-content-end mt-3 me-3">
                <LoadingButton text="Register" onClick={handleRegisterAsset}>
                  <MdAdd size={20} />
                </LoadingButton>
              </div>
            )}

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <div className="dep-rules-table">
                  <CommonTable
                    headings={headings}
                    data={data?.data}
                    isLoading={isLoading}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetch}
                  />
                </div>
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetRegistration;
