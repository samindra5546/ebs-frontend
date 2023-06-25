import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { useMutation } from "@tanstack/react-query";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { notifyError } from "../../SharedLayouts/Toaster";
import Swal from "sweetalert2";

const TopAirlinesTable = ({
  topAirlinesData,
  allTopAirlinesLoading,
  topAirlineUpdateHandler,
  refetch,
}) => {
  const [topAirlineId, setTopAirlineId] = useState("");

  // Delete mutation
  const { mutate: airlineDeleteMutation, isLoading: airlineDeleteLoading } =
    useMutation(
      () =>
        globalAxiosInstance.delete(`/api/TopAirline/Delete/${topAirlineId}`),
      {
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
        },
        onError: (errors) => {
          notifyError(errors.data.message);
        },
      }
    );

  const topAirlineDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setTopAirlineId(id);
          airlineDeleteMutation();
        }
      });
    }
  };

  return (
    <>
      {Boolean(false) ? (
        <div className="loader-indicator d-flex justify-content-center align-items-center">
          <Loader />
        </div>
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center" style={{ width: "3%" }}>
                SL
              </th>
              <th scope="col">Image</th>
              <th scope="col">Airlines Name</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {topAirlinesData?.data?.map((topAirlines, i) => (
              <tr key={i}>
                <td className="text-center">{++i}</td>
                <td>
                  <div className="d-flex justify-content-center align-items-center">
                    <img
                      src={
                        topAirlines?.imageUrl ??
                        "https://via.placeholder.com/150x40"
                      }
                      alt=""
                      className="rounded"
                    />
                  </div>
                </td>
                <td>{topAirlines?.airlineName}</td>

                <td>
                  {topAirlines?.isActive ? (
                    <div className="d-flex align-items-center">
                      <i className="fa fa-circle text-success me-1"></i> Active
                    </div>
                  ) : (
                    <div className="d-flex align-items-center">
                      <i className="fa fa-circle text-danger me-1"></i> Inactive
                    </div>
                  )}
                </td>
                <td>
                  <div className="d-flex gap-1 justify-content-center">
                    <button
                      onClick={() => topAirlineUpdateHandler(topAirlines?.id)}
                      className="btn btn-primary shadow btn-xs sharp me-1"
                    >
                      <i className="fas fa-pencil-alt"></i>
                    </button>
                    {/* {Boolean(
                      airlineDeleteLoading && airlineId === topAirlines?.id
                    ) ? (
                      <Loader />
                    ) : ( */}
                    <button
                      className="btn btn-danger shadow btn-xs sharp"
                      onClick={() => {
                        topAirlineDeleteHandler(topAirlines?.id);
                      }}
                    >
                      <i className="fa fa-trash"></i>
                    </button>
                    {/* )} */}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default TopAirlinesTable;
