import { Fragment } from 'react';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';

const TablePagination = ({ totalPages = null, totalRecords = null }) => {
  const { page, size, setPage, setSize } = useUrlPagination();

  const showingFrom = page * size - size + 1;
  const showingTo = page * size > totalRecords ? totalRecords : page * size;
  const totalRecordsCount = totalRecords ?? totalPages * size;

  return (
    <Fragment>
      {!!totalPages && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
              name="page"
              id="page"
              className="form-select"
              onChange={(e) => setSize(e.target.value)}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          {!!totalRecords && (
            <p className="m-0">
              Showing 
              {" "}<b> {showingFrom} </b>
              {" "}to
              {" "}<b> {showingTo} </b>
              {" "}of
              {" "}<b> {totalRecordsCount} </b>{" "}
              records
            </p>
          )}

          <div className="react__pagination">
            {!!totalPages && (
              <ReactPaginate
                activeClassName={'item active-pagination'}
                breakClassName={'item break-me '}
                breakLabel=". . . ."
                containerClassName={'pagination'}
                disabledClassName={'disabled-page'}
                marginPagesDisplayed={2}
                nextClassName={'item next'}
                nextLabel={<MdNavigateNext size={25} />}
                previousClassName={'item previous'}
                previousLabel={<MdNavigateBefore size={25} />}
                pageClassName={'item pagination-page '}
                pageCount={totalPages ?? 0}
                onPageChange={({ selected }) => setPage(selected + 1)}
                forcePage={page - 1}
              />
            )}
          </div>
        </div>
      )}
    </Fragment>
  );
};

export default TablePagination;
