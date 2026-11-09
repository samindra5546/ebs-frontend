import { getActiveBranch } from '@/utilities/localStorage';
import {
  REPORT_PRIMARY_BG,
  REPORT_PRIMARY_TEXT
} from '@accounting/utils/reportTheme';

import amountFormatter from '../../accounting/utils/other-text';
import {
  formatDateWithTime12H,
  formatDatewithMonth
} from '../../utilities/dateFormatter';

const htmlToText = (html) => {
  const doc = new DOMParser().parseFromString(html ?? '', 'text/html');
  return doc.body.textContent || '';
};

export const convertToString = (data) => {
  const concatenatedLabels = data?.reduce(
    (accumulator, currentValue, index) => {
      if (index !== 0) {
        accumulator += ',\n ';
      }
      return accumulator + currentValue?.label;
    },
    ''
  );
  return concatenatedLabels;
};

const getTotalAmount = (dataArr) =>
  dataArr?.requisitionDetails?.reduce((total, item) => {
    const amount = parseFloat(item.amount);
    if (!isNaN(amount)) {
      return total + amount;
    } else {
      return total;
    }
  }, 0);

/**
 * The currency code to print.
 *
 * The requisition API exposes NO currency code - `currencyInformationId` is the
 * only currency field on its DTOs and it is a `uuid`. The previous
 * `currencyInformationId === 1 ? 'BDT' : currencyInformationId` therefore could
 * never match and printed the raw GUID in the Cur. column.
 *
 * `totalAmountCurrency` is preferred in case a read endpoint ever returns one
 * (it is not on the Add/Update DTOs, so today it is absent); otherwise the
 * active branch's code, which is what the entry form itself now displays.
 */
const resolveCurrencyCode = (dataArr) =>
  dataArr?.totalAmountCurrency || getActiveBranch()?.currencyCode || '';

const hasText = (value) =>
  value !== undefined && value !== null && String(value).trim() !== '';

const paymentStatusCells = (dataArr, valueColSpan) => [
  {
    text: `Payment Status`,
    alignment: 'left',
    colSpan: 2,
    noWrap: true
  },
  {},
  {
    text: `${dataArr?.paymentStatusName ?? ''}`,
    alignment: 'left',
    colSpan: valueColSpan
  },
  ...Array.from({ length: valueColSpan - 1 }, () => ({}))
];

// Partner Type / Partner (Advance & Payment) and Purchase Reference only
// appear when the requisition has them, same as the View screen. Payment
// Status always does (2026-11-08): beside Purchase Reference when there is
// one, otherwise on its own full-width row in the same place. Shared by the
// single and the multi-requisition PDF so the two cannot drift.
const buildPartnerAndReferenceRows = (dataArr) => [
  ...(hasText(dataArr?.partnerTypeName) || hasText(dataArr?.partnerName)
    ? [
        [
          {
            text: `Partner Type`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.partnerTypeName ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Partner`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.partnerName ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ]
      ]
    : []),
  hasText(dataArr?.requisitionRefName)
    ? [
        {
          text: `Purchase Reference`,
          alignment: 'left',
          colSpan: 2,
          noWrap: true
        },
        {},
        {
          text: `${dataArr?.requisitionRefName}`,
          alignment: 'left',
          colSpan: 4
        },
        {},
        {},
        {},
        ...paymentStatusCells(dataArr, 4)
      ]
    : paymentStatusCells(dataArr, 10),
  ...(hasText(dataArr?.advancePurposeName)
    ? [
        [
          {
            text: `Advance Purpose`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.advancePurposeName}`,
            alignment: 'left',
            colSpan: 10
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {}
        ]
      ]
    : [])
];

const getDefinition = (apiData) => {
  const dataArr = apiData ?? {};

  // requisition items
  const itemColumns = [
    {
      text: 'SL',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 1,
      fillColor: REPORT_PRIMARY_BG
    },
    {
      text: 'Item Description',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 4,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {},
    {},
    {
      text: 'Qty.',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 1,
      fillColor: REPORT_PRIMARY_BG
    },
    {
      text: 'Unit',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 1,
      fillColor: REPORT_PRIMARY_BG
    },
    {
      text: 'Unit Price',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 2,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {
      text: 'Total Price',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 2,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {
      text: 'Cur.',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 1,
      fillColor: REPORT_PRIMARY_BG
    }
  ];

  const itemRows =
    dataArr?.requisitionDetails?.map(
      ({ amount, itemDescription, quantity, unit, unitPrice }, index) => [
        {
          text: index + 1,
          colSpan: 1
        },
        {
          text: itemDescription ?? '',
          colSpan: 4
        },
        {},
        {},
        {},
        {
          text: quantity ?? '',
          colSpan: 1,
          alignment: 'right'
        },
        { text: unit ?? '', colSpan: 1, alignment: 'center' },
        {
          text: amountFormatter(unitPrice) ?? '',
          colSpan: 2,
          alignment: 'right'
        },
        {},
        {
          text: amountFormatter(amount) ?? '',
          colSpan: 2,
          alignment: 'right'
        },
        {},
        {
          text: resolveCurrencyCode(dataArr),
          colSpan: 1
        }
      ]
    ) ?? [];

  // requisition approvers
  // const approverColumns = [
  //   {
  //     text: 'SL',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 1,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {
  //     text: 'Approver Name',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 5,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {},
  //   {},
  //   {},
  //   {},
  //   {
  //     text: 'Approver Mail',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 4,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {},
  //   {},
  //   {},
  //   {
  //     text: 'App. Status',
  //     bold: true,
  //     alignment: 'center',
  //     color: '#fff',
  //     colSpan: 2,
  //     fillColor: '#9568ff',
  //     border: [false, false, false, false]
  //   },
  //   {}
  // ];

  // const approverRows =
  //   dataArr?.requisitionApproverRemarks?.map(
  //     ({ approverName, approverMail, approverStatusName }, index) => [
  //       {
  //         text: index + 1,
  //         colSpan: 1
  //       },
  //       {
  //         text: approverName ?? '',
  //         colSpan: 5
  //       },
  //       {},
  //       {},
  //       {},
  //       {},
  //       {
  //         text: approverMail ?? '',
  //         colSpan: 4
  //       },
  //       {},
  //       {},
  //       {},
  //       {
  //         text: approverStatusName ?? '',
  //         colSpan: 2
  //       },
  //       {}
  //     ]
  //   ) ?? [];

  // requisition approvers remarks

  const approverRemarksColumns = [
    // {
    //   text: 'SL',
    //   bold: true,
    //   alignment: 'center',
    //   color: '#fff',
    //   colSpan: 1,
    //   fillColor: '#9568ff',
    //   border: [false, false, false, false]
    // },
    {
      text: 'Review Date',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 2,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {
      text: 'Name',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 3,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {},
    {
      text: 'Mail',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 2,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {
      text: 'Remarks',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 3,
      fillColor: REPORT_PRIMARY_BG
    },
    {},
    {},
    {
      text: 'Status',
      bold: true,
      alignment: 'center',
      color: REPORT_PRIMARY_TEXT,
      colSpan: 2,
      fillColor: REPORT_PRIMARY_BG
    },
    {}
  ];

  const approverRemarksRows =
    dataArr?.requisitionApproverRemarks?.map(
      (
        {
          approverRemarks,
          approverName,
          createdDate,
          approverMail,
          approverStatusName
        },
        index
      ) => [
        // {
        //   text: index + 1,
        //   colSpan: 1
        // },
        {
          text: formatDateWithTime12H(createdDate) ?? '',
          colSpan: 2
        },
        {},
        {
          text: approverName ?? '',
          colSpan: 3
        },
        {},
        {},
        {
          text: approverMail ?? '',
          colSpan: 2
        },
        {},
        {
          text: approverRemarks ?? '',
          colSpan: 3
        },
        {},
        {},
        {
          text: approverStatusName ?? '',
          colSpan: 2,
          alignment: 'center'
        },
        {}
      ]
    ) ?? [];

  const headerSection = {
    fontSize: 8,
    table: {
      widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
      body: [
        [
          {
            text: 'Requisition Details',
            colSpan: 12,
            alignment: 'center',
            style: 'header',
            noWrap: true
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {}
        ],
        [
          {
            text: `Requisition Code`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.requisitionCode ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Requisition Date`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: formatDateWithTime12H(dataArr?.requisitionDate) ?? '',
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Subject`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.subject ?? ''}`,
            alignment: 'left',
            colSpan: 10
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {},
          {}
        ],
        [
          {
            text: `Requisition Type`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.requisitionTypeName ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Priority`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: `${dataArr?.priorityName ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Required Date`,
            alignment: 'left',
            colSpan: 2,
            noWrap: true
          },
          {},
          {
            text: formatDatewithMonth(dataArr?.requiredDate) ?? '',
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Department`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.department ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        ...buildPartnerAndReferenceRows(dataArr),
        [
          {
            text: `Approver`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.approvedBy ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Notify To`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.notifyTo ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Requested By`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.requestedUser ?? ''}`,
            alignment: 'left',
            colSpan: 4
          },
          {},
          {},
          {},
          {
            text: `Status`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: `${dataArr?.statusName ?? ''}`,
            alignment: 'center',
            colSpan: 4
          },
          {},
          {},
          {}
        ],
        [
          {
            text: `Details`,
            alignment: 'left',
            colSpan: 2
          },
          {},
          {
            text: htmlToText(dataArr?.remarks) ?? '',
            alignment: 'left',
            colSpan: 10
          },
          {},
          {},
          {},
          {},
          {},
          {},
          {},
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
        return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
      }
    }
  };

  const itemSection = [
    { text: '.', color: '#fff' },
    { text: '# Requisition Items', color: '#374557' },
    {
      fontSize: 8,
      table: {
        headerRows: 1,
        widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
        body:
          dataArr?.requisitionDetails?.length > 0
            ? [
                itemColumns,
                ...itemRows,
                [
                  { text: 'Grand Total:', colSpan: 9, alignment: 'right' },
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {},
                  {
                    text: amountFormatter(getTotalAmount(dataArr)) ?? '',
                    colSpan: 2,
                    alignment: 'right'
                  },
                  {},
                  {
                    text: resolveCurrencyCode(dataArr),
                    colSpan: 1
                  }
                ]
              ]
            : [[]]
      },
      layout: {
        hLineColor: 'gray',
        vLineColor: 'gray'
      }
    }
  ];

  // const approversSection = [
  //   { text: '.', color: '#fff' },
  //   { text: '# Requisition Approvers Details', color: '#374557' },
  //   {
  //     fontSize: 8,
  //     table: {
  //       headerRows: 1,
  //       widths: ['*', '*', '*', '*', '*', '*', '*', '*', '*', '*', '*', '*'],
  //       body:
  //         dataArr?.requisitionApproverRemarks?.length > 0
  //           ? [approverColumns, ...approverRows]
  //           : [[]]
  //     },
  //     layout: {
  //       hLineColor: 'gray',
  //       vLineColor: 'gray'
  //     }
  //   }
  // ];

  const remarksSection = [
    { text: '.', color: '#fff' },
    { text: '# Remarks List', color: '#374557' },
    {
      fontSize: 7,
      table: {
        headerRows: 1,
        widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
        body:
          dataArr?.requisitionApproverRemarks?.length > 0
            ? [approverRemarksColumns, ...approverRemarksRows]
            : [[]]
      },
      layout: {
        hLineColor: 'gray',
        vLineColor: 'gray'
      }
    }
  ];

  let dynamicContent = [
    headerSection,
    ...(dataArr?.requisitionDetails?.length > 0 ? itemSection : []),
    // ...(dataArr?.requisitionApproverRemarks?.length > 0 ? approversSection : []),
    ...(dataArr?.requisitionApproverRemarks?.length > 0 ? remarksSection : [])
  ];

  const docDef = {
    pageSize: 'A4',
    styles: {
      header: {
        fontSize: 14,
        bold: true
        // margin: [5, 10, 5, 10]
      }
    },
    content: dynamicContent,
    defaultStyle: {
      font: 'poppins'
    }
  };

  return docDef;
};

export const getMultipleDefinition = (allItems, showInSinglePage) => {
  const docDef = {
    pageSize: 'A4',
    styles: {
      header: {
        fontSize: 14,
        bold: true
        // margin: [5, 10, 5, 10]
      }
    },
    content: allItems?.map((item, index) => {
      const dataArr = item ?? {};

      // requisition items
      const itemColumns = [
        {
          text: 'SL',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 1,
          fillColor: REPORT_PRIMARY_BG
        },
        {
          text: 'Item Description',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 4,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {},
        {},
        {
          text: 'Qty.',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 1,
          fillColor: REPORT_PRIMARY_BG
        },
        {
          text: 'Unit',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 1,
          fillColor: REPORT_PRIMARY_BG
        },
        {
          text: 'Unit Price',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 2,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {
          text: 'Total Price',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 2,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {
          text: 'Cur.',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 1,
          fillColor: REPORT_PRIMARY_BG
        }
      ];

      const itemRows =
        dataArr?.requisitionDetails?.map(
          ({ amount, itemDescription, quantity, unit, unitPrice }, index) => [
            {
              text: index + 1,
              colSpan: 1
            },
            {
              text: itemDescription ?? '',
              colSpan: 4
            },
            {},
            {},
            {},
            {
              text: quantity ?? '',
              colSpan: 1,
              alignment: 'right'
            },
            { text: unit ?? '', colSpan: 1, alignment: 'center' },
            {
              text: amountFormatter(unitPrice) ?? '',
              colSpan: 2,
              alignment: 'right'
            },
            {},
            {
              text: amountFormatter(amount) ?? '',
              colSpan: 2,
              alignment: 'right'
            },
            {},
            {
              text: resolveCurrencyCode(dataArr),
              colSpan: 1
            }
          ]
        ) ?? [];

      // remarks
      const approverRemarksColumns = [
        // {
        //   text: 'SL',
        //   bold: true,
        //   alignment: 'center',
        //   color: '#fff',
        //   colSpan: 1,
        //   fillColor: '#9568ff',
        //   border: [false, false, false, false]
        // },
        {
          text: 'Review Date',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 2,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {
          text: 'Name',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 3,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {},
        {
          text: 'Mail',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 2,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {
          text: 'Remarks',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 3,
          fillColor: REPORT_PRIMARY_BG
        },
        {},
        {},
        {
          text: 'Status',
          bold: true,
          alignment: 'center',
          color: REPORT_PRIMARY_TEXT,
          colSpan: 2,
          fillColor: REPORT_PRIMARY_BG
        },
        {}
      ];

      const approverRemarksRows =
        dataArr?.requisitionApproverRemarks?.map(
          (
            {
              approverRemarks,
              approverName,
              createdDate,
              approverMail,
              approverStatusName
            },
            index
          ) => [
            // {
            //   text: index + 1,
            //   colSpan: 1
            // },
            {
              text: formatDateWithTime12H(createdDate) ?? '',
              colSpan: 2
            },
            {},
            {
              text: approverName ?? '',
              colSpan: 3
            },
            {},
            {},
            {
              text: approverMail ?? '',
              colSpan: 2
            },
            {},
            {
              text: approverRemarks ?? '',
              colSpan: 3
            },
            {},
            {},
            {
              text: approverStatusName ?? '',
              colSpan: 2,
              alignment: 'center'
            },
            {}
          ]
        ) ?? [];

      const headerSection = {
        fontSize: 8,
        table: {
          widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
          body: [
            [
              {
                text: 'Requisition Details',
                colSpan: 12,
                alignment: 'center',
                style: 'header',
                noWrap: true
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Requisition Code`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.requisitionCode ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Requisition Date`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: formatDateWithTime12H(dataArr?.requisitionDate) ?? '',
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Subject`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.subject ?? ''}`,
                alignment: 'left',
                colSpan: 10
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {},
              {}
            ],
            [
              {
                text: `Requisition Type`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.requisitionTypeName ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Priority`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: `${dataArr?.priorityName ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Required Date`,
                alignment: 'left',
                colSpan: 2,
                noWrap: true
              },
              {},
              {
                text: formatDatewithMonth(dataArr?.requiredDate) ?? '',
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Department`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.department ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            ...buildPartnerAndReferenceRows(dataArr),
            [
              {
                text: `Approver`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.approvedBy ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Notify To`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.notifyTo ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Requested By`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.requestedUser ?? ''}`,
                alignment: 'left',
                colSpan: 4
              },
              {},
              {},
              {},
              {
                text: `Status`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: `${dataArr?.statusName ?? ''}`,
                alignment: 'center',
                colSpan: 4
              },
              {},
              {},
              {}
            ],
            [
              {
                text: `Details`,
                alignment: 'left',
                colSpan: 2
              },
              {},
              {
                text: htmlToText(dataArr?.remarks) ?? '',
                alignment: 'left',
                colSpan: 10
              },
              {},
              {},
              {},
              {},
              {},
              {},
              {},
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
            return i === 0 || i === node.table.widths.length ? 'black' : 'gray';
          }
        }
      };

      const itemSection = [
        { text: '.', color: '#fff' },
        { text: '# Requisition Items', color: '#374557' },
        {
          fontSize: 8,
          table: {
            headerRows: 1,
            widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
            body:
              dataArr?.requisitionDetails?.length > 0
                ? [
                    itemColumns,
                    ...itemRows,
                    [
                      { text: 'Grand Total:', colSpan: 9, alignment: 'right' },
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {},
                      {
                        text: amountFormatter(getTotalAmount(dataArr)) ?? '',
                        colSpan: 2,
                        alignment: 'right'
                      },
                      {},
                      {
                        text: resolveCurrencyCode(dataArr),
                        colSpan: 1
                      }
                    ]
                  ]
                : [[]]
          },
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ];

      const remarksSection = [
        { text: '.', color: '#fff' },
        { text: '# Remarks List', color: '#374557' },
        {
          fontSize: 7,
          table: {
            headerRows: 1,
            widths: [34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34],
            body:
              dataArr?.requisitionApproverRemarks?.length > 0
                ? [approverRemarksColumns, ...approverRemarksRows]
                : [[]]
          },
          /**
           * No page break after the LAST requisition.
           *
           * `dynamicContent` ends with three `{ text: '.', color: '#fff' }`
           * spacers AFTER this table, so an unconditional 'after' pushed those
           * onto a fresh page - which for the final requisition is a page
           * holding nothing but invisible dots, i.e. the blank trailing page.
           *
           * Same guard TransactionReport.jsx uses for its own multi-document
           * export.
           */
          pageBreak:
            showInSinglePage === 'yes'
              ? allItems?.length === index + 1
                ? 'avoid'
                : 'after'
              : 'avoid',
          layout: {
            hLineColor: 'gray',
            vLineColor: 'gray'
          }
        }
      ];

      let dynamicContent = [
        headerSection,
        ...(dataArr?.requisitionDetails?.length > 0
          ? itemSection
          : [{ text: '.', color: '#fff' }]),
        ...(dataArr?.requisitionApproverRemarks?.length > 0
          ? remarksSection
          : [{ text: '.', color: '#fff' }]),
        { text: '.', color: '#fff' },
        { text: '.', color: '#fff' },
        { text: '.', color: '#fff' }
      ];

      return dynamicContent;
    }),
    footer: function (currentPage, pageCount) {
      return {
        text: 'Page ' + currentPage.toString() + ' of ' + pageCount,
        alignment: 'right',
        margin: [0, 0, 40, 0],
        fontSize: 8
      };
    },
    defaultStyle: {
      font: 'poppins'
    }
  };

  return docDef;
};

export default getDefinition;
