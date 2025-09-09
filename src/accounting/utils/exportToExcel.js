import * as XLSX from 'xlsx';
import { getFormattedFileName } from './commonFunc';

const flattenNestedData = (data, transformProperties, disableSequence) => {
  const flattenedData = [];

  const flatten = (node, parentAccNo = '') => {
    const nestedProperty = findNestedProperty(node);
    const { [nestedProperty]: nestedData, ...rest } = node;
    const accNo = parentAccNo
      ? `${parentAccNo}>${node.accountNo}`
      : node.accountNo;
    const sequence = disableSequence ? {} : { 'Account Sequence': accNo };
    const flattenedObject = {
      ...sequence,
      ...transformProperties(rest)
    };

    flattenedData.push(flattenedObject);

    if (nestedData && nestedData.length > 0) {
      nestedData.forEach((child) => {
        flatten(child, accNo);
      });
    }
  };

  const findNestedProperty = (obj) => {
    const nestedProperty = Object.keys(obj).find(
      (key) => Array.isArray(obj[key]) && obj[key].length > 0
    );
    return nestedProperty || '';
  };

  if (Array.isArray(data)) {
    data.forEach((node) => {
      flatten(node);
    });
  } else {
    console.error('data is not an array');
  }

  return flattenedData;
};

const indexToColumn = (index) => {
  let col = '';
  let n = index + 1;
  while (n > 0) {
    const r = (n - 1) % 26;
    col = String.fromCharCode(65 + r) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
};

export const exportToExcel = (
  data,
  filename,
  setIsLoadingCallback,
  transformProperties,
  disableSequence = false,
  extraRow = null,
  amountColumns = []
) => {
  setIsLoadingCallback(true); // Set loading to true

  setTimeout(() => {
    let flattenedData = flattenNestedData(
      data,
      transformProperties,
      disableSequence
    );

    if (extraRow) {
      flattenedData.push(extraRow);
    }

    const headers = Object.keys(flattenedData[0]);

    // Map desired keys to column letters
    const amountColumnLetters = amountColumns
      .map((key) => {
        const index = headers.indexOf(key);
        return index !== -1 ? indexToColumn(index) : null;
      })
      .filter(Boolean); // remove nulls

    const ws = XLSX.utils.json_to_sheet(flattenedData);

    // Apply number formatting (comma separator, 2 decimal places)
    for (let cell in ws) {
      if (cell[0] === '!') continue;
      const col = cell.match(/^[A-Z]+/)[0];

      // if (cell.match(/^B[0-9]+$/)) {
      // if (/^B\d+$/.test(cell)) {
      if (amountColumnLetters.includes(col)) {
        ws[cell].t = 'n'; // force numeric
        ws[cell].z = '#,##0.00'; // Excel number format
      }
    }

    const wb = XLSX.utils.book_new();

    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    // Save the workbook as an Excel file
    XLSX.writeFile(wb, `${getFormattedFileName(filename)}.xlsx`);

    setIsLoadingCallback(false); // Set loading to false when done
  }, 1000); // Simulate a delay for demonstration purposes
};

export const directExcelExport = (mappedArray = [], filename) => {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(mappedArray);
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, `${getFormattedFileName(filename)}.xlsx`);
};

