import { Fragment, useCallback, useMemo } from "react";
import { Table } from "react-bootstrap";
import { convertToTitleCase } from "../../../../utilities/helperUtils";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";

const CustomTable = ({
  tableLoading = false,
  columns = [],
  data = [],
  responsive = true,
}) => {
  const renderHeader = useCallback(
    (
      { headerClasses = "text-capitalize", headerName = "", field = "" },
      index,
    ) => (
      <th
        key={`table-header-cell-for-${field}-${index}`}
        scope="col"
        className={`${headerClasses}`}
      >
        {headerName || convertToTitleCase(field)}
      </th>
    ),
    [columns],
  );

  const renderColumn = useCallback(
    (
      {
        field = "",
        bodyClasses = "",
        renderCell = ({ value = "" }) => <Fragment>{value}</Fragment>,
      },
      index,
      item,
    ) => {
      return (
        <td
          key={`table-body-cell-for${field}-${item?.id ?? index}`}
          className={`${bodyClasses}`}
        >
          {renderCell({
            index,
            row: item,
            value: item[field] ?? "",
          })}
        </td>
      );
    },
    [data],
  );

  const tableBody = useMemo(
    () => (
      <tbody>
        {!data || !Array.isArray(data) || data?.length === 0 ? (
          <TableEmptyMessage />
        ) : (
          data?.map((item, idx) => (
            <tr key={`table-body-row-${idx}`}>
              {columns.map((col) => renderColumn(col, idx, item))}
            </tr>
          ))
        )}
      </tbody>
    ),
    [data, columns],
  );

  return (
    <Table
      responsive={responsive}
      className="primary-table-bordered table-bordered custom-table-container"
    >
      <thead className="thead-primary">
        <tr>
          {!!columns &&
            Array.isArray(columns) &&
            columns?.length > 0 &&
            columns?.map(renderHeader)}
        </tr>
      </thead>

      {tableLoading ? <TableLoaderSkeleton /> : tableBody}
    </Table>
  );
};

export default CustomTable;

/**
 * Example of how to structure the 'columns' array when using the 'CustomTable' component.
 * Each column object should have the following properties:
 *   - headerClasses (string, optional): CSS classes for the header cell.
 *   - headerName (string, optional): Text to display in the header cell.
 *   - field (string): Field name associated with the column, should match the property name in the 'data' array.
 *   - bodyClasses (string, optional): CSS classes for the body cell.
 *   - renderCell (function, optional): Function to render the cell content. It receives an object with the 'row' and 'value' properties.
 *
 * const columns = [
 *   {
 *     headerName: "Name",
 *     field: "name",
 *     // ... other optional properties
 *   },
 * ];
 */
