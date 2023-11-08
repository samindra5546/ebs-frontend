import React from "react";
import useUrlPagination from "../../../../flight/hooks/useUrlPagination";
import PageTitle from "../../../../flight/components/SharedLayouts/PageTitle";
import TablePagination from "../../../../flight/components/Common/TableComponents/TablePagination";
import CustomTable from "../../../../flight/components/Common/TableComponents/CustomTable";
import TableSearchBar from "../../../../flight/components/Common/TableComponents/TableSearchBar";

const Bookings = () => {
  const { page, size } = useUrlPagination();

  const tableColumns = [
    {
      field: "id",
      headerName: "SL No",
      headerClasses: "w-5 text-center",
      bodyClasses: "text-center fw-bold",
      renderCell: ({ index }) => (page - 1) * size + (index + 1),
    },
    {
      field: "Request ID",
    },
    {
      field: "countryName",
    },
    {
      field: "journeyDate",
    },
    {
      field: "returnDate",
    },
    {
      field: "numberOfTravllers",
    },
    {
      field: "supplierName",
    },
    {
      field: "nameOfCustomer",
    },
    {
      field: "contactInfo",
    },
    {
      field: "totalInvoiceAmount",
    },
    {
      field: "action",
    },
  ];

  return (
    <div>
      <PageTitle
        activeMenu="Travel Insurance Booking List"
        motherMenu="Travel Insurance Service"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Travel Insurance Booking List</h4>
              <TableSearchBar />
            </div>

            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={[]}
                // tableLoading={allOrganizationsLoading}
              />

              <TablePagination
              // totalPages={allOrganizations?.data?.totalPages}
              // totalRecords={allOrganizations?.data?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bookings;

