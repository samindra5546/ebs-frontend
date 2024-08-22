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

const CashFlowTable = ({ cashFlowCaptions }) => {
  const displayAmount = (amount) => {
    let finalValue = 0;
    if (amount > 0) finalValue = `${amountFormatter(amount)}`;
    else {
      finalValue = `(${amountFormatter(Math.abs(amount))})`;
    }
    return finalValue;
  };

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
            <td className="text-end">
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
            <td className="text-end">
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
  // const { userData } = useUserContext();
  // const [isDisable, setIsDisable] = useState(false);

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
        <table
          className="table table-responsive table-striped"
          // style={tableStyle}
        >
          <thead className="text-center thead-primary">
            <tr>
              <th className="p-2 text-white text-wrap">Particular</th>
              <th className="p-2 text-white text-wrap" colSpan={2}>
                Details
              </th>
              <th className="p-2 text-white">Amount</th>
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

