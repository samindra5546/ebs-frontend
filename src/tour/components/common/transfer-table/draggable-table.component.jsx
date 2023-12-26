import React from 'react';
import { Table } from 'react-bootstrap';
import TableLoaderSkeleton from '../../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { DraggableItem } from './draggable-item.component';

export const DraggableTable = ({
  tableTitle,
  tableItemsLoading = true,
  items = []
}) => {
  const handleDragEnd = ({ active, over }) => {
    if (active?.id !== over?.id) {
      // Do array move
    }
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between gap-2">
        <h4 className="card-title">{tableTitle}</h4>
      </div>
      <div className="card-body" style={{ paddingTop: '10px' }}>
        <div className="custom-tour-table-container">
          <Table responsive className="primary-table-bordered table-bordered">
            <thead className="thead-primary">
              <tr>
                <th scope="col" style={{ width: '3%' }}>
                  SL
                </th>
                <th scope="col" style={{ width: '3%' }}>
                  Select
                </th>
                <th scope="col">Location Name</th>
                <th scope="col" style={{ width: '3%' }}>
                  Move
                </th>
              </tr>
            </thead>

            {tableItemsLoading ? (
              <TableLoaderSkeleton rowCount={6} />
            ) : (
              <tbody>
                <DndContext
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}>
                  <SortableContext
                    items={items}
                    strategy={verticalListSortingStrategy}>
                    {items?.map((location = {}, i) => (
                      <DraggableItem key={i} i={i} location={location} />
                    ))}
                  </SortableContext>
                </DndContext>
              </tbody>
            )}
          </Table>
        </div>
      </div>
    </div>
  );
};
