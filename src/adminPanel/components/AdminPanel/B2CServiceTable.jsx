import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import React, { useCallback, useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import CustomTable from '../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import TableEmptyMessage from '../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import useAdminPanelCreate from '../../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../../hooks/useAdminPanelDelete';
import B2CServiceDraggableItem from './B2CServiceDraggableItem';

const B2CServiceTable = ({
  data,
  setId,
  dataLoading,
  refetch,
  page,
  size,
  b2cServiceId
}) => {
  const [b2cDeleteServiceId, setB2cDeleteServiceId] = useState('');
  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Name',
      headerClasses: ' sticky-col-left',
      bodyClasses: ' sticky-col-left'
    },
    {
      field: 'serviceName',
      headerName: 'Service Name',
      renderCell: ({ value }) => {
        return convertToTitleCase(value);
      }
    },
    {
      field: 'description',
      headerName: 'Description',
      renderCell: ({ value }) => {
        return value
          ? value?.replace(/<[^>]*>|&[a-z0-9#]+;/gi, ' ').slice(0, 15) + '...'
          : 'N/A';
      }
    },
    {
      field: 'platformTypeName',
      headerName: 'Platform Type'
    },
    {
      headerName: 'Banner Image',
      field: 'bannerPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },
    {
      headerName: 'Icon',
      field: 'iconPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      headerName: 'Featured Icon',
      field: 'featuredIconPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt=""
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      headerName: 'Active Featured Icon',
      field: 'activeFeaturedIconPath',
      renderCell: ({ value }) =>
        value ? (
          <div className="">
            <img
              src={value ?? 'https://via.placeholder.com/150x40'}
              alt="Active Featured Icon"
              className="rounded d-block table-image-view"
              width={'100px'}
              height={'40px'}
            />
          </div>
        ) : (
          <span>Not Available</span>
        )
    },

    {
      field: 'isFeatured',
      headerName: 'Featured',
      bodyClasses: 'text-center ',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> YES
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> NO
          </div>
        )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setId(row?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={row?.id === b2cServiceId}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {b2cServiceDeleteLoading && b2cDeleteServiceId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  setB2cDeleteServiceId(row?.id);
                  b2cServiceDeleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // Delete mutation
  const { mutate: b2cServiceDeleteMutate, isLoading: b2cServiceDeleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/B2CService/Delete',
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        setB2cDeleteServiceId('');
      }
    });

  const b2cServiceDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setB2cDeleteServiceId(id);
          b2cServiceDeleteMutate(id);
        }
      });
    }
  };

  // POST Request
  const { mutate: reorderMutation, isLoading: reorderLoading } =
    useAdminPanelCreate({
      endpoint: '/api/B2CService/Reorder',
      onSuccess: refetch
    });

  // on draggable handler
  const handleDragEnd = useCallback(
    ({ active, over }) => {
      if (active?.id === over?.id) {
        return;
      }

      const targetIndex = data?.data?.findIndex((e) => e.id === over?.id);
      const activeIndex = data?.data?.findIndex((e) => e.id === active?.id);

      const payload = {
        reOrderList: data?.data?.map((item, index) => {
          let priority = index + 1;

          if (index === activeIndex) {
            priority = targetIndex + 1;
          } else if (index >= targetIndex && index < activeIndex) {
            priority += 1;
          } else if (index > activeIndex && index <= targetIndex) {
            priority -= 1;
          }

          item.priority = priority;
          return item;
        })
      };

      reorderMutation(payload);
    },
    [data?.data, reorderMutation]
  );

  let tableContent;

  if (dataLoading || reorderLoading) {
    tableContent = <TableLoaderSkeleton rowCount={size} />;
  } else if (data?.data?.length > 0) {
    tableContent = (
      <tbody>
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}>
          <SortableContext
            items={data?.data ?? []}
            strategy={verticalListSortingStrategy}>
            {data?.data?.map((bannerItem, idx) => (
              <B2CServiceDraggableItem
                index={idx}
                key={bannerItem.id} // Prefer using a unique ID as key if available
                bannerItem={bannerItem}
                bannerUpdateHandler={setId}
                bannerDeleteHandler={b2cServiceDeleteHandler}
                bannerDeleteLoading={b2cServiceDeleteLoading}
                bannerId={b2cDeleteServiceId}
                bannerIdFromParent={b2cServiceId}
              />
            ))}
          </SortableContext>
        </DndContext>
      </tbody>
    );
  } else {
    tableContent = <TableEmptyMessage />;
  }

  return (
    <div className="table-container">
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              Move
            </th>
            <th scope="col">SL</th>
            <th scope="col">Name</th>
            <th scope="col">Service Name</th>
            <th scope="col">Description</th>
            <th scope="col">Platform Type</th>
            <th scope="col">Banner Image</th>
            <th scope="col">Icon</th>
            <th scope="col">Featured Icon</th>
            <th scope="col">Active Featured Icon</th>
            <th scope="col">Featured</th>
            <th
              scope="col"
              className="text-center sticky-col-right"
              style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>
        {tableContent}
      </Table>
      <CustomTable
        columns={columns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </div>
  );
};

export default B2CServiceTable;
