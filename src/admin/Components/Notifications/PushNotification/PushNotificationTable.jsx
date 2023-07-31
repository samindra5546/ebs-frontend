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
import moment from "moment";

const NotificationsTable = ({
  allPushNotifications,
  page,
  setPage,
  size,
  setSize,
  pushNotificationUpdateHandler,
  allPushNotificationsLoading,
  refetch,
  reset,
  setOrganizationId,
}) => {
  const [orgId, setOrgId] = useState("");

  // organization Delete mutation
  const { mutate: orgDeleteMutate, isLoading: orgDeleteLoading } = useMutation(
    () => globalAxiosInstance.delete(`/api/Organization/Delete/${orgId}`),

    {
      enabled: !!orgId,
      onSuccess: (response) => {
        Swal.fire("Deleted!", `${response.data.message}`, "success");
        refetch();
        reset();
        setOrganizationId("");
      },
      onError: (errors) => {
        notifyError(errors.response.data.message);
      },
    }
  );
  const orgDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setOrgId(id);
          orgDeleteMutate();
        }
      });
    }
  };

  return (
    <>
      <Table responsive className="primary-table-bordered table-bordered table-hover">
        <thead className="thead-primary">
          <tr>
            <th scope="col" className="text-center" style={{ width: "3%" }}>
              SL
            </th>
            <th scope="col">Booking ID</th>
            <th scope="col">Notification Title</th>
            <th scope="col">Notification Time</th>
            <th scope="col">Read Time</th>
          </tr>
        </thead>

        {allPushNotificationsLoading ? (
          <TableLoaderSkeleton rowCount={size} />
        ) : (
          <tbody>
            {!allPushNotifications?.data?.data?.length ? (
              <TableEmptyMessage />
            ) : (
              allPushNotifications?.data?.data?.map((item, i) => {
                const { bookingId, message, sendTime, readTime, id } = item;
                return (
                  <tr
                    className="table-hover"
                    key={i}
                    style={{ cursor: !readTime ? "pointer" : "" }}
                    onClick={() =>
                      !readTime && pushNotificationUpdateHandler(id)
                    }
                    // onMouseOver={(this?.style?.color = "red")}
                  >
                    <th className="text-center">
                      {(page - 1) * size + (i + 1)}
                    </th>
                    <td>{bookingId}</td>
                    <td>{message}</td>
                    <td> {moment(sendTime).format("DD-MM-YYYY - h:mm A")}</td>
                    <td>
                      {readTime &&
                        moment(readTime).format("DD-MM-YYYY - h:mm A")}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        )}
      </Table>
      {allPushNotifications?.data?.data?.length > 0 && (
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
            totalPages={allPushNotifications?.data?.totalPages}
          />
        </div>
      )}
    </>
  );
};

export default NotificationsTable;
