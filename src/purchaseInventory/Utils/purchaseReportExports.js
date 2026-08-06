import { getFormattedFileName } from '@accounting/utils/commonFunc';
import { exportStyledXL } from '@accounting/utils/exportXL';
import { createDocDef } from '@accounting/utilities/pdfBaseConfiguration';
import { vfs_fonts } from '@accounting/utilities/vfs_fonts';
import pdfMake from 'pdfmake/build/pdfmake.js';

/**
 * PDF + Excel download for the flat (unpaginated) purchase reports.
 *
 * Both reports render the same shape — a title, one header row, and N body
 * rows — so the plumbing lives here and each preview supplies only its column
 * config. Keep this free of report-specific knowledge.
 */

export const downloadReportPdf = ({
  title,
  header,
  columnWidths,
  rows,
  toPdfRow,
  fontSize = 8
}) => {
  const headerRow = header.map((text) => ({
    text,
    bold: true,
    fillColor: '#eeeeee'
  }));

  const docDef = createDocDef(
    {
      pageOrientation: 'landscape',
      sideMargin: 20,
      content: [
        { text: title, style: 'header', alignment: 'center' },
        {
          fontSize,
          table: {
            headerRows: 1,
            widths: columnWidths,
            body: [headerRow, ...rows.map(toPdfRow)]
          },
          layout: { hLineColor: 'gray', vLineColor: 'gray' }
        }
      ]
    },
    title
  );

  pdfMake
    .createPdf(docDef, undefined, undefined, vfs_fonts)
    .download(`${getFormattedFileName(title)}.pdf`);
};

/**
 * `exportStyledXL` applies a column's `numFmt` but never coerces the value, and
 * these endpoints send every measure as a string ("4000.00"). Left as text the
 * cells are un-summable and sort lexicographically, so any column carrying a
 * `format` is converted to a real number here.
 */
const toExcelNumber = (value) => {
  const numeric = parseFloat(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(numeric) ? numeric : 0;
};

export const downloadReportExcel = ({
  title,
  columns,
  rows,
  setIsLoading,
  // Keys whose raw value should be replaced with a display string (dates).
  formatters = {}
}) => {
  const numericKeys = columns
    .filter((column) => column.format)
    .map((column) => column.key);

  const excelRows = rows.map((row) => ({
    ...row,
    ...Object.fromEntries(
      Object.entries(formatters).map(([key, formatter]) => [
        key,
        formatter(row?.[key])
      ])
    ),
    ...Object.fromEntries(
      numericKeys.map((key) => [key, toExcelNumber(row?.[key])])
    )
  }));

  exportStyledXL({
    treeData: excelRows,
    filename: getFormattedFileName(title),
    decorationStyle: columns,
    topHeaders: [
      [
        {
          title,
          colspan: columns.length,
          align: 'center',
          fontSize: 12,
          bold: true
        }
      ],
      []
    ],
    setIsLoading
  });
};
