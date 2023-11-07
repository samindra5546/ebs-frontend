import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { AiFillEye, AiOutlineCloseCircle } from "react-icons/ai";
import { Link, useLocation } from "react-router-dom";
import {
  dateFormatter,
  prettyDateTime,
  timeFormatter,
} from "../../../../../utilities/dateFormatter";
import { convertToTitleCase } from "../../../../../utilities/helperUtils";
import useUrlPagination from "../../../../hooks/useUrlPagination";
import CustomTable from "../../../Common/TableComponents/CustomTable";
import TablePagination from "../../../Common/TableComponents/TablePagination";
import PageTitle from "../../../SharedLayouts/PageTitle";
import AdvanceFilter from "../../../Common/AdvanceFilter/AdvanceFilter";

const AllTicketsTable = () => {
  const { page, size, searchParam, setSearch } = useUrlPagination();
  const [ticketFilterType, setTicketFilterType] = useState(1);
  const { pathname } = useLocation();
  const searchRef = useRef(null);
  const ticketFilterRef = useRef(null);
  // advance filter helper state
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [advanceSearchQuery, setAdvanceSearchQuery] = useState({});

  //search handler
  const searchHandler = () => {
    setSearch(searchRef?.current?.value ?? "");
    setTicketFilterType(ticketFilterRef?.current?.value ?? 1);
  };

  const handleKeyDown = (event) => {
    if (event.keyCode === 13) {
      // Enter key code is 13
      searchHandler();
    }
  };

  const searchClearHandler = () => {
    setSearch("");
    searchRef.current.value = "";
  };

  // get all tickets data
  const { data: allTickets, isLoading: allTicketsLoading } = useQuery([
    `/api/AllTicket/GetAll?bookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&FilterTypeId=${ticketFilterType}&${advanceSearchQuery}`,
  ]);

  // get filter for ticket types
  const { data: { data: ticketTypesDropdown = [] } = {} } = useQuery([
    "/api/AllTicket/GetDropdownForFilterAllTicket",
  ]);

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
            {value && dateFormatter(value)} <br />
            {value && timeFormatter(value)}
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
        return value?.split(",")?.map((route, idx) => {
          return (
            <p key={idx} className="m-0">
              {route}
            </p>
          );
        });
      },
    },
    {
      field: "flightDate",
      renderCell: ({ value }) => {
        return value?.split(",")?.map((date, idx) => {
          return (
            <p key={idx} className="m-0">
              {prettyDateTime(date, true)}
            </p>
          );
        });
      },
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
      field: "ticketType",
      headerClasses: "text-center",
    },
    {
      field: "tripType",
    },
    {
      field: "customerStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "bookingStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "paymentStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "ticketStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "refundStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "reissueStatus",
      renderCell: ({ value }) => convertToTitleCase(value),
    },
    {
      field: "action",
      headerClasses: "text-center sticky-col-right",
      bodyClasses: "text-center sticky-col-right",
      renderCell: ({ row }) => {
        return (
          <Link
            to={`/${pathname?.substring(1)}/invoice-registry/${row?.id}`}
            title="View Details"
          >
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
        motherMenu="Action Center"
      ></PageTitle>

      <div className="col-lg-12">
        <div className="card">
          <div className="card-header all-tickets-title-section flex-wrap">
            <div className="col-md-6">
              <h4 className="card-title">All Tickets List</h4>
            </div>

            <div className="col-md-6 d-flex gap-2 align-items-center ">
              {!!ticketTypesDropdown?.length && (
                <select
                  className="form-select"
                  id="val-markupType"
                  ref={ticketFilterRef}
                  defaultValue={1}
                >
                  {ticketTypesDropdown?.map((item) => (
                    <option key={item.id} value={item.id}>
                      {convertToTitleCase(item.name)}
                    </option>
                  ))}
                </select>
              )}
              <div className="search-input">
                <input
                  type="text"
                  className="form-control"
                  id="val-search"
                  name="val-search"
                  placeholder="Enter booking id"
                  defaultValue={searchParam}
                  ref={searchRef}
                  onKeyDown={handleKeyDown}
                />

                {Boolean(searchParam) && (
                  <AiOutlineCloseCircle
                    className="search-close"
                    onClick={() => searchClearHandler()}
                  />
                )}
              </div>
              <button
                className="btn btn-primary"
                onClick={() => searchHandler()}
              >
                Search
              </button>
              {!show && (
                <div
                  className="d-flex justify-content-center align-items-center rounded-pill bg-primary p-2"
                  onClick={handleShow}
                >
                  <i
                    className="fa fa-filter text-white fs-5 d-block"
                    role="button"
                  ></i>
                </div>
              )}
              {show && (
                <div
                  className="d-flex justify-content-center align-items-center rounded-pill bg-danger p-2"
                  onClick={handleClose}
                >
                  <i
                    className="fa fa-x text-white fs-5 d-block"
                    role="button"
                  ></i>
                </div>
              )}
            </div>
          </div>
          <div>
            <AdvanceFilter
              show={show}
              setAdvanceSearchQuery={setAdvanceSearchQuery}
            />
          </div>

          <div className="card-body table-container">
            <CustomTable
              columns={columns}
              data={allTickets?.data?.data}
              tableLoading={allTicketsLoading}
            />

            <TablePagination
              totalPages={allTickets?.data?.totalPages}
              totalRecords={allTickets?.data?.totalRecords}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllTicketsTable;
