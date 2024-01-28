import { Fragment, useCallback, useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { AiOutlineCloseCircle } from 'react-icons/ai';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

const filterData = (data = [], searchText = '') => {
  if (!searchText) return data;

  return data.filter((item) => {
    return Object.keys(item).some((key) => {
      if (typeof item[key] === 'string' || typeof item[key] === 'number') {
        return item[key]
          .toString()
          .toLowerCase()
          .includes(searchText.toLowerCase());
      }
      return false;
    });
  });
};

const CustomTable = ({
  tableLoading = false,
  columns = [],
  data = [],
  responsive = true
}) => {
  const [searchText, setSearchText] = useState('');
  const filteredData = filterData(data, searchText);

  const renderHeader = useCallback(
    (
      { headerClasses = 'text-capitalize', headerName = '', field = '' },
      index
    ) => (
      <th
        key={`table-header-cell-for-${field}-${index}`}
        scope="col"
        className={`${headerClasses}`}>
        {headerName || convertToTitleCase(field)}
      </th>
    ),
    [columns]
  );

  const renderColumn = useCallback(
    (
      {
        field = '',
        bodyClasses = '',
        renderCell = ({ value = '' }) => <Fragment>{value}</Fragment>
      },
      index,
      item
    ) => (
      <td
        key={`table-body-cell-for${field}-${item?.id ?? index}`}
        className={`${bodyClasses}`}>
        {renderCell({
          index,
          row: item,
          value: item[field] ?? ''
        })}
      </td>
    ),
    [filteredData]
  );

  const tableBody = useMemo(
    () => (
      <tbody>
        {!filteredData ||
        !Array.isArray(filteredData) ||
        filteredData.length === 0 ? (
          <TableEmptyMessage />
        ) : (
          filteredData.map((item, idx) => (
            <tr key={`table-body-row-${idx}`}>
              {columns.map((col) => renderColumn(col, idx, item))}
            </tr>
          ))
        )}
      </tbody>
    ),
    [filteredData, columns]
  );

  return (
    <>
      <div className="mb-2 d-flex gap-2 justify-content-end">
        <div className="table-filter-input">
          <input
            type="text"
            className="form-control"
            id="val-search"
            name="val-search"
            placeholder="Search table data..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          {Boolean(searchText) && (
            <AiOutlineCloseCircle
              className="search-close"
              onClick={() => setSearchText('')}
            />
          )}
        </div>
      </div>
      <Table
        responsive={responsive}
        className="primary-table-bordered table-bordered table-container">
        <thead className="thead-primary">
          <tr>
            {!!columns &&
              Array.isArray(columns) &&
              columns.length > 0 &&
              columns.map(renderHeader)}
          </tr>
        </thead>

        {tableLoading ? <TableLoaderSkeleton /> : tableBody}
      </Table>
    </>
  );
};

export default CustomTable;
