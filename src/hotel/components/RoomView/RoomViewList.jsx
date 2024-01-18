import React, { Fragment, useEffect, useState } from 'react';
import {
  useVisaPost,
  useVisaQuery
} from '../../../visa/visa-api/visaQueryClient';
import TourPageTitle from '../../../tour/components/common/TourPageTitle';
import { createColumnHelper } from '@tanstack/react-table';
import { useNavigate } from 'react-router-dom';
import { TableLoaderSkeleton } from '../../../tour/components/common/table';
import { CustomVisaTableClient } from '../../../visa/components/common/CustomVisaTableClient';
import { useHotelQuery } from '../../api/hotelQueryClient';
import {
  DeleteAction,
  EditAction
} from '../../../shared/components/table/CustomTableActions';

const RoomViewList = () => {
  const columnHelper = createColumnHelper();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    data: roomViewList,
    isLoading: roomViewListLoading,
    refetch: roomViewListRefetch
  } = useHotelQuery(['roomViewList'], '/roomViews', {
    onSuccess: (data) => {}
  });

  const {
    mutate,
    data: searchData,
    isLoading
  } = useVisaPost(`/countryWiseVisaService/search`, {
    isDisableToaster: true,
    onSuccess: (res) => {
      isModalOpen && setIsModalOpen(false);
      if (!res) return;
    }
  });

  // const {
  //   handleSubmit,
  //   setValue,
  //   control,
  //   getValues,
  //   reset,
  //   formState: { errors }
  // } = useForm({
  //   mode: 'all',
  //   defaultValues: advanceSearchDefault
  // });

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

  const RoomViewColumns = [
    columnHelper.accessor('name', {
      header: () => <span>Room View Name</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
      )
    }),
    columnHelper.accessor('description', {
      header: () => <span>Description</span>,
      cell: (p) => (
        <>
          <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
            {p.getValue()}
          </div>
        </>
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
      cell: ({ row }) => roomViewListAction(row)
    })
  ];

  useEffect(() => {
    roomViewListRefetch();
  }, []);

  // useEffect(() => {
  //   countryWiseVisaServiceListRefetch();
  // }, []);

  // const handleReset = () => {
  //   reset();
  //   mutate({
  //     serviceIds: [],
  //     countryIds: [],
  //     modeIds: [],
  //     entryTypeIds: []
  //     // isActive: true
  //   });
  // };

  return (
    <Fragment>
      <TourPageTitle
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

      <CustomVisaTableClient
        columns={RoomViewColumns}
        data={searchData?.data ? searchData?.data : roomViewList}
        title="Room View List"
      />
    </Fragment>
  );
};

export default RoomViewList;
