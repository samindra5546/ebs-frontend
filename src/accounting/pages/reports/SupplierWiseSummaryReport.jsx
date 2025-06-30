import React, { useEffect, useMemo, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem
} from 'react-bootstrap';
import GeneralFilters from './FilterComponents/GeneralFilters';
import { getFormattedFileName, isEmptyObject } from '../../utils/commonFunc';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { postingKeyTypes } from '../../utils/constants';
import formatDate from '../../utils/formatDate';
import CommonTooltip from '../../components/common/CommonTooltip';
import { BsFiletypePdf } from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';
import usePost from '../../hooks/use-post.hook';
import CommonTable from '../../components/common/CommonTable';
import amountFormatter from '../../utils/other-text';
import formatTransaction from './transactionHelper';
import { FaList } from 'react-icons/fa';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';
import { vfs_fonts } from '../../utilities/vfs_fonts';
import { dateFormatter } from '../../../utilities/dateFormatter';

const SupplierWiseSummaryReport = () => {
  const {
    report: { SUP_SUM_REP },
    accPayable: { TITLE_TEXT }
  } = BREADCRUMB_TEXT;

  const navigate = useNavigate();
  const location = useLocation();
  const hostFilterParams = location.state?.hostFilterParams;

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [tableRows, setTableRows] = useState({
    totalPages: 1,
    grandTotalBalance: [],
    pageWiseBalance: [],
    data: []
  });

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [params, setParams] = useState({});

  const titleText = 'Suppler Wise Summary Report';

  const handleAccordion0Toggle = () => {
    if (dataLoading) return;
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (dataLoading) return;
    setIsAccordion1Open(!isAccordion1Open);
  };

  const { data: SuppliersList } = useGET(API.SUPPLIER_DD);
  const SuppliersDropDown = useMemo(() => {
    return (
      SuppliersList?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [SuppliersList]);

  const { data: spglDropDown } = useGET(
    `${API.SP_CODE_DD}?withRegular=true&spglTypeId=${postingKeyTypes.Vendor}`
  );
  const TransactionTypeDropDown = useMemo(() => {
    return (
      spglDropDown?.data?.map((item) => ({
        label: `${item?.name} (${item?.indicator})`,
        value: item?.id,
        code: item?.indicator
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
          name: 'indicatorId',
          label: 'Transaction Type',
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
          label: 'Suppliers',
          options: SuppliersDropDown,
          required: true,
          floatingLabel: true
        }
      ]
    },
    {
      id: 2,
      name: 'generalInfo2',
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
      grandTotalBalance: data?.data?.grandTotalBalance || [],
      pageWiseBalance: data?.data?.pageWiseBalance || [],
      data: data?.data?.accountWiseBalanceDetails || [],
      totalPages: data?.totalPages || 1
    });

    setIsAccordion0Open(false);
    setIsAccordion1Open(true);
  };

  const { mutate: filterPageWith, isLoading: dataLoading } = usePost(
    API.SupplierWiseSummary,
    onSuccess
  );

  useEffect(() => {
    if (!isEmptyObject(params)) filterPageWith(params);
  }, [params]);

  const setQuery = (searchParam) => {
    const {
      fromDate = '',
      toDate = '',
      accountIds = [],
      indicatorId = ''
    } = searchParam;

    const formData = {
      fromDate: formatDate(fromDate),
      toDate: formatDate(toDate),
      accountIds: accountIds?.map((item) => item.value),
      indicatorId: Number(indicatorId),
      pageSize: 20,
      pageNumber: 1,
      reconGlFor: postingKeyTypes.Vendor
    };

    setPage(1);
    setSize(20);
    setParams(formData);
  };

  const handlePageChange = (pageNumber) => {
    setParams((prev) => ({ ...prev, pageNumber: pageNumber }));
    setPage(pageNumber);
  };

  const handlePageSizeChange = (pageSize) => {
    setParams((prev) => ({ ...prev, pageSize: pageSize }));
    setSize(pageSize);
  };

  const handleAmountButtonClick = (item) => {
    const formData = {
      supplierId: item?.accountId,
      supplierName: item?.accountName,
      supplierNumber: item?.accountNumber,
      documentTypeIds: [],
      indicatorIds: [params?.indicatorId],
      fromDate: params?.fromDate,
      toDate: params?.toDate
    };

    navigate('/supplier-ledger', {
      state: {
        filteringParams: formData,
        hostFilterParams: params,
        goBackRoute: location.pathname
      }
    });
  };

  const actionIcons = [
    {
      icon: <FaList color="white" size={14} />,
      handler: handleAmountButtonClick,
      bgColor: 'btn-primary',
      tooltip: 'Details',
      isShow: (item) => {
        // if (Number(item?.documentId)) {
        return true;
        // }
        // return false;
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
      drAmount,
      crAmount,
      closingBalance,
      accTypeId = null
    } = row;

    const format = (value) => formatTransaction(accTypeId, value).amount || '';

    return {
      accountNumber,
      accountName: `${accountName} (${code})`,
      drAmount: amountFormatter(drAmount),
      crAmount: amountFormatter(crAmount),
      closingBalance: format(closingBalance),
      openingBalance: format(openingBalance)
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
          ? formatTransaction(
              tableRows[dataKey]?.accTypeId,
              tableRows[dataKey][key]
            ).amount
          : amountFormatter(tableRows[dataKey][key]),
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
                  text: 'Supplier Wise Summary Report',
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
                  text: `Transaction Type: ${
                    TransactionTypeDropDown?.find(
                      (item) =>
                        Number(item?.value) === Number(params?.['indicatorId'])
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
    SUP_SUM_REP
  );

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  const renderSummaryRowForTable = (label, dataKey) => {
    const balance = tableRows[dataKey];

    if (!balance || Object.keys(balance).length === 0) return null;

    return (
      <tr>
        <td className="text-end" colSpan="3" style={{ background: '#d9d9d9' }}>
          <strong>{label} :</strong>
        </td>
        {tableColumns.slice(2, 6).map(({ key }) => (
          <td key={key} className="text-end" style={{ background: '#d9d9d9' }}>
            {key === 'openingBalance' || key === 'closingBalance'
              ? formatTransaction(balance?.accTypeId, balance[key]).amount
              : amountFormatter(balance[key])}
          </td>
        ))}
        <td className="text-end" style={{ background: '#d9d9d9' }}></td>
      </tr>
    );
  };

  return (
    <>
      <PageTitle
        activeMenu={SUP_SUM_REP}
        motherMenu={TITLE_TEXT}
        pageContent={SUP_SUM_REP}
      />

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
                    {...(!isEmptyObject(hostFilterParams) && {
                      filteringParams: {
                        ...hostFilterParams
                        // tillDate: hostFilterParams?.toDate || ''
                      }
                    })}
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
                  <span className="fs-5 fw-bold">{titleText} Report</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    {!isEmptyObject(params) && (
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
                    )}
                  </div>
                  <div className="card">
                    <CommonTable
                      headings={tableColumns}
                      data={tableRows}
                      isLoading={dataLoading}
                      actionIcons={actionIcons}
                      page={page}
                      setPage={handlePageChange}
                      size={size}
                      setSize={handlePageSizeChange}
                      showTopRow={renderSummaryRowForTable(
                        'Grand Total',
                        'grandTotalBalance'
                      )}>
                      {renderSummaryRowForTable('Sub Total', 'pageWiseBalance')}
                    </CommonTable>
                  </div>
                </AccordionBody>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </>
  );
};

export default SupplierWiseSummaryReport;

const tableColumns = [
  { label: 'Account Number', key: 'accountNumber', value: '' },
  {
    label: 'Supplier Name & Code',
    key: 'accountName',
    render: (val, row) => <span>{`${val} (${row?.code})`}</span>
  },
  {
    label: 'Opening Balance',
    key: 'openingBalance',
    value: '',
    className: 'text-end',
    render: (value, row) => formatTransaction(row?.accTypeId, value).amount
  },
  {
    label: 'Dr. Amount',
    key: 'drAmount',
    value: '',
    className: 'text-end',
    render: (value) => amountFormatter(value)
  },
  {
    label: 'Cr. Amount',
    key: 'crAmount',
    value: '',
    className: 'text-end',
    render: (value) => amountFormatter(value)
  },
  {
    label: 'Closing Balance',
    key: 'closingBalance',
    value: '',
    className: 'text-end',
    render: (value, row) => formatTransaction(row?.accTypeId, value).amount
  }
];

