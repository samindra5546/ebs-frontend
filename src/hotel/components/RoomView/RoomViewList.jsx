import React, { Fragment } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import { TableLoaderSkeleton } from '../../../tour/components/common/table';
import { useHotelQuery } from '../../api/hotelQueryClient';
import {
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import useTableColumn from '../../../shared/hooks/useTableColumn';

const RoomViewList = () => {
  const columnHelper = createColumnHelper();
  const navigate = useNavigate();

  const {
    data: roomViewList,
    isLoading: roomViewListLoading,
    refetch: roomViewListRefetch
  } = useHotelQuery(['roomViewList'], '/roomViews', {
    onSuccess: (data) => {}
  });

  const roomViewListAction = (row) => {
    return roomViewListLoading ? (
      <TableLoaderSkeleton roleDeleteLoading />
    ) : (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() => {
              navigate('/room-view-setup', {
                state: {
                  data: row?.original
                }
              });
            }}
          />

          <DeleteAction
            title="Room View"
            apiEndpoint={`/roomViews`}
            id={row?.original?.id}
            refetch={roomViewListRefetch}
          />
        </div>
      </>
    );
  };

  const columnsData = [
    {
      key: 'name',
      header: () => <span>Room View Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    },
    {
      key: 'description',
      header: () => <span>Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    },
    {
      key: 'isActive',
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
    },
    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => roomViewListAction(row)
    }
  ];

  const { columnData } = useTableColumn({ columnsData });

  return (
    <Fragment>
      <PageTitle
        activeMenu={'Room View List'}
        motherMenu="hotel service"
        pageContent={'Room View List : Room View'}
      />

      <div className="d-flex justify-content-end gap-2 mb-4">
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/room-view-setup')}>
          Create
        </button>
      </div>

      <CustomTable
        columns={columnData}
        data={roomViewList}
        title="Room View List"
      />
    </Fragment>
  );
};

export default RoomViewList;
