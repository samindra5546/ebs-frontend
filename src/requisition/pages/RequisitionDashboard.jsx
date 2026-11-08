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
import useDashboardListParams, {
  DASHBOARD_FILTER_KEYS
} from '@requisition/hooks/useDashboardListParams';
import useDelete from '@requisition/hooks/useDelete';
import useGET from '@requisition/hooks/useGet';
import { dashboardReturnState } from '@requisition/hooks/useReturnToDashboard';
import { BREADCRUMB_TEXT } from '@requisition/utils/breadcrumb-text';
import {
  DASHBOARD_MODE,
  DASHBOARD_MODE_OPTIONS,
  dashboardModeOption
} from '@requisition/utils/dashboardMode';
import {
  REQUISITION_APPROVAL__ROUTE_PATH,
  REQUISITION_CREATION__ROUTE_PATH,
  REQUISITION_VIEW__ROUTE_PATH
} from '@requisition/utils/routePathName';
import {
  STATUS_CODE_REF,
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
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import {
  getFormattedFileName,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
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

// The page-wide Maker / Approver mode lives in utils/dashboardMode.js.

// The two user filters. Exactly one is the user (the mode's own side, never
// stored); the other may name someone else.
const USER_FILTER_KEYS = ['CreatedBy', 'ApprovedBy'];

const withoutUserFilters = (values) =>
  Object.fromEntries(
    Object.entries(values ?? {}).filter(
      ([key]) => !USER_FILTER_KEYS.includes(key)
    )
  );

// User ids are GUIDs from more than one service; don't trust their casing.
const isSameUser = (a, b) =>
  !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();

function RequisitionDashboard() {
  const { hasViewPermission, hasAddPermission } = useAccessPermission();

  const { userData } = useUserContext();
  const { id: userId, email: userEmail } = userData ?? {};

  // states
  const [approversListModal, setApproversListModal] = useState(false);
  const [addBtn] = useState(false);
  const [approvers, setApprovers] = useState([]);

  // Mode, status tile, Filters panel values, page and page size all live in
  // the URL (2026-11-08: mode and filters added), so opening a requisition and
  // coming back, a refresh, or browser Back keeps the list exactly as it was.
  const {
    mode,
    setMode,
    statusKey,
    setStatusKey,
    filters,
    setFilters,
    page,
    setPage,
    pageSize,
    setPageSize,
    dashboardUrl
  } = useDashboardListParams();

  const isApproverMode = mode === DASHBOARD_MODE.APPROVER;
  const modeOption = dashboardModeOption(mode);

  // Stored cleaned (no empty values), so any key means a Filters search is on.
  const isFiltering = Object.keys(filters).length > 0;

  // Coming back to a filtered list re-opens the panel, so it is visible why
  // the list is narrowed and the tiles show none selected.
  const [searchLayout, setSearchLayout] = useState(isFiltering);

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

  // The tile whose filter is applied right now: none while a Filters search is
  // on (the two never combine - a tile click clears the filters, a filter
  // search clears the tile); with neither, the list is the mode's "All".
  const activeStatusKey = isFiltering ? null : statusKey;

  const isOtherUser = (id) => !!id && !isSameUser(id, userId);

  /**
   * GetAll's query (2026-11-08). "Me" comes from the mode alone - Maker
   * `CreatedBy=<me>`, Approver `ApprovedBy=<me>` - with `IsApprover` on every
   * request. LoggedInId / LoggedInEmail are never sent (user decision).
   *
   * - Filters search: its values, plus the one user filter the mode offers
   *   (Approver in Maker, Requested By in Approver) when it names someone else.
   * - Tile: its status. "Notified to me" is about the user as a NOTIFIER, so it
   *   sends NotifyTo instead of ApprovedBy.
   * - Neither: the mode's whole list.
   */
  const buildListParams = () => {
    const me = isApproverMode ? { ApprovedBy: userId } : { CreatedBy: userId };
    const flag = { IsApprover: isApproverMode };

    if (isFiltering) {
      const otherKey = isApproverMode ? 'CreatedBy' : 'ApprovedBy';
      const other = filters[otherKey];
      return {
        ...withoutUserFilters(filters),
        ...(isOtherUser(other) && { [otherKey]: other }),
        ...me,
        ...flag
      };
    }

    if (activeStatusKey !== ALL_STATUS_KEY) {
      const status = STATUS_CODE_REF[activeStatusKey];
      return STATUS_SCOPE_REF[activeStatusKey] === 'notified'
        ? { status, NotifyTo: userEmail, ...flag }
        : { status, ...me, ...flag };
    }

    return { ...me, ...flag };
  };

  const {
    data: allRequisitionData,
    isLoading: loadingRequisitionData,
    refetch
  } = useGET({
    apiEndpoint: `${API.GET_ALL_REQUISITION__URL}?PageNumber=${page}&PageSize=${pageSize}`,
    queryParams: buildListParams(),
    // No request before the user is known: "me" would go out as undefined.
    isEnable: hasViewPermission && !!userId,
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
  // 2026-11-08: Requisition Code is a plain text input now (user decision).
  // This list only ever held codes the user CREATED, so in Approver mode it
  // could not offer the requisitions they approve. Kept commented, not
  // deleted; GetDropDownForRequisition also takes `approvedBy` if it returns.
  // const { data: requisitionDropdownData } = useGET({
  //   apiEndpoint: `${API.GET_REQUISITION_DROPDOWN__URL}`,
  //   queryParams: {
  //     createdBy: userData?.id
  //   },
  //   isEnable: searchLayout
  // });
  //
  // const requisitionDropdownList = requisitionDropdownData?.data
  //   ?.map((requisition) => {
  //     return {
  //       id: requisition?.code,
  //       name: requisition?.code
  //       // value: requisition?.code
  //     };
  //   })
  //   .filter((item) => item.id !== null && item.name !== null);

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

  // The selectable user field lists everyone EXCEPT the logged-in user: they
  // are already pinned to the other side by the mode.
  const otherUsers = (rows) =>
    rows?.filter((user) => !isSameUser(user?.id, userId)) ?? [];

  // start filtering & table-action
  //
  // Exactly one of Requested By / Approver is in the list in each mode, so the
  // field COUNT never changes - CommonFilterFields calls a hook per field in a
  // loop. It is also remounted per mode (`key`), so this is belt and braces.
  const searchFields = [
    // request code - typed, works the same in both modes (see the commented
    // requisition dropdown above for why it is no longer a list)
    {
      label: 'Requisition Code',
      name: 'requisitionCode',
      type: 'text',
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
    // requested by - Approver mode only (in Maker mode it is the user)
    ...(isApproverMode
      ? [
          {
            label: 'Requested By',
            name: 'CreatedBy',
            type: 'dropdown',
            options: otherUsers(userDropdownData?.data),
            isSearchable: true,
            dataLabel: 'name',
            dataValue: 'id',
            placeholder: 'All'
          }
        ]
      : []),
    // approved by - Maker mode only (in Approver mode it is the user)
    ...(isApproverMode
      ? []
      : [
          {
            label: 'Approver',
            name: 'ApprovedBy',
            type: 'dropdown',
            options: otherUsers(approversDropdownData?.data),
            isSearchable: true,
            dataLabel: 'name',
            dataValue: 'id',
            placeholder: 'All'
          }
        ]),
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
    setStatusKey(
      status?.key === statusKey
        ? ALL_STATUS_KEY
        : (status?.key ?? ALL_STATUS_KEY)
    );
    // A tile REPLACES a Filters search (they never combine); before, a tile
    // clicked while filters were kept did nothing visible.
    setFilters({});
    // A different status is a different list - start it on its first page.
    setPage(1);
  }

  /**
   * A Filters search: only the panel's own fields are kept (the form also
   * carries whatever it was reset with), empty ones dropped, and the user
   * filter of the OTHER mode dropped - "me" is added per request by
   * buildListParams, never stored. CommonFilterFields resets the page itself
   * on a real submit (setSearchPage).
   */
  const getSearchValues = (data) => {
    const formatted = withoutEmptyValues({
      ...data,
      // Typed, not picked: stray spaces must not break the match, and a
      // spaces-only entry counts as empty.
      requisitionCode: data?.requisitionCode?.trim(),
      requiredDateFrom: formatDate(data?.requiredDateFrom),
      requiredDateTo: formatDate(data?.requiredDateTo),
      createdDateTo: formatDate(data?.createdDateTo),
      createdDateFrom: formatDate(data?.createdDateFrom)
    });
    const ownUserKey = isApproverMode ? 'ApprovedBy' : 'CreatedBy';
    const next = Object.fromEntries(
      DASHBOARD_FILTER_KEYS.filter(
        (key) => key !== ownUserKey && key in formatted
      ).map((key) => [key, formatted[key]])
    );

    setFilters(next);
    // A real search replaces the tile. Opening the panel also "submits" its
    // empty defaults once (CommonFilterFields' first render) - that must not
    // throw away a tile the user picked.
    if (Object.keys(next).length > 0) setStatusKey(ALL_STATUS_KEY);
  };

  // Mode switch: the mode's whole list, first page, no tile. The other-person
  // filter flips meaning with the mode (Approver <-> Requested By), so it is
  // dropped; every other filter carries over.
  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setStatusKey(ALL_STATUS_KEY);
    setFilters((previous) => withoutUserFilters(previous));
    setPage(1);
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

            {/* Page-wide mode, outside the Filters panel (2026-11-08): it
                drives the tiles AND the panel, so it is always on screen. */}
            {hasViewPermission && (
              <div className={`card-body pt-3 pb-0 ${st['mode-bar']}`}>
                <div
                  className="odoo-submodule-toggle"
                  role="group"
                  aria-label="Dashboard mode">
                  {DASHBOARD_MODE_OPTIONS.map((option) => (
                    <button
                      key={option.mode}
                      type="button"
                      className={`odoo-submodule-toggle-btn${mode === option.mode ? ' is-selected' : ''}`}
                      aria-pressed={mode === option.mode}
                      data-testid={`dashboard-mode-${option.mode}`}
                      onClick={() => handleModeChange(option.mode)}>
                      {option.label}
                    </button>
                  ))}
                </div>
                <span className={st['mode-hint']}>{modeOption.hint}</span>
              </div>
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                key={mode}
                fields={searchFields}
                getSearchFieldsValue={getSearchValues}
                searchValues={filters}
                refetch={refetch}
                setSearchPage={setPage}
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
                      tileGroup={modeOption.tileGroup}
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
