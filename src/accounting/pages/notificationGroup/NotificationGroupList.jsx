// --- third-party packages ---
import React, { useState } from 'react';
import { Badge } from 'react-bootstrap';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useDelete from '@accounting/hooks/use-delete';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import {
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE
} from '@accounting/utilities/pathName';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const { VOUCHER_TITLE_TXT, NOTIFICATION_GROUP, NOTIFICATION_GROUP_LIST } =
  BREADCRUMB_TEXT.voucher;

const NotificationGroupList = () => {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();
  const navigate = useNavigate();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    `${API.NotificationGroupGetAll}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission,
    true
  );

  const { mutate: deleteGroup } = useDelete(
    API.NotificationGroupDelete,
    (message) => {
      notifySuccess(message);
      refetch();
    },
    (error) =>
      notifyError(
        error?.response?.data?.message || 'Could not delete the group.'
      )
  );

  const handleAdd = () =>
    navigate(CHEQUE_MODIFY_CREATE, { state: { data: {}, mode: 'create' } });

  const handleEdit = (item) =>
    navigate(CHEQUE_MODIFY_UPDATE, { state: { data: item, mode: 'update' } });

  const handleDelete = (item) => {
    if (!item?.id) return;
    deleteConfirmation({
      text: `Group "${item?.name}" will be deleted permanently.`
    }).then((result) => {
      if (result.isConfirmed) deleteGroup(item.id);
    });
  };

  const headings = [
    { label: 'Group Name', key: 'name' },
    {
      label: 'Description',
      key: 'description',
      style: { whiteSpace: 'normal', minWidth: '14rem' },
      render: (value) => value || '-'
    },
    { label: 'Members', key: 'memberCount', className: 'text-center' },
    {
      label: 'Used By Reminders',
      key: 'usedByScheduleCount',
      className: 'text-center'
    },
    {
      label: 'Status',
      key: 'isActive',
      render: (value) => (
        <Badge bg={value ? 'success' : 'secondary'}>
          {value ? 'Active' : 'Inactive'}
        </Badge>
      )
    }
  ];

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  const searchFields = [
    {
      label: 'Group Name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter group name'
    },
    {
      label: 'Status',
      name: 'isActive',
      type: 'status',
      isClearable: true
    }
  ];

  return (
    <>
      <AccPageTitle
        motherMenu={VOUCHER_TITLE_TXT}
        activeMenu={NOTIFICATION_GROUP}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={NOTIFICATION_GROUP_LIST}
              handleAdd={handleAdd}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
            />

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
                  isActionSticky
                  hasScrollAnimation={false}
                />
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

export default NotificationGroupList;
