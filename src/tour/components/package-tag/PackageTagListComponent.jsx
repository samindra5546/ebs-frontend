import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTourDelete, useTourQuery } from '$tour-api/tourQueryClient';
import { CustomTourTableClient } from '../common/CustomTourTableClient';
import { createColumnHelper } from '@tanstack/react-table';
import Swal from 'sweetalert2';
import TourPageTitle from '../common/TourPageTitle';
import deleteConfirmation from '$tour/tour-utils/swal/delete-confirmation';
import { DeleteAction, EditAction } from '../common/CustomTourTableActions';

const PackageTagListComponent = () => {
  const navigate = useNavigate();
  const columnHelper = createColumnHelper();

  const { data, isLoading, refetch } = useTourQuery(
    ['package_tag_list'],
    `/packageTags?PageNumber=1&PageSize=1111`
  );

  const packageTagActionFn = (tableInstance) => {
    const navigate = useNavigate();
    const { mutate: deleteMutate, isLoading: deleteLoading } = useTourDelete(
      `/packageTags/deleteTag`,
      {
        onSuccess: () => {
          Swal.fire('Deleted!', 'Package Tag Deleted Successfully', 'success');
          refetch();
        },
        onError: (response) => {
          Swal.fire('Error', response.response.data.message, 'error');
        }
      }
    );

    const deleteHandler = (id) => {
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            deleteMutate(id);
          }
        });
      }
    };

    return (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/package-tag', {
                state: tableInstance?.row?.original
              });
            }}
          />

          <DeleteAction
            title="Package Tag"
            apiEndpoint={`/packageTags/deleteTag`}
            id={tableInstance?.row?.original?.id}
            refetch={refetch}
          />
        </div>
      </>
    );
  };

  const PackageTagColumns = [
    columnHelper.accessor('tagName', {
      header: () => <span>Package Tag Name</span>
    }),
    columnHelper.accessor('tagDescription', {
      header: () => <span>Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('tagIdentifierName', {
      header: () => <span>Tag Identifier</span>
    }),
    columnHelper.accessor('isApplicableForHajjUmrah', {
      header: () => <span>Is Hajj/Umrah</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Yes
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> No
            </div>
          )}
        </>
      )
    }),
    columnHelper.accessor('colorCode', {
      header: () => <span>Color Code</span>,
      cell: (props) => (
        <input type="color" className="" disabled value={props.getValue()} />
      )
    }),
    columnHelper.accessor('textColorCode', {
      header: () => <span>Text Color Code</span>,
      cell: (props) => (
        <input type="color" className="" disabled value={props.getValue()} />
      )
    }),
    columnHelper.accessor('isActive', {
      header: () => <span>Status</span>,
      cell: (props) => (
        <>
          {props.getValue() ? (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-success me-1"></i> Active
            </div>
          ) : (
            <div className="d-flex align-items-center">
              <i className="fa fa-circle text-danger me-1"></i> Inactive
            </div>
          )}
        </>
      )
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: packageTagActionFn
    })
  ];

  return (
    <Fragment>
      <TourPageTitle
        activeMenu={'Package Tag List'}
        motherMenu="Policy"
        pageContent={'Package Tag List : Package Tag'}
      />

      <div className="d-flex justify-content-end mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/package-tag')}>
          {'Create'}
        </button>
      </div>

      <CustomTourTableClient
        columns={PackageTagColumns}
        data={data?.content}
        title="Package Tag List"
      />
    </Fragment>
  );
};

export default PackageTagListComponent;
