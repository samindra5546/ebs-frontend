import React from "react";
import { Table } from "react-bootstrap";
import TableLoaderSkeleton from "../../../SharedLayouts/TableLoaderSkeleton";
import TableEmptyMessage from "../../../SharedLayouts/TableEmptyMessage";
import moment from "moment";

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
          <th scope="col" className="w-50">
            Name
          </th>
          <th scope="col" className="w-25">
            Type
          </th>
          <th scope="col" className="w-50">
            Passport
            <br /> Number
          </th>
          <th scope="col" className="w-50">
            Passport <br /> Expiry
          </th>
          <th scope="col" className="w-50">
            Contact Number
          </th>
          <th scope="col" className="w-50" style={{ width: "70%" }}>
            Email Address{" "}
          </th>
          <th scope="col" className="w-50">
            Base
            <br /> Fare(BDT)
          </th>
          <th scope="col" className="w-50">
            Tax(BDT)
          </th>
          <th scope="col" className="w-50">
            Add-Ons
            <br />
            (BDT)
          </th>
          <th scope="col" className="w-50">
            Total <br />
            Fare(BDT)
          </th>
          <th scope="col" className="text-center w-50">
            Action
          </th>
        </tr>
      </thead>

      {Boolean(dataLoading) ? (
        <TableLoaderSkeleton rowCount={5} />
      ) : (
        <tbody>
          {Boolean(data == {}) ? (
            <TableEmptyMessage />
          ) : (
            data?.passengers?.map((item, idx) => {
              const {
                passengerName: name = "",
                bookingPassengerId: id = "",
                type = "",
                passportNumber = "",
                passportExpiry = "",
                phone = "",
                email = "",
                baseFare = "",
                tax = "",
                insuranceAmount = "",
                totalFare = "",
                isLeadPax = false,
              } = item;
              return (
                <tr key={idx}>
                  <th className="text-center">
                    {/* {(page - 1) * size + (idx + 1)} */}
                    {idx + 1}
                  </th>
                  <td>{name}</td>
                  <td>{type}</td>
                  <td>{passportNumber}</td>
                  <td>{moment(passportExpiry).format("DD-MM-YYYY")}</td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="contact"
                      defaultValue={phone}
                      title={phone}
                      disabled={isLeadPax}
                      onBlur={(e) => {
                        dispatch({
                          type: "UPDATE_TABLE_ELEMENT",
                          payload: {
                            id: id,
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
                      disabled={isLeadPax}
                      title={email}
                      onBlur={(e) => {
                        dispatch({
                          type: "UPDATE_TABLE_ELEMENT",
                          payload: {
                            id: id,
                            table_index: table_index,
                            target_field: "email",
                            value: e.target.value,
                          },
                        });
                      }}
                    />
                  </td>

                  <td>{baseFare}</td>
                  <td>{tax}</td>
                  <td>{insuranceAmount}</td>
                  <td>{totalFare}</td>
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
                                  className="text-decoration-underline "
                                  onClick={() =>
                                    dispatch({
                                      type: "SHIFT_TABLE_ELEMENT",
                                      payload: {
                                        targetTable: linkIdx,
                                        sourceTable: table_index,
                                        targetElementId: id,
                                      },
                                    })
                                  }
                                >
                                  {linkIdx === 0
                                    ? "Move Original Ticket"
                                    : `Move to Ticket - ${linkIdx}`}
                                </h6>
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
          <tr>
            <td colSpan={10} className="text-end fw-bold">
              Sub-Total
            </td>
            <td>{data?.subTotal}</td>
          </tr>
          {table_index === 0 && (
            <tr>
              <td colSpan={10} className="text-end fw-bold">
                Coupon Offer​
              </td>
              <td>{data?.couponOffer}</td>
            </tr>
          )}
          {table_index === 0 && (
            <tr>
              <td colSpan={10} className="text-end fw-bold">
                Grand Total​
              </td>
              <td>{data?.grandTotal}</td>
            </tr>
          )}
        </tbody>
      )}
    </Table>
  );
};

export default SplitTicketSingleTable;
