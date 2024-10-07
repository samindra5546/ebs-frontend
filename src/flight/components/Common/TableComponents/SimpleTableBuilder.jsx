import { memo, useCallback, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

/**
 * SimpleTableBuilder Component
 *
 * This component renders a customizable table with optional loading state and responsive behavior.
 * It supports custom column definitions and allows for dynamic cell content rendering.
 *
 * Props:
 * @param {boolean} tableLoading - Indicates whether the table is in a loading state. Default is false.
 * @param {number} tableLoadingRows - Number of skeleton rows to display during loading. Default is 10.
 * @param {Array<Object>} columns - Array of column definitions.
 * @param {Array<Object>} data - Array of data objects to be displayed in the table.
 * @param {boolean} responsive - Determines if the table should be responsive. Default is true.
 *
 * Column Object Structure:
 * Each column object should have the following properties:
 *   - headerClasses {string} CSS classes for the header cell. Default is 'text-capitalize'.
 *   - headerName {string} Text to display in the header cell. If not provided, the field name will be used in title case.
 *   - field {string} Field name associated with the column, should match the property name in the 'data' array.
 *   - bodyClasses {string} CSS classes for the body cell.
 *   - renderCell {function} Function to render the cell content. It receives an object with the 'index', 'row', and 'value' properties.
 *
 * Example:
 * const columns = [
 *   {
 *     headerName: "Name",
 *     field: "name",
 *     headerClasses: "custom-header-class",
 *     bodyClasses: "custom-body-class",
 *     renderCell: ({ row, value }) => <span>{value}</span>,
 *   },
 * ];
 *
 * Usage:
 * <SimpleTableBuilder
 *   tableLoading={true}
 *   tableLoadingRows={5}
 *   columns={columns}
 *   data={data}
 *   responsive={false}
 * />
 */
const SimpleTableBuilder = ({
  tableLoading = false,
  tableLoadingRows = 10,
  columns = [],
  data = [],
  responsive = true
}) => {
  const isValidColumns =
    !!columns && Array.isArray(columns) && columns?.length > 0;
  const isValidData = !!data && Array.isArray(data) && data?.length > 0;

  return (
    <Table
      responsive={responsive}
      className="primary-table-bordered table-bordered table-container">
      <thead className="thead-primary">
        <tr>
          {isValidColumns &&
            columns.map((column, idx) => (
              <MemorizedTableHeader
                key={`table-header-cell-for-${column.field}`}
                index={idx}
                headerName={column.headerName}
                headerClasses={column.headerClasses}
                field={column.field}
              />
            ))}
        </tr>
      </thead>

      {tableLoading && <TableLoaderSkeleton rowCount={tableLoadingRows} />}
      {isValidColumns && isValidData ? (
        <MemorizedTableBody columns={columns} data={data} />
      ) : (
        !tableLoading && <TableEmptyMessage />
      )}
    </Table>
  );
};

const TableHeader = ({
  headerClasses = 'text-capitalize',
  headerName = '',
  field = '',
  index
}) => {
  return (
    <th
      key={`table-header-cell-for-${field}-${index}`}
      scope="col"
      className={headerClasses}>
      {headerName || convertToTitleCase(field)}
    </th>
  );
};

const MemorizedTableHeader = memo(TableHeader);

const TableBody = ({ data, columns }) => {
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = useCallback((idx) => {
    setClickedRowIndex((prev) => (prev === idx ? null : idx));
  }, []);

  useEffect(() => {
    setClickedRowIndex(null);
  }, [data]);

  return (
    <tbody>
      {data.map((item, idx) => (
        <tr
          key={`table-body-row-${idx + 1}`}
          className={clickedRowIndex === idx ? 'selected-row' : ''}>
          {columns.map(
            ({ field = '', bodyClasses = '', renderCell } = {}, colIndex) => (
              <td
                key={`table-body-cell-for-${field}-${colIndex}`}
                className={bodyClasses ?? ''}
                onClick={() => {
                  if (
                    field !== 'actions' &&
                    !bodyClasses.includes('form-field')
                  ) {
                    handleClick(idx);
                  }
                }}>
                {renderCell
                  ? renderCell({
                      index: idx,
                      row: item,
                      value: item[field] ?? ''
                    })
                  : item[field] ?? ''}
              </td>
            )
          )}
        </tr>
      ))}
    </tbody>
  );
};

const MemorizedTableBody = memo(TableBody);

export default memo(SimpleTableBuilder);
