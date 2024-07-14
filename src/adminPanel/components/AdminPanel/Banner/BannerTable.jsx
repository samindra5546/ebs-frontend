import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import Swal from 'sweetalert2';
import TableEmptyMessage from '../../../../flight/components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { deleteConfirmation } from '../../../../flight/helpers/swalConfirmations';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../../../hooks/useAdminPanelDelete';
import BannerDraggableItem from './BannerDraggableItem';

const BannerTable = ({
  data,
  size,
  dataLoading,
  refetch,
  reset,
  id,
  setId
}) => {
  const [bannerId, setBannerId] = useState('');
  // Delete mutation
  const { mutate: bannerDeleteMutation, isLoading: bannerDeleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Banner/Delete',
      enabled: !!bannerId,
      onSuccess: (response) => {
        Swal.fire('Deleted!', `${response.data.message}`, 'success');
        refetch();
        reset();
      }
    });

  const bannerDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setBannerId(id);
          bannerDeleteMutation(id);
        }
      });
    }
  };

  // POST Request
  const { mutate: reorderMutation, isLoading: reorderLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Banner/Reorder',
      onSuccess: () => {
        refetch();
      }
    });

  // on draggable handler
  const handleDragEnd = ({ active, over }) => {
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
  };

  return (
    <div className="table-container">
      <Table responsive className="primary-table-bordered table-bordered">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: '3%' }}>
              Move
            </th>
            <th scope="col" style={{ width: '4%' }}>
              SL
            </th>
            <th scope="col" style={{ width: '10%' }}>
              Image
            </th>
            <th scope="col">Name</th>
            <th scope="col">Blog URL</th>
            <th scope="col">External Link</th>
            <th scope="col" style={{ width: '10%' }}>
              Status
            </th>
            <th
              scope="col"
              className="text-center sticky-col-right"
              style={{ width: '5%' }}>
              Action
            </th>
          </tr>
        </thead>
        {dataLoading || reorderLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : data?.data?.length > 0 ? (
          <tbody>
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}>
              <SortableContext
                items={data?.data ?? []}
                strategy={verticalListSortingStrategy}>
                {data?.data?.map((bannerItem = {}, idx) => (
                  <BannerDraggableItem
                    index={idx}
                    key={idx}
                    bannerItem={bannerItem}
                    bannerUpdateHandler={setId}
                    bannerDeleteHandler={bannerDeleteHandler}
                    bannerDeleteLoading={bannerDeleteLoading}
                    bannerId={bannerId}
                    bannerIdFromParent={id}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </tbody>
        ) : (
          <TableEmptyMessage />
        )}
      </Table>
    </div>
  );
};

export default BannerTable;
