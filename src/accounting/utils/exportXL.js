import * as XLSX from 'xlsx';
// import ExcelJS from "exceljs";

/** helper: 0-based index -> Excel col (A, B, ..., Z, AA, AB, ...) */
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

/**
 * Flatten tree into rows.
 * - Uses decoration[].key as the row property names (stable keys)
 * - If col.format is provided, converts the source value into a Number
 * - When showSequence === true, writes the sequence under the key "accountSequence"
 */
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
      row[seqKey] = parentSeq
        ? `${parentSeq} > ${item.accountNo}`
        : item.accountNo;
    }

    // use decoration[].key as the actual object keys
    for (const col of decoration) {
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

//--------------- Test use case for TB ---------------

// const detailsDecoration = [
//   { key: 'accountNo', label: 'Account No' },
//   { key: 'accountName', label: 'Account Name' },
//   {
//     key: 'openingBalance',
//     label: 'Opening Balance',
//     render: (row) => Math.abs(row?.openingBalance || 0),
//     format: '#,##0.00'
//   },
//   {
//     key: 'openingType',
//     label: '.',
//     render: (row) => {
//       const { transactionType } = formatTransaction(
//         row?.accTypeId,
//         row?.openingBalance || 0
//       );
//       return transactionType;
//     }
//   },
//   { key: 'drBalance', label: 'Dr. Amount', format: '#,##0.00' },
//   { key: 'crBalance', label: 'Cr. Amount', format: '#,##0.00' },
//   {
//     key: 'closingBalance',
//     label: 'Closing Balance',
//     render: (row) => Math.abs(row?.closingBalance || 0),
//     format: '#,##0.00'
//   },
//   {
//     key: 'closingType',
//     label: '.',
//     render: (row) => {
//       const { transactionType } = formatTransaction(
//         row?.accTypeId,
//         row?.closingBalance || 0
//       );
//       return transactionType;
//     }
//   }
// ];

// exportXL(dataArr, 'Report', detailsDecoration, true, [
//   {
//     // accountSequence: '', // only if showSequence === true but not mandatory
//     accountNo: '',
//     accountName: 'Grand Total:',
//     drBalance: Math.abs(totalDr || 0),
//     crBalance: Math.abs(totalCr || 0)
//   }
// ]);



export const exportXL2 = async (
  treeData = [],
  filename = "Export",
  decoration = [],
  showSequence = false,
  extraRow = [],
  setIsLoading = null
) => {
  setIsLoading && setIsLoading(true);

  try {
    // 1) flatten your tree data + append extra rows (like grand total)
    const flattened = [
      ...flattenTree(treeData, decoration, showSequence),
      ...extraRow
    ];

    const seqKey = "accountSequence";
    const headerKeys = [];
    const headerLabels = [];

    if (showSequence) {
      headerKeys.push(seqKey);
      headerLabels.push("Account Sequence");
    }

    for (const col of decoration) {
      headerKeys.push(col.key);
      headerLabels.push(col.label);
    }

    // 2) create workbook + sheet
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Sheet1");

    // 3) add header row
    const headerRow = sheet.addRow(headerLabels);

    // style the header row
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "4472C4" } // nice blue
      };
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" }
      };
    });

    // 4) add data rows
    flattened.forEach((rowObj) => {
      const row = headerKeys.map((k) => rowObj[k]);
      sheet.addRow(row);
    });

    // 5) format numeric columns
    headerKeys.forEach((key, idx) => {
      const colDef = decoration.find((d) => d.key === key);
      if (colDef && colDef.format) {
        const column = sheet.getColumn(idx + 1);
        column.numFmt = colDef.format; // e.g. "#,##0.00"
      }
    });

    // 6) style "Grand Total" row if exists
    if (extraRow.length > 0) {
      const lastRow = sheet.lastRow;
      lastRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF2CC" } // light yellow
        };
      });
    }

    // 7) auto fit column widths
    sheet.columns.forEach((col, i) => {
      let maxLength = 0;
      col.eachCell({ includeEmpty: true }, (cell) => {
        const v = cell.value ? cell.value.toString() : "";
        maxLength = Math.max(maxLength, v.length);
      });
      col.width = maxLength < 12 ? 12 : maxLength + 2;
    });

    // 8) write file
    await workbook.xlsx.writeFile(`${filename}.xlsx`);
  } finally {
    setIsLoading && setIsLoading(false);
  }
};
