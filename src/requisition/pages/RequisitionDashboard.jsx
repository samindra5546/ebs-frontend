import { Fragment, useState } from 'react';
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import DashboardQuickInfo from '../components/requisition-dashboard/DashboardQuickInfo';
import CommonTable from '../../accounting/components/common/CommonTable';
import { MdApproval, MdModeEditOutline } from 'react-icons/md';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { formatDatewithMonth } from '../../utilities/dateFormatter';
import { useNavigate } from 'react-router-dom';
import {
  REQUISITION_APPROVAL__ROUTE_PATH,
  REQUISITION_CREATION__ROUTE_PATH,
  REQUISITION_VIEW__ROUTE_PATH
} from '../utils/routePathName';
import { useUserContext } from '../../context/UserProvider';
import useIsSearching from '../../accounting/hooks/useIsSearching';
import { BsEyeFill } from 'react-icons/bs';
import { MdClose } from 'react-icons/md';
import CommonModal from '../../accounting/components/common/CommonModal';
import styles from '../../accounting/pages/chequeManagement/common.module.css';

const { REQUISITION_TITLE__TXT, REQUISITION_DASHBOARD__TXT } = BREADCRUMB_TEXT;

function RequisitionDashboard() {
  const { userData } = useUserContext();

  // states
  const [searchLayout, setSearchLayout] = useState(false);
  const [approversListModal, setApproversListModal] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchPage, setSearchPage] = useState(1);
  const [approvers, setApprovers] = useState([]);

  const navigate = useNavigate();

  function handleAddBtn() {
    navigate(REQUISITION_CREATION__ROUTE_PATH);
  }

  function handleCloseSearchLayout() {
    setSearchLayout(false);
    refetch();
  }

  const modalClose = () => {
    setApproversListModal(false);
  };

  // data fetching
  // -- requisition data --
  const isSearching = useIsSearching(searchValues);

  const {
    data: allRequisitionData,
    isLoading: loadingRequisionData,
    refetch
  } = useGET({
    apiEndpoint: `${API.GET_ALL_REQUISITION__URL}?PageNumber=${
      isSearching ? searchPage : pageNo
    }&PageSize=${pageSize}`,
    queryParams: searchValues
  });

  // -- status count
  const { data: dashboardStatusCount } = useGET({
    apiEndpoint: API.GET_DASHBOARD_STATUS_COUNT
  });

  // -- requisition dropdown
  const { data: requisitionDropdownData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
    queryParams: {
      createdBy: userData?.id
    }
  });

  const requisitionDropdownList = requisitionDropdownData?.data?.map(
    (requisition) => {
      return {
        id: requisition?.id,
        label: requisition?.code,
        value: requisition?.id
      };
    }
  );

  // -- status dropdown
  const { data: requisitionStatusDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_STATUS_DROPDOWN__URL
  });

  const _requisitionStatus = requisitionStatusDropdownData?.data?.map(
    (status) => {
      return {
        ...status,
        name: status?.name === 'SentBack' ? 'Sent Back' : status?.name
      };
    }
  );

  // -- requisition priority dropdown
  const { data: requisitionPriorityDropdownData } = useGET({
    apiEndpoint: API?.GET_REQUISITION_PRIORITY_DROPDOWN__URL
  });

  // -- user dropdown data
  const { data: userDropdownData } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL
  });

  // start filtering & table-action
  const searchFields = [
    // request code
    {
      label: 'Requisition Code',
      name: 'requisitionCode',
      type: 'dropdown',
      options: requisitionDropdownList,
      dataLabel: 'label',
      dataValue: 'label',
      placeholder: 'Enter Requisition Code'
    },
    // department name
    {
      type: 'text',
      name: 'department',
      label: 'Department',
      placeholder: 'Department'
    },
    // status
    {
      label: 'Status',
      name: 'status',
      type: 'dropdown',
      placeholder: 'All',
      options: _requisitionStatus,
      dataLabel: 'name',
      dataValue: 'id'
    },
    // requested by
    {
      label: 'Requested By',
      name: 'CreatedBy',
      type: 'dropdown',
      options: userDropdownData?.data,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'All'
    },
    // approved by
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'dropdown',
      options: userDropdownData?.data,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'All'
    },
    // priority
    {
      label: 'Priority',
      name: 'priority',
      type: 'dropdown',
      placeholder: 'All',
      options: requisitionPriorityDropdownData?.data,
      dataLabel: 'name',
      dataValue: 'id'
    },
    // required from date
    {
      label: 'Required From Date',
      name: 'requiredDateFrom',
      type: 'date',
      placeholder: 'Select Required Form Date'
    },
    // required to date
    {
      label: 'Required To Date',
      name: 'requiredDateTo',
      type: 'date',
      placeholder: 'Select Required To Date'
    },
    // requisition from date
    {
      label: 'Requisition From Date',
      name: 'createdDateFrom',
      type: 'date',
      placeholder: 'Select Requisition Form Date'
    },
    // requisition to date
    {
      label: 'Requisition To Date',
      name: 'createdDateTo',
      type: 'date',
      placeholder: 'Select Requisition To Date'
    }
  ];

  // actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: (item) =>
        navigate(`${REQUISITION_CREATION__ROUTE_PATH}/${item?.id}`, {
          replace: true
        }),
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      disableHandler: (item) => {
        if (
          item?.requestedBy === userData?.id &&
          (item?.status?.toString() === 'Pending' ||
            item?.status?.toString() === 'sendBack')
        ) {
          return false;
        }

        return true;
      },
      isShow: (item) => {
        if (
          item?.requestedBy === userData?.id &&
          (item?.status?.toString() === 'Pending' ||
            item?.status?.toString() === 'sendBack')
        ) {
          return { display: 'inline-block' };
        }

        return { display: 'none' };
      }
    },
    {
      icon: <MdApproval color="white" size={16} />, // approved icon
      handler: (item) =>
        navigate(`${REQUISITION_APPROVAL__ROUTE_PATH}/${item?.id}`),
      bgColor: 'btn-success',
      tooltip: 'Approved',
      disableHandler: (item) => {
        if (
          item?.isButtonShown &&
          item?.status?.toString() === 'SendForApproval'
        ) {
          return false;
        }

        return true;
      },
      isShow: (item) => {
        if (
          item?.isButtonShown &&
          item?.status?.toString() === 'SendForApproval'
        ) {
          return { display: 'inline-block' };
        }

        return { display: 'none' };
      }
    },
    {
      icon: <BsEyeFill size={16} />,
      handler: (item) => navigate(`${REQUISITION_VIEW__ROUTE_PATH}/${item.id}`),
      bgColor: 'btn-info',
      tooltip: 'View'
    }
  ];
  // end filtering & table-action

  const headings = [
    {
      label: 'Requisition Date',
      className: '',
      key: 'requisitionDate',
      render: (value) => formatDatewithMonth(value)
    },
    { label: 'Requisition Code', className: '', key: 'requisitionCode' },
    { label: 'Requested By', className: '', key: 'requestedUser' },
    { label: 'Department', className: '', key: 'department' },
    {
      label: 'Approved By',
      className: '',
      key: 'requisitionApprovers',
      render: (value) => value?.map((val) => val?.approverName).join(', ')
    },
    {
      label: 'Approver Email',
      className: '',
      key: 'requisitionApprovers',
      render: (value) => value?.map((val) => val?.approverMail)?.join(', ')
    },
    { label: 'In Amount', className: 'text-end', key: 'totalAmount' },
    { label: 'Priority', className: '', key: 'priority' },
    {
      label: 'Status',
      className: '',
      key: 'status',
      render: (value, item) => {
        return (
          <div
            className="px-2 py-1 d-flex justify-content-center bg-primary text-white rounded-1"
            style={{
              cursor: 'pointer'
            }}
            onClick={() => {
              // console.log(item);
              setApproversListModal(true);
              setApprovers(item?.requisitionApprovers);
            }}>
            {value}
          </div>
        );
      }
    }
  ];

  const testDt = [
    {
      id: 83,
      requisitionCode: null,
      requisitionDate: '2024-02-27T11:12:25.467',
      requisitionType: 'Purchase',
      subject: 'sss',
      priority: 'High',
      requiredDate: '2024-02-27T00:00:00',
      department: 'ddd',
      remarks: null,
      notifyTo: 'raihanul.islam@technonext.com',
      approvedDate: '0001-01-01T00:00:00',
      status: 'SendForApproval',
      totalAmount: 777.0,
      requestedUser: 'Nabil',
      requestedBy: 20070,
      isButtonShown: true,
      requisitionDetails: [
        {
          id: 285,
          itemDescription: 'iii',
          amount: 777.0,
          currencyInformationId: 1
        }
      ],
      requisitionAttachments: [],
      requisitionApproverRemarks: [],
      requisitionApprovers: [
        {
          id: 16,
          requisitionId: 83,
          approverId: 20065,
          approverName: 'Raihan',
          approverMail: 'raihanul.islam@technonext.com',
          approverStatus: 1,
          approverStatusName: 'Pending'
        },
        {
          id: 17,
          requisitionId: 83,
          approverId: 20069,
          approverName: 'Arosh',
          approverMail: 'arosh.prodhen@technonext.com',
          approverStatus: 1,
          approverStatusName: 'Pending'
        }
      ]
    }
  ];

  const approversHeadings = [
    { label: 'Approver Name', className: 'w-33', key: 'approverName' },
    { label: 'Approver Name', className: 'w-33', key: 'approverMail' },
    { label: 'Approval Status', className: 'w-33', key: 'approverStatusName' }
  ];

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_DASHBOARD__TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_DASHBOARD__TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseSearchLayout}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              showfilter
              addbtn={addBtn}
            />

            {/* dashboard quick info */}
            {!searchLayout && (
              <DashboardQuickInfo statusData={dashboardStatusCount?.data} />
            )}

            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
                setSearchPage={setSearchPage}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                // data={testDt}
                data={allRequisitionData?.data}
                isLoading={loadingRequisionData}
                actionIcons={actionIcons}
                page={isSearching ? searchPage : pageNo}
                setPage={isSearching ? setSearchPage : setPageNo}
                size={pageSize}
                setSize={setPageSize}
              />
            </div>

            <CommonModal show={approversListModal} size={'lg'}>
              <div>
                <div className="d-flex justify-content-between">
                  <div>
                    <h3># Requisition Approvers Details</h3>
                  </div>
                  <div
                    onClick={modalClose}
                    className={styles.hoverEffectPointer}>
                    <MdClose size={18} />
                  </div>
                </div>

                <CommonTable
                  headings={approversHeadings}
                  data={approvers}
                  page={0}
                  size={0}
                />
              </div>
            </CommonModal>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default RequisitionDashboard;

