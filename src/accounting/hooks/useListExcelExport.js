// --- third-party packages ---
import { useCallback, useRef, useState } from 'react';

// --- @accounting module ---
import { notifyError } from '@accounting/utils/customToast';
import {
  buildListExportRows,
  directExcelExport
} from '@accounting/utils/exportToExcel';

const useListExcelExport = ({ columns, rows, slOffset = 0, fileName }) => {
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  const [filtered, setFiltered] = useState({ source: null, rows: null });
  const [visibleColumnIds, setVisibleColumnIds] = useState(null);

  const onFilteredDataChange = useCallback((filteredRows) => {
    setFiltered({ source: rowsRef.current, rows: filteredRows });
  }, []);

  const handleExport = () => {
    const sourceRows = rows ?? [];
    const exportRows =
      filtered.source === rows && sourceRows.length
        ? filtered.rows
        : sourceRows;

    if (!exportRows?.length) {
      notifyError('No data to download');
      return;
    }

    directExcelExport(
      buildListExportRows(columns, exportRows, {
        visibleColumnIds,
        slOffset,
        sourceRows
      }),
      fileName
    );
  };

  return {
    handleExport,
    onFilteredDataChange,
    onVisibleColumnsChange: setVisibleColumnIds
  };
};

export default useListExcelExport;
