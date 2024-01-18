import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import flightAPI from '../../../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';

const SpecialOffersTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  specialOffersId: specialOffersIdFromParent,
  setSpecialOffersId: setSpecialOffersIdFromParent
}) => {
  const [SpecialOfferId, setSpecialOfferId] = useState('');

  // Delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useMutation(
    () => flightAPI.delete(`/api/SpecialOffer/Delete/${SpecialOfferId}`),
    {
      onSuccess: () => {
        Swal.fire('Deleted!', 'Entry has been deleted.', 'success');
        refetch();
      },
      onError: handleOnErrorValidationMessage
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSpecialOfferId(id);
          deleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered table-container">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              SL
            </th>
            <th scope="col" className="">
              Name
            </th>
            <th scope="col" className="">
              Description
            </th>
            <th scope="col" className="">
              Code
            </th>
            <th scope="col" className="">
              Platform Type
            </th>
            <th scope="col" className="">
              Web URL
            </th>
            <th scope="col" className="">
              Image
            </th>
            <th scope="col" className="">
              Is Trending
            </th>
            <th scope="col" className="">
              Status
            </th>
            <th scope="col" className="text-center sticky-col-right" style={{ width: '7%' }}>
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
                  id,
                  name,
                  description,
                  serviceCodeName,
                  platformTypeName,
                  webUrl,
                  imageUrl,
                  isTrending,
                  isActive
                } = item;

                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{description}</td>
                    <td>{serviceCodeName}</td>
                    <td>{platformTypeName}</td>
                    <td>
                      {webUrl ? (
                        <a
                          href={webUrl}
                          target="_blank"
                          className="d-flex gap-2 align-items-center"
                          rel="noreferrer">
                          Click to View
                          <i className="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td>
                      <img
                        src={imageUrl}
                        alt=""
                        height={40}
                        className="table-image-view"
                      />
                    </td>
                    <td>
                      {isTrending ? (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-success me-1"></i> Yes
                        </div>
                      ) : (
                        <div className="d-flex align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i> No
                        </div>
                      )}
                    </td>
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
                    <td className="sticky-col-right">
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => setSpecialOffersIdFromParent(id)}
                          disabled={id === specialOffersIdFromParent}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        {deleteLoading && SpecialOfferId === id ? (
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
    </>
  );
};

export default SpecialOffersTable;


