import { useMutation } from "@tanstack/react-query";
import React, { useState } from "react";
import { Table } from "react-bootstrap";
import Swal from "sweetalert2";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { deleteConfirmation } from "../../helper/deleteConfirmation";
import Loader from "../SharedLayouts/Loader";
import ReactPagination from "../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../SharedLayouts/TableLoaderSkeleton";
import { notifyError } from "../SharedLayouts/Toaster";

const ServiceTable = ({
  allServices,
  page,
  setPage,
  size,
  setSize,
  serviceUpdateHandler,
  allServicesLoading,
  refetch,
  reset,
  setServiceId: setServiceIdFromParent,
}) => {
  const [serviceId, setServiceId] = useState("");

  // service Delete mutation
  const { mutate: serviceDeleteMutate, isLoading: serviceDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(`/api/Service/Delete/${serviceId}`),
      {
        enabled: !!serviceId,
        onSuccess: (response) => {
          Swal.fire("Deleted!", `${response.data.message}`, "success");
          refetch();
          reset();
          setServiceIdFromParent("");
        },
        onError: (errors) => {
          notifyError(errors.response.data.message);
        },
      }
    );
  const serviceDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setServiceId(id);
          serviceDeleteMutate();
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
              Service Name
            </th>
            <th scope="col" className="w-25">
              Module Name
            </th>
            <th scope="col" className="text-center" style={{ width: "5%" }}>
              Action
            </th>
          </tr>
        </thead>

        {allServicesLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allServices?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allServices?.data?.data?.map((item, idx) => {
                const { name, moduleName, id: service_id } = item;
                return (
                  <tr key={idx}>
                    <th className="text-center">
                      {(page - 1) * size + (idx + 1)}
                    </th>
                    <td>{name}</td>
                    <td>{moduleName}</td>
                    <td>
                      <div className="d-flex gap-1 justify-content-center">
                        <button
                          onClick={() => serviceUpdateHandler(item)}
                          className="btn btn-primary shadow btn-xs sharp me-1"
                        >
                          <i className="fas fa-pencil-alt"></i>
                        </button>
                        {Boolean(
                          serviceDeleteLoading && serviceId === service_id
                        ) ? (
                          <Loader roleDeleteLoading />
                        ) : (
                          <button
                            className="btn btn-danger shadow btn-xs sharp"
                            onClick={() => {
                              serviceDeleteHandler(service_id);
                            }}
                          >
                            <i className="fa fa-trash"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>
      {allServices?.data?.data?.length > 0 && (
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
            totalPages={allServices?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default ServiceTable;
