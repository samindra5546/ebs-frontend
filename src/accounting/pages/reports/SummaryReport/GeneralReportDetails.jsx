import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import GeneralFilters from '../FilterComponents/GeneralFilters';
import { getFormattedFileName, isEmptyObject } from '../../../utils/commonFunc';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import formatDate from '../../../utils/formatDate';
import CommonTooltip from '../../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import usePost from '../../../hooks/use-post.hook';
import CommonTable from '../../../components/common/CommonTable';
import amountFormatter from '../../../utils/other-text';
import formatTransaction from '../transactionHelper';
import { FaList, FaRegListAlt } from 'react-icons/fa';
import { createDocDef } from '../../../utilities/pdfBaseConfiguration';
import { vfs_fonts } from '../../../utilities/vfs_fonts';
import { dateFormatter } from '../../../utilities/acc_dateFormatter';
import useExcelDownload from '../../../hooks/use-download-excel';
import { SiMicrosoftexcel } from 'react-icons/si';
import DataTable from '../../../components/common/DataTable/DataTable';

const GeneralReportDetails = ({ titleText = '', postingKeyType = 1 }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = useRef(location.state ?? {});
  const allFilters = locationState.current?.allFilters;
  const stepCounter = locationState.current?.stepCounter ?? 0;
  const goBackRoute = locationState.current?.goBackRoute ?? [];
  const indicatorWiseReportFilter = allFilters?.indicatorWiseReportFilter;
  const comeBackIdentity = allFilters?.indicatorWiseReportFilter?.rowIdentity;

  console.log(locationState);

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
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

  const { downloadExcel, isLoading: isExcelDownloading } = useExcelDownload();

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const generalType = {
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
    }
  };

  const tableColumns = [
    { label: 'Code', key: 'accountNumber', value: '' },
    {
      label: generalType?.[postingKeyType]?.tableLabel,
      key: 'accountName',
      render: (val, row) => <span>{`${val}`}</span>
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

  const columns = [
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
  ];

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

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?reconGlFor=${postingKeyType}`
  );
  const TransactionTypeDropDown = useMemo(() => {
    return (
      spglDropDown?.data?.map((item) => ({
        ...item,
        label: `${item?.name} (${item?.code})`,
        value: item?.id,
        statementType: item?.statementType
      })) ?? []
    );
  }, [spglDropDown]);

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
    {
      id: 2,
      name: 'coaInfo',
      title: 'Chart of Accounts Information',
      showLegend: true,
      fields: [
        {
          type: 'text',
          name: 'coaName',
          label: 'Account Name',
          required: false,
          disabled: true,
          floatingLabel: true,
          placeholder: 'Select GL Indicator'
        },
        {
          type: 'text',
          name: 'coaNumber',
          label: 'Account Number',
          required: false,
          disabled: true,
          floatingLabel: true,
          placeholder: 'Select GL Indicator'
        }
      ]
    },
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
      reconGlId: Number(reconGlId),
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
      supplierId: item?.accountId,
      supplierName: item?.accountName,
      supplierNumber: item?.accountNumber,

      accountNumber: item?.accountNumber,

      customerId: item?.accountId,
      customerName: item?.accountName,
      customerNumber: item?.accountNumber,

      documentTypeIds: [],
      reconGlIds: [params?.reconGlId],
      fromDate: params?.fromDate,
      toDate: params?.toDate,

      filteringAccountType: postingKeyType
    };

    navigate('/general-ledger-report', {
      // navigate(generalType?.[postingKeyType]?.forwardPath, {
      state: {
        allFilters: {
          ...allFilters,
          generalLedgerReportFilter: formData,
          // [generalType?.[postingKeyType]?.filterKey]: formData,
          indicatorWiseReportFilter: { ...params, rowIdentity: item?.accountId }
        },
        stepCounter: stepCounter + 1,
        goBackRoute: [...goBackRoute, location.pathname]
      }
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

    navigate(generalType?.[postingKeyType]?.balancePath, {
      state: {
        allFilters: {
          ...allFilters,
          [generalType?.[postingKeyType]?.balanceFilterKey]: formData,
          indicatorWiseReportFilter: { ...params, rowIdentity: item?.accountId }
        },
        stepCounter: stepCounter + 1,
        goBackRoute: [...goBackRoute, location.pathname]
      }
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
      bgColor: 'btn-primary',
      tooltip: 'Ledger',
      isShow: () => true
      // isShow: (item) => params?.statementType === 'BS'
    },
    {
      icon: <FaRegListAlt color="white" size={14} />,
      handler: handleActivityPageNavigation,
      canRightClick: true,
      rightClickHandler: handleRightClick,
      bgColor: 'btn-primary',
      tooltip: 'Activity',
      isShow: () => {
        return parseInt(postingKeyType) === 1 || parseInt(postingKeyType) === 2;
      }
    }
  ];

  const pdfTableColumns = tableColumns.map((item) => ({
    text: item.label,
    bold: true,
    alignment: 'center',
    color: '#fff',
    fillColor: '#9568ff',
    border: [false, false, false, false]
  }));

  const tablePDFRows = tableRows.data?.map((row) => {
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
    ...tablePDFRows?.map((item) =>
      tableColumns.map(({ key }, index) => ({
        text: item[key] ?? '',
        alignment: index < 2 ? '' : 'right'
      }))
    ),
    renderSummaryRow('Sub Total', 'pageWiseBalance'),
    renderSummaryRow('Grand Total', 'grandTotalBalance')
  ];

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
                  text: `Recon GL: ${
                    TransactionTypeDropDown?.find(
                      (item) =>
                        Number(item?.value) === Number(params?.['reconGlId'])
                    )?.label || ''
                  }`,
                  alignment: 'left',
                  colSpan: 2
                },
                {},
                {
                  text: `Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`,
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

  // const renderSummaryRowForTable = (label, dataKey) => {
  //   const balance = tableRows[dataKey];

  //   if (!balance || Object.keys(balance).length === 0) return null;

  //   return (
  //     <tr>
  //       <td className="text-end" colSpan="3" style={{ background: '#d9d9d9' }}>
  //         <strong>{label} :</strong>
  //       </td>
  //       {tableColumns.slice(2, 6).map(({ key }) => (
  //         <td key={key} className="text-end" style={{ background: '#d9d9d9' }}>
  //           {key === 'openingBalance' || key === 'closingBalance'
  //             ? `${formatTransaction(balance?.accTypeId, balance[key]).amount} ${formatTransaction(balance?.accTypeId, balance[key]).transactionType}`
  //             : amountFormatter(Math.abs(balance[key]))}
  //         </td>
  //       ))}
  //       <td className="text-end" style={{ background: '#d9d9d9' }}></td>
  //     </tr>
  //   );
  // };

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

  // useEffect(() => {
  //   console.log(tableRows);
  // }, [tableRows]);

  const handleExport = () => {
    downloadExcel(API.ReconGlWiseBalanceExcel, params, titleText);
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="card p-2 mb-3">
          <Accordion activeKey={isAccordion0Open ? '0' : null}>
            <AccordionItem eventKey="0">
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
      </div>
      <div className="col-lg-12">
        <div className="card p-2 mb-3">
          <Accordion activeKey={isAccordion1Open ? '0' : null}>
            <AccordionItem eventKey="0">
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
                <div className="card">
                  <div className="d-flex mx-1 my-3 justify-content-between">
                    <div>{`Recon GL: ${
                      TransactionTypeDropDown?.find(
                        (item) =>
                          Number(item?.value) === Number(params?.['reconGlId'])
                      )?.label || ''
                    }`}</div>
                    <div>{`Date Range: ${dateFormatter(params?.fromDate) || ''} - ${dateFormatter(params?.toDate) || ''}`}</div>
                  </div>
                  {/* <CommonTable
                    headings={tableColumns}
                    data={tableRows}
                    isLoading={dataLoading}
                    actionIcons={actionIcons}
                    checkPermission={true}
                    page={page}
                    setPage={handlePageChange}
                    size={size}
                    setSize={handlePageSizeChange}
                    // showTopRow={renderSummaryRowForTable(
                    //   'Grand Total',
                    //   'grandTotalBalance'
                    // )}
                  >
                    {renderSummaryRowForTable('Sub Total', 'pageWiseBalance')}
                    {renderSummaryRowForTable(
                      'Grand Total',
                      'grandTotalBalance'
                    )}
                  </CommonTable> */}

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
                      buildFooterRow(
                        tableRows.grandTotalBalance,
                        'Grand Total:'
                      )
                    ]}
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
                </div>
              </AccordionBody>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
};

export default GeneralReportDetails;

