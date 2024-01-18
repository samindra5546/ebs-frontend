import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import useFlightDelete from '../../../hooks/useFlightDelete';
import TablePagination from '../../Common/TableComponents/TablePagination';
import Loader from '../../SharedLayouts/Loader';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';

const CompanyTable = ({
  data,
  page,
  size,
  allCompaniesLoading,
  refetch,
  reset,
  updateHandler,
  companyId: companyIdFromParent,
  setCompanyId: setCompanyIdFromParent
}) => {
  const [companyId, setCompanyId] = useState('');

  // compnay Delete mutation
  const { mutate: companyDeleteMutate, isLoading: companyDeleteLoading } =
    useFlightDelete({
      endpoint: '/api/Company/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setCompanyIdFromParent(null);
      },
      onError: handleOnErrorValidationMessage
    });

  // delete handler
  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setCompanyId(id);
          companyDeleteMutate(id);
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              SL
            </th>
            <th scope="col" className="w-25">
              Organization Name
            </th>
            <th scope="col" className="w-25">
              Company Name
            </th>
            <th scope="col" className="w-25">
              Phone
            </th>
            <th scope="col" className="w-25">
              Email
            </th>
            <th scope="col" className="w-25">
              Logo
            </th>

            <th scope="col" className="w-25">
              Address 01
            </th>
            <th scope="col" className="w-25">
              Address 02
            </th>

            {/* <th scope="col" className="">
                Status
              </th> */}
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>
        {allCompaniesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!data?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              data?.data?.data?.map((item = {}, i) => {
                const {
                  id,
                  name,
                  organizationName,
                  email,
                  phone,
                  logoUrl,
                  addressFirstLine,
                  addressSecondLine
                } = item;
                return (
                  <tr key={i}>
                    <th className="text-center">
                      {(page - 1) * size + (i + 1)}
                    </th>
                    <td>{organizationName}</td>
                    <td>{name}</td>
                    <td>{phone}</td>
                    <td>{email}</td>
                    <td>
                      <img
                        src={logoUrl ?? 'https://via.placeholder.com/150x40'}
                        alt=""
                        className="rounded d-block table-image-view"
                        width={'100px'}
                        height={'40px'}
                      />
                    </td>
                    <td>{addressFirstLine}</td>
                    <td>{addressSecondLine}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => {
                            updateHandler(id);
                          }}
                          disabled={id === companyIdFromParent}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        {companyDeleteLoading && companyId === id ? (
                          <Loader companyDeleteLoading />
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
        totalPages={data?.data?.totalPages}
        totalRecords={data?.data?.totalRecords}
      />
    </>
  );
};

export default CompanyTable;
