import React, { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

const DynamicDiscountTable = ({
  data,
  dataLoading,
  page,
  size,
  updateHandler,
  discountForUpdateId,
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
              Discount Name
            </th>
            <th scope="col" className="w-25">
              Discount Code
            </th>
            <th scope="col" className="">
              Discount Rate
            </th>
            <th scope="col" className="">
              Maximum Discount
            </th>
            <th scope="col" className="w-25">
              Valid From
            </th>
            <th scope="col" className="w-25">
              Valid To
            </th>
            <th scope="col" className="w-25">
              Activation Start
            </th>
            <th scope="col" className="w-25">
              Activation End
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
              data?.data?.map((markup = {}, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{markup?.name}</td>
                  <td>{markup?.discountCode}</td>
                  <td>{markup?.discountRate}%</td>
                  <td>
                    {markup?.maximumDiscountAmount?.toLocaleString('en-IN')}
                  </td>
                  <td>{prettyDateTime(markup?.validFrom)}</td>
                  <td>{prettyDateTime(markup?.validTo)}</td>
                  <td>{prettyDateTime(markup?.activationStart)}</td>
                  <td>{prettyDateTime(markup?.activationEnd)}</td>
                  <td>
                    {markup?.isActive ? (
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
                        onClick={() => updateHandler(markup?.id)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                        disabled={discountForUpdateId === markup?.id}>
                        <i className="fas fa-edit"></i>
                      </button>
                      <button
                        title="Click to copy and create"
                        onClick={() => handleDuplicate(markup?.id)}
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

export default DynamicDiscountTable;


