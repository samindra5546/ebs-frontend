import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../../helper/deleteConfirmation";
import Loader from "../../SharedLayouts/Loader";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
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
      () => globalAxiosInstance.delete(`/api/Airline/Delete/${airlineId}`),
      {
        onSuccess: (response) => {
          Swal.fire("Deleted!", "Entry has been deleted.", "success");
          // notifySuccess(response.data.message);
          refetch();
        },
        onError: ({ response }) => {
          notifyError(response.data.message);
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
            <th scope="col" className="">
              Payment First
            </th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>
        {allAirlinesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allAirlines?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allAirlines?.data?.map((airline, i) => (
                <tr key={i}>
                  <th className="text-center">{(page - 1) * size + (i + 1)}</th>
                  <td>{airline?.name}</td>
                  <td>{airline?.code}</td>
                  <td>
                    {airline.isPaymentFirst ? (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-success me-1"></i> Yes
                      </div>
                    ) : (
                      <div className="d-flex align-items-center">
                        <i className="fa fa-circle text-danger me-1"></i> No
                      </div>
                    )}
                  </td>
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
              ))
            )}
          </tbody>
        )}
      </Table>
      {!!allAirlines?.data?.length && (
        <div className="d-flex gap-2 justify-content-between align-items-center">
          <div>
            <select
              value={size}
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
      )}
    </>
  );
};

export default AirlinesTable;
