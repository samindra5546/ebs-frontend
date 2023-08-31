import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { AiFillEye } from "react-icons/ai";
import { Link } from "react-router-dom";
import useUrlPagination from "../../../../../hooks/useUrlPagination";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import TableSearchBar from "../../../Common/TableComponents/TableSearchBar";
import PageTitle from "../../../SharedLayouts/PageTitle";
import ReactPagination from "../../../SharedLayouts/ReactPagination";
import { notifyError } from "../../../SharedLayouts/Toaster";

const AllTicketsTable = () => {
  const { page, size, searchParam, setPage, setSize } = useUrlPagination();

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery(
    [
      `/api/AllTicket/GetAll?bookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}`,
    ],
    {
      onError: (error) => {
        notifyError(error?.response?.data?.message);
      },
    }
  );

  const columns = [
    {
      field: "id",
      headerName: "SL",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "bookingCode",
      headerName: "Booking ID",
    },
    {
      field: "userId",
    },
    {
      field: "supplierName",
    },
    {
      field: "supplierPNR",
    },
    {
      field: "airlinePNR",
    },
    {
      field: "issueDate",
      headerName: "Issue Date & Time",
      renderCell: ({ value }) => {
        return (
          <>
            {value && moment(value).format("DD-MM-YYYY")} <br />
            {value && moment(value).format("HH:mm")}
          </>
        );
      },
    },
    {
      field: "airline",
    },
    {
      field: "route",
      renderCell: ({ value }) => {
        return value?.split(",")?.map((r, i) => {
          return (
            <p key={i} className="m-0">
              {r}
            </p>
          );
        });
      },
    },
    {
      field: "flightDate",
      renderCell: ({ value }) => {
        return moment(value).format("DD MMM, YYYY - hh:mm a");
      },
      // renderCell: ({ value }) => {
      //   return value?.split(",")?.map((f, i) => {
      //     return (
      //       <p key={i} className="m-0">
      //         {f}
      //       </p>
      //     );
      //   });
      // },
    },
    {
      field: "tripType",
    },
    {
      field: "pax",
      headerName: "Pax",
      renderCell: ({ value }) => {
        return value?.split(",")?.map((p, i) => {
          return (
            <p key={i} className="m-0">
              {p}
            </p>
          );
        });
      },
    },

    {
      field: "primaryTravelerName",
    },
    {
      field: "primaryTravelerPhone",
    },
    {
      field: "status",
    },
    {
      field: "ticketType",
      headerClasses: "text-center",
    },
    {
      field: "action",
      headerName: "Action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => {
        return (
          <Link to={`/invoice-registry/${row?.id}`} title="View Details">
            <AiFillEye className="text-primary fs-3" />
          </Link>
        );
      },
    },
  ];

  return (
    <div className="all-ticket-page-container">
      <PageTitle
        activeMenu="All Tickets"
        motherMenu="Bookings And Tickets"
      ></PageTitle>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2 all-tickets-title-section">
            <h4 className="card-title">All Tickets List</h4>
            <TableSearchBar />
          </div>

          <div className="card-body table-container">
            <CustomTable
              columns={columns}
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
            />

            {!!allTickets?.data?.data && (
              <div className="d-flex gap-2 justify-content-between align-items-center">
                <div>
                  <select
                    value={size}
                    name="page"
                    id="page"
                    className="form-select"
                    onChange={(e) => setSize(e.target.value)}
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
                  totalPages={allTickets?.data?.totalPages}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllTicketsTable;
