// --- third-party packages ---
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useMemo
} from 'react';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { FaEye } from 'react-icons/fa';
import { SiMicrosoftexcel } from 'react-icons/si';
import { toast } from 'react-toastify';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import { CustomOverlay } from '@accounting/components/common/DataTable/TableHelpers';
import usePost from '@accounting/hooks/use-post.hook';
import {
  resolveDisplayCurrency,
  withCurrencyInFileName,
  withCurrencyInTitle
} from '@accounting/hooks/useDynamicCurrencyOptions';
import General from '@accounting/pages/reports/Details/General';
import formatTransaction from '@accounting/pages/reports/transactionHelper';
import useBranches from '@accounting/pages/reports/useBranches';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import {
  getFormattedFileName,
  isEmptyObject,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
import { postingKeyTypes } from '@accounting/utils/constants';
import { exportStyledXL } from '@accounting/utils/exportXL';
import amountFormatter from '@accounting/utils/other-text';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

const NarrationCell = ({ value }) => <CustomOverlay body={value} />;

const renderNarrationCell = ({ getValue }) => (
  <NarrationCell value={getValue()} />
);

// Shared by footerRows (page/grand totals) and handlePrintPDF's export
// footer (full grand total) - was independently duplicated in both places.
const formatDrCr = (dr, cr) => {
  const balance = parseFloat(dr || 0) - parseFloat(cr || 0);
  if (balance > 0) return `${amountFormatter(balance)} Dr.`;
  if (balance < 0) return `${amountFormatter(Math.abs(balance))} Cr.`;
  return '0.00';
};

const LedgerReportGeneralPreview = ({ params = {} }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [documentId, setDocumentId] = useState('');

  const [dataArr, setDataArr] = useState([]);
  const [apiData, setApiData] = useState({});

  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [columnFilters, setColumnFilters] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, filters, search) => {
    setColumnFilters(filters ?? []);
    setGlobalFilter(search ?? '');
  }, []);

  const reportRef = useRef();

  const { activeBranch } = useBranches();

  const queryParams = params;
  const selectedAccountType = parseInt(queryParams?.filteringAccountType) || 0;
  const referenceKey =
    selectedAccountType === postingKeyTypes.GL
      ? 'referenceNumber'
      : 'referenceCode';
  const getReferenceNumber = useCallback(
    (item) => item?.[referenceKey],
    [referenceKey]
  );

  const onSuccess = (message, data) => {
    const apiData = data?.details || [];
    setDataArr(apiData);
    setApiData(data);
  };

  useEffect(() => {
    setPageNumber(1);
    setPageSize(20);
  }, [params]);

  const onError = (errors) => {
    setDataArr([]);
    toast.error(errors.response.data.message);
  };

  const fetchAllDataForExport = async () => {
    if (isEmptyObject(queryParams)) return { data: {} };

    if (apiData?.totalRecords <= pageSize) {
      return { data: apiData };
    }

    const formData = {
      ...queryParams,
      documentTypeIds: queryParams?.documentTypeIds?.map((item) => item?.value),
      reconGlIds: queryParams?.reconGlIds?.map((item) => item?.value),
      branchIds: queryParams?.branchIds?.map((item) => item?.value),
      pageNumber: 1,
      pageSize: apiData?.totalRecords || 2000
    };

    const modelMappedData = mapFormToModel(
      formData,
      selectedAccountMapping.get(selectedAccountType)?.reqModel
    );

    const response = await accountingAxiosInstance.post(
      selectedAccountMapping.get(selectedAccountType)?.url,
      withoutEmptyValues({
        ...modelMappedData,
        referenceCode: modelMappedData?.referenceCode?.toString()
      })
    );

    const data = response?.data?.data;

    return { data };
  };

  const footerRows = useMemo(() => {
    if (!apiData) return [];

    const pageTotal = apiData.pageWiseTotalBalance || {};
    const grandTotal = apiData.grandTotalBalance || {};

    return [
      {
        referenceNumber: 'Sub Total: ',
        drAmount: amountFormatter(pageTotal?.drAmount) || '0.00',
        crAmount: amountFormatter(pageTotal?.crAmount) || '0.00',
        runningBalance: '',
        currentBal: formatDrCr(pageTotal?.drAmount, pageTotal?.crAmount),
        alignment: 'right'
      },
      {
        referenceNumber: 'Grand Total: ',
        drAmount: amountFormatter(grandTotal?.drAmount) || '0.00',
        crAmount: amountFormatter(grandTotal?.crAmount) || '0.00',
        runningBalance: '',
        currentBal: formatDrCr(grandTotal?.drAmount, grandTotal?.crAmount),
        alignment: 'right'
      }
    ];
  }, [apiData]);

  const mapFormToModel = (formData, reqModelTemplate) => {
    const result = {};

    for (const key in reqModelTemplate) {
      const val = formData[key];

      if (val === null || val === undefined || val === '') {
        result[key] = reqModelTemplate[key]; // use default
        continue;
      }
      if (typeof val === 'boolean') {
        result[key] = val;
      } else if (Array.isArray(val)) {
        result[key] = val;
      } else if (!isNaN(val)) {
        result[key] = parseInt(val, 10);
      } else {
        result[key] = val;
      }
    }

    return result;
  };

  const selectedAccountMapping = new Map([
    [
      postingKeyTypes?.Bank,
      {
        url: API.GetBankLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          bankAccountId: null,
          documentTypeIds: [],
          reconGlIds: [],
          branchIds: [],
          currencyCode: '',
          fromDate: '',
          toDate: '',
          remarks: '',
          dimensionItem: '',
          isWithRectifyingEntries: false
        },
        accountNameKey: 'accName',
        accountNumberKey: 'accNumber'
      }
    ],
    [
      postingKeyTypes?.Customer,
      {
        url: API.GetCustomerLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          customerId: null,
          documentTypeIds: [],
          referenceCode: null,
          reconGlIds: [],
          branchIds: [],
          currencyCode: '',
          fromDate: '',
          toDate: '',
          narration: '',
          dimensionItem: '',
          isWithRectifyingEntries: false,
          isWithUnposted: false
        },
        accountNameKey: 'customerName',
        accountNumberKey: 'accountNumber'
      }
    ],
    [
      postingKeyTypes?.GL,
      {
        url: API.GetLedgerReports,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          fromDate: '',
          toDate: '',
          chartOfAccountId: null,
          referenceCode: null,
          documentTypeIds: [],
          branchIds: [],
          currencyCode: '',
          oppositeAccountIds: null,
          accountType: null,
          narration: '',
          dimensionItem: '',
          isWithRectifyingEntries: false,
          isWithUnposted: false
        },
        accountNameKey: 'chartOfAccountName',
        accountNumberKey: 'chartOfAccountNumber'
      }
    ],
    [
      postingKeyTypes?.Vendor,
      {
        url: API.GetSupplierLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          supplierId: null,
          documentTypeIds: [],
          referenceCode: null,
          reconGlIds: [],
          branchIds: [],
          currencyCode: '',
          fromDate: '',
          toDate: '',
          narration: '',
          dimensionItem: '',
          isWithRectifyingEntries: false,
          isWithUnposted: false
        },
        accountNameKey: 'supplierName',
        accountNumberKey: 'accountNumber'
      }
    ],
    [
      postingKeyTypes?.Employee,
      {
        url: API.GetEmployeeLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          employeeId: null,
          documentTypeIds: [],
          referenceCode: null,
          reconGlIds: [],
          branchIds: [],
          currencyCode: '',
          fromDate: '',
          toDate: '',
          narration: '',
          dimensionItem: '',
          isWithRectifyingEntries: false,
          isWithUnposted: false
        },
        accountNameKey: 'employeeName',
        accountNumberKey: 'accountNumber'
      }
    ],
    [
      postingKeyTypes?.Feeder,
      {
        url: API.GetFeederLedgerReport,
        reqModel: {
          pageNumber: 1,
          pageSize: 20,
          feederId: null,
          documentTypeIds: [],
          referenceCode: null,
          reconGlIds: [],
          branchIds: [],
          currencyCode: '',
          fromDate: '',
          toDate: '',
          narration: '',
          dimensionItem: '',
          isWithRectifyingEntries: false,
          isWithUnposted: false
        },
        accountNameKey: 'feederName',
        accountNumberKey: 'accountNumber'
      }
    ]
  ]);

  const { mutate: filterPageWith, isLoading: ledgerDataLoading } = usePost(
    selectedAccountMapping.get(selectedAccountType)?.url,
    onSuccess,
    onError
  );

  useEffect(() => {
    if (!isEmptyObject(queryParams)) {
      const formData = {
        ...queryParams,
        documentTypeIds: queryParams?.documentTypeIds?.map(
          (item) => item?.value
        ),
        reconGlIds: queryParams?.reconGlIds?.map((item) => item?.value),
        branchIds: queryParams?.branchIds?.map((item) => item?.value),
        ...(queryParams?.oppositeAccountIds && {
          oppositeAccountIds: queryParams.oppositeAccountIds.map(
            (item) => item?.value
          )
        }),
        pageNumber,
        pageSize
      };

      const modelMappedData = mapFormToModel(
        formData,
        selectedAccountMapping.get(selectedAccountType)?.reqModel
      );

      filterPageWith(
        withoutEmptyValues({
          ...modelMappedData,
          referenceCode: modelMappedData?.referenceCode?.toString()
        })
      );
    }
  }, [queryParams, pageNumber, pageSize]);

  // The backend injects a synthetic "Opening Balance" anchor row (id: null)
  // into `details` - it isn't a real transaction, so `totalRecords`
  // deliberately doesn't count it. But the table renders every row in
  // `dataArr` (including it), so the pagination summary ("Showing X - Y of
  // Z") undercounts versus what's actually on screen unless this is added
  // back in for display purposes. Counted by filtering the whole array
  // (not just checking index 0) since nothing guarantees this row is always
  // first, or that there's ever only one.
  const openingBalanceRowCount =
    dataArr?.filter((row) => row?.id == null)?.length ?? 0;
  const displayTotalRecords =
    (apiData?.totalRecords ?? 1) + openingBalanceRowCount;

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'sl',
        size: 50,
        cell: ({ row }) => row.index + 1,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false
      },
      {
        header: 'Voucher Date',
        accessorKey: 'transactionDate',
        size: 100,
        cell: ({ getValue }) => `${dateFormatter(getValue()) || ''}`,
        filterFn: 'dateFilter',
        enableSorting: false
      },
      {
        header: 'Voucher No.',
        id: 'docNum',
        accessorKey: 'documentNumber',
        enableSorting: false,
        filterFn: 'customFilter'
      },
      {
        header: 'Recon GL',
        accessorKey: 'reconGlName',
        enableSorting: false,
        filterFn: 'customFilter'
      },
      {
        header: 'Narration',
        accessorKey: 'accName',
        enableSorting: false,
        filterFn: 'customFilter'
      },
      {
        header: 'Voucher Type',
        accessorKey: 'docTypeName',
        enableSorting: false,
        filterFn: 'customFilter'
      },
      {
        header: 'Reference Number',
        id: 'referenceNumber',
        accessorFn: getReferenceNumber,
        enableSorting: false,
        filterFn: 'customFilter'
      },
      {
        header: 'Dr. Amount',
        id: 'drAmount',
        enableSorting: false,
        accessorKey: 'drAmount',
        meta: {
          align: 'right'
        },
        filterFn: 'customFilter',
        cell: ({ getValue }) => amountFormatter(getValue())
      },
      {
        header: 'Cr. Amount',
        id: 'crAmount',
        enableSorting: false,
        accessorKey: 'crAmount',
        meta: {
          align: 'right'
        },
        filterFn: 'customFilter',
        cell: ({ getValue }) => amountFormatter(getValue())
      },
      {
        header: 'Current Balance',
        id: 'currentBal',
        enableSorting: false,
        accessorFn: (row) => {
          // Convert to number first
          const dr = Math.abs(parseFloat(row.drAmount)) || 0;
          const cr = Math.abs(parseFloat(row.crAmount)) || 0;
          return dr - cr;
        },
        cell: ({ getValue, row }) => {
          // Optional: format with comma / currency
          const value = getValue();
          const { amount, transactionType } = formatTransaction(
            row?.original?.['accTypeId'],
            value
          );
          return `${amount} ${transactionType}`;
        },
        meta: {
          align: 'right'
        },
        filterFn: 'customFilter'
      },
      {
        header: 'Cumulative Balance',
        accessorKey: 'runningBalance',
        enableSorting: false,
        cell: ({ getValue, row }) => {
          const { amount, transactionType } = formatTransaction(
            row?.original?.['accTypeId'],
            getValue()
          );
          return `${amount} ${transactionType}`;
        },
        meta: {
          align: 'right'
        },
        filterFn: 'customFilter'
      },
      // Currency column hidden on request - kept (commented) in all four
      // places it exists so the column can be restored as a set: here, the
      // Excel decoration, and the PDF header / data row / width.
      // {
      //   header: 'Curr',
      //   accessorKey: 'currency',
      //   size: 40,
      //   enableSorting: false,
      //   filterFn: 'customFilter',
      //   enableColumnFilter: false
      // },
      {
        header: 'Particular',
        accessorKey: 'narration',
        enableSorting: false,
        filterFn: 'customFilter',
        cell: renderNarrationCell
      }
    ],
    [getReferenceNumber]
  );

  const titleTextByAccountType = {
    [postingKeyTypes.GL]: 'General Ledger Report Details',
    [postingKeyTypes.Vendor]: 'Supplier Report Details',
    [postingKeyTypes.Employee]: 'Employee Report Details',
    [postingKeyTypes.Feeder]: 'Feeder Report Details'
  };
  const baseTitleText =
    titleTextByAccountType[selectedAccountType] || 'Customer Report Details';
  const displayCurrency = resolveDisplayCurrency(
    queryParams?.currencyCode,
    activeBranch?.currencyCode
  );
  const titleText = withCurrencyInTitle(baseTitleText, displayCurrency);
  const exportFileName = withCurrencyInFileName(baseTitleText, displayCurrency);

  // Mirrors each filterable column's own value (accessorKey or accessorFn)
  // so exports can be matched the same way DataTable matches them on screen.
  const columnValueGetters = {
    transactionDate: (item) => dateFormatter(item?.transactionDate),
    docNum: (item) => item?.documentNumber,
    reconGlName: (item) => item?.reconGlName,
    accName: (item) => item?.accName,
    docTypeName: (item) => item?.docTypeName,
    referenceNumber: getReferenceNumber,
    drAmount: (item) => item?.drAmount,
    crAmount: (item) => item?.crAmount,
    currentBal: (item) => {
      const dr = Math.abs(parseFloat(item?.drAmount)) || 0;
      const cr = Math.abs(parseFloat(item?.crAmount)) || 0;
      return dr - cr;
    },
    runningBalance: (item) => item?.runningBalance,
    currency: (item) => item?.currency,
    narration: (item) => item?.narration
  };

  const matchesColumnFilters = (item, filters) =>
    filters.every(({ id, value }) => {
      if (value === '' || value === undefined || value === null) return true;
      const getValue = columnValueGetters[id];
      if (!getValue) return true;
      const itemValue = getValue(item);
      if (typeof itemValue === 'boolean')
        return String(itemValue) === String(value);
      return itemValue
        ?.toString()
        .toLowerCase()
        .includes(String(value).trim().toLowerCase());
    });

  const globalSearchableGetters = Object.values(columnValueGetters);

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableGetters.some((getValue) =>
      getValue(item)?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  const matchesExportFilters = (item) =>
    matchesColumnFilters(item, columnFilters) &&
    matchesGlobalFilter(item, globalFilter);

  const subTitleAccNumber = `Account No: ${queryParams?.[selectedAccountMapping.get(selectedAccountType)?.accountNumberKey] || ''}`;
  const subTitleAccName = `Account Name: ${queryParams?.[selectedAccountMapping.get(selectedAccountType)?.accountNameKey] || ''}`;
  const subTitleDateRange = `Date Range: ${dateFormatter(queryParams?.fromDate) || ''} - ${dateFormatter(queryParams?.toDate) || ''}`;

  const handleExportExcel = async () => {
    setIsLoading(true);
    try {
      const { data } = await fetchAllDataForExport();
      const allData = data?.details || [];

      const transformProperties = (obj) => {
        const dr = Math.abs(parseFloat(obj.drAmount)) || 0;
        const cr = Math.abs(parseFloat(obj.crAmount)) || 0;
        const currentBalanceValue = dr - cr;

        const { amount: currentAmt, transactionType: currentType } =
          formatTransaction(obj.accTypeId, currentBalanceValue);
        const { amount: runAmt, transactionType: runType } = formatTransaction(
          obj.accTypeId,
          obj.runningBalance
        );

        return {
          transactionDate: obj.transactionDate
            ? dateFormatter(obj.transactionDate)
            : '',
          documentNumber: obj.documentNumber || '',
          reconGlName: obj.reconGlName || '',
          accName: obj.accName || '',
          docTypeName: obj.docTypeName || '',
          referenceNumber: getReferenceNumber(obj) || '',
          drAmount: dr,
          crAmount: cr,
          currentBal: currentAmt,
          currentType,
          runningBalance: runAmt,
          cumulativeType: runType,
          currency: obj.currency || '',
          narration: obj.narration || ''
        };
      };

      const excelData = allData
        ?.filter(matchesExportFilters)
        ?.map(transformProperties);
      const grandTotal = data.grandTotalBalance || {};

      const grandTotalRow = {
        transactionDate: '',
        documentNumber: '',
        accName: '',
        docTypeName: '',
        referenceNumber: 'Grand Total: ',
        drAmount: Math.abs(parseFloat(grandTotal?.drAmount)),
        crAmount: Math.abs(parseFloat(grandTotal?.crAmount)),
        currentBal: Math.abs(parseFloat(grandTotal?.currentAmount)),
        currentType: parseFloat(grandTotal?.currentAmount) >= 0 ? 'Dr.' : 'Cr.',
        runningBalance: '',
        cumulativeType: '',
        currency: '',
        narration: ''
      };

      // Column definitions for Excel export
      const decoration = [
        { key: 'transactionDate', label: 'Voucher Date', width: 15 },
        { key: 'documentNumber', label: 'Voucher No', width: 20 },
        { key: 'reconGlName', label: 'Recon GL', width: 20 },
        // Same position as on screen (after Recon GL). The row objects built by
        // transformProperties already carried `accName`; only this column
        // definition was missing, so the value was being dropped on export.
        { key: 'accName', label: 'Narration', width: 30 },
        { key: 'docTypeName', label: 'Voucher Type', width: 15 },
        {
          key: 'referenceNumber',
          label: 'Reference Number',
          width: 20,
          extra: {
            align: 'right'
          }
        },
        {
          key: 'drAmount',
          label: 'Dr. Amount',
          width: 30,
          format: '#,##0.00',
          align: 'right'
        },
        {
          key: 'crAmount',
          label: 'Cr. Amount',
          width: 30,
          format: '#,##0.00',
          align: 'right'
        },
        {
          key: 'currentBal',
          label: 'Current Balance',
          width: 30,
          format: '#,##0.00',
          align: 'right'
        },
        { key: 'currentType', label: ' ' },
        {
          key: 'runningBalance',
          label: 'Cumulative Balance',
          width: 30,
          format: '#,##0.00',
          align: 'right'
        },
        { key: 'cumulativeType', label: ' ' },
        // { key: 'currency', label: 'Curr' },
        { key: 'narration', label: 'Particular', width: 80 }
      ];

      const topHeaders = [
        [
          {
            title: titleText,
            colspan: decoration.length,
            align: 'center',
            fontSize: 14,
            bold: true
          }
        ],
        [
          {
            title: `${subTitleAccNumber}    |    ${subTitleAccName}    |    ${subTitleDateRange}`,
            colspan: decoration.length,
            align: 'center',
            fontSize: 10
          }
        ],
        []
      ];

      await exportStyledXL({
        topHeaders,
        treeData: excelData,
        filename: getFormattedFileName(exportFileName),
        decorationStyle: decoration,
        extraRow: [grandTotalRow],
        setIsLoading
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to export Excel');
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDFTableBody = (dataArr, footerRows) => {
    // Table header
    const tableColumns = [
      {
        text: 'Voucher Date',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Voucher No',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Recon GL',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Narration',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Voucher Type',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Reference Number',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Dr Amount',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Cr Amount',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Current Balance',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      {
        text: 'Cumulative Balance',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      },
      // {
      //   text: 'Curr',
      //   bold: true,
      //   alignment: 'center',
      //   fillColor: REPORT_PRIMARY_BG,
      //   color: REPORT_PRIMARY_TEXT
      // },
      {
        text: 'Particular',
        bold: true,
        alignment: 'center',
        fillColor: REPORT_PRIMARY_BG,
        color: REPORT_PRIMARY_TEXT
      }
    ];

    // Data rows
    const tableRows = dataArr.map((item) => {
      const dr = Math.abs(parseFloat(item.drAmount)) || 0;
      const cr = Math.abs(parseFloat(item.crAmount)) || 0;
      const currentBalanceValue = dr - cr;

      const { amount: formattedAmount, transactionType } = formatTransaction(
        item.accTypeId,
        currentBalanceValue
      );
      const { transactionType: runType, amount: runAmount } = formatTransaction(
        item.accTypeId,
        item.runningBalance
      );

      return [
        {
          text: dateFormatter(item.transactionDate) || '',
          alignment: 'center'
        },
        { text: item.documentNumber || '', alignment: 'center' },
        { text: item.reconGlName || '', alignment: 'left' },
        { text: item.accName || '', alignment: 'left' },
        { text: item.docTypeName || '', alignment: 'center' },
        { text: getReferenceNumber(item) || '', alignment: 'center' },
        {
          text: item.drAmount ? amountFormatter(Number(item.drAmount)) : '0.00',
          alignment: 'right'
        },
        {
          text: item.crAmount ? amountFormatter(Number(item.crAmount)) : '0.00',
          alignment: 'right'
        },
        { text: `${formattedAmount} ${transactionType}`, alignment: 'right' },
        {
          text: runAmount ? `${runAmount} ${runType}` : '',
          alignment: 'right'
        },
        // { text: item.currency || '', alignment: 'center' },
        { text: item.narration || '', alignment: 'left' }
      ];
    });

    const grandTotalRow = [
      {
        // colSpan bumped 6 -> 7 (and one more filler `{}` below) because the
        // new Particular column falls INSIDE this spanned region. Keeping the
        // span in step is what stops the Dr/Cr/Balance cells after it shifting
        // one column to the right.
        text: footerRows[0].referenceNumber,
        colSpan: 7,
        alignment: 'right',
        bold: true
      },
      {},
      {},
      {},
      {},
      {},
      { text: footerRows[0].drAmount, alignment: 'right', bold: true },
      { text: footerRows[0].crAmount, alignment: 'right', bold: true },
      { text: footerRows[0].currentBal, alignment: 'right', bold: true },
      { text: '', alignment: 'right' },
      // { text: '', alignment: 'center' }, // was the Curr column
      { text: '', alignment: 'left' }
    ];

    return [tableColumns, ...tableRows, grandTotalRow];
  };

  const handlePrintPDF = async (print = false) => {
    setIsLoading(true);
    try {
      const { data } = await fetchAllDataForExport();
      const allData = (data?.details || []).filter(matchesExportFilters);

      const totalDr = allData.reduce(
        (sum, t) => sum + Math.abs(parseFloat(t.drAmount) || 0),
        0
      );
      const totalCr = allData.reduce(
        (sum, t) => sum + Math.abs(parseFloat(t.crAmount) || 0),
        0
      );

      const fullFooterRows = [
        {
          referenceNumber: 'Grand Total: ',
          drAmount: amountFormatter(totalDr),
          crAmount: amountFormatter(totalCr),

          currentBal: formatDrCr(totalDr, totalCr),
          alignment: 'right'
        }
      ];

      const tableBody = generatePDFTableBody(allData, fullFooterRows);

      const docDef = createDocDef(
        {
          // Reverted to landscape - even after rebalancing column widths by
          // content, this 12-column report still overflowed portrait's page
          // width (visible content ran off the right edge). Kept landscape.
          pageOrientation: 'landscape',
          content: [
            {
              fontSize: 8,
              table: {
                widths: [70, 70, '*', '*', '*', 60, 60, 60],
                body: [
                  [
                    {
                      text: titleText,
                      colSpan: 8,
                      alignment: 'center',
                      style: 'header'
                    },
                    {},
                    {},
                    {},
                    {},
                    {},
                    {},
                    {}
                  ],
                  [
                    {
                      text: subTitleAccNumber,
                      alignment: 'left',
                      colSpan: 2
                    },
                    {},
                    {
                      text: subTitleAccName,
                      alignment: 'center',
                      colSpan: 3
                    },
                    {},
                    {},
                    {
                      text: subTitleDateRange,
                      alignment: 'right',
                      colSpan: 3
                    },
                    {},
                    {}
                  ]
                ]
              },
              layout: {
                hLineColor: (i, node) =>
                  i === 0 || i === node.table.body.length ? 'black' : 'gray',
                vLineColor: (i, node) =>
                  i === 0 || i === node.table.widths.length ? 'black' : 'gray'
              }
            },
            { text: '.', color: '#fff' },
            {
              fontSize: 8,
              table: {
                headerRows: 1,
                // 11 entries - must match the tableColumns header count. The
                // 4th slot is the Particular (accName) column added after
                // Recon GL. Was 12 before the Curr column (width 20, between
                // Cumulative Balance and Particular) was commented out.
                widths: [40, 40, 50, 50, '*', '*', 60, 60, 70, 70, 100],
                body: tableBody
              },
              layout: { hLineColor: 'gray', vLineColor: 'gray' }
            }
          ]
        },
        titleText
      );

      if (print) printPDFprint(docDef);
      else printPDF(docDef, exportFileName);
    } catch (err) {
      toast.error(err?.message || 'Failed to print PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const actionIcons = [
    {
      icon: <FaEye color="white" size={14} />,
      handler: (item) => {
        setDocumentId(item?.moduleWiseTransactionId);
        setShow(true);
      },
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: ({ original: item = {} }) =>
        Boolean(item?.moduleWiseTransactionId)
    }
  ];

  return (
    <>
      {!isEmptyObject(queryParams) ? (
        <div className="bg-white rounded">
          <div className="d-flex justify-content-end gap-2 mb-2 me-3">
            <CommonTooltip text={'Print'}>
              <button
                onClick={() => handlePrintPDF(true)}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsPrinter className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'PDF'}>
              <button
                onClick={() => handlePrintPDF()}
                className={`btn btn-success shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <BsFiletypePdf className="fs-3" />
              </button>
            </CommonTooltip>

            <CommonTooltip text={'Excel'}>
              <button
                onClick={handleExportExcel}
                className={`btn btn-info shadow sharp me-1`}
                disabled={isLoading || ledgerDataLoading}>
                <SiMicrosoftexcel className="fs-3" />
              </button>
            </CommonTooltip>
          </div>

          <div ref={reportRef} className="bg-white rounded px-3 py-4">
            <Table className=" table-hover table-responsive">
              <thead className="thead-white "></thead>
              <thead>
                <tr className="fs-4 fw-bold text-center">
                  <td colSpan={3} className="text-center">
                    {titleText}
                  </td>
                </tr>

                <tr>
                  <td className="p-2 text-start" style={{ width: '33.33%' }}>
                    {subTitleAccNumber}
                  </td>
                  <td className="p-2 text-center" style={{ width: '33.33%' }}>
                    {subTitleAccName}
                  </td>
                  <td className="p-2 text-end" style={{ width: '33.33%' }}>
                    {subTitleDateRange}{' '}
                  </td>
                </tr>
              </thead>
            </Table>

            <DataTable
              isLoading={ledgerDataLoading}
              columns={columns}
              data={dataArr ?? []}
              footerRows={footerRows}
              actionIcons={actionIcons}
              isHeaderSticky={true}
              isFooterSticky={true}
              page={pageNumber}
              setPage={setPageNumber}
              size={pageSize}
              setSize={setPageSize}
              totalPages={apiData?.totalPages ?? 1}
              totalRecords={displayTotalRecords}
              canPaginate={true}
              onFilteredDataChange={handleFilteredDataChange}
            />
          </div>
        </div>
      ) : (
        <div className="alert alert-info" role="alert">
          <p className="m-0 text-success text-center fs-5">
            Please filter to view <strong>report</strong> data
          </p>
        </div>
      )}
      {!!documentId && (
        <General
          show={show}
          handleClose={handleClose}
          id={documentId}
          // General itself omits this when it matches the active branch's
          // currency (see toReportPayloadCurrency) - same pattern used by
          // TransactionReportPreview.jsx.
          currencyCode={queryParams?.currencyCode}
        />
      )}
    </>
  );
};

export default LedgerReportGeneralPreview;
