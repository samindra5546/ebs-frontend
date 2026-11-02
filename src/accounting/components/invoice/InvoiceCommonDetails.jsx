// --- third-party packages ---
import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdAdd, MdRemove } from 'react-icons/md';

// --- @accounting module ---
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import { getSCEIndicator } from '@accounting/utils/constants';
import { currencySymbolFor } from '@accounting/utils/currencyCatalog';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import { orderTransactionDataWithSorting } from '@accounting/utils/orderTransactionData';
import amountFormatter, {
  parseAmountToNumber
} from '@accounting/utils/other-text';

// --- other modules ---
import { AccountingComponentCode } from '@/constants/PermissionComponentCode';
import { useUserContext } from '@/context/UserProvider';

// --- local ---
import TableNoDataFound from '../common/TableNoDataFound';
import {
  formatBaseAmount,
  formatBaseConversionRate,
  isBaseAmountShown
} from './baseCurrencyAmount';
import './InvoiceCommonDetails.css';

// An explicit tint rather than Bootstrap's .table-info: this theme's --info is
// a deep blue, so the contextual class would barely read as a highlight.
const CONVERSION_BG = 'rgba(13, 110, 253, 0.15)';

/**
 * One "Converted to X" total row.
 *
 * Always rendered - never conditionally mounted - so the open/close can
 * actually animate; `isOpen` only toggles a class. See
 * InvoiceCommonDetails.css for how a table row is collapsed without being able
 * to wrap it in a container.
 *
 * Cell content goes inside a `.conversion-cell` span so it can be clipped while
 * the row's height animates; empty spacer cells don't need one.
 */
const ConversionRow = ({
  isOpen,
  background,
  label,
  value,
  leadingColSpan,
  trailingColSpan
}) => (
  <tr
    className={`conversion-row${isOpen ? ' conversion-row--open' : ''}`}
    style={{ '--conversion-row-bg': background }}
    aria-hidden={!isOpen}>
    <td colSpan={leadingColSpan}></td>
    <td className="text-end">
      <span className="conversion-cell">{label}</span>
    </td>
    <td className="text-end">
      <span className="conversion-cell">{value}</span>
    </td>
    <td className="text-end">
      <span className="conversion-cell">{value}</span>
    </td>
    <td colSpan={trailingColSpan}></td>
  </tr>
);

const InvoiceCommonDetails = ({
  isReport = false,
  disabledNarration,
  register,
  genParticularValue = '',
  voucherInfo = {},
  cModuleWiseTransactionDetails = [],
  /**
   * Adds a GL Text column after Account Name.
   *
   * Opt-in, and default off: this component backs eight screens (voucher list,
   * batch details, the report detail views, the asset voucher previews), and
   * `glText` is only meaningful on the ACC Integration map previews, where a
   * row may describe an account by text before one is mapped to it.
   */
  showGlText = false,
  /**
   * Allows the Base Amount column and the "Converted to <base>" row (still only
   * when the branch currency differs from the base - see baseCurrencyAmount.js).
   *
   * Opt-in, default off: only SAVED vouchers carry the figures they show
   * (`exchangeRateInfo` per row, `totalInBaseCurrency`, `baseToBranchCurrencyRate`).
   * The previews this component also renders - OTA map previews, the asset
   * voucher previews - have none of them and would print an empty column and a
   * 0.00 row. Pass it wherever transactionPDFMaker gets it too.
   */
  showBaseCurrency = false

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
    // `currencyInformationSymbol` is deliberately NOT read any more - see
    // currencyCode/currencyLabel below.
    totalInBaseCurrency = '',
    baseToBranchCurrencyRate

    // prePostingTransactionId: prePostingTrnsactionId,
    // transactionMasterId,
    // clearingDate
  } = voucherInfo || {};

  /**
   * ONE currency for this voucher, resolved once and used by both the Dr./Cr.
   * column headers and the amount-in-words underneath them.
   *
   * Two things were wrong before:
   *  - an absent code left the header reading "( - )" while the words below it
   *    still said "Taka", because the converter assumed BDT;
   *  - the symbol arrived as its OWN prop, so nothing tied it to the code -
   *    two screens pass a real code with an empty symbol and rendered
   *    "(BDT - )".
   * Resolving the code (branch currency when the record has none) and deriving
   * the symbol from it makes both impossible.
   */
  const currencyCode = resolveCurrencyCode(currencyInformationCode);

  function totalDrCrAmountInWords() {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      // Spelled in the voucher's OWN currency - the same code already shown
      // beside the Dr./Cr. amount columns above. Without it every voucher read
      // as Taka regardless, and non-BDT amounts were also grouped in
      // lakh/crore.
      return convertAmountToWords(amountToNumber, currencyCode);
    }
    return '';
  }
  const { companyInfo } = useUserContext();

  // Company base currency - the Base Amount column and the "Converted to"
  // row both report in it, so both (and the row's +/- toggle) appear on the
  // same rule: only when the active branch's currency is not the base. On a
  // base-currency branch the row would just restate the total at a rate of 1.
  // See baseCurrencyAmount.js.
  const baseCurrencyCode = companyInfo?.baseCurrencyCode?.toUpperCase() ?? '';
  const showBaseAmount =
    showBaseCurrency && isBaseAmountShown(baseCurrencyCode);

  const baseConversionRate = formatBaseConversionRate(baseToBranchCurrencyRate);
  const baseConversionRateText = baseConversionRate
    ? [currencySymbolFor(baseCurrencyCode), baseConversionRate]
        .filter(Boolean)
        .join(' ')
    : '';

  /**
   * SL + Account Number + Account Name, plus GL Text when it renders.
   *
   * Every full-width spacer cell in this table spans exactly these, so they all
   * read it from here - a hand-written `colSpan="3"` left behind would shift
   * the Total Amount row one column out of line the moment GL Text is on.
   */
  const leadingColSpan = showGlText ? 4 : 3;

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
            {showGlText && (
              <th
                scope="col"
                className="common-table-header-text fw-normal py-1">
                GL Text
              </th>
            )}
            <th scope="col" className="common-table-header-text fw-normal py-1">
              {/* S / C / E */}
              Sub Ledger
            </th>
            <th
              scope="col"
              className="common-table-header-text fw-normal py-1 text-end">
              Debit{currencyCode ? ` (${currencyCode})` : ''}
            </th>
            <th
              scope="col"
              className="common-table-header-text fw-normal py-1 text-end">
              Credit{currencyCode ? ` (${currencyCode})` : ''}
            </th>
            {showBaseAmount && (
              <th
                scope="col"
                className="common-table-header-text fw-normal py-1 text-end">
                Base Amount ({baseCurrencyCode})
              </th>
            )}
            <th scope="col" className="fs-6 fw-normal py-1">
              Description
            </th>
            <th scope="col" className="fs-6 fw-normal py-1">
              Reference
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
            <TableNoDataFound
              colSpan={(showGlText ? 9 : 8) + (showBaseAmount ? 1 : 0)}
            />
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
                        .join(' > ')}
                    </td>

                    {showGlText && (
                      <td className="text-wrap" style={{ maxWidth: '200px' }}>
                        {item?.glText ?? ''}
                      </td>
                    )}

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

                    {showBaseAmount && (
                      <td className="text-end">
                        {formatBaseAmount(
                          item?.exchangeRateInfo,
                          baseCurrencyCode
                        )}
                      </td>
                    )}

                    <td
                      className=""
                      style={{
                        maxWidth: '300px',
                        wordWrap: 'break-word',
                        whiteSpace: 'normal'
                      }}>
                      {item?.accountParticular ?? ''}
                    </td>

                    <td
                      style={{
                        maxWidth: '300px',
                        wordWrap: 'break-word',
                        whiteSpace: 'normal'
                      }}>
                      {item?.reference ?? ''}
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
            <td colSpan={leadingColSpan}>
              {showBaseAmount && (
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
                  {showConversions ? (
                    <MdRemove size={14} />
                  ) : (
                    <MdAdd size={14} />
                  )}
                </button>
              )}
            </td>
            <td className="text-end">Total Amount :</td>
            <td className="text-end">
              {amountFormatter(totalDrCrAmount) || ''}
            </td>
            <td className="text-end">
              {amountFormatter(totalDrCrAmount) || ''}
            </td>
          </tr>
          {showBaseAmount && (
            <ConversionRow
              isOpen={showConversions}
              background={CONVERSION_BG}
              label={`Converted to ${baseCurrencyCode}${
                baseConversionRateText ? ` (${baseConversionRateText})` : ''
              } :`}
              value={amountFormatter(totalInBaseCurrency) || ''}
              leadingColSpan={leadingColSpan}
              // Base Amount + Description + Reference (+ Tax Status).
              trailingColSpan={shouldShowTaxColumn ? 4 : 3}
            />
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
