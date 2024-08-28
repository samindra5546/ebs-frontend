import React, { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateOrUpdatePolicy } from '../../components/centralconfiguration';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';

const searchFields = [
  {
    label: 'Policy Rules Name',
    name: 'PolicyRuleId',
    type: 'dropdown',
    asyncOptionsUrl: API.policyDropdown,
    dataLabel: 'name',
    dataValue: 'id',
    placeholder: 'Enter Policy Name'
  },
  {
    label: 'Branch Name',
    name: 'BranchId',
    type: 'dropdown',
    asyncOptionsUrl: API.Branchdropdownyear,
    dataLabel: 'name',
    dataValue: 'id',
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

  const {
    formState: { errors }
  } = useForm({});

  const [editItem, setEditItem] = useState();
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [title, setTitle] = useState();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [searchValues, setSearchValues] = useState({});

  const fetchApiData = async (id) => {
    const PolicyByIdEndpoint = `${API.getPolicyId}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(PolicyByIdEndpoint);
      setEditItem(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const headings = [
    { label: 'policy Rules Name', className: 'w-35', key: 'policyRulesName' },
    { label: ' Branch', className: 'w-30', key: 'branchName' }
  ];

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  const { data, isLoading, isError, error, refetch } = useGET(
    API.getallbarnchwisePolicy +
      `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission ? true : false
  );
  const handleAddBtn = () => {
    setAddBtn(true);
    setTitle('');
  };
  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    refetch();
  };

  const handleEdit = (item) => {
    fetchApiData(item?.policyRuleId ? item?.policyRuleId : item);
    setAddBtn(true);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
  };

  //delete api call
  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  const updatePolicy = API.getupdatePolicy;
  const { mutate: PolicyUpdate } = usePut(updatePolicy, onSuccess);

  const handleDelete = (item) => {
    let payload = {
      branchId: [],
      policyRuleId: item?.policyRuleId,
      policyRulesName: item?.policyRulesName
    };
    if (item?.policyRuleId) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          PolicyUpdate(payload);
        }
      });
    }
  };

  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const policyExport = API.PolicyExport;
  const handleExport = () => {
    const fileName = 'PolicyData';
    downloadExcel(policyExport, searchValues, fileName);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Update
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={POLICY_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={POLICY_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? POLICY_CREATE_TXT : POLICY_LIST_TXT}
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
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdatePolicy
                closebtn={handleCloseForm}
                edititem={editItem}
                title={title}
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

