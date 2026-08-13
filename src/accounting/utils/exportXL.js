import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { REPORT_PRIMARY_BG, REPORT_PRIMARY_TEXT } from './reportTheme';

export const indexToColumn = (index) => {
  let col = '';
  let n = index + 1;
  while (n > 0) {
    const r = (n - 1) % 26;
    col = String.fromCharCode(65 + r) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
};

export const flattenTree = (
  data = [],
  decoration = [],
  showSequence = false,
  parentSeq = '',
  rows = []
) => {
  const seqKey = 'accountSequence';
  for (const item of data) {
    const row = {};
    // 'accountNo' hard coded @todo: make it dynamic

    // sequence property (if enabled) — must use the same key that will later be part of `headerKeys`
    if (showSequence) {
      // A tree can legitimately contain rows with no account number - the
      // Income Statement's computed rows ("Gross Profit") are one - so the
      // sequence has to tolerate null instead of calling .split on it.
      row[seqKey] = parentSeq
        ? `${parentSeq} > ${item?.accountNo ?? ''}`
        : (item?.accountNo ?? '');
      row['isParent'] = item?.isParent;
      row['level'] = String(row[seqKey] ?? '').split('>').length - 1;
    }

    // use decoration[].key as the actual object keys
    for (const col of decoration) {
      if (showSequence && col.key === seqKey) continue;

      let value;
      if (typeof col?.render === 'function') value = col?.render(item);
      else value = item[col?.key];

      if (col?.format) {
        // try to coerce to a number (strip commas if any)
        const cleaned =
          value === null || value === undefined
            ? ''
            : String(value).replace(/,/g, '');
        const n = parseFloat(cleaned);
        row[col.key] = Number.isFinite(n) ? n : 0;
      } else {
        row[col.key] = value ?? '';
      }
    }

    rows.push(row);

    //recursion for tree but the child node is 'subTrees' hard coded @todo: make it dynamic
    if (item?.subTrees?.length > 0) {
      const nextSeq = showSequence
        ? parentSeq
          ? `${parentSeq} > ${item?.accountNo}`
          : item?.accountNo
        : '';
      flattenTree(item?.subTrees, decoration, showSequence, nextSeq, rows);
    }
  }
  return rows;
};

export const exportXL = (
  treeData = [],
  filename = 'Export',
  decoration = [],
  showSequence = false,
  extraRow = [],
  setIsLoading = null
) => {
  setIsLoading && setIsLoading(true);

  try {
    // 1) flatten using stable keys
    const flattened = [
      ...flattenTree(treeData, decoration, showSequence),
      ...extraRow
    ];

    // 2) build header keys (property names) and labels (what user sees)
    const seqKey = 'accountSequence';
    const headerKeys = [];
    const headerLabels = [];

    if (showSequence) {
      headerKeys.push(seqKey);
      headerLabels.push('Account Sequence');
    }

    for (const col of decoration) {
      headerKeys.push(col.key);
      headerLabels.push(col.label);
    }

    // 3) create worksheet using explicit header (keys -> ensures column order)
    const ws = XLSX.utils.json_to_sheet(flattened, { header: headerKeys });

    // 4) overwrite the header row (row 1) with the friendly labels and ensure they are strings
    headerLabels.forEach((label, idx) => {
      const cellAddr = XLSX.utils.encode_cell({ r: 0, c: idx });
      ws[cellAddr] = { t: 's', v: label };
    });

    // 5) determine which columns need numeric formatting (and their Excel letter)
    const formatted = [];
    headerKeys.forEach((key, idx) => {
      const colDef = decoration.find((d) => d.key === key);
      // if sequence column matches, colDef will be undefined (we don't format sequence here)
      if (colDef && colDef?.format) {
        formatted.push({ letter: indexToColumn(idx), format: colDef?.format });
      }
    });

    // 6) apply numeric type & format to data rows only (skip header row)
    for (const cellRef in ws) {
      if (cellRef[0] === '!') continue;
      const match = cellRef.match(/^([A-Z]+)(\d+)$/);
      if (!match) continue;
      const colLetter = match[1];
      const rowNumber = parseInt(match[2], 10);

      if (rowNumber === 1) continue; // <-- important: skip header row

      const fmt = formatted.find((f) => f.letter === colLetter);
      if (fmt) {
        const cell = ws[cellRef];

        // Coerce string-looking numbers into real numbers (sometimes json_to_sheet leaves them as strings)
        if (typeof cell.v === 'string') {
          const n = parseFloat(cell.v.replace(/,/g, ''));
          cell.v = Number.isFinite(n) ? n : 0;
        }

        cell.t = 'n'; // numeric
        cell.z = fmt.format; // e.g. "#,##0.00"
      }
    }

    // 7) finalize workbook and write file
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  } finally {
    setIsLoading && setIsLoading(false);
  }
};

const toARGB = (hex) => {
  if (!hex) return undefined;
  const h = String(hex).replace('#', '').toUpperCase();
  if (h.length === 8) return h;
  if (h.length === 6) return 'FF' + h;
  if (h.length === 3)
    return (
      'FF' +
      h
        .split('')
        .map((c) => c + c)
        .join('')
    );
  return 'FF' + h;
};

export const exportStyledXL = async ({
  treeData = [],
  filename = 'Export',
  decorationStyle = [],
  showSequence = false,
  extraRow = [],
  topHeaders = [],
  setIsLoading = null,
  frozenHeader = true
}) => {
  setIsLoading && setIsLoading(true);

  try {
    const seqKey = 'accountSequence';
    let decoration = decorationStyle;

    if (showSequence) {
      decoration = [
        {
          key: seqKey,
          label: 'Account Sequence',
          width: 40,
          align: 'left',
          bgColor: 'D9D9D9'
        },
        ...decorationStyle
      ];
    }

    const headerKeys = decoration.map((col) => col.key);
    const headerLabels = decoration.map((col) => col.label);

    const flattened = flattenTree(treeData, decoration, showSequence);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Sheet1', {
      properties: { defaultRowHeight: 18 }
    });

    // topHeaders: supports two shapes:
    // 1) topHeaders = [ { title: 'A', colspan: 7, ... }, {}, {...} ]  (legacy single-cell rows)
    // 2) topHeaders = [ [ {title:'A', colspan:2}, {title:'B', colspan:5} ], [...] ]

    // top headers
    if (Array.isArray(topHeaders) && topHeaders.length) {
      for (const rowDef of topHeaders) {
        // blank row
        if (
          !rowDef ||
          (Array.isArray(rowDef) && rowDef.length === 0) ||
          (typeof rowDef === 'object' &&
            !Array.isArray(rowDef) &&
            Object.keys(rowDef).length === 0)
        ) {
          sheet.addRow([]);
          continue;
        }

        // normalize to array of cells
        const cells = Array.isArray(rowDef) ? rowDef : [rowDef];

        // push a row with placeholder cells
        const placeholder = new Array(headerKeys.length).fill(null);
        const row = sheet.addRow(placeholder);
        const rowNumber = row.number;

        let colCursor = 1;
        for (const cellSpec of cells) {
          const span = Math.max(1, Number(cellSpec?.colspan || 1));
          const from = colCursor;
          const to = Math.min(headerKeys.length, colCursor + span - 1);

          // set value in the left-most cell, merge others
          const cell = sheet.getCell(rowNumber, from);
          cell.value = cellSpec?.title ?? '';

          // merge if span > 1
          if (to > from) sheet.mergeCells(rowNumber, from, rowNumber, to);

          // font & alignment & fill
          const font = {
            name: 'Poppins',
            size: cellSpec?.fontSize || 12,
            bold: cellSpec?.bold ?? false,
            color: cellSpec?.fontColor
              ? { argb: toARGB(cellSpec.fontColor) }
              : undefined
          };
          const alignment = {
            horizontal: cellSpec?.align || 'left',
            vertical: cellSpec?.vAlign || 'middle'
          };
          const fill = cellSpec?.bgColor
            ? {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: toARGB(cellSpec.bgColor) }
              }
            : undefined;

          cell.font = font;
          cell.alignment = alignment;
          if (fill) cell.fill = fill;

          // advance cursor
          colCursor += span;
          if (colCursor > headerKeys.length) break;
        }
      }
    }

    // add header row (column labels)
    const headerRow = sheet.addRow(headerLabels);
    headerRow.eachCell((cell, colNumber) => {
      const colDef = decoration[colNumber - 1] || {};
      cell.font = {
        name: 'Poppins',
        size: colDef.headerFontSize || 10,
        bold: true,
        color: colDef.fontColor
          ? { argb: toARGB(colDef.fontColor) }
          : { argb: toARGB(REPORT_PRIMARY_TEXT) }
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: {
          argb: toARGB(colDef.headerBgColor || REPORT_PRIMARY_BG)
        }
      };

      cell.alignment = {
        horizontal: colDef.headerAlign || 'center',
        vertical: colDef.vAlign || 'middle'
      };

      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    if (frozenHeader) {
      sheet.views = [
        { state: 'frozen', ySplit: parseInt(topHeaders.length + 1) } // freeze header/ ySplit -> row / xSplit -> column
        // { state: 'frozen', ySplit: parseInt(topHeaders.length + 1), xSplit: 2 } // use in the same object
      ];
    }

    // add data rows
    flattened.forEach((rowObj) => {
      const values = headerKeys.map((k) => {
        const value = rowObj?.[k];
        return value === null || value === undefined ? '' : value;
      });
      const newRow = sheet.addRow(values);

      newRow.eachCell((cell, colNumber) => {
        const colDef = decoration[colNumber - 1] || {};

        const fontSize =
          typeof colDef.fontSize === 'function'
            ? colDef.fontSize(rowObj)
            : colDef.fontSize || 9;

        const isBold =
          typeof colDef.bold === 'function'
            ? colDef.bold(rowObj)
            : colDef.bold || false;

        const horizontal =
          typeof colDef.align === 'function'
            ? colDef.align(rowObj)
            : colDef.align || (colDef.format ? 'right' : 'left');

        const vertical =
          typeof colDef.vAlign === 'function'
            ? colDef.vAlign(rowObj)
            : colDef.vAlign || 'middle';

        const bgColor =
          typeof colDef.bgColor === 'function'
            ? colDef.bgColor(rowObj)
            : colDef.bgColor || null;

        cell.font = {
          name: 'Poppins',
          size: fontSize,
          bold: isBold
        };

        cell.alignment = {
          horizontal,
          vertical
        };

        if (bgColor) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: toARGB(bgColor) }
          };

          cell.border = {
            top: { style: 'thin', color: { argb: 'FF000000' } },
            left: { style: 'thin', color: { argb: 'FF000000' } },
            bottom: { style: 'thin', color: { argb: 'FF000000' } },
            right: { style: 'thin', color: { argb: 'FF000000' } }
          };
        }

        // for amount format pass: '#,##0.00'
        if (colDef?.format) cell.numFmt = colDef.format;
        if (colDef?.width) sheet.getColumn(colNumber).width = colDef.width;
      });
    });

    // numeric formatting + column alignment + optional widths
    // headerKeys.forEach((key, idx) => {
    //   const colDef = decoration[idx] || {};
    //   const colIndex = idx + 1;
    //   const column = sheet.getColumn(colIndex);

    //   if (colDef?.format) column.numFmt = colDef.format;
    //   column.alignment = {
    //     horizontal: colDef.align || (colDef.format ? 'right' : 'left'),
    //     vertical: colDef.vAlign || 'middle'
    //   };
    //   if (colDef?.width) column.width = colDef.width;
    // });

    // Extra rows (like totals / grand totals)
    if (extraRow?.length > 0) {
      extraRow.forEach((rowObj) => {
        const values = headerKeys.map((k) => {
          const value = rowObj?.[k];
          return value === null || value === undefined ? '' : value;
        });
        const newRow = sheet.addRow(values);

        newRow.eachCell((cell, colNumber) => {
          const colDef = decoration[colNumber - 1] || {};
          const extraDef = colDef.extra || {}; // <-- separate control for totals

          cell.font = {
            name: 'Poppins',
            size: extraDef.fontSize || 10,
            bold: extraDef.bold ?? true,
            color: extraDef.fontColor
              ? { argb: toARGB(extraDef.fontColor) }
              : undefined
          };

          cell.alignment = {
            horizontal: extraDef.align || (colDef.format ? 'right' : 'left'),
            vertical: extraDef.vAlign || colDef.vAlign || 'middle'
          };

          if (extraDef?.bgColor) {
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: toARGB(extraDef.bgColor) }
            };
          } else
            cell.fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFD9D9D9' }
            };

          if (extraDef?.border) {
            cell.border = extraDef.border;
          } else {
            cell.border = {
              top: { style: 'thin', color: { argb: 'FF000000' } },
              left: { style: 'thin', color: { argb: 'FF000000' } },
              bottom: { style: 'thin', color: { argb: 'FF000000' } },
              right: { style: 'thin', color: { argb: 'FF000000' } }
            };
          }

          if (colDef?.format) cell.numFmt = colDef.format;
        });
      });
    }

    // autofit-ish columns (simple) for full screen
    // sheet.columns.forEach((col) => {
    //   let maxLength = 0;
    //   col.eachCell({ includeEmpty: true }, (cell) => {
    //     const v =
    //       cell.value === null || cell.value === undefined
    //         ? ''
    //         : String(cell.value);
    //     maxLength = Math.max(maxLength, v.length);
    //   });
    //   col.width = col.width || (maxLength < 12 ? 12 : maxLength + 2);
    // });

    // browser download
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } finally {
    setIsLoading && setIsLoading(false);
  }
};

// horizontal: 'left' | 'center' | 'right' | 'fill' | 'justify' | 'centerContinuous' | 'distributed';
// vertical: 'top' | 'middle' | 'bottom' | 'distributed' | 'justify';
