import React, { Fragment, useCallback, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import {
  dateFormatter,
  formatDatewithMonth
} from '../../../utilities/dateFormatter';
import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import { FORM_TEXTS } from '../../utils/formText';
import TableDataLoader from '../../components/common/TableDataLoader';
import TableNoDataFound from '../../components/common/TableNoDataFound';

const formatter = new Intl.NumberFormat('en-US', {
  style: 'decimal',
  currency: 'BDT'
});

const { REPORT_TITLE_TXT, CASHFLOW_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const { CASHFLOW_REPORT_TXT } = FORM_TEXTS;

const CashFlowReportPreview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const reportRef = useRef();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);

  const queryParams = {
    // ToDate: "12-12-2030",
  };

  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }

  const {
    data,
    isLoading: cashFlowDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetCashFlowReport,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const tableData = data?.data?.result ??  [];

  const transactionDate = formatDatewithMonth(data?.data?.previousYear);

  const lastYearDate = formatDatewithMonth(data?.data?.presentYear);
 
  const fnRenderRows = (tData) => {
    const fnCheckIsHeading = (status) => {
      if (status === 'H') {
        return true;
      } else {
        return false;
      }
    };

    const fnTextStyle = (status) => {
      if (status === 'T') {
        return 'fw-bold px-4';
      } else if (status === 'H') {
        return 'fw-bold';
      } else if (status === 'N') {
        return 'fw-normal px-4';
      }
    };

    const fnAmountTextStyle = (status) => {
      if (status === 'T') {
        return 'p-2 text-end fw-bold';
      } else {
        return 'p-2 text-end';
      }
    };

    const fnReturnTableData = (item) => {
      return (
        <tr>
          {/* description */}
          <td
            colSpan={fnCheckIsHeading(item?.status) ? 3 : 1}
            className={fnTextStyle(item?.status || 'N')}
            style={{
              background: fnCheckIsHeading(item?.status) ? '#e1e1e3' : 'default'
            }}>
            {item?.description || ''}
          </td>
          {/* previous Year Amount */}
          <td
            className={`${fnAmountTextStyle(item?.status || 'N')} ${
              fnCheckIsHeading(item?.status) ? 'd-none' : 'd-inline-bloc'
            }`}>
            {item?.previousYearAmt > 0
              ? formatter.format(item?.previousYearAmt)
              : `(${formatter.format(Math.abs(item?.previousYearAmt))})`}
          </td>
          {/* present year amount */}
          <td
            className={`${fnAmountTextStyle(item?.status || 'N')} ${
              fnCheckIsHeading(item?.status) ? 'd-none' : 'd-inline-bloc'
            }`}>
            {item?.presentYearAmt > 0
              ? formatter.format(item?.presentYearAmt)
              : `(${formatter.format(Math.abs(item?.presentYearAmt))})`}
          </td>
        </tr>
      );
    };

    if (tData && tData?.length > 0) {
      return tData.map((item, index) =>
        item?.status === 'T' ? (
          <Fragment key={index}>
            {fnReturnTableData(item)}
            <tr>
              <td className="p-1" colSpan={3}>
                &nbsp;
              </td>
            </tr>
          </Fragment>
        ) : (
          <Fragment key={index}>{fnReturnTableData(item)}</Fragment>
        )
      );
    } else {
      return (
        <TableNoDataFound/>
      );
    }
  };

  const filteredByParentGlList = useCallback((arr) => {
    return (
      arr?.length > 0 &&
      arr?.filter((item) => {
        if (item.isParent !== 'C') {
          if (item.trailBalanceTrees && item.trailBalanceTrees.length > 0) {
            item.trailBalanceTrees = filteredByParentGlList(
              item.trailBalanceTrees
            );
          }
          return true;
        }
        return false;
      })
    );
  }, []);

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      if (obj?.status === 'H') {
        return {
          Details: obj?.description
        };
      } else {
        return {
          Details: obj?.description,
          'Previous Year Amount': obj?.previousYearAmt,
          'Present Year Amount': obj?.presentYearAmt
        };
      }
    };

    exportToExcel(
      tableData,
      CASHFLOW_REPORT_TXT,
      setIsLoading,
      transformProperties,
      true
    );
  };

  return (
    <div>
      <PageTitle
        activeMenu={CASHFLOW_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={CASHFLOW_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded ">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={'PDF'}>
            <button
              onClick={() =>
                exportPdfAndSaveAsync(reportRef, CASHFLOW_REPORT_TXT)
              }
              className={`btn btn-success shadow sharp me-1`}
              disabled={isLoading || cashFlowDataLoading}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'Excel'}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading || cashFlowDataLoading}>
              <SiMicrosoftexcel className="fs-3" />
            </button>
          </CommonTooltip>
        </div>
        <div ref={reportRef} className="bg-white rounded px-3 py-4">
          <Table className=" table-hover table-responsive">
            <thead className="thead-white "></thead>
            <thead className="thead-primary">
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  Statement of Cash Flow
                </td>
              </tr>
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  {dateFormatter(queryParams?.fromDate)}
                  &emsp; To &emsp;
                  {dateFormatter(queryParams?.toDate)}
                </td>
              </tr>

              <tr>
                <th className="p-2">Account Information</th>
                <th className="p-2 text-end">Amount ({transactionDate})</th>
                <th className="p-2 text-end">Amount ({lastYearDate})</th>
              </tr>
            </thead>
            
            <tbody>
              {cashFlowDataLoading && <TableDataLoader/>}
              {!cashFlowDataLoading && fnRenderRows(tableData)}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default CashFlowReportPreview;
