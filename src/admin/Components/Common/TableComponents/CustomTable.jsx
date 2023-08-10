import React from "react";
import { Table } from "react-bootstrap";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";

const CustomTable = ({ tableLoading = false, columns = [], data = [] }) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          {columns.map((column, index) => (
            <th key={index} scope="col">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>

      {tableLoading ? (
        <TableLoaderSkeleton />
      ) : (
        <tbody>
          {!data || data.length === 0 ? (
            <TableEmptyMessage />
          ) : (
            data?.map((item, idx) => (
              <tr key={idx}>
                {columns.map((column, index) => (
                  <td key={index}>{item[column.name]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      )}
    </Table>
  );
};

export default CustomTable;
