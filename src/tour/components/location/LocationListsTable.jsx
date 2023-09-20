import React, { Fragment } from "react";
import { Table } from "react-bootstrap";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";

const LocationListsTable = ({
  data,
  dataLoading,
  updateHandler,
  page,
  size,
  refetch,
  reset,
  //   setSupplierTypeId: setSupplierTypeIdFromParent,
}) => {
  const deleteHandler = (id) => {
    // if (id) {
    //   deleteConfirmation().then((result) => {
    //     if (result.isConfirmed) {
    //       setSupplierTypeId(id);
    //       deleteMutate();
    //     }
    //   });
    // }
    console.log(id);
  };

  return (
    <>
      <Fragment>
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col" className="w-25">
                Location
              </th>
              <th scope="col" className="w-25">
                Description
              </th>
              <th scope="col" className="w-25">
                Latitude
              </th>
              <th scope="col" className="w-25">
                Longitude
              </th>
              {/* <th scope="col" className="w-25">
                Point Of Interests
              </th> */}
              <th scope="col" className="w-25">
                Weather Information
              </th>
              <th scope="col" className="w-25">
                Local Currecy
              </th>
             
              {/* <th scope="col" className="w-25">
                Status
              </th> */}
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>
          {dataLoading ? (
            <TableLoaderSkeleton rowCount={size} />
          ) : (
            <tbody>
              {!data?.length ? (
                <TableEmptyMessage />
              ) : (
                data?.map((item, idx) => {
                  console.log({item})
                  // const {
                  //   locationNameTest = "",
                  //   description = "",
                  //   locationType="",
                  //   id = "",
                  // } = item;
                  return (
                    <tr key={idx}>
                      <th className="text-center">
                        {(2 - 1) * 10 + (idx + 1)}
                      </th>
                      <td>{item?.locationName}</td>
                      <td>{item.locationType.name}</td>
                      <td>{item?.latitude}</td>
                      <td>{item?.longitude}</td>
                      <td>{"description"}</td>
                      <td>{item?.localCurrency[0].name}</td>
                      {/* <td>{"description"}</td> */}

                      <td>
                        <div className="d-flex gap-1 justify-content-center">
                          <button
                            onClick={() => updateHandler(item)}
                            className="btn btn-primary shadow btn-xs sharp me-1"
                          >
                            <i className="fas fa-pencil-alt"></i>
                          </button>

                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              deleteHandler(id);
                            }}
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          )}
        </Table>

        <TablePagination
          totalPages={data?.totalPages}
          totalRecords={data?.totalRecords}
        />
      </Fragment>
    </>
  );
};

export default LocationListsTable;
