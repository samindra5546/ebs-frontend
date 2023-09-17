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
  splitTicketControl,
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
          <th scope="col">Tax(BDT)</th>
          <th scope="col">
            Add-Ons
            <br />
            (BDT)
          </th>
          <th scope="col">
            Total <br />
            Fare (BDT)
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
                eTicketNumber,
                passengerName: name = "",
                bookingPassengerId = "",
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
                  <td>{eTicketNumber}</td>
                  <td>{name}</td>
                  <td>{type}</td>
                  <td>{passportNumber}</td>
                  <td>{moment(passportExpiry).format("DD-MM-YYYY")}</td>
                  <td className="text-center">
                    <input
                      className="form-check-input"
                      type="radio"
                      name=""
                      id=""
                      role="button"
                      checked={isLeadPax}
                      disabled={type == "CHD"}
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
                    {/* <Controller
                      name={`table_data.${table_index}.passengers.${idx}.phone`} // The name you want to give to this field
                      control={splitTicketControl}
                      render={({
                        field: { value, onChange },
                        fieldState: { error },
                      }) => {
                        return (
                          <>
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
                            {!!error && (
                              <p className="text-danger m-0">
                                {error?.message}
                              </p>
                            )}
                          </>
                        );
                      }}
                    /> */}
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
            <td colSpan={12} className="text-end fw-bold">
              Sub-Total
            </td>
            <td>{data?.subTotal}</td>
          </tr>
          {table_index === 0 && (
            <tr>
              <td colSpan={12} className="text-end fw-bold">
                Coupon
              </td>
              <td>{data?.coupon}</td>
            </tr>
          )}
          {table_index === 0 && (
            <tr>
              <td colSpan={12} className="text-end fw-bold">
                Special Coupon
              </td>
              <td>{data?.specialCoupon}</td>
            </tr>
          )}
          {table_index === 0 && (
            <tr>
              <td colSpan={12} className="text-end fw-bold">
                AIT
              </td>
              <td>{data?.ait}</td>
            </tr>
          )}
          {table_index === 0 && (
            <tr>
              <td colSpan={12} className="text-end fw-bold">
                PlatForm Fee
              </td>
              <td>{data?.platformFee}</td>
            </tr>
          )}
          {table_index === 0 && (
            <tr>
              <td colSpan={12} className="text-end fw-bold">
                Grand Total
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
