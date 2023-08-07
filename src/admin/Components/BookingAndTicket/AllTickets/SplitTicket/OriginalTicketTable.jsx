import React from "react";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";

const OriginalTicketTable = ({
  data,
  dataLoading,
  setOrginalTicket,
  splitSize,
}) => {
  const shiftingTicket = (ticket) => {
    const remainingTicket = data.filter((item) => item.id !== ticket);
    setOrginalTicket(remainingTicket);
  };
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: "5%" }}>
            SL
          </th>
          <th scope="col" className="w-50">
            Name
          </th>
          <th scope="col" className="w-50">
            Type
          </th>
          <th scope="col" className="w-50">
            Passport Number
          </th>
          <th scope="col" className="w-50">
            Passport Expiry
          </th>
          <th scope="col" className="text-center w-50">
            Action
          </th>
        </tr>
      </thead>

      {dataLoading ? (
        <TableLoaderSkeleton rowCount={size} />
      ) : (
        <tbody>
          {!data?.length ? (
            <TableEmptyMessage />
          ) : (
            data?.map((item, idx) => {
              const {
                name = "",
                id,
                travelerType = "",
                passportNumber = "",
                passportExpiry = "",
                primaryTraveler = false,
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {/* {(page - 1) * size + (idx + 1)} */}
                    {idx + 1}
                  </th>
                  <td>{name}</td>
                  <td>{travelerType}</td>
                  <td>{passportNumber}</td>
                  <td>{passportExpiry}</td>
                  <td>
                    {primaryTraveler ? (
                      <h6 className=" ">Unable to shift</h6>
                    ) : (
                      <h6
                        className="text-decoration-underline "
                        onClick={() => shiftingTicket(id)}
                      >
                        Shift to New Ticket 1
                      </h6>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      )}
    </Table>
  );
};

export default OriginalTicketTable;
