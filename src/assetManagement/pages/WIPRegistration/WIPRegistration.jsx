// --- third-party packages ---
import React, { useEffect, useMemo, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { BsEye } from 'react-icons/bs';
import { MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import useIsSearching from '@assetManagement/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';

// --- local ---
import { toIsoOrNull } from '../AssetDisposal/AssetDisposal.config';
import { getColumns, getSearchFields } from './WIPRegistration.config';

const WIPRegistration = () => {
  const { hasViewPermission, hasAddPermission, hasUpdatePermission } =
    useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.wipRegistration;

  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [activeTab, setActiveTab] = useState('progress');
  const isCompletedTab = activeTab === 'completed';

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const { data: assetGroupRes } = useGET(
    API.ASSET_GROUP_DROPDOWN,
    null,
    hasViewPermission && searchLayout
  );

  const handleSearchFieldsValue = (payload) => {
    setSearchValues({
      ...payload,
      ...(payload?.StartDateFrom
        ? { StartDateFrom: toIsoOrNull(payload.StartDateFrom) }
        : {}),
      ...(payload?.StartDateTo
        ? { StartDateTo: toIsoOrNull(payload.StartDateTo) }
        : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.WIP_REGISTRATION_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    { ...searchValues, IsCompleted: isCompletedTab },
    hasViewPermission
  );

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const tabs = [
    {
      key: 'progress',
      label: 'Renovation / Work in Progress'
    },
    {
      key: 'completed',
      label: 'Asset Capitalization'
    }
  ];

  const columns = useMemo(() => getColumns({ page, size }), [page, size]);

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleDetails = (row) => {
    navigate('details', { state: { data: row, mode: 'view' } });
  };

  const handleUpdate = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const actionIcons = [
    {
      icon: <BsEye color="white" size={16} />,
      handler: handleDetails,
      bgColor: 'btn-success',
      tooltip: 'Details',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    },
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleUpdate,
      bgColor: 'btn-warning',
      tooltip: 'Update',
      tooltipPlacement: 'bottom',
      componentCode: AccountingComponentCode.Update,
      isShow: (row) => hasUpdatePermission && !row?.original?.isCompleted
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={ACTIVE_MENU} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={getSearchFields({
                  assetGroupOptions: assetGroupRes?.data ?? []
                })}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <Tabs
                  activeKey={activeTab}
                  id="asset-renovation-tabs"
                  className="mb-3"
                  mountOnEnter
                  unmountOnExit
                  onSelect={(k) => k && handleTabChange(k)}>
                  {tabs.map((tab) => (
                    <Tab key={tab.key} eventKey={tab.key} title={tab.label}>
                      <DataTable
                        isLoading={isLoading}
                        columns={columns}
                        data={data?.data?.data ?? []}
                        actionIcons={actionIcons}
                        page={page}
                        setPage={setPage}
                        size={size}
                        setSize={setSize}
                        totalPages={data?.data?.totalPages}
                        totalRecords={data?.data?.totalRecords}
                        showColFilter={false}
                        isHeaderSticky
                      />
                    </Tab>
                  ))}
                </Tabs>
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

export default WIPRegistration;
