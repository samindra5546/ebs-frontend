import React, { Fragment, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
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

const { CONFIG_TITLE_TXT, POLICY_TXT, POLICY_LIST_TXT, POLICY_CREATE_TXT } = BREADCRUMB_TEXT.config;

const PolicySetup = () => {
  const {
    formState: { errors }
  } = useForm({});

  const [edititem, setEdititem] = useState();
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [title, setTitle] = useState();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [searchValues, setSearchValues] = useState({});

  const fetchApiData = async (id) => {
    const PolicyByIdEndpoint = `${API.getPolicyId}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(PolicyByIdEndpoint);
      setEdititem(response?.data?.data);
    } catch (error) {
      //  throw new Error('Error fetching data from API')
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
    searchValues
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
  const { mutate: PolicydUpdate } = usePut(updatePolicy, onSuccess);

  const handleDelete = (item) => {
    let payload = {
      branchId: [],
      policyRuleId: item?.policyRuleId,
      policyRulesName: item?.policyRulesName
    };
    if (item?.policyRuleId) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          PolicydUpdate(payload);
        }
      });
    }
  };

  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const policyexport = API.PolicyExport;
  const handleExport = () => {
    const fileName = 'PolicyData';
    downloadExcel(policyexport, searchValues, fileName);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger'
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
              title={addbtn ? POLICY_CREATE_TXT : POLICY_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              showfilter
              addbtn={addbtn}
              data={data}
              showAddAction={false}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
              // setEditId={setEditId}
            />
            {addbtn && (
              <CreateOrUpdatePolicy
                closebtn={handleCloseForm}
                edititem={edititem}
                title={title}
                refetch={refetch}
                handleEdit={handleEdit}
              />
            )}

            {/* Searching Component  ......................*/}
            {searchlayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
              />
            )}

            <div className="card-body">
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
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PolicySetup;
