import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helper/deleteConfirmation';
import Loader from '../../../admin/Components/SharedLayouts/Loader';
import { Table } from 'react-bootstrap';
import TableEmptyMessage from '../../../admin/Components/SharedLayouts/TableEmptyMessage';
import TablePagination from '../../../admin/Components/Common/TableComponents/TablePagination';
import { useTourDelete } from '../../tour-api/tourQueryClient';
import TableLoaderSkeleton from '../../../admin/Components/SharedLayouts/TableLoaderSkeleton';

const PackageCategoryTable = ({
  allPackageCategory,
  allPackageCategoryLoading,
  page,
  setPage,
  size,
  setSize,
  packageCategoryUpdateHandler,
  refetch,
  reset,
  packageCategoryId: setPackageCategoryIdFromParent
}) => {
  const [packageCategoryId, setPackageCategoryId] = useState('');

  // Delete mutation
  const {
    mutate: packageCategoryDeleteMutate,
    isLoading: packageCategoryDeleteLoading
  } = useTourDelete(`/packageCategories`, {
    enabled: !!packageCategoryId,
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response?.data}`, 'success');
      refetch();
      reset();
      setPackageCategoryIdFromParent('');
    },
    onError: (response) => {
      Swal.fire('Error', response.response.data.message, 'error');
    }
  });
  const packageCategoryDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setPackageCategoryId(id);
          packageCategoryDeleteMutate(id);
        }
      });
    }
  };

  return (
    <div className="table-container">
      {allPackageCategoryLoading ? (
        <TableLoaderSkeleton rowCount={size} />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th
                scope="col"
                className="text-center sticky-col-left"
                style={{ width: '4%' }}>
                SL No
              </th>
              <th scope="col" style={{ width: '10%' }}>
                Category Name
              </th>
              <th scope="col" style={{ width: '15%' }}>
                Category Description
              </th>
              <th scope="col" style={{ width: '5%' }} className="text-center">
                Icon
              </th>
              <th scope="col" style={{ width: '5%' }} className="text-center">
                Is Hajj/Umrah
              </th>
              <th scope="col" style={{ width: '5%' }} className="text-center">
                Status
              </th>
              <th
                scope="col"
                className="text-center sticky-col-right"
                style={{ width: '5%' }}>
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {!allPackageCategory?.content?.length ? (
              <TableEmptyMessage />
            ) : (
              allPackageCategory?.content?.map((item, idx) => {
                const {
                  id,
                  categoryName,
                  description,
                  iconPath,
                  isApplicableForHajjUmrah,
                  isActive
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{categoryName}</td>
                    <td
                      className="text-break"
                      style={{ whiteSpace: 'pre-line' }}>
                      {description}
                    </td>
                    <td className="text-center">
                      <img src={iconPath} alt="image" width={25} height={25} />
                    </td>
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
                          onClick={() => packageCategoryUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {packageCategoryDeleteLoading &&
                        packageCategoryId === id ? (
                          <Loader supplierDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              packageCategoryDeleteHandler(id);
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
        </Table>
      )}
      <TablePagination
        totalPages={allPackageCategory?.totalPages}
        totalRecords={allPackageCategory?.totalElements}
      />
    </div>
  );
};
export default PackageCategoryTable;
