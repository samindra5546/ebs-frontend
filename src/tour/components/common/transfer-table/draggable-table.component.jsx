import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
import TableLoaderSkeleton from '../../../../flight/components/SharedLayouts/TableLoaderSkeleton';
import { DraggableItem } from './draggable-item.component';

export const DraggableTable = ({
  tableTitle,
  tableItemsLoading = true,
  items = [],
  setSecondaryList = () => {},
  secondTableCheckedItems = [],
  setSecondTableCheckedItems = () => {}
}) => {
  const handleDragEnd = ({ active, over }) => {
    if (active?.id !== over?.id) {
      setSecondaryList((prev) => {
        const activeItemArrayIndex = prev?.findIndex(
          (item) => item?.id === active?.id
        );
        const overItemArrayIndex = prev?.findIndex(
          (item) => item?.id === over?.id
        );
        return arrayMove(prev, activeItemArrayIndex, overItemArrayIndex);
      });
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
                <th scope="col">Name</th>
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
                    {currentItems?.map((item = {}, i) => (
                      <DraggableItem
                        key={i}
                        i={itemOffset + i}
                        item={item}
                        checkedItems={secondTableCheckedItems}
                        setCheckedItems={setSecondTableCheckedItems}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </tbody>
            )}
          </Table>
        </div>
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
            />
          )}
        </div>
      </div>
    </div>
  );
};
