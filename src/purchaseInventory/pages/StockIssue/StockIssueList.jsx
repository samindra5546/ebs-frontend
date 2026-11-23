// --- third-party packages ---
import React, { useEffect, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { BsFiletypePdf } from 'react-icons/bs';
import {
  MdDelete,
  MdEdit,
  MdRemoveRedEye,
  MdOutlineOutbox,
  MdPendingActions
} from 'react-icons/md';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useNavigate } from 'react-router-dom';

// --- @purchaseInventory module ---
import { API } from '@purchaseInventory/api/purchaseInventoryEndPoints';
import useDelete from '@purchaseInventory/hooks/use-delete';
import useGET from '@purchaseInventory/hooks/use-get.hook';
import useDocumentWorkflowAction, {
  isDraftDocument
} from '@purchaseInventory/hooks/useDocumentWorkflowAction';
import { BREADCRUMB_TEXT } from '@purchaseInventory/Utils/breadcrumbText';
import { validateDateRange } from '@purchaseInventory/Utils/documentFormHelpers';
import { renderDate } from '@purchaseInventory/Utils/listRenderers';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonCardHeader from '@accounting/components/common/CommonCardHeader';
import CommonFilterFields from '@accounting/components/common/CommonFilterFields';
import CommonTable from '@accounting/components/common/CommonTable';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import useIsSearching from '@accounting/hooks/useIsSearching';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { notifyError, notifySuccess } from '@accounting/utils/customToast';
import { exportStyledXL } from '@accounting/utils/exportXL';
import formatDate from '@accounting/utils/formatDate';
import { checkForConfirmation } from '@accounting/utils/other-text';

// --- local ---
import {
  PENDING_REQUISITION_HEADINGS,
  STOCK_ISSUE_EXCEL_COLUMNS,
  STOCK_ISSUE_LIST_HEADINGS,
  STOCK_ISSUE_PDF_COLUMN_WIDTHS,
  STOCK_ISSUE_PDF_HEADER,
  getStockIssueSearchFields,
  toStockIssuePdfRow
} from './stockIssueSetup.constants';

const TAB = { PENDING: 'pending', ISSUED: 'issued' };

const StockIssueList = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(TAB.PENDING);
  const isPendingTab = activeTab === TAB.PENDING;

  const {
    hasViewPermission,
    hasAddPermission,
    hasUpdatePermission,
    hasDeletePermission,
    hasDownloadPermission
  } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, LIST } = BREADCRUMB_TEXT.stockIssue;

  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [excelLoading, setExcelLoading] = useState(false);

  useEffect(() => {
    if (!searchLayout) {
      setSearchValues({});
      setPage(1);
    }
  }, [searchLayout]);

  const handleSearchFieldsValue = (payload) => {
    const rangeError = validateDateRange(payload?.fromDate, payload?.toDate);

    if (rangeError) {
      notifyError(rangeError);
      return;
    }

    // Date pickers hand back Date objects; the API expects the serialised form.
    setSearchValues({
      ...payload,
      ...(payload?.fromDate ? { fromDate: formatDate(payload.fromDate) } : {}),
      ...(payload?.toDate ? { toDate: formatDate(payload.toDate) } : {})
    });
  };

  const isSearching = useIsSearching(searchValues);

  const { data: warehouseRes } = useGET(
    API.DROPDOWN_WAREHOUSE,
    null,
    hasViewPermission
  );

  const { data: departmentRes } = useAccountingGET(
    ACCOUNTING_API.GetDropdownForDepartmentSetup,
    null,
    hasViewPermission
  );

  const { data: requisitionRes } = useGET(
    API.MR_DROPDOWN_STOCK_ISSUE,
    null,
    hasViewPermission
  );

  const { data: statusRes } = useGET(
    API.STATUS_DROPDOWN_STOCK_ISSUE,
    null,
    hasViewPermission
  );

  const warehouseOptions = warehouseRes?.data ?? [];
  const departmentOptions = departmentRes?.data ?? [];
  const requisitionOptions = requisitionRes?.data ?? [];
  const statusOptions = statusRes?.data ?? [];

  // Previous single list (MaterialIssue/GetAll), replaced by the two tabs below.
  // const { data, isLoading, refetch } = useGET(
  //   `${API.LIST_STOCK_ISSUE}?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
  //   searchValues,
  //   hasViewPermission
  // );

  const pageQuery = `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`;

  const {
    data: pendingData,
    isLoading: pendingLoading,
    refetch: refetchPending
  } = useGET(
    `${API.PENDING_STOCK_REQUISITIONS_STOCK_ISSUE}${pageQuery}`,
    searchValues,
    hasViewPermission && isPendingTab
  );

  const {
    data: issuedData,
    isLoading: issuedLoading,
    refetch: refetchIssued
  } = useGET(
    `${API.ISSUED_STOCK_ISSUES_STOCK_ISSUE}${pageQuery}`,
    searchValues,
    hasViewPermission && !isPendingTab
  );

  const data = isPendingTab ? pendingData : issuedData;
  // A disabled query reports isLoading while it has no data, so only the
  // active tab's flag counts.
  const isLoading = isPendingTab ? pendingLoading : issuedLoading;
  const refetch = isPendingTab ? refetchPending : refetchIssued;

  const handleTabChange = (key) => {
    setActiveTab(key);
    setPage(1);
  };

  const handleAddBtn = () => {
    navigate('create', { state: { data: {}, mode: 'create' } });
  };

  const handleView = (row) => {
    navigate('update', { state: { data: row, mode: 'view' } });
  };

  const handleEdit = (row) => {
    navigate('update', { state: { data: row, mode: 'update' } });
  };

  const onDeleteSuccess = (message) => {
    notifySuccess(message || 'Stock Issue deleted successfully');
    refetch();
  };

  const onDeleteError = (error) => {
    notifyError(
      error?.response?.data?.message || 'Failed to delete Stock Issue'
    );
  };

  const { mutate: deleteStockIssue } = useDelete(
    API.DEL_STOCK_ISSUE,
    onDeleteSuccess,
    onDeleteError
  );

  const handleDelete = async (row) => {
    if (!row?.id) return;

    const confirmed = await checkForConfirmation({
      msg: `Deleting "${row?.miNo}", you won't be able to revert this!`,
      isWarning: true
    });

    if (confirmed) deleteStockIssue(row.id);
  };

  const { run: issueStockIssue, isLoading: issueInProgress } =
    useDocumentWorkflowAction({
      endpoint: API.ISSUE_STOCK_ISSUE,
      actionLabel: 'Issue',
      pastTenseLabel: 'issued',
      documentLabel: 'Stock Issue',
      onSuccess: refetch
    });

  const handleIssue = (row) =>
    issueStockIssue({ id: row?.id, documentNo: row?.miNo });

  const pendingActionIcons = [
    {
      icon: <MdPendingActions color="white" size={16} />,
      handler: (row) => navigate(`requisition/${row?.requisitionId}`),
      bgColor: 'btn-warning',
      tooltip: 'Pending',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    }
  ];

  const actionIcons = [
    {
      icon: <MdRemoveRedEye color="white" size={16} />,
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View,
      isShow: () => hasViewPermission
    },
    {
      icon: <MdEdit color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-warning',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission
    },
    {
      icon: <MdDelete color="white" size={16} />,
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete,
      isShow: () => hasDeletePermission
    },
    {
      icon: <MdOutlineOutbox color="white" size={16} />,
      handler: handleIssue,
      bgColor: 'btn-info',
      tooltip: 'Issue',
      componentCode: AccountingComponentCode.Update,
      isShow: () => hasUpdatePermission,
      // Only a draft can be issued, and never twice concurrently.
      disableHandler: (row) =>
        issueInProgress || !isDraftDocument(row?.statusName)
    }
  ];

  const searchFields = getStockIssueSearchFields({
    warehouseOptions,
    departmentOptions,
    requisitionOptions,
    statusOptions
  });

  // Exports mirror the rows currently on screen — this list is server-paginated,
  // so that is the page the user is looking at, not the whole result set.
  const reportRows = data?.data?.data ?? [];

  const printPdf = () => {
    const header = STOCK_ISSUE_PDF_HEADER.map((text) => ({
      text,
      bold: true,
      fillColor: '#eeeeee'
    }));

    const docDef = createDocDef(
      {
        pageOrientation: 'landscape',
        content: [
          { text: LIST, style: 'header', alignment: 'center' },
          {
            fontSize: 8,
            table: {
              headerRows: 1,
              widths: STOCK_ISSUE_PDF_COLUMN_WIDTHS,
              body: [header, ...reportRows.map(toStockIssuePdfRow)]
            },
            layout: { hLineColor: 'gray', vLineColor: 'gray' }
          }
        ]
      },
      LIST
    );

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${LIST}.pdf`);
  };

  const handleExportExcel = () => {
    // `totalAmount` arrives as a string ("2500.00"); exportStyledXL applies the
    // numeric format but never coerces, so it would land as un-summable text.
    const numericKeys = STOCK_ISSUE_EXCEL_COLUMNS.filter(
      (column) => column.format
    ).map((column) => column.key);

    const rows = reportRows.map((row) => ({
      ...row,
      issueDate: renderDate(row?.issueDate),
      ...Object.fromEntries(
        numericKeys.map((key) => {
          const numeric = parseFloat(
            String(row?.[key] ?? '').replace(/,/g, '')
          );
          return [key, Number.isFinite(numeric) ? numeric : 0];
        })
      )
    }));

    exportStyledXL({
      treeData: rows,
      filename: LIST,
      decorationStyle: STOCK_ISSUE_EXCEL_COLUMNS,
      topHeaders: [
        [
          {
            title: LIST,
            colspan: STOCK_ISSUE_EXCEL_COLUMNS.length,
            align: 'center',
            fontSize: 12,
            bold: true
          }
        ],
        []
      ],
      setIsLoading: setExcelLoading
    });
  };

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

            {hasDownloadPermission && !isPendingTab && (
              <div className="d-flex justify-content-end gap-2 mt-3 me-3">
                <CommonTooltip text={'PDF'}>
                  <button
                    type="button"
                    onClick={printPdf}
                    className="btn btn-success shadow sharp me-1"
                    disabled={isLoading || reportRows.length === 0}>
                    <BsFiletypePdf className="fs-3" />
                  </button>
                </CommonTooltip>

                <CommonTooltip text={'Excel'}>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="btn btn-info shadow sharp me-1"
                    disabled={
                      isLoading || excelLoading || reportRows.length === 0
                    }>
                    <SiMicrosoftexcel className="fs-3" />
                  </button>
                </CommonTooltip>
              </div>
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={handleSearchFieldsValue}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <Tabs
                activeKey={activeTab}
                onSelect={handleTabChange}
                className="mb-3">
                <Tab eventKey={TAB.PENDING} title="Pending" />
                <Tab eventKey={TAB.ISSUED} title="Issued" />
              </Tabs>

              {hasViewPermission ? (
                <CommonTable
                  headings={
                    isPendingTab
                      ? PENDING_REQUISITION_HEADINGS
                      : STOCK_ISSUE_LIST_HEADINGS
                  }
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={isPendingTab ? pendingActionIcons : actionIcons}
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
    </>
  );
};

export default StockIssueList;
