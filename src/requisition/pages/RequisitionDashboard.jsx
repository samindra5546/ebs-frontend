// --- third-party packages ---
import { Fragment, useState } from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsEyeFill, BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import {
  MdApproval,
  MdClose,
  MdDelete,
  MdModeEditOutline
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// --- @requisition module ---
import { API } from '@requisition/api/endpoints';
import DashboardQuickInfo, {
  ALL_STATUS_KEY
} from '@requisition/components/requisition-dashboard/DashboardQuickInfo';
import RequisitionStatusChip from '@requisition/components/requisition-dashboard/RequisitionStatusChip';
import getDefinition from '@requisition/helpers/pdfDocumentDefinition';
import useDashboardListParams from '@requisition/hooks/useDashboardListParams';
import useDelete from '@requisition/hooks/useDelete';
import useGET from '@requisition/hooks/useGet';
import { dashboardReturnState } from '@requisition/hooks/useReturnToDashboard';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import {
  REQUISITION_APPROVAL__ROUTE_PATH,
  REQUISITION_CREATION__ROUTE_PATH,
  REQUISITION_VIEW__ROUTE_PATH
} from '@requisition/utils/routePathName';
import {
  STATUS_CODE_REF,
  STATUS_NAME_REF,
  STATUS_SCOPE_REF
} from '@requisition/utils/statusNameCode';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { RequisitionComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';
import { formatDateWithTime12H } from '@/utilities/dateFormatter';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
// import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { deleteConfirmation } from '@accounting/utils/confirmations';
import { notifySuccess } from '@accounting/utils/customToast';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';
import styles from '@accounting/pages/chequeManagement/common.module.css';

// --- local ---
import st from './common.module.css';

pdfMake.vfs = vfs_fonts;
pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const { REQUISITION_TITLE__TXT, REQUISITION_DASHBOARD__TXT } = BREADCRUMB_TEXT;

const STATUS_CODE = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  SentBack: 4,
  SendForApproval: 5,
  // PartiallyApproved: 6,
  Drafted: 6,
  PartiallyRejected: 7
};

function RequisitionDashboard() {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { userData } = useUserContext();
  const { id: userId, email: userEmail } = userData ?? {};

  // states
  const [searchLayout, setSearchLayout] = useState(false);
  const [approversListModal, setApproversListModal] = useState(false);
  const [addBtn] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [searchPage, setSearchPage] = useState(1);
  const [approvers, setApprovers] = useState([]);

  // Status tile, page and page size live in the URL, so opening a requisition
  // and coming back (or a refresh) keeps the list as it was. The Filters panel
  // values and their page (`searchPage`) are not kept.
  const {
    statusKey,
    setStatusKey,
    page: listPage,
    setPage: setListPage,
    pageSize,
    setPageSize,
    dashboardUrl
  } = useDashboardListParams();

  const searchStatus =
    statusKey === ALL_STATUS_KEY
      ? {}
      : {
          key: statusKey,
          statusCode: STATUS_CODE_REF?.[statusKey],
          statusName: STATUS_NAME_REF?.[statusKey]
        };

  const navigate = useNavigate();

  // Every page opened from here gets this list's URL to return to.
  const openFromDashboard = (path) =>
    navigate(path, { state: dashboardReturnState(dashboardUrl) });

  function handleAddBtn() {
    openFromDashboard(REQUISITION_CREATION__ROUTE_PATH);
  }

  function handleCloseSearchLayout() {
    setSearchLayout(false);
    refetch();
  }
  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
  };

  const modalClose = () => {
    setApproversListModal(false);
  };

  const { mutate: deleteDraftedInfo } = useDelete({
    endpoint: API.DELETE_REQUISTION_DRAFTED,
    onSuccess
  });

  const handleDelete = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteDraftedInfo(id);
        }
      });
    }
  };

  // data fetching
  // -- requisition data --
  const isSearching = useIsSearching(searchValues);

  // A Filters search pages through `searchPage`; the tiles (All included)
  // through the URL-kept `listPage`. The query, the pager's display and its
  // setter must agree on this - the pager once drove one page while the query
  // read the other, so its clicks did nothing.
  const page = isSearching ? searchPage : listPage;
  const setPage = isSearching ? setSearchPage : setListPage;

  // The tile whose filter is applied right now. cParams ignores the tiles while
  // the Filters panel holds values, so no tile is marked then; with nothing
  // picked yet the list is the "All" query.
  const activeStatusKey =
    Object.keys(searchValues)?.length > 0 ? null : statusKey;

  const cParams = (searchStatus, searchValues) => {
    if (searchStatus?.statusCode && Object.keys(searchValues)?.length === 0) {
      const scope = STATUS_SCOPE_REF[searchStatus?.key];
      if (scope === 'notified') {
        return `&status=${searchStatus?.statusCode}&NotifyTo=${userEmail}`;
      }
      if (scope === 'approver') {
        return `&status=${searchStatus?.statusCode}&ApprovedBy=${userId}`;
      }

      return `&status=${searchStatus?.statusCode}&CreatedBy=${userId}`;
    }

    return `&CreatedBy=${userId}`;
  };

  const {
    data: allRequisitionData,
    isLoading: loadingRequisitionData,
    refetch
  } = useGET({
    apiEndpoint: `${API.GET_ALL_REQUISITION__URL}?PageNumber=${page}&PageSize=${pageSize}${cParams(searchStatus, searchValues)}`,
    queryParams: searchValues,
    isEnable: hasViewPermission,
    noCache: true
  });

  // -- status count
  const { data: dashboardStatusCount } = useGET({
    apiEndpoint: API.GET_DASHBOARD_STATUS_COUNT,
    isEnable: hasViewPermission
  });

  const { data: requisitionDeptData } = useGET({
    apiEndpoint: API.DROPDOWN_FOR_DEP
  });

  // -- requisition dropdown
  const { data: requisitionDropdownData } = useGET({
    apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
    queryParams: {
      createdBy: userData?.id
    },
    isEnable: searchLayout
  });

  const requisitionDropdownList = requisitionDropdownData?.data
    ?.map((requisition) => {
      return {
        id: requisition?.code,
        name: requisition?.code
        // value: requisition?.code
      };
    })
    .filter((item) => item.id !== null && item.name !== null);

  // -- status dropdown
  const { data: requisitionStatusDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_STATUS_DROPDOWN__URL,
    isEnable: searchLayout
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
    apiEndpoint: API?.GET_REQUISITION_PRIORITY_DROPDOWN__URL,
    isEnable: searchLayout
  });

  // -- user dropdown data
  const { data: userDropdownData } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL,
    isEnable: searchLayout
  });

  // -- approvers dropdown data
  const { data: approversDropdownData } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS,
    isEnable: searchLayout
  });

  // -- notify to dropdown data
  const { data: notifyToDropdownData } = useGET({
    apiEndpoint: API.GET_NOTIFY_TO_USERS,
    isEnable: searchLayout
  });

  // start filtering & table-action
  const searchFields = [
    // request code
    {
      label: 'Requisition Code',
      name: 'requisitionCode',
      type: 'dropdown',
      options: requisitionDropdownList,
      isSearchable: true,
      placeholder: 'Enter Requisition Code'
    },
    // department name
    {
      label: 'Department',
      name: 'departmentId',
      type: 'dropdown',
      options: requisitionDeptData?.data || [],
      isSearchable: true,
      placeholder: 'Select Department'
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
      isSearchable: true,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'All'
    },
    // approved by
    {
      label: 'Approver',
      name: 'approvedBy',
      type: 'dropdown',
      options: approversDropdownData?.data,
      isSearchable: true,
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
      isSearchable: true,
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
      label: 'Created From Date',
      name: 'createdDateFrom',
      type: 'date',
      placeholder: 'Select Created Form Date'
    },
    // requisition to date
    {
      label: 'Created To Date',
      name: 'createdDateTo',
      type: 'date',
      placeholder: 'Select Created To Date'
    }
  ];

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const convertToString = (data) => {
    const concatenatedLabels = data?.reduce(
      (accumulator, currentValue, index) => {
        if (index !== 0) {
          accumulator += ',\n ';
        }
        return accumulator + `${currentValue?.name} <${currentValue?.email}>`;
      },
      ''
    );
    return concatenatedLabels;
  };

  // Edit and Delete: only the user who created the requisition.
  const isCreator = (item) =>
    !!userData?.id && item?.requestedBy === userData?.id;

  // actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      // No `replace: true` here. It swapped the dashboard OUT of the history
      // stack for the update URL, so both the page-title back arrow and the
      // browser's own Back button skipped straight past the dashboard to
      // whatever preceded it. The View and Approval actions below always
      // pushed normally - this was the odd one out.
      handler: (item) =>
        openFromDashboard(`${REQUISITION_CREATION__ROUTE_PATH}/${item?.id}`),
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      disableHandler: (item) => {
        if (
          isCreator(item) &&
          (item?.status === STATUS_CODE['Drafted'] ||
            item?.status === STATUS_CODE['SentBack'])
        ) {
          return false;
        }

        return true;
      },
      isShow: (item) => {
        if (
          isCreator(item) &&
          (item?.status === STATUS_CODE['Drafted'] ||
            item?.status === STATUS_CODE['SentBack'])
        ) {
          return true;
        }

        return false;
      },
      componentCode: RequisitionComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: (item) => handleDelete(item?.id),
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      isShow: (item) => {
        const show = isCreator(item) && item?.statusName == 'Drafted';
        return show;
      },
      componentCode: RequisitionComponentCode.Delete
    },
    {
      icon: <MdApproval color="white" size={16} />, // approved icon
      handler: (item) =>
        openFromDashboard(`${REQUISITION_APPROVAL__ROUTE_PATH}/${item?.id}`),
      bgColor: 'btn-success',
      tooltip: 'Approve',
      disableHandler: (item) => {
        if (
          item?.isButtonShown &&
          item?.status === STATUS_CODE['SendForApproval']
        ) {
          return false;
        }

        return true;
      },
      isShow: (item) => {
        if (
          item?.isButtonShown &&
          item?.status === STATUS_CODE['SendForApproval']
        ) {
          return true;
        }

        return false;
      },
      componentCode: RequisitionComponentCode.Approve
    },
    {
      icon: <BsEyeFill size={16} />,
      handler: (item) =>
        openFromDashboard(`${REQUISITION_VIEW__ROUTE_PATH}/${item.id}`),
      bgColor: 'btn-success',
      tooltip: 'View',
      isShow: () => true,
      componentCode: RequisitionComponentCode.ViewRequisition
    },
    {
      icon: <BsFiletypePdf size={16} />,
      handler: (item) => {
        // const selectedNotifyList = item?.notifyTo?.split(',');
        const _selectedNotifyList = notifyToDropdownData?.data?.filter(
          (user) => {
            // if (selectedNotifyList?.includes(user?.email)) {
            //   return user;
            // }
            if (
              item?.requisitionNotifiers?.some(
                (ap) => ap?.notifierId === user?.id
              )
            ) {
              return user;
            }
          }
        );

        const selectedApprovedByList = approversDropdownData?.data?.filter(
          (user) => {
            if (
              item?.requisitionApproverRemarks?.some(
                (ap) => ap?.approverId === user?.id
              )
            ) {
              return user;
            }
          }
        );
        const modifiedApproversAndNotify = {
          ...item,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        };

        printPDF(
          getDefinition(modifiedApproversAndNotify),
          `Requisition Details_${item.requisitionCode ?? ''}`
        );
      },
      bgColor: 'btn-primary',
      tooltip: 'PDF',
      isShow: () => true,
      componentCode: RequisitionComponentCode.ViewRequisition
    },
    {
      icon: <BsPrinter size={16} />,
      handler: (item) => {
        // const selectedNotifyList = item?.notifyTo?.split(',');
        const _selectedNotifyList = notifyToDropdownData?.data?.filter(
          (user) => {
            // if (selectedNotifyList?.includes(user?.email)) {
            //   return user;
            // }
            if (
              item?.requisitionNotifiers?.some(
                (ap) => ap?.notifierId === user?.id
              )
            ) {
              return user;
            }
          }
        );

        const selectedApprovedByList = approversDropdownData?.data?.filter(
          (user) => {
            if (
              item?.requisitionApproverRemarks?.some(
                (ap) => ap?.approverId === user?.id
              )
            ) {
              return user;
            }
          }
        );
        const modifiedApproversAndNotify = {
          ...item,
          notifyTo: convertToString(_selectedNotifyList),
          approvedBy: convertToString(selectedApprovedByList)
        };

        printPDFprint(
          getDefinition(modifiedApproversAndNotify),
          `Requisition Details_${item.requisitionCode ?? ''}`
        );
      },
      bgColor: 'btn-primary',
      tooltip: 'Print',
      isShow: () => true,
      componentCode: RequisitionComponentCode.ViewRequisition
    }
  ];
  // end filtering & table-action

  const headings = [
    {
      label: 'Requisition Date',
      className: '',
      key: 'requisitionDate',
      render: (value) => formatDateWithTime12H(value)
    },
    { label: 'Requisition Code', className: '', key: 'requisitionCode' },
    {
      label: 'Requisition Type',
      className: '',
      key: 'requisitionTypeName',
      render: (value) => value || '-'
    },
    // Only "Advance" requisitions carry a partner type; every other row shows "-".
    {
      label: 'Partner Type',
      className: '',
      key: 'partnerTypeName',
      render: (value) => value || '-'
    },
    {
      label: 'Partner Name',
      className: '',
      key: 'partnerName',
      render: (value) => value || '-'
    },
    {
      label: 'Purchase Reference',
      className: '',
      key: 'requisitionRefName',
      render: (value) => value || '-'
    },
    // Only "Advance" requisitions carry a purpose; every other row shows "-".
    {
      label: 'Advance Purpose',
      className: '',
      key: 'advancePurposeName',
      render: (value) => value || '-'
    },
    {
      label: 'Subject',
      className: '',
      key: 'subject',
      render: (value) =>
        value?.length > 20 ? (
          <div className={`${st['change-opacity']}`}>
            {value?.substring(0, 15) + '. . .'}
            <div className={`${st['subject-tooltip']}`}>
              <span>{value}</span>
            </div>
          </div>
        ) : (
          value
        )
    },
    // { label: 'Requested By', className: '', key: 'requestedUser' },
    { label: 'Department', className: '', key: 'department' },
    {
      label: 'Approver',
      className: '',
      key: 'requisitionApproverRemarks',
      render: (value) => value?.map((val) => val?.approverName).join(', ')
    },
    // {
    //   label: 'Approver Email',
    //   className: '',
    //   key: 'requisitionApproverRemarks',
    //   render: (value) => value?.map((val) => val?.approverMail)?.join(', ')
    // },
    {
      label: 'In Amount',
      className: 'text-end',
      key: 'totalAmount',
      render: (value) => amountFormatter(value)
    },
    { label: 'Priority', className: '', key: 'priorityName' },
    {
      label: 'Status',
      className: '',
      key: 'status',
      // Coloured like the matching status tile.
      render: (_, item) => (
        <RequisitionStatusChip
          statusName={item?.statusName}
          onClick={() => {
            setApproversListModal(true);
            setApprovers(item?.requisitionApproverRemarks);
          }}
        />
      )
    }
  ];

  const approversHeadings = [
    { label: 'Approver Name', className: '', key: 'approverName' },
    { label: 'Approver Mail', className: '', key: 'approverMail' },
    { label: 'Remarks', className: '', key: 'approverRemarks' },
    { label: 'Approval Status', className: '', key: 'approverStatusName' }
  ];

  function handleDashboardItemClick(status) {
    // Clicking the active tile again clears it, back to the full list.
    setStatusKey(status?.key === statusKey ? ALL_STATUS_KEY : (status?.key ?? ALL_STATUS_KEY));
    // A different status is a different list - start it on its first page.
    setListPage(1);
  }
  const getSearchValues = (data) => {
    const queryData = {
      ...data,
      requiredDateFrom: formatDate(data?.requiredDateFrom),
      requiredDateTo: formatDate(data?.requiredDateTo),
      createdDateTo: formatDate(data?.createdDateTo),
      createdDateFrom: formatDate(data?.createdDateFrom)
    };
    setSearchValues(queryData);
  };

  return (
    <Fragment>
      <AccPageTitle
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
              addbtn={addBtn}
              disabledFilter={!hasViewPermission}
            />

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={getSearchValues}
                searchValues={searchValues}
                refetch={refetch}
                setSearchPage={setSearchPage}
              />
            )}

            {/* dashboard quick info */}
            {hasViewPermission ? (
              <>
                {!searchLayout && (
                  <div className="card-body pb-0">
                    <DashboardQuickInfo
                      statusData={dashboardStatusCount?.data}
                      activeKey={activeStatusKey}
                      onClick={handleDashboardItemClick}
                    />
                  </div>
                )}
                <div className="card-body">
                  <CommonTable
                    headings={headings}
                    data={allRequisitionData?.data}
                    isLoading={loadingRequisitionData}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={pageSize}
                    setSize={setPageSize}
                    isActionSticky={true}
                    checkPermission={true}
                  />
                </div>
              </>
            ) : (
              <UnauthorizedError />
            )}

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
