import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import ConfirmModal from "../../SharedLayouts/ConfirmModal";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import { notifyError } from "../../SharedLayouts/Toaster";

const AirlinesTable = ({
  allAirlines,
  allAirlinesLoading,
  page,
  setPage,
  size,
  setSize,
  airlineUpdateHandler,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [airlineId, setAirlineId] = useState("");

  // Delete mutation
  const { mutate: airlineDeleteMutation, isLoading: airlineDeleteLoading } =
    useMutation(
      () =>
        globalAxiosInstance.delete(
          `/api/Airline/Delete?AirlineId=${airlineId}`
        ),
      {
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            Swal.fire("Deleted!", "Your file has been deleted.", "success");
            // notifySuccess(response.data.message);
            refetch();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          notifyError(errors.message);
        },
      }
    );

  const airlineDeleteHandler = (id) => {
    // setOpen(true);
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setAirlineId(id);
          airlineDeleteMutation();
        }
      });
    }
  };

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={airlineDeleteMutation}
        />
      )}
      {Boolean(allAirlinesLoading) ? (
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
              <th scope="col" className="w-25">
                Airline Name
              </th>
              <th scope="col" className="w-25">
                Airline Code
              </th>
              {/* <th scope="col" className="">
                Status
              </th> */}
              <th scope="col" className="text-center" style={{ width: "5%" }}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allAirlines?.data?.map((airline, i) => (
              <tr key={i}>
                <th className="text-center">{(page - 1) * size + (i + 1)}</th>
                <td>{airline?.name}</td>
                <td>{airline?.code}</td>
                <td>
                  <div className="d-flex gap-1 justify-content-center">
                    <button
                      onClick={() => airlineUpdateHandler(airline)}
                      className="btn btn-primary shadow btn-xs sharp me-1"
                    >
                      <i className="fas fa-pencil-alt"></i>
                    </button>
                    {Boolean(
                      airlineDeleteLoading && airlineId === airline?.id
                    ) ? (
                      <Loader />
                    ) : (
                      <button
                        className="btn btn-danger shadow btn-xs sharp"
                        onClick={() => {
                          airlineDeleteHandler(airline?.id);
                        }}
                      >
                        <i className="fa fa-trash"></i>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue=""
            name="page"
            id="page"
            className="form-select"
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
          totalPages={allAirlines?.totalPages}
        />
      </div>
    </>
  );
};

export default AirlinesTable;
