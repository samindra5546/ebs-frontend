import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState, Fragment } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { FORM_TEXTS } from '../../utils/formText';
import CashFlowReportValidationSchema from '../centralconfiguration/validation/cashFlowReportValidationSchema';
import useGET from '../../hooks/use-get.hook';
import { API } from '../../api/endpoints';
import AccDatePickerController from '../common/AccDatePickerController';
import formatDate from '../../utils/formatDate';
import amountFormatter from '../../utils/other-text';
import { SiMicrosoftexcel } from 'react-icons/si';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import CommonTooltip from '../common/CommonTooltip';

import * as pdfMake from 'pdfmake/build/pdfmake.js';
import { vfs_fonts } from '../../pages/reports/vfs_fonts';

pdfMake.fonts = {
  poppins: {
    normal: 'poppinsRegular',
    bold: 'poppinsBold'
  }
};

const displayAmount = (amount) => {
  let finalValue = 0;
  if (amount > 0) finalValue = `${amountFormatter(amount)}`;
  else {
    finalValue = `(${amountFormatter(Math.abs(amount))})`;
  }
  return finalValue;
};

const CashFlowTable = ({ cashFlowCaptions }) => {
  const renderTableRows = (items) => {
    return items?.map((item, index) => (
      <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
        {item?.level === 1 && (
          <tr>
            <td className="p-3 text-wrap">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td></td>
            <td>
              <strong>{displayAmount(item?.amount)}</strong>
            </td>
          </tr>
        )}

        {item?.level === 2 && (
          <tr>
            <td></td>
            <td className="py-3 text-wrap">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td>
              <strong>{displayAmount(item?.amount)}</strong>
            </td>
          </tr>
        )}

        {item?.level === 3 && (
          <tr>
            <td></td>
            <td></td>
            <td className="text-end">
              <span>{item?.caption}</span>
            </td>

            <td className="text-end">{displayAmount(item?.amount)}</td>
          </tr>
        )}

        {item?.cashFlowCaptions?.length > 0 &&
          renderTableRows(item?.cashFlowCaptions)}
      </Fragment>
    ));
  };

  return <>{renderTableRows(cashFlowCaptions)}</>;
};

// form texts
const { PREVIEW, CLEAR } = FORM_TEXTS;

const CreateCashFlowReport = () => {
  // const { data: branchData } = useGET(API.Branchdropdownyear);

  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm();

  const _handleSubmit = (data) => {
    console.log(formatDate(data?.toDate));
    // const searchParams = new URLSearchParams({
    //   ...data,
    //   fromDate: dateFormatter(data?.fromDate),
    //   toDate: dateFormatter(data?.toDate)
    // });

    // const previewUrl = `/${CASH_FLOW_REPORT_PREVIEW_PATH}?${searchParams.toString()}`;
    // const existingWindow = window.open(previewUrl, 'cashFlowReportPreview');
    // if (existingWindow) existingWindow.focus();
  };

  const pdfTableDataRows = (items = []) => {
    if (!Array.isArray(items)) {
      console.error('Expected an array for items');
      return [];
    }

    const dataRow = items?.map(
      ({ caption, level, amount, cashFlowCaptions }) => {
        const currentRow = [
          {
            text: level === 1 && caption ? `${caption}` : '',
            bold: level === 1 || level === 2 ? true : false,
            alignment: ''
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
            // margin: [level * 7 + (level === 0 ? 0 : level * 5), 0, 0, 0]
          },
          {
            text: level === 2 && caption ? `${caption}` : '',
            bold: level === 1 || level === 2 ? true : false,
            alignment: '',
            border: [true, true, false, true]
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
          },
          {
            text: level === 3 && caption ? `${caption}` : '',
            bold: level === 1 || level === 2 ? true : false,
            alignment: '',
            border: [false, true, true, true]
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
          },
          {
            text: displayAmount(amount),
            bold: level === 1 || level === 2 ? true : false,
            alignment: level === 1 || level === 2 ? 'left' : 'right'
            // fillColor: level === 1 || level === 2 ? '#e1e1e3' : ''
          }
        ];

        const subRows =
          cashFlowCaptions?.length > 0
            ? pdfTableDataRows(cashFlowCaptions)
            : [];

        return [currentRow, ...subRows];
      }
    );

    // Flatten the array of arrays
    return dataRow.flat();
  };

  const tableColumns = [
    {
      text: 'Particular',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    },
    {
      text: 'Details',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false],
      colSpan: 2
    },
    {},
    {
      text: 'Balance',
      bold: true,
      alignment: 'center',
      color: '#fff',
      fillColor: '#9568ff',
      border: [false, false, false, false]
    }
  ];

  const tableBody = [tableColumns, ...pdfTableDataRows(sampleReportData, 0)];

  var docDef = {
    pageSize: 'A4',
    info: {
      title: 'Cash Flow Report',
      author: 'Samindra Saha',
      subject: '',
      keywords: '',
      creator: 'TechnoNext',
      producer: 'TechnoNext'
    },
    // pageOrientation: reportType === 'details' ? 'landscape' : 'portrait',
    styles: {
      header: {
        fontSize: 12,
        bold: true,
        margin: [5, 10, 5, 10]
      }
    },
    content: [
      {
        fontSize: 8,
        table: {
          widths: ['*', 85, 85],
          body: [
            [
              {
                text: 'Cash Flow Report',
                colSpan: 3,
                alignment: 'center',
                style: 'header'
              },
              {},
              {}
            ]
            // [
            //   {
            //     text: `${dateFormatter(queryParams?.fromDate) || ''} To ${dateFormatter(queryParams?.toDate) || ''}`,
            //     colSpan: 3,
            //     alignment: 'center'
            //   },
            //   {},
            //   {}
            // ]
          ]
        },
        layout: {
          hLineColor: function (i, node) {
            return i === 0 || i === node.table.body.length ? 'black' : 'gray';
          },
          vLineColor: function (i, node) {
            return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          }
        }
      },
      { text: '.', color: '#fff' },
      {
        fontSize: 8,
        table: {
          headerRows: 1,
          widths: ['*', '*', '*', 75],
          body: tableBody
        },
        layout: {
          hLineColor: 'gray',
          vLineColor: 'gray',
          fillColor: function (rowIndex, node, columnIndex) {
            return rowIndex % 2 === 0 ? '#e1e1e3' : null;
          }
        }
      }
    ],
    defaultStyle: {
      font: 'poppins'
    }
  };

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
    // .download(`${fileName + Date.now()}.pdf`);
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${fileName + Date.now()}.pdf`);
  };

  return (
    <div className="card-body">
      <div className="form-validation ">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            <Col xs={6} md={6} lg={6}>
              <div className="form-group row mb-3">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-validFrom">
                  As on Date
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-8">
                  <AccDatePickerController
                    control={control}
                    name={'toDate'}
                    dateOnly
                    canEdit
                    // min={
                    //   field.name === 'toDate'
                    //     ? new Date(fromDate)
                    //     : ''
                    // }
                  />
                </div>
              </div>
            </Col>
          </Row>

          <div className="d-flex align-items-center justify-content-center pt-2 gap-3">
            <Button
              type="submit"
              variant="primary"
              className="mt-2"
              // disabled={isDisable}
            >
              {PREVIEW}
            </Button>

            <button
              type="button"
              className="btn btn-danger mt-2"
              onClick={() => {
                reset();
              }}>
              {CLEAR}
            </button>
          </div>
        </form>
      </div>

      <div className="mt-5">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={'Print'}>
            <button
              // onClick={() => console.log(tableBody)}
              onClick={() => printPDFprint(docDef, 'Cash Flow Report')}
              className={`btn btn-primary shadow sharp me-1`}
              // disabled={isLoading || trialBalanceDataLoading}
            >
              <BsPrinter className="fs-3" />
            </button>
          </CommonTooltip>
          <CommonTooltip text={'PDF'}>
            <button
              onClick={() => printPDF(docDef, 'Cash Flow Report')}
              className={`btn btn-success shadow sharp me-1`}
              // disabled={isLoading || trialBalanceDataLoading}
            >
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          {/* <CommonTooltip text={'Excel'}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading || trialBalanceDataLoading}
            >
              <SiMicrosoftexcel className="fs-3" />
            </button>
          </CommonTooltip> */}
        </div>

        <table
          className="table table-responsive table-striped mt-5"
          // style={tableStyle}
        >
          <thead className="text-center thead-primary">
            <tr>
              <th className="p-2 text-white text-wrap">Particular</th>
              <th className="p-2 text-white text-wrap" colSpan={2}>
                Details
              </th>
              <th className="p-2 text-white">Balance</th>
            </tr>
          </thead>

          <tbody
            // style={tBodyStyle}
            valign="middle">
            <CashFlowTable
              cashFlowCaptions={sampleReportData}
              control={control}
            />
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CreateCashFlowReport;

const sampleReportData = [
  {
    id: 1,
    caption: 'Cash Flows from Operating Activities',
    level: 1,
    parentId: null,
    order: 1,
    isActive: true,
    amount: 1000,
    cashFlowCaptions: [
      {
        id: 7,
        caption: 'Net Income',
        level: 2,
        parentId: 1,
        order: 1,
        isActive: true,
        amount: 100,
        cashFlowCaptions: []
      },
      {
        id: 8,
        caption: 'Adjustments for Non-Cash Items',
        level: 2,
        parentId: 1,
        order: 2,
        isActive: true,
        amount: 600,
        cashFlowCaptions: [
          {
            id: 14,
            caption: 'Depreciation Expense',
            level: 3,
            parentId: 8,
            order: 1,
            isActive: true,
            amount: 100,
            cashFlowCaptions: []
          },
          {
            id: 15,
            caption: 'Amortization Expense',
            level: 3,
            parentId: 8,
            order: 2,
            isActive: true,
            amount: 200,
            cashFlowCaptions: []
          },
          {
            id: 16,
            caption: '(Gain)/Loss on Sale of Assets',
            level: 3,
            parentId: 8,
            order: 3,
            isActive: true,
            amount: 300,
            cashFlowCaptions: []
          }
        ]
      },
      {
        id: 9,
        caption: 'Changes in Working Capital',
        level: 2,
        parentId: 1,
        order: 3,
        isActive: true,
        amount: 100,
        cashFlowCaptions: []
      },
      {
        id: 10,
        caption: 'Other Adjustments',
        level: 2,
        parentId: 1,
        order: 4,
        isActive: true,
        amount: 100,
        cashFlowCaptions: []
      },
      {
        id: 11,
        caption: 'Net Cash Provided by Operating Activities',
        level: 2,
        parentId: 1,
        order: 5,
        isActive: true,
        amount: 100,
        cashFlowCaptions: []
      }
    ]
  },
  {
    id: 2,
    caption: 'Cash Flows from Investing Activities',
    level: 1,
    parentId: null,
    order: 2,
    isActive: true,
    amount: 4000,
    cashFlowCaptions: [
      {
        id: 12,
        caption: 'Net Cash Used in Investing Activities',
        level: 2,
        parentId: 2,
        order: 1,
        isActive: true,
        amount: 4000,
        cashFlowCaptions: []
      }
    ]
  }
];

