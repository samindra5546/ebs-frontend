import PropTypes from 'prop-types';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../helpers/swalConfirmations';
import useFlightDelete from '../../hooks/useFlightDelete';
import TablePagination from '../Common/TableComponents/TablePagination';
import Loader from '../SharedLayouts/Loader';
import TableEmptyMessage from '../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../SharedLayouts/TableLoaderSkeleton';

const CurrenyConversionTable = ({
  allCurrencyConversionData,
  allCurrencyConversionLoading,
  page,
  size,
  currencyConvUpdateHandler,
  refetch,
  reset
}) => {
  const [currencyConId, setCurrencyConId] = useState('');

  // currency coversrion Delete mutation
  const {
    mutate: currencyConvDeleteMutate,
    isLoading: currencyConvDeleteLoading
  } = useFlightDelete({
    endpoint: '/api/CurrencyConversion/Delete',
    enabled: !!currencyConId,
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      reset();
      setCurrencyConId('');
    }
  });

  const currencyConvDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCurrencyConId(id);
          currencyConvDeleteMutate(id);
        }
      });
    }
  };

  return (
    <div>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col" className="w-25">
              From Currency
            </th>
            <th scope="col" className="w-25">
              To Currency
            </th>
            <th scope="col" className="w-25">
              Rate
            </th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>
        {allCurrencyConversionLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allCurrencyConversionData?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allCurrencyConversionData?.data?.data?.map((item, idx) => {
                const { fromCurrencyName, toCurrencyName, rate, id } = item;
                return (
                  <tr key={idx + 1}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{fromCurrencyName}</td>
                    <td>{toCurrencyName}</td>
                    <td>{rate.toLocaleString('en-IN')}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => currencyConvUpdateHandler(item)}
                          className="btn btn-success shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        {currencyConvDeleteLoading && currencyConId === id ? (
                          <Loader />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              currencyConvDeleteHandler(id);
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
        totalPages={allCurrencyConversionData?.data?.totalPages}
        totalRecords={allCurrencyConversionData?.data?.totalRecords}
      />
    </div>
  );
};

CurrenyConversionTable.propTypes = {
  allCurrencyConversionData: PropTypes.object,
  allCurrencyConversionLoading: PropTypes.bool,
  page: PropTypes.number,
  size: PropTypes.number,
  currencyConvUpdateHandler: PropTypes.func,
  refetch: PropTypes.func,
  reset: PropTypes.func
};

export default CurrenyConversionTable;
