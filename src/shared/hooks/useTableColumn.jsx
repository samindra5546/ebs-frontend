import { createColumnHelper } from '@tanstack/react-table';

const useTableColumn = ({ columnsData = [] }) => {
  const columnHelper = createColumnHelper();

  return {
    columnData: columnsData.map((col) => {
      const { key, ...options } = col;
      if (!key) {
        console.error('Table column key is required!');
      }

      return columnHelper.accessor(key, options);
    })
  };
};

export default useTableColumn;
