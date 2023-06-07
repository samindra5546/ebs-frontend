import React from "react";
import ReactPaginate from "react-paginate";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

const ReactPagination = ({ currentPage, setCurrentPage, totalPages }) => {
  return (
    <div>
      <style jsx global>{`
        .item {
          align-items: center;
          color: #a57fff;
          cursor: pointer;
          display: flex;
          font-size: 18px;
          height: 40px;
          justify-content: center;
          width: 40px;
        }

        .disabled-page {
          color: #808e9b;
        }

        .active-pagination {
          border-radius: 40px;
          color: #fff;
          background-color: #a57fff;
        }

        .next {
          font-size: 4px;
          height: 60px;
          right: 0;
        }

        .pagination {
          align-items: center;
          background-color: #fff;
          display: flex;
          flex-direction: row;
          height: 60px;
          justify-content: center;
          list-style-type: none;
          position: relative;
          width: 100%;
        }

        .pagination-page {
          font-weight: 700;
        }

        .previous {
          font-size: 4px;
          height: 60px;
          left: 0;
        }
      `}</style>
      <ReactPaginate
        // forcePage={currentPage - 1}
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
