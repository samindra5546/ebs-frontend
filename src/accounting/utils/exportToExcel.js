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

export const exportToExcel = (
  data,
  filename,
  setIsLoadingCallback,
  transformProperties,
  disableSequence = false,
  extraRow = null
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

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(flattenedData);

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

export const buildListExportRows = (
  columns = [],
  rows = [],
  { visibleColumnIds = null, slOffset = 0, sourceRows = null } = {}
) => {
  const exportColumns = columns.filter(
    (col) =>
      !visibleColumnIds ||
      visibleColumnIds.includes(col?.id ?? col?.accessorKey)
  );

  return rows.map((row, index) =>
    Object.fromEntries(
      exportColumns.map((col) => {
        if ((col?.id ?? col?.accessorKey) === 'sl') {
          const position = sourceRows ? sourceRows.indexOf(row) : index;
          return [col.header, slOffset + position + 1];
        }

        const value = col?.accessorFn
          ? col.accessorFn(row, index)
          : row?.[col?.accessorKey];
        const option = col?.meta?.filterOptions?.find(
          (item) =>
            item?.value !== '' &&
            (typeof item?.value === 'boolean'
              ? item.value === Boolean(value)
              : item?.value === value)
        );

        return [col.header, option ? option.label : (value ?? '')];
      })
    )
  );
};
