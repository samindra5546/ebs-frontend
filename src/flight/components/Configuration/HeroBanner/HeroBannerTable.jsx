import { useMutation } from '@tanstack/react-query';
import React, { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import flightAPI from '../../../helpers/flightAPI';
import Loader from '../../SharedLayouts/Loader';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import TableLoaderSkeleton from '../../SharedLayouts/TableLoaderSkeleton';
import TableEmptyMessage from '../../SharedLayouts/TableEmptyMessage';
import TablePagination from '../../Common/TableComponents/TablePagination';

const HeroBannerTable = ({
  heroBannerData,
  heroBannerDataLoading,
  heroBannerUpdateHandler,
  refetch,
  reset,
  size,
  page,
  heroBannerId: heroBannerIdFromParent,
  setHeroBannerId: setHeroBannerIdFromParent
}) => {
  const [heroBannerId, setHeroBannerId] = useState(null);

  // Delete mutation
  const {
    mutate: heroBannerDeleteMutation,
    isLoading: heroBannerDeleteLoading
  } = useMutation(
    () => flightAPI.delete(`/api/HeroBanner/Delete/${heroBannerId}`),
    {
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setHeroBannerIdFromParent('');
      },
      onError: handleOnErrorValidationMessage
    }
  );

  // Status update mutation
  const { mutate: statusUpdateMutation } = useMutation(
    () =>
      flightAPI.put(`/api/HeroBanner/UpdateHeroBannerStatus/${heroBannerId}`),
    {
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
        setHeroBannerIdFromParent('');
      },
      onError: handleOnErrorValidationMessage
    }
  );

  const heroBannerDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setHeroBannerId(id);
          heroBannerDeleteMutation();
        }
      });
    }
  };

  const statusUpdateHandler = (id) => {
    if (id) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'This banner will be active',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes!'
      }).then((result) => {
        if (result.isConfirmed) {
          setHeroBannerId(id);
          statusUpdateMutation();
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
            <th scope="col">Header Text</th>
            <th scope="col">Header Sub Text</th>
            <th scope="col">Banner Image</th>
            <th scope="col">Home Ads Image</th>
            <th scope="col">platform Name</th>
            <th scope="col">Status</th>
            <th scope="col" className="text-center" style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>
        {heroBannerDataLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!heroBannerData?.length ? (
              <TableEmptyMessage />
            ) : (
              heroBannerData?.map((item, idx) => {
                const {
                  id = '',
                  headerText = '',
                  subText = '',
                  platformName = '',
                  imageUrl = '',
                  homeAdsUrl = '',
                  isActive = ''
                } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{headerText}</td>
                    <td>{subText}</td>
                    <td>
                      <div className="">
                        <img
                          src={
                            imageUrl ?? 'https://via.placeholder.com/1920x456'
                          }
                          alt=""
                          className="rounded d-block table-image-view"
                          width={'100px'}
                          height={'40px'}
                        />
                      </div>
                    </td>
                    <td>
                      <div className="">
                        <img
                          src={
                            homeAdsUrl ?? 'https://via.placeholder.com/1920x456'
                          }
                          alt=""
                          className="rounded d-block table-image-view"
                          width={'100px'}
                          height={'40px'}
                        />
                      </div>
                    </td>
                    <td>{platformName}</td>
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
                          onClick={() => heroBannerUpdateHandler(item)}
                          disabled={id === heroBannerIdFromParent}
                          className="btn btn-primary shadow btn-xs sharp me-1">
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="btn btn-warning shadow btn-xs sharp me-1"
                          title="Make active"
                          onClick={() => statusUpdateHandler(id)}>
                          <i className="fas fa-gear"></i>
                        </button>
                        {heroBannerDeleteLoading && heroBannerId === id ? (
                          <Loader deleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              heroBannerDeleteHandler(id);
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
        totalPages={heroBannerData?.totalPages}
        totalRecords={heroBannerData?.totalRecords}
      />
    </Fragment>
  );
};

export default HeroBannerTable;

