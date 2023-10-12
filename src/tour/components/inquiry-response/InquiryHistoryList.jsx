import React, { Fragment, useState } from "react";
import { Table } from "react-bootstrap";
import TablePagination from "../../../admin/Components/Common/TableComponents/TablePagination";
import TableEmptyMessage from "../../../admin/Components/SharedLayouts/TableEmptyMessage";
import Swal from "sweetalert2";
import { useMutation } from "@tanstack/react-query";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import tourAxiosInstance from "../../tour-api/tourAxiosInstance";
import { handleOnErrorValidationMessage } from "../../../helper/validationMessageHandler";
import TableLoaderSkeleton from "../../../admin/Components/SharedLayouts/TableLoaderSkeleton";

const InquiryHistoryList = ({
  data,
  dataLoading,
//   updateHandler,
//   page,
//   setSize,
//   setPage,
//   size,
//   refetch,
//   reset,
}) => {
  const [locationId, setLocationId] = useState("");

  // // location Delete mutation
//   const { mutate: locDeleteMutate, isLoading: locDeleteLoading } = useMutation(
//     () =>
//       tourAxiosInstance.delete(
//         `http://localhost:8089/api/v1/locations/${locationId}`,
//       ),
//     {
//       // enabled: !!childPolicyId,
//       onSuccess: () => {
//         Swal.fire("Deleted!", "Location Deleted Successfully", "success");
//         refetch();
//         reset();
//         setLocationId("");
//       },
//     },
//   );

//   const deleteHandler = (item) => {
//     const locationId = item?.id;
//     if (locationId) {
//       deleteConfirmation().then((result) => {
//         if (result.isConfirmed) {
//           setLocationId(locationId);
//           locDeleteMutate();
//         }
//       });
//     }
//   };

   const locationData = data?.content;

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
          {!!dataLoading ? (
            <TableLoaderSkeleton rowCount={size} />
          ) : (
   

            <tbody>
              {!locationData?.length ? (
                <TableEmptyMessage />
              ) : (
                locationData?.map((item, idx) => {
                  return (
                    <tr key={idx}>
                      <th className="text-center">
                        {(page - 1) * size + (idx + 1)}
                      </th>
                      <td>{item?.locationName}</td>
                      <td>{item.description}</td>
                      <td>{item?.latitude}</td>
                      <td>{item?.longitude}</td>
                      <td>{item?.weather}</td>
                      <td>{item?.localCurrency}</td>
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
                              deleteHandler(item);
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
          totalRecords={data?.totalElements}
        />
      </Fragment>
    </>
  );
};

export default InquiryHistoryList;
