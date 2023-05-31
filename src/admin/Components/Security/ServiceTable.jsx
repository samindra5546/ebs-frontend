import React, { useState } from "react";
import { Table } from "react-bootstrap";
import CustomPagination from "../SharedLayouts/CustomPagination";
import globalAxiosInstance from "../../helper/axiosInterceptor";
import { useMutation } from "@tanstack/react-query";
import { notifyError, notifySuccess } from "../SharedLayouts/Toaster";
import Loader from "../SharedLayouts/Loader";
import ConfirmModal from "../SharedLayouts/ConfirmModal";

const ServiceTable = ({
  allServices,
  page,
  setPage,
  size,
  setSize,
  serviceUpdateHandler,
  allServicesLoading,
  refetch,
}) => {
  const [open, setOpen] = useState(false);
  const [serviceId, setServiceId] = useState("");

  // service Delete mutation
  const { mutate: serviceDeleteMutate, isLoading: serviceDeleteLoading } =
    useMutation(
      (payload) =>
        globalAxiosInstance.delete(
          `/api/Service/Delete?ServiceId=${serviceId}`
        ),

      {
        enabled: !!serviceId,
        onSuccess: (response) => {
          if (response.data.isSuccess) {
            notifySuccess(response.data.message);
            refetch();
          } else if (!response.data.isSuccess) {
            notifyError(response.data.message);
          }
        },
        onError: (errors) => {
          console.log("error", errors);
          notifyError(errors.message);
        },
      }
    );
  const serviceDeleteHandler = (id) => {
    // eslint-disable-next-line no-restricted-globals
    // const confirmed = confirm("Are you sure to delete?");
    setOpen(true);
    if (id) {
      setServiceId(id);
    } else {
      setServiceId("");
    }
  };

  return (
    <>
      {open && (
        <ConfirmModal
          msg={"Are you sure to delete this?"}
          setOpen={setOpen}
          mutate={serviceDeleteMutate}
        />
      )}
      {Boolean(allServicesLoading) ? (
        <Loader allServicesLoading />
      ) : (
        <Table responsive className="primary-table-bordered table-bordered">
          <thead className="thead-primary">
            <tr>
              <th scope="col" className="text-center">
                SL
              </th>
              <th scope="col" className="w-25">
                Service Name
              </th>
              <th scope="col" className="w-25">
                Module Name
              </th>
              <th scope="col" className="text-center">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {allServices?.data?.data?.map(
              ({ serviceName, moduleName, id: service_id }, idx) => (
                <tr key={idx}>
                  <th className="text-center">
                    {(page - 1) * size + (idx + 1)}
                  </th>
                  <td>{serviceName}</td>
                  <td>{moduleName}</td>
                  <td>
                    <div className="d-flex gap-1 justify-content-center">
                      <button
                        onClick={() => serviceUpdateHandler(service_id)}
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
              )
            )}
          </tbody>
        </Table>
      )}
      <div className="d-flex gap-2 justify-content-between align-items-center">
        <div>
          <select
            defaultValue=""
            name="page"
            id="page"
            className="form-control"
            onChange={(e) => {
              setSize(e.target.value);
              setPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>
        </div>
        <CustomPagination
          page={page}
          setPage={setPage}
          pagination={allServices?.data?.totalPages}
          previous={allServices?.data?.hasPreviousPage}
          next={allServices?.data?.hasNextPage}
        />
        {/* <ReactPagination
          pageCount={allRoles?.data?.totalPages}
          page={page}
          setPage={setPage}
        /> */}
        {/* <PaginationControl
          page={page}
          between={1}
          total={Math.ceil(allRoles?.data?.totalRecords / page)}
          limit={1}
          changePage={(page) => {
            setPage(page);
            console.log(page);
          }}
          ellipsis={1}
        /> */}
      </div>
    </>
  );
};

export default ServiceTable;
