import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import TableLoaderSkeleton from '../../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { DraggableItem } from './draggable-item.component';
import ReactPaginate from 'react-paginate';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';

export const DraggableTable = ({
  tableTitle = 'Sort Table',
  tableItemsLoading = true,
  items = []
}) => {
  const handleDragEnd = ({ active, over }) => {
    if (active?.id !== over?.id) {
      // Do array move
    }
  };

  /**
   * Table Pagination
   */
  const [itemOffset, setItemOffset] = useState(0);
  const itemsPerPage = 10;
  const endOffset = itemOffset + itemsPerPage;

  const currentItems = items?.slice(itemOffset, endOffset);

  const pageCount = Math.ceil(items?.length / itemsPerPage);

  const handlePageClick = (event) => {
    const newOffset = (event.selected * itemsPerPage) % items?.length;
    setItemOffset(newOffset);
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
                    items={currentItems}
                    strategy={verticalListSortingStrategy}>
                    {currentItems?.map((location = {}, i) => (
                      <DraggableItem
                        key={i}
                        i={itemOffset + i}
                        item={location}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </tbody>
            )}
          </Table>
          <div className="react__pagination">
            {!!pageCount && (
              <ReactPaginate
                pageCount={pageCount}
                onPageChange={handlePageClick}
                activeClassName={'item active-pagination'}
                breakClassName={'item break-me '}
                breakLabel="..."
                containerClassName={'pagination'}
                disabledClassName={'disabled-page'}
                disabledLinkClassName={'disabled-link'}
                marginPagesDisplayed={4}
                nextClassName={'item next'}
                nextLabel={<MdNavigateNext size={25} />}
                previousClassName={'item previous'}
                previousLabel={<MdNavigateBefore size={25} />}
                pageClassName={'item pagination-page '}
                // forcePage={page - 1}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
