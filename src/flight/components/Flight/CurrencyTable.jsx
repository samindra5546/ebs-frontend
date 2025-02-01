import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';

import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import useFlightDelete from '../../hooks/useFlightDelete';
import TablePagination from '../Common/TableComponents/TablePagination';
import Loader from '../SharedLayouts/Loader';
import TableEmptyMessage from '../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../SharedLayouts/TableLoaderSkeleton';

const CurrencyTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  size,
  refetch
}) => {
  const [currencyId, setCurrencyId] = useState('');

  // service Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useFlightDelete({
    endpoint: '/api/Currency/Delete',
    onSuccess: () => {
      Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
      refetch();
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCurrencyId(id);
          deleteMutate(id);
        }
      });
    }
  };

  return (
    <Fragment>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col">Country</th>
            <th scope="col">Name</th>
            <th scope="col">Code</th>
            <th scope="col">Symbol</th>
            <th scope="col">Status</th>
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
              data?.data?.map((item, idx) => {
                const {
                  id = '',
                  name = '',
                  countryName = '',
                  code = '',
                  symbol = '',
                  isActive = false
                } = item;
                return (
                  <tr key={idx + 1}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{countryName}</td>
                    <td>{name}</td>
                    <td>{code}</td>
                    <td>{symbol}</td>
                    <td>
                      {isActive ? (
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
                          onClick={() => updateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        {deleteLoading && currencyId === id ? (
                          <Loader deleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(id);
                            }}>
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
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

CurrencyTable.propTypes = {
  data: PropTypes.object,
  dataLoading: PropTypes.bool,
  updateHandler: PropTypes.func,
  page: PropTypes.number,
  size: PropTypes.number,
  refetch: PropTypes.func,
};

export default CurrencyTable;
