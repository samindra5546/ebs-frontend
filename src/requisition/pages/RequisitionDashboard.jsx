import { Fragment, useState } from 'react'
import PageTitle from './../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../utils/breadcrumb-text';
import CommonCardHeader from '../../accounting/components/common/CommonCardHeader';
import DashboardQuickInfo from '../components/requisition-dashboard/DashboardQuickInfo';
import CommonTable from '../../accounting/components/common/CommonTable';
import { MdApproval, MdDelete, MdModeEditOutline } from 'react-icons/md';
import CommonFilterFields from '../../accounting/components/common/CommonFilterFields';
import useGET from '../hooks/useGet';
import { API } from '../api/endpoints';
import { formatDatewithMonth } from '../../utilities/dateFormatter';
import { useNavigate } from 'react-router-dom';
import { REUISITION_UPDATE__ROUTE_PATH } from '../utils/routePathName';

const headings = [
  { label: 'Requisition Date', className: "", key: 'requisitionDate', render: (value) => formatDatewithMonth(value) },
  { label: 'Requisition Code', className: "", key: 'requisitionCode' },
  { label: 'Requested By', className: "", key: 'requestedUser' },
  { label: 'Department', className: "", key: 'department' },
  { label: 'Approved By', className: "", key: 'approvedUser' },
  { label: 'Approver Email', className: "", key: 'approverEmail' },
  { label: 'In Amount', className: "text-end", key: 'totalAmount' },
  { label: 'Priority', className: "", key: 'priority' },
  { label: 'Status', className: "", key: 'status' },
];

function RequisitionDashboard() {
  const { REQUISITION_TITLE__TXT, REQUISITION_DASHBOARD__TXT } = BREADCRUMB_TEXT;

  // states
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [pageNo, setPageNo] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const navigate = useNavigate();

  const searchFields = [
    // request id
    {
      type: 'autocomplete',
      name: 'requisitionId',
      label: 'Requisition ID',
      dataLabel: 'requisitionId',
      dataValue: 'requisitionId',
      placeholder: "Enter Requisition ID"
    },
    // department name
    {
      label: 'Department Name',
      name: 'departmentName',
      type: 'text',
      placeholder: 'Enter Department Name'
    },
    // status
    {
      label: 'Status',
      name: 'status',
      type: 'dropdown',
      placeholder: 'All',
      required: true,
      options: [
        {
          label: 'Active',
          value: true
        },
        {
          label: 'Inactive',
          value: false
        }
      ],
      dataLabel: 'label',
      dataValue: 'value'
    },
    // requested by
    {
      label: 'Request By',
      name: 'requestBy',
      type: 'text',
      placeholder: 'Enter Requested By Name'
    },
    // approved by
    {
      label: 'Approved By',
      name: 'approvedBy',
      type: 'text',
      placeholder: 'Enter Approved By Name'
    },
    // priority
    {
      label: 'Priority',
      name: 'priority',
      type: 'dropdown',
      placeholder: 'All',
      required: true,
      options: [
        {
          label: 'High',
          value: 'HIGH'
        },
        {
          label: 'Low',
          value: 'LOW'
        }
      ],
      dataLabel: 'label',
      dataValue: 'value'
    },
    // from date
    {
      label: "From Date",
      name: "fromDate",
      type: 'date',
      placeholder: "Select Form Date"
    },
    // to date
    {
      label: "To Date",
      name: "toDate",
      type: 'date',
      placeholder: "Select To Date"
    },
  ];

  // actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: (item) => navigate(`${REUISITION_UPDATE__ROUTE_PATH}/${item?.id}`, {
        replace: true
      }),
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      disableHandler: () => false,
    },
    {
      icon: <MdApproval color="white" size={16} />, // approved icon
      handler: () => alert('Approved clicked'),
      bgColor: 'btn-primary',
      tooltip: 'Approved',
      disableHandler: (item) => {
        if (item?.status?.toString() === 'Pending') {
          return false;
        } 

        return true;
      }
    } 
  ];

  // data fetching
  
  const {data: allRequisitionData, isLoading: loadingRequisionData, refetch: refetchAllRequisitionData} = useGET({
    apiEndpoint: API.GET_ALL_REQUISITION__URL,
    queryParams: {
      pageSize,
      pageNumber: pageNo
    }
  })

  const {data: dashboardStatusCount} = useGET({
    apiEndpoint: API.GET_DASHBOARD_STATUS_COUNT
  })

  return (
    <Fragment>
      <PageTitle
        motherMenu={REQUISITION_TITLE__TXT}
        activeMenu={REQUISITION_DASHBOARD__TXT}
      />

      <div className='row'>
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={REQUISITION_DASHBOARD__TXT}
              // handleAdd={handleAddBtn}
              // handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              showfilter
              // addbtn={addbtn}
              // handleExport={handleExport}
              // enableExport
              // excelIsLoading={excelLoading}
            />

            {/* dashboard quick info */}
            {!searchLayout
              && <DashboardQuickInfo statusData={dashboardStatusCount?.data} />}

            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                // refetch={refetch}
              />
            )}

            <div className="card-body">
              <CommonTable
                headings={headings}
                data={allRequisitionData?.data}
                isLoading={loadingRequisionData}
                actionIcons={actionIcons}
                page={pageNo}
                size={pageSize}
                setPage={setPageNo}
                setSize={setPageSize}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  )
}

export default RequisitionDashboard