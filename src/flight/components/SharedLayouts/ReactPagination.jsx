import React from "react";
import ReactPaginate from "react-paginate";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

const ReactPagination = ({ currentPage, setCurrentPage, totalPages }) => {
  return (
    <div className="react__pagination">
      <ReactPaginate
        forcePage={currentPage - 1}
        activeClassName={"item active-pagination "}
        breakClassName={"item break-me "}
        breakLabel="..."
        containerClassName={"pagination"}
        disabledClassName={"disabled-page"}
        marginPagesDisplayed={2}
        nextClassName={"item next "}
        nextLabel={<MdNavigateNext size={25} />}
        previousClassName={"item previous"}
        previousLabel={<MdNavigateBefore size={25} />}
        onPageChange={(e) => setCurrentPage(e.selected + 1)}
        pageClassName={"item pagination-page "}
        pageRangeDisplayed={1}
        pageCount={totalPages ?? 0}
        renderOnZeroPageCount={null}
      />
    </div>
  );
};

export default ReactPagination;
