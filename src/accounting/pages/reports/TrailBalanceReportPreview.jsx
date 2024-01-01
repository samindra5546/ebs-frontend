import React, { useMemo, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { BsFiletypePdf } from 'react-icons/bs';
import { SiMicrosoftexcel } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { exportPdfAndSaveAsync } from '../../../utilities/exportPdfUtils';
import { API } from '../../api/endpoints';
import CommonTooltip from '../../components/common/CommonTooltip';
import useGET from '../../hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { exportToExcel } from '../../utils/exportToExcel';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import TableDataLoader from '../../components/common/TableDataLoader';

const formatter = new Intl.NumberFormat('en-US', {
  style: 'decimal',
  currency: 'BDT'
});

const { REPORT_TITLE_TXT, TRAILBALANCE_PREVIEW_TXT } = BREADCRUMB_TEXT.report;

const TrailBalanceReportPreview = () => {
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const reportRef = useRef();
  // Access search parameters from the location object
  const searchParams = new URLSearchParams(location.search);
  const queryParams = {};
  for (const [key, value] of searchParams.entries()) {
    queryParams[key] = value;
  }
  const {
    data,
    isLoading: trialBalanceDataLoading,
    isError,
    error,
    refetch
  } = useGET(
    API.GetTrailBalance,
    queryParams,
    Boolean(Object.values(queryParams).length)
  );

  const renderRows = (items, level = 0) => {
    return (
      items?.length > 0 &&
      items?.map((item) => {
        return (
          <React.Fragment key={item.accountNo}>
            <tr
              style={{
                background: `${level === 0 ? '#e1e1e3' : 'none'} `
              }}>
              <td
                style={{
                  paddingLeft: `${level * 10}px`,
                  margin: '8px'
                }}>
                <span
                  className={`p-2 ${
                    item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                  }`}>
                  {item.accountName} ({item.accountNo})
                </span>
              </td>
              <td
                className={`p-2 text-end ${
                  item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                }`}>
                {item?.parentAccountBalance > 0
                  ? formatter.format(item.parentAccountBalance)
                  : 0}
              </td>
              <td
                className={`p-2 text-end ${
                  item?.trailBalanceTrees?.length ? 'fw-bold' : ''
                }`}>
                {item.parentAccountBalance < 0
                  ? formatter.format(Math.abs(item.parentAccountBalance))
                  : 0}
              </td>
            </tr>
            {item.trailBalanceTrees &&
              renderRows(item.trailBalanceTrees, level + 1)}
          </React.Fragment>
        );
      })
    );
  };

  const handleExportExcel = () => {
    const transformProperties = (obj) => {
      return {
        'Account No': obj?.accountNo,
        'Account Name': obj?.accountName,
        'Dr. Amount':
          obj?.parentAccountBalance > 0
            ? formatter.format(obj?.parentAccountBalance)
            : 0,
        'Cr. Amount':
          obj?.parentAccountBalance < 0
            ? formatter.format(Math.abs(obj?.parentAccountBalance))
            : 0
      };
    };
    exportToExcel(
      data?.data?.chartofAccountTree,
      'Trail Balance Report',
      setIsLoading,
      transformProperties
    );
  };

  const filteredBySubGlList = useMemo(
    () =>
      data?.data?.chartofAccountTree?.reduce((acc, curr) => {
        if (curr.isParent === 'C') {
          acc.push(curr);
        }

        if (curr.trailBalanceTrees && curr.trailBalanceTrees.length) {
          const childArray = curr.trailBalanceTrees.filter(
            (child) => child.isParent === 'C'
          );
          acc.push(...childArray);
        }

        return acc;
      }, []),
    [data?.data?.chartofAccountTree]
  );

  return (
    <div>
      <PageTitle
        activeMenu={TRAILBALANCE_PREVIEW_TXT}
        motherMenu={REPORT_TITLE_TXT}
        pageContent={TRAILBALANCE_PREVIEW_TXT}
      />

      <div className="p-5 bg-white rounded ">
        <div className="d-flex justify-content-end gap-2 mb-2 me-3">
          <CommonTooltip text={'PDF'}>
            <button
              onClick={() =>
                exportPdfAndSaveAsync(reportRef, 'Trail Balance Preview')
              }
              className={`btn btn-success shadow sharp me-1`}
              disabled={isLoading || trialBalanceDataLoading}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'Excel'}>
            <button
              onClick={handleExportExcel}
              className={`btn btn-info shadow sharp me-1`}
              disabled={isLoading || trialBalanceDataLoading}>
              <SiMicrosoftexcel className="fs-3" />
            </button>
          </CommonTooltip>
        </div>

        <div
          // style={{ width: "210mm" }}
          ref={reportRef}
          className="bg-white rounded px-3 py-4">
          <Table className=" table-hover table-responsive">
            <thead className="thead-white "></thead>
            <thead className="thead-primary">
              <tr className="fs-4 fw-bold text-center">
                <td colSpan={3} className="text-center">
                  Trail Balance Report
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
                <th className="p-2 text-end">Dr. Amount</th>
                <th className="p-2 text-end">Cr. Amount</th>
              </tr>
            </thead>

            <tbody>
              {trialBalanceDataLoading && <TableDataLoader/>}
              {renderRows(
                queryParams?.accType === 'c'
                  ? filteredBySubGlList
                  : data?.data?.chartofAccountTree,
                queryParams?.accType === 'c' ? 1 : 0
              )}
              {data?.data?.chartofAccountTree &&
                !data?.data?.chartofAccountTree.length && (
                  <TableNoDataFound/>
                )}
              {!trialBalanceDataLoading &&  data?.data?.chartofAccountTree &&
              (<tr>
                <td className="text-end fw-bold" colSpan={1}>
                  Total Amount
                </td>
                <td className="p-2 text-end fw-bold">
                  {formatter.format(data?.data?.drAmmount ?? 0)}
                </td>
                <td className="p-2 text-end fw-bold">
                  {formatter.format(data?.data?.crAmmount ?? 0)}
                </td>
              </tr>)}
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default TrailBalanceReportPreview;
