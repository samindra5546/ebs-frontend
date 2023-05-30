import React from "react";
import ReactPaginate from "react-paginate";

const ReactPagination = ({ pageCount, setPage }) => {
  return (
    <div>
      <ReactPaginate
        breakLabel="..."
        nextLabel="next >"
        onPageChange={() => setPage(1)}
        pageRangeDisplayed={5}
        pageCount={pageCount}
        previousLabel="< previous"
        renderOnZeroPageCount={null}
        currentPage={1}
      />
    </div>
  );
};

export default ReactPagination;
