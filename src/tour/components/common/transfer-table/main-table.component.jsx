import React, { useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdNavigateBefore, MdNavigateNext } from 'react-icons/md';
import ReactPaginate from 'react-paginate';
import TableEmptyMessage from '../table/TableEmptyMessage';
import TableLoaderSkeleton from '../table/TableLoaderSkeleton';

export const MainTable = ({
  tableTitle,
  isFirstTableLoading,
  tableData,
  setPrimaryList = () => {},
  setFirstTableCheckedItems = () => {}
}) => {
  const [checkedItems, setCheckedItems] = useState([]);

  function handleFirstTableItem(item, isChecked) {
    const itemIndex = tableData?.findIndex(
      (primaryItem) => primaryItem?.id === item?.id
    );
    setPrimaryList((prev) => {
      const newArr = prev;
      newArr[itemIndex].checked = isChecked;
      return newArr;
    });
  }

  useEffect(() => {
    if (checkedItems.length > 0) {
      setFirstTableCheckedItems(checkedItems);
    }
  }, [checkedItems]);

  /**
   * Table Pagination
   */
  const [itemOffset, setItemOffset] = useState(0);
  const itemsPerPage = 10;
  const endOffset = itemOffset + itemsPerPage;

  const currentItems = tableData?.slice(itemOffset, endOffset);

  const pageCount = Math.ceil(tableData?.length / itemsPerPage);

  const handlePageClick = (event) => {
    const newOffset = (event.selected * itemsPerPage) % tableData?.length;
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
                <th scope="col" style={{ width: '1%' }} className="text-center">
                  SL
                </th>
                <th scope="col" style={{ width: '1%' }} className="text-center">
                  Select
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
                              defaultChecked={false}
                              checked={
                                checkedItems?.findIndex(
                                  (itemId) => itemId === item?.id
                                ) !== -1
                              }
                              onChange={(e) => {
                                // console.log(item);
                                // handleFirstTableItem(
                                //   item,
                                //   e?.currentTarget?.checked
                                // );
                                if (e?.currentTarget?.checked === true) {
                                  setCheckedItems((prev) => [
                                    ...prev,
                                    item?.id
                                  ]);
                                } else {
                                  setCheckedItems((prev) =>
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
  );
};
