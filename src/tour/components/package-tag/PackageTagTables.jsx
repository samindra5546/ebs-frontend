import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton';
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage';
import Loader from '../../../admin/Components/SharedLayouts/Loader';
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import Swal from 'sweetalert2';
import { useTourDelete } from '../../tour-api/tourQueryClient';

const PackageTagTables = ({
  allPackageTag,
  page,
  setPage,
  size,
  setSize,
  packageTagUpdateHandler,
  allPackageTagLoading,
  refetch,
  reset,
  packageTagId: setPackageTagIdFromParent
}) => {
  const [packageTagId, setPackageTagId] = useState('');

  // Package Tag Delete mutation
  const { mutate: packageTagDeleteMutate, isLoading: packageTagDeleteLoading } =
    useTourDelete(`packageTags/deleteTag/${packageTagId}`, {
      enabled: !!packageTagId,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response?.data}`, 'success');
        refetch();
        reset();
        setPackageTagIdFromParent('');
      },
      onError: (response) => {
        Swal.fire('Error', response.response.data.message, 'error');
      }
    });
  const packageTagDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPackageTagId(id);
          packageTagDeleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '4%' }}>
              SL No
            </th>
            <th scope="col">Package Tag Name</th>
            <th scope="col">Description</th>
            <th scope="col">Tag Identifier</th>
            <th scope="col" className="text-center">
              Is Hajj/Umrah
            </th>
            <th scope="col" className="text-center">
              Color Code
            </th>
            <th scope="col" className="text-center">
              Text Color Code
            </th>
            <th scope="col" className="text-center">
              Status
            </th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Actions
            </th>
          </tr>
        </thead>

        {allPackageTagLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allPackageTag?.content?.length ? (
              <TableEmptyMessage />
            ) : (
              allPackageTag?.content?.map((item, idx) => {
                const {
                  id,
                  tagName,
                  tagDescription,
                  tagIdentifierName,
                  isNextTripTag,
                  isApplicableForHajjUmrah,
                  colorCode,
                  textColorCode,
                  isActive
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{tagName}</td>
                    <td
                      className="text-break"
                      style={{ whiteSpace: 'pre-line' }}>
                      {tagDescription}
                    </td>
                    <td className="text-break">{tagIdentifierName}</td>
                    <td className="text-center">
                      {isApplicableForHajjUmrah ? (
                        <div className="d-flex justify-content-center align-items-center">
                          <i className="fa fa-circle text-success me-1"></i> Yes
                        </div>
                      ) : (
                        <div className="d-flex justify-content-center align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i> No
                        </div>
                      )}
                    </td>
                    <td className="text-center">
                      <input
                        type="color"
                        className=""
                        disabled
                        value={colorCode}
                      />
                    </td>
                    <td className="text-center">
                      <input
                        type="color"
                        className=""
                        disabled
                        value={textColorCode}
                      />
                    </td>
                    <td className="text-center">
                      {isActive ? (
                        <div className="d-flex justify-content-center align-items-center">
                          <i className="fa fa-circle text-success me-1"></i>{' '}
                          Active
                        </div>
                      ) : (
                        <div className="d-flex justify-content-center align-items-center">
                          <i className="fa fa-circle text-danger me-1"></i>{' '}
                          Inactive
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => packageTagUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          packageTagDeleteLoading && packageTagId === id
                        ) ? (
                          <Loader supplierDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              packageTagDeleteHandler(id);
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
        totalPages={allPackageTag?.totalPages}
        totalRecords={allPackageTag?.totalElements}
      />
    </>
  );
};

export default PackageTagTables;
