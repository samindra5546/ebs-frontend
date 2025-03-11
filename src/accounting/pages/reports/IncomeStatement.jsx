import React, { useState, useCallback, useEffect } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonInputFields, {
  Label
} from '../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import formatDate from '../../utils/formatDate';
import { API } from '../../api/endpoints';
import useGET from '../../hooks/use-get.hook';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import CommonTooltip from '../../components/common/CommonTooltip';
import { SiMicrosoftexcel } from 'react-icons/si';
import { BsFiletypePdf } from 'react-icons/bs';
import { Fragment } from 'react';
import amountFormatter from '../../utils/other-text';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { ReportType } from '../../utils/constants';
import { createDocDef } from '../../utilities/pdfBaseConfiguration';

//pdfMake
import pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../utilities/vfs_fonts';

const IncomeStatement = () => {
  const { REPORT_TITLE_TXT, INCOME_STMT_TXT } = BREADCRUMB_TEXT.report;

  const [isAccordion0Open, setIsAccordion0Open] = useState(true);
  const [isAccordion1Open, setIsAccordion1Open] = useState(false);
  const [searchParam, setSearchParam] = useState({});
  const [reportData, setReportData] = useState([]);

  // const { data: { data: reportTypeData = [] } = {} } = useGET(
  //   API.fcr_dropdown_for_report_type__api
  // );

  const { data } = useGET(
    API.CustomizedIncomeStatement,
    searchParam,
    Object.keys(searchParam)?.length > 0
  );

  const fields = [
    // {
    //   type: 'searchableDropdown',
    //   name: 'reportType',
    //   label: 'Report Type',
    //   dataLabel: 'name',
    //   dataValue: 'id',
    //   options: reportTypeData,
    //   isRequired: true
    // },
    {
      id: 1,
      title: 'Current Year',
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          isRequired: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          isRequired: true
        }
      ]
    },
    {
      id: 2,
      title: 'Comparative Year',
      fields: [
        {
          label: 'From Date',
          name: 'previousFromDate',
          type: 'datePicker'
        },
        {
          label: 'To Date',
          name: 'previousToDate',
          type: 'datePicker'
        }
      ]
    }
  ];

  const handleAccordion0Toggle = () => {
    setIsAccordion0Open(!isAccordion0Open);
  };

  const handleAccordion1Toggle = () => {
    if (reportData?.length > 0) setIsAccordion1Open(!isAccordion1Open);
    else return;
  };

  const {
    handleSubmit,
    setValue,
    // getValues,
    reset,
    control,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          reportType: yup.string().trim().required('Report Type is required'),
          fromDate: yup.string().trim().required('From Date is required'),
          toDate: yup.string().trim().required('To Date is required')
        })
        .required()
    ),
    defaultValues: {
      reportType: ReportType.Income,
      fromDate: '',
      toDate: '',
      previousFromDate: '',
      previousToDate: ''
    }
  });

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDatePickerChange = (date, name) => {
    setValue(name, date, { shouldDirty: true });
    // setValue(name, formatDate(date), { shouldDirty: true });
  };

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate, { shouldDirty: true });
    }
  }, [fromDate, toDate, setValue]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  useEffect(() => {
    setReportData(data?.data);
  }, [data]);

  useEffect(() => {
    if (new Date(watch('fromDate')) > new Date(watch('toDate'))) {
      setValue('toDate', watch('fromDate'), { shouldDirty: true });
    }
  }, [watch('fromDate')]);

  useEffect(() => {
    if (Object.keys(searchParam)?.length > 0) {
      setIsAccordion0Open(false);
      setIsAccordion1Open(true);
    }
  }, [searchParam]);

  //   useEffect(() => {
  //     console.log(searchParam);
  //     console.log(Object.keys(searchParam)?.length > 0);
  //   }, [searchParam]);

  const handleReset = () => {
    // isEnabled(true);
    reset();
  };

  const getDateRange = () => {
    const currentYearDateRange =
      searchParam?.fromDate && searchParam?.toDate
        ? `${formatDatewithMonth(searchParam?.fromDate)} to ${formatDatewithMonth(searchParam?.toDate)}`
        : '';
    const previousYearDateRange =
      searchParam?.previousFromDate && searchParam?.previousToDate
        ? `${formatDatewithMonth(searchParam?.previousFromDate)} to ${formatDatewithMonth(searchParam?.previousToDate)}`
        : '';
    return {
      currentYearDateRange,
      previousYearDateRange
    };
  };

  const onSubmit = (data) => {
    const searchData = {
      ...data,
      fromDate: formatDate(data.fromDate),
      toDate: formatDate(data.toDate),
      previousFromDate: formatDate(data.previousFromDate),
      previousToDate: formatDate(data.previousToDate)
    };
    setSearchParam(searchData);
    // console.log(searchData);
  };

  const getMaxLevel = (tree = []) => {
    let maxLevel = 0;

    const traverse = (nodes, currentLevel) => {
      for (const node of nodes) {
        maxLevel = Math.max(maxLevel, node.level);
        if (
          node.financialReportCaptions &&
          node.financialReportCaptions.length > 0
        ) {
          traverse(node.financialReportCaptions, currentLevel + 1);
        }
      }
    };

    traverse(tree, 1);
    return maxLevel;
  };

  const [activeIndex, setActiveIndex] = useState(0);

  function filterDataByLevel(data, level) {
    return data
      .filter((item) => item.level <= level)
      .map((item) => {
        // Recursively filter the children as well
        if (
          item.financialReportCaptions &&
          item.financialReportCaptions.length > 0
        ) {
          return {
            ...item,
            financialReportCaptions: filterDataByLevel(
              item.financialReportCaptions,
              level
            )
          };
        }
        return item;
      });
  }

  const handleClick = (level) => {
    setActiveIndex(level);
    const filteredData = filterDataByLevel(data?.data, level);
    // console.log(filteredData);
    setReportData(filteredData);
  };

  const pdfTableDataRows = (items = [], level) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({ caption, level, order, amount, financialReportCaptions }) => {
        const currentRow = [
          {
            text: level === 1 ? caption : '',
            bold: level === 1 ? true : false,
            alignment: '',
            fillColor: level === 1 && order % 2 !== 1 ? '#d9d9d9' : '',
            border: [
              true,
              level === 1 && order % 2 !== 1 ? true : false,
              false,
              level === 1 && order % 2 !== 1 ? true : false
            ],
            margin: [0, -3]
          },
          {
            text: level === 2 ? caption : '',
            // bold: order === 1 ? true : false,
            alignment: '',
            fillColor: level === 1 && order % 2 !== 1 ? '#d9d9d9' : '',
            border: [
              false,
              level === 1 && order % 2 !== 1 ? true : false,
              false,
              level === 1 && order % 2 !== 1 ? true : false
            ],
            margin: [0, -3]
          },
          {
            text: level === 3 ? caption : '',
            bold: false,
            alignment: '',
            fillColor: level === 1 && order % 2 !== 1 ? '#d9d9d9' : '',
            border: [
              false,
              level === 1 && order % 2 !== 1 ? true : false,
              false,
              level === 1 && order % 2 !== 1 ? true : false
            ],
            margin: [0, -3]
          },
          {
            text: displayAmount(amount),
            bold: level === 1 ? true : false,
            alignment: 'right',
            fillColor: level === 1 && order % 2 !== 1 ? '#d9d9d9' : '',
            border: [
              true,
              level === 1 && order % 2 !== 1 ? true : false,
              true,
              level === 1 && order % 2 !== 1 ? true : false
            ],
            margin: [0, -3]
          }
        ];

        const subRows =
          financialReportCaptions?.length > 0
            ? pdfTableDataRows(financialReportCaptions, level + 1)
            : [];

        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  const tableBody = [
    tableColumns,
    ...pdfTableDataRows(reportData, activeIndex)
  ];

  const printPDF = (fileName) => {
    // pdfMake.createPdf(content).download(`${fileName + Date.now()}.pdf`);
    // console.log(pdfTableDataRows(reportData, activeIndex));

    pdfMake
      .createPdf(docDef, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  const reportHeader = `Statement of Profit or Loss and Other Comprehensive Income for the period ended ${getDateRange()?.currentYearDateRange}`;

  const docDef = createDocDef(
    {
      content: [
        {
          fontSize: 10,
          table: {
            widths: ['*', 70, 70],
            body: [
              [
                {
                  text: reportHeader,
                  colSpan: 3,
                  alignment: 'center',
                  style: 'header',
                  border: [false, false, false, false]
                },
                {},
                {}
              ]
            ]
          }
          // layout: {
          //   hLineColor: function (i, node) {
          //     return i === 0 || i === node.table.body.length ? 'black' : 'gray';
          //   },
          //   vLineColor: function (i, node) {
          //     return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          //   }
          // }
        },
        { text: '.', color: '#fff' },
        {
          // fontSize: 8.5,
          table: {
            headerRows: 1,
            widths: ['*', '*', '*', 80],
            body: tableBody
          }
          // layout: {
          //   hLineColor: 'gray',
          //   vLineColor: 'gray'
          // }
        }
      ]
    },
    'Income Statement'
  );

  return (
    <>
      <PageTitle
        activeMenu={INCOME_STMT_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={INCOME_STMT_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card p-2 mb-3">
            <Accordion activeKey={isAccordion0Open ? '0' : null}>
              <AccordionItem eventKey="0">
                <AccordionHeader onClick={handleAccordion0Toggle}>
                  <span className="fs-5 fw-bold">Income Statement Filters</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="form-validation">
                    <form
                      className="form-valide"
                      onSubmit={handleSubmit(onSubmit)}>
                      <Row>
                        {fields?.map((item) => (
                          <Col
                            key={item?.id}
                            xs={12}
                            sm={12}
                            lg={6}
                            xl={6}
                            xxl={6}>
                            <fieldset
                              className="border border-2 rounded"
                              style={{
                                marginBottom: '2%',
                                paddingLeft: '2%',
                                paddingRight: '2%'
                              }}>
                              <legend className="float-none w-auto fs-4 fw-bold">
                                {item?.title}
                              </legend>

                              {/* Ensure `item.fields` is an array */}
                              {Array.isArray(item?.fields) &&
                                item.fields.map((field) => (
                                  <CommonInputFields
                                    key={field?.name}
                                    control={control}
                                    type={field?.type}
                                    name={field?.name}
                                    label={field?.label}
                                    placeholder={field?.placeholder}
                                    required={field?.isRequired}
                                    errors={errors}
                                    {...(field?.type ===
                                      'searchableDropdown' && {
                                      labelKey: field?.dataLabel,
                                      valueKey: field?.dataValue,
                                      options: field?.options,
                                      isClearable: true
                                    })}
                                    {...(field?.type === 'datePicker' && {
                                      canEdit: true,
                                      min:
                                        field?.name === 'toDate'
                                          ? new Date(fromDate)
                                          : '',
                                      onDateSelect: (e) =>
                                        handleDatePickerChange(e, field?.name)
                                    })}
                                  />
                                ))}
                            </fieldset>
                          </Col>
                        ))}
                      </Row>

                      {/* action button  */}
                      <div className="col-xl-12 form-group mb-3">
                        <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
                          <button
                            type="reset"
                            className="btn btn-danger px-3"
                            onClick={handleReset}
                            // disabled={!isDirty}
                          >
                            Reset
                          </button>

                          <button
                            type="submit"
                            className="btn btn-primary px-3"
                            // disabled={!isDirty}
                          >
                            Filter
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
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
                  <span className="fs-5 fw-bold">Report Details</span>
                </AccordionHeader>
                <AccordionBody>
                  <div className="w-[90%] d-flex justify-content-end gap-2 mb-3">
                    {/* <CommonTooltip text={'Excel'}>
                      <button
                        onClick={handleExport}
                        className={`btn btn-info shadow sharp me-1`}
                        disabled={excelLoading}
                        >
                        <SiMicrosoftexcel className="fs-3" />
                      </button>
                    </CommonTooltip> */}

                    <CommonTooltip text={'PDF'}>
                      <button
                        onClick={() => printPDF(`Income Statement`)}
                        className={`btn btn-success shadow sharp me-1`}
                        disabled={!data?.data?.length > 0}>
                        <BsFiletypePdf className="fs-3" />
                      </button>
                    </CommonTooltip>

                    {/* <select
                      className="form-select"
                      style={{ maxWidth: '230px' }}
                      id="is-all-content-in-single-page"
                      name="is-all-content-in-single-page"
                      onChange={(e) => setShowInSinglePage(e?.target?.value)}
                      value={showInSinglePage}
                      disabled={!data?.data?.length > 0}>
                      <option value={'yes'}>One report per page</option>
                      <option value={'no'}>Multiple report per page</option>
                    </select> */}
                  </div>

                  <div
                    className="card"
                    style={{ overflowX: 'auto', minWidth: '300px' }}>
                    <p
                      className="text-center fs-5"
                      //   style={{ border: '1px solid red' }}
                    >
                      {reportHeader}
                    </p>

                    <div className="d-flex gap-3">
                      {Array.from({ length: getMaxLevel(data?.data) }).map(
                        (_, index) => (
                          <Button
                            key={index}
                            variant={
                              index + 1 <= activeIndex
                                ? 'primary'
                                : 'outline-primary'
                            }
                            onClick={() => handleClick(index + 1)}
                            className="m-1">
                            {index + 1}
                          </Button>
                        )
                      )}
                    </div>

                    <table
                      className="table table-responsive mt-2"
                      // style={tableStyle}
                      //   style={{
                      //     borderCollapse: 'collapse'
                      //   }}
                    >
                      <thead
                        className="text-center "
                        style={{
                          backgroundColor: '#d9d9d9',
                          border: '1px solid #000'
                        }}>
                        <tr>
                          <th
                            className="p-2 text-wrap"
                            colSpan={3}
                            style={{ border: 'none' }}>
                            Particular
                          </th>

                          <th
                            className="p-2 w-[15%]"
                            style={{
                              border: 'none'
                            }}>
                            Amount (BDT)
                          </th>
                          <th
                            className="p-2 w-[15%]"
                            style={{
                              border: 'none'
                            }}>
                            Comparable Amount (BDT)
                          </th>
                        </tr>
                      </thead>

                      <tbody
                        // style={tBodyStyle}
                        valign="middle">
                        <CashFlowTable
                          financialReportCaptions={reportData}
                          //   control={control}
                        />
                      </tbody>
                    </table>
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

const displayAmount = (amount) => {
  if (!amount || isNaN(amount) || parseFloat(amount) === 0) {
    return '-';
  }
  const formattedAmount = amountFormatter(Math.abs(amount));

  return amount > 0 ? formattedAmount : `(${formattedAmount})`;
};

const getCommonTableDataStyle = (color, col) => {
  const commonCSS = {
    backgroundColor: color || null,
    paddingLeft: '2rem'

    // borderTop: '1px solid #000',
    // borderBottom: '1px solid #000'
  };

  return parseInt(col) === 1
    ? { ...commonCSS, borderLeft: '1px solid #000' }
    : commonCSS;
};

const CashFlowTable = ({ financialReportCaptions }) => {
  const renderTableRows = (items) => {
    return items?.map((item, index) => (
      <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
        {item?.level === 1 && (
          // <>
          //   {item?.order % 2 === 1 ? (
          //     <>
          //       <tr>
          //         <td style={{ border: 'none' }} className="text-wrap py-3">
          //           <strong>{item?.caption}</strong>
          //         </td>
          //         <td style={{ border: 'none' }}></td>
          //         <td style={{ border: 'none' }}></td>
          //         <td
          //           style={{
          //             borderTop: 'none',
          //             borderRight: '1px solid #000',
          //             borderBottom: 'none',
          //             borderLeft: '1px solid #000'
          //           }}
          //           className="px-3 text-end">
          //           <strong>{displayAmount(item?.amount)}</strong>
          //         </td>
          //       </tr>
          //     </>
          //   ) : (
          //     <>
          //       <tr>
          //         <td
          //           className="text-wrap"
          //           style={{
          //             backgroundColor: '#d9d9d9',
          //             borderTop: '1px solid #000',
          //             borderBottom: '1px solid #000'
          //           }}>
          //           <strong>{item?.caption}</strong>
          //         </td>
          //         <td
          //           style={{
          //             backgroundColor: '#d9d9d9',
          //             borderTop: '1px solid #000',
          //             borderBottom: '1px solid #000'
          //           }}></td>
          //         <td
          //           style={{
          //             backgroundColor: '#d9d9d9',
          //             borderTop: '1px solid #000',
          //             borderBottom: '1px solid #000'
          //           }}></td>
          //         <td
          //           style={{
          //             backgroundColor: '#d9d9d9',
          //             border: '1px solid #000'
          //           }}
          //           className="px-3 text-end">
          //           <strong>{displayAmount(item?.amount)}</strong>
          //         </td>
          //       </tr>
          //     </>
          //   )}
          // </>

          <tr>
            <td
              colSpan={3}
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor, 1)
                  : { border: 'none' }
              }
              className={`text-wrap py-3 ${item?.textAlignment ? `text-${item?.textAlignment}` : ''}`}>
              {item?.isBold ? <strong>{item?.caption}</strong> : item?.caption}
            </td>
            {/* <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor)
                  : { border: 'none' }
              }></td>
            <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor)
                  : { border: 'none' }
              }></td> */}
            <td
              style={{
                borderTop: 'none',
                borderRight: '1px solid #000',
                borderBottom: 'none',
                borderLeft: '1px solid #000',
                backgroundColor: item?.backgroundColor || null
              }}
              className="px-3 text-end">
              {item?.isBold ? (
                <strong>{displayAmount(item?.amount)}</strong>
              ) : (
                displayAmount(item?.amount)
              )}
            </td>
            <td
              style={{
                borderTop: 'none',
                borderRight: '1px solid #000',
                borderBottom: 'none',
                borderLeft: '1px solid #000',
                backgroundColor: item?.backgroundColor || null
              }}
              className="px-3 text-end">
              {item?.isBold ? (
                <strong>{displayAmount(item?.comparableAmount)}</strong>
              ) : (
                displayAmount(item?.comparableAmount)
              )}
            </td>
          </tr>
        )}

        {item?.level === 2 && (
          <tr>
            <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor, 1)
                  : { border: 'none' }
              }></td>
            <td
              colSpan={2}
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor, 2)
                  : { border: 'none' }
              }
              className="py-3 text-wrap">
              {item?.isBold ? <strong>{item?.caption}</strong> : item?.caption}
            </td>
            {/* <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor)
                  : { border: 'none' }
              }></td> */}
            <td
              style={{
                borderTop: 'none',
                borderRight: '1px solid #000',
                borderBottom: 'none',
                borderLeft: '1px solid #000',
                backgroundColor: item?.backgroundColor || null
              }}
              className="px-3 text-end">
              {item?.isBold ? (
                <strong>{displayAmount(item?.amount)}</strong>
              ) : (
                displayAmount(item?.amount)
              )}
            </td>
            <td
              style={{
                borderTop: 'none',
                borderRight: '1px solid #000',
                borderBottom: 'none',
                borderLeft: '1px solid #000',
                backgroundColor: item?.backgroundColor || null
              }}
              className="px-3 text-end">
              {item?.isBold ? (
                <strong>{displayAmount(item?.comparableAmount)}</strong>
              ) : (
                displayAmount(item?.comparableAmount)
              )}
            </td>
          </tr>
        )}

        {item?.level === 3 && (
          <tr>
            <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor, 1)
                  : { border: 'none' }
              }></td>
            <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor, 2)
                  : { border: 'none' }
              }></td>
            <td
              style={
                item?.backgroundColor
                  ? getCommonTableDataStyle(item?.backgroundColor, 3)
                  : { border: 'none' }
              }
              className="">
              {item?.isBold ? <strong>{item?.caption}</strong> : item?.caption}
            </td>
            <td
              style={{
                borderTop: 'none',
                borderRight: '1px solid #000',
                borderBottom: 'none',
                borderLeft: '1px solid #000',
                backgroundColor: item?.backgroundColor || null
              }}
              className="text-end px-3">
              {item?.isBold ? (
                <strong>{displayAmount(item?.amount)}</strong>
              ) : (
                displayAmount(item?.amount)
              )}
            </td>
            <td
              style={{
                borderTop: 'none',
                borderRight: '1px solid #000',
                borderBottom: 'none',
                borderLeft: '1px solid #000',
                backgroundColor: item?.backgroundColor || null
              }}
              className="text-end px-3">
              {item?.isBold ? (
                <strong>{displayAmount(item?.comparableAmount)}</strong>
              ) : (
                displayAmount(item?.comparableAmount)
              )}
            </td>
          </tr>
        )}

        {item?.financialReportCaptions?.length > 0 &&
          renderTableRows(item?.financialReportCaptions)}
      </Fragment>
    ));
  };

  return <>{renderTableRows(financialReportCaptions)}</>;
};

export default IncomeStatement;

const tableColumns = [
  {
    text: 'Particular',
    bold: true,
    alignment: 'center',
    color: '#000',
    fillColor: '#d9d9d9',
    border: [true, true, true, true],
    colSpan: 3
  },
  {},
  {},
  {
    text: `Amount (BDT)`,
    bold: true,
    alignment: 'center',
    color: '#000',
    fillColor: '#d9d9d9',
    border: [true, true, true, true]
  }
];

