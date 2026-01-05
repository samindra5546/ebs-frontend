import React, { useState } from 'react';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';

const ReactPaginationFrontEnd = ({ data, itemsPerPage, setCurrentPage }) => {
  const [currentPageLocal, setCurrentPageLocal] = useState(0);

  if (!data || data.length === 0) {
    return null;
  }

  const totalPages = Math.ceil(data?.length / itemsPerPage);

  const handlePageChange = (e) => {
    setCurrentPageLocal(e.selected);
    setCurrentPage(e.selected); // Update parent component's page state
  };

  const startItemIndex = currentPageLocal * itemsPerPage + 1;
  const endItemIndex = Math.min(
    (currentPageLocal + 1) * itemsPerPage,
    data?.length
  );
  const totalItems = data?.length;

  return (
    <div className="d-flex justify-content-between align-items-center">
      <div className="pagination-info">
        Showing <b>{startItemIndex}</b> to <b>{endItemIndex}</b> of{' '}
        <b>{totalItems}</b> records
      </div>
      <div className="react__pagination-frontend">
        <ReactPaginate
          forcePage={currentPageLocal}
          activeClassName={'item active-pagination'}
          breakClassName={'item break-me'}
          breakLabel="..."
          containerClassName={'pagination'}
          disabledClassName={'disabled-page'}
          marginPagesDisplayed={2}
          nextClassName={'item next'}
          nextLabel={<MdNavigateNext size={15} />}
          previousClassName={'item previous'}
          previousLabel={<MdNavigateBefore size={15} />}
          onPageChange={handlePageChange}
          pageClassName={'item pagination-page '}
          pageRangeDisplayed={1}
          pageCount={totalPages}
          renderOnZeroPageCount={null}
        />
      </div>
    </div>
  );
};

export default ReactPaginationFrontEnd;
