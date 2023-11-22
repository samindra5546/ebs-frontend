import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';

import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import { useTourDelete } from '../../tour-api/tourQueryClient';
import { deleteConfirmation } from '../../tour-utils/swal';
import { TableEmptyMessage, TableLoaderSkeleton } from '../common/table';

const LocationListsTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  size,
  refetch
}) => {
  const [locationId, setLocationId] = useState('');

  // // location Delete mutation
  const { mutate: locDeleteMutate, isLoading: locDeleteLoading } =
    useTourDelete(
      `/locations/${locationId}`,

      {
        // enabled: !!childPolicyId,
        onSuccess: () => {
          Swal.fire('Deleted!', 'Location Deleted Successfully', 'success');
          refetch();
          setLocationId('');
        },
        onError: (response) => {
          Swal.fire('Error', response.response.data.message, 'error');
        }
      }
    );

  const deleteHandler = (item) => {
    const locationId = item?.id;
    if (locationId) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setLocationId(locationId);
          locDeleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Fragment>
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: '3%' }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Location Name
              </th>
              <th scope="col" className="w-25">
                Country
              </th>
              <th scope="col" className="w-50">
                Description
              </th>
              <th scope="col" className="w-25">
                Latitude
              </th>
              <th scope="col" className="w-25">
                Longitude
              </th>
              <th scope="col" className="w-25">
                Weather Information
              </th>
              <th scope="col" className="w-25">
                Local Currency
              </th>
              <th scope="col" className="w-25">
                Local Language
              </th>

              <th scope="col" className="w-25">
                Status
              </th>
              <th scope="col" className="text-center" style={{ width: '5%' }}>
                Actions
              </th>
            </tr>
          </thead>
          {dataLoading ? (
            <TableLoaderSkeleton rowCount={size} />
          ) : (
            <tbody>
              {!data?.content?.length ? (
                <TableEmptyMessage />
              ) : (
                data?.content?.map((item, idx) => {
                  return (
                    <tr key={idx}>
                      <td className="text-center">
                        {(page - 1) * size + (idx + 1)}
                      </td>
                      <td
                        className="text-break"
                        style={{ whiteSpace: 'pre-line' }}>
                        {item?.locationName}
                      </td>
                      <td
                        className="text-break"
                        style={{ whiteSpace: 'pre-line' }}>
                        {item?.countryName}
                      </td>
                      <td
                        className="text-break"
                        style={{ whiteSpace: 'pre-line' }}>
                        {item.description}
                      </td>
                      <td>{item?.latitude}</td>
                      <td>{item?.longitude}</td>
                      <td
                        className="text-break"
                        style={{ whiteSpace: 'pre-line' }}>
                        {item?.weather}
                      </td>
                      <td>{item?.localCurrency}</td>
                      <td>{item?.localLanguage}</td>
                      <td>
                        {item?.isActive ? (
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
                            <i className="fas fa-pencil-alt"></i>
                          </button>

                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(item);
                            }}>
                            <i className="fa fa-trash"></i>
                          </button>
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
          totalRecords={data?.totalElements}
        />
      </Fragment>
    </>
  );
};

export default LocationListsTable;
