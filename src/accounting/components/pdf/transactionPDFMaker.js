// --- third-party packages ---
import pdfMake from 'pdfmake/build/pdfmake.js';

// --- @accounting module ---
import {
  dateFormatter,
  formatDateWithMonth
} from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import amountFormatter, {
  parseAmountToNumber
} from '@accounting/utils/other-text';

const readCssVar = (name, fallback) => {
  if (typeof window === 'undefined' || !document?.documentElement)
    return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
};

const transactionPDFMaker = ({
  voucherInfo = {},
  voucherDetails = [],
  /**
   * Adds a GL Text column after Account Name, matching the on-screen twin's
   * `showGlText` (InvoiceCommonDetails).
   *
   * Opt-in and default off for the same reason: this builder serves every
   * voucher PDF in the app, and `glText` only means something on the ACC
   * Integration map previews. Pass it wherever the screen passes its own flag,
   * or the download stops matching what was on screen.
   */
  showGlText = false
}) => {
  const headerBg = readCssVar('--primary', '#c2c5cc');
  const headerText = readCssVar('--on-primary', '#212529');

  const {
    totalDrCrAmount = '',
    transNo = '',
    transDate = '',
    genParticular = '',

    entryUser = '',
    entryDate = '',
    postingUser: postingBy = '',
    postingDate = '',

    voucherCategoryName = '',
    postingStatus = false,

    currencyInformationCode = '',
    totalInBDT = '',
    totalInUSD = ''

    // prePostingTransactionId: prePostingTrnsactionId,
    // transactionMasterId,
    // clearingDate
  } = voucherInfo || {};

  /**
   * Same resolution as the on-screen twin (InvoiceCommonDetails): the voucher's
   * own currency, falling back to the active branch's rather than an assumed
   * BDT, so the Dr./Cr. column labels and the amount-in-words always agree.
   *
   * CODE ONLY here - no symbol, unlike the screen, which prints "(BDT - ৳)".
   * That is deliberate and must stay: pdfmake's embedded fonts have no glyph
   * for the Taka sign (and most other non-Latin currency symbols), so a symbol
   * renders as a blank box in the PDF. Do not "restore" it for parity with the
   * screen - the divergence is the font's limit, not an oversight.
   */
  const currencyCode = resolveCurrencyCode(currencyInformationCode);

  const usdConversionRate =
    voucherInfo?.moduleWiseTransactionDetails?.[0]?.usdConversionRate;

  const bdtConversionRate =
    voucherInfo?.moduleWiseTransactionDetails?.[0]?.bdtConversionRate;

  function totalDrCrAmountInWords() {
    if (totalDrCrAmount) {
      const amountToNumber = parseAmountToNumber(totalDrCrAmount);
      // Same currency the Dr./Cr. column headers below are labelled with, so
      // the printed words and the printed figures can never disagree.
      return convertAmountToWords(amountToNumber, currencyCode);
    }
    return '';
  }

  const tableColumns = [
    {
      text: 'SL',
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    {
      text: 'Account No',
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    {
      text: 'Account Name',
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    ...(showGlText
      ? [
          {
            text: 'GL Text',
            bold: true,
            alignment: 'center',
            color: headerText,
            fillColor: headerBg,
            border: [false, false, false, false]
          }
        ]
      : []),
    {
      // text: 'S / C / E',
      text: 'Sub Ledger',
      // text: 'SPGL',
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    {
      text: `Debit${currencyCode ? ` (${currencyCode})` : ''}`,
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    {
      text: `Credit${currencyCode ? ` (${currencyCode})` : ''}`,
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    {
      text: 'Description',
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    },
    {
      text: 'Reference',
      bold: true,
      alignment: 'center',
      color: headerText,
      fillColor: headerBg,
      border: [false, false, false, false]
    }
  ];

  /**
   * What the "Total Amount:" label spans: SL + Account No + Account Name +
   * Sub Ledger, plus GL Text when it renders.
   *
   * Derived rather than written twice. pdfmake needs a `{}` placeholder for
   * every column a colSpan swallows, so the count and the span have to move
   * together - one short and every later cell in that row shifts a column
   * left.
   */
  const totalLabelColSpan = showGlText ? 5 : 4;
  const totalLabelPlaceholders = Array.from(
    { length: totalLabelColSpan - 1 },
    () => ({})
  );

  const tableRows = voucherDetails?.map(
    ({
      accName,
      accNo,
      accountParticular,
      reference,
      crAmount,
      drAmount,
      indicator,
      glText,

      chartofAccountName,
      dimensionNamesOrdered,
      departmentSetupName = '',
      airportName = '',
      posName = ''
    }) => {
      const combinedAccName = [
        chartofAccountName,
        ...(dimensionNamesOrdered ?? [
          departmentSetupName,
          airportName,
          posName
        ])
      ]
        .filter(Boolean)
        .join(' > ');

      return {
        accNo: accNo || '',
        accName: combinedAccName || accName || '',
        glText: glText || '',
        indicator: indicator || '',
        accountParticular: accountParticular || '',
        reference: reference || '',
        drAmount: amountFormatter(Math.abs(drAmount) || 0),
        crAmount: amountFormatter(Math.abs(crAmount) || 0)
      };
    }
  );

  const tableBody = [
    tableColumns,
    ...(tableRows || []).map((item, index) => [
      {
        text: index + 1,
        alignment: ''
      },
      {
        text: item['accNo'],
        alignment: ''
      },
      {
        text: item['accName'],
        alignment: ''
      },
      ...(showGlText
        ? [
            {
              text: item['glText'],
              alignment: ''
            }
          ]
        : []),
      {
        text: item['indicator'],
        alignment: 'center'
      },
      {
        text: item['drAmount'],
        alignment: 'right'
      },
      {
        text: item['crAmount'],
        alignment: 'right'
      },
      {
        text: item['accountParticular'],
        alignment: ''
      },
      {
        text: item['reference'],
        alignment: ''
      }
    ]),
    [
      {
        text: 'Total Amount:',
        colSpan: totalLabelColSpan,
        alignment: 'right'
      },
      ...totalLabelPlaceholders,
      {
        text: amountFormatter(totalDrCrAmount || 0),
        alignment: 'right'
      },
      {
        text: amountFormatter(totalDrCrAmount || 0),
        alignment: 'right'
      },
      {},
      {}
    ]
    // [
    //   {
    //     text: `Converted to USD (${amountFormatter(usdConversionRate)}):`, //\u0024
    //     colSpan: 4,
    //     alignment: 'right'
    //   },
    //   {},
    //   {},
    //   {},
    //   {
    //     text: amountFormatter(totalInUSD || 0),
    //     alignment: 'right'
    //   },
    //   {
    //     text: amountFormatter(totalInUSD || 0),
    //     alignment: 'right'
    //   },
    //   {}
    // ],
    // [
    //   {
    //     // text: `Converted to BDT (৳ ${amountFormatter(bdtConversionRate)}):`,
    //     text: `Converted to BDT (${amountFormatter(bdtConversionRate)}):`, //\u09F3
    //     colSpan: 4,
    //     alignment: 'right'
    //   },
    //   {},
    //   {},
    //   {},
    //   {
    //     text: amountFormatter(totalInBDT || 0),
    //     alignment: 'right'
    //   },
    //   {
    //     text: amountFormatter(totalInBDT || 0),
    //     alignment: 'right'
    //   },
    //   {}
    // ]
  ];

  const docDef = createDocDef(
    {
      pageOrientation: 'portrait',
      content: [
        {
          fontSize: 8,
          table: {
            widths: ['*', '*'],
            body: [
              [
                {
                  text: 'Transaction Details',
                  colSpan: 2,
                  alignment: 'center',
                  style: 'header'
                },
                {}
              ],
              [
                {
                  text: `Voucher Number: ${transNo}`,
                  alignment: 'left'
                },

                {
                  text: `Voucher Date: ${formatDateWithMonth(transDate) || ''}`,
                  alignment: 'right'
                  // color: '#fff'
                }
              ],
              [
                {
                  text: `Voucher Type: ${voucherCategoryName}`,
                  alignment: 'left'
                },
                {
                  text: `Posting Status: ${postingStatus ? ' Posted' : ' Unposted'}`,
                  alignment: 'right'
                }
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
        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            // Rescaled for portrait (was [20, 80, 100, 100, 65, 65, '*']
            // under landscape's wider usable page area).
            // SL, Account No, Account Name, [GL Text], Sub Ledger, Dr, Cr,
            // Description, Reference. Portrait content width is ~515pt; the fixed columns
            // come to 314 (370 with GL Text), leaving the Description star
            // enough to wrap in either case. Account No is kept narrow and
            // Debit/Credit wide so a long amount plus the currency code in
            // the header fits without wrapping.
            widths: [14, 54, 80, ...(showGlText ? [56] : []), 68, 65, 65, '*', 60],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        },

        { text: '.', color: '#fff' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: ['*', '*'],
            body: [
              [
                {
                  text: totalDrCrAmountInWords(),
                  alignment: 'center',
                  bold: true,
                  colSpan: 2
                },
                {}
              ],
              [
                {
                  text: `Particular: ${genParticular}`,
                  colSpan: 2
                },
                {}
              ],
              [
                { text: `Entry User: ${entryUser ?? ''}` },
                { text: `Posting User: ${postingBy ?? ''}` }
              ],
              [
                {
                  text: `Entry Date: ${entryDate ? dateFormatter(entryDate) : ''}`
                },
                {
                  text: `Posting Date: ${postingDate ? dateFormatter(postingDate) : ''}`
                }
              ]
            ]
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ]
    },
    'Transaction Details'
  );

  const printPDFprint = (content) => {
    pdfMake.createPdf(content, undefined, undefined, vfs_fonts).print();
  };

  const printPDF = (content, fileName) => {
    pdfMake
      .createPdf(content, undefined, undefined, vfs_fonts)
      .download(`${getFormattedFileName(fileName)}.pdf`);
  };

  return { docDef, printPDFprint, printPDF };
};

export default transactionPDFMaker;
