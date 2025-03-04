import { Fragment } from 'react';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';

const CustomTablePagination = ({
  tableInstance,
  dataLength,
  serverPagination,
  isMinimalTable,
  pagination
}) => {
  // const {
  //   page: serverPage,
  //   size: serverSize,
  //   total: serverTotal,
  //   setPage,
  //   setSize
  // } = useTourUrlPagination();
  const { serverPage, serverSize, serverTotal, setPage, setSize } =
    pagination || {};

  const size = serverPagination
    ? serverSize
    : tableInstance?.getState().pagination.pageSize;
  const page = serverPagination
    ? serverPage
    : tableInstance?.getState().pagination.pageIndex + 1;

  const totalRecords = dataLength;
  const totalPages = serverPagination
    ? Math.ceil(serverTotal / serverSize)
    : tableInstance?.getPageCount();

  const showingFrom = page * size - size + 1;
  const showingTo = page * size > totalRecords ? totalRecords : page * size;
  const totalRecordsCount = totalRecords ?? totalPages * size;

  return (
    <Fragment>
      {!!totalPages && (
        <div className="d-flex gap-2 justify-content-between align-items-center ">
          <div className="mx-2">
            <select
              value={size}
              name="page"
              id="page"
              className={`form-select ${isMinimalTable ? 'py-0' : ''}`}
              onChange={(e) => {
                if (serverPagination) {
                  setSize(e.target.value);
                  tableInstance?.setPageSize(e.target.value);
                } else {
                  tableInstance?.setPageSize(e.target.value);
                }
              }}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          {!!totalRecords && (
            <p>
              Showing
              <b> {showingFrom} </b>
              to
              <b> {showingTo} </b>
              of
              <b> {totalRecordsCount} </b>
              records
            </p>
          )}

          <div className="react__pagination">
            {!!totalPages && (
              <ReactPaginate
                activeClassName={'item active-pagination'}
                breakClassName={'item break-me '}
                breakLabel="..."
                containerClassName={`pagination ${isMinimalTable ? 'h-25' : ''}`}
                disabledClassName={'disabled-page'}
                disabledLinkClassName={'disabled-link'}
                marginPagesDisplayed={4}
                nextClassName={`item next ${isMinimalTable ? 'h-25' : ''}`}
                nextLabel={<MdNavigateNext size={25} />}
                previousClassName={`item previous ${isMinimalTable ? 'h-25' : ''}`}
                previousLabel={<MdNavigateBefore size={25} />}
                pageClassName={`item pagination-page ${isMinimalTable ? 'fs-6 p-0 rounded-circle' : ''}`}
                pageCount={totalPages ?? 0}
                onPageChange={({ selected }) => {
                  if (serverPagination) {
                    setPage(selected + 1);
                  } else {
                    tableInstance.setPageIndex(selected);
                  }
                }}
                forcePage={page - 1}
              />
            )}
          </div>
        </div>
      )}
    </Fragment>
  );
};

export default CustomTablePagination;
