import React, { useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
import TableEmptyMessage from '../table/TableEmptyMessage';
import TableLoaderSkeleton from '../table/TableLoaderSkeleton';

export const MainTable = ({
  tableTitle,
  isFirstTableLoading,
  tableData = [],
  firstTableCheckedItems = [],
  setFirstTableCheckedItems = () => {}
}) => {
  const [itemOffset, setItemOffset] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const endOffset = parseInt(itemOffset) + parseInt(itemsPerPage);

  const currentItems = tableData?.slice(itemOffset, endOffset);

  const pageCount = Math.ceil(tableData?.length / itemsPerPage);

  const handlePageClick = (selectedPageNumber) => {
    const newOffset = (selectedPageNumber * itemsPerPage) % tableData?.length;
    setItemOffset(newOffset);
  };

  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between gap-2">
        <h4 className="card-title">{tableTitle}</h4>
      </div>
      <div className="card-body" style={{ paddingTop: '10px' }}>
        <div
          className="custom-tour-table-container"
          style={{ borderBottom: '1px solid #0002' }}>
          <Table responsive className="primary-table-bordered table-bordered">
            <thead className="thead-primary">
              <tr>
                <th scope="col" style={{ width: '1%' }} className="text-center">
                  SL
                </th>
                <th scope="col" style={{ width: '1%' }} className="text-center">
                  <div className="d-flex gap-2 align-items-center">
                    <input
                      checked={
                        tableData?.length &&
                        firstTableCheckedItems?.length === tableData?.length
                      }
                      className="form-check-input mt-0"
                      type="checkbox"
                      onChange={(e) => {
                        if (e?.currentTarget?.checked === true) {
                          setFirstTableCheckedItems(
                            tableData?.map((item) => item?.id)
                          );
                        } else {
                          setFirstTableCheckedItems([]);
                        }
                      }}
                    />
                    Select
                  </div>
                </th>
                <th scope="col" style={{ width: '24%' }}>
                  Name
                </th>
              </tr>
            </thead>

            {isFirstTableLoading ? (
              <TableLoaderSkeleton rowCount={1} />
            ) : (
              <tbody>
                {![tableData]?.length ? (
                  <TableEmptyMessage />
                ) : (
                  currentItems?.map((item, idx) => {
                    const { name } = item;
                    return (
                      <tr key={idx}>
                        <td className="text-center">{itemOffset + idx + 1}</td>
                        <td className="text-center">
                          <div>
                            <input
                              className="form-check-input align-bottom"
                              role="switch"
                              type="checkbox"
                              // defaultChecked={false}
                              checked={
                                firstTableCheckedItems?.findIndex(
                                  (itemId) => itemId === item?.id
                                ) !== -1
                              }
                              onChange={(e) => {
                                if (e?.currentTarget?.checked === true) {
                                  setFirstTableCheckedItems((prev) => [
                                    ...prev,
                                    item?.id
                                  ]);
                                } else {
                                  setFirstTableCheckedItems((prev) =>
                                    prev?.filter(
                                      (itemId) => itemId !== item?.id
                                    )
                                  );
                                }
                              }}
                            />
                          </div>
                        </td>
                        <td>{name}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            )}
          </Table>
        </div>
        {tableData?.length > 0 && (
          <div className="d-flex gap-2 justify-content-between align-items-center mt-3">
            <div style={{ marginBottom: '1.25rem' }}>
              <select
                value={itemsPerPage}
                name="page"
                id="page"
                className="form-select"
                onChange={(e) => {
                  setItemsPerPage(e.currentTarget.value);
                  handlePageClick(0);
                }}>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>

            <p className="text-center">
              Showing
              <b> {itemOffset + 1} </b>
              to
              <b> {itemOffset + currentItems?.length} </b>
              of
              <b> {tableData?.length} </b>
              records
            </p>

            <div className="react__pagination">
              {!!pageCount && (
                <ReactPaginate
                  pageCount={pageCount}
                  onPageChange={(e) => handlePageClick(e.selected)}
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
        )}
      </div>
    </div>
  );
};
