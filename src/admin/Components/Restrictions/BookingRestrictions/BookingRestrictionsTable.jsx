import React from "react";
import { Table } from "react-bootstrap";

const BookingRestrictionsTable = () => {
  return (
    <div className="card">
      <div className="card-header d-flex justify-content-between gap-2">
        <h4 className="card-title col-lg-8">Booking Restriction List</h4>
        <div className="col-lg-4 d-flex gap-2 justify-content-end">
          <div className="search-input">
            <input
              type="text"
              className="form-control"
              id="val-search"
              name="val-search"
              placeholder="Search"
              // ref={searchRef}
            />
            {/* {Boolean(branchName) && (
              <AiOutlineCloseCircle
                className="search-close"
                onClick={() => clearSearch()}
              />
            )} */}
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            // onClick={() => searchHandler()}
          >
            Search
          </button>
        </div>
      </div>
      <div className="card-body">
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Restriction Name
              </th>
              <th scope="col" className="w-25">
                Valid From
              </th>
              <th scope="col" className="w-25">
                Valid To
              </th>
              <th scope="col" className="w-25">
                Status
              </th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

          {/* {allBranchLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {allBranch?.data?.data?.length === 0 && (
              <tr>
                <td colSpan={9} className="text-center text-danger ">
                  No data found
                </td>
              </tr>
            )}
            {allBranch?.data?.data?.map((item, idx) => {
              const {
                name,
                companyName,
                email,
                contactnumber,
                facebookUrl,
                instagramUrl,
                youTubeUrl,
                id: branch_id,
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{name}</td>
                  <td>{companyName}</td>
                  <td>{email}</td>
                  <td>{contactnumber}</td>
                  <td>{facebookUrl}</td>
                  <td>{instagramUrl}</td>
                  <td>{youTubeUrl}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => branchUpdateHandler(item)}
                        className="btn btn-primary shadow btn-xs sharp me-1"
                      >
                        <i className="fas fa-pencil-alt"></i>
                      </button>
                      {Boolean(
                        branchDeleteLoading && branchId === branch_id
                      ) ? (
                        <Loader branchDeleteLoading />
                      ) : (
                        <button
                          className="btn btn-danger shadow btn-xs sharp"
                          onClick={() => {
                            branchDeleteHandler(branch_id);
                          }}
                        >
                          <i className="fa fa-trash"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        )} */}
        </Table>
        {/* {allBranch?.data?.data?.length > 0 && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              name="page"
              id="page"
              className="form-select"
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
          <ReactPagination
            currentPage={page}
            setCurrentPage={setPage}
            totalPages={allBranch?.data?.totalPages}
          />
        </div>
      )} */}
      </div>
    </div>
  );
};

export default BookingRestrictionsTable;
