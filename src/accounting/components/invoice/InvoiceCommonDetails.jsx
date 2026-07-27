import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdAdd, MdRemove } from 'react-icons/md';
// import { dateFormatterUTC } from '../../../utilities/dateFormatter';
import { getSCEIndicator } from '../../utils/constants';
import toWords from '../../utils/numberToWordsBD';
import amountFormatter, { parseAmountToNumber } from '../../utils/other-text';
import TableNoDataFound from '../common/TableNoDataFound';
import { orderTransactionDataWithSorting } from '../../pages/ota-integration/VoucherTypeParticularMapCreate';
import { dateFormatter } from '../../utilities/acc_dateFormatter';
import renderUnicode from '../../utilities/unicodeRenderer';
import useAccessPermission from '../../hooks/useAccessPermission';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';

// This theme's --success/--info (#144bab / #1564b5) are both similarly deep
// blue, so the usual Bootstrap .table-info/.table-success contextual row
// classes render nearly identically here - explicit blue/green tints
// instead, so the two conversion rows stay visually distinct.
const CONVERSION_USD_BG = 'rgba(13, 110, 253, 0.15)';
const CONVERSION_BDT_BG = 'rgba(25, 135, 84, 0.15)';

const InvoiceCommonDetails = ({
  isReport = false,
  disabledNarration,
  register,
  genParticularValue = '',
  voucherInfo = {},
  cModuleWiseTransactionDetails = []

  // prePostingTransactionId,
  // transactionMasterId,
}) => {
  const {
    totalDrCrAmount = '',
    transNo = '',
    transDate = '',

    entryUser = '',
    entryDate = '',
    postingUser = '',
    postingDate = '',

    postingStatus = false,
    voucherCategoryName = '',
    currencyInformationCode = '',
    currencyInformationSymbol = '',
    totalInBDT = '',
    totalInUSD = ''

    // prePostingTransactionId: prePostingTrnsactionId,
    // transactionMasterId,
    // clearingDate
  } = voucherInfo || {};

  const usdConversionRate =
    voucherInfo?.moduleWiseTransactionDetails?.[0]?.usdConversionRate;

  const bdtConversionRate =
    voucherInfo?.moduleWiseTransactionDetails?.[0]?.bdtConversionRate;

  function totalDrCrAmountInWords() {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      return toWords?.convert(amountToNumber);
    }
    return '';
  }

  const { hasPermission: shouldShowTaxColumn } = useAccessPermission(
    AccountingComponentCode.TaxPermission
  );

  const [showConversions, setShowConversions] = useState(false);

  return (
    <Fragment>
      <Table className={`table-responsive table-bordered`}>
        <thead className="thead-white"></thead>
        <thead>
          <tr>
            <td className="p-2">
              <span className="fw-bolder">Voucher No.: </span>
              {transNo}
            </td>

            <td className="p-2  text-end">
              <span className="fw-bolder">Voucher Date: </span>
              {transDate ? dateFormatter(transDate) : ''}
            </td>
          </tr>
          <tr>
            <td className="p-2">
              <span className="fw-bolder">Voucher Type: </span>
              {voucherCategoryName}
            </td>

            <td className="p-2  text-end">
              <span className="fw-bolder">Posting Status:</span>
              {postingStatus ? ' Posted' : ' Unposted'}
            </td>
          </tr>
        </thead>
      </Table>

      <Table responsive className="table-bordered table-container">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="common-table-header-text fw-normal py-1">
              SL
            </th>
            <th scope="col" className="common-table-header-text fw-normal py-1">
              Account Number
            </th>
            <th scope="col" className="common-table-header-text fw-normal py-1">
              Account Name
            </th>
            <th scope="col" className="common-table-header-text fw-normal py-1">
              S / C / E
            </th>
            <th
              scope="col"
              className="common-table-header-text fw-normal py-1 text-end">
              Dr. Amount{' '}
              {`(${currencyInformationCode} - ${renderUnicode(currencyInformationSymbol)})`}
            </th>
            <th
              scope="col"
              className="common-table-header-text fw-normal py-1 text-end">
              Cr. Amount{' '}
              {`(${currencyInformationCode} - ${renderUnicode(currencyInformationSymbol)})`}
            </th>
            <th scope="col" className="fs-6 fw-normal py-1">
              Description
            </th>
            {shouldShowTaxColumn && (
              <th
                scope="col"
                className="common-table-header-text fw-normal py-1">
                Tax Status
              </th>
            )}
          </tr>
        </thead>

        <tbody>
          {cModuleWiseTransactionDetails?.length === 0 ? (
            <TableNoDataFound colSpan={7} />
          ) : (
            orderTransactionDataWithSorting(
              cModuleWiseTransactionDetails,
              'serialNo'
            )?.map((item = {}, index) => {
              return (
                <Fragment key={index}>
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td className="">{item?.chartOfAccountNo ?? ''}</td>

                    <td className="">
                      {[
                        item?.chartofAccountName,
                        ...(item?.dimensionNamesOrdered ?? [])
                      ]
                        .filter(Boolean)
                        .join('  ➜  ')}
                    </td>

                    <td className="text-wrap" style={{ maxWidth: '300px' }}>
                      {getSCEIndicator(item)}
                    </td>

                    <td
                      className="text-end"
                      style={{
                        backgroundColor:
                          item?.isDebitAmount === true
                            ? 'rgba(12, 189, 80, 0.58)'
                            : undefined,
                        color:
                          item?.isDebitAmount === true ? '#ffffff' : undefined
                      }}>
                      {item?.drCrAmount > 0
                        ? amountFormatter(item?.drCrAmount)
                        : 0}
                    </td>

                    <td
                      className="text-end"
                      style={{
                        backgroundColor:
                          item?.isDebitAmount === false
                            ? 'rgba(209, 10, 10, 0.66)'
                            : undefined,
                        color:
                          item?.isDebitAmount === false ? '#ffffff' : undefined
                      }}>
                      {item?.drCrAmount < 0
                        ? amountFormatter(-item?.drCrAmount)
                        : 0}
                    </td>

                    <td
                      className=""
                      style={{
                        maxWidth: '300px',
                        wordWrap: 'break-word',
                        whiteSpace: 'normal'
                      }}>
                      {item?.accountParticular ?? ''}
                    </td>

                    {shouldShowTaxColumn && (
                      <td>
                        {item?.isIgnore ? (
                          <span
                            style={{
                              color: 'var(--danger)',
                              textAlign: 'center',
                              display: 'block'
                            }}>
                            Excluded
                          </span>
                        ) : (
                          <span
                            style={{
                              color: 'var(--success)',
                              textAlign: 'center',
                              display: 'block'
                            }}>
                            Included
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                </Fragment>
              );
            })
          )}

          <tr>
            <td colSpan="3">
              <button
                type="button"
                onClick={() => setShowConversions((v) => !v)}
                className="d-flex align-items-center justify-content-center border-0"
                style={{
                  width: '1.5rem',
                  height: '1.5rem',
                  padding: 0,
                  lineHeight: 1,
                  borderRadius: '0.25rem',
                  backgroundColor: 'var(--primary)',
                  color: 'var(--on-primary)'
                }}
                aria-label={
                  showConversions
                    ? 'Hide converted amounts'
                    : 'Show converted amounts'
                }
                title={showConversions ? 'Hide' : 'Show'}>
                {showConversions ? <MdRemove size={14} /> : <MdAdd size={14} />}
              </button>
            </td>
            <td className="text-end">Total Amount :</td>
            <td className="text-end">
              {amountFormatter(totalDrCrAmount) || ''}
            </td>
            <td className="text-end">
              {amountFormatter(totalDrCrAmount) || ''}
            </td>
          </tr>
          {showConversions && (
            <React.Fragment>
              <tr>
                <td
                  colSpan="3"
                  style={{ backgroundColor: CONVERSION_USD_BG }}></td>
                <td
                  className="text-end"
                  style={{ backgroundColor: CONVERSION_USD_BG }}>
                  Converted to USD ({'\u0024'}{' '}
                  {amountFormatter(usdConversionRate)}) :
                </td>
                <td
                  className="text-end"
                  style={{ backgroundColor: CONVERSION_USD_BG }}>
                  {amountFormatter(totalInUSD) || ''}
                </td>
                <td
                  className="text-end"
                  style={{ backgroundColor: CONVERSION_USD_BG }}>
                  {amountFormatter(totalInUSD) || ''}
                </td>
                <td
                  colSpan={shouldShowTaxColumn ? 2 : 1}
                  style={{ backgroundColor: CONVERSION_USD_BG }}></td>
              </tr>
              <tr>
                <td
                  colSpan="3"
                  style={{ backgroundColor: CONVERSION_BDT_BG }}></td>
                <td
                  className="text-end"
                  style={{ backgroundColor: CONVERSION_BDT_BG }}>
                  Converted to BDT ({'\u09F3'}{' '}
                  {amountFormatter(bdtConversionRate)}) :
                </td>
                <td
                  className="text-end"
                  style={{ backgroundColor: CONVERSION_BDT_BG }}>
                  {amountFormatter(totalInBDT) || ''}
                </td>
                <td
                  className="text-end"
                  style={{ backgroundColor: CONVERSION_BDT_BG }}>
                  {amountFormatter(totalInBDT) || ''}
                </td>
                <td
                  colSpan={shouldShowTaxColumn ? 2 : 1}
                  style={{ backgroundColor: CONVERSION_BDT_BG }}></td>
              </tr>
            </React.Fragment>
          )}
        </tbody>
      </Table>

      <Table className={`table-responsive table-bordered`}>
        <thead className="thead-white "></thead>
        <thead>
          <tr>
            <td className="p-2 " colSpan={4}>
              <div className="d-flex gap-2 align-items-center w-100">
                <span className="w-25">Amount In Words : </span>
                <input
                  className="px-2 py-1 w-75 rounded-1 border"
                  type="text"
                  value={totalDrCrAmountInWords()}
                  disabled={true}
                />
              </div>
            </td>
          </tr>

          <tr>
            <td className="p-2 " colSpan={4}>
              <div className="d-flex gap-2 align-items-center w-100">
                <span className="w-25">Particular : </span>
                {isReport ? (
                  <textarea
                    className="px-2 py-1 w-75 rounded-1 border"
                    rows={2}
                    disabled={true}
                    value={genParticularValue}
                  />
                ) : (
                  <textarea
                    className="px-2 py-1 w-75 rounded-1"
                    rows={2}
                    disabled={disabledNarration}
                    {...register('genParticular')}
                  />
                )}
              </div>
            </td>
          </tr>

          <tr>
            <td className="p-2" colSpan={2}>
              Entry User : {entryUser ?? ''}
            </td>
            <td className="p-2" colSpan={2}>
              Posting User : {postingUser ?? ''}
            </td>
          </tr>
          <tr>
            <td className="p-2" colSpan={2}>
              Entry Date : {entryDate ? dateFormatter(entryDate) : ''}
            </td>
            <td className="p-2" colSpan={2}>
              Posting Date : {postingDate ? dateFormatter(postingDate) : ''}
            </td>
          </tr>
        </thead>
      </Table>
    </Fragment>
  );
};

export default InvoiceCommonDetails;
