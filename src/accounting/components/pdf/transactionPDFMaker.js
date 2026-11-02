// --- third-party packages ---
import pdfMake from 'pdfmake/build/pdfmake.js';

// --- @accounting module ---
import {
  formatBaseAmount,
  formatBaseConversionRate,
  isBaseAmountShown
} from '@accounting/components/invoice/baseCurrencyAmount';
import {
  dateFormatter,
  formatDateWithMonth
} from '@accounting/utilities/acc_dateFormatter';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { getPdfCompany } from '@accounting/utilities/pdfCompanyStore';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import { resolveCurrencyCode } from '@accounting/utils/branchCurrency';
import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { convertAmountToWords } from '@accounting/utils/numberToWordsBD';
import amountFormatter, {
  parseAmountToNumber
} from '@accounting/utils/other-text';

// One size for every table in this PDF (header, line items, words/users), so
// they stay visually consistent. 7pt rather than the app-wide 8pt default:
// the line-item table can carry up to 10 columns on a portrait page, and the
// smaller size lets more of each row fit before it wraps. The title keeps its
// own 'header' style.
const PDF_FONT_SIZE = 7;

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
  showGlText = false,
  /**
   * The on-screen twin's `showBaseCurrency`: allows the Base Amount column and
   * the "Converted to <base>" row. Saved vouchers only - previews carry none of
   * the base-currency figures. Pass it wherever the screen passes its own flag.
   */
  showBaseCurrency = false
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
    totalInBaseCurrency = '',
    baseToBranchCurrencyRate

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

  // Same Base Amount column as the screen (InvoiceCommonDetails), on the same
  // rule. This builder is not a component, so the company comes from the PDF
  // store UserProvider keeps in sync instead of from context.
  const baseCurrencyCode =
    getPdfCompany().company?.baseCurrencyCode?.toUpperCase() ?? '';
  const showBaseAmount =
    showBaseCurrency && isBaseAmountShown(baseCurrencyCode);

  // Code only in the label, no symbol - see the currencyCode note above.
  const baseConversionRate = formatBaseConversionRate(baseToBranchCurrencyRate);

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
    ...(showBaseAmount
      ? [
          {
            text: `Base Amount (${baseCurrencyCode})`,
            bold: true,
            alignment: 'center',
            color: headerText,
            fillColor: headerBg,
            border: [false, false, false, false]
          }
        ]
      : []),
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
      exchangeRateInfo,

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
        crAmount: amountFormatter(Math.abs(crAmount) || 0),
        baseAmount: formatBaseAmount(exchangeRateInfo, baseCurrencyCode)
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
      ...(showBaseAmount
        ? [
            {
              text: item['baseAmount'],
              alignment: 'right'
            }
          ]
        : []),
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
      ...(showBaseAmount ? [{}] : []),
      {},
      {}
    ],
    // "Converted to <base>" - the screen's row, on the same rule as the Base
    // Amount column. Always printed (the screen's +/- toggle has no PDF
    // counterpart).
    ...(showBaseAmount
      ? [
          [
            {
              text: `Converted to ${baseCurrencyCode}${
                baseConversionRate ? ` (${baseConversionRate})` : ''
              }:`,
              colSpan: totalLabelColSpan,
              alignment: 'right'
            },
            ...totalLabelPlaceholders,
            {
              text: amountFormatter(totalInBaseCurrency || 0),
              alignment: 'right'
            },
            {
              text: amountFormatter(totalInBaseCurrency || 0),
              alignment: 'right'
            },
            {},
            {},
            {}
          ]
        ]
      : [])
  ];

  const docDef = createDocDef(
    {
      pageOrientation: 'portrait',
      content: [
        {
          fontSize: PDF_FONT_SIZE,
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
          fontSize: PDF_FONT_SIZE,
          table: {
            headerRows: 1,
            // Fitted by pdfmake to the portrait page (~515pt between the
            // margins) rather than hand-set point widths. Fixed widths had to
            // be re-summed for every optional column and never counted the
            // 8pt cell padding + 1pt rule each column adds - with Base Amount
            // (or GL Text) on, the table ran off the right edge.
            //   'auto' - figures and short codes: exactly as wide as their
            //            widest value, and a number is never wrapped mid-way.
            //   '*'    - the free text: shares whatever width is left.
            widths: [
              'auto', // SL
              'auto', // Account No
              '*', // Account Name
              ...(showGlText ? ['*'] : []),
              'auto', // Sub Ledger
              'auto', // Debit
              'auto', // Credit
              ...(showBaseAmount ? ['auto'] : []),
              '*', // Description
              'auto' // Reference
            ],
            body: tableBody
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        },

        { text: '.', color: '#fff' },
        {
          fontSize: PDF_FONT_SIZE,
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
