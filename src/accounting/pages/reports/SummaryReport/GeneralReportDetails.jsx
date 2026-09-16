import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import GeneralFilters from '@accounting/pages/reports/FilterComponents/GeneralFilters';
import {
  getFormattedFileName,
  isEmptyObject
} from '@accounting/utils/commonFunc';
import { API } from '@accounting/api/endpoints';
import useGET from '@accounting/hooks/use-get.hook';
import formatDate from '@accounting/utils/formatDate';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import { useSearchParams } from 'react-router-dom';
import useReportNavigation from '@accounting/hooks/useReportNavigation';
import usePost from '@accounting/hooks/use-post.hook';
import amountFormatter from '@accounting/utils/other-text';
import formatTransaction from '../transactionHelper';
import { FaList, FaRegListAlt } from 'react-icons/fa';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { SiMicrosoftexcel } from 'react-icons/si';
import DataTable from '@accounting/components/common/DataTable/DataTable';
import accountingAxiosInstance from '@accounting/utils/accountingAxiosInstance';
import { exportStyledXL } from '@accounting/utils/exportXL';
import { getActiveBranch } from '@/utilities/localStorage';

const GeneralReportDetails = ({ titleText = '', postingKeyType = 1 }) => {
  const {
    myFilters: indicatorWiseReportFilter,
    rowIdentity: comeBackIdentity,
    navigateTo
  } = useReportNavigation('indicatorWiseReportFilter');

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isExcelDownloading, setIsExcelDownloading] = useState(false);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [tableRows, setTableRows] = useState({
    totalPages: 1,
    totalRecords: 1,
    grandTotalBalance: {},
    pageWiseBalance: {},
    data: []
  });

  const [selectedGLindicator, setSelectedGLindicator] = useState(null);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [params, setParams] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');

  const handleFilteredDataChange = useCallback((_data, _filters, search) => {
    setGlobalFilter(search ?? '');
  }, []);

  // No column defines a filterFn here (showColFilter is also false), so the
  // only live filter on this page is the global "Search all columns..." box.
  // Both the PDF row source (tableRows.data) and the Excel export source
  // (allData.records, from getAllData()) share this same raw row shape.
  const globalSearchableKeys = [
    'accountNumber',
    'accountName',
    'openingBalance',
    'debitAmount',
    'creditAmount',
    'closingBalance'
  ];

  const matchesGlobalFilter = (item, search) => {
    if (!search?.trim()) return true;
    const lowerSearch = search.trim().toLowerCase();
    return globalSearchableKeys.some((key) =>
      item?.[key]?.toString().toLowerCase().includes(lowerSearch)
    );
  };

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const generalType = useMemo(
    () => ({
      1: {
        dropDownListEndPoint: API.SUPPLIER_DD,
        forwardPath: '/supplier-ledger',
        balancePath: '/supplier-wise-balance',
        tableLabel: 'Supplier Name',
        filterSelectionLabel: 'Suppliers',
        filterKey: 'supplierLedgerFilter',
        balanceFilterKey: 'supplierWiseBalanceFilter'
      },
      2: {
        dropDownListEndPoint: API.CUSTOMER_DD,
        forwardPath: '/customer-ledger',
        balancePath: '/customer-wise-balance',
        tableLabel: 'Customer Name',
        filterSelectionLabel: 'Customers',
        filterKey: 'customerLedgerFilter',
        balanceFilterKey: 'customerWiseBalanceFilter'
      },
      3: {
        dropDownListEndPoint: API.DROPDOWN_ACCOUNT,
        forwardPath: '/bank-ledger',
        tableLabel: 'Account Name',
        filterSelectionLabel: 'Account',
        filterKey: 'bankLedgerFilter'
      },
      // No `forwardPath`/`filterKey`: there is no Employee Ledger report, so
      // the Ledger action stays hidden for this type (see actionIcons below).
      // The Activity action does apply - it drills into Employee Activity.
      6: {
        dropDownListEndPoint: API.EMPLOYEE_DD,
        balancePath: '/employee-wise-balance',
        tableLabel: 'Employee Name',
        filterSelectionLabel: 'Employees',
        balanceFilterKey: 'employeeWiseBalanceFilter'
      },
      // Same shape as Employee: no Feeder Ledger report, so no
      // `forwardPath`/`filterKey` and the Ledger action stays hidden.
      // `balancePath`/`balanceFilterKey` are held back until the Feeder
      // Activity Report is actually implemented - the Activity action is gated
      // on `balancePath` existing, so uncommenting these two lines is all that
      // is needed to switch the drill-down on (see FeederWiseBalance.jsx).
      7: {
        dropDownListEndPoint: API.FEEDER_DD,
        // balancePath: '/feeder-wise-balance',
        // balanceFilterKey: 'feederWiseBalanceFilter',
        tableLabel: 'Feeder Name',
        filterSelectionLabel: 'Feeders'
      }
    }),
    []
  );

  const tableColumns = [
    { label: 'Code', key: 'accountNumber', value: '' },
    {
      label: generalType?.[postingKeyType]?.tableLabel,
      key: 'accountName'
    },
    {
      label: 'Opening Balance',
      key: 'openingBalance',
      value: '',
      className: 'text-end',
      render: (value, row) => {
        const { amount, transactionType } = formatTransaction(
          row?.accTypeId,
          value
        );
        return `${amount || '0.00'} ${transactionType}`;

        // formatTransaction(row?.accTypeId, value).amount || '0.00'
      }
    },
    {
      label: 'Dr. Amount',
      key: 'debitAmount',
      value: '',
      className: 'text-end',
      render: (value) => amountFormatter(Math.abs(value))
    },
    {
      label: 'Cr. Amount',
      key: 'creditAmount',
      value: '',
      className: 'text-end',
      render: (value) => amountFormatter(Math.abs(value))
    },
    {
      label: 'Closing Balance',
      key: 'closingBalance',
      value: '',
      className: 'text-end',
      render: (value, row) => {
        const { amount, transactionType } = formatTransaction(
          row?.accTypeId,
          value
        );
        return `${amount || '0.00'} ${transactionType}`;

        // formatTransaction(row?.accTypeId, value).amount || '0.00'
      }
    }
  ];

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
      { header: 'Code', accessorKey: 'accountNumber' },
      {
        header: generalType?.[postingKeyType]?.tableLabel,
        accessorKey: 'accountName'
      },
      {
        header: 'Opening Balance',
        accessorKey: 'openingBalance',
        cell: ({ getValue, row }) => {
          const { amount, transactionType } = formatTransaction(
            row?.original?.accTypeId,
            getValue()
          );
          return `${amount || '0.00'} ${transactionType}`;
        },
        meta: {
          align: 'right'
        }
      },
      {
        header: 'Dr. Amount',
        accessorKey: 'debitAmount',
        cell: ({ getValue }) => amountFormatter(Math.abs(getValue())),
        meta: {
          align: 'right'
        }
      },
      {
        header: 'Cr. Amount',
        accessorKey: 'creditAmount',
        cell: ({ getValue }) => amountFormatter(Math.abs(getValue())),
        meta: {
          align: 'right'
        }
      },
      {
        header: 'Closing Balance',
        accessorKey: 'closingBalance',
        cell: ({ getValue, row }) => {
          const { amount, transactionType } = formatTransaction(
            row?.original?.accTypeId,
            getValue()
          );
          return `${amount || '0.00'} ${transactionType}`;
        },
        meta: {
          align: 'right'
        }
      }
    ],
    [page, size, generalType, postingKeyType]
  );

  const { data: GeneralTypeListRawData } = useGET(
    `${generalType?.[postingKeyType]?.dropDownListEndPoint}?reconGlId=${selectedGLindicator}`,
    null,
    !!selectedGLindicator
  );

  const GeneralTypeDropDown = useMemo(() => {
    return (
      GeneralTypeListRawData?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [GeneralTypeListRawData]);

  const activeBranch = getActiveBranch();

  const { data: reconGLList } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${postingKeyType}&branchIds=${activeBranch?.branchId}`,
    null,
    !!activeBranch?.branchId
  );

  const TransactionTypeDropDown = useMemo(() => {
    return (
      reconGLList?.data?.map((item) => ({
        ...item,
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        statementType: item?.statementType
      })) ?? []
    );
  }, [reconGLList]);

  const filterSection = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      fields: [
        {
          type: 'searchableDropdown',
          name: 'reconGlId',
          label: 'Recon GL',
          required: true,
          options: TransactionTypeDropDown,
          floatingLabel: true,
          isClearable: true,
          dataLabel: 'label',
          dataValue: 'value'
        },
        {
          type: 'searchableMultiselectDropdown',
          name: 'accountIds',
          label: generalType?.[postingKeyType]?.filterSelectionLabel,
          options: GeneralTypeDropDown,
          required: true,
          floatingLabel: true
        },
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
        }
      ]
    },
    // {
    //   id: 2,
    //   name: 'coaInfo',
    //   title: 'Chart of Accounts Information',
    //   showLegend: true,
    //   fields: [
    //     {
    //       type: 'text',
    //       name: 'coaName',
    //       label: 'Account Name',
    //       required: false,
    //       disabled: true,
    //       floatingLabel: true,
    //       placeholder: 'Select GL Indicator'
    //     },
    //     {
    //       type: 'text',
    //       name: 'coaNumber',
    //       label: 'Account Number',
    //       required: false,
    //       disabled: true,
    //       floatingLabel: true,
    //       placeholder: 'Select GL Indicator'
    //     }
    //   ]
    // },
    {
      id: 3,
      name: 'generalInfo3',
      title: 'Date Range',
      showLegend: true,
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
          // noBottomMargin: true
        }
      ]
    }
  ];

  const onSuccess = (message, data) => {
    setTableRows({
      grandTotalBalance: data?.data?.grandTotalBalance || {},
      pageWiseBalance: data?.data?.pageWiseBalance || {},
      data: data?.data?.accountWiseBalanceDetails || [],
      totalPages: data?.totalPages || 1,
      totalRecords: data?.totalRecords || 1
    });

    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    API.ReconGlWiseBalance,
    onSuccess
  );

  useEffect(() => {
    if (!isEmptyObject(params)) filterPageWith(params);
  }, [params]);

  useEffect(() => {
    if (!isEmptyObject(indicatorWiseReportFilter)) {
      setParams(indicatorWiseReportFilter);
      setPage(indicatorWiseReportFilter?.pageNumber);
      setSize(indicatorWiseReportFilter?.pageSize);
      setSelectedGLindicator(indicatorWiseReportFilter?.reconGlId);
    }
  }, [indicatorWiseReportFilter]);

  const [queryParams] = useSearchParams();
  useEffect(() => {
    const encoded = queryParams.get('data');
    const parsed = JSON.parse(decodeURIComponent(encoded));

    if (!isEmptyObject(parsed)) {
      setParams(parsed);
      setPage(parsed?.pageNumber);
      setSize(parsed?.pageSize);
      setSelectedGLindicator(parsed?.reconGlId);
    }
  }, [queryParams]);

  const setQuery = (searchParam) => {
    const {
      fromDate = '',
      toDate = '',
      accountIds = [],
      reconGlId = '',
      statementType = '',
      isIgnoreZero = true,
      coaName = '',
      coaNumber = ''
    } = searchParam;

    const formData = {
      fromDate: formatDate(fromDate),
      toDate: formatDate(toDate),
      accountIds: accountIds?.map((item) => item.value),
      reconGlId: reconGlId,
      pageSize: 20,
      pageNumber: 1,
      reconGLFor: postingKeyType,
      statementType,
      coaName,
      coaNumber,
      isIgnoreZero
    };

    setPage(1);
    setSize(20);
    setParams(formData);
  };

  const handlePageChange = (pageNumber) => {
    const data = parseInt(pageNumber) ?? 1;
    setParams((prev) => ({ ...prev, pageNumber: data }));
    setPage(data);
  };

  const handlePageSizeChange = (pageSize) => {
    const data = parseInt(pageSize) ?? 1;
    setParams((prev) => ({ ...prev, pageSize: data }));
    setSize(data);
  };

  const handleLedgerPageNavigation = (item) => {
    const formData = {
      accountNumber: item?.accountNumber,

      supplierId: item?.accountId,
      supplierName: item?.accountName,
      supplierNumber: item?.accountNumber,

      customerId: item?.accountId,
      customerName: item?.accountName,
      customerNumber: item?.accountNumber,

      documentTypeIds: [],
      reconGlIds: [params?.reconGlId],
      fromDate: params?.fromDate,
      toDate: params?.toDate,
      dimensionItem: indicatorWiseReportFilter?.dimensionItem,

      filteringAccountType: postingKeyType
    };

    navigateTo('/general-ledger-report', {
      targetFilterKey: 'generalLedgerReportFilter',
      targetFilters: formData,
      selfFilters: { ...params },
      selfRowIdentity: item?.accountId
    });
  };

  const activityQueryParamsGenerator = (item) => {
    const allReconGls = TransactionTypeDropDown?.map((item) => item?.value);
    const formData = {
      pageNumber: 1,
      pageSize: 20,
      toDate: params?.toDate,
      fromDate: params?.fromDate,
      accountIds: [item?.accountId],
      reconGlIds: allReconGls?.length > 0 ? allReconGls : [],
      // reconGlIds: [params?.reconGlId],
      isIgnoreZero: params?.isIgnoreZero || true,
      statementType: params?.statementType,
      coaName: params?.coaName,
      coaNumber: params?.coaNumber
    };

    return formData;
  };

  const handleActivityPageNavigation = (item) => {
    const formData = activityQueryParamsGenerator(item);

    navigateTo(generalType?.[postingKeyType]?.balancePath, {
      targetFilterKey: generalType?.[postingKeyType]?.balanceFilterKey,
      targetFilters: formData,
      selfFilters: { ...params },
      selfRowIdentity: item?.accountId
    });
  };

  const handleRightClick = (item) => {
    const formData = activityQueryParamsGenerator(item);
    const encoded = encodeURIComponent(JSON.stringify(formData));
    const targetURL = generalType?.[postingKeyType]?.balancePath;
    window.open(`${targetURL}?data=${encoded}`, '_blank');
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />,
      handler: handleLedgerPageNavigation,
      bgColor: 'btn-success',
      tooltip: 'Ledger',
      isShow: () => {
        return parseInt(postingKeyType) === 1 || parseInt(postingKeyType) === 2;
      }
    },
    {
      icon: <FaRegListAlt color="white" size={14} />,
      handler: handleActivityPageNavigation,
      canRightClick: true,
      rightClickHandler: handleRightClick,
      bgColor: 'btn-success',
      tooltip: 'Activity',
      // Every type that has a `balancePath` above - Supplier, Customer and now
      // Employee. Bank (3) has none, so it stays hidden there.
      isShow: () =>
        Boolean(generalType?.[parseInt(postingKeyType)]?.balancePath)
    }
  ];

  const pdfTableColumns = tableColumns.map((item) => ({
    text: item.label,
    bold: true,
    alignment: 'center',
    color: REPORT_PRIMARY_TEXT,
    fillColor: REPORT_PRIMARY_BG,
    border: [false, false, false, false]
  }));

  const tablePDFRows = tableRows.data
    ?.filter((row) => matchesGlobalFilter(row, globalFilter))
    ?.map((row) => {
      const {
        accountNumber = '',
        accountName = '',
        code = '',
        openingBalance,
        debitAmount,
        creditAmount,
        closingBalance,
        accTypeId = null
      } = row;

      const format = (value) => formatTransaction(accTypeId, value).amount;
      const tnsType = (value) =>
        formatTransaction(accTypeId, value).transactionType;

      return {
        accountNumber,
        accountName: `${accountName}`,
        debitAmount: amountFormatter(debitAmount) || '0.00',
        creditAmount: amountFormatter(creditAmount) || '0.00',
        closingBalance: `${format(closingBalance) || '0.00'} ${tnsType(closingBalance)}`,
        openingBalance: `${format(openingBalance) || '0.00'} ${tnsType(openingBalance)}`
      };
    });

  const renderSummaryRow = (label, dataKey) => [
    {
      text: label,
      alignment: 'right',
      bold: true,
      colSpan: 2
    },
    {},
    ...tableColumns.slice(2).map(({ key }) => ({
      text:
        key === 'openingBalance' || key === 'closingBalance'
          ? `${
              formatTransaction(
                tableRows[dataKey]?.accTypeId,
                tableRows[dataKey][key]
              ).amount
            } ${
              formatTransaction(
                tableRows[dataKey]?.accTypeId,
                tableRows[dataKey][key]
              ).transactionType
            }`
          : amountFormatter(Math.abs(tableRows[dataKey][key])),
      alignment: 'right',
      bold: true
    }))
  ];

  const tableBody = [
    pdfTableColumns,
    ...(tablePDFRows ?? []).map((item) =>
      tableColumns.map(({ key }, index) => ({
        text: item[key] ?? '',
        alignment: index < 2 ? '' : 'right'
      }))
    ),
    renderSummaryRow('Sub Total: ', 'pageWiseBalance'),
    renderSummaryRow('Grand Total: ', 'grandTotalBalance')
  ];

  const subTitleReconGL = `Recon GL: ${
    TransactionTypeDropDown?.find(
      (item) => item?.value === params?.['reconGlId']
    )?.label || ''
  }`;

  const subTitleDateRange = `Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`;

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', '*', '*', '*', '*'],
            body: [
              [
                {
                  text: titleText,
                  colSpan: 5,
                  alignment: 'center',
                  style: 'header'
                },
                {},
                {},
                {},
                {}
              ],
              [
                {
                  text: subTitleReconGL,
                  alignment: 'left',
                  colSpan: 2
                },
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
            hLineColor: function (i, node) {
              return i === 0 || i === node.table.body.length ? 'black' : 'gray';
            },
            vLineColor: function (i, node) {
              return i === 0 || i === node.table.widths.length
                ? 'black'
                : 'gray';
            }
          }
        },
        { text: '.', color: '#fff' },
        {
          // layout: 'lightHorizontalLines', // optional
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: [80, 120, '*', '*', '*', '*'],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    titleText
  );

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const buildFooterRow = (balance, label) => {
    if (!balance) return {};

    const {
      accTypeId,
      openingBalance,
      debitAmount,
      creditAmount,
      closingBalance
    } = balance;

    const format = (val) => {
      const { amount, transactionType } = formatTransaction(accTypeId, val);
      return `${amount} ${transactionType}`;
    };

    return {
      sl: '',
      accountNumber: '',
      accountName: label,
      openingBalance: format(openingBalance),
      debitAmount: amountFormatter(Math.abs(debitAmount)),
      creditAmount: amountFormatter(Math.abs(creditAmount)),
      closingBalance: format(closingBalance)
    };
  };

  const handleExport = async () => {
    const allData = await getAllData();

    const topHeaders = [
      [
        {
          title: titleText,
          colspan: 8,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      [
        {
          title: subTitleReconGL,
          colspan: 4,
          align: 'left',
          fontSize: 10
        },
        {
          title: subTitleDateRange,
          colspan: 4,
          fontSize: 10,
          align: 'right'
        }
      ],
      []
    ];

    const decoration = [
      {
        key: 'accountNumber',
        label: 'Code',
        width: 10
      },
      {
        key: 'accountName',
        label: generalType?.[postingKeyType]?.tableLabel,
        width: 30,
        extra: {
          bold: true,
          fontSize: 10,
          align: 'right'
        }
      },
      {
        key: 'openingBalance',
        label: 'Opening Balance',
        render: (row) => Math.abs(row?.openingBalance || 0),
        format: '#,##0.00',
        width: 20
      },
      {
        key: 'openingType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.openingBalance
          );
          return transactionType;
        }
      },
      {
        key: 'debitAmount',
        label: 'Dr. Amount',
        render: (row) => Math.abs(row?.debitAmount || 0),
        format: '#,##0.00',
        width: 20
      },
      {
        key: 'creditAmount',
        label: 'Cr. Amount',
        render: (row) => Math.abs(row?.creditAmount || 0),
        format: '#,##0.00',
        width: 20
      },
      {
        key: 'closingBalance',
        label: 'Closing Balance',
        render: (row) => Math.abs(row?.closingBalance || 0),
        format: '#,##0.00',
        width: 20
      },
      {
        key: 'closingType',
        label: ' ',
        render: (row) => {
          const { transactionType } = formatTransaction(
            row?.accTypeId,
            row?.closingBalance
          );
          return transactionType;
        }
      }
    ];

    const grandTotalRow = [
      {
        accountName: 'Grand Total: ',
        openingBalance: Math.abs(allData?.grandTotal?.openingBalance || 0),
        openingType:
          parseFloat(allData?.grandTotal?.openingBalance) >= 0 ? 'Dr.' : 'Cr.',
        debitAmount: Math.abs(allData?.grandTotal?.debitAmount || 0),
        creditAmount: Math.abs(allData?.grandTotal?.creditAmount || 0),
        closingBalance: Math.abs(allData?.grandTotal?.closingBalance || 0),
        closingType:
          parseFloat(allData?.grandTotal?.closingBalance) >= 0 ? 'Dr.' : 'Cr.'
      }
    ];

    exportStyledXL({
      topHeaders: topHeaders,
      treeData:
        allData?.records?.filter((row) =>
          matchesGlobalFilter(row, globalFilter)
        ) || [],
      filename: getFormattedFileName(titleText) || '',
      decorationStyle: decoration,
      extraRow: grandTotalRow,
      setIsExcelDownloading
    });
  };

  const getAllData = async () => {
    if (isEmptyObject(params)) return [];
    const { data = [], totalRecords = 1, grandTotalBalance = {} } = tableRows;

    if (totalRecords <= params?.pageSize) {
      return { records: data, grandTotal: grandTotalBalance };
    }

    try {
      const fullResponse = await accountingAxiosInstance.post(
        API.ReconGlWiseBalance,
        {
          ...params,
          pageNumber: 1,
          pageSize: totalRecords
        }
      );
      return {
        records:
          fullResponse?.data?.data?.data?.accountWiseBalanceDetails || [],
        grandTotal: fullResponse?.data?.data?.data?.grandTotalBalance || {}
      };
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion0Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion0Toggle}>
              <span className="fs-5 fw-bold">{titleText} Filters</span>
            </AccordionHeader>
            <AccordionBody>
              <GeneralFilters
                sections={filterSection}
                setFields={setQuery}
                {...(!isEmptyObject(indicatorWiseReportFilter) && {
                  filteringParams: { ...indicatorWiseReportFilter }
                })}
                {...(!isEmptyObject(params) && {
                  filteringParams: { ...params }
                })}
                onFormValueChange={(data) => {
                  setSelectedGLindicator(data?.value);
                }}
                resetFormKeys={['accountIds']}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="card p-2 mb-3">
        <Accordion activeKey={isAccordion1Open ? '0' : null}>
          <AccordionItem eventKey="0" style={{ marginBottom: 0 }}>
            <AccordionHeader onClick={handleAccordion1Toggle}>
              <span className="fs-5 fw-bold">{titleText}</span>
            </AccordionHeader>
            <AccordionBody>
              <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                {!isEmptyObject(params) && (
                  <>
                    <CommonTooltip text={'PDF'}>
                      <button
                        onClick={() => {
                          printPDF(docDef, titleText);
                        }}
                        className={`btn btn-success shadow sharp me-1`}
                        disabled={dataLoading}>
                        <BsFiletypePdf className="fs-3" />
                      </button>
                    </CommonTooltip>
                    <CommonTooltip text={'Excel'}>
                      <button
                        onClick={handleExport}
                        className={`btn btn-info shadow sharp me-1`}
                        disabled={dataLoading || isExcelDownloading}>
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip>
                  </>
                )}
              </div>

              <div className="d-flex mx-1 my-3 justify-content-between">
                <div>{subTitleReconGL}</div>
                <div>{subTitleDateRange}</div>
              </div>

              <DataTable
                isLoading={dataLoading}
                columns={columns}
                data={tableRows?.data?.length > 0 ? tableRows?.data : []}
                page={page}
                size={size}
                setPage={handlePageChange}
                setSize={handlePageSizeChange}
                totalPages={tableRows?.totalPages}
                totalRecords={tableRows?.totalRecords}
                footerRows={[
                  buildFooterRow(tableRows.pageWiseBalance, 'Sub Total:'),
                  buildFooterRow(tableRows.grandTotalBalance, 'Grand Total:')
                ]}
                onFilteredDataChange={handleFilteredDataChange}
                showColFilter={false}
                actionIcons={actionIcons}
                isHeaderSticky={true}
                isFooterSticky={true}
                {...(comeBackIdentity
                  ? {
                      highlightValue: comeBackIdentity,
                      highlightKey: 'accountId'
                    }
                  : null)}
              />
            </AccordionBody>
          </AccordionItem>
        </Accordion>
      </div>
    </>
  );
};

export default GeneralReportDetails;
