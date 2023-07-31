import React from "react";
import { Table } from "react-bootstrap";
import ReactPagination from "../../SharedLayouts/ReactPagination";
import TableEmptyMessage from "../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../SharedLayouts/TableLoaderSkeleton";
import moment from "moment";

const NotificationsTable = ({
  allPushNotifications,
  page,
  setPage,
  size,
  setSize,
  pushNotificationUpdateHandler,
  allPushNotificationsLoading,
}) => {
  return (
    <>
      <Table
        responsive
        className="primary-table-bordered table-bordered table-hover"
      >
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
