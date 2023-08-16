import React from "react";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import ReactPaginate from "react-paginate";
import useUrlPagination from "../../../../hooks/useUrlPagination";

const TablePagination = ({ totalPages = null }) => {
  const { page, size, setPage, setSize } = useUrlPagination();

  return (
    <div className="d-flex gap-2 justify-content-between align-items-center">
      <div>
        <select
          value={size}
          name="page"
          id="page"
          className="form-select"
          onChange={(e) => setSize(e.target.value)}
        >
          <option value={10}>10</option>
          <option value={20}>20</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>
      </div>

      <div className="react__pagination">
        {!!totalPages && (
          <ReactPaginate
            activeClassName={"item active-pagination"}
            breakClassName={"item break-me "}
            breakLabel="..."
            containerClassName={"pagination"}
            disabledClassName={"disabled-page"}
            marginPagesDisplayed={2}
            nextClassName={"item next"}
            nextLabel={<MdNavigateNext size={25} />}
            previousClassName={"item previous"}
            previousLabel={<MdNavigateBefore size={25} />}
            pageClassName={"item pagination-page "}
            pageCount={totalPages ?? 0}
            onPageChange={({ selected }) => setPage(selected + 1)}
            forcePage={page - 1}
          />
        )}
      </div>
    </div>
  );
};

export default TablePagination;
