import moment from "moment";
import React from "react";
import { Table } from "react-bootstrap";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";

const SplitTicketSingleTable = ({
  data,
  dataLoading = false,
  table_index,
  dispatch,
  state,
}) => {
  return (
    <Table responsive className="primary-table-bordered table-bordered">
      <thead className="thead-primary">
        <tr>
          <th scope="col" className="text-center" style={{ width: "5%" }}>
            SL
          </th>
          <th scope="col">
            e-Ticket <br /> Number
          </th>
          <th scope="col">Name</th>
          <th scope="col">Type</th>
          <th scope="col">
            Passport
            <br /> Number
          </th>
          <th scope="col">
            Passport <br /> Expiry
          </th>
          <th scope="col">
            Lead <br /> Pax
          </th>
          <th scope="col">Contact Number</th>
          <th scope="col">Email Address </th>
          <th scope="col" className="text-center">
            Action
          </th>
        </tr>
      </thead>

      {dataLoading ? (
        <TableLoaderSkeleton rowCount={5} />
      ) : (
        <tbody>
          {!data?.passengers?.length ? (
            <TableEmptyMessage />
          ) : (
            data?.passengers?.map((item, idx) => {
              const {
                eTicketNumber,
                passengerName: name = "",
                bookingPassengerId = "",
                type = "",
                passportNumber = "",
                passportExpiry = "",
                phone = "",
                email = "",
                isLeadPax = false,
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {/* {(page - 1) * size + (idx + 1)} */}
                    {idx + 1}
                  </th>
                  <td>{eTicketNumber}</td>
                  <td>{name}</td>
                  <td>{type}</td>
                  <td>{passportNumber}</td>
                  <td>
                    {!!passportExpiry &&
                      moment(passportExpiry).format("DD-MM-YYYY")}
                  </td>
                  <td className="text-center">
                    <input
                      className="form-check-input"
                      type="radio"
                      name=""
                      id=""
                      role="button"
                      checked={isLeadPax}
                      disabled={type !== "ADT"}
                      onChange={(e) => {
                        dispatch({
                          type: "UPDATE_LEAD_PAX_TABLE_ELEMENT",
                          payload: {
                            bookingPassengerId: bookingPassengerId,
                            table_index: table_index,
                            target_field: "isLeadPax",
                            value: e.target.checked,
                          },
                        });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="contact"
                      defaultValue={phone}
                      title={phone}
                      onBlur={(e) => {
                        dispatch({
                          type: "UPDATE_TABLE_ELEMENT",
                          payload: {
                            bookingPassengerId: bookingPassengerId,
                            table_index: table_index,
                            target_field: "phone",
                            value: e.target.value,
                          },
                        });
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="email"
                      defaultValue={email}
                      title={email}
                      onBlur={(e) => {
                        dispatch({
                          type: "UPDATE_TABLE_ELEMENT",
                          payload: {
                            bookingPassengerId: bookingPassengerId,
                            table_index: table_index,
                            target_field: "email",
                            value: e.target.value,
                          },
                        });
                      }}
                    />
                  </td>

                  <td>
                    {Array(state?.split_size)
                      .fill(null)
                      .map((_, linkIdx) => {
                        return (
                          <div key={linkIdx}>
                            <>
                              {linkIdx !== table_index && (
                                <h6
                                  key={linkIdx}
                                  style={{
                                    cursor: "pointer",
                                    textDecoration: "underline",
                                  }}
                                  className="text-decoration-underline text-center"
                                  onClick={() =>
                                    dispatch({
                                      type: "SHIFT_TABLE_ELEMENT",
                                      payload: {
                                        targetTable: linkIdx,
                                        sourceTable: table_index,
                                        targetElementId: bookingPassengerId,
                                      },
                                    })
                                  }
                                >
                                  {linkIdx === 0
                                    ? "Move Original Ticket"
                                    : `Move to Ticket - ${linkIdx}`}
                                </h6>
                              )}
                              {state?.split_size === 1 && (
                                <h6 className="text-center">NA</h6>
                              )}
                            </>
                          </div>
                        );
                      })}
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

export default SplitTicketSingleTable;
