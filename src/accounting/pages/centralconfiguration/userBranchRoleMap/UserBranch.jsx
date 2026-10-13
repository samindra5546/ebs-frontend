// --- third-party packages ---
import React, { useMemo, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import useDelete from '@accounting/hooks/use-delete';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { useUserContext } from '@/context/UserProvider';
import { USER_BRANCH_MAPPING } from '@/security/helpers/pathName';

const renderIsDefaultCell = (v) =>
  v ? <span>🟢 YES</span> : <span>🔴 NO</span>;

const UserBranch = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission,
    hasDeletePermission
  } = useAccessPermission();

  const { USER_BRANCH_LIST, USER_BRANCH, CONFIG_TITLE_TXT } =
    BREADCRUMB_TEXT.config;

  const { state } = useLocation();
  const navigate = useNavigate();
  const { userData } = useUserContext();
  const { downloadExcel } = useExcelDownload();

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);

  const handleExport = () => {
    const fileName = 'User Branches';
    downloadExcel(API.USER_BRANCH_EXPORT, searchValues, fileName);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const handleAddBtn = () => {
    navigate(USER_BRANCH_MAPPING);
  };

  //Delete Map
  const userBranchDeleteEndpoint = API.DEL_USER_BRANCH_LIST;
  const { mutate: DeleteAccount } = useDelete(
    userBranchDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteAccount(id);
        }
      });
    }
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get user branch list
  const { data, isLoading, refetch } = useGET(
    API.USER_BRANCH_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const userBranchRoleMap =
    data?.data?.data?.length > 0
      ? data?.data?.data?.map((user) => ({
          ...user,
          userName: user?.userName ?? '',
          userEmail: user?.userEmail ?? '',
          branchName: '',
          role: '',
          isDefault: '',
          isParent: true,
          userId: user?.userId,
          id: null,

          userBranches:
            user.userBranches?.length > 0
              ? user.userBranches?.map((map) => ({
                  ...map,
                  isParent: false,
                  userName: '',
                  userEmail: '',
                  userId: null,
                  id: map?.id,
                  branchName: map?.branchName ?? '',
                  role: map?.role ?? '',
                  isDefault: !!map?.isDefault
                }))
              : []
        }))
      : [];

  // Get all branch dropdown list
  const { data: branchDropdown } = useGET(
    `${API.DropdownForBranch}?includeInactive=true&includeConsolidate=true&includeHeadOffice=true`
  );
  const branches = branchDropdown?.data;

  // Get all user dropdown list
  const { data: userDropdown } = useGET(API.GetDropdownForUsers);

  const users = userDropdown?.data
    ?.map((user) => ({
      ...user,
      label: `${user?.name} <${user?.code}>`,
      value: user?.id
    }))
    ?.filter((item) => item?.value !== userData?.id);

  const handleEdit = (user) => {
    navigate(`${user?.userId}`, { state: { user } });
  };

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'User Name',
        accessorKey: 'userName',
        filterFn: 'customFilter',
        minSize: 300,
        meta: {
          fontWeight: 'bold'
        }
      },
      {
        header: 'User Email',
        accessorKey: 'userEmail',
        filterFn: 'customFilter',
        minSize: 300
        // meta: {
        //   fontWeight: 'bold'
        // }
      }
    ],
    [page, size]
  );

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      isShow: (item) => hasUpdatePermission && !!item?.original?.isParent
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: (item) =>
        hasDeletePermission && Boolean(!item?.original?.isParent)
    }
  ];

  const searchFields = [
    {
      label: 'Branch Name',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BranchId',
      options: branches,
      isSearchable: true
    },
    {
      label: 'User Name',
      placeholder: 'Enter User',
      dataLabel: 'label',
      dataValue: 'value',
      name: 'UserId',
      options: users,
      isSearchable: true
    }
  ];

  return (
    <>
      <AccPageTitle motherMenu={CONFIG_TITLE_TXT} activeMenu={USER_BRANCH} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              refetch={refetch}
              title={USER_BRANCH_LIST}
              handleAdd={handleAddBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={!!hasDownloadPermission}
              handleExport={handleExport}
            />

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
                <DataTable
                  columns={columns}
                  data={userBranchRoleMap}
                  page={page}
                  size={size}
                  setPage={setPage}
                  setSize={setSize}
                  childKey="userBranches"
                  isLoading={isLoading}
                  totalPages={data?.data?.totalPages}
                  totalRecords={data?.data?.totalRecords}
                  isHeaderSticky={true}
                  showTableTools={false}
                  isTree={true}
                  actionIcons={
                    (hasUpdatePermission || hasDeletePermission) && actionIcons
                  }
                  highlightKey="userId"
                  highlightValue={state?.tableHighLightId}
                  canRenderSubComponent
                  subTableConfig={{
                    columns: [
                      { header: 'Branch Name', accessorKey: 'branchName' },
                      {
                        header: 'Role',
                        accessorKey: 'role',
                        customCss: (row) => ({
                          // ----- function that can be used later -----
                          textAlign: 'center',
                          fontStyle:
                            row?.role !== 'Super Admin' ? 'italic' : 'normal',
                          fontWeight: row?.role === 'Super Admin' ? 'bold' : ''
                        })
                      },
                      {
                        header: 'Is Default',
                        accessorKey: 'isDefault',
                        customCss: {
                          // ----- generally used like -----
                          textAlign: 'center'
                        },
                        cell: renderIsDefaultCell
                      }
                    ],
                    getData: (row) => row.userBranches || [],
                    showActions: true
                  }}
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

export default UserBranch;
