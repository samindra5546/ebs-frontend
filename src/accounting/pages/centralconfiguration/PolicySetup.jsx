// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import { CreateOrUpdatePolicy } from '@accounting/components/centralconfiguration';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import useExcelDownload from '@accounting/hooks/use-download-excel';
import useGET from '@accounting/hooks/use-get.hook';
import usePut from '@accounting/hooks/use-put.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';

const searchFields = [
  {
    label: 'Policy Rules Name',
    name: 'PolicyRuleId',
    type: 'searchableDropdown',
    asyncOptionsUrl: API.policyDropdown,
    placeholder: 'Enter Policy Name'
  },
  {
    label: 'Branch Name',
    name: 'BranchId',
    type: 'searchableDropdown',
    asyncOptionsUrl: API.DropdownForBranch,
    placeholder: 'Enter Branch Name'
  }
];

const { CONFIG_TITLE_TXT, POLICY_TXT, POLICY_LIST_TXT, POLICY_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const PolicySetup = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [editItem, setEditItem] = useState();
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [searchValues, setSearchValues] = useState({});

  const headings = [
    { label: 'policy Rules Name', className: 'w-35', key: 'policyRulesName' },
    { label: ' Branch', className: 'w-30', key: 'branchName' }
  ];

  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, refetch } = useGET(
    API.GetAllBranchWisePolicy +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const handleAddBtn = () => setAddBtn(true);

  const handleCloseBtn = () => {
    setAddBtn(false);
    refetch();
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setAddBtn(true);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const { mutate: PolicyUpdate } = usePut(API.UpdatePolicy, onSuccess);

  const handleDelete = (item) => {
    let payload = {
      branchId: [],
      policyRuleId: item?.policyRuleId
    };
    if (item?.policyRuleId) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          PolicyUpdate(payload);
        }
      });
    }
  };

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleExport = () => {
    const fileName = 'PolicyData';
    downloadExcel(API.PolicyExport, searchValues, fileName);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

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
      componentCode: AccountingComponentCode.Update
    }
  ];

  return (
    <Fragment>
      <AccPageTitle
        activeMenu={POLICY_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={POLICY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? POLICY_CREATE_TXT : POLICY_LIST_TXT}
              // disabledAdd
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              data={data}
              showAddAction={false}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              // setEditId={setEditId}
              disabledFilter={!hasViewPermission}
              // disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdatePolicy
                closeBtn={handleCloseForm}
                editItem={editItem}
                refetch={refetch}
                handleEdit={handleEdit}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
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
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PolicySetup;

