import React, { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

const DynamicSupplierCommisionTable = ({
  data,
  dataLoading,
  page,
  size,
  updateHandler,
  supplierCommissionForUpdateId,
  handleDuplicate
}) => {
  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col" className="w-25">
              Dynamic Supplier Commission Name
            </th>
            <th scope="col" className="w-25">
              Valid From
            </th>
            <th scope="col" className="w-25">
              Valid To
            </th>
            <th scope="col" className="w-25">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>
        {dataLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              data?.data?.map((supplierCommission = {}, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{supplierCommission?.name}</td>
                  <td>{prettyDateTime(supplierCommission?.validFrom)}</td>
                  <td>{prettyDateTime(supplierCommission?.validTo)}</td>
                  <td>
                    {supplierCommission?.isActive ? (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-success me-1"></i>{' '}
                        Active
                      </div>
                    ) : (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-danger me-1"></i>{' '}
                        Inactive
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => updateHandler(supplierCommission?.id)}
                        disabled={
                          supplierCommissionForUpdateId ===
                          supplierCommission?.id
                        }
                        className="btn btn-primary shadow btn-xs sharp me-1">
                        <i className="fas fa-edit"></i>
                      </button>
                      <button
                        title="Click to copy and create"
                        onClick={() => handleDuplicate(supplierCommission?.id)}
                        className="btn btn-warning shadow btn-xs sharp me-1">
                        <i className="fa-solid fa-copy"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        )}
      </Table>

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </Fragment>
  );
};

export default DynamicSupplierCommisionTable;
